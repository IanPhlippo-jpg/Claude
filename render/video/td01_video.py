# Video's van taatsdeur TD-01 Strak: website (16:9), reel (9:16) en kleurwissel (1:1).
# Gebruik:
#   blender.exe -b -P td01_video.py -- <assets> <uitmap> <video: web|reel|kleur> <engine: EEVEE|CYCLES>
#       [procent=100] [frames: alles | 120 | 1-350 | 1-350x10] [samples]
# Schrijft PNG-frames naar <uitmap>/<video>_<engine>_<procent>/#### (bestaande frames worden overgeslagen,
# zodat een onderbroken render verder kan). maak_videos.sh zet ze om naar MP4 met fade en tekst.
import bpy, math, os, sys, time
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import td01_scene as T

argv = sys.argv[sys.argv.index('--') + 1:]
ASSETS, UIT, VIDEO, ENGINE = argv[0], argv[1], argv[2], argv[3].upper()
PROC = int(argv[4]) if len(argv) > 4 else 100
FRAMES = argv[5] if len(argv) > 5 else 'alles'
SAMPLES = int(argv[6]) if len(argv) > 6 else None

S = T.bouw(ASSETS, ENGINE, leven=True)
sc = S['sc']; spil = S['spil']
FPS = 25
sc.render.fps = FPS

# ------------------------------------------------------------------ hulpjes
def ease(t):                     # zachte S-curve (smootherstep)
    t = min(1.0, max(0.0, t)); return t * t * t * (t * (t * 6 - 15) + 10)

def deur(f0, f1, a0, a1, n=None):
    """deur zwaait van a0 naar a1 graden tussen frame f0 en f1 (ease in/uit), per frame gekeyframed"""
    spil.rotation_euler = (0, 0, math.radians(-a0)); spil.keyframe_insert('rotation_euler', index=2, frame=1)
    for f in range(f0, f1 + 1):
        a = a0 + (a1 - a0) * ease((f - f0) / (f1 - f0))
        spil.rotation_euler = (0, 0, math.radians(-a)); spil.keyframe_insert('rotation_euler', index=2, frame=f)

def greep_wereld(hoek, zijde='voor', dz=0.0):
    """wereldpositie van het hart van de greep (voor of achter) bij een deurhoek (graden)"""
    g = S['greep']
    gy = g.y if zijde == 'voor' else 40 + 40 + 12.5
    lx, ly = (g.x - T.AS) * T.mm, (gy - 20) * T.mm
    th = math.radians(-hoek)
    x = lx * math.cos(th) - ly * math.sin(th); y = lx * math.sin(th) + ly * math.cos(th)
    return Vector(((T.SPL + T.AS) * T.mm + x, (T.yv + 20) * T.mm + y, g.z * T.mm + dz))

def spline(keys, f):
    """Catmull-Rom door (frame, Vector) sleutels, met ease op de totale tijd -> zachte dolly"""
    if f <= keys[0][0]: return keys[0][1].copy()
    if f >= keys[-1][0]: return keys[-1][1].copy()
    for i in range(len(keys) - 1):
        if keys[i][0] <= f <= keys[i + 1][0]: break
    p0 = keys[max(0, i - 1)][1]; p1 = keys[i][1]; p2 = keys[i + 1][1]; p3 = keys[min(len(keys) - 1, i + 2)][1]
    t = (f - keys[i][0]) / (keys[i + 1][0] - keys[i][0])
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)

cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
doel = bpy.data.objects.new('doel', None); sc.collection.objects.link(doel)
tr = cam.constraints.new('TRACK_TO'); tr.target = doel; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
cam_d.dof.use_dof = True; cam_d.dof.focus_object = doel
cam_d.sensor_width = 36

