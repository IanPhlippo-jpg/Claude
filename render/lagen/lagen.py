# Maakt van de lagen-renders (EXR, lineair) de lagen voor de kleurkiezer. Draait in de Python van Blender.
#   python lagen.py tabellen <kiezer/assets>            AgX-tabellen (codering, decodering, 3D-LUT) -> agx.bin + agx.json
#   python lagen.py verwerk <raw/view> <uit/view> <view>  EXR -> PNG-lagen (RGBA: gecodeerd beeld + gewicht) + lagen.json
#
# Model per pixel (lineair, per kanaal; c = lineaire RAL-kleur, t = c / 0.95):
#   knopen Nk = Ik + som over gekozen varianten v (afwerking, glas) van wkv (Ikv - Ik),  k = 0, 45, 95
#     (heeft een variant geen 45-laag, dan telt daar (1 - 0.45/0.95) * delta0 + 0.45/0.95 * delta95)
#   L(c)  = N0 + (N95 - N0) t + C (c^2 - 0.95 c),  C = ((N95 - N45) / 0.5 - (N95 - N0) / 0.95) / 0.45
# Kwadratisch omdat het kader op zichzelf kaatst en metallic (multiscatter GGX) niet lineair is in de kleur.
# Ix = render met kadergrijs x, wx = zacht masker waar de variant zichtbaar verschilt van de basis.
# Codering: mengsel van AgX-grijscurve en log2 (8 bit; hoge lichten tot 64 blijven ~3 % nauwkeurig), decodering via tabel.
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import agx

NIV = (0.0, 0.45, 0.95)       # grijswaarden van het kader in de basisrenders
DREMPEL = 0.8                 # verschil (schermniveaus 0..255) vanaf waar een variant meetelt
LMAX = 64.0
LUTN = 33
WLOG = 0.5                   # aandeel log in de codering (houdt hoge lichten en kleur in de LUT nauwkeurig)

# ------------------------------------------------------------------ codering
def curve():
    Lk = np.concatenate([[0.0], np.geomspace(1e-7, LMAX, 4095)]).astype(np.float32)
    T = agx.agx(np.repeat(Lk[None, :, None], 3, 2))[0, :, 1]
    e = (1 - WLOG) * T + WLOG * np.log2(1 + Lk / 1e-3) / np.log2(1 + LMAX / 1e-3)
    e = np.maximum.accumulate(e + np.arange(len(e)) * 1e-9)   # strikt stijgend
    e = (e - e[0]) / (e[-1] - e[0])
    return Lk.astype(np.float64), e.astype(np.float64)

_C = None
def enc(L):
    global _C
    if _C is None: _C = curve()
    Lk, ek = _C
    return np.clip(np.round(np.interp(np.clip(L, 0, LMAX), Lk, ek) * 255), 0, 255).astype(np.uint8)

def dec_tabel():
    Lk, ek = curve()
    return np.interp(np.arange(256) / 255.0, ek, Lk)

def tabellen(uit):
    os.makedirs(uit, exist_ok=True)
    Lk, ek = curve()
    dec = np.interp(np.arange(256) / 255.0, ek, Lk)
    # voorwaarts: e als functie van u = (log2(L + 2^-20) + 20) / 25, 1024 punten
    u = np.arange(1024) / 1023.0
    Lu = np.maximum(2.0 ** (u * 25 - 20) - 2.0 ** -20, 0)
    fwd = np.interp(Lu, Lk, ek)
    # 3D-LUT over (e_r, e_g, e_b) -> AgX-scherm, r loopt het snelst
    g = np.interp(np.arange(LUTN) / (LUTN - 1), ek, Lk)
    B, G, R = np.meshgrid(g, g, g, indexing='ij')
    lin = np.stack([R, G, B], -1).reshape(1, -1, 3).astype(np.float32)
    lut = agx.agx(lin).reshape(-1, 3)
    arr = np.concatenate([dec, fwd, lut.ravel()]).astype(np.float32)
    arr.tofile(os.path.join(uit, 'agx.bin'))
    json.dump({'dec': [0, 256], 'fwd': [256, 1024], 'lut': [1280, LUTN ** 3 * 3], 'lutN': LUTN,
               'fwdLog2': [-20, 25], 'niv': NIV}, open(os.path.join(uit, 'agx.json'), 'w'))
    print('tabellen', arr.size * 4, 'bytes')

