// Het model van één balustrade: uit de keuzes (soort, stijl, vorm, maten, plaats, bevestiging) de lijn (recht, hoek, U
// of schuin langs een trap), de staanders (afstand uit de berekening of vrij), en elk stuk in 3D: staanders, handregel,
// onder- en bovenregel, spijlen, horizontale staven, platen, glas, glasklemmen, U-profiel, voetplaten en consoles.
// Onder een schuin dak kan het begin en/of het einde afgeschuind worden: de handregel volgt het dak (met een knik waar
// hij horizontaal wordt), de staanders, spijlen, staven, platen en het glas worden lager of schuin.
// Coördinaten in mm: x, y in het grondvlak, z omhoog; de lijn begint in de oorsprong en loopt langs +x; de val-kant
// (vide, trapgat) ligt links (+N). Werkt in Node en in de browser.
import { PROFIEL, SOORTEN, STIJL, ANKER, RAND, GLASOPBOUW, PATROON, RANDAFSTAND } from './onderdelen.mjs';
import { NORM, vereisteHoogte, nietBeklimbaar, trapDriehoek } from './normen.mjs';
import { kiesStaander, kiesGlas, kiesAnkerU } from './bereken.mjs';
import { EINDEN, HOEKTYPES, HOEKZIJDEN, OVERGANGEN, LEUNINGEN, geldig, leuningProf } from './opties-catalogus.mjs';
import { eindDetails, hoekBogen, overgangPad, padDeel, EINDMAAT } from './details.mjs';

export const STD = {
  soort: 'spijlen', stijl: 'S1', vorm: 'recht', plaats: 'binnen', L1: 4000, L2: 2500, L3: 2500, hoek: 90, optrede: 180, aantrede: 250,
  H: 1100, bevestiging: 'boven', anker: 'chemisch', cat: 'A', valhoogte: 3, afstand: 'auto', staander: 'auto', tussenruimte: 100,
  handregel: 'stijl', plint: true, glasTint: 'helder', glas: 'auto', ral: '7016', lak: 'fijnstructuur', vloerdikte: 280, plaatsen: true,
  // onder een schuin dak: per uiteinde aan/uit, dakhelling (°), hoogte onder het dak aan de muur (mm), spleet loodrecht op het dak (mm)
  dakBegin: false, dakBeginHelling: 45, dakBeginMuur: 600, dakBeginSpleet: 40,
  dakEind: false, dakEindHelling: 45, dakEindMuur: 600, dakEindSpleet: 40,
  // ondergrond (P1-2): draagvloer en de opbouw erboven (chape, isolatie, tegels) in mm
  ondergrond: 'beton', opbouw: 0,
  // wind buiten (P1-1): vb,0 volgens de postcode (ANB: 23-26 m/s; 26 = de kust, voorzichtig), terrein, hoogte boven het maaiveld (m)
  windVb: 26, terrein: 'II', windHoogte: 6,
  // trap (P1-7): een dichte trapboom tot boven de treden, of een trapplint die de treden volgt
  trapboom: false, trapPlint: true,
  // secties (P2-11): grootste lengte van een gelast deel (vervoer, zinkbad, oven)
  sectieMax: 3000,
  // wat Ian heeft nagekeken (P1-8): ids uit nakijkLijst()
  nagekeken: [],
  // uiteinden, hoeken, overgang trap-bordes (keuze van Ian 2026-11-28; zie opties-catalogus.mjs): het type per uiteinde,
  // de doorloop van de leuning voorbij de paal (mm), de opening tot een muur in het verlengde (mm, -1 = geen muur)
  begin: 'paal', eind: 'paal', eindZelfde: true, beginUitloop: 0, eindUitloop: 0, beginWand: -1, eindWand: -1,
  hoekAType: 'verstek', hoekAR: 300, hoekAZijde: 'vide', hoekBType: 'verstek', hoekBR: 300, hoekBZijde: 'vide',
  overgang: 'knik', Htrap: 900,
};
export const GRENZEN = { L: [600, 12000], H: [900, 1300], hoek: [60, 170], optrede: [140, 220], aantrede: [200, 340], afstand: [300, 2000], tussenruimte: [40, 150], vloerdikte: [180, 400], helling: [15, 60], muur: [0, 2500], spleet: [10, 150], opbouw: [0, 200], windHoogte: [1, 100], sectieMax: [1200, 6000], uitloop: [0, 600], wand: [0, 300], hoekR: [100, 2000], Htrap: [900, 1100] };
export const ONDERGRONDEN = { beton: 'Volle betonplaat', welfsel: 'Holle welfsels', hout: 'Houten roostering', staal: 'Stalen ligger', metselwerk: 'Metselwerk' };
export const VORMEN = { recht: 'Recht', hoek: 'Met een hoek (L)', u: 'Twee hoeken (U)', trap: 'Langs een trap' };
/** muurplaat aan een laag uiteinde onder het dak: lasergesneden 80 x h x 8, 2 ankers M10 in het knieschot */
export const MUURPLAAT = { b: 80, t: 8, onder: 20 };
const r1 = (v) => Math.round(v * 10) / 10;
const klem = (v, [a, b]) => Math.min(b, Math.max(a, v));
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
const deg = (r) => (r * 180) / Math.PI, rad = (g) => (g * Math.PI) / 180;
const DAKVELD = [['Helling', 'helling'], ['Muur', 'muur'], ['Spleet', 'spleet']];

/** keuzes aanvullen en binnen de grenzen houden; geeft { k, meldingen } */
export function normaliseer(in0 = {}) {
  const k = { ...STD, ...in0 }, m = [];
  if (!SOORTEN[k.soort]) k.soort = STD.soort;
  const S = SOORTEN[k.soort];
  if (!S.stijlen.some((s) => s.id === k.stijl)) k.stijl = S.stijlen[0].id;
  const velden = [['L1', GRENZEN.L], ['L2', GRENZEN.L], ['L3', GRENZEN.L], ['H', GRENZEN.H], ['hoek', GRENZEN.hoek], ['optrede', GRENZEN.optrede], ['aantrede', GRENZEN.aantrede], ['tussenruimte', GRENZEN.tussenruimte], ['vloerdikte', GRENZEN.vloerdikte], ['opbouw', GRENZEN.opbouw], ['windHoogte', GRENZEN.windHoogte], ['sectieMax', GRENZEN.sectieMax]];
  for (const e of ['dakBegin', 'dakEind']) for (const [n, g] of DAKVELD) velden.push([e + n, GRENZEN[g]]);
  for (const [veld, gr] of velden) {
    const v = Number(k[veld]);
    const n = Number.isFinite(v) ? klem(Math.round(v), gr) : STD[veld];
    const dakUit = /^dak(Begin|Eind)/.test(veld) && !k[veld.startsWith('dakBegin') ? 'dakBegin' : 'dakEind'];
    if (Number.isFinite(v) && n !== Math.round(v) && (veld !== 'L2' && veld !== 'L3' || k.vorm !== 'recht') && !dakUit) m.push(`${veld} aangepast tot ${n} (mogelijk ${gr[0]}-${gr[1]}).`);
    k[veld] = n;
  }
  if (k.vorm === 'trap') k.L2 = Number(in0.L2) === 0 ? 0 : k.L2; // trap zonder vide erachter
  if (!VORMEN[k.vorm]) k.vorm = 'recht';
  for (const e of ['dakBegin', 'dakEind']) k[e] = k[e] === true || k[e] === 'true' || k[e] === 1;
  if (k.vorm === 'trap') {
    // langs een trap kan alleen het einde (de vide na de trap) onder het dak liggen: zie EISEN.md
    if (k.dakBegin) { m.push('Langs een trap kan alleen het einde (de vide na de trap) onder een schuin dak afgeschuind worden; het begin is uitgezet.'); k.dakBegin = false; }
    if (k.dakEind && !(k.L2 > 0)) { m.push('Een trap zonder vide erna kan niet onder een schuin dak afgeschuind worden; de afschuining is uitgezet.'); k.dakEind = false; }
  }
  if (!['binnen', 'buiten'].includes(k.plaats)) k.plaats = 'binnen';
  if (!['boven', 'zij'].includes(k.bevestiging)) k.bevestiging = 'boven';
  if (!['chemisch', 'keil'].includes(k.anker)) k.anker = 'chemisch';
  if (!NORM.lijnlast[k.cat]) k.cat = 'A';
  if (!ONDERGRONDEN[k.ondergrond]) k.ondergrond = 'beton';
  if (!NORM.windSnelheid.includes(Number(k.windVb))) k.windVb = STD.windVb; else k.windVb = Number(k.windVb);
  if (!NORM.terrein[k.terrein]) k.terrein = STD.terrein;
  for (const b of ['trapboom', 'trapPlint']) k[b] = k[b] === true || k[b] === 'true' || k[b] === 1;
  if (!Array.isArray(k.nagekeken)) k.nagekeken = [];
  k.valhoogte = Number.isFinite(Number(k.valhoogte)) ? Number(k.valhoogte) : 3;
  if (k.anker === 'keil' && k.opbouw > 0 && k.ondergrond === 'beton') m.push(`Door de opbouw van ${k.opbouw} mm past geen keilbout (klemlengte): chemisch anker met een langere stang.`);
  const st = STIJL(k.soort, k.stijl);
  k.hr = k.handregel === 'stijl' || !S.handregels.includes(k.handregel) ? st.handregel : k.handregel;
  // ---- leuning, uiteinden, hoeken en overgang (zie opties-catalogus.mjs)
  const ja = (v) => v === true || v === 'true' || v === 1;
  { const g = geldig('leuning', k.hr, k); if (!g.ok) { m.push(`Leuning ${LEUNINGEN[k.hr]?.titel ?? k.hr}: ${g.reden} De leuning van de stijl is gekozen.`); k.hr = st.handregel; } }
  k.eindZelfde = k.eindZelfde === undefined ? true : ja(k.eindZelfde);
  if (k.eindZelfde) { k.eind = k.begin; k.eindUitloop = k.beginUitloop; }
  for (const kant of ['begin', 'eind']) {
    if (!EINDEN[k[kant]]) k[kant] = 'paal';
    const u = Number(k[kant + 'Uitloop']), w = Number(k[kant + 'Wand']);
    k[kant + 'Uitloop'] = Number.isFinite(u) ? klem(Math.round(u), GRENZEN.uitloop) : 0;
    k[kant + 'Wand'] = Number.isFinite(w) && w >= 0 ? klem(Math.round(w), GRENZEN.wand) : -1;
    const g = geldig('einde', k[kant], k, kant);
    if (!g.ok) { m.push(`${kant === 'begin' ? 'Begin' : 'Einde'}: ${EINDEN[k[kant]].titel} kan hier niet. ${g.reden} De eindpaal is gekozen.`); k[kant] = 'paal'; }
    if (!['paal', 'krul', 'rond', 'terug-muur', 'terug-paal'].includes(k[kant]) || k.soort === 'glasU') k[kant + 'Uitloop'] = 0;
  }
  const nHoek = k.vorm === 'hoek' ? 1 : k.vorm === 'u' ? 2 : 0, th = rad(180 - k.hoek), lengte = [k.L1, k.L2, k.L3];
  for (const [i, X] of ['A', 'B'].entries()) {
    const T = `hoek${X}`;
    if (!HOEKTYPES[k[T + 'Type']]) k[T + 'Type'] = 'verstek';
    if (!HOEKZIJDEN[k[T + 'Zijde']]) k[T + 'Zijde'] = 'vide';
    const R = Number(k[T + 'R']); k[T + 'R'] = Number.isFinite(R) ? klem(Math.round(R), GRENZEN.hoekR) : STD[T + 'R'];
    if (i >= nHoek) continue;
    const g = geldig('hoek', k[T + 'Type'], k);
    if (!g.ok) { m.push(`Hoek ${i + 1}: ${HOEKTYPES[k[T + 'Type']].titel} kan hier niet. ${g.reden} In verstek gezet.`); k[T + 'Type'] = 'verstek'; continue; }
    if (k[T + 'Type'] === 'gebogen') {
      // de boog moet passen: raaklengte ≤ 40 % van de kortste lijn, boog tussen de twee staanders ≤ de grootste staanderafstand van de soort
      const Rmax = Math.floor(Math.min((0.4 * Math.min(lengte[i], lengte[i + 1])) / Math.tan(th / 2), S.maxAfstand / th) / 10) * 10;
      if (k[T + 'R'] > Rmax) { m.push(`Hoek ${i + 1}: straal ${k[T + 'R']} mm past niet (te lange boog of te korte lijn); ${Rmax} mm gekozen.`); k[T + 'R'] = Rmax; }
    }
  }
  if (!OVERGANGEN[k.overgang]) k.overgang = 'knik';
  if (k.overgang !== 'knik') { const g = geldig('overgang', k.overgang, k); if (!g.ok) { if (k.vorm === 'trap' && k.L2 > 0) m.push(`Overgang trap-bordes: ${OVERGANGEN[k.overgang].titel} kan hier niet. ${g.reden} Knik gekozen.`); k.overgang = 'knik'; } }
  const ht = Number(k.Htrap); k.Htrap = Number.isFinite(ht) ? klem(Math.round(ht), [GRENZEN.Htrap[0], Math.max(GRENZEN.Htrap[0], Math.min(GRENZEN.Htrap[1], k.H))]) : STD.Htrap;
  if (k.afstand !== 'auto') { const a = Number(k.afstand); k.afstand = Number.isFinite(a) ? klem(Math.round(a), GRENZEN.afstand) : 'auto'; }
  return { k, meldingen: m };
}

