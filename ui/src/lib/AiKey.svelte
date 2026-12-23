<script>
  // The OpenAI key behind "Ai Log Analysis". It has its own button because it
  // is stored apart from the settings, and it is never sent back to the page.
  import { get, post } from "./api.js";
  import { T } from "./i18n.js";
  import Field from "./Field.svelte";

  let isSet = $state(false), key = $state(""), busy = $state(false), note = $state(""), bad = $state(false);
  get("/ai").then((r) => (isSet = !!r.key_set)).catch(() => {});

  async function store(value) {
    busy = true; note = ""; bad = false;
    try {
      isSet = !!(await post("/ai/key", { key: value })).key_set;
      key = "";
      note = isSet ? T("ai_key_saved") : T("ai_key_removed");
    } catch (e) { note = e.message; bad = true; } finally { busy = false; }
  }
</script>

<div class="ks-card aikey">
  <div class="ks-card-head"><h2>{T("ai_title")}</h2><span class="ks-sub">{T("ai_sub")}</span></div>
  <Field label={T("f_ai_key")} help={T("f_ai_key_help")}>
    <form class="ks-inline" onsubmit={(e) => { e.preventDefault(); if (key.trim()) store(key.trim()); }}>
      <input class="ks-input" type="password" autocomplete="new-password" spellcheck="false" aria-label={T("f_ai_key")} placeholder={isSet ? "••••••••••••••••••••••••" : "sk-…"} bind:value={key} />
      <button type="submit" class="ks-btn primary" disabled={busy || !key.trim()}>{busy ? T("saving") : T("ai_key_save")}</button>
      {#if isSet}<button type="button" class="ks-btn danger" disabled={busy} onclick={() => store("")}>{T("ai_key_remove")}</button>{/if}
    </form>
    {#if note}<p class="ks-note {bad ? 'error' : 'good'}" style="margin-top:8px" role="status">{note}</p>{/if}
    <p class="sent">{T("ai_sent")}</p>
  </Field>
</div>

<style>
  .sent { margin-top: 12px !important; font-size: 13px; color: var(--ks-muted); max-width: 640px; }
</style>