# ------------------------------------------------------------------ hulp
def box(a, r):
    """gemiddelde over (2r+1)^2, a: H x W"""
    if r <= 0: return a
    k = 2 * r + 1
    p = np.pad(a, r, mode='edge').astype(np.float64)
    c = np.cumsum(np.cumsum(p, 0), 1); c = np.pad(c, ((1, 0), (1, 0)))
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

def dilate(m, r):
    o = m.copy()
    for d in range(1, r + 1):
        o[d:] |= m[:-d]; o[:-d] |= m[d:]
    m2 = o.copy()
    for d in range(1, r + 1):
        o[:, d:] |= m2[:, :-d]; o[:, :-d] |= m2[:, d:]
    return o

def gewicht(D, geldig):
    """D: verschil in schermniveaus (H x W); geldig: bool H x W (binnen de renderrand)"""
    m = (D > DREMPEL) & geldig
    w = box(dilate(m, 4).astype(np.float64), 2)
    w = np.where(dilate(m, 2), 1.0, w) * geldig
    return np.clip(w, 0, 1)

def schrijf_laag(pad, I, w):
    """I lineair H x W x 3, w gewicht -> uitgesneden RGBA-PNG; geeft bbox terug"""
    ys, xs = np.nonzero(w > 0)
    if len(xs) == 0: return None
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.concatenate([enc(I[y0:y1, x0:x1]), np.round(w[y0:y1, x0:x1, None] * 255).astype(np.uint8)], 2)
    agx.schrijf_png(pad, rgba / 255.0)
    return [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]

def rand_masker(H, W, rand):
    g = np.zeros((H, W), bool)
    if rand is None: g[:] = True; return g
    x0, y0, x1, y1 = rand
    g[int(np.ceil(y0 * H)) + 3:int(y1 * H) - 3, int(np.ceil(x0 * W)) + 3:int(x1 * W) - 3] = True
    return g

# ------------------------------------------------------------------ verwerken
AFW_VAR = [('mat', 0), ('zijdeglans', 0), ('fijnstructuur', 1), ('mat', 1), ('zijdeglans', 1)]
GLAS_VAR = ['extrahelder', 'grijs', 'brons', 'mat', 'geribd', 'kathedraal', 'chinchilla']

def verwerk(raw, uit, view, rand):
    os.makedirs(uit, exist_ok=True)
    rd = lambda n: agx.lees(os.path.join(raw, n + '.exr'))
    I0, I45, I95 = rd('base_g000'), rd('base_g045'), rd('base_g095')
    H, W, _ = I0.shape
    geldig = rand_masker(H, W, rand)
    D0, D45, D95 = (agx.agx(x) * 255 for x in (I0, I45, I95))
    meta = {'view': view, 'size': [W, H], 'lagen': {}}
    rgb = enc(I0); agx.schrijf_png(os.path.join(uit, 'base_0.png'), rgb / 255.0)
    meta['lagen']['base_0'] = [0, 0, W, H]
    wc = gewicht(np.maximum(np.abs(D45 - D0).max(2), np.abs(D95 - D0).max(2)), geldig)
    for n, I in (('base_45', I45), ('base_95', I95)):
        meta['lagen'][n] = schrijf_laag(os.path.join(uit, n + '.png'), I, wc)
    varianten = [(f'afw_{a}_m{m}', f'afw_{a}_m{m}') for a, m in AFW_VAR] + [(f'glas_{g}', f'glas_{g}') for g in GLAS_VAR]
    for naam, bron in varianten:
        for niv, Ib, Db in (('0', I0, D0), ('45', I45, D45), ('95', I95, D95)):
            p = os.path.join(raw, f'{bron}_g{niv.zfill(3)}.exr')
            if not os.path.exists(p):
                if niv != '45': print('ontbreekt', p)
                continue
            Iv = agx.lees(p)
            w = gewicht(np.abs(agx.agx(Iv) * 255 - Db).max(2), geldig)
            bb = schrijf_laag(os.path.join(uit, f'{naam}_{niv}.png'), Iv, w)
            meta['lagen'][f'{naam}_{niv}'] = bb
            print(naam, niv, bb, f'{(w > 0).mean() * 100:.1f}%')
    json.dump(meta, open(os.path.join(uit, 'lagen.json'), 'w'), indent=1)

if __name__ == '__main__':
    if sys.argv[1] == 'tabellen': tabellen(sys.argv[2])
    elif sys.argv[1] == 'verwerk':
        rand = [float(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
        verwerk(sys.argv[2], sys.argv[3], sys.argv[4], rand)
