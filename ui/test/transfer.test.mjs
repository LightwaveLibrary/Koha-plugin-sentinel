// Unit checks for copying settings between instances.  Run: node ui/test/transfer.test.mjs
import assert from "node:assert/strict";
import { exportSettings, readExport, importInto } from "../src/lib/transfer.js";

const here = {
  instance: "one", server: { listen: "/run/x.sock" }, client_ip: { trusted_proxies: ["10.0.0.1/32"] },
  challenge: { difficulty: 16, brand: "Library One", secret_file: "/s", cookie_ttl_secs: 604800, pass_budget: 300 },
  policy: { challenge_threshold: 10, deny_threshold: 30, strictness: 3, block_countries: ["KP"], check_countries: [], block_regions: ["US:Ohio"],
    allow_regions: [], allow_cidrs: ["192.0.2.0/24"], deny_cidrs: [], cloud_check: { enabled: true, exempt_asns: [16509] }, country_auto_block: { enabled: true, requests: 300, exempt: ["US"] } },
  adaptive: { enabled: true, hot_rps_threshold: 25 }, rules: [{ name: "a" }, { name: "b" }], rate_limits: [{ name: "search" }],
};
const out = exportSettings(here, { version: "0.1.18", now: new Date("2026-12-20T00:00:00Z") });
const text = JSON.stringify(out);
assert.equal(out.format, "koha-sentinel-settings");
assert.ok(!text.includes("trusted_proxies") && !text.includes("Library One") && !text.includes("secret_file") && !text.includes("listen"), "server-only settings stay behind");
assert.deepEqual(out.sections.places.policy.block_regions, ["US:Ohio"]);
assert.deepEqual(out.sections.rules.rules.map((r) => r.name), ["a", "b"]);
assert.equal(out.sections.rules.policy.strictness, 3);

const only = exportSettings(here, { sections: ["places"] });
assert.deepEqual(Object.keys(only.sections), ["places"]);

const read = readExport(text);
assert.deepEqual(read.sections, ["rules", "places", "networks"]);
assert.equal(read.from, "one");

const there = () => ({ instance: "two", challenge: { brand: "Library Two", difficulty: 18 }, adaptive: {},
  policy: { block_countries: ["RU"], block_regions: [], allow_cidrs: ["203.0.113.0/24"], cloud_check: { enabled: false, extra_asns: [1] } }, rules: [{ name: "z" }], rate_limits: [] });
const added = importInto(there(), read, { add: true });
assert.deepEqual(added.policy.block_countries, ["RU", "KP"], "add keeps what is there");
assert.deepEqual(added.policy.allow_cidrs, ["203.0.113.0/24", "192.0.2.0/24"]);
assert.deepEqual(added.rules.map((r) => r.name), ["a", "b"], "rules always replace");
assert.equal(added.challenge.brand, "Library Two", "the library name stays");
assert.equal(added.challenge.difficulty, 16);
assert.deepEqual(added.policy.cloud_check, { enabled: true, extra_asns: [1], exempt_asns: [16509] }, "settings objects merge");

const replaced = importInto(there(), read, { add: false, sections: ["places"] });
assert.deepEqual(replaced.policy.block_countries, ["KP"]);
assert.deepEqual(replaced.rules.map((r) => r.name), ["z"], "unchosen parts stay as they are");
assert.deepEqual(replaced.policy.allow_cidrs, ["203.0.113.0/24"]);

for (const [bad, why] of [["nope", "not_json"], ['{"a":1}', "not_export"], ['{"format":"koha-sentinel-settings","version":9,"sections":{}}', "too_new"],
  ['{"format":"koha-sentinel-settings","version":1,"sections":{}}', "empty"], ['{"format":"koha-sentinel-settings","version":1,"sections":{"places":{"policy":{"block_countries":"KP"}}}}', "not_export"]]) {
  assert.throws(() => readExport(bad), { message: why });
}
// A file from a newer plugin is refused; same or older is fine.
assert.throws(() => readExport(text, { version: "0.1.17" }), { message: "too_new" });
assert.ok(readExport(text, { version: "0.1.18" }).sections.length);
assert.ok(readExport(text, { version: "0.1.20" }).sections.length);
assert.throws(() => readExport(JSON.stringify({ ...out, plugin_version: "0.2.0" }), { version: "0.1.18" }), { message: "too_new" });
// Trusted applications travel with the networks and merge by name.
{
  const mk = (apps) => ({ policy: { allow_cidrs: [], deny_cidrs: [], apps } });
  const file = exportSettings(mk([{ name: "UptimeRobot", preset: "uptimerobot", enabled: true, cidrs: ["3.12.251.153"] }, { name: "Mine", preset: "", enabled: true, cidrs: ["198.51.100.1"] }]), { sections: ["networks"] });
  const r = readExport(JSON.stringify(file));
  const merged = importInto(mk([{ name: "mine", preset: "", enabled: false, cidrs: ["192.0.2.9"] }, { name: "Local", preset: "", enabled: true, cidrs: ["192.0.2.1"] }]), r, { add: true });
  assert.deepEqual(merged.policy.apps.map((a) => a.name), ["Local", "UptimeRobot", "Mine"], "same-named applications are replaced, others kept");
  assert.deepEqual(importInto(mk([{ name: "Local", cidrs: [] }]), r, { add: false }).policy.apps.map((a) => a.name), ["UptimeRobot", "Mine"]);
  assert.throws(() => readExport(JSON.stringify({ ...file, sections: { networks: { policy: { apps: ["1.2.3.4"] } } } })), { message: "not_export" });
}
console.log("transfer: all passed");
