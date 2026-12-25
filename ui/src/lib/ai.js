// "Ai Log Analysis": starting a report, waiting for it, and turning its
// suggestions into changes to the settings being edited.
import { get, post } from "./api.js";
import { T, LANG } from "./i18n.js";
import { applyProfile } from "./profiles.js";
import { countryName } from "./countries.js";

/**
 * Has a report made about the last secs seconds. The answer names addresses
 * by labels (ADDR-1); the real ones stay on this side and are put back here.
 */
export async function analyse(secs, { path = "/ai/report", every = 2500, limit = 300000 } = {}) {
  const job = await post(path, { secs, lang: LANG });
  const until = Date.now() + limit;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, every));
    const r = await get(path + "?id=" + encodeURIComponent(job.id));
    if (r.status === "done") return { ...named(r.report, job.labels), from: job.from, to: job.to, requests: job.requests, compared: job.compared };
  }
  throw new Error(T("ai_slow"));
}

export function named(report, labels) {
  const real = (s) => s.replace(/\b(?:ADDR|NET|PROG)-\d+\b/g, (l) => labels[l] ?? l);
  return {
    ...report,
    headline: real(report.headline),
    summary: real(report.summary),
    findings: report.findings.map((f) => ({ ...f, title: real(f.title), detail: real(f.detail), addresses: [...new Set(f.addresses.map((l) => labels[l]).filter(Boolean))] })),
    recommendations: (report.recommendations ?? []).map((r) => ({ ...r, reason: real(r.reason) })),
    advice: (report.advice ?? []).map((a) => ({ ...a, title: real(a.title), detail: real(a.detail) })),
  };
}

const RULES = {
  "catalog-check": "sw_catalog_check", "ai-crawlers": "sw_ai", "verified-search-engines": "sw_search_engines", "scripted-clients": "sw_scripted",
  "no-user-agent": "sw_no_ua", "browser-headers": "sw_browser_headers", "facet-explosion": "sw_facets", "deep-paging": "sw_deep_paging", "login-rate": "sw_logins",
};
const NAMES = {
  mode: "protection", strictness: "profile_title", pass_budget: "f_pass_budget", reject_automation: "reject_automation",
  "limit:search": "ai_limit_search", "limit:catalog": "ai_limit_catalog", "limit:everything": "ai_limit_everything",
  not_found_block: "nf_auto", not_found_after: "ai_not_found_after", trap: "trap_auto", cloud_check: "cloud_auto", public_api: "pa_auto", injection: "inj_title", probes: "pr_title", known_bad: "kb_title", country_auto_block: "cab_auto",
  country_daily_limit: "ai_country_limit", under_attack_auto: "attack_auto", spike_level: "f_spike", check_country: "ai_check_country", block_country: "ai_block_country",
};

/** The setting's name as the Settings tab shows it. */
export const settingName = (id) => T(id.startsWith("rule:") ? RULES[id.slice(5)] : NAMES[id]);

export function settingValue(id, v) {
  if (id === "mode") return T({ monitor: "mode_monitor", enforce: "mode_enforce" }[v] ?? "mode_off");
  if (id === "injection" || id === "probes" || id === "known_bad") return T({ watch: "mode_monitor", check: "kb_check", block: "inj_block" }[v] ?? "mode_off");
  if (id === "strictness") return `${v} (${T(`profile_${v}`)})`;
  if (id.endsWith("_country")) return `${countryName(v)} (${v})`;
  if (v === "on" || v === "off") return T(`ai_${v}`);
  return Number(v).toLocaleString();
}

/** Writes the chosen suggestions into the draft settings. Nothing is saved. */
export function applySuggestions(d, list) {
  // The level first: it sets several of the others.
  for (const { setting: id, value } of [...list].sort((a, b) => (b.setting === "strictness") - (a.setting === "strictness"))) {
    const on = value === "on", n = Number(value);
    if (id === "mode") d.server.mode = value;
    else if (id === "strictness") applyProfile(d, n);
    else if (id.startsWith("rule:")) { const r = d.rules?.find((x) => x.name === id.slice(5)); if (r) r.enabled = on; }
    else if (id.startsWith("limit:")) {
      const l = d.rate_limits?.find((x) => x.name === id.slice(6));
      if (!l) continue;
      const burst = l.burst && l.requests ? l.burst / l.requests : 0.5;
      l.requests = n; l.per_secs = 60; l.burst = Math.max(3, Math.round(n * burst));
    }
    else if (id === "pass_budget") d.challenge.pass_budget = n;
    else if (id === "reject_automation") d.challenge.reject_automation = on;
    else if (id === "not_found_block") d.policy.not_found_block.enabled = on;
    else if (id === "not_found_after") d.policy.not_found_block.after = n;
    else if (id === "trap") d.policy.trap.enabled = on;
    else if (id === "cloud_check") d.policy.cloud_check.enabled = on;
    else if (id === "public_api") d.policy.public_api.enabled = on;
    else if (id === "injection" || id === "probes" || id === "known_bad") d.policy[id].mode = value;
    else if (id === "country_auto_block") d.policy.country_auto_block.enabled = on;
    else if (id === "country_daily_limit") d.policy.country_auto_block.requests = n;
    else if (id === "under_attack_auto") d.adaptive.enabled = on;
    else if (id === "spike_level") d.adaptive.hot_rps_threshold = n;
    else if (id === "check_country" || id === "block_country") {
      for (const k of ["check_countries", "block_countries"]) d.policy[k] = d.policy[k].filter((c) => c.toUpperCase() !== value);
      d.policy[id === "check_country" ? "check_countries" : "block_countries"].push(value);
    }
  }
}
