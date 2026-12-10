# Status video's TD-01 (10 dec 2026, 10:30)

## Waar we staan
- Scripts: `td01_scene.py` (scène), `td01_video.py` (camera, deur en kleuranimatie per video, rendert PNG-frames),
  `maak_videos.sh` (frames -> MP4 met fade en lower-third), `render_alles.sh` (alles na elkaar, hervatbaar).
- Engine: **EEVEE** (Vulkan op de AMD iGPU). Op frame 280 van de webvideo, in full HD: EEVEE met 32 samples
  duurde 72 s, Cycles met 64 samples en OIDN 1088 s. Cycles liep wel naast 3 andere Blender-runs, dus die tijd is
  te hoog. Het beeld is bijna gelijk: de bokeh en het zwarte kader zien er in allebei hetzelfde uit.
- Zonder andere renders: EEVEE full HD ongeveer 25 s/frame bij 16 samples, 1 s per extra sample (overhead 7 s).
- Previews (30 %, elke 25e frame) waren in orde. Daarna nog aangepast, maar **nog niet opnieuw bekeken**:
  - satijnglans van de poedercoat (ruwheid 0.15 + 0.45 x ruw);
  - camera eindigt dieper in de dagkant (web 0.93/0.5, reel 0.92/0.48);
  - bank en schilderij in de achterkamer naar links, een tweede schilderij rechts;
  - sterkere glastint (brons en grijs);
  - plafondlampen niet zichtbaar in of door het glas (transmission/specular 0);
  - kleurclip strakker in beeld (lens 40, baan van -24 tot 20 graden).

## Volgende stappen
1. Preview bekijken (ongeveer 5 min):
   `B=/c/Users/ianph/AppData/Local/Programs/Blender/blender-5.3.1-windows-x64/blender.exe; R=<scratchpad>/render`
   `for v in web reel kleur; do "$B" -b -P td01_video.py -- "$R/assets" "$R/video/pv" $v EEVEE 30 1-375x25 12; done`
2. Final (hervat vanzelf, log in `$R/video/render.log`):
   `bash render_alles.sh "$R/assets" "$R/video" 100 24`
   Schatting met een vrije pc: web en reel 350 frames x ongeveer 30 s, kleur 375 frames x ongeveer 18 s, samen 7 à 8 uur.
3. Stills: per video 1 sterk frame uit `$R/video/<video>_eevee_100/` kopiëren als `TD-01-<video>-still.png`.
