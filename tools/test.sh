#!/bin/bash
# Runs every tests/*.test.mjs with JavaScriptCore (node is not installed).
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
cd "$(dirname "$0")/.." || exit 1
status=0
for f in tests/*.test.mjs; do
  echo "== $f"
  "$JSC" -m "$f" || status=1
done
exit $status
