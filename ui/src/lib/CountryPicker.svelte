<script>
  // Country bubbles. One tap: always check. Two: block. Three: back to normal.
  import { T } from "./i18n.js";
  import { CODES, flag, countryName, useFlagFont } from "./countries.js";
  import { compact } from "./format.js";

  let { block = $bindable([]), check = $bindable([]), traffic = [], home = [] } = $props();
  // Where most readers come from (the gatekeeper's answer, or the busiest
  // country seen today). It can be checked but never blocked here.
  const homes = $derived(home.length ? home : traffic.slice(0, 1).map((t) => t.cc));
  const isHome = (cc) => homes.includes(cc);
  useFlagFont();

  let query = $state("");
  let showAll = $state(false);
  const stateOf = (cc) => (block.includes(cc) ? "block" : check.includes(cc) ? "check" : "");
  function tap(cc) {
    const s = stateOf(cc);
    block = block.filter((c) => c !== cc);
    check = check.filter((c) => c !== cc);
    if (s === "") check = [...check, cc];
    else if (s === "check" && !isHome(cc)) block = [...block, cc];
  }
  // Work in reverse: set every country at once, then tap the ones to spare.
  function setAll(state) {
    block = state === "block" ? CODES.filter((c) => !isHome(c)) : [];
    check = state === "check" ? [...CODES] : [];
  }
  const seen = $derived(traffic.filter((t) => CODES.includes(t.cc)));
  const seenCodes = $derived(new Set(seen.map((t) => t.cc)));
  const chosen = $derived([...block, ...check].filter((c) => !seenCodes.has(c)));
  const q = $derived(query.trim().toLowerCase());
  const all = $derived(CODES.filter((cc) => !q || cc.toLowerCase() === q || countryName(cc).toLowerCase().includes(q)));
  const label = (cc) => {
    const s = stateOf(cc);
    return `${countryName(cc)} (${cc}): ${s === "block" ? T("cc_state_block") : s === "check" ? T("cc_state_check") : T("cc_state_off")}` + (isHome(cc) ? `. ${T("cc_home_never_block")}` : "");
  };
</script>

<div class="picker">
  <p class="how">{T("cc_how")}</p>
  <div class="legend">
    <span class="bubble"><span class="code">AA</span></span>{T("cc_state_off")}
    <span class="bubble check"><span class="code">AA</span></span>{T("cc_state_check")}
    <span class="bubble block"><span class="code">AA</span></span>{T("cc_state_block")}
  </div>

  {#if seen.length}
    <h3>{T("cc_seen")}</h3>
    <div class="bubbles">
      {#each seen as t (t.cc)}
        <button type="button" class="bubble {stateOf(t.cc)}" aria-label={label(t.cc) + ". " + T("cc_requests", { n: compact(t.requests) })} title={label(t.cc) + "\n" + T("cc_requests", { n: compact(t.requests) })} onclick={() => tap(t.cc)}>
          <span class="flag" aria-hidden="true">{flag(t.cc)}</span><span class="code">{t.cc}</span><span class="n">{compact(t.requests)}</span>
        </button>
      {/each}
    </div>
  {/if}
  {#if chosen.length}
    <h3>{T("cc_chosen")}</h3>
    <div class="bubbles">
      {#each chosen as cc (cc)}
        <button type="button" class="bubble {stateOf(cc)}" aria-label={label(cc)} title={label(cc)} onclick={() => tap(cc)}>
          <span class="flag" aria-hidden="true">{flag(cc)}</span><span class="code">{cc}</span>
        </button>
      {/each}
    </div>
  {/if}

  <div class="setall" role="group" aria-label={T("cc_set_all")}>
    <span>{T("cc_set_all")}</span>
    <button type="button" class="ks-btn small" onclick={() => setAll("check")}>{T("cc_all_check")}</button>
    <button type="button" class="ks-btn small" onclick={() => setAll("block")}>{T("cc_all_block")}</button>
    <button type="button" class="ks-btn small" disabled={!block.length && !check.length} onclick={() => setAll("")}>{T("cc_all_clear")}</button>
  </div>
  <p class="ks-sub setall-note">{homes.length ? T("cc_set_all_home", { list: homes.join(", ") }) : T("cc_set_all_note")}</p>

  <div class="allhead">
    <button type="button" class="ks-btn small" aria-expanded={showAll} onclick={() => (showAll = !showAll)}>{showAll ? T("cc_hide_all") : T("cc_show_all")}</button>
    {#if showAll}<input class="ks-input" type="search" bind:value={query} placeholder={T("cc_search")} aria-label={T("cc_search")} />{/if}
  </div>
  {#if showAll}
    <div class="bubbles all">
      {#each all as cc (cc)}
        <button type="button" class="bubble {stateOf(cc)}" aria-label={label(cc)} title={label(cc)} onclick={() => tap(cc)}>
          <span class="flag" aria-hidden="true">{flag(cc)}</span><span class="code">{cc}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .picker h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--ks-muted); margin: 14px 0 6px; }
  .how { margin: 0 0 8px; font-size: 13px; }
  .legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 12px; color: var(--ks-muted); }
  .legend .bubble { padding: 1px 6px; margin-left: 6px; cursor: default; }
  .bubbles { display: flex; flex-wrap: wrap; gap: 6px; }
  .bubbles.all { max-height: 260px; overflow-y: auto; padding: 2px; }
  .bubble { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--ks-line); background: var(--ks-bg); font: inherit; font-size: 13px; cursor: pointer; color: inherit; }
  .bubble:hover { border-color: var(--ks-muted); }
  .bubble:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: 1px; }
  .bubble.check { background: var(--ks-check-soft); border-color: #e0b44a; border-style: dashed; color: #6b4600; }
  .bubble.block { background: var(--ks-stop-soft); border-color: var(--ks-stop); color: var(--ks-stop); text-decoration: line-through; text-decoration-thickness: 1px; }
  .flag { font-family: "KS Flags", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif; font-size: 16px; line-height: 1; }
  .code { font-weight: 600; font-variant-numeric: tabular-nums; }
  .n { font-size: 11px; color: var(--ks-muted); }
  .bubble.block .n, .bubble.check .n { color: inherit; opacity: .8; }
  .setall { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 14px 0 4px; font-size: 13px; }
  .setall-note { margin: 0; font-size: 12px; }
  .allhead { display: flex; gap: 8px; align-items: center; margin: 14px 0 8px; flex-wrap: wrap; }
  .allhead .ks-input { max-width: 240px; }
</style>
