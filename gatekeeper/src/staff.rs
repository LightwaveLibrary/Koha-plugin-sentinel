//! Addresses the library itself uses: where staff opened the Sentinel pages
//! from, and the branch addresses set in Koha. Staff often share one address
//! with every reader in the building, so nothing automatic may block it, and
//! settings that would are refused.
//! Only addresses are kept, never who used them.

use crate::clientip::is_internal;
use ipnet::IpNet;
use serde::{Deserialize, Serialize};
use std::net::IpAddr;
use std::path::PathBuf;
use std::sync::RwLock;

/// An address nobody on the staff has used for this long is forgotten.
const KEEP_SECS: u64 = 30 * 86400;
const MAX_SEEN: usize = 200;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Seen {
    pub net: IpNet,
    pub last: u64,
    #[serde(default)]
    pub country: Option<String>,
}

#[derive(Debug, Default, Serialize, Deserialize)]
struct Lists {
    #[serde(default)]
    seen: Vec<Seen>,
    /// The library's own networks, from Koha's branches.
    #[serde(default)]
    library: Vec<IpNet>,
}

pub struct Staff {
    lists: RwLock<Lists>,
    file: PathBuf,
}

/// Home and office computers change their IPv6 address inside a /64.
fn net_of(ip: IpAddr) -> IpNet {
    match ip {
        IpAddr::V6(a) => IpNet::V6(ipnet::Ipv6Net::new(a, 64).expect("valid prefix").trunc()),
        ip => IpNet::from(ip),
    }
}

impl Staff {
    pub fn load(file: PathBuf) -> Staff {
        let lists = std::fs::read_to_string(&file).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
        Staff { lists: RwLock::new(lists), file }
    }

    /// A member of staff is at `ip` right now.
    pub fn note(&self, ip: IpAddr, country: Option<String>, now: u64) {
        let net = net_of(ip);
        let mut l = self.lists.write().unwrap();
        match l.seen.iter_mut().find(|s| s.net == net) {
            Some(s) if now.saturating_sub(s.last) < 3600 && s.country == country => return,
            Some(s) => (s.last, s.country) = (now, country),
            None => l.seen.push(Seen { net, last: now, country }),
        }
        l.seen.retain(|s| now.saturating_sub(s.last) < KEEP_SECS);
        if l.seen.len() > MAX_SEEN {
            l.seen.sort_by_key(|s| std::cmp::Reverse(s.last));
            l.seen.truncate(MAX_SEEN);
        }
        self.save(&l);
    }

    /// Replaces the library's networks. Very wide ones are left out: they
    /// would exempt strangers.
    pub fn set_library(&self, nets: Vec<IpNet>) {
        let mut nets: Vec<IpNet> = nets
            .into_iter()
            .filter(|n| match n {
                IpNet::V4(v) => v.prefix_len() >= 16,
                IpNet::V6(v) => v.prefix_len() >= 48,
            } || is_internal(&n.network()) && n.prefix_len() >= 8)
            .collect();
        nets.sort();
        nets.dedup();
        nets.truncate(500);
        let mut l = self.lists.write().unwrap();
        if l.library != nets {
            l.library = nets;
            self.save(&l);
        }
    }

    pub fn contains(&self, ip: &IpAddr, now: u64) -> bool {
        self.overlaps(&IpNet::from(*ip), now)
    }

    /// True when blocking `net` would block one of these addresses.
    pub fn overlaps(&self, net: &IpNet, now: u64) -> bool {
        let l = self.lists.read().unwrap();
        let hit = |n: &IpNet| n.contains(net) || net.contains(n);
        l.library.iter().any(hit) || l.seen.iter().any(|s| now.saturating_sub(s.last) < KEEP_SECS && hit(&s.net))
    }

    /// One address of each, with its country when known.
    pub fn samples(&self, now: u64) -> Vec<(IpAddr, Option<String>)> {
        let l = self.lists.read().unwrap();
        let seen = l.seen.iter().filter(|s| now.saturating_sub(s.last) < KEEP_SECS).map(|s| (s.net, s.country.clone()));
        seen.chain(l.library.iter().map(|n| (*n, None))).map(|(n, c)| (n.hosts().next().unwrap_or(n.addr()), c)).collect()
    }

    /// Where staff were from outside the library's own networks, for the
    /// optional mail about new addresses.
    pub fn outside(&self, now: u64) -> Vec<Seen> {
        let l = self.lists.read().unwrap();
        let own = |s: &Seen| is_internal(&s.net.addr()) || l.library.iter().any(|n| n.contains(&s.net));
        l.seen.iter().filter(|s| now.saturating_sub(s.last) < KEEP_SECS && !own(s)).cloned().collect()
    }

    fn save(&self, l: &Lists) {
        let tmp = self.file.with_extension("json.tmp");
        let r = serde_json::to_vec(l).map_err(std::io::Error::other).and_then(|d| std::fs::write(&tmp, d)).and_then(|_| std::fs::rename(&tmp, &self.file));
        if let Err(e) = r {
            tracing::warn!("cannot save {}: {e}", self.file.display());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn remembers_where_staff_work() {
        let file = std::env::temp_dir().join(format!("ks-staff-{}.json", std::process::id()));
        let s = Staff::load(file.clone());
        let ip = |s: &str| s.parse::<IpAddr>().unwrap();
        s.note(ip("203.0.113.9"), Some("US".into()), 1000);
        s.note(ip("2001:db8:1:2:3::4"), None, 1000);
        s.set_library(vec!["198.51.100.0/28".parse().unwrap(), "0.0.0.0/0".parse().unwrap(), "44.0.0.0/8".parse().unwrap()]);
        let s = Staff::load(file.clone());
        assert!(s.contains(&ip("203.0.113.9"), 2000));
        assert!(s.contains(&ip("2001:db8:1:2:ffff::1"), 2000), "the same /64");
        assert!(s.contains(&ip("198.51.100.3"), 2000));
        assert!(!s.contains(&ip("44.1.1.1"), 2000), "too wide to be a branch");
        assert!(s.overlaps(&"203.0.113.0/24".parse().unwrap(), 2000));
        assert_eq!(s.samples(2000).len(), 3);
        assert!(!s.contains(&ip("203.0.113.9"), 2000 + KEEP_SECS), "forgotten after a month");
        assert!(s.contains(&ip("198.51.100.3"), 2000 + KEEP_SECS), "branches stay");
        std::fs::remove_file(file).ok();
    }

    #[test]
    fn outside_leaves_out_the_librarys_own_networks() {
        let dir = std::env::temp_dir();
        let s = Staff::load(dir.join(format!("ks-staff-outside-{}.json", std::process::id())));
        s.set_library(vec!["198.51.100.0/24".parse().unwrap()]);
        for a in ["198.51.100.7", "10.0.0.4", "203.0.113.9"] {
            s.note(a.parse().unwrap(), Some("US".into()), 1000);
        }
        let nets = |now| s.outside(now).iter().map(|x| x.net.to_string()).collect::<Vec<_>>();
        assert_eq!(nets(1000), ["203.0.113.9/32"]);
        assert!(nets(1000 + KEEP_SECS).is_empty());
        std::fs::remove_file(&s.file).ok();
    }
}
