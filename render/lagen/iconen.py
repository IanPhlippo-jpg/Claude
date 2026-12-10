# Glas-icoontjes voor de kiezer: een uitsnede van de echte render per glassoort (Python van Blender).
# Gebruik: python iconen.py <raw/view> <uit-map-png> cx,cy,grootte (fracties van breedte/hoogte, grootte in px)
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import agx

raw, uit = sys.argv[1], sys.argv[2]
cx, cy, n = (float(v) for v in sys.argv[3].split(','))
os.makedirs(uit, exist_ok=True)
GLAS = ['helder', 'extrahelder', 'grijs', 'brons', 'mat', 'geribd', 'kathedraal', 'chinchilla']
for g in GLAS:
    p = os.path.join(raw, 'base_g095.exr' if g == 'helder' else f'glas_{g}_g095.exr')
    if not os.path.exists(p): print('ontbreekt', p); continue
    L = agx.lees(p); H, W, _ = L.shape
    x0, y0 = int(cx * W - n / 2), int(cy * H - n / 2)
    agx.schrijf_png(os.path.join(uit, f'glas_{g}.png'), agx.agx(L[y0:y0 + int(n), x0:x0 + int(n)]))
