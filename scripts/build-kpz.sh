#!/usr/bin/env bash
# Builds everything and packages the installable Koha plugin (.kpz).
#
#   scripts/build-kpz.sh            -> dist/koha-plugin-sentinel-v<version>.kpz
#                              dist/koha-sentinel-owners-manual.html
#                              dist/koha-sentinel-quick-start.html
#
# Needs: rust (with the wasm32 and musl targets below), node + npm, zip.
set -euo pipefail
cd "$(dirname "$0")/.."

PLUGIN_DIR="Koha/Plugin/Com/LightwaveLibrary/Sentinel"
VERSION="$(sed -n "s/^our \$VERSION *= *'\([^']*\)';/\1/p" "$PLUGIN_DIR.pm")"
GATE_VERSION="$(sed -n 's/^version = "\(.*\)"/\1/p' gatekeeper/Cargo.toml | head -1)"
[ -n "$VERSION" ] || { echo "could not read the plugin version"; exit 1; }
[ "$VERSION" = "$GATE_VERSION" ] || { echo "plugin is $VERSION but gatekeeper is $GATE_VERSION: keep them in step"; exit 1; }

echo "== proof-of-work solver (WebAssembly)"
cargo build -q -p sentinel-pow --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/sentinel_pow.wasm gatekeeper/assets/pow.wasm

echo "== gatekeeper (static binaries)"
cargo build -q --release -p koha-sentinel --target x86_64-unknown-linux-musl
CARGO_TARGET_AARCH64_UNKNOWN_LINUX_MUSL_LINKER="${CARGO_TARGET_AARCH64_UNKNOWN_LINUX_MUSL_LINKER:-rust-lld}" \
  cargo build -q --release -p koha-sentinel --target aarch64-unknown-linux-musl

echo "== interface (Svelte)"
(cd ui && npm ci --silent && npx vite build --logLevel warn)

echo "== guides (owner's manual and quick start)"
node scripts/build-guides.mjs

echo "== package"
STAGE="$(mktemp -d)"; trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/$PLUGIN_DIR/bin/x86_64" "$STAGE/$PLUGIN_DIR/bin/aarch64" "$STAGE/$PLUGIN_DIR/ui"
cp "$PLUGIN_DIR.pm" "$STAGE/$PLUGIN_DIR.pm"
cp "$PLUGIN_DIR"/*.pm "$PLUGIN_DIR"/*.tt "$STAGE/$PLUGIN_DIR/"
mkdir -p "$STAGE/$PLUGIN_DIR/i18n"
cp "$PLUGIN_DIR"/i18n/*.inc "$STAGE/$PLUGIN_DIR/i18n/"
cp "$PLUGIN_DIR"/ui/sentinel.js "$PLUGIN_DIR"/ui/sentinel.css "$STAGE/$PLUGIN_DIR/ui/"
mkdir -p "$STAGE/$PLUGIN_DIR/guides"
cp "$PLUGIN_DIR"/guides/*.html "$STAGE/$PLUGIN_DIR/guides/"
cp ui/src/assets/mascot.svg "$STAGE/$PLUGIN_DIR/ui/mascot.svg"
cp target/x86_64-unknown-linux-musl/release/koha-sentinel "$STAGE/$PLUGIN_DIR/bin/x86_64/"
cp target/aarch64-unknown-linux-musl/release/koha-sentinel "$STAGE/$PLUGIN_DIR/bin/aarch64/"
chmod 0755 "$STAGE/$PLUGIN_DIR"/bin/*/koha-sentinel

mkdir -p dist
cp "$PLUGIN_DIR"/guides/*.html dist/   # also attached to the release on their own
OUT="$PWD/dist/koha-plugin-sentinel-v$VERSION.kpz"
rm -f "$OUT"
(cd "$STAGE" && zip -q -r -X "$OUT" Koha)
echo "built $OUT ($(du -h "$OUT" | cut -f1))"
unzip -l "$OUT" | awk 'NR>3 && $4 {print "   " $4}' | grep -v '/$' || true
