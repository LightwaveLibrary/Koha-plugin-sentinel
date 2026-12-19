import { LANG, T } from "./i18n.js";

const nf = new Intl.NumberFormat(LANG);
const cf = new Intl.NumberFormat(LANG, { notation: "compact", maximumFractionDigits: 1 });
export const num = (n) => nf.format(n ?? 0);
export const compact = (n) => ((n ?? 0) < 10000 ? nf.format(n ?? 0) : cf.format(n));

export function clock(ms) {
  return new Date(ms).toLocaleTimeString(LANG, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function unitOf(secs) {
  secs = Math.max(0, secs);
  if (secs < 60) return [Math.round(secs), "second"];
  if (secs < 3600) return [Math.round(secs / 60), "minute"];
  if (secs < 86400) return [Math.round(secs / 3600), "hour"];
  return [Math.round(secs / 86400), "day"];
}

/** "5 minutes" in the staff member's language. */
export function duration(secs) {
  const [n, unit] = unitOf(secs);
  return new Intl.NumberFormat(LANG, { style: "unit", unit, unitDisplay: "long" }).format(n);
}

/** "5 minutes ago" in the staff member's language. */
const rtf = new Intl.RelativeTimeFormat(LANG, { numeric: "auto", style: "short" });
export function ago(secs) {
  const [n, unit] = unitOf(secs);
  return rtf.format(-n, unit);
}

export function until(unixSecs) {
  if (!unixSecs) return T("ban_permanent");
  const left = unixSecs - Date.now() / 1000;
  return left <= 0 ? T("ban_expiring") : T("ban_left", { duration: duration(left) });
}

// What each decision means, in plain words.
export const ACTIONS = {
  allow: { key: "act_allow", tone: "ok" },
  pass: { key: "act_pass", tone: "ok" },
  notfound: { key: "act_notfound", tone: "idle" },
  solved: { key: "act_solved", tone: "ok" },
  challenge: { key: "act_challenge", tone: "check" },
  failed: { key: "act_failed", tone: "stop" },
  deny: { key: "act_deny", tone: "stop" },
  throttle: { key: "act_throttle", tone: "stop" },
};
