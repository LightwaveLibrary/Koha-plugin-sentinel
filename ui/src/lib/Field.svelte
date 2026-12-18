<script>
  import Help from "./Help.svelte";
  import { T } from "./i18n.js";
  // A labelled form row: label, "?" bubble, the control, optional hint.
  let { label, help, hint = "", children, wide = false } = $props();
</script>

<div class="field" class:wide>
  <div class="label">
    <span>{label}</span>
    {#if help}<Help text={help} label={T("about", { label })} />{/if}
  </div>
  <div class="control">
    {@render children()}
    {#if hint}<p class="hint">{hint}</p>{/if}
  </div>
</div>

<style>
  .field { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 8px 20px; padding: 14px 0; border-top: 1px solid var(--ks-line); align-items: start; }
  .field:first-child { border-top: 0; }
  .label { font-weight: 600; padding-top: 6px; display: flex; align-items: center; }
  .control { min-width: 0; }
  .hint { margin: 6px 0 0; color: var(--ks-muted); font-size: 13px; }
  @media (max-width: 760px) { .field { grid-template-columns: 1fr; } .label { padding-top: 0; } }
</style>
