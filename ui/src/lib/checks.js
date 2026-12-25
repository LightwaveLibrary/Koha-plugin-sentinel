// The safety check's findings in the reader's language. The gatekeeper names
// each one and sends its values; its own English text stands in for any this
// page doesn't know.
import { T, has } from "./i18n.js";

const NAMES = {
  staff: ["n"], staff_blocked: ["ip", "rule"], staff_still_blocked: ["ip", "rule"], staff_would_block: ["ip", "rule"], staff_banned: ["net"],
  watched_known_bad: ["n"], watched_probes: ["n"], people_known_bad: ["n", "list"], people_probes: ["n", "list"],
};

export function checkText(c) {
  let key = "chk_" + c.code;
  if (!has(key)) return c.text;
  const vars = Object.fromEntries((NAMES[c.code] ?? []).map((name, i) => [name, c.args?.[i] ?? ""]));
  if (vars.n === "1" && has(key + "_one")) key += "_one";
  return T(key, { ...vars, tab: T("tab_setup"), button: T("script_show") });
}

/** Tells one warning from another, to ask about each only once. */
export const checkKey = (c) => c.code + "|" + (c.args ?? []).join("|");
