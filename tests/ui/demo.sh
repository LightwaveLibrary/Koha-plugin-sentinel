#!/usr/bin/env bash
# Starts mock Koha + gatekeeper + simulated traffic + the dev bridge.
#   tests/ui/demo.sh [seconds of traffic]     then open http://127.0.0.1:8088/
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"; S="${SENTINEL_DEMO_DIR:-/tmp/koha-sentinel-demo}"
BIN="${SENTINEL_BIN:-$REPO/target/debug/koha-sentinel}"
node "$REPO/scripts/build-guides.mjs" > /dev/null
rm -rf "$S"; mkdir -p "$S/bin"; cp "$BIN" "$S/bin/koha-sentinel-dev"; ln -s koha-sentinel-dev "$S/bin/current"
"$S/bin/current" default-config --instance lightwave | python3 -c "
import json, sys
c = json.load(sys.stdin); S = '$S'
c['server'].update(listen='unix:' + S + '/gate.sock', admin_listen='unix:' + S + '/admin.sock', upstream='unix:' + S + '/plack.sock', mode='enforce')
c['challenge']['brand'] = 'Lightwave Library'
json.dump(c, open(S + '/sentinel.json', 'w'))"
python3 "$REPO/tests/e2e/mock_koha.py" "$S/plack.sock" & echo $! > "$S/pids"
"$S/bin/current" run -c "$S/sentinel.json" 2> "$S/gate.log" & echo $! >> "$S/pids"
sleep 0.6
python3 "$REPO/tests/ui/traffic.py" "$S/gate.sock" "${1:-600}" & echo $! >> "$S/pids"
node "$REPO/tests/ui/bridge.mjs" "$S" 8088 > "$S/bridge.log" 2>&1 & echo $! >> "$S/pids"
echo "Demo running: http://127.0.0.1:8088/   (stop with: kill \$(cat $S/pids))"
