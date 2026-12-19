//! Works out the real client address behind Apache and (optionally) Cloudflare.

use http::HeaderMap;
use ipnet::IpNet;
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr};

/// Cloudflare edge ranges (https://www.cloudflare.com/ips/).
pub const CLOUDFLARE_RANGES: &[&str] = &[
    "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22",
    "141.101.64.0/18", "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20",
    "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13",
    "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
    "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32",
    "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32",
];

/// A small set of CIDR blocks.
#[derive(Debug, Clone, Default)]
pub struct CidrSet {
    nets: Vec<IpNet>,
}

impl CidrSet {
    pub fn parse<S: AsRef<str>>(items: &[S]) -> Result<CidrSet, String> {
        let mut nets = Vec::with_capacity(items.len());
        for s in items {
            nets.push(parse_net(s.as_ref())?);
        }
        Ok(CidrSet { nets })
    }
    pub fn nets(&self) -> &[IpNet] {
        &self.nets
    }
    #[inline]
    pub fn contains(&self, ip: &IpAddr) -> bool {
        self.nets.iter().any(|n| n.contains(ip))
    }
}

/// Accepts `1.2.3.4`, `1.2.3.0/24`, `2001:db8::/32`.
pub fn parse_net(s: &str) -> Result<IpNet, String> {
    let s = s.trim();
    if let Ok(n) = s.parse::<IpNet>() {
        return Ok(n.trunc());
    }
    if let Ok(ip) = s.parse::<IpAddr>() {
        return Ok(IpNet::from(ip));
    }
    Err(format!("invalid IP or CIDR: {s:?}"))
}

/// Normalises IPv4-mapped IPv6 to plain IPv4.
pub fn canonical(ip: IpAddr) -> IpAddr {
    match ip {
        IpAddr::V6(v6) => match v6.to_ipv4_mapped() {
            Some(v4) => IpAddr::V4(v4),
            None => IpAddr::V6(v6),
        },
        v4 => v4,
    }
}

/// Masks an address down to its subnet.
/// Private, loopback, link-local or carrier-grade NAT: an address that is a
/// network device of the library's own, never a member of the public.
pub fn is_internal(ip: &IpAddr) -> bool {
    match canonical(*ip) {
        IpAddr::V4(v) => {
            let o = v.octets();
            v.is_private() || v.is_loopback() || v.is_link_local() || (o[0] == 100 && (o[1] & 0xc0) == 64)
        }
        IpAddr::V6(v) => v.is_loopback() || (v.segments()[0] & 0xfe00) == 0xfc00 || (v.segments()[0] & 0xffc0) == 0xfe80,
    }
}

pub fn subnet_of(ip: IpAddr, v4_prefix: u8, v6_prefix: u8) -> IpAddr {
    match ip {
        IpAddr::V4(a) => {
            let p = v4_prefix.min(32) as u32;
            let mask = if p == 0 { 0 } else { u32::MAX << (32 - p) };
            IpAddr::V4(Ipv4Addr::from(u32::from(a) & mask))
        }
        IpAddr::V6(a) => {
            let p = v6_prefix.min(128) as u32;
            let mask = if p == 0 { 0 } else { u128::MAX << (128 - p) };
            IpAddr::V6(Ipv6Addr::from(u128::from(a) & mask))
        }
    }
}

#[derive(Debug, Clone)]
pub struct ClientIpResolver {
    trusted: CidrSet,
    cloudflare: Option<CidrSet>,
}

#[derive(Debug, Clone, Copy)]
pub struct ClientAddr {
    pub ip: IpAddr,
    /// True when the request came through a Cloudflare edge.
    pub via_cloudflare: bool,
}

impl ClientIpResolver {
    pub fn new(cfg: &crate::config::ClientIpConfig) -> Result<Self, String> {
        let trusted = CidrSet::parse(&cfg.trusted_proxies)?;
        let cloudflare = if cfg.cloudflare {
            Some(if cfg.cloudflare_ranges.is_empty() {
                CidrSet::parse(CLOUDFLARE_RANGES)?
            } else {
                CidrSet::parse(&cfg.cloudflare_ranges)?
            })
        } else {
            None
        };
        Ok(Self { trusted, cloudflare })
    }

    /// True when any trusted proxy lies inside `net` (or `net` inside one).
    pub fn overlaps_trusted(&self, net: &IpNet) -> bool {
        self.trusted.nets().iter().any(|t| t.contains(&net.network()) || net.contains(&t.network()))
    }

    pub fn is_trusted(&self, ip: &IpAddr) -> bool {
        self.trusted.contains(ip)
    }

    /// `peer` is the socket peer (None for unix sockets, which only local
    /// processes such as Apache can reach).
    #[cfg_attr(not(test), allow(dead_code))]
    pub fn resolve(&self, peer: Option<IpAddr>, headers: &HeaderMap) -> ClientAddr {
        self.resolve_with(peer, headers, &[])
    }

