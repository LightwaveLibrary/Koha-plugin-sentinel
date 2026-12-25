<div align="center">

<img src="art/sentinel-mascot.svg" alt="The Koha Sentinel hedgehog" width="170">

# Koha Sentinel

**Keeps crawlers off your Koha OPAC, without getting in your readers' way.**

![Koha 26.11](https://img.shields.io/badge/Koha-26.11-2e7d5b?style=flat-square)
![Version](https://img.shields.io/badge/version-0.1.44-1f6feb?style=flat-square)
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
  <a href="docs/video/koha-sentinel-explainer.mp4"><img src="docs/screenshots/video-poster.jpg" alt="Watch the Koha Sentinel explainer video (5 min 33 s)" width="720"></a>
  <br>
  <sub>▶️ <a href="docs/video/koha-sentinel-explainer.mp4">Watch the explainer</a> (5 min 33 s) · <a href="docs/video/koha-sentinel-explainer.srt">captions</a></sub>
</p>

<p align="center">
  <img src="docs/screenshots/live.png" alt="The Live tab: stopped before Koha, what reached Koha, spread-out crawlers" width="900">
</p>

## ✨ What you get

| | |
|---|---|
| 🛡️ **Browser check** | Searches and record pages need a quick one-time check that a real browser solves on its own. Bots that can't run it never reach Koha. MARC view, unAPI and OAI-PMH are covered too. |
| 🎚️ **Strictness dial** | One dial from **1 Lenient** to **5 Strict** sets the scores, the check, how long a pass lasts, the speed limits and the missing-page limit together. **3 Balanced** is the default. |
| 🚦 **Rate limits** | Per address and per network, with a softer path for readers who already passed the check. IPv6 is counted per /64, so a bot can't dodge a limit by hopping addresses. OAI harvesters get their own limit. |
| ☁️ **Cloud networks** | Visitors from AWS, Google Cloud, Azure, DigitalOcean, Hetzner, OVH and other hosting networks, and from commercial VPNs such as NordVPN and Proton VPN, get the browser check. Someone on a VPN passes it once and browses on. Real readers browse from home, school and phone networks. You can exempt a partner's network. |
| 🔑 **Login attempts** | After 10 login attempts in 5 minutes, an address needs the browser check to go on. Visitors who passed it get five times as many, since a whole library may share one address. |
| 🔌 **Public API protection** | Optional and off by default. Reading items and records through Koha's public API then needs a passed browser check, and requests for more than 100 results are refused. Apps and services that use the API without signing in must be added under **Trusted applications** first. |
| 💉 **SQL injection and XSS** | Looks for database commands and scripts in page addresses, searches and forms, and logs or blocks them. Starts in **Watch only**. Built around how library searches look, so `ti:"dune" and au:"herbert"` passes. The staff interface is not covered. |
| 🕳️ **Exploit probes** | Optional and off by default. Refuses requests for `/.env`, `/.git`, `../../etc/passwd`, WordPress logins and shell commands on the first try. |
| 🚫 **Known-bad networks** | Optional and off by default. Logs, checks or blocks visitors from networks on the [Spamhaus DROP](https://www.spamhaus.org/drop/) list, downloaded once a day. |
| ✉️ **E-mail alerts** | Optional and off by default. A mail when an attack starts or the gatekeeper stops, through Koha's own mail settings. Staff alerts can also warn about many wrong passwords, a sign-in from a new address or unusually heavy use of the staff site. They never block. |
| 🧯 **Safety check** | Every change is tried on simulated readers and on the addresses your staff use before it takes effect. Settings that would lock them out are refused. |
| 🧾 **Header checks** | A "browser" that leaves out headers every real browser sends scores as suspicious and meets the check sooner. |
| 🚧 **Missing-page scanners** | An address that hits 3 missing pages in 10 minutes is blocked for 24 hours. Readers who passed the browser check are never counted. |
| 🪤 **Trap link** | A hidden link that people never see or follow. Crawlers that follow it are blocked for 24 hours. Search engines and your allow list are spared. |
| 🗺️ **Countries** | Tap a country's bubble to **always check** it (real people pass, crawlers don't) or **block** it. Countries that pass a daily limit can be blocked automatically, with a **never block** list. |
| 📍 **Regions and states** | Check, block or **always let through** a region, such as blocking a country but letting `US:Texas` through. |
| 🔥 **Under-attack mode** | Switches on by itself when searches spike, or by hand. Every page then needs the check, and it stays on across restarts until you turn it off. |
| 📊 **Live tab** | *Stopped before Koha*, *What reached Koha* and why, top offenders, blocked addresses, rules at work, and a real-time feed with each visitor's country, region and city. |
| 🕸️ **Spread-out crawler groups** | Bots that rent residential proxies (one hit per address) are grouped by browser fingerprint and shown as one attack. |
| 🔎 **Logs tab** | Search by time, address or network, outcome, page, country, region, city and text. Timeline, top lists to click into, block from the results, CSV export. |
| 👩‍💼 **Staff activity** | A read-only tab for the back office: staff pages, API programs and their busiest minute against the catalog limits, background jobs, and a list of Koha's own Perl programs with what each does. It also shows how Koha guards the staff login: two-factor sign-in, the lock after wrong passwords and the running version. Read from Koha's own logs, so staff traffic still never goes through Sentinel. |
| 🤖 **Ai Log Analysis** | Optional, with your own OpenAI API key. One button on the Logs tab gives a plain-language report on suspicious activity, growing threats and slow pages, and suggests settings to review. |
| 🕵️ **Ai Staff Log Analysis** | Optional, with the same key. A button on the Staff activity tab looks for signs of trouble on the staff side and gives advice. It never changes or blocks anything, and shows beforehand exactly what is sent. |
| 💾 **Shared lookup tables** | Country, network and city tables download by themselves each month. Every instance on a server shares one copy, memory-mapped, so it costs disk and memory only once. |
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

New here? Every release carries a **quick start guide** and an **owner's
manual** (`koha-sentinel-quick-start.html` and
`koha-sentinel-owners-manual.html`). In Koha, two buttons at the top of the
**Setup & updates** tab open them, with your instance name filled in.

1. **Upload** `koha-plugin-sentinel-v<version>.kpz` on Koha's Plugins page.
   Plack must be enabled for the instance (`koha-plack --enable <instance>`).
2. **Setup & updates** tab: a server administrator pastes the commands shown
   there, once. The instance name is already filled in. They install a systemd
   service for this instance only, set up the server-wide folder for the
   shared lookup tables, add one `Include` line to its OPAC site, check
   Apache's configuration, and undo themselves if the check fails.
3. Sentinel starts in **Watch only**. Look at the **Live** tab for a while,
   then switch to **Protect** under Settings. Before you switch, add programs
   that can't pass a browser check (ILS-DI clients, RSS readers, a discovery
   layer) under **Trusted applications**. OAI-PMH harvesters don't need this:
   they only have a speed limit. **Koha settings to check** on the Settings
   tab points out what this Koha has switched on that needs attention.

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

### Lookup tables

The country, network (ASN) and city tables come from the fixed
[`geodata`](https://github.com/LightwaveLibrary/Koha-plugin-sentinel/releases/tag/geodata)
release. The **Build geodata** workflow rebuilds them from DB-IP Lite on the
3rd of each month. The plugin downloads them nightly, or straight away with
**Download now** under Settings. It checks every file's checksum and skips
files that haven't changed. On a server with several instances they all share
`/var/lib/koha-sentinel/geo`, and a lock stops two instances downloading at
once. If that folder isn't set up, each instance keeps its own copy.

The server needs to reach `github.com` and `*.githubusercontent.com`, where
GitHub keeps release files, over HTTPS. Behind Cloudflare, the
country comes from Cloudflare. The region and city come from Cloudflare when
its **Add visitor location headers** setting is on, and from the city table
otherwise.

### Updating

Upload the new `.kpz`. The plugin updates and restarts the gatekeeper by
itself, and keeps the previous version for one-click rollback. There
are normally no server commands to run. The release notes say when a feature
needs the setup commands once more.

To return to an older version, choose **Go back** on the **Setup & updates**
tab first, then upload that version's `.kpz`. An older gatekeeper may not be
able to read newer settings, so don't upload an older `.kpz` without going
back first.

## 🔎 Logs

<p align="center">
  <img src="docs/screenshots/logs.png" alt="The Logs tab: filters, timeline, top addresses, rules and browsers" width="900">
</p>

Each request shows its country, region and city. Click a country, region or
city in the top lists to filter by it.

Every stopped request, and a sample of allowed ones, is written to one file
per day under `/var/lib/koha/<instance>/sentinel/history/`. Days older than
the limit (5 by default, 1 to 30) are deleted automatically. If the total
passes the size cap (100 MB by default, 5 to 5000), the oldest days go first.
If a single day reaches it, writing pauses until the next day.

### Ai Log Analysis

<p align="center">
  <img src="docs/screenshots/ai-report.png" alt="An AI report: what stands out, and recommended settings" width="820">
</p>

Enter an OpenAI API key under **Settings → AI log analysis**, and the **Ai Log
Analysis** button on the Logs tab starts working. It covers the time range
chosen there and compares it with the period before, when the log goes back
that far. Suggested settings are filled in on the Settings tab for you to
check. Nothing changes until you save.

* **What is sent:** counts from the log, page addresses without search words
  or record numbers, browser names, countries, response times and the Sentinel
  settings. Visitors' IP addresses are replaced by labels on your server, and
  search words, cities and the library's name are not sent. `summary()` in
  [`Ai.pm`](Koha/Plugin/Com/LightwaveLibrary/Sentinel/Ai.pm) decides this.
* **When:** only when someone presses the button. OpenAI can keep what it
  receives for up to 30 days.
* **The key** is stored in Koha's database, encrypted when `koha-conf.xml` has
  an `encryption_key`. It is never sent back to the browser and is not part of
  settings exports.

### Ai Staff Log Analysis

<p align="center">
  <img src="docs/screenshots/staff.png" alt="The Staff activity tab with an AI report on staff activity" width="820">
</p>

The button on the **Staff activity** tab reports on the staff side, from Koha's
own logs. Staff pages say more about people than catalog pages do, so it sends
less. IP addresses and unknown programs are labels. Only Koha's own page names
are kept, and searches, record numbers, usernames and names are left out.
`collect()` and `summary()` in
[`StaffAi.pm`](Koha/Plugin/Com/LightwaveLibrary/Sentinel/StaffAi.pm) decide
this, and **Show exactly what is sent** displays the result without sending it.
The report only gives advice.

The server needs to reach `api.openai.com` over HTTPS, and OpenAI charges your
account for each report.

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
it to the release automatically, along with the two guides. The tag has to match the plugin version. To
add a `.kpz` to a release that already exists, open **Actions → Build kpz for
release → Run workflow**, then type the tag.

The lookup tables live in their own release, tagged `geodata`, which the
**Build geodata** workflow rebuilds every month. Run it once by hand on a new
fork.

## 🛠️ Building

```sh
rustup target add wasm32-unknown-unknown x86_64-unknown-linux-musl aarch64-unknown-linux-musl
scripts/build-kpz.sh          # -> dist/koha-plugin-sentinel-v<version>.kpz
```

Needs Rust, Node 22 and `zip`.

The guides are written in `docs/guides/`. `node scripts/build-guides.mjs`
builds just them, stamped with the plugin's version. When a change affects what
readers of the guides see, update `docs/guides/` in the same pull request.

## 🧪 Tests

```sh
cargo test                                   # gatekeeper unit tests
python3 tests/e2e/run.py                     # gatekeeper end to end (python3, node)
prove tests/plugin/                          # plugin: API routes, pages, languages, setup
tests/plugin/setup_commands.sh               # generated root commands, in a fake root
tests/ui/demo.sh && node ui/test/check.mjs   # dashboard in headless Chrome
node tests/e2e/browser.mjs                  # the check page in headless Chrome
node tests/bench/bench.mjs                   # latency (see file header)
```

`tests/ui/demo.sh` also runs a live local demo at http://127.0.0.1:8088/ with
simulated traffic.

## 📜 Licence

GPL-3.0-or-later. See [`PROVENANCE.md`](PROVENANCE.md) for what was learned
from other projects.

The lookup tables are built from [IP Geolocation by DB-IP](https://db-ip.com),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

<div align="center">
<sub>Guarded by a hedgehog 🦔</sub>
</div>
