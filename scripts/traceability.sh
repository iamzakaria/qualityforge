#!/bin/sh
set -eu
listing=$(mktemp)
trap 'rm -f "$listing"' EXIT
QF_DATABASE=1 QF_VISUAL=1 ./node_modules/.bin/playwright test --list --reporter=json > "$listing"
node scripts/traceability.mjs < "$listing"
