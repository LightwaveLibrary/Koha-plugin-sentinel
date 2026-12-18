const nf = new Intl.NumberFormat();
export const num = (n) => nf.format(n ?? 0);

export function compact(n) {
  n = n ?? 0;
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M";
  if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + "k";
  return nf.format(n);
}

export function clock(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function ago(secs) {
  if (secs < 60) return `${Math.max(0, Math.round(secs))}s`;
  if (secs < 3600) return `${Math.round(secs / 60)} min`;
  if (secs < 86400) return `${Math.round(secs / 3600)} h`;
  return `${Math.round(secs / 86400)} d`;
}

export function until(unixSecs) {
  if (!unixSecs) return "until removed";
  const left = unixSecs - Date.now() / 1000;
  return left <= 0 ? "expiring" : `for ${ago(left)} more`;
}

// What each decision means, in plain words.
export const ACTIONS = {
  allow: { label: "Allowed", tone: "ok" },
  pass: { label: "Verified reader", tone: "ok" },
  solved: { label: "Passed check", tone: "ok" },
  challenge: { label: "Browser check", tone: "check" },
  failed: { label: "Failed check", tone: "stop" },
  deny: { label: "Blocked", tone: "stop" },
  throttle: { label: "Slowed down", tone: "stop" },
};
