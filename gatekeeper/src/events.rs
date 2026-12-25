//! In-memory event feed and counters behind the dashboard.

use crate::policy::Verdict;
use dashmap::DashMap;
use serde::Serialize;
use std::collections::VecDeque;
use std::net::IpAddr;
use std::sync::Mutex;
use std::sync::atomic::{AtomicU32, AtomicU64, Ordering::Relaxed};
use tokio::sync::broadcast;

#[derive(Debug, Clone, Serialize)]
pub struct Event {
    pub seq: u64,
    /// Milliseconds since the Unix epoch.
    pub ts: u64,
    pub ip: IpAddr,
    pub country: Option<String>,
    /// `CC:Region`, when known.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub region: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub city: Option<String>,
    /// Set when the visitor's network belongs to, or may carry, a VPN service.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub vpn: Option<crate::cloud::Vpn>,
    pub method: String,
    pub path: String,
    pub query: String,
    pub user_agent: String,
    /// allow | pass | challenge | deny | throttle | solved | failed
    pub action: &'static str,
    pub rule: String,
    pub weight: i32,
    /// True when monitor mode let a challenge/deny/throttle through.
    pub monitor: bool,
    /// Upstream status for proxied requests.
    pub status: Option<u16>,
    /// Total handling time in microseconds.
    pub micros: u64,
    /// The address chain the request arrived with (X-Forwarded-For, plus
    /// CF-Connecting-IP when present), so staff can see what a relay passes on.
    #[serde(skip_serializing_if = "String::is_empty")]
    pub forwarded: String,
}

const SERIES_SECS: usize = 900;
/// allow, pass, challenge, deny, throttle, solved
const SERIES_KINDS: usize = 6;
pub const KIND_SOLVED: usize = 5;

struct SeriesSlot {
    stamp: AtomicU64,
    counts: [AtomicU32; SERIES_KINDS],
}

#[derive(Debug, Clone, Default, Serialize)]
pub struct IpStat {
    pub allowed: u64,
    pub passed: u64,
    pub challenged: u64,
    pub denied: u64,
    pub throttled: u64,
    pub solved: u64,
    pub last_seen: u64,
    pub country: Option<String>,
    pub user_agent: String,
}

pub struct Events {
    seq: AtomicU64,
    ring: Mutex<VecDeque<Event>>,
    capacity: usize,
    tx: broadcast::Sender<Event>,
    pub totals: [AtomicU64; SERIES_KINDS],
    pub failed_challenges: AtomicU64,
    pub upstream_errors: AtomicU64,
    /// Requests let through that Koha answered with "not found"; kept out of
    /// the allowed totals so a broken link or a probe does not look like a reader.
    pub not_found: AtomicU64,
    series: Vec<SeriesSlot>,
    ips: DashMap<IpAddr, IpStat>,
    rules: DashMap<String, u64>,
    /// Requests that went on to Koha, by (why, kind of page).
    reached: DashMap<(String, &'static str), u64>,
    allow_sample: AtomicU32,
    sample_counter: AtomicU32,
    log: Mutex<Option<std::fs::File>>,
    /// Searchable history on disk, set once the state folder is known.
    pub history: std::sync::OnceLock<crate::history::History>,
}

#[derive(Serialize)]
pub struct SeriesPoint {
    pub t: u64,
    pub allow: u32,
    pub pass: u32,
    pub challenge: u32,
    pub deny: u32,
    pub throttle: u32,
    pub solved: u32,
}

/// Many addresses sharing one browser string: how a crawler that spreads
/// itself over a proxy network shows up when no single address stands out.
#[derive(Debug, Serialize)]
pub struct CrawlerGroup {
    pub user_agent: String,
    pub addresses: usize,
    /// Distinct /24 (IPv4) or /48 (IPv6) networks among those addresses.
    pub networks: usize,
    pub countries: Vec<(String, usize)>,
    pub country_count: usize,
    pub requests: u64,
    /// Challenged, denied or throttled, minus checks later solved.
    pub stopped: u64,
    pub solved: u64,
    pub last_seen: u64,
}

#[derive(Serialize)]
pub struct IpRow {
    pub ip: IpAddr,
    #[serde(flatten)]
    pub stat: IpStat,
}

impl Events {
    pub fn new(capacity: usize, allow_sample: u32) -> Self {
        let (tx, _) = broadcast::channel(1024);
        Self {
            seq: AtomicU64::new(0),
            ring: Mutex::new(VecDeque::with_capacity(capacity.min(65536))),
            capacity: capacity.max(100),
            tx,
            totals: Default::default(),
            failed_challenges: AtomicU64::new(0),
            upstream_errors: AtomicU64::new(0),
            not_found: AtomicU64::new(0),
            series: (0..SERIES_SECS)
                .map(|_| SeriesSlot { stamp: AtomicU64::new(0), counts: Default::default() })
                .collect(),
            ips: DashMap::new(),
            rules: DashMap::new(),
            reached: DashMap::new(),
            allow_sample: AtomicU32::new(allow_sample.max(1)),
            sample_counter: AtomicU32::new(0),
            log: Mutex::new(None),
            history: std::sync::OnceLock::new(),
        }
    }

