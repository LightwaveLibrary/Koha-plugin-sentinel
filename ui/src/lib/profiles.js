// Strictness profiles: 1 is lenient, 3 the recommended default, 5 strict.
// Choosing one writes these values into the settings; changing any of them
// by hand afterwards shows the page as "Custom".
const DAY = 86400;
const P = (challenge, deny, difficulty, attack, days, budget, search, catalog, everything, notFound, spike) => ({
  challenge, deny, difficulty, attack, ttl: days * DAY, budget, search, catalog, everything, notFound, spike,
});
export const PROFILES = [
  P(20, 50, 14, 18, 14, 1000, 40, 180, 600, 6, 60),
  P(15, 40, 16, 19, 10, 500, 30, 120, 400, 4, 40),
  P(10, 30, 16, 19, 7, 300, 20, 90, 300, 3, 25),
  P(10, 25, 18, 20, 3, 150, 12, 60, 200, 2, 15),
  P(5, 20, 18, 21, 1, 60, 8, 40, 150, 2, 10),
];

const lim = (d, name) => d.rate_limits?.find((l) => l.name === name);
const perMinute = (l) => (l ? Math.round((l.requests / l.per_secs) * 60) : null);
function setPerMinute(l, n) {
  if (!l) return;
  const ratio = l.burst && l.requests ? l.burst / l.requests : 0.5;
  l.requests = n; l.per_secs = 60; l.burst = Math.max(1, Math.round(n * ratio));
}

function read(d) {
  return {
    challenge: d.policy?.challenge_threshold, deny: d.policy?.deny_threshold,
    difficulty: d.challenge?.difficulty, attack: d.challenge?.attack_difficulty,
    ttl: d.challenge?.cookie_ttl_secs, budget: d.challenge?.pass_budget ?? 300,
    search: perMinute(lim(d, "search")), catalog: perMinute(lim(d, "catalog")), everything: perMinute(lim(d, "everything")),
    notFound: d.policy?.not_found_block?.after, spike: d.adaptive?.hot_rps_threshold,
  };
}

/** The level last chosen, 3 (Balanced) when never chosen. */
export const chosenProfile = (d) => (d?.policy?.strictness >= 1 && d.policy.strictness <= 5 ? d.policy.strictness : 3);

/** True when the settings still hold exactly what level n sets. */
export const matchesProfile = (d, n) => currentProfile(d) === n;

/** The profile number (1-5) the settings match, or 0 for custom. */
export function currentProfile(d) {
  if (!d) return 0;
  const now = read(d);
  const i = PROFILES.findIndex((p) => Object.keys(p).every((k) => now[k] == null || now[k] === p[k]));
  return i + 1;
}

/** Writes profile n (1-5) into the draft settings. */
export function applyProfile(d, n) {
  const p = PROFILES[n - 1];
  d.policy.strictness = n;
  d.policy.challenge_threshold = p.challenge;
  d.policy.deny_threshold = p.deny;
  d.challenge.difficulty = p.difficulty;
  d.challenge.attack_difficulty = p.attack;
  d.challenge.cookie_ttl_secs = p.ttl;
  d.challenge.pass_budget = p.budget;
  setPerMinute(lim(d, "search"), p.search);
  setPerMinute(lim(d, "catalog"), p.catalog);
  setPerMinute(lim(d, "everything"), p.everything);
  d.policy.not_found_block.after = p.notFound;
  d.adaptive.hot_rps_threshold = p.spike;
}
