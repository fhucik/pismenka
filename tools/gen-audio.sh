#!/bin/bash
# Generates audio/*.m4a with macOS voice Zuzana from src/phrases.js (via jsc).
set -e
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
cd "$(dirname "$0")/.."
mkdir -p audio
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
"$JSC" -m tools/phrases-list.mjs | while IFS=$'\t' read -r file text; do
  [ -z "$file" ] && continue
  say -v Zuzana -r 150 -o "$tmp/a.aiff" -- "$text"
  afconvert -f m4af -d aac "$tmp/a.aiff" "audio/$file"
  echo "audio/$file  <- $text"
done
