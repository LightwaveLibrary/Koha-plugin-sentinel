//! Configuration file schema (TOML) for one Koha instance's gatekeeper.
//!
//! Every gatekeeper process serves exactly one Koha instance. The Koha plugin
//! writes this file; the gatekeeper reloads it on SIGHUP or via the admin API.

use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Config {
    /// Koha instance name (as in `koha-list`). Used for labels and sanity checks.
    pub instance: String,
    #[serde(default)]
    pub server: ServerConfig,
    #[serde(default)]
    pub client_ip: ClientIpConfig,
    #[serde(default)]
    pub challenge: ChallengeConfig,
    #[serde(default)]
    pub policy: PolicyConfig,
    #[serde(default)]
    pub adaptive: AdaptiveConfig,
    #[serde(default)]
    pub alerts: AlertsConfig,
    #[serde(default)]
    pub events: EventsConfig,
    #[serde(default, rename = "rate_limits")]
    pub rate_limits: Vec<RateLimitConfig>,
    #[serde(default)]
    pub rules: Vec<RuleConfig>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub routes: Vec<RouteConfig>,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    /// Decisions are enforced.
    #[default]
    Enforce,
    /// Decisions are recorded ("would deny") but every request is let through.
    Monitor,
    /// Gatekeeper is a transparent proxy: no rules run at all.
    Off,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ServerConfig {
    /// Where Apache sends OPAC traffic. `unix:/path` or `host:port`.
    #[serde(default = "d_listen")]
    pub listen: String,
    /// Admin API (used by the Koha plugin). `unix:/path` or `host:port`.
    #[serde(default = "d_admin_listen")]
    pub admin_listen: String,
    /// File holding the admin bearer token. Created if missing.
    #[serde(default = "d_admin_token_file")]
    pub admin_token_file: PathBuf,
    /// Upstream Koha OPAC: `unix:/var/run/koha/<instance>/plack.sock` or `http://host:port`.
    #[serde(default = "d_upstream")]
    pub upstream: String,
    /// Unix socket permissions for `listen` (octal string).
    #[serde(default = "d_socket_mode")]
    pub socket_mode: String,
    #[serde(default)]
    pub mode: Mode,
    /// Upstream request timeout, seconds.
    #[serde(default = "d_upstream_timeout")]
    pub upstream_timeout_secs: u64,
    /// Max request body forwarded (bytes). OPAC forms are small.
    #[serde(default = "d_max_body")]
    pub max_body_bytes: usize,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ClientIpConfig {
    /// Peers allowed to tell us the client IP through X-Forwarded-For.
    #[serde(default = "d_trusted")]
    pub trusted_proxies: Vec<String>,
    /// Honour CF-Connecting-IP when the hop Apache saw is a Cloudflare edge.
    #[serde(default = "d_true")]
    pub cloudflare: bool,
    /// Override the built-in Cloudflare edge ranges.
    #[serde(default)]
    pub cloudflare_ranges: Vec<String>,
    /// Prefix lengths used when grouping clients into subnets.
    #[serde(default = "d_v4_prefix")]
    pub ipv4_subnet: u8,
    #[serde(default = "d_v6_prefix")]
    pub ipv6_subnet: u8,
    /// Trust a private relay by itself once it clearly carries most visitors
    /// and passes their real addresses on in X-Forwarded-For.
    #[serde(default = "d_true")]
    pub auto_trust_relay: bool,
    /// Look up the country of visitors who do not come through Cloudflare in
    /// a local copy of DB-IP's free country database (downloaded by the plugin).
    #[serde(default)]
    pub country_db: bool,
    /// Server-wide folder of lookup tables shared by every instance.
    #[serde(default = "d_shared_geo")]
    pub shared_geo_dir: PathBuf,
}
fn d_shared_geo() -> PathBuf { PathBuf::from("/var/lib/koha-sentinel/geo") }

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ChallengeConfig {
    /// Leading zero bits required in SHA-256(challenge ":" nonce). 16 ≈ 65k hashes.
    #[serde(default = "d_difficulty")]
    pub difficulty: u8,
    /// Difficulty used while the adaptive "under attack" mode is on.
    #[serde(default = "d_attack_difficulty")]
    pub attack_difficulty: u8,
    #[serde(default = "d_cookie_name")]
    pub cookie_name: String,
    /// Lifetime of a pass cookie.
    #[serde(default = "d_cookie_ttl")]
    pub cookie_ttl_secs: u64,
    /// How long a challenge may take to solve before it expires.
    #[serde(default = "d_challenge_ttl")]
    pub challenge_ttl_secs: u64,
    /// Bind the pass to the client's subnet (`subnet`), exact IP (`ip`) or nothing (`none`).
    #[serde(default = "d_bind")]
    pub bind: String,
    /// HMAC secret file. Created if missing. Rotating it invalidates every pass.
    #[serde(default = "d_secret_file")]
    pub secret_file: PathBuf,
    /// Page title / library name shown on the challenge page.
    #[serde(default = "d_brand")]
    pub brand: String,
    /// Optional logo URL shown on the challenge page.
    #[serde(default)]
    pub logo_url: String,
    /// Search and record pages one pass covers before the check is asked
    /// again. 0 means no limit.
    #[serde(default = "d_pass_budget")]
    pub pass_budget: u32,
    /// Refuse answers from browsers that report being automated (webdriver,
    /// headless, or a browser string that does not match the browser).
    #[serde(default = "d_true")]
    pub reject_automation: bool,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct PolicyConfig {
    /// Accumulated weight at which a request is challenged.
    #[serde(default = "d_challenge_threshold")]
    pub challenge_threshold: i32,
    /// Accumulated weight at which a request is denied outright.
    #[serde(default = "d_deny_threshold")]
    pub deny_threshold: i32,
    /// Verified good-bot results (forward-confirmed reverse DNS) are cached this long.
    #[serde(default = "d_dns_cache")]
    pub dns_cache_secs: u64,
    /// Static deny list (CIDR). Checked before rules.
    #[serde(default)]
    pub deny_cidrs: Vec<String>,
    /// Static allow list (CIDR), e.g. staff networks. Checked before rules.
    #[serde(default)]
    pub allow_cidrs: Vec<String>,
    /// Trusted applications, such as uptime monitors: let through like the
    /// allow list, and named in the Live feed.
    #[serde(default)]
    pub apps: Vec<AppConfig>,
    /// Countries (two-letter codes, from Cloudflare's CF-IPCountry) refused outright.
    #[serde(default)]
    pub block_countries: Vec<String>,
    /// Countries whose visitors always get the browser check, on every page.
    #[serde(default)]
    pub check_countries: Vec<String>,
    /// Block an address that keeps landing on missing pages (scanners).
    #[serde(default)]
    pub not_found_block: NotFoundBlockConfig,
    #[serde(default)]
    pub country_auto_block: CountryAutoBlockConfig,
    /// Regions as `CC:Name`, for example `US:Texas`.
    #[serde(default)]
    pub block_regions: Vec<String>,
    #[serde(default)]
    pub check_regions: Vec<String>,
    /// Regions let through even when their country is blocked or checked.
    #[serde(default)]
    pub allow_regions: Vec<String>,
    /// The Strictness level last chosen on the Settings page, 1 (Lenient)
    /// to 5 (Strict). 3 (Balanced) when never chosen.
    #[serde(default = "d_strictness")]
    pub strictness: u8,
    #[serde(default)]
    pub trap: TrapConfig,
    #[serde(default)]
    pub cloud_check: CloudCheckConfig,
    #[serde(default)]
    pub public_api: PublicApiConfig,
    #[serde(default)]
    pub injection: InjectionConfig,
    #[serde(default)]
    pub probes: ProbesConfig,
    #[serde(default)]
    pub known_bad: KnownBadConfig,
}

/// One trusted application and the addresses it calls from.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct AppConfig {
    pub name: String,
    #[serde(default = "d_true")]
    pub enabled: bool,
    #[serde(default)]
    pub cidrs: Vec<String>,
    /// The built-in service this entry came from ("uptimerobot", ...), or
    /// empty for one the administrator added.
    #[serde(default)]
    pub preset: String,
    /// When its address list was last downloaded (ISO date), if ever.
    #[serde(default)]
    pub updated: String,
}

/// A hidden link added to catalog pages. People never see or follow it;
/// crawlers that follow every link do, and are blocked.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct TrapConfig {
    #[serde(default = "d_true")]
    pub enabled: bool,
    #[serde(default = "d_nf_ban")]
    pub block_secs: u64,
}
impl Default for TrapConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}

