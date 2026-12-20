#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
VERSION="$(node -p "require('$ROOT_DIR/manifest.json').version")"
OUT_ZIP="$DIST_DIR/payforgpt-ai-sub-reimburse-v${VERSION}.zip"

mkdir -p "$DIST_DIR"
rm -f "$OUT_ZIP"

cd "$ROOT_DIR"
zip -r -9 "$OUT_ZIP" \
  manifest.json \
  _locales/ \
  popup.html \
  popup.css \
  popup.js \
  lib/finance-core.js \
  icons/icon-16.png \
  icons/icon-32.png \
  icons/icon-48.png \
  icons/icon-128.png \
  -x "*.DS_Store" "*__MACOSX*"

echo "Built package: $OUT_ZIP"
unzip -l "$OUT_ZIP"