/** de lijn: segmenten met beginpunt, richting, horizontale lengte en helling */
export function segmenten(k) {
  const alfa = k.vorm === 'trap' ? Math.atan(k.optrede / k.aantrede) : 0;
  // per hoek de zijde: een binnenhoek (rond een vide) draait naar de val-kant (+N), een buitenhoek (rond een terras) ervan weg
  const zz = (X) => (k[`hoek${X}Zijde`] === 'balkon' ? -1 : 1);
  const def = k.vorm === 'recht' ? [[k.L1, 0, 0]] : k.vorm === 'hoek' ? [[k.L1, 0, 0], [k.L2, zz('A') * (180 - k.hoek), 0]] : k.vorm === 'u' ? [[k.L1, 0, 0], [k.L2, zz('A') * (180 - k.hoek), 0], [k.L3, zz('B') * (180 - k.hoek), 0]]
    : [[k.L1, 0, alfa], ...(k.L2 > 0 ? [[k.L2, 0, 0]] : [])];
  const segs = []; let p = [0, 0, 0], richting = 0;
  def.forEach(([L, draai, a], i) => {
    richting += rad(draai);
    const d = [Math.cos(richting), Math.sin(richting)], N = [-d[1], d[0], 0];
    const s = { i, p0: [...p], d: [d[0], d[1], 0], N, Lh: L, alfa: a, L3: L / Math.cos(a), draai: draai, T: [d[0] * Math.cos(a), d[1] * Math.cos(a), Math.sin(a)] };
    s.punt = (t) => [s.p0[0] + d[0] * t, s.p0[1] + d[1] * t, s.p0[2] + Math.tan(a) * t];
    segs.push(s); p = s.punt(L);
  });
  // gebogen hoeken: de raaklengte T op beide lijnen (de staanders staan op de raakpunten)
  for (const s of segs) {
    if (!s.i || !s.draai) continue;
    const X = s.i === 1 ? 'A' : 'B';
    if (k[`hoek${X}Type`] !== 'gebogen') continue;
    s.boogR = k[`hoek${X}R`]; s.boogT = s.boogR * Math.tan(rad(Math.abs(s.draai)) / 2); segs[s.i - 1].boogUitT = s.boogT;
  }
  return segs;
}

/** hoogte van de handregel (mm): plat 50x8, rond Ø42,4 of Ø48,3, koker 50x30 liggend, inox Ø42,4, eik 70x27 */
export const HRH = { rond: 42.4, rond48: 48.3, inox: 42.4, plat: 8, koker: 30, hout: 27, geen: 0 };
/** het profiel van de handregel */
export const hrProfiel = leuningProf;
/** de handregel staat op dragers (inox, niet gelast) */
export const opDragers = (k) => (k.soort === 'glasstaal' && k.hr === 'rond') || k.hr === 'inox';
/** de vaste maten in de hoogte (mm boven de vloerlijn of de trapneuslijn), per soort en handregel */
export function hoogtes(k, trap = false) {
  const hr = k.hr, H = trap && k.vorm === 'trap' && k.overgang === 'zwanenhals' ? k.Htrap ?? k.H : k.H, onder = trap ? NORM.openingTrap.v : 70;
  const hrH = HRH[hr] ?? 0;
  const h = { H, hrH, onder };
  if (k.soort === 'glasU') { h.glasOnder = k.bevestiging === 'zij' ? -100 : 10; h.glasBoven = H - (hr === 'rond' ? 30 : 0); h.profiel = 110; return h; }
  if (k.soort === 'glasstaal') {
    h.staanderTop = hr === 'rond' ? H - 42.4 - 50 : H - hrH;
    h.glasOnder = trap ? 50 : 80; h.glasBoven = h.staanderTop - 60;
    return h;
  }
  if (hr === 'inox') { h.staanderTop = H - 42.4 - 50; h.bovenregel = [h.staanderTop - 20, h.staanderTop]; } // inox op dragers van 50 mm boven een bovenregel
  else if (hr === 'hout') { h.staanderTop = H - hrH - 8; h.zadel = [h.staanderTop, h.staanderTop + 8]; h.bovenregel = null; } // eik op een zadel plat 40x8
  else { h.staanderTop = H - hrH; h.bovenregel = hr === 'rond' || hr === 'rond48' ? [H - hrH - 70 - 20, H - hrH - 70] : null; } // koker 40x20 onder de ronde handregel (opening 70)
  h.vulTop = h.bovenregel ? h.bovenregel[0] : h.staanderTop;
  h.onderregel = [onder, onder + 20];
  return h;
}

/**
 * de afschuiningen onder het dak: per uiteinde de helling θ, de hoogte onder het dak aan de muur, de spleet (loodrecht
 * op het dak), de horizontale lengte van het schuine stuk xs (waar het dak H + spleet bereikt, bovenkant handregel), de
 * knik op het hart van de handregel xk, de hoogte aan de muur, of het past en of er een muurplaat komt
 */
export function dakEinden(k, segs) {
  const hrH = hoogtes(k).hrH, uit = [];
  for (const kant of ['begin', 'eind']) {
    const K = kant === 'begin' ? 'dakBegin' : 'dakEind';
    if (!k[K]) continue;
    const s = kant === 'begin' ? segs[0] : segs[segs.length - 1];
    const th = rad(k[K + 'Helling']), c = Math.cos(th), tn = Math.tan(th), muur = k[K + 'Muur'], spleet = k[K + 'Spleet'];
    const xs = (k.H + spleet / c - muur) / tn; // de bovenkant van de balustrade bereikt H
    const top0 = muur - spleet / c; // bovenkant aan de muur
    const topWand = Math.max(top0, NORM.dakWand.v); // te laag: geklemd (en rood in de berekening)
    const z0h = topWand - hrH / (2 * c); // hart van de handregel aan de muur
    const xk = (k.H - hrH / 2 - z0h) / tn; // knik op het hart
    uit.push({ kant, sleutel: K, seg: s.i, hoek: k[K + 'Helling'], th, c, tn, muur, spleet, xs, xk, top0, topWand, z0h, hrH, nodig: xs > 1 && xk > 1, verticaal: spleet / c });
  }
  for (const e of uit) {
    const s = segs[e.seg], ander = uit.find((x) => x !== e && x.seg === e.seg && x.nodig);
    const som = e.xs + (ander ? ander.xs : 0), max = s.Lh - NORM.dakVlak.v;
    e.beschikbaar = max - (ander ? ander.xs : 0);
    e.past = !e.nodig || som <= max;
    const f = e.past ? 1 : max / som;
    e.xkE = Math.max(1, e.xk * f); // past het niet, dan wordt het schuine stuk korter en steiler (rood)
    e.tanE = e.nodig ? (k.H - hrH / 2 - e.z0h) / e.xkE : e.tn; e.thE = Math.atan(e.tanE); e.cE = Math.cos(e.thE);
    e.muurplaat = e.nodig && k.soort !== 'glasU' && e.topWand < NORM.dakStaander.v;
    // waar de onderkant van de handregel horizontaal wordt (binnenhoek van de knik), en waar het dak H + 110 bereikt
    e.xOnder = (k.H - hrH + hrH / (2 * e.cE) - e.z0h) / e.tanE;
    e.x110 = (k.H + NORM.dakVolleHoogte.v / e.c - e.muur) / e.tn;
    e.tKnik = e.kant === 'begin' ? e.xkE : s.Lh - e.xkE;
  }
  return uit;
}

