//! Compiled rule set and request evaluation.

use crate::clientip::{CidrSet, subnet_of};
use crate::config::{Action, Config, LimitKey, OnExceed, RuleConfig};
use crate::ratelimit::{LimitSpec, RateLimiter};
use http::{HeaderMap, HeaderName, Method};
use regex::Regex;
use std::collections::HashMap;
use std::net::IpAddr;
use std::sync::Arc;

/// What the gatekeeper decided to do with a request.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Verdict {
    /// Let through; no rule asked for anything.
    Allow,
    /// Let through because the client holds a valid pass.
    Pass,
    /// Serve the proof-of-work challenge.
    Challenge,
    /// Refuse (403).
    Deny,
    /// Over a rate limit (429).
    Throttle,
}

impl Verdict {
    pub fn as_str(&self) -> &'static str {
        match self {
            Verdict::Allow => "allow",
            Verdict::Pass => "pass",
            Verdict::Challenge => "challenge",
            Verdict::Deny => "deny",
            Verdict::Throttle => "throttle",
        }
    }
    pub const ALL: [Verdict; 5] =
        [Verdict::Allow, Verdict::Pass, Verdict::Challenge, Verdict::Deny, Verdict::Throttle];
    pub fn index(&self) -> usize {
        *self as usize
    }
}

#[derive(Debug, Clone)]
pub struct Decision {
    pub verdict: Verdict,
    /// Rule (or built-in reason) that produced the verdict.
    pub rule: Arc<str>,
    pub weight: i32,
    /// Request touched a "hot" route (search, detail, ...).
    pub hot: bool,
}

pub struct RequestView<'a> {
    pub method: &'a Method,
    pub path: &'a str,
    pub query: &'a str,
    pub headers: &'a HeaderMap,
    pub user_agent: &'a str,
    pub ip: IpAddr,
    /// Two-letter country code, when Cloudflare supplied one.
    pub country: Option<&'a str>,
    /// Region as `CC:Name`, when known.
    pub region: Option<&'a str>,
    pub has_pass: bool,
    pub under_attack: bool,
    /// The request submits a user name and a password.
    pub login: bool,
}

struct Limit {
    name: Arc<str>,
    spec: LimitSpec,
    verified_spec: LimitSpec,
    key: LimitKey,
    on_exceed: OnExceed,
}

struct Rule {
    name: Arc<str>,
    action: Action,
    weight: i32,
    limit: Option<u16>,
    only_under_attack: bool,
    hot: bool,
    negate: bool,
    path_prefix: Vec<String>,
    path_regex: Option<Regex>,
    query_regex: Option<Regex>,
    query_param_min: Option<(String, usize)>,
    ua_regex: Option<Regex>,
    ua_missing: bool,
    login_attempt: bool,
    methods: Vec<Method>,
    cidrs: Option<CidrSet>,
    headers_missing: Vec<HeaderName>,
    headers_present: Vec<HeaderName>,
    countries: Vec<String>,
    dns_suffixes: Vec<String>,
}

pub struct Policy {
    rules: Vec<Rule>,
    limits: Vec<Limit>,
    allow: CidrSet,
    deny: CidrSet,
    apps: Vec<(Arc<str>, CidrSet)>,
    challenge_threshold: i32,
    deny_threshold: i32,
    v4_prefix: u8,
    v6_prefix: u8,
    r_allowlist: Arc<str>,
    r_denylist: Arc<str>,
    block_countries: Vec<String>,
    check_countries: Vec<String>,
    r_country_block: Arc<str>,
    r_country_check: Arc<str>,
    block_regions: Vec<String>,
    check_regions: Vec<String>,
    allow_regions: Vec<String>,
    r_region_block: Arc<str>,
    r_region_check: Arc<str>,
    r_weight: Arc<str>,
    r_default: Arc<str>,
}

