<script>
  // A textarea bound to an array of strings, one entry per line.
  let { value = $bindable([]), placeholder = "", rows = 3, label, onchange } = $props();
  let text = $state((value ?? []).join("\n"));
  let last = JSON.stringify(value ?? []);
  $effect(() => {
    const now = JSON.stringify(value ?? []);
    if (now !== last) { last = now; text = (value ?? []).join("\n"); }
  });
  function oninput(e) {
    text = e.currentTarget.value;
    const list = text.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    last = JSON.stringify(list);
    value = list;
    onchange?.(list);
  }
</script>

<textarea class="ks-textarea" {rows} {placeholder} aria-label={label} spellcheck="false" value={text} {oninput}></textarea>
