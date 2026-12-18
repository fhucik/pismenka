#!/bin/bash
# Rewrites the PRECACHE list and VERSION in sw.js (between the // <precache> markers).
# VERSION = hash of all precached file contents, so re-running without changes is a no-op.
cd "$(dirname "$0")/.." || exit 1
FILES=$(
  { ls index.html listen.html styles.css manifest.webmanifest; find src audio -type f \( -name '*.js' -o -name '*.m4a' \); ls icons/icon-*.png; } | LC_ALL=C sort
)
VERSION=$(for f in $FILES; do cat "$f"; done | shasum | cut -c1-10)
BLOCK=$(
  echo "const VERSION = '$VERSION';"
  echo "const PRECACHE = ["
  echo "  './',"
  for f in $FILES; do echo "  './$f',"; done
  echo "];"
)
{
  sed -n '1,/^\/\/ <precache>$/p' sw.js
  echo "$BLOCK"
  sed -n '/^\/\/ <\/precache>$/,$p' sw.js
} > sw.js.tmp && mv sw.js.tmp sw.js
echo "sw.js: $(echo "$FILES" | wc -l | tr -d ' ') files + './', version $VERSION"
