<div align="center">

<img src="art/sentinel-mascot.svg" alt="The Koha Sentinel hedgehog" width="170">

# Koha Sentinel

**Keeps crawlers off your Koha OPAC, without getting in your readers' way.**

![Koha 26.11](https://img.shields.io/badge/Koha-26.11-2e7d5b?style=flat-square)
![Version](https://img.shields.io/badge/version-0.1.9-1f6feb?style=flat-square)
![Gatekeeper in Rust](https://img.shields.io/badge/gatekeeper-Rust-b7410e?style=flat-square&logo=rust&logoColor=white)
![Dashboard in Svelte](https://img.shields.io/badge/dashboard-Svelte-ff3e00?style=flat-square&logo=svelte&logoColor=white)
![x86_64 and arm64](https://img.shields.io/badge/servers-x86__64%20%7C%20arm64-6e40c9?style=flat-square&logo=linux&logoColor=white)
![Languages](https://img.shields.io/badge/languages-en%20%C2%B7%20es%20%C2%B7%20fr%20%C2%B7%20cy%20%C2%B7%20gd%20%C2%B7%20ga-0a7ea4?style=flat-square)
![Licence GPL-3.0](https://img.shields.io/badge/licence-GPL--3.0-555?style=flat-square)

</div>

---

AI scrapers and search-hungry bots can flatten a Koha catalogue: thousands of
faceted searches a minute, deep paging, record after record. **Koha Sentinel**
puts a small, fast gatekeeper in front of the OPAC that rate-limits and shows a
one-time **browser check** (a short proof of work) before searches and record
pages, and a **live dashboard** inside Koha so you can see exactly what is being
stopped and what gets through.

> [!TIP]
> It protects the server itself, so it works the same whether your site sits
> behind Cloudflare's orange cloud or is served directly. SIP2 and other
> non-web services are never touched, and **the staff interface never goes
> through Sentinel**.

<p align="center">
  <img src="docs/screenshots/live.png" alt="The Live tab: stopped before Koha, what reached Koha, spread-out crawlers" width="900">
</p>

## ✨ What you get

| | |
|---|---|
| 🛡️ **Browser check** | Searches and record pages need a quick one-time check that a real browser solves on its own. Bots that can't run it never reach Koha. |
| 🚦 **Rate limits** | Per address and per network, with a softer path for readers who already passed the check. IPv6 is counted per /64, so a bot can't dodge a limit by hopping addresses. |
| 🗺️ **Countries** | Tap a country's bubble to **always check** it (real people pass, crawlers don't) or **block** it. The country comes from Cloudflare, found by itself, or from an optional offline database on your own server. |
| 🔥 **Under-attack mode** | Switches on by itself when searches spike, or by hand. Every page then needs the check, and it stays on across restarts until you turn it off. |
| 📊 **Live tab** | *Stopped before Koha*, *What reached Koha* and why, top offenders, rules at work, and a real-time feed. |
| 🕸️ **Spread-out crawler groups** | Bots that rent residential proxies (one hit per address) are grouped by browser fingerprint and shown as one attack. |
| 🔎 **Logs tab** | Search by time, address or network, outcome, page, country and text. Timeline, top lists to click into, block from the results, CSV export. |
| 🗂️ **Small on disk** | History is kept for **5 days** under a **100 MB** cap by default, trimmed automatically. Both can be changed. |
| 🔁 **Real visitor addresses** | Finds a VPN relay or load balancer in front of Koha by itself and uses the real addresses it passes on. Never trusts a public address this way. |
| 🦔 **Login banner** | The staff login page shows that the catalogue is protected, with our hedgehog, while the gatekeeper runs. |
| 🌍 **Six languages** | English, Spanish, French, Welsh, Scottish Gaelic and Irish, for the dashboard and the visitor check page. |
| 🏢 **One instance at a time** | Each Koha instance gets its own gatekeeper, settings and dashboard, even on a shared server. |

## 🧭 How it fits together

```mermaid
flowchart LR
    V([🌐 Visitor]) --> A[Apache<br/>OPAC site of one instance]
    A --> G{{🦔 Gatekeeper<br/>Rust}}
    G -- "allowed or passed" --> K[(Koha<br/>Plack)]
    G -. "browser check,<br/>blocked or slowed" .-> V
    S([👩‍💼 Staff]) --> P[Koha plugin<br/>dashboard and settings]
    P -- "private admin socket" --> G
    S --> K

    classDef gate fill:#16352d,stroke:#3fa37f,color:#e6f4ee;
    classDef koha fill:#e8f4ff,stroke:#3f7fd8,color:#0b2a4a;
    classDef plugin fill:#fff4e5,stroke:#d0743c,color:#4a2a0b;
    class G gate
    class K,A koha
    class P plugin
```

* **Gatekeeper** (`gatekeeper/`, Rust): one small static binary per protected
  instance, run by systemd. Rules, limits, the browser check, counters and history.
* **Koha plugin** (`Koha/Plugin/Com/LightwaveLibrary/Sentinel*`): settings,
  setup, updates and the dashboard. It ships the gatekeeper for both CPU types
  inside the `.kpz` and installs and updates it without root.
* **Dashboard** (`ui/`, Svelte): built into the plugin folder.

Settings live in Koha's database and are edited in the plugin. **The `.kpz`
contains no configuration files.**

## 🚀 Installing

1. **Upload** `koha-plugin-sentinel-v<version>.kpz` on Koha's Plugins page.
   Plack must be enabled for the instance (`koha-plack --enable <instance>`).
2. **Setup & updates** tab: a server administrator pastes the commands shown
   there, once. The instance name is already filled in. They install a systemd
   service for this instance only, add one `Include` line to its OPAC site,
   check Apache's configuration, and undo themselves if the check fails.
3. Sentinel starts in **Watch only**. Look at the **Live** tab for a while,
   then switch to **Protect** under Settings.

<p align="center">
  <img src="docs/screenshots/setup.png" alt="The Setup & updates tab" width="820">
</p>

> [!NOTE]
> **Several instances on one server?** Repeat the steps in each instance's
> staff interface. Every instance gets its own `koha-sentinel@<instance>`
> service and talks over its own socket files, so nothing collides.
>
> **Rebooting?** The service starts at boot, before Apache, and restarts
> itself within a second if it ever stops.

### Updating

Upload the new `.kpz`. The plugin updates and restarts the gatekeeper by
itself, and keeps the previous version for one-click rollback. Koha picks up
new dashboard features as its Plack workers recycle. To make that immediate,
run `sudo koha-plack --restart <instance>`.

## 🔎 Logs

<p align="center">
  <img src="docs/screenshots/logs.png" alt="The Logs tab: filters, timeline, top addresses, rules and browsers" width="900">
</p>

Every stopped request, and a sample of allowed ones, is written to one file
per day under `/var/lib/koha/<instance>/sentinel/history/`. Days older than
the limit (5 by default, 1 to 30) are deleted automatically. If the total
passes the size cap (100 MB by default, 5 to 5000), the oldest days go first.
If a single day reaches it, writing pauses until the next day.

## 🧯 Safety nets

* **No lock-outs by mistake.** Settings that would shut ordinary readers out
  are refused when you save, with the reason in plain words. Examples include
  a rule that blocks everyone, absurd limits, a check too hard for phones,
  trusting the whole internet, or keeping logs forever. Every save is
  replayed against simulated desktop and phone readers first.
* **The relay can't be blocked.** Sentinel refuses to block a trusted proxy or
  the address most visitors arrive through.
* **Emergency switch**, shown on the Setup page with your instance filled in:

  ```sh
  # Level 1: protection off at once, manual blocks cleared (no restart)
  sudo -u <instance>-koha /var/lib/koha/<instance>/sentinel/bin/current \
       emergency-off --config /var/lib/koha/<instance>/sentinel/sentinel.json

  # Level 2: take Sentinel out of Apache entirely
  sudo sed -i '/koha-sentinel-opac\.conf/d' /etc/apache2/sites-available/<instance>.conf \
    && sudo apachectl configtest && sudo systemctl reload apache2
  ```

<p align="center">
  <img src="docs/screenshots/settings.png" alt="The Settings tab" width="820">
</p>

## 📦 Releases

Publishing a GitHub release tagged `v<version>` builds the `.kpz` and attaches
it to the release automatically. The tag has to match the plugin version. To
add a `.kpz` to a release that already exists, open **Actions → Build kpz for
release → Run workflow**, then type the tag.

## 🛠️ Building

```sh
rustup target add wasm32-unknown-unknown x86_64-unknown-linux-musl aarch64-unknown-linux-musl
scripts/build-kpz.sh          # -> dist/koha-plugin-sentinel-v<version>.kpz
```

Needs Rust, Node 22 and `zip`.

## 🧪 Tests

```sh
cargo test                                   # gatekeeper unit tests
python3 tests/e2e/run.py                     # gatekeeper end to end (python3, node)
prove tests/plugin/                          # plugin: API routes, pages, languages, setup
tests/plugin/setup_commands.sh               # generated root commands, in a fake root
tests/ui/demo.sh && node ui/test/check.mjs   # dashboard in headless Chrome
node tests/bench/bench.mjs                   # latency (see file header)
```

`tests/ui/demo.sh` also runs a live local demo at http://127.0.0.1:8088/ with
simulated traffic.

## 📜 Licence

GPL-3.0-or-later. See [`PROVENANCE.md`](PROVENANCE.md) for what was learned
from other projects.

<div align="center">
<sub>Guarded by a hedgehog 🦔</sub>
</div>