impl Policy {
    pub fn compile(cfg: &Config) -> Result<Policy, String> {
        let mut limit_ids = HashMap::new();
        let mut limits = Vec::new();
        for (i, l) in cfg.rate_limits.iter().enumerate() {
            if l.requests == 0 || l.per_secs == 0 {
                return Err(format!("rate limit {:?}: requests and per_secs must be above 0", l.name));
            }
            if limit_ids.insert(l.name.clone(), i as u16).is_some() {
                return Err(format!("rate limit {:?} is defined twice", l.name));
            }
            let burst = if l.burst == 0 { l.requests } else { l.burst };
            let spec = LimitSpec::new(l.requests, l.per_secs, burst);
            limits.push(Limit {
                name: l.name.as_str().into(),
                spec,
                verified_spec: spec.scaled(l.verified_multiplier),
                key: l.key,
                on_exceed: l.on_exceed,
            });
        }
        let mut rules = Vec::with_capacity(cfg.rules.len());
        for r in cfg.rules.iter().filter(|r| r.enabled) {
            rules.push(compile_rule(r, &limit_ids)?);
        }
        if cfg.policy.deny_threshold < cfg.policy.challenge_threshold {
            return Err("policy.deny_threshold must not be below policy.challenge_threshold".into());
        }
        Ok(Policy {
            rules,
            limits,
            allow: CidrSet::parse(&cfg.policy.allow_cidrs)?,
            deny: CidrSet::parse(&cfg.policy.deny_cidrs)?,
            apps: cfg
                .policy
                .apps
                .iter()
                .filter(|a| a.enabled)
                .map(|a| {
                    CidrSet::parse(&a.cidrs)
                        .map(|set| (Arc::from(format!("app: {}", a.name.trim())), set))
                        .map_err(|e| format!("application {:?}: {e}", a.name))
                })
                .collect::<Result<_, _>>()?,
            challenge_threshold: cfg.policy.challenge_threshold,
            deny_threshold: cfg.policy.deny_threshold,
            v4_prefix: cfg.client_ip.ipv4_subnet,
            v6_prefix: cfg.client_ip.ipv6_subnet,
            r_allowlist: "allow-list".into(),
            r_denylist: "deny-list".into(),
            block_countries: cfg.policy.block_countries.iter().map(|c| c.trim().to_ascii_uppercase()).collect(),
            check_countries: cfg.policy.check_countries.iter().map(|c| c.trim().to_ascii_uppercase()).collect(),
            r_country_block: "country-block".into(),
            r_country_check: "country-check".into(),
            block_regions: regions(&cfg.policy.block_regions),
            check_regions: regions(&cfg.policy.check_regions),
            allow_regions: regions(&cfg.policy.allow_regions),
            r_region_block: "region-block".into(),
            r_region_check: "region-check".into(),
            r_weight: "weight".into(),
            r_default: "default".into(),
        })
    }

    /// On the allow list, or one of the trusted applications.
    pub fn allow_contains(&self, ip: IpAddr) -> bool {
        self.allow.contains(&ip) || self.app_for(ip).is_some()
    }

    /// The trusted application this address belongs to, as its rule name.
    pub fn app_for(&self, ip: IpAddr) -> Option<&Arc<str>> {
        self.apps.iter().find(|(_, set)| set.contains(&ip)).map(|(name, _)| name)
    }

    /// True when the visitor's region is on the "always let through" list.
    pub fn region_allowed(&self, region: Option<&str>) -> bool {
        region.is_some_and(|r| self.allow_regions.contains(&r.trim().to_lowercase()))
    }

    /// A crawler that an allow rule vouches for by DNS, such as a genuine
    /// Bingbot, on any page rather than only the pages that rule covers.
    pub async fn verified_crawler(&self, user_agent: &str, ip: IpAddr, dns: &crate::dnsverify::DnsVerifier) -> bool {
        for r in self.rules.iter().filter(|r| r.action == Action::Allow && !r.negate && !r.dns_suffixes.is_empty()) {
            if r.ua_regex.as_ref().is_some_and(|re| re.is_match(user_agent)) && dns.verify(ip, &r.dns_suffixes).await {
                return true;
            }
        }
        false
    }

    /// True when some rule needs to know whether a request is a login.
    pub fn watches_logins(&self) -> bool {
        self.rules.iter().any(|r| r.login_attempt)
    }

