// Calls the plugin's REST endpoints. Koha requires its CSRF token on every
// request that changes something.
let base = "/api/v1/contrib/sentinel";
export function setBase(b) { base = b; }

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
    throw new Error("Could not reach Koha. Check your connection and try again.");
  }
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new Error(data?.error || "Your Koha session has expired or you lack permission. Sign in again.");
    throw new Error(data?.error || `Koha answered with an error (${res.status}).`);
  }
  return data ?? {};
}

export const get = (p) => call("GET", p);
export const post = (p, b = {}) => call("POST", p, b);
export const put = (p, b) => call("PUT", p, b);
export const del = (p) => call("DELETE", p);
