<script>
  import { num, clock } from "./format.js";
  // Stacked columns: requests per 5 seconds over the last 5 minutes.
  // `series` is one point per second: { t, allow, pass, challenge, deny, throttle }.
  let { series = [] } = $props();

  const BUCKET = 5;
  const KEYS = [
    { key: "allowed", label: "Reached the catalog", color: "var(--ks-series-allowed)" },
    { key: "blocked", label: "Blocked or slowed", color: "var(--ks-series-blocked)" },
    { key: "check", label: "Shown the browser check", color: "var(--ks-series-check)" },
  ];

  const buckets = $derived.by(() => {
    const out = [];
    // Drop the still-filling newest second so the last column does not flicker.
    const pts = series.slice(0, -1);
    const start = pts.length % BUCKET;
    for (let i = start; i + BUCKET <= pts.length; i += BUCKET) {
      const b = { t: pts[i].t, allowed: 0, blocked: 0, check: 0 };
      for (let j = i; j < i + BUCKET; j++) {
        const p = pts[j];
        b.allowed += p.allow + p.pass;
        b.blocked += p.deny + p.throttle;
        b.check += p.challenge;
      }
      b.total = b.allowed + b.blocked + b.check;
      out.push(b);
    }
    return out;
  });

  let width = $state(800);
  const H = 190, PAD = { l: 44, r: 8, t: 10, b: 24 };
  const peak = $derived(Math.max(4, ...buckets.map((b) => b.total)));
  const ticks = $derived.by(() => {
    const raw = peak / 3;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) || raw;
    const out = [];
    for (let v = 0; v <= peak + step * 0.999; v += step) out.push(Math.round(v));
    return out;
  });
  const top = $derived(ticks[ticks.length - 1] || 1);
  const innerW = $derived(Math.max(100, width - PAD.l - PAD.r));
  const innerH = H - PAD.t - PAD.b;
  const slot = $derived(innerW / Math.max(1, buckets.length));
  const barW = $derived(Math.max(2, Math.min(14, slot - 2)));
  const y = (v) => PAD.t + innerH - (v / top) * innerH;

  // Segments bottom to top with a 2px surface gap between them; only the
  // topmost segment gets rounded corners.
  function segments(b) {
    const parts = KEYS.filter((k) => b[k.key] > 0);
    let base = 0;
    return parts.map((k, i) => {
      const y0 = y(base), y1 = y(base + b[k.key]);
      base += b[k.key];
      const gap = i < parts.length - 1 ? 2 : 0;
      const h = Math.max(1, y0 - y1 - gap);
      return { color: k.color, y: y0 - h, h, last: i === parts.length - 1 };
    });
  }
  function barPath(x, s) {
    const r = s.last ? Math.min(4, barW / 2, s.h) : 0;
    return `M${x},${s.y + s.h}V${s.y + r}Q${x},${s.y} ${x + r},${s.y}H${x + barW - r}Q${x + barW},${s.y} ${x + barW},${s.y + r}V${s.y + s.h}Z`;
  }

  let hover = $state(-1);
  const hb = $derived(hover >= 0 ? buckets[hover] : null);
  let showTable = $state(false);
  const total = $derived(buckets.reduce((a, b) => a + b.total, 0));
</script>

<div class="legend" aria-hidden="true">
  {#each KEYS as k (k.key)}<span><i style:background={k.color}></i>{k.label}</span>{/each}
  <span class="unit">requests per {BUCKET} seconds</span>
</div>

<div class="plot" bind:clientWidth={width}>
  {#if total === 0}
    <div class="quiet">No requests in the last five minutes.</div>
  {/if}
  <svg {width} height={H} role="img" aria-label="Requests over the last five minutes, by outcome. Use Show as table for the numbers.">
    {#each ticks as t (t)}
      <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} class="grid" class:base={t === 0} />
      <text x={PAD.l - 8} y={y(t) + 4} text-anchor="end" class="tick">{num(t)}</text>
    {/each}
    {#each buckets as b, i (b.t)}
      {@const x = PAD.l + i * slot + (slot - barW) / 2}
      {#each segments(b) as s}
        <path d={barPath(x, s)} fill={s.color} opacity={hover >= 0 && hover !== i ? 0.45 : 1} />
      {/each}
      <rect x={PAD.l + i * slot} y={PAD.t} width={slot} height={innerH} fill="transparent"
        onmouseenter={() => (hover = i)} onmouseleave={() => (hover = -1)} role="presentation" />
    {/each}
    <text x={PAD.l} y={H - 6} class="tick">5 minutes ago</text>
    <text x={width - PAD.r} y={H - 6} text-anchor="end" class="tick">now</text>
  </svg>
  {#if hb}
    <div class="tip" style:left="{Math.min(Math.max(PAD.l + hover * slot + slot / 2, 110), width - 110)}px">
      <strong>{clock(hb.t * 1000)}</strong>
      {#each KEYS as k (k.key)}
        <span><i style:background={k.color}></i>{k.label}<b>{num(hb[k.key])}</b></span>
      {/each}
    </div>
  {/if}
</div>

<button type="button" class="ks-btn link" onclick={() => (showTable = !showTable)} aria-expanded={showTable}>{showTable ? "Hide table" : "Show as table"}</button>
{#if showTable}
  <table class="ks-table" style="margin-top:8px">
    <thead><tr><th>Minute starting</th>{#each KEYS as k (k.key)}<th class="r">{k.label}</th>{/each}</tr></thead>
    <tbody>
      {#each Array.from({ length: Math.ceil(buckets.length / 12) }, (_, m) => buckets.slice(m * 12, m * 12 + 12)) as group}
        <tr>
          <td>{clock(group[0].t * 1000)}</td>
          {#each KEYS as k (k.key)}<td class="r">{num(group.reduce((a, b) => a + b[k.key], 0))}</td>{/each}
        </tr>
      {/each}
    </tbody>
  </table>
{/if}

<style>
  .legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--ks-ink); margin-bottom: 6px; }
  .legend span { display: inline-flex; align-items: center; gap: 6px; }
  .legend i, .tip i { width: 10px; height: 10px; border-radius: 3px; display: inline-block; flex: none; }
  .legend .unit { margin-left: auto; color: var(--ks-muted); }
  .plot { position: relative; }
  svg { display: block; }
  .grid { stroke: var(--ks-line); stroke-width: 1; }
  .grid.base { stroke: var(--ks-line-strong); }
  .tick { fill: var(--ks-muted); font-size: 11px; font-variant-numeric: tabular-nums; }
  .quiet { position: absolute; inset: 0 0 24px 44px; display: grid; place-items: center; color: var(--ks-muted); font-size: 13px; pointer-events: none; }
  .tip {
    position: absolute; top: 4px; transform: translateX(-50%); pointer-events: none; z-index: 5;
    background: var(--ks-surface); border: 1px solid var(--ks-line-strong); border-radius: 8px; padding: 8px 10px;
    font-size: 12.5px; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12); display: grid; gap: 3px; min-width: 200px;
  }
  .tip span { display: flex; align-items: center; gap: 6px; }
  .tip b { margin-left: auto; padding-left: 12px; font-variant-numeric: tabular-nums; }
</style>
