// De schemaset van een stalen taatsdeur zonder kozijn met Ians vleugelopbouw (2026-12-08; eerst TD-01 Strak): twee
// A3-bladen, zonder lasbladen en zonder prijzen.
//   1. explosieBlad: de echte deur uit elkaar in isometrie (1:20, uit de 3D-vorm van elk stuk: dezelfde lengtes en
//      versteken als het zaagschema), met montagelijnen (streep-punt), ballonnen en de stuklijst; een hoek in isometrie
//      (1:2) met de versteken en de verborgen schroef; een klein vooraanzicht (1:50) met de hoofdmaten volgens ISO 129-1
//      en een tabel met de spleten, de taatsas en de greep.
//   2. zaagBlad: de zaaglijst per stuk (profiel, lengte, hoek aan elk uiteinde, aantal), het zaagplan per staaf van 3 m en
//      de doorsnede door de onderregel (2:1) met alle diepten.
// Elk aanzicht heeft zijn eigen vak (<g data-vak data-box="x y b h">): de controle bij het renderen kijkt na dat niets
// uit zijn vak loopt en dat geen tekst een andere tekst of een lijn raakt. Werkt in Node (PDF) en in de browser.
import { MATEN, ZONDER_KOZIJN, OPBOUW_IAN, lagenIan } from './deuren.mjs';
import { stuklijst } from './stuklijst.mjs';
import { zaagplan, ZAAGSNEDE } from './bestel.mjs';
import { W, H, tabel, titelblok, esc } from './blad.mjs';
import { STAAF } from './prijzen.mjs';
import { prisma, doos, cilinder, verschuif, camera, tekenDelen, lijnDoorVeelhoek, hull, binnen as binnenVeelhoek } from './iso.mjs';

