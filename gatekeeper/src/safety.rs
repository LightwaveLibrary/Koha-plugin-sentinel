//! Guardrails: settings that would lock ordinary readers out are refused
//! before they can take effect, with a reason an administrator can act on.

use crate::clientip::parse_net;
use crate::config::{Action, Config, RuleConfig};
use crate::dnsverify::DnsVerifier;
use crate::policy::{Policy, RequestView, Verdict};
use crate::ratelimit::RateLimiter;
use http::{HeaderMap, Method};
use std::future::Future;
use std::net::IpAddr;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

/// Hardest browser check we allow: beyond this a phone can take minutes.
pub const MAX_DIFFICULTY: u8 = 22;
pub const MAX_ATTACK_DIFFICULTY: u8 = 24;

const BROWSERS: &[&str] = &[
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
];

/// What an ordinary reader does in a short visit.
const VISIT: &[(&str, &str)] = &[
    ("/cgi-bin/koha/opac-main.pl", ""),
    ("/cgi-bin/koha/opac-search.pl", "q=gardening"),
    ("/cgi-bin/koha/opac-detail.pl", "biblionumber=1234"),
    ("/cgi-bin/koha/opac-search.pl", "idx=au&q=austen&limit=itype:BK"),
    ("/cgi-bin/koha/opac-detail.pl", "biblionumber=5678"),
    ("/cgi-bin/koha/opac-user.pl", ""),
    ("/api/v1/app.pl/api/v1/public/libraries", ""),
];

fn rule_has_matcher(r: &RuleConfig) -> bool {
    r.path_prefix.iter().any(|p| p.len() > 1)
        || r.path_regex.is_some()
        || r.query_regex.is_some()
        || r.query_param_min.is_some()
        || r.user_agent_regex.is_some()
        || r.user_agent_missing
        || r.login_attempt
        || !r.methods.is_empty()
        || !r.cidrs.is_empty()
        || !r.headers_missing.is_empty()
        || !r.headers_present.is_empty()
        || !r.countries.is_empty()
        || !r.verify_dns_suffixes.is_empty()
}

fn too_wide(net: &ipnet::IpNet) -> bool {
    match net {
        ipnet::IpNet::V4(n) => n.prefix_len() < 8,
        ipnet::IpNet::V6(n) => n.prefix_len() < 19,
    }
}

/// Polls a future that never actually waits (no DNS, no timers).
fn run_now<F: Future>(fut: F) -> Option<F::Output> {
    let mut fut = pin!(fut);
    match fut.as_mut().poll(&mut Context::from_waker(Waker::noop())) {
        Poll::Ready(v) => Some(v),
        Poll::Pending => None,
    }
}

fn check_countries(cfg: &Config) -> Result<(), String> {
    let p = &cfg.policy;
    for (list, what) in [(&p.block_countries, "blocked"), (&p.check_countries, "always checked")] {
        if list.len() > 300 {
            return Err(format!("The list of {what} countries is too long."));
        }
        for c in list {
            let c = c.trim();
            if c.len() != 2 || !c.chars().all(|ch| ch.is_ascii_alphanumeric()) {
                return Err(format!("\"{c}\" is not a country code. Use the two-letter code, such as US, GB or FR."));
            }
        }
    }
    for (list, what) in [(&p.block_regions, "blocked"), (&p.check_regions, "always checked"), (&p.allow_regions, "always allowed")] {
        if list.len() > 500 {
            return Err(format!("The list of {what} regions is too long."));
        }
        for r in list {
            let ok = r.split_once(':').is_some_and(|(cc, name)| {
                cc.trim().len() == 2 && cc.trim().chars().all(|c| c.is_ascii_alphanumeric()) && (1..=80).contains(&name.trim().chars().count())
            });
            if !ok {
                return Err(format!("\"{r}\" is not a region. Write the country code, a colon and the region name, such as US:Texas."));
            }
        }
    }
    let same = |a: &str, b: &str| a.trim().eq_ignore_ascii_case(b.trim());
    for (x, y, what) in [(&p.block_regions, &p.allow_regions, "blocked and always allowed"), (&p.block_regions, &p.check_regions, "blocked and always checked")] {
        if let Some(r) = x.iter().find(|r| y.iter().any(|q| same(r, q))) {
            return Err(format!("{r} is both {what}. Choose one."));
        }
    }
    if !(1..=5).contains(&p.strictness) {
        return Err("Strictness must be a level from 1 (Lenient) to 5 (Strict).".into());
    }
    let a = &p.country_auto_block;
    if a.enabled && a.requests < 50 {
        return Err("Blocking countries automatically needs a limit of at least 50 requests a day, or ordinary visits would block whole countries.".into());
    }
    if a.exempt.len() > 300 {
        return Err("The list of countries never blocked automatically is too long.".into());
    }
    if let Some(c) = a.exempt.iter().find(|c| { let c = c.trim(); c.len() != 2 || !c.chars().all(|x| x.is_ascii_alphanumeric()) }) {
        return Err(format!("\"{c}\" is not a country code. Use the two-letter code, such as US, GB or FR."));
    }
    if let Some(c) = p.block_countries.iter().find(|c| p.check_countries.iter().any(|d| d.trim().eq_ignore_ascii_case(c.trim()))) {
        return Err(format!("{} is both blocked and always checked. Pick one.", c.trim().to_ascii_uppercase()));
    }
    Ok(())
}

