//! Admin API used by the Koha plugin (settings, live feed, bans, updates).
//! Listens on a private unix socket or loopback port and needs a bearer token.

use crate::app::{App, Ban, Runtime, VERSION, parse_ban_target, plain};
use crate::config::{Config, Mode};
use crate::safety::{self, Finding};
use crate::policy::Verdict;
use crate::proxy::{Body, BoxError, full};
use crate::util::{now_secs, query_param};
use bytes::Bytes;
use http::{HeaderValue, Method, Request, Response, StatusCode, header};
use http_body_util::{BodyExt, StreamBody};
use hyper::body::{Frame, Incoming};
use serde_json::{Value, json};
use std::sync::Arc;
use std::sync::atomic::Ordering::Relaxed;
use subtle::ConstantTimeEq;

fn json_resp(status: StatusCode, v: Value) -> Response<Body> {
    let mut r = Response::new(full(serde_json::to_vec(&v).unwrap_or_default()));
    *r.status_mut() = status;
    r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("application/json"));
    r.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    r
}

fn bad(msg: impl Into<String>) -> Response<Body> {
    json_resp(StatusCode::BAD_REQUEST, json!({ "error": msg.into() }))
}

fn authorized(app: &App, req: &Request<Incoming>) -> bool {
    req.headers()
        .get(header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.strip_prefix("Bearer "))
        .is_some_and(|t| t.as_bytes().ct_eq(app.admin_token.as_bytes()).unwrap_u8() == 1)
}

async fn read_body(req: Request<Incoming>) -> Result<Bytes, Response<Body>> {
    http_body_util::Limited::new(req.into_body(), 2 * 1024 * 1024)
        .collect()
        .await
        .map(|c| c.to_bytes())
        .map_err(|_| bad("request body too large or unreadable"))
}

fn status_json(app: &App) -> Value {
    let rt = app.rt.load();
    let now = now_secs();
    let forced = app.adaptive.forced_until.load(Relaxed);
    json!({
        "version": VERSION,
        "instance": rt.cfg.instance,
        "mode": rt.cfg.server.mode,
        "uptime_secs": app.started.elapsed().as_secs(),
        "started": app.started_unix,
        "config_loaded": rt.loaded_at,
        "config_path": app.config_path,
        "upstream": rt.upstream.describe,
        "listen": rt.cfg.server.listen,
        "under_attack": app.adaptive.active(now, rt.cfg.adaptive.enabled),
        "under_attack_forced": forced > now,
        "countries_seen": app.events.countries_seen(),
        "country_traffic": app.events.country_traffic(80).into_iter().map(|(cc, requests, addresses)| json!({ "cc": cc, "requests": requests, "addresses": addresses })).collect::<Vec<_>>(),
        "country_day": app.countries.day(now).into_iter().take(80).map(|(cc, requests)| json!({ "cc": cc, "requests": requests })).collect::<Vec<_>>(),
        "country_auto": app.countries.list(),
        "country_main": crate::app::main_reader_countries(&app, now),
        "region_day": app.regions.day(now).into_iter().take(200).map(|(r, requests)| json!({ "region": r, "requests": requests })).collect::<Vec<_>>(),
        "geo": app.geo.status(),
        "cloud_networks": crate::cloud::CLOUD_ASNS.iter().map(|(a, n)| json!({ "asn": a, "name": n })).collect::<Vec<_>>(),
        "country": {
            "cloudflare_seen": app.cloudflare_seen.load(Relaxed),
            "cloudflare_last": app.cloudflare_last.load(Relaxed),
            "db_enabled": rt.cfg.client_ip.country_db,
            "db_ranges": app.geo.loaded(),
            "db_built": app.geo.built.load(Relaxed),
            "db_error": app.geo.last_error.lock().unwrap().clone(),
        },
        "auto_trusted": app.relays.auto.load().iter().map(|ip| ip.to_string()).collect::<Vec<_>>(),
        "under_attack_until": if forced > now { forced } else { app.adaptive.until.load(Relaxed) },
        "hot_rps": app.adaptive.last_rps.load(Relaxed),
        "difficulty": rt.cfg.challenge.difficulty,
        "rules": rt.policy.rule_names().iter().map(|r| r.to_string()).collect::<Vec<_>>(),
        "attack_began": app.adaptive.began.load(Relaxed),
        "attack_detected": app.adaptive.until.load(Relaxed) > now && rt.cfg.adaptive.enabled,
        "problem": app.problem.lock().unwrap().clone(),
        "known_bad": app.bad.status(now),
        "staff_addresses": app.staff.samples(now).len(),
        "needs_apache_lines": app.needs_apache_lines(),
        "in_flight": app.in_flight.load(Relaxed),
        "last_seq": app.events.last_seq(),
    })
}

