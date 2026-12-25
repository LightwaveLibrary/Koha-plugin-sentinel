//! Networks run by cloud and hosting companies. People rarely browse a
//! library catalog from them; crawlers rent them by the thousand. Visitors
//! from these networks get the browser check on every page until they pass.
//! Commercial VPN services run on the same kind of network, so their own
//! networks and usual hosts are listed too: a reader on a VPN passes once.
//! Deliberately left out: Cloudflare, Apple, Akamai and Fastly, whose networks
//! carry ordinary people through relays built into phones and browsers, and
//! transit and home internet providers that also host VPN servers.

pub const CLOUD_ASNS: &[(u32, &str)] = &[
    (16509, "Amazon AWS"),
    (14618, "Amazon AWS"),
    (8987, "Amazon AWS"),
    (396982, "Google Cloud"),
    (8075, "Microsoft Azure"),
    (31898, "Oracle Cloud"),
    (14061, "DigitalOcean"),
    (62567, "DigitalOcean"),
    (393406, "DigitalOcean"),
    (63949, "Linode / Akamai Cloud"),
    (20473, "Vultr"),
    (24940, "Hetzner"),
    (213230, "Hetzner Cloud"),
    (16276, "OVH"),
    (12876, "Scaleway"),
    (51167, "Contabo"),
    (40021, "Contabo"),
    (141995, "Contabo"),
    (60781, "Leaseweb"),
    (28753, "Leaseweb"),
    (30633, "Leaseweb"),
    (9009, "M247"),
    (36352, "ColoCrossing"),
    (53667, "FranTech / BuyVM"),
    (197540, "netcup"),
    (47583, "Hostinger"),
    (204915, "Hostinger"),
    (49981, "WorldStream"),
    (60068, "Datacamp / CDN77"),
    (212238, "Datacamp / CDN77"),
    (202425, "IP Volume"),
    (7979, "Servers.com"),
    (32613, "iWeb"),
    (46606, "Unified Layer"),
    (26496, "GoDaddy"),
    (45102, "Alibaba Cloud"),
    (37963, "Alibaba Cloud"),
    (132203, "Tencent Cloud"),
    (45090, "Tencent Cloud"),
    (136907, "Huawei Cloud"),
    (55990, "Huawei Cloud"),
    // Commercial VPN services and the hosts they rent from.
    (136787, "NordVPN"),
    (141039, "NordVPN"),
    (147049, "NordVPN"),
    (207137, "NordVPN"),
    (209854, "Surfshark"),
    (209103, "Proton VPN"),
    (199218, "Proton VPN"),
    (208172, "Proton VPN"),
    (39351, "31173 Services (Mullvad)"),
    (62651, "Strong Technology"),
    (22363, "Powerhouse Management"),
    (11878, "tzulo"),
    (62240, "Clouvider"),
    (203020, "HostRoyale"),
    (137409, "GSL Networks"),
    (136557, "Host Universal"),
    (206804, "EstNoc"),
    (43289, "Trabia"),
    (25369, "Hydra Communications"),
    (24961, "myLoc"),
    (21859, "Zenlayer"),
    (396356, "Latitude.sh"),
    (63023, "GTHost"),
    (136258, "OneProvider"),
    (138915, "Kaopu Cloud"),
];

/// Networks a VPN company runs for its own service: a visitor there is on a VPN.
const VPN_SERVICES: &[u32] = &[
    136787, 141039, 147049, 207137, // NordVPN
    209854, // Surfshark
    209103, 199218, 208172, // Proton VPN
];

/// Hosting companies known to rent servers to VPN services, and to others: a
/// visitor there may be on a VPN or may be a script. The biggest clouds (AWS,
/// Google, Azure and the like) are left out, as nearly all of theirs are scripts.
const VPN_HOSTS: &[u32] = &[
    9009, 60068, 212238, 14061, 62567, 393406, 20473, 16276, 63949, 36352, 51167, 40021, 141995,
    60781, 28753, 30633, 12876, 49981, 39351, 62651, 22363, 11878, 62240, 203020, 137409, 136557,
    206804, 43289, 25369, 24961, 21859, 396356, 63023, 136258, 138915,
];

/// What a visitor's network says about them being on a VPN, for the Live feed.
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize)]
pub struct Vpn {
    /// True for a VPN company's own network, false for a host VPNs rent from.
    pub sure: bool,
    /// The company running the network.
    pub network: &'static str,
}

pub fn vpn(asn: u32) -> Option<Vpn> {
    let sure = VPN_SERVICES.contains(&asn);
    if !sure && !VPN_HOSTS.contains(&asn) {
        return None;
    }
    let network = CLOUD_ASNS.iter().find(|(a, _)| *a == asn)?.1;
    Some(Vpn { sure, network })
}

pub fn asn_set(extra: &[u32], exempt: &[u32]) -> std::collections::HashSet<u32> {
    CLOUD_ASNS.iter().map(|a| a.0).chain(extra.iter().copied()).filter(|a| !exempt.contains(a)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tells_vpn_networks_from_hosts_that_may_carry_one() {
        assert_eq!(vpn(136787), Some(Vpn { sure: true, network: "NordVPN" }));
        assert_eq!(vpn(9009), Some(Vpn { sure: false, network: "M247" }));
        for asn in [16509, 8075, 7922, 13335] {
            assert_eq!(vpn(asn), None, "AS{asn}");
        }
        // Every tagged network has a name to show.
        for asn in VPN_SERVICES.iter().chain(VPN_HOSTS) {
            assert!(vpn(*asn).is_some(), "AS{asn} is not on the list");
        }
        assert!(VPN_SERVICES.iter().all(|a| !VPN_HOSTS.contains(a)));
    }

    #[test]
    fn covers_vpn_networks_once_each_and_honours_the_exceptions() {
        let all = asn_set(&[], &[]);
        assert_eq!(all.len(), CLOUD_ASNS.len(), "a network is listed twice");
        for asn in [136787, 209854, 209103, 39351, 9009, 212238] {
            assert!(all.contains(&asn), "AS{asn}");
        }
        // Privacy relays that ordinary phones and browsers use.
        for asn in [13335, 714, 20940, 36183, 54113] {
            assert!(!all.contains(&asn), "AS{asn}");
        }
        let set = asn_set(&[64500], &[136787]);
        assert!(set.contains(&64500) && !set.contains(&136787));
    }
}
