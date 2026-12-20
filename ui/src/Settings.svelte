<script>
  import Field from "./lib/Field.svelte";
  import Help from "./lib/Help.svelte";
  import Lines from "./lib/Lines.svelte";
  import CountryPicker from "./lib/CountryPicker.svelte";
  import { compact } from "./lib/format.js";
  import { post } from "./lib/api.js";
  import { T, has, LANG } from "./lib/i18n.js";

  let { draft = $bindable(), live = null, refresh } = $props();

  const cf = $derived({
    seen: live?.country?.cloudflare_seen ?? 0,
    ranges: live?.country?.db_ranges ?? 0,
    built: live?.country?.db_built ?? 0,
    error: live?.country?.db_error ?? "",
  });
  let dbBusy = $state(false);
  let dbNote = $state("");
  let dbError = $state(false);
  async function download() {
    dbBusy = true; dbNote = ""; dbError = false;
    try {
      const r = await post("/country-db", {});
      dbNote = T("db_downloaded", { month: r.month ?? "" });
      setTimeout(() => refresh?.(), 35000);
    } catch (e) { dbNote = e.message; dbError = true; } finally { dbBusy = false; }
  }

  const MODES = [
    { id: "monitor", title: T("mode_monitor"), text: T("mode_monitor_text") },
    { id: "enforce", title: T("mode_enforce"), text: T("mode_enforce_text") },
    { id: "off", title: T("mode_off"), text: T("mode_off_text") },
  ];
  const LEVELS = [
    { bits: 14, label: T("level_14") },
    { bits: 16, label: T("level_16") },
    { bits: 18, label: T("level_18") },
    { bits: 20, label: T("level_20") },
  ];
  // Rules worth a switch on the simple page, in plain words.
  const SWITCHES = [
    { name: "catalog-check", label: T("sw_catalog_check") },
    { name: "ai-crawlers", label: T("sw_ai") },
    { name: "verified-search-engines", label: T("sw_search_engines") },
    { name: "scripted-clients", label: T("sw_scripted") },
    { name: "no-user-agent", label: T("sw_no_ua") },
    { name: "facet-explosion", label: T("sw_facets") },
    { name: "deep-paging", label: T("sw_deep_paging") },
  ];

  // Built-in rules have translated help; a library's own wording is kept in English.
  const ruleKey = (r) => "rule_" + r.name.replaceAll("-", "_");
  const ruleHelp = (r, s) => (!LANG.startsWith("en") && has(ruleKey(r)) ? T(ruleKey(r)) : r.description || s.label);
  const rule = (name) => draft.rules?.find((r) => r.name === name);
  const limit = (name) => draft.rate_limits?.find((l) => l.name === name);
  const perMinute = (l) => Math.round((l.requests / l.per_secs) * 60);
  function setPerMinute(l, v) {
    const n = Math.max(1, Math.round(Number(v) || 1));
    const ratio = l.burst && l.requests ? l.burst / l.requests : 0.5;
    l.requests = n; l.per_secs = 60; l.burst = Math.max(1, Math.round(n * ratio));
  }
  const days = $derived(Math.round((draft.challenge.cookie_ttl_secs / 86400) * 10) / 10);
  const customLevel = $derived(!LEVELS.some((l) => l.bits === draft.challenge.difficulty));
