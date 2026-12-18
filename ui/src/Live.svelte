<script>
  import { onMount } from "svelte";
  import { get, post, del } from "./lib/api.js";
  import { num, compact, clock, ago, until, ACTIONS } from "./lib/format.js";
  import Chart from "./lib/Chart.svelte";
  import Help from "./lib/Help.svelte";

  let { setup, goSetup } = $props();

  let data = $state(null);        // latest dashboard answer
  let events = $state([]);        // newest first
  let error = $state("");
  let paused = $state(false);
  let filter = $state("stopped");
  let busy = $state("");
  let actionError = $state("");
  let lastSeq = 0;

  const FILTERS = [
    { id: "stopped", label: "Stopped", match: (e) => ["deny", "throttle", "failed"].includes(e.action) || (e.action === "challenge") },
    { id: "checks", label: "Browser checks", match: (e) => ["challenge", "solved", "failed"].includes(e.action) },
    { id: "allowed", label: "Allowed", match: (e) => ["allow", "pass"].includes(e.action) },
    { id: "all", label: "Everything", match: () => true },
  ];

  async function poll() {
    if (paused || document.hidden) return;
    try {
      const d = await get(`/dashboard?since=${lastSeq}&window=300`);
      error = "";
      data = d;
      if (d.running && d.events?.length) {
        lastSeq = d.events[d.events.length - 1].seq;
        events = [...d.events.slice().reverse(), ...events].slice(0, 400);
      }
      // A restarted gatekeeper starts counting from zero again.
      if (d.running && d.status?.last_seq < lastSeq) { lastSeq = 0; events = []; }
    } catch (e) {
      error = e.message;
    }
  }

  onMount(() => {
    poll();
    const timer = setInterval(poll, 2000);
    return () => clearInterval(timer);
  });

  const totals = $derived(data?.stats?.totals);
  const recent = $derived.by(() => {
    const r = { reached: 0, checks: 0, solved: 0, blocked: 0, slowed: 0 };
    for (const p of data?.stats?.series ?? []) {
      r.reached += p.allow + p.pass; r.checks += p.challenge; r.solved += p.solved; r.blocked += p.deny; r.slowed += p.throttle;
    }
    return r;
  });
  const shown = $derived(events.filter(FILTERS.find((f) => f.id === filter).match).slice(0, 120));
  const monitor = $derived(data?.status?.mode === "monitor");
  const off = $derived(data?.status?.mode === "off");
  const banned = $derived(new Set((data?.bans ?? []).map((b) => b.net.replace(/\/(32|128)$/, ""))));

  async function act(key, fn) {
    busy = key; actionError = "";
    try { await fn(); await poll(); } catch (e) { actionError = e.message; } finally { busy = ""; }
  }
  const block = (ip, hours) => act("ban:" + ip, () => post("/bans", { target: ip, ttl_secs: hours * 3600, reason: "Blocked from the dashboard" }));
  const unblock = (net) => act("unban:" + net, () => del("/bans?target=" + encodeURIComponent(net)));
  const attack = (on) => act("attack", () => post("/attack", { on, secs: 0 }));

  function why(e) {
    if (e.action === "solved") return "Solved the browser check";
    if (e.action === "failed") return { expired: "Answer came too late", replayed: "Answer was reused", wrong_answer: "Wrong answer", bad_signature: "Tampered or copied check", malformed: "Malformed answer" }[e.rule] || e.rule;
    return e.rule;
  }
</script>

