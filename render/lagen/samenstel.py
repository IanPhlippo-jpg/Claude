# Zelfde samenstelling als de shader in kiezer/index.html, in numpy (om tegen echte renders te meten).
# Alleen numpy; beelden worden als uint8-arrays aangereikt.
import json, os, numpy as np

# zelfde belichtingsfactor als de shader (kiezer/index.html): 1,5 stop lager dan de render
BELICHTING = 0.35

class Tabellen:
    def __init__(self, map_):
        m = json.load(open(os.path.join(map_, 'agx.json')))
        a = np.fromfile(os.path.join(map_, 'agx.bin'), dtype=np.float32)
        self.dec = a[m['dec'][0]:m['dec'][0] + m['dec'][1]].astype(np.float64)
        self.fwd = a[m['fwd'][0]:m['fwd'][0] + m['fwd'][1]].astype(np.float64)
        n = m['lutN']; self.n = n
        self.lut = a[m['lut'][0]:m['lut'][0] + m['lut'][1]].reshape(n, n, n, 3).astype(np.float64)  # [b][g][r]
        self.lo, self.span = m['fwdLog2']

    def e_van(self, L):
        """voorwaartse codering (continu), zoals de shader: 1D-textuur met lineaire interpolatie"""
        u = (np.log2(np.maximum(L, 0) + 2.0 ** self.lo) - self.lo) / self.span
        x = np.clip(u, 0, 1) * (len(self.fwd) - 1)
        i = np.clip(np.floor(x).astype(int), 0, len(self.fwd) - 2); f = x - i
        return self.fwd[i] * (1 - f) + self.fwd[i + 1] * f

    def scherm(self, L):
        """lineair -> AgX-scherm 0..1 via 3D-LUT (trilineair)"""
        e = np.clip(self.e_van(L), 0, 1) * (self.n - 1)
        i = np.clip(np.floor(e).astype(int), 0, self.n - 2); f = e - i
        out = 0
        for db in (0, 1):
            for dg in (0, 1):
                for dr in (0, 1):
                    w = (f[..., 2] if db else 1 - f[..., 2]) * (f[..., 1] if dg else 1 - f[..., 1]) * (f[..., 0] if dr else 1 - f[..., 0])
                    out = out + w[..., None] * self.lut[i[..., 2] + db, i[..., 1] + dg, i[..., 0] + dr]
        return out

def lineair_rgb(hexkleur):
    h = hexkleur.lstrip('#'); v = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)

def samenstellen(tab, lagen, meta, c, afw=None, glas=None):
    """lagen: naam -> uint8 H x W x 3|4 (uitgesneden); c: lineaire kleur (3,); afw bv. 'afw_mat_m0' of None"""
    W, H = meta['size']
    def laag(naam):
        bb = meta['lagen'].get(naam)
        I = np.zeros((H, W, 3)); w = np.zeros((H, W, 1))
        if bb is None: return I, w
        x, y, bw, bh = bb; a = lagen[naam]
        I[y:y + bh, x:x + bw] = tab.dec[a[..., :3]]
        w[y:y + bh, x:x + bw] = a[..., 3:4] / 255.0 if a.shape[2] == 4 else 1.0
        return I, w
    I0 = laag('base_0')[0]
    A, wa = laag('base_45'); I45 = I0 + wa * (A - I0)
    A, wa = laag('base_95'); I95 = I0 + wa * (A - I0)
    N0, N45, N95 = I0.copy(), I45.copy(), I95.copy()
    lam = 0.45 / 0.95
    for v in (afw, glas):
        if not v: continue
        A0, w0 = laag(v + '_0'); A95, w95 = laag(v + '_95')
        d0, d95 = w0 * (A0 - I0), w95 * (A95 - I95)
        N0 += d0; N95 += d95
        if meta['lagen'].get(v + '_45'):
            A45, w45 = laag(v + '_45'); N45 += w45 * (A45 - I45)
        else:
            N45 += (1 - lam) * d0 + lam * d95
    c = np.asarray(c, dtype=np.float64); t = c / 0.95
    C = ((N95 - N45) / 0.5 - (N95 - N0) / 0.95) / 0.45
    L = N0 + (N95 - N0) * t + C * (c * c - 0.95 * c)
    return tab.scherm(np.maximum(L, 0) * BELICHTING)
