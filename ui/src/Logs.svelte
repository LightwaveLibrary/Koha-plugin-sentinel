<script>
  // Search the stored event history: time range, address or network,
  // outcome, rule, country, page and free text, with top lists to drill into.
  import { get, post } from "./lib/api.js";
  import { T } from "./lib/i18n.js";
  import { num, ACTIONS, uaSummary } from "./lib/format.js";
  import Help from "./lib/Help.svelte";
  import AiReport from "./lib/AiReport.svelte";
  import { analyse } from "./lib/ai.js";

  // start: { ip, action } when opened from a row of the Live feed.
  // ai: { report, busy, error }, kept by the page while tabs change.
  let { setCountry, start = null, back, ai = $bindable(), review = null } = $props();

  let aiKey = $state(false);
  get("/ai").then((r) => (aiKey = !!r.key_set)).catch(() => {});
  async function analyseLog() {
    ai.busy = true; ai.error = ""; ai.report = null;
    try { ai.report = await analyse(RANGES.find((r) => r.id === range).secs); }
    catch (e) { ai.error = e.message; } finally { ai.busy = false; }
  }
  function showAddress(ip) { f = { ip, action: "", rule: "", country: "", region: "", city: "", page: "", text: "" }; search(); }

  const RANGES = [
    { id: "1h", secs: 3600, label: T("range_1h") },
    { id: "6h", secs: 6 * 3600, label: T("range_6h") },
    { id: "24h", secs: 86400, label: T("range_24h") },
    { id: "all", secs: 30 * 86400, label: T("range_all") },
  ];
  const OUTCOMES = [
    { id: "!notfound", label: T("out_all") },
    { id: "challenge,deny,throttle,failed", label: T("out_stopped") },
    { id: "challenge", label: T("act_challenge") },
    { id: "deny", label: T("act_deny") },
    { id: "throttle", label: T("act_throttle") },
    { id: "failed", label: T("act_failed") },
    { id: "solved", label: T("act_solved") },
    { id: "allow,pass", label: T("out_allowed") },
    { id: "notfound", label: T("act_notfound") },
    { id: "monitor", label: T("out_monitor") },
  ];
  const PAGES = ["home", "search", "record", "api", "account", "other"];
  const pageLabel = (p) => ({ home: T("page_home"), search: T("page_search"), record: T("page_record"), api: T("page_api"), account: T("page_account") })[p] || T("page_other");

  // The rules that look for attacks. Always offered, unlike the list of
  // rules under the results, which only names the busiest ones.
  const ATTACKS = [
    { id: "sql-injection,xss", label: T("atk_any") },
    { id: "sql-injection", label: T("atk_sql") },
    { id: "xss", label: T("atk_xss") },
    { id: "exploit-probe", label: T("atk_probe") },
    { id: "known-bad", label: T("atk_bad") },
  ];

  let range = $state("24h");
  // "All" leaves out not-found pages: they have their own tab.
  // svelte-ignore state_referenced_locally (only the starting filter)
  let f = $state({ ip: start?.ip ?? "", action: start?.action || "!notfound", rule: "", country: "", region: "", city: "", page: "", text: "" });
  const attack = $derived(ATTACKS.some((a) => a.id === f.rule) ? f.rule : "");
  let data = $state(null);
  let events = $state([]);
  let error = $state("");
  let busy = $state(false);
  let more = $state(false);
  let note = $state("");

  function params(before) {
    const now = Math.floor(Date.now() / 1000);
    const secs = RANGES.find((r) => r.id === range).secs;
    const q = new URLSearchParams({ from: String(now - secs), to: String(now), limit: "200" });
    for (const [k, v] of Object.entries(f)) if (v.trim()) q.set(k, v.trim());
    if (before) q.set("before", String(before));
    return q.toString();
  }

  async function search(before) {
    busy = true; error = ""; note = "";
    try {
      const r = await get("/logs?" + params(before));
      if (before) events = [...events, ...r.result.events];
      else { data = r; events = r.result.events; }
      more = r.result.events.length === 200;
    } catch (e) { error = e.message; } finally { busy = false; }
  }
  const older = () => search(events[events.length - 1]?.ts);
  function pick(key, value) { f[key] = f[key] === value ? "" : value; search(); }
  function clear() { f = { ip: "", action: "!notfound", rule: "", country: "", region: "", city: "", page: "", text: "" }; search(); }
  // Country, then region, then city: picking a place also sets the ones above it.
  const after = (k, n) => k.split(":").slice(n).join(":");
  function pickPlace(kind, key) {
    if (f[kind] === key) { f[kind] = ""; if (kind === "region") f.city = ""; search(); return; }
    const parts = key.split(":");
    f.country = parts[0];
    if (kind === "region") { f.region = key; f.city = ""; }
    if (kind === "city") { f.region = parts.length > 2 ? parts.slice(0, 2).join(":") : ""; f.city = key; }
    search();
  }
  const placeTitle = (e) => [e.city, e.region ? after(e.region, 1) : ""].filter(Boolean).join(", ");
  async function countryRule(list) {
    const cc = f.country.trim().toUpperCase();
    error = ""; note = "";
    try {
      await setCountry(cc, list);
      note = list === "block_countries" ? T("cc_blocked_note", { cc }) : T("cc_checked_note", { cc });
    } catch (e) { error = e.message; }
  }
  async function block(ip) {
    try { await post("/bans", { target: ip, ttl_secs: 86400, reason: T("ban_reason") }); note = T("blocked_note", { ip }); }
    catch (e) { error = e.message; }
  }

  function csv() {
    const cols = ["time", "address", "country", "region", "city", "outcome", "watch_only", "rule", "method", "path", "query", "status", "browser", "forwarded"];
    const cell = (v) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // keep spreadsheets from running it
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const rows = events.map((e) => [new Date(e.ts).toISOString(), e.ip, e.country, e.region ? after(e.region, 1) : "", e.city ?? "", e.action, e.monitor ? "yes" : "", e.rule, e.method, e.path, e.query, e.status, e.user_agent, e.forwarded].map(cell).join(","));
    const blob = new Blob([cols.join(",") + "\n" + rows.join("\n") + "\n"], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sentinel-log-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const when = (ms) => new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const peak = $derived(Math.max(1, ...(data?.result.timeline ?? []).map((b) => b[0] + b[1])));
  const mb = (b) => (b / 1048576).toLocaleString(undefined, { maximumFractionDigits: 1 });

  search();
</script>

{#if start}<p style="margin:0 0 10px"><button type="button" class="ks-btn small" onclick={back}>← {T("tab_live")}</button></p>{/if}
<div class="ks-card">
  <div class="ks-card-head"><h2>{T("logs_title")} <Help text={T("logs_help")} /></h2>
    {#if data}<span class="ks-sub">{T("logs_usage", { days: num(data.usage.days), max: num(data.history_days ?? 5), size: mb(data.usage.bytes) })}</span>{/if}
    <span class="aibar">
      {#if !aiKey}<span class="ks-sub">{T("ai_need_key")}</span>{/if}
      <button type="button" class="ks-btn primary aibtn" disabled={!aiKey || ai.busy} onclick={analyseLog}>{ai.busy ? T("ai_busy") : "Ai Log Analysis"}</button>
      <Help text={T("ai_btn_help")} />
    </span>
  </div>
  <form class="filters" onsubmit={(e) => { e.preventDefault(); search(); }}>
    <label><span>{T("f_range")}</span>
      <select class="ks-select" bind:value={range} onchange={() => search()}>
        {#each RANGES as r (r.id)}<option value={r.id}>{r.label}</option>{/each}
      </select>
    </label>
    <label><span>{T("f_outcome")}</span>
      <select class="ks-select" bind:value={f.action} onchange={() => search()}>
        {#each OUTCOMES as o (o.id)}<option value={o.id}>{o.label}</option>{/each}
      </select>
    </label>
    <label><span>{T("f_address")}</span><input class="ks-input" bind:value={f.ip} placeholder="198.51.100.0/24" /></label>
    <label><span>{T("f_text")}</span><input class="ks-input" bind:value={f.text} placeholder={T("f_text_ph")} /></label>
    <label><span>{T("f_country")}</span><input class="ks-input cc-in" bind:value={f.country} maxlength="2" placeholder="US" /></label>
    <label><span>{T("f_page")}</span>
      <select class="ks-select" bind:value={f.page} onchange={() => search()}>
        <option value="">{T("out_all")}</option>
        {#each PAGES as p (p)}<option value={p}>{pageLabel(p)}</option>{/each}
      </select>
    </label>
    <label><span>{T("f_attack")}</span>
      <select class="ks-select attack-in" value={attack} onchange={(e) => { f.rule = e.currentTarget.value; search(); }}>
        <option value="">{T("out_all")}</option>
        {#each ATTACKS as a (a.id)}<option value={a.id}>{a.label}</option>{/each}
      </select>
    </label>
    <div class="buttons">
      <button type="submit" class="ks-btn primary" disabled={busy}>{busy ? T("searching") : T("search")}</button>
      <button type="button" class="ks-btn" onclick={clear}>{T("clear")}</button>
    </div>
  </form>
  {#if setCountry && /^[A-Za-z0-9]{2}$/.test(f.country.trim()) && data}
    <p class="chip-line">
      <button type="button" class="ks-btn small danger" onclick={() => countryRule("block_countries")}>{T("cc_block_btn", { cc: f.country.trim().toUpperCase() })}</button>
      <button type="button" class="ks-btn small" onclick={() => countryRule("check_countries")}>{T("cc_check_btn", { cc: f.country.trim().toUpperCase() })}</button>
      <Help text={T("cc_btn_help")} />
    </p>
  {/if}
  {#if f.rule && !attack}<p class="chip-line">{T("f_rule")}: <button type="button" class="ks-btn small" onclick={() => pick("rule", f.rule)}>{f.rule} ✕</button></p>{/if}
  {#if f.region || f.city}<p class="chip-line">{T("f_place")}:
    {#if f.region}<button type="button" class="ks-btn small" onclick={() => pickPlace("region", f.region)}>{after(f.region, 1)} ✕</button>{/if}
    {#if f.city}<button type="button" class="ks-btn small" onclick={() => pickPlace("city", f.city)}>{after(f.city, f.city.split(":").length > 2 ? 2 : 1)} ✕</button>{/if}
  </p>{/if}
</div>

{#if ai.busy}<div class="ks-note" style="margin:14px 0" role="status">{T("ai_wait")}</div>{/if}
{#if ai.error}<div class="ks-note error" style="margin:14px 0" role="alert">{ai.error}</div>{/if}
{#if ai.report}{#key ai.report}<AiReport report={ai.report} {showAddress} {review} close={() => (ai.report = null)} />{/key}{/if}

{#if error}<div class="ks-note error" style="margin:14px 0">{error}</div>{/if}
{#if note}<div class="ks-note good" style="margin:14px 0">{note}</div>{/if}

{#if data}
  {@const r = data.result}
  <div class="ks-card" style="margin-top:16px">
    <div class="ks-card-head">
      <h2>{T("logs_found", { count: num(r.total) })}</h2>
      <span class="legend"><i class="stop"></i>{T("filter_stopped")} <i class="ok"></i>{T("out_allowed")}</span>
    </div>
    <div class="timeline" role="img" aria-label={T("logs_timeline")} title={T("logs_since", { time: when(r.timeline_from_ms) })}>
      {#each r.timeline as b, i (i)}
        <div class="col" title={T("logs_bucket", { stopped: num(b[1]), allowed: num(b[0]) })}>
          <span class="ok" style="height:{(b[0] / peak) * 100}%"></span><span class="stop" style="height:{(b[1] / peak) * 100}%"></span>
        </div>
      {/each}
    </div>
    {#if r.total}
      <div class="facets">
        <div>
          <h3>{T("top_addresses")}</h3>
          <table class="ks-table"><tbody>
            {#each r.top_ips as x (x.key)}
              <tr>
                <td class="addr"><button type="button" class="ks-btn link ks-mono" onclick={() => pick("ip", x.key)}>{x.key}</button>{#if x.country}<span class="cc">{x.country}</span>{/if}</td>
                <td class="r count">{num(x.count)}</td>
                <td class="r act"><button type="button" class="ks-btn small danger" onclick={() => block(x.key)} title={T("block24_title")}>{T("block24")}</button></td>
              </tr>
            {/each}
          </tbody></table>
        </div>
        <div>
          <h3>{T("f_rule")}</h3>
          <table class="ks-table"><tbody>
            {#each r.top_rules as x (x.key)}<tr><td><button type="button" class="ks-btn link" onclick={() => pick("rule", x.key)}>{x.key}</button></td><td class="r count">{num(x.count)}</td></tr>{/each}
          </tbody></table>
          {#if r.top_countries.length}
            <h3>{T("top_countries")}</h3>
            <div class="pills">
              {#each r.top_countries as x (x.key)}<button type="button" class="pill" class:on={f.country === x.key} onclick={() => { f.region = ""; f.city = ""; pick("country", x.key); }}>{x.key} <b>{num(x.count)}</b></button>{/each}
            </div>
          {/if}
          {#if r.top_regions?.length}
            <h3>{T("top_regions")}</h3>
            <div class="pills">
              {#each r.top_regions as x (x.key)}<button type="button" class="pill" class:on={f.region === x.key} title={x.key} onclick={() => pickPlace("region", x.key)}>{after(x.key, 1)} <b>{num(x.count)}</b></button>{/each}
            </div>
          {/if}
          {#if r.top_cities?.length}
            <h3>{T("top_cities")}</h3>
            <div class="pills">
              {#each r.top_cities as x (x.key)}<button type="button" class="pill" class:on={f.city === x.key} title={x.key.split(":").reverse().join(", ")} onclick={() => pickPlace("city", x.key)}>{after(x.key, x.key.split(":").length > 2 ? 2 : 1)} <b>{num(x.count)}</b></button>{/each}
            </div>
          {/if}
          <h3>{T("f_page")}</h3>
          <div class="pills">
            {#each r.pages as x (x.key)}<button type="button" class="pill" class:on={f.page === x.key} onclick={() => pick("page", x.key)}>{pageLabel(x.key)} <b>{num(x.count)}</b></button>{/each}
          </div>
        </div>
      </div>
      {#if r.top_agents.length}
        <div class="agents">
          <h3>{T("top_browsers")}</h3>
          <table class="ks-table fixed"><tbody>
            {#each r.top_agents as x (x.key)}
              <tr>
                <td class="ua-name"><button type="button" class="ks-btn link" title={x.key} onclick={() => { f.text = x.key; search(); }}>{uaSummary(x.key) || T("none_sent")}</button></td>
                <td class="ua-full ks-mono" title={x.key}>{x.key}</td>
                <td class="r count">{num(x.count)}</td>
              </tr>
            {/each}
          </tbody></table>
        </div>
      {/if}
    {/if}
  </div>

  <div class="ks-card" style="margin-top:16px">
    <div class="ks-card-head">
      <h2>{T("logs_events")}</h2>
      <button type="button" class="ks-btn small" disabled={!events.length} onclick={csv}>{T("export_csv")}</button>
    </div>
    {#if !events.length}
      <div class="ks-empty">{T("logs_empty")}</div>
    {:else}
      <div class="results">
        <table class="ks-table">
          <thead><tr><th>{T("col_time")}</th><th>{T("col_address")}</th><th>{T("col_outcome")}</th><th>{T("col_why")}</th><th>{T("col_request")}</th><th>{T("col_browser")}</th></tr></thead>
          <tbody>
            {#each events as e, i (e.ts + ":" + e.seq + ":" + i)}
              {@const a = ACTIONS[e.action] ?? { key: e.action, tone: "idle" }}
              <tr>
                <td class="ks-mono nowrap">{when(e.ts)}</td>
                <td class="nowrap" title={e.forwarded ? T("forwarded_title", { chain: e.forwarded }) : ""}><button type="button" class="ks-btn link ks-mono" onclick={() => pick("ip", e.ip)}>{e.ip}</button>{#if e.country}<span class="cc" title={placeTitle(e)}>{e.country}</span>{/if}{#if e.city || e.region}<div class="place">{placeTitle(e)}</div>{/if}</td>
                <td class="nowrap"><span class="ks-badge {a.tone}">{T(a.key)}</span>{#if e.monitor}<span class="would" title={T("not_enforced_title")}>{T("not_enforced")}</span>{/if}</td>
                <td>{e.rule}</td>
                <td class="ks-clip ks-mono" title="{e.method} {e.path}{e.query ? '?' + e.query : ''}">{e.method} {e.path}{e.query ? "?" + e.query : ""}</td>
                <td class="ks-clip" title={e.user_agent}>{uaSummary(e.user_agent) || T("none_sent")}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      {#if more}<div class="more"><button type="button" class="ks-btn" disabled={busy} onclick={older}>{T("load_older")}</button></div>{/if}
    {/if}
  </div>
{/if}

<style>
  .place { font-size: 11px; color: var(--ks-muted); max-width: 16em; overflow: hidden; text-overflow: ellipsis; }
  .filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px 12px; align-items: end; }
  .filters label { display: grid; gap: 4px; font-size: 12.5px; color: var(--ks-muted); min-width: 0; }
  .filters .ks-input, .filters .ks-select { width: 100%; }
  .aibar { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .aibtn:disabled { background: var(--ks-line-strong) !important; border-color: var(--ks-line-strong) !important; color: var(--ks-ink) !important; }
  .buttons { display: flex; gap: 8px; }
  .chip-line { margin-top: 10px; font-size: 13px; }
  .legend { font-size: 12px; color: var(--ks-muted); display: flex; gap: 6px; align-items: center; }
  .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-left: 8px; }
  .legend i.stop, .timeline .stop { background: #d0743c; }
  .legend i.ok, .timeline .ok { background: #3f7fd8; }
  .timeline { display: flex; align-items: flex-end; gap: 2px; height: 70px; margin: 6px 0 14px; }
  .timeline .col { flex: 1; height: 100%; display: flex; flex-direction: column-reverse; min-width: 0; }
  .timeline .col span { display: block; width: 100%; }
  .timeline .col span.stop { border-radius: 2px 2px 0 0; }
  .facets { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px 32px; }
  @media (max-width: 900px) { .facets { grid-template-columns: minmax(0, 1fr); } }
  .facets h3, .agents h3 { font-size: 13px; margin: 0 0 6px; color: var(--ks-muted); font-weight: 600; }
  .facets h3:not(:first-child) { margin-top: 22px !important; }
  .facets .addr { overflow-wrap: anywhere; }
  .facets .addr .ks-btn { text-align: left; }
  .count { white-space: nowrap; width: 1%; padding-left: 12px; }
  .act { white-space: nowrap; width: 1%; }
  .agents { margin-top: 24px; }
  .fixed { table-layout: fixed; width: 100%; }
  .ua-name { width: 210px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ua-full { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ks-muted); font-size: 12px; }
  .fixed .count { width: 80px; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill { border: 1px solid var(--ks-line-strong); background: var(--ks-surface); border-radius: 999px; padding: 2px 10px; font-size: 12.5px; cursor: pointer; color: var(--ks-ink); }
  .pill b { font-weight: 600; color: var(--ks-muted); margin-left: 4px; }
  .pill.on { border-color: var(--ks-accent); background: #eaf6f1; }
  .results { max-height: 560px; overflow: auto; border: 1px solid var(--ks-line); border-radius: 8px; }
  .results :global(thead th) { position: sticky; top: 0; background: var(--ks-surface) !important; z-index: 1; }
  .nowrap { white-space: nowrap; }
  .results table { table-layout: fixed; width: 100%; }
  .results th:nth-child(1) { width: 170px; }
  .results th:nth-child(2) { width: 220px; }
  .results th:nth-child(3) { width: 140px; }
  .results th:nth-child(4) { width: 13%; }
  .results th:nth-child(6) { width: 18%; }
  .results td { overflow: hidden; text-overflow: ellipsis; }
  .would { display: block; margin-top: 2px; font-size: 11.5px; color: var(--ks-muted); }
  .cc { margin-left: 6px; font-size: 11px; font-weight: 600; color: var(--ks-muted); border: 1px solid var(--ks-line-strong); border-radius: 4px; padding: 0 4px; }
  .cc-in { text-transform: uppercase; }
  .more { display: flex; justify-content: center; padding-top: 12px; }
</style>
