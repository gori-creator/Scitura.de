#!/usr/bin/env bash
# Gibt die deutsche Seitenadresse jeder Simulation aus (eine pro Zeile), aus dem fertigen Build.
# Aufruf: npx astro build && scripts/pruefen/sim-adressen.sh [id …] > urls.txt
# Ohne IDs: alle Simulationen. Die Seiten liegen unter /de/<fach>/<bereich>/<slug>/.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ "$#" -eq 0 ]; then
  set -- $(grep -rhoE 'data-sim-id="[^"]+"' dist/de --include=index.html | sort -u | sed -E 's/data-sim-id="([^"]+)"/\1/')
fi
for id in "$@"; do
  f=$(grep -rl "data-sim-id=\"$id\"" dist/de --include=index.html | awk '{print length, $0}' | sort -n | head -1 | cut -d' ' -f2)
  [ -n "$f" ] && echo "${f#dist}" | sed 's/index.html$//'
done
