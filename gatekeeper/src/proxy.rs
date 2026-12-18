//! Forwards allowed requests to the Koha OPAC (Plack) upstream.

use crate::config::RouteConfig;
use bytes::Bytes;
use http::{HeaderMap, HeaderValue, Request, Response, Uri, header};
use http_body_util::{BodyExt, combinators::BoxBody};
use hyper::body::Incoming;
use hyper_util::client::legacy::{Client, connect::HttpConnector};
use hyper_util::rt::{TokioExecutor, TokioIo};
use std::future::Future;
use std::path::PathBuf;
use std::pin::Pin;
use std::sync::Arc;
use std::task::{Context, Poll};
use std::time::Duration;
use tokio::net::UnixStream;

pub type BoxError = Box<dyn std::error::Error + Send + Sync>;
pub type Body = BoxBody<Bytes, BoxError>;

pub fn full(bytes: impl Into<Bytes>) -> Body {
    http_body_util::Full::new(bytes.into()).map_err(|never| match never {}).boxed()
}

pub fn empty() -> Body {
    http_body_util::Empty::new().map_err(|never| match never {}).boxed()
}

/// Connects to a fixed unix socket whatever the request URI says.
#[derive(Clone)]
pub struct UnixConnector(Arc<PathBuf>);

pub struct UnixIo(TokioIo<UnixStream>);

