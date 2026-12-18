#!/bin/bash
# Regenerates icons/*.png from the unicorn art (macOS: qlmanage + sips).
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d)
"$JSC" -m tools/make-icon.mjs > "$T/icon-source.svg" || exit 1
qlmanage -t -s 512 -o "$T" "$T/icon-source.svg" >/dev/null 2>&1
cp "$T/icon-source.svg.png" icons/icon-512.png
sips -z 192 192 icons/icon-512.png --out icons/icon-192.png >/dev/null
sips -z 180 180 icons/icon-512.png --out icons/icon-180.png >/dev/null
rm -rf "$T"
