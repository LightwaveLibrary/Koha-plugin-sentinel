//! Koha Sentinel gatekeeper: sits between Apache and one Koha instance's
//! OPAC, rate-limits and challenges automated traffic, and reports what it
//! sees to the Koha plugin.

mod admin;
mod app;
mod badlist;
mod challenge;
mod clientip;
mod cloud;
mod config;
mod countrywatch;
mod dnsverify;
mod i18n;
mod inject;
mod login;
mod events;
mod geo;
mod history;
mod policy;
mod probe;
mod proxy;
mod publicapi;
mod ratelimit;
mod safety;
mod server;
mod staff;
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
        /// The gatekeeper's folder: also check that the file would not shut
        /// out the staff addresses recorded there.
        #[arg(long)]
        state: Option<PathBuf>,
        /// Print the whole report as JSON.
        #[arg(long)]
        json: bool,
    },
    /// Break-glass: switch protection off (everything passes straight
    /// through) and drop all manual blocks. Works on a running gatekeeper
    /// and also changes the saved settings so it stays off after a restart.
    EmergencyOff {
        #[arg(short, long)]
        config: PathBuf,
    },
    /// Turn DB-IP CSV downloads (.csv or .csv.gz) into lookup tables.
    GeoBuild {
        /// country, asn or city
        #[arg(long)]
        kind: String,
        #[arg(long)]
        input: PathBuf,
        #[arg(long)]
        output: PathBuf,
    },
    /// Bring saved settings up to date with this version's built-in rules
    /// (prints the result as JSON; reads the file given, or "-" for stdin).
    UpgradeConfig {
        #[arg(short, long)]
        config: PathBuf,
        /// Write the result here instead of printing it.
        #[arg(short, long)]
        output: Option<PathBuf>,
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
        Cmd::Check { config, state, json } => match check(&config, state.as_deref(), json) {
            Ok(None) => {}
            Ok(Some(rt)) => println!("OK: instance {:?}, {} rules, mode {:?}", rt.cfg.instance, rt.cfg.rules.len(), rt.cfg.server.mode),
            Err(e) => {
                eprintln!("error: {e}");
                std::process::exit(1);
            }
        },
        Cmd::EmergencyOff { config } => match emergency_off(&config) {
            Ok(msg) => println!("{msg}"),
            Err(e) => {
                eprintln!("error: {e}");
                std::process::exit(1);
            }
        },
        Cmd::GeoBuild { kind, input, output } => {
            let k = match kind.as_str() {
                "country" => geo::Kind::Country,
                "asn" => geo::Kind::Asn,
                "city" | "region" => geo::Kind::City,
                _ => {
                    eprintln!("error: --kind must be country, asn or city");
                    std::process::exit(2);
                }
            };
            match geo::build_file(k, &input, &output) {
                Ok(n) => println!("OK: {} ranges in {}", n, output.display()),
                Err(e) => {
                    eprintln!("error: {e}");
                    std::process::exit(1);
                }
            }
        }
        Cmd::UpgradeConfig { config, output } => {
            let text = if config.as_os_str() == "-" {
                let mut s = String::new();
                std::io::Read::read_to_string(&mut std::io::stdin(), &mut s).map(|_| s)
            } else {
                std::fs::read_to_string(&config)
            };
            let out = text.map_err(|e| e.to_string()).and_then(|t| serde_json::from_str::<serde_json::Value>(&t).map_err(|e| e.to_string())).map(|mut v| {
                let changed = config::upgrade(&mut v);
                (v, changed)
            });
            match out {
                Ok((v, changed)) => {
                    let note = if changed.is_empty() { "already up to date".to_string() } else { format!("updated: {}", changed.join(", ")) };
                    let text = serde_json::to_string_pretty(&v).expect("serialise config");
                    match output {
                        Some(o) => {
                            if let Err(e) = std::fs::write(&o, text) {
                                eprintln!("error: {}: {e}", o.display());
                                std::process::exit(1);
                            }
                            println!("{note}");
                        }
                        None => {
                            eprintln!("{note}");
                            println!("{text}");
                        }
                    }
                }
                Err(e) => {
                    eprintln!("error: {e}");
                    std::process::exit(1);
                }
            }
        }
        Cmd::DefaultConfig { instance } => {
            if instance.is_empty() || !instance.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_') {
                eprintln!("error: {instance:?} is not a valid Koha instance name");
                std::process::exit(1);
            }
            // Parse and re-serialise so every option is spelled out with its default.
            let text = include_str!("../assets/default-config.json").replace("{{INSTANCE}}", &instance);
            let mut cfg = config::Config::parse(&text).expect("built-in default config is valid");
            cfg.routes.clear();
            println!("{}", serde_json::to_string_pretty(&cfg).expect("serialise config"));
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

/// The safety check without a running gatekeeper. None: already printed.
fn check(config: &std::path::Path, state: Option<&std::path::Path>, json: bool) -> Result<Option<Runtime>, String> {
    let built = config::Config::load(config).map_err(|e| e.to_string()).and_then(Runtime::build);
    let mut checks = Vec::new();
    match (&built, state) {
        (Err(e), _) => checks.push(safety::stop("invalid", e.clone())),
        (Ok(rt), Some(dir)) => {
            let staff = staff::Staff::load(dir.join("staff.json"));
            let old = config::Config::load(&dir.join(app::LAST_GOOD)).ok().and_then(|c| Runtime::build(c).ok());
            checks = safety::report(rt, &safety::Situation { staff: &staff, now: util::now_secs(), old: old.as_ref(), app: None });
        }
        _ => {}
    }
    if json {
        println!("{}", admin::verdict(&checks));
        return Ok(None);
    }
    match checks.iter().find(|f| f.level == "stop") {
        Some(f) => Err(f.text.clone()),
        None => built.map(Some),
    }
}

async fn run(config: PathBuf) -> i32 {
    inject::warm_up();
    probe::warm_up();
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
        let mut tick = tokio::time::interval(Duration::from_secs(5));
        let mut n = 0u32;
        loop {
            tick.tick().await;
            a.check_relays();
            if n % 6 == 0 {
                a.housekeeping();
                a.geo.refresh();
                if a.geo.incoming().exists() {
                    let g = a.clone();
                    tokio::task::spawn_blocking(move || g.geo.import_incoming());
                }
            }
            n = n.wrapping_add(1);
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

/// Sets `server.mode = "off"` in the settings file, empties the ban list and
/// tells a running gatekeeper to pick both up. Deliberately does not
/// validate the rest of the file: this must work when the settings are the
/// problem.
fn emergency_off(path: &std::path::Path) -> Result<String, String> {
    use std::io::{Read, Write};
    let text = std::fs::read_to_string(path).map_err(|e| format!("reading {}: {e}", path.display()))?;
    let mut doc: serde_json::Value = serde_json::from_str(&text)
        .map_err(|e| format!("{} is not JSON ({e}). Edit it by hand and set server.mode to \"off\".", path.display()))?;
    let server = doc
        .as_object_mut()
        .ok_or("settings file is not a JSON object")?
        .entry("server")
        .or_insert_with(|| serde_json::json!({}));
    server["mode"] = serde_json::json!("off");
    let listen = server["admin_listen"].as_str().unwrap_or("127.0.0.1:7879").to_string();
    let token_file = server["admin_token_file"].as_str().unwrap_or("admin.token").to_string();
    let dir = path.parent().unwrap_or(std::path::Path::new("."));

    let tmp = path.with_extension("emergency.tmp");
    std::fs::write(&tmp, serde_json::to_vec_pretty(&doc).map_err(|e| e.to_string())?)
        .and_then(|_| std::fs::rename(&tmp, path))
        .map_err(|e| format!("writing {}: {e}", path.display()))?;
    let bans = dir.join("bans.json");
    if bans.exists() {
        std::fs::write(&bans, "[]").map_err(|e| format!("clearing {}: {e}", bans.display()))?;
    }

    // Tell the running service, if there is one.
    let token = std::fs::read_to_string(dir.join(&token_file)).unwrap_or_default();
    let call = |method: &str, target: &str| -> Result<u16, String> {
        let req = format!(
            "{method} {target} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\nAuthorization: Bearer {}\r\nContent-Length: 0\r\n\r\n",
            token.trim()
        );
        let mut answer = String::new();
        let timeout = Some(Duration::from_secs(5));
        if let Some(sock) = listen.strip_prefix("unix:") {
            let mut s = std::os::unix::net::UnixStream::connect(sock).map_err(|e| e.to_string())?;
            s.set_read_timeout(timeout).ok();
            s.write_all(req.as_bytes()).map_err(|e| e.to_string())?;
            s.read_to_string(&mut answer).map_err(|e| e.to_string())?;
        } else {
            let mut s = std::net::TcpStream::connect(&listen).map_err(|e| e.to_string())?;
            s.set_read_timeout(timeout).ok();
            s.write_all(req.as_bytes()).map_err(|e| e.to_string())?;
            s.read_to_string(&mut answer).map_err(|e| e.to_string())?;
        }
        answer.split_whitespace().nth(1).and_then(|c| c.parse().ok()).ok_or_else(|| "unreadable answer".to_string())
    };
    match call("POST", "/api/v1/reload") {
        Ok(200) => {
            let _ = call("DELETE", "/api/v1/bans/all");
            Ok("Koha Sentinel is OFF: every request now passes straight through, and manual blocks were cleared.\nSwitch it back on from the plugin's Settings page.".into())
        }
        Ok(code) => Err(format!(
            "The settings file now says off, but the running gatekeeper refused to reload (HTTP {code}). Restart it: systemctl restart koha-sentinel@<instance>"
        )),
        Err(_) => Ok("The settings file now says off. The gatekeeper is not running, so it applies when it next starts.".into()),
    }
}