impl hyper::rt::Read for UnixIo {
    fn poll_read(mut self: Pin<&mut Self>, cx: &mut Context<'_>, buf: hyper::rt::ReadBufCursor<'_>) -> Poll<std::io::Result<()>> {
        Pin::new(&mut self.0).poll_read(cx, buf)
    }
}
impl hyper::rt::Write for UnixIo {
    fn poll_write(mut self: Pin<&mut Self>, cx: &mut Context<'_>, buf: &[u8]) -> Poll<std::io::Result<usize>> {
        Pin::new(&mut self.0).poll_write(cx, buf)
    }
    fn poll_flush(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<std::io::Result<()>> {
        Pin::new(&mut self.0).poll_flush(cx)
    }
    fn poll_shutdown(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<std::io::Result<()>> {
        Pin::new(&mut self.0).poll_shutdown(cx)
    }
}
impl hyper_util::client::legacy::connect::Connection for UnixIo {
    fn connected(&self) -> hyper_util::client::legacy::connect::Connected {
        hyper_util::client::legacy::connect::Connected::new()
    }
}

impl tower_service::Service<Uri> for UnixConnector {
    type Response = UnixIo;
    type Error = std::io::Error;
    type Future = Pin<Box<dyn Future<Output = Result<UnixIo, std::io::Error>> + Send>>;
    fn poll_ready(&mut self, _: &mut Context<'_>) -> Poll<Result<(), Self::Error>> {
        Poll::Ready(Ok(()))
    }
    fn call(&mut self, _: Uri) -> Self::Future {
        let path = self.0.clone();
        Box::pin(async move { Ok(UnixIo(TokioIo::new(UnixStream::connect(&*path).await?))) })
    }
}

enum Inner {
    Unix(Client<UnixConnector, Body>),
    Tcp(Client<HttpConnector, Body>, String),
}

pub struct Upstream {
    inner: Inner,
    routes: Vec<RouteConfig>,
    timeout: Duration,
    pub describe: String,
}

#[derive(Debug)]
pub enum ProxyError {
    NoRoute,
    Timeout,
    #[allow(dead_code)] // shown through Debug in logs
    Upstream(String),
}

impl Upstream {
    pub fn new(target: &str, routes: Vec<RouteConfig>, timeout_secs: u64) -> Result<Self, String> {
        let builder = || {
            let mut b = Client::builder(TokioExecutor::new());
            b.pool_idle_timeout(Duration::from_secs(30)).pool_max_idle_per_host(64);
            b
        };
        let inner = if let Some(path) = target.strip_prefix("unix:") {
            Inner::Unix(builder().build(UnixConnector(Arc::new(PathBuf::from(path)))))
        } else {
            let rest = target
                .strip_prefix("http://")
                .ok_or_else(|| format!("upstream must be unix:/path or http://host:port, got {target:?}"))?;
            let authority = rest.trim_end_matches('/');
            if authority.is_empty() || authority.contains('/') {
                return Err(format!("upstream {target:?} must not contain a path"));
            }
            let mut conn = HttpConnector::new();
            conn.set_nodelay(true);
            Inner::Tcp(builder().build(conn), authority.to_string())
        };
        for r in &routes {
            if !r.prefix.starts_with('/') || !r.upstream_path.starts_with('/') {
                return Err(format!("route {:?}: prefix and upstream_path must start with /", r.prefix));
            }
        }
        Ok(Self { inner, routes, timeout: Duration::from_secs(timeout_secs.max(1)), describe: target.to_string() })
    }

    /// Public path -> upstream path, following the route table.
    pub fn map_path(&self, path: &str) -> Option<String> {
        for r in &self.routes {
            if r.exact {
                if path == r.prefix {
                    return Some(r.upstream_path.clone());
                }
            } else if let Some(rest) = path.strip_prefix(r.prefix.as_str()) {
                if rest.is_empty() || rest.starts_with('/') || r.prefix.ends_with('/') {
                    return Some(format!("{}{}", r.upstream_path, rest));
                }
            }
        }
        None
    }

    /// Mirrors Apache's ProxyPassReverse: upstream redirects that name the
    /// internal location are rewritten to the public one.
    fn fix_location(&self, headers: &mut HeaderMap) {
        let Some(loc) = headers.get(header::LOCATION).and_then(|v| v.to_str().ok()) else { return };
        let Some(path) = loc.strip_prefix("http://localhost") else { return };
        for r in self.routes.iter().filter(|r| !r.exact) {
            if let Some(rest) = path.strip_prefix(r.upstream_path.as_str()) {
                if rest.is_empty() || rest.starts_with('/') || rest.starts_with('?') {
                    if let Ok(v) = HeaderValue::from_str(&format!("{}{}", r.prefix, rest)) {
                        headers.insert(header::LOCATION, v);
                    }
                    return;
                }
            }
        }
    }

    pub async fn forward(&self, req: Request<Incoming>, max_body: usize) -> Result<Response<Body>, ProxyError> {
        let (mut parts, body) = req.into_parts();
        let path = self.map_path(parts.uri.path()).ok_or(ProxyError::NoRoute)?;
        let authority = match &self.inner {
            Inner::Unix(_) => "localhost",
            Inner::Tcp(_, a) => a.as_str(),
        };
        let uri = match parts.uri.query() {
            Some(q) => format!("http://{authority}{path}?{q}"),
            None => format!("http://{authority}{path}"),
        };
        parts.uri = uri.parse().map_err(|e| ProxyError::Upstream(format!("bad uri: {e}")))?;
        strip_hop_headers(&mut parts.headers);
        let body: Body = http_body_util::Limited::new(body, max_body).boxed();
        let req = Request::from_parts(parts, body);

        let fut = async {
            match &self.inner {
                Inner::Unix(c) => c.request(req).await,
                Inner::Tcp(c, _) => c.request(req).await,
            }
        };
        let resp = tokio::time::timeout(self.timeout, fut)
            .await
            .map_err(|_| ProxyError::Timeout)?
            .map_err(|e| ProxyError::Upstream(error_chain(&e)))?;
        let (mut parts, body) = resp.into_parts();
        strip_hop_headers(&mut parts.headers);
        self.fix_location(&mut parts.headers);
        Ok(Response::from_parts(parts, body.map_err(|e| Box::new(e) as BoxError).boxed()))
    }
}

fn error_chain(e: &dyn std::error::Error) -> String {
    let mut s = e.to_string();
    let mut src = e.source();
    while let Some(inner) = src {
        s.push_str(": ");
        s.push_str(&inner.to_string());
        src = inner.source();
    }
    s
}

fn strip_hop_headers(h: &mut HeaderMap) {
    // Headers named by Connection are hop-by-hop too.
    let named: Vec<String> = h
        .get_all(header::CONNECTION)
        .iter()
        .filter_map(|v| v.to_str().ok())
        .flat_map(|v| v.split(','))
        .map(|s| s.trim().to_ascii_lowercase())
        .collect();
    for name in named {
        h.remove(name.as_str());
    }
    for name in ["connection", "keep-alive", "proxy-connection", "proxy-authenticate", "proxy-authorization", "te", "trailer", "transfer-encoding", "upgrade"] {
        h.remove(name);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::default_koha_routes;

    #[tokio::test]
    async fn koha_route_table() {
        let u = Upstream::new("unix:/nonexistent", default_koha_routes(), 5).unwrap();
        let m = |p: &str| u.map_path(p);
        assert_eq!(m("/cgi-bin/koha/opac-search.pl").as_deref(), Some("/opac/opac-search.pl"));
        assert_eq!(m("/cgi-bin/koha").as_deref(), Some("/opac"));
        assert_eq!(m("/cgi-bin/kohaX"), None);
        assert_eq!(m("/index.html").as_deref(), Some("/opac/opac-main.pl"));
        assert_eq!(m("/search").as_deref(), Some("/opac/opac-search.pl"));
        assert_eq!(m("/opac-search.pl").as_deref(), Some("/opac/opac-search.pl"));
        assert_eq!(m("/api/v1/app.pl/api/v1/public/x").as_deref(), Some("/api/v1/app.pl/api/v1/public/x"));
        assert_eq!(m("/").as_deref(), Some("/opac/opac-main.pl"));
        assert_eq!(m("/etc/passwd"), None);

        let mut h = HeaderMap::new();
        h.insert(header::LOCATION, HeaderValue::from_static("http://localhost/opac/opac-user.pl?x=1"));
        u.fix_location(&mut h);
        assert_eq!(h[header::LOCATION], "/cgi-bin/koha/opac-user.pl?x=1");
        h.insert(header::LOCATION, HeaderValue::from_static("/cgi-bin/koha/opac-main.pl"));
        u.fix_location(&mut h);
        assert_eq!(h[header::LOCATION], "/cgi-bin/koha/opac-main.pl");
    }

    #[test]
    fn hop_headers() {
        let mut h = HeaderMap::new();
        h.insert("connection", HeaderValue::from_static("keep-alive, X-Secret-Hop"));
        h.insert("x-secret-hop", HeaderValue::from_static("1"));
        h.insert("keep-alive", HeaderValue::from_static("timeout=5"));
        h.insert("cookie", HeaderValue::from_static("a=b"));
        strip_hop_headers(&mut h);
        assert_eq!(h.len(), 1);
        assert!(h.contains_key("cookie"));
    }
}
