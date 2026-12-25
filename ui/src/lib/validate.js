// Checks the settings in the browser before they are sent, so the common
// mistakes get a plain answer at once. The server checks everything again
// (and more) when they arrive; these only catch what is cheap to see here.

const CC = /^[A-Za-z0-9]{2}$/;
const IP4 = /^(\d{1,3})(\.\d{1,3}){3}(\/\d{1,2})?$/;
const IP6 = /^[0-9A-Fa-f:]+(\/\d{1,3})?$/;

function addressOk(s) {
  const t = s.trim();
  if (IP4.test(t)) {
    const [addr, bits] = t.split("/");
    return addr.split(".").every((o) => Number(o) <= 255) && (bits === undefined || Number(bits) <= 32);
  }
  return t.includes(":") && IP6.test(t) && (!t.includes("/") || Number(t.split("/")[1]) <= 128);
}

/**
 * Returns a list of { key, vars } problems (i18n keys), empty when the
 * settings look fine. home: the countries most readers come from.
 */
export function problems(d, { home = [] } = {}) {
  const out = [];
  const p = d?.policy ?? {};
  const up = (l) => (l ?? []).map((c) => String(c).trim().toUpperCase());
  const block = up(p.block_countries), check = up(p.check_countries);
  for (const c of [...block, ...check]) if (!CC.test(c)) out.push({ key: "v_country", vars: { value: c } });
  const both = block.find((c) => check.includes(c));
  if (both) out.push({ key: "v_country_both", vars: { value: both } });

  const low = (l) => (l ?? []).map((r) => String(r).trim().toLowerCase());
  const rb = low(p.block_regions), rc = low(p.check_regions), ra = low(p.allow_regions);
  for (const r of [...(p.block_regions ?? []), ...(p.check_regions ?? []), ...(p.allow_regions ?? [])]) {
    if (!/^[A-Za-z0-9]{2}:.+/.test(String(r).trim())) out.push({ key: "v_region", vars: { value: r } });
  }
  const clash = rb.find((r) => ra.includes(r) || rc.includes(r));
  if (clash) out.push({ key: "v_region_both", vars: { value: clash } });

  for (const h of up(home)) {
    if (!block.includes(h)) continue;
    const open = [...rc, ...ra].some((r) => r.startsWith(h.toLowerCase() + ":"));
    if (!open) out.push({ key: "v_home_blocked", vars: { value: h } });
  }

  for (const [list, field] of [[p.allow_cidrs, "f_allow"], [p.deny_cidrs, "f_deny"], [d?.client_ip?.trusted_proxies, "f_relays"]]) {
    const bad = (list ?? []).find((x) => String(x).trim() && !addressOk(String(x)));
    if (bad) out.push({ key: "v_address", vars: { value: bad, field } });
  }

  const al = d?.alerts ?? {};
  if (al.enabled && !(al.to ?? []).length) out.push({ key: "v_email_none", vars: {} });
  for (const a of al.to ?? []) if (!/^[^\s@,;<>"]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(String(a))) out.push({ key: "v_email", vars: { value: a } });

  const names = [];
  for (const a of p.apps ?? []) {
    const name = String(a?.name ?? "").trim();
    if (!name) { out.push({ key: "v_app_name", vars: {} }); continue; }
    if (names.includes(name.toLowerCase())) out.push({ key: "v_app_dup", vars: { value: name } });
    names.push(name.toLowerCase());
    const bad = (a.cidrs ?? []).find((x) => String(x).trim() && !addressOk(String(x)));
    if (bad) { out.push({ key: "v_address", vars: { value: bad, field: name } }); continue; }
    const wide = (a.cidrs ?? []).find((x) => {
      const [addr, bits] = String(x).trim().split("/");
      return bits !== undefined && Number(bits) < (addr.includes(":") ? 32 : 16);
    });
    if (wide) out.push({ key: "v_app_wide", vars: { value: wide, field: name } });
  }

  if (p.strictness !== undefined && !(p.strictness >= 1 && p.strictness <= 5)) out.push({ key: "v_strictness", vars: {} });
  for (const l of d?.rate_limits ?? []) {
    // Logging in is rare, so a limit that only counts logins may be slower.
    const users = (d.rules ?? []).filter((r) => r.limit === l.name);
    const loginsOnly = users.length > 0 && users.every((r) => r.login_attempt && !r.negate);
    const perMin = l.per_secs > 0 ? (l.requests / l.per_secs) * 60 : 0;
    if (!(perMin >= (loginsOnly ? 0.1 : 6))) out.push({ key: "v_limit_slow", vars: { value: l.name } });
    else if (!(l.burst >= 3)) out.push({ key: "v_limit_burst", vars: { value: l.name } });
  }
  return out;
}
