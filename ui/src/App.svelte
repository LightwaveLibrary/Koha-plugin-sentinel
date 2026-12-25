<script>
  import { onMount } from "svelte";
  import { get, post, putSettings, checkSettings, setBase } from "./lib/api.js";
  import Live from "./Live.svelte";
  import Settings from "./Settings.svelte";
  import Advanced from "./Advanced.svelte";
  import Setup from "./Setup.svelte";
  import Logs from "./Logs.svelte";
  import Staff from "./Staff.svelte";
  import Report from "./lib/Report.svelte";
  import { checkText, checkKey } from "./lib/checks.js";
  import { T } from "./lib/i18n.js";
  import { applySuggestions } from "./lib/ai.js";
  import { problems } from "./lib/validate.js";
  import mascot from "./assets/mascot.svg";

  let { view = "live", api, version = "", instance = "", guides = "" } = $props();
  setBase(api, instance);

  const TABS = [
    { id: "live", label: T("tab_live") },
    { id: "logs", label: T("tab_logs") },
    { id: "staff", label: T("tab_staff") },
    { id: "settings", label: T("tab_settings") },
    { id: "advanced", label: T("tab_advanced") },
    { id: "setup", label: T("tab_setup") },
  ];
  let tab = $state(TABS.some((t) => t.id === view) ? view : "live");

  // "View log detail" in the Live feed opens the Logs tab on one address.
  let logStart = $state(null);
  function openLogs(ip, action) { logStart = { ip, action }; tab = "logs"; window.scrollTo(0, 0); }
  $effect(() => { if (tab !== "logs") logStart = null; });

  // The last AI report, kept while the page is open so a look at Settings
  // doesn't lose it. It is stored nowhere else.
  let ai = $state({ report: null, busy: false, error: "" });
  let staffAi = $state({ report: null, busy: false, error: "" });
  function reviewSuggestions(list) { applySuggestions(draft, list); saveError = ""; savedNote = ""; tab = "settings"; window.scrollTo(0, 0); }

  // Fill in lists a gatekeeper older than this page does not send yet, so
  // every field has something to bind to (Svelte refuses to bind undefined).
  function withDefaults(s) {
    if (!s) return s;
    s.policy ??= {};
    s.client_ip ??= {};
    for (const k of ["apps", "allow_cidrs", "deny_cidrs", "block_countries", "check_countries", "block_regions", "check_regions", "allow_regions"]) s.policy[k] ??= [];
    s.policy.strictness ??= 3;
    s.policy.trap = { enabled: true, block_secs: 86400, ...(s.policy.trap ?? {}) };
    s.policy.cloud_check = { enabled: true, extra_asns: [], exempt_asns: [], ...(s.policy.cloud_check ?? {}) };
    s.policy.public_api = { enabled: false, ...(s.policy.public_api ?? {}) };
    s.policy.injection = { mode: "watch", ...(s.policy.injection ?? {}) };
    s.policy.known_bad = { mode: "off", ...(s.policy.known_bad ?? {}) };
    s.policy.probes = { mode: "off", ...(s.policy.probes ?? {}) };
    s.alerts = { enabled: false, to: [], ...(s.alerts ?? {}) };
    s.client_ip.trusted_proxies ??= [];
    s.policy.country_auto_block = { enabled: false, requests: 300, exempt: [], ...(s.policy.country_auto_block ?? {}) };
    s.policy.not_found_block = { enabled: true, after: 3, window_secs: 600, block_secs: 86400, ...(s.policy.not_found_block ?? {}) };
    return s;
  }
  let saved = $state(null);      // settings as stored in Koha
  let draft = $state(null);      // the copy being edited
  let loadError = $state("");
  let saveError = $state("");
  let saving = $state(false);
  let savedNote = $state("");
  let setup = $state(null);

  const dirty = $derived(saved !== null && JSON.stringify(saved) !== JSON.stringify(draft));

  async function loadSettings() {
    try {
      const data = await get("/settings");
      saved = withDefaults(data.settings);
      draft = structuredClone(withDefaults(data.settings));
      loadError = "";
    } catch (e) {
      loadError = e.message;
    }
  }

  // While the gatekeeper switches to a new version by itself, look again
  // until it is back (or, after a while, leave the buttons to a person).
  let setupTries = 0;
  async function loadSetup() {
    try { setup = await get("/setup"); } catch { return; /* the Setup tab shows its own error */ }
    if (!setup.updating) { setupTries = 0; return; }
    if (++setupTries > 8) { setup.updating = 0; setupTries = 0; return; }
    setTimeout(loadSetup, 2000);
  }

  // The safety check: nothing goes live before it passes. Warnings are asked
  // about once; what would lock people out can't be saved at all.
  let report = $state(null);
  let checking = $state(false);
  const accepted = new Set();
  $effect(() => { JSON.stringify(draft); report = null; });

  async function examine() {
    const next = $state.snapshot(draft);
    // The list is needed for a meaningful answer. If it can't be fetched the
    // check says so.
    if (next.policy.known_bad.mode !== "off" && setup?.status?.live && !setup.status.live.known_bad?.ready) {
      try { await post("/known-bad"); } catch { /* reported as a missing list */ }
    }
    return checkSettings(next);
  }

  async function runCheck() {
    checking = true; saveError = ""; savedNote = "";
    try { report = { ...(await examine()), ask: false }; }
    catch (e) { saveError = e.message; }
    finally { checking = false; }
  }

  async function save(anyway = false) {
    // Plain answers for the common mistakes, before anything is sent.
    const found = problems($state.snapshot(draft), { home: setup?.status?.live?.country_main ?? [] });
    if (found.length) {
      saveError = found.map((x) => T(x.key, { ...x.vars, field: x.vars.field ? T(x.vars.field) : "" })).join(" ");
      savedNote = "";
      return;
    }
    saving = true; saveError = ""; savedNote = "";
    try {
      const warnings = (r) => (r.checks ?? []).filter((c) => c.level === "warn");
      if (anyway) warnings(report ?? {}).forEach((c) => accepted.add(checkKey(c)));
      const found = await examine();
      const stop = (found.checks ?? []).find((c) => c.level === "stop");
      if (stop) { report = found; saveError = checkText(stop); return; }
      if (warnings(found).some((c) => !accepted.has(checkKey(c)))) { report = { ...found, ask: true }; return; }
      report = null;
      const data = await putSettings($state.snapshot(draft));
      saved = withDefaults(data.settings);
      draft = structuredClone(withDefaults(data.settings));
      savedNote = data.live ? T("saved_live") : T("saved_later");
      setTimeout(() => (savedNote = ""), 6000);
      loadSetup();
    } catch (e) {
      saveError = e.message;
    } finally {
      saving = false;
    }
  }

  function discard() { draft = structuredClone($state.snapshot(saved)); saveError = ""; }

  // Start over: the recommended settings, saved straight away, and every
  // block lifted. Waiting for a separate Save here once left a locked-out
  // catalog locked out.
  async function resetToRecommended() {
    try {
      const data = await get("/settings/defaults");
      const keepMode = draft?.server?.mode;
      draft = structuredClone(withDefaults(data.settings));
      if (keepMode) draft.server.mode = keepMode;
      if (saved?.alerts) draft.alerts = structuredClone($state.snapshot(saved.alerts));
      saveError = "";
    } catch (e) { saveError = e.message; return; }
    await save();
    if (saveError || report) return;
    try { await post("/start-over"); savedNote = T("start_over_done"); }
    catch { savedNote = T("start_over_saved_only"); }
    setTimeout(() => (savedNote = ""), 8000);
  }

  // One click from the Live tab: trust the relay everyone arrives through.
  async function trustProxy(ip) {
    const data = await get("/settings");
    const next = structuredClone(withDefaults(data.settings));
    next.client_ip.trusted_proxies = [...new Set([...(next.client_ip.trusted_proxies ?? []), ip])];
    const res = await putSettings(next);
    saved = withDefaults(res.settings);
    draft = structuredClone(withDefaults(res.settings));
  }

  // One click from the Live feed: add one address to "Always blocked", as a
  // single-address entry (/32, or /128 for IPv6). Returns the entry.
  async function alwaysBlock(ip) {
    const data = await get("/settings");
    const next = structuredClone(withDefaults(data.settings));
    const entry = ip + (ip.includes(":") ? "/128" : "/32");
    next.policy.deny_cidrs = [...new Set([...(next.policy.deny_cidrs ?? []), entry])];
    const res = await putSettings(next);
    saved = withDefaults(res.settings);
    draft = structuredClone(withDefaults(res.settings));
    return entry;
  }

  // One click from the Logs tab: block a country, or always check it.
  async function setCountry(cc, list) {
    const data = await get("/settings");
    const next = structuredClone(withDefaults(data.settings));
    const code = cc.toUpperCase();
    for (const k of ["block_countries", "check_countries"]) next.policy[k] = (next.policy[k] ?? []).filter((c) => c.toUpperCase() !== code);
    next.policy[list] = [...next.policy[list], code];
    const res = await putSettings(next);
    saved = withDefaults(res.settings);
    draft = structuredClone(withDefaults(res.settings));
  }

  onMount(() => { loadSettings(); loadSetup(); });

  const state_ = $derived.by(() => {
    const s = setup?.status;
    if (!s) return { tone: "idle", text: T("state_checking") };
    if (!s.installed_version) return { tone: "stop", text: T("state_not_installed") };
    if (!s.running) return { tone: "stop", text: T("state_not_running") };
    if (s.apache_enabled === 0) return { tone: "check", text: T("state_not_connected") };
    const mode = s.live?.mode;
    if (mode === "enforce") return { tone: "ok", text: T("state_protecting") };
    if (mode === "monitor") return { tone: "check", text: T("state_watching") };
    return { tone: "idle", text: T("state_off") };
  });

  function onKey(e) {
    const i = TABS.findIndex((t) => t.id === tab);
    if (e.key === "ArrowRight") tab = TABS[(i + 1) % TABS.length].id;
    else if (e.key === "ArrowLeft") tab = TABS[(i + TABS.length - 1) % TABS.length].id;
    else return;
    document.getElementById("ks-tab-" + tab)?.focus();
  }
