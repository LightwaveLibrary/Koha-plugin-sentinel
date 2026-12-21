// Unit checks for the browser-side settings checks.  Run: node ui/test/validate.test.mjs
import assert from "node:assert/strict";
import { problems } from "../src/lib/validate.js";

const ok = { policy: { block_countries: ["RU"], check_countries: ["CN"], block_regions: [], check_regions: [], allow_regions: [], allow_cidrs: ["192.0.2.0/24", "2001:db8::/32"], deny_cidrs: [], strictness: 3 },
  client_ip: { trusted_proxies: ["10.68.51.5"] }, rate_limits: [{ name: "search", requests: 20, per_secs: 60, burst: 10 }] };
const keys = (d, o) => problems(d, o).map((x) => x.key);
assert.deepEqual(keys(ok, { home: ["US"] }), []);
const w = (f) => { const d = structuredClone(ok); f(d); return d; };
assert.deepEqual(keys(w((d) => d.policy.block_countries.push("USA"))), ["v_country"]);
assert.deepEqual(keys(w((d) => d.policy.check_countries.push("RU"))), ["v_country_both"]);
assert.deepEqual(keys(w((d) => d.policy.block_regions.push("Texas"))), ["v_region"]);
assert.deepEqual(keys(w((d) => { d.policy.block_regions.push("US:Texas"); d.policy.allow_regions.push("us:texas"); })), ["v_region_both"]);
assert.deepEqual(keys(w((d) => d.policy.block_countries.push("US")), { home: ["US"] }), ["v_home_blocked"]);
assert.deepEqual(keys(w((d) => { d.policy.block_countries.push("US"); d.policy.check_regions.push("US:Texas"); }), { home: ["US"] }), []);
assert.deepEqual(keys(w((d) => d.policy.deny_cidrs.push("300.1.1.1"))), ["v_address"]);
assert.deepEqual(keys(w((d) => d.client_ip.trusted_proxies.push("my relay"))), ["v_address"]);
assert.deepEqual(keys(w((d) => (d.policy.strictness = 9))), ["v_strictness"]);
assert.deepEqual(keys(w((d) => (d.rate_limits[0].requests = 2))), ["v_limit_slow"]);
assert.deepEqual(keys(w((d) => (d.rate_limits[0].burst = 1))), ["v_limit_burst"]);
const app = (name, cidrs) => ({ name, cidrs, preset: "", enabled: true });
assert.deepEqual(keys(w((d) => (d.policy.apps = [app("UptimeRobot", ["3.12.251.153"]), app("Mine", ["198.51.100.0/24"])]))), []);
assert.deepEqual(keys(w((d) => (d.policy.apps = [app(" ", ["192.0.2.1"])]))), ["v_app_name"]);
assert.deepEqual(keys(w((d) => (d.policy.apps = [app("A", []), app("a", [])]))), ["v_app_dup"]);
assert.deepEqual(keys(w((d) => (d.policy.apps = [app("A", ["300.1.1.1"])]))), ["v_address"]);
assert.deepEqual(keys(w((d) => (d.policy.apps = [app("A", ["45.0.0.0/8"])]))), ["v_app_wide"]);
console.log("validate: all passed");
