//! Event history on disk: one JSON-lines file per day (UTC), kept for a
//! limited number of days and under a size cap, and searchable from the
//! dashboard's Logs tab.

use crate::events::Event;
use serde::Serialize;
use serde_json::Value;
use std::collections::{HashMap, VecDeque};
use std::fs::{self, File, OpenOptions};
use std::io::{BufRead, BufReader, Write};
use std::net::IpAddr;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

const PREFIX: &str = "events-";
const SUFFIX: &str = ".jsonl";

pub struct History {
    inner: Mutex<Inner>,
}

struct Inner {
    dir: PathBuf,
    days: u32,
    max_bytes: u64,
    file: Option<(i64, File)>,
    /// Bytes written to today's file; writing stops at the cap until tomorrow.
    today_bytes: u64,
    full_day: Option<i64>,
}

/// Days since 1970-01-01 to a calendar date (proleptic Gregorian, UTC).
pub fn civil(days: i64) -> (i64, u32, u32) {
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = (doy - (153 * mp + 2) / 5 + 1) as u32;
    let m = if mp < 10 { mp + 3 } else { mp - 9 } as u32;
    (yoe + era * 400 + (m <= 2) as i64, m, d)
}

fn day_of_ms(ms: u64) -> i64 {
    (ms / 86_400_000) as i64
}

fn file_name(day: i64) -> String {
    let (y, m, d) = civil(day);
    format!("{PREFIX}{y:04}-{m:02}-{d:02}{SUFFIX}")
}

/// The day a history file holds, from its name.
fn day_of_name(name: &str) -> Option<i64> {
    let date = name.strip_prefix(PREFIX)?.strip_suffix(SUFFIX)?;
    let mut it = date.split('-').map(|p| p.parse::<i64>().ok());
    let (y, m, d) = (it.next()??, it.next()??, it.next()??);
    // Inverse of `civil`.
    let y = if m <= 2 { y - 1 } else { y };
    let era = y.div_euclid(400);
    let yoe = y.rem_euclid(400);
    let mp = if m > 2 { m - 3 } else { m + 9 };
    let doy = (153 * mp + 2) / 5 + d - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    Some(era * 146_097 + doe - 719_468)
}

impl History {
    pub fn new(dir: PathBuf, days: u32, max_mb: u64) -> Self {
        let _ = fs::create_dir_all(&dir);
        Self {
            inner: Mutex::new(Inner { dir, days: days.max(1), max_bytes: max_mb.max(1) * 1024 * 1024, file: None, today_bytes: 0, full_day: None }),
        }
    }

    pub fn configure(&self, days: u32, max_mb: u64) {
        let mut g = self.inner.lock().unwrap();
        g.days = days.max(1);
        g.max_bytes = max_mb.max(1) * 1024 * 1024;
        g.full_day = None;
    }

    pub fn dir(&self) -> PathBuf {
        self.inner.lock().unwrap().dir.clone()
    }

    pub fn append(&self, ev: &Event) {
        let Ok(mut line) = serde_json::to_vec(ev) else { return };
        line.push(b'\n');
        let day = day_of_ms(ev.ts);
        let mut g = self.inner.lock().unwrap();
        if g.full_day == Some(day) {
            return;
        }
        if g.file.as_ref().is_none_or(|(d, _)| *d != day) {
            let path = g.dir.join(file_name(day));
            match OpenOptions::new().create(true).append(true).open(&path) {
                Ok(f) => {
                    g.today_bytes = f.metadata().map(|m| m.len()).unwrap_or(0);
                    g.file = Some((day, f));
                }
                Err(e) => {
                    tracing::warn!("cannot open {}: {e}", path.display());
                    g.full_day = Some(day);
                    return;
                }
            }
        }
        if g.today_bytes + line.len() as u64 > g.max_bytes {
            tracing::warn!("event history reached its size limit for today; new events are kept in memory only until tomorrow");
            g.full_day = Some(day);
            g.file = None;
            return;
        }
        if let Some((_, f)) = g.file.as_mut() {
            if f.write_all(&line).is_ok() {
                g.today_bytes += line.len() as u64;
            }
        }
    }

