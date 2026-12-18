<script>
  import Field from "./lib/Field.svelte";
  import Help from "./lib/Help.svelte";
  import Lines from "./lib/Lines.svelte";

  let { draft = $bindable(), reset } = $props();
  let open = $state(-1);

  const ACTIONS = [
    { id: "allow", label: "Allow", help: "Let the request through and stop looking at later rules." },
    { id: "deny", label: "Block", help: "Refuse the request." },
    { id: "challenge", label: "Browser check", help: "Require a passed browser check." },
    { id: "weigh", label: "Add suspicion", help: "Add points and carry on. Enough points lead to a check or a block." },
    { id: "limit", label: "Speed limit", help: "Count the request against a speed limit and carry on." },
  ];
  const actionLabel = (id) => ACTIONS.find((a) => a.id === id)?.label ?? id;

  function move(i, by) {
    const j = i + by;
    if (j < 0 || j >= draft.rules.length) return;
    const [r] = draft.rules.splice(i, 1);
    draft.rules.splice(j, 0, r);
    open = open === i ? j : open === j ? i : open;
  }
  function addRule() {
    draft.rules.push({ name: "new-rule-" + (draft.rules.length + 1), description: "", enabled: false, action: "weigh", weight: 5 });
    open = draft.rules.length - 1;
  }
  function removeRule(i) { draft.rules.splice(i, 1); open = -1; }
  function addLimit() {
    draft.rate_limits.push({ name: "limit-" + (draft.rate_limits.length + 1), requests: 60, per_secs: 60, burst: 30, key: "ip", on_exceed: "challenge", verified_multiplier: 3 });
  }
  function removeLimit(i) { draft.rate_limits.splice(i, 1); }
  const limitInUse = (name) => draft.rules.some((r) => r.action === "limit" && r.limit === name);

  // Optional text matchers are stored as absent rather than empty.
  const text = (r, key) => r[key] ?? "";
  function setText(r, key, v) { if (v.trim() === "") delete r[key]; else r[key] = v; }
  function setList(r, key, v) { if (v.length === 0) delete r[key]; else r[key] = v; }
  function summary(r) {
    const parts = [];
    if (r.path_prefix?.length) parts.push("path starts with " + r.path_prefix.join(" or "));
    if (r.path_regex) parts.push("path matches a pattern");
    if (r.query_regex) parts.push("query matches a pattern");
    if (r.query_param_min) parts.push(`"${r.query_param_min.name}" appears ${r.query_param_min.min}+ times`);
    if (r.user_agent_regex) parts.push("browser name matches a pattern");
    if (r.user_agent_missing) parts.push("no browser name");
    if (r.cidrs?.length) parts.push(`${r.cidrs.length} network(s)`);
    if (r.countries?.length) parts.push("country " + r.countries.join(", "));
    if (r.verify_dns_suffixes?.length) parts.push("identity confirmed by DNS");
    if (r.only_under_attack) parts.push("only under attack");
    return parts.length ? parts.join("; ") : "every request";
  }
</script>

<div class="ks-note" style="margin-bottom:16px">
  These settings are for administrators who know how web traffic works. The Settings tab covers everything most libraries need. A mistake here cannot be saved if it would stop the gatekeeper from working: it is checked first.