/**
 * verlaging op t in segment s door de afschuiningen: v = hoe veel de onderkant van de handregel lager ligt dan
 * normaal (H - hrH), d = hoe veel het hart lager ligt, th = de helling (°), sig = +1 als de onderkant stijgt met t
 */
export function verlaging(o, s, t) {
  let v = 0, d = 0, th = 0, sig = 0;
  for (const e of o.dak ?? []) {
    if (!e.nodig || e.seg !== s.i) continue;
    const x = e.kant === 'begin' ? t : s.Lh - t, hart = e.z0h + x * e.tanE, H = o.k.H;
    const dv = (H - e.hrH) - (hart - e.hrH / (2 * e.cE)), dd = (H - e.hrH / 2) - hart;
    if (dv > v) { v = dv; th = deg(e.thE); sig = e.kant === 'begin' ? 1 : -1; }
    if (dd > d) d = dd;
  }
  return { v, d, th, sig };
}
/** de t-waarden in segment s waar de verlaging knikt (binnenhoek van de handregel) */
const knikT = (o, s) => (o.dak ?? []).filter((e) => e.nodig && e.seg === s.i).map((e) => (e.kant === 'begin' ? e.xOnder : s.Lh - e.xOnder));
/** normaal van het schuine snijvlak (onderkant van de handregel) op t, of null */
const snijDak = (s, vl) => (vl.v > 0.05 ? [-vl.sig * Math.tan(rad(vl.th)) * s.d[0], -vl.sig * Math.tan(rad(vl.th)) * s.d[1], 1] : null);
/** een stuklijn [t, z] van ta tot tb voor een stuksgewijs lineaire f, met de knikken en (optioneel) de snijpunten met 'niveau' */
function stuklijn(ts0, ta, tb, f, niveau = null, g = null, vereenvoudig = true) {
  let ts = [ta, ...ts0.filter((t) => t > ta + 0.5 && t < tb - 0.5), tb].sort((a, b) => a - b);
  if (niveau != null) {
    const extra = [];
    for (let i = 0; i < ts.length - 1; i++) { const a = g(ts[i]) - niveau, b = g(ts[i + 1]) - niveau; if (a * b < 0) extra.push(ts[i] + ((ts[i + 1] - ts[i]) * a) / (a - b)); }
    ts = [...ts, ...extra].sort((a, b) => a - b);
  }
  const pts = ts.map((t) => [t, f(t)]);
  if (!vereenvoudig) return pts;
  // punten op een rechte lijn weglaten
  return pts.filter((p, i) => i === 0 || i === pts.length - 1 || Math.abs((pts[i + 1][1] - pts[i - 1][1]) * (p[0] - pts[i - 1][0]) - (p[1] - pts[i - 1][1]) * (pts[i + 1][0] - pts[i - 1][0])) > 1e-3 * (pts[i + 1][0] - pts[i - 1][0]));
}
/** een vlak paneel tussen ta en tb, van z0 tot een (schuine) bovenrand; uv = de omtrek in het vlak (u langs de lijn) */
function paneelVorm(s, offN, z0, boven) {
  const P = (t, z) => add(add(s.punt(t), s.N, offN), [0, 0, z]);
  const ta = boven[0][0], tb = boven[boven.length - 1][0];
  const pts = [P(ta, z0), P(tb, z0), ...boven.slice().reverse().map(([t, z]) => P(t, z))];
  const hs = boven.map(([, z]) => z - z0), recht = boven.length === 2 && Math.abs(hs[0] - hs[1]) < 0.5;
  const uv = recht ? null : [[0, 0], [tb - ta, 0], ...boven.slice().reverse().map(([t, z]) => [t - ta, z - z0])];
  return { pts, uv, w: tb - ta, h: Math.max(...hs), hA: hs[0], hB: hs[hs.length - 1] };
}

