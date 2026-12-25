// Development stand-in for Koha: serves a page shaped like Koha's staff
// interface and implements the plugin's REST endpoints against a real
// gatekeeper, so the Svelte interface can be exercised without Koha.
//
//   node tests/ui/bridge.mjs <state dir> <port>
import http from "node:http";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync, execFile } from "node:child_process";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const [stateDir, port = "8088"] = process.argv.slice(2);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const uiDir = path.join(root, "Koha/Plugin/Com/LightwaveLibrary/Sentinel/ui");
const bin = path.join(stateDir, "bin/current");
const API = "/api/v1/contrib/sentinel";
let settings = JSON.parse(readFileSync(path.join(stateDir, "sentinel.json"), "utf8"));
let fake = { installed: true, apache: 1 };

function admin(method, p, body) {
  return new Promise((resolve) => {
    const token = existsSync(path.join(stateDir, "admin.token")) ? readFileSync(path.join(stateDir, "admin.token"), "utf8").trim() : "";
    const req = http.request({ socketPath: path.join(stateDir, "admin.sock"), path: p, method, headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) } }, (res) => {
      let data = ""; res.on("data", (c) => (data += c)); res.on("end", () => { let json = null; try { json = JSON.parse(data); } catch {} resolve({ ok: res.statusCode < 300, status: res.statusCode, json }); });
    });
    req.on("error", () => resolve({ ok: false, status: 0 }));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function status() {
  const live = await admin("GET", "/api/v1/status");
  const version = execFileSync(bin, ["--version"]).toString().match(/\d+\.\d+\.\d+/)[0];
  return {
    instance: settings.instance, state_dir: stateDir, arch: "x86_64", bundled_version: version,
    installed_version: fake.installed ? version : null, previous_version: null, running_version: live.json?.version ?? null,
    instance_listed: 1, has_config: 1, running: live.ok ? 1 : 0, plack_socket: 1, apache_enabled: fake.apache, live: live.json ?? null,
  };
}

// The same strings Koha would load: default.inc, then the language file on top.
const I18N_DIR = new URL("../../Koha/Plugin/Com/LightwaveLibrary/Sentinel/i18n/", import.meta.url);
function readInc(name) {
  let text;
  try { text = readFileSync(new URL(name, I18N_DIR), "utf8"); } catch { return {}; }
  const out = {};
  for (const m of text.matchAll(/^\s*(\w+)\s*=\s*'((?:[^'\\]|\\.)*)'/gm)) out[m[1]] = m[2].replace(/\\(.)/g, "$1");
  return out;
}
function catalogue(lang) {
  const base = lang.split("-")[0];
  return { ...readInc("default.inc"), ...(base !== "en" ? readInc(base + ".inc") : {}), ...(lang !== base ? readInc(lang + ".inc") : {}) };
}
const page = (view, lang = "en") => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Koha Sentinel</title>
<meta name="csrf-token" content="dev-token"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${API}/static/ui/sentinel.css">
<style>body{margin:0;font-family:"Noto Sans",system-ui,sans-serif;background:#f3f4f4;color:#202020}
.nav{background:#418940;color:#fff;padding:10px 20px;font-weight:600}.crumb{padding:10px 20px;background:#fff;border-bottom:1px solid #ddd;font-size:13px;color:#555}
.main{padding:20px}</style></head><body>
<div class="nav">Koha (development stand-in)</div><div class="crumb">Plugins › Koha Sentinel</div>
<div class="main container-fluid"><div id="koha-sentinel" data-view="${view}" data-api="${API}" data-version="0.1.0" data-instance="${settings.instance}" data-guides="/tool?guide="></div></div>
<script type="application/json" id="ks-i18n">${JSON.stringify(catalogue(lang)).replace(/</g, "\\u003c")}</script>
<script type="module" src="${API}/static/ui/sentinel.js"></script></body></html>`;

// Runs the plugin's own Ai.pm, with this server standing in for OpenAI.
let aiKey = "", aiAsked = null, aiPolls = 0;
const ai = (call, args) => new Promise((resolve) => {
  const child = execFile("perl", ["-I", root, "-MJSON::PP", "-MKoha::Plugin::Com::LightwaveLibrary::Sentinel::Ai", "-MKoha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper", "-e", `
    local $/; my $a = decode_json(<STDIN>);
    $Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai::API = delete $a->{api};
    $a->{gatekeeper} = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper->new( instance => "dev", state_dir => delete $a->{state_dir} );
    my $r = eval { Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai->can("${call}")->(%$a) };
    print encode_json( $r // { error => "$@" } );`], (err, out) => resolve(err ? { error: String(err) } : JSON.parse(out)));
  child.stdin.end(JSON.stringify({ api: `http://127.0.0.1:${port}/openai`, state_dir: stateDir, key: aiKey, settings, ...args }));
});
const AI_ANSWER = {
  verdict: "act", headline: "A crawler is copying the catalog from many addresses",
  summary: "Most of the traffic is automated. Sentinel is stopping most of it, and a few changes would keep more of it away from Koha.",
  findings: [
    { kind: "suspicious", severity: "high", title: "Two addresses ask for searches without pause", detail: "ADDR-1 and ADDR-2 are behind many of the stopped requests and never passed the browser check. They are probably run by the same crawler.", addresses: ["ADDR-1", "ADDR-2"] },
    { kind: "emerging", severity: "medium", title: "Some visitors page thousands of results deep", detail: "Readers rarely go past the first few pages. This pattern is typical of a program copying the catalog and could slow searches if it goes on.", addresses: [] },
    { kind: "performance", severity: "low", title: "Search is the slowest page", detail: "Searches take the most time in Koha. The crawler's searches probably add to that.", addresses: [] },
  ],
  recommendations: [
    { setting: "strictness", value: "4", reason: "Lowers the search limit while the crawler is active. Readers will meet the browser check a little more often." },
    { setting: "limit:search", value: "10", reason: "Readers rarely search more than ten times a minute." },
    { setting: "check_country", value: "SG", reason: "Much of the stopped traffic comes from there and few readers do." },
  ],
};

// Runs the plugin's own Staff.pm on a made-up web log. There is no Koha
// database here, so jobs and cron runs are filled in afterwards.
const staffOn = { logins: 0, addresses: 0, burst: 0 };
const staffAlerts = () => ({ mail: settings.alerts?.enabled && settings.alerts.to.length ? 1 : 0, on: staffOn, ready: { logins: fake.failureLog ? "" : "no_failure_log", addresses: "", burst: "" } });
const STAFF_AI_ANSWER = {
  verdict: "watch", headline: "One program read many item records during the night",
  summary: "Staff activity looks ordinary for a library. One script stands out, and Koha does not note wrong passwords.",
  findings: [{ kind: "suspicious", severity: "medium", title: "ADDR-1 made hundreds of API calls within minutes", detail: "A script at ADDR-1 made most of the API calls. This can be a planned export. Ask whoever runs your scripts whether they know it.", addresses: ["ADDR-1"] }],
  advice: [
    { preference: "AuthFailureLog", title: "Have Koha note wrong passwords", detail: "Without it, nobody can see someone guessing passwords. It has no drawback for staff." },
    { preference: "none", title: "Ask who runs the script", detail: "If nobody knows it, change the password of the account it uses." },
  ],
};
// Runs the plugin's own StaffAi.pm on the log staffActivity wrote.
const staffAi = (call, args) => new Promise((resolve) => {
  const child = execFile("perl", ["-I", root, "-I", path.join(root, "tests/plugin/stubs"), "-MJSON::PP", "-MKoha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAi", "-e", `
    local $/; my $a = decode_json(<STDIN>);
    $Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai::API = delete $a->{api};
    my %p = ( TwoFactorAuthentication => "enabled", FailedLoginAttempts => "", AuthFailureLog => 0, BorrowersLog => 1 );
    my $r = eval { Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAi->can("${call}")->( %$a, pref => sub { $p{ $_[0] } }, koha => { version => "25.05.17" } ) };
    print encode_json( $r // { error => "$@" } );`], (err, out) => resolve(err ? { error: String(err) } : JSON.parse(out)));
  child.stdin.end(JSON.stringify({ api: `http://127.0.0.1:${port}/openai`, key: aiKey, log_files: [path.join(stateDir, "plack.log")], hosts: { "staff.example.org": "staff" }, names: ["lightwave"], seen: [], library: [], ...args }));
});
const staffActivity = (secs) => new Promise((resolve) => {
  const now = Math.floor(Date.now() / 1000), M = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), two = (n) => String(n).padStart(2, "0");
  const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36";
  const out = [];
  const add = (ago, ip, p, ua = chrome, ref = "-") => { const d = new Date((now - ago) * 1000); out.push([ago, `${ip} - - [${two(d.getUTCDate())}/${M[d.getUTCMonth()]}/${d.getUTCFullYear()}:${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} +0000] "GET ${p} HTTP/1.1" 200 100 "${ref}" "${ua}"\n`]); };
  const pages = ["circ/circulation.pl", "circ/circulation.pl", "circ/returns.pl", "catalogue/search.pl", "cataloguing/addbiblio.pl", "members/member.pl", "tools/stage-marc-import.pl", "reports/guided_reports.pl", "acqui/acqui-home.pl", "admin/preferences.pl", "mainpage.pl"];
  for (let i = 0; i < 900; i++) add(60 + i * 90, `10.20.0.${11 + (i % 5)}`, "/intranet/" + pages[(i * 7) % pages.length]);
  for (let i = 0; i < 300; i++) add(90 + i * 270, `10.20.0.${11 + (i % 5)}`, "/api/v1/app.pl/api/v1/patrons", chrome, "https://staff.example.org/cgi-bin/koha/members/members-home.pl");
  for (let i = 0; i < 420; i++) add(1800 + (i % 90), "10.20.0.40", "/api/v1/app.pl/api/v1/biblios", "python-requests/2.32.3");
  for (let i = 0; i < 640; i++) add(3000 + (i % 100), "10.20.0.41", "/api/v1/app.pl/api/v1/items", "libwww-perl/6.77");
  for (let i = 0; i < 24; i++) add(5000 + i * 9, "10.20.0.13", "/intranet/svc/new_bib", "MarcEdit/7.7");
  for (let i = 0; i < 2600; i++) add(30 + i * 32, `198.51.100.${i % 60}`, "/opac/opac-search.pl");
  const file = path.join(stateDir, "plack.log");
  writeFileSync(file, out.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""));
  const child = execFile("perl", ["-I", root, "-I", path.join(root, "tests/plugin/stubs"), "-MJSON::PP", "-MKoha::Plugin::Com::LightwaveLibrary::Sentinel::Staff", "-e", `
    package Gate; sub admin { return { ok => 1, json => { result => { events => $_[2] =~ /10\\.20\\.0\\.40/ ? [ { user_agent => "python-requests/2.32.3" } ] : [] } } } }
    package main; local $/; my $a = decode_json(<STDIN>); $a->{gatekeeper} = bless {}, "Gate";
    print encode_json( Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::report(%$a) );`], (err, text) => {
    if (err) return resolve({ error: String(err) });
    const r = JSON.parse(text);
    r.jobs = [{ type: "update_elastic_index", jobs: 214, records: 5310, waiting: 1, running: 1, failed: 0, last: now - 40 }, { type: "marc_import_commit_batch", jobs: 3, records: 1840, waiting: 0, running: 0, failed: 1, last: now - 5200 }, { type: "batch_item_record_modification", jobs: 2, records: 96, waiting: 0, running: 0, failed: 0, last: now - 9000 }];
    const ran = { "fines.pl": [1, 30000], "overdue_notices.pl": [1, 29000], "process_message_queue.pl": [96, 700], "cleanup_database.pl": [1, 28000], "build_holds_queue.pl": [24, 1500] };
    for (const p of r.programs) { if (ran[p.name]) [p.runs, p.last] = [ran[p.name][0], now - ran[p.name][1]]; if (["background_jobs_worker.pl", "es_indexer_daemon.pl"].includes(p.name)) p.running = 1; }
    r.programs.push({ name: "nightly_sis_sync.pl", group: "other", running: 0, runs: 1, last: now - 31000 });
    r.koha = { version: "25.05.17", two_factor: "enabled", two_factor_key: 1, staff_accounts: 42, staff_two_factor: 9, lock_after: 0, failure_log: fake.failureLog ? 1 : 0 };
    r.alerts = staffAlerts();
    resolve(r);
  });
  child.stdin.end(JSON.stringify({ secs, log_files: [file], settings, cron_log: 1, proc: "/nonexistent" }));
});