/// Most applications and addresses accepted, so a pasted mistake can't
/// slow every request down.
pub const MAX_APPS: usize = 50;
pub const MAX_APP_ADDRESSES: usize = 5000;

fn check_apps(cfg: &Config) -> Result<(), String> {
    let apps = &cfg.policy.apps;
    if apps.len() > MAX_APPS {
        return Err(format!("There are {} trusted applications; the most allowed is {MAX_APPS}.", apps.len()));
    }
    let mut total = 0;
    for (i, a) in apps.iter().enumerate() {
        let name = a.name.trim();
        if name.is_empty() || name.chars().count() > 60 {
            return Err("Each trusted application needs a name of 1 to 60 characters.".into());
        }
        if apps[..i].iter().any(|b| b.name.trim().eq_ignore_ascii_case(name)) {
            return Err(format!("Two trusted applications are called \"{name}\". Give each its own name."));
        }
        total += a.cidrs.len();
        for c in &a.cidrs {
            let net = parse_net(c).map_err(|_| format!("\"{}\" under {name} is not an address or range.", c.trim()))?;
            let wide = match net {
                ipnet::IpNet::V4(n) => n.prefix_len() < 16,
                ipnet::IpNet::V6(n) => n.prefix_len() < 32,
            };
            if wide {
                return Err(format!(
                    "\"{}\" under {name} covers too many addresses. A trusted application can use ranges up to /16 (IPv4) or /32 (IPv6).",
                    c.trim()
                ));
            }
        }
    }
    if total > MAX_APP_ADDRESSES {
        return Err(format!("The trusted applications list {total} addresses; the most allowed is {MAX_APP_ADDRESSES}."));
    }
    Ok(())
}