/// Guardrail for manual blocks: never block the proxy everyone arrives
/// through, which would shut the whole catalog.
pub fn ban_would_lock_out(app: &App, net: &ipnet::IpNet) -> Option<String> {
    if app.relay_trusted(net) {
        return Some(format!("{net} includes a trusted proxy. Every visitor arrives through it, so blocking it would block the whole catalog."));
    }
    if app.relays.forwarded_through(net) {
        return Some(format!("{net} passes other visitors' addresses on, so it is a relay in front of Koha. Blocking it would block everyone who comes through it. Add it to Trusted proxies instead."));
    }
    if app.staff.overlaps(net, now_secs()) {
        return Some(format!("{net} includes an address your library's staff use. Blocking it would shut them out of the catalog."));
    }
    let (share, total) = app.events.share_of(net);
    if total >= 50 && share >= 0.5 {
        return Some(format!(
            "{}% of all visitors appear to come from {net}. It is almost certainly a proxy or relay in front of Koha, so blocking it would block everyone. Add it to Trusted proxies instead.",
            (share * 100.0).round()
        ));
    }
    None
}

fn relays_json(app: &App) -> Value {
    let rt = app.rt.load();
    json!({
        "auto_trusted": app.relays.auto.load().iter().map(|ip| ip.to_string()).collect::<Vec<_>>(),
        "enabled": rt.cfg.client_ip.auto_trust_relay,
        "candidates": app.relays.candidates().into_iter().take(10).map(|(ip, requests, forwarded)| json!({
            "ip": ip.to_string(), "requests": requests, "forwarded": forwarded, "trusted": rt.ips.is_trusted(&ip),
        })).collect::<Vec<_>>(),
    })
}

fn proxy_suspect_json(app: &App) -> Value {
    match app.events.proxy_suspect(100, 0.6) {
        Some((ip, share)) if !app.relay_trusted(&ipnet::IpNet::from(ip)) => json!({ "ip": ip.to_string(), "share": share }),
        _ => Value::Null,
    }
}

fn stats_json(app: &App, window: usize, top: usize) -> Value {
    let now = now_secs();
    let t = |v: Verdict| app.events.totals[v.index()].load(Relaxed);
    json!({
        "now": now,
        "totals": {
            "allow": t(Verdict::Allow),
            "pass": t(Verdict::Pass),
            "challenge": t(Verdict::Challenge),
            "deny": t(Verdict::Deny),
            "throttle": t(Verdict::Throttle),
            "solved": app.events.totals[crate::events::KIND_SOLVED].load(Relaxed),
            "failed_challenges": app.events.failed_challenges.load(Relaxed),
            "upstream_errors": app.events.upstream_errors.load(Relaxed),
            "not_found": app.events.not_found.load(Relaxed),
        },
        "series": app.events.series(now, window),
        "top_ips": app.events.top_ips(top),
        "proxy_suspect": proxy_suspect_json(app),
        "crawler_groups": app.events.crawler_groups(8, 5),
        "reached": app.events.top_reached(8).into_iter().map(|(why, page, count)| json!({"why": why, "page": page, "count": count})).collect::<Vec<_>>(),
        "top_rules": app.events.top_rules(top).into_iter().map(|(rule, count)| json!({"rule": rule, "count": count})).collect::<Vec<_>>(),
        "tracked_ips": app.events.tracked_ips(),
        "limiter_entries": app.limiter.len(),
        "bans": app.bans.list().len(),
    })
}

