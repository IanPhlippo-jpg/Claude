// Export van een taatsdeur (deuren.mjs, opbouw Ian: geen kozijn, koker 40x40, System One Slim) naar JSON voor de
// Blender-scène: vleugelmaat, roeden als rechthoeken en bogen als ringdelen, panelen als veelhoeken. Zelfde roeden als
// de live 3D-kiezer (render/kiezer3d/js/deur3d.js): platstaal 20 breed, in het daglicht (60 uit de rand).
// Gebruik: node render/video/deur_json.mjs <stijl-id> [B=1000] [H=2400] > deur.json
import { ontwerp, ZONDER_KOZIJN, STIJLEN } from '../../bibliotheek/taatsdeuren/deuren.mjs';

const [id, Bs = '1000', Hs = '2400'] = process.argv.slice(2);
const stijl = STIJLEN.find((s) => s.id === id);
if (!stijl) { console.error(`onbekende stijl: ${id}`); process.exit(1); }
if (!ZONDER_KOZIJN.stijlen.includes(id)) ZONDER_KOZIJN.stijlen.push(id);
const o = ontwerp(id, Number(Bs), Number(Hs), { systeem: 'koker', scharnier: 'slim' });
if (o.vleugels.length !== 1) { console.error(`${id}: enkel één vleugel wordt ondersteund`); process.exit(1); }
const v = o.vleugels[0];

const K = 40, DL = K + 20, RB = 20, wG = 30, ext = (wG - RB) / 2, w = RB / 2;
const x0 = DL, x1 = v.B - DL, y0 = DL, y1 = v.H - DL;
const roeden = [];
for (const d of v.delen) {
  if (d.soort === 'roede' && d.a) {
    const staand = Math.abs(d.a[0] - d.b[0]) < 1e-6;
    let [a, b] = staand ? [d.a[1], d.b[1]] : [d.a[0], d.b[0]];
    if (a > b) [a, b] = [b, a];
    const [lo, hi] = staand ? [y0, y1] : [x0, x1];
    a = a <= lo - DL + K + 1 ? lo : a - ext;
    b = b >= hi + DL - K - 1 ? hi : b + ext;
    a = Math.max(lo, a); b = Math.min(hi, b);
    if (b - a < 1) continue;
    const c = staand ? d.a[0] : d.a[1];
    roeden.push(staand ? { soort: 'rh', x0: c - w, y0: a, x1: c + w, y1: b } : { soort: 'rh', x0: a, y0: c - w, x1: b, y1: c + w });
  } else if (d.soort === 'boog') {
    roeden.push({ soort: 'boog', c: d.c, ri: d.r - w, ru: d.r + w, g0: d.g0, g1: d.g1 });
  }
}
console.log(JSON.stringify({ id, naam: stijl.naam, code: `TD-${String(STIJLEN.indexOf(stijl) + 1).padStart(2, '0')}`, B: o.B, H: o.H, VB: v.B, VH: v.H, roeden, panelen: v.panelen ?? [] }, null, 1));
