# Vergelijkt de live 3D-weergave met de fotoechte Blender-samenstelling (zelfde camera, 1200 x 1500):
# naast elkaar (met verschil) en de gemiddelde kleur van een paar vlakken (sRGB 0-255).
# Gebruik: python vergelijk3d.py <ref.png> <live.png> <uit.png> [hoofd|vooraanzicht]
import sys
import numpy as np
from PIL import Image

ref, live, uit = sys.argv[1:4]
view = sys.argv[4] if len(sys.argv) > 4 else 'hoofd'
a = np.asarray(Image.open(ref).convert('RGB').resize((1200, 1500)), np.float32)
b = np.asarray(Image.open(live).convert('RGB').resize((1200, 1500)), np.float32)
# vlakken (x0, y0, x1, y1) in pixels van 1200 x 1500
V = {
    'hoofd': {'muur links': (60, 300, 360, 700), 'muur rechts': (900, 300, 1150, 700), 'vloer voor': (200, 1300, 700, 1480),
              'vloer links': (20, 1050, 300, 1200), 'achterkamer muur': (560, 300, 640, 700), 'dag opening': (700, 450, 780, 900),
              'kader stijl': (684, 700, 690, 900)},
    'vooraanzicht': {'muur links': (60, 300, 360, 700), 'muur rechts': (900, 300, 1150, 700), 'vloer voor': (200, 1300, 1000, 1480),
                     'door het glas': (560, 500, 840, 900), 'kader': (600, 1218, 800, 1224)},
}[view]
print(f'{"vlak":18s} {"Blender":>16s} {"live":>16s} {"verschil":>8s}')
for n, (x0, y0, x1, y1) in V.items():
    ma, mb = a[y0:y1, x0:x1].reshape(-1, 3).mean(0), b[y0:y1, x0:x1].reshape(-1, 3).mean(0)
    print(f'{n:18s} {str(ma.round().astype(int)):>16s} {str(mb.round().astype(int)):>16s} {np.abs(ma - mb).mean():8.1f}')
d = np.clip(np.abs(a - b).mean(2, keepdims=True).repeat(3, 2) * 3, 0, 255)
naast = np.concatenate([a, b, d], 1).astype(np.uint8)
Image.fromarray(naast).resize((1800, 750), Image.LANCZOS).save(uit)
print('gemiddeld verschil', np.abs(a - b).mean().round(1))
