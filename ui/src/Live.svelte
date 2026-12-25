<script>
  import { onMount } from "svelte";
  import { get, post, del } from "./lib/api.js";
  import { num, compact, clock, ago, until, duration, ACTIONS } from "./lib/format.js";
  import { T } from "./lib/i18n.js";
  import Chart from "./lib/Chart.svelte";
  import Help from "./lib/Help.svelte";

  let { setup, goSetup, trustProxy, alwaysBlock, openLogs } = $props();
  // Addresses added to "Always blocked" from the feed during this visit.
  let alwaysBlocked = $state([]);
  let blockNote = $state("");
  // Addresses blocked from the feed: their allowed rows fade, then leave the table.
  let removedIps = $state([]);
  const REMOVE_AFTER_MS = 4000;
  const wasAllowed = (e) => e.action === "allow" || e.action === "pass";
  const isPrivate = (ip) => /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|f[cd]|fe[89ab])/i.test(ip);
  let trustNote = $state("");

  let data = $state(null);        // latest dashboard answer
  let events = $state([]);        // newest first
  // "City, Region" from an event, when the gatekeeper knows the place.
  const placeTitle = (e) => [e.city, e.region ? e.region.split(":").slice(1).join(":") : ""].filter(Boolean).join(", ");
  let error = $state("");
  let paused = $state(false);
  let filter = $state("stopped");
  let busy = $state("");
  let actionError = $state("");
  let lastSeq = 0;

  const FILTERS = [
    { id: "stopped", label: T("filter_stopped"), match: (e) => ["deny", "throttle", "failed"].includes(e.action) || (e.action === "challenge") },
    { id: "checks", label: T("filter_checks"), match: (e) => ["challenge", "solved", "failed"].includes(e.action) },
    { id: "allowed", label: T("filter_allowed"), match: (e) => ["allow", "pass"].includes(e.action) },
    { id: "notfound", label: T("act_notfound"), match: (e) => e.action === "notfound" },
    { id: "all", label: T("filter_all"), match: (e) => e.action !== "notfound" },
  ];

  let polling = false;
  async function poll() {
    if (paused || document.hidden || polling) return;
    polling = true;   // a timer tick and a button press must not both add the same events
    try {
      const d = await get(`/dashboard?since=${lastSeq}&window=300`);
      error = "";
      data = d;
      const fresh = (d.events ?? []).filter((e) => e.seq > lastSeq);
      if (d.running && fresh.length) {
        lastSeq = fresh[fresh.length - 1].seq;
        events = [...fresh.reverse(), ...events].slice(0, 400);
      }
      // A restarted gatekeeper starts counting from zero again.
      if (d.running && d.status?.last_seq < lastSeq) { lastSeq = 0; events = []; }
    } catch (e) {
      error = e.message;
    } finally {
      polling = false;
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
    r.stopped = Math.max(0, r.checks - r.solved) + r.blocked + r.slowed;
    return r;
  });
  const stoppedTotal = $derived(Math.max(0, (totals?.challenge ?? 0) - (totals?.solved ?? 0)) + (totals?.deny ?? 0) + (totals?.throttle ?? 0));
  const reached = $derived(data?.stats?.reached ?? []);
  const reachedSum = $derived(reached.reduce((a, r) => a + r.count, 0));
  const ATTACK = { "sql-injection": "atk_sql", xss: "atk_xss", "exploit-probe": "atk_probe", "known-bad": "atk_bad" };
  const WHY = { pass: "reach_pass", default: "reach_default", "allow-list": "reach_allow_list", api: "reach_api", "verified-search-engines": "reach_verified", monitor: "reach_monitor" };
  const whyLabel = (w) => (WHY[w] ? T(WHY[w]) : String(w).startsWith("app: ") ? T("why_app", { name: String(w).slice(5) }) : w);
  const pageLabel = (p) => ({ home: T("page_home"), search: T("page_search"), record: T("page_record"), api: T("page_api"), account: T("page_account") })[p] || T("page_other");
  const shown = $derived(events.filter(FILTERS.find((f) => f.id === filter).match).filter((e) => !(wasAllowed(e) && removedIps.includes(e.ip))).slice(0, 120));
  const monitor = $derived(data?.status?.mode === "monitor");
  const off = $derived(data?.status?.mode === "off");
  const banned = $derived(new Set((data?.bans ?? []).map((b) => b.net.replace(/\/(32|128)$/, ""))));

  async function act(key, fn) {
    busy = key; actionError = "";
    try {
      await fn();
      while (polling) await new Promise((r) => setTimeout(r, 50));
      await poll();
    } catch (e) { actionError = e.message; } finally { busy = ""; }
  }
  const block = (ip, hours) => act("ban:" + ip, () => post("/bans", { target: ip, ttl_secs: hours * 3600, reason: T("ban_reason") }));
  const suspect = $derived(data?.stats?.proxy_suspect);
  const groups = $derived(data?.stats?.crawler_groups || []);
  const groupUas = $derived(new Set(groups.map((g) => g.user_agent)));
  const trust = (ip) => act("trust", async () => { await trustProxy(ip); trustNote = T("proxy_trusted", { ip }); });
  const blockAlways = (ip) => act("always:" + ip, async () => { const entry = await alwaysBlock(ip); alwaysBlocked = [...alwaysBlocked, ip]; blockNote = T("always_blocked_note", { entry }); setTimeout(() => { removedIps = [...removedIps, ip]; }, REMOVE_AFTER_MS); });
  const unblock = (net) => act("unban:" + net, () => del("/bans?target=" + encodeURIComponent(net)));
  const attack = (on) => act("attack", () => post("/attack", { on, secs: 0 }));

  function why(e) {
    if (e.action === "solved") return e.rule?.includes(": ") ? T("why_solved_noted", { signs: e.rule.split(": ")[1] }) : T("why_solved");
    if (e.action === "failed" && e.rule?.startsWith("automation")) return T("why_automation", { signs: e.rule.split(": ")[1] ?? "" });
    if (e.action === "failed") return { expired: T("why_expired"), replayed: T("why_replayed"), wrong_answer: T("why_wrong"), bad_signature: T("why_bad_sig"), malformed: T("why_malformed") }[e.rule] || e.rule;
    if (e.rule?.startsWith("app: ")) return T("why_app", { name: e.rule.slice(5) });
    return e.rule;
  }
