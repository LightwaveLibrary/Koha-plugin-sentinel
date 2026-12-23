<script>
  // Trusted applications: uptime monitors and other services that call the
  // catalog from known addresses. They skip every check and limit, and the
  // Live feed names them. Built-in services download their own lists.
  import Help from "./Help.svelte";
  import Lines from "./Lines.svelte";
  import { get, post } from "./api.js";
  import { T } from "./i18n.js";

  let { draft = $bindable() } = $props();

  let services = $state([]);
  let loadError = $state("");
  let busy = $state("");
  let notes = $state({});   // per service id: { text, error }

  const apps = $derived(draft.policy.apps ?? []);
  const own = $derived(apps.filter((a) => !a.preset));
  const entry = (id) => apps.find((a) => a.preset === id);

  $effect(() => {
    get("/apps/services").then((r) => (services = r.services ?? [])).catch((e) => (loadError = e.message));
  });

  async function download(s) {
    busy = s.id;
    notes = { ...notes, [s.id]: null };
    try {
      const r = await post("/apps/fetch", { id: s.id });
      return r;
    } catch (e) {
      notes = { ...notes, [s.id]: { text: e.message, error: true } };
      return null;
    } finally {
      busy = "";
    }
  }

  function put(s, fields) {
    const list = draft.policy.apps ?? [];
    const i = list.findIndex((a) => a.preset === s.id);
    if (i >= 0) list[i] = { ...list[i], ...fields };
    else list.push({ name: s.name, preset: s.id, enabled: true, cidrs: [], updated: "", ...fields });
    draft.policy.apps = list;
  }

  async function toggle(s, input) {
    await turn(s, input.checked);
    input.checked = !!entry(s.id)?.enabled;   // a failed download leaves it off
  }

  async function turn(s, on) {
    const e = entry(s.id);
    if (!on) { if (e) put(s, { enabled: false }); return; }
    if (s.kind === "own") { put(s, { enabled: true }); return; }
    if (e?.cidrs?.length) { put(s, { enabled: true }); return; }
    if (s.addresses?.length) { put(s, { enabled: true, cidrs: [...s.addresses] }); return; }
    const r = await download(s);
    if (r) {
      put(s, { enabled: true, cidrs: r.addresses, updated: r.updated });
      notes = { ...notes, [s.id]: { text: T("apps_downloaded", { count: r.addresses.length }) } };
    }
  }

  async function refresh(s) {
    const r = await download(s);
    if (r) {
      put(s, { cidrs: r.addresses, updated: r.updated });
      notes = { ...notes, [s.id]: { text: T("apps_downloaded", { count: r.addresses.length }) } };
    }
  }

  // A service on the library's own server: its address, from the logs. Anyone
  // can send its name, so the addresses are offered, never added by themselves.
  let found = $state({});   // per service id: addresses, once looked for
  async function find(s) {
    busy = s.id;
    notes = { ...notes, [s.id]: null };
    try {
      const r = await get("/logs?limit=200&text=" + encodeURIComponent(s.agent + "/"));
      const seen = (r.result?.events ?? []).filter((ev) => (ev.user_agent ?? "").startsWith(s.agent + "/")).map((ev) => ev.ip);
      found = { ...found, [s.id]: [...new Set(seen)].slice(0, 10) };
    } catch (e) {
      notes = { ...notes, [s.id]: { text: e.message, error: true } };
    } finally {
      busy = "";
    }
  }
  const pickAddress = (s, ip) => put(s, { cidrs: [...new Set([...(entry(s.id)?.cidrs ?? []), ip])] });

  function addOwn() {
    draft.policy.apps = [...(draft.policy.apps ?? []), { name: "", preset: "", enabled: true, cidrs: [], updated: "" }];
  }
  function removeOwn(app) {
    draft.policy.apps = (draft.policy.apps ?? []).filter((a) => a !== app);
  }
</script>