pub fn check(cfg: &Config, policy: &Policy) -> Result<(), String> {
    check_countries(cfg)?;
    check_apps(cfg)?;
    let c = &cfg.challenge;
    if c.difficulty > MAX_DIFFICULTY {
        return Err(format!(
            "The browser check is set to level {}, which could keep a phone working for minutes. The highest allowed level is {MAX_DIFFICULTY}.",
            c.difficulty
        ));
    }
    let nf = &cfg.policy.not_found_block;
    if nf.enabled && (nf.after == 0 || nf.window_secs < 60 || nf.window_secs > 86400 || nf.block_secs < 60 || nf.block_secs > 30 * 86400) {
        return Err("Blocking for missing pages needs at least 1 page, a window between 1 minute and 1 day, and a block between 1 minute and 30 days.".into());
    }
    if (1..20).contains(&c.pass_budget) {
        return Err(format!(
            "A pass covering only {} pages would ask readers to check again every few clicks. Use 20 or more, or 0 for no limit.",
            c.pass_budget
        ));
    }
    if c.attack_difficulty > MAX_ATTACK_DIFFICULTY {
        return Err(format!("The under-attack check level is {}; the highest allowed is {MAX_ATTACK_DIFFICULTY}.", c.attack_difficulty));
    }
    if c.cookie_ttl_secs < 600 {
        return Err("Readers must be remembered for at least 10 minutes, or they would face the browser check over and over.".into());
    }
    if c.challenge_ttl_secs < 30 {
        return Err("The time allowed to solve the browser check must be at least 30 seconds.".into());
    }
    if cfg.policy.challenge_threshold < 1 {
        return Err("The suspicion level for a browser check must be at least 1, or every visitor would be checked on every page.".into());
    }
    if cfg.adaptive.enabled && cfg.adaptive.hot_rps_threshold < 5 {
        return Err("The under-attack spike level must be at least 5 requests per second, or normal use would count as an attack.".into());
    }
    if !(1..=30).contains(&cfg.events.history_days) {
        return Err("Keep between 1 and 30 days of log history.".into());
    }
    if !(5..=5000).contains(&cfg.events.history_mb) {
        return Err("The log history size limit must be between 5 and 5000 MB.".into());
    }
    if cfg.server.upstream_timeout_secs < 5 {
        return Err("Koha needs at least 5 seconds to answer; a shorter timeout would break slow searches.".into());
    }

    for item in &cfg.client_ip.trusted_proxies {
        if let Ok(n) = parse_net(item) {
            let wide = match n { ipnet::IpNet::V4(v) => v.prefix_len() < 16, ipnet::IpNet::V6(v) => v.prefix_len() < 32 };
            if n.prefix_len() == 0 {
                return Err(format!("\"{item}\" under Trusted proxies trusts the whole internet, so any crawler could pretend to be anyone. List only your own proxies or relays."));
            }
            if wide && !crate::clientip::is_internal(&n.network()) {
                return Err(format!("\"{item}\" under Trusted proxies is a large public network. Anyone in it could pretend to be any visitor. List only your own proxies or relays."));
            }
        }
    }
    for item in &cfg.policy.deny_cidrs {
        if parse_net(item).is_ok_and(|n| too_wide(&n)) {
            return Err(format!("\"{item}\" under Always blocked covers a huge part of the internet. Block smaller networks (/8 or narrower)."));
        }
    }
    for l in &cfg.rate_limits {
        let per_minute = l.requests as f64 * 60.0 / l.per_secs.max(1) as f64;
        let burst = if l.burst == 0 { l.requests } else { l.burst };
        // Logging in is rare, so a limit that only counts logins may be slower.
        let users: Vec<_> = cfg.rules.iter().filter(|r| r.limit.as_deref() == Some(l.name.as_str())).collect();
        let logins_only = !users.is_empty() && users.iter().all(|r| r.login_attempt && !r.negate);
        if per_minute < 6.0 && !logins_only {
            return Err(format!("Speed limit \"{}\" allows fewer than 6 requests per minute, which is too slow for a person browsing.", l.name));
        }
        if burst < 3 {
            return Err(format!("Speed limit \"{}\" has a burst below 3; opening a single page can take more than that.", l.name));
        }
    }
    for r in cfg.rules.iter().filter(|r| r.enabled) {
        if r.action == Some(Action::Deny) && !r.negate && !r.only_under_attack && !rule_has_matcher(r) {
            return Err(format!("Rule \"{}\" would block every visitor: it says Block but has no conditions.", r.name));
        }
        if r.action == Some(Action::Deny) {
            for item in &r.cidrs {
                if !r.negate && parse_net(item).is_ok_and(|n| too_wide(&n)) && !rule_has_other_matcher_than_cidr(r) {
                    return Err(format!("Rule \"{}\" blocks \"{item}\", a huge part of the internet.", r.name));
                }
            }
        }
    }

    // The real test: walk ordinary readers through a normal visit. Whatever
    // the rules say individually, a reader must never be refused outright.
    let ip = canary_ip(cfg);
    let headers = HeaderMap::new();
    for under_attack in [false, true] {
        for has_pass in [false, true] {
            for ua in BROWSERS {
                let limiter = RateLimiter::new(1024);
                let dns = DnsVerifier::disabled();
                for (path, query) in VISIT {
                    let req = RequestView { method: &Method::GET, path, query, headers: &headers, user_agent: ua, ip, country: None, region: None, has_pass, under_attack, login: false };
                    let Some(d) = run_now(policy.evaluate(&req, &limiter, &dns, 1_000_000)) else { continue };
                    let problem = match d.verdict {
                        Verdict::Deny => "blocked",
                        Verdict::Throttle => "told to slow down",
                        // A reader who already passed the check must get in.
                        Verdict::Challenge if has_pass => "sent back to the browser check",
                        _ => continue,
                    };
                    let what = if d.rule.as_ref() == "weight" {
                        format!("suspicion points ({} points)", d.weight)
                    } else {
                        format!("\"{}\"", d.rule)
                    };
                    return Err(format!(
                        "These settings would lock out ordinary readers: someone using {} opening {path} would be {problem} by {what}. Loosen that rule or limit.",
                        browser_name(ua)
                    ));
                }
            }
        }
    }
    Ok(())
}

