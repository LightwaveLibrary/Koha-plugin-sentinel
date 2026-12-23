<script>
  // Koha's own settings that matter with Sentinel in front of the catalog.
  // Read only: it explains, and can prepare a trusted application from the
  // addresses a Koha preference already lists.
  import { get } from "./api.js";
  import { T } from "./i18n.js";

  let { draft = $bindable() } = $props();
  let items = $state([]);

  $effect(() => {
    // Not shown until Koha has restarted with this version's routes.
    get("/koha-check").then((r) => (items = (r.items ?? []).filter((i) => TEXT[i.id]))).catch(() => (items = []));
  });

  const prefUrl = (name) => "/cgi-bin/koha/admin/preferences.pl?op=search&searchfield=" + encodeURIComponent(name);
  const APP_NAME = { ilsdi: T("kc_app_ilsdi"), selfcheck: T("kc_app_selfcheck") };
  const TEXT = {
    relay: ["kc_relay", (it) => T("kc_relay_text", { relays: (it.relays ?? []).join(", ") })],
    ilsdi: ["kc_ilsdi", () => T("kc_ilsdi_text")],
    ilsdi_open: ["kc_ilsdi_open", () => T("kc_ilsdi_open_text")],
    selfcheck: ["kc_selfcheck", () => T("kc_selfcheck_text")],
    oai: ["kc_oai", () => T("kc_oai_text")],
    reports: ["kc_reports", () => T("kc_reports_text")],
    rest: ["kc_rest", () => T("kc_rest_text")],
    rss: ["kc_rss", () => T("kc_rss_text")],
  };
  // Addresses no trusted application (that is switched on) or allow list names yet.
  const missing = (it) => {
    const have = new Set([...(draft.policy.allow_cidrs ?? []), ...(draft.policy.apps ?? []).filter((a) => a.enabled).flatMap((a) => a.cidrs ?? [])].map((x) => String(x).trim().toLowerCase()));
    return it.addresses.filter((a) => !have.has(a.toLowerCase()));
  };

  function trust(it) {
    const name = APP_NAME[it.id], add = missing(it), list = draft.policy.apps ?? [];
    const i = list.findIndex((a) => !a.preset && a.name.trim().toLowerCase() === name.toLowerCase());
    if (i >= 0) list[i] = { ...list[i], enabled: true, cidrs: [...new Set([...(list[i].cidrs ?? []).filter((x) => String(x).trim()), ...add])] };
    else list.push({ name, preset: "", enabled: true, cidrs: add, updated: "" });
    draft.policy.apps = [...list];
  }
</script>

{#if items.length}
  <div class="ks-card kc">
    <div class="ks-card-head"><h2>{T("kc_title")}</h2><span class="ks-sub">{T("kc_sub")}</span></div>
    {#each items as it (it.id)}
      {@const left = missing(it)}
      {@const done = it.id === "ilsdi" && it.addresses.length > 0 && !left.length && !it.other.length}
      <div class="item" data-id={it.id}>
        <h3><span class="ks-badge {done ? 'ok' : it.level === 'todo' ? 'check' : 'idle'}">{done ? T("kc_done") : it.level === "todo" ? T("kc_todo") : T("kc_info")}</span> {T(TEXT[it.id][0], { count: it.count ?? 0 })}</h3>
        <p>{TEXT[it.id][1](it)}</p>
        {#if it.addresses.length}
          {#if left.length}
            <p class="act"><button type="button" class="ks-btn small" onclick={() => trust(it)}>{T("kc_trust", { count: left.length })}</button> <span class="ks-sub">{left.join(", ")}</span></p>
          {:else}<p class="ks-sub">{T("kc_trusted")}</p>{/if}
        {/if}
        {#if it.other.length}<p class="ks-sub">{T("kc_other", { list: it.other.join(", ") })}</p>{/if}
        {#if it.prefs.length}<p class="ks-sub">{T("kc_prefs")} {#each it.prefs as p, i (p)}{i ? ", " : ""}<a href={prefUrl(p)} target="_blank" rel="noopener noreferrer">{p}</a>{/each}</p>{/if}
      </div>
    {/each}
  </div>
{/if}

<style>
  h3 { font-size: 14px; margin: 0 0 4px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .item { padding: 12px 0; border-top: 1px solid var(--ks-line); }
  .item p { margin: 4px 0; }
  .act { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .act .ks-sub { overflow-wrap: anywhere; }
</style>
