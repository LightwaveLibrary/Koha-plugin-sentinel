// The safety check's findings in the reader's language. The gatekeeper names
// each one and sends its values; its own English text stands in for any this
// page doesn't know.
import { T, has } from "./i18n.js";

const NAMES = {
  staff: ["n"], staff_blocked: ["ip", "rule"], staff_still_blocked: ["ip", "rule"], staff_would_block: ["ip", "rule"], staff_banned: ["net"],
  watched_known_bad: ["n"], watched_probes: ["n"], people_known_bad: ["n", "list"], people_probes: ["n", "list"],
};

export function checkText(c) {
  const key = "chk_" + c.code;
  if (!has(key)) return c.text;
  return T(key, Object.fromEntries((NAMES[c.code] ?? []).map((name, i) => [name, c.args?.[i] ?? ""])));
}

/** Tells one warning from another, to ask about each only once. */
export const checkKey = (c) => c.code + "|" + (c.args ?? []).join("|");