fn rule_has_other_matcher_than_cidr(r: &RuleConfig) -> bool {
    let mut copy = r.clone();
    copy.cidrs.clear();
    rule_has_matcher(&copy)
}

fn browser_name(ua: &str) -> &'static str {
    if ua.contains("iPhone") {
        "Safari on an iPhone"
    } else if ua.contains("Android") {
        "Chrome on an Android phone"
    } else if ua.contains("Firefox") {
        "Firefox"
    } else {
        "Chrome"
    }
}

/// A public-looking address the administrator has not deliberately blocked.
fn canary_ip(cfg: &Config) -> IpAddr {
    let denied = crate::clientip::CidrSet::parse(&cfg.policy.deny_cidrs).unwrap_or_default();
    let mut listed = cfg.policy.allow_cidrs.clone();
    listed.extend(cfg.policy.apps.iter().flat_map(|a| a.cidrs.iter().cloned()));
    let allowed = crate::clientip::CidrSet::parse(&listed).unwrap_or_default();
    ["192.0.2.1", "198.51.100.1", "203.0.113.1", "100.64.0.1", "8.8.4.4"]
        .iter()
        .map(|s| s.parse::<IpAddr>().unwrap())
        .find(|ip| !denied.contains(ip) && !allowed.contains(ip))
        .unwrap_or_else(|| "192.0.2.1".parse().unwrap())
}

#[cfg(test)]
mod tests {
    use crate::app::Runtime;
    use crate::config::Config;
    use serde_json::{Value, json};

    fn base() -> Value {
        serde_json::from_str(&include_str!("../assets/default-config.json").replace("{{INSTANCE}}", "demo")).unwrap()
    }
    fn verdict(v: Value) -> Result<(), String> {
        Runtime::build(Config::parse(&v.to_string()).map_err(|e| e.to_string())?).map(|_| ())
    }
    fn rejects(mutate: impl FnOnce(&mut Value), needle: &str) {
        let mut v = base();
        mutate(&mut v);
        let err = verdict(v).expect_err(needle);
        assert!(err.contains(needle), "expected {needle:?} in {err:?}");
    }

    #[test]
    fn recommended_settings_pass() {
        verdict(base()).unwrap();
    }

