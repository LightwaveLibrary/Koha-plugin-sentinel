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
  // The plugin reports its refusals with HTTP 200 and the status inside, so
  // a proxy that swaps error pages for its own can't hide the reason.
  if (res.ok && data?.sentinel_failed) throw new Error(data.error || T("err_status", { status: data.sentinel_failed }));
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
 * Saves settings: compressed, base64 and sent in small parts. A web firewall in front of
 * Koha (ModSecurity, as in BunkerWeb) counts every value in a JSON body as a
 * separate field and refuses a request with too many, which a long address
 * or country list easily reaches; other firewalls refuse large or PUT
 * requests. Each part is a small ordinary POST with a few fields and
 * nothing a content filter could mistake for an attack.
 */
export const PART_SIZE = 2000;

/** Runs the safety check on settings without saving them: { ok, checks }. */
export const checkSettings = (settings) => putSettings(settings, true);

export async function putSettings(settings, check = false) {
  let bytes = new TextEncoder().encode(JSON.stringify(settings));
  let format = "json";
  if (typeof CompressionStream === "function") {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
      format = "gzip";
    } catch { /* send it uncompressed */ }
  }
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const packed = btoa(bin);
  const count = Math.max(1, Math.ceil(packed.length / PART_SIZE));
  const upload = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
  let last;
  for (let index = 0; index < count; index++) {
    last = await call("POST", "/settings/part", { upload, index, count, format, ...(check ? { check: 1 } : {}), data: packed.slice(index * PART_SIZE, (index + 1) * PART_SIZE) });
  }
  return last;
}
