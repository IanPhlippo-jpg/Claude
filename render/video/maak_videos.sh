#!/usr/bin/env bash
# PNG-frames -> H.264 MP4 (25 fps) met zachte fade in/uit, en voor de kleurwissel een lower-third per kleur.
# Gebruik: maak_videos.sh <uitmap> <video: web|reel|kleur> <framemap> [naam.mp4]
# De teksten komen uit <uitmap>/<video>_tekst.txt (geschreven door td01_video.py): start<TAB>eind<TAB>regel1<TAB>regel2
set -euo pipefail
UIT="$1"; VIDEO="$2"; MAP="$3"; NAAM="${4:-TD-01-$VIDEO.mp4}"
N=$(ls "$MAP"/*.png | wc -l)
DUUR=$(awk -v n="$N" 'BEGIN{printf "%.2f", n/25}')
FUIT=$(awk -v d="$DUUR" 'BEGIN{printf "%.2f", d-0.9}')
VF="fade=t=in:st=0:d=0.8,fade=t=out:st=$FUIT:d=0.9"

if [ "$VIDEO" = kleur ] && [ -f "$UIT/kleur_tekst.txt" ]; then
  # Segoe UI semibold/semilight; ffmpeg wil in het filter het pad als C\:/...
  F1='C\:/Windows/Fonts/seguisb.ttf'; F2='C\:/Windows/Fonts/segoeuisl.ttf'
  W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$MAP/0001.png")
  S1=$(( W * 30 / 1080 )); S2=$(( W * 21 / 1080 )); X=$(( W * 64 / 1080 )); LIJN=$(( W * 3 / 1080 ))
  TXT=""
  while IFS=$'\t' read -r T0 T1 R1 R2; do
    # alfa: 0,35 s in en uit
    A="if(lt(t\,$T0)\,0\,if(lt(t\,$T0+0.35)\,(t-$T0)/0.35\,if(lt(t\,$T1-0.35)\,1\,if(lt(t\,$T1)\,($T1-t)/0.35\,0))))"
    printf '%s' "$R1" > "$UIT/.r1_$T0.txt"; printf '%s' "$R2" > "$UIT/.r2_$T0.txt"
    P1=$(cygpath -m "$UIT/.r1_$T0.txt" | sed 's/:/\\:/'); P2=$(cygpath -m "$UIT/.r2_$T0.txt" | sed 's/:/\\:/')
    TXT="$TXT,drawtext=fontfile='$F1':textfile='$P1':fontsize=$S1:fontcolor=white:alpha='$A':x=$X+$(( W * 20 / 1080 )):y=h-$(( W * 152 / 1080 )):shadowcolor=black@0.35:shadowx=0:shadowy=1"
    TXT="$TXT,drawtext=fontfile='$F2':textfile='$P2':fontsize=$S2:fontcolor=white@0.92:alpha='$A':x=$X+$(( W * 20 / 1080 )):y=h-$(( W * 110 / 1080 )):shadowcolor=black@0.35:shadowx=0:shadowy=1"
  done < "$UIT/kleur_tekst.txt"
  VF="${TXT#,},$VF"
fi

ffmpeg -y -v error -framerate 25 -i "$MAP/%04d.png" -vf "$VF" -c:v libx264 -preset slow -crf 17 \
  -pix_fmt yuv420p -profile:v high -movflags +faststart -r 25 "$UIT/$NAAM"
rm -f "$UIT"/.r1_*.txt "$UIT"/.r2_*.txt
echo "klaar: $UIT/$NAAM ($N frames, $DUUR s)"
