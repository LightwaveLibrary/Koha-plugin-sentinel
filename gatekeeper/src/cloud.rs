//! Networks run by cloud and hosting companies. People rarely browse a
//! library catalog from them; crawlers rent them by the thousand. Visitors
//! from these networks get the browser check on every page until they pass.
//! Deliberately left out: Cloudflare, Apple, Akamai and Fastly, whose networks
//! carry ordinary people through VPN and privacy relays.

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
];

pub fn asn_set(extra: &[u32], exempt: &[u32]) -> std::collections::HashSet<u32> {
    CLOUD_ASNS.iter().map(|a| a.0).chain(extra.iter().copied()).filter(|a| !exempt.contains(a)).collect()
}
