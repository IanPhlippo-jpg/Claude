#!/usr/bin/env bash
# Bouwt de live 3D-kiezer (kiezer3d) in een doelmap: pagina en modules, kopieën van de deurgenerator (deuren.mjs en
# opties.mjs als .js, want de publicatie kent enkel .js), texturen en HDRI (maak_assets.py) en de fotoechte lagen van
# TD-01 uit de bestaande kiezer (render/lagen/bouw.sh). Geen .bin of .hdr in de doelmap.
# Gebruik: bouw.sh <doelmap> <poly-haven-assets> <fotoechte-kiezer-map>
set -eu
DOEL=$1; PH=$2; FOTO=$3
HIER="$(cd "$(dirname "$0")" && pwd)"
TD="$HIER/../../bibliotheek/taatsdeuren"
mkdir -p "$DOEL/js" "$DOEL/assets/foto"
cp "$HIER/index.html" "$DOEL/"
cp "$HIER"/js/*.js "$DOEL/js/"
{ echo "// kopie van bibliotheek/taatsdeuren/opties.mjs (niet hier aanpassen)"; cat "$TD/opties.mjs"; } > "$DOEL/js/opties.js"
{ echo "// kopie van bibliotheek/taatsdeuren/deuren.mjs (niet hier aanpassen; enkel het importpad is .js)"; sed "s#from './opties.mjs'#from './opties.js'#" "$TD/deuren.mjs"; } > "$DOEL/js/deuren.js"
python "$HIER/maak_assets.py" "$PH" "$DOEL/assets"
cp -r "$FOTO/assets/hoofd" "$FOTO/assets/vooraanzicht" "$DOEL/assets/foto/"
cp -r "$FOTO/assets/icons" "$DOEL/assets/"
cp "$FOTO/assets/agx.json" "$FOTO/assets/agx.b64.txt" "$DOEL/assets/"
du -sh "$DOEL"; find "$DOEL" -type f \( -name '*.bin' -o -name '*.hdr' -o -name '*.mjs' \) -print