/** het hele ontwerp */
export function ontwerp(keuzes = {}) {
  const { k, meldingen } = normaliseer(keuzes);
  const S = SOORTEN[k.soort], st = STIJL(k.soort, k.stijl), segs = segmenten(k);
  const o = { k, S, st, segs, meldingen, staanders: [], delen: [], panelen: [], klemmen: [], platen: [], ankers: [], muurAnkers: [], openingen: [], vulling: [], secties: [], werfnaden: [], bogen: [], einden: {}, eindKoop: [], kappen: [], hoeken: 0, knikken: 0, lengte: segs.reduce((t, s) => t + s.L3, 0) };
  o.hoeken = segs.filter((s) => s.i > 0 && s.draai).length; o.knikken = segs.filter((s, i) => i > 0 && s.alfa !== segs[i - 1].alfa).length;
  o.trapLengte = segs.filter((s) => s.alfa).reduce((t, s) => t + s.L3, 0);
  o.vereist = vereisteHoogte(k); o.klim = nietBeklimbaar(k);
  if (k.vorm === 'trap') { o.treden = Math.max(1, Math.round(segs[0].Lh / k.aantrede)); o.trede = { g: segs[0].Lh / o.treden, r: (segs[0].Lh / o.treden) * Math.tan(segs[0].alfa) }; }
  o.dak = dakEinden(k, segs); o.dakKnikken = o.dak.filter((e) => e.nodig).length;
  // onder het dak: een muurplaat als Ian ze kiest, flenzen in plaats van een muurplaat bij 'tegen de muur: flenzen'
  for (const e of o.dak) { if (e.nodig && k[e.kant] === 'muur-plaat' && k.soort !== 'glasU') e.muurplaat = true; if (k[e.kant] === 'muur-flens') e.muurplaat = false; }
  for (const e of o.dak) if (!e.nodig) meldingen.push(`${e.kant === 'begin' ? 'Begin' : 'Einde'}: het dak staat aan de muur al hoog genoeg (${e.muur} mm ≥ H + spleet); er is geen afschuining nodig.`);
  o.vl = (s, t) => verlaging(o, s, t);
  o.hrProf = hrProfiel(k);
  const q = NORM.lijnlast[k.cat];
  if (k.soort === 'glasU') return glasU(o, q);
  // ---------------------------------------------------------------- staanders en hun afstand
  const keus = kiesStaander(k);
  o.staander = keus; const P = PROFIEL[keus.prof];
  o.ankerType = keus.anker; o.voet = keus.voet;
  const zij = k.bevestiging === 'zij', opb = k.opbouw ?? 0, diep = !zij && opb > 40;
  // randafstand (P1-5): de voorste ankers op c ≥ 100 mm van de vloerrand; het staanderhart staat dus op c + e
  const e0 = zij ? 0 : keus.voet.b / 2 - 25;
  o.rand = zij ? { hart: 0, c: 60, e: 0 } : { hart: RANDAFSTAND.c + e0, c: RANDAFSTAND.c, e: e0 };
  o.ankerLengte = ankerLengte(o, keus.voet.t);
  const tWand = zij ? P.b / 2 : Math.max(P.b / 2, keus.voet.b / 2 + 5); // eindstaander tegen het knieschot: de voetplaat blijft uit de muur
  const bp = zij ? P.b : keus.voet.b; // breedte van de voet langs de lijn
  for (const s of segs) {
    const eerste = s.i === 0, laatste = s.i === segs.length - 1, trap = !!s.alfa && !zij, naTrap = !zij && s.i > 0 && !!segs[s.i - 1].alfa && !s.alfa;
    const eA = eerste ? o.dak.find((e) => e.nodig && e.kant === 'begin') : null, eB = laatste ? o.dak.find((e) => e.nodig && e.kant === 'eind') : null;
    // langs de trap (P2-1): de voetplaat ligt volledig op een trede; de knikstaander staat op de laatste trede
    const tBegin = eerste ? (eA ? tWand : trap ? Math.max(P.b, bp) / 2 : P.b / 2) : naTrap ? -bp / 2 : 0;
    // tegen de muur: een muurplaat of flenzen in plaats van de eindstaander; een gebogen hoek: een staander op elk raakpunt
    const FL = EINDMAAT.flens.t, muurA = eerste && k.begin.startsWith('muur-'), muurB = laatste && k.eind.startsWith('muur-');
    let begin = eA?.muurplaat || (muurA && k.begin === 'muur-plaat') ? { t: MUURPLAAT.t / 2, w: MUURPLAAT.t, muur: true } : muurA ? { t: FL / 2, w: FL, muur: true, flens: true } : { t: tBegin, w: P.b };
    if (!eerste && s.boogT) begin = { t: s.boogT, w: P.b, boog: true };
    const tEinde = laatste ? s.Lh - (eB ? tWand : trap ? Math.max(P.b, bp) / 2 : P.b / 2) : trap ? s.Lh - bp / 2 : s.Lh;
    let einde = eB?.muurplaat || (muurB && k.eind === 'muur-plaat') ? { t: s.Lh - MUURPLAAT.t / 2, w: MUURPLAAT.t, muur: true } : muurB ? { t: s.Lh - FL / 2, w: FL, muur: true, flens: true } : { t: tEinde, w: P.b };
    if (!laatste && s.boogUitT) einde = { t: s.Lh - s.boogUitT, w: P.b };
    // een staander onder elke knik van de handregel (als er plaats is)
    const vast = [begin];
    for (const e of [eA, eB].filter(Boolean).sort((a, b) => a.tKnik - b.tKnik)) {
      const v = vast[vast.length - 1];
      if (e.tKnik - v.t >= (v.w + P.b) / 2 + 60 && einde.t - e.tKnik >= (einde.w + P.b) / 2 + 60) vast.push({ t: e.tKnik, w: P.b, knik: true });
    }
    vast.push(einde);
    const g = trap ? o.trede.g : 0;
    const alle = [vast[0]];
    for (let i = 1; i < vast.length; i++) {
      const a = vast[i - 1], b = vast[i];
      if (trap) {
        // tussenstaanders midden op een trede, om de kt treden (kt · g + g/2 ≤ a · cos α)
        const kt = Math.max(1, Math.floor((keus.a * Math.cos(s.alfa) - g / 2) / g));
        for (let tr = kt; (tr + 0.5) * g < b.t - g / 2; tr += kt) if ((tr + 0.5) * g > a.t + g / 2) alle.push({ t: (tr + 0.5) * g, w: P.b });
        alle.push(b); continue;
      }
      const span3 = (b.t - a.t) / Math.cos(s.alfa), n = Math.max(1, Math.ceil(span3 / keus.a - 1e-6));
      for (let j = 1; j <= n; j++) alle.push(j === n ? b : { t: a.t + ((b.t - a.t) * j) / n, w: P.b });
    }
    s.steunen = alle; s.posten = alle.map((x) => x.t);
    s.velden = alle.slice(1).map((b, j) => ({ ta: alle[j].t + alle[j].w / 2, tb: b.t - b.w / 2, muurA: !!alle[j].muur, muurB: !!b.muur }));
    s.veld3 = Math.max(...alle.slice(1).map((b, j) => (b.t - alle[j].t) / Math.cos(s.alfa))); s.veldH = Math.max(...alle.slice(1).map((b, j) => b.t - alle[j].t));
    const zTrede = (t) => (trap ? Math.min(o.treden - 1, Math.max(0, Math.floor((t + 1e-6) / g))) * o.trede.r : null);
    alle.forEach((x, j) => { if ((j === 0 && !eerste && !x.boog) || x.muur) return; const zt = zTrede(x.t); o.staanders.push({ seg: s.i, t: x.t, p: s.punt(x.t), zVoet: zt == null ? null : s.p0[2] + zt, trede: zt == null ? null : Math.round(zt / o.trede.r) + 1, hoek: j === alle.length - 1 && !laatste, eind: (eerste && j === 0) || (laatste && j === alle.length - 1), kant: eerste && j === 0 ? 'begin' : laatste && j === alle.length - 1 ? 'eind' : null, boog: !!x.boog || (j === alle.length - 1 && !laatste && !!s.boogUitT), knik: !!x.knik, wand: (eA && eerste && j === 0) || (eB && laatste && j === alle.length - 1) }); });
  }
  o.afstand = Math.max(...segs.map((s) => s.veld3));
  const h = hoogtes(k);
  const offN = zij ? 10 + 30 + P.h / 2 : 0; // zij: plaat 10 + afstandhouder 30 voor de vloerrand
  o.offN = offN;
  // de handregel inkorten: tegen een paal met kap, tegen de flens, aan een gebogen hoek en aan de overgang trap-bordes
  const sA = segs[0], sB = segs[segs.length - 1];
  if (k.begin.startsWith('paal-')) sA.hrVan = sA.steunen[0].t + P.b / 2; else if (k.begin === 'muur-flens') sA.hrVan = EINDMAAT.flens.t;
  if (k.eind.startsWith('paal-')) sB.hrTot = sB.steunen[sB.steunen.length - 1].t - P.b / 2; else if (k.eind === 'muur-flens') sB.hrTot = sB.Lh - EINDMAAT.flens.t;
  for (const s of segs) { if (s.boogT) s.hrVan = s.boogT; if (s.boogUitT) s.hrTot = s.Lh - s.boogUitT; }
  o.overgang = overgangPad(o, { P, offN, hoogtes, knikT: k.vorm === 'trap' && segs.length > 1 ? segs[0].steunen[segs[0].steunen.length - 1].t : 0 });
  if (o.overgang) { segs[0].hrTot = o.overgang.trapTot; segs[1].hrVan = o.overgang.videVan; o.dipF = { seg: 1, f: o.overgang.dip }; }
  const NN = (s) => s.N;
  const buiten = k.plaats === 'buiten', dGat = buiten ? 10 : 6;
  // staanders
  for (const [i, sp] of o.staanders.entries()) {
    const s = segs[sp.seg], hh = hoogtes(k, !!s.alfa), voet = add(sp.p, NN(s), offN), vl = o.vl(s, sp.t);
    const kapE = !!sp.kant && k[sp.kant].startsWith('paal-'), drager = opDragers(k) && !kapE;
    const zb = (sp.zVoet ?? sp.p[2]) - (diep ? opb : 0); // onderkant van de voetplaat (absoluut)
    const z1 = kapE ? hh.H + EINDMAAT.kapBoven.v : hh.staanderTop - vl.v + (o.overgang?.soort === 'zwanenhals' && sp.seg === 0 && sp.hoek ? o.overgang.sagitta : 0), za = zij ? sp.p[2] - 250 - opb : zb + o.voet.t;
    const schuin = vl.v > 0.5 && !drager && !sp.knik;
    const deel = { rol: 'staander', prof: keus.prof, a: [voet[0], voet[1], za], b: [voet[0], voet[1], voet[2] + z1], zaag: [0, schuin ? r1(vl.th) : 0], zin: [1, 1], seg: s.i, N: s.N, cat: 'basis', nr: i, trede: sp.trede, ...(schuin ? { snijB: snijDak(s, vl), dak: { hoek: r1(vl.th) } } : {}) };
    // ontluchtingsgaten (P2-10): diagonaal onder en boven, en achter elke regel (de regel is open in de staander)
    const L = deel.b[2] - deel.a[2], regels = k.soort === 'spijlen' || (k.soort === 'staven' && st.vulling === 'plaat') ? [hh.onderregel ? (hh.onderregel[0] + hh.onderregel[1]) / 2 : null, k.soort === 'spijlen' && hh.bovenregel ? (hh.bovenregel[0] + hh.bovenregel[1]) / 2 : null].filter((x) => x != null) : [];
    if (kapE) { deel.kantEind = sp.kant; if (k[sp.kant] === 'paal-schuin') { const u = sp.kant === 'begin' ? s.d.map((x) => -x) : s.d, tn = Math.tan(rad(30)); deel.zaag = [0, 30]; deel.snijB = [u[0] * tn, u[1] * tn, 1]; } }
    deel.ontlucht = [{ z: 25, d: dGat, kant: 'onder' }, { z: Math.round(L - 25), d: dGat, kant: 'boven' }, ...regels.map((z) => ({ z: Math.round(voet[2] + z - deel.a[2]), d: dGat, kant: 'achter de regel' }))];
    o.delen.push(deel);
    if (zij) {
      o.platen.push({ rol: 'console', seg: s.i, p: add(sp.p, s.N, 5), N: s.N, d: s.d, w: P.b + 60, h: 230, t: 10, z: [sp.p[2] - 250 - opb, sp.p[2] - 20 - opb], cat: 'zij', gaten: [[0, -60], [0, -190]] });
      // P2-6: de afstandhouders 170 mm uit elkaar (40 en 210 mm onder de vloerpas), het moment gaat als koppel
      for (const zz of [-40, -210]) o.delen.push({ rol: 'afstandhouder', prof: 'koker40x40x3', a: add(add(sp.p, s.N, 10), [0, 0, zz - opb]), b: add(add(sp.p, s.N, 40), [0, 0, zz - opb]), zaag: [0, 0], zin: [1, 1], seg: s.i, N: s.N, cat: 'zij', dwars: true });
    } else {
      const vp = o.voet;
      o.platen.push({ rol: 'voetplaat', seg: s.i, p: [sp.p[0], sp.p[1], zb], N: s.N, d: s.d, w: vp.b, h: vp.l, t: vp.t, z: [zb, zb + vp.t], cat: 'basis', gaten: vp.gaten, trede: sp.trede });
    }
    for (const gg of (zij ? [[0, -60], [0, -190]] : o.voet.gaten)) o.ankers.push({ p: zij ? add(add(sp.p, [0, 0, gg[1] - opb], 1), s.N, 0) : [...add(add(sp.p, s.d, gg[0]), s.N, gg[1]).slice(0, 2), zb], richting: zij ? s.N.map((x) => -x) : [0, 0, -1], seg: s.i, zij });
    if (drager) o.delen.push({ rol: 'drager', prof: 'koop', koop: 'handregeldrager', a: [voet[0], voet[1], voet[2] + z1], b: [voet[0], voet[1], voet[2] + z1 + 50], seg: s.i, N: s.N, cat: 'basis' });
  }
  // handregel per segment (verstek op de hoeken en de knik van de trap; onder het dak een knik waar hij horizontaal wordt)
  for (const s of segs) {
    const hs = hoogtes(k, !!s.alfa);
    if (k.hr === 'hout') handregel(o, s, (t) => hs.zadel[0] + 4 - o.vl(s, t).d, offN, { prof: 'plat40x8z', rol: 'zadel' });
    handregel(o, s, (t) => hs.H - hs.hrH / 2 - o.vl(s, t).d, offN, { prof: o.hrProf });
  }
  if (o.overgang) o.delen.push(padDeel('handregelboog', o.hrProf, o.overgang.r, 0, segs[0].N, { cat: 'trap', vlak: 'verticaal', buigvlak: 'zacht', overgang: o.overgang.soort }));
  // muurplaat aan een uiteinde tegen de muur (niet onder het dak)
  for (const kant of ['begin', 'eind']) if (k[kant] === 'muur-plaat' && !o.dak.some((e) => e.kant === kant && e.muurplaat)) muurplaatEind(o, kant, offN);
  // muurplaten aan de lage uiteinden
  for (const e of o.dak.filter((x) => x.muurplaat)) muurplaat(o, e, offN);
  // de vulling per veld
  for (const s of segs) {
    const hh = hoogtes(k, !!s.alfa), helling = deg(s.alfa), cat = s.alfa ? 'trap' : 'basis';
    for (const [j, vd] of s.velden.entries()) {
      const ta = vd.ta, tb = vd.tb, wH = tb - ta; // vrije breedte (horizontaal)
      const pa = (z) => add(add(s.punt(ta), s.N, offN), [0, 0, z]), pb = (z) => add(add(s.punt(tb), s.N, offN), [0, 0, z]);
      const veld = { seg: s.i, j, wH, ta, tb, muurA: vd.muurA, muurB: vd.muurB, schuin: o.vl(s, ta).v > 0.5 || o.vl(s, tb).v > 0.5 };
      if (k.soort === 'spijlen') vulSpijlen(o, k, s, veld, hh, pa, pb, helling, cat, offN);
      else if (k.soort === 'staven') vulStaven(o, k, s, veld, hh, pa, pb, helling, cat, offN, st);
      else vulGlas(o, k, s, veld, hh, pa, pb, helling, offN);
      // langs de trap (P1-7): een plint die de treden volgt, onder de onderste regel of het glas
      if (s.alfa && !k.trapboom && k.trapPlint) trapPlint(o, s, veld, k.soort === 'glasstaal' ? hh.glasOnder - 10 : hh.onder, offN);
    }
  }
  // gebogen hoeken, uiteinden en de opening tot een muur in het verlengde
  hoekBogen(o, { P, offN, hoogtes });
  eindDetails(o, { P, offN, hoogtes });
  for (const kant of ['begin', 'eind']) { const w = k[kant + 'Wand']; if (w >= 0 && !k[kant].startsWith('muur-')) o.openingen.push({ wat: `${kant === 'begin' ? 'begin' : 'einde'}: tussen de balustrade en de muur in het verlengde`, mm: w, max: NORM.opening.v }); }
  // openingen tussen de staander en de vulling, en onderaan
  o.openingen.push({ wat: k.soort === 'glasstaal' ? 'onder het glas' : plintAan(k, o) ? 'onder de plint' : 'onder de onderregel', mm: k.soort === 'glasstaal' ? hoogtes(k).glasOnder : plintAan(k, o) ? 50 : hoogtes(k).onder, max: NORM.opening.v });
  if (o.staanders.some((x) => x.wand)) o.openingen.push({ wat: 'tussen het knieschot en de eindstaander', mm: r1(tWand - P.b / 2), max: NORM.opening.v });
  if (zij) { const dv = k.soort === 'spijlen' ? PROFIEL[st.spijl].h : k.soort === 'glasstaal' ? GLASOPBOUW[kiesGlas(k).opbouw].dikte : 3; o.openingen.push({ wat: 'tussen de vloerrand en de vulling (zijmontage, horizontaal)', mm: r1(offN - dv / 2), max: NORM.opening.v }); }
  // gaten voor de glasklemmen (blindklinkmoer M8) in de staander waar de klem zit (niet op een muurplaat)
  for (const kl of o.klemmen) {
    if (kl.muur) continue;
    let best = null, bd = Infinity;
    for (const d of o.delen) if (d.rol === 'staander') { const dd = Math.hypot(d.a[0] - kl.p[0], d.a[1] - kl.p[1]); if (dd < bd) { bd = dd; best = d; } }
    if (best) (best.gaten ??= []).push({ z: Math.round(kl.p[2] - best.a[2]), kant: kl.d });
  }
  if (k.vorm === 'trap') { o.openingen.push({ wat: 'trapneus tot de onderste regel (trap)', mm: hoogtes(k, true).onder, max: NORM.openingTrap.v, trap: true }); trapOpening(o, k.soort === 'glasstaal' ? hoogtes(k, true).glasOnder : hoogtes(k, true).onder); }
  o.glas = k.soort === 'glasstaal' ? kiesGlas(k) : null;
  o.openingen = uniek(o.openingen);
  vullingVoorBerekening(o, P);
  secties(o, P);
  return o;
}