</div>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>Rules <Help text="Rules run from top to bottom for every request. Allow, Block and Browser check end the run; Add suspicion and Speed limit carry on to the next rule. A request that reaches the end is allowed unless its suspicion points are high enough." /></h2>
    <button type="button" class="ks-btn" onclick={addRule}>Add rule</button>
  </div>
  <div class="rules">
    {#each draft.rules as r, i (r)}
      <div class="rule" class:off={!r.enabled} class:open={open === i}>
        <div class="row">
          <label class="ks-switch" title={r.enabled ? "On" : "Off"}>
            <input type="checkbox" bind:checked={r.enabled} aria-label={`Rule ${r.name} enabled`} />
            <span class="track"></span>
          </label>
          <button type="button" class="name" onclick={() => (open = open === i ? -1 : i)} aria-expanded={open === i}>
            <span class="n">{r.name}</span>
            <span class="sum">{summary(r)}</span>
          </button>
          <span class="ks-badge {r.action === 'allow' ? 'ok' : r.action === 'deny' ? 'stop' : r.action === 'challenge' ? 'check' : 'idle'}">
            {actionLabel(r.action)}{r.action === "weigh" ? ` ${r.weight > 0 ? "+" : ""}${r.weight ?? 0}` : ""}{r.action === "limit" ? `: ${r.limit ?? "?"}` : ""}
          </span>
          <span class="order">
            <button type="button" class="ks-btn small" disabled={i === 0} onclick={() => move(i, -1)} aria-label="Move rule up">↑</button>
            <button type="button" class="ks-btn small" disabled={i === draft.rules.length - 1} onclick={() => move(i, 1)} aria-label="Move rule down">↓</button>
          </span>
        </div>
        {#if open === i}
          <div class="edit">
            <Field label="Name" help="A short name. It appears in the Live feed as the reason a request was stopped.">
              <input class="ks-input mono" type="text" bind:value={r.name} />
            </Field>
            <Field label="Explanation" help="Plain-language note for other staff. Shown in the ? bubble on the Settings tab.">
              <input class="ks-input" style="max-width:100%" type="text" bind:value={r.description} />
            </Field>
            <Field label="What to do" help={ACTIONS.map((a) => `${a.label}: ${a.help}`).join(" ")}>
              <div class="ks-inline">
                <select class="ks-select" style="max-width:200px" bind:value={r.action}>
                  {#each ACTIONS as a (a.id)}<option value={a.id}>{a.label}</option>{/each}
                </select>
                {#if r.action === "weigh"}
                  <input class="ks-input num" type="number" bind:value={r.weight} aria-label="Suspicion points" /><span>points</span>
                {:else if r.action === "limit"}
                  <select class="ks-select" style="max-width:200px" bind:value={r.limit} aria-label="Speed limit">
                    {#each draft.rate_limits as l (l)}<option value={l.name}>{l.name}</option>{/each}
                  </select>
                {/if}
              </div>
            </Field>
            <Field label="Path starts with" help="The rule applies when the page address starts with any of these. One per line, for example /cgi-bin/koha/opac-search.pl. Leave empty for any page.">
              <Lines value={r.path_prefix ?? []} onchange={(v) => setList(r, "path_prefix", v)} rows={2} label="Path prefixes" placeholder="Any page" />
            </Field>
            <Field label="Path pattern" help="A regular expression the page address must match, for example ^/cgi-bin/koha/opac-(search|detail)\.pl$. Leave empty for any.">
              <input class="ks-input mono" style="max-width:100%" type="text" placeholder="Any" value={text(r, "path_regex")} oninput={(e) => setText(r, "path_regex", e.currentTarget.value)} />
            </Field>
            <Field label="Query pattern" help="A regular expression matched against everything after the ? in the address, for example (^|&)offset=\d{'{'}4,{'}'} for very deep paging.">
              <input class="ks-input mono" style="max-width:100%" type="text" placeholder="Any" value={text(r, "query_regex")} oninput={(e) => setText(r, "query_regex", e.currentTarget.value)} />
            </Field>
            <Field label="Browser name pattern" help="A regular expression matched against the User-Agent the visitor sends. Start it with (?i) to ignore upper and lower case.">
              <input class="ks-input mono" style="max-width:100%" type="text" placeholder="Any" value={text(r, "user_agent_regex")} oninput={(e) => setText(r, "user_agent_regex", e.currentTarget.value)} />
            </Field>
            <Field label="Networks" help="The rule applies only to visitors from these addresses or networks. One per line. Leave empty for everyone.">
              <Lines value={r.cidrs ?? []} onchange={(v) => setList(r, "cidrs", v)} rows={2} label="Networks" placeholder="Everyone" />
            </Field>
            <Field label="Confirm identity by DNS" help="For search engines: the visitor's address must reverse-resolve to a name ending in one of these domains, and that name must resolve back to the same address. Impostors that only copy a browser name fail this. One domain per line.">
              <Lines value={r.verify_dns_suffixes ?? []} onchange={(v) => setList(r, "verify_dns_suffixes", v)} rows={2} label="DNS suffixes" placeholder="Not required" />
            </Field>
            <Field label="Options">
              <div class="opts">
                <label class="ks-switch"><input type="checkbox" checked={!!r.user_agent_missing} onchange={(e) => (r.user_agent_missing = e.currentTarget.checked)} /><span class="track"></span><span>Only when no browser name is sent</span></label>
                <label class="ks-switch"><input type="checkbox" checked={!!r.only_under_attack} onchange={(e) => (r.only_under_attack = e.currentTarget.checked)} /><span class="track"></span><span>Only while under-attack mode is on</span></label>
                <label class="ks-switch"><input type="checkbox" checked={!!r.hot} onchange={(e) => (r.hot = e.currentTarget.checked)} /><span class="track"></span><span>Count matching requests towards attack detection</span></label>
                <label class="ks-switch"><input type="checkbox" checked={!!r.negate} onchange={(e) => (r.negate = e.currentTarget.checked)} /><span class="track"></span><span>Apply when the conditions do NOT match</span></label>
              </div>
            </Field>
            <button type="button" class="ks-btn danger" onclick={() => removeRule(i)}>Delete this rule</button>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>Speed limits <Help text="Each limit allows a steady rate plus a short burst. Rules of the kind 'Speed limit' decide which requests count against which limit." /></h2>
    <button type="button" class="ks-btn" onclick={addLimit}>Add limit</button>
  </div>
  <div style="overflow-x:auto">
    <table class="ks-table limits">
      <thead>
        <tr>
          <th>Name</th>
          <th>Requests <Help text="How many requests are allowed in the period, at a steady pace." /></th>
          <th>Every (seconds)</th>
          <th>Burst <Help text="How many requests may arrive at once before the steady rate applies." /></th>
          <th>Counted per <Help text="Per address counts each visitor separately. Per network counts a whole block of neighbouring addresses together, which catches crawlers that rotate addresses." /></th>
          <th>When exceeded <Help text="Browser check: visitors who have not passed the check get it; those who have are slowed down. Slow down: answer 'too many requests' for a short while." /></th>
          <th>Verified × <Help text="Readers who passed the browser check get this many times the allowance." /></th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {#each draft.rate_limits as l, i (l)}
          <tr>
            <td><input class="ks-input mono" style="min-width:130px" type="text" bind:value={l.name} aria-label="Limit name" /></td>
            <td><input class="ks-input num" type="number" min="1" bind:value={l.requests} aria-label="Requests" /></td>
            <td><input class="ks-input num" type="number" min="1" bind:value={l.per_secs} aria-label="Period in seconds" /></td>
            <td><input class="ks-input num" type="number" min="0" bind:value={l.burst} aria-label="Burst" /></td>
            <td><select class="ks-select" style="min-width:110px" bind:value={l.key} aria-label="Counted per"><option value="ip">Address</option><option value="subnet">Network</option></select></td>
            <td><select class="ks-select" style="min-width:140px" bind:value={l.on_exceed} aria-label="When exceeded"><option value="challenge">Browser check</option><option value="block">Slow down</option></select></td>
            <td><input class="ks-input num" style="max-width:70px" type="number" min="1" bind:value={l.verified_multiplier} aria-label="Multiplier for verified readers" /></td>
            <td><button type="button" class="ks-btn small danger" disabled={limitInUse(l.name)} title={limitInUse(l.name) ? "A rule still uses this limit" : "Delete"} onclick={() => removeLimit(i)}>Delete</button></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Suspicion points</h2></div>
  <Field label="Browser check at" help="When 'Add suspicion' rules add up to this many points, the visitor must pass the browser check.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" bind:value={draft.policy.challenge_threshold} /><span>points</span></div>
  </Field>
  <Field label="Block at" help="At this many points the request is refused outright. Must not be lower than the browser-check level.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" bind:value={draft.policy.deny_threshold} /><span>points</span></div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Finding the visitor's real address</h2></div>
  <div class="switchline">
    <label class="ks-switch"><input type="checkbox" bind:checked={draft.client_ip.cloudflare} /><span class="track"></span><span>This site may be reached through Cloudflare</span></label>
    <Help text="When a request arrives from a Cloudflare server, use the visitor address Cloudflare reports. Requests that come directly (gray cloud) are handled normally, and the header is ignored from anyone who is not Cloudflare, so it cannot be faked. Safe to leave on." />
  </div>
  <Field label="Trusted proxies" help="Servers in front of Koha whose word on the visitor's address is trusted: normally only this server itself. Add a load balancer's address here if you have one. One per line.">
    <Lines bind:value={draft.client_ip.trusted_proxies} rows={2} label="Trusted proxies" />
  </Field>
  <Field label="Network size, IPv4" help="How many leading bits of an IPv4 address define a visitor's 'network' for per-network limits and for remembering a passed check. 24 means the usual block of 256 neighbouring addresses.">
    <div class="ks-inline"><span>/</span><input class="ks-input num" type="number" min="8" max="32" bind:value={draft.client_ip.ipv4_subnet} /></div>
  </Field>
  <Field label="Network size, IPv6" help="The same for IPv6. 64 is one customer network.">
    <div class="ks-inline"><span>/</span><input class="ks-input num" type="number" min="16" max="128" bind:value={draft.client_ip.ipv6_subnet} /></div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Browser check details</h2></div>
  <Field label="Difficulty level" help="The number of leading zero bits the browser must find. Each step up doubles the work: 16 is about 65 thousand tries, 20 is about a million.">
    <input class="ks-input num" type="number" min="1" max="32" bind:value={draft.challenge.difficulty} />
  </Field>
  <Field label="Level under attack" help="The difficulty used while under-attack mode is on.">
    <input class="ks-input num" type="number" min="1" max="32" bind:value={draft.challenge.attack_difficulty} />
  </Field>
  <Field label="Pass is tied to" help="A passed check is remembered for the visitor's network, exact address, or neither. Tying it to the network stops a crawler from solving once and sharing the pass across a whole botnet, while phones that hop between nearby addresses keep working.">
    <select class="ks-select" style="max-width:220px" bind:value={draft.challenge.bind}>
      <option value="subnet">The visitor's network (recommended)</option>
      <option value="ip">The exact address</option>
      <option value="none">Nothing</option>
    </select>
  </Field>
  <Field label="Time allowed to solve" help="How long a check stays valid after the page is shown.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="30" bind:value={draft.challenge.challenge_ttl_secs} /><span>seconds</span></div>
  </Field>
  <Field label="Cookie name" help="The name of the cookie that remembers a passed check. Change it only if it clashes with something else on your site.">
    <input class="ks-input mono" style="max-width:220px" type="text" bind:value={draft.challenge.cookie_name} />
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Other</h2></div>
  <Field label="Stay under attack for" help="After a spike ends, under-attack mode stays on this long before switching itself off.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="10" bind:value={draft.adaptive.hold_secs} /><span>seconds</span></div>
  </Field>
  <Field label="Live feed size" help="How many recent events the gatekeeper keeps in memory for the Live tab.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="100" max="50000" bind:value={draft.events.capacity} /><span>events</span></div>
  </Field>
  <Field label="Sample allowed requests" help="Stopped requests are always recorded. Of ordinary allowed requests, one in this many is listed in the Live feed. Counts are always exact.">
    <div class="ks-inline"><span>1 in</span><input class="ks-input num" type="number" min="1" bind:value={draft.events.allow_sample} /></div>
  </Field>
  <Field label="Koha answer timeout" help="How long the gatekeeper waits for Koha to answer a request before giving up.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="5" bind:value={draft.server.upstream_timeout_secs} /><span>seconds</span></div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>Start over</h2>
    <button type="button" class="ks-btn danger" onclick={reset}>Load recommended settings</button>
  </div>
  <p class="ks-sub">Replaces every rule, limit and option on this page and the Settings tab with the recommended ones, keeping your protection mode. Nothing changes until you choose Save.</p>
</div>

<style>
  .rules { border: 1px solid var(--ks-line); border-radius: 8px; overflow: hidden; }
  .rule { border-top: 1px solid var(--ks-line); }
  .rule:first-child { border-top: 0; }
  .rule.open { background: #fbfcfb; }
  .row { display: flex; align-items: center; gap: 12px; padding: 9px 12px; }
  .name { flex: 1; min-width: 0; display: grid; gap: 1px; text-align: left; border: 0; background: none; padding: 2px 4px; cursor: pointer; font: inherit; color: inherit; border-radius: 5px; }
  .name:hover .n { color: var(--ks-accent-ink); text-decoration: underline; }
  .name:focus-visible { outline: 2px solid var(--ks-accent); }
  .n { font-weight: 650; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; }
  .sum { color: var(--ks-muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rule.off .n, .rule.off .sum { opacity: 0.55; }
  .order { display: inline-flex; gap: 4px; }
  .edit { padding: 4px 16px 16px 62px; }
  .opts { display: grid; gap: 8px; }
  .switchline { display: flex; align-items: center; padding: 4px 0 12px; }
  .limits :global(th) { white-space: nowrap; }
  @media (max-width: 760px) { .edit { padding-left: 16px; } }
</style>
