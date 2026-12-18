// Strings come from the plugin's i18n/*.inc files (the Koha Advent 2020
// "translate a plugin" method): page.tt loads default.inc, then the file for
// the staff member's Koha language on top, and writes the merged T hash into
// the page as JSON. English fills any key a translation leaves out.
const el = typeof document !== "undefined" ? document.getElementById("ks-i18n") : null;
let table = {};
try { table = el ? JSON.parse(el.textContent) : {}; } catch { table = {}; }

export const LANG = (typeof document !== "undefined" && document.documentElement.lang) || "en";

/** T("key", { name: value }) -> translated text with {name} placeholders filled. */
export function T(key, vars) {
  let s = table[key];
  if (typeof s !== "string" || s === "") s = key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return s;
}

/** True when a translation exists for key (used for optional per-rule help). */
export const has = (key) => typeof table[key] === "string" && table[key] !== "";
