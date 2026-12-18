<script>
  import Field from "./lib/Field.svelte";
  import Help from "./lib/Help.svelte";
  import Lines from "./lib/Lines.svelte";

  let { draft = $bindable() } = $props();

  const MODES = [
    { id: "monitor", title: "Watch only", text: "Records what would be stopped, but lets everyone through. Start here." },
    { id: "enforce", title: "Protect", text: "Crawlers are checked, slowed or blocked according to the settings below." },
    { id: "off", title: "Off", text: "Everything passes straight through. Nothing is recorded." },
  ];
  const LEVELS = [
    { bits: 14, label: "Light: instant on any device" },
    { bits: 16, label: "Normal: well under a second (recommended)" },
    { bits: 18, label: "Firm: about a second on a phone" },
    { bits: 20, label: "Heavy: a few seconds on a phone" },
  ];
  // Rules worth a switch on the simple page, in plain words.
  const SWITCHES = [
    { name: "catalog-check", label: "Browser check on searches and record pages" },
    { name: "ai-crawlers", label: "Block AI and data-harvesting crawlers" },
    { name: "verified-search-engines", label: "Let genuine Google, Bing and Apple index records" },
    { name: "scripted-clients", label: "Distrust scripts and scraping tools" },
    { name: "no-user-agent", label: "Distrust visitors that hide what they are" },
    { name: "facet-explosion", label: "Distrust searches that stack many filters" },
    { name: "deep-paging", label: "Distrust paging thousands of results deep" },
  ];

  const rule = (name) => draft.rules?.find((r) => r.name === name);
  const limit = (name) => draft.rate_limits?.find((l) => l.name === name);
  const perMinute = (l) => Math.round((l.requests / l.per_secs) * 60);
  function setPerMinute(l, v) {
    const n = Math.max(1, Math.round(Number(v) || 1));
    const ratio = l.burst && l.requests ? l.burst / l.requests : 0.5;
    l.requests = n; l.per_secs = 60; l.burst = Math.max(1, Math.round(n * ratio));
  }
  const days = $derived(Math.round((draft.challenge.cookie_ttl_secs / 86400) * 10) / 10);
  const customLevel = $derived(!LEVELS.some((l) => l.bits === draft.challenge.difficulty));
</script>