</script>

{#if error}
  <div class="ks-note error" style="margin-bottom:14px">{error}</div>
{/if}

{#if data && !data.running}
  <div class="ks-card">
    <h2>{T("not_running_title")}</h2>
    <p style="margin:8px 0 14px">{T("not_running_text")}</p>
    <button type="button" class="ks-btn primary" onclick={goSetup}>{T("open_setup")}</button>
  </div>
{:else if !data}
  <div class="ks-empty">{T("connecting")}</div>
{:else}
  {#if setup?.status?.apache_enabled === 0}
    <div class="ks-note warn" style="margin-bottom:14px">{T("not_connected_note")} <button type="button" class="ks-btn link" onclick={goSetup}>{T("finish_setup")}</button></div>
  {:else if monitor}
    <div class="ks-note warn" style="margin-bottom:14px"><strong>{T("monitor_title")}</strong> {T("monitor_text")}</div>
  {:else if off}
    <div class="ks-note warn" style="margin-bottom:14px"><strong>{T("off_title")}</strong> {T("off_text")}</div>
  {/if}
  {#if actionError}<div class="ks-note error" style="margin-bottom:14px">{actionError}</div>{/if}
  {#if trustNote}<div class="ks-note good" style="margin-bottom:14px">{trustNote}</div>{/if}
  {#if data.status.auto_trusted?.length}
    <div class="ks-note good" style="margin-bottom:14px">{T("auto_trusted_note", { ip: data.status.auto_trusted.join(", ") })}</div>
  {/if}
  {#if suspect}
    <div class="ks-note warn proxy" style="margin-bottom:14px">
      <div><strong>{T("proxy_title", { ip: suspect.ip, share: Math.round(suspect.share * 100) })}</strong> {T("proxy_text")}</div>
      <button type="button" class="ks-btn small primary" disabled={busy === "trust"} onclick={() => trust(suspect.ip)}>{T("proxy_trust", { ip: suspect.ip })}</button>
    </div>
  {/if}

  <section class="tiles" aria-label={T("tiles_label")}>
    <div class="tile stopped">
      <span class="k">{monitor ? T("tile_stopped_m") : T("tile_stopped")} <Help text={T("stopped_help")} /></span>
      <span class="v">{compact(recent.stopped)}</span>
      <span class="s">{T("since_start", { count: compact(stoppedTotal) })}</span>
      {#if monitor}<span class="s">{T("stopped_m_note")}</span>{/if}
    </div>
    <div class="tile">
      <span class="k">{T("tile_reached")}</span>
      <span class="v">{compact(recent.reached)}</span>
      <span class="s">{T("since_start", { count: compact((totals?.allow ?? 0) + (totals?.pass ?? 0)) })}</span>
      {#if totals?.not_found}<span class="s" title={T("notfound_help")}>{T("notfound_sub", { count: compact(totals.not_found) })}</span>{/if}
    </div>
    <div class="tile">
      <span class="k">{T("tile_checks")}</span>
      <span class="v">{compact(recent.checks)}</span>
      <span class="s">{T("checks_sub", { passed: compact(recent.solved), count: compact(totals?.challenge) })}</span>
    </div>
    <div class="tile">
      <span class="k">{T("tile_blocked")} <Help text={T("blocked_help")} /></span>
      <span class="v">{compact(recent.blocked)}</span>
      <span class="s">{T("since_start", { count: compact(totals?.deny) })}</span>
    </div>
    <div class="tile">
      <span class="k">{T("tile_slowed")} <Help text={T("slowed_help")} /></span>
      <span class="v">{compact(recent.slowed)}</span>
      <span class="s">{T("since_start", { count: compact(totals?.throttle) })}</span>
    </div>
    <div class="tile attack" class:on={data.status.under_attack}>
      <span class="k">{T("tile_attack")} <Help text={T("attack_help")} /></span>
      <span class="v small">{data.status.under_attack ? T("on") : T("off")}</span>
      <span class="s">
        {#if data.status.under_attack_forced}
          <button type="button" class="ks-btn small" disabled={busy === "attack"} onclick={() => attack(false)}>{T("turn_off")}</button>
        {:else if data.status.under_attack}
          {T("auto_on")}
        {:else}
          <button type="button" class="ks-btn small" disabled={busy === "attack"} onclick={() => attack(true)}>{T("turn_on")}</button>
        {/if}
      </span>
    </div>
  </section>
  <p class="ks-sub" style="margin:6px 2px 16px">{T("tiles_note", { duration: duration(data.status.uptime_secs) })}</p>

  <div class="ks-card">
    <div class="ks-card-head"><h2>{T("chart_title")}</h2></div>
    <Chart series={data.stats.series} />
  </div>

  <div class="ks-card" style="margin-bottom:16px">
    <div class="ks-card-head"><h2>{T("reached_title")} <Help text={T("reached_help")} /></h2></div>
    {#if reached.length === 0}
      <div class="ks-empty">{T("reached_empty")}</div>
    {:else}
      <table class="ks-table reached">
        <tbody>
          {#each reached as r (r.why + r.page)}
            <tr>
              <td>{whyLabel(r.why)}</td>
              <td class="ua">{pageLabel(r.page)}</td>
              <td class="bar"><span style="width:{Math.max(2, Math.round((r.count / reachedSum) * 100))}%"></span></td>
              <td class="r">{num(r.count)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>

  {#if groups.length}
    <div class="ks-card" style="margin-bottom:16px">
      <div class="ks-card-head"><h2>{T("groups_title")} <Help text={T("groups_help")} /></h2></div>
      <table class="ks-table groups">
        <tbody>
          {#each groups as g (g.user_agent)}
            <tr>
              <td>
                <div class="ks-mono gua" title={g.user_agent}>{g.user_agent}</div>
                <div class="ua">{T("group_summary", { addresses: num(g.addresses), networks: num(g.networks) })}{#if g.country_count} · {T("group_countries", { countries: num(g.country_count) })}{/if}</div>
                <div>{#each g.countries as c (c[0])}<span class="cc" title={num(c[1])}>{c[0]}</span>{/each}</div>
              </td>
              <td class="r">
                <div>{T("group_counts", { requests: num(g.requests), stopped: num(g.stopped), solved: num(g.solved) })}</div>
                <div class="ua">{ago(data.stats.now - g.last_seen)}</div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}

  <div class="ks-grid2">
    <div class="ks-card">
      <div class="ks-card-head">
        <h2>{T("top_title")} <Help text={T("top_help")} /></h2>
      </div>
      {#if data.stats.top_ips.length === 0}
        <div class="ks-empty">{T("top_empty")}</div>
      {:else}
        <table class="ks-table">
          <thead><tr><th>{T("col_address")}</th><th class="r">{T("col_blocked")}</th><th class="r">{T("col_slowed")}</th><th class="r">{T("col_checks")}</th><th>{T("col_last_seen")}</th><th></th></tr></thead>
          <tbody>
            {#each data.stats.top_ips.slice(0, 10) as row (row.ip)}
              <tr>
                <td>
                  <span class="ks-mono">{row.ip}</span>{#if row.country}<span class="cc">{row.country}</span>{/if}
                  <div class="ua" title={row.user_agent}>{row.user_agent || T("no_ua")}</div>
                </td>
                <td class="r">{num(row.denied)}</td>
                <td class="r">{num(row.throttled)}</td>
                <td class="r" title={T("n_passed", { count: num(row.solved) })}>{num(row.challenged)}</td>
                <td>{ago(data.stats.now - row.last_seen)}</td>
                <td class="r">
                  {#if suspect?.ip === row.ip}
                    <span class="ks-badge check" title={T("proxy_badge_title")}>{T("proxy_badge")}</span>
                  {:else if groupUas.has(row.user_agent)}
                    <span class="ks-badge check" title={T("group_badge_title")}>{T("group_badge")}</span>
                  {:else if banned.has(row.ip)}
                    <span class="ks-badge stop">{T("badge_blocked")}</span>
                  {:else}
                    <button type="button" class="ks-btn small danger" disabled={busy === "ban:" + row.ip} onclick={() => block(row.ip, 24)} title={T("block24_title")}>{T("block24")}</button>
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
        <h2>{T("bans_title")} <Help text={T("bans_help")} /></h2>
      </div>
      {#if data.bans.length === 0}
        <div class="ks-empty">{T("bans_empty")}</div>
      {:else}
        <table class="ks-table">
          <tbody>
            {#each data.bans as b (b.net)}
              <tr>
                <td><span class="ks-mono">{b.net.replace(/\/(32|128)$/, "")}</span><div class="ua">{until(b.expires)}{#if b.reason} · {b.reason}{/if}</div></td>
                <td class="r"><button type="button" class="ks-btn small" disabled={busy === "unban:" + b.net} onclick={() => unblock(b.net)}>{T("unblock")}</button></td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
      {#if data.stats.top_rules.length}
        <h3 style="margin:18px 0 6px">{T("top_rules")}</h3>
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
      <h2>{T("feed_title")}</h2>
      <div class="ks-inline">
        <div class="chips" role="group" aria-label={T("feed_show")}>
          {#each FILTERS as f (f.id)}
            <button type="button" class:active={filter === f.id} aria-pressed={filter === f.id} onclick={() => (filter = f.id)}>{f.label}</button>
          {/each}
        </div>
        <button type="button" class="ks-btn small" onclick={() => (paused = !paused)} aria-pressed={paused}>{paused ? T("resume") : T("pause")}</button>
      </div>
    </div>
    {#if shown.length === 0}
      <div class="ks-empty">{events.length ? T("feed_none_kind") : T("feed_waiting")}</div>
    {:else}
      <div class="feed">
        <table class="ks-table">
          <thead><tr><th>{T("col_time")}</th><th>{T("col_address")}</th><th>{T("col_outcome")}</th><th>{T("col_why")}</th><th style="width:34%">{T("col_request")}</th><th style="width:22%">{T("col_browser")}</th><th><span class="visually-hidden">{T("col_actions")}</span></th></tr></thead>
          <tbody>
            {#each shown as e (e.seq)}
              {@const a = ACTIONS[e.action] ?? { key: e.action, tone: "idle" }}
              <tr class:leaving={wasAllowed(e) && alwaysBlocked.includes(e.ip)}>
                <td class="ks-mono">{clock(e.ts)}</td>
                <td title={e.forwarded ? T("forwarded_title", { chain: e.forwarded }) : ""}><span class="ks-mono">{e.ip}</span>{#if e.country}<span class="cc" title={placeTitle(e)}>{e.country}</span>{/if}{#if e.vpn}<span class="vpn" class:sure={e.vpn.sure} title={T(e.vpn.sure ? "vpn_title" : "vpn_maybe_title", { network: e.vpn.network })}>{T(e.vpn.sure ? "vpn_tag" : "vpn_maybe_tag")}</span>{/if}{#if e.city || e.region}<div class="place">{placeTitle(e)}</div>{/if}</td>
                <td><span class="ks-badge {a.tone}">{T(a.key)}</span>{#if e.monitor}<span class="would" title={T("not_enforced_title")}>{T("not_enforced")}</span>{/if}</td>
                <td>{why(e)}{#if ATTACK[e.rule]}<span class="attack" title={T(e.rule === "exploit-probe" || e.rule === "known-bad" ? "atk_title_probe" : "atk_title", { type: T(ATTACK[e.rule]) })}>{T("atk_tag")}</span>{/if}</td>
                <td class="ks-clip ks-mono" title="{e.method} {e.path}{e.query ? '?' + e.query : ''}">{e.method} {e.path}{e.query ? "?" + e.query : ""}</td>
                <td class="ks-clip" title={e.user_agent}>{e.user_agent || T("none_sent")}</td>
                <td class="nowrap acts">
                  <button type="button" class="ks-btn small" title={T("view_log_title", { ip: e.ip })} onclick={() => openLogs(e.ip, e.action === "notfound" ? "notfound" : "")}>{T("view_log")}</button>
                  {#if wasAllowed(e) && !isPrivate(e.ip)}
                    {#if alwaysBlocked.includes(e.ip)}<span class="ks-sub">{T("always_blocked_done")}</span>
                    {:else}<button type="button" class="ks-btn small danger" disabled={busy === "always:" + e.ip} title={T("always_block_title", { ip: e.ip })} onclick={() => blockAlways(e.ip)}>{T("always_block")}</button>{/if}
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      {#if blockNote}<p class="ks-note good" style="margin-top:8px">{blockNote}</p>{/if}
      <p class="ks-sub" style="margin-top:8px">{T("feed_note")}</p>
    {/if}
  </div>
{/if}

<style>
  tr.leaving { opacity: 0.45; transition: opacity 3.5s ease-in; }
  .nowrap { white-space: nowrap; }
  /* !important: the shared button style names the page's id, which wins over
     a class. Without it both buttons take the full width side by side. */
  .acts .ks-btn { display: flex !important; justify-content: center; width: 100%; }
  .acts .ks-btn + .ks-btn { margin-top: 4px; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .proxy { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: space-between; }
  .tiles { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }
  .tile.stopped { border-color: #9fd3bd; background: #f1faf6; }
  .reached td.bar { width: 40%; }
  .reached td.bar span { display: block; height: 8px; border-radius: 4px; background: #6aa892; }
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
  .groups .gua { max-width: 640px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
  @media (max-width: 1100px) { .groups .gua { max-width: 42vw; } }
  .groups .cc:first-child { margin-left: 0; }
  .groups td.r { white-space: nowrap; vertical-align: top; }
  .place { font-size: 11px; color: var(--ks-muted); max-width: 16em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cc { margin-left: 6px; font-size: 11px; font-weight: 600; color: var(--ks-muted); border: 1px solid var(--ks-line-strong); border-radius: 4px; padding: 0 4px; }
  span.attack { display: inline-block; margin-left: 6px; font-size: 11px; font-weight: 700; white-space: nowrap; color: #fff; background: var(--ks-stop); border-radius: 4px; padding: 0 5px; }
  .vpn { display: inline-block; margin-left: 6px; font-size: 11px; font-weight: 600; white-space: nowrap; color: var(--ks-muted); border: 1px dashed var(--ks-line-strong); border-radius: 4px; padding: 0 4px; }
  .vpn.sure { color: var(--ks-check); background: var(--ks-check-soft); border: 1px solid transparent; }
  .would { margin-left: 6px; font-size: 11.5px; color: var(--ks-muted); }
  .chips { display: inline-flex; border: 1px solid var(--ks-line-strong); border-radius: 7px; overflow: hidden; }
  .chips button { border: 0; background: var(--ks-surface); padding: 4px 11px; font: 600 12.5px/1.4 inherit; color: var(--ks-muted); cursor: pointer; border-left: 1px solid var(--ks-line); }
  .chips button:first-child { border-left: 0; }
  .chips button.active { background: var(--ks-accent-soft); color: var(--ks-accent-ink); }
  .chips button:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: -2px; }
  .feed { max-height: 460px; overflow: auto; border: 1px solid var(--ks-line); border-radius: 8px; }
  .feed :global(thead th) { position: sticky; top: 0; background: var(--ks-surface) !important; z-index: 1; }
</style>