    /// Deletes days past the retention period, then the oldest days while the
    /// total is over the size cap. Returns the files removed.
    pub fn prune(&self, now_ms: u64) -> Vec<String> {
        let g = self.inner.lock().unwrap();
        let today = day_of_ms(now_ms);
        let oldest_kept = today - (g.days as i64 - 1);
        let mut files = list(&g.dir);
        let mut removed = Vec::new();
        files.retain(|(day, name, _)| {
            if *day < oldest_kept {
                if fs::remove_file(g.dir.join(name)).is_ok() {
                    removed.push(name.clone());
                }
                false
            } else {
                true
            }
        });
        let mut total: u64 = files.iter().map(|f| f.2).sum();
        for (day, name, size) in &files {
            if total <= g.max_bytes || *day == today {
                break;
            }
            if fs::remove_file(g.dir.join(name)).is_ok() {
                removed.push(name.clone());
                total -= size;
            }
        }
        removed
    }

    pub fn usage(&self) -> (u64, usize, Option<i64>) {
        let g = self.inner.lock().unwrap();
        let files = list(&g.dir);
        (files.iter().map(|f| f.2).sum(), files.len(), files.first().map(|f| f.0))
    }

    pub fn search(&self, q: &Query) -> SearchResult {
        let dir = self.dir();
        let mut files = list(&dir);
        files.retain(|(day, _, _)| *day >= day_of_ms(q.from_ms) && *day <= day_of_ms(q.to_ms));
        let mut out = SearchResult::default();
        let mut keep: VecDeque<Value> = VecDeque::with_capacity(q.limit + 1);
        let mut ips: HashMap<String, (u64, Option<String>)> = HashMap::new();
        let mut rules: HashMap<String, u64> = HashMap::new();
        let mut actions: HashMap<String, u64> = HashMap::new();
        let mut countries: HashMap<String, u64> = HashMap::new();
        let mut regions: HashMap<String, u64> = HashMap::new();
        let mut cities: HashMap<String, u64> = HashMap::new();
        let mut pages: HashMap<&'static str, u64> = HashMap::new();
        let mut agents: HashMap<String, u64> = HashMap::new();
        let mut paths: HashMap<String, u64> = HashMap::new();
        let buckets = 60usize;
        // (time, stopped) of every match, bucketed once the first match is known.
        let mut marks: Vec<(u64, bool)> = Vec::new();
        for (_, name, _) in &files {
            let Ok(f) = File::open(dir.join(name)) else { continue };
            for line in BufReader::new(f).lines() {
                let Ok(line) = line else { continue };
                let Ok(ev) = serde_json::from_str::<Value>(&line) else { continue };
                if !q.matches(&ev) {
                    continue;
                }
                out.total += 1;
                let s = |k: &str| ev.get(k).and_then(Value::as_str).unwrap_or("");
                let ts = ev.get("ts").and_then(Value::as_u64).unwrap_or(0);
                let stopped = matches!(s("action"), "challenge" | "deny" | "throttle" | "failed") && !ev.get("monitor").and_then(Value::as_bool).unwrap_or(false);
                if marks.len() < 2_000_000 {
                    marks.push((ts, stopped));
                }
                let e = ips.entry(s("ip").to_string()).or_insert((0, None));
                e.0 += 1;
                if e.1.is_none() && !s("country").is_empty() {
                    e.1 = Some(s("country").to_string());
                }
                *actions.entry(s("action").to_string()).or_default() += 1;
                if !s("rule").is_empty() {
                    *rules.entry(s("rule").to_string()).or_default() += 1;
                }
                if !s("country").is_empty() {
                    *countries.entry(s("country").to_string()).or_default() += 1;
                }
                if !s("region").is_empty() && (regions.len() < 5000 || regions.contains_key(s("region"))) {
                    *regions.entry(s("region").to_string()).or_default() += 1;
                }
                if !s("city").is_empty() {
                    // Keyed "CC:Region:City", so the same name in two places stays apart.
                    let key = format!("{}:{}", if s("region").is_empty() { s("country").to_string() } else { s("region").to_string() }, s("city"));
                    if cities.len() < 20_000 || cities.contains_key(&key) {
                        *cities.entry(key).or_default() += 1;
                    }
                }
                *pages.entry(crate::events::page_kind(s("path"))).or_default() += 1;
                if paths.len() < 20_000 || paths.contains_key(s("path")) {
                    *paths.entry(crate::util::truncate(s("path"), 200).to_string()).or_default() += 1;
                }
                if agents.len() < 5000 || agents.contains_key(s("user_agent")) {
                    *agents.entry(crate::util::truncate(s("user_agent"), 160).to_string()).or_default() += 1;
                }
                if q.before_ms.is_none_or(|b| ts < b) {
                    keep.push_back(ev);
                    if keep.len() > q.limit {
                        keep.pop_front();
                    }
                }
            }
        }
        // The chart runs from the first match (not the start of the range),
        // so a new install or a narrow search still fills it.
        let start = marks.iter().map(|m| m.0).min().unwrap_or(q.from_ms).max(q.from_ms);
        let end = q.to_ms.min(crate::util::now_ms().max(start + 1));
        let span = end.saturating_sub(start).max(60_000);
        out.timeline = vec![[0u64; 2]; buckets];
        for (ts, stopped) in marks {
            let b = ((ts.saturating_sub(start) as u128 * buckets as u128 / span as u128) as usize).min(buckets - 1);
            out.timeline[b][stopped as usize] += 1;
        }
        out.timeline_from_ms = start;
        out.events = keep.into_iter().rev().collect();
        out.top_ips = top(ips.into_iter().map(|(ip, (n, c))| (Facet { key: ip, count: n, country: c }, n)), 15);
        out.top_rules = top(rules.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 10);
        out.actions = top(actions.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 10);
        out.top_countries = top(countries.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 15);
        out.top_regions = top(regions.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 15);
        out.top_cities = top(cities.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 15);
        out.pages = top(pages.into_iter().map(|(k, n)| (Facet { key: k.to_string(), count: n, country: None }, n)), 10);
        out.top_paths = top(paths.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 15);
        out.top_agents = top(agents.into_iter().map(|(k, n)| (Facet { key: k, count: n, country: None }, n)), 10);
        out.bucket_ms = span / buckets as u64;
        out
    }
}