fn metrics_text(app: &App) -> String {
    let rt = app.rt.load();
    let inst = &rt.cfg.instance;
    let mut s = String::with_capacity(1024);
    s.push_str("# HELP koha_sentinel_requests_total Requests by decision.\n# TYPE koha_sentinel_requests_total counter\n");
    for v in Verdict::ALL {
        s.push_str(&format!(
            "koha_sentinel_requests_total{{instance=\"{inst}\",decision=\"{}\"}} {}\n",
            v.as_str(),
            app.events.totals[v.index()].load(Relaxed)
        ));
    }
    let mut gauge = |name: &str, help: &str, kind: &str, val: u64| {
        s.push_str(&format!("# HELP {name} {help}\n# TYPE {name} {kind}\n{name}{{instance=\"{inst}\"}} {val}\n"));
    };
    gauge("koha_sentinel_challenges_solved_total", "Challenges solved.", "counter", app.events.totals[crate::events::KIND_SOLVED].load(Relaxed));
    gauge("koha_sentinel_challenges_failed_total", "Challenge answers rejected.", "counter", app.events.failed_challenges.load(Relaxed));
    gauge("koha_sentinel_not_found_total", "Let-through requests that ended on a not-found page.", "counter", app.events.not_found.load(Relaxed));
    gauge("koha_sentinel_upstream_errors_total", "Errors talking to Koha.", "counter", app.events.upstream_errors.load(Relaxed));
    gauge("koha_sentinel_under_attack", "1 while under-attack mode is on.", "gauge", app.adaptive.active(now_secs(), rt.cfg.adaptive.enabled) as u64);
    gauge("koha_sentinel_uptime_seconds", "Seconds since start.", "gauge", app.started.elapsed().as_secs());
    s
}

/// Server-sent events stream of the live feed.
fn sse(app: &App) -> Response<Body> {
    use tokio::sync::broadcast::error::RecvError;
    let stream = unfold(app.events.subscribe(), |mut rx| async move {
        loop {
            let frame = match tokio::time::timeout(std::time::Duration::from_secs(15), rx.recv()).await {
                Err(_) => Bytes::from_static(b": keep-alive\n\n"),
                Ok(Ok(ev)) => match serde_json::to_string(&ev) {
                    Ok(js) => Bytes::from(format!("id: {}\ndata: {js}\n\n", ev.seq)),
                    Err(_) => continue,
                },
                Ok(Err(RecvError::Lagged(n))) => Bytes::from(format!("event: lagged\ndata: {n}\n\n")),
                Ok(Err(RecvError::Closed)) => return None,
            };
            return Some((Ok::<_, BoxError>(Frame::data(frame)), rx));
        }
    });
    let mut r = Response::new(StreamBody::new(stream).boxed());
    r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("text/event-stream"));
    r.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    r
}

/// Minimal `stream::unfold` so we do not need the futures crate.
fn unfold<T, F, Fut, Item>(seed: T, f: F) -> Unfold<T, F, Fut>
where
    F: FnMut(T) -> Fut,
    Fut: std::future::Future<Output = Option<(Item, T)>>,
{
    Unfold { f, state: Some(seed), fut: None }
}

pub struct Unfold<T, F, Fut> {
    f: F,
    state: Option<T>,
    fut: Option<std::pin::Pin<Box<Fut>>>,
}

impl<T, F, Fut> Unpin for Unfold<T, F, Fut> {}

impl<T, F, Fut, Item> futures_core::Stream for Unfold<T, F, Fut>
where
    F: FnMut(T) -> Fut,
    Fut: std::future::Future<Output = Option<(Item, T)>>,
{
    type Item = Item;
    fn poll_next(mut self: std::pin::Pin<&mut Self>, cx: &mut std::task::Context<'_>) -> std::task::Poll<Option<Item>> {
        let this = &mut *self;
        if this.fut.is_none() {
            let Some(state) = this.state.take() else { return std::task::Poll::Ready(None) };
            this.fut = Some(Box::pin((this.f)(state)));
        }
        match this.fut.as_mut().unwrap().as_mut().poll(cx) {
            std::task::Poll::Pending => std::task::Poll::Pending,
            std::task::Poll::Ready(None) => {
                this.fut = None;
                std::task::Poll::Ready(None)
            }
            std::task::Poll::Ready(Some((item, state))) => {
                this.fut = None;
                this.state = Some(state);
                std::task::Poll::Ready(Some(item))
            }
        }
    }
}