</script>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("protection")}</h2></div>
  <div class="modes" role="radiogroup" aria-label={T("protection_mode")}>
    {#each MODES as m (m.id)}
      <label class="mode" class:active={draft.server.mode === m.id}>
        <input type="radio" name="ks-mode" value={m.id} bind:group={draft.server.mode} />
        <span class="t">{m.title}</span>
        <span class="d">{m.text}</span>
      </label>
    {/each}
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("check_title")}</h2><span class="ks-sub">{T("check_sub")}</span></div>
  <Field label={T("f_brand")} help={T("f_brand_help")}>
    <input class="ks-input" type="text" maxlength="80" bind:value={draft.challenge.brand} />
  </Field>
  <Field label={T("f_logo")} help={T("f_logo_help")}>
    <input class="ks-input" type="text" placeholder={T("none")} bind:value={draft.challenge.logo_url} />
  </Field>
  <Field label={T("f_difficulty")} help={T("f_difficulty_help")}>
    <select class="ks-select" value={draft.challenge.difficulty} onchange={(e) => (draft.challenge.difficulty = Number(e.currentTarget.value))}>
      {#each LEVELS as l (l.bits)}<option value={l.bits}>{l.label}</option>{/each}
      {#if customLevel}<option value={draft.challenge.difficulty}>{T("level_custom", { level: draft.challenge.difficulty })}</option>{/if}
    </select>
  </Field>
  <Field label={T("f_remember")} help={T("f_remember_help")}>
    <div class="ks-inline">
      <input class="ks-input num" type="number" min="0.1" max="365" step="0.5" value={days}
        onchange={(e) => (draft.challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)))} />
      <span>{T("unit_days")}</span>
    </div>
  </Field>
  <Field label={T("f_pass_budget")} help={T("f_pass_budget_help")}>
    <div class="ks-inline">
      <input class="ks-input num" type="number" min="0" max="100000" step="10" value={draft.challenge.pass_budget ?? 300}
        oninput={(e) => (draft.challenge.pass_budget = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)))} />
      <span>{T("unit_pages")}</span>
    </div>
  </Field>
  <Field label={T("f_automation")} help={T("f_automation_help")}>
    <div class="switchrow">
      <label class="ks-switch">
        <input type="checkbox" checked={draft.challenge.reject_automation !== false} onchange={(e) => (draft.challenge.reject_automation = e.currentTarget.checked)} />
        <span class="track"></span>
        <span>{T("reject_automation")}</span>
      </label>
    </div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("look_for")}</h2></div>
  {#each SWITCHES as s (s.name)}
    {@const r = rule(s.name)}
    {#if r}
      <div class="switchrow">
        <label class="ks-switch">
          <input type="checkbox" bind:checked={r.enabled} />
          <span class="track"></span>
          <span>{s.label}</span>
        </label>
        <Help text={ruleHelp(r, s)} label={T("about", { label: s.label })} />
      </div>
    {/if}
  {/each}
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("speed_limits")}</h2><span class="ks-sub">{T("speed_sub")}</span></div>
  {#if limit("search")}
    <Field label={T("f_searches")} help={T("f_searches_help")}>
      <div class="ks-inline"><input class="ks-input num" type="number" min="1" value={perMinute(limit("search"))} onchange={(e) => setPerMinute(limit("search"), e.currentTarget.value)} /><span>{T("unit_per_minute")}</span></div>
    </Field>
  {/if}
  {#if limit("catalog")}
    <Field label={T("f_records")} help={T("f_records_help")}>
      <div class="ks-inline"><input class="ks-input num" type="number" min="1" value={perMinute(limit("catalog"))} onchange={(e) => setPerMinute(limit("catalog"), e.currentTarget.value)} /><span>{T("unit_per_minute")}</span></div>
    </Field>
  {/if}
  {#if limit("everything")}
    <Field label={T("f_everything")} help={T("f_everything_help")}>
      <div class="ks-inline"><input class="ks-input num" type="number" min="1" value={perMinute(limit("everything"))} onchange={(e) => setPerMinute(limit("everything"), e.currentTarget.value)} /><span>{T("unit_per_minute")}</span></div>
    </Field>
  {/if}
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("networks")}</h2></div>
  <Field label={T("f_allow")} help={T("f_allow_help")} hint={T("one_per_line")}>
    <Lines bind:value={draft.policy.allow_cidrs} placeholder="192.0.2.0/24" label={T("allow_label")} />
  </Field>
  <Field label={T("f_relays")} help={T("f_relays_help")} hint={T("one_per_line")}>
    <Lines bind:value={draft.client_ip.trusted_proxies} placeholder="10.0.0.5" label={T("f_relays")} />
    <div class="switchrow" style="margin-top:8px">
      <label class="ks-switch">
        <input type="checkbox" checked={draft.client_ip.auto_trust_relay !== false} onchange={(e) => (draft.client_ip.auto_trust_relay = e.currentTarget.checked)} />
        <span class="track"></span>
        <span>{T("auto_relay")}</span>
      </label>
      <Help text={T("auto_relay_help")} />
    </div>
  </Field>
  <Field label={T("f_deny")} help={T("f_deny_help")} hint={T("one_per_line")}>
    <Lines bind:value={draft.policy.deny_cidrs} placeholder="203.0.113.0/24" label={T("deny_label")} />
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("countries_title")}</h2></div>
  <Field label={T("f_country_source")} help={T("f_country_source_help")}>
    <p class="src" class:on={cf.seen}>{cf.seen ? T("cf_detected", { count: compact(cf.seen) }) : T("cf_not_detected")}</p>
    <div class="switchrow dbswitch">
      <label class="ks-switch">
        <input type="checkbox" checked={!!draft.client_ip.country_db} onchange={(e) => (draft.client_ip.country_db = e.currentTarget.checked)} />
        <span class="track"></span>
        <span>{T("country_db")}</span>
      </label>
      <Help text={T("country_db_help")} />
    </div>
    {#if draft.client_ip.country_db}
      <p class="dbline">
        {#if cf.ranges}{T("db_ready", { count: compact(cf.ranges), date: cf.built ? new Date(cf.built * 1000).toLocaleDateString() : "" })}{:else}{T("db_missing")}{/if}
        <button type="button" class="ks-btn small" disabled={dbBusy} onclick={download}>{dbBusy ? T("db_downloading") : T("db_download")}</button>
        <a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a>
      </p>
      {#if dbNote}<p class="ks-note {dbError ? 'error' : 'good'}">{dbNote}</p>{/if}
      {#if cf.error}<p class="ks-note error">{cf.error}</p>{/if}
    {/if}
  </Field>
  {#if !cf.seen && !draft.client_ip.country_db && (draft.policy.block_countries.length || draft.policy.check_countries.length)}
    <p class="ks-note warn">{T("cc_no_source")}</p>
  {/if}
  <CountryPicker bind:block={draft.policy.block_countries} bind:check={draft.policy.check_countries} traffic={live?.country_traffic ?? []} />
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("hist_title")}</h2></div>
  <Field label={T("f_hist_days")} help={T("f_hist_days_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" max="30" value={draft.events?.history_days ?? 5} oninput={(e) => { draft.events ??= {}; draft.events.history_days = Number(e.currentTarget.value); }} /><span>{T("unit_days")}</span></div>
  </Field>
  <Field label={T("f_hist_mb")} help={T("f_hist_mb_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="5" max="5000" value={draft.events?.history_mb ?? 100} oninput={(e) => { draft.events ??= {}; draft.events.history_mb = Number(e.currentTarget.value); }} /><span>{T("unit_mb")}</span></div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("attack_title")}</h2></div>
  <div class="switchrow">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={draft.adaptive.enabled} />
      <span class="track"></span>
      <span>{T("attack_auto")}</span>
    </label>
    <Help text={T("attack_auto_help")} />
  </div>
  <Field label={T("f_spike")} help={T("f_spike_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="5" bind:value={draft.adaptive.hot_rps_threshold} disabled={!draft.adaptive.enabled} /><span>{T("unit_rps")}</span><span class="ks-sub">{T("spike_min")}</span></div>
  </Field>
</div>

<style>
  .src { margin: 0 0 8px; font-size: 13px; color: var(--ks-muted); }
  .src.on { color: var(--ks-accent-ink); }
  .dbline { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 8px; }

  .modes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  @media (max-width: 760px) { .modes { grid-template-columns: 1fr; } }
  .mode { display: grid; gap: 4px; padding: 14px 16px; border: 1px solid var(--ks-line-strong); border-radius: 10px; cursor: pointer; margin: 0; font-weight: 400; position: relative; }
  .mode input { position: absolute; opacity: 0; }
  .mode .t { font-weight: 650; font-size: 15px; }
  .mode .d { color: var(--ks-muted); font-size: 13px; }
  .mode.active { border-color: var(--ks-accent); background: var(--ks-accent-soft); box-shadow: inset 0 0 0 1px var(--ks-accent); }
  .mode:has(input:focus-visible) { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
  .switchrow { display: flex; align-items: center; padding: 9px 0; border-top: 1px solid var(--ks-line); }
  .switchrow:first-of-type { border-top: 0; }
</style>
