# Scene van taatsdeur TD-01 Strak (opening 1000 x 2400) voor de video's: deur, muur, vloer, licht.
# Maten uit de schemaset TD-01 (zelfde opbouw als de still-render td01.py). Wordt geimporteerd door td01_video.py.
import bpy, bmesh, math
import json, os
# DEUR: pad naar de JSON van deur_json.mjs (roeden en bogen); zonder: TD-01 Strak
DEUR = json.load(open(os.environ['DEUR'], encoding='utf8')) if os.environ.get('DEUR') else {'id': 'strak', 'code': 'TD-01', 'naam': 'Strak', 'roeden': []}
from mathutils import Vector

mm = 0.001
OPB, OPH = 1000, 2400
VB, VH = 990, 2383            # System One Slim: onder 11, boven 6
SPL, SPO = 5, 11
AS = 100                      # taatsas uit de scharnierkant van de vleugel
MUUR = 200                    # muurdikte
yv = MUUR / 2 - 20            # vleugel centraal in de muur (40 diep)

# kleuren en glas uit bibliotheek/taatsdeuren/opties.mjs (RAL, AFWERKING, GLAS)
RAL = {
    '9005': ('Gitzwart', '#0a0a0d', False),
    '7021': ('Zwartgrijs', '#2e3234', False),
    '7016': ('Antracietgrijs', '#373f43', False),
    '9010': ('Zuiverwit', '#f7f9ef', False),
    'brons': ('Brons (Anodic Bronze)', '#6b5843', True),
}
AFWERKING = {'fijnstructuur': ('Fijnstructuur mat', 0.82, True), 'mat': ('Glad mat', 0.62, False),
             'zijdeglans': ('Zijdeglans', 0.36, False)}
GLAS = {'helder': ('Helder', '#e6f1f3', 0.16), 'grijs': ('Grijs (fumé)', '#5d6366', 0.5),
        'brons': ('Brons', '#7a6146', 0.48)}


def lin(hexkleur):
    h = hexkleur.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def coat_waarden(ral, afw):
    """(basiskleur, ruwheid, metallic, korrel) voor de poedercoat; ruwheid uit AFWERKING, iets lager in 3D
    omdat Principled bij 0.82 krijtachtig oogt (de configurator gebruikt three.js)."""
    naam, hx, metallic = RAL[ral]
    _, ruw, korrel = AFWERKING[afw]
    if metallic:
        return lin(hx), 0.42, 0.85, 0.0
    return lin(hx), 0.15 + ruw * 0.45, 0.0, (0.12 if korrel else 0.0)


def glas_waarden(soort):
    """transmissiekleur: tint uit GLAS, sterker naarmate de 'dekking' hoger is (brons/grijs duidelijk getint)"""
    _, hx, dekking = GLAS[soort]
    t = lin(hx); f = min(1.0, dekking * 2.0)
    return tuple(1 - f + f * c ** 0.7 for c in t)


