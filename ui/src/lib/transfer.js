// Copying settings from one instance to another.
//
// An export holds only what makes sense on another instance: rules, limits
// and the dials, the country and region lists, and the address lists.
// Anything tied to this server (sockets, trusted proxies, the secret, the
// library's name and logo, log sizes) stays behind. An import only changes
// the settings being edited; nothing is stored until the page is saved, and
// saving runs the usual safety checks.

export const FORMAT = "koha-sentinel-settings";

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o?.[k] !== undefined).map((k) => [k, structuredClone(o[k])]));

// Each section: where its values live, and which values are lists that an
// import may add to rather than replace.
export const SECTIONS = {
  rules: {
    read: (s) => ({
      rules: structuredClone(s.rules ?? []),
      rate_limits: structuredClone(s.rate_limits ?? []),
      policy: pick(s.policy, ["challenge_threshold", "deny_threshold", "strictness", "not_found_block", "trap", "injection", "probes", "known_bad"]),
      challenge: pick(s.challenge, ["difficulty", "attack_difficulty", "cookie_ttl_secs", "pass_budget", "reject_automation"]),
      adaptive: pick(s.adaptive, ["enabled", "hot_rps_threshold", "hold_secs"]),
    }),
    lists: [],
  },
  places: {
    read: (s) => ({ policy: pick(s.policy, ["block_countries", "check_countries", "block_regions", "check_regions", "allow_regions", "country_auto_block"]) }),
    lists: ["block_countries", "check_countries", "block_regions", "check_regions", "allow_regions"],
  },
  networks: {
    read: (s) => ({ policy: pick(s.policy, ["allow_cidrs", "deny_cidrs", "cloud_check", "public_api", "apps"]) }),
    lists: ["allow_cidrs", "deny_cidrs", "apps"],
  },
};

/** The export file's contents for these settings. */
export function exportSettings(settings, { version = "", sections = Object.keys(SECTIONS), now = new Date() } = {}) {
  const out = { format: FORMAT, version: 1, plugin_version: version, instance: settings.instance ?? "", exported: now.toISOString(), sections: {} };
  for (const name of sections) if (SECTIONS[name]) out.sections[name] = SECTIONS[name].read(settings);
  return out;
}

/**
 * Reads an export file. Returns { sections: [...names], from, exported,
 * data } or throws an Error whose message names the problem. A file made
 * by a newer plugin than this one (version) is refused as too_new: an
 * older plugin may not understand its rules.
 */
/** Compares two versions such as 0.1.18; negative when a is older. */
export function compareVersions(a = "", b = "") {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0), pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  return 0;
}

export function readExport(text, { version = "" } = {}) {
  let data;
  try { data = typeof text === "string" ? JSON.parse(text) : text; } catch { throw new Error("not_json"); }
  if (!data || typeof data !== "object" || data.format !== FORMAT || typeof data.sections !== "object" || !data.sections) throw new Error("not_export");
  if (data.version > 1 || (version && data.plugin_version && compareVersions(data.plugin_version, version) > 0)) throw new Error("too_new");
  const sections = Object.keys(SECTIONS).filter((n) => data.sections[n] && typeof data.sections[n] === "object");
  if (!sections.length) throw new Error("empty");
  const s = data.sections;
  if (s.rules && (!Array.isArray(s.rules.rules) || !Array.isArray(s.rules.rate_limits ?? []))) throw new Error("not_export");
  for (const n of ["places", "networks"]) {
    for (const k of SECTIONS[n].lists) {
      const v = s[n]?.policy?.[k];
      const item = k === "apps" ? (x) => x && typeof x === "object" && typeof x.name === "string" && Array.isArray(x.cidrs) : (x) => typeof x === "string";
      if (v !== undefined && (!Array.isArray(v) || !v.every(item))) throw new Error("not_export");
    }
  }
  return { sections, from: String(data.instance ?? ""), exported: String(data.exported ?? ""), plugin_version: String(data.plugin_version ?? ""), data };
}

const union = (a = [], b = []) => {
  // Trusted applications merge by name: the imported one replaces a same-named one.
  if ([...a, ...b].some((x) => x && typeof x === "object")) {
    const key = (x) => String(x?.name ?? "").trim().toLowerCase();
    const out = a.filter((x) => !b.some((y) => key(y) === key(x)));
    return [...out, ...structuredClone(b)];
  }
  return [...new Set([...a, ...b])];
};

/**
 * Applies the chosen sections of a read export to the draft settings.
 * With add, list values are added to the ones already there; otherwise
 * they replace them. Rules and limits always replace, because rules work
 * as a whole, in order.
 */
export function importInto(draft, read, { sections = read.sections, add = false } = {}) {
  for (const name of sections) {
    const part = read.data.sections[name];
    if (!part) continue;
    if (name === "rules") {
      if (Array.isArray(part.rules)) draft.rules = structuredClone(part.rules);
      if (Array.isArray(part.rate_limits)) draft.rate_limits = structuredClone(part.rate_limits);
    }
    for (const group of ["policy", "challenge", "adaptive"]) {
      const values = part[group];
      if (!values || typeof values !== "object") continue;
      draft[group] ??= {};
      for (const [k, v] of Object.entries(values)) {
        if (add && SECTIONS[name].lists.includes(k)) draft[group][k] = union(draft[group][k], v);
        else if (v && typeof v === "object" && !Array.isArray(v)) draft[group][k] = { ...(draft[group][k] ?? {}), ...structuredClone(v) };
        else draft[group][k] = structuredClone(v);
      }
    }
  }
  return draft;
}