{#if error}
  <div class="ks-note error" style="margin-bottom:14px">{error}</div>
{/if}

{#if data && !data.running}
  <div class="ks-card">
    <h2>The gatekeeper is not running yet</h2>
    <p style="margin:8px 0 14px">Nothing is being checked or blocked for this catalog. Setup takes a few minutes and shows you exactly what to do.</p>
    <button type="button" class="ks-btn primary" onclick={goSetup}>Open setup</button>
  </div>
{:else if !data}
  <div class="ks-empty">Connecting to the gatekeeper…</div>
{:else}
  {#if setup?.status?.apache_enabled === 0}
    <div class="ks-note warn" style="margin-bottom:14px">The gatekeeper is running, but the web server is not sending OPAC visitors through it yet. <button type="button" class="ks-btn link" onclick={goSetup}>Finish setup</button></div>
  {:else if monitor}
    <div class="ks-note warn" style="margin-bottom:14px"><strong>Watching only.</strong> Sentinel is recording what it would stop, but letting everything through. Switch to "Protect" in Settings when you are happy with what you see.</div>
  {:else if off}
    <div class="ks-note warn" style="margin-bottom:14px"><strong>Switched off.</strong> Requests pass straight through and nothing is recorded.</div>
  {/if}
  {#if actionError}<div class="ks-note error" style="margin-bottom:14px">{actionError}</div>{/if}

  <section class="tiles" aria-label="Last five minutes">
    <div class="tile">
      <span class="k">Reached the catalog</span>
      <span class="v">{compact(recent.reached)}</span>
      <span class="s">{compact((totals?.allow ?? 0) + (totals?.pass ?? 0))} since start</span>
    </div>
    <div class="tile">
      <span class="k">Browser checks shown</span>
      <span class="v">{compact(recent.checks)}</span>
      <span class="s">{compact(recent.solved)} passed · {compact(totals?.challenge)} since start</span>
    </div>
    <div class="tile">
      <span class="k">Blocked</span>
      <span class="v">{compact(recent.blocked)}</span>
      <span class="s">{compact(totals?.deny)} since start</span>
    </div>
    <div class="tile">
      <span class="k">Slowed down</span>
      <span class="v">{compact(recent.slowed)}</span>
      <span class="s">{compact(totals?.throttle)} since start</span>
    </div>
    <div class="tile attack" class:on={data.status.under_attack}>
      <span class="k">Under-attack mode <Help text="When on, every catalog page needs a passed browser check and the check is harder. It switches on by itself when searches spike, and off again when things calm down. You can also force it on here." /></span>
      <span class="v small">{data.status.under_attack ? "On" : "Off"}</span>
      <span class="s">
        {#if data.status.under_attack_forced}
          <button type="button" class="ks-btn small" disabled={busy === "attack"} onclick={() => attack(false)}>Turn off</button>
        {:else if data.status.under_attack}
          Switched on automatically
        {:else}
          <button type="button" class="ks-btn small" disabled={busy === "attack"} onclick={() => attack(true)}>Turn on now</button>
        {/if}
      </span>
    </div>
  </section>
  <p class="ks-sub" style="margin:6px 2px 16px">Large numbers are for the last 5 minutes. Running since {ago(data.status.uptime_secs)} ago.</p>

  <div class="ks-card">
    <div class="ks-card-head"><h2>Traffic, last 5 minutes</h2></div>
    <Chart series={data.stats.series} />
  </div>

  <div class="ks-grid2">
    <div class="ks-card">
      <div class="ks-card-head">
        <h2>Most stopped addresses <Help text="Addresses that were blocked, slowed down or shown a browser check they did not pass, most active first. Blocking one here refuses everything from it for the time you choose." /></h2>
      </div>
      {#if data.stats.top_ips.length === 0}
        <div class="ks-empty">Nobody has been stopped yet.</div>
      {:else}
        <table class="ks-table">
          <thead><tr><th>Address</th><th class="r">Blocked</th><th class="r">Slowed</th><th class="r">Checks</th><th>Last seen</th><th></th></tr></thead>
          <tbody>
            {#each data.stats.top_ips.slice(0, 10) as row (row.ip)}
              <tr>
                <td>
                  <span class="ks-mono">{row.ip}</span>{#if row.country}<span class="cc">{row.country}</span>{/if}
                  <div class="ua" title={row.user_agent}>{row.user_agent || "No browser name sent"}</div>
                </td>
                <td class="r">{num(row.denied)}</td>
                <td class="r">{num(row.throttled)}</td>
                <td class="r" title="{num(row.solved)} passed">{num(row.challenged)}</td>
                <td>{ago(data.stats.now - row.last_seen)} ago</td>
                <td class="r">
                  {#if banned.has(row.ip)}
                    <span class="ks-badge stop">Blocked</span>
                  {:else}
                    <button type="button" class="ks-btn small danger" disabled={busy === "ban:" + row.ip} onclick={() => block(row.ip, 24)} title="Refuse everything from this address for 24 hours">Block 24 h</button>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>

    <div class="ks-card">
      <div class="ks-card-head">
        <h2>Blocked by you <Help text="Addresses and networks blocked from this page. They are refused before any other rule runs. Permanent blocks belong in Settings, under Blocked networks." /></h2>
      </div>
      {#if data.bans.length === 0}
        <div class="ks-empty">No manual blocks.</div>
      {:else}
        <table class="ks-table">
          <tbody>
            {#each data.bans as b (b.net)}
              <tr>
                <td><span class="ks-mono">{b.net.replace(/\/(32|128)$/, "")}</span><div class="ua">{until(b.expires)}</div></td>
                <td class="r"><button type="button" class="ks-btn small" disabled={busy === "unban:" + b.net} onclick={() => unblock(b.net)}>Unblock</button></td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
      {#if data.stats.top_rules.length}
        <h3 style="margin:18px 0 6px">What is doing the stopping</h3>
        <table class="ks-table">
          <tbody>
            {#each data.stats.top_rules.slice(0, 6) as r (r.rule)}
              <tr><td>{r.rule}</td><td class="r">{num(r.count)}</td></tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  </div>

  <div class="ks-card" style="margin-top:16px">
    <div class="ks-card-head">
      <h2>Live feed</h2>
      <div class="ks-inline">
        <div class="chips" role="group" aria-label="Show">
          {#each FILTERS as f (f.id)}
            <button type="button" class:active={filter === f.id} aria-pressed={filter === f.id} onclick={() => (filter = f.id)}>{f.label}</button>
          {/each}
        </div>
        <button type="button" class="ks-btn small" onclick={() => (paused = !paused)} aria-pressed={paused}>{paused ? "Resume" : "Pause"}</button>
      </div>
    </div>
    {#if shown.length === 0}
      <div class="ks-empty">{events.length ? "Nothing of this kind recently." : "Waiting for requests…"}</div>
    {:else}
      <div class="feed">
        <table class="ks-table">
          <thead><tr><th>Time</th><th>Address</th><th>Outcome</th><th>Why</th><th style="width:34%">Request</th><th style="width:22%">Browser</th></tr></thead>
          <tbody>
            {#each shown as e (e.seq)}
              {@const a = ACTIONS[e.action] ?? { label: e.action, tone: "idle" }}
              <tr>
                <td class="ks-mono">{clock(e.ts)}</td>
                <td><span class="ks-mono">{e.ip}</span>{#if e.country}<span class="cc">{e.country}</span>{/if}</td>
                <td><span class="ks-badge {a.tone}">{a.label}</span>{#if e.monitor}<span class="would" title="Watching only: this request was let through">not enforced</span>{/if}</td>
                <td>{why(e)}</td>
                <td class="ks-clip ks-mono" title="{e.method} {e.path}{e.query ? '?' + e.query : ''}">{e.method} {e.path}{e.query ? "?" + e.query : ""}</td>
                <td class="ks-clip" title={e.user_agent}>{e.user_agent || "None sent"}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="ks-sub" style="margin-top:8px">Stopped requests are always listed. Ordinary allowed requests are sampled to keep this readable.</p>
    {/if}
  </div>
{/if}

<style>
  .tiles { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
  @media (max-width: 1100px) { .tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 640px) { .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .tile { background: var(--ks-surface); border: 1px solid var(--ks-line); border-radius: 10px; padding: 14px 16px; display: grid; gap: 2px; align-content: start; }
  .tile .k { color: var(--ks-muted); font-size: 13px; font-weight: 600; display: flex; align-items: center; }
  .tile .v { font-size: 30px; font-weight: 700; line-height: 1.15; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .tile .v.small { font-size: 24px; }
  .tile .s { color: var(--ks-muted); font-size: 12.5px; min-height: 24px; display: flex; align-items: center; }
  .tile.attack.on { border-color: var(--ks-stop); background: var(--ks-stop-soft); }
  .tile.attack.on .v { color: var(--ks-stop); }
  .ua { color: var(--ks-muted); font-size: 12px; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cc { margin-left: 6px; font-size: 11px; font-weight: 600; color: var(--ks-muted); border: 1px solid var(--ks-line-strong); border-radius: 4px; padding: 0 4px; }
  .would { margin-left: 6px; font-size: 11.5px; color: var(--ks-muted); }
  .chips { display: inline-flex; border: 1px solid var(--ks-line-strong); border-radius: 7px; overflow: hidden; }
  .chips button { border: 0; background: var(--ks-surface); padding: 4px 11px; font: 600 12.5px/1.4 inherit; color: var(--ks-muted); cursor: pointer; border-left: 1px solid var(--ks-line); }
  .chips button:first-child { border-left: 0; }
  .chips button.active { background: var(--ks-accent-soft); color: var(--ks-accent-ink); }
  .chips button:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: -2px; }
  .feed { max-height: 460px; overflow: auto; border: 1px solid var(--ks-line); border-radius: 8px; }
  .feed :global(thead th) { position: sticky; top: 0; background: var(--ks-surface) !important; z-index: 1; }
</style>
