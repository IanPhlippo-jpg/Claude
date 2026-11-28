// De 3D-fototjes van de detailopties (browser): per optie een klein ontwerp van alleen dat detail (een uiteinde, een
// hoek, de overgang trap-bordes of de leuning), getekend met dezelfde scene3d als de grote 3D, met de camera op het
// detail. 240 x 180 op pixeldichtheid 2 (scherp en op elk scherm gelijk), neutrale achtergrond in licht of donker.
// Deterministisch (vaste keuzes, vaste camera, geen animatie) en bewaard per sleutel. Eén verborgen 3D-venster tekent
// alle fototjes na elkaar.
import { ontwerp } from './model.mjs';
import { geldig } from './opties-catalogus.mjs';

export const DUIM = { w: 240, h: 180, achtergrond: { licht: '#e8e6e1', donker: '#2a2b2d' } };
const CACHE = new Map();
let motor = null, rij = Promise.resolve();

/** de keuzes die het fototje van een optie gebruikt (uit de huidige keuzes k: soort, stijl, leuning, kleur, plaats) */
export function duimKeuzes(wat, id, k) {
  const basis = { soort: k.soort, stijl: k.stijl, handregel: k.hr ?? k.handregel, ral: k.ral, lak: k.lak, glasTint: k.glasTint, plaats: k.plaats, bevestiging: k.bevestiging, H: Math.max(1000, Math.min(1200, k.H ?? 1100)), cat: 'A', vloerdikte: 280, afstand: 'auto' };
  // past de optie niet bij de huidige keuzes, dan het fototje in een soort waar ze wel past (de tegel is toch grijs)
  const past = (b) => geldig(wat === 'zijde' ? 'hoek' : wat, wat === 'zijde' ? 'verstek' : id, { ...b, hr: b.handregel, vorm: wat === 'overgang' ? 'trap' : wat === 'hoek' || wat === 'zijde' ? 'hoek' : 'recht', L2: 900 }, 'begin').ok;
  let b = basis;
  for (const alt of [{}, { soort: 'spijlen', stijl: 'S1', handregel: 'plat' }, { soort: 'spijlen', stijl: 'S2', handregel: 'rond' }, { soort: 'spijlen', stijl: 'S1', handregel: id }, { plaats: 'binnen' }]) { const c = { ...basis, ...alt }; if (past(c)) { b = c; break; } }
  if (wat === 'einde') return { ...b, vorm: 'recht', L1: 1400, begin: id, eindZelfde: false, eind: 'paal', beginUitloop: 0 };
  if (wat === 'hoek' || wat === 'zijde') return { ...b, vorm: 'hoek', L1: 1300, L2: 1300, hoek: 90, hoekAType: wat === 'hoek' ? id : k.hoekAType ?? 'verstek', hoekAR: k.hoekAR ?? 300, hoekAZijde: wat === 'zijde' ? id : k.hoekAZijde ?? 'vide' };
  if (wat === 'overgang') return { ...b, vorm: 'trap', L1: 1250, L2: 900, optrede: k.optrede ?? 180, aantrede: k.aantrede ?? 250, overgang: id, Htrap: 900, H: 1100 };
  return { ...b, handregel: id, vorm: 'recht', L1: 1200 };
}
/** de camera op het detail: middelpunt, straal en kijkrichting (mm, model) */
export function duimFocus(wat, o) {
  const k = o.k, s0 = o.segs[0];
  if (wat === 'einde') {
    // van de loopkant en een beetje van binnenuit, zodat een muur aan het einde achter het detail staat
    const e = o.einden?.begin, uit = (e?.uitsteek ?? 0) + (e?.terug ? 60 : 0), kap = e?.type?.startsWith('paal-'), muur = e?.type?.startsWith('muur-');
    if (kap) return { c: [30, 0, k.H - 40], r: 230, dir: [0.35, -0.85, 0.45] };
    if (e?.type === 'terug-muur') return { c: [-60, -60, k.H - 200], r: 420, dir: [0.4, 0.8, 0.42] }; // van de val-kant: de muur naast de loopzone achter de leuning
    return { c: [-uit / 2 + (muur ? 160 : 80), e?.terug ? -50 : 0, k.H - (muur ? 420 : 260)], r: (muur ? 560 : 380) + uit / 2, dir: [0.42, -0.82, 0.38] };
  }
  if (wat === 'hoek' || wat === 'zijde') { const s1 = o.segs[1], v = s1.p0, sg = k.hoekAZijde === 'balkon' ? -1 : 1, w = [sg * (-s0.N[0] - s1.N[0]), sg * (-s0.N[1] - s1.N[1])], l = Math.hypot(...w) || 1; return { c: [v[0], v[1], k.H * 0.55], r: 720, dir: [w[0] / l, w[1] / l, 0.55] }; }
  if (wat === 'overgang') { const v = o.segs[1].p0; return { c: [v[0] - 60, v[1], v[2] + k.H * 0.62], r: 640, dir: [-0.25, -0.92, 0.3] }; }
  return { c: [260, 0, k.H - 120], r: 330, dir: [-0.45, -0.82, 0.42] };
}

async function motorKlaar() {
  if (motor) return motor;
  const houder = document.createElement('div');
  houder.style.cssText = `position:fixed;left:-10000px;top:0;width:${DUIM.w}px;height:${DUIM.h}px;pointer-events:none`;
  houder.setAttribute('aria-hidden', 'true');
  document.body.appendChild(houder);
  const { scene3d } = await import('./scene3d.mjs');
  motor = await scene3d(houder, { pixelRatio: 2 });
  return motor;
}
/** het fototje van een optie als data-URL (PNG); dezelfde keuzes en hetzelfde thema = hetzelfde beeld uit de cache */
export function duim3d(wat, id, k, thema = 'licht') {
  const keuzes = duimKeuzes(wat, id, k), sleutel = `${wat}|${id}|${thema}|${JSON.stringify(keuzes)}`;
  if (CACHE.has(sleutel)) return CACHE.get(sleutel);
  const p = (rij = rij.then(async () => {
    const m = await motorKlaar(), o = ontwerp(keuzes);
    m.toon(o, { ral: o.k.ral, lak: o.k.lak, glasTint: o.k.glasTint }, { focus: duimFocus(wat, o), achtergrond: DUIM.achtergrond[thema] ?? DUIM.achtergrond.licht });
    return m.beeld('image/png');
  }).catch((e) => { console.warn('fototje', wat, id, e); return null; }));
  CACHE.set(sleutel, p);
  return p;
}
export const duimCache = () => CACHE;