/** lengte van de ankerstang (mm) bij een chemisch anker: opbouw (≤ 40) + voetplaat + hef + 25 (moer, ring, uitsteek), naar de handelslengte (AANNAME) */
function ankerLengte(o, t) {
  const k = o.k, A = ANKER[o.ankerType]; if (!A?.mortel) return null;
  const opb = k.bevestiging === 'zij' || k.opbouw > 40 ? 0 : k.opbouw ?? 0, nodig = opb + t + A.hef + 25;
  return [130, 160, 210, 260, 300].find((x) => x >= nodig) ?? 300;
}

/**
 * trapplint (P1-7): lasergesneden plaat 4 mm onder de onderste regel (of het glas) die de treden volgt, 30 mm boven elke
 * trede en 30 mm voor elk stootbord, zodat de driehoek trede / stootbord / regel dicht is. topV = bovenkant boven de neuslijn.
 */
function trapPlint(o, s, veld, topV, offN) {
  const { g, r } = o.trede, tan = Math.tan(s.alfa), sp = NORM.trapPlintSpeling.v, n = o.treden;
  const ta = veld.ta + 2, tb = veld.tb - 2; if (tb - ta < 20) return;
  const top = (t) => t * tan + topV, niveau = (t) => Math.min(n - 1, Math.max(0, Math.floor((t + sp) / g))) * r + sp, bodem = (t) => Math.min(niveau(t), top(t) - 15);
  const ts = new Set([ta, tb]);
  for (let i = 1; i < n; i++) { const R = i * g - sp; if (R > ta && R < tb) ts.add(R); }
  for (let i = 0; i < n; i++) { const tx = (i * r + sp - topV + 15) / tan; if (tx > ta && tx < tb) ts.add(tx); }
  const bod = [];
  for (const t of [...ts].sort((a, b) => a - b)) {
    const L = bodem(t - 1e-6), R = bodem(t + 1e-6);
    if (t === ta) bod.push([t, R]); else if (t === tb) bod.push([t, L]); else { bod.push([t, L]); if (Math.abs(R - L) > 0.01) bod.push([t, R]); }
  }
  const P = (t, z) => [s.p0[0] + s.d[0] * t + s.N[0] * offN, s.p0[1] + s.d[1] * t + s.N[1] * offN, s.p0[2] + z];
  const omtrek = [[ta, top(ta)], [tb, top(tb)], ...bod.slice().reverse()], zmin = Math.min(...bod.map((x) => x[1]));
  const stukken = [];
  for (let i = 0; i < bod.length - 1; i++) { const [t1, z1] = bod[i], [t2, z2] = bod[i + 1]; if (t2 - t1 > 0.5) stukken.push([P(t1, z1), P(t2, z2), P(t2, top(t2)), P(t1, top(t1))]); }
  o.panelen.push({ rol: 'trapplint', patroon: 'vlak', pts: omtrek.map(([t, z]) => P(t, z)), uv: omtrek.map(([t, z]) => [t - ta, z - zmin]), stukken, dikte: 4, seg: s.i, N: s.N, w: tb - ta, h: Math.max(top(ta), top(tb)) - zmin, helling: r1(deg(s.alfa)), cat: 'trap', trapplint: true, treden: bod.length });
}
/** de driehoek trede / stootbord / onderste regel langs de trap als opening (P1-7); v = onderkant boven de neuslijn */
function trapOpening(o, v) {
  const k = o.k, { g, r } = o.trede, d = trapDriehoek(r, g, v), plint = !k.trapboom && k.trapPlint && k.soort !== 'glasU';
  const mm = k.trapboom ? 0 : plint ? NORM.trapPlintSpeling.v : d;
  o.openingen.push({ wat: 'driehoek trede / stootbord / onderste regel (trap)', mm: r1(mm), max: NORM.openingTrapDriehoek.v, trap: true, bron: NORM.openingTrapDriehoek.bron,
    formule: k.trapboom ? 'dichte trapboom tot boven de treden: geen driehoek' : plint ? `trapplint volgt de treden op ${NORM.trapPlintSpeling.v} mm (zonder plint: ingeschreven cirkel Ø${Math.round(d)} mm)` : `ingeschreven cirkel 2ρ = a + b − c, a = ${Math.round(g)} · (1 + ${Math.round(v)} / ${Math.round(r)}), b = ${Math.round(r)} + ${Math.round(v)}: Ø${Math.round(d)} mm ≤ ${NORM.openingTrapDriehoek.v} mm`,
    uitleg: 'Een kind kan tussen de trede en de onderste regel door: zet de trapplint aan, of monteer tegen een dichte trapboom.' });
}
/** de vulling voor de puntlast Qk,h2 (P1-6): spijl, staaf, regel, plaat, plint */
function vullingVoorBerekening(o) {
  const k = o.k, st = o.st, velden = o.segs.flatMap((s) => (s.velden ?? []).map((v) => (v.tb - v.ta) / Math.cos(s.alfa))), vw = velden.length ? Math.max(...velden) : 1000;
  const lang = (d) => Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1], d.b[2] - d.a[2]);
  if (k.soort === 'spijlen') {
    const sp = o.delen.filter((d) => d.rol === 'spijl'); o.spijlLengte = sp.length ? Math.max(...sp.map(lang)) : k.H - 100;
    o.vulling.push({ soort: 'staaf', wat: 'Spijl', prof: st.spijl, L: o.spijlLengte }, { soort: 'regel', wat: 'Onderregel', prof: 'koker40x20x2', L: vw });
  } else if (k.soort === 'staven') {
    if (st.vulling === 'staven') o.vulling.push({ soort: 'staaf', wat: 'Horizontale staaf', prof: st.staaf, L: vw });
    else o.vulling.push({ soort: 'regel', wat: 'Onderregel', prof: 'koker40x20x2', L: vw });
  }
  for (const rol of ['plaat', 'plint', 'trapplint']) {
    const p = o.panelen.filter((x) => x.rol === rol).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (p) o.vulling.push({ soort: 'plaat', wat: rol === 'plaat' ? `Plaat ${PATROON[p.patroon]?.naam ?? ''}` : rol === 'plint' ? 'Plint' : 'Trapplint', t: p.dikte, h: p.h, L: p.w, open: PATROON[p.patroon]?.open ?? 0, randen: rol === 'trapplint' ? 3 : 2 });
  }
}
/**
 * secties (P2-11): elk gelast deel ten hoogste sectieMax lang (vervoer, trapgat, zinkbad, oven); een werfnaad op een
 * staander (geboute lip in de regels, insteekmof in de handregel) en op elke hoek of knik; buiten om de ± 6 m een
 * uitzetvoeg (sleufgaten in de lip, voeg 10 mm). De handregel wordt op elke werfnaad in een veld gesplitst.
 */
