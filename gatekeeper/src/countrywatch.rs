//! Requests per country over a rolling 24 hours, and the countries blocked
//! automatically for passing the limit. Those blocks survive restarts in
//! `country-blocks.json` and are lifted only from the dashboard.

use arc_swap::ArcSwap;
use dashmap::DashMap;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

const HOURS: usize = 24;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct AutoCountry {
    pub cc: String,
    /// Unix seconds when it was blocked.
    pub created: u64,
    /// Requests in the 24 hours before the block.
    pub requests: u64,
}

pub struct CountryWatch {
    /// Per country: (hour of the newest bucket, requests per hour).
    hours: DashMap<String, (u64, [u32; HOURS])>,
    blocked: ArcSwap<Vec<AutoCountry>>,
    /// Countries spared as main reader countries, and when that was decided.
    spared: DashMap<String, (u64, bool)>,
    file: PathBuf,
    write: Mutex<()>,
}

/// Moves a ring forward to `hour`, emptying the hours that have passed.
fn advance(e: &mut (u64, [u32; HOURS]), hour: u64) {
    if hour <= e.0 {
        return;
    }
    let gap = (hour - e.0).min(HOURS as u64);
    for h in 1..=gap {
        e.1[((e.0 + h) % HOURS as u64) as usize] = 0;
    }
    e.0 = hour;
}

fn day_total(e: &(u64, [u32; HOURS]), hour: u64) -> u64 {
    let mut e = *e;
    advance(&mut e, hour);
    e.1.iter().map(|&n| n as u64).sum()
}

impl CountryWatch {
    pub fn load(file: PathBuf) -> Self {
        let list: Vec<AutoCountry> = std::fs::read_to_string(&file).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
        Self { hours: DashMap::new(), blocked: ArcSwap::from_pointee(list), spared: DashMap::new(), file, write: Mutex::new(()) }
    }

    /// Counts one request and returns the country's total for the last 24 hours.
    pub fn note(&self, cc: &str, now: u64) -> u64 {
        let hour = now / 3600;
        let mut e = self.hours.entry(cc.to_string()).or_insert((hour, [0; HOURS]));
        advance(&mut e, hour);
        let i = (hour % HOURS as u64) as usize;
        e.1[i] = e.1[i].saturating_add(1);
        e.1.iter().map(|&n| n as u64).sum()
    }

    /// Requests per country in the last 24 hours, busiest first.
    pub fn day(&self, now: u64) -> Vec<(String, u64)> {
        let hour = now / 3600;
        let mut v: Vec<_> = self.hours.iter().map(|e| (e.key().clone(), day_total(e.value(), hour))).filter(|x| x.1 > 0).collect();
        v.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
        v
    }

    pub fn is_blocked(&self, cc: &str) -> bool {
        self.blocked.load().iter().any(|c| c.cc == cc)
    }

    pub fn list(&self) -> Vec<AutoCountry> {
        (**self.blocked.load()).clone()
    }

    /// True when `cc` was judged a main reader country within the last minute.
    pub fn recently_spared(&self, cc: &str, now: u64) -> Option<bool> {
        self.spared.get(cc).filter(|t| now.saturating_sub(t.0) < 60).map(|t| t.1)
    }

    pub fn note_spared(&self, cc: &str, now: u64, spared: bool) {
        self.spared.insert(cc.to_string(), (now, spared));
    }

    pub fn block(&self, cc: &str, now: u64, requests: u64) -> bool {
        let _w = self.write.lock().unwrap_or_else(|e| e.into_inner());
        if self.is_blocked(cc) {
            return false;
        }
        let mut list = self.list();
        list.push(AutoCountry { cc: cc.to_string(), created: now, requests });
        self.blocked.store(Arc::new(list));
        self.save();
        true
    }

    pub fn unblock(&self, cc: &str) -> bool {
        let _w = self.write.lock().unwrap_or_else(|e| e.into_inner());
        let mut list = self.list();
        let before = list.len();
        list.retain(|c| !c.cc.eq_ignore_ascii_case(cc));
        if list.len() == before {
            return false;
        }
        self.blocked.store(Arc::new(list));
        self.save();
        true
    }

    /// Lifts every automatic country block. Returns how many there were.
    pub fn unblock_all(&self) -> usize {
        let _w = self.write.lock().unwrap_or_else(|e| e.into_inner());
        let n = self.blocked.load().len();
        if n > 0 {
            self.blocked.store(Arc::new(Vec::new()));
            self.save();
        }
        n
    }

    fn save(&self) {
        let list = self.blocked.load();
        if let Err(e) = std::fs::write(&self.file, serde_json::to_string(&**list).unwrap_or_default()) {
            tracing::warn!("cannot save {}: {e}", self.file.display());
        }
    }

    pub fn prune(&self, now: u64) {
        let hour = now / 3600;
        self.hours.retain(|_, e| hour.saturating_sub(e.0) < HOURS as u64);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_roll_over_a_day() {
        let w = CountryWatch::load(std::env::temp_dir().join(format!("ks-cw-{}.json", std::process::id())));
        let t = 1_800_000_000 - 1_800_000_000 % 3600;
        for _ in 0..5 {
            w.note("RU", t);
        }
        assert_eq!(w.note("RU", t + 3600 * 23), 6);
        assert_eq!(w.day(t + 3600 * 24), vec![("RU".to_string(), 1)]);
        assert_eq!(w.note("RU", t + 3600 * 60), 1);
        assert!(w.block("RU", t, 6) && !w.block("RU", t, 6) && w.is_blocked("RU"));
        assert!(w.unblock("ru") && !w.is_blocked("RU"));
    }
}
