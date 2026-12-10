# Assets voor de live 3D-kiezer (kiezer3d): texturen van muur en vloer (1k WebP), de HDRI van de Blender-scène als
# RGBE in base64-tekst (geen .hdr of .bin op de pagina), normal maps voor het structuurglas en de korrel van de coat.
# Systeem-Python met Pillow en numpy (geen Blender).
# Gebruik: python maak_assets.py <render-assets-map (Poly Haven)> <kiezer3d/assets>
import sys, os, base64, json
import numpy as np
from PIL import Image

SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(DST, 'tex'), exist_ok=True)
os.makedirs(os.path.join(DST, 'env'), exist_ok=True)


def webp(img, pad, q=88, lossless=False):
    img.save(pad, 'WEBP', quality=q, method=6, lossless=lossless)
    return os.path.getsize(pad)


# ---------------------------------------------------------------- muur en vloer (Poly Haven, CC0)
for basis in ('white_plaster_02', 'herringbone_parquet'):
    for suf, q in (('diff', 86), ('rough', 82), ('nor_gl', 92)):
        im = Image.open(os.path.join(SRC, f'{basis}_{suf}.jpg')).convert('RGB').resize((1024, 1024), Image.LANCZOS)
        n = webp(im, os.path.join(DST, 'tex', f'{basis}_{suf}.webp'), q)
        print(f'{basis}_{suf}: {n / 1e3:.0f} kB')


# ---------------------------------------------------------------- HDRI (Radiance RGBE, RLE) -> 1024 x 512 RGBE base64
def lees_hdr(pad):
    data = open(pad, 'rb').read()
    i = 0
    while True:  # kop tot de lege regel, dan de maatregel
        j = data.index(b'\n', i); regel = data[i:j]; i = j + 1
        if regel == b'': break
    j = data.index(b'\n', i); maat = data[i:j].split(); i = j + 1
    H, W = int(maat[1]), int(maat[3])
    uit = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        if data[i] == 2 and data[i + 1] == 2:  # nieuwe RLE: per kanaal
            i += 4
            for c in range(4):
                x = 0
                while x < W:
                    n = data[i]; i += 1
                    if n > 128:
                        n -= 128; uit[y, x:x + n, c] = data[i]; i += 1
                    else:
                        uit[y, x:x + n, c] = np.frombuffer(data[i:i + n], np.uint8); i += n
                    x += n
        else:  # vlak
            uit[y] = np.frombuffer(data[i:i + 4 * W], np.uint8).reshape(W, 4); i += 4 * W
    e = uit[..., 3].astype(np.int32)
    f = np.where(e > 0, np.ldexp(1.0, e - 136), 0.0)
    return uit[..., :3].astype(np.float64) * f[..., None]


def naar_rgbe(rgb):
    m = rgb.max(axis=2)
    e = np.zeros(m.shape, np.int32); mant = np.zeros(m.shape)
    ok = m > 1e-32
    mant[ok], e[ok] = np.frexp(m[ok])
    s = np.where(ok, mant * 256.0 / np.maximum(m, 1e-32), 0)
    out = np.zeros(rgb.shape[:2] + (4,), np.uint8)
    out[..., :3] = np.clip(rgb * s[..., None], 0, 255).astype(np.uint8)
    out[..., 3] = np.where(ok, e + 128, 0)
    return out


