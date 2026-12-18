# Koha Sentinel

Bot protection for Koha OPACs: rate limiting and a one-time browser check
(proof of work) for searches and record pages, with a live view of what is
being let through and what is being stopped.

It protects the origin server itself, so it works the same whether a site is
proxied through Cloudflare ("orange cloud") or served directly ("gray cloud").
SIP2 and other non-HTTP services are never touched, and neither is the staff
interface.

## How it fits together

```
visitor ─▶ Apache (OPAC vhost of ONE instance) ─▶ gatekeeper ─▶ Koha Plack socket
                                                     ▲
                staff interface ─▶ Koha plugin ──────┘ (private admin socket)
```

* **Gatekeeper** (`gatekeeper/`, Rust): one small service per protected Koha
  instance. Rules, rate limits, the browser check, live counters.
* **Koha plugin** (`Koha/Plugin/Com/LightwaveLibrary/Sentinel*`): settings,
  setup, updates and the live dashboard. Ships the gatekeeper inside the
  `.kpz`, installs and updates it without root, and prints the few commands a
  server administrator pastes once.
* **Interface** (`ui/`, Svelte): built into the plugin folder.

Settings are stored in Koha's database and edited in the plugin. The `.kpz`
contains no configuration files.

## Installing

1. Upload `koha-plugin-sentinel-v<version>.kpz` under Koha's Plugins page
   (Plack must be enabled for the instance: `koha-plack --enable <instance>`).
2. Open the plugin, go to **Setup & updates**, and have a server administrator
   paste the commands shown there, once. They install a systemd service for
   this instance only and add one `Include` line to its OPAC virtual host,
   check Apache's configuration, and undo themselves if the check fails.
3. Sentinel starts in **Watch only**. Look at the **Live** tab, then switch to
   **Protect** under Settings.

Updating the plugin updates and restarts the gatekeeper by itself; the
previous version is kept for one-click rollback.

## Safety

* Settings that would lock ordinary readers out are refused when saved, with
  the reason (for example a rule that blocks every visitor, absurd limits, or
  a check too hard for phones). Every save is replayed against simulated
  readers on desktop and phone browsers before it is accepted.
* The staff interface never passes through Sentinel.
* **Emergency switch**, shown on the Setup page with the instance filled in:

  ```sh
  # Level 1: protection off at once, manual blocks cleared (no restart)
  sudo -u <instance>-koha /var/lib/koha/<instance>/sentinel/bin/current \
       emergency-off --config /var/lib/koha/<instance>/sentinel/sentinel.json

  # Level 2: take Sentinel out of Apache entirely
  sudo sed -i '/koha-sentinel-opac\.conf/d' /etc/apache2/sites-available/<instance>.conf \
    && sudo apachectl configtest && sudo systemctl reload apache2
  ```

## Building

```sh
rustup target add wasm32-unknown-unknown x86_64-unknown-linux-musl aarch64-unknown-linux-musl
scripts/build-kpz.sh          # -> dist/koha-plugin-sentinel-v<version>.kpz
```

## Tests

```sh
cargo test                                   # gatekeeper unit tests
python3 tests/e2e/run.py                     # gatekeeper end to end (python3, node)
prove tests/plugin/gatekeeper.t              # plugin <-> gatekeeper
tests/plugin/setup_commands.sh               # generated root commands, in a fake root
tests/ui/demo.sh && node ui/test/check.mjs   # interface in headless Chrome
node tests/bench/bench.mjs                   # latency (see file header)
```

`tests/ui/demo.sh` also gives a live local demo at http://127.0.0.1:8088/
with simulated traffic.

## Licence

GPL-3.0-or-later. See `PROVENANCE.md` for what was learned from other projects.