def bouw(ASSETS, engine='EEVEE', leven=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    S = {}

    def mat(naam, kleur, rough, metal=0.0, **kw):
        m = bpy.data.materials.new(naam); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*kleur, 1)
        b.inputs['Roughness'].default_value = rough
        b.inputs['Metallic'].default_value = metal
        for k, v in kw.items(): b.inputs[k].default_value = v
        return m, b

    # poedercoat: kleur/ruwheid/metallic/korrel zijn sockets die td01_video.py kan keyframen
    kl, ru, me_, ko = coat_waarden('9005', 'fijnstructuur')
    M_COAT, b = mat('Poedercoat', kl, ru, me_, **{'Specular IOR Level': 0.5})
    nt = M_COAT.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 3.0   # objectcoordinaten in mm: korrel ~0.5 mm
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = ko; bump.inputs['Distance'].default_value = 0.0004
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    S['coat'] = b; S['korrel'] = bump

    M_GLAS, g = mat('Gelaagd glas 44.2', glas_waarden('helder'), 0.0, **{'Transmission Weight': 1.0, 'IOR': 1.52})
    M_GLAS.surface_render_method = 'DITHERED'; M_GLAS.use_raytrace_refraction = True
    M_GLAS.thickness_mode = 'SLAB'
    S['glas'] = g

    def textuur(naam, basis, schaal, rough_mul=1.0, wit=0.0, nsterk=0.6):
        m = bpy.data.materials.new(naam); m.use_nodes = True; nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (schaal, schaal, schaal); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
        def img(suffix, nonColor):
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{ASSETS}/{basis}_{suffix}.jpg', check_existing=True)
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

    M_KIT = mat('Glaskit zwart', (0.01, 0.01, 0.01), 0.35)[0]
    M_MUUR = textuur('Pleister wit', 'white_plaster_02', 0.6, 1.0, wit=0.65, nsterk=0.25)
    M_VLOER = textuur('Visgraat eik', 'herringbone_parquet', 0.45, 0.9, wit=0.0, nsterk=0.5)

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
        """rechthoekig kader (buiten B x H, breedte 'zicht') in het vlak x-z, diepte y0..y1 (lokaal van de vleugel)"""
        me = bpy.data.meshes.new(naam); bm = bmesh.new()
        def rh(x0, z0, x1, z1, y):
            return [bm.verts.new((x0, y, z0)), bm.verts.new((x1, y, z0)), bm.verts.new((x1, y, z1)), bm.verts.new((x0, y, z1))]
        o_ = [rh(ox, oz, ox + B, oz + H, y) for y in (y0, y1)]
        i_ = [rh(ox + zicht, oz + zicht, ox + B - zicht, oz + H - zicht, y) for y in (y0, y1)]
        for k in range(2):
            for j in range(4):
                a, b_ = o_[k][j], o_[k][(j + 1) % 4]; c, d = i_[k][(j + 1) % 4], i_[k][j]
                bm.faces.new((a, b_, c, d) if k == 1 else (d, c, b_, a))
        for j in range(4):
            bm.faces.new((o_[0][j], o_[0][(j + 1) % 4], o_[1][(j + 1) % 4], o_[1][j]))
            bm.faces.new((i_[1][j], i_[1][(j + 1) % 4], i_[0][(j + 1) % 4], i_[0][j]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(naam, me); sc.collection.objects.link(o); o.data.materials.append(m); o.parent = ouder
        if bevel > 0:
            bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
        return o

    def cilinder(naam, r, z0, z1, x, y, m, ouder, verts=48):
        me = bpy.data.meshes.new(naam); bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=z1 - z0)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = p.normal.z ** 2 < 0.5
        o = bpy.data.objects.new(naam, me); sc.collection.objects.link(o); o.data.materials.append(m)
        o.location = (x, y, (z0 + z1) / 2)
        if ouder: o.parent = ouder
        return o

    def boogstuk(naam, c, ri, ru, g0, g1, y0, y1, m, ouder, n=96):
        """ringdeel (middelpunt c = [x, z], straal ri..ru, hoek g0..g1 graden) in het vlak x-z, diepte y0..y1"""
        me = bpy.data.meshes.new(naam); bm = bmesh.new()
        ks = max(8, int(n * (g1 - g0) / 180))
        lagen = []
        for y in (y0, y1):
            buiten, binnen = [], []
            for k in range(ks + 1):
                a = math.radians(g0 + (g1 - g0) * k / ks)
                buiten.append(bm.verts.new((c[0] + ru * math.cos(a), y, c[1] + ru * math.sin(a))))
                binnen.append(bm.verts.new((c[0] + ri * math.cos(a), y, c[1] + ri * math.sin(a))))
            lagen.append((buiten, binnen))
        for k in range(ks):
            for (bu, bi) in lagen:
                bm.faces.new((bu[k], bu[k + 1], bi[k + 1], bi[k]))
            (bu0, bi0), (bu1, bi1) = lagen
            bm.faces.new((bu0[k], bu1[k], bu1[k + 1], bu0[k + 1]))
            bm.faces.new((bi0[k], bi0[k + 1], bi1[k + 1], bi1[k]))
        for k in (0, ks):
            (bu0, bi0), (bu1, bi1) = lagen
            bm.faces.new((bu0[k], bi0[k], bi1[k], bu1[k]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = False
        o = bpy.data.objects.new(naam, me); sc.collection.objects.link(o); o.data.materials.append(m); o.parent = ouder
        return o

    # vleugel: lokaal x 0..990, z 0..2383, y 0..40 (voorkant y = 0), opgehangen aan de taatsas
    spil = bpy.data.objects.new('taatsas', None); sc.collection.objects.link(spil)
    spil.location = ((SPL + AS) * mm, (yv + 20) * mm, SPO * mm)
    vl = bpy.data.objects.new('vleugel', None); sc.collection.objects.link(vl); vl.parent = spil
    vl.location = (-AS * mm, -20 * mm, 0); vl.scale = (mm, mm, mm)
    S['spil'] = spil

    ring('kader koker 40x40', VB, VH, 40, 0, 40, 0, 0, M_COAT, vl, bevel=0.6)
    ring('glasaanslag 20x10', VB - 80, VH - 80, 20, 3.6, 13.6, 40, 40, M_COAT, vl, bevel=0.4)
    ring('kit voor', 904, VH - 86, 17, 13.6, 15.6, 43, 43, M_KIT, vl, bevel=0)
    doos('ruit 44.2', 43, 43 + 904, 15.6, 24.4, 43, 43 + VH - 86, M_GLAS, vl, bevel=0.6)
    ring('kit achter', 904, VH - 86, 17, 24.4, 26.4, 43, 43, M_KIT, vl, bevel=0)
    ring('achterkader 20x10x1,5', 908, VH - 82, 20, 26.4, 36.4, 41, 41, M_COAT, vl, bevel=0.4)

    # roeden en bogen uit deur_json.mjs (omgevingsvariabele DEUR = pad naar de JSON; zonder: TD-01 Strak, geen roeden).
    # Platstaal 20 x 5 op het glas, voor (y 10,6..15,6) en achter (y 24,4..29,4), zoals de live 3D-kiezer.
    for r in DEUR['roeden']:
        for zijde, ya, yb in (('voor', 10.6, 15.6), ('achter', 24.4, 29.4)):
            if r['soort'] == 'rh':
                o_ = doos(f'roede {zijde}', r['x0'], r['x1'], ya, yb, r['y0'], r['y1'], M_COAT, vl, bevel=0.3)
            else:
                o_ = boogstuk(f'boog {zijde}', r['c'], r['ri'], r['ru'], r['g0'], r['g1'], ya, yb, M_COAT, vl)

    # greep O25 x 800 voor en achter, hart 20 uit de sluitkant, hart op 1050 boven de vloer
    gx, gz = VB - 20, 1050 - SPO
    for zijde, yg, yh0, yh1 in (('voor', -40 - 12.5, -40, 0), ('achter', 40 + 40 + 12.5, 40, 80)):
        cilinder(f'greep {zijde}', 12.5, gz - 400, gz + 400, gx, yg, M_COAT, vl)
        for dz in (-300, 300):
            h = cilinder(f'greephouder {zijde} {dz}', 10, -0.5, 0.5, gx, 0, M_COAT, vl, verts=32)
            h.rotation_euler = (math.pi / 2, 0, 0); h.scale = (1, 1, abs(yh1 - yh0)); h.location = (gx, (yh0 + yh1) / 2, gz + dz)
    S['greep'] = Vector((gx, -52.5, gz + SPO))    # in vleugel-mm, voorkant

    # taats: FritsJurgens System One Slim, vloerplaat 80x40x9 en plafondplaat in de latei 70x40x23
    ax, ay = (SPL + AS), yv + 20
    doos('vloerplaat taats', (ax - 40) * mm, (ax + 40) * mm, (ay - 20) * mm, (ay + 20) * mm, 0, 9 * mm, M_COAT, bevel=0.0008)
    doos('plaat latei', (ax - 35) * mm, (ax + 35) * mm, (ay - 20) * mm, (ay + 20) * mm, (OPH - 3) * mm, OPH * mm, M_COAT)

    # kamer: muur met opening, latei, vloer, achterkamer, voorkamer dicht (geen lichtlekken in EEVEE)
    def muurdoos(naam, x0, x1, y0, y1, z0, z1, m=M_MUUR):
        return doos(naam, x0 * mm, x1 * mm, y0 * mm, y1 * mm, z0 * mm, z1 * mm, m, bevel=0.002)
    muurdoos('muur links', -3200, 0, 0, MUUR, 0, 2900)
    muurdoos('muur rechts', OPB, OPB + 3200, 0, MUUR, 0, 2900)
    muurdoos('boven opening', 0, OPB, 0, MUUR, OPH, 2900)
    muurdoos('achterwand', -3200, OPB + 3200, 3600, 3700, 0, 2900)
    muurdoos('zijwand achter r', OPB + 3200, OPB + 3300, -5000, 3700, 0, 2900)
    muurdoos('plafond', -3300, OPB + 3300, -5000, 3700, 2900, 2950)
    muurdoos('zijwand l', -3300, -3200, -5000, 3700, 0, 2900)
    muurdoos('voorwand', -3300, OPB + 3300, -5100, -5000, 0, 2900)
    doos('vloer', -3300 * mm, (OPB + 3300) * mm, -5000 * mm, 3700 * mm, -0.02, 0, M_VLOER)
    doos('plint', -3200 * mm, 0, -12 * mm, 0, 0, 0.07, M_MUUR); doos('plint r', OPB * mm, (OPB + 3200) * mm, -12 * mm, 0, 0, 0.07, M_MUUR)
    doos('plint achter', -3200 * mm, (OPB + 3200) * mm, 3588 * mm, 3600 * mm, 0, 0.07, M_MUUR)

    if leven:
        # wat leven in de achterkamer: eiken bank op stalen poten tegen de achterwand, met een stenen vaas
        M_EIK = mat('Eik geolied', (0.36, 0.22, 0.12), 0.45)[0]
        nt = M_EIK.node_tree; bb = nt.nodes['Principled BSDF']
        w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.2; w.inputs['Distortion'].default_value = 6
        w.inputs['Detail'].default_value = 4; w.bands_direction = 'X'
        cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.26, 0.15, 0.075, 1)
        cr.color_ramp.elements[1].color = (0.42, 0.27, 0.15, 1)
        nt.links.new(w.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bb.inputs['Base Color'])
        M_STAAL = mat('Staal zwart', (0.02, 0.02, 0.02), 0.5)[0]
        bx0, bx1, by0, by1 = -2.65, -0.85, 3.18, 3.56
        doos('bank blad', bx0, bx1, by0, by1, 0.42, 0.46, M_EIK, bevel=0.003)
        for x in (bx0 + 0.08, bx1 - 0.1):
            doos('bank poot', x, x + 0.02, by0 + 0.03, by1 - 0.03, 0, 0.42, M_STAAL, bevel=0.001)
        # vaas: gedraaid profiel (screw van een profiellijn)
        M_VAAS = mat('Keramiek zand', (0.62, 0.55, 0.46), 0.75)[0]
        me = bpy.data.meshes.new('vaas'); bm = bmesh.new()
        prof = [(0.0, 0.0), (0.075, 0.0), (0.105, 0.08), (0.11, 0.16), (0.09, 0.26), (0.05, 0.32), (0.045, 0.36), (0.055, 0.37), (0.0, 0.37)]
        vs = [bm.verts.new((r, 0, z)) for r, z in prof]
        for a, b_ in zip(vs, vs[1:]): bm.edges.new((a, b_))
        bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=48, use_merge=True)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        vaas = bpy.data.objects.new('vaas', me); sc.collection.objects.link(vaas); vaas.data.materials.append(M_VAAS)
        vaas.location = (-1.12, 3.38, 0.46)
        # takken: dunne gebogen curves uit de vaas
        M_TAK = mat('Tak', (0.12, 0.08, 0.05), 0.7)[0]
        import random; rnd = random.Random(7)
        for k in range(6):
            cu = bpy.data.curves.new(f'tak{k}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.003 - k * 0.0002
            sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
            a = rnd.uniform(0, math.tau); r = rnd.uniform(0.12, 0.3); h = rnd.uniform(0.55, 0.85)
            pts = [(0, 0, 0.3), (math.cos(a) * r * 0.35, math.sin(a) * r * 0.25, 0.3 + h * 0.5), (math.cos(a) * r, math.sin(a) * r * 0.5, 0.3 + h)]
            for bp, p in zip(sp.bezier_points, pts):
                bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
            sp.bezier_points[-1].radius = 0.2
            o = bpy.data.objects.new(f'tak{k}', cu); sc.collection.objects.link(o); o.data.materials.append(M_TAK); o.parent = vaas
        # schilderij boven de bank: abstract, warm (doek op spieraam)
        M_DOEK = mat('Doek', (0.55, 0.45, 0.36), 0.85)[0]
        ntd = M_DOEK.node_tree; bd = ntd.nodes['Principled BSDF']
        gr = ntd.nodes.new('ShaderNodeTexGradient'); tcd = ntd.nodes.new('ShaderNodeTexCoord')
        mpd = ntd.nodes.new('ShaderNodeMapping'); mpd.inputs['Rotation'].default_value = (0, 1.2, 0)
        ntd.links.new(tcd.outputs['Generated'], mpd.inputs['Vector']); ntd.links.new(mpd.outputs['Vector'], gr.inputs['Vector'])
        crd = ntd.nodes.new('ShaderNodeValToRGB'); crd.color_ramp.elements[0].color = (0.30, 0.20, 0.13, 1)
        crd.color_ramp.elements[1].color = (0.80, 0.72, 0.60, 1)
        ntd.links.new(gr.outputs['Fac'], crd.inputs['Fac']); ntd.links.new(crd.outputs['Color'], bd.inputs['Base Color'])
        doos('schilderij', -2.35, -1.45, 3.56, 3.6, 1.05, 1.95, M_DOEK, bevel=0.002)
        doos('schilderij 2', 0.35, 0.95, 3.56, 3.6, 1.2, 1.8, M_DOEK, bevel=0.002)

    # licht: interieur-HDRI zwak + raam links (warm daglicht) + plafondlichten
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f'{ASSETS}/interior.hdr')
    bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = 0.6
    w.node_tree.links.new(env.outputs['Color'], bg.inputs['Color'])

    def vlak(naam, loc, rot, grootte, kracht, kleur=(1, 0.96, 0.9), glans=1.0):
        L = bpy.data.lights.new(naam, 'AREA'); L.shape = 'RECTANGLE'; L.size, L.size_y = grootte; L.energy = kracht; L.color = kleur
        L.use_shadow_jitter = True; L.shadow_jitter_overblur = 10
        # geen heldere rechthoek in of door het glas: niet zichtbaar voor camera, transmissie en (plafond) glans
        L.transmission_factor = 0.0; L.specular_factor = glans
        o = bpy.data.objects.new(naam, L); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
        o.visible_camera = False; o.visible_transmission = False
        if glans == 0: o.visible_glossy = False
        return o
    # 'raam' tegen de linker zijwand (licht van links, zoals daglicht door een raam)
    vlak('raam links', (-3.15, -1.8, 1.55), (0, math.radians(90), 0), (1.4, 1.8), 1100)
    vlak('plafondlicht voor', (0.5, -1.8, 2.88), (0, 0, 0), (1.6, 1.2), 260, (1, 0.93, 0.84), glans=0.0)
    vlak('licht achterkamer', (0.6, 2.0, 2.88), (0, 0, 0), (2.0, 1.6), 240, (1, 0.95, 0.88), glans=0.0)
    vlak('raam achterkamer', (-3.15, 2.0, 1.5), (0, math.radians(90), 0), (1.4, 1.6), 600)

    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -1.5  # zelfde belichting als de keuzepagina (x0,35)
    r = sc.render
    if engine == 'EEVEE':
        r.engine = 'BLENDER_EEVEE'
        e = sc.eevee
        e.taa_render_samples = 96
        e.use_raytracing = True; e.ray_tracing_method = 'SCREEN'
        o = e.ray_tracing_options; o.resolution_scale = '1'; o.use_denoise = True; o.trace_max_roughness = 0.7
        o.screen_trace_quality = 1.0
        e.use_fast_gi = False; e.fast_gi_method = 'GLOBAL_ILLUMINATION'; e.fast_gi_quality = 1.0  # screen-space GI gaf vlekken op de muren
        e.fast_gi_distance = 1.5
        e.use_shadows = True; e.shadow_ray_count = 4; e.shadow_step_count = 16; e.shadow_resolution_scale = 1.0
        e.gi_diffuse_bounces = 3
        # volume-probe over beide kamers zodat de HDRI niet door de muren lekt
        lp = bpy.data.lightprobes.new('gi', 'VOLUME')
        po = bpy.data.objects.new('gi', lp); sc.collection.objects.link(po)
        po.location = (0.5, -0.65, 1.45); po.scale = (4.25, 4.3, 1.45)
        lp.resolution_x, lp.resolution_y, lp.resolution_z = 24, 24, 10
        lp.bake_samples = 512
        for loc in ((0.5, -1.8, 1.4), (0.5, 1.9, 1.4)):
            sp_ = bpy.data.lightprobes.new('refl', 'SPHERE'); so = bpy.data.objects.new('refl', sp_)
            sc.collection.objects.link(so); so.location = loc; sp_.influence_distance = 3.5
        S['probe'] = po
    else:
        r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
        sc.cycles.use_adaptive_sampling = True; sc.cycles.use_denoising = True
        sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 10; sc.cycles.glossy_bounces = 6
        sc.cycles.seed = 0; sc.cycles.use_animated_seed = False
    S['sc'] = sc
    return S


def bak_probe(S):
    po = S.get('probe')
    if not po: return
    sc = S['sc']
    for o in sc.objects: o.select_set(False)
    bpy.context.view_layer.objects.active = po; po.select_set(True)
    with bpy.context.temp_override(active_object=po, object=po, selected_objects=[po]):
        bpy.ops.object.lightprobe_cache_bake(subset='ALL')
    print('probe gebakken')
