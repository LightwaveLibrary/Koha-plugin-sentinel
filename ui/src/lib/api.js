import { T } from "./i18n.js";

// Calls the plugin's REST endpoints. Koha requires its CSRF token on every
// request that changes something.
let base = "/api/v1/contrib/sentinel";
let instance = "INSTANCE";
export function setBase(b, inst) { base = b; if (inst) instance = inst; }

function csrf() {
  return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
}

export async function call(method, path, body) {
  const headers = { Accept: "application/json" };
  if (method !== "GET") headers["CSRF-TOKEN"] = csrf();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(base + path, { method, headers, credentials: "same-origin", body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error(T("err_network"));
  }
  let data = null, raw = "";
  try { raw = await res.text(); data = JSON.parse(raw); } catch { /* not JSON */ }
  if (!res.ok) {
    // Koha only adds a plugin's API when Plack starts, so a freshly installed
    // or enabled plugin answers 404 until Plack is restarted once.
    if (res.status === 404 && !data?.sentinel) throw new Error(T("err_routes", { instance }));
    if (res.status === 401 || res.status === 403) throw new Error(data?.error || T("err_session"));
    // Koha's own request checks answer { errors: [{ message, path }] }.
    const koha = Array.isArray(data?.errors) ? data.errors.map((e) => [e.path, e.message].filter(Boolean).join(": ")).join("; ") : "";
    // Anything else: show what came back rather than a bare status number.
    const text = raw.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
    throw new Error(data?.error || data?.message || koha || (text ? T("err_status_text", { status: res.status, text }) : T("err_status", { status: res.status })));
  }
  return data ?? {};
}

export const get = (p) => call("GET", p);
export const post = (p, b = {}) => call("POST", p, b);
export const put = (p, b) => call("PUT", p, b);
export const del = (p) => call("DELETE", p);

/**
 * Saves settings packed into one base64 field. A web firewall in front of
 * Koha (ModSecurity, as in BunkerWeb) counts every value in a JSON body as a
 * separate field and refuses a request with too many, which a long address
 * or country list easily reaches. Packed, the request has a single field
 * and nothing a content filter could mistake for an attack.
 */
export function putSettings(settings) {
  const bytes = new TextEncoder().encode(JSON.stringify(settings));
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return call("PUT", "/settings", { packed: btoa(bin) });
}