fn top(it: impl Iterator<Item = (Facet, u64)>, n: usize) -> Vec<Facet> {
    let mut v: Vec<_> = it.collect();
    v.sort_unstable_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.key.cmp(&b.0.key)));
    v.into_iter().take(n).map(|x| x.0).collect()
}

/// History files, oldest first: (day, file name, bytes).
fn list(dir: &Path) -> Vec<(i64, String, u64)> {
    let mut v: Vec<_> = fs::read_dir(dir)
        .into_iter()
        .flatten()
        .flatten()
        .filter_map(|e| {
            let name = e.file_name().into_string().ok()?;
            let day = day_of_name(&name)?;
            Some((day, name, e.metadata().map(|m| m.len()).unwrap_or(0)))
        })
        .collect();
    v.sort_unstable();
    v
}

#[derive(Debug, Default)]
pub struct Query {
    pub from_ms: u64,
    pub to_ms: u64,
    pub before_ms: Option<u64>,
    pub net: Option<ipnet::IpNet>,
    pub actions: Vec<String>,
    pub rule: Option<String>,
    pub country: Option<String>,
    /// `CC:Region`.
    pub region: Option<String>,
    /// `CC:Region:City` (or `CC:City` when the region is unknown).
    pub city: Option<String>,
    pub page: Option<String>,
    /// Lower-cased text looked for in the path, query and browser string.
    pub text: Option<String>,
    pub limit: usize,
}

/// As a rule filter: every rule of the injection checks (see `inject`).
const ANY_ATTACK: &str = "sql-injection,xss";

impl Query {
    fn matches(&self, ev: &Value) -> bool {
        let s = |k: &str| ev.get(k).and_then(Value::as_str).unwrap_or("");
        let ts = ev.get("ts").and_then(Value::as_u64).unwrap_or(0);
        if ts < self.from_ms || ts > self.to_ms {
            return false;
        }
        if let Some(net) = &self.net {
            if !s("ip").parse::<IpAddr>().is_ok_and(|ip| net.contains(&ip)) {
                return false;
            }
        }
        if !self.actions.is_empty() {
            let a = if ev.get("monitor").and_then(Value::as_bool).unwrap_or(false) { "monitor" } else { s("action") };
            let hit = |x: &str| x == a || x == s("action");
            // "!name" leaves an outcome out; plain names keep only those.
            let (skip, keep): (Vec<&String>, Vec<&String>) = self.actions.iter().partition(|x| x.starts_with('!'));
            if skip.iter().any(|x| hit(&x[1..])) || (!keep.is_empty() && !keep.iter().any(|x| hit(x))) {
                return false;
            }
        }
        if self.rule.as_deref().is_some_and(|r| r != s("rule") && !(r == ANY_ATTACK && matches!(s("rule"), "sql-injection" | "xss"))) {
            return false;
        }
        if self.country.as_deref().is_some_and(|c| !c.eq_ignore_ascii_case(s("country"))) {
            return false;
        }
        if self.region.as_deref().is_some_and(|r| !r.eq_ignore_ascii_case(s("region"))) {
            return false;
        }
        if let Some(c) = self.city.as_deref() {
            let place = if s("region").is_empty() { s("country") } else { s("region") };
            if !c.eq_ignore_ascii_case(&format!("{place}:{}", s("city"))) {
                return false;
            }
        }
        if self.page.as_deref().is_some_and(|p| p != crate::events::page_kind(s("path"))) {
            return false;
        }
        if let Some(t) = &self.text {
            let hay = |k: &str| s(k).to_ascii_lowercase().contains(t.as_str());
            if !(hay("path") || hay("query") || hay("user_agent") || hay("forwarded")) {
                return false;
            }
        }
        true
    }
}

