//! Koha Sentinel gatekeeper: sits between Apache and one Koha instance's
//! OPAC, rate-limits and challenges automated traffic, and reports what it
//! sees to the Koha plugin.

mod admin;
mod app;
mod challenge;
mod clientip;
mod config;
mod dnsverify;
mod events;
mod policy;
mod proxy;
mod ratelimit;
mod server;
mod util;

use app::{App, Runtime, VERSION};
use clap::{Parser, Subcommand};
use std::path::PathBuf;
use std::sync::Arc;
use std::sync::atomic::Ordering::Relaxed;
use std::time::Duration;

#[derive(Parser)]
#[command(name = "koha-sentinel", version, about = "Bot protection gatekeeper for one Koha instance's OPAC")]
struct Cli {
    #[command(subcommand)]
    cmd: Cmd,
}

#[derive(Subcommand)]
enum Cmd {
    /// Run the gatekeeper.
    Run {
        #[arg(short, long)]
        config: PathBuf,
    },
    /// Validate a config file and exit.
    Check {
        #[arg(short, long)]
        config: PathBuf,
    },
    /// Print the recommended starting config for a Koha instance (JSON).
    DefaultConfig {
        #[arg(short, long)]
        instance: String,
    },
}

/// Exit code that tells systemd "start me again" after an update.
const EXIT_RESTART: i32 = 75;

fn main() {
    let cli = Cli::parse();
    match cli.cmd {
        Cmd::Check { config } => match config::Config::load(&config).map_err(|e| e.to_string()).and_then(Runtime::build) {
            Ok(rt) => println!("OK: instance {:?}, {} rules, mode {:?}", rt.cfg.instance, rt.cfg.rules.len(), rt.cfg.server.mode),
            Err(e) => {
                eprintln!("error: {e}");
                std::process::exit(1);
            }
        },
        Cmd::DefaultConfig { instance } => {
            if instance.is_empty() || !instance.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_') {
                eprintln!("error: {instance:?} is not a valid Koha instance name");
                std::process::exit(1);
            }
            print!("{}", include_str!("../assets/default-config.json").replace("{{INSTANCE}}", &instance));
        }
        Cmd::Run { config } => {
            tracing_subscriber::fmt()
                .with_env_filter(tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
                .with_ansi(std::io::IsTerminal::is_terminal(&std::io::stderr()))
                .with_writer(std::io::stderr)
                .init();
            let code = tokio::runtime::Builder::new_multi_thread()
                .enable_all()
                .build()
                .expect("tokio runtime")
                .block_on(run(config));
            std::process::exit(code);
        }
    }
}

async fn run(config: PathBuf) -> i32 {
    let app = match App::new(config) {
        Ok(a) => a,
        Err(e) => {
            tracing::error!("cannot start: {e}");
            return 1;
        }
    };
    let rt = app.rt.load_full();
    let mode = u32::from_str_radix(&rt.cfg.server.socket_mode, 8).unwrap_or(0o660);
    let gate = match server::Listener::bind(&rt.cfg.server.listen, mode).await {
        Ok(l) => Arc::new(l),
        Err(e) => {
            tracing::error!("cannot start: {e}");
            return 1;
        }
    };
    let admin = match server::Listener::bind(&rt.cfg.server.admin_listen, 0o660).await {
        Ok(l) => Arc::new(l),
        Err(e) => {
            tracing::error!("cannot start: {e}");
            gate.cleanup();
            return 1;
        }
    };
    tracing::info!(
        version = VERSION,
        instance = %rt.cfg.instance,
        listen = %rt.cfg.server.listen,
        admin = %rt.cfg.server.admin_listen,
        upstream = %rt.cfg.server.upstream,
        mode = ?rt.cfg.server.mode,
        rules = rt.cfg.rules.len(),
        "koha-sentinel started"
    );
    drop(rt);

    let a = app.clone();
    tokio::spawn(server::serve(gate.clone(), move |peer, req| {
        let app = a.clone();
        async move {
            app.in_flight.fetch_add(1, Relaxed);
            let resp = app::handle(app.clone(), peer, req).await;
            app.in_flight.fetch_sub(1, Relaxed);
            resp
        }
    }));
    let a = app.clone();
    tokio::spawn(server::serve(admin.clone(), move |_, req| admin::handle(a.clone(), req)));

    let a = app.clone();
    tokio::spawn(async move {
        let mut tick = tokio::time::interval(Duration::from_secs(30));
        loop {
            tick.tick().await;
            a.housekeeping();
        }
    });

    use tokio::signal::unix::{SignalKind, signal};
    let mut term = signal(SignalKind::terminate()).expect("SIGTERM handler");
    let mut int = signal(SignalKind::interrupt()).expect("SIGINT handler");
    let mut hup = signal(SignalKind::hangup()).expect("SIGHUP handler");
    loop {
        tokio::select! {
            _ = term.recv() => break,
            _ = int.recv() => break,
            _ = app.shutdown.notified() => break,
            _ = hup.recv() => {
                if let Err(e) = app.reload() {
                    tracing::error!("reload failed, keeping the running config: {e}");
                }
            }
        }
    }

    // Let in-flight requests finish (bounded), then leave.
    let deadline = tokio::time::Instant::now() + Duration::from_secs(5);
    tokio::time::sleep(Duration::from_millis(50)).await;
    while app.in_flight.load(Relaxed) > 0 && tokio::time::Instant::now() < deadline {
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    gate.cleanup();
    admin.cleanup();
    if app.restart_requested.load(Relaxed) {
        tracing::info!("restart requested");
        EXIT_RESTART
    } else {
        tracing::info!("stopped");
        0
    }
}