pub async fn handle(app: Arc<App>, req: Request<Incoming>) -> Response<Body> {
    let path = req.uri().path().to_string();
    let query = req.uri().query().unwrap_or("").to_string();
    let method = req.method().clone();

    if path == "/healthz" {
        return json_resp(StatusCode::OK, json!({ "ok": true, "version": VERSION }));
    }
    if !authorized(&app, &req) {
        return json_resp(StatusCode::UNAUTHORIZED, json!({ "error": "missing or wrong bearer token" }));
    }
    let num = |name: &str, default: usize| query_param(&query, name).and_then(|v| v.parse().ok()).unwrap_or(default);

    match (&method, path.as_str()) {
        (&Method::GET, "/api/v1/status") => json_resp(StatusCode::OK, status_json(&app)),
        (&Method::GET, "/api/v1/stats") => json_resp(StatusCode::OK, stats_json(&app, num("window", 300), num("top", 20).min(200))),
        (&Method::GET, "/api/v1/events") => {
            let since = num("since", 0) as u64;
            let events = app.events.since(since, num("limit", 200).min(2000));
            json_resp(StatusCode::OK, json!({ "last_seq": app.events.last_seq(), "events": events }))
        }
        (&Method::GET, "/api/v1/events/stream") => sse(&app),
        (&Method::GET, "/api/v1/logs") => {
            let Some(h) = app.events.history.get() else { return bad("log history is not available") };
            let now = crate::util::now_ms();
            let secs = |name: &str| query_param(&query, name).and_then(|v| v.parse::<u64>().ok());
            let opt = |name: &str| query_param(&query, name).map(|v| v.trim().to_string()).filter(|v| !v.is_empty());
            let net = match opt("ip") {
                Some(v) => match crate::clientip::parse_net(&v) {
                    Ok(n) => Some(n),
                    Err(_) => return bad("That is not an IP address or network."),
                },
                None => None,
            };
            let q = crate::history::Query {
                from_ms: secs("from").map(|s| s * 1000).unwrap_or(now.saturating_sub(24 * 3_600_000)),
                to_ms: secs("to").map(|s| s * 1000 + 999).unwrap_or(now),
                before_ms: secs("before"),
                net,
                actions: opt("action").map(|v| v.split(',').map(str::to_string).collect()).unwrap_or_default(),
                rule: opt("rule"),
                country: opt("country"),
                region: opt("region"),
                city: opt("city"),
                page: opt("page"),
                text: opt("text").map(|t| t.to_ascii_lowercase()),
                limit: num("limit", 200).clamp(1, 1000),
            };
            let h_dir_ok = h.dir().is_dir();
            let result = tokio::task::block_in_place(|| h.search(&q));
            let (bytes, files, oldest) = h.usage();
            json_resp(StatusCode::OK, json!({
                "from": q.from_ms / 1000, "to": q.to_ms / 1000, "available": h_dir_ok,
                "usage": { "bytes": bytes, "days": files, "oldest_day": oldest },
                "history_days": app.rt.load().cfg.events.history_days,
                "result": result,
            }))
        }
        // Everything the dashboard needs in one round trip.
        (&Method::GET, "/api/v1/dashboard") => {
            let since = num("since", 0) as u64;
            json_resp(StatusCode::OK, json!({
                "status": status_json(&app),
                "stats": stats_json(&app, num("window", 300), num("top", 20).min(200)),
                "events": app.events.since(since, num("limit", 200).min(2000)),
                "bans": app.bans.list(),
            }))
        }
        (&Method::GET, "/metrics") => {
            let mut r = Response::new(full(metrics_text(&app)));
            r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("text/plain; version=0.0.4"));
            r
        }
        (&Method::GET, "/api/v1/config") => json_resp(StatusCode::OK, serde_json::to_value(&app.rt.load().cfg).unwrap_or(Value::Null)),
        (&Method::POST, "/api/v1/config/validate") => {
            let body = match read_body(req).await { Ok(b) => b, Err(r) => return r };
            let checks = tokio::task::block_in_place(|| examine(&app, &body));
            json_resp(StatusCode::OK, verdict(&checks))
        }
        // Validate, write atomically, then switch over. A bad config never lands.
        (&Method::PUT, "/api/v1/config") => {
            let body = match read_body(req).await { Ok(b) => b, Err(r) => return r };
            let checks = tokio::task::block_in_place(|| examine(&app, &body));
            if let Some(f) = checks.iter().find(|f| f.level == "stop") {
                return json_resp(StatusCode::BAD_REQUEST, json!({ "error": f.text, "checks": checks }));
            }
            let tmp = app.config_path.with_extension("tmp");
            if let Err(e) = std::fs::write(&tmp, &body).and_then(|_| std::fs::rename(&tmp, &app.config_path)) {
                return json_resp(StatusCode::INTERNAL_SERVER_ERROR, json!({ "error": format!("writing config: {e}") }));
            }
            match app.reload() {
                Ok(()) => json_resp(StatusCode::OK, json!({ "ok": true, "checks": checks })),
                Err(e) => json_resp(StatusCode::INTERNAL_SERVER_ERROR, json!({ "error": e })),
            }
        }
        (&Method::POST, "/api/v1/reload") => match app.reload() {
            Ok(()) => json_resp(StatusCode::OK, json!({ "ok": true })),
            Err(e) => bad(e),
        },
        // Where a member of staff is right now, as Koha's staff pages saw it:
        // {"forwarded": "X-Forwarded-For", "cloudflare": "CF-Connecting-IP",
        //  "library": ["branch networks"]}. Only the address is kept.
        (&Method::POST, "/api/v1/staff") => {
            let body = match read_body(req).await { Ok(b) => b, Err(r) => return r };
            let Ok(v) = serde_json::from_slice::<Value>(&body) else { return bad("body must be JSON") };
            if let Some(list) = v["library"].as_array() {
                app.staff.set_library(list.iter().filter_map(|x| parse_ban_target(x.as_str()?.trim()).ok()).collect());
            }
            let mut h = http::HeaderMap::new();
            for (from, to) in [("forwarded", "x-forwarded-for"), ("cloudflare", "cf-connecting-ip")] {
                if let Some(x) = v[from].as_str().and_then(|s| HeaderValue::from_str(s).ok()) {
                    h.insert(to, x);
                }
            }
            let mut noted = None;
            if h.contains_key("x-forwarded-for") {
                let ip = app.rt.load().ips.resolve_with(None, &h, &app.relays.auto.load()).ip;
                // Never a relay: that would exempt everyone behind it.
                let net = ipnet::IpNet::from(ip);
                if !ip.is_loopback() && !ip.is_unspecified() && !app.relay_trusted(&net) && !app.relays.forwarded_through(&net) {
                    app.staff.note(ip, app.geo.lookup(&ip), now_secs());
                    noted = Some(ip.to_string());
                }
            }
            json_resp(StatusCode::OK, json!({ "ok": true, "noted": noted }))
        }
        (&Method::GET, "/api/v1/staff") => json_resp(StatusCode::OK, json!({ "seen": app.staff.outside(now_secs()) })),
        (&Method::GET, "/api/v1/bans") => json_resp(StatusCode::OK, json!({ "bans": app.bans.list() })),
        (&Method::POST, "/api/v1/bans") => {
            let body = match read_body(req).await { Ok(b) => b, Err(r) => return r };
            let Ok(v) = serde_json::from_slice::<Value>(&body) else { return bad("body must be JSON") };
            let Some(target) = v.get("target").and_then(Value::as_str) else { return bad("missing \"target\" (IP or CIDR)") };
            let mut net = match parse_ban_target(target) { Ok(n) => n, Err(e) => return bad(e) };
            // A single IPv6 address is easy to step away from inside its /64,
            // so blocking one blocks the /64 it belongs to.
            if let ipnet::IpNet::V6(n) = net
                && n.prefix_len() == 128
            {
                net = ipnet::IpNet::V6(ipnet::Ipv6Net::new(n.addr(), 64).unwrap().trunc());
            }
            if net.prefix_len() < 8 {
                return bad("refusing to ban a network larger than /8");
            }
            if let Some(reason) = ban_would_lock_out(&app, &net) {
                return bad(reason);
            }
            let now = now_secs();
            let ttl = v.get("ttl_secs").and_then(Value::as_u64).unwrap_or(0);
            let ban = Ban {
                net,
                expires: if ttl == 0 { 0 } else { now + ttl },
                reason: v.get("reason").and_then(Value::as_str).unwrap_or("manual").chars().take(120).collect(),
                created: now,
            };
            app.bans.add(ban.clone());
            tracing::info!(target = %net, ttl, "ban added");
            json_resp(StatusCode::OK, json!({ "ok": true, "ban": ban }))
        }
        (&Method::DELETE, "/api/v1/bans") => {
            let Some(target) = query_param(&query, "target") else { return bad("missing ?target=") };
            match parse_ban_target(&target) {
                Ok(net) => json_resp(StatusCode::OK, json!({ "ok": true, "removed": app.bans.remove(&net) })),
                Err(e) => bad(e),
            }
        }
        (&Method::GET, "/api/v1/regions") => {
            let cc = query_param(&query, "cc").unwrap_or_default();
            json_resp(StatusCode::OK, json!({ "cc": cc.to_ascii_uppercase(), "regions": app.geo.region_names(&cc) }))
        }
        (&Method::DELETE, "/api/v1/country-blocks") => {
            let Some(cc) = query_param(&query, "cc").filter(|c| c.len() == 2 && c.chars().all(|x| x.is_ascii_alphanumeric())) else {
                return bad("missing ?cc= with a two-letter country code");
            };
            json_resp(StatusCode::OK, json!({ "ok": true, "removed": app.countries.unblock(&cc) }))
        }
        (&Method::DELETE, "/api/v1/bans/all") => json_resp(StatusCode::OK, json!({ "ok": true, "removed": app.bans.clear() })),
        (&Method::GET, "/api/v1/relays") => json_resp(StatusCode::OK, relays_json(&app)),
        // Find the relay again: forget the automatic choice and decide anew
        // from what has been seen.
        (&Method::POST, "/api/v1/relays/recheck") => {
            let rt = app.rt.load();
            let (forgot, found) = app.relays.recheck(rt.cfg.client_ip.auto_trust_relay, |ip| rt.ips.is_trusted(ip));
            let mut v = relays_json(&app);
            v["forgot"] = json!(forgot.iter().map(|ip| ip.to_string()).collect::<Vec<_>>());
            v["found"] = json!(found.map(|ip| ip.to_string()));
            json_resp(StatusCode::OK, v)
        }
        // Start over: lift every block made by hand or automatically.
        (&Method::POST, "/api/v1/start-over") => {
            json_resp(StatusCode::OK, json!({ "ok": true, "bans": app.bans.clear(), "countries": app.countries.unblock_all() }))
        }
        // {"on": true, "secs": 3600}  (secs 0 = until switched off)
        (&Method::POST, "/api/v1/attack") => {
            let body = match read_body(req).await { Ok(b) => b, Err(r) => return r };
            let Ok(v) = serde_json::from_slice::<Value>(&body) else { return bad("body must be JSON") };
            let on = v.get("on").and_then(Value::as_bool).unwrap_or(false);
            let secs = v.get("secs").and_then(Value::as_u64).unwrap_or(0);
            let until = match (on, secs) {
                (false, _) => 0,
                (true, 0) => u64::MAX,
                (true, s) => now_secs() + s,
            };
            app.adaptive.forced_until.store(until, Relaxed);
            crate::app::save_forced(app.config_path.parent().unwrap_or(std::path::Path::new(".")), until);
            if !on {
                app.adaptive.until.store(0, Relaxed);
            }
            json_resp(StatusCode::OK, json!({ "ok": true, "under_attack": on }))
        }
        // Exit so systemd starts the (possibly updated) binary again.
        (&Method::POST, "/api/v1/restart") => {
            app.restart_requested.store(true, Relaxed);
            app.shutdown.notify_waiters();
            json_resp(StatusCode::OK, json!({ "ok": true }))
        }
        _ => plain(StatusCode::NOT_FOUND, "Not found\n"),
    }
}

