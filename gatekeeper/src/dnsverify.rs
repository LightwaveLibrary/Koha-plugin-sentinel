//! Forward-confirmed reverse DNS, used to tell a real Googlebot/Bingbot from
//! a crawler that merely borrows its User-Agent.

use dashmap::DashMap;
use hickory_resolver::TokioResolver;
use hickory_resolver::proto::rr::{Name, RData};
use std::net::IpAddr;
use std::time::Duration;

pub struct DnsVerifier {
    resolver: Option<TokioResolver>,
    /// ip -> (confirmed hostname, lowercase with leading dot stripped; expiry secs)
    cache: DashMap<IpAddr, (Option<String>, u64)>,
    ttl_secs: u64,
}

impl DnsVerifier {
    pub fn new(ttl_secs: u64) -> Self {
        let resolver = TokioResolver::builder_tokio().and_then(|b| b.build()).ok();
        if resolver.is_none() {
            tracing::warn!("no system DNS resolver; verify_dns_suffixes rules will never match");
        }
        Self { resolver, cache: DashMap::new(), ttl_secs }
    }

    pub fn disabled() -> Self {
        Self { resolver: None, cache: DashMap::new(), ttl_secs: 0 }
    }

    /// Answers already known, so tests need no network.
    #[cfg(test)]
    pub fn with_hosts(hosts: &[(IpAddr, Option<&str>)]) -> Self {
        let v = Self::new(3600);
        for (ip, host) in hosts {
            v.cache.insert(*ip, (host.map(|h| format!(".{h}")), u64::MAX));
        }
        v
    }

    /// True when `ip` reverse-resolves to a name under one of `suffixes`
    /// (each starting with a dot) and that name resolves back to `ip`.
    pub async fn verify(&self, ip: IpAddr, suffixes: &[String]) -> bool {
        if self.resolver.is_none() {
            return false;
        }
        let now = crate::util::now_secs();
        let host = match self.cache.get(&ip) {
            Some(e) if e.1 > now => e.0.clone(),
            _ => {
                let host = tokio::time::timeout(Duration::from_secs(2), self.lookup(ip))
                    .await
                    .unwrap_or(None);
                if self.cache.len() > 100_000 {
                    self.cache.clear();
                }
                self.cache.insert(ip, (host.clone(), now + self.ttl_secs.max(60)));
                host
            }
        };
        match host {
            Some(h) => suffixes.iter().any(|s| h.ends_with(s.as_str())),
            None => false,
        }
    }

    async fn lookup(&self, ip: IpAddr) -> Option<String> {
        let resolver = self.resolver.as_ref()?;
        let ptr = resolver.reverse_lookup(Name::from(ip)).await.ok()?;
        for rec in ptr.answers() {
            let RData::PTR(name) = &rec.data else { continue };
            let host = name.0.to_utf8().trim_end_matches('.').to_ascii_lowercase();
            if let Ok(addrs) = resolver.lookup_ip(format!("{host}.")).await {
                if addrs.iter().any(|a| crate::clientip::canonical(a) == ip) {
                    // Leading dot so "evilgooglebot.com" cannot match ".googlebot.com".
                    return Some(format!(".{host}"));
                }
            }
        }
        None
    }

    pub fn prune(&self, now: u64) {
        self.cache.retain(|_, e| e.1 > now);
    }
}
