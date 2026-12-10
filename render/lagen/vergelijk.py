# Ground truth: vergelijkt de samengestelde kiezer-beelden (uit de WebP-lagen) met een volledige Blender-render.
# Gebruik: python vergelijk.py <kiezer/assets> <gt-map> <uit-map> view:ral:afw:glas:gtnaam ...
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import samenstel

assets, gtmap, uit = sys.argv[1:4]
os.makedirs(uit, exist_ok=True)
tab = samenstel.Tabellen(assets)
opt = open(os.path.join(os.path.dirname(assets), 'opties.js'), encoding='utf-8').read()
O = json.loads(opt[opt.index('{'):opt.rindex('}') + 1])
rows = []
for spec in sys.argv[4:]:
    view, ral, afw, glas, gt = spec.split(':')
    meta = json.load(open(os.path.join(assets, view, 'lagen.json')))
    r = next(x for x in O['RAL'] if x['code'] == ral)
    m = 1 if r.get('metallic') else 0
    afwk = None if (afw == 'fijnstructuur' and not m) else f'afw_{afw}_m{m}'
    glk = None if glas == 'helder' else f'glas_{glas}'
    lagen = {}
    for n in ['base_0', 'base_45', 'base_95'] + ([afwk + '_0', afwk + '_45', afwk + '_95'] if afwk else []) + ([glk + '_0', glk + '_45', glk + '_95'] if glk else []):
        if meta['lagen'].get(n):
            png = os.environ.get('LAGEN_PNG')  # verliesvrije lagen (om codering en model apart te meten)
            lagen[n] = np.asarray(Image.open(os.path.join(png, view, n + '.png') if png else os.path.join(assets, view, n + '.webp')))
    S = samenstel.samenstellen(tab, lagen, meta, samenstel.lineair_rgb(r['hex']), afwk, glk)
    S8 = np.clip(np.round(S * 255), 0, 255).astype(np.uint8)
    G = np.asarray(Image.open(os.path.join(gtmap, gt + '.png')).convert('RGB'))
    d = np.abs(S8.astype(int) - G.astype(int))
    dm = d.max(2)
    stats = dict(view=view, ral=ral, afw=afw, glas=glas, mean=float(d.mean()), max=int(d.max()), p99=float(np.percentile(dm, 99)),
                 p999=float(np.percentile(dm, 99.9)), gt3=float((dm > 3).mean() * 100), gt8=float((dm > 8).mean() * 100))
    rows.append(stats); print(json.dumps(stats))
    Image.fromarray(S8).save(os.path.join(uit, f'{gt}_kiezer.png'))
    # naast elkaar: Blender | kiezer | verschil x8
    heat = np.clip(dm * 8, 0, 255).astype(np.uint8)
    H, W = dm.shape
    sbs = Image.new('RGB', (W * 3, H + 40), 'white')
    sbs.paste(Image.fromarray(G), (0, 40)); sbs.paste(Image.fromarray(S8), (W, 40)); sbs.paste(Image.fromarray(np.stack([heat] * 3, 2)), (2 * W, 40))
    dr = ImageDraw.Draw(sbs)
    for i, t in enumerate(['Blender (volledige render)', 'kiezer (lagen)', f'verschil x8  gem {stats["mean"]:.2f}  max {stats["max"]}']):
        dr.text((i * W + 12, 12), t, fill='black')
    sbs.save(os.path.join(uit, f'{gt}_naast.png'))
    # inzoomen op het kader (sterkste verschil) op ware grootte
    ys, xs = np.nonzero(dm == dm.max()); cy, cx = int(ys[0]), int(xs[0])
    y0 = int(np.clip(cy - 100, 0, H - 200)); x0 = int(np.clip(cx - 100, 0, W - 200))
    z = [Image.fromarray(a[y0:y0 + 200, x0:x0 + 200]).resize((400, 400), Image.NEAREST) for a in (G, S8, np.stack([heat] * 3, 2))]
    zz = Image.new('RGB', (1200, 400)); [zz.paste(im, (i * 400, 0)) for i, im in enumerate(z)]
    zz.save(os.path.join(uit, f'{gt}_zoom.png'))
json.dump(rows, open(os.path.join(uit, 'resultaten.json'), 'w'), indent=1)