function secties(o, P) {
  const k = o.k, max = k.sectieMax ?? 3000, buiten = k.plaats === 'buiten';
  let nr = 1;
  for (const s of o.segs) {
    const pts = s.posten ?? [0, s.Lh];
    let van = 0;
    if (s.i > 0) o.werfnaden.push({ seg: s.i, t: 0, soort: s.draai ? 'hoek' : 'knik' });
    for (let j = 1; j < pts.length; j++) {
      if ((pts[j] - van) / Math.cos(s.alfa) > max && j > 1 && pts[j - 1] > van + 1) {
        const t = pts[j - 1];
        o.secties.push({ nr: nr++, seg: s.i, van, tot: t });
        o.werfnaden.push({ seg: s.i, t, soort: 'veld' });
        if (P) { splitsHandregel(o, s.i, t + P.b / 2); if (k.hr === 'hout') splitsHandregel(o, s.i, t + P.b / 2, 'zadel'); }
        van = t;
      }
    }
    o.secties.push({ nr: nr++, seg: s.i, van, tot: s.Lh });
  }
  for (const x of o.secties) { const s = o.segs[x.seg]; x.lengte = (x.tot - x.van) / Math.cos(s.alfa); x.staanders = o.staanders.filter((p) => p.seg === x.seg && p.t >= x.van - 1 && p.t <= x.tot + 1).length; }
  let sinds = 0;
  o.werfnaden.forEach((n, i) => { sinds += o.secties[i].lengte; if (buiten && sinds >= 6000 - 1) { n.uitzet = true; sinds = 0; } });
}
/** de handregel van segment seg in twee stukken op t (werfnaad met insteekmof) */
function splitsHandregel(o, seg, t, rol = 'handregel') {
  const s = o.segs[seg], proj = (p) => (p[0] - s.p0[0]) * s.d[0] + (p[1] - s.p0[1]) * s.d[1];
  const i = o.delen.findIndex((d) => d.rol === rol && d.seg === seg && Math.min(proj(d.a), proj(d.b)) < t - 1 && Math.max(proj(d.a), proj(d.b)) > t + 1);
  if (i < 0) return;
  const d = o.delen[i], ta = proj(d.a), tb = proj(d.b), f = (t - ta) / (tb - ta), m = d.a.map((x, j) => x + (d.b[j] - x) * f);
  const A = { ...d, b: m, zaag: [d.zaag[0], 0], zin: [d.zin[0], 1], vlakB: null, snijB: null, werfnaad: 'B' }, B = { ...d, a: m, zaag: [0, d.zaag[1]], zin: [1, d.zin[1]], vlakA: null, snijA: null, werfnaad: 'A' };
  if (d.dak) { A.dak = { ...d.dak, horizontaal: Math.round(Math.abs(t - ta)) }; B.dak = { ...d.dak, horizontaal: Math.round(Math.abs(tb - t)) }; }
  if (d.L) { A.L = d.L * f; B.L = d.L * (1 - f); }
  o.delen.splice(i, 1, A, B);
}

/**
 * de handregel van één segment, in stukken tussen de uiteinden en de knikken onder het dak; hart(t) = hoogte van het
 * hart boven de lijn. Op de hoeken en de trapknik verstek (de helft van de hoek), onder het dak: aan de muur schuin
 * (verticaal tegen het knieschot), op de knik verstek (de helft van de helling).
 */
function handregel(o, s, hart, offN, { prof, koop = null, rol = 'handregel' }) {
  const segs = o.segs, eerste = s.i === 0, laatste = s.i === segs.length - 1;
  const [vA, vB] = verstekken(segs, s);
  const eA = eerste ? o.dak.find((e) => e.nodig && e.kant === 'begin') : null, eB = laatste ? o.dak.find((e) => e.nodig && e.kant === 'eind') : null;
  const eigenA = s.hrVan != null && !eA, eigenB = s.hrTot != null && !eB;
  const grens = [{ t: s.hrVan ?? 0, zaag: eA ? deg(eA.thE) : eigenA ? 0 : vA, vlak: eA || eigenA ? null : !eerste && (s.draai ? 'plan' : 'helling'), muur: !!eA }];
  for (const e of [eA, eB].filter(Boolean).sort((a, b) => a.tKnik - b.tKnik)) grens.push({ t: e.tKnik, zaag: deg(e.thE) / 2, vlak: 'helling', knik: e });
  grens.push({ t: s.hrTot ?? s.Lh, zaag: eB ? deg(eB.thE) : eigenB ? 0 : vB, vlak: eB || eigenB ? null : !laatste && (segs[s.i + 1].draai ? 'plan' : 'helling'), muur: !!eB });
  const P = (t) => add(add(s.punt(t), s.N, offN), [0, 0, hart(t)]);
  for (let i = 0; i < grens.length - 1; i++) {
    const a = grens[i], b = grens[i + 1];
    if (b.t - a.t < 1) continue;
    const pa = P(a.t), pb = P(b.t), schuin = Math.abs((pb[2] - s.punt(b.t)[2]) - (pa[2] - s.punt(a.t)[2])) > 0.5;
    const l = Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]);
    const hor = [s.d[0], s.d[1], 0];
    // snijvlakken: verticaal tegen de muur; op de knik de bissectrice van de twee richtingen
    const bis = (e) => { const ss = e.kant === 'begin' ? [s.d[0] * e.cE, s.d[1] * e.cE, Math.sin(e.thE)] : [s.d[0] * e.cE, s.d[1] * e.cE, -Math.sin(e.thE)]; const m = [ss[0] + hor[0], ss[1] + hor[1], ss[2] + hor[2]]; const n = Math.hypot(...m); return m.map((x) => x / n); };
    const snij = (g) => (g.muur ? hor : g.knik ? bis(g.knik) : null);
    const d = { rol, prof: koop ? 'koop' : prof, ...(koop ? { koop, L: l } : {}), a: pa, b: pb, zaag: [r1(a.zaag), r1(b.zaag)], zin: schuin ? [1, -1] : [1, 1], seg: s.i, N: s.N, cat: 'basis', vlakA: a.vlak, vlakB: b.vlak, snijA: snij(a), snijB: snij(b) };
    if (schuin) { const e = a.knik ?? b.knik ?? eA ?? eB; d.dak = { hoek: r1(deg(e.thE)), horizontaal: Math.round(b.t - a.t) }; }
    o.delen.push(d);
  }
}

/** muurplaat aan een uiteinde tegen de muur (gekozen, niet onder het dak): 80 x h x 8 tot onder de handregel, 2 ankers (3 boven 600 mm) */
function muurplaatEind(o, kant, offN) {
  const s = kant === 'begin' ? o.segs[0] : o.segs[o.segs.length - 1], t = kant === 'begin' ? 0 : s.Lh, binnen = kant === 'begin' ? 1 : -1, hh = hoogtes(o.k, !!s.alfa);
  const z0 = MUURPLAAT.onder, z1 = hh.staanderTop, h = Math.round(z1 - z0), p = add(add(s.punt(t), s.d, (binnen * MUURPLAAT.t) / 2), s.N, offN);
  const n = h > 600 ? 3 : 2, zs = Array.from({ length: n }, (_, i) => z0 + (h * (i + 0.5)) / n);
  o.platen.push({ rol: 'muurplaat', seg: s.i, p, N: s.N, d: s.d, w: MUURPLAAT.b, h, t: MUURPLAAT.t, z: [p[2] + z0, p[2] + z1], cat: 'eind', gaten: zs.map((z) => [0, Math.round(z - z0 - h / 2)]), gatD: 12, kant, muur: true });
  for (const zz of zs) o.muurAnkers.push({ p: add(add(s.punt(t), s.N, offN), [0, 0, zz]), richting: s.d.map((x) => -x * binnen), seg: s.i, kant, cat: 'eind' });
}
/** muurplaat aan een laag uiteinde: 80 x h x 8 tegen het knieschot, 2 ankers M10; de regels en de handregel erop gelast */
function muurplaat(o, e, offN) {
  const s = o.segs[e.seg], t = e.kant === 'begin' ? 0 : s.Lh, binnen = e.kant === 'begin' ? 1 : -1;
  const z0 = MUURPLAAT.onder, z1 = e.topWand, h = Math.round(z1 - z0);
  const p = add(add(s.punt(t), s.d, binnen * MUURPLAAT.t / 2), s.N, offN);
  o.platen.push({ rol: 'muurplaat', seg: s.i, p, N: s.N, d: s.d, w: MUURPLAAT.b, h, t: MUURPLAAT.t, z: [p[2] + z0, p[2] + z1], cat: 'dak', gaten: [[0, h / 4], [0, -h / 4]], gatD: 12, kant: e.kant, muur: true });
  for (const zz of [z0 + (h * 3) / 4, z0 + h / 4]) o.muurAnkers.push({ p: add(add(s.punt(t), s.N, offN), [0, 0, zz]), richting: s.d.map((x) => -x * binnen), seg: s.i, kant: e.kant });
}

