<script>
  // Region bubbles, as "CC:Name". One tap: always check. Two: block.
  // Three: always let through (even when the country is blocked). Four: normal.
  import { T } from "./i18n.js";
  import { get } from "./api.js";
  import { flag, countryName } from "./countries.js";
  import { compact } from "./format.js";

  let { block = $bindable([]), check = $bindable([]), allow = $bindable([]), traffic = [] } = $props();

  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const has = (list, r) => list.some((x) => same(x, r));
  const stateOf = (r) => (has(block, r) ? "block" : has(check, r) ? "check" : has(allow, r) ? "allow" : "");
  function setState(r, s) {
    block = block.filter((x) => !same(x, r));
    check = check.filter((x) => !same(x, r));
    allow = allow.filter((x) => !same(x, r));
    if (s === "check") check = [...check, r];
    else if (s === "block") block = [...block, r];
    else if (s === "allow") allow = [...allow, r];
  }
  const NEXT = { "": "check", check: "block", block: "allow", allow: "" };
  const tap = (r) => setState(r, NEXT[stateOf(r)]);
  const parts = (r) => { const i = r.indexOf(":"); return [r.slice(0, i).toUpperCase(), r.slice(i + 1)]; };
  const stateText = (s) => (s === "block" ? T("rg_state_block") : s === "check" ? T("rg_state_check") : s === "allow" ? T("rg_state_allow") : T("cc_state_off"));
  const label = (r) => { const [cc, name] = parts(r); return `${name}, ${countryName(cc)}: ${stateText(stateOf(r))}`; };

  const seen = $derived(traffic.slice(0, 40));
  const seenKeys = $derived(new Set(seen.map((t) => t.region.toLowerCase())));
  const chosen = $derived([...block, ...check, ...allow].filter((r) => !seenKeys.has(r.toLowerCase())));

  // Adding a region by name.
  let cc = $state("");
  let names = $state([]);
  let pick = $state("");
  let loadNote = $state("");
  async function loadNames() {
    const c = cc.trim().toUpperCase();
    names = []; pick = ""; loadNote = "";
    if (!/^[A-Z]{2}$/.test(c)) return;
    try {
      const r = await get("/regions?cc=" + c);
      names = r.regions ?? [];
      if (!names.length) loadNote = T("rg_no_names");
    } catch (e) { loadNote = e.message; }
  }
  function add(s) {
    const c = cc.trim().toUpperCase();
    if (!pick || !/^[A-Z]{2}$/.test(c)) return;
    setState(`${c}:${pick}`, s);
    pick = "";
  }
</script>

<div class="picker">
  <p class="how">{T("rg_how")}</p>
  <div class="legend">
    <span class="bubble check">{T("rg_state_check")}</span>
    <span class="bubble block">{T("rg_state_block")}</span>
    <span class="bubble allow">{T("rg_state_allow")}</span>
  </div>
  {#if seen.length}
    <h3>{T("rg_seen")}</h3>
    <div class="bubbles">
      {#each seen as t (t.region)}
        {@const [c, name] = parts(t.region)}
        <button type="button" class="bubble {stateOf(t.region)}" aria-label={label(t.region) + ". " + T("cc_requests", { n: compact(t.requests) })} title={label(t.region) + "\n" + T("cc_requests", { n: compact(t.requests) })} onclick={() => tap(t.region)}>
          <span class="flag" aria-hidden="true">{flag(c)}</span><span class="code">{name}</span><span class="n">{compact(t.requests)}</span>
        </button>
      {/each}
    </div>
  {/if}
  {#if chosen.length}
    <h3>{T("cc_chosen")}</h3>
    <div class="bubbles">
      {#each chosen as r (r)}
        {@const [c, name] = parts(r)}
        <button type="button" class="bubble {stateOf(r)}" aria-label={label(r)} title={label(r)} onclick={() => tap(r)}>
          <span class="flag" aria-hidden="true">{flag(c)}</span><span class="code">{name}</span>
        </button>
      {/each}
    </div>
  {/if}
  <div class="addrow">
    <input class="ks-input cc" type="text" maxlength="2" placeholder="US" aria-label={T("rg_country")} bind:value={cc} onchange={loadNames} />
    <select class="ks-input" bind:value={pick} disabled={!names.length} aria-label={T("rg_region")}>
      <option value="">{names.length ? T("rg_choose") : T("rg_type_country")}</option>
      {#each names as n (n)}<option value={n}>{n}</option>{/each}
    </select>
    <button type="button" class="ks-btn small" disabled={!pick} onclick={() => add("check")}>{T("rg_state_check")}</button>
    <button type="button" class="ks-btn small" disabled={!pick} onclick={() => add("block")}>{T("rg_state_block")}</button>
    <button type="button" class="ks-btn small" disabled={!pick} onclick={() => add("allow")}>{T("rg_state_allow")}</button>
  </div>
  {#if loadNote}<p class="how">{loadNote}</p>{/if}
</div>

<style>
  .picker h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--ks-muted); margin: 14px 0 6px; }
  .how { margin: 8px 0; font-size: 13px; }
  .legend { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; }
  .legend .bubble { padding: 1px 8px; cursor: default; }
  .bubbles { display: flex; flex-wrap: wrap; gap: 6px; }
  .bubble { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--ks-line); background: var(--ks-bg); font: inherit; font-size: 13px; cursor: pointer; color: inherit; }
  .bubble:hover { border-color: var(--ks-muted); }
  .bubble:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: 1px; }
  .bubble.check { background: var(--ks-check-soft); border-color: #e0b44a; border-style: dashed; color: #6b4600; }
  .bubble.block { background: var(--ks-stop-soft); border-color: var(--ks-stop); color: var(--ks-stop); text-decoration: line-through; text-decoration-thickness: 1px; }
  .bubble.allow { background: var(--ks-accent-soft); border-color: var(--ks-accent); color: var(--ks-accent-ink); }
  .flag { font-family: "KS Flags", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif; font-size: 16px; line-height: 1; }
  .code { font-weight: 600; }
  .n { font-size: 11px; color: var(--ks-muted); }
  .bubble.block .n, .bubble.check .n, .bubble.allow .n { color: inherit; opacity: .8; }
  .addrow { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 12px; }
  .addrow .cc { width: 4.5em !important; flex: 0 0 auto; text-transform: uppercase; }
  .addrow select { width: auto !important; min-width: 200px; max-width: 280px; flex: 0 1 auto; }
</style>
