// Koha Sentinel proof-of-work worker. One per CPU core; each searches its
// own slice of the nonce space (nonce % count == index).
"use strict";
self.onmessage = async (e) => {
  const { module, prefix, bits, index, count } = e.data;
  try {
    const { exports: x } = await WebAssembly.instantiate(module, {});
    const bytes = new TextEncoder().encode(prefix);
    if (bytes.length > x.buf_len()) throw new Error("challenge too long");
    new Uint8Array(x.memory.buffer, x.buf(), bytes.length).set(bytes);
    const BATCH = 25000;
    let start = index;
    for (;;) {
      const found = x.solve(bytes.length, bits, start, count, BATCH);
      if (found >= 0) {
        self.postMessage({ nonce: String(found) });
        return;
      }
      start += count * BATCH;
      self.postMessage({ tried: BATCH });
    }
  } catch (err) {
    self.postMessage({ error: String(err && err.message || err) });
  }
};