/** aantal spijlen of staven in een ruimte W: tot 110 mm nooit groter dan de gekozen tussenruimte; daarboven (bewust te
 *  groot) nooit kleiner, zodat de berekening het toont */
const aantal = (W, d, g) => Math.max(1, g <= NORM.opening.v ? Math.ceil((W - g) / (d + g) - 1e-9) : Math.floor((W - g) / (d + g) + 1e-9));
/** per soort opening alleen de grootste (de vulling geeft er één per veld) */
const uniek = (lijst) => { const m = new Map(); for (const x of lijst) { const y = m.get(x.wat); if (!y || x.mm > y.mm) m.set(x.wat, x); } return [...m.values()]; };
/** plaatdikte (mm) van de vulling: 3 binnen, 4 buiten (verzinken: vlakke plaat ≥ 4 mm trekt minder krom, P2-10) */
export const PLAATDIKTE = (k) => (k.plaats === 'buiten' ? 4 : 3);
/** een dichte plint 50-450 mm: bij horizontale staven, en bij een plaat met een patroon dat een opstap is (cirkels Ø60):
 * dan begint het patroon pas boven de klimzone (2026-11-28, zodat de stijl in een woning mag) */
const plintAan = (k, o) => { const st = STIJL(k.soort, k.stijl); return k.plint !== false && o.klim && (st.vulling === 'staven' || (st.vulling === 'plaat' && (PATROON[st.patroon]?.klim ?? 0) > NORM.klimZone.max)); };

function vulSpijlen(o, k, s, veld, hh, pa, pb, helling, cat, offN) {
  const sp = o.st.spijl, P = PROFIEL[sp], d = P.b, gDoel = Math.min(o.st.gat ?? k.tussenruimte, k.tussenruimte);
  // onderregel en (bij een ronde handregel) bovenregel, tussen de staanders; schuin langs de trap. Onder het dak (een
  // schuin veld) geen bovenregel: de spijlen gaan tot onder de schuine handregel.
  const regel = (z0, z1, naam) => o.delen.push({ rol: naam, prof: 'koker40x20x2', a: pa((z0 + z1) / 2), b: pb((z0 + z1) / 2), zaag: [helling, helling], zin: [1, -1], seg: s.i, N: s.N, cat });
  regel(...hh.onderregel, 'onderregel');
  const boven = hh.bovenregel && !veld.schuin;
  if (boven) regel(...hh.bovenregel, 'bovenregel');
  const top = boven ? hh.vulTop : hh.H - hh.hrH;
  const n = aantal(veld.wH, d, gDoel), gat = (veld.wH - n * d) / (n + 1);
  for (let i = 0; i < n; i++) {
    const t = veld.ta + gat * (i + 1) + d * i + d / 2, voet = add(s.punt(t), s.N, offN), vl = o.vl(s, t), dip = o.dipF && o.dipF.seg === s.i ? o.dipF.f(t) : 0, z1 = top - vl.v - dip;
    if (z1 - hh.onderregel[1] < 20) continue;
    const dak = vl.v > 0.05;
    o.delen.push({ rol: 'spijl', prof: sp, a: add(voet, [0, 0, hh.onderregel[1]]), b: add(voet, [0, 0, z1]), zaag: [helling, dak ? r1(vl.th) : helling], zin: dak ? [1, 1] : [1, -1], seg: s.i, N: s.N, cat, ...(dak ? { snijB: snijDak(s, vl), dak: { hoek: r1(vl.th) } } : {}) });
  }
  o.spijlSteek = Math.max(o.spijlSteek ?? 0, d + gat);
  o.openingen.push({ wat: 'tussen de spijlen', mm: r1(gat), max: NORM.opening.v, seg: s.i });
  if (boven) o.openingen.push({ wat: 'tussen de handregel en de bovenregel', mm: r1(hh.H - hh.hrH - hh.bovenregel[1]), max: NORM.opening.v });
}

function vulStaven(o, k, s, veld, hh, pa, pb, helling, cat, offN, st) {
  const plint = plintAan(k, o), top0 = hh.vulTop, kn = knikT(o, s);
  const top = (t) => top0 - o.vl(s, t).v;
  const vlak = (z0, boven, extra) => { const v = paneelVorm(s, offN, z0, boven); return { ...extra, pts: v.pts, uv: v.uv, w: v.w, h: v.h, hA: v.hA, hB: v.hB, schuin: v.uv ? r1(Math.max(...boven.map(([t]) => o.vl(s, t).th))) : 0 }; };
  if (st.vulling === 'plaat') {
    o.delen.push({ rol: 'onderregel', prof: 'koker40x20x2', a: pa(hh.onderregel[0] + 10), b: pb(hh.onderregel[0] + 10), zaag: [helling, helling], zin: [1, -1], seg: s.i, N: s.N, cat });
    // een patroon dat een opstap is: een dichte plint tot 450 mm en het patroon erboven (zoals de plint bij de staven)
    const plint = plintAan(k, o), z0 = plint ? NORM.klimZone.tot : hh.onderregel[1];
    if (plint) {
      if (veld.schuin) o.panelen.push(vlak(hh.onderregel[1], stuklijn(kn, veld.ta + 2, veld.tb - 2, (t) => Math.min(NORM.klimZone.tot, top(t)), NORM.klimZone.tot, top), { rol: 'plint', patroon: 'vlak', dikte: 4, seg: s.i, N: s.N, helling, cat }));
      else o.panelen.push({ rol: 'plint', patroon: 'vlak', pts: [pa(hh.onderregel[1]), pb(hh.onderregel[1]), pb(NORM.klimZone.tot), pa(NORM.klimZone.tot)].map((p, i) => add(p, s.d, i === 0 || i === 3 ? 2 : -2)), dikte: 4, seg: s.i, N: s.N, w: veld.wH - 4, h: NORM.klimZone.tot - hh.onderregel[1], helling, cat });
    }
    if (veld.schuin) {
      const boven = stuklijn(kn, veld.ta + 2, veld.tb - 2, top);
      o.panelen.push(vlak(z0, boven, { rol: 'plaat', patroon: st.patroon, dikte: PLAATDIKTE(k), seg: s.i, N: s.N, helling, cat }));
    } else {
      const w = veld.wH - 4;
      o.panelen.push({ rol: 'plaat', patroon: st.patroon, pts: [pa(z0), pb(z0), pb(top0), pa(top0)].map((p, i) => add(p, s.d, i === 0 || i === 3 ? 2 : -2)), dikte: PLAATDIKTE(k), seg: s.i, N: s.N, w, h: top0 - z0, helling, cat });
    }
    const pat = PATROON[st.patroon];
    o.klimPatroon = pat.klim;
    if (pat.klim > NORM.klimZone.max && !plint) o.openingen.push({ wat: `opstap in de plaat (${pat.naam}) tussen ${NORM.klimZone.van} en ${NORM.klimZone.tot} mm`, mm: pat.klim, max: NORM.klimZone.max, klim: true });
    return;
  }
  const P = PROFIEL[st.staaf], tbar = P.b, g = k.tussenruimte;
  let zb = 0;
  if (plint) {
    if (veld.schuin) {
      const f = (t) => Math.min(NORM.klimZone.tot, top(t)), boven = stuklijn(kn, veld.ta + 2, veld.tb - 2, f, NORM.klimZone.tot, top);
      o.panelen.push(vlak(50, boven, { rol: 'plint', patroon: 'vlak', dikte: 4, seg: s.i, N: s.N, helling, cat }));
    } else o.panelen.push({ rol: 'plint', patroon: 'vlak', pts: [pa(50), pb(50), pb(NORM.klimZone.tot), pa(NORM.klimZone.tot)].map((p, i) => add(p, s.d, i === 0 || i === 3 ? 2 : -2)), dikte: 4, seg: s.i, N: s.N, w: veld.wH - 4, h: NORM.klimZone.tot - 50, helling, cat });
    zb = NORM.klimZone.tot;
  }
  const hoogst = veld.schuin ? Math.max(...stuklijn(kn, veld.ta, veld.tb, top).map(([, z]) => z)) : top0;
  const n = aantal(hoogst - zb, tbar, g), gat = (hoogst - zb - n * tbar) / (n + 1);
  for (let i = 0; i < n; i++) {
    const z = zb + gat * (i + 1) + tbar * i + tbar / 2;
    if (!veld.schuin) { o.delen.push({ rol: 'staaf', prof: st.staaf, a: pa(z), b: pb(z), zaag: [helling, helling], zin: [1, -1], seg: s.i, N: s.N, cat }); continue; }
    // onder de schuine handregel: de staaf loopt van de hoge staander tot tegen de handregel, daar schuin gezaagd
    const lijn = stuklijn(kn, veld.ta, veld.tb, top, z, top, false);
    let t1 = null, t2 = null;
    for (const [t, zz] of lijn) if (zz >= z - 0.01) { if (t1 == null) t1 = t; t2 = t; }
    if (t1 == null || t2 - t1 < 40) continue;
    const vA = o.vl(s, t1), vB = o.vl(s, t2), aSchuin = t1 > veld.ta + 0.5, bSchuin = t2 < veld.tb - 0.5;
    const zaagHoek = (vl) => r1(90 - vl.th);
    o.delen.push({ rol: 'staaf', prof: st.staaf, a: add(add(s.punt(t1), s.N, offN), [0, 0, z]), b: add(add(s.punt(t2), s.N, offN), [0, 0, z]), zaag: [aSchuin ? zaagHoek(vA) : 0, bSchuin ? zaagHoek(vB) : 0], zin: [1, 1], seg: s.i, N: s.N, cat,
      ...(aSchuin ? { snijA: snijDak(s, vA) } : {}), ...(bSchuin ? { snijB: snijDak(s, vB) } : {}), dak: { hoek: r1(aSchuin ? vA.th : vB.th), tegen: true } });
  }
  o.openingen.push({ wat: 'tussen de horizontale staven (verticaal gemeten)', mm: r1(gat), max: NORM.opening.v, seg: s.i });
  if (!plint) o.openingen.push({ wat: `horizontale staven in de zone ${NORM.klimZone.van}-${NORM.klimZone.tot} mm (opstap)`, mm: r1(gat), max: NORM.klimZone.max, klim: true });
}