<div class="ks-card">
  <div class="ks-card-head"><h2>Protection</h2></div>
  <div class="modes" role="radiogroup" aria-label="Protection mode">
    {#each MODES as m (m.id)}
      <label class="mode" class:active={draft.server.mode === m.id}>
        <input type="radio" name="ks-mode" value={m.id} bind:group={draft.server.mode} />
        <span class="t">{m.title}</span>
        <span class="d">{m.text}</span>
      </label>
    {/each}
  </div>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Browser check</h2><span class="ks-sub">The one-time "Checking your browser" page</span></div>
  <Field label="Library name" help="Shown at the top of the check page so readers know they are in the right place.">
    <input class="ks-input" type="text" maxlength="80" bind:value={draft.challenge.brand} />
  </Field>
  <Field label="Logo address" help="Optional. The web address of a logo image to show on the check page, for example /opac-tmpl/bootstrap/images/logo.png. Leave empty for none.">
    <input class="ks-input" type="text" placeholder="None" bind:value={draft.challenge.logo_url} />
  </Field>
  <Field label="How hard the check is" help="The check makes the visitor's browser do a small calculation. Harder costs crawlers more for every page they take, but makes real readers wait longer the first time.">
    <select class="ks-select" value={draft.challenge.difficulty} onchange={(e) => (draft.challenge.difficulty = Number(e.currentTarget.value))}>
      {#each LEVELS as l (l.bits)}<option value={l.bits}>{l.label}</option>{/each}
      {#if customLevel}<option value={draft.challenge.difficulty}>Custom (level {draft.challenge.difficulty}, set in Advanced)</option>{/if}
    </select>
  </Field>
  <Field label="Remember readers for" help="After passing once, a reader is not checked again for this long on the same device and network.">
    <div class="ks-inline">
      <input class="ks-input num" type="number" min="0.1" max="365" step="0.5" value={days}
        onchange={(e) => (draft.challenge.cookie_ttl_secs = Math.max(600, Math.round(Number(e.currentTarget.value) * 86400)))} />
      <span>days</span>
    </div>
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>What to look for</h2></div>
  {#each SWITCHES as s (s.name)}
    {@const r = rule(s.name)}
    {#if r}
      <div class="switchrow">
        <label class="ks-switch">
          <input type="checkbox" bind:checked={r.enabled} />
          <span class="track"></span>
          <span>{s.label}</span>
        </label>
        <Help text={r.description || s.label} label={`About: ${s.label}`} />
      </div>
    {/if}
  {/each}
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Speed limits</h2><span class="ks-sub">Per visitor address. Readers who passed the check get a few times more.</span></div>
  {#if limit("search")}
    <Field label="Searches" help="How many catalog searches one address may run per minute before it is shown the browser check (or slowed down, if it already passed).">
      <div class="ks-inline"><input class="ks-input num" type="number" min="1" value={perMinute(limit("search"))} onchange={(e) => setPerMinute(limit("search"), e.currentTarget.value)} /><span>per minute</span></div>
    </Field>
  {/if}
  {#if limit("catalog")}
    <Field label="Record pages" help="How many record, list and export pages one address may open per minute before the browser check appears.">
      <div class="ks-inline"><input class="ks-input num" type="number" min="1" value={perMinute(limit("catalog"))} onchange={(e) => setPerMinute(limit("catalog"), e.currentTarget.value)} /><span>per minute</span></div>
    </Field>
  {/if}
  {#if limit("everything")}
    <Field label="All pages together" help="The overall ceiling for one address, counting every OPAC page. Going over it gets a 'too many requests' answer for a short while.">
      <div class="ks-inline"><input class="ks-input num" type="number" min="1" value={perMinute(limit("everything"))} onchange={(e) => setPerMinute(limit("everything"), e.currentTarget.value)} /><span>per minute</span></div>
    </Field>
  {/if}
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Networks</h2></div>
  <Field label="Always allowed" help="Addresses or networks that skip every check and limit: staff networks, self-checkout kiosks, discovery services you trust. One per line, such as 192.0.2.15 or 192.0.2.0/24." hint="One address or network per line.">
    <Lines bind:value={draft.policy.allow_cidrs} placeholder="192.0.2.0/24" label="Always allowed networks" />
  </Field>
  <Field label="Always blocked" help="Addresses or networks that are refused outright, before anything else runs. One per line." hint="One address or network per line.">
    <Lines bind:value={draft.policy.deny_cidrs} placeholder="203.0.113.0/24" label="Always blocked networks" />
  </Field>
</div>

<div class="ks-card">
  <div class="ks-card-head"><h2>Under-attack mode</h2></div>
  <div class="switchrow">
    <label class="ks-switch">
      <input type="checkbox" bind:checked={draft.adaptive.enabled} />
      <span class="track"></span>
      <span>Switch on automatically when searches spike</span>
    </label>
    <Help text="When the catalog is hit harder than the level below, every page needs a passed browser check and the check gets harder. It switches itself off again after things calm down." />
  </div>
  <Field label="Spike level" help="How many search and record-page requests per second, from all visitors together, count as an attack. A busy public catalog rarely goes above a few per second.">
    <div class="ks-inline"><input class="ks-input num" type="number" min="1" bind:value={draft.adaptive.hot_rps_threshold} disabled={!draft.adaptive.enabled} /><span>requests per second</span></div>
  </Field>
</div>

<style>
  .modes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  @media (max-width: 760px) { .modes { grid-template-columns: 1fr; } }
  .mode { display: grid; gap: 4px; padding: 14px 16px; border: 1px solid var(--ks-line-strong); border-radius: 10px; cursor: pointer; margin: 0; font-weight: 400; position: relative; }
  .mode input { position: absolute; opacity: 0; }
  .mode .t { font-weight: 650; font-size: 15px; }
  .mode .d { color: var(--ks-muted); font-size: 13px; }
  .mode.active { border-color: var(--ks-accent); background: var(--ks-accent-soft); box-shadow: inset 0 0 0 1px var(--ks-accent); }
  .mode:has(input:focus-visible) { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
  .switchrow { display: flex; align-items: center; padding: 9px 0; border-top: 1px solid var(--ks-line); }
  .switchrow:first-of-type { border-top: 0; }
</style>
