//! Shared state and the request path: decide, then challenge, refuse or proxy.

use crate::challenge::Challenger;
use crate::clientip::{ClientIpResolver, canonical, parse_net, subnet_of};
use crate::badlist::BadList;
use crate::config::{Config, InjectionMode, KnownBadMode, Mode};
use crate::dnsverify::DnsVerifier;
use crate::events::{Event, Events, KIND_SOLVED};
use crate::i18n::{self, Lang};
use crate::inject::{Attack, Kind};
use crate::policy::{Decision, Policy, RequestView, Verdict};
use crate::proxy::{Body, ProxyError, Upstream, full};
use crate::ratelimit::RateLimiter;
use crate::util::{self, now_ms, now_secs};
use arc_swap::ArcSwap;
use dashmap::DashMap;
use http::{HeaderValue, Method, Request, Response, StatusCode, header};
use hyper::body::Incoming;
use ipnet::IpNet;
use serde::{Deserialize, Serialize};
use std::net::IpAddr;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering::Relaxed};
use std::sync::{Arc, Mutex, RwLock};
use std::time::Instant;

pub const VERSION: &str = env!("CARGO_PKG_VERSION");
pub const INTERNAL_PREFIX: &str = "/koha-sentinel/";

static CHALLENGE_HTML: &str = include_str!("../assets/challenge.html");
static CHALLENGE_JS: &str = include_str!("../assets/challenge.js");
static CHALLENGE_CSS: &str = include_str!("../assets/challenge.css");
static WORKER_JS: &str = include_str!("../assets/worker.js");
static POW_WASM: &[u8] = include_bytes!("../assets/pow.wasm");
static MASCOT_SVG: &str = include_str!("../assets/mascot.svg");

/// Everything derived from one config file. Swapped atomically on reload.
pub struct Runtime {
    pub cfg: Config,
    pub policy: Policy,
    pub ips: ClientIpResolver,
    pub upstream: Upstream,
    pub loaded_at: u64,
    /// Cloud and hosting networks (AS numbers) that always get the check.
    pub cloud_asns: std::collections::HashSet<u32>,
}

