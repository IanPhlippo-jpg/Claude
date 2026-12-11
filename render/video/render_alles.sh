#!/usr/bin/env bash
# Rendert de drie video's van een deur (CODE en DEUR, standaard TD-01) na elkaar (EEVEE) en zet ze om naar MP4. Kan opnieuw gestart worden:
# bestaande frames worden overgeslagen. Gebruik: render_alles.sh <assets> <uitmap> [procent=100] [samples=24] [video's]
set -uo pipefail
HIER="$(cd "$(dirname "$0")" && pwd)"
ASSETS="$1"; UIT="$2"; PROC="${3:-100}"; SAMP="${4:-24}"; VIDEOS="${5:-web reel kleur}"
B="${BLENDER:-/c/Users/ianph/AppData/Local/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
mkdir -p "$UIT"; LOG="$UIT/render.log"
for v in $VIDEOS; do
  t0=$(date +%s); echo "$(date +%T) start $v" >> "$LOG"
  "$B" -b -P "$HIER/td01_video.py" -- "$ASSETS" "$UIT" "$v" EEVEE "$PROC" alles "$SAMP" 2>&1 \
    | grep --line-buffered -E "FRAME|KLAAR|bake|Error|Traceback" >> "$LOG"
  echo "$(date +%T) $v gerenderd in $(( $(date +%s) - t0 )) s" >> "$LOG"
  bash "$HIER/maak_videos.sh" "$UIT" "$v" "$UIT/${v}_eevee_${PROC}" "${CODE:-TD-01}-$v.mp4" >> "$LOG" 2>&1
done
echo "$(date +%T) ALLES KLAAR" >> "$LOG"