    pub fn rule_names(&self) -> Vec<Arc<str>> {
        self.rules.iter().map(|r| r.name.clone()).collect()
    }

    pub async fn evaluate(
        &self,
        req: &RequestView<'_>,
        limiter: &RateLimiter,
        dns: &crate::dnsverify::DnsVerifier,
        now_ms: u64,
    ) -> Decision {
        if self.deny.contains(&req.ip) {
            return Decision { verdict: Verdict::Deny, rule: self.r_denylist.clone(), weight: 0, hot: false };
        }
        if self.allow.contains(&req.ip) {
            return Decision { verdict: Verdict::Allow, rule: self.r_allowlist.clone(), weight: 0, hot: false };
        }
        if let Some(app) = self.app_for(req.ip) {
            return Decision { verdict: Verdict::Allow, rule: app.clone(), weight: 0, hot: false };
        }
        let region = req.region.map(|r| r.trim().to_lowercase());
        let region_in = |l: &[String]| region.as_ref().is_some_and(|r| l.contains(r));
        if !region_in(&self.allow_regions) {
            let cc = req.country.filter(|c| c.len() == 2).map(|c| c.to_ascii_uppercase());
            if region_in(&self.block_regions) {
                return Decision { verdict: Verdict::Deny, rule: self.r_region_block.clone(), weight: 0, hot: false };
            }
            // The more specific choice wins: a region set to "always check"
            // is checked, not refused, even when its country is blocked.
            let region_checked = region_in(&self.check_regions);
            if !region_checked && cc.as_ref().is_some_and(|c| self.block_countries.contains(c)) {
                return Decision { verdict: Verdict::Deny, rule: self.r_country_block.clone(), weight: 0, hot: false };
            }
            // Pages only: the catalog's own scripts call the API and cannot
            // answer a check, so API requests keep their normal rules.
            if !req.has_pass && !req.path.starts_with("/api/") {
                if region_in(&self.check_regions) {
                    return Decision { verdict: Verdict::Challenge, rule: self.r_region_check.clone(), weight: 0, hot: false };
                }
                if cc.as_ref().is_some_and(|c| self.check_countries.contains(c)) {
                    return Decision { verdict: Verdict::Challenge, rule: self.r_country_check.clone(), weight: 0, hot: false };
                }
            }
        }

        let mut weight = 0i32;
        let mut hot = false;
        for rule in &self.rules {
            if rule.only_under_attack && !req.under_attack {
                continue;
            }
            if rule.matches_sync(req) == rule.negate {
                continue;
            }
            if !rule.dns_suffixes.is_empty() && !dns.verify(req.ip, &rule.dns_suffixes).await {
                continue;
            }
            hot |= rule.hot;
            let done = |verdict| Decision { verdict, rule: rule.name.clone(), weight, hot };
            match rule.action {
                Action::Allow => return done(Verdict::Allow),
                Action::Deny => return done(Verdict::Deny),
                Action::Challenge => {
                    return done(if req.has_pass { Verdict::Pass } else { Verdict::Challenge });
                }
                Action::Weigh => {
                    weight += rule.weight;
                    // Enough evidence: refuse now rather than fall into a
                    // later rule that would only challenge.
                    if weight >= self.deny_threshold {
                        return Decision { verdict: Verdict::Deny, rule: self.r_weight.clone(), weight, hot };
                    }
                }
                Action::Limit => {
                    let Some(id) = rule.limit else { continue };
                    let limit = &self.limits[id as usize];
                    let key = match limit.key {
                        // One IPv6 address is not one client: a home or phone
                        // gets a whole /64 and can rotate through it freely.
                        LimitKey::Ip if req.ip.is_ipv6() => subnet_of(req.ip, 32, self.v6_prefix.min(64)),
                        LimitKey::Ip => req.ip,
                        LimitKey::Subnet => subnet_of(req.ip, self.v4_prefix, self.v6_prefix),
                    };
                    // Verified clients draw from their own, larger bucket.
                    let (spec, bucket) =
                        if req.has_pass { (limit.verified_spec, id | 0x8000) } else { (limit.spec, id) };
                    if !limiter.check(bucket, key, spec, now_ms) {
                        let verdict = match limit.on_exceed {
                            OnExceed::Block => Verdict::Throttle,
                            // A client that already proved itself and is still
                            // too fast gets throttled rather than re-challenged.
                            OnExceed::Challenge if req.has_pass => Verdict::Throttle,
                            OnExceed::Challenge => Verdict::Challenge,
                        };
                        return Decision { verdict, rule: limit.name.clone(), weight, hot };
                    }
                }
            }
        }

        if weight >= self.deny_threshold {
            return Decision { verdict: Verdict::Deny, rule: self.r_weight.clone(), weight, hot };
        }
        if weight >= self.challenge_threshold {
            let verdict = if req.has_pass { Verdict::Pass } else { Verdict::Challenge };
            return Decision { verdict, rule: self.r_weight.clone(), weight, hot };
        }
        Decision { verdict: Verdict::Allow, rule: self.r_default.clone(), weight, hot }
    }
}