def camerapad(n, sleutels_cam, sleutels_doel, lens, fstop, tijd=None):
    """camera en doel per frame keyframen; tijd(f)->f' herverdeelt de beweging (ease)"""
    for f in range(1, n + 1):
        ft = tijd(f) if tijd else f
        cam.location = spline(sleutels_cam, ft); cam.keyframe_insert('location', frame=f)
        doel.location = spline(sleutels_doel, ft); doel.keyframe_insert('location', frame=f)
        cam_d.lens = lens(ft); cam_d.keyframe_insert('lens', frame=f)
        cam_d.dof.aperture_fstop = fstop(ft); cam_d.dof.keyframe_insert('aperture_fstop', frame=f)

def lerp(a, b, t): return a + (b - a) * t

TEKST = []      # (start_s, eind_s, regel1, regel2) voor maak_videos.sh

# ------------------------------------------------------------------ de drie verhalen
if VIDEO in ('web', 'reel'):
    N = 350                                     # 14 s
    # de deur draait van de kijker weg, de achterkamer in; de camera schuift langs de muur naar de opening
    # en eindigt in de dagkant met de voorste greep scherp en de achterkamer onscherp erachter
    deur(45, 235, 0.0, -80.0)
    G = greep_wereld(-80.0, 'voor')
    if VIDEO == 'web':
        sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
        kc = [(1, Vector((-1.4, -2.75, 1.5))), (110, Vector((-0.85, -2.3, 1.46))),
              (230, Vector((0.2, -1.3, 1.4))), (350, Vector((0.93, 0.5, 1.33)))]
        kd = [(1, Vector((0.55, 0.1, 1.2))), (110, Vector((0.55, 0.3, 1.2))),
              (230, Vector((0.45, 0.9, 1.2))), (350, G + Vector((0.0, 0.0, 0.2)))]
        lens = lambda f: lerp(26, 50, ease((f - 150) / 200))
        fstop = lambda f: lerp(4.0, 1.8, ease((f - 150) / 200))
    else:
        sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
        kc = [(1, Vector((0.05, -3.3, 1.3))), (110, Vector((0.25, -2.6, 1.3))),
              (230, Vector((0.62, -1.3, 1.3))), (350, Vector((0.92, 0.48, 1.28)))]
        kd = [(1, Vector((0.5, 0.1, 1.2))), (110, Vector((0.5, 0.4, 1.2))),
              (230, Vector((0.45, 0.9, 1.18))), (350, G + Vector((0.0, 0.0, 0.1)))]
        lens = lambda f: lerp(38, 50, ease((f - 120) / 230))
        fstop = lambda f: lerp(4.0, 1.8, ease((f - 150) / 200))
    camerapad(N, kc, kd, lens, fstop, tijd=lambda f: 1 + 349 * (0.12 * (f - 1) / 349 + 0.88 * ease((f - 1) / 349)))

