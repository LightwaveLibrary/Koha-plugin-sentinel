<script>
  // Export this instance's rules and lists to a file, or bring another
  // instance's file into the settings being edited.
  import Help from "./Help.svelte";
  import { T } from "./i18n.js";
  import { SECTIONS, exportSettings, readExport, importInto } from "./transfer.js";

  let { draft = $bindable(), saved, version = "", dirty = false } = $props();

  const NAMES = Object.keys(SECTIONS);
  const LABELS = { rules: T("xf_rules"), places: T("xf_places"), networks: T("xf_networks") };
  const label = (n) => LABELS[n] ?? n;
  let out = $state(Object.fromEntries(NAMES.map((n) => [n, true])));
  let got = $state(null);        // a file that was read
  let take = $state({});
  let add = $state(true);
  let note = $state("");
  let error = $state("");

  function download() {
    const chosen = NAMES.filter((n) => out[n]);
    const data = exportSettings($state.snapshot(saved), { version, sections: chosen });
    const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sentinel-settings-${(saved.instance || "koha").replace(/[^A-Za-z0-9_-]/g, "")}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function choose(e) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    got = null; note = ""; error = "";
    if (!file) return;
    if (file.size > 2_000_000) { error = T("xf_err_not_export"); return; }
    try {
      got = readExport(await file.text(), { version });
      take = Object.fromEntries(got.sections.map((n) => [n, true]));
    } catch (err) {
      const ERRORS = { not_json: T("xf_err_not_json"), too_new: T("xf_err_too_new", { version: version || "?" }), empty: T("xf_err_empty") };
      error = ERRORS[err.message] ?? T("xf_err_not_export");
    }
  }

  function apply() {
    note = ""; error = "";
    try {
      // The file's contents live in reactive state; hand importInto a plain copy
      // (a reactive proxy can't be cloned, which once made this button do nothing).
      const plain = $state.snapshot(got);
      // Work on a copy, so a failure leaves the settings being edited as they were.
      draft = importInto(structuredClone($state.snapshot(draft)), plain, { sections: plain.sections.filter((n) => take[n]), add });
      note = T("xf_done");
      got = null;
    } catch (err) {
      error = T("xf_err_apply", { reason: err?.message ?? String(err) });
    }
  }

  const when = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString(); };
  const hasLists = $derived(got && got.sections.some((n) => n !== "rules" && take[n]));
</script>

<div class="ks-card">
  <div class="ks-card-head"><h2>{T("xf_title")} <Help text={T("xf_help")} /></h2></div>
  <div class="cols">
    <section>
      <h3>{T("xf_export")}</h3>
      {#each NAMES as n (n)}
        <label class="ks-check"><input type="checkbox" bind:checked={out[n]} /> {label(n)}</label>
      {/each}
      <p><button type="button" class="ks-btn" disabled={!NAMES.some((n) => out[n])} onclick={download}>{T("xf_export_btn")}</button></p>
      {#if dirty}<p class="ks-note warn">{T("xf_unsaved")}</p>{/if}
    </section>
    <section>
      <h3>{T("xf_import")}</h3>
      <label class="ks-btn filebtn">{T("xf_choose")}<input type="file" accept=".json,application/json" onchange={choose} /></label>
      {#if error}<p class="ks-note error">{error}</p>{/if}
      {#if got}
        <p class="from">{T("xf_from", { instance: got.from || "?", date: when(got.exported) })}</p>
        {#each got.sections as n (n)}
          <label class="ks-check"><input type="checkbox" bind:checked={take[n]} /> {label(n)}</label>
        {/each}
        {#if take.rules}<p class="ks-sub">{T("xf_rules_note")}</p>{/if}
        {#if hasLists}
          <div class="lists" role="radiogroup" aria-label={T("xf_lists")}>
            <label class="ks-check"><input type="radio" name="ks-xf-add" checked={add} onchange={() => (add = true)} /> {T("xf_add")}</label>
            <label class="ks-check"><input type="radio" name="ks-xf-add" checked={!add} onchange={() => (add = false)} /> {T("xf_replace")}</label>
          </div>
        {/if}
        <p><button type="button" class="ks-btn primary" disabled={!got.sections.some((n) => take[n])} onclick={apply}>{T("xf_apply")}</button></p>
      {/if}
      {#if note}<p class="ks-note good">{note}</p>{/if}
    </section>
  </div>
</div>

<style>
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  @media (max-width: 760px) { .cols { grid-template-columns: 1fr; } }
  h3 { font-size: 14px; margin: 0 0 8px; }
  .ks-check { display: flex; align-items: center; gap: 8px; margin: 4px 0; font-weight: 400; }
  .filebtn { position: relative; display: inline-block; cursor: pointer; }
  .filebtn input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; }
  .filebtn:has(input:focus-visible) { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
  .from { margin: 10px 0 4px; color: var(--ks-muted); font-size: 13px; }
  .lists { margin: 8px 0; padding: 8px 10px; border: 1px solid var(--ks-line); border-radius: 8px; }
</style>
