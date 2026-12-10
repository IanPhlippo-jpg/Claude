# Lagen-render van taatsdeur TD-01 Strak voor de kleurkiezer. Kopie van scratchpad/render/td01.py (zelfde deur, kamer,
# licht en camera's) met instelbare coating (grijswaarde of RGB, afwerking, metallic) en glassoort.
# Gebruik:
#   blender.exe -b -P td01_lagen.py -- <assets> <uit-zonder-extensie> key=waarde ...
#   view=hoofd|vooraanzicht  grey=0.95 | rgb=r,g,b (lineair)  afw=fijnstructuur|mat|zijdeglans  metal=0|1
#   glas=helder|extrahelder|grijs|brons|mat|geribd|kathedraal|chinchilla  samples=128  res=1200x1500
#   border=x0,y0,x1,y1 (fracties, y van boven)  png=1 (ook AgX-PNG)  seed=0
# Schrijft <uit>.exr (lineair, half float) en eventueel <uit>.png (AgX - Medium High Contrast, zoals td01.py).
import bpy, bmesh, math, sys, time
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
ASSETS, UIT = argv[0], argv[1]
P = dict(a.split('=', 1) for a in argv[2:])
VIEW = P.get('view', 'hoofd')
HOEK = float(P.get('hoek', 28.0 if VIEW == 'hoofd' else 0.0))
SAMPLES = int(P.get('samples', 128))
RES = tuple(int(v) for v in P.get('res', '1200x1500').split('x'))
AFW = P.get('afw', 'fijnstructuur')
METAL = int(P.get('metal', 0))
GLAS = P.get('glas', 'helder')
if 'rgb' in P: KLEUR = tuple(float(v) for v in P['rgb'].split(','))
else: KLEUR = (float(P.get('grey', 0.0)),) * 3
mm = 0.001

# afwerkingen uit bibliotheek/taatsdeuren/opties.mjs (ruw = ruwheid, korrel = fijne structuur)
AFWERKINGEN = {'fijnstructuur': (0.82, True), 'mat': (0.62, False), 'zijdeglans': (0.36, False)}
METAL_W = 0.7  # metallic poedercoat (RAL 9006, 9007, brons): metallic-gewicht

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ------------------------------------------------------------------ materialen
def mat(naam, kleur, rough, metal=0.0, **kw):
    m = bpy.data.materials.new(naam); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*kleur, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m, b

def poedercoat():
    ruw, korrel = AFWERKINGEN[AFW]
    m, b = mat(f'coat {AFW}', KLEUR, ruw, METAL_W if METAL else 0.0)
    if korrel:  # zelfde korrel als td01.py
        nt = m.node_tree
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 2600.0; nz.inputs['Detail'].default_value = 2.0
        bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.12; bump.inputs['Distance'].default_value = 0.0004
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m

def glas():
    """glassoorten uit opties.mjs GLAS; kleur = doorlaat per oppervlak (2 oppervlakken), patroon via bump in mm"""
    kleur = {'helder': (0.93, 0.97, 0.955), 'extrahelder': (0.975, 0.99, 0.985), 'grijs': (0.44, 0.46, 0.47),
             'brons': (0.62, 0.47, 0.33), 'mat': (0.95, 0.975, 0.97), 'geribd': (0.94, 0.97, 0.96),
             'kathedraal': (0.94, 0.97, 0.96), 'chinchilla': (0.95, 0.975, 0.97)}[GLAS]
    m, b = mat(f'glas {GLAS}', kleur, 0.0, **{'Transmission Weight': 1.0, 'IOR': 1.52})
    nt = m.node_tree
    def hoogte(node_out, sterk, afstand):
        bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = sterk; bump.inputs['Distance'].default_value = afstand
        nt.links.new(node_out, bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if GLAS == 'mat':  # matte folie in gelaagd glas: diffuus doorlaten, buitenkant blijft glad spiegelen
        b.inputs['Roughness'].default_value = 0.6
        b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.02; b.inputs['Coat IOR'].default_value = 1.52
    elif GLAS == 'geribd':  # verticale ribbels, steek 18 mm
        sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs[0])
        mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 2 * math.pi / 18.0
        si = nt.nodes.new('ShaderNodeMath'); si.operation = 'SINE'
        nt.links.new(sep.outputs['X'], mu.inputs[0]); nt.links.new(mu.outputs[0], si.inputs[0])
        b.inputs['Roughness'].default_value = 0.06
        hoogte(si.outputs[0], 1.0, 2.5)
    elif GLAS == 'kathedraal':  # fijn gehamerd, cellen ± 25 mm
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.04; nz.inputs['Detail'].default_value = 3.0
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        b.inputs['Roughness'].default_value = 0.08
        hoogte(nz.outputs['Fac'], 1.0, 2.0)
    elif GLAS == 'chinchilla':  # fijne putjes ± 8 mm, diffuus
        vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 0.125
        nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
        b.inputs['Roughness'].default_value = 0.25
        hoogte(vo.outputs['Distance'], 1.0, 3.0)
    else:
        b.inputs['Roughness'].default_value = 0.0
    return m