    #[test]
    fn lockouts_are_refused() {
        rejects(|v| v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "oops", "action": "deny"})), "would block every visitor");
        rejects(|v| v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "oops", "action": "deny", "path_regex": ".*"})), "lock out ordinary readers");
        rejects(|v| v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "oops", "action": "deny", "user_agent_regex": "Mozilla"})), "by \"oops\"");
        rejects(|v| v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "oops", "action": "weigh", "weight": 50, "path_prefix": ["/cgi-bin/"]})), "suspicion points");
        rejects(|v| v["policy"]["deny_threshold"] = json!(5), "must not be below");
        rejects(|v| v["policy"]["deny_cidrs"] = json!(["0.0.0.0/0"]), "huge part of the internet");
        rejects(|v| v["policy"]["deny_cidrs"] = json!(["::/0"]), "huge part of the internet");
        rejects(|v| v["challenge"]["difficulty"] = json!(30), "highest allowed level is 22");
        rejects(|v| v["challenge"]["pass_budget"] = json!(5), "Use 20 or more");
        rejects(|v| v["policy"]["not_found_block"] = json!({"enabled": true, "after": 3, "window_secs": 10, "block_secs": 86400}), "window between 1 minute");
        rejects(|v| v["challenge"]["cookie_ttl_secs"] = json!(5), "at least 10 minutes");
        rejects(|v| v["rate_limits"][0]["requests"] = json!(2), "fewer than 6 requests per minute");
        rejects(|v| v["rate_limits"][2]["burst"] = json!(1), "burst below 3");
        rejects(|v| v["adaptive"]["hot_rps_threshold"] = json!(1), "at least 5 requests per second");
        // A check that verified readers can never get past.
        rejects(
            |v| {
                v["rate_limits"].as_array_mut().unwrap().push(json!({"name": "tiny", "requests": 6, "per_secs": 60, "burst": 3, "on_exceed": "block", "verified_multiplier": 1}));
                v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "tiny-rule", "action": "limit", "limit": "tiny"}));
            },
            "told to slow down by \"tiny\"",
        );
    }

    #[test]
    fn trusted_applications_are_checked() {
        let app = |name: &str, cidrs: Value| json!({"name": name, "cidrs": cidrs, "preset": ""});
        let mut v = base();
        v["policy"]["apps"] = json!([app("UptimeRobot", json!(["3.12.251.153", "2001:db8:1::/48"])), app("Discovery", json!(["198.51.100.0/24"]))]);
        verdict(v).unwrap();
        rejects(|v| v["policy"]["apps"] = json!([app("", json!(["192.0.2.1"]))]), "needs a name");
        rejects(|v| v["policy"]["apps"] = json!([app("A", json!(["192.0.2.1"])), app("a", json!(["192.0.2.2"]))]), "Two trusted applications");
        rejects(|v| v["policy"]["apps"] = json!([app("Wide", json!(["45.0.0.0/8"]))]), "covers too many addresses");
        rejects(|v| v["policy"]["apps"] = json!([app("Wide6", json!(["2001::/16"]))]), "covers too many addresses");
        rejects(|v| v["policy"]["apps"] = json!([app("Typo", json!(["300.1.1.1"]))]), "invalid IP");
    }

    #[test]
    fn trusting_the_internet_is_refused() {
        rejects(|v| v["client_ip"]["trusted_proxies"] = json!(["0.0.0.0/0"]), "trusts the whole internet");
        rejects(|v| v["client_ip"]["trusted_proxies"] = json!(["45.0.0.0/8"]), "large public network");
    }

    #[test]
    fn only_a_login_limit_may_be_slow() {
        verdict(base()).unwrap(); // the built-in one allows 2 a minute
        let mut v = base();
        v["rules"].as_array_mut().unwrap().push(json!({"name": "pages", "action": "limit", "limit": "login"}));
        assert!(verdict(v).is_err(), "it would also slow ordinary pages");
    }

    #[test]
    fn sensible_customisations_pass() {
        let mut v = base();
        v["client_ip"]["trusted_proxies"] = json!(["127.0.0.1/32", "::1/128", "10.0.0.5", "10.0.0.0/8", "198.51.100.7"]);
        v["policy"]["deny_cidrs"] = json!(["203.0.113.0/24", "45.0.0.0/8"]);
        v["policy"]["allow_cidrs"] = json!(["192.0.2.0/24"]);
        v["challenge"]["difficulty"] = json!(20);
        v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "country", "action": "deny", "countries": ["XX"]}));
        v["rules"].as_array_mut().unwrap().insert(0, json!({"name": "old-tool", "action": "deny", "user_agent_regex": "(?i)sqlmap|nikto"}));
        verdict(v).unwrap();
    }

    #[test]
    fn country_lists_are_checked() {
        let mut v = base();
        v["policy"]["block_countries"] = json!(["ru", "T1"]);
        v["policy"]["check_countries"] = json!(["CN"]);
        assert!(verdict(v).is_ok());
        rejects(|v| v["policy"]["block_countries"] = json!(["Russia"]), "not a country code");
        rejects(|v| v["policy"]["country_auto_block"] = json!({"enabled": true, "requests": 10}), "at least 50 requests");
        rejects(|v| v["policy"]["country_auto_block"] = json!({"exempt": ["USA"]}), "not a country code");
        rejects(|v| v["policy"]["block_regions"] = json!(["Texas"]), "not a region");
        rejects(|v| { v["policy"]["block_regions"] = json!(["US:Texas"]); v["policy"]["allow_regions"] = json!(["us:texas"]); }, "both blocked and always allowed");
        rejects(|v| { v["policy"]["block_countries"] = json!(["RU"]); v["policy"]["check_countries"] = json!(["ru"]); }, "both blocked and always checked");
    }
}