function vulGlas(o, k, s, veld, hh, pa, pb, helling, offN) {
  const g = kiesGlas(k), spel = 12, cat = s.alfa ? 'trap' : 'glas';
  let pan;
  if (veld.schuin) {
    const top = (t) => Math.max(hh.glasOnder + 20, hh.glasBoven - o.vl(s, t).v), boven = stuklijn(knikT(o, s), veld.ta + spel, veld.tb - spel, top), v = paneelVorm(s, offN, hh.glasOnder, boven);
    pan = { rol: 'glas', opbouw: g.opbouw, pts: v.pts, uv: v.uv, dikte: GLASOPBOUW[g.opbouw].dikte, seg: s.i, N: s.N, w: v.w, h: v.h, hA: v.hA, hB: v.hB, schuin: v.uv ? r1(Math.max(...boven.map(([t]) => o.vl(s, t).th))) : 0, helling, cat: 'glas', vorm: v.uv ? 'trapezium' : 'rechthoek' };
  } else {
    const pts = [pa(hh.glasOnder), pb(hh.glasOnder), pb(hh.glasBoven), pa(hh.glasBoven)].map((p, i) => add(p, s.d, i === 0 || i === 3 ? spel : -spel));
    pan = { rol: 'glas', opbouw: g.opbouw, pts, dikte: GLASOPBOUW[g.opbouw].dikte, seg: s.i, N: s.N, w: veld.wH - 2 * spel, h: hh.glasBoven - hh.glasOnder, helling, cat: 'glas', vorm: s.alfa ? 'parallellogram' : 'rechthoek' };
  }
  o.panelen.push(pan);
  const klem = o.k.soort === 'glasstaal' && STIJL(k.soort, k.stijl).staander === 'inox' ? 'klemRond' : 'klemVlak';
  // 2 klemmen per kant (120 mm van onder en boven); een lage kant onder het dak: 1 klem in het midden; lager dan 50 mm geen
  for (const [t, zin, hz, muur] of [[veld.ta, 1, pan.hA ?? pan.h, veld.muurA], [veld.tb, -1, pan.hB ?? pan.h, veld.muurB]]) {
    const zs = hz >= 360 ? [hh.glasOnder + 120, hh.glasOnder + hz - 120] : hz >= 50 ? [hh.glasOnder + hz / 2] : [];
    if (!zs.length) pan.zonderKlem = true;
    for (const z of zs) o.klemmen.push({ p: add(add(s.punt(t), s.N, offN), [0, 0, z]), d: s.d.map((x) => x * zin), N: s.N, koop: klem, seg: s.i, muur: !!muur });
  }
  o.openingen.push({ wat: 'tussen het glas en de handregel', mm: 60, max: NORM.opening.v });
  o.openingen.push({ wat: 'tussen het glas en de staander', mm: spel, max: NORM.opening.v });
}

/** volglas in een U-profiel: profiel per segment, ankers om de 125-250 mm, glasplaten tot 1200 breed (onder het dak een voeg op de knik) */
function glasU(o, q) {
  const k = o.k, segs = o.segs, g = kiesGlas(k), au = kiesAnkerU(k);
  o.glas = g; o.ankerType = au.anker; o.ankerAfstand = au.afstand; o.afstand = au.afstand;
  const hh = hoogtes(k), zij = k.bevestiging === 'zij', off = zij ? 45 : 0;
  o.offN = off;
  for (const s of segs) {
    const [vA, vB] = verstekken(segs, s);
    const zc = zij ? -55 : 55;
    o.delen.push({ rol: 'uprofiel', prof: 'koop', koop: zij ? 'qrZij' : 'qrTop', a: add(add(s.punt(0), s.N, off), [0, 0, zc]), b: add(add(s.punt(s.Lh), s.N, off), [0, 0, zc]), zaag: [r1(vA), r1(vB)], zin: [1, 1], seg: s.i, N: s.N, cat: s.alfa ? 'trap' : 'basis', L: s.L3 });
    // ankers
    const n = Math.max(2, Math.ceil((s.Lh - 100) / au.afstand) + 1);
    for (let j = 0; j < n; j++) { const t = 50 + ((s.Lh - 100) * j) / (n - 1); o.ankers.push({ p: zij ? add(s.punt(t), [0, 0, -60], 1) : s.punt(t), richting: zij ? s.N.map((x) => -x) : [0, 0, -1], seg: s.i, zij }); }
    // glasplaten: gelijk verdeeld per zone (tussen de uiteinden en de knikken onder het dak), voeg 8 mm, tot 1200 breed
    const spel = 8, knik = o.dak.filter((e) => e.nodig && e.seg === s.i).map((e) => e.tKnik).sort((a, b) => a - b);
    const grenzen = [0, ...knik, s.Lh], kn = knikT(o, s);
    for (let z = 0; z < grenzen.length - 1; z++) {
      const z0 = grenzen[z] === 0 ? spel : grenzen[z] + spel / 2, z1 = grenzen[z + 1] === s.Lh ? s.Lh - spel : grenzen[z + 1] - spel / 2, L = z1 - z0;
      const np = Math.max(1, Math.ceil((L + spel) / (1200 + spel))), w = (L - (np - 1) * spel) / np;
      for (let j = 0; j < np; j++) {
        const ta = z0 + j * (w + spel), tb = ta + w, pa = (zz) => add(add(s.punt(ta), s.N, off), [0, 0, zz]), pb = (zz) => add(add(s.punt(tb), s.N, off), [0, 0, zz]);
        const schuin = o.vl(s, ta).v > 0.5 || o.vl(s, tb).v > 0.5;
        if (schuin) {
          const top = (t) => hh.glasBoven - o.vl(s, t).v, boven = stuklijn(kn, ta, tb, top), v = paneelVorm(s, off, hh.glasOnder, boven);
          o.panelen.push({ rol: 'glas', opbouw: g.opbouw, pts: v.pts, uv: v.uv, dikte: GLASOPBOUW[g.opbouw].dikte, seg: s.i, N: s.N, w, h: v.h, hA: v.hA, hB: v.hB, schuin: v.uv ? r1(Math.max(...boven.map(([t]) => o.vl(s, t).th))) : 0, helling: 0, cat: 'glas', vorm: v.uv ? 'trapezium' : 'rechthoek' });
        } else o.panelen.push({ rol: 'glas', opbouw: g.opbouw, pts: [pa(hh.glasOnder), pb(hh.glasOnder), pb(hh.glasBoven), pa(hh.glasBoven)], dikte: GLASOPBOUW[g.opbouw].dikte, seg: s.i, N: s.N, w, h: hh.glasBoven - hh.glasOnder, helling: deg(s.alfa), cat: 'glas', vorm: s.alfa ? 'parallellogram' : 'rechthoek' });
      }
    }
    if (k.hr === 'rond') handregel(o, s, (t) => hh.H - 21 - o.vl(s, t).d, off, { koop: 'qrHandregel' });
  }
  o.openingen.push({ wat: 'onder het glas (in het profiel)', mm: 0, max: NORM.opening.v });
  o.openingen.push({ wat: 'voeg tussen de glasplaten', mm: 8, max: NORM.opening.v });
  if (zij) o.openingen.push({ wat: 'tussen de vloerrand en het glas (zijmontage, horizontaal)', mm: r1(off - g.dikte / 2), max: NORM.opening.v });
  if (k.vorm === 'trap') trapOpening(o, zij ? hh.glasOnder : 0);
  o.rand = zij ? { hart: 0, c: 60, e: 0 } : { hart: RANDAFSTAND.c, c: RANDAFSTAND.c, e: 0 };
  o.ankerLengte = ankerLengte(o, 0);
  o.staanders = [];
  eindDetails(o, { P: null, offN: off, hoogtes });
  o.openingen = uniek(o.openingen);
  secties(o, null);
  return o;
}

/** verstek aan het begin en het einde van een segment (graden): half de draai in het grondvlak of half de knik in de helling */
function verstekken(segs, s) {
  const v = segs[s.i - 1], n = segs[s.i + 1];
  const a = !v ? 0 : s.draai ? Math.abs(s.draai) / 2 : deg(Math.abs(s.alfa - v.alfa)) / 2, b = !n ? 0 : n.draai ? Math.abs(n.draai) / 2 : deg(Math.abs(n.alfa - s.alfa)) / 2;
  return [r1(a), r1(b)];
}

/** lengte van een lineair deel: hart en lange kant (verstek of schuin) */
export function lengtes(d) {
  if (d.L) return { hart: d.L, lang: d.L + 2 * (d.buig?.toeslag ?? 0) };
  const hart = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1], d.b[2] - d.a[2]);
  const P = PROFIEL[d.prof] ?? { h: 0, b: 0 };
  const dim = d.rol === 'handregel' ? (d.vlakA === 'plan' || d.vlakB === 'plan' ? P.h : P.b) : d.rol === 'spijl' || d.rol === 'staaf' || /regel/.test(d.rol) ? P.b : P.b;
  const e = (d.zaag ?? [0, 0]).map((f, i) => (d.zin?.[i] ?? 1) * (dim / 2) * Math.tan(rad(f)));
  return { hart, lang: hart + Math.abs(e[0] + e[1]) };
}
export { ANKER, RAND };
