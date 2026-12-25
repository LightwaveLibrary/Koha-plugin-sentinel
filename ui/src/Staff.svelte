<script>
  // What staff, their tools and Koha's own programs do behind the catalog.
  // Read only: staff requests never pass through Sentinel.
  import { get, post } from "./lib/api.js";
  import { LANG, T, has } from "./lib/i18n.js";
  import { num, ago, prefLink } from "./lib/format.js";
  import { analyse } from "./lib/ai.js";
  import AiReport from "./lib/AiReport.svelte";
  import Help from "./lib/Help.svelte";

  // ai: { report, busy, error }, kept by the page while tabs change.
  let { ai = $bindable() } = $props();

  const RANGES = [
    { secs: 3600, label: T("range_1h") },
    { secs: 86400, label: T("range_24h") },
    { secs: 7 * 86400, label: T("range_7d") },
  ];
  const GROUPS = ["services", "imports", "notices", "circulation", "patrons", "system", "other"];
  const VIA = { staff: "st_via_staff", catalog: "st_via_catalog", unknown: "st_via_unknown" };
  const STANDING = {
    none: { key: "st_none", tone: "ok" }, trusted: { key: "st_trusted", tone: "ok" }, under: { key: "st_under", tone: "ok" },
    near: { key: "st_near", tone: "check" }, over: { key: "st_over", tone: "stop" },
  };

  let secs = $state(86400);
  let data = $state(null);
  let error = $state("");
  let busy = $state(false);
  let seenOnly = $state(false);

  async function load() {
    busy = true; error = "";
    try { data = await get("/staff-activity?secs=" + secs); }
    catch (e) { error = e.message; } finally { busy = false; }
  }
  load();

  // Koha's own sign-in settings, each with what it means now.
  const koha = $derived(data?.koha);
  const signIn = $derived(!koha ? [] : [
    {
      id: "two", title: T("si_2fa"), pref: koha.two_factor === "absent" ? "" : "TwoFactorAuthentication",
      state: T(`si_2fa_${koha.two_factor}`), tone: { enforced: "ok", enabled: "ok", disabled: "check", absent: "idle" }[koha.two_factor],
      text: T(`si_2fa_${koha.two_factor}_text`),
      more: koha.staff_accounts != null && ["enabled", "enforced"].includes(koha.two_factor) ? T("si_2fa_count", { count: num(koha.staff_two_factor), total: num(koha.staff_accounts) }) : "",
      warn: koha.two_factor !== "absent" && !koha.two_factor_key ? T("si_2fa_key") : "",
    },
    { id: "lock", title: T("si_lock"), pref: "FailedLoginAttempts", state: koha.lock_after ? T("si_lock_on", { count: num(koha.lock_after) }) : T("si_off"), tone: koha.lock_after ? "ok" : "check", text: T(koha.lock_after ? "si_lock_on_text" : "si_lock_off_text") },
    { id: "log", title: T("si_log"), pref: "AuthFailureLog", state: T(koha.failure_log ? "si_on" : "si_off"), tone: koha.failure_log ? "ok" : "check", text: T(koha.failure_log ? "si_log_on_text" : "si_log_off_text") },
    { id: "version", title: T("si_version"), state: koha.version || T("st_via_unknown"), tone: "idle", text: T("si_version_text") },
    { id: "reach", title: T("si_reach"), state: T("st_via_unknown"), tone: "idle", text: T("si_reach_text") },
  ]);

  // The AI report. Nothing is sent before the button is pressed; the preview
  // shows the very text that would be.
  let aiKey = $state(false), preview = $state(""), previewBusy = $state(false);
  get("/ai").then((r) => (aiKey = !!r.key_set)).catch(() => {});
  async function report() {
    ai.busy = true; ai.error = ""; ai.report = null;
    try { ai.report = await analyse(secs, { path: "/staff-ai" }); }
    catch (e) { ai.error = e.message; } finally { ai.busy = false; }
  }
  async function showPreview() {
    if (preview) { preview = ""; return; }
    previewBusy = true; ai.error = "";
    try { preview = JSON.stringify((await post("/staff-ai", { secs, preview: 1 })).preview, null, 1); }
    catch (e) { ai.error = e.message; } finally { previewBusy = false; }
  }

  // The optional mails. A switch that can't work yet can't be turned on, but
  // one that is on can always be turned off.
  const ALERTS = ["logins", "addresses", "burst"];
  let alBusy = $state(false), alError = $state("");
  async function setAlert(kind, input) {
    alBusy = true; alError = "";
    try { data.alerts = await post("/staff-alerts", { kind, on: input.checked }); }
    catch (e) { alError = e.message; input.checked = !!data.alerts.on[kind]; } finally { alBusy = false; }
  }

  const when = (s) => new Date(s * 1000).toLocaleString(LANG, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const since = (s) => ago(Math.max(0, data.now - s));
  const seen = (p) => p.running > 0 || p.runs > 0;
  const programs = $derived((data?.programs ?? []).filter((p) => !seenOnly || seen(p)));
  const explain = (p) => {
    const key = "sp_" + p.name.replace(/\.p[lm]$/, "").replace(/-/g, "_").toLowerCase();
    return p.group !== "other" && has(key) ? T(key) : T("st_other_text");
  };
  // Koha's names for job types: "marc_import_commit_batch", "plugin_x_y".
  const jobName = (t) => { const s = t.replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
  const atRisk = $derived((data?.clients ?? []).some((c) => c.via === "catalog" && ["near", "over"].includes(c.standing)));
</script>

<div class="ks-card">
  <div class="ks-card-head">
    <h2>{T("st_title")} <Help text={T("st_help")} /></h2>
    <span class="ks-inline">
      <select class="ks-select range" aria-label={T("f_range")} bind:value={secs} onchange={() => { preview = ""; load(); }}>
        {#each RANGES as r (r.secs)}<option value={r.secs}>{r.label}</option>{/each}
      </select>
      <button type="button" class="ks-btn" disabled={busy} onclick={load}>{busy ? T("searching") : T("st_refresh")}</button>
    </span>
  </div>
  <p class="ks-sub">{T("st_intro")}</p>
  {#if data?.log.state === "missing"}<div class="ks-note warn">{T("st_log_missing")}</div>
  {:else if data?.log.state === "unreadable"}<div class="ks-note warn">{T("st_log_unreadable")}</div>{/if}
  {#if data?.log.no_addresses}<div class="ks-note warn">{T("st_no_addresses")}</div>{/if}
  {#if data?.log.from}<p class="ks-sub">{T("st_since", { time: when(data.log.from) })}{#if data.log.capped}. {T("st_log_capped")}{/if}</p>{/if}
</div>

{#if error}<div class="ks-note error" style="margin:14px 0" role="alert">{error}</div>{/if}

<div class="ks-card staffai">
  <div class="ks-card-head"><h2>{T("sr_title")}</h2>
    <span class="aibar">
      {#if !aiKey}<span class="ks-sub">{T("ai_need_key")}</span>{/if}
      <button type="button" class="ks-btn primary aibtn" disabled={!aiKey || ai.busy} onclick={report}>{ai.busy ? T("ai_busy") : "Ai Staff Log Analysis"}</button>
    </span>
  </div>
  <p>{T("sr_sub")}</p>
  <p class="ks-sub"><b>{T("sr_sent_title")}</b> {T("sr_sent")}</p>
  <p class="ks-sub"><b>{T("sr_not_sent_title")}</b> {T("sr_not_sent")}</p>
  <p class="more"><button type="button" class="ks-btn small" disabled={previewBusy} onclick={showPreview}>{previewBusy ? T("searching") : T(preview ? "sr_preview_hide" : "sr_preview")}</button></p>
  {#if preview}<p class="ks-sub">{T("sr_preview_note")}</p><pre class="preview">{preview}</pre>{/if}
</div>
{#if ai.busy}<div class="ks-note" style="margin:14px 0" role="status">{T("ai_wait")}</div>{/if}
{#if ai.error}<div class="ks-note error" style="margin:14px 0" role="alert">{ai.error}</div>{/if}
{#if ai.report}{#key ai.report}<AiReport staff report={ai.report} close={() => (ai.report = null)} />{/key}{/if}

{#if data}
  {#if koha}
    <div class="ks-card signin">
      <div class="ks-card-head"><h2>{T("si_title")}</h2></div>
      <p class="ks-sub">{T("si_sub")}</p>
      {#each signIn as s (s.id)}
        <div class="setting" data-setting={s.id}>
          <div class="what"><b>{s.title}</b><span class="ks-badge {s.tone}">{s.state}</span></div>
          <div>
            <p>{s.text}{#if s.more}{" "}{s.more}{/if}</p>
            {#if s.warn}<p class="ks-note warn">{s.warn}</p>{/if}
            {#if s.pref}<a href={prefLink(s.pref)} target="_blank" rel="noopener">{T("si_open")}: {s.pref}</a>{/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}

  {#if data.alerts}
    <div class="ks-card staffalerts">
      <div class="ks-card-head"><h2>{T("sn_title")}</h2></div>
      <p class="ks-sub">{T("sn_sub")}</p>
      {#if !data.alerts.mail}<p class="ks-note">{T("sn_no_mail")}</p>{/if}
      {#each ALERTS as kind (kind)}
        {@const why = data.alerts.ready[kind]}
        {@const on = !!data.alerts.on[kind]}
        <div class="setting" data-alert={kind}>
          <div class="what"><label class="ks-switch"><input type="checkbox" checked={on} disabled={alBusy || (!on && (!data.alerts.mail || !!why))} onchange={(e) => setAlert(kind, e.currentTarget)} /><span class="track"></span><b>{T(`sn_${kind}`)}</b></label></div>
          <div>
            <p>{T(`sn_${kind}_text`)}</p>
            {#if why}<p class="ks-note {on ? 'warn' : ''}">{T(`sn_${why}`)}</p>{/if}
          </div>
        </div>
      {/each}
      {#if alError}<p class="ks-note error" role="alert">{alError}</p>{/if}
      <p class="ks-sub">{T("al_note")}</p>
    </div>
  {/if}

  {#if data.log.state === "ok"}
    <div class="tiles">
      <div class="ks-card tile"><h3>{T("st_pages")}</h3><div class="v">{num(data.staff.pages)}</div></div>
      <div class="ks-card tile"><h3>{T("st_api")}</h3><div class="v">{num(data.staff.api)}</div></div>
      <div class="ks-card tile"><h3>{T("st_peak_staff")}</h3><div class="v">{num(data.staff.pages + data.staff.api)}</div><p class="ks-sub">{T("st_peak", { count: num(data.staff.peak) })}</p></div>
      <div class="ks-card tile"><h3>{T("st_catalog")}</h3><div class="v">{num(data.catalog.requests)}</div><p class="ks-sub">{T("st_peak", { count: num(data.catalog.peak) })}</p></div>
    </div>

    <div class="ks-card clients">
      <div class="ks-card-head"><h2>{T("st_clients")} <Help text={T("st_clients_help")} /></h2></div>
      {#if data.limits.api && data.limits.all}<p class="ks-sub">{T("st_limits", { api: num(data.limits.api), all: num(data.limits.all) })}</p>{/if}
      {#if atRisk}<div class="ks-note warn">{T("st_warn")}</div>{/if}
      {#if !data.clients.length}<div class="ks-empty">{T("st_no_clients")}</div>
      {:else}
        <div class="scroll"><table class="ks-table">
          <thead><tr><th>{T("col_address")}</th><th>{T("st_program")}</th><th>{T("st_via")} <Help text={T("st_via_unknown_help")} /></th><th class="r">{T("st_col_pages")}</th><th class="r">{T("st_col_api")}</th><th class="r">{T("st_col_peak")}</th><th>{T("st_col_limit")}</th><th>{T("st_last")}</th></tr></thead>
          <tbody>
            {#each data.clients as c, i (i)}
              {@const s = STANDING[c.standing]}
              <tr>
                <td class="ks-mono">{c.ip}</td>
                <td>{c.program === "browser" ? T("st_browser") : c.program || T("none_sent")}</td>
                <td>{T(VIA[c.via])}</td>
                <td class="r">{num(c.pages)}</td><td class="r">{num(c.api)}</td><td class="r">{num(c.peak)}</td>
                <td><span class="ks-badge {c.via === 'unknown' && c.standing !== 'trusted' ? (c.standing === 'under' ? 'idle' : 'check') : s.tone}">{T(s.key)}</span>{#if c.via === "unknown" && c.standing !== "trusted"}<div class="ks-sub small">{T("st_if_catalog")}</div>{/if}</td>
                <td class="nowrap">{since(c.last)}</td>
              </tr>
            {/each}
          </tbody>
        </table></div>
        {#if data.clients_total > data.clients.length}<p class="ks-sub">{T("st_more", { shown: num(data.clients.length), total: num(data.clients_total) })}</p>{/if}
      {/if}
      {#if data.areas.length}
        <h3 class="sep">{T("st_areas")}</h3>
        <div class="pills">{#each data.areas as a (a.id)}<span class="pill">{T(`sa_${a.id}`)} <b>{num(a.count)}</b></span>{/each}</div>
      {/if}
    </div>
  {/if}

  {#if data.jobs}
    <div class="ks-card jobs">
      <div class="ks-card-head"><h2>{T("st_jobs")} <Help text={T("st_jobs_help")} /></h2></div>
      {#if !data.jobs.length}<div class="ks-empty">{T("st_no_jobs")}</div>
      {:else}
        <div class="scroll"><table class="ks-table">
          <thead><tr><th>{T("st_job")}</th><th class="r">{T("st_job_count")}</th><th class="r">{T("st_records")}</th><th class="r">{T("st_waiting")}</th><th class="r">{T("st_running")}</th><th class="r">{T("st_failed")}</th><th>{T("st_last")}</th></tr></thead>
          <tbody>
            {#each data.jobs as j (j.type)}
              <tr><td>{jobName(j.type)}</td><td class="r">{num(j.jobs)}</td><td class="r">{num(j.records)}</td><td class="r">{num(j.waiting)}</td><td class="r">{num(j.running)}</td><td class="r" class:bad={j.failed > 0}>{num(j.failed)}</td><td class="nowrap">{since(j.last)}</td></tr>
            {/each}
          </tbody>
        </table></div>
      {/if}
    </div>
  {/if}

  <div class="ks-card programs">
    <div class="ks-card-head">
      <h2>{T("st_programs")}</h2>
      <label class="ks-switch"><input type="checkbox" bind:checked={seenOnly} /><span class="track"></span>{T("st_seen_only")}</label>
    </div>
    <p class="ks-sub">{T("st_programs_text")}</p>
    {#if !data.cron_log}<div class="ks-note">{T("st_cron_off")}</div>{/if}
    {#if !programs.length}<div class="ks-empty">{T("st_none_seen")}</div>{/if}
    {#each GROUPS as g (g)}
      {@const list = programs.filter((p) => p.group === g)}
      {#if list.length}
        <h3 class="sep">{T(`sg_${g}`)}</h3>
        <div class="scroll"><table class="ks-table fixed">
          <colgroup><col style="width:30%" /><col style="width:43%" /><col style="width:27%" /></colgroup>
          <tbody>
            {#each list as p (p.name)}
              <tr>
                <td class="ks-mono">{p.name}</td>
                <td>{explain(p)}</td>
                <td>{#if p.running}<span class="ks-badge ok">{T("st_now")}</span>{:else if p.runs}{T("st_ran", { count: num(p.runs), ago: since(p.last) })}{:else}<span class="ks-sub">{T("st_unseen")}</span>{/if}</td>
              </tr>
            {/each}
          </tbody>
        </table></div>
      {/if}
    {/each}
  </div>
{/if}

<style>
  .range { width: auto !important; }
  .ks-note { margin: 10px 0; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 16px; margin: 16px 0; }
  .tiles .tile { margin-top: 0 !important; }
  .tile h3 { color: var(--ks-muted) !important; font-size: 13px !important; }
  .tile .v { font-size: 28px; font-weight: 700; line-height: 1.3; font-variant-numeric: tabular-nums; }
  .setting { display: grid; grid-template-columns: minmax(0, 260px) minmax(0, 1fr); gap: 4px 20px; padding: 12px 0; border-top: 1px solid var(--ks-line); }
  .setting p { margin: 0 0 4px; }
  .setting .ks-note { margin: 6px 0; }
  .setting .what { display: flex; flex-wrap: wrap; align-items: center; align-content: flex-start; gap: 6px 10px; }
  .setting input:disabled ~ * { opacity: 0.55; }
  @media (max-width: 640px) { .setting { grid-template-columns: minmax(0, 1fr); } }
  .staffai p { margin: 0 0 6px; max-width: 95ch; }
  .staffai .more { margin-top: 10px; }
  .aibar { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .preview { max-height: 420px; overflow: auto; margin: 8px 0 0; padding: 12px; border: 1px solid var(--ks-line); border-radius: 8px; background: var(--ks-bg); font-size: 12px; white-space: pre-wrap; overflow-wrap: anywhere; }
  .staffai, .signin, .staffalerts, .clients, .jobs, .programs { margin-top: 16px; }
  .scroll { overflow-x: auto; }
  /* A help bubble opens above the header; a scrolling box would cut it off. */
  @media (min-width: 981px) { .clients .scroll { overflow: visible; } }
  .fixed { table-layout: fixed; min-width: 520px; }
  .sep { margin: 18px 0 6px !important; }
  .nowrap { white-space: nowrap; }
  .small { font-size: 11.5px !important; }
  .bad { color: var(--ks-stop); font-weight: 700; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill { padding: 3px 10px; border: 1px solid var(--ks-line); border-radius: 99px; background: var(--ks-bg); font-size: 12.5px; }
</style>
