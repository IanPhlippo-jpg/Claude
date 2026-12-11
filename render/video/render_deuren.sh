#!/usr/bin/env bash
# Video's van meerdere deuren na elkaar: eerst de webvideo van elke deur, dan de reels, dan de kleurwissels, zodat er
# snel van elke deur iets klaar is. Hervatbaar (bestaande frames worden overgeslagen).
# Gebruik: render_deuren.sh <assets> <uitmap> [procent=100] [samples=24] [stijlen="drievak raster japandi boog"]
set -uo pipefail
HIER="$(cd "$(dirname "$0")" && pwd)"
ASSETS="$1"; UIT="$2"; PROC="${3:-100}"; SAMP="${4:-24}"; STIJLEN="${5:-drievak raster japandi boog}"
mkdir -p "$UIT/json"
for v in web reel kleur; do
  for s in $STIJLEN; do
    node "$HIER/deur_json.mjs" "$s" > "$UIT/json/$s.json"
    CODE=$(node -e "console.log(JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).code)" "$UIT/json/$s.json")
    [ -f "$UIT/$CODE/$CODE-$v.mp4" ] && continue
    DEUR="$UIT/json/$s.json" CODE="$CODE" bash "$HIER/render_alles.sh" "$ASSETS" "$UIT/$CODE" "$PROC" "$SAMP" "$v"
  done
done
echo "$(date +%T) ALLE DEUREN KLAAR" >> "$UIT/render.log"