/// Refuses blocking a country that real readers come from, unless regions
/// set to "always check" or "always let through" cover most of its traffic.
/// Every blocked country is checked on each save, not only new ones, so a
/// block made before readers arrived is caught the next time.
fn country_lockout(app: &App, body: &[u8]) -> Option<String> {
    let cfg = Config::parse(std::str::from_utf8(body).ok()?).ok()?;
    let now = now_secs();
    let mains = crate::app::main_reader_countries(app, now);
    if mains.is_empty() {
        return None;
    }
    let day = app.countries.day(now);
    let total: u64 = day.iter().map(|x| x.1).sum();
    let regions = app.regions.day(now);
    let open: Vec<String> = cfg.policy.check_regions.iter().chain(&cfg.policy.allow_regions).map(|r| r.trim().to_lowercase()).collect();
    for c in &cfg.policy.block_countries {
        let c = c.trim().to_ascii_uppercase();
        if !mains.iter().any(|m| m.eq_ignore_ascii_case(&c)) {
            continue;
        }
        let requests = day.iter().find(|x| x.0 == c).map_or(0, |x| x.1);
        let prefix = format!("{}:", c.to_lowercase());
        let covered: u64 = regions.iter().filter(|(r, _)| {
            let r = r.to_lowercase();
            r.starts_with(&prefix) && open.contains(&r)
        }).map(|x| x.1).sum();
        if requests > 0 && covered * 2 > requests {
            continue;
        }
        let share = if total > 0 { format!(" ({}% of today's requests)", (requests as f64 * 100.0 / total as f64).round()) } else { String::new() };
        return Some(format!(
            "Most of your readers come from {c}{share}. Blocking {c} would shut them out of the catalog. Block the regions you don't want instead, or first set the regions your readers are in to \"always check\" or \"always let through\"."
        ));
    }
    None
}

