<script>
  import { T } from "./i18n.js";
  // The "?" bubble next to a field. Opens on hover, keyboard focus or tap.
  let { text, label = T("help_default") } = $props();
  let open = $state(false);
  let pinned = $state(false);
  const id = "ks-help-" + Math.random().toString(36).slice(2, 9);
</script>

<span class="help" onmouseenter={() => (open = true)} onmouseleave={() => (open = pinned)} role="presentation">
  <button
    type="button"
    class="q"
    aria-label={label}
    aria-expanded={open}
    aria-describedby={open ? id : undefined}
    onclick={() => { pinned = !pinned; open = pinned; }}
    onfocus={() => (open = true)}
    onblur={() => { pinned = false; open = false; }}
    onkeydown={(e) => { if (e.key === "Escape") { pinned = false; open = false; } }}
  >?</button>
  {#if open}
    <span class="bubble" role="tooltip" {id}>{text}</span>
  {/if}
</span>

<style>
  .help { position: relative; display: inline-flex; vertical-align: middle; margin-left: 6px; }
  .q {
    width: 18px; height: 18px; padding: 0; border-radius: 50%;
    border: 1px solid var(--ks-line-strong); background: var(--ks-surface); color: var(--ks-muted);
    font: 600 11px/1 inherit; cursor: help;
  }
  .q:hover, .q[aria-expanded="true"] { background: var(--ks-accent); border-color: var(--ks-accent); color: #fff; }
  .q:focus-visible { outline: 2px solid var(--ks-accent); outline-offset: 2px; }
  .bubble {
    position: absolute; z-index: 30; left: 50%; bottom: calc(100% + 8px); transform: translateX(-50%);
    width: max-content; max-width: 300px; padding: 10px 12px; border-radius: 8px;
    background: var(--ks-ink); color: #fff; font-size: 13px; font-weight: 400; line-height: 1.45; text-align: left;
    white-space: normal; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  }
  .bubble::after {
    content: ""; position: absolute; top: 100%; left: 50%; margin-left: -6px;
    border: 6px solid transparent; border-top-color: var(--ks-ink);
  }
</style>