    pub fn configure(&self, allow_sample: u32, log_file: Option<&std::path::Path>) {
        self.allow_sample.store(allow_sample.max(1), Relaxed);
        let file = log_file.and_then(|p| {
            std::fs::OpenOptions::new()
                .create(true)
                .append(true)
                .open(p)
                .map_err(|e| tracing::warn!("cannot open event log {}: {e}", p.display()))
                .ok()
        });
        *self.log.lock().unwrap() = file;
    }

    pub fn subscribe(&self) -> broadcast::Receiver<Event> {
        self.tx.subscribe()
    }

    fn bump_series(&self, kind: usize, now_secs: u64) {
        let slot = &self.series[(now_secs as usize) % SERIES_SECS];
        if slot.stamp.swap(now_secs, Relaxed) != now_secs {
            for c in &slot.counts {
                c.store(0, Relaxed);
            }
        }
        slot.counts[kind].fetch_add(1, Relaxed);
    }

    /// Counts a decision; returns true when the caller should also `push` a
    /// full event (always for anything but a plain allow, sampled otherwise).
    /// An address's first request is always kept, so a visitor that only looks
    /// at the home page and leaves still shows up in the logs.
    pub fn count(&self, kind: usize, ip: IpAddr, rule: &str, now_secs: u64) -> bool {
        self.totals[kind].fetch_add(1, Relaxed);
        self.bump_series(kind, now_secs);
        if kind != Verdict::Allow.index() {
            *self.rules.entry(rule.to_string()).or_insert(0) += 1;
        }
        let known = self.ips.contains_key(&ip);
        let mut first_visit = false;
        if known || self.ips.len() < 50_000 {
            first_visit = !known;
            let mut s = self.ips.entry(ip).or_default();
            match kind {
                0 => s.allowed += 1,
                1 => s.passed += 1,
                2 => s.challenged += 1,
                3 => s.denied += 1,
                4 => s.throttled += 1,
                _ => s.solved += 1,
            }
            s.last_seen = now_secs;
        }
        if kind == Verdict::Allow.index() || kind == Verdict::Pass.index() {
            let n = self.allow_sample.load(Relaxed);
            let sampled = self.sample_counter.fetch_add(1, Relaxed) % n == 0;
            sampled || first_visit
        } else {
            true
        }
    }

    /// Counts a let-through request that ended on Koha's "not found" page.
    /// Returns true when the caller should also `push` the event.
    pub fn count_not_found(&self, ip: IpAddr, now_secs: u64) -> bool {
        self.not_found.fetch_add(1, Relaxed);
        if let Some(mut s) = self.ips.get_mut(&ip) {
            s.last_seen = now_secs;
        }
        // Every one is kept: the Not found tab lists what scanners probe for.
        true
    }

