<script>
  import Field from "./lib/Field.svelte";
  import Help from "./lib/Help.svelte";
  import Lines from "./lib/Lines.svelte";
  import CountryPicker from "./lib/CountryPicker.svelte";
  import RegionPicker from "./lib/RegionPicker.svelte";
  import Apps from "./lib/Apps.svelte";
  import KohaCheck from "./lib/KohaCheck.svelte";
  import AiKey from "./lib/AiKey.svelte";
  import { compact } from "./lib/format.js";
  import { chosenProfile, matchesProfile, applyProfile } from "./lib/profiles.js";
  import { post, del } from "./lib/api.js";
  import { flag, countryName } from "./lib/countries.js";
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
  let dbWhere = $state("");
  // "Find a relay by itself", on demand: forget the automatic choice and
  // decide again from the private addresses seen so far.
  let relayBusy = $state(false), relayNote = $state(""), relayError = $state(false), relayFound = $state(null);
  const relayNow = $derived(relayFound ?? live?.auto_trusted ?? []);
  async function recheckRelay() {
    relayBusy = true; relayNote = ""; relayError = false;
    try {
      const r = await post("/relays/recheck");
      relayFound = r.auto_trusted ?? [];
      relayNote = r.found ? T("relay_found", { ip: r.found }) : r.enabled === false ? T("relay_off") : T("relay_not_found");
      refresh?.();
    } catch (e) { relayNote = e.message; relayError = true; } finally { relayBusy = false; }
  }

  async function download(where = "country") {
    dbBusy = true; dbNote = ""; dbError = false; dbWhere = where;
    try {
      const r = await post("/country-db", {});
      dbNote = r.busy ? T("db_busy") : r.fresh ? T("db_fresh") : T("db_downloaded", { month: r.month ?? "" });
      setTimeout(() => refresh?.(), 35000);
    } catch (e) { dbNote = e.message; dbError = true; } finally { dbBusy = false; }
  }

  const MODES = [
    { id: "monitor", title: T("mode_monitor"), text: T("mode_monitor_text") },
    { id: "enforce", title: T("mode_enforce"), text: T("mode_enforce_text") },
    { id: "off", title: T("mode_off"), text: T("mode_off_text") },
  ];
  const INJECTION = [
    { id: "watch", title: T("mode_monitor"), text: T("inj_watch_text") },
    { id: "block", title: T("inj_block"), text: T("inj_block_text") },
    { id: "off", title: T("mode_off"), text: T("inj_off_text") },
  ];
  const PROBES = [
    { id: "off", title: T("mode_off"), text: T("pr_off_text") },
    { id: "watch", title: T("mode_monitor"), text: T("pr_watch_text") },
    { id: "block", title: T("inj_block"), text: T("pr_block_text") },
  ];
  const KNOWN_BAD = [
    { id: "off", title: T("mode_off"), text: T("kb_off_text") },
    { id: "watch", title: T("mode_monitor"), text: T("kb_watch_text") },
    { id: "check", title: T("kb_check"), text: T("kb_check_text") },
    { id: "block", title: T("inj_block"), text: T("kb_block_text") },
  ];
  // The list of known-bad networks, and alerts by e-mail.
  const bad = $derived(live?.known_bad ?? {});
  let kbBusy = $state(false), kbNote = $state(""), kbError = $state(false);
  async function downloadBad() {
    kbBusy = true; kbNote = ""; kbError = false;
    try {
      const r = await post("/known-bad");
      kbNote = r.busy ? T("kb_busy") : r.fresh ? T("kb_fresh") : T("kb_downloaded", { count: compact(r.entries ?? 0) });
      setTimeout(() => refresh?.(), 35000);
    } catch (e) { kbNote = e.message; kbError = true; } finally { kbBusy = false; }
  }
  let alBusy = $state(false), alNote = $state(""), alError = $state(false);
  async function testAlert() {
    alBusy = true; alNote = ""; alError = false;
    try { await post("/alerts/test", { to: $state.snapshot(draft.alerts.to) }); alNote = T("al_tested"); }
    catch (e) { alNote = e.message; alError = true; } finally { alBusy = false; }
  }

  // Rules worth a switch on the simple page, in plain words.
  const SWITCHES = [
    { name: "catalog-check", label: T("sw_catalog_check") },
    { name: "ai-crawlers", label: T("sw_ai") },
    { name: "verified-search-engines", label: T("sw_search_engines") },
    { name: "scripted-clients", label: T("sw_scripted") },
    { name: "no-user-agent", label: T("sw_no_ua") },
    { name: "browser-headers", label: T("sw_browser_headers") },
    { name: "login-rate", label: T("sw_logins") },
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
  // Logins are rare, so their limit is shown per five minutes.
  const perFive = (l) => Math.round((l.requests / l.per_secs) * 300);
  function setPerFive(l, v) { l.requests = l.burst = Math.max(3, Math.round(Number(v) || 1)); l.per_secs = 300; }
  const profile = $derived(chosenProfile(draft));
  const adjusted = $derived(!matchesProfile(draft, profile));

  // Lookup tables.
  const geo = $derived(live?.geo ?? {});
  const cc = $derived(draft.policy.cloud_check);
  const asnText = (l) => (l ?? []).join(" ");
  const parseAsns = (v) => [...new Set(v.toUpperCase().split(/[^0-9A-Z]+/).map((x) => Number(x.replace(/^AS/, ""))).filter((n) => Number.isInteger(n) && n > 0))];
  const cloudNames = $derived([...new Set((live?.cloud_networks ?? []).map((c) => c.name))].join(", "));

  // Automatic country blocks.
  const cab = $derived(draft.policy.country_auto_block);
  const autoBlocked = $derived(live?.country_auto ?? []);
  const mainCountries = $derived(live?.country_main ?? []);
  const exemptText = $derived((cab.exempt ?? []).join(" "));
  function setExempt(v) {
    cab.exempt = [...new Set(v.toUpperCase().split(/[^A-Z0-9]+/).filter((c) => c.length === 2))];
  }
  // Countries over the limit today that the setting would block.
  const overLimit = $derived((live?.country_day ?? []).filter((d) => d.requests > (cab.requests || 0)
    && !mainCountries.includes(d.cc) && !(cab.exempt ?? []).includes(d.cc)
    && !draft.policy.block_countries.includes(d.cc) && !autoBlocked.some((a) => a.cc === d.cc)));
  let cabBusy = $state("");
  let cabError = $state("");
  async function unblockCountry(cc) {
    cabBusy = cc; cabError = "";
    try { await del("/country-blocks?cc=" + encodeURIComponent(cc)); await refresh?.(); }
    catch (e) { cabError = e.message; } finally { cabBusy = ""; }
  }
  // Declared before use in the header.
  const PROFILE_NAMES = [
    { n: 1, title: T("profile_1"), text: T("profile_1_text") },
    { n: 2, title: T("profile_2"), text: T("profile_2_text") },
    { n: 3, title: T("profile_3"), text: T("profile_3_text") },
    { n: 4, title: T("profile_4"), text: T("profile_4_text") },
    { n: 5, title: T("profile_5"), text: T("profile_5_text") },
  ];
  const days = $derived(Math.round((draft.challenge.cookie_ttl_secs / 86400) * 10) / 10);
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
  {#if live && live.mode !== "enforce" && draft.server.mode !== "off"}
    <p class="ks-note warn" style="margin:12px 0 0"><strong>{T("protect_first")}</strong> {T("protect_first_text")}</p>
  {/if}
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("profile_title")} <Help text={T("profile_help")} /></h2><span class="ks-sub">{adjusted ? T("profile_adjusted", { level: PROFILE_NAMES[profile - 1].title }) : T("profile_sub")}</span></div>
  <div class="profiles" role="radiogroup" aria-label={T("profile_title")}>
    {#each PROFILE_NAMES as p (p.n)}
      <label class="profile" class:active={profile === p.n}>
        <input type="radio" name="ks-profile" checked={profile === p.n} onchange={() => applyProfile(draft, p.n)} />
        <span class="num">{p.n}</span>
        <span class="t">{p.title}</span>
      </label>
    {/each}
  </div>
  <p class="ptext">{PROFILE_NAMES[profile - 1].text}</p>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("check_title")}</h2><span class="ks-sub">{T("check_sub")}</span></div>
  <Field label={T("f_brand")} help={T("f_brand_help")}>
    <input class="ks-input" type="text" maxlength="80" bind:value={draft.challenge.brand} />
  </Field>
  <Field label={T("f_logo")} help={T("f_logo_help")}>
    <input class="ks-input" type="text" placeholder={T("none")} bind:value={draft.challenge.logo_url} />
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
  <div class="ks-card-head"><h2>{T("inj_title")} <Help text={T("inj_help")} /></h2><span class="ks-sub">{T("inj_sub")}</span></div>
  <div class="modes" role="radiogroup" aria-label={T("inj_title")}>
    {#each INJECTION as m (m.id)}
      <label class="mode" class:active={draft.policy.injection.mode === m.id}>
        <input type="radio" name="ks-injection" value={m.id} bind:group={draft.policy.injection.mode} />
        <span class="t">{m.title}</span>
        <span class="d">{m.text}</span>
      </label>
    {/each}
  </div>
  <p class="ks-note" style="margin:12px 0 0">{T("inj_note")}</p>
</div>

<div class="ks-card probes">
  <div class="ks-card-head"><h2>{T("pr_title")} <Help text={T("pr_help")} /></h2><span class="ks-sub">{T("pr_sub")}</span></div>
  <div class="modes" role="radiogroup" aria-label={T("pr_title")}>
    {#each PROBES as m (m.id)}
      <label class="mode" class:active={draft.policy.probes.mode === m.id}>
        <input type="radio" name="ks-probes" value={m.id} bind:group={draft.policy.probes.mode} />
        <span class="t">{m.title}</span>
        <span class="d">{m.text}</span>
      </label>
    {/each}
  </div>
  {#if draft.policy.probes.mode !== "off"}
    {#if live?.needs_apache_lines}<p class="ks-note warn" style="margin:12px 0 0">{T("pr_apache", { tab: T("tab_setup"), button: T("script_show") })}</p>{/if}
    <p class="ks-note" style="margin:12px 0 0">{T("pr_note")}</p>
  {/if}
</div>

<div class="ks-card knownbad">
  <div class="ks-card-head"><h2>{T("kb_title")} <Help text={T("kb_help")} /></h2><span class="ks-sub">{T("kb_sub")}</span></div>
  <div class="modes four" role="radiogroup" aria-label={T("kb_title")}>
    {#each KNOWN_BAD as m (m.id)}
      <label class="mode" class:active={draft.policy.known_bad.mode === m.id}>
        <input type="radio" name="ks-knownbad" value={m.id} bind:group={draft.policy.known_bad.mode} />
        <span class="t">{m.title}</span>
        <span class="d">{m.text}</span>
      </label>
    {/each}
  </div>
  {#if draft.policy.known_bad.mode !== "off"}
    <p class="src dbline" class:on={bad.ready}>
      {bad.entries ? (bad.ready ? T("kb_ready", { count: compact(bad.entries), when: new Date(bad.updated * 1000).toLocaleString(LANG, { dateStyle: "medium", timeStyle: "short" }) }) : T("kb_old")) : T("kb_missing")}
      <button type="button" class="ks-btn small" disabled={kbBusy} onclick={downloadBad}>{kbBusy ? T("db_downloading") : T("db_download")}</button>
      <a href="https://www.spamhaus.org/drop/" target="_blank" rel="noopener noreferrer">The Spamhaus Project</a>
    </p>
    {#if kbNote}<p class="ks-note {kbError ? 'error' : 'good'}">{kbNote}</p>{/if}
    <p class="ks-note" style="margin:12px 0 0">{T("kb_note")}</p>
  {/if}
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
  {#if limit("login") && rule("login-rate")}
    <Field label={T("f_logins")} help={T("f_logins_help")}>
      <div class="ks-inline"><input class="ks-input num" type="number" min="3" value={perFive(limit("login"))} disabled={!rule("login-rate").enabled} onchange={(e) => setPerFive(limit("login"), e.currentTarget.value)} /><span>{T("unit_per_five")}</span></div>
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
    <p class="src relayline" class:on={relayNow.length}>
      {relayNow.length ? T("relay_trusted_now", { ip: relayNow.join(", ") }) : T("relay_none_yet")}
      <button type="button" class="ks-btn small" disabled={relayBusy} onclick={recheckRelay}>{relayBusy ? T("relay_checking") : T("relay_recheck")}</button>
    </p>
    {#if relayNote}<p class="ks-note {relayError ? 'error' : 'good'}">{relayNote}</p>{/if}
  </Field>
  <Field label={T("f_deny")} help={T("f_deny_help")} hint={T("one_per_line")}>
    <Lines bind:value={draft.policy.deny_cidrs} placeholder="203.0.113.0/24" label={T("deny_label")} />
  </Field>
  <div class="switchrow cloudswitch">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={cc.enabled} />
      <span class="track"></span>
      <span>{T("cloud_auto")}</span>
    </label>
    <Help text={T("cloud_auto_help", { list: cloudNames })} />
  </div>
  {#if cc.enabled}
    <p class="src" class:on={geo.asn?.ranges}>{geo.asn?.ranges ? T("cloud_ready", { count: compact(geo.asn.ranges) }) : T("cloud_missing")}
      {#if !geo.asn?.ranges}<button type="button" class="ks-btn small" disabled={dbBusy} onclick={() => download("cloud")}>{dbBusy ? T("db_downloading") : T("db_download")}</button>{/if}</p>
    {#if dbNote && dbWhere === "cloud"}<p class="ks-note {dbError ? 'error' : 'good'}">{dbNote}</p>{/if}
    <Field label={T("f_cloud_exempt")} help={T("f_cloud_exempt_help")}>
      <input class="ks-input" type="text" value={asnText(cc.exempt_asns)} placeholder="16509 8075" aria-label={T("f_cloud_exempt")} onchange={(e) => (cc.exempt_asns = parseAsns(e.currentTarget.value))} />
    </Field>
    <Field label={T("f_cloud_extra")} help={T("f_cloud_extra_help")}>
      <input class="ks-input" type="text" value={asnText(cc.extra_asns)} placeholder="AS64500" aria-label={T("f_cloud_extra")} onchange={(e) => (cc.extra_asns = parseAsns(e.currentTarget.value))} />
    </Field>
  {/if}
</div>

<KohaCheck bind:draft />

<Apps bind:draft />

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("pa_title")}</h2></div>
  <div class="switchrow apiswitch">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={draft.policy.public_api.enabled} />
      <span class="track"></span>
      <span>{T("pa_auto")}</span>
    </label>
    <Help text={T("pa_auto_help")} />
  </div>
  <div class="ks-note warn">
    <b>{T("pa_warn_title")}</b>
    <ul>
      <li>{T("pa_warn_apps")}</li>
      <li>{T("pa_warn_trust")}</li>
      <li>{T("pa_warn_watch")}</li>
    </ul>
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("nf_title")}</h2><span class="ks-sub">{T("nf_sub")}</span></div>
  <div class="switchrow">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={draft.policy.not_found_block.enabled} />
      <span class="track"></span>
      <span>{T("nf_auto")}</span>
    </label>
    <Help text={T("nf_auto_help")} />
  </div>
  <Field label={T("f_nf_after")} help={T("f_nf_after_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" max="1000" value={draft.policy.not_found_block.after} disabled={!draft.policy.not_found_block.enabled}
      oninput={(e) => (draft.policy.not_found_block.after = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)))} /><span>{T("unit_pages")}</span></div>
  </Field>
  <Field label={T("f_nf_window")} help={T("f_nf_window_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" max="1440" value={Math.round(draft.policy.not_found_block.window_secs / 60)} disabled={!draft.policy.not_found_block.enabled}
      oninput={(e) => (draft.policy.not_found_block.window_secs = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)) * 60)} /><span>{T("unit_minutes")}</span></div>
  </Field>
  <Field label={T("f_nf_block")} help={T("f_nf_block_help")}>
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" max="720" value={Math.round(draft.policy.not_found_block.block_secs / 3600)} disabled={!draft.policy.not_found_block.enabled}
      oninput={(e) => (draft.policy.not_found_block.block_secs = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)) * 3600)} /><span>{T("unit_hours")}</span></div>
  </Field>
  <div class="switchrow">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={draft.policy.trap.enabled} />
      <span class="track"></span>
      <span>{T("trap_auto")}</span>
    </label>
    <Help text={T("trap_auto_help")} />
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("countries_title")}</h2></div>
  <Field label={T("f_country_source")} help={T("f_country_source_help")}>
    <p class="src cfsrc" class:on={cf.seen}>{cf.seen ? T("cf_detected", { count: compact(cf.seen) }) : T("cf_not_detected")}</p>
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
        <button type="button" class="ks-btn small" disabled={dbBusy} onclick={() => download("country")}>{dbBusy ? T("db_downloading") : T("db_download")}</button>
        <a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a>
      </p>
      {#if dbNote && dbWhere === "country"}<p class="ks-note {dbError ? 'error' : 'good'}">{dbNote}</p>{/if}
      {#if cf.error}<p class="ks-note error">{cf.error}</p>{/if}
    {/if}
  </Field>
  {#if !cf.seen && !draft.client_ip.country_db && (draft.policy.block_countries.length || draft.policy.check_countries.length)}
    <p class="ks-note warn">{T("cc_no_source")}</p>
  {/if}
  <CountryPicker bind:block={draft.policy.block_countries} bind:check={draft.policy.check_countries} traffic={live?.country_traffic ?? []} home={live?.country_main ?? []} />

  <div class="autoc">
    <h3 class="autoh">{T("rg_title")} <Help text={T("rg_help")} /></h3>
    {#if !geo.city?.ranges && !(live?.region_day ?? []).length}
      <p class="ks-note warn">{T("rg_no_source")}
        <button type="button" class="ks-btn small" disabled={dbBusy} onclick={() => download("region")}>{dbBusy ? T("db_downloading") : T("db_download")}</button></p>
    {/if}
    {#if dbNote && dbWhere === "region"}<p class="ks-note {dbError ? 'error' : 'good'}">{dbNote}</p>{/if}
    <RegionPicker bind:block={draft.policy.block_regions} bind:check={draft.policy.check_regions} bind:allow={draft.policy.allow_regions} traffic={live?.region_day ?? []} />
  </div>

  <div class="autoc">
    <div class="switchrow cabswitch">
      <label class="ks-switch">
        <input type="checkbox" bind:checked={cab.enabled} />
        <span class="track"></span>
        <span>{T("cab_auto")}</span>
      </label>
      <Help text={T("cab_auto_help")} />
    </div>
    <Field label={T("f_cab_requests")} help={T("f_cab_requests_help")}>
      <div class="ks-inline"><input class="ks-input num" type="number" min="50" step="50" value={cab.requests} disabled={!cab.enabled}
        oninput={(e) => (cab.requests = Math.max(0, Math.round(Number(e.currentTarget.value) || 0)))} /><span>{T("unit_requests_day")}</span></div>
    </Field>
    <Field label={T("f_cab_exempt")} help={T("f_cab_exempt_help")}>
      <input class="ks-input" type="text" value={exemptText} placeholder="CA GB MX" aria-label={T("f_cab_exempt")} onchange={(e) => setExempt(e.currentTarget.value)} />
      {#if mainCountries.length}<p class="src">{T("cab_main", { list: mainCountries.join(", ") })}</p>{/if}
    </Field>
    {#if overLimit.length}
      <p class="src warnline">{cab.enabled ? T("cab_will_block") : T("cab_would_block", { n: compact(cab.requests) })}
        {#each overLimit as d (d.cc)}<span class="cpill" title={countryName(d.cc)}><span class="cflag" aria-hidden="true">{flag(d.cc)}</span> {d.cc} <span class="n">{compact(d.requests)}</span>
          <button type="button" class="ks-btn small" onclick={() => (cab.exempt = [...(cab.exempt ?? []), d.cc])}>{T("cab_exempt_btn")}</button></span>{/each}
      </p>
    {/if}
    {#if autoBlocked.length}
      <h3 class="autoh">{T("cab_blocked")}</h3>
      <div class="cpills">
        {#each autoBlocked as a (a.cc)}
          <span class="cpill blocked" title={countryName(a.cc) + " · " + T("cab_blocked_when", { n: compact(a.requests), date: new Date(a.created * 1000).toLocaleString() })}>
            <span class="cflag" aria-hidden="true">{flag(a.cc)}</span> {a.cc} <span class="n">{compact(a.requests)}</span>
            <button type="button" class="ks-btn small" disabled={cabBusy === a.cc} onclick={() => unblockCountry(a.cc)}>{T("unblock")}</button>
          </span>
        {/each}
      </div>
    {/if}
    {#if cabError}<p class="src err" role="alert">{cabError}</p>{/if}
  </div>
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

<AiKey />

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

<div class="ks-card alerts">
  <div class="ks-card-head"><h2>{T("al_title")}</h2><span class="ks-sub">{T("al_sub")}</span></div>
  <div class="switchrow alertswitch">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={draft.alerts.enabled} />
      <span class="track"></span>
      <span>{T("al_switch")}</span>
    </label>
    <Help text={T("al_help")} />
  </div>
  {#if draft.alerts.enabled}
    <Field label={T("al_to")} help={T("al_to_help")}>
      <Lines bind:value={draft.alerts.to} placeholder="it@library.example.org" label={T("al_to")} />
      <p class="dbline"><button type="button" class="ks-btn small" disabled={alBusy || !draft.alerts.to.length} onclick={testAlert}>{alBusy ? T("al_testing") : T("al_test")}</button></p>
      {#if alNote}<p class="ks-note {alError ? 'error' : 'good'}">{alNote}</p>{/if}
    </Field>
    <p class="ks-note" style="margin:12px 0 0">{T("al_note")}</p>
  {/if}
</div>

<style>
  .src { margin: 0 0 8px; font-size: 13px; color: var(--ks-muted); }
  .src.on { color: var(--ks-accent-ink); }
  .dbline { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 8px; }

  .modes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .modes.four { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  @media (max-width: 760px) { .modes, .modes.four { grid-template-columns: 1fr; } }
  .mode { display: grid; gap: 4px; padding: 14px 16px; border: 1px solid var(--ks-line-strong); border-radius: 10px; cursor: pointer; margin: 0; font-weight: 400; position: relative; }
  .mode input { position: absolute; opacity: 0; }
  .mode .t { font-weight: 650; font-size: 15px; }
  .mode .d { color: var(--ks-muted); font-size: 13px; }
  .mode.active { border-color: var(--ks-accent); background: var(--ks-accent-soft); box-shadow: inset 0 0 0 1px var(--ks-accent); }
  .mode:has(input:focus-visible) { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
  .autoc { margin-top: 16px; border-top: 1px solid var(--ks-line); padding-top: 4px; }
  .autoh { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--ks-muted); margin: 12px 0 6px; }
  .cpills { display: flex; flex-wrap: wrap; gap: 6px; }
  .cpill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 4px 3px 10px; border-radius: 999px; border: 1px solid var(--ks-line); font-size: 13px; margin: 2px 4px 2px 0; }
  .cpill.blocked { background: var(--ks-stop-soft); border-color: var(--ks-stop); color: var(--ks-stop); }
  .cflag { font-family: "KS Flags", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif; font-size: 15px; line-height: 1; }
  .cpill .n { font-size: 11px; opacity: .8; }
  .src.err { color: var(--ks-stop); }
  .profiles { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 760px) { .profiles { grid-template-columns: repeat(5, minmax(56px, 1fr)); } .profile .t { font-size: 11px; } }
  .profile { display: grid; justify-items: center; gap: 2px; padding: 10px 6px; border: 1px solid var(--ks-line-strong); border-radius: 10px; cursor: pointer; margin: 0; font-weight: 400; position: relative; text-align: center; }
  .profile input { position: absolute; opacity: 0; }
  .profile .num { font-weight: 700; font-size: 18px; }
  .profile .t { font-size: 13px; color: var(--ks-muted); }
  .profile.active { border-color: var(--ks-accent); background: var(--ks-accent-soft); box-shadow: inset 0 0 0 1px var(--ks-accent); }
  .profile.active .t { color: var(--ks-accent-ink); }
  .profile:has(input:focus-visible) { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
  .ptext { margin: 12px 0 0; font-size: 13px; color: var(--ks-muted); }
  .switchrow { display: flex; align-items: center; padding: 9px 0; border-top: 1px solid var(--ks-line); }
  .switchrow:first-of-type { border-top: 0; }
</style>