hdr = lees_hdr(os.path.join(SRC, 'interior.hdr'))
H, W, _ = hdr.shape
klein = hdr.reshape(H // 2, 2, W // 2, 2, 3).mean(axis=(1, 3))  # 2048x1024 -> 1024x512 (vakgemiddelde)
rgbe = naar_rgbe(klein)
b64 = base64.b64encode(rgbe.tobytes()).decode('ascii')
open(os.path.join(DST, 'env', 'interior_rgbe.b64.txt'), 'w').write(b64)
json.dump({'w': klein.shape[1], 'h': klein.shape[0], 'formaat': 'RGBE (Radiance), rijen van boven naar onder', 'bron': 'Poly Haven brown_photostudio_02 (CC0), 2k verkleind', 'gem': klein.mean(axis=(0, 1)).tolist()},
          open(os.path.join(DST, 'env', 'interior.json'), 'w'))
print(f'HDRI {klein.shape[1]}x{klein.shape[0]}: {len(b64) / 1e6:.2f} MB b64, gemiddelde {klein.mean(axis=(0, 1))}')


# ---------------------------------------------------------------- normal maps (tegels, naadloos herhalend)
def normaal(h, px_mm, pad):
    """hoogte h (mm) op een raster met px_mm pixels per mm -> OpenGL-normal map (y omhoog)"""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * px_mm / 2
    dy = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) * px_mm / 2  # beeldrijen gaan naar onder, v naar boven
    n = np.dstack([-dx, -dy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    im = Image.fromarray(((n * 0.5 + 0.5) * 255 + 0.5).astype(np.uint8), 'RGB')
    k = webp(im, pad, 95)
    print(os.path.basename(pad), f'{k / 1e3:.0f} kB, helling max {np.degrees(np.arctan(np.hypot(dx, dy).max())):.0f} graden')


rng = np.random.default_rng(7)
N = 512


def ruis(N, golf_px, oct=3):
    """naadloze ruis (gefilterde witte ruis via FFT), meerdere octaven zoals Blenders Noise 'Detail', 0..1"""
    f = np.fft.fftfreq(N)
    kx, ky = np.meshgrid(f, f)
    k = np.hypot(kx, ky)
    tot = np.zeros((N, N)); amp = 1.0; som = 0
    for o in range(oct + 1):
        k0 = (2 ** o) / golf_px
        spec = np.exp(-((k - k0) / (0.6 * k0)) ** 2) * (k > 0)
        r = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * spec))
        tot += amp * r / r.std(); som += amp; amp *= 0.5
    tot /= som
    return 0.5 + 0.18 * tot  # Perlin-Fac ligt rond 0,5 met een spreiding van ± 0,15-0,2


# geribd: sin(2 pi x / 18) x 2,5 mm (Blender: bump Distance 2,5, Strength 1); tegel 18 x 18 mm
T = 18.0; n = 128; x = (np.arange(n) + 0.5) / n * T
h = np.tile(np.sin(2 * np.pi * x / T) * 2.5, (n, 1))
normaal(h, n / T, os.path.join(DST, 'tex', 'glas_geribd_n.webp'))
# kathedraal: Noise scale 0,04 / mm (cellen 25 mm), Detail 3, x 2 mm; tegel 200 mm
T = 200.0
h = ruis(N, golf_px=N / (T * 0.04) * 1.0, oct=3) * 2.0
normaal(h, N / T, os.path.join(DST, 'tex', 'glas_kathedraal_n.webp'))
# chinchilla: Voronoi F1 (afstand) scale 0,125 / mm (cellen 8 mm) x 3 mm; tegel 64 mm = 8 x 8 cellen
T = 64.0; cel = 8
pts = (np.stack(np.meshgrid(np.arange(cel), np.arange(cel)), -1).reshape(-1, 2) + rng.random((cel * cel, 2)))  # in celmaat
yy, xx = (np.mgrid[0:N, 0:N] + 0.5) / N * cel
d = np.full((N, N), 9.0)
for ox in (-cel, 0, cel):
    for oy in (-cel, 0, cel):
        for p in pts:
            d = np.minimum(d, np.hypot(xx - p[0] - ox, yy - p[1] - oy))
normaal(d * 3.0, N / T, os.path.join(DST, 'tex', 'glas_chinchilla_n.webp'))
# korrel van de fijnstructuur: fijne ruis, tegel 20 mm (korrels ± 0,3 mm), amplitude klein
T = 20.0
h = (ruis(256, golf_px=256 / (T / 0.35), oct=1) - 0.5) * 0.02
normaal(h, 256 / T, os.path.join(DST, 'tex', 'coat_korrel_n.webp'))
