# Koha Sentinel

Bot protection for Koha OPACs: rate limiting and a one-time browser check
(proof of work) for searches and record pages, with a live view of what is
being let through and what is being stopped.

It protects the origin server itself, so it works the same whether a site is
proxied through Cloudflare ("orange cloud") or served directly ("gray cloud").
SIP2 and other non-HTTP services are never touched.

## Parts

| Folder | What it is |
|--------|------------|
| `gatekeeper/` | Rust service that sits between Apache and one Koha instance's Plack socket. One process per protected instance; other instances on the same server are untouched. |
| `pow-wasm/` | The proof-of-work solver, compiled to WebAssembly and embedded in the gatekeeper. |
| `tests/e2e/` | End-to-end test: mock Koha, real gatekeeper, simulated readers and crawlers. |
| `tests/bench/` | Latency/throughput check. |
| *(coming)* Koha plugin | Settings, setup, updates and the live "Run tool" dashboard (Svelte). |

## Build and test

```sh
# WebAssembly solver (output is committed at gatekeeper/assets/pow.wasm)
rustup target add wasm32-unknown-unknown
cargo build -p sentinel-pow --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/sentinel_pow.wasm gatekeeper/assets/pow.wasm

cargo test                      # unit tests
cargo build -p koha-sentinel    # gatekeeper
python3 tests/e2e/run.py        # end-to-end (needs python3 and node)
```

## Running by hand

```sh
koha-sentinel default-config --instance library > sentinel.json
koha-sentinel check --config sentinel.json
koha-sentinel run --config sentinel.json
```

Normally the Koha plugin does all of this for you.

## Licence

GPL-3.0-or-later. See `PROVENANCE.md` for what was learned from other projects.