    pub fn note_client(&self, ip: IpAddr, country: Option<&str>, ua: &str) {
        if let Some(mut s) = self.ips.get_mut(&ip) {
            if s.user_agent.is_empty() {
                s.user_agent = crate::util::truncate(ua, 160).to_string();
            }
            if s.country.is_none() {
                s.country = country.map(str::to_string);
            }
        }
    }

    pub fn push(&self, mut ev: Event) {
        ev.seq = self.seq.fetch_add(1, Relaxed) + 1;
        if !matches!(ev.action, "allow" | "pass" | "notfound") {
            if let Some(f) = self.log.lock().unwrap().as_mut() {
                use std::io::Write;
                if let Ok(line) = serde_json::to_string(&ev) {
                    let _ = writeln!(f, "{line}");
                }
            }
        }
        if let Some(h) = self.history.get() {
            h.append(&ev);
        }
        {
            let mut ring = self.ring.lock().unwrap();
            if ring.len() >= self.capacity {
                ring.pop_front();
            }
            ring.push_back(ev.clone());
        }
        let _ = self.tx.send(ev);
    }

    pub fn since(&self, seq: u64, limit: usize) -> Vec<Event> {
        let ring = self.ring.lock().unwrap();
        let start = ring.partition_point(|e| e.seq <= seq);
        let n = ring.len() - start;
        let skip = n.saturating_sub(limit);
        ring.iter().skip(start + skip).cloned().collect()
    }

    pub fn last_seq(&self) -> u64 {
        self.seq.load(Relaxed)
    }

    pub fn series(&self, now_secs: u64, secs: usize) -> Vec<SeriesPoint> {
        let secs = secs.clamp(1, SERIES_SECS - 1);
        (0..secs)
            .map(|i| {
                let t = now_secs - (secs - 1 - i) as u64;
                let slot = &self.series[(t as usize) % SERIES_SECS];
                let live = slot.stamp.load(Relaxed) == t;
                let c = |k: usize| if live { slot.counts[k].load(Relaxed) } else { 0 };
                SeriesPoint { t, allow: c(0), pass: c(1), challenge: c(2), deny: c(3), throttle: c(4), solved: c(5) }
            })
            .collect()
    }

    /// Fraction of all counted requests that came from addresses in `net`,
    /// and the total those fractions are taken from.
    pub fn share_of(&self, net: &ipnet::IpNet) -> (f64, u64) {
        let mut total = 0u64;
        let mut inside = 0u64;
        for e in self.ips.iter() {
            let n = e.allowed + e.passed + e.challenged + e.denied + e.throttled;
            total += n;
            if net.contains(e.key()) {
                inside += n;
            }
        }
        (if total == 0 { 0.0 } else { inside as f64 / total as f64 }, total)
    }

    /// The private address carrying most of the traffic, when one does: the
    /// sign of a proxy in front of Koha whose visitors all look the same.
    pub fn proxy_suspect(&self, min_total: u64, min_share: f64) -> Option<(IpAddr, f64)> {
        let mut total = 0u64;
        let mut best: Option<(IpAddr, u64)> = None;
        for e in self.ips.iter() {
            let n = e.allowed + e.passed + e.challenged + e.denied + e.throttled;
            total += n;
            if best.is_none_or(|(_, b)| n > b) {
                best = Some((*e.key(), n));
            }
        }
        let (ip, n) = best?;
        let share = n as f64 / total.max(1) as f64;
        (total >= min_total && share >= min_share && crate::clientip::is_internal(&ip)).then_some((ip, share))
    }