/// Refuses an "always blocked" entry that covers a relay in front of Koha:
/// every visitor arrives through it, so it would block everyone.
fn relay_in_deny_list(app: &App, body: &[u8]) -> Option<String> {
    let cfg = Config::parse(std::str::from_utf8(body).ok()?).ok()?;
    for item in &cfg.policy.deny_cidrs {
        let Ok(net) = parse_ban_target(item.trim()) else { continue };
        if app.relay_trusted(&net) || app.relays.forwarded_through(&net) {
            return Some(format!("\"{}\" under Always blocked covers the relay in front of Koha. Every visitor arrives through it, so it would block everyone.", item.trim()));
        }
    }
    for a in cfg.policy.apps.iter().filter(|a| a.enabled) {
        for item in &a.cidrs {
            let Ok(net) = parse_ban_target(item.trim()) else { continue };
            if app.relay_trusted(&net) || app.relays.forwarded_through(&net) {
                return Some(format!("\"{}\" under {} covers the relay in front of Koha. Every visitor arrives through it, so it would let everyone skip protection.", item.trim(), a.name.trim()));
            }
        }
    }
    None
}

fn build(body: &[u8]) -> Result<Runtime, String> {
    let text = std::str::from_utf8(body).map_err(|_| "config is not UTF-8".to_string())?;
    Runtime::build(Config::parse(text).map_err(|e| e.to_string())?)
}

/// The safety check every change goes through before it takes effect.
fn examine(app: &App, body: &[u8]) -> Vec<Finding> {
    let new = match build(body) {
        Ok(rt) => rt,
        Err(e) => return vec![safety::stop("invalid", e)],
    };
    // A list downloaded a moment ago counts.
    app.bad.refresh();
    let mut out = Vec::new();
    if new.cfg.server.mode != Mode::Off {
        out.extend(country_lockout(app, body).map(|e| safety::stop("country", e)));
        out.extend(relay_in_deny_list(app, body).map(|e| safety::stop("relay", e)));
    }
    let old = app.rt.load();
    out.extend(safety::report(&new, &safety::Situation { staff: &app.staff, now: now_secs(), old: Some(&old), app: Some(app) }));
    out
}

pub fn verdict(checks: &[Finding]) -> Value {
    match checks.iter().find(|f| f.level == "stop") {
        Some(f) => json!({ "ok": false, "error": f.text, "checks": checks }),
        None => json!({ "ok": true, "checks": checks }),
    }
}