/// Visitors from cloud and data-center networks get the browser check on
/// every page until they pass it. Needs the network table.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct CloudCheckConfig {
    #[serde(default = "d_true")]
    pub enabled: bool,
    /// Networks (AS numbers) added to the built-in list.
    #[serde(default)]
    pub extra_asns: Vec<u32>,
    /// Networks from the built-in list to leave alone.
    #[serde(default)]
    pub exempt_asns: Vec<u32>,
}
impl Default for CloudCheckConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}

/// Reading items and records through Koha's public API needs a passed browser
/// check. Off unless the library turns it on: apps, widgets and discovery
/// services that use this API without signing in must be trusted first.
#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct PublicApiConfig {
    #[serde(default)]
    pub enabled: bool,
}

/// Checks addresses and forms for SQL injection and cross-site scripting.
/// Starts by only noting what it finds, whatever `server.mode` says.
#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct InjectionConfig {
    #[serde(default)]
    pub mode: InjectionMode,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum InjectionMode {
    Off,
    /// Log what looks like an attack and let it through.
    #[default]
    Watch,
    /// Refuse it.
    Block,
}

/// Refuses requests that look for a weak spot, such as `/.env` or
/// `../../etc/passwd`. Off unless the library turns it on.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ProbesConfig {
    #[serde(default = "d_mode_off")]
    pub mode: InjectionMode,
}
impl Default for ProbesConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
fn d_mode_off() -> InjectionMode { InjectionMode::Off }

