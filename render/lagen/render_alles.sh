#!/usr/bin/env bash
# Rendert de lagen en de ground-truth-beelden in volgorde van belang (slaat bestaande EXR over, dus hervatbaar).
# Gebruik: render_alles.sh <assets> <raw-map> [samples]
# Volgorde: per aanzicht eerst de basis en telkens één ground truth zodra de lagen daarvoor klaar zijn.
set -u
ASSETS=$1; RAW=$2; SAMPLES=${3:-128}
B="/c/Users/ianph/AppData/Local/Programs/Blender/blender-5.3.1-windows-x64/blender.exe"
SCRIPT="$(cd "$(dirname "$0")" && pwd)/td01_lagen.py"
rand() { case $1 in hoofd) echo 0.26,0.06,1.0,1.0 ;; vooraanzicht) echo 0.25,0.10,0.85,1.0 ;; esac; }
job() {  # view naam args...
  local v=$1 n=$2; shift 2
  mkdir -p "$RAW/$v"
  [ -f "$RAW/$v/$n.exr" ] && return
  local t0=$(date +%s)
  timeout 5400 "$B" -b -P "$SCRIPT" -- "$ASSETS" "$RAW/$v/$n" view=$v samples=$SAMPLES "$@" > "$RAW/$v/$n.log" 2>&1
  echo "$v $n $(( $(date +%s) - t0 ))s $(grep -c KLAAR "$RAW/$v/$n.log")" | tee -a "$RAW/tijden.txt"
}
lagen_afw() { job $1 afw_$2_m$3_g000 grey=0 afw=$2 metal=$3 border=$(rand $1); job $1 afw_$2_m$3_g095 grey=0.95 afw=$2 metal=$3 border=$(rand $1); }
lagen_glas() { job $1 glas_$2_g000 grey=0 glas=$2 border=$(rand $1); job $1 glas_$2_g095 grey=0.95 glas=$2 border=$(rand $1); }
# ground truth: lineaire RGB van de RAL-kleur (sRGB-hex uit opties.mjs, ontgamma)
GT_9005=0.00303,0.00303,0.00402; GT_7021=0.02732,0.03190,0.03434; GT_9010=0.93011,0.94731,0.86316
GT_brons=0.14703,0.09758,0.05612; GT_3004=0.16203,0.01370,0.02217; GT_7016=0.03820,0.04971,0.05612

for v in hoofd vooraanzicht; do
  job $v base_g000 grey=0 png=1
  job $v base_g095 grey=0.95 border=$(rand $v)
  job $v base_g045 grey=0.45 border=$(rand $v)
done
job hoofd gt_9005_fijnstructuur_helder rgb=$GT_9005 png=1
lagen_glas hoofd grijs;        job hoofd gt_7021_fijnstructuur_grijs rgb=$GT_7021 glas=grijs png=1
lagen_afw hoofd mat 0; lagen_glas hoofd mat;          job hoofd gt_9010_mat_mat rgb=$GT_9010 afw=mat glas=mat png=1
lagen_afw hoofd zijdeglans 1; lagen_glas hoofd geribd; job hoofd gt_brons_zijdeglans_geribd rgb=$GT_brons afw=zijdeglans metal=1 glas=geribd png=1
lagen_afw hoofd zijdeglans 0; lagen_afw hoofd fijnstructuur 1; lagen_afw hoofd mat 1
for g in brons kathedraal chinchilla extrahelder; do lagen_glas hoofd $g; done
lagen_afw vooraanzicht zijdeglans 0; lagen_glas vooraanzicht kathedraal; job vooraanzicht gt_3004_zijdeglans_kathedraal rgb=$GT_3004 afw=zijdeglans glas=kathedraal png=1
lagen_afw vooraanzicht mat 0; lagen_glas vooraanzicht brons; job vooraanzicht gt_7016_mat_brons rgb=$GT_7016 afw=mat glas=brons png=1
lagen_afw vooraanzicht fijnstructuur 1; lagen_afw vooraanzicht zijdeglans 1; lagen_afw vooraanzicht mat 1
for g in mat geribd grijs chinchilla extrahelder; do lagen_glas vooraanzicht $g; done
echo KLAAR_ALLES