    /// As `resolve`, also trusting the relays in `extra` (found automatically).
    pub fn resolve_with(&self, peer: Option<IpAddr>, headers: &HeaderMap, extra: &[IpAddr]) -> ClientAddr {
        let trusted = |ip: &IpAddr| self.trusted.contains(ip) || extra.contains(ip);
        let peer_trusted = match peer {
            None => true,
            Some(p) => trusted(&canonical(p)),
        };
        let mut hop = peer.map(canonical).unwrap_or(IpAddr::V4(Ipv4Addr::UNSPECIFIED));

        if peer_trusted {
            // Walk X-Forwarded-For right to left, skipping our own proxies.
            let mut found = None;
            for value in headers.get_all("x-forwarded-for").iter().rev() {
                let Ok(s) = value.to_str() else { continue };
                for part in s.rsplit(',') {
                    let Some(ip) = parse_ip_loose(part) else { continue };
                    let ip = canonical(ip);
                    if found.is_none() {
                        found = Some(ip);
                    }
                    if !trusted(&ip) {
                        found = Some(ip);
                        break;
                    }
                }
                if found.is_some_and(|ip| !trusted(&ip)) {
                    break;
                }
            }
            if let Some(ip) = found {
                hop = ip;
            }
        }

        if let Some(cf) = &self.cloudflare {
            if cf.contains(&hop) {
                if let Some(ip) = headers
                    .get("cf-connecting-ip")
                    .and_then(|v| v.to_str().ok())
                    .and_then(parse_ip_loose)
                {
                    return ClientAddr { ip: canonical(ip), via_cloudflare: true };
                }
                return ClientAddr { ip: hop, via_cloudflare: true };
            }
        }
        ClientAddr { ip: hop, via_cloudflare: false }
    }
}

/// True when X-Forwarded-For names any public address: a relay in front of
/// Apache is passing on where its visitors really came from.
pub fn forwards_public(headers: &HeaderMap) -> bool {
    headers.get_all("x-forwarded-for").iter().filter_map(|v| v.to_str().ok()).flat_map(|s| s.split(',')).filter_map(parse_ip_loose).any(|ip| !is_internal(&canonical(ip)))
}

fn parse_ip_loose(s: &str) -> Option<IpAddr> {
    let s = s.trim();
    if let Ok(ip) = s.parse::<IpAddr>() {
        return Some(ip);
    }
    // "[v6]:port" or "v4:port"
    if let Ok(sa) = s.parse::<std::net::SocketAddr>() {
        return Some(sa.ip());
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;
    use http::HeaderValue;

    fn resolver() -> ClientIpResolver {
        ClientIpResolver::new(&crate::config::ClientIpConfig::default()).unwrap()
    }

    #[test]
    fn direct_gray_cloud() {
        let mut h = HeaderMap::new();
        h.insert("x-forwarded-for", HeaderValue::from_static("203.0.113.9"));
        let c = resolver().resolve(None, &h);
        assert_eq!(c.ip, "203.0.113.9".parse::<IpAddr>().unwrap());
        assert!(!c.via_cloudflare);
    }

    #[test]
    fn orange_cloud_uses_cf_header() {
        let mut h = HeaderMap::new();
        h.insert("x-forwarded-for", HeaderValue::from_static("198.51.100.7, 172.64.1.1"));
        h.insert("cf-connecting-ip", HeaderValue::from_static("198.51.100.7"));
        let c = resolver().resolve(Some("127.0.0.1".parse().unwrap()), &h);
        assert_eq!(c.ip, "198.51.100.7".parse::<IpAddr>().unwrap());
        assert!(c.via_cloudflare);
    }

    #[test]
    fn spoofed_cf_header_ignored_when_not_from_cloudflare() {
        let mut h = HeaderMap::new();
        h.insert("x-forwarded-for", HeaderValue::from_static("1.1.1.1, 203.0.113.9"));
        h.insert("cf-connecting-ip", HeaderValue::from_static("8.8.8.8"));
        let c = resolver().resolve(None, &h);
        assert_eq!(c.ip, "203.0.113.9".parse::<IpAddr>().unwrap());
    }

    #[test]
    fn untrusted_peer_cannot_set_xff() {
        let mut h = HeaderMap::new();
        h.insert("x-forwarded-for", HeaderValue::from_static("10.0.0.1"));
        let c = resolver().resolve(Some("203.0.113.50".parse().unwrap()), &h);
        assert_eq!(c.ip, "203.0.113.50".parse::<IpAddr>().unwrap());
    }

    #[test]
    fn subnets() {
        assert_eq!(
            subnet_of("203.0.113.77".parse().unwrap(), 24, 64),
            "203.0.113.0".parse::<IpAddr>().unwrap()
        );
        assert_eq!(
            subnet_of("2001:db8:1:2:3:4:5:6".parse().unwrap(), 24, 64),
            "2001:db8:1:2::".parse::<IpAddr>().unwrap()
        );
    }
}