{#snippet row(s)}
  {@const e = entry(s.id)}
  <div class="svc">
    <label class="ks-switch">
      <input type="checkbox" checked={!!e?.enabled} disabled={busy === s.id} onchange={(ev) => toggle(s, ev.currentTarget)} />
      <span class="track"></span>
      <span class="name">{s.name}</span>
    </label>
    <span class="meta">
      {#if s.kind === "own"}{T("apps_self", { name: s.name })}
      {:else if busy === s.id}{T("apps_downloading")}
      {:else if e?.cidrs?.length}{e.updated ? T("apps_count_updated", { count: e.cidrs.length, date: e.updated }) : T("apps_count_builtin", { count: e.cidrs.length })}
      {:else if s.addresses?.length}{T("apps_has_builtin", { count: s.addresses.length })}
      {:else}{T("apps_needs_download")}{/if}
    </span>
    <span class="acts">
      {#if e && s.kind === "monitor"}<button type="button" class="ks-btn small" disabled={busy === s.id} onclick={() => refresh(s)}>{T("apps_update")}</button>{/if}
      {#if s.kind !== "own"}<a href={s.about} target="_blank" rel="noopener noreferrer">{T("apps_source")}</a>{/if}
    </span>
  </div>
  {#if notes[s.id]}<p class="ks-note {notes[s.id].error ? 'error' : 'good'}">{notes[s.id].text}</p>{/if}
  {#if s.kind === "own" && e?.enabled}
    <div class="own" data-id={s.id}>
      <Lines bind:value={() => e.cidrs, (v) => put(s, { cidrs: v })} rows={2} placeholder="192.0.2.10" label={T("apps_addresses", { name: s.name })} />
      {#if !e.cidrs.length}<p class="ks-note warn">{T("apps_self_empty", { name: s.name })}</p>{/if}
      <p><button type="button" class="ks-btn small" disabled={busy === s.id} onclick={() => find(s)}>{T("apps_self_find")}</button>
        {#each (found[s.id] ?? []).filter((ip) => !e.cidrs.includes(ip)) as ip (ip)}<button type="button" class="ks-btn small ks-mono" onclick={() => pickAddress(s, ip)}>+ {ip}</button> {/each}</p>
      {#if found[s.id]}<p class="ks-sub">{found[s.id].length ? T("apps_self_found") : T("apps_self_none", { name: s.name })}</p>{/if}
    </div>
  {/if}
{/snippet}

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("apps_title")} <Help text={T("apps_help")} /></h2><span class="ks-sub">{T("apps_sub")}</span></div>

  <h3>{T("apps_services")}</h3>
  {#if loadError}<p class="ks-note error">{loadError}</p>{/if}
  {#each services.filter((s) => s.kind !== "harvester") as s (s.id)}{@render row(s)}{/each}
  <p class="ks-sub nightly">{T("apps_nightly")}</p>

  <h3>{T("apps_harvesters")}</h3>
  {#each services.filter((s) => s.kind === "harvester") as s (s.id)}{@render row(s)}{/each}
  <p class="ks-sub nightly">{T("apps_harvesters_note")}</p>

  <h3>{T("apps_own")} <Help text={T("apps_own_help")} /></h3>
  {#each own as app, i (app)}
    <div class="own">
      <div class="ownhead">
        <input class="ks-input" type="text" maxlength="60" placeholder={T("apps_name_ph")} aria-label={T("apps_name")} bind:value={app.name} />
        <label class="ks-switch">
          <input type="checkbox" bind:checked={app.enabled} />
          <span class="track"></span>
          <span>{T("apps_on")}</span>
        </label>
        <button type="button" class="ks-btn small danger" onclick={() => removeOwn(app)}>{T("apps_remove")}</button>
      </div>
      <Lines bind:value={app.cidrs} placeholder="192.0.2.10" label={T("apps_addresses", { name: app.name || "#" + (i + 1) })} />
      <p class="ks-sub">{T("one_per_line")}</p>
    </div>
  {/each}
  <p><button type="button" class="ks-btn" onclick={addOwn}>{T("apps_add")}</button></p>
</div>

<style>
  h3 { font-size: 14px; margin: 14px 0 6px; display: flex; align-items: center; gap: 6px; }
  .svc { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--ks-line); flex-wrap: wrap; }
  .svc .name { font-weight: 600; min-width: 110px; }
  .meta { color: var(--ks-muted); font-size: 13px; flex: 1; }
  .acts { display: flex; gap: 10px; align-items: center; font-size: 13px; }
  .nightly { margin: 6px 0 4px; }
  .own { border: 1px solid var(--ks-line); border-radius: 8px; padding: 10px; margin: 8px 0; }
  .ownhead { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; flex-wrap: wrap; }
  .ownhead .ks-input { flex: 1; min-width: 180px; }
</style>