impl Runtime {
    pub fn build(cfg: Config) -> Result<Runtime, String> {
        if cfg.instance.is_empty()
            || !cfg.instance.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
        {
            return Err(format!("instance {:?} is not a valid Koha instance name", cfg.instance));
        }
        if !(1..=32).contains(&cfg.challenge.difficulty) || !(1..=32).contains(&cfg.challenge.attack_difficulty) {
            return Err("challenge difficulty must be between 1 and 32 bits".into());
        }
        if !matches!(cfg.challenge.bind.as_str(), "subnet" | "ip" | "none") {
            return Err("challenge.bind must be \"subnet\", \"ip\" or \"none\"".into());
        }
        if !cfg.challenge.cookie_name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
            || cfg.challenge.cookie_name.is_empty()
        {
            return Err("challenge.cookie_name may only hold letters, digits, - and _".into());
        }
        u32::from_str_radix(&cfg.server.socket_mode, 8).map_err(|_| "server.socket_mode must be octal, e.g. \"0660\"")?;
        let policy = Policy::compile(&cfg)?;
        crate::safety::check_alerts(&cfg)?;
        // Off lets everyone through, so it is always allowed.
        if cfg.server.mode != Mode::Off {
            crate::safety::check(&cfg, &policy)?;
        }
        Ok(Runtime {
            policy,
            ips: ClientIpResolver::new(&cfg.client_ip)?,
            upstream: Upstream::new(&cfg.server.upstream, cfg.routes.clone(), cfg.server.upstream_timeout_secs)?,
            loaded_at: now_secs(),
            cloud_asns: crate::cloud::asn_set(&cfg.policy.cloud_check.extra_asns, &cfg.policy.cloud_check.exempt_asns),
            cfg,
        })
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Ban {
    pub net: IpNet,
    /// Unix seconds; 0 = until removed.
    pub expires: u64,
    pub reason: String,
    pub created: u64,
}

/// Bans placed from the dashboard. Survive restarts via `bans.json`.
pub struct Bans {
    exact: DashMap<IpAddr, Ban>,
    nets: RwLock<Vec<Ban>>,
    file: PathBuf,
}

impl Bans {
    pub fn load(file: PathBuf) -> Self {
        let bans = Self { exact: DashMap::new(), nets: RwLock::new(Vec::new()), file };
        if let Ok(text) = std::fs::read_to_string(&bans.file) {
            match serde_json::from_str::<Vec<Ban>>(&text) {
                Ok(list) => list.into_iter().for_each(|b| bans.insert(b)),
                Err(e) => tracing::warn!("ignoring unreadable {}: {e}", bans.file.display()),
            }
        }
        bans
    }

    fn insert(&self, ban: Ban) {
        if ban.net.prefix_len() == ban.net.max_prefix_len() {
            self.exact.insert(ban.net.addr(), ban);
        } else {
            let mut nets = self.nets.write().unwrap();
            nets.retain(|b| b.net != ban.net);
            nets.push(ban);
        }
    }

    pub fn add(&self, ban: Ban) {
        self.insert(ban);
        self.save();
    }

    pub fn remove(&self, net: &IpNet) -> bool {
        let removed = if net.prefix_len() == net.max_prefix_len() {
            self.exact.remove(&net.addr()).is_some()
        } else {
            let mut nets = self.nets.write().unwrap();
            let before = nets.len();
            nets.retain(|b| &b.net != net);
            nets.len() != before
        };
        if removed {
            self.save();
        }
        removed
    }

    /// Drops the bans placed automatically for missing pages.
    fn drop_missing_page_bans(&self) {
        let auto = |b: &Ban| b.expires != 0 && b.reason.contains(MISSING_PAGES_REASON);
        let before = self.exact.len() + self.nets.read().unwrap().len();
        self.exact.retain(|_, b| !auto(b));
        self.nets.write().unwrap().retain(|b| !auto(b));
        if before != self.exact.len() + self.nets.read().unwrap().len() {
            self.save();
        }
    }

    /// Drops every ban (emergency switch).
    pub fn clear(&self) -> usize {
        let n = self.exact.len() + self.nets.read().unwrap().len();
        self.exact.clear();
        self.nets.write().unwrap().clear();
        self.save();
        n
    }

    pub fn find(&self, ip: &IpAddr, now: u64) -> Option<String> {
        let live = |b: &Ban| b.expires == 0 || b.expires > now;
        if let Some(b) = self.exact.get(ip) {
            if live(&b) {
                return Some(b.reason.clone());
            }
        }
        let nets = self.nets.read().unwrap();
        nets.iter().find(|b| live(b) && b.net.contains(ip)).map(|b| b.reason.clone())
    }

    pub fn list(&self) -> Vec<Ban> {
        let mut v: Vec<Ban> = self.exact.iter().map(|e| e.value().clone()).collect();
        v.extend(self.nets.read().unwrap().iter().cloned());
        v.sort_by_key(|b| std::cmp::Reverse(b.created));
        v
    }

    pub fn prune(&self, now: u64) {
        let dead = |b: &Ban| b.expires != 0 && b.expires <= now;
        let before = self.exact.len() + self.nets.read().unwrap().len();
        self.exact.retain(|_, b| !dead(b));
        self.nets.write().unwrap().retain(|b| !dead(b));
        if before != self.exact.len() + self.nets.read().unwrap().len() {
            self.save();
        }
    }

    fn save(&self) {
        let tmp = self.file.with_extension("json.tmp");
        let ok = serde_json::to_vec_pretty(&self.list())
            .map_err(|e| e.to_string())
            .and_then(|data| std::fs::write(&tmp, data).map_err(|e| e.to_string()))
            .and_then(|_| std::fs::rename(&tmp, &self.file).map_err(|e| e.to_string()));
        if let Err(e) = ok {
            tracing::warn!("could not save {}: {e}", self.file.display());
        }
    }
}

/// Flips to "under attack" when hot routes get hammered.
#[derive(Default)]
pub struct Adaptive {
    second: AtomicU64,
    count: AtomicU32,
    /// Unix seconds until which attack mode holds (set by the detector).
    pub until: AtomicU64,
    /// When the detector last saw an attack begin.
    pub began: AtomicU64,
    /// Manual override from the dashboard: unix seconds, u64::MAX = until switched off.
    pub forced_until: AtomicU64,
    pub last_rps: AtomicU32,
}

impl Adaptive {
    pub fn tick_hot(&self, now: u64, threshold: u32, hold: u64) {
        if self.second.swap(now, Relaxed) != now {
            self.last_rps.store(self.count.swap(1, Relaxed), Relaxed);
            return;
        }
        let n = self.count.fetch_add(1, Relaxed) + 1;
        if n >= threshold.max(1) {
            if self.until.load(Relaxed) <= now {
                self.began.store(now, Relaxed);
            }
            self.until.store(now + hold, Relaxed);
        }
    }
    pub fn active(&self, now: u64, enabled: bool) -> bool {
        self.forced_until.load(Relaxed) > now || (enabled && self.until.load(Relaxed) > now)
    }
}

/// A manual under-attack switch survives restarts and upgrades.
fn load_forced(file: &std::path::Path) -> u64 {
    std::fs::read_to_string(file).ok().and_then(|s| s.trim().parse().ok()).filter(|&u| u > now_secs()).unwrap_or(0)
}

pub fn save_forced(dir: &std::path::Path, until: u64) {
    let file = dir.join("attack-forced");
    let r = if until == 0 { std::fs::remove_file(&file).or_else(|e| if e.kind() == std::io::ErrorKind::NotFound { Ok(()) } else { Err(e) }) } else { std::fs::write(&file, until.to_string()) };
    if let Err(e) = r {
        tracing::warn!("cannot save under-attack switch to {}: {e}", file.display());
    }
}

/// Relays found automatically: a private address that carries most visitors
/// and passes their public addresses on. Kept in `auto-trusted.json`.
pub struct Relays {
    seen: DashMap<IpAddr, (u64, u64)>,
    pub auto: ArcSwap<Vec<IpAddr>>,
    file: PathBuf,
}

impl Relays {
    fn load(file: PathBuf) -> Self {
        let auto: Vec<IpAddr> = std::fs::read_to_string(&file).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
        Self { seen: DashMap::new(), auto: ArcSwap::from_pointee(auto), file }
    }

    /// Counts a request that resolved to a private address, and whether it
    /// carried a public address further back in X-Forwarded-For.
    pub fn note(&self, ip: IpAddr, forwards_public: bool) {
        if self.seen.len() < 1000 || self.seen.contains_key(&ip) {
            let mut e = self.seen.entry(ip).or_insert((0, 0));
            e.0 += 1;
            e.1 += forwards_public as u64;
        }
    }

    /// Private addresses seen so far: (address, requests, requests that
    /// forwarded a public address), busiest first.
    pub fn candidates(&self) -> Vec<(IpAddr, u64, u64)> {
        let mut v: Vec<_> = self.seen.iter().map(|e| (*e.key(), e.value().0, e.value().1)).collect();
        v.sort_by(|a, b| b.1.cmp(&a.1));
        v
    }

    /// Checks again from scratch: forgets the relays trusted automatically,
    /// then trusts the busiest private address that forwards nearly all of
    /// its visitors' public addresses (at least 20 requests seen). Returns
    /// (forgotten, newly trusted).
    pub fn recheck(&self, enabled: bool, already_trusted: impl Fn(&IpAddr) -> bool) -> (Vec<IpAddr>, Option<IpAddr>) {
        let forgot = (**self.auto.load()).clone();
        self.auto.store(Arc::new(Vec::new()));
        let found = if enabled {
            self.candidates().into_iter().find(|(ip, total, fwd)| *total >= 20 && *fwd as f64 >= 0.9 * *total as f64 && !already_trusted(ip)).map(|c| c.0)
        } else {
            None
        };
        if let Some(ip) = found {
            self.auto.store(Arc::new(vec![ip]));
            tracing::warn!("trusting relay {ip} after a manual recheck");
        }
        self.save();
        (forgot, found)
    }

    /// True when an address in `net` has been seen passing public visitor
    /// addresses on, that is, when it is a relay.
    pub fn forwarded_through(&self, net: &ipnet::IpNet) -> bool {
        self.seen.iter().any(|e| e.value().1 > 0 && net.contains(e.key())) || self.auto.load().iter().any(|ip| net.contains(ip))
    }

    fn save(&self) {
        let list = self.auto.load();
        if let Err(e) = std::fs::write(&self.file, serde_json::to_string(&**list).unwrap_or_default()) {
            tracing::warn!("cannot save {}: {e}", self.file.display());
        }
    }

    /// Trusts `suspect` when nearly all of its requests forward a public
    /// address. Returns true when the list changed.
    pub fn consider(&self, enabled: bool, suspect: Option<IpAddr>, already_trusted: impl Fn(&IpAddr) -> bool) -> bool {
        if !enabled {
            if self.auto.load().is_empty() {
                return false;
            }
            self.auto.store(Arc::new(Vec::new()));
            self.save();
            return true;
        }
        let Some(ip) = suspect else { return false };
        if already_trusted(&ip) || self.auto.load().contains(&ip) || !crate::clientip::is_internal(&ip) {
            return false;
        }
        let Some((total, fwd)) = self.seen.get(&ip).map(|e| *e) else { return false };
        if total < 50 || (fwd as f64) < 0.9 * total as f64 {
            return false;
        }
        let mut list = (**self.auto.load()).clone();
        list.push(ip);
        self.auto.store(Arc::new(list));
        self.save();
        tracing::warn!("trusting relay {ip} automatically: it carries most visitors and forwards their real addresses");
        true
    }
}

/// The settings that were last in use without trouble.
pub const LAST_GOOD: &str = "config.last-good.json";

fn says_off(v: &serde_json::Value) -> bool {
    v["server"]["mode"].as_str().is_some_and(|m| m.eq_ignore_ascii_case("off"))
}

/// What to run when the settings file can't be used. Refusing to start would
/// make Apache answer "service unavailable" for the whole catalog, so take
/// the last settings that worked, or else let everything pass.
fn fallback(path: &Path) -> Option<(Runtime, &'static str)> {
    let raw: Option<serde_json::Value> = std::fs::read_to_string(path).ok().and_then(|t| serde_json::from_str(&t).ok());
    if let Ok(mut cfg) = Config::load(&path.with_file_name(LAST_GOOD)) {
        // Switched off by hand in a file with another mistake: off it is.
        if raw.as_ref().is_some_and(says_off) {
            cfg.server.mode = Mode::Off;
        }
        if let Ok(rt) = Runtime::build(cfg) {
            return Some((rt, "The last settings that worked are in use instead."));
        }
    }
    let raw = raw?;
    let mut v = serde_json::json!({});
    for part in ["instance", "server", "routes"] {
        if let Some(x) = raw.get(part) {
            v[part] = x.clone();
        }
    }
    v["server"]["mode"] = "off".into();
    let dir = path.parent().unwrap_or(Path::new("."));
    v["challenge"]["secret_file"] = dir.join("secret.key").to_string_lossy().into();
    let mut cfg = Config::parse(&v.to_string()).ok()?;
    if let Some(d) = raw["challenge"]["secret_file"].as_str() {
        cfg.challenge.secret_file = dir.join(d);
    }
    cfg.server.admin_token_file = dir.join(&cfg.server.admin_token_file);
    Runtime::build(cfg).ok().map(|rt| (rt, "Protection is off and everyone is let through until the settings are saved again."))
}

pub struct App {
    pub rt: ArcSwap<Runtime>,
    pub config_path: PathBuf,
    pub limiter: RateLimiter,
    pub challenger: Challenger,
    pub events: Events,
    pub dns: DnsVerifier,
    pub bans: Bans,
    pub adaptive: Adaptive,
    pub relays: Relays,
    pub geo: crate::geo::Geo,
    pub bad: BadList,
    pub staff: crate::staff::Staff,
    /// Why the settings file isn't in use, when it isn't.
    pub problem: Mutex<Option<String>>,
    /// Requests seen, and how many carried the original address Sentinel's
    /// Apache lines add (see `probe::ORIGINAL`).
    pub seen: AtomicU64,
    pub originals: AtomicU64,
    /// Requests that arrived through a Cloudflare edge, and the last time one did.
    pub cloudflare_seen: AtomicU64,
    pub cloudflare_last: AtomicU64,
    /// Missing pages per address: (count, window start).
    pub misses: DashMap<IpAddr, (u32, u64)>,
    /// When each address last landed on one of Koha's error pages (seconds).
    pub error_hits: DashMap<IpAddr, u64>,
    pub countries: crate::countrywatch::CountryWatch,
    /// Requests per region over the last 24 hours (its block list is unused).
    pub regions: crate::countrywatch::CountryWatch,
    pub admin_token: String,
    pub started: Instant,
    pub started_unix: u64,
    pub in_flight: AtomicU32,
    pub restart_requested: AtomicBool,
    pub shutdown: tokio::sync::Notify,
}

impl App {
    pub fn new(config_path: PathBuf) -> Result<Arc<App>, String> {
        let dir = config_path.parent().map(PathBuf::from).unwrap_or_default();
        let staff = crate::staff::Staff::load(dir.join("staff.json"));
        let last_good = Config::load(&config_path.with_file_name(LAST_GOOD)).ok().and_then(|c| Runtime::build(c).ok());
        let built = Config::load(&config_path).map_err(|e| e.to_string()).and_then(Runtime::build).and_then(|rt| {
            // Settings edited by hand while the gatekeeper was stopped.
            match last_good.as_ref().and_then(|old| crate::safety::staff_lockout(&rt, Some(old), &staff, now_secs(), |_| None)) {
                Some(e) => Err(crate::safety::lockout_text(&e)),
                None => Ok(rt),
            }
        });
        let (rt, problem) = match built {
            Ok(rt) => {
                save_last_good(&config_path);
                (rt, None)
            }
            Err(e) => {
                let Some((rt, what)) = fallback(&config_path) else { return Err(e) };
                tracing::error!("cannot use {}: {e}. {what}", config_path.display());
                (rt, Some(format!("The settings file can't be used: {e} {what}")))
            }
        };
        let challenger = Challenger::from_file(&rt.cfg.challenge.secret_file)
            .map_err(|e| format!("secret file {}: {e}", rt.cfg.challenge.secret_file.display()))?;
        let admin_token = crate::challenge::load_or_create_token(&rt.cfg.server.admin_token_file)
            .map_err(|e| format!("admin token file {}: {e}", rt.cfg.server.admin_token_file.display()))?;
        let events = Events::new(rt.cfg.events.capacity, rt.cfg.events.allow_sample);
        events.configure(rt.cfg.events.allow_sample, rt.cfg.events.log_file.as_deref());
        let _ = events.history.set(crate::history::History::new(dir.join("history"), rt.cfg.events.history_days, rt.cfg.events.history_mb));
        let shared_geo = rt.cfg.client_ip.shared_geo_dir.clone();
        Ok(Arc::new(App {
            dns: DnsVerifier::new(rt.cfg.policy.dns_cache_secs),
            bans: {
                let bans = Bans::load(dir.join("bans.json"));
                // Before 0.1.29 Watch only placed these too, and they would
                // start to bite on the switch to Protect.
                if rt.cfg.server.mode == Mode::Monitor {
                    bans.drop_missing_page_bans();
                }
                bans
            },
            rt: ArcSwap::from_pointee(rt),
            config_path,
            limiter: RateLimiter::default(),
            challenger,
            events,
            adaptive: {
                let a = Adaptive::default();
                a.forced_until.store(load_forced(&dir.join("attack-forced")), Relaxed);
                a
            },
            relays: Relays::load(dir.join("auto-trusted.json")),
            bad: BadList::new(vec![dir.join("geo"), shared_geo.clone()]),
            geo: crate::geo::Geo::new(dir.join("geo"), Some(shared_geo)),
            staff,
            problem: Mutex::new(problem),
            seen: AtomicU64::new(0),
            originals: AtomicU64::new(0),
            cloudflare_seen: AtomicU64::new(0),
            cloudflare_last: AtomicU64::new(0),
            misses: DashMap::new(),
            error_hits: DashMap::new(),
            countries: crate::countrywatch::CountryWatch::load(dir.join("country-blocks.json")),
            regions: crate::countrywatch::CountryWatch::load(dir.join("regions-unused.json")),
            admin_token,
            started: Instant::now(),
            started_unix: now_secs(),
            in_flight: AtomicU32::new(0),
            restart_requested: AtomicBool::new(false),
            shutdown: tokio::sync::Notify::new(),
        }))
    }

    /// Re-reads the config file. On error the running config stays in place.
    pub fn reload(&self) -> Result<(), String> {
        let old = self.rt.load();
        let built = Config::load(&self.config_path).map_err(|e| e.to_string()).and_then(Runtime::build).and_then(|rt| {
            match crate::safety::staff_lockout(&rt, Some(&old), &self.staff, now_secs(), |ip| self.geo.lookup(ip)) {
                Some(e) => Err(crate::safety::lockout_text(&e)),
                None => Ok(rt),
            }
        });
        let rt = match built {
            Ok(rt) => rt,
            Err(e) => {
                // The emergency switch works whatever else is in the file.
                let off = std::fs::read_to_string(&self.config_path).ok().and_then(|t| serde_json::from_str(&t).ok()).is_some_and(|v| says_off(&v));
                if !off {
                    return Err(e);
                }
                let mut cfg = old.cfg.clone();
                cfg.server.mode = Mode::Off;
                self.rt.store(Arc::new(Runtime::build(cfg)?));
                tracing::warn!("switched off, although the settings file has a mistake: {e}");
                *self.problem.lock().unwrap() = Some(format!("The settings file can't be used: {e} Protection is off."));
                return Ok(());
            }
        };
        save_last_good(&self.config_path);
        *self.problem.lock().unwrap() = None;
        if rt.cfg.server.listen != old.cfg.server.listen || rt.cfg.server.admin_listen != old.cfg.server.admin_listen {
            tracing::warn!("listen addresses changed; they take effect after a restart");
        }
        self.events.configure(rt.cfg.events.allow_sample, rt.cfg.events.log_file.as_deref());
        if let Some(h) = self.events.history.get() {
            h.configure(rt.cfg.events.history_days, rt.cfg.events.history_mb);
            h.prune(now_ms());
        }
        self.rt.store(Arc::new(rt));
        self.geo.refresh();
        self.bad.refresh();
        tracing::info!("configuration reloaded");
        Ok(())
    }

    pub fn housekeeping(&self) {
        let (ms, s) = (now_ms(), now_secs());
        self.limiter.prune(ms, 15 * 60 * 1000);
        self.challenger.prune(s);
        self.events.prune(s);
        self.dns.prune(s);
        self.bans.prune(s);
        self.misses.retain(|_, m| s.saturating_sub(m.1) < 3600);
        self.error_hits.retain(|_, t| s.saturating_sub(*t) < 60);
        self.countries.prune(s);
        self.regions.prune(s);
        self.bad.refresh();
        if let Some(h) = self.events.history.get() {
            for name in h.prune(ms) {
                tracing::info!("removed old event history {name}");
            }
        }
    }

    /// Enough requests came by to know that Apache doesn't add the original
    /// address yet.
    pub fn needs_apache_lines(&self) -> bool {
        self.seen.load(Relaxed) >= 20 && self.originals.load(Relaxed) == 0
    }

    pub fn check_relays(&self) {
        let rt = self.rt.load();
        self.relays.consider(rt.cfg.client_ip.auto_trust_relay, self.events.proxy_suspect(100, 0.6).map(|(ip, _)| ip), |ip| rt.ips.is_trusted(ip));
    }

    /// True for configured trusted proxies and relays trusted automatically.
    pub fn relay_trusted(&self, net: &ipnet::IpNet) -> bool {
        self.rt.load().ips.overlaps_trusted(net) || self.relays.auto.load().iter().any(|ip| net.contains(ip))
    }

    /// The hidden trap link's path. Unique per installation, so it cannot be
    /// listed in advance by a crawler author.
    pub fn trap_path(&self) -> String {
        format!("/cgi-bin/koha/opac-archive-{}.pl", self.challenger.tag("trap"))
    }

    fn bind_key(&self, rt: &Runtime, ip: IpAddr) -> String {
        match rt.cfg.challenge.bind.as_str() {
            "ip" => ip.to_string(),
            "none" => String::new(),
            _ => subnet_of(ip, rt.cfg.client_ip.ipv4_subnet, rt.cfg.client_ip.ipv6_subnet).to_string(),
        }
    }
}

fn save_last_good(path: &Path) {
    let to = path.with_file_name(LAST_GOOD);
    let tmp = to.with_extension("tmp");
    if let Err(e) = std::fs::copy(path, &tmp).and_then(|_| std::fs::rename(&tmp, &to)) {
        tracing::warn!("cannot keep a copy of the settings in {}: {e}", to.display());
    }
}

struct Ctx {
    ip: IpAddr,
    country: Option<String>,
    region: Option<String>,
    city: Option<String>,
    /// The network (AS number) the address belongs to, when known.
    asn: Option<u32>,
    method: Method,
    /// As sent, for the logs.
    path: String,
    /// The page it reaches in Koha: what every rule looks at.
    page: String,
    query: String,
    user_agent: String,
    forwarded: String,
    /// The browser asked for an image, script, style or font, not a page.
    asset: bool,
    started: Instant,
}

impl Ctx {
    fn event(&self, action: &'static str, rule: &str, weight: i32, monitor: bool, status: Option<u16>) -> Event {
        Event {
            seq: 0,
            ts: now_ms(),
            ip: self.ip,
            country: self.country.clone(),
            region: self.region.clone(),
            city: self.city.clone(),
            // A trusted application is known by name; its host says nothing more.
            vpn: if rule.starts_with("app: ") { None } else { self.asn.and_then(crate::cloud::vpn) },
            method: self.method.as_str().to_string(),
            path: util::truncate(&self.path, 200).to_string(),
            query: util::truncate(&self.query, 300).to_string(),
            user_agent: util::truncate(&self.user_agent, 200).to_string(),
            action,
            rule: rule.to_string(),
            weight,
            monitor,
            status,
            micros: self.started.elapsed().as_micros() as u64,
            forwarded: self.forwarded.clone(),
        }
    }
}

fn forwarded_chain(h: &http::HeaderMap) -> String {
    let mut out: Vec<&str> = h.get_all("x-forwarded-for").iter().filter_map(|v| v.to_str().ok()).collect();
    let cf = h.get("cf-connecting-ip").and_then(|v| v.to_str().ok()).map(|c| format!("CF-Connecting-IP: {c}"));
    let mut s = out.drain(..).collect::<Vec<_>>().join(", ");
    if let Some(cf) = cf {
        if !s.is_empty() {
            s.push_str("; ");
        }
        s.push_str(&cf);
    }
    util::truncate(&s, 200).to_string()
}

/// The setup script asks for the catalog's home page over the gatekeeper's own
/// socket, to see that Koha answers. That is no visitor, so it is not counted
/// or logged. Apache always names the visitor, so none can pass for it.
fn setup_check<B>(peer: Option<IpAddr>, req: &Request<B>) -> bool {
    peer.is_none()
        && req.uri() == "/cgi-bin/koha/opac-main.pl"
        && req.headers().get(header::USER_AGENT).is_some_and(|v| v == "Mozilla/5.0 (koha-sentinel setup)")
        && !["x-forwarded-for", "x-forwarded-host", "cf-connecting-ip"].iter().any(|h| req.headers().contains_key(*h))
}

/// Entry point for every request Apache hands us.
pub async fn handle(app: Arc<App>, peer: Option<IpAddr>, req: Request<Incoming>) -> Response<Body> {
    let started = Instant::now();
    let rt = app.rt.load_full();
    let mut req = req.map(|b| {
        use http_body_util::BodyExt;
        b.map_err(|e| Box::new(e) as crate::proxy::BoxError).boxed()
    });
    if setup_check(peer, &req) {
        return forward(&app, &rt, req, None).await.0;
    }
    app.seen.fetch_add(1, Relaxed);
    // For Koha this header means nothing, so it goes no further.
    let original = crate::probe::original(req.headers());
    if req.headers_mut().remove(crate::probe::ORIGINAL).is_some() {
        app.originals.fetch_add(1, Relaxed);
    }
    let path = req.uri().path();

    if rt.cfg.server.mode == Mode::Off && !path.starts_with(INTERNAL_PREFIX) {
        return forward(&app, &rt, req, None).await.0;
    }

    let auto = app.relays.auto.load();
    let client = rt.ips.resolve_with(peer.map(canonical), req.headers(), &auto);
    // A private address that passes public ones on is a relay in front of
    // Koha (a VPN, load balancer or proxy) that is not trusted yet. Until it
    // is, every visitor shares its address, so nothing is enforced against
    // it: one speed limit or block would shut out everyone at once.
    let mut relay_pending = false;
    if crate::clientip::is_internal(&client.ip) && !auto.contains(&client.ip) {
        let fwd = crate::clientip::forwards_public(req.headers());
        app.relays.note(client.ip, fwd);
        relay_pending = fwd && !rt.ips.is_trusted(&client.ip);
    }
    // Country: Cloudflare's header when the request came through Cloudflare,
    // otherwise the local database when it is switched on.
    let country = if client.via_cloudflare {
        app.cloudflare_seen.fetch_add(1, Relaxed);
        app.cloudflare_last.store(now_secs(), Relaxed);
        req.headers()
            .get("cf-ipcountry")
            .and_then(|v| v.to_str().ok())
            .map(|s| util::truncate(s, 2).to_ascii_uppercase())
            .filter(|s| s.len() == 2 && s != "XX" && s != "T1")
    } else if rt.cfg.client_ip.country_db {
        app.geo.lookup(&client.ip)
    } else {
        None
    };
    // Region and city: Cloudflare's visitor-location headers when it sends
    // them (its "Add visitor location headers" setting), otherwise the
    // city table.
    let header = |n: &str| req.headers().get(n).and_then(|v| v.to_str().ok()).map(str::trim).filter(|s| !s.is_empty()).map(|s| util::truncate(s, 80).to_string());
    let (region, city) = match (client.via_cloudflare, country.as_deref(), header("cf-region")) {
        (true, Some(cc), Some(name)) => (Some(format!("{cc}:{name}")), header("cf-ipcity")),
        _ => app.geo.place(&client.ip).unwrap_or((None, None)),
    };
    let mut ctx = Ctx {
        ip: client.ip,
        country,
        region,
        city,
        asn: app.geo.asn(&client.ip),
        method: req.method().clone(),
        path: path.to_string(),
        page: util::page_path(path),
        query: req.uri().query().unwrap_or("").to_string(),
        user_agent: req.headers().get(header::USER_AGENT).and_then(|v| v.to_str().ok()).unwrap_or("").to_string(),
        forwarded: forwarded_chain(req.headers()),
        asset: wants_asset(req.headers()),
        started,
    };

    if let Some(rest) = ctx.path.strip_prefix(INTERNAL_PREFIX) {
        return internal(&app, &rt, &ctx, rest, &req);
    }

    let now = now_secs();
    if rt.cfg.policy.trap.enabled && ctx.page == app.trap_path() {
        return sprung_trap(&app, &rt, &ctx, now, relay_pending);
    }
    let bind = app.bind_key(&rt, ctx.ip);
    // A pass covers a set number of search and record pages; after that the
    // check is asked again, so one solve cannot fuel a long crawl.
    let pass_id = util::cookie(req.headers(), &rt.cfg.challenge.cookie_name)
        .and_then(|c| app.challenger.verify_pass(c, &bind, &ctx.user_agent, now))
        .map(str::to_string);
    // Watch only (or a relay not trusted yet): record, never act.
    let monitor = rt.cfg.server.mode == Mode::Monitor || relay_pending;
    let has_pass = pass_id.as_deref().is_some_and(|id| app.challenger.pass_has_budget(id, rt.cfg.challenge.pass_budget));
    let under_attack = app.adaptive.active(now, rt.cfg.adaptive.enabled);

    // Koha takes a login on any page, so look for one in what was submitted.
    let mut login = false;
    if rt.policy.watches_logins() && !ctx.page.starts_with("/api/") {
        login = crate::login::in_fields(&ctx.query);
        if !login && ctx.method == Method::POST {
            let (parts, body) = req.into_parts();
            match crate::login::look(body).await {
                Ok((attempt, body)) => {
                    login = attempt;
                    req = Request::from_parts(parts, body);
                }
                Err(_) => return plain(StatusCode::BAD_REQUEST, "The form did not arrive in full.\n"),
            }
        }
    }

    // The library's own addresses are never blocked automatically.
    let staff = app.staff.contains(&ctx.ip, now);
    let mut decision = match app.bans.find(&ctx.ip, now).filter(|r| !(staff && automatic(r))) {
        Some(reason) => Decision { verdict: Verdict::Deny, rule: format!("ban: {reason}").into(), weight: 0, hot: false },
        None => {
            let view = RequestView {
                method: &ctx.method,
                path: &ctx.page,
                query: &ctx.query,
                headers: req.headers(),
                user_agent: &ctx.user_agent,
                ip: ctx.ip,
                country: ctx.country.as_deref(),
                region: ctx.region.as_deref(),
                has_pass,
                under_attack,
                login,
            };
            rt.policy.evaluate(&view, &app.limiter, &app.dns, now_ms()).await
        }
    };
    // Cloud and hosting networks: the check on every page until passed.
    if rt.cfg.policy.cloud_check.enabled
        && !has_pass
        && decision.verdict == Verdict::Allow
        && decision.rule.as_ref() == "default"
        && !ctx.page.starts_with("/api/")
        && ctx.asn.is_some_and(|a| rt.cloud_asns.contains(&a))
        // Bing crawls from Microsoft's network, which is also Azure's.
        && !rt.policy.verified_crawler(&ctx.user_agent, ctx.ip, &app.dns).await
    {
        decision = Decision { verdict: Verdict::Challenge, rule: "cloud-network".into(), weight: 0, hot: false };
    }
    // Items and records through the public API, when the library protects it.
    // Only what the built-in rules let through: the allow list, trusted
    // applications and the library's own allow rules still win.
    if rt.cfg.policy.public_api.enabled && decision.verdict == Verdict::Allow && matches!(decision.rule.as_ref(), "api" | "default") {
        use crate::publicapi::Need;
        let (verdict, rule) = match crate::publicapi::need(&ctx.method, &ctx.page, &ctx.query, req.headers()) {
            Need::Nothing => (Verdict::Allow, decision.rule.clone()),
            Need::Pass if has_pass => (Verdict::Pass, "public-api".into()),
            Need::Pass => (Verdict::Challenge, "public-api".into()),
            Need::TooLarge => (Verdict::Deny, "public-api-size".into()),
        };
        // Counts toward the pass's page budget, like a record page.
        let hot = verdict == Verdict::Pass;
        decision = Decision { verdict, rule, weight: decision.weight, hot };
    }
    // The checks below are skipped for the allow list, trusted applications
    // and the library's own allow rules, which is how an address, page or
    // program is exempted, and for what is refused already.
    // `noted`: rules that would have refused this but only watch.
    let mut noted: Vec<&'static str> = Vec::new();
    let own_rule = |r: &str| !matches!(r, "default" | "api" | "oai" | "verified-search-engines");
    let settled = match decision.verdict {
        Verdict::Allow => own_rule(&decision.rule),
        Verdict::Deny | Verdict::Throttle => true,
        Verdict::Pass | Verdict::Challenge => false,
    };
    // Networks on the published list of known-bad addresses.
    let bad_mode = rt.cfg.policy.known_bad.mode;
    if bad_mode != KnownBadMode::Off && !settled && app.bad.contains(&ctx.ip, now) {
        match bad_mode {
            KnownBadMode::Block if !staff => {
                decision = Decision { verdict: Verdict::Deny, rule: KNOWN_BAD.into(), weight: decision.weight, hot: false };
            }
            KnownBadMode::Check => {
                // Scripts calling the API can't answer a check.
                if !has_pass && !ctx.page.starts_with("/api/") && decision.verdict != Verdict::Challenge {
                    decision = Decision { verdict: Verdict::Challenge, rule: KNOWN_BAD.into(), weight: decision.weight, hot: decision.hot };
                }
            }
            _ => noted.push(KNOWN_BAD),
        }
    }
    // SQL injection, cross-site scripting and exploit probes.
    let mut probed_path = false;
    let modes = [(Kind::Injection, rt.cfg.policy.injection.mode), (Kind::Probe, rt.cfg.policy.probes.mode)];
    if !settled && decision.verdict != Verdict::Deny {
        let mut found: Vec<Attack> = Vec::new();
        let mut unseen = Vec::new();
        for (kind, mode) in modes {
            if mode == InjectionMode::Off {
                continue;
            }
            let mut hit = crate::inject::in_address(&ctx.path, &ctx.query, kind);
            if kind == Kind::Probe {
                probed_path = crate::probe::in_path(&ctx.path);
                // Apache shows Koha's error page for a file that isn't there.
                if let Some((path, query)) = original.as_ref().filter(|_| hit.is_none() && is_error_page(&ctx.page))
                    && let Some(a) = crate::inject::in_address(path, query, kind)
                {
                    probed_path = crate::probe::in_path(path);
                    // Log what was asked for, not the error page.
                    (ctx.path, ctx.query) = (path.clone(), query.clone());
                    hit = Some(a);
                }
                if hit.is_none() && crate::probe::in_headers(req.headers()) {
                    hit = Some(Attack::Probe);
                }
            }
            match hit {
                Some(a) => found.push(a),
                None => unseen.push(kind),
            }
        }
        if !unseen.is_empty() {
            let (parts, body) = req.into_parts();
            match crate::inject::look(&parts.method, &parts.headers, body, rt.cfg.server.max_body_bytes, &unseen).await {
                Ok((hits, body)) => {
                    found.extend(hits);
                    req = Request::from_parts(parts, body);
                }
                Err(_) => return plain(StatusCode::BAD_REQUEST, "The form did not arrive in full.\n"),
            }
        }
        for attack in found {
            let mode = if attack == Attack::Probe { modes[1].1 } else { modes[0].1 };
            if mode != InjectionMode::Block {
                noted.push(attack.rule());
            } else if decision.verdict != Verdict::Deny {
                decision = Decision { verdict: Verdict::Deny, rule: attack.rule().into(), weight: decision.weight, hot: false };
            }
        }
    }
    if let Some(r) = ctx.region.as_deref() {
        app.regions.note(r, now);
    }
    if let Some(cc) = ctx.country.as_deref().filter(|c| c.len() == 2)
        && !rt.policy.region_allowed(ctx.region.as_deref())
    {
        let r = decision.rule.as_ref();
        if !(r == "allow-list" || r.starts_with("app: ") || r == "deny-list" || r == "country-block" || r.starts_with("ban: ")) {
            if app.countries.is_blocked(cc) && !staff {
                decision = Decision { verdict: Verdict::Deny, rule: "country-auto-block".into(), weight: 0, hot: false };
            } else {
                let n = app.countries.note(cc, now);
                if !monitor {
                    consider_country(&app, &rt, cc, n, now);
                }
            }
        }
    }
    if has_pass && decision.hot && decision.verdict == Verdict::Pass {
        app.challenger.spend(pass_id.as_deref().unwrap_or(""), now + rt.cfg.challenge.cookie_ttl_secs);
    }
    if decision.hot && rt.cfg.adaptive.enabled {
        app.adaptive.tick_hot(now, rt.cfg.adaptive.hot_rps_threshold, rt.cfg.adaptive.hold_secs);
    }

    let blocked = matches!(decision.verdict, Verdict::Challenge | Verdict::Deny | Verdict::Throttle);

    // Would get the check, but can't show it: a favicon or image, not a page.
    let unshowable = decision.verdict == Verdict::Challenge && matches!(ctx.method, Method::GET | Method::HEAD);
    if (!blocked || unshowable) && ctx.asset && ctx.page.starts_with(MISSING_FILE_PAGE) {
        // Apache sent a missing image, script or style to Koha's "not found"
        // page. A browser can't show that page in place of an image, and each
        // one costs Koha a full page render (a cover carousel with missing
        // covers kept a small instance's workers busy), so answer it here.
        // The same goes for a visitor who still has to pass the check: the
        // answer is fixed and never reaches Koha, so nothing is let through.
        let record = app.events.count_not_found(ctx.ip, now).then_some("notfound");
        app.events.note_client(ctx.ip, ctx.country.as_deref(), &ctx.user_agent);
        if let Some(action) = record {
            app.events.push(ctx.event(action, &decision.rule, decision.weight, false, Some(404)));
        }
        return plain(StatusCode::NOT_FOUND, "Not found");
    }

    // Only watching: note it, whatever happens to the request next.
    let watched = |status| {
        for rule in &noted {
            app.events.push(ctx.event("deny", rule, 0, true, status));
        }
    };

    if !blocked {
        // Let through: count it once Koha has answered, so a "not found"
        // page is kept apart from the readers who reached the catalog.
        let (resp, status) = forward(&app, &rt, req, Some(&ctx)).await;
        let resp = if rt.cfg.policy.trap.enabled && status == Some(200) { add_trap(resp, &app.trap_path()).await } else { resp };
        let record = if is_not_found(status, &ctx.page) {
            // A reader who passed the check is a person following old links,
            // often from an address shared by a whole library: never counted.
            // The speed limits and the pass's page budget still hold.
            if !monitor && pass_id.is_none() && decision.rule.as_ref() != "allow-list" && !decision.rule.starts_with("app: ") {
                note_miss(&app, &rt, &ctx, status, now);
            }
            app.events.count_not_found(ctx.ip, now).then_some("notfound")
        } else {
            app.events.note_reached(&decision.rule, decision.verdict == Verdict::Pass, &ctx.page);
            app.events.count(decision.verdict.index(), ctx.ip, &decision.rule, now).then_some(decision.verdict.as_str())
        };
        app.events.note_client(ctx.ip, ctx.country.as_deref(), &ctx.user_agent);
        watched(status);
        if let Some(action) = record.filter(|_| noted.is_empty()) {
            app.events.push(ctx.event(action, &decision.rule, decision.weight, false, status));
        }
        return resp;
    }

    app.events.count(decision.verdict.index(), ctx.ip, &decision.rule, now);
    app.events.note_client(ctx.ip, ctx.country.as_deref(), &ctx.user_agent);
    if monitor {
        app.events.note_reached("monitor", false, &ctx.page);
        let (resp, status) = forward(&app, &rt, req, Some(&ctx)).await;
        watched(status);
        app.events.push(ctx.event(decision.verdict.as_str(), &decision.rule, decision.weight, true, status));
        return resp;
    }

    // Someone trying the doors one by one is blocked like any other scanner.
    if probed_path && decision.rule.as_ref() == crate::probe::RULE && pass_id.is_none() {
        note_miss(&app, &rt, &ctx, Some(404), now);
    }

    let (req, body) = req.into_parts();
    let resp = match decision.verdict {
        Verdict::Challenge => {
            let form = if is_form_post(&req) { Some(read_form(&req, body, rt.cfg.server.max_body_bytes).await) } else { None };
            challenge_response(&app, &rt, &ctx, &req, form, &bind, under_attack, now)
        }
        Verdict::Throttle => {
            let mut r = text_page(StatusCode::TOO_MANY_REQUESTS, &rt, i18n::pick(&req.headers), "throttle_title", "throttle_text");
            r.headers_mut().insert(header::RETRY_AFTER, HeaderValue::from_static("60"));
            r
        }
        _ => text_page(StatusCode::FORBIDDEN, &rt, i18n::pick(&req.headers), "deny_title", "deny_text"),
    };
    watched(Some(resp.status().as_u16()));
    app.events.push(ctx.event(decision.verdict.as_str(), &decision.rule, decision.weight, false, Some(resp.status().as_u16())));
    resp
}

async fn forward(app: &App, rt: &Runtime, req: Request<Body>, ctx: Option<&Ctx>) -> (Response<Body>, Option<u16>) {
    match rt.upstream.forward(req, rt.cfg.server.max_body_bytes).await {
        Ok(resp) => {
            let status = resp.status().as_u16();
            (resp, Some(status))
        }
        Err(ProxyError::NoRoute) => (plain(StatusCode::NOT_FOUND, "Not found\n"), Some(404)),
        Err(e) => {
            app.events.upstream_errors.fetch_add(1, Relaxed);
            let (status, msg) = match &e {
                ProxyError::Timeout => (StatusCode::GATEWAY_TIMEOUT, "The catalog took too long to answer.\n"),
                _ => (StatusCode::BAD_GATEWAY, "The catalog is not reachable right now.\n"),
            };
            tracing::error!(path = ctx.map(|c| c.path.as_str()).unwrap_or(""), "upstream error: {e:?}");
            (plain(status, msg), Some(status.as_u16()))
        }
    }
}

/// A person submitted a form on a page, as opposed to a script calling the
/// catalog: the answer is shown in the browser window.
fn is_form_post(req: &http::request::Parts) -> bool {
    let h = |n: &str| req.headers.get(n).and_then(|v| v.to_str().ok());
    req.method == Method::POST
        && h("x-requested-with").is_none()
        && h("sec-fetch-mode").is_none_or(|m| m == "navigate")
        && h("accept").is_some_and(|a| a.contains("text/html"))
}

/// Largest form carried across the browser check.
const MAX_FORM_BYTES: usize = 256 * 1024;

/// The submitted fields, so the check page can send the form on by itself
/// once the check is passed. None when that isn't possible (a file upload, a
/// very long form) or not safe: the check page would turn a form posted from
/// another site into one posted from the catalog, with the reader's login.
async fn read_form(req: &http::request::Parts, mut body: Body, max_body: usize) -> Option<Vec<(String, String)>> {
    use http_body_util::BodyExt;
    let h = |n: &str| req.headers.get(n).and_then(|v| v.to_str().ok());
    let same_origin = match h("sec-fetch-site") {
        Some(s) => s == "same-origin",
        None => h("origin").and_then(|o| o.split_once("://")).is_some_and(|(_, host)| h("host") == Some(host)),
    };
    let plain_form = h("content-type").is_some_and(|c| c.trim().to_ascii_lowercase().starts_with("application/x-www-form-urlencoded"));
    let carry = same_origin && plain_form;
    // Read to the end even when the form is not kept: answering while the
    // browser is still sending breaks the connection.
    let (mut bytes, mut total) = (Vec::new(), 0usize);
    while let Some(frame) = body.frame().await {
        let Ok(data) = frame.ok()?.into_data() else { continue };
        total += data.len();
        if total > max_body {
            return None;
        }
        if carry && total <= MAX_FORM_BYTES {
            bytes.extend_from_slice(&data);
        }
    }
    if !carry || total > MAX_FORM_BYTES {
        return None;
    }
    let text = std::str::from_utf8(&bytes).ok()?;
    Some(
        text.split('&')
            .filter(|kv| !kv.is_empty())
            .map(|kv| {
                let (k, v) = kv.split_once('=').unwrap_or((kv, ""));
                (util::url_decode(k), util::url_decode(v))
            })
            .collect(),
    )
}

fn wants_html(req: &http::request::Parts) -> bool {
    if req.method != Method::GET {
        return false;
    }
    if req.headers.get("x-requested-with").is_some() {
        return false;
    }
    match req.headers.get(header::ACCEPT).and_then(|v| v.to_str().ok()) {
        None => true,
        Some(a) => a.contains("text/html") || a.trim() == "*/*",
    }
}

/// `form`: None for an ordinary page; Some(fields) for a submitted form,
/// where the fields are None when the reader has to send it again by hand.
#[allow(clippy::too_many_arguments)]
fn challenge_response(app: &App, rt: &Runtime, ctx: &Ctx, req: &http::request::Parts, form: Option<Option<Vec<(String, String)>>>, bind: &str, under_attack: bool, now: u64) -> Response<Body> {
    let lang = i18n::pick(&req.headers);
    // Programs call the API, so it always gets an answer they can read.
    if form.is_none() && (!wants_html(req) || ctx.page.starts_with("/api/")) {
        let body = serde_json::json!({ "error": "challenge_required", "message": lang.t("api_message") }).to_string();
        let mut r = Response::new(full(body));
        *r.status_mut() = StatusCode::FORBIDDEN;
        r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("application/json"));
        no_store(&mut r);
        return r;
    }
    let c = &rt.cfg.challenge;
    let bits = if under_attack { c.attack_difficulty.max(c.difficulty) } else { c.difficulty };
    let challenge = app.challenger.issue(bind, &ctx.user_agent, bits, now);
    let redirect = if ctx.query.is_empty() { ctx.path.clone() } else { format!("{}?{}", ctx.path, ctx.query) };
    let form = match form {
        None => String::new(),
        Some(Some(fields)) if safe_redirect(&redirect) == redirect => {
            let inputs: String = fields
                .iter()
                .map(|(k, v)| format!(r#"<input type="hidden" name="{}" value="{}">"#, util::html_escape(k), util::html_escape(v)))
                .collect();
            format!(r#"<form id="ks-form" method="post" action="{}" accept-charset="utf-8" hidden>{inputs}</form>"#, util::html_escape(&redirect))
        }
        Some(_) => r#"<div id="ks-form-again" hidden></div>"#.to_string(),
    };
    let logo = if c.logo_url.is_empty() {
        String::new()
    } else {
        format!(r#"<img class="logo" src="{}" alt="">"#, util::html_escape(&c.logo_url))
    };
    let html = localize(CHALLENGE_HTML, lang)
        .replace("{{LOGO}}", &logo)
        .replace("{{BRAND}}", &util::html_escape(&c.brand))
        .replace("{{CHALLENGE}}", &util::html_escape(&challenge))
        .replace("{{BITS}}", &bits.to_string())
        .replace("{{REDIRECT}}", &util::html_escape(&redirect))
        .replace("{{VERSION}}", VERSION)
        .replace("{{UA}}", &util::html_escape(&ctx.user_agent))
        // Last, so nothing a reader typed is taken for a placeholder.
        .replace("{{FORM}}", &form);
    let mut r = Response::new(full(html));
    r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("text/html; charset=utf-8"));
    r.headers_mut().insert("x-robots-tag", HeaderValue::from_static("noindex, nofollow"));
    no_store(&mut r);
    r
}

/// Only same-site relative paths are accepted as redirect targets.
fn safe_redirect(r: &str) -> &str {
    let ok = r.starts_with('/')
        && !r.starts_with("//")
        && !r.starts_with("/\\")
        && !r.starts_with(INTERNAL_PREFIX)
        && !r.bytes().any(|b| b < 0x20 || b == 0x7f);
    if ok { r } else { "/" }
}

fn internal(app: &App, rt: &Runtime, ctx: &Ctx, rest: &str, req: &Request<Body>) -> Response<Body> {
    let asset = |ctype: &'static str, body: &'static [u8]| {
        let mut r = Response::new(full(body));
        r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static(ctype));
        r.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("public, max-age=31536000, immutable"));
        r.headers_mut().insert("x-content-type-options", HeaderValue::from_static("nosniff"));
        r
    };
    match rest {
        "challenge.js" => asset("text/javascript; charset=utf-8", CHALLENGE_JS.as_bytes()),
        "challenge.css" => asset("text/css; charset=utf-8", CHALLENGE_CSS.as_bytes()),
        "worker.js" => asset("text/javascript; charset=utf-8", WORKER_JS.as_bytes()),
        "pow.wasm" => asset("application/wasm", POW_WASM),
        "mascot.svg" => asset("image/svg+xml", MASCOT_SVG.as_bytes()),
        "verify" if req.method() == Method::GET => {
            let now = now_secs();
            let c = util::query_param(&ctx.query, "c").unwrap_or_default();
            let n = util::query_param(&ctx.query, "n").unwrap_or_default();
            // What the page saw of the browser (bit flags, see challenge.js).
            // A missing value means the page's script never ran: a solver
            // that computes the answer outside a browser.
            let signals = util::query_param(&ctx.query, "s").and_then(|s| s.parse::<u32>().ok());
            let target = util::query_param(&ctx.query, "r").unwrap_or_default();
            let target = safe_redirect(&target);
            let bind = app.bind_key(rt, ctx.ip);
            let mut resp = Response::new(crate::proxy::empty());
            *resp.status_mut() = StatusCode::SEE_OTHER;
            no_store(&mut resp);
            // Either way the browser goes back to where it was headed; without
            // a pass it simply meets a fresh challenge there.
            if let Ok(v) = HeaderValue::from_str(target) {
                resp.headers_mut().insert(header::LOCATION, v);
            } else {
                resp.headers_mut().insert(header::LOCATION, HeaderValue::from_static("/"));
            }
            let checked = app.challenger.verify(&c, &n, &bind, &ctx.user_agent, rt.cfg.challenge.challenge_ttl_secs, now).and_then(|d| {
                let hard = signals.map_or(true, |s| s & signals::HARD != 0);
                if rt.cfg.challenge.reject_automation && hard { Err(crate::challenge::VerifyError::Automation) } else { Ok(d) }
            });
            match checked {
                Ok(_) => {
                    let ttl = rt.cfg.challenge.cookie_ttl_secs;
                    let pass = app.challenger.issue_pass(&bind, &ctx.user_agent, now + ttl);
                    let https = req.headers().get("x-forwarded-proto").is_some_and(|v| v.as_bytes().eq_ignore_ascii_case(b"https"));
                    let cookie = format!(
                        "{}={}; Path=/; Max-Age={}; HttpOnly; SameSite=Lax{}",
                        rt.cfg.challenge.cookie_name,
                        pass,
                        ttl,
                        if https { "; Secure" } else { "" }
                    );
                    if let Ok(v) = HeaderValue::from_str(&cookie) {
                        resp.headers_mut().insert(header::SET_COOKIE, v);
                    }
                    app.events.count(KIND_SOLVED, ctx.ip, "challenge", now);
                    let mut ev = ctx.event("solved", &signals::describe(signals.unwrap_or(0), "challenge"), 0, false, Some(303));
                    ev.path = util::truncate(target.split(['?', '#']).next().unwrap_or("/"), 200).to_string();
                    ev.query = String::new();
                    app.events.push(ev);
                }
                Err(e) => {
                    app.events.failed_challenges.fetch_add(1, Relaxed);
                    let why = match e {
                        crate::challenge::VerifyError::Automation => signals::describe(signals.unwrap_or(signals::NO_SCRIPT), "automation"),
                        _ => e.as_str().to_string(),
                    };
                    if matches!(e, crate::challenge::VerifyError::Automation) {
                        // Lets the next check page say why instead of looping.
                        resp.headers_mut().insert(header::SET_COOKIE, HeaderValue::from_static("koha_sentinel_auto=1; Path=/; Max-Age=300; SameSite=Lax"));
                    }
                    let mut ev = ctx.event("failed", &why, 0, false, Some(303));
                    ev.query = String::new();
                    app.events.push(ev);
                }
            }
            resp
        }
        _ => plain(StatusCode::NOT_FOUND, "Not found\n"),
    }
}

/// Browser signals reported by the challenge page (challenge.js).
pub mod signals {
    pub const WEBDRIVER: u32 = 1;
    pub const HEADLESS: u32 = 2;
    pub const UA_MISMATCH: u32 = 4;
    pub const PLATFORM_MISMATCH: u32 = 8;
    pub const NO_LANGUAGES: u32 = 16;
    pub const NO_CHROME_OBJECT: u32 = 32;
    pub const ZERO_SCREEN: u32 = 64;
    pub const SOFTWARE_GL: u32 = 128;
    /// Not sent by the page: the answer came without the page's script.
    pub const NO_SCRIPT: u32 = 1 << 31;
    /// Signs strong enough to refuse the answer. The others are only noted,
    /// because real people on old PCs, remote desktops or privacy browsers
    /// can show them.
    pub const HARD: u32 = WEBDRIVER | HEADLESS | UA_MISMATCH | PLATFORM_MISMATCH;
    const NAMES: [(u32, &str); 9] = [
        (WEBDRIVER, "webdriver"),
        (HEADLESS, "headless"),
        (UA_MISMATCH, "browser-string-mismatch"),
        (PLATFORM_MISMATCH, "platform-mismatch"),
        (NO_LANGUAGES, "no-languages"),
        (NO_CHROME_OBJECT, "no-chrome-object"),
        (ZERO_SCREEN, "no-screen"),
        (SOFTWARE_GL, "software-graphics"),
        (NO_SCRIPT, "no-page-script"),
    ];

    /// "base" alone, or "base: name, name" listing the signals seen.
    pub fn describe(bits: u32, base: &str) -> String {
        let seen: Vec<&str> = NAMES.iter().filter(|(b, _)| bits & b != 0).map(|(_, n)| *n).collect();
        if seen.is_empty() { base.to_string() } else { format!("{base}: {}", seen.join(", ")) }
    }
}

fn no_store(r: &mut Response<Body>) {
    r.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
}

/// The rule name of the known-bad address list in the logs.
pub const KNOWN_BAD: &str = "known-bad";

const TRAP_REASON: &str = "followed the hidden trap link";

/// A block the gatekeeper placed by itself.
pub fn automatic(reason: &str) -> bool {
    reason.contains(MISSING_PAGES_REASON) || reason == TRAP_REASON
}

const MISSING_PAGES_REASON: &str = " missing pages in ";

/// Counts a missing page against the visitor and blocks the address once it
/// reaches the limit within the window. Images, scripts, styles and the
/// catalog's API are left out: a missing cover or icon is not a scanner.
fn note_miss(app: &App, rt: &Runtime, ctx: &Ctx, status: Option<u16>, now: u64) {
    let c = &rt.cfg.policy.not_found_block;
    // Private addresses are relays or the library's own machines: never
    // blocked automatically.
    if !c.enabled || c.after == 0 || crate::clientip::is_internal(&ctx.ip) || app.staff.contains(&ctx.ip, now) || !counts_as_probe(&ctx.page, status) {
        return;
    }
    // IPv6 visitors rotate through their /64, so count and block the whole /64.
    let net = match ctx.ip {
        IpAddr::V6(a) => ipnet::IpNet::V6(ipnet::Ipv6Net::new(a, 64).unwrap().trunc()),
        ip => ipnet::IpNet::from(ip),
    };
    let key = net.network();
    // Apache shows Koha's error page (errors/404.pl) for every missing file,
    // so a page with a missing icon or image arrives here as several error
    // page hits that hide the file's real name. Count only page loads, and
    // one burst as one miss.
    if is_error_page(&ctx.page) {
        if ctx.asset {
            return;
        }
        let last = app.error_hits.insert(key, now);
        if last.is_some_and(|t| now.saturating_sub(t) < ERROR_BURST_SECS) {
            return;
        }
    }
    let n = {
        let mut e = app.misses.entry(key).or_insert((0, now));
        if now.saturating_sub(e.1) > c.window_secs {
            *e = (0, now);
        }
        e.0 += 1;
        e.0
    };
    if n < c.after {
        return;
    }
    app.misses.remove(&key);
    if crate::admin::ban_would_lock_out(app, &net).is_some() {
        return;
    }
    app.bans.add(Ban {
        net,
        expires: now + c.block_secs,
        reason: format!("{n}{MISSING_PAGES_REASON}{} min", c.window_secs.div_ceil(60)),
        created: now,
    });
    tracing::info!(target = %net, "blocked after {n} missing pages");
}

/// A crawler followed the hidden link: block its address (IPv6: its /64).
fn sprung_trap(app: &App, rt: &Runtime, ctx: &Ctx, now: u64, relay_pending: bool) -> Response<Body> {
    let exempt = rt.policy.allow_contains(ctx.ip) || SEARCH_ENGINE.is_match(&ctx.user_agent) || crate::clientip::is_internal(&ctx.ip) || app.staff.contains(&ctx.ip, now);
    let monitor = rt.cfg.server.mode == Mode::Monitor || relay_pending;
    if !exempt && !monitor {
        let net = match ctx.ip {
            IpAddr::V6(a) => ipnet::IpNet::V6(ipnet::Ipv6Net::new(a, 64).unwrap().trunc()),
            ip => ipnet::IpNet::from(ip),
        };
        if crate::admin::ban_would_lock_out(app, &net).is_none() {
            app.bans.add(Ban { net, expires: now + rt.cfg.policy.trap.block_secs, reason: TRAP_REASON.into(), created: now });
            tracing::info!(target = %net, "blocked: followed the trap link");
        }
    }
    app.events.count(Verdict::Deny.index(), ctx.ip, "trap", now);
    app.events.push(ctx.event("deny", "trap", 0, monitor || exempt, Some(404)));
    plain(StatusCode::NOT_FOUND, "Not found\n")
}

static SEARCH_ENGINE: std::sync::LazyLock<regex::Regex> =
    std::sync::LazyLock::new(|| regex::Regex::new(r"(?i)googlebot|bingbot|applebot|duckduckbot|yandexbot|baiduspider").unwrap());

/// Adds the hidden trap link to an HTML page from Koha, just before `</body>`.
/// Pages that are compressed, not HTML, or very large pass unchanged.
async fn add_trap(resp: Response<Body>, trap: &str) -> Response<Body> {
    use http_body_util::BodyExt;
    let is_html = resp.headers().get(header::CONTENT_TYPE).and_then(|v| v.to_str().ok()).is_some_and(|c| c.starts_with("text/html"));
    let encoded = resp.headers().get(header::CONTENT_ENCODING).is_some_and(|v| v != "identity");
    let len = resp.headers().get(header::CONTENT_LENGTH).and_then(|v| v.to_str().ok()).and_then(|v| v.parse::<usize>().ok());
    if !is_html || encoded || len.is_none_or(|n| n > 4 << 20) {
        return resp;
    }
    let (mut parts, body) = resp.into_parts();
    let Ok(collected) = body.collect().await else {
        return Response::from_parts(parts, full(""));
    };
    let bytes = collected.to_bytes();
    let link = format!(
        r#"<a href="{trap}" rel="nofollow" tabindex="-1" aria-hidden="true" style="position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden">archive</a>"#
    );
    let out = match find_body_end(&bytes) {
        Some(i) => {
            let mut v = Vec::with_capacity(bytes.len() + link.len());
            v.extend_from_slice(&bytes[..i]);
            v.extend_from_slice(link.as_bytes());
            v.extend_from_slice(&bytes[i..]);
            bytes::Bytes::from(v)
        }
        None => bytes,
    };
    parts.headers.insert(header::CONTENT_LENGTH, HeaderValue::from(out.len()));
    Response::from_parts(parts, full(out))
}

fn find_body_end(b: &[u8]) -> Option<usize> {
    const TAG: &[u8] = b"</body";
    (0..b.len().saturating_sub(TAG.len() - 1)).rev().find(|&i| b[i..i + TAG.len()].eq_ignore_ascii_case(TAG))
}

/// Blocks `cc` once its requests in the last 24 hours pass the limit, unless
/// it is exempt, already blocked, or where most real readers come from.
fn consider_country(app: &App, rt: &Runtime, cc: &str, day: u64, now: u64) {
    let c = &rt.cfg.policy.country_auto_block;
    if !c.enabled || day <= c.requests {
        return;
    }
    let listed = |l: &[String]| l.iter().any(|x| x.trim().eq_ignore_ascii_case(cc));
    if listed(&c.exempt) || listed(&rt.cfg.policy.block_countries) {
        return;
    }
    let spared = match app.countries.recently_spared(cc, now) {
        Some(s) => s,
        None => {
            let s = main_reader_countries(app, now).iter().any(|m| m == cc);
            app.countries.note_spared(cc, now, s);
            s
        }
    };
    if !spared && app.countries.block(cc, now, day) {
        tracing::warn!("blocked country {cc} automatically: {day} requests in 24 hours");
    }
}

/// The countries real readers come from: any with a quarter or more of the
/// solved browser checks, and the one with the most. With too few checks to
/// tell, the country with the most requests today.
pub fn main_reader_countries(app: &App, now: u64) -> Vec<String> {
    let (by, total) = app.events.solved_by_country();
    if total >= 20 {
        let mut v: Vec<_> = by.into_iter().collect();
        v.sort_by(|a, b| b.1.cmp(&a.1));
        return v.iter().enumerate().filter(|(i, (_, n))| *i == 0 || *n as f64 >= 0.25 * total as f64).map(|(_, (c, _))| c.clone()).collect();
    }
    app.countries.day(now).into_iter().take(1).map(|(c, _)| c).collect()
}

fn counts_as_probe(path: &str, status: Option<u16>) -> bool {
    const STATIC: [&str; 14] = [".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".webp", ".css", ".js", ".map", ".woff", ".woff2", ".ttf", ".txt"];
    let p = path.to_ascii_lowercase();
    if p.starts_with("/api/") || p.starts_with("/opac-tmpl/") || p.starts_with("/koha-sentinel/") || STATIC.iter().any(|x| p.ends_with(x)) {
        return false;
    }
    // Koha's own error pages, or a 4xx answer other than "log in" and "slow down".
    p.starts_with("/cgi-bin/koha/errors/4") || status.is_some_and(|s| (400..500).contains(&s) && s != 401 && s != 429)
}

/// Koha's "not found" page, where Apache sends every missing file.
const MISSING_FILE_PAGE: &str = "/cgi-bin/koha/errors/404.pl";

/// Error-page hits this close together count as one missing page.
const ERROR_BURST_SECS: u64 = 3;

fn is_error_page(path: &str) -> bool {
    path.starts_with("/cgi-bin/koha/errors/")
}

/// True when the request is for a page part (image, script, style, font…)
/// rather than a page: from Sec-Fetch-Dest when the browser sends it, else
/// from an Accept header that asks for an image or style and not HTML.
fn wants_asset(h: &hyper::HeaderMap) -> bool {
    if let Some(d) = h.get("sec-fetch-dest").and_then(|v| v.to_str().ok()) {
        let d = d.trim().to_ascii_lowercase();
        return !matches!(d.as_str(), "document" | "iframe" | "frame" | "");
    }
    let accept = h.get(header::ACCEPT).and_then(|v| v.to_str().ok()).unwrap_or("").to_ascii_lowercase();
    !accept.contains("text/html") && (accept.starts_with("image/") || accept.starts_with("text/css") || accept.contains("image/avif") || accept.contains("image/webp"))
}

/// Koha answered "not found" (or another 4xx), or the visitor landed on one
/// of its error pages (Koha redirects a missing record to errors/404.pl).
fn is_not_found(status: Option<u16>, path: &str) -> bool {
    status.is_some_and(|s| matches!(s, 400 | 403 | 404 | 405 | 410)) || path.starts_with("/cgi-bin/koha/errors/")
}

pub fn plain(status: StatusCode, msg: &'static str) -> Response<Body> {
    let mut r = Response::new(full(msg));
    *r.status_mut() = status;
    r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("text/plain; charset=utf-8"));
    no_store(&mut r);
    r
}

/// Fills {{t.key}} with the language's text (HTML-escaped), {{LANG}} with its
/// code and {{I18N}} with all its strings as JSON for the page script.
fn localize(template: &str, lang: &Lang) -> String {
    let mut out = String::with_capacity(template.len() + 1024);
    let mut rest = template;
    while let Some(i) = rest.find("{{t.") {
        out.push_str(&rest[..i]);
        let after = &rest[i + 4..];
        let Some(end) = after.find("}}") else { break };
        out.push_str(&util::html_escape(lang.t(&after[..end])));
        rest = &after[end + 2..];
    }
    out.push_str(rest);
    out.replace("{{LANG}}", lang.code).replace("{{I18N}}", &lang.json)
}

fn text_page(status: StatusCode, rt: &Runtime, lang: &Lang, title_key: &str, text_key: &str) -> Response<Body> {
    let title = util::html_escape(lang.t(title_key));
    let text = util::html_escape(lang.t(text_key));
    let foot = util::html_escape(lang.t("protected_by"));
    let code = lang.code;
    let html = format!(
        "<!doctype html><html lang=\"{code}\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><link rel=\"icon\" href=\"data:,\"><title>{title} · {brand}</title><link rel=\"stylesheet\" href=\"/koha-sentinel/challenge.css?v={VERSION}\"></head><body><main class=\"card\"><img class=\"mascot\" src=\"/koha-sentinel/mascot.svg?v={VERSION}\" alt=\"\" width=\"84\" height=\"105\"><p class=\"brand\">{brand}</p><h1>{title}</h1><p>{text}</p><p class=\"foot\">{foot}</p></main></body></html>",
        brand = util::html_escape(&rt.cfg.challenge.brand),
    );
    let mut r = Response::new(full(html));
    *r.status_mut() = status;
    r.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("text/html; charset=utf-8"));
    no_store(&mut r);
    r
}

/// Parses "1.2.3.4" or "1.2.3.0/24" for the ban API.
pub fn parse_ban_target(s: &str) -> Result<IpNet, String> {
    parse_net(s)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_parts_are_told_apart_from_pages() {
        let h = |pairs: &[(&'static str, &'static str)]| {
            let mut m = hyper::HeaderMap::new();
            for (k, v) in pairs { m.insert(*k, HeaderValue::from_static(v)); }
            m
        };
        assert!(wants_asset(&h(&[("sec-fetch-dest", "image")])));
        assert!(wants_asset(&h(&[("sec-fetch-dest", "script")])));
        assert!(!wants_asset(&h(&[("sec-fetch-dest", "document"), ("accept", "image/webp")])));
        assert!(wants_asset(&h(&[("accept", "image/avif,image/webp,*/*")])));
        assert!(wants_asset(&h(&[("accept", "text/css,*/*;q=0.1")])));
        assert!(!wants_asset(&h(&[("accept", "text/html,application/xhtml+xml,image/webp,*/*")])));
        assert!(!wants_asset(&h(&[("accept", "*/*")])));
        assert!(!wants_asset(&h(&[])));
    }

    #[test]
    fn probes_are_catalog_pages_that_fail() {
        assert!(counts_as_probe("/cgi-bin/koha/errors/404.pl", Some(200)));
        assert!(counts_as_probe("/cgi-bin/koha/nothere.pl", Some(404)));
        assert!(counts_as_probe("/index.html", Some(403)));
        assert!(!counts_as_probe("/cgi-bin/koha/opac-user.pl", Some(401)));
        assert!(!counts_as_probe("/cgi-bin/koha/opac-search.pl", Some(429)));
        assert!(!counts_as_probe("/cgi-bin/koha/opac-main.pl", Some(200)));
        assert!(!counts_as_probe("/opac-tmpl/bootstrap/images/cover.PNG", Some(404)));
        assert!(!counts_as_probe("/cgi-bin/koha/opac-image.png", Some(404)));
        assert!(!counts_as_probe("/api/v1/public/biblios/1", Some(404)));
    }

    #[test]
    fn redirects_stay_on_site() {
        assert_eq!(safe_redirect("/cgi-bin/koha/opac-search.pl?q=a"), "/cgi-bin/koha/opac-search.pl?q=a");
        assert_eq!(safe_redirect("//evil.example/"), "/");
        assert_eq!(safe_redirect("/\\evil.example"), "/");
        assert_eq!(safe_redirect("https://evil.example/"), "/");
        assert_eq!(safe_redirect("/koha-sentinel/verify?c=1"), "/");
        assert_eq!(safe_redirect("/a\r\nSet-Cookie: x"), "/");
        assert_eq!(safe_redirect(""), "/");
    }

    #[test]
    fn bans() {
        let dir = std::env::temp_dir().join(format!("ks-bans-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("bans.json");
        let b = Bans::load(file.clone());
        let mk = |net: &str, expires| Ban { net: parse_net(net).unwrap(), expires, reason: "test".into(), created: 1 };
        b.add(mk("203.0.113.5", 0));
        b.add(mk("198.51.100.0/24", 500));
        assert!(b.find(&"203.0.113.5".parse().unwrap(), 100).is_some());
        assert!(b.find(&"203.0.113.6".parse().unwrap(), 100).is_none());
        assert!(b.find(&"198.51.100.77".parse().unwrap(), 100).is_some());
        assert!(b.find(&"198.51.100.77".parse().unwrap(), 600).is_none());
        // Reload from disk.
        let b2 = Bans::load(file);
        assert_eq!(b2.list().len(), 2);
        b2.prune(600);
        assert_eq!(b2.list().len(), 1);
        assert!(b2.remove(&parse_net("203.0.113.5").unwrap()));
        assert!(b2.list().is_empty());
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn adaptive_trips_and_holds() {
        let a = Adaptive::default();
        for _ in 0..9 {
            a.tick_hot(100, 10, 60);
        }
        assert!(!a.active(100, true));
        a.tick_hot(100, 10, 60);
        assert!(a.active(100, true));
        assert!(a.active(159, true));
        assert!(!a.active(160, true));
        assert!(!a.active(120, false));
        a.forced_until.store(u64::MAX, Relaxed);
        assert!(a.active(10_000, false));
    }

    #[test]
    fn relay_is_trusted_only_when_it_forwards_real_addresses() {
        let dir = std::env::temp_dir().join(format!("ks-relay-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let r = Relays::load(dir.join("auto-trusted.json"));
        let relay: IpAddr = "10.0.0.5".parse().unwrap();
        for i in 0..100 {
            r.note(relay, i % 20 != 0); // 95% forward a public address
        }
        assert!(!r.consider(true, Some("203.0.113.9".parse().unwrap()), |_| false), "public addresses are never auto-trusted");
        assert!(r.consider(true, Some(relay), |_| false));
        assert_eq!(**r.auto.load(), vec![relay]);
        assert_eq!(**Relays::load(dir.join("auto-trusted.json")).auto.load(), vec![relay], "kept across restarts");
        assert!(r.consider(false, None, |_| false), "switching the option off forgets it");
        assert!(r.auto.load().is_empty());

        let quiet: IpAddr = "10.0.0.6".parse().unwrap();
        for _ in 0..100 {
            r.note(quiet, false); // a relay that hides who its visitors are
        }
        assert!(!r.consider(true, Some(quiet), |_| false));
        std::fs::remove_dir_all(&dir).ok();
    }
}