/// Visitors from networks on the known-bad address list (see `badlist`).
/// Off unless the library turns it on.
#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct KnownBadConfig {
    #[serde(default)]
    pub mode: KnownBadMode,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum KnownBadMode {
    #[default]
    Off,
    /// Log them and let them through.
    Watch,
    /// The browser check on every page until passed.
    Check,
    /// Refuse them.
    Block,
}

/// E-mail when an attack starts or the gatekeeper stops. The plugin sends it;
/// the settings live here so they are checked and saved with the others.
#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct AlertsConfig {
    #[serde(default)]
    pub enabled: bool,
    #[serde(default)]
    pub to: Vec<String>,
}

/// Blocks a country once its requests in the last 24 hours pass a limit.
/// Switching it off stops new blocks; countries already blocked stay blocked
/// until unblocked from the dashboard.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct CountryAutoBlockConfig {
    #[serde(default)]
    pub enabled: bool,
    #[serde(default = "d_cab_requests")]
    pub requests: u64,
    /// Countries never blocked automatically.
    #[serde(default)]
    pub exempt: Vec<String>,
}
impl Default for CountryAutoBlockConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
fn d_cab_requests() -> u64 { 300 }

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct NotFoundBlockConfig {
    #[serde(default = "d_true")]
    pub enabled: bool,
    /// Missing pages within the window that trigger the block.
    #[serde(default = "d_nf_after")]
    pub after: u32,
    #[serde(default = "d_nf_window")]
    pub window_secs: u64,
    /// How long the block lasts.
    #[serde(default = "d_nf_ban")]
    pub block_secs: u64,
}
impl Default for NotFoundBlockConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
fn d_nf_after() -> u32 { 3 }
fn d_nf_window() -> u64 { 600 }
fn d_nf_ban() -> u64 { 86400 }

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct AdaptiveConfig {
    #[serde(default = "d_true")]
    pub enabled: bool,
    /// Requests per second on "hot" routes that switch on under-attack mode.
    #[serde(default = "d_attack_rps")]
    pub hot_rps_threshold: u32,
    /// Seconds under-attack mode stays on after the rate drops.
    #[serde(default = "d_attack_hold")]
    pub hold_secs: u64,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct EventsConfig {
    /// Events kept in memory for the dashboard.
    #[serde(default = "d_event_capacity")]
    pub capacity: usize,
    /// Record 1 in N plain allowed requests (blocked/challenged are always recorded).
    #[serde(default = "d_allow_sample")]
    pub allow_sample: u32,
    /// Optional JSON-lines log of every non-allow decision.
    #[serde(default)]
    pub log_file: Option<PathBuf>,
    /// Days of searchable history kept on disk (one file per day).
    #[serde(default = "d_history_days")]
    pub history_days: u32,
    /// Largest total size of that history, in megabytes.
    #[serde(default = "d_history_mb")]
    pub history_mb: u64,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum LimitKey {
    Ip,
    Subnet,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum OnExceed {
    Challenge,
    Block,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct RateLimitConfig {
    pub name: String,
    /// Sustained requests allowed per `per_secs`.
    pub requests: u32,
    pub per_secs: u32,
    /// Extra requests allowed in a burst on top of the sustained rate.
    #[serde(default)]
    pub burst: u32,
    #[serde(default = "d_limit_key")]
    pub key: LimitKey,
    #[serde(default = "d_on_exceed")]
    pub on_exceed: OnExceed,
    /// Multiplier applied for clients holding a valid pass cookie.
    #[serde(default = "d_verified_mult")]
    pub verified_multiplier: u32,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Action {
    Allow,
    Deny,
    Challenge,
    /// Add `weight` and keep evaluating.
    Weigh,
    /// Apply the rate limit named in `limit` and keep evaluating.
    Limit,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct RuleConfig {
    pub name: String,
    /// Plain-language explanation shown in the plugin.
    #[serde(default)]
    pub description: String,
    /// Disabled rules are kept in the file but never run.
    #[serde(default = "d_true")]
    pub enabled: bool,
    pub action: Option<Action>,
    #[serde(default)]
    pub weight: i32,
    /// Rate limit to apply (for `action = "limit"`).
    #[serde(default)]
    pub limit: Option<String>,
    /// Only applies while adaptive under-attack mode is on.
    #[serde(default)]
    pub only_under_attack: bool,
    /// Mark matching requests as "hot" (counted by the adaptive detector).
    #[serde(default)]
    pub hot: bool,

    // ---- matchers (all given matchers must match) ----
    #[serde(default)]
    pub path_prefix: Vec<String>,
    #[serde(default)]
    pub path_regex: Option<String>,
    #[serde(default)]
    pub query_regex: Option<String>,
    /// Matches when the query string repeats parameter `name` at least `min` times.
    #[serde(default)]
    pub query_param_min: Option<ParamCount>,
    #[serde(default)]
    pub user_agent_regex: Option<String>,
    #[serde(default)]
    pub user_agent_missing: bool,
    /// Matches when a user name and a password are being submitted.
    #[serde(default)]
    pub login_attempt: bool,
    #[serde(default)]
    pub methods: Vec<String>,
    #[serde(default)]
    pub cidrs: Vec<String>,
    /// Header names that must be absent.
    #[serde(default)]
    pub headers_missing: Vec<String>,
    /// Header names that must be present.
    #[serde(default)]
    pub headers_present: Vec<String>,
    /// Two-letter countries from CF-IPCountry (only behind Cloudflare).
    #[serde(default)]
    pub countries: Vec<String>,
    /// Require forward-confirmed reverse DNS under one of these suffixes.
    /// When set, the rule only matches clients that verify.
    #[serde(default)]
    pub verify_dns_suffixes: Vec<String>,
    /// Invert the whole match.
    #[serde(default)]
    pub negate: bool,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ParamCount {
    pub name: String,
    pub min: usize,
}

/// Maps a public path prefix to the path the upstream app expects.
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct RouteConfig {
    pub prefix: String,
    pub upstream_path: String,
    /// When true, the prefix must match the whole path (no suffix kept).
    #[serde(default)]
    pub exact: bool,
}

fn d_listen() -> String { "127.0.0.1:7878".into() }
fn d_admin_listen() -> String { "127.0.0.1:7879".into() }
fn d_admin_token_file() -> PathBuf { "admin.token".into() }
fn d_upstream() -> String { "http://127.0.0.1:5000".into() }
fn d_socket_mode() -> String { "0660".into() }
fn d_upstream_timeout() -> u64 { 120 }
fn d_max_body() -> usize { 8 * 1024 * 1024 }
fn d_trusted() -> Vec<String> { vec!["127.0.0.1/32".into(), "::1/128".into()] }
fn d_true() -> bool { true }
fn d_strictness() -> u8 { 3 }
fn d_v4_prefix() -> u8 { 24 }
fn d_v6_prefix() -> u8 { 64 }
fn d_difficulty() -> u8 { 16 }
fn d_attack_difficulty() -> u8 { 19 }
fn d_cookie_name() -> String { "koha_sentinel".into() }
fn d_cookie_ttl() -> u64 { 7 * 86400 }
fn d_challenge_ttl() -> u64 { 600 }
fn d_bind() -> String { "subnet".into() }
fn d_pass_budget() -> u32 { 300 }
fn d_secret_file() -> PathBuf { "secret.key".into() }
fn d_brand() -> String { "Library catalog".into() }
fn d_challenge_threshold() -> i32 { 10 }
fn d_deny_threshold() -> i32 { 30 }
fn d_dns_cache() -> u64 { 6 * 3600 }
fn d_attack_rps() -> u32 { 25 }
fn d_attack_hold() -> u64 { 600 }
fn d_event_capacity() -> usize { 5000 }
fn d_allow_sample() -> u32 { 20 }
fn d_history_days() -> u32 { 5 }
fn d_history_mb() -> u64 { 100 }
fn d_limit_key() -> LimitKey { LimitKey::Ip }
fn d_on_exceed() -> OnExceed { OnExceed::Challenge }
fn d_verified_mult() -> u32 { 3 }

impl Default for ServerConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
impl Default for ClientIpConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
impl Default for ChallengeConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
impl Default for PolicyConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
impl Default for AdaptiveConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}
impl Default for EventsConfig {
    fn default() -> Self { toml::from_str("").unwrap() }
}

impl Config {
    pub fn load(path: &Path) -> anyhow_lite::Result<Config> {
        let text = std::fs::read_to_string(path)
            .map_err(|e| anyhow_lite::err(format!("reading {}: {e}", path.display())))?;
        let mut cfg = Self::parse(&text)?;
        cfg.resolve_paths(path.parent().unwrap_or(Path::new(".")));
        Ok(cfg)
    }

    pub fn parse(text: &str) -> anyhow_lite::Result<Config> {
        // The Koha plugin writes JSON; hand-written files may use TOML.
        let mut cfg: Config = if text.trim_start().starts_with('{') {
            let mut v: serde_json::Value = serde_json::from_str(text).map_err(|e| anyhow_lite::err(format!("config: {e}")))?;
            upgrade(&mut v);
            serde_json::from_value(v).map_err(|e| anyhow_lite::err(format!("config: {e}")))?
        } else {
            toml::from_str(text).map_err(|e| anyhow_lite::err(format!("config: {e}")))?
        };
        if cfg.routes.is_empty() {
            cfg.routes = default_koha_routes();
        }
        Ok(cfg)
    }

    /// Relative file paths are relative to the config file's directory.
    fn resolve_paths(&mut self, base: &Path) {
        let fix = |p: &mut PathBuf| {
            if p.is_relative() {
                *p = base.join(&*p);
            }
        };
        fix(&mut self.server.admin_token_file);
        fix(&mut self.challenge.secret_file);
        if let Some(p) = self.events.log_file.as_mut() {
            fix(p);
        }
    }
}

/// Mirrors /etc/koha/apache-shared-opac-plack.conf so requests reach the
/// same Plack endpoints Apache would have sent them to.
pub fn default_koha_routes() -> Vec<RouteConfig> {
    let r = |p: &str, u: &str, exact: bool| RouteConfig {
        prefix: p.into(),
        upstream_path: u.into(),
        exact,
    };
    vec![
        r("/cgi-bin/koha", "/opac", false),
        r("/index.html", "/opac/opac-main.pl", true),
        r("/search", "/opac/opac-search.pl", true),
        r("/opac-search.pl", "/opac/opac-search.pl", true),
        r("/api", "/api", false),
        r("/", "/opac/opac-main.pl", true),
    ]
}

/// Tiny error helper so we don't pull in anyhow.
pub mod anyhow_lite {
    #[derive(Debug)]
    pub struct Error(pub String);
    impl std::fmt::Display for Error {
        fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
            f.write_str(&self.0)
        }
    }
    impl std::error::Error for Error {}
    pub type Result<T> = std::result::Result<T, Error>;
    pub fn err(s: impl Into<String>) -> Error {
        Error(s.into())
    }
}

/// The catalog-page patterns earlier versions shipped, with what the current
/// one adds to each. A pattern the library edited matches none of them.
const OLD_CATALOG_RES: [(&str, &str); 3] = [
    // 0.1.15 and earlier
    ("^/(search|opac-search\\.pl)$|^/cgi-bin/koha/(opac-search|opac-detail|opac-ISBDdetail|opac-MARCdetail|opac-authoritiesdetail|opac-authorities-home|opac-export|opac-shelves|opac-suggestions|opac-browse|opac-tags|opac-topissues|opac-showreviews)\\.pl$", "covers unAPI, the MARC view, cart and list downloads, and serial issue, cover image, course and browse pages"),
    // 0.1.16 to 0.1.32
    ("^/(search|opac-search\\.pl)$|^/cgi-bin/koha/(opac-search|opac-detail|opac-ISBDdetail|opac-MARCdetail|opac-showmarc|opac-authoritiesdetail|opac-authorities-home|opac-export|opac-shelves|opac-suggestions|opac-browse|opac-tags|opac-topissues|opac-showreviews)\\.pl$|^/cgi-bin/koha/unapi$", "covers the cart page, cart and list downloads, and serial issue, cover image, course and browse pages"),
    // 0.1.33
    ("^/(search|opac-search\\.pl)$|^/cgi-bin/koha/(opac-search|opac-detail|opac-ISBDdetail|opac-MARCdetail|opac-showmarc|opac-authoritiesdetail|opac-authorities-home|opac-export|opac-basket|opac-downloadcart|opac-downloadshelf|opac-shelves|opac-suggestions|opac-browse|opac-tags|opac-topissues|opac-showreviews)\\.pl$|^/cgi-bin/koha/unapi$", "covers serial issue, cover image, course and browse pages"),
];

/// Brings saved settings up to date with this version's built-in rules
/// without touching anything the library changed. Returns what was changed.
pub fn upgrade(v: &mut serde_json::Value) -> Vec<String> {
    use serde_json::Value;
    // Every option spelled out, the way saved settings hold them.
    let defaults: Value = serde_json::from_str::<Config>(include_str!("../assets/default-config.json"))
        .and_then(serde_json::to_value)
        .expect("built-in default config is valid");
    let builtin = |name: &str| defaults["rules"].as_array().and_then(|r| r.iter().find(|x| x["name"] == name)).cloned();
    let mut changed = Vec::new();
    if let Some(rules) = v.get_mut("rules").and_then(Value::as_array_mut) {
        let new_re = builtin("catalog-check").map(|r| r["path_regex"].clone()).unwrap_or(Value::Null);
        for r in rules.iter_mut() {
            let name = r["name"].as_str().unwrap_or("").to_string();
            if (name == "catalog-check" || name == "catalog-rate")
                && let Some((_, adds)) = OLD_CATALOG_RES.iter().find(|(old, _)| r["path_regex"] == *old)
            {
                r["path_regex"] = new_re.clone();
                changed.push(format!("{name}: {adds}"));
            }
        }
        let has = |rules: &Vec<Value>, n: &str| rules.iter().any(|r| r["name"] == n);
        let pos = |rules: &Vec<Value>, n: &str| rules.iter().position(|r| r["name"] == n);
        for (name, after) in [("browser-headers", "scripted-clients"), ("no-language", "browser-headers")] {
            if !has(rules, name) && let Some(r) = builtin(name) {
                let at = pos(rules, after).map_or(rules.len(), |i| i + 1);
                rules.insert(at, r);
                changed.push(format!("added {name}"));
            }
        }
        if !has(rules, "login-rate") && let Some(r) = builtin("login-rate") {
            let at = pos(rules, "overall-rate").map_or(0, |i| i + 1);
            rules.insert(at, r);
            changed.push("added login-rate: many login attempts from one address need the browser check".into());
        }
        if !has(rules, "oai-rate") && let Some(r) = builtin("oai-rate") {
            let at = pos(rules, "search-rate").unwrap_or(rules.len());
            rules.insert(at, r);
            changed.push("added oai-rate".into());
        }
        // After under-attack mode, which still checks everyone.
        if !has(rules, "oai") && let Some(r) = builtin("oai") {
            let at = pos(rules, "under-attack").map(|i| i + 1).or_else(|| pos(rules, "catalog-check")).unwrap_or(rules.len());
            rules.insert(at, r);
            changed.push("added oai: harvesters are not sent to the browser check".into());
        }
    }
    if let Some(limits) = v.get_mut("rate_limits").and_then(Value::as_array_mut) {
        for name in ["oai", "login"] {
            if !limits.iter().any(|l| l["name"] == name)
                && let Some(l) = defaults["rate_limits"].as_array().and_then(|l| l.iter().find(|x| x["name"] == name)).cloned()
            {
                limits.push(l);
                changed.push(format!("added the {name} speed limit"));
            }
        }
    }
    changed
}
