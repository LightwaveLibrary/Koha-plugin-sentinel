# Provenance log

Tracks what Koha Sentinel takes from other projects, so reuse can be reported accurately.

## Anubis (https://github.com/TecharoHQ/anubis, MIT)

| Area | What was taken | Kind |
|------|----------------|------|
| Proof-of-work challenge | The idea: browser must find a nonce so SHA-256(challenge + nonce) has N leading zeros, then gets a signed pass cookie | Concept only, no code |
| Ordered bot rules with allow / deny / challenge and weights | The idea of a rule list with those actions | Concept only, no code |

No Anubis source code, templates, images or policy files have been copied.

## Koha (GPL-3.0)

| Area | What was taken | Kind |
|------|----------------|------|
| Route table | Mirrors the ProxyPass mappings in `debian/templates/apache-shared-opac-plack.conf` | Behavioural compatibility, re-expressed as config |
| Hot path list | The OPAC scripts named in `apache-shared-opac-antibot.conf` | List of script names |

## Third-party data and fonts (not code from Anubis)

| Item | Source | Licence | How it is used |
|------|--------|---------|----------------|
| Country database | DB-IP "IP to Country Lite" | CC BY 4.0 | Downloaded by the plugin onto the library's own server when switched on; never shipped in the kpz. Credited with a link on the Settings page. |
| Flag font (`ui/src/assets/flags.woff2`) | Twemoji Country Flags, from the `country-flag-emoji-polyfill` package (Twemoji artwork) | CC BY 4.0 (artwork) | Shows flag emoji on systems without them, such as Windows. Bundled into the page script. |
| Atkinson Hyperlegible Next (`docs/guides/`) | Braille Institute, via `@fontsource-variable/atkinson-hyperlegible-next` | SIL OFL 1.1 (licence text beside the font) | Text of the owner's manual and quick start guide; embedded in both files. |

## Mascot

The Sentinel hedgehog (`art/`) is an original character drawn for this
project from code (`art/make_mascot.py`). It is not derived from any existing
character's artwork.
