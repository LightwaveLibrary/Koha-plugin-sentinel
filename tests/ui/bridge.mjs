// Development stand-in for Koha: serves a page shaped like Koha's staff
// interface and implements the plugin's REST endpoints against a real
// gatekeeper, so the Svelte interface can be exercised without Koha.
//
//   node tests/ui/bridge.mjs <state dir> <port>
import http from "node:http";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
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
<div class="main container-fluid"><div id="koha-sentinel" data-view="${view}" data-api="${API}" data-version="0.1.0" data-instance="${settings.instance}"></div></div>
<script type="application/json" id="ks-i18n">${JSON.stringify(catalogue(lang)).replace(/</g, "\\u003c")}</script>
<script type="module" src="${API}/static/ui/sentinel.js"></script></body></html>`;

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
  if (url.pathname === "/" || url.pathname === "/tool" || url.pathname === "/configure") {
    res.writeHead(200, { "Content-Type": "text/html" }); return res.end(page(url.searchParams.get("view") || (url.pathname === "/configure" ? "settings" : "live"), (url.searchParams.get("lang") || "en").replace(/[^A-Za-z-]/g, "")));
  }
  if (url.pathname.startsWith(API + "/static/ui/")) {
    const f = path.join(uiDir, path.basename(url.pathname));
    res.writeHead(200, { "Content-Type": f.endsWith(".css") ? "text/css" : "text/javascript" }); return res.end(readFileSync(f));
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
  const p = url.pathname.slice(API.length);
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