</script>

<header class="top">
  <div class="brand">
    <img src={mascot} alt="" width="44" height="55" />
    <div>
      <h1>Koha Sentinel</h1>
      <p class="ks-sub">{instance ? T("subtitle", { instance }) : T("subtitle_any")}</p>
    </div>
  </div>
  <span class="ks-badge {state_.tone}">{state_.text}</span>
</header>

<div class="tabs" role="tablist" aria-label={T("tabs_label")} tabindex="-1" onkeydown={onKey}>
  {#each TABS as t (t.id)}
    <button type="button" role="tab" id="ks-tab-{t.id}" aria-selected={tab === t.id} tabindex={tab === t.id ? 0 : -1} class:active={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
  {/each}
</div>

{#if setup?.status?.live?.problem}
  <div class="ks-note error"><b>{T("sc_problem")}</b> {setup.status.live.problem}</div>
{/if}

<div role="tabpanel" aria-labelledby="ks-tab-{tab}">
  {#if tab === "live"}
    <Live {setup} goSetup={() => (tab = "setup")} {trustProxy} {alwaysBlock} {openLogs} />
  {:else if tab === "logs"}
    <Logs {setCountry} bind:ai review={draft ? reviewSuggestions : null} start={logStart} back={() => (tab = "live")} />
  {:else if tab === "staff"}
    <Staff bind:ai={staffAi} />
  {:else if tab === "setup"}
    <Setup bind:setup {version} {guides} reload={loadSetup} />
  {:else if loadError && setup?.status && !setup.status.installed_version}
    <div class="ks-note warn">{T("install_first")} <button type="button" class="ks-btn small primary" onclick={() => (tab = "setup")}>{T("open_setup")}</button></div>
  {:else if loadError}
    <div class="ks-note error">{loadError} <button type="button" class="ks-btn small" onclick={loadSettings}>{T("try_again")}</button></div>
  {:else if !draft}
    <div class="ks-empty">{T("loading_settings")}</div>
  {:else if tab === "settings"}
    <Settings bind:draft live={setup?.status?.live} refresh={loadSetup} />
  {:else}
    <Advanced bind:draft reset={resetToRecommended} {saved} {dirty} version={setup?.plugin_version ?? ""} />
  {/if}
</div>

{#if (tab === "settings" || tab === "advanced") && draft}
  {#if report}<Report {report} {saving} saveAnyway={() => save(true)} close={() => (report = null)} />{/if}
  <div class="savebar" class:dirty>
    <div class="msg" aria-live="polite">
      {#if saveError}<span class="err">{T("not_saved", { reason: saveError })}</span>
      {:else if savedNote}<span class="good">{savedNote}</span>
      {:else if dirty}{T("unsaved")}
      {:else}{T("all_saved")}{/if}
    </div>
    <button type="button" class="ks-btn" disabled={checking || saving} onclick={runCheck}>{checking ? T("sc_running") : T("sc_run")}</button>
    <button type="button" class="ks-btn" disabled={!dirty || saving} onclick={discard}>{T("discard")}</button>
    <button type="button" class="ks-btn primary" disabled={!dirty || saving} onclick={() => save()}>{saving ? T("saving") : T("save")}</button>
  </div>
{/if}

<style>
  .top { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; flex-wrap: wrap; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .top h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }
  .tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--ks-line-strong); margin-bottom: 18px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
  .tabs button {
    padding: 9px 16px; border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; background: none;
    font: 600 14px/1.3 inherit; color: var(--ks-muted); cursor: pointer; white-space: nowrap;
  }
  .tabs button:hover { color: var(--ks-ink); }
  .tabs button.active { color: var(--ks-accent-ink); border-bottom-color: var(--ks-accent); }
  .tabs button:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: -2px; border-radius: 4px; }
  .savebar {
    position: sticky; bottom: 0; z-index: 20; margin-top: 18px; display: flex; align-items: center; gap: 10px;
    padding: 12px 16px; background: var(--ks-surface); border: 1px solid var(--ks-line); border-radius: 10px;
  }
  @media (max-width: 760px) { .savebar { flex-wrap: wrap; } .savebar .msg { flex-basis: 100%; } }
  .savebar.dirty { border-color: var(--ks-accent); box-shadow: 0 -2px 14px rgba(20, 60, 50, 0.1); }
  .savebar .msg { flex: 1; color: var(--ks-muted); font-size: 13px; min-width: 0; }
  .savebar .err { color: var(--ks-stop); font-weight: 600; }
  .savebar .good { color: var(--ks-accent-ink); font-weight: 600; }
</style>
