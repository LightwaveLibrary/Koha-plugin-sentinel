// Solves a challenge with the same wasm the browser uses.
import { readFileSync } from "node:fs";
const [wasmPath, challenge, bits] = process.argv.slice(2);
const { instance } = await WebAssembly.instantiate(readFileSync(wasmPath), {});
const x = instance.exports;
const bytes = new TextEncoder().encode(challenge + ":");
new Uint8Array(x.memory.buffer, x.buf(), bytes.length).set(bytes);
let start = 0;
for (;;) {
  const n = x.solve(bytes.length, Number(bits), start, 1, 50000);
  if (n >= 0) { console.log(String(n)); break; }
  start += 50000;
}
