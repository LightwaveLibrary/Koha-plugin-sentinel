<script>
  // Requests that ended on Koha's "not found" page: broken links, removed
  // records, and scanners probing for files that are not there. Kept apart
  // from Allowed so they never look like readers.
  import { get, post } from "./lib/api.js";
  import { T } from "./lib/i18n.js";
  import { num, uaSummary } from "./lib/format.js";
  import Help from "./lib/Help.svelte";

  const RANGES = [
    { id: "1h", secs: 3600, label: T("range_1h") },
    { id: "24h", secs: 86400, label: T("range_24h") },
    { id: "all", secs: 30 * 86400, label: T("range_all") },
  ];
  let range = $state("24h");
  let ip = $state("");
  let data = $state(null);
  let error = $state("");
  let note = $state("");
  let busy = $state(false);

  async function load() {
    busy = true; error = "";
    try {
      const now = Math.floor(Date.now() / 1000);
      const q = new URLSearchParams({ from: String(now - RANGES.find((r) => r.id === range).secs), to: String(now), limit: "200", action: "notfound" });
      if (ip) q.set("ip", ip);
      data = (await get("/logs?" + q)).result;
    } catch (e) { error = e.message; } finally { busy = false; }
  }
  function pickIp(x) { ip = ip === x ? "" : x; load(); }
  async function block(x) {
    note = ""; error = "";
    try { const r = await post("/bans", { target: x, ttl_secs: 86400, reason: T("nf_ban_reason") }); note = T("blocked_note", { ip: r?.ban?.net ?? x }); }
    catch (e) { error = e.message; }
  }
  const when = (ms) => new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  load();
</script>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>{T("nf_title")} <Help text={T("nf_help")} /></h2>
    <div class="ranges" role="group" aria-label={T("f_range")}>
      {#each RANGES as r (r.id)}<button type="button" class="ks-btn small" class:primary={range === r.id} aria-pressed={range === r.id} onclick={() => { range = r.id; load(); }}>{r.label}</button>{/each}
    </div>
  </div>
  {#if data}
    <p class="total">{T("nf_total", { count: num(data.total) })}{#if ip} <button type="button" class="ks-btn small" onclick={() => pickIp(ip)}>{ip} ✕</button>{/if}</p>
  {/if}
</div>

{#if error}<div class="ks-note error" style="margin:14px 0">{error}</div>{/if}
{#if note}<div class="ks-note good" style="margin:14px 0">{note}</div>{/if}

{#if data}
  {#if !data.total}
    <div class="ks-card" style="margin-top:16px"><div class="ks-empty">{T("nf_empty")}</div></div>
  {:else}
    <div class="ks-grid2" style="margin-top:16px">
      <div class="ks-card">
        <div class="ks-card-head"><h2>{T("nf_paths")}</h2></div>
        <table class="ks-table"><tbody>
          {#each data.top_paths as x (x.key)}<tr><td class="ks-clip ks-mono" title={x.key}>{x.key}</td><td class="r">{num(x.count)}</td></tr>{/each}
        </tbody></table>
      </div>
      <div class="ks-card">
        <div class="ks-card-head"><h2>{T("nf_who")}</h2></div>
        <table class="ks-table"><tbody>
          {#each data.top_ips as x (x.key)}
            <tr>
              <td><button type="button" class="ks-btn link ks-mono" onclick={() => pickIp(x.key)}>{x.key}</button>{#if x.country}<span class="cc">{x.country}</span>{/if}</td>
              <td class="r">{num(x.count)}</td>
              <td class="r"><button type="button" class="ks-btn small danger" onclick={() => block(x.key)} title={T("block24_title")}>{T("block24")}</button></td>
            </tr>
          {/each}
        </tbody></table>
      </div>
    </div>
    <div class="ks-card" style="margin-top:16px">
      <div class="ks-card-head"><h2>{T("nf_recent")}</h2></div>
      <div class="results">
        <table class="ks-table">
          <thead><tr><th>{T("col_time")}</th><th>{T("col_address")}</th><th>{T("col_request")}</th><th>{T("col_browser")}</th></tr></thead>
          <tbody>
            {#each data.events as e, i (e.ts + ":" + e.seq + ":" + i)}
              <tr>
                <td class="ks-mono nowrap">{when(e.ts)}</td>
                <td class="nowrap"><button type="button" class="ks-btn link ks-mono" onclick={() => pickIp(e.ip)}>{e.ip}</button>{#if e.country}<span class="cc">{e.country}</span>{/if}</td>
                <td class="ks-clip ks-mono" title="{e.method} {e.path}{e.query ? '?' + e.query : ''}">{e.method} {e.path}{e.query ? "?" + e.query : ""}</td>
                <td class="ks-clip" title={e.user_agent}>{uaSummary(e.user_agent) || T("none_sent")}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}
{/if}

<style>
  .ranges { display: flex; gap: 6px; }
  .total { margin: 0; font-size: 14px; display: flex; gap: 8px; align-items: center; }
  .r { text-align: right; }
  .nowrap { white-space: nowrap; }
  .cc { margin-left: 6px; font-size: 11px; color: var(--ks-muted); }
  .results { overflow-x: auto; }
</style>
