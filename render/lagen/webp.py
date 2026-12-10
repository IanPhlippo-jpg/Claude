# PNG-lagen -> WebP voor de kiezer (systeem-Python met Pillow).
# Gebruik: python webp.py <png-map/view> <kiezer/assets/view> [kwaliteit]
import sys, os, json, shutil
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
q = int(sys.argv[3]) if len(sys.argv) > 3 else 100
os.makedirs(dst, exist_ok=True)
tot = 0
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(src, f))
    uit = os.path.join(dst, f[:-4] + '.webp')
    # verliesvrij: verliesgevende WebP (4:2:0) gaf kleurspikkels op de kaderranden; RGB onder alfa 0 is vrij (exact=False)
    if q >= 100: im.save(uit, 'WEBP', lossless=True, quality=100, method=6, exact=False)
    else: im.save(uit, 'WEBP', quality=q, method=6, alpha_quality=100, exact=True)
    tot += os.path.getsize(uit)
shutil.copy(os.path.join(src, 'lagen.json'), os.path.join(dst, 'lagen.json'))
print(f'{dst}: {tot / 1e6:.2f} MB')