const staff = () => admin("POST", "/api/v1/staff", { forwarded: "198.18.77.7", library: ["198.18.78.0/28"] });
let upload = null;   // settings arriving in parts
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const send = (code, obj) => {
    // Like the plugin: refusals go out as 200 with the status inside.
    if (code >= 400 && url.pathname.startsWith(API)) { obj = { ...obj, sentinel_failed: code }; code = 200; }
    res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj));
  };
  let body = ""; for await (const c of req) body += c;
  let json = body ? JSON.parse(body) : {};
  const guide = { "quick-start": "koha-sentinel-quick-start.html", "owners-manual": "koha-sentinel-owners-manual.html" }[url.searchParams.get("guide")];
  if (guide) { res.writeHead(200, { "Content-Type": "text/html" }); return res.end(readFileSync(path.join(uiDir, "../guides", guide))); }
  if (url.pathname === "/" || url.pathname === "/tool" || url.pathname === "/configure") {
    res.writeHead(200, { "Content-Type": "text/html" }); return res.end(page(url.searchParams.get("view") || (url.pathname === "/configure" ? "settings" : "live"), (url.searchParams.get("lang") || "en").replace(/[^A-Za-z-]/g, "")));
  }
  if (url.pathname.startsWith(API + "/static/ui/")) {
    const f = path.join(uiDir, path.basename(url.pathname));
    res.writeHead(200, { "Content-Type": f.endsWith(".css") ? "text/css" : "text/javascript" }); return res.end(readFileSync(f));
  }
  if (url.pathname.startsWith("/openai/")) {
    if (req.headers.authorization !== "Bearer sk-dev-0123456789abcdef") return send(401, { error: { message: "Incorrect API key provided" } });
    if (req.method === "POST") { aiAsked = json; aiPolls = 0; return send(200, { id: "resp_dev0123456789", status: "queued" }); }
    if (url.pathname.includes("/models/")) return send(200, { id: "dev" });
    return send(200, ++aiPolls < 2 ? { status: "in_progress" } : { status: "completed", output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(aiAsked?.text?.format?.name === "staff_report" ? STAFF_AI_ANSWER : AI_ANSWER) }] }] });
  }
  if (!url.pathname.startsWith(API)) return send(404, { error: "not found" });
  // Stand-in for a web firewall in front of Koha (ModSecurity, as in
  // BunkerWeb): a JSON body with too many values is refused with its own page.
  const fields = (x) => (x && typeof x === "object" ? Object.values(x).reduce((n, v) => n + fields(v), 0) : 1);
  if (fields(json) > 400 || body.length > 6000 || (req.method === "PUT" && process.env.KS_NO_PUT)) {
    res.writeHead(400, { "Content-Type": "text/html" });
    return res.end("<html><head><style>:root{--color-bg-primary:#07354a}</style></head><body><h1>400 | Bad Request</h1><p>Too many arguments</p></body></html>");
  }
  if (req.method !== "GET" && req.headers["csrf-token"] !== "dev-token") return send(403, { error: "Wrong CSRF token" });
  const p = url.pathname.slice(API.length), check = json.check;
  const relay = (r) => r.ok ? send(200, r.json) : send(r.status === 400 ? 400 : r.status ? 500 : 503, { error: r.json?.error ?? "The gatekeeper is not running." });
  if (p === "/dashboard") {
    const r = await admin("GET", `/api/v1/dashboard?since=${Number(url.searchParams.get("since")) || 0}&window=300&limit=300&top=15`);
    return send(200, r.ok ? { running: 1, ...r.json } : { running: 0 });
  }
  if (p === "/logs") return relay(await admin("GET", "/api/v1/logs?" + url.searchParams.toString()));
  if (p === "/bans" && req.method === "POST") return relay(await admin("POST", "/api/v1/bans", json));
  if (p === "/bans" && req.method === "DELETE") return relay(await admin("DELETE", "/api/v1/bans?target=" + encodeURIComponent(url.searchParams.get("target"))));
  if (p === "/relays/recheck" && req.method === "POST") return relay(await admin("POST", "/api/v1/relays/recheck"));
  if (p === "/start-over" && req.method === "POST") return relay(await admin("POST", "/api/v1/start-over"));
  if (p === "/country-blocks" && req.method === "DELETE") return relay(await admin("DELETE", "/api/v1/country-blocks?cc=" + encodeURIComponent(url.searchParams.get("cc"))));
  if (p === "/attack") return relay(await admin("POST", "/api/v1/attack", json));
  if (p === "/settings" && req.method === "GET") return send(200, { settings });
  if (p === "/settings/defaults") return send(200, { settings: { ...JSON.parse(execFileSync(bin, ["default-config", "--instance", settings.instance]).toString()), server: settings.server } });
  if (p === "/settings/part" && req.method === "POST") {
    if (!upload || upload.id !== json.upload) upload = { id: json.upload, parts: {} };
    upload.parts[json.index] = json.data;
    if (Object.keys(upload.parts).length < json.count) return send(200, { received: Object.keys(upload.parts).length, count: json.count });
    let bytes = Buffer.from(Array.from({ length: json.count }, (_, i) => upload.parts[i]).join(""), "base64");
    upload = null;
    if (json.format === "gzip") bytes = gunzipSync(bytes);
    json = JSON.parse(bytes.toString("utf8"));
  } else if (p === "/settings" && req.method === "PUT") {
    if (typeof json.packed === "string" && Object.keys(json).length === 1) json = JSON.parse(Buffer.from(json.packed, "base64").toString("utf8"));
  }
  if ((p === "/settings" && req.method === "PUT") || (p === "/settings/part" && json.policy)) {
    json.server = { ...settings.server, mode: json.server?.mode ?? settings.server.mode, upstream_timeout_secs: json.server?.upstream_timeout_secs };
    await staff();
    if (check) {
      const v = await admin("POST", "/api/v1/config/validate", json);
      return v.ok ? send(200, { ok: v.json.ok ? 1 : 0, checks: v.json.checks }) : send(400, { error: "The gatekeeper is not running." });
    }
    const r = await admin("PUT", "/api/v1/config", json);
    if (!r.ok) return send(400, { error: r.json?.error ?? "The gatekeeper is not running." });
    settings = json; return send(200, { ok: 1, live: 1, settings });
  }
  if (p === "/setup") return send(200, { status: await status(), plugin_version: "0.1.0", setup_commands: `sudo bash <<'KOHA_SENTINEL_SETUP'\nset -euo pipefail\nINSTANCE='${settings.instance}'\n# (the real plugin prints the full commands here)\nKOHA_SENTINEL_SETUP\n`, emergency_commands: "# Level 1\nsudo -u x-koha .../koha-sentinel emergency-off --config ...\n", removal_commands: "sudo bash <<'KOHA_SENTINEL_REMOVE'\n# ...\nKOHA_SENTINEL_REMOVE\n" });
  if (p === "/setup/deploy") { fake.installed = true; return send(200, { ok: 1, version: "0.1.0", restarted: 0 }); }
  if (p === "/setup/restart") return relay(await admin("POST", "/api/v1/restart", {}));
  if (p === "/country-db" && req.method === "POST") {
    mkdirSync(path.join(stateDir, "geo"), { recursive: true });
    execFileSync("python3", [path.join(root, "tests/e2e/mkgeo.py"), path.join(stateDir, "geo", "incoming.csv.gz")]);
    execFileSync("python3", [path.join(root, "tests/ui/mktables.py"), path.join(root, "target/debug/koha-sentinel"), path.join(stateDir, "geo")]);
    return send(200, { ok: 1, month: "2026-12", bytes: 1 });
  }
  if (p === "/staff-activity") { const r = await staffActivity(Number(url.searchParams.get("secs")) || 86400); return r.error ? send(500, r) : send(200, r); }
  if (p === "/dev/staff") { if (json.mail !== undefined) settings.alerts = { enabled: json.mail, to: ["it@library.example.org"] }; if (json.log !== undefined) fake.failureLog = json.log; return send(200, {}); }
  if (p === "/staff-alerts") {
    const now = staffAlerts();
    if (json.on && (!now.mail || now.ready[json.kind])) return send(400, { error: "This alert can't work yet. Reload the page to see what it needs." });
    staffOn[json.kind] = json.on ? 1 : 0; return send(200, staffAlerts());
  }
  if (p === "/known-bad" && req.method === "POST") {
    if (fake.offline) return send(500, { error: "Could not download the list of known-bad networks from Spamhaus (HTTP 503). The server needs to reach www.spamhaus.org over HTTPS." });
    mkdirSync(path.join(stateDir, "geo"), { recursive: true });
    writeFileSync(path.join(stateDir, "geo", "known-bad.txt"), "198.18.99.0/24\n198.18.100.0/24\n");
    return send(200, { ok: 1, entries: 2 });
  }
  if (p === "/alerts/test" && req.method === "POST") return fake.offline ? send(500, { error: "Connection refused" }) : send(200, { ok: 1, sent: json.to.length });
  if (p === "/ai") return send(200, { key_set: aiKey ? 1 : 0 });
  if (p === "/ai/key") {
    if (json.key && json.key !== "sk-dev-0123456789abcdef") return send(400, { error: "OpenAI did not accept this key, so it was not saved." });
    aiKey = json.key; return send(200, { key_set: aiKey ? 1 : 0 });
  }
  if (p === "/ai/report") {
    const r = req.method === "POST" ? await ai("start", { secs: json.secs, lang: json.lang }) : await ai("report", { id: url.searchParams.get("id"), home: ["US"] });
    return r.error ? send(500, r) : send(200, r);
  }
  if (p === "/staff-ai") {
    const r = req.method === "POST" ? await staffAi("start", { secs: json.secs, lang: json.lang, preview: json.preview }) : await staffAi("report", { id: url.searchParams.get("id") });
    return r.error ? send(500, r) : send(200, r);
  }
  if (p === "/dev/ai-asked") return send(200, aiAsked ?? {});
  if (p === "/apps/services") {
    const out = execFileSync("perl", ["-I", root, "-MKoha::Plugin::Com::LightwaveLibrary::Sentinel::Apps", "-MJSON::PP", "-e",
      "print JSON::PP->new->encode({ services => Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps::services() })"]).toString();
    return send(200, JSON.parse(out));
  }
  if (p === "/koha-check") return send(200, { items: [
    { id: "relay", level: "todo", prefs: ["ILS-DI:AuthorizedIPs"], addresses: [], other: [], relays: ["198.51.100.9"] },
    { id: "ilsdi", level: "todo", prefs: ["ILS-DI", "ILS-DI:AuthorizedIPs"], addresses: ["192.0.2.60", "192.0.2.61"], other: [] },
    { id: "selfcheck", level: "info", prefs: ["WebBasedSelfCheck", "SelfCheckInModule", "SelfCheckAllowByIPRanges"], addresses: ["192.0.2.128/28"], other: ["10.0.0.5-10.0.0.9"] },
    { id: "oai", level: "info", prefs: ["OAI-PMH"], addresses: [], other: [] },
    { id: "reports", level: "info", prefs: [], addresses: [], other: [], count: 3 },
    { id: "rest", level: "info", prefs: ["RESTBasicAuth", "RESTOAuth2ClientCredentials"], addresses: [], other: [] },
    { id: "rss", level: "info", prefs: [], addresses: [], other: [] } ] });
  if (p === "/apps/fetch" && req.method === "POST") {
    // No network in tests: Pingdom "downloads" two addresses, the rest fail.
    if (json.id === "pingdom") return send(200, { id: "pingdom", name: "Pingdom", addresses: ["192.0.2.77", "2001:db8:5::1"], updated: "2026-12-21" });
    return send(400, { error: `Could not download ${json.id}'s address list (HTTP 503).` });
  }
  if (p === "/dev/fake") { Object.assign(fake, json); return send(200, fake); }
  send(404, { error: "not found" });
}).listen(Number(port), "127.0.0.1", () => console.log("bridge on http://127.0.0.1:" + port));