fn regions(list: &[String]) -> Vec<String> {
    list.iter().map(|r| r.trim().to_lowercase()).filter(|r| !r.is_empty()).collect()
}

fn compile_rule(r: &RuleConfig, limit_ids: &HashMap<String, u16>) -> Result<Rule, String> {
    let ctx = |e: String| format!("rule {:?}: {e}", r.name);
    let re = |s: &Option<String>| -> Result<Option<Regex>, String> {
        s.as_ref().map(|p| Regex::new(p).map_err(|e| ctx(e.to_string()))).transpose()
    };
    let headers = |v: &[String]| -> Result<Vec<HeaderName>, String> {
        v.iter()
            .map(|h| HeaderName::try_from(h.to_ascii_lowercase()).map_err(|e| ctx(e.to_string())))
            .collect()
    };
    let action = r.action.ok_or_else(|| ctx("missing `action`".into()))?;
    let limit = match (&action, &r.limit) {
        (Action::Limit, Some(name)) => Some(
            *limit_ids.get(name).ok_or_else(|| ctx(format!("unknown rate limit {name:?}")))?,
        ),
        (Action::Limit, None) => return Err(ctx("action \"limit\" needs `limit = \"name\"`".into())),
        _ => None,
    };
    if action == Action::Weigh && r.weight == 0 {
        return Err(ctx("action \"weigh\" needs a non-zero `weight`".into()));
    }
    let methods = r
        .methods
        .iter()
        .map(|m| Method::from_bytes(m.to_ascii_uppercase().as_bytes()).map_err(|e| ctx(e.to_string())))
        .collect::<Result<Vec<_>, _>>()?;
    Ok(Rule {
        name: r.name.as_str().into(),
        action,
        weight: r.weight,
        limit,
        only_under_attack: r.only_under_attack,
        hot: r.hot,
        negate: r.negate,
        path_prefix: r.path_prefix.clone(),
        path_regex: re(&r.path_regex)?,
        query_regex: re(&r.query_regex)?,
        query_param_min: r.query_param_min.as_ref().map(|p| (p.name.clone(), p.min)),
        ua_regex: re(&r.user_agent_regex)?,
        ua_missing: r.user_agent_missing,
        login_attempt: r.login_attempt,
        methods,
        cidrs: if r.cidrs.is_empty() { None } else { Some(CidrSet::parse(&r.cidrs).map_err(ctx)?) },
        headers_missing: headers(&r.headers_missing)?,
        headers_present: headers(&r.headers_present)?,
        countries: r.countries.iter().map(|c| c.to_ascii_uppercase()).collect(),
        dns_suffixes: r
            .verify_dns_suffixes
            .iter()
            .map(|s| format!(".{}", s.trim_matches('.').to_ascii_lowercase()))
            .collect(),
    })
}

