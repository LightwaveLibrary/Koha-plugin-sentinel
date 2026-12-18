//! Listeners (unix socket or TCP) and the HTTP/1.1 connection loop.

use crate::proxy::Body;
use http::{Request, Response};
use hyper::body::Incoming;
use hyper::service::service_fn;
use hyper_util::rt::TokioIo;
use std::future::Future;
use std::net::IpAddr;
use std::os::unix::fs::PermissionsExt;
use std::path::PathBuf;
use std::sync::Arc;
use tokio::net::{TcpListener, UnixListener};

pub enum Listener {
    Unix(UnixListener, PathBuf),
    Tcp(TcpListener),
}

impl Listener {
    /// `spec` is `unix:/path/to.sock` or `host:port`.
    pub async fn bind(spec: &str, socket_mode: u32) -> Result<Listener, String> {
        if let Some(path) = spec.strip_prefix("unix:") {
            let path = PathBuf::from(path);
            // A stale socket from a previous run would make bind fail.
            if path.exists() {
                if tokio::net::UnixStream::connect(&path).await.is_ok() {
                    return Err(format!("{} is in use by another process", path.display()));
                }
                std::fs::remove_file(&path).map_err(|e| format!("removing stale {}: {e}", path.display()))?;
            }
            if let Some(dir) = path.parent() {
                std::fs::create_dir_all(dir).map_err(|e| format!("creating {}: {e}", dir.display()))?;
            }
            let l = UnixListener::bind(&path).map_err(|e| format!("binding {}: {e}", path.display()))?;
            std::fs::set_permissions(&path, std::fs::Permissions::from_mode(socket_mode))
                .map_err(|e| format!("chmod {}: {e}", path.display()))?;
            Ok(Listener::Unix(l, path))
        } else {
            let l = TcpListener::bind(spec).await.map_err(|e| format!("binding {spec}: {e}"))?;
            Ok(Listener::Tcp(l))
        }
    }

    pub fn cleanup(&self) {
        if let Listener::Unix(_, path) = self {
            let _ = std::fs::remove_file(path);
        }
    }
}

/// Accepts connections forever, handing each request to `handler` together
/// with the TCP peer address (None on unix sockets).
pub async fn serve<F, Fut>(listener: Arc<Listener>, handler: F)
where
    F: Fn(Option<IpAddr>, Request<Incoming>) -> Fut + Clone + Send + Sync + 'static,
    Fut: Future<Output = Response<Body>> + Send + 'static,
{
    let mut http = hyper::server::conn::http1::Builder::new();
    http.keep_alive(true).timer(hyper_util::rt::TokioTimer::new()).header_read_timeout(std::time::Duration::from_secs(30));
    loop {
        macro_rules! spawn_conn {
            ($stream:expr, $peer:expr) => {{
                let handler = handler.clone();
                let http = http.clone();
                let peer: Option<IpAddr> = $peer;
                tokio::spawn(async move {
                    let svc = service_fn(move |req| {
                        let fut = handler(peer, req);
                        async move { Ok::<_, std::convert::Infallible>(fut.await) }
                    });
                    if let Err(e) = http.serve_connection(TokioIo::new($stream), svc).await {
                        tracing::debug!("connection ended: {e}");
                    }
                });
            }};
        }
        match &*listener {
            Listener::Unix(l, _) => match l.accept().await {
                Ok((stream, _)) => spawn_conn!(stream, None),
                Err(e) => accept_error(e).await,
            },
            Listener::Tcp(l) => match l.accept().await {
                Ok((stream, addr)) => {
                    let _ = stream.set_nodelay(true);
                    spawn_conn!(stream, Some(addr.ip()))
                }
                Err(e) => accept_error(e).await,
            },
        }
    }
}

async fn accept_error(e: std::io::Error) {
    tracing::warn!("accept failed: {e}");
    // Out of file descriptors and friends: back off instead of spinning.
    tokio::time::sleep(std::time::Duration::from_millis(100)).await;
}