    /// Clients ranked by blocked activity (deny + throttle + unsolved challenges).
    pub fn top_ips(&self, n: usize) -> Vec<IpRow> {
        let mut rows: Vec<IpRow> = self
            .ips
            .iter()
            .filter(|e| e.denied + e.throttled + e.challenged > 0)
            .map(|e| IpRow { ip: *e.key(), stat: e.value().clone() })
            .collect();
        let score = |s: &IpStat| s.denied + s.throttled + s.challenged.saturating_sub(s.solved);
        rows.sort_unstable_by(|a, b| score(&b.stat).cmp(&score(&a.stat)));
        rows.truncate(n);
        rows
    }

    /// Browser strings seen from at least `min_addrs` addresses that were
    /// mostly stopped, largest first.
    pub fn crawler_groups(&self, min_addrs: usize, n: usize) -> Vec<CrawlerGroup> {
        use std::collections::{HashMap, HashSet};
        #[derive(Default)]
        struct Acc {
            addrs: usize,
            nets: HashSet<ipnet::IpNet>,
            countries: HashMap<String, usize>,
            requests: u64,
            stopped: u64,
            solved: u64,
            last: u64,
        }
        let mut by_ua: HashMap<String, Acc> = HashMap::new();
        for e in self.ips.iter() {
            let s = e.value();
            if s.user_agent.is_empty() {
                continue;
            }
            let a = by_ua.entry(s.user_agent.clone()).or_default();
            a.addrs += 1;
            let prefix = if e.key().is_ipv4() { 24 } else { 48 };
            if let Ok(net) = ipnet::IpNet::new(*e.key(), prefix) {
                a.nets.insert(net.trunc());
            }
            if let Some(c) = &s.country {
                *a.countries.entry(c.clone()).or_insert(0) += 1;
            }
            a.requests += s.allowed + s.passed + s.challenged + s.denied + s.throttled;
            a.stopped += (s.challenged + s.denied + s.throttled).saturating_sub(s.solved);
            a.solved += s.solved;
            a.last = a.last.max(s.last_seen);
        }
        let mut out: Vec<CrawlerGroup> = by_ua
            .into_iter()
            // Spread wide and mostly stopped: readers solve the check, crawlers don't.
            .filter(|(_, a)| a.addrs >= min_addrs && a.nets.len() * 2 >= a.addrs && a.stopped * 2 > a.requests)
            .map(|(ua, a)| {
                let mut countries: Vec<_> = a.countries.into_iter().collect();
                countries.sort_unstable_by(|x, y| y.1.cmp(&x.1).then_with(|| x.0.cmp(&y.0)));
                let country_count = countries.len();
                countries.truncate(8);
                CrawlerGroup {
                    user_agent: ua,
                    addresses: a.addrs,
                    networks: a.nets.len(),
                    countries,
                    country_count,
                    requests: a.requests,
                    stopped: a.stopped,
                    solved: a.solved,
                    last_seen: a.last,
                }
            })
            .collect();
        out.sort_unstable_by(|a, b| b.addresses.cmp(&a.addresses));
        out.truncate(n);
        out
    }

    /// Records why a request was let through to Koha, and what kind of page it was.
    pub fn note_reached(&self, rule: &str, passed_check: bool, path: &str) {
        let why = if passed_check { "pass" } else { rule };
        if self.reached.len() < 500 || self.reached.contains_key(&(why.to_string(), page_kind(path))) {
            *self.reached.entry((why.to_string(), page_kind(path))).or_insert(0) += 1;
        }
    }

    pub fn top_reached(&self, n: usize) -> Vec<(String, &'static str, u64)> {
        let mut v: Vec<_> = self.reached.iter().map(|e| (e.key().0.clone(), e.key().1, *e.value())).collect();
        v.sort_unstable_by(|a, b| b.2.cmp(&a.2));
        v.truncate(n);
        v
    }