elif VIDEO == 'kleur':
    N = 375                                     # 15 s, 5 kleuren van 3 s
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1080
    deur(1, 2, -15.0, -15.0)
    # baan: halve cirkel voor de deur, -28 tot +22 graden rond het midden van de opening
    mid = Vector((0.5, 0.0, 1.2))
    def orbit(f):
        a = math.radians(lerp(-24, 20, ease((f - 1) / (N - 1)) * 0.8 + (f - 1) / (N - 1) * 0.2))
        return mid + Vector((math.sin(a) * 3.25, -math.cos(a) * 3.25, 0.12))
    kc = [(f, orbit(f)) for f in range(1, N + 1, 5)] + [(N, orbit(N))]
    kd = [(1, Vector((0.48, -0.05, 1.22))), (N, Vector((0.52, -0.05, 1.22)))]
    camerapad(N, kc, kd, lambda f: 40.0, lambda f: 5.6)

    reeks = [('9005', 'fijnstructuur', 'helder'), ('7021', 'fijnstructuur', 'helder'), ('9010', 'mat', 'helder'),
             ('brons', 'zijdeglans', 'brons'), ('7016', 'fijnstructuur', 'grijs')]
    blok = 75; over = 14                        # 3 s per kleur, 0,56 s overvloeien
    b, kb = S['coat'], S['korrel']; g = S['glas']
    def zet(f, ral, afw, gl):
        kl, ru, me, ko = T.coat_waarden(ral, afw)
        b.inputs['Base Color'].default_value = (*kl, 1); b.inputs['Base Color'].keyframe_insert('default_value', frame=f)
        b.inputs['Roughness'].default_value = ru; b.inputs['Roughness'].keyframe_insert('default_value', frame=f)
        b.inputs['Metallic'].default_value = me; b.inputs['Metallic'].keyframe_insert('default_value', frame=f)
        kb.inputs['Strength'].default_value = ko; kb.inputs['Strength'].keyframe_insert('default_value', frame=f)
        g.inputs['Base Color'].default_value = (*T.glas_waarden(gl), 1); g.inputs['Base Color'].keyframe_insert('default_value', frame=f)
    for i, (ral, afw, gl) in enumerate(reeks):
        f0 = 1 + i * blok
        zet(f0 + (over // 2 if i else 0), ral, afw, gl)
        zet(f0 + blok - 1 - over // 2, ral, afw, gl)
        naam = T.RAL[ral][0]
        r1 = ('RAL ' + ral + ' · ' + naam) if ral != 'brons' else 'Anodic Bronze · metallic'
        r2 = T.AFWERKING[afw][0].lower() + ' · glas ' + T.GLAS[gl][0].lower() + ' 44.2'
        TEKST.append((round((f0 - 1) / FPS + 0.3, 2), round((f0 - 1 + blok) / FPS - 0.35, 2), r1, r2))
else:
    raise SystemExit('onbekende video ' + VIDEO)

sc.frame_start, sc.frame_end = 1, N

# ------------------------------------------------------------------ render
r = sc.render
r.resolution_percentage = PROC
r.use_motion_blur = True; r.motion_blur_shutter = 0.5
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.color_depth = '8'
r.use_overwrite = True
map_ = os.path.join(UIT, f'{VIDEO}_{ENGINE.lower()}_{PROC}')
os.makedirs(map_, exist_ok=True)
with open(os.path.join(UIT, f'{VIDEO}_tekst.txt'), 'w', encoding='utf-8') as fh:
    for t0, t1, a, b_ in TEKST: fh.write(f'{t0}\t{t1}\t{a}\t{b_}\n')

if ENGINE == 'EEVEE':
    sc.eevee.motion_blur_steps = 1
    if SAMPLES: sc.eevee.taa_render_samples = SAMPLES
    for k, v in os.environ.items():           # afstellen tijdens tests: TD_EEVEE_shadow_ray_count=1 enz.
        if k.startswith('TD_EEVEE_'):
            naam = k[9:].lower(); doel_ = sc.eevee.ray_tracing_options if naam.startswith('rto_') else sc.eevee
            naam = naam[4:] if naam.startswith('rto_') else naam
            oud = getattr(doel_, naam); setattr(doel_, naam, type(oud)(v) if not isinstance(oud, str) else v)
            print('instelling', naam, '=', getattr(doel_, naam))
    if os.environ.get('TD_GEEN_MB'): r.use_motion_blur = False
    t = time.time(); T.bak_probe(S); print(f'bake {time.time() - t:.1f} s')
else:
    sc.cycles.samples = SAMPLES or 64; sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'

if FRAMES == 'alles':
    lijst = list(range(1, N + 1))
elif '-' in FRAMES:
    a, rest = FRAMES.split('-'); stap = 1
    if 'x' in rest: rest, stap = rest.split('x'); stap = int(stap)
    lijst = list(range(int(a), int(rest) + 1, stap))
else:
    lijst = [int(x) for x in FRAMES.split(',')]

t0 = time.time()
for f in lijst:
    pad = os.path.join(map_, f'{f:04d}.png')
    if os.path.exists(pad) and os.path.getsize(pad) > 0: continue
    sc.frame_set(f); r.filepath = pad
    t = time.time(); bpy.ops.render.render(write_still=True)
    print(f'FRAME {f} {time.time() - t:.1f} s', flush=True)
print(f'KLAAR {VIDEO} {len(lijst)} frames in {time.time() - t0:.0f} s', flush=True)
