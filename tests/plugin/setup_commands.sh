#!/usr/bin/env bash
# Runs the generated root commands inside a throwaway fake root with stubbed
# systemctl/a2enmod/apachectl, and checks what they do to an Apache site file.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$HERE/../.."
ROOT="$(mktemp -d)"; trap 'rm -rf "$ROOT"' EXIT
fail=0; ok() { echo "  ok    $1"; }; bad() { echo "  FAIL  $1"; fail=1; }

mkdir -p "$ROOT/etc/apache2/sites-available" "$ROOT/etc/koha/sites/demo" "$ROOT/etc/systemd/system" "$ROOT/var/lib/koha/demo/sentinel/bin" "$ROOT/stubs"
printf '#!/bin/sh\nexit 0\n' > "$ROOT/var/lib/koha/demo/sentinel/bin/current"; chmod +x "$ROOT/var/lib/koha/demo/sentinel/bin/current"
for c in systemctl a2enmod; do printf '#!/bin/sh\necho "%s $*" >> "%s/calls.log"\n' "$c" "$ROOT" > "$ROOT/stubs/$c"; done
printf '#!/bin/sh\necho "apachectl $*" >> "%s/calls.log"\n[ ! -e "%s/apache-broken" ]\n' "$ROOT" "$ROOT" > "$ROOT/stubs/apachectl"
chmod +x "$ROOT"/stubs/*

site() { cat > "$ROOT/etc/apache2/sites-available/demo.conf" <<SITE
# Koha instance demo Apache config.

# OPAC
<VirtualHost *:80>
  <IfVersion >= 2.4>
   Define instance "demo"
  </IfVersion>
   Include /etc/koha/apache-shared.conf
#  Include /etc/koha/apache-shared-disable.conf
$1   Include /etc/koha/apache-shared-opac-plack.conf
   Include /etc/koha/apache-shared-opac.conf
   ServerName catalog.example.org
</VirtualHost>

# Intranet
<VirtualHost *:8080>
   Include /etc/koha/apache-shared.conf
   Include /etc/koha/apache-shared-intranet-plack.conf
   Include /etc/koha/apache-shared-intranet.conf
   ServerName staff.example.org
</VirtualHost>
SITE
}
gen() { perl -I"$REPO" -MKoha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper -e 'my $g = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper->new(instance => "demo"); print $g->'"$1"; }
# Re-root absolute paths and drop sudo so it can run unprivileged.
run() { gen "$1" | sed -e 's/^sudo bash/bash/' -e "s#/etc/apache2/#$ROOT/etc/apache2/#g" -e "s#/etc/koha/sites/#$ROOT/etc/koha/sites/#g" -e "s#/etc/systemd/#$ROOT/etc/systemd/#g" -e "s#\"/var/lib/koha/\\\$INSTANCE/sentinel/bin/current\"#\"$ROOT/var/lib/koha/\$INSTANCE/sentinel/bin/current\"#" | PATH="$ROOT/stubs:$PATH" bash; }
SITE="$ROOT/etc/apache2/sites-available/demo.conf"

echo "Setup"
site ""; cp "$SITE" "$ROOT/original.conf"
run setup_commands >"$ROOT/out.log" 2>&1 && ok "setup script succeeds" || { bad "setup script failed"; cat "$ROOT/out.log"; }
[ "$(grep -c 'koha-sentinel-opac.conf' "$SITE")" = 1 ] && ok "one Include line added" || bad "Include line count"
inc=$(grep -n 'koha-sentinel-opac.conf' "$SITE" | cut -d: -f1); plack=$(grep -n 'apache-shared-opac-plack.conf' "$SITE" | cut -d: -f1); intra=$(grep -n '# Intranet' "$SITE" | cut -d: -f1)
[ "$inc" -lt "$plack" ] && [ "$inc" -lt "$intra" ] && ok "it sits in the OPAC host, before the Plack include" || bad "Include position ($inc vs $plack/$intra)"
diff <(grep -v 'koha-sentinel-opac.conf' "$SITE") "$ROOT/original.conf" >/dev/null && ok "nothing else in the site file changed" || bad "site file changed elsewhere"
grep -q 'ProxyPass /cgi-bin/koha "unix:/var/lib/koha/demo/sentinel/gate.sock|http://localhost/cgi-bin/koha"' "$ROOT/etc/koha/sites/demo/koha-sentinel-opac.conf" && ok "Apache snippet written for this instance" || bad "snippet content"
grep -q 'User=%i-koha' "$ROOT/etc/systemd/system/koha-sentinel@.service" && grep -q 'kill -HUP $MAINPID' "$ROOT/etc/systemd/system/koha-sentinel@.service" && ok "systemd unit written intact" || bad "unit content"
grep -q 'systemctl enable --now koha-sentinel@demo' "$ROOT/calls.log" && grep -q 'systemctl reload apache2' "$ROOT/calls.log" && ok "service enabled for demo only, Apache reloaded" || bad "systemctl calls"
run setup_commands >/dev/null 2>&1; [ "$(grep -c 'koha-sentinel-opac.conf' "$SITE")" = 1 ] && ok "running it twice changes nothing more" || bad "not idempotent"

echo "Safety"
site ""; : > "$ROOT/calls.log"; touch "$ROOT/apache-broken"
if run setup_commands >"$ROOT/out.log" 2>&1; then bad "should fail when Apache rejects the config"; else ok "fails when Apache rejects the config"; fi
grep -q 'koha-sentinel-opac.conf' "$SITE" && bad "site file not restored" || ok "site file restored"
grep -q 'reload apache2' "$ROOT/calls.log" && bad "Apache was reloaded anyway" || ok "Apache was not reloaded"
rm "$ROOT/apache-broken"
site "#"; if run setup_commands >"$ROOT/out.log" 2>&1; then bad "should refuse without Plack"; else grep -q 'Plack is not enabled' "$ROOT/out.log" && ok "refuses, with a clear message, when Plack is off" || bad "missing Plack message"; fi

echo "Removal"
site ""; run setup_commands >/dev/null 2>&1; : > "$ROOT/calls.log"
run removal_commands >"$ROOT/out.log" 2>&1 && ok "removal script succeeds" || { bad "removal failed"; cat "$ROOT/out.log"; }
diff "$SITE" "$ROOT/original.conf" >/dev/null && ok "site file is back to the original" || bad "site file differs after removal"
[ ! -e "$ROOT/etc/koha/sites/demo/koha-sentinel-opac.conf" ] && grep -q 'disable --now koha-sentinel@demo' "$ROOT/calls.log" && ok "snippet removed, service disabled" || bad "cleanup"
exit $fail
