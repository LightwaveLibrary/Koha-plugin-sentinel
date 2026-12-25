//! Networks on a published list of known-bad addresses (Spamhaus DROP:
//! networks run by criminals, not single infected home computers). The plugin
//! downloads the list once a day; this side reads it and refuses to believe a
//! file that can't be right, because a bad download must never shut out
//! ordinary readers.

use crate::clientip::{CLOUDFLARE_RANGES, is_internal, parse_net};
use arc_swap::ArcSwapOption;
use ipnet::IpNet;
use std::net::IpAddr;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

pub const FILE: &str = "known-bad.txt";
/// Networks change hands, so an old list is no longer acted on.
pub const MAX_AGE_SECS: u64 = 14 * 86400;
const MAX_ENTRIES: usize = 50_000;
/// The real list covers well under 1% of IPv4.
const MAX_V4_ADDRESSES: u64 = (1 << 32) / 50;

pub struct List {
    path: PathBuf,
    modified: u64,
    /// Sorted, non-overlapping (first, last) pairs. IPv4 as mapped IPv6.
    ranges: Vec<(u128, u128)>,
    pub entries: usize,
}

fn number(ip: &IpAddr) -> u128 {
    match ip {
        IpAddr::V4(a) => u128::from(a.to_ipv6_mapped()),
        IpAddr::V6(a) => u128::from(*a),
    }
}

/// One address or network per line; `#` and `;` start a comment.
fn parse(text: &str) -> Result<(Vec<(u128, u128)>, usize), String> {
    let cloudflare: Vec<IpNet> = CLOUDFLARE_RANGES.iter().filter_map(|c| parse_net(c).ok()).collect();
    let (mut ranges, mut v4) = (Vec::new(), 0u64);
    for line in text.lines() {
        let item = line.split(['#', ';']).next().unwrap_or("").trim();
        if item.is_empty() {
            continue;
        }
        let net = parse_net(item).map_err(|_| "the list has a line that is not an address".to_string())?;
        let wide = match net {
            IpNet::V4(n) => n.prefix_len() < 8,
            IpNet::V6(n) => n.prefix_len() < 19,
        };
        if wide {
            return Err(format!("the list names {net}, a huge part of the internet"));
        }
        let shared = |o: &IpNet| o.contains(&net) || net.contains(o);
        if is_internal(&net.network()) || cloudflare.iter().any(shared) {
            continue;
        }
        if let IpNet::V4(n) = net {
            v4 += 1u64 << (32 - n.prefix_len());
        }
        ranges.push((number(&net.network()), number(&net.broadcast())));
        if ranges.len() > MAX_ENTRIES {
            return Err("the list is far longer than it should be".into());
        }
    }
    if ranges.is_empty() {
        return Err("the list is empty".into());
    }
    if v4 > MAX_V4_ADDRESSES {
        return Err("the list covers far more addresses than it should".into());
    }
    let entries = ranges.len();
    ranges.sort_unstable();
    let mut merged: Vec<(u128, u128)> = Vec::with_capacity(entries);
    for (a, b) in ranges {
        match merged.last_mut() {
            Some(last) if a <= last.1 => last.1 = last.1.max(b),
            _ => merged.push((a, b)),
        }
    }
    Ok((merged, entries))
}

pub struct BadList {
    dirs: Vec<PathBuf>,
    list: ArcSwapOption<List>,
    error: Mutex<Option<String>>,
}

impl BadList {
    /// `dirs`: where the plugin may have put the list.
    pub fn new(dirs: Vec<PathBuf>) -> BadList {
        let l = BadList { dirs, list: ArcSwapOption::empty(), error: Mutex::new(None) };
        l.refresh();
        l
    }