impl Rule {
    /// All matchers except the DNS check (which is async and costly, so it runs last).
    fn matches_sync(&self, req: &RequestView<'_>) -> bool {
        if !self.methods.is_empty() && !self.methods.contains(req.method) {
            return false;
        }
        if !self.path_prefix.is_empty() && !self.path_prefix.iter().any(|p| req.path.starts_with(p.as_str())) {
            return false;
        }
        if let Some(re) = &self.path_regex {
            if !re.is_match(req.path) {
                return false;
            }
        }
        if let Some(re) = &self.query_regex {
            if !re.is_match(req.query) {
                return false;
            }
        }
        if let Some((name, min)) = &self.query_param_min {
            let count = req
                .query
                .split('&')
                .filter(|kv| kv.split('=').next().is_some_and(|k| k == name))
                .count();
            if count < *min {
                return false;
            }
        }
        if self.login_attempt && !req.login {
            return false;
        }
        if self.ua_missing && !req.user_agent.is_empty() {
            return false;
        }
        if let Some(re) = &self.ua_regex {
            if !re.is_match(req.user_agent) {
                return false;
            }
        }
        if let Some(c) = &self.cidrs {
            if !c.contains(&req.ip) {
                return false;
            }
        }
        if self.headers_missing.iter().any(|h| req.headers.contains_key(h)) {
            return false;
        }
        if self.headers_present.iter().any(|h| !req.headers.contains_key(h)) {
            return false;
        }
        if !self.countries.is_empty() {
            // The resolved country only: a raw CF-IPCountry header can be sent by anyone.
            let cc = req.country.unwrap_or("");
            if !self.countries.iter().any(|c| c.eq_ignore_ascii_case(cc)) {
                return false;
            }
        }
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::dnsverify::DnsVerifier;

    fn policy(toml: &str) -> Policy {
        let cfg = Config::parse(&format!("instance = \"t\"\n{toml}")).unwrap();
        Policy::compile(&cfg).unwrap()
    }

    async fn eval(p: &Policy, rl: &RateLimiter, path: &str, query: &str, ua: &str, ip: &str, has_pass: bool) -> Decision {
        let headers = HeaderMap::new();
        let req = RequestView {
            method: &Method::GET,
            path,
            query,
            headers: &headers,
            user_agent: ua,
            ip: ip.parse().unwrap(),
            country: None, region: None,
            has_pass,
            under_attack: false, login: false,
        };
        p.evaluate(&req, rl, &DnsVerifier::disabled(), 1_000_000).await
    }

    #[tokio::test]
    async fn trusted_applications_are_let_through_by_name() {
        let p = policy(
            r#"
            [policy]
            deny_cidrs = ["192.0.2.66/32"]
            [[policy.apps]]
            name = "UptimeRobot"
            cidrs = ["192.0.2.0/24"]
            [[policy.apps]]
            name = "Off"
            enabled = false
            cidrs = ["198.51.100.0/24"]
            [[rules]]
            name = "nobody"
            action = "deny"
            "#,
        );
        let rl = RateLimiter::default();
        let d = eval(&p, &rl, "/cgi-bin/koha/opac-search.pl", "q=x", "", "192.0.2.10", false).await;
        assert_eq!((d.verdict, d.rule.as_ref()), (Verdict::Allow, "app: UptimeRobot"));
        assert!(p.allow_contains("192.0.2.10".parse().unwrap()));
        // The deny list still wins, and a switched-off application counts for nothing.
        assert_eq!(eval(&p, &rl, "/", "", "", "192.0.2.66", false).await.verdict, Verdict::Deny);
        assert_eq!(eval(&p, &rl, "/", "", "", "198.51.100.1", false).await.rule.as_ref(), "nobody");
    }

    #[tokio::test]
    async fn harvesters_with_script_names_are_slowed_but_not_checked() {
        let cfg = Config::parse(&include_str!("../assets/default-config.json").replace("{{INSTANCE}}", "t")).unwrap();
        let p = Policy::compile(&cfg).unwrap();
        for ua in ["python-requests/2.32", "Java/21", "libwww-perl/6.77", ""] {
            let rl = RateLimiter::default();
            let d = eval(&p, &rl, "/cgi-bin/koha/oai.pl", "verb=ListRecords", ua, "198.51.100.7", false).await;
            assert_eq!((d.verdict, d.rule.as_ref()), (Verdict::Allow, "oai"), "{ua}");
            for _ in 0..40 {
                eval(&p, &rl, "/cgi-bin/koha/oai.pl", "verb=ListRecords", ua, "198.51.100.7", false).await;
            }
            assert_eq!(eval(&p, &rl, "/cgi-bin/koha/oai.pl", "verb=ListRecords", ua, "198.51.100.7", false).await.verdict, Verdict::Throttle);
            // Everything else they ask for is still checked.
            assert_eq!(eval(&p, &rl, "/cgi-bin/koha/ilsdi.pl", "", ua, "198.51.100.8", false).await.verdict, Verdict::Challenge);
        }
        assert_eq!(eval(&p, &RateLimiter::default(), "/cgi-bin/koha/oai.pl", "", "GPTBot/1.0", "198.51.100.7", false).await.verdict, Verdict::Deny);
    }

    #[tokio::test]
    async fn only_dns_confirmed_crawlers_are_vouched_for() {
        let cfg = Config::parse(&include_str!("../assets/default-config.json").replace("{{INSTANCE}}", "t")).unwrap();
        let p = Policy::compile(&cfg).unwrap();
        let (bing, fake) = ("192.0.2.10".parse().unwrap(), "192.0.2.11".parse().unwrap());
        let dns = DnsVerifier::with_hosts(&[(bing, Some("msnbot-192-0-2-10.search.msn.com")), (fake, Some("vm.cloudapp.azure.com"))]);
        let ua = "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
        assert!(p.verified_crawler(ua, bing, &dns).await);
        assert!(!p.verified_crawler(ua, fake, &dns).await, "borrowed the name");
        assert!(!p.verified_crawler("Mozilla/5.0 Firefox/140.0", bing, &dns).await, "not a crawler's name");
    }

    #[tokio::test]
    async fn order_and_terminal_actions() {
        let p = policy(
            r#"
            [policy]
            allow_cidrs = ["10.0.0.0/8"]
            deny_cidrs = ["203.0.113.66"]
            [[rules]]
            name = "ai"
            action = "deny"
            user_agent_regex = "(?i)gptbot"
            [[rules]]
            name = "search"
            action = "challenge"
            hot = true
            path_prefix = ["/cgi-bin/koha/opac-search.pl"]
            "#,
        );
        let rl = RateLimiter::default();
        let s = "/cgi-bin/koha/opac-search.pl";
        assert_eq!(eval(&p, &rl, s, "q=a", "GPTBot/1.0", "198.51.100.1", false).await.verdict, Verdict::Deny);
        let d = eval(&p, &rl, s, "q=a", "Mozilla/5.0", "198.51.100.1", false).await;
        assert_eq!((d.verdict, &*d.rule, d.hot), (Verdict::Challenge, "search", true));
        assert_eq!(eval(&p, &rl, s, "q=a", "Mozilla/5.0", "198.51.100.1", true).await.verdict, Verdict::Pass);
        assert_eq!(eval(&p, &rl, s, "", "GPTBot", "10.1.2.3", false).await.verdict, Verdict::Allow);
        assert_eq!(eval(&p, &rl, "/", "", "x", "203.0.113.66", true).await.verdict, Verdict::Deny);
        assert_eq!(eval(&p, &rl, "/cgi-bin/koha/opac-main.pl", "", "Mozilla", "198.51.100.1", false).await.verdict, Verdict::Allow);
    }

    #[tokio::test]
    async fn weights_and_param_counts() {
        let p = policy(
            r#"
            [[rules]]
            name = "no-ua"
            action = "weigh"
            weight = 10
            user_agent_missing = true
            [[rules]]
            name = "facet-explosion"
            action = "weigh"
            weight = 25
            query_param_min = { name = "limit", min = 3 }
            "#,
        );
        let rl = RateLimiter::default();
        assert_eq!(eval(&p, &rl, "/", "", "", "198.51.100.1", false).await.verdict, Verdict::Challenge);
        assert_eq!(eval(&p, &rl, "/", "limit=a&limit=b&limit=c", "", "198.51.100.1", false).await.verdict, Verdict::Deny);
        assert_eq!(eval(&p, &rl, "/", "limit=a&limit=b", "ua", "198.51.100.1", false).await.verdict, Verdict::Allow);
    }

    #[tokio::test]
    async fn limits() {
        let p = policy(
            r#"
            [[rate_limits]]
            name = "search"
            requests = 60
            per_secs = 60
            burst = 2
            on_exceed = "challenge"
            verified_multiplier = 2
            [[rate_limits]]
            name = "net"
            requests = 60
            per_secs = 60
            burst = 3
            key = "subnet"
            on_exceed = "block"
            [[rules]]
            name = "l1"
            action = "limit"
            limit = "search"
            path_prefix = ["/search"]
            [[rules]]
            name = "l2"
            action = "limit"
            limit = "net"
            path_prefix = ["/api"]
            "#,
        );
        let rl = RateLimiter::default();
        for _ in 0..2 {
            assert_eq!(eval(&p, &rl, "/search", "", "ua", "198.51.100.1", false).await.verdict, Verdict::Allow);
        }
        let d = eval(&p, &rl, "/search", "", "ua", "198.51.100.1", false).await;
        assert_eq!((d.verdict, &*d.rule), (Verdict::Challenge, "search"));
        // Verified clients get a bigger bucket, then are throttled.
        for _ in 0..4 {
            assert_eq!(eval(&p, &rl, "/search", "", "ua", "198.51.100.9", true).await.verdict, Verdict::Allow);
        }
        assert_eq!(eval(&p, &rl, "/search", "", "ua", "198.51.100.9", true).await.verdict, Verdict::Throttle);
        // Subnet key: three different hosts in one /24 share the bucket.
        for host in 1..=3 {
            let ip = format!("192.0.2.{host}");
            assert_eq!(eval(&p, &rl, "/api/x", "", "ua", &ip, false).await.verdict, Verdict::Allow);
        }
        assert_eq!(eval(&p, &rl, "/api/x", "", "ua", "192.0.2.200", false).await.verdict, Verdict::Throttle);
    }

    #[test]
    fn bad_config_is_rejected() {
        let bad = |t: &str| {
            let cfg = Config::parse(&format!("instance = \"t\"\n{t}")).unwrap();
            assert!(Policy::compile(&cfg).is_err(), "{t}");
        };
        bad("[[rules]]\nname=\"x\"\naction=\"limit\"\nlimit=\"nope\"");
        bad("[[rules]]\nname=\"x\"\naction=\"deny\"\npath_regex=\"(\"");
        bad("[[rules]]\nname=\"x\"");
        bad("[policy]\ndeny_cidrs=[\"nonsense\"]");
    }
}

#[cfg(test)]
mod default_config_tests {
    use super::*;
    use crate::dnsverify::DnsVerifier;

    #[tokio::test]
    async fn verified_client_is_throttled_on_search() {
        let text = include_str!("../assets/default-config.json").replace("{{INSTANCE}}", "demo");
        let p = Policy::compile(&Config::parse(&text).unwrap()).unwrap();
        let rl = RateLimiter::default();
        let headers = HeaderMap::new();
        let mut verdicts = Vec::new();
        for _ in 0..40 {
            let req = RequestView {
                method: &Method::GET,
                path: "/cgi-bin/koha/opac-search.pl",
                query: "q=dune",
                headers: &headers,
                user_agent: "Mozilla/5.0",
                ip: "198.51.100.40".parse().unwrap(),
                country: None, region: None,
                has_pass: true,
                under_attack: false, login: false,
            };
            verdicts.push(p.evaluate(&req, &rl, &DnsVerifier::disabled(), crate::util::now_ms()).await.verdict);
        }
        assert_eq!(verdicts.iter().filter(|v| **v == Verdict::Pass).count(), 30, "{verdicts:?}");
        assert_eq!(verdicts[39], Verdict::Throttle);
    }
}