    pub fn top_rules(&self, n: usize) -> Vec<(String, u64)> {
        let mut v: Vec<_> = self.rules.iter().map(|e| (e.key().clone(), *e.value())).collect();
        v.sort_unstable_by(|a, b| b.1.cmp(&a.1));
        v.truncate(n);
        v
    }

    /// Solved browser checks per country (real readers), and their total.
    pub fn solved_by_country(&self) -> (std::collections::HashMap<String, u64>, u64) {
        let mut by = std::collections::HashMap::new();
        let mut total = 0;
        for e in self.ips.iter() {
            if e.solved == 0 {
                continue;
            }
            total += e.solved;
            if let Some(c) = &e.country {
                *by.entry(c.to_ascii_uppercase()).or_insert(0) += e.solved;
            }
        }
        (by, total)
    }

    /// True once any visitor arrived with a country (Cloudflare in front).
    pub fn countries_seen(&self) -> bool {
        self.ips.iter().any(|e| e.country.is_some())
    }

    /// Countries in the last day's traffic, busiest first: (code, requests, addresses).
    pub fn country_traffic(&self, n: usize) -> Vec<(String, u64, u64)> {
        let mut by: std::collections::HashMap<String, (u64, u64)> = Default::default();
        for e in self.ips.iter() {
            if let Some(c) = &e.country {
                let s = by.entry(c.clone()).or_default();
                s.0 += e.allowed + e.passed + e.challenged + e.denied + e.throttled;
                s.1 += 1;
            }
        }
        let mut v: Vec<_> = by.into_iter().map(|(c, (r, a))| (c, r, a)).collect();
        v.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
        v.truncate(n);
        v
    }

    pub fn tracked_ips(&self) -> usize {
        self.ips.len()
    }