const f = (v) => (Math.round(v * 100) / 100).toString();
const gk = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const T = (x, y, t, h = 2.5, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${h}"${o.anker ? ` text-anchor="${o.anker}"` : ''}${o.vet ? ' font-weight="700"' : ''}${o.kleur ? ` fill="${o.kleur}"` : ''}${o.rot ? ` transform="rotate(${f(o.rot)} ${f(x)} ${f(y)})"` : ''}>${esc(t)}</text>`;
const L = (x1, y1, x2, y2, w = 0.25, extra = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#111" stroke-width="${w}"${extra}/>`;
const P = (pts, vul = '#d7dadc', sw = 0.3, extra = '') => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${vul}" stroke="#111" stroke-width="${sw}" stroke-linejoin="miter"${extra}/>`;
const R = (x, y, w, h, vul = '#d7dadc', sw = 0.3, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${vul}" stroke="#111" stroke-width="${sw}"${extra}/>`;
const HART = ' stroke-dasharray="6 1 1 1"', MONTAGE = ' stroke="#555" stroke-dasharray="5 1.2 0.8 1.2"';
const STAAL = '#eceeef', AANSLAG = '#dfe3e6', KADER2 = '#f1e6d2', GLAS = '#e3eef2', VERSTEK = '#e79a88', KIT = '#3b3f43';
const DEFS = '<defs><pattern id="arc" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.4" height="1.4" fill="#fff"/><line x1="0" y1="0" x2="0" y2="1.4" stroke="#111" stroke-width="0.16"/></pattern><pattern id="muur" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="2.4" fill="#f1efe9"/><line x1="0" y1="0" x2="0" y2="2.4" stroke="#8a857a" stroke-width="0.2"/></pattern></defs>';
const svg = (inhoud) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" font-family="Arial, Helvetica, sans-serif">${DEFS}<rect width="${W}" height="${H}" fill="#fff"/><rect x="20" y="10" width="${W - 30}" height="${H - 20}" fill="none" stroke="#111" stroke-width="0.7"/>${inhoud}</svg>`;
/** een vak: alles van één aanzicht; de controle kijkt na dat niets eruit loopt */
const vak = (id, x, y, w, h, inhoud) => `<g data-vak="${id}" data-box="${f(x)} ${f(y)} ${f(w)} ${f(h)}">${inhoud}</g>`;
/** ballon (ISO 6433) met het positienummer op (bx, by) en de wijslijn naar (x, y) */
const ballon = (x, y, bx, by, nr, r = 2.8) => { const d = Math.hypot(x - bx, y - by) || 1; return `${L(bx + ((x - bx) / d) * r, by + ((y - by) / d) * r, x, y, 0.18)}<circle cx="${f(x)}" cy="${f(y)}" r="0.45" fill="#111"/><circle cx="${f(bx)}" cy="${f(by)}" r="${r}" fill="#fff" stroke="#111" stroke-width="0.3"/>${T(bx, by + 0.95, String(nr), 2.7, { anker: 'middle', vet: true })}`; };
const pijlKop = (x, y, ux, uy, l = 2.5, b = 0.42) => `<polygon points="${f(x)},${f(y)} ${f(x - ux * l - uy * b)},${f(y - uy * l + ux * b)} ${f(x - ux * l + uy * b)},${f(y - uy * l - ux * b)}" fill="#111"/>`;
/** titelblok zonder de lasnorm (deze set heeft geen lasbladen) */
const titel = (o, opts) => titelblok(o, { ...opts, toleranties: 'mm · ISO 2768-m · eerste hoek (ISO 5456-2)' });
const tw = (t, h) => String(t).length * h * 0.56; // breedte van een tekst bij benadering (Arial)

// ---------------------------------------------------------------- maten volgens ISO 129-1
/**
 * horizontale maat tussen de punten a en b (papier), maatlijn op hoogte yd. Hulplijnen beginnen 1,5 van het stuk en
 * lopen 2 voorbij de maatlijn; de tekst staat midden boven de maatlijn, 1,2 vrij. Is er te weinig plaats tussen de
 * pijlen, dan staan de pijlen buiten en de tekst rechts naast de maatlijn.
 */
function maatH(a, b, yd, t, h = 2.5) {
  const [x1, x2] = a[0] <= b[0] ? [a[0], b[0]] : [b[0], a[0]], s = (p) => Math.sign(yd - p[1]) || 1, el = [];
  for (const p of [a, b]) el.push(L(p[0], p[1] + s(p) * 1.5, p[0], yd + s(p) * 2, 0.18));
  const ruim = x2 - x1 >= tw(t, h) + 7;
  if (ruim) el.push(L(x1, yd, x2, yd, 0.18), pijlKop(x1, yd, -1, 0), pijlKop(x2, yd, 1, 0), T((x1 + x2) / 2, yd - 1.2, t, h, { anker: 'middle' }));
  else if (x2 - x1 >= 6) el.push(L(x1 - 4, yd, x2 + 4, yd, 0.18), pijlKop(x1, yd, 1, 0), pijlKop(x2, yd, -1, 0), T((x1 + x2) / 2, yd - 3, t, h, { anker: 'middle' }));
  else el.push(L(x1 - 4, yd, x2 + 4 + tw(t, h) + 1, yd, 0.18), pijlKop(x1, yd, 1, 0), pijlKop(x2, yd, -1, 0), T(x2 + 3.5, yd - 1.2, t, h));
  return el.join('');
}
/** verticale maat tussen a en b, maatlijn op x = xd; de tekst links van de maatlijn, van rechts leesbaar (ISO 129-1) */
function maatV(a, b, xd, t, h = 2.5) {
  const [y1, y2] = a[1] <= b[1] ? [a[1], b[1]] : [b[1], a[1]], s = (p) => Math.sign(xd - p[0]) || 1, el = [];
  for (const p of [a, b]) el.push(L(p[0] + s(p) * 1.5, p[1], xd + s(p) * 2, p[1], 0.18));
  const ruim = y2 - y1 >= tw(t, h) + 7;
  if (ruim) el.push(L(xd, y1, xd, y2, 0.18), pijlKop(xd, y1, 0, -1), pijlKop(xd, y2, 0, 1), T(xd - 1.2, (y1 + y2) / 2, t, h, { anker: 'middle', rot: -90 }));
  else el.push(L(xd, y1 - 4 - tw(t, h) - 1, xd, y2 + 4, 0.18), pijlKop(xd, y1, 0, 1), pijlKop(xd, y2, 0, -1), T(xd - 1.2, y1 - 3.5, t, h, { anker: 'start', rot: -90 }));
  return el.join('');
}

/** de stuklijst met opzoeken op naam */
function delen(o, keuzes) {
  const pos = stuklijst(o, keuzes).posities, zoek = (re) => pos.find((p) => re.test(p.naam));
  return { pos, zoek, nr: (re) => zoek(re)?.pos ?? '?' };
}
/** de 4 stukken van een rechthoekig kader in verstek (buitenrand r0, breedte b) en welke zijden de versteken zijn */
function verstekKader(B, Hh, r0, b) {
  const r1 = r0 + b;
  return [
    { z: 'links', p: [[r0, r0], [r1, r1], [r1, Hh - r1], [r0, Hh - r0]], v: [0, 2], uit: [-1, 0] },
    { z: 'rechts', p: [[B - r0, r0], [B - r0, Hh - r0], [B - r1, Hh - r1], [B - r1, r1]], v: [1, 3], uit: [1, 0] },
    { z: 'onder', p: [[r0, r0], [B - r0, r0], [B - r1, r1], [r1, r1]], v: [1, 3], uit: [0, -1] },
    { z: 'boven', p: [[r0, Hh - r0], [r1, Hh - r1], [B - r1, Hh - r1], [B - r0, Hh - r0]], v: [0, 2], uit: [0, 1] },
  ];
}

// ---------------------------------------------------------------- de deur in 3D, uit elkaar
/**
 * de delen van de vleugel in vleugelassen (x 0..B, y 0..H, z 0..40 van voor naar achter), elk op zijn plaats en
 * verschoven langs zijn eigen as. Een deel: { id, nr, lichamen, kleur, waar (punt op zijn plaats), weg (verschuiving) }.
 */
function deurDelen(o, nr, ex) {
  const v = o.vleugels[0], B = v.B, Hh = v.H, k = o.sys.kader.zicht, D = o.sys.kader.diepte, A = OPBOUW_IAN, sp = A.achterkader.speling, lg = lagenIan(o.glasDikte ?? 8.8, D);
  const Lt = ZONDER_KOZIJN.latei, pot = ZONDER_KOZIJN.pot, S = ZONDER_KOZIJN.spleet, G = MATEN.greep, ax = MATEN.taats, uit = [];
  const deel = (id, n, lichamen, kleur, weg, waar, extra = {}) => uit.push({ id, nr: n, lichamen: lichamen.map((l) => verschuif(l, weg)), kleur, verstekKleur: VERSTEK, weg, waar, ...extra });
  const holte = (l, t, gaten) => Object.assign(l, { hol: t, gaten });
  // 1. de kokers 40x40x2 in verstek, uit hun hoek; het getapte gat M4 in het midden van de binnenwand
  for (const s of verstekKader(B, Hh, 0, k)) {
    const staand = s.z === 'links' || s.z === 'rechts', mid = [(s.p[0][0] + s.p[2][0]) / 2, (s.p[0][1] + s.p[2][1]) / 2];
    const pin = staand ? [s.z === 'links' ? k : B - k, Hh / 2, lg.schroefZ] : [B / 2, s.z === 'onder' ? k : Hh - k, lg.schroefZ];
    const l = holte(prisma(s.p, 'z', 0, D, { verstek: s.v }), 2, [{ p: pin, n: [-s.uit[0], -s.uit[1], 0], r: 1.65, r2: 2, vul: '#333' }]);
    deel(`koker-${s.z}`, staand ? nr.staander : s.z === 'onder' ? nr.regOnder : nr.regBoven, [l], STAAL, [s.uit[0] * ex.E1, s.uit[1] * ex.E1, 0], [mid[0], mid[1], D / 2]);
  }
  // 2. de glasaanslag (plat 20x10, de opbouw in het midden van de diepte), voor de koker uit
  for (const s of verstekKader(B, Hh, k, A.aanslag.b)) {
    const staand = s.z === 'links' || s.z === 'rechts';
    deel(`aanslag-${s.z}`, staand ? nr.aanslag : nr.aanslagL, [prisma(s.p, 'z', lg.a0, lg.a1, { verstek: s.v })], AANSLAG, [s.uit[0] * ex.E2, s.uit[1] * ex.E2, -ex.Z1], [(s.p[0][0] + s.p[2][0]) / 2, (s.p[0][1] + s.p[2][1]) / 2, lg.a0]);
  }
  // 3. het glas (één ruit) en de 2 glasblokjes
  const g0 = k + A.glasSpeling;
  deel('glas', nr.ruit, [doos(g0, B - g0, g0, Hh - g0, lg.g0, lg.g1)], GLAS, [0, 0, ex.Z1], [B / 2, Hh / 2, lg.g1]);
  for (const [i, xb] of [[0, g0 + 5], [1, B - g0 - 105]]) deel(`blok-${i}`, nr.blok, [doos(xb, xb + 100, k, g0, lg.g0, lg.g1)], '#777', [0, -ex.E2, ex.Z1], [xb + 50, k + 1.5, lg.g0]);
  // 4. het achterkader 20x10x1,5 in verstek, achter het glas, met het gat Ø4,5 ⌵ Ø9 in de dagkant; 5. de schroef M4 x 25
  for (const s of verstekKader(B, Hh, k + sp, A.achterkader.b)) {
    const staand = s.z === 'links' || s.z === 'rechts', r1 = k + sp + A.achterkader.b;
    const hp = staand ? [s.z === 'links' ? r1 : B - r1, Hh / 2, lg.schroefZ] : [B / 2, s.z === 'onder' ? r1 : Hh - r1, lg.schroefZ];
    const l = holte(prisma(s.p, 'z', lg.k0, lg.k1, { verstek: s.v }), A.achterkader.t, [{ p: hp, n: [-s.uit[0], -s.uit[1], 0], r: A.schroef.door / 2, r2: 4.5, vul: '#555' }]);
    deel(`achter-${s.z}`, staand ? nr.achter : nr.achterL, [l], KADER2, [s.uit[0] * ex.E2, s.uit[1] * ex.E2, 2 * ex.Z1], [(s.p[0][0] + s.p[2][0]) / 2, (s.p[0][1] + s.p[2][1]) / 2, lg.k1]);
    const sc = A.schroef, as = staand ? 'x' : 'y', a0 = staand ? hp[0] : hp[1], zin = staand ? s.uit[0] : s.uit[1], cu = staand ? hp[1] : hp[0];
    const kop = cilinder(as, cu, hp[2], sc.kop / 2, a0, a0 + zin * sc.k, 2, 16), steel = cilinder(as, cu, hp[2], 2, a0 + zin * sc.k, a0 + zin * sc.l, 2, 12);
    const binnen = ex.Sb;
    deel(`schroef-${s.z}`, nr.schroef, [kop, steel], '#5b6166', [s.uit[0] * (ex.E2 - binnen), s.uit[1] * (ex.E2 - binnen), 2 * ex.Z1], hp, { schroef: [s.uit[0] * ex.E2, s.uit[1] * ex.E2, 2 * ex.Z1] });
  }
  // 6. greep (pos 8, voor; de greep achter is gelijk) met 2 greephouders als voet
  const xg = B - G.afstand, yg = G.hoogte - v.y, y0 = yg - G.lengte / 2;
  deel('greep', nr.greep, [cilinder('y', xg, -(G.voet + G.d / 2), G.d / 2, y0, y0 + G.lengte, G.d / 2, 18)], STAAL, [0, 0, -ex.Zg], [xg, yg, -(G.voet + G.d / 2)]);
  for (const [i, yy] of [[0, y0 + 80], [1, y0 + G.lengte - 80]]) deel(`houder-${i}`, nr.houder, [doos(xg - 12.5, xg + 12.5, yy - 5, yy + 5, -G.voet, 0)], AANSLAG, [0, 0, -ex.Zh], [xg, yy, -G.voet / 2]);
  // 7. de taatsas: taatsplaat onder, 2 bouten M8, pot met as; taatsplaat boven, bovenpen, ankerplaat met 2 ankers
  deel('tonder', nr.tOnder, [doos(ax - 60, ax + 160, 2, 10, 2, D - 2)], AANSLAG, [0, -ex.E3, 0], [ax + 50, 6, D / 2]);
  for (const [i, xb] of [[0, ax - 20], [1, ax + 120]]) deel(`bout-${i}`, nr.bout, [cilinder('y', xb, D / 2, 4, -20, 0, 4, 12), cilinder('y', xb, D / 2, 7, -25, -20, 7, 12)], '#5b6166', [0, -ex.E3 - 110, 0], [xb, 0, D / 2]);
  deel('pot', nr.pivot, [cilinder('y', ax, D / 2, pot.d / 2, -S.vloer - pot.diep, -S.vloer, pot.d / 2, 24), cilinder('y', ax, D / 2, 10, -S.vloer, -1, 10, 16)], '#d5d9dc', [0, -ex.E4, 0], [ax, -S.vloer, D / 2]);
  deel('tboven', nr.tBoven, [doos(ax - 40, ax + 100, Hh - 10, Hh - 2, 2, D - 2)], AANSLAG, [0, ex.E3, 0], [ax + 30, Hh - 6, D / 2]);
  deel('bovenpen', nr.pivot, [cilinder('y', ax, D / 2, 9.5, Hh - 30, Hh + S.boven + 8, 9.5, 16)], '#d5d9dc', [0, ex.E3 + 150, 0], [ax, Hh - 30, D / 2]);
  const yl = Hh + S.boven, lp = doos(ax - Lt.l / 2, ax + Lt.l / 2, yl, yl + Lt.t, 0, Lt.b);
  lp.gaten = [{ p: [ax, yl + Lt.t, D / 2], n: [0, 1, 0], r: Lt.bus / 2, vul: '#fff' }, ...[-1, 1].map((sg) => ({ p: [ax + (sg * Lt.afstand) / 2, yl + Lt.t, D / 2], n: [0, 1, 0], r: Lt.verz / 2, r2: Lt.anker / 2, vul: '#fff' }))];
  deel('latei', nr.latei, [lp], AANSLAG, [0, ex.E4, 0], [ax, yl, D / 2]);
  for (const [i, sg] of [[0, -1], [1, 1]]) deel(`anker-${i}`, nr.anker, [cilinder('y', ax + (sg * Lt.afstand) / 2, D / 2, 3.75, yl + Lt.t - 80, yl + Lt.t - 4, 3.75, 12), cilinder('y', ax + (sg * Lt.afstand) / 2, D / 2, 3.75, yl + Lt.t - 4, yl + Lt.t, 7.5, 12)], '#5b6166', [0, ex.E4 + 170, 0], [ax + (sg * Lt.afstand) / 2, yl + Lt.t, D / 2]);
  deel('dop', nr.dop, [cilinder('z', ax + 22, Hh - 20, 4, D, D + 6, 4, 12)], '#333', [0, ex.E1, 420], [ax + 22, Hh - 20, D]);
  return uit;
}

/**
 * ballonnen langs de rand van een vak (kolommen links en rechts, rijen boven en onder); de wijslijn gaat naar een punt op
 * een zichtbaar vlak van het deel en kruist geen ander deel, geen ander vlak van hetzelfde deel en geen andere wijslijn.
 */
function plaatsBallonnen(items, alle, box, extraVrij = []) {
  const [bx0, by0, bx1, by1] = box, r = 2.8, gebruikt = [], leiders = [], uit = [];
  const rand = [], binnenin = [];
  const vlakken = alle.flatMap((p) => p.vlakken.map((vl) => ({ id: p.id, vl })));
  // sloten op een ring rond de hele tekening (de omhullende, 6 en 10 mm naar buiten), daarna vrije plaatsen binnenin
  const om = hull(vlakken.flatMap(({ vl }) => vl)), mc = om.reduce((q, p) => [q[0] + p[0] / om.length, q[1] + p[1] / om.length], [0, 0]);
  const inBox = (p) => p[0] >= bx0 + r + 0.6 && p[0] <= bx1 - r - 0.6 && p[1] >= by0 + r + 0.6 && p[1] <= by1 - r - 0.6;
  for (const off of [6, 10, 15]) om.forEach((a, i) => {
    const b = om[(i + 1) % om.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((m[0] - mc[0]) * n[0] + (m[1] - mc[1]) * n[1] < 0) n = [-n[0], -n[1]];
    for (let t = 0; t <= l; t += 2.5) { const q = [a[0] + ((b[0] - a[0]) * t) / l + n[0] * off, a[1] + ((b[1] - a[1]) * t) / l + n[1] * off]; if (inBox(q)) rand.push(q); }
  });
  for (let y = by0 + 6; y <= by1 - 6; y += 2.5) for (let x = bx0 + 6; x <= bx1 - 6; x += 2.5) binnenin.push([x, y]);
  const segAfst = (g, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((g[0] - a[0]) * dx + (g[1] - a[1]) * dy) / l2)); return Math.hypot(a[0] + t * dx - g[0], a[1] + t * dy - g[1]); };
  const vrij = (s) => !vlakken.some(({ vl }) => binnenVeelhoek(s, vl) || vl.some((q, i) => segAfst(s, q, vl[(i + 1) % vl.length]) < r + 1.2)) && !gebruikt.some((g) => Math.hypot(g[0] - s[0], g[1] - s[1]) < 2 * r + 1.5) && !extraVrij.some((g) => segAfst(s, g[0], g[1]) < r + 0.8);
  const kruist = (a, b, c, d) => { const o = (p, q, s) => (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const afstand = (g, e, q) => { const dx = q[0] - e[0], dy = q[1] - e[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((g[0] - e[0]) * dx + (g[1] - e[1]) * dy) / l2)); return Math.hypot(e[0] + t * dx - g[0], e[1] + t * dy - g[1]); };
  for (const it of items) {
    const ankers = [];
    for (const { id, vl } of vlakken) {
      if (!it.ids.includes(id)) continue;
      const c = vl.reduce((s, q) => [s[0] + q[0] / vl.length, s[1] + q[1] / vl.length], [0, 0]);
      const opp = Math.abs(vl.reduce((s, a, i) => { const b = vl[(i + 1) % vl.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
      if (opp < 0.5) continue;
      ankers.push({ q: c, vl });
      for (const q of vl) ankers.push({ q: [c[0] * 0.6 + q[0] * 0.4, c[1] * 0.6 + q[1] * 0.4], vl });
    }
    const eigen = vlakken.filter(({ id }) => it.ids.includes(id));
    if (!ankers.length) for (const id of it.ids) { const h = hull(eigen.filter((x) => x.id === id).flatMap(({ vl }) => vl)); if (h.length) ankers.push({ q: h.reduce((q, p) => [q[0] + p[0] / h.length, q[1] + p[1] / h.length], [0, 0]), klein: true }); }
    let best = null;
    for (const [sloten, straf] of [[rand, 0], [binnenin, 14]]) { for (const s of sloten) {
      if (!vrij(s)) continue;
      for (const a of ankers) {
        const d = Math.hypot(s[0] - a.q[0], s[1] - a.q[1]) + straf;
        if (best && d >= best.d) continue;
        const dl = d - straf, e = [s[0] + ((a.q[0] - s[0]) / dl) * r, s[1] + ((a.q[1] - s[1]) / dl) * r];
        if (vlakken.some(({ id, vl }) => vl !== a.vl && !(a.klein && it.ids.includes(id)) && lijnDoorVeelhoek(e, a.q, vl))) continue;
        if (leiders.some(([p, q]) => kruist(e, a.q, p, q))) continue;
        if (gebruikt.some((g) => afstand(g, e, a.q) < r + 0.8)) continue;
        if (extraVrij.slice(0, 4).some(([p, q]) => kruist(e, a.q, p, q))) continue;
        if (leiders.some(([p, q]) => afstand(s, p, q) < r + 0.8)) continue;
        best = { s, a: a.q, d, e };
      }
    } }
    if (!best) { uit.push({ ...it, mislukt: true }); continue; }
    gebruikt.push(best.s); leiders.push([best.e, best.a]);
    uit.push({ ...it, s: best.s, a: best.a });
  }
  return uit;
}

/** het hele deur-explosieaanzicht in een vak: montagelijnen, delen, ballonnen */
function explosieAanzicht(o, nr, box, schaal) {
  const [bx0, by0, bx1, by1] = box, cam = camera(48, 19), v = o.vleugels[0];
  const ex = { E1: 170, E2: 150, Z1: 1150, Zg: 2750, Zh: 2250, E3: 230, E4: 470, Sb: 240 };
  const delenD = deurDelen(o, nr, ex);
  const alleP = delenD.flatMap((x) => x.lichamen.flatMap((l) => l.vlakken.flatMap((vl) => vl.pts))).map((p) => cam.xy(p));
  const xs = alleP.map((p) => p[0]), ys = alleP.map((p) => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, naar = ([x, y]) => [cx + (x - mx) * schaal, cy + (y - my) * schaal];
  const pap = (p) => naar(cam.xy(p)), el = [];
  // montagelijnen (streep-punt) eerst: de delen liggen erover
  const montage = [], lijn = (a, b, extra = MONTAGE) => { const [p, q] = [pap(a), pap(b)]; montage.push([p, q]); return L(p[0], p[1], q[0], q[1], 0.18, extra); };
  for (const x of delenD) {
    if (!x.waar) continue;
    const van = [x.waar[0] + x.weg[0], x.waar[1] + x.weg[1], x.waar[2] + x.weg[2]];
    if (x.schroef) { const gat = [x.waar[0] + x.schroef[0], x.waar[1] + x.schroef[1], x.waar[2] + x.schroef[2]]; el.push(lijn(van, gat), lijn(gat, x.waar)); } else el.push(lijn(van, x.waar));
  }
  el.push(lijn([MATEN.taats, -ex.E4 - 80, 20], [MATEN.taats, v.H + ex.E4 + 280, 20], ` stroke="#b00"${HART}`));
  const { svg: deelSvg, schermDelen } = tekenDelen(cam, delenD, naar, { lijn: 0.3, lijnGlad: 0.2 });
  el.push(deelSvg);
  // '45°' in de open hoek tussen een staander en een regel (de 4 versteken van de koker)
  const tags = [];
  for (const [x, y] of [[-ex.E1 * 0.55, -ex.E1 * 0.55], [v.B + ex.E1 * 0.55, -ex.E1 * 0.55], [-ex.E1 * 0.55, v.H + ex.E1 * 0.55], [v.B + ex.E1 * 0.55, v.H + ex.E1 * 0.55]]) { const q = pap([x, y, 20]); tags.push([[q[0] - 2.6, q[1] - 2.4], [q[0] + 2.6, q[1] + 0.6]]); el.push(T(q[0], q[1], '45°', 2.5, { anker: 'middle', kleur: '#b00', vet: true })); }
  // één ballon per positie en per soort stuk
  const items = [], gezien = new Map();
  for (const x of delenD) { const k2 = `${x.nr}|${x.id.split('-')[0]}`; if (gezien.has(k2)) gezien.get(k2).ids.push(x.id); else { const it = { nr: x.nr, ids: [x.id] }; gezien.set(k2, it); items.push(it); } }
  const geplaatst = plaatsBallonnen(items, schermDelen, [bx0, by0, bx1, by1], [...tags.map(([a, b]) => [a, b]), ...montage]);
  for (const b of geplaatst) if (!b.mislukt) el.push(ballon(b.a[0], b.a[1], b.s[0], b.s[1], b.nr));
  return { svg: el.join(''), mislukt: geplaatst.filter((b) => b.mislukt).map((b) => b.nr) };
}

/** een hoek in isometrie (1:2): kokers, aanslag en achterkader in verstek, uit elkaar; met de verborgen schroef */
function hoekAanzicht(o, nr, box) {
  const [bx0, by0, bx1, by1] = box, cam = camera(48, 19), k = o.sys.kader.zicht, D = o.sys.kader.diepte, A = OPBOUW_IAN, sp = A.achterkader.speling, lg = lagenIan(o.glasDikte ?? 8.8, D);
  const Lc = 120, e1 = 24, z1 = 75, e2 = 12, el = [], delenH = [];
  const hoekV = (z) => (z === 'links' ? 0 : 3), snedeV = (z) => (z === 'links' ? 2 : 1); // het verstek in de hoek, de ingekorte kant
  const knipL = (p, z) => p.map(([x, y]) => (z === 'links' ? [x, Math.min(y, Lc)] : [Math.min(x, Lc), y]));
  const zet = (id, n, ls, kleur, weg) => delenH.push({ id, nr: n, lichamen: ls.map((l) => verschuif(l, weg)), kleur, verstekKleur: VERSTEK, weg });
  const xs = 92, r1 = k + sp + A.achterkader.b, sc = A.schroef;
  for (const s of verstekKader(1000, 1000, 0, k).filter((q) => q.z === 'links' || q.z === 'onder')) {
    const l = Object.assign(prisma(knipL(s.p, s.z), 'z', 0, D, { verstek: [hoekV(s.z)], snede: [snedeV(s.z)] }), { hol: 2 });
    if (s.z === 'onder') l.gaten = [{ p: [xs, k, lg.schroefZ], n: [0, 1, 0], r: 1.65, r2: 2, vul: '#333' }];
    zet(`koker-${s.z}`, s.z === 'links' ? nr.staander : nr.regOnder, [l], STAAL, [s.uit[0] * e1, s.uit[1] * e1, 0]);
  }
  for (const s of verstekKader(1000, 1000, k, A.aanslag.b).filter((q) => q.z === 'links' || q.z === 'onder')) zet(`aanslag-${s.z}`, s.z === 'links' ? nr.aanslag : nr.aanslagL, [prisma(knipL(s.p, s.z), 'z', lg.a0, lg.a1, { verstek: [hoekV(s.z)], snede: [snedeV(s.z)] })], AANSLAG, [s.uit[0] * e2, s.uit[1] * e2, -z1]);
  for (const s of verstekKader(1000, 1000, k + sp, A.achterkader.b).filter((q) => q.z === 'links' || q.z === 'onder')) {
    const l = Object.assign(prisma(knipL(s.p, s.z), 'z', lg.k0, lg.k1, { verstek: [hoekV(s.z)], snede: [snedeV(s.z)] }), { hol: A.achterkader.t });
    if (s.z === 'onder') l.gaten = [{ p: [xs, r1, lg.schroefZ], n: [0, 1, 0], r: sc.door / 2, r2: 4.5, vul: '#555' }];
    zet(`achter-${s.z}`, s.z === 'links' ? nr.achter : nr.achterL, [l], KADER2, [s.uit[0] * e2, s.uit[1] * e2, z1]);
  }
  // de schroef: van de dagkant door het achterkader naar het getapte gat (hier bij de hoek; echt in het midden van elke zijde)
  const sOp = 40;
  zet('schroef', nr.schroef, [cilinder('y', xs, lg.schroefZ, sc.kop / 2, r1, r1 - sc.k, 2, 16), cilinder('y', xs, lg.schroefZ, 2, r1 - sc.k, r1 - sc.l, 2, 12)], '#5b6166', [0, -e2 + sOp, z1]);
  const alleP = delenH.flatMap((x) => x.lichamen.flatMap((l) => l.vlakken.flatMap((vl) => vl.pts))).map((p) => cam.xy(p));
  const X = alleP.map((p) => p[0]), Y = alleP.map((p) => p[1]), s = 0.5, mx = (Math.min(...X) + Math.max(...X)) / 2, my = (Math.min(...Y) + Math.max(...Y)) / 2;
  const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, naar = ([x, y]) => [cx + (x - mx) * s, cy + (y - my) * s], pap = (p) => naar(cam.xy(p));
  const pl = (a, b) => { const [p, q] = [pap(a), pap(b)]; return L(p[0], p[1], q[0], q[1], 0.18, MONTAGE); };
  el.push(pl([xs, r1 - e2 + sOp, lg.schroefZ + z1], [xs, r1 - e2, lg.schroefZ + z1]), pl([xs, r1 - e2, lg.schroefZ + z1], [xs, k - e1, lg.schroefZ]));
  el.push(pl([70, k + A.aanslag.b / 2 - e2, lg.a0 - z1], [70, k + A.aanslag.b / 2 - e1, lg.a0]), pl([k + sp + A.achterkader.b / 2 - e2, 80, lg.k1 + z1], [k + sp + A.achterkader.b / 2 - e1, 80, lg.k1]));
  const { svg: ds, schermDelen } = tekenDelen(cam, delenH, naar, { lijn: 0.3, lijnGlad: 0.2 });
  el.push(ds);
  const items = [...new Map(delenH.map((x) => [x.nr, { nr: x.nr, ids: delenH.filter((y) => y.nr === x.nr).map((y) => y.id) }])).values()];
  for (const b of plaatsBallonnen(items, schermDelen, [bx0, by0, bx1, by1])) if (!b.mislukt) el.push(ballon(b.a[0], b.a[1], b.s[0], b.s[1], b.nr));
  return el.join('');
}

/** klein vooraanzicht (1:50) met de hoofdmaten volgens ISO 129-1 en de tabel met spleten, taatsas, greep en pot */
function hoofdmaten(o, box) {
  const [bx0, by0, bx1] = box, v = o.vleugels[0], s = 1 / 50, S = ZONDER_KOZIJN.spleet, G = MATEN.greep, el = [];
  const x0 = bx0 + 21, y0 = by0 + 70, X = (x) => x0 + x * s, Y = (y) => y0 - y * s, ax = v.x + MATEN.taats, xg = v.x + v.B - G.afstand;
  el.push(T(bx0 + 1, by0 + 3.4, 'Vooraanzicht 1:50, hoofdmaten', 2.8, { vet: true }));
  el.push(R(X(-150), Y(o.H + 150), 150 * s, (o.H + 150) * s, 'url(#muur)', 0.15), R(X(o.B), Y(o.H + 150), 150 * s, (o.H + 150) * s, 'url(#muur)', 0.15), R(X(0), Y(o.H + 150), o.B * s, 150 * s, 'url(#muur)', 0.15));
  el.push(L(X(-150), Y(0), X(o.B + 150), Y(0), 0.45));
  el.push(R(X(v.x), Y(v.y + v.H), v.B * s, v.H * s, '#3a3e42', 0.2), R(X(v.x + 60), Y(v.y + v.H - 60), (v.B - 120) * s, (v.H - 120) * s, GLAS, 0.12));
  el.push(R(X(xg) - 0.25, Y(G.hoogte + G.lengte / 2), 0.5, G.lengte * s, '#111', 0.05));
  el.push(L(X(ax), Y(-150), X(ax), Y(o.H + 150) + 0.5, 0.2, ` stroke="#b00"${HART}`));
  el.push(maatH([X(0), Y(o.H + 150)], [X(o.B), Y(o.H + 150)], Y(o.H + 150) - 8, `opening ${o.B}`, 3.5));
  el.push(maatV([X(-150), Y(0)], [X(-150), Y(o.H)], X(-150) - 8, `opening ${o.H}`, 3.5));
  el.push(maatH([X(0), Y(0)], [X(ax), Y(0)], Y(0) + 9, `${Math.round(ax)}`));
  el.push(maatH([X(v.x), Y(0)], [X(v.x + v.B), Y(0)], Y(0) + 17, `vleugel ${Math.round(v.B)}`, 3.5));
  el.push(maatV([X(o.B + 150), Y(v.y)], [X(o.B + 150), Y(v.y + v.H)], X(o.B + 150) + 9, `vleugel ${Math.round(v.H)}`, 3.5));
  el.push(maatV([X(xg) - 0.6, Y(G.hoogte)], [X(xg) - 0.6, Y(0)], X(xg) - 4.5, `${G.hoogte}`));
  const [tt] = tabel(bx0 + 1, y0 + 19, [['Spleten, as, greep, pot', bx1 - bx0 - 15], ['mm', 13, 1]], [
    ['spleet scharnierkant', S.scharnier], ['spleet sluitkant', S.sluit], ['spleet boven (latei)', S.boven], ['spleet onder (vloer)', S.vloer],
    ['taatsas uit de vleugelrand', MATEN.taats], ['greep uit de sluitkant', G.afstand], ['greep: lengte, Ø25', G.lengte], [`pot Ø${ZONDER_KOZIJN.pot.d}: diepte (AANNAME)`, ZONDER_KOZIJN.pot.diep],
  ], 4, 2.5);
  el.push(tt);
  return el.join('');
}

// ---------------------------------------------------------------- blad 1: explosietekening
export function explosieBlad(o, keuzes = {}, meta = {}) {
  const el = [], d = delen(o, keuzes), regels = d.pos.filter((p) => /^Kader: (onder|boven)?regel/.test(p.naam));
  const nr = {
    staander: d.nr(/^Kader: staander/), regOnder: regels.find((p) => /Ø9/.test(p.opm))?.pos ?? '?', regBoven: regels.find((p) => /Ø20/.test(p.opm))?.pos ?? '?',
    aanslag: d.nr(/^Glasaanslag staand/), aanslagL: d.nr(/^Glasaanslag liggend/), achter: d.nr(/^Achterkader staand/), achterL: d.nr(/^Achterkader liggend/),
    greep: d.nr(/^Greep/), houder: d.nr(/^Greephouder/), tOnder: d.nr(/^Taatsplaat onder/), tBoven: d.nr(/^Taatsplaat boven/), latei: d.nr(/^Ankerplaat/), ruit: d.nr(/^Ruit/), pivot: d.nr(/^Taatsscharnier/), schroef: d.nr(/^Schroef M4/), bout: d.nr(/^Bout M8/), blok: d.nr(/^Glasblokje/), anker: d.nr(/^Anker /), dop: d.nr(/^Afdekdopje/),
  };
  el.push(vak('kop', 22, 11.5, 386, 13, T(24, 17, `Explosietekening ${o.stijl.naam} (TD-01): de deur uit elkaar`, 3.5, { vet: true }) + T(24, 22, 'Isometrie 1:20, van voren rechts boven. Streep-punt: waar het stuk komt (rood: taatsas). Roze vlak: verstek 45°. Kit en dopje: zie stuklijst.', 2.5)));
  const E = [22, 26, 222, 252], ex = explosieAanzicht(o, nr, E, 1 / 20);
  el.push(vak('explosie', E[0], E[1], E[2] - E[0], E[3] - E[1], ex.svg));
  const kort = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
  const naam = (p) => p.naam.replace(/ \(pot, as en bovenpen\)/, ': pot, as, pen').replace(/ verzonken, zwart \(ISO 10642 inbus, of ISO 7046 kruis\)/, ' verzonken zwart').replace(/^Taatsscharnier Argenta /, 'Pivot ').replace(/^Anker betonschroef/, 'Betonschroef').replace(/ \(koker 310 ml\)/, '').replace(/ verzonken, inbus \(ISO 10642\)/, ' verzonken').replace(/ \(voor en achter\)/, ' voor + achter');
  const rijen = d.pos.map((p) => [String(p.pos), String(p.n), kort(naam(p), 52), p.L ? `L ${Math.round(p.L)}` : p.soort === 'inkoop' ? '' : p.maat, p.zagen ?? '']);
  const [tt] = tabel(226, 30.5, [['Pos', 8, 1], ['n', 6, 1], ['Benaming', 102], ['Maat', 24], ['Zagen', 40]], rijen, 4.3, 2.5);
  el.push(vak('stuklijst', 226, 26, 182, 97, T(226.5, 29, 'Stuklijst', 2.8, { vet: true }) + tt));
  el.push(vak('hoek', 226, 124, 104, 128.5, T(227, 128.6, 'Detail hoek 1:2 (isometrie)', 2.8, { vet: true }) + hoekAanzicht(o, nr, [226, 130, 330, 238]) + T(227, 242.5, 'Schroef en getapt gat: midden van elke', 2.5) + T(227, 246, 'zijde (hier bij de hoek getekend).', 2.5) + T(227, 249.5, 'Roze vlak = verstek 45°.', 2.5)));
  el.push(vak('voor', 332, 124, 76, 128, hoofdmaten(o, [332, 124, 408, 252])));
  el.push(titel(o, { ...meta, titel: `Explosietekening ${o.stijl.naam} · opening ${o.B} x ${o.H}`, schaal: '1:20 · 1:2 · 1:50' }));
  return svg(el.join('\n'));
}

// ---------------------------------------------------------------- blad 2: zaagschema
/** schets van een stuk: de vorm met beide uiteinden (niet op schaal), de lange kant onder; rood = verstek */
function vormSchets(x, y, w, h, hoeken) {
  const [l, r] = hoeken, dl = l < 89 ? h : 0, dr = r < 89 ? h : 0;
  return P([[x, y + h], [x + w, y + h], [x + w - dr, y], [x + dl, y]], '#e4e7e9', 0.25) + (dl ? L(x, y + h, x + dl, y, 0.45, ' stroke="#b00"') : '') + (dr ? L(x + w, y + h, x + w - dr, y, 0.45, ' stroke="#b00"') : '');
}
/** doorsnede A-A door het midden van de onderregel (2:1); onderdelen met een letter, de legende eronder */
function doorsnedeAA(o, box, d) {
  const [bx0, by0] = box, s = 2, D = o.sys.kader.diepte, A = OPBOUW_IAN, lg = lagenIan(o.glasDikte ?? 8.8, D), sp = A.achterkader.speling, el = [];
  const x0 = bx0 + 26, y0 = by0 + 170, X = (z) => x0 + z * s, Y = (y) => y0 - y * s, top = 40 + A.aanslag.b + 6;
  el.push(T(bx0 + 1, by0 + 4.5, 'Doorsnede A-A (2:1), midden van de onderregel', 2.8, { vet: true }));
  el.push(R(X(0), Y(40), D * s, 40 * s, 'url(#arc)', 0.45), R(X(2), Y(38), (D - 4) * s, 36 * s, '#fff', 0.3));
  el.push(R(X(lg.a0), Y(40 + A.aanslag.b), A.aanslag.t * s, A.aanslag.b * s, 'url(#arc)', 0.45));
  el.push(R(X(lg.a1), Y(40 + A.aanslag.b), A.kit * s, (A.aanslag.b - A.glasSpeling) * s, KIT, 0.15), R(X(lg.g1), Y(40 + sp + A.achterkader.b), A.kit * s, (sp + A.achterkader.b - A.glasSpeling) * s, KIT, 0.15), R(X(lg.k0), Y(40 + sp), A.achterkader.d * s, sp * s, KIT, 0.15));
  el.push(R(X(lg.g0), Y(top), (lg.g1 - lg.g0) * s, (top - 40 - A.glasSpeling) * s, GLAS, 0.35), L(X((lg.g0 + lg.g1) / 2), Y(top), X((lg.g0 + lg.g1) / 2), Y(40 + A.glasSpeling), 0.15));
  el.push(`<polyline points="${f(X(lg.g0) - 1.5)},${f(Y(top))} ${f(X(lg.g0 + 3))},${f(Y(top) - 1.2)} ${f(X(lg.g1 - 3))},${f(Y(top) + 1.2)} ${f(X(lg.g1) + 1.5)},${f(Y(top))}" fill="none" stroke="#111" stroke-width="0.25"/>`);
  el.push(R(X(lg.g0), Y(40 + A.glasSpeling), (lg.g1 - lg.g0) * s, A.glasSpeling * s, '#555', 0.2));
  const ky1 = 40 + sp + A.achterkader.b, t = A.achterkader.t;
  el.push(R(X(lg.k0), Y(ky1), A.achterkader.d * s, A.achterkader.b * s, 'url(#arc)', 0.45), R(X(lg.k0 + t), Y(ky1 - t), (A.achterkader.d - 2 * t) * s, (A.achterkader.b - 2 * t) * s, '#fff', 0.3));
  const zc = lg.schroefZ, sc = A.schroef, kop = sc.kop / 2;
  el.push(P([[X(zc - kop), Y(ky1)], [X(zc + kop), Y(ky1)], [X(zc + 2), Y(ky1 - sc.k)], [X(zc - 2), Y(ky1 - sc.k)]], '#222', 0.2), R(X(zc - 2), Y(ky1 - sc.k), 4 * s, (sc.l - sc.k) * s, '#666', 0.2));
  // maten in de diepte: keten 9 boven het glas, het geheel 8 hoger
  const yk = Y(top) - 9, grens = [0, lg.a0, lg.a1, lg.g0, lg.g1, lg.k0, lg.k1, D];
  const hoogte = (z, i) => (i === 0 || i === grens.length - 1 ? 40 : z <= lg.a1 ? 40 + A.aanslag.b : z <= lg.g1 ? top : ky1);
  grens.forEach((z, i) => el.push(L(X(z), Y(hoogte(z, i)) - 1.5, X(z), yk - 2, 0.18)));
  el.push(L(X(0), yk, X(D), yk, 0.18));
  grens.forEach((z, i) => { if (i) el.push(pijlKop(X(z), yk, 1, 0, 1.8, 0.35)); if (i < grens.length - 1) el.push(pijlKop(X(z), yk, -1, 0, 1.8, 0.35)); });
  grens.slice(1).forEach((z, i) => { const a = grens[i]; el.push(T((X(a) + X(z)) / 2, yk - 1.2 - (i % 2) * 3.4, gk(z - a), 2.5, { anker: 'middle' })); });
  el.push(maatH([X(0), yk - 2], [X(D), yk - 2], yk - 16, `${D}`));
  // hoogten: voorkant links (koker 40 + aanslag 20 = zichtlijn 60), achterkant rechts (40 + 1 + 20)
  el.push(maatV([X(0), Y(0)], [X(0), Y(40)], X(0) - 8, '40'), maatV([X(0), Y(40)], [X(lg.a0), Y(40 + A.aanslag.b)], X(0) - 8, `${A.aanslag.b}`));
  el.push(maatV([X(D), Y(0)], [X(D), Y(40)], X(D) + 9, '40'), maatV([X(D), Y(40)], [X(lg.k1), Y(ky1)], X(D) + 9, `${sp + A.achterkader.b}`), maatV([X(D), Y(0)], [X(lg.k1), Y(ky1)], X(D) + 17, `60 + ${sp}`));
  el.push(maatH([X(0), Y(0)], [X(zc), Y(0)], Y(0) + 9, gk(zc)));
  // ballonnen met de positie (zoals de stuklijst) en de legende eronder
  const n = (re) => d.nr(re), bal = (x, y, l) => `<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="#fff" stroke="#111" stroke-width="0.3"/>${T(x, y + 0.9, String(l), 2.5, { anker: 'middle', vet: true })}`;
  const wijs = (x, y, lx, ly, l) => { const dd = Math.hypot(x - lx, y - ly); return L(x, y, lx + ((x - lx) * 2.6) / dd, ly + ((y - ly) * 2.6) / dd, 0.18) + `<circle cx="${f(x)}" cy="${f(y)}" r="0.4" fill="#111"/>` + bal(lx, ly, l); };
  const pR = n(/^Kader: onderregel|^Kader: regel/), pA = n(/^Glasaanslag liggend/), pK = n(/^Glaskit/), pG = n(/^Ruit/), pB = n(/^Glasblokje/), pC = n(/^Achterkader liggend/), pS = n(/^Schroef M4/);
  el.push(bal(X(10), Y(20), pR), T(X(zc) - 16, Y(27), 'M4 getapt', 2.5, { anker: 'middle' }), L(X(zc) - 13, Y(28.6), X(zc) - 3.2, Y(39), 0.18), `<circle cx="${f(X(zc) - 3.2)}" cy="${f(Y(39))}" r="0.4" fill="#111"/>`);
  el.push(wijs(X(zc), Y(36.3), X(zc), Y(28), pS));
  el.push(wijs(X(lg.a0 + A.aanslag.t / 2), Y(40 + A.aanslag.b), X(lg.a0 + A.aanslag.t / 2), Y(40 + A.aanslag.b) - 6, pA));
  el.push(wijs(X((lg.g0 + lg.g1) / 2), Y(top), X((lg.g0 + lg.g1) / 2), Y(top) - 5, pG));
  el.push(wijs(X(lg.g1 + 1), Y(ky1 - 0.6), X(lg.k0) + 6.4, Y(ky1) - 6, pK));
  el.push(wijs(X(lg.k1 - 0.3), Y(ky1 - 0.3), X(lg.k1) - 3.8, Y(ky1) - 6, pC));
  const leg = [
    [pR, 'koker 40x40x2, scherp'], [pA, `aanslag plat ${A.aanslag.b}x${A.aanslag.t}`], [pK, `kit ${A.kit} voor en achter`], [pG, 'glas gelaagd 44.2 (8,8)'],
    [pB, `glasblokje ${A.glasSpeling} (donker, onder het glas)`], [pC, 'achterkader 20x10x1,5'], [pS, `schroef M4 x ${sc.l} verz., zwart`], ['', `M4 getapt Ø3,3 op ${gk(zc)}`],
  ];
  leg.forEach(([l, t2], i) => { const cx = bx0 + 4 + (i % 2) * 69, cy = by0 + 196 + Math.floor(i / 2) * 6.2; el.push(l === '' ? '' : bal(cx, cy, l), T(cx + 4.5, cy + 0.9, t2, 2.5)); });
  el.push(T(bx0 + 1, by0 + 189, `Opbouw ${gk(lg.stapel)} in het midden van de 40: ${gk(lg.voorVrij)} vrij voor en achter. Zicht 60 voor, 60 + ${sp} achter.`, 2.5));
  return el.join('');
}

export function zaagBlad(o, keuzes = {}, meta = {}) {
  const el = [], { pos } = delen(o, keuzes), plan = zaagplan(o, keuzes), stL = gk((plan.profielen[0]?.lengte ?? 3000) / 1000);
  el.push(vak('kop', 22, 11.5, 386, 13, T(24, 17, `Zaagschema ${o.stijl.naam} (TD-01): elk stuk met lengte en hoek, en het zaagplan per staaf van ${stL} m`, 3.5, { vet: true }) + T(24, 22, `Lengte = buitenmaat (lange kant van het verstek). Verstek 45° in het vlak van de deur: koker over de 40, aanslag en achterkader over de 20. Zaagsnede ${ZAAGSNEDE} mm.`, 2.5)));
  const staven = pos.filter((p) => p.soort === 'staaf');
  const kol = [['Pos', 8, 1], ['n', 6, 1], ['Stuk', 40], ['Profiel', 48], ['Lengte', 15, 1], ['Hoek L', 14, 1], ['Hoek R', 14, 1], ['Vorm', 26], ['Gaten na het zagen', 71]];
  const gatT = (p) => (p.opm.split('; gaten: ')[1] ?? '').replace(/ \(boor Ø3,3\)/, ' (Ø3,3)').replace(/, door beide wanden/, ', 2 wanden').replace(/ x 90°/, '');
  const rijen = staven.map((p) => { const h = (p.zagen ?? '90°/90°').split('/'); return [String(p.pos), String(p.n), p.naam.replace(' (voor en achter)', ''), STAAF[p.prof]?.naam ?? p.prof, String(Math.round(p.L)), h[0] ?? '', h[1] ?? '', '', gatT(p)]; });
  const rh = 6, [tt, th] = tabel(24, 30.5, kol, rijen, rh, 2.5);
  const xv = 24 + 8 + 6 + 40 + 48 + 15 + 14 + 14 + 3, schetsen = staven.map((p, i) => vormSchets(xv, 30.5 + rh * (i + 1) + 1.4, 20, 3.2, (p.zagen ?? '90°/90°').split('/').map((x) => parseFloat(x)))).join('');
  el.push(vak('zaaglijst', 22, 25, 244, th + 7, T(24, 29, 'Zaaglijst per stuk', 2.8, { vet: true }) + tt + schetsen));
  let y = 30.5 + th + 6;
  const [bt, bh] = tabel(24, y + 4, [['Profiel', 66], ['Staven', 30, 1], ['Nodig m', 22, 1], ['Rest', 16, 1], ['Let op', 106]], plan.profielen.map((p) => [p.naam, `${p.n} x ${gk(p.lengte / 1000)} m`, gk(p.nodig), `${Math.round(p.verlies * 100)} %`, p.staven.some((x) => x.opMaat) ? `stuk langer dan ${gk(p.lengte / 1000)} m: op maat bestellen` : 'alle stukken passen in een staaf']), 4.4, 2.5);
  el.push(vak('bestel', 22, y - 1, 244, bh + 7, T(24, y + 2.5, 'Bestellen (staven van de handel, zonder prijzen)', 2.8, { vet: true }) + bt));
  y += bh + 8;
  const plan0 = [], bw = 192, y0 = y;
  plan0.push(T(24, y + 2.5, `Zaagplan: elke balk is één staaf van ${stL} m; in elk stuk: positie · lengte`, 2.8, { vet: true }));
  y += 4.5;
  for (const p of plan.profielen) {
    plan0.push(T(24, y + 3.2, p.naam, 2.5, { vet: true })); y += 4.4;
    for (const [i, st] of p.staven.entries()) {
      const lang = st.opMaat ? st.stukken[0].l : p.lengte, sc = bw / Math.max(lang, p.lengte);
      plan0.push(R(24, y, lang * sc, 5.4, '#f6f7f7', 0.2));
      let x = 24;
      for (const sk of st.stukken) {
        const w = sk.l * sc, pp = pos.find((q) => q.pos === sk.pos);
        plan0.push(vormSchets(x, y, w, 5.4, (pp?.zagen ?? '90°/90°').split('/').map((z) => parseFloat(z))), T(x + w / 2, y + 3.8, `${sk.pos} · ${sk.l}`, 2.5, { anker: 'middle' }));
        x += w + ZAAGSNEDE * sc;
      }
      plan0.push(T(24 + bw + 2, y + 3.8, st.opMaat ? 'TE LANG: op maat' : `staaf ${i + 1}, rest ${Math.max(0, Math.round(st.rest))}`, 2.5, { kleur: st.opMaat ? '#b00' : '#444' }));
      y += 6.4;
    }
    y += 1;
  }
  plan0.push(T(24, y + 3.5, 'Rood = verstek 45°. Zaag eerst de langste stukken.', 2.5, { kleur: '#333' }));
  el.push(vak('zaagplan', 22, y0 - 1, 244, y - y0 + 7, plan0.join('')));
  el.push(vak('doorsnede', 270, 25, 138, 228, doorsnedeAA(o, [270, 25, 408, 253], delen(o, keuzes))));
  el.push(titel(o, { ...meta, titel: `Zaagschema ${o.stijl.naam} · opening ${o.B} x ${o.H}`, schaal: '2:1 (A-A)' }));
  return svg(el.join('\n'));
}

/** de schemaset van een deur zonder kozijn: [explosie, zaagschema] (A3) */
export function schemaSet(o, keuzes = {}, meta = {}) {
  return [explosieBlad(o, keuzes, { ...meta, blad: '1 / 2' }), zaagBlad(o, keuzes, { ...meta, blad: '2 / 2' })];
}
