#!/usr/bin/env bash
# Bouwt de kiezer uit de renders: tabellen, lagen (PNG -> WebP), icoontjes, pagina.
# Gebruik: bouw.sh <raw-map> <kiezer-map> [kwaliteit] [views...]
set -eu
RAW=$1; KZ=$2; Q=${3:-100}; shift 3 || true
VIEWS=${*:-hoofd vooraanzicht}
HIER="$(cd "$(dirname "$0")" && pwd)"
PY="/c/Users/ianph/AppData/Local/Programs/Blender/blender-5.3.1-windows-x64/5.3/python/bin/python.exe"
TMP="$RAW/../lagen_png"
mkdir -p "$KZ/assets/icons"
"$PY" "$HIER/lagen.py" tabellen "$KZ/assets"
for v in $VIEWS; do
  case $v in hoofd) R=0.26,0.06,1.0,1.0 ;; vooraanzicht) R=0.25,0.10,0.85,1.0 ;; *) R=0,0,1,1 ;; esac
  "$PY" "$HIER/lagen.py" verwerk "$RAW/$v" "$TMP/$v" "$v" "$R"
  python "$HIER/webp.py" "$TMP/$v" "$KZ/assets/$v" "$Q"
done
if [ -f "$RAW/hoofd/glas_mat_g095.exr" ]; then
  "$PY" "$HIER/iconen.py" "$RAW/hoofd" "$TMP/icons" 0.47,0.60,150
  python -c "
import os,sys; from PIL import Image
s,d=sys.argv[1],sys.argv[2]
for f in os.listdir(s): Image.open(os.path.join(s,f)).resize((96,96),Image.LANCZOS).save(os.path.join(d,f[:-4]+'.webp'),quality=90)" "$TMP/icons" "$KZ/assets/icons"
fi
node "$HIER/opties_js.mjs" "$KZ"
cp "$HIER/kiezer/index.html" "$KZ/index.html"
du -sh "$KZ/assets"; find "$KZ/assets" -type f -printf '%s %p\n' | sort -n | tail -3