#[derive(Debug, Default, Serialize)]
pub struct Facet {
    pub key: String,
    pub count: u64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub country: Option<String>,
}

#[derive(Debug, Default, Serialize)]
pub struct SearchResult {
    pub total: u64,
    pub events: Vec<Value>,
    pub top_ips: Vec<Facet>,
    pub top_rules: Vec<Facet>,
    pub top_countries: Vec<Facet>,
    pub top_regions: Vec<Facet>,
    pub top_cities: Vec<Facet>,
    pub top_agents: Vec<Facet>,
    pub top_paths: Vec<Facet>,
    pub actions: Vec<Facet>,
    pub pages: Vec<Facet>,
    /// [allowed or passed, stopped] per bucket, oldest first.
    pub timeline: Vec<[u64; 2]>,
    pub timeline_from_ms: u64,
    pub bucket_ms: u64,
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ev(ts: u64, ip: &str, action: &'static str, path: &str) -> Event {
        Event {
            seq: 0, ts, ip: ip.parse().unwrap(), country: Some("US".into()), region: None, city: None, vpn: None, method: "GET".into(), path: path.into(),
            query: "q=dune".into(), user_agent: "TestBot/1".into(), action, rule: "catalog-check".into(), weight: 0,
            monitor: false, status: None, micros: 0, forwarded: String::new(),
        }
    }

    #[test]
    fn dates_round_trip() {
        for day in [0i64, 10_957, 20_806, 20_807, 21_000, 30_000] {
            assert_eq!(day_of_name(&file_name(day)), Some(day));
        }
        assert_eq!(file_name(20_806), "events-2026-12-19.jsonl");
    }

    #[test]
    fn keeps_days_and_size_and_searches() {
        let dir = std::env::temp_dir().join(format!("ks-history-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        let h = History::new(dir.clone(), 5, 100);
        let day = 86_400_000u64;
        let now = 20_806 * day + 3_600_000;
        for d in 0..8u64 {
            h.append(&ev(now - d * day, "198.51.100.7", "challenge", "/cgi-bin/koha/opac-search.pl"));
        }
        h.append(&ev(now, "203.0.113.9", "allow", "/cgi-bin/koha/opac-main.pl"));
        assert_eq!(list(&dir).len(), 8);
        let removed = h.prune(now);
        assert_eq!(removed.len(), 3, "{removed:?}");
        assert_eq!(list(&dir).len(), 5, "five days kept");

        let q = Query { from_ms: now - 10 * day, to_ms: now + 1, limit: 100, ..Default::default() };
        let r = h.search(&q);
        assert_eq!(r.total, 6);
        assert_eq!(r.events[0]["ip"], "203.0.113.9", "newest first");

        let q = Query { from_ms: now - 10 * day, to_ms: now + 1, limit: 100, net: Some("198.51.100.0/24".parse().unwrap()), actions: vec!["challenge".into()], ..Default::default() };
        let r = h.search(&q);
        assert_eq!(r.total, 5);
        assert_eq!(r.top_ips[0].key, "198.51.100.7");
        assert_eq!(r.top_ips[0].country.as_deref(), Some("US"));

        let q = Query { from_ms: now - 10 * day, to_ms: now + 1, limit: 2, text: Some("testbot".into()), ..Default::default() };
        let r = h.search(&q);
        assert_eq!((r.total, r.events.len()), (6, 2));

        // Size cap: older days go first, and writing stops for the day at the cap.
        h.configure(5, 1);
        let big = "x".repeat(2000);
        let mut e = ev(now, "198.51.100.8", "deny", "/x");
        e.user_agent = big;
        for _ in 0..1000 {
            h.append(&e);
        }
        let today = list(&dir).into_iter().find(|f| f.0 == day_of_ms(now)).unwrap();
        assert!(today.2 <= 1024 * 1024, "today's file stays under the cap: {}", today.2);
        h.prune(now);
        let left = list(&dir);
        assert!(left.iter().map(|f| f.2).sum::<u64>() <= 1024 * 1024 || left.len() == 1, "{left:?}");
        let _ = fs::remove_dir_all(&dir);
    }
}
