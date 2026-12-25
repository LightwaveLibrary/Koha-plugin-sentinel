<script>
  // The report "Ai Log Analysis" came back with.
  import { post } from "./api.js";
  import { T } from "./i18n.js";
  import { num, prefLink } from "./format.js";
  import { settingName, settingValue } from "./ai.js";

  // review(list): put the chosen suggestions into Settings; missing when this
  // person may not change settings. staff: the report on the staff side, which
  // offers advice and never a button that changes or blocks anything.
  let { report, showAddress, review, close, staff = false } = $props();

  const VERDICT = { calm: "ok", watch: "check", act: "stop" };
  const SEVERITY = { low: "idle", medium: "check", high: "stop" };
  let left = $state([]);        // suggestions the person unticked
  let blocked = $state([]);
  let error = $state("");
  const chosen = $derived(report.recommendations.filter((r) => !left.includes(r)));
  const when = (s) => new Date(s * 1000).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const toggle = (r) => (left = left.includes(r) ? left.filter((x) => x !== r) : [...left, r]);

  async function block(ip) {
    error = "";
    try { await post("/bans", { target: ip, ttl_secs: 86400, reason: T("ban_reason") }); blocked = [...blocked, ip]; }
    catch (e) { error = e.message; }
  }
</script>

<section class="ks-card ai {VERDICT[report.verdict]}" aria-label={staff ? "Ai Staff Log Analysis" : "Ai Log Analysis"}>
  <div class="ks-card-head">
    <span class="ks-badge {VERDICT[report.verdict]}">{T(`ai_verdict_${report.verdict}`)}</span>
    <span class="ks-sub">{T("ai_period", { from: when(report.from), to: when(report.to), count: num(report.requests) })}</span>
    <button type="button" class="ks-btn small close" onclick={close}>{T("ai_close")}</button>
  </div>
  <h2 class="headline">{report.headline}</h2>
  <p class="summary">{report.summary}</p>
  {#if !report.compared}<p class="ks-sub">{T("ai_not_compared")}</p>{/if}

  <h3>{T("ai_findings")}</h3>
  {#if !report.findings.length}<p class="ks-sub">{T("ai_no_findings")}</p>{/if}
  <ul>
    {#each report.findings as f, i (i)}
      <li class={SEVERITY[f.severity]}>
        <div class="line"><strong>{f.title}</strong><span class="ks-badge {SEVERITY[f.severity]}">{T(`ai_kind_${f.kind}`)}</span></div>
        <p>{f.detail}</p>
        {#if f.addresses.length}
          <div class="addrs">
            {#each f.addresses as ip (ip)}
              {#if staff}<span class="addr ks-mono">{ip}</span>
              {:else}<span class="addr"><button type="button" class="ks-btn link ks-mono" onclick={() => showAddress(ip)}>{ip}</button>
                {#if blocked.includes(ip)}<span class="ks-sub">{T("ai_blocked")}</span>
                {:else if !ip.includes("/")}<button type="button" class="ks-btn small danger" onclick={() => block(ip)} title={T("block24_title")}>{T("block24")}</button>{/if}</span>{/if}
            {/each}
          </div>
        {/if}
      </li>
    {/each}
  </ul>
  {#if error}<p class="ks-note error" role="alert">{error}</p>{/if}

  {#if staff}
    <h3>{T("sr_advice")}</h3>
    {#if !report.advice.length}<p class="ks-sub">{T("sr_no_advice")}</p>{/if}
    <ul class="advice">
      {#each report.advice as a, i (i)}
        <li>
          <strong>{a.title}</strong>
          <p>{a.detail}</p>
          {#if a.preference}<a href={prefLink(a.preference)} target="_blank" rel="noopener">{T("si_open")}: {a.preference}</a> <span class="ks-sub">{T("sr_now", { value: a.current })}</span>{/if}
        </li>
      {/each}
    </ul>
    <p class="foot">{T("sr_caution")}</p>
  {:else}
  <h3>{T("ai_recommendations")}</h3>
  {#if !report.recommendations.length}<p class="ks-sub">{T("ai_no_recommendations")}</p>
  {:else}
    <ul class="recs">
      {#each report.recommendations as r, i (i)}
        <li>
          <label>
            {#if review}<input type="checkbox" checked={!left.includes(r)} onchange={() => toggle(r)} />{/if}
            <span>
              <strong>{settingName(r.setting)}</strong>
              <span class="change">{#if r.current}{settingValue(r.setting, r.current)} <span aria-hidden="true">→</span>{" "}{/if}<b>{settingValue(r.setting, r.value)}</b></span>
              <span class="why">{r.reason}</span>
            </span>
          </label>
        </li>
      {/each}
    </ul>
    {#if review}<p class="go"><button type="button" class="ks-btn primary" disabled={!chosen.length} onclick={() => review($state.snapshot(chosen))}>{T("ai_review")}</button> <span class="ks-sub">{T("ai_review_note")}</span></p>{/if}
  {/if}
  <p class="foot">{T("ai_caution")} {T("ai_sent")}</p>
  {/if}
</section>

<style>
  .ai { margin-top: 16px; border-top-width: 4px; }
  .ai.ok { border-top-color: var(--ks-ok); }
  .ai.check { border-top-color: #d9a032; }
  .ai.stop { border-top-color: var(--ks-stop); }
  .ks-card-head { justify-content: flex-start; }
  .close { margin-left: auto; }
  .headline { font-size: 19px !important; line-height: 1.35; }
  .summary { margin: 6px 0 4px !important; font-size: 15px; max-width: 80ch; }
  h3 { margin: 20px 0 8px !important; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  li { border: 1px solid var(--ks-line); border-left: 4px solid var(--ks-line-strong); border-radius: 8px; padding: 12px 14px; }
  li.check { border-left-color: #d9a032; }
  li.stop { border-left-color: var(--ks-stop); }
  li p { margin-top: 4px !important; max-width: 85ch; }
  .line { display: flex; gap: 10px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
  .addrs { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 8px; }
  .addr { display: inline-flex; align-items: center; gap: 8px; overflow-wrap: anywhere; }
  .recs label { display: flex; gap: 12px; align-items: flex-start; margin: 0; font-weight: 400; cursor: pointer; }
  .recs input { margin: 4px 0 0; flex: none; }
  .change { margin-left: 10px; color: var(--ks-muted); }
  .change b { color: var(--ks-accent-ink); }
  .why { display: block; margin-top: 2px; max-width: 85ch; }
  .go { margin-top: 12px !important; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .foot { margin-top: 20px !important; padding-top: 10px; border-top: 1px solid var(--ks-line); font-size: 12.5px; color: var(--ks-muted); }
</style>
