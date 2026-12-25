import { LANG, T } from "./i18n.js";

const nf = new Intl.NumberFormat(LANG);
const cf = new Intl.NumberFormat(LANG, { notation: "compact", maximumFractionDigits: 1 });
/** Where one of Koha's own system preferences is changed. */
export const prefLink = (name) => "/cgi-bin/koha/admin/preferences.pl?op=search&searchfield=" + name;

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

// A short, readable name for a browser string, so rows that all start with
// "Mozilla/5.0 (" can be told apart: "Chrome 143 · Windows", "GPTBot 1.2".
export function uaSummary(ua) {
  if (!ua) return "";
  const bot = ua.match(/compatible;\s*([A-Za-z][\w.-]*?)(?:\/([\d.]+))?[;)]/) || ua.match(/\b([A-Za-z][\w-]*(?:bot|spider|crawler|Bot|Spider|Crawler)[\w-]*)(?:\/([\d.]+))?/);
  if (bot && !/^MSIE$/.test(bot[1])) return bot[2] ? `${bot[1]} ${bot[2]}` : bot[1];
  if (!/^Mozilla\//.test(ua)) return ua.split(/[\s(]/)[0];
  const ver = (re) => { const m = ua.match(re); return m ? m[1].split(".")[0] : ""; };
  let name = "", v = "";
  if ((v = ver(/Edg(?:e|A|iOS)?\/([\d.]+)/))) name = "Edge";
  else if ((v = ver(/OPR\/([\d.]+)/))) name = "Opera";
  else if ((v = ver(/(?:Firefox|FxiOS)\/([\d.]+)/))) name = "Firefox";
  else if ((v = ver(/HeadlessChrome\/([\d.]+)/))) name = "Headless Chrome";
  else if ((v = ver(/(?:Chrome|CriOS)\/([\d.]+)/))) name = "Chrome";
  else if ((v = ver(/Version\/([\d.]+).*Safari/))) name = "Safari";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "";
  return [name && (v ? `${name} ${v}` : name), os].filter(Boolean).join(" · ") || ua.slice(0, 40);
}