    /// Switches to a newer file where one has appeared. An unusable file is
    /// reported and the list already loaded stays.
    pub fn refresh(&self) {
        let newest = self
            .dirs
            .iter()
            .map(|d| d.join(FILE))
            .filter_map(|p| {
                let t = std::fs::metadata(&p).ok()?.modified().ok()?;
                Some((t.duration_since(std::time::UNIX_EPOCH).ok()?.as_secs(), p))
            })
            .max();
        let Some((modified, path)) = newest else { return };
        if self.list.load().as_ref().is_some_and(|l| l.path == path && l.modified == modified) {
            return;
        }
        match std::fs::read_to_string(&path).map_err(|e| e.to_string()).and_then(|t| parse(&t)) {
            Ok((ranges, entries)) => {
                tracing::info!(file = %path.display(), entries, "known-bad address list loaded");
                *self.error.lock().unwrap() = None;
                self.list.store(Some(Arc::new(List { path, modified, ranges, entries })));
            }
            Err(e) => {
                let mut last = self.error.lock().unwrap();
                if last.as_deref() != Some(&e) {
                    tracing::warn!("not using {}: {e}", path.display());
                }
                *last = Some(e);
            }
        }
    }

    pub fn contains(&self, ip: &IpAddr, now: u64) -> bool {
        let list = self.list.load();
        let Some(l) = list.as_ref().filter(|l| now.saturating_sub(l.modified) < MAX_AGE_SECS) else { return false };
        let n = number(ip);
        let i = l.ranges.partition_point(|r| r.0 <= n);
        i > 0 && n <= l.ranges[i - 1].1
    }

    /// Loaded and recent enough to act on.
    pub fn ready(&self, now: u64) -> bool {
        self.list.load().as_ref().is_some_and(|l| now.saturating_sub(l.modified) < MAX_AGE_SECS)
    }

    pub fn status(&self, now: u64) -> serde_json::Value {
        let l = self.list.load();
        serde_json::json!({
            "entries": l.as_ref().map_or(0, |l| l.entries),
            "updated": l.as_ref().map_or(0, |l| l.modified),
            "ready": self.ready(now),
            "error": self.error.lock().unwrap().clone(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_addresses_in_listed_networks() {
        let dir = std::env::temp_dir().join(format!("ks-bad-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join(FILE), "# note\n198.51.100.0/24 ; SBL1\n198.51.100.128/25\n203.0.113.7\n2001:db8::/32\n10.0.0.0/8\n104.16.0.0/13\n").unwrap();
        let l = BadList::new(vec![dir.join("none"), dir.clone()]);
        let now = crate::util::now_secs();
        let hit = |s: &str| l.contains(&s.parse().unwrap(), now);
        for ip in ["198.51.100.0", "198.51.100.127", "198.51.100.255", "203.0.113.7", "2001:db8:1::5"] {
            assert!(hit(ip), "{ip}");
        }
        for ip in ["198.51.99.255", "198.51.101.0", "203.0.113.8", "2001:db9::1", "10.1.1.1", "104.16.1.1"] {
            assert!(!hit(ip), "{ip}");
        }
        assert!(!l.contains(&"203.0.113.7".parse().unwrap(), now + MAX_AGE_SECS + 5), "an old list is not acted on");
        // A broken download leaves the working list in place.
        std::fs::remove_file(dir.join(FILE)).unwrap();
        std::fs::create_dir_all(dir.join("none")).unwrap();
        std::fs::write(dir.join("none").join(FILE), "<html>Access denied</html>").unwrap();
        l.refresh();
        assert!(l.contains(&"203.0.113.7".parse().unwrap(), now));
        assert!(l.status(now)["error"].is_string());
        std::fs::remove_dir_all(&dir).ok();
    }

    #[test]
    fn a_list_that_cannot_be_right_is_refused() {
        assert!(parse("").is_err());
        assert!(parse("0.0.0.0/0").is_err());
        assert!(parse("::/0").is_err());
        assert!(parse("hello").is_err());
        let many: String = (1..=9).map(|i| format!("{}.0.0.0/8\n", i * 11 + 9)).collect();
        assert!(parse(&many).is_err(), "too much of the internet");
    }
}