def textuur(naam, basis, schaal, rough_mul=1.0, wit=0.0, nsterk=0.6):
    m = bpy.data.materials.new(naam); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (schaal, schaal, schaal); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(suffix, nonColor):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{ASSETS}/{basis}_{suffix}.jpg')
        t.projection = 'BOX'; t.projection_blend = 0.2
        if nonColor: t.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = img('diff', False); r = img('rough', True); n = img('nor_gl', True)
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['Factor'].default_value = wit
    mx.inputs['B'].default_value = (0.86, 0.85, 0.82, 1)
    nt.links.new(d.outputs['Color'], mx.inputs['A']); nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])
    rm = nt.nodes.new('ShaderNodeMath'); rm.operation = 'MULTIPLY'; rm.inputs[1].default_value = rough_mul
    nt.links.new(r.outputs['Color'], rm.inputs[0]); nt.links.new(rm.outputs[0], b.inputs['Roughness'])
    nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nsterk
    nt.links.new(n.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m

M_COAT = poedercoat()
M_GLAS = glas()
M_KIT = mat('Glaskit zwart', (0.01, 0.01, 0.01), 0.35)[0]
M_MUUR = textuur('Pleister wit', 'white_plaster_02', 0.6, 1.0, wit=0.65, nsterk=0.25)
M_VLOER = textuur('Visgraat eik', 'herringbone_parquet', 0.45, 0.9, wit=0.0, nsterk=0.5)

# ------------------------------------------------------------------ geometrie (ongewijzigd uit td01.py)
def doos(naam, x0, x1, y0, y1, z0, z1, m, ouder=None, bevel=0.0):
    me = bpy.data.meshes.new(naam); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = x0 if v.co.x < 0 else x1; v.co.y = y0 if v.co.y < 0 else y1; v.co.z = z0 if v.co.z < 0 else z1
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(naam, me); sc.collection.objects.link(o); o.data.materials.append(m)
    if bevel > 0:
        bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
    if ouder: o.parent = ouder
    return o

def ring(naam, B, H, zicht, y0, y1, ox, oz, m, ouder, bevel=0.0004):
    me = bpy.data.meshes.new(naam); bm = bmesh.new()
    def rh(x0, z0, x1, z1, y):
        return [bm.verts.new((x0, y, z0)), bm.verts.new((x1, y, z0)), bm.verts.new((x1, y, z1)), bm.verts.new((x0, y, z1))]
    o_ = [rh(ox, oz, ox + B, oz + H, y) for y in (y0, y1)]
    i_ = [rh(ox + zicht, oz + zicht, ox + B - zicht, oz + H - zicht, y) for y in (y0, y1)]
    for k in range(2):
        for j in range(4):
            a, b = o_[k][j], o_[k][(j + 1) % 4]; c, d = i_[k][(j + 1) % 4], i_[k][j]
            bm.faces.new((a, b, c, d) if k == 1 else (d, c, b, a))
    for j in range(4):
        bm.faces.new((o_[0][j], o_[0][(j + 1) % 4], o_[1][(j + 1) % 4], o_[1][j]))
        bm.faces.new((i_[1][j], i_[1][(j + 1) % 4], i_[0][(j + 1) % 4], i_[0][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(naam, me); sc.collection.objects.link(o); o.data.materials.append(m); o.parent = ouder
    if bevel > 0:
        bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
    return o

def cilinder(naam, r, z0, z1, x, y, m, ouder):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2))
    o = bpy.context.active_object; o.name = naam; o.data.materials.append(m); o.parent = ouder
    bpy.ops.object.shade_smooth()
    return o

OPB, OPH = 1000, 2400
VB, VH = 990, 2383
SPL, SPO = 5, 11
AS = 100
MUUR = 200
yv = MUUR / 2 - 20

spil = bpy.data.objects.new('taatsas', None); sc.collection.objects.link(spil)
spil.location = ((SPL + AS) * mm, (yv + 20) * mm, SPO * mm)
vl = bpy.data.objects.new('vleugel', None); sc.collection.objects.link(vl); vl.parent = spil
vl.location = (-AS * mm, -20 * mm, 0)
vl.scale = (mm, mm, mm)

ring('kader koker 40x40', VB, VH, 40, 0, 40, 0, 0, M_COAT, vl, bevel=0.6)
ring('glasaanslag 20x10', VB - 80, VH - 80, 20, 3.6, 13.6, 40, 40, M_COAT, vl, bevel=0.4)
ring('kit voor', 904, VH - 86, 17, 13.6, 15.6, 43, 43, M_KIT, vl, bevel=0)
doos('ruit 44.2', 43, 43 + 904, 15.6, 24.4, 43, 43 + VH - 86, M_GLAS, vl, bevel=0.0006)
ring('kit achter', 904, VH - 86, 17, 24.4, 26.4, 43, 43, M_KIT, vl, bevel=0)
ring('achterkader 20x10x1,5', 908, VH - 82, 20, 26.4, 36.4, 41, 41, M_COAT, vl, bevel=0.4)

gx, gz = VB - 20, 1050 - SPO
for zijde, yg, yh0, yh1 in (('voor', -40 - 12.5, -40, 0), ('achter', 40 + 40 + 12.5, 40, 80)):
    cilinder(f'greep {zijde}', 12.5, gz - 400, gz + 400, gx, yg, M_COAT, vl)
    for dz in (-300, 300):
        cilinder(f'greephouder {zijde} {dz}', 10, 0, 1, gx, 0, M_COAT, vl)
        h = bpy.context.active_object; h.rotation_euler = (math.pi / 2, 0, 0)
        h.scale = (1, 1, abs(yh1 - yh0)); h.location = (gx, (yh0 + yh1) / 2, gz + dz)

ax, ay = (SPL + AS), yv + 20
doos('vloerplaat taats', ax - 40, ax + 40, ay - 20, ay + 20, 0, 9, M_COAT)
doos('plaat latei', ax - 35, ax + 35, ay - 20, ay + 20, OPH - 3, OPH, M_COAT)
for o in [o for o in sc.objects if o.name in ('vloerplaat taats', 'plaat latei')]:
    o.scale = (mm, mm, mm); o.location = (0, 0, 0)

def muurdoos(naam, x0, x1, y0, y1, z0, z1, m=M_MUUR):
    return doos(naam, x0 * mm, x1 * mm, y0 * mm, y1 * mm, z0 * mm, z1 * mm, m, bevel=0.002)
muurdoos('muur links', -2200, 0, 0, MUUR, 0, 2900)
muurdoos('muur rechts', OPB, OPB + 2600, 0, MUUR, 0, 2900)
muurdoos('boven opening', 0, OPB, 0, MUUR, OPH, 2900)
muurdoos('achterwand', -2200, OPB + 2600, 3600, 3700, 0, 2900)
muurdoos('zijwand achter', OPB + 2600, OPB + 2700, MUUR, 3700, 0, 2900)
muurdoos('plafond', -2200, OPB + 2700, -4000, 3700, 2900, 2950)
muurdoos('zijwand voor', -2300, -2200, -4000, 3700, 0, 2900)
doos('vloer', -2300 * mm, (OPB + 2700) * mm, -4000 * mm, 3700 * mm, -0.02, 0, M_VLOER)
doos('plint', -2200 * mm, 0, -12 * mm, 0, 0, 0.07, M_MUUR); doos('plint r', OPB * mm, (OPB + 2600) * mm, -12 * mm, 0, 0, 0.07, M_MUUR)

spil.rotation_euler = (0, 0, math.radians(-HOEK))

# ------------------------------------------------------------------ licht en camera (zoals td01.py: lampen ook niet zichtbaar in glas en spiegeling)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f'{ASSETS}/interior.hdr')
bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = 0.6
w.node_tree.links.new(env.outputs['Color'], bg.inputs['Color'])

def vlak(naam, loc, rot, grootte, kracht, kleur=(1, 0.96, 0.9)):
    L = bpy.data.lights.new(naam, 'AREA'); L.shape = 'RECTANGLE'; L.size, L.size_y = grootte; L.energy = kracht; L.color = kleur
    o = bpy.data.objects.new(naam, L); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.visible_camera = False; o.visible_transmission = False; o.visible_glossy = False; return o
vlak('raam links', (-2.1, -1.6, 1.6), (0, math.radians(-90), 0), (1.6, 1.4), 900)
vlak('plafondlicht voor', (0.6, -1.6, 2.85), (0, 0, 0), (1.2, 1.2), 220, (1, 0.93, 0.84))
vlak('licht achterkamer', (0.8, 2.2, 2.85), (0, 0, 0), (1.6, 1.6), 260, (1, 0.95, 0.88))

cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
if VIEW == 'vooraanzicht':
    cam_d.lens = 35; cam.location = (0.5, -3.3, 1.25); doel = Vector((0.5, 0.1, 1.2))
else:
    cam_d.lens = 32; cam.location = (2.15, -2.75, 1.4); doel = Vector((0.45, 0.1, 1.15))
d = doel - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = SAMPLES; sc.cycles.use_adaptive_sampling = True; sc.cycles.use_denoising = True
sc.cycles.seed = int(P.get('seed', 0)); sc.cycles.use_animated_seed = False  # zelfde seed voor alle lagen
sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 10; sc.cycles.glossy_bounces = 6
r.resolution_x, r.resolution_y = RES
r.resolution_percentage = 100
if 'border' in P:
    x0, y0, x1, y1 = (float(v) for v in P['border'].split(','))
    r.use_border = True; r.use_crop_to_border = False
    r.border_min_x, r.border_max_x = x0, x1
    r.border_min_y, r.border_max_y = 1 - y1, 1 - y0
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
t0 = time.time()
bpy.ops.render.render()
res = bpy.data.images['Render Result']
r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIP'
r.image_settings.color_mode = 'RGB'
res.save_render(UIT + '.exr', scene=sc)
if P.get('png') == '1':
    r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'; r.image_settings.color_mode = 'RGB'
    res.save_render(UIT + '.png', scene=sc)
print(f'KLAAR {UIT} {time.time() - t0:.1f}s')
