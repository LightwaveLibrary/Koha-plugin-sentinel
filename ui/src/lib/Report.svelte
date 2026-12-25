<script>
  import { T } from "./i18n.js";
  import { checkText } from "./checks.js";
  import { onMount } from "svelte";
  // What the safety check found, before settings go live.
  let { report, saving = false, saveAnyway, close } = $props();
  // It opens below a long page: bring it to whoever pressed the button.
  let box = $state();
  onMount(() => { box.scrollIntoView({ block: "center" }); box.focus({ preventScroll: true }); });
  const checks = $derived(report.checks ?? []);
  const stop = $derived(checks.some((c) => c.level === "stop"));
  const warn = $derived(checks.some((c) => c.level === "warn"));
  const MARK = { ok: "✓", warn: "!", stop: "✕" };
  const order = { stop: 0, warn: 1, ok: 2 };
  const sorted = $derived([...checks].sort((a, b) => order[a.level] - order[b.level]));
</script>

<div bind:this={box} tabindex="-1" class="report {stop ? 'stop' : warn ? 'warn' : 'ok'}" role="region" aria-label={T("sc_title")}>
  <h2>{T("sc_title")}</h2>
  <p>{stop ? T("sc_stop") : warn ? T("sc_warn") : T("sc_ok")}</p>
  <ul>
    {#each sorted as c (c.code + (c.args ?? []).join())}
      <li class={c.level}><span class="mark" aria-hidden="true">{MARK[c.level]}</span><span>{checkText(c)}</span></li>
    {/each}
  </ul>
  <div class="ks-inline">
    {#if report.ask && !stop}
      <span class="ask">{T("sc_ask")}</span>
      <button type="button" class="ks-btn" onclick={close}>{T("sc_back")}</button>
      <button type="button" class="ks-btn primary" disabled={saving} onclick={saveAnyway}>{T("sc_anyway")}</button>
    {:else}
      <button type="button" class="ks-btn small" onclick={close}>{T("sc_back")}</button>
    {/if}
  </div>
</div>

<style>
  .report { margin-top: 18px; padding: 14px 18px; border: 1px solid var(--ks-line-strong); border-left: 4px solid var(--ks-accent); border-radius: 10px; background: var(--ks-surface); }
  .report.warn { border-left-color: var(--ks-check); }
  .report.stop { border-left-color: var(--ks-stop); }
  .report:focus { outline: none; }
  h2 { font-size: 15px; margin: 0 0 4px; }
  p { margin: 0 0 8px; font-size: 14px; }
  ul { list-style: none; margin: 0 0 12px; padding: 0; display: grid; gap: 6px; }
  li { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 8px; font-size: 14px; overflow-wrap: anywhere; }
  .mark { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; font-size: 12px; font-weight: 700; color: #fff; background: var(--ks-accent); }
  li.warn .mark { background: var(--ks-check); }
  li.stop .mark { background: var(--ks-stop); }
  .ask { font-weight: 600; font-size: 14px; }
</style>