    pub fn prune(&self, now_secs: u64) {
        self.ips.retain(|_, s| now_secs.saturating_sub(s.last_seen) < 24 * 3600);
        if self.rules.len() > 10_000 {
            self.rules.clear();
        }
    }
}

/// A rough kind of OPAC page, for the "what reached Koha" breakdown.
pub fn page_kind(path: &str) -> &'static str {
    let page = path.rsplit('/').next().unwrap_or("");
    if path == "/" || path == "/index.html" || page == "opac-main.pl" {
        "home"
    } else if path.starts_with("/api/") {
        "api"
    } else if path == "/search" || page == "opac-search.pl" {
        "search"
    } else if page.contains("detail") || page.starts_with("opac-authorities") || matches!(page, "opac-export.pl" | "opac-basket.pl" | "opac-downloadcart.pl" | "opac-downloadshelf.pl" | "opac-serial-issues.pl" | "opac-imageviewer.pl" | "opac-browser.pl" | "opac-tags_subject.pl" | "opac-overdrive-search.pl")
        || page.starts_with("opac-course-")
    {
        "record"
    } else if matches!(page, "opac-user.pl" | "opac-login.pl" | "opac-logout.pl" | "opac-memberentry.pl" | "opac-passwd.pl" | "opac-reserve.pl" | "opac-account.pl" | "opac-readingrecord.pl")
        || page.starts_with("opac-password")
    {
        "account"
    } else {
        "other"
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ev(action: &'static str) -> Event {
        Event {
            seq: 0, ts: 0, ip: "203.0.113.1".parse().unwrap(), country: None, region: None, city: None, vpn: None,
            method: "GET".into(), path: "/".into(), query: String::new(), user_agent: String::new(),
            action, rule: "r".into(), weight: 0, monitor: false, status: None, micros: 0,
            forwarded: String::new(),
        }
    }

    #[test]
    fn ring_and_cursor() {
        let e = Events::new(100, 1);
        for _ in 0..150 {
            e.push(ev("deny"));
        }
        assert_eq!(e.last_seq(), 150);
        let all = e.since(0, 1000);
        assert_eq!(all.len(), 100);
        assert_eq!(all[0].seq, 51);
        assert_eq!(e.since(148, 1000).len(), 2);
        let tail = e.since(0, 10);
        assert_eq!((tail.len(), tail[9].seq), (10, 150));
    }

    #[test]
    fn counting_and_series() {
        let e = Events::new(100, 10);
        let ip = "203.0.113.1".parse().unwrap();
        let mut sampled = 0;
        for _ in 0..100 {
            if e.count(0, ip, "default", 1000) {
                sampled += 1;
            }
        }
        assert_eq!(sampled, 10);
        assert!(e.count(3, ip, "ai", 1000));
        assert!(e.count(3, ip, "ai", 1001));
        let s = e.series(1001, 5);
        assert_eq!(s.len(), 5);
        assert_eq!((s[3].allow, s[3].deny, s[4].deny), (100, 1, 1));
        assert_eq!(e.top_ips(5)[0].stat.denied, 2);
        assert_eq!(e.top_rules(5), vec![("ai".to_string(), 2)]);
    }

    #[test]
    fn every_address_is_recorded_at_least_once() {
        let e = Events::new(100, 20);
        for i in 1..=12u8 {
            let ip: IpAddr = format!("203.0.113.{i}").parse().unwrap();
            assert!(e.count(Verdict::Allow.index(), ip, "default", 1000), "first visit of {ip}");
        }
        let seen: IpAddr = "203.0.113.1".parse().unwrap();
        assert!(!e.count(Verdict::Allow.index(), seen, "default", 1001), "later visits are sampled");
    }

    #[test]
    fn spread_out_crawler_is_grouped() {
        let e = Events::new(100, 1);
        let ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131";
        for i in 0..12u8 {
            let ip: IpAddr = format!("198.{i}.7.9").parse().unwrap();
            e.count(Verdict::Challenge.index(), ip, "catalog-check", 1);
            e.note_client(ip, Some(if i % 2 == 0 { "US" } else { "BR" }), ua);
        }
        // A reader with the same browser who solved the check.
        let r: IpAddr = "203.0.113.5".parse().unwrap();
        e.count(Verdict::Challenge.index(), r, "catalog-check", 1);
        e.count(KIND_SOLVED, r, "solved", 1);
        e.note_client(r, Some("US"), ua);
        // Ordinary readers: a few addresses, all let through.
        for i in 0..6u8 {
            let ip: IpAddr = format!("192.0.2.{i}").parse().unwrap();
            e.count(Verdict::Allow.index(), ip, "", 1);
            e.note_client(ip, None, "Safari");
        }
        let g = e.crawler_groups(5, 10);
        assert_eq!(g.len(), 1);
        assert_eq!(g[0].addresses, 13);
        assert_eq!(g[0].networks, 13);
        assert_eq!(g[0].country_count, 2);
        assert_eq!(g[0].solved, 1);
        assert_eq!(g[0].stopped, 12);
        assert!(e.crawler_groups(20, 10).is_empty());
    }

    #[test]
    fn reached_is_broken_down() {
        let e = Events::new(100, 1);
        e.note_reached("default", false, "/cgi-bin/koha/opac-main.pl");
        e.note_reached("default", false, "/");
        e.note_reached("catalog-check", true, "/cgi-bin/koha/opac-detail.pl");
        e.note_reached("api", false, "/api/v1/public/libraries");
        let r = e.top_reached(10);
        assert_eq!(r[0], ("default".to_string(), "home", 2));
        assert!(r.contains(&("pass".to_string(), "record", 1)));
        assert!(r.contains(&("api".to_string(), "api", 1)));
        assert_eq!(page_kind("/cgi-bin/koha/opac-search.pl"), "search");
        assert_eq!(page_kind("/cgi-bin/koha/opac-user.pl"), "account");
        assert_eq!(page_kind("/cgi-bin/koha/opac-basket.pl"), "record");
        assert_eq!(page_kind("/cgi-bin/koha/opac-course-details.pl"), "record");
    }
}
