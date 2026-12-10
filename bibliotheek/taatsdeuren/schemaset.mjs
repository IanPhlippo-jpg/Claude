// De schemaset van een stalen taatsdeur zonder kozijn met Ians vleugelopbouw (2026-12-08; eerst TD-01 Strak): vier
// A3-bladen, zonder lasbladen en zonder prijzen.
//   1. explosieBlad: de echte deur uit elkaar in isometrie (1:15, uit de 3D-vorm van elk stuk: dezelfde lengtes en
//      versteken als het zaagschema), montagelijnen, ballonnen, de stuklijst en een hoek in isometrie (1:2).
//   2. samenBlad: de deur samengebouwd in de opening (isometrie, muur, latei en vloer dun aangeduid, taatsas, vloerplaat
//      en lateiplaat van de FritsJurgens System One Slim) en het vooraanzicht 1:20 met de hoofdmaten (ISO 129-1) en de
//      tabel met spleten, taatsas, greep en taats.
//   3. doorsnedeBlad: doorsnede A-A (3:1) met alle diepten en zichtlijnen, detail X (5:1) van de verborgen schroef en
//      detail Y (5:1) van het glasblokje, met ballonnen en legende.
//   4. zaagBlad: de zaaglijst per stuk, het bestellen in staven van 3 m, het zaagplan per staaf en de voorbereiding van
//      de regels voor de taats (uitsparing en gaten).
// Elk aanzicht heeft zijn eigen vak (<g data-vak data-box="x y b h">): de controle bij het renderen kijkt na dat niets
// uit zijn vak loopt en dat geen tekst een andere tekst of een lijn raakt. Werkt in Node (PDF) en in de browser.
import { MATEN, ZONDER_KOZIJN, OPBOUW_IAN, SLIM, lagenIan } from './deuren.mjs';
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
  const Z = SLIM, Lt = Z.latei, vp = Z.vloerplaat, S = ZONDER_KOZIJN.spleet, G = MATEN.greep, ax = MATEN.taats, zc = D / 2, uit = [];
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
  // 7. de taats FritsJurgens System One Slim (Ian, 2026-12-10): de bottom pivot in de uitsparing van de onderregel met 2
  // bouten M6 verzonken (plaats AANNAME), de vloerplaat op de vloer; de Top pivot Slim in de bovenregel (lengte AANNAME)
  // met de pen Ø15 uitgedraaid in de lateiplaat, die gelijk met de onderkant in de latei zit (2 betonschroeven: AANNAME)
  const PIV = '#b9c1c8', [ul] = Z.onder.uitsparing, hb = Z.onder.b / 2;
  deel('vloerplaat', nr.slim, [doos(ax - vp.l / 2, ax + vp.l / 2, -S.vloer, -S.vloer + vp.t, zc - vp.b / 2, zc + vp.b / 2), cilinder('y', ax, zc, 6, -S.vloer + vp.t, -0.5, 6, 16)], PIV, [0, -ex.E4, 0], [ax, -S.vloer, zc]);
  deel('slimonder', nr.slim, [doos(ax - ul / 2, ax + ul / 2, 0, 2, zc - hb, zc + hb), doos(ax - Z.onder.l / 2, ax + Z.onder.l / 2, 2, Z.onder.h, zc - hb, zc + hb)], PIV, [0, -ex.E3, 0], [ax, 0, zc]);
  for (const [i, sg] of [[0, -1], [1, 1]]) { const xb = ax + sg * Z.bout.uitAs; deel(`bout-${i}`, nr.bout, [cilinder('y', xb, zc, Z.bout.verz / 2, -1.3, 2, 3, 12), cilinder('y', xb, zc, 3, 2, 12, 3, 12)], '#5b6166', [0, -ex.E3 - 60, 0], [xb, 0, zc]); }
  deel('slimboven', nr.slim, [doos(ax - Z.boven.l / 2, ax + Z.boven.l / 2, Hh - 2 - Z.boven.h, Hh - 2, zc - hb, zc + hb), cilinder('y', ax, zc, Z.boven.pen / 2, Hh - 2, Hh + Z.boven.uit, Z.boven.pen / 2, 16)], PIV, [0, ex.E3, 0], [ax, Hh - 2 - Z.boven.h, zc]);
  const yl = Hh + S.boven, lp = doos(ax - Lt.l / 2, ax + Lt.l / 2, yl, yl + Lt.t, zc - Lt.b / 2, zc + Lt.b / 2);
  lp.gaten = [-1, 1].map((sg) => ({ p: [ax + (sg * Lt.afstand) / 2, yl + Lt.t, zc], n: [0, 1, 0], r: 3.9, vul: '#fff' }));
  deel('lateiplaat', nr.slim, [lp], PIV, [0, ex.E4, 0], [ax, yl, zc]);
  for (const [i, sg] of [[0, -1], [1, 1]]) { const xa = ax + (sg * Lt.afstand) / 2; deel(`anker-${i}`, nr.anker, [cilinder('y', xa, zc, 7.5, yl, yl + 4, 3.75, 12), cilinder('y', xa, zc, 3.75, yl + 4, yl + 80, 3.75, 12)], '#5b6166', [0, ex.E4 + 120, 0], [xa, yl, zc]); }
  return uit;
}

/**
 * ballonnen langs de rand van een vak (kolommen links en rechts, rijen boven en onder); de wijslijn gaat naar een punt op
 * een zichtbaar vlak van het deel en kruist geen ander deel, geen ander vlak van hetzelfde deel en geen andere wijslijn.
 */
function plaatsBallonnen(items, alle, box, extraVrij = [], nTag = 0) {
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
  const vrij = (s) => !vlakken.some(({ vl }) => binnenVeelhoek(s, vl) || vl.some((q, i) => segAfst(s, q, vl[(i + 1) % vl.length]) < r + 1.2)) && !gebruikt.some((g) => Math.hypot(g[0] - s[0], g[1] - s[1]) < 2 * r + 1.5) && !extraVrij.some((g, i) => segAfst(s, g[0], g[1]) < r + (i < nTag ? 2.4 : 0.8)); // '45°': de hele tekst vrij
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
    const eigen = vlakken.filter(({ id }) => it.ids.includes(id)), ep = eigen.flatMap(({ vl }) => vl);
    // een klein deel (bouten, ankers): het midden van het deel, zonder de vlakken van het deel zelf te tellen
    const maat1 = (pp) => Math.max(Math.max(...pp.map((q) => q[0])) - Math.min(...pp.map((q) => q[0])), Math.max(...pp.map((q) => q[1])) - Math.min(...pp.map((q) => q[1])));
    if (ep.length && it.ids.every((id) => maat1(eigen.filter((x) => x.id === id).flatMap(({ vl }) => vl)) < 6)) ankers.length = 0;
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
const SCHALEN = [1 / 10, 1 / 15, 1 / 20, 1 / 25, 1 / 50]; // 1:15 en 1:25 naast de reeks van ISO 5455, om het blad te vullen
/** de grootste schaal uit SCHALEN waarbij de punten (camera-xy, mm) in het vak passen, met een rand voor de ballonnen */
function pasSchaal(pts, box, rand = 16) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const s = SCHALEN.find((k) => w * k <= box[2] - box[0] - 2 * rand && h * k <= box[3] - box[1] - 2 * rand) ?? 1 / 50;
  return { s, mx: (Math.min(...xs) + Math.max(...xs)) / 2, my: (Math.min(...ys) + Math.max(...ys)) / 2 };
}
function explosieAanzicht(o, nr, box, opts = {}) {
  const [bx0, by0, bx1, by1] = box, cam = camera(52, 16), v = o.vleugels[0], heel = !!opts.heel;
  const ex = heel ? { E1: 0, E2: 0, Z1: 0, Zg: 0, Zh: 0, E3: 0, E4: 0, Sb: 0, Zd: 0 } : { ...{ E1: 170, E2: 150, Z1: 1150, Zg: 2750, Zh: 2250, E3: 230, E4: 470, Sb: 240, Zd: 420 }, ...(opts.ex ?? {}) };
  const delenD = deurDelen(o, nr, ex).filter((x) => !(heel && x.id.startsWith('schroef')));
  if (heel) {
    // de opening: muren, latei en vloer als doorzichtige aanduiding (enkel randen); de vleugel staat op zijn plaats
    const S = ZONDER_KOZIJN.spleet, x0 = -S.scharnier, x1 = o.B - S.scharnier, y0 = -S.vloer, y1 = o.H - S.vloer, z0 = -60, z1 = 100, m = 140;
    for (const [id, l] of [['muur-l', doos(x0 - m, x0, y0, y1 + 160, z0, z1)], ['muur-r', doos(x1, x1 + m, y0, y1 + 160, z0, z1)], ['latei-m', doos(x0, x1, y1, y1 + 160, z0, z1)], ['vloer', doos(x0 - m, x1 + m, y0 - 70, y0, z0 - 160, z1 + 160)]]) delenD.unshift({ id, nr: '', lichamen: [l], kleur: '#fff', doorzichtig: true });
  }
  const alleP = delenD.filter((x) => !x.doorzichtig || heel).flatMap((x) => x.lichamen.flatMap((l) => l.vlakken.flatMap((vl) => vl.pts))).map((p) => cam.xy(p));
  const { s: schaal, mx, my } = pasSchaal(alleP, box, opts.rand ?? 16);
  const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, naar = ([x, y]) => [cx + (x - mx) * schaal, cy + (y - my) * schaal];
  const pap = (p) => naar(cam.xy(p)), el = [];
  // montagelijnen (streep-punt) eerst: de delen liggen erover
  const montage = [];
  // de randen van de doorzichtige delen: geen ballon erop
  for (const x of delenD.filter((q) => q.doorzichtig)) for (const l of x.lichamen) for (const vl of l.vlakken) vl.pts.forEach((p, i) => montage.push([pap(p), pap(vl.pts[(i + 1) % vl.pts.length])]));
  const lijn = (a, b, extra = MONTAGE) => { const [p, q] = [pap(a), pap(b)]; montage.push([p, q]); return L(p[0], p[1], q[0], q[1], 0.18, extra); };
  for (const x of delenD) {
    if (!x.waar || heel) continue;
    const van = [x.waar[0] + x.weg[0], x.waar[1] + x.weg[1], x.waar[2] + x.weg[2]];
    if (x.schroef) { const gat = [x.waar[0] + x.schroef[0], x.waar[1] + x.schroef[1], x.waar[2] + x.schroef[2]]; el.push(lijn(van, gat), lijn(gat, x.waar)); } else el.push(lijn(van, x.waar));
  }
  el.push(lijn([MATEN.taats, -ex.E4 - 120, 20], [MATEN.taats, v.H + ex.E4 + 250, 20], ` stroke="#b00"${HART}`));
  const { svg: deelSvg, schermDelen } = tekenDelen(cam, delenD, naar, { lijn: 0.3, lijnGlad: 0.2 });
  el.push(deelSvg);
  // '45°' in de open hoek tussen een staander en een regel (de 4 versteken van de koker)
  const tags = [];
  const randen = schermDelen.flatMap((p) => p.vlakken.flatMap((vl) => vl.map((q, i) => [q, vl[(i + 1) % vl.length]])));
  const raakt = (r0) => [...montage, ...randen].some(([p, q]) => { for (let t = 0; t <= 1; t += 0.02) { const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; if (x > r0[0][0] - 0.3 && x < r0[1][0] + 0.3 && y > r0[0][1] - 0.3 && y < r0[1][1] + 0.3) return true; } return false; });
  if (!heel) for (const [sx, sy, cx0, cy0] of [[-1, -1, 0, 0], [1, -1, v.B, 0], [-1, 1, 0, v.H], [1, 1, v.B, v.H]]) {
    for (const f0 of [0.55, 0.4, 0.7, 0.3, 0.85, 1]) { const q = pap([cx0 + sx * ex.E1 * f0, cy0 + sy * ex.E1 * f0, 20]), r0 = [[q[0] - 2.6, q[1] - 2.4], [q[0] + 2.6, q[1] + 0.6]]; if (raakt(r0) && f0 !== 1) continue; tags.push(r0); el.push(T(q[0], q[1], '45°', 2.5, { anker: 'middle', kleur: '#b00', vet: true })); break; }
  }
  // één ballon per positie en per soort stuk
  const items = [], gezien = new Map();
  for (const x of delenD.filter((q) => !q.doorzichtig && (!opts.alleen || opts.alleen.includes(q.id.split('-')[0])))) { const k2 = `${x.nr}|${x.id.split('-')[0]}`; if (gezien.has(k2)) gezien.get(k2).ids.push(x.id); else { const it = { nr: x.nr, ids: [x.id] }; gezien.set(k2, it); items.push(it); } }
  const geplaatst = plaatsBallonnen(items, schermDelen, [bx0, by0, bx1, by1], [...tags.map(([a, b]) => [a, b]), ...montage], tags.length);
  for (const b of geplaatst) if (!b.mislukt) el.push(ballon(b.a[0], b.a[1], b.s[0], b.s[1], b.nr));
  // samengebouwd: het glas en de greep liggen binnen het kader; hun ballon staat op het glas, met een korte wijslijn
  if (heel) {
    const G = MATEN.greep, xg = v.B - G.afstand, yg = G.hoogte - v.y;
    if (geplaatst.some((b) => b.mislukt && b.nr === nr.ruit)) { const q = pap([v.B * 0.35, v.H * 0.62, 20]), w = pap([v.B * 0.35 + 90, v.H * 0.62 - 120, 20]); el.push(ballon(w[0], w[1], q[0], q[1], nr.ruit)); }
    // de taats (System One Slim): de vloerplaat onder de vleugel en de lateiplaat in de latei, ballon links ervan
    const S = ZONDER_KOZIJN.spleet, ax = MATEN.taats, yl = v.H + S.boven, zc = o.sys.kader.diepte / 2;
    if (geplaatst.some((b) => b.mislukt && b.ids.includes('lateiplaat'))) { const a = pap([ax - 20, yl + 12, zc - SLIM.latei.b / 2]), q = pap([ax - 420, yl + 330, 0]); el.push(ballon(a[0], a[1], q[0], q[1], nr.slim)); }
    if (geplaatst.some((b) => b.mislukt && b.ids.includes('vloerplaat'))) { const a = pap([ax - 25, -S.vloer + 4, zc - SLIM.vloerplaat.b / 2]), q = pap([ax - 420, -S.vloer - 260, 0]); el.push(ballon(a[0], a[1], q[0], q[1], nr.slim)); }
    if (geplaatst.some((b) => b.mislukt && b.nr === nr.greep)) { const a = pap([xg, yg + 250, -(G.voet + G.d / 2)]), q = pap([xg - 330, yg + 420, 20]); el.push(ballon(a[0], a[1], q[0], q[1], nr.greep)); }
  }
  return { svg: el.join(''), mislukt: geplaatst.filter((b) => b.mislukt).map((b) => b.nr), schaal, pap };
}

/** een hoek in isometrie (1:2): kokers, aanslag en achterkader in verstek, uit elkaar; met de verborgen schroef */
function hoekAanzicht(o, nr, box) {
  const [bx0, by0, bx1, by1] = box, cam = camera(52, 16), k = o.sys.kader.zicht, D = o.sys.kader.diepte, A = OPBOUW_IAN, sp = A.achterkader.speling, lg = lagenIan(o.glasDikte ?? 8.8, D);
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

/** vooraanzicht 1:20 met de hoofdmaten volgens ISO 129-1 en de tabel met spleten, taatsas, greep en taats */
function hoofdmaten(o, box) {
  const [bx0, by0] = box, v = o.vleugels[0], s = 1 / 20, S = ZONDER_KOZIJN.spleet, G = MATEN.greep, el = [];
  const x0 = bx0 + 28, y0 = by0 + 146, X = (x) => x0 + x * s, Y = (y) => y0 - y * s, ax = v.x + MATEN.taats, xg = v.x + v.B - G.afstand;
  el.push(T(bx0 + 1, by0 + 3.6, 'Vooraanzicht 1:20, hoofdmaten', 2.8, { vet: true }));
  el.push(R(X(-150), Y(o.H + 150), 150 * s, (o.H + 150) * s, 'url(#muur)', 0.15), R(X(o.B), Y(o.H + 150), 150 * s, (o.H + 150) * s, 'url(#muur)', 0.15), R(X(0), Y(o.H + 150), o.B * s, 150 * s, 'url(#muur)', 0.15));
  el.push(L(X(-150), Y(0), X(o.B + 150), Y(0), 0.45));
  el.push(R(X(v.x), Y(v.y + v.H), v.B * s, v.H * s, '#3a3e42', 0.2), R(X(v.x + 60), Y(v.y + v.H - 60), (v.B - 120) * s, (v.H - 120) * s, GLAS, 0.12));
  el.push(R(X(xg) - 0.6, Y(G.hoogte + G.lengte / 2), 1.25, G.lengte * s, '#111', 0.05));
  // de vloerplaat op de vloer en de lateiplaat in de latei (System One Slim), op de taatsas
  const Z = SLIM;
  el.push(R(X(ax - Z.vloerplaat.l / 2), Y(Z.vloerplaat.t), Z.vloerplaat.l * s, Z.vloerplaat.t * s, '#111', 0.1), R(X(ax - Z.latei.l / 2), Y(o.H + Z.latei.t), Z.latei.l * s, Z.latei.t * s, '#8a9299', 0.1));
  el.push(L(X(ax), Y(-150), X(ax), Y(o.H + 150) + 0.5, 0.2, ` stroke="#b00"${HART}`));
  el.push(maatH([X(0), Y(o.H + 150)], [X(o.B), Y(o.H + 150)], Y(o.H + 150) - 8, `opening ${o.B}`, 3.5));
  el.push(maatV([X(-150), Y(0)], [X(-150), Y(o.H)], X(-150) - 8, `opening ${o.H}`, 3.5));
  el.push(maatH([X(0), Y(0)], [X(ax), Y(0)], Y(0) + 9, `${Math.round(ax)}`));
  el.push(maatH([X(v.x), Y(0)], [X(v.x + v.B), Y(0)], Y(0) + 17, `vleugel ${Math.round(v.B)}`, 3.5));
  el.push(maatV([X(o.B + 150), Y(v.y)], [X(o.B + 150), Y(v.y + v.H)], X(o.B + 150) + 9, `vleugel ${Math.round(v.H)}`, 3.5));
  el.push(maatV([X(xg) - 0.8, Y(G.hoogte)], [X(xg) - 0.8, Y(0)], X(xg) - 6, `${G.hoogte}`));
  const [tt, th] = tabel(bx0 + 1, y0 + 22, [['Spleten, taatsas, greep, taats', 100], ['mm', 16, 1]], [
    ['spleet scharnierkant (muur - vleugel)', S.scharnier], ['spleet sluitkant', S.sluit], ['spleet boven (latei - vleugel), 4-10', S.boven], ['spleet onder = ondersnijding vloerplaat', S.vloer],
    ['taatsas uit de vleugelrand / uit de muur', `${MATEN.taats} / ${Math.round(ax)}`], ['greep: hart boven de vloer', G.hoogte], ['greep: hart uit de sluitkant', G.afstand], ['greep: lengte, rond Ø25', G.lengte],
    [`taats: ${Z.naam},`, ''], [Z.gebruik, ''],
    [`vloerplaat ${Z.vloerplaat.l} x ${Z.vloerplaat.b} op de vloer (geen uitsparing), dik`, Z.vloerplaat.t], [`lateiplaat ${Z.latei.l} x ${Z.latei.b}, in de latei ingelaten, dik`, Z.latei.t],
  ], 3.8, 2.5);
  el.push(tt, T(bx0 + 1, y0 + 22 + th + 4, `Let op: ${Z.noot}.`, 2.5, { vet: true }));
  return el.join('');
}

/** de posities uit de stuklijst die de bladen nodig hebben */
function nummers(o, keuzes) {
  const d = delen(o, keuzes), regels = d.pos.filter((p) => /^Kader: (onder|boven)?regel/.test(p.naam));
  return { d, nr: {
    staander: d.nr(/^Kader: staander/), regOnder: regels.find((p) => /uitsparing/.test(p.opm))?.pos ?? '?', regBoven: regels.find((p) => /Ø16/.test(p.opm))?.pos ?? '?',
    aanslag: d.nr(/^Glasaanslag staand/), aanslagL: d.nr(/^Glasaanslag liggend/), achter: d.nr(/^Achterkader staand/), achterL: d.nr(/^Achterkader liggend/),
    greep: d.nr(/^Greep/), houder: d.nr(/^Greephouder/), ruit: d.nr(/^Ruit/), slim: d.nr(/^Taats FritsJurgens/), schroef: d.nr(/^Schroef M4/), bout: d.nr(/^Bout M6/), blok: d.nr(/^Glasblokje/), anker: d.nr(/^Anker /), kit: d.nr(/^Glaskit/),
  } };
}
const kop = (titel, sub) => vak('kop', 22, 11.5, 386, 13, T(24, 17, titel, 3.5, { vet: true }) + T(24, 22, sub, 2.5));
const schaalTekst = (s) => (s >= 1 ? `${Math.round(s)}:1` : `1:${Math.round(1 / s)}`);

// ---------------------------------------------------------------- blad 1: explosietekening
export function explosieBlad(o, keuzes = {}, meta = {}) {
  const el = [], { d, nr } = nummers(o, keuzes);
  const E = [22, 26, 254, 252], ex = explosieAanzicht(o, nr, E, { rand: 8, ex: { E1: 110, E2: 90, Z1: 1050, Zg: 450, Zh: 220, E3: 160, E4: 245, Sb: 200, Zd: 300 } });
  el.push(kop(`Explosietekening ${o.stijl.naam} (TD-01): de deur uit elkaar`, `Isometrie ${schaalTekst(ex.schaal)}, van voren rechts boven. Streep-punt: waar het stuk komt (rood: taatsas). Roze vlak: verstek 45°. Kit: zie blad 3.`));
  el.push(vak('explosie', E[0], E[1], E[2] - E[0], E[3] - E[1], ex.svg));
  const kort = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
  const naam = (p) => p.naam.replace(/ \(pot, as en bovenpen\)/, ': pot, as, pen').replace(/ verzonken, zwart \(ISO 10642 inbus, of ISO 7046 kruis\)/, ' verzonken zwart').replace(/^Taatsscharnier Argenta /, 'Pivot ').replace(/^Anker betonschroef/, 'Betonschroef').replace(/ \(koker 310 ml\)/, '').replace(/ verzonken, inbus \(ISO 10642\)/, ' verzonken').replace(/ \(voor en achter\)/, ' voor + achter');
  const rijen = d.pos.map((p) => [String(p.pos), String(p.n), kort(naam(p), 40), p.L ? `L ${Math.round(p.L)}` : p.soort === 'inkoop' ? '' : p.maat, p.zagen ?? '']);
  const [tt, th] = tabel(258, 30.5, [['Pos', 8, 1], ['n', 6, 1], ['Benaming', 78], ['Maat', 34], ['Zagen', 24]], rijen, 4.3, 2.5);
  el.push(vak('stuklijst', 258, 26, 150, 97, T(258.5, 29, 'Stuklijst', 2.8, { vet: true }) + tt + T(258.5, 30.5 + th + 4.5, `Pos ${nr.slim}: ${SLIM.noot}.`, 2.5, { vet: true })));
  el.push(vak('hoek', 258, 124, 150, 128.5, T(259, 128.6, 'Detail hoek 1:2 (isometrie): de versteken', 2.8, { vet: true }) + hoekAanzicht(o, nr, [258, 130, 408, 240]) + T(259, 245.5, 'Schroef en getapt gat: in het midden van elke zijde (hier', 2.5) + T(259, 249.5, 'bij de hoek getekend). Roze vlak = verstek 45°.', 2.5)));
  el.push(titel(o, { ...meta, titel: `Explosietekening ${o.stijl.naam} · opening ${o.B} x ${o.H}`, schaal: `${schaalTekst(ex.schaal)} · 1:2` }));
  return svg(el.join('\n'));
}

// ---------------------------------------------------------------- blad 2: de deur samengebouwd in de opening
export function samenBlad(o, keuzes = {}, meta = {}) {
  const el = [], { nr } = nummers(o, keuzes);
  const E = [22, 26, 240, 252], iso = explosieAanzicht(o, nr, E, { heel: true, rand: 12, alleen: ['greep', 'vloerplaat', 'lateiplaat', 'glas', 'koker', 'houder'] });
  el.push(kop(`De deur ${o.stijl.naam} (TD-01) samengebouwd in de opening`, `Isometrie ${schaalTekst(iso.schaal)}, van voren rechts boven: muur, latei en vloer dun aangeduid. Rood streep-punt: taatsas, 100 uit de vleugelrand (105 uit de muur). Taats ${SLIM.naam}: vloerplaat op de vloer, lateiplaat in de latei.`));
  el.push(vak('samen', E[0], E[1], E[2] - E[0], E[3] - E[1], iso.svg));
  el.push(vak('voor', 244, 26, 164, 226, hoofdmaten(o, [244, 26, 408, 252])));
  el.push(titel(o, { ...meta, titel: `Deur samengebouwd ${o.stijl.naam} · opening ${o.B} x ${o.H}`, schaal: `${schaalTekst(iso.schaal)} · 1:20` }));
  return svg(el.join('\n'));
}

// ---------------------------------------------------------------- blad 3: doorsnede A-A
const balP = (x, y, l, r = 2.8) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fff" stroke="#111" stroke-width="0.3"/>${T(x, y + 0.95, String(l), 2.6, { anker: 'middle', vet: true })}`;
const wijsP = (x, y, lx, ly, l, r = 2.8) => { const dd = Math.hypot(x - lx, y - ly) || 1; return L(x, y, lx + ((x - lx) * r) / dd, ly + ((y - ly) * r) / dd, 0.18) + `<circle cx="${f(x)}" cy="${f(y)}" r="0.4" fill="#111"/>` + balP(lx, ly, l, r); };
/** onderbreking (zigzag, ISO 128-2) van p naar q */
const zz = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d) || 1, u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = 1.1; const pts = [p, [m[0] - u[0] * a + n[0] * a, m[1] - u[1] * a + n[1] * a], [m[0] + u[0] * a - n[0] * a, m[1] + u[1] * a - n[1] * a], q]; return `<polyline points="${pts.map((x) => `${f(x[0])},${f(x[1])}`).join(' ')}" fill="none" stroke="#111" stroke-width="0.25"/>`; };
/** doorsnede A-A door het midden van de onderregel; box = [x0, y0] linksboven, s = schaal */
function doorsnedeAA(o, box, nr, s) {
  const [bx0, by0] = box, D = o.sys.kader.diepte, A = OPBOUW_IAN, lg = lagenIan(o.glasDikte ?? 8.8, D), sp = A.achterkader.speling, el = [], top = 40 + A.aanslag.b + 4;
  const x0 = bx0 + 30, y0 = by0 + 34 + top * s, X = (z) => x0 + z * s, Y = (y) => y0 - y * s;
  el.push(T(bx0 + 1, by0 + 4.5, `Doorsnede A-A (${schaalTekst(s)}), midden van de onderregel`, 2.8, { vet: true }));
  el.push(R(X(0), Y(40), D * s, 40 * s, 'url(#arc)', 0.45), R(X(2), Y(38), (D - 4) * s, 36 * s, '#fff', 0.3));
  el.push(R(X(lg.a0), Y(40 + A.aanslag.b), A.aanslag.t * s, A.aanslag.b * s, 'url(#arc)', 0.45));
  el.push(R(X(lg.a1), Y(40 + A.aanslag.b), A.kit * s, (A.aanslag.b - A.glasSpeling) * s, KIT, 0.15), R(X(lg.g1), Y(40 + sp + A.achterkader.b), A.kit * s, (sp + A.achterkader.b - A.glasSpeling) * s, KIT, 0.15), R(X(lg.k0), Y(40 + sp), A.achterkader.d * s, sp * s, KIT, 0.15));
  el.push(R(X(lg.g0), Y(top), (lg.g1 - lg.g0) * s, (top - 40 - A.glasSpeling) * s, GLAS, 0.35), L(X((lg.g0 + lg.g1) / 2), Y(top), X((lg.g0 + lg.g1) / 2), Y(40 + A.glasSpeling), 0.15));
  el.push(zz([X(lg.g0) - 1.5, Y(top)], [X(lg.g1) + 1.5, Y(top)]));
  // het glasblokje zit niet in dit snijvlak (op 100 van de hoeken): gestippeld, zie detail Y
  el.push(R(X(lg.g0), Y(40 + A.glasSpeling), (lg.g1 - lg.g0) * s, A.glasSpeling * s, 'none', 0.25, ' stroke-dasharray="1.2 0.7"'));
  const ky1 = 40 + sp + A.achterkader.b, t = A.achterkader.t;
  el.push(R(X(lg.k0), Y(ky1), A.achterkader.d * s, A.achterkader.b * s, 'url(#arc)', 0.45), R(X(lg.k0 + t), Y(ky1 - t), (A.achterkader.d - 2 * t) * s, (A.achterkader.b - 2 * t) * s, '#fff', 0.3));
  const zc = lg.schroefZ, sc = A.schroef, kop2 = sc.kop / 2;
  el.push(P([[X(zc - kop2), Y(ky1)], [X(zc + kop2), Y(ky1)], [X(zc + 2), Y(ky1 - sc.k)], [X(zc - 2), Y(ky1 - sc.k)]], '#222', 0.2), R(X(zc - 2), Y(ky1 - sc.k), 4 * s, (sc.l - sc.k) * s, '#666', 0.2));
  // diepte: keten 8 boven het glas, het geheel 13 hoger
  const yk = Y(top) - 8, grens = [0, lg.a0, lg.a1, lg.g0, lg.g1, lg.k0, lg.k1, D];
  const hoogte = (z, i) => (i === 0 || i === grens.length - 1 ? 40 : z <= lg.a1 + 1e-6 ? 40 + A.aanslag.b : z <= lg.g1 + 1e-6 ? top : ky1);
  grens.forEach((z, i) => el.push(L(X(z), Y(hoogte(z, i)) - 1.5, X(z), yk - 2, 0.18)));
  el.push(L(X(0), yk, X(D), yk, 0.18));
  grens.forEach((z, i) => { if (i) el.push(pijlKop(X(z), yk, 1, 0, 2.2, 0.4)); if (i < grens.length - 1) el.push(pijlKop(X(z), yk, -1, 0, 2.2, 0.4)); });
  grens.slice(1).forEach((z, i) => { const a = grens[i]; el.push(T((X(a) + X(z)) / 2, yk - 1.2, gk(z - a), 2.5, { anker: 'middle' })); });
  el.push(maatH([X(0), yk - 2], [X(D), yk - 2], yk - 13, `${D}`));
  // hoogten: voorkant links (40 + 20 = zicht 60), achterkant rechts (40 + 1 + 20 = 60 + 1)
  el.push(maatV([X(0), Y(0)], [X(0), Y(40)], X(0) - 9, '40'), maatV([X(0), Y(40)], [X(lg.a0), Y(40 + A.aanslag.b)], X(0) - 9, `${A.aanslag.b}`), maatV([X(0), Y(0)], [X(lg.a0), Y(40 + A.aanslag.b)], X(0) - 17, 'zicht 60'));
  el.push(maatV([X(D), Y(0)], [X(D), Y(40)], X(D) + 9, '40'), maatV([X(D), Y(40)], [X(lg.k1), Y(ky1)], X(D) + 9, `${sp + A.achterkader.b}`), maatV([X(D), Y(0)], [X(lg.k1), Y(ky1)], X(D) + 17, `zicht 60 + ${sp}`));
  el.push(maatH([X(0), Y(0)], [X(zc), Y(0)], Y(0) + 9, gk(zc)));
  // ballonnen
  el.push(balP(X(10), Y(20), nr.regOnder), T(X(zc) - 14, Y(24), 'M4 getapt', 2.5, { anker: 'middle' }), L(X(zc) - 11, Y(25.8), X(zc) - 2.6, Y(38.6), 0.18), `<circle cx="${f(X(zc) - 2.6)}" cy="${f(Y(38.6))}" r="0.4" fill="#111"/>`);
  el.push(wijsP(X(zc), Y(36.3), X(zc), Y(28), nr.schroef));
  el.push(wijsP(X(lg.a0 + A.aanslag.t / 2), Y(40 + A.aanslag.b), X(lg.a0 + A.aanslag.t / 2), Y(40 + A.aanslag.b) - 7, nr.aanslagL));
  el.push(wijsP(X((lg.g0 + lg.g1) / 2), Y(top) - 0.5, X((lg.g0 + lg.g1) / 2), Y(top) - 6.5, nr.ruit));
  el.push(wijsP(X(lg.g1 + 1), Y(ky1 - 0.6), X(lg.k0) + 7, Y(ky1) - 6.5, nr.kit));
  el.push(wijsP(X(lg.k1 - 0.3), Y(ky1 - 0.3), X(lg.k1) - 5, Y(ky1) - 6.5, nr.achterL));
  return el.join('');
}
/** detail X (5:1): de verborgen schroef met de verzinking in de dagkant, de spleet en het getapte gat */
function detailSchroef(o, box, nr) {
  const [bx0, by0] = box, s = 5, D = o.sys.kader.diepte, A = OPBOUW_IAN, lg = lagenIan(o.glasDikte ?? 8.8, D), sp = A.achterkader.speling, el = [];
  const zMin = lg.g1 - 2.5, yMin = 36, yMax = 40 + sp + A.achterkader.b + 1.5, x0 = bx0 + 6, y0 = by0 + 12 + (yMax - yMin) * s;
  const X = (z) => x0 + (z - zMin) * s, Y = (y) => y0 - (y - yMin) * s, zc = lg.schroefZ, sc = A.schroef, ky1 = 40 + sp + A.achterkader.b, t = A.achterkader.t;
  el.push(T(bx0 + 1, by0 + 4.5, 'Detail X (5:1): verborgen schroef', 2.8, { vet: true }));
  el.push(R(X(zMin), Y(40), (D - zMin) * s, 2 * s, 'url(#arc)', 0.4), R(X(D - 2), Y(38), 2 * s, (38 - yMin) * s, 'url(#arc)', 0.4));
  el.push(zz([X(zMin), Y(40) - 1], [X(zMin), Y(38) + 1]), zz([X(D - 2) - 1, Y(yMin)], [X(D) + 1, Y(yMin)]));
  el.push(R(X(lg.g1), Y(ky1), A.kit * s, (ky1 - 40 - A.glasSpeling) * s, KIT, 0.15), R(X(lg.k0), Y(40 + sp), A.achterkader.d * s, sp * s, KIT, 0.15));
  el.push(R(X(zMin), Y(yMax), (lg.g1 - zMin) * s, (yMax - 40 - A.glasSpeling) * s, GLAS, 0.3), zz([X(zMin), Y(yMax) - 1], [X(zMin), Y(40 + A.glasSpeling) + 1]));
  // achterkader met de verzinking: bovenwand Ø9 -> Ø6 (90°), onderwand Ø4,5
  const r9 = 4.5, r6 = r9 - t, r45 = sc.door / 2;
  el.push(P([[X(lg.k0), Y(ky1)], [X(zc - r9), Y(ky1)], [X(zc - r6), Y(ky1 - t)], [X(lg.k0 + t), Y(ky1 - t)], [X(lg.k0 + t), Y(40 + sp + t)], [X(zc - r45), Y(40 + sp + t)], [X(zc - r45), Y(40 + sp)], [X(lg.k0), Y(40 + sp)]], 'url(#arc)', 0.4));
  el.push(P([[X(zc + r9), Y(ky1)], [X(lg.k1), Y(ky1)], [X(lg.k1), Y(40 + sp)], [X(zc + r45), Y(40 + sp)], [X(zc + r45), Y(40 + sp + t)], [X(lg.k1 - t), Y(40 + sp + t)], [X(lg.k1 - t), Y(ky1 - t)], [X(zc + r6), Y(ky1 - t)]], 'url(#arc)', 0.4));
  // schroef: kop 90° verzonken, gelijk met de dagkant; steel tot 25 diep; draad in de koker
  el.push(P([[X(zc - sc.kop / 2), Y(ky1)], [X(zc + sc.kop / 2), Y(ky1)], [X(zc + 2), Y(ky1 - sc.k)], [X(zc - 2), Y(ky1 - sc.k)]], '#2b2e31', 0.25), R(X(zc - 2), Y(ky1 - sc.k), 4 * s, (sc.l - sc.k) * s, '#6a6f73', 0.25));
  el.push(L(X(zc), Y(ky1) - 4, X(zc), Y(ky1 - sc.l) + 4, 0.18, HART));
  el.push(L(X(zc - 1.65), Y(40), X(zc - 1.65), Y(38), 0.5), L(X(zc + 1.65), Y(40), X(zc + 1.65), Y(38), 0.5));
  el.push(maatH([X(zc - r9), Y(ky1)], [X(zc + r9), Y(ky1)], Y(ky1) - 9, 'Ø9 x 90°'));
  el.push(maatV([X(lg.k1), Y(40 + sp)], [X(lg.k1), Y(ky1)], X(D) + 10, `${A.achterkader.b}`), maatV([X(D), Y(40)], [X(lg.k1), Y(40 + sp)], X(D) + 10, `${sp}`), maatV([X(D), Y(38)], [X(D), Y(40)], X(D) + 10, '2'));
  el.push(maatV([X(zc + 2), Y(ky1 - sc.l)], [X(zc + sc.kop / 2), Y(ky1)], X(D) + 19, `${sc.l}`));
  el.push(wijsP(X(zc + 2), Y(50), X(D) + 28, Y(50), nr.schroef), wijsP(X(lg.k1 - 0.8), Y(57), X(D) + 28, Y(58.5), nr.achterL));
  return el.join('');
}
/** detail Y (5:1): het glasblokje onder het glas, op 100 van de hoeken */
function detailBlok(o, box, nr) {
  const [bx0, by0] = box, s = 5, D = o.sys.kader.diepte, A = OPBOUW_IAN, lg = lagenIan(o.glasDikte ?? 8.8, D), sp = A.achterkader.speling, el = [];
  const zMin = lg.a1, zMax = lg.k0 + 1, yMin = 37, yMax = 47, x0 = bx0 + 14, y0 = by0 + 9 + (yMax - yMin) * s;
  const X = (z) => x0 + (z - zMin) * s, Y = (y) => y0 - (y - yMin) * s;
  el.push(T(bx0 + 1, by0 + 4.5, 'Detail Y (5:1): glasblokje', 2.8, { vet: true }));
  el.push(R(X(zMin), Y(40), (zMax - zMin) * s, 2 * s, 'url(#arc)', 0.4), zz([X(zMin), Y(40) - 1], [X(zMin), Y(38) + 1]), zz([X(zMax), Y(40) - 1], [X(zMax), Y(38) + 1]));
  el.push(R(X(lg.a1), Y(yMax), A.kit * s, (yMax - 40 - A.glasSpeling) * s, KIT, 0.15), R(X(lg.g1), Y(yMax), A.kit * s, (yMax - 40 - A.glasSpeling) * s, KIT, 0.15));
  el.push(R(X(lg.g0), Y(yMax), (lg.g1 - lg.g0) * s, (yMax - 40 - A.glasSpeling) * s, GLAS, 0.3), R(X(lg.g0), Y(40 + A.glasSpeling), (lg.g1 - lg.g0) * s, A.glasSpeling * s, '#3a3e42', 0.25));
  el.push(R(X(lg.k0), Y(yMax), (zMax - lg.k0) * s, (yMax - 40 - sp) * s, 'url(#arc)', 0.4), R(X(lg.k0), Y(40 + sp), (zMax - lg.k0) * s, sp * s, KIT, 0.15));
  el.push(zz([X(lg.a1) - 1, Y(yMax)], [X(zMax) + 1, Y(yMax)]));
  el.push(wijsP(X(lg.g0 + 1), Y(41.5), X(zMin) - 8, Y(41.5), nr.blok));
  el.push(maatV([X(lg.g1), Y(40)], [X(lg.g1), Y(40 + A.glasSpeling)], X(zMax) + 7, `${A.glasSpeling}`));
  return el.join('');
}
export function doorsnedeBlad(o, keuzes = {}, meta = {}) {
  const el = [], { nr } = nummers(o, keuzes), A = OPBOUW_IAN, lg = lagenIan(o.glasDikte ?? 8.8, o.sys.kader.diepte), sp = A.achterkader.speling, s = 3;
  el.push(kop(`Doorsnede A-A ${o.stijl.naam} (TD-01): de opbouw van de vleugel`, `Opbouw ${gk(lg.stapel)} mm in het midden van de koker 40: ${gk(lg.voorVrij)} vrij voor en achter. Zicht voor 40 + 20 = 60, achter 60 + ${sp} speling. Voorkant (greep) links.`));
  el.push(vak('aa', 22, 26, 170, 259, doorsnedeAA(o, [22, 26], nr, s)));
  el.push(vak('x', 196, 26, 134, 163, detailSchroef(o, [196, 26], nr)));
  el.push(vak('y', 196, 191, 134, 61, detailBlok(o, [196, 191], nr)));
  const leg = [
    [nr.regOnder, 'onderregel: koker 40x40x2, scherp'], [nr.aanslagL, `glasaanslag plat ${A.aanslag.b}x${A.aanslag.t}`], [nr.kit, `glaskit, voeg ${A.kit} voor en achter`], [nr.ruit, 'glas gelaagd 44.2 (8,8)'],
    [nr.blok, `glasblokje ${A.glasSpeling} mm (detail Y)`], [nr.achterL, 'achterkader koker 20x10x1,5'], [nr.schroef, `schroef M4 x ${A.schroef.l} verzonken, zwart`], ['', `M4 getapt Ø3,3 op ${gk(lg.schroefZ)} van voor`],
  ];
  el.push(vak('legende', 334, 26, 74, 62, T(335, 30.5, 'Legende', 2.8, { vet: true }) + leg.map(([l, t2], i) => (l === '' ? '' : balP(338, 36 + i * 6.4, l)) + T(342.5, 37 + i * 6.4, t2, 2.5)).join('')));
  const noot = ['Detail X: achterkader Ø4,5 door beide', 'wanden, verzonken 90° tot Ø9 in de', 'dagkant; de kop ligt gelijk met de dagkant.', 'Koker: M4 getapt, boor Ø3,3, 2 wanddikte.', `Schroef ${A.schroef.naam.replace(/^schroef /, '').replace(/ \(ISO 10642 inbus, of ISO 7046 kruis\)/, '')},`, 'ISO 10642 (inbus) of ISO 7046 (kruis).', '', 'Detail Y: 2 glasblokjes 3 mm onder het', 'glas, 100 uit de hoeken (niet in A-A:', 'daar gestippeld).', '', 'Schroeven met een haakse schroeven-', 'draaier of een bitverlenger.'];
  el.push(vak('noot', 334, 92, 74, 160, noot.map((r, i) => T(335, 97 + i * 4.2, r, 2.5)).join('')));
  el.push(titel(o, { ...meta, titel: `Doorsnede A-A ${o.stijl.naam} · opening ${o.B} x ${o.H}`, schaal: `${schaalTekst(s)} · 5:1` }));
  return svg(el.join('\n'));
}

// ---------------------------------------------------------------- blad 4: zaagschema
/** schets van een stuk: de vorm met beide uiteinden (niet op schaal), de lange kant onder; rood = verstek */
function vormSchets(x, y, w, h, hoeken) {
  const [l, r] = hoeken, dl = l < 89 ? h : 0, dr = r < 89 ? h : 0;
  return P([[x, y + h], [x + w, y + h], [x + w - dr, y], [x + dl, y]], '#e4e7e9', 0.25) + (dl ? L(x, y + h, x + dl, y, 0.45, ' stroke="#b00"') : '') + (dr ? L(x + w, y + h, x + w - dr, y, 0.45, ' stroke="#b00"') : '');
}
export function zaagBlad(o, keuzes = {}, meta = {}) {
  const el = [], { pos } = delen(o, keuzes), plan = zaagplan(o, keuzes), stL = gk((plan.profielen[0]?.lengte ?? 3000) / 1000);
  el.push(kop(`Zaagschema ${o.stijl.naam} (TD-01): elk stuk met lengte en hoek, en het zaagplan per staaf van ${stL} m`, `Lengte = buitenmaat (lange kant van het verstek). Verstek 45° in het vlak van de deur: koker over de 40, aanslag en achterkader over de 20. Zaagsnede ${ZAAGSNEDE} mm. Geen prijzen.`));
  const staven = pos.filter((p) => p.soort === 'staaf');
  const kol = [['Pos', 9, 1], ['n', 7, 1], ['Stuk', 52], ['Profiel', 58], ['Lengte', 18, 1], ['Hoek L', 16, 1], ['Hoek R', 16, 1], ['Vorm', 44], ['Gaten na het zagen', 160]];
  const gatT = (p) => p.opm.split('; gaten: ')[1] ?? '';
  const rijen = staven.map((p) => { const h = (p.zagen ?? '90°/90°').split('/'); return [String(p.pos), String(p.n), p.naam.replace(' (voor en achter)', ' (voor + achter)'), STAAF[p.prof]?.naam ?? p.prof, String(Math.round(p.L)), h[0] ?? '', h[1] ?? '', '', gatT(p)]; });
  const rh = 6.4, [tt, th] = tabel(24, 31, kol, rijen, rh, 2.5);
  const xv = 24 + 9 + 7 + 52 + 58 + 18 + 16 + 16 + 4, schetsen = staven.map((p, i) => vormSchets(xv, 31 + rh * (i + 1) + 1.5, 36, 3.4, (p.zagen ?? '90°/90°').split('/').map((x) => parseFloat(x)))).join('');
  el.push(vak('zaaglijst', 22, 25.5, 386, th + 7, T(24, 29.4, 'Zaaglijst per stuk', 2.8, { vet: true }) + tt + schetsen));
  let y = 31 + th + 6;
  const [bt, bh] = tabel(24, y + 4, [['Profiel', 80], ['Staven', 34, 1], ['Nodig m', 24, 1], ['Rest', 18, 1], ['Let op', 130]], plan.profielen.map((p) => [p.naam, `${p.n} x ${gk(p.lengte / 1000)} m`, gk(p.nodig), `${Math.round(p.verlies * 100)} %`, p.staven.some((x) => x.opMaat) ? `stuk langer dan ${gk(p.lengte / 1000)} m: op maat bestellen` : 'alle stukken passen in een staaf']), 4.5, 2.5);
  el.push(vak('bestel', 22, y - 1, 386, bh + 7, T(24, y + 2.5, `Bestellen: staven van ${stL} m`, 2.8, { vet: true }) + bt));
  y += bh + 8;
  const plan0 = [], bw = 300, y0 = y;
  plan0.push(T(24, y + 2.5, `Zaagplan: elke balk is één staaf van ${stL} m; in elk stuk: positie · lengte`, 2.8, { vet: true }));
  y += 4.5;
  for (const p of plan.profielen) {
    plan0.push(T(24, y + 3.2, p.naam, 2.5, { vet: true })); y += 4.4;
    for (const [i, st] of p.staven.entries()) {
      const lang = st.opMaat ? st.stukken[0].l : p.lengte, sc = bw / Math.max(lang, p.lengte);
      plan0.push(R(24, y, lang * sc, 5.6, '#f6f7f7', 0.2));
      let x = 24;
      for (const sk of st.stukken) {
        const w = sk.l * sc, pp = pos.find((q) => q.pos === sk.pos);
        plan0.push(vormSchets(x, y, w, 5.6, (pp?.zagen ?? '90°/90°').split('/').map((z) => parseFloat(z))), T(x + w / 2, y + 3.9, `${sk.pos} · ${sk.l}`, 2.5, { anker: 'middle' }));
        x += w + ZAAGSNEDE * sc;
      }
      plan0.push(T(24 + bw + 3, y + 3.9, st.opMaat ? 'TE LANG: op maat' : `staaf ${i + 1}, rest ${Math.max(0, Math.round(st.rest))}`, 2.5, { kleur: st.opMaat ? '#b00' : '#444' }));
      y += 6.6;
    }
    y += 1;
  }
  plan0.push(T(24, y + 3.5, 'Rood = verstek 45°. Zaag eerst de langste stukken.', 2.5, { kleur: '#333' }));
  el.push(vak('zaagplan', 22, y0 - 1, 386, y - y0 + 7, plan0.join('')));
  // de voorbereiding van de regels voor de taats FritsJurgens System One Slim (plaatsen: AANNAME, handleiding nakijken)
  if (o.zonderKozijn) {
    const Z = SLIM, regel = (re) => pos.find((p) => /^Kader: (onder|boven)regel/.test(p.naam) && re.test(p.opm))?.pos ?? '?';
    const ax = MATEN.taats, [ul, ub] = Z.onder.uitsparing, yt = y + 9;
    const r = [
      [`Taats ${Z.naam}: de regels na het zagen (Gaten na het zagen), voor het lassen`, true],
      [`Pos ${regel(/uitsparing/)} onderregel: uitsparing ${gk(ul)} x ${gk(ub)} in de onderwand, midden op de taatsas (${ax} uit het eind, lange kant van het verstek: ${ax - ul / 2} tot ${ax + ul / 2}).`],
      [`   2 x Ø${gk(Z.bout.d)} ⌵ Ø${gk(Z.bout.verz)} x 90° in de onderwand op ${ax - Z.bout.uitAs} en ${ax + Z.bout.uitAs} uit het eind (AANNAME), voor 2 bouten ${Z.bout.m} verzonken in de bottom pivot.`],
      [`Pos ${regel(/Ø16/)} bovenregel: Ø${Z.boven.gat} in de bovenwand op ${ax} uit het eind, voor de pen Ø${Z.boven.pen} van de Top pivot Slim (Ø${Z.boven.gat}: AANNAME). De Top pivot Slim`],
      [`   (${Z.boven.h} hoog) schuift in de bovenregel; hoe hij erin gaat en vastzit: volgens de handleiding (AANNAME). Pivots niet mee in de oven van de coater.`],
      [`Maten volgens montagehandleiding ${Z.naam} nakijken.`, true],
    ];
    el.push(vak('taats', 22, yt - 1, 190, r.length * 4.4 + 4, r.map(([t, v], i) => T(t.startsWith(' ') ? 28 : 24, yt + 2.8 + i * 4.4, t.trim(), 2.5, { vet: !!v })).join('')));
  }
  el.push(titel(o, { ...meta, titel: `Zaagschema ${o.stijl.naam} · opening ${o.B} x ${o.H}`, schaal: '' }));
  return svg(el.join('\n'));
}

/** de schemaset van een deur zonder kozijn: 4 A3-bladen (explosie, samengebouwd, doorsnede A-A, zaagschema) */
export function schemaSet(o, keuzes = {}, meta = {}) {
  return [explosieBlad(o, keuzes, { ...meta, blad: '1 / 4' }), samenBlad(o, keuzes, { ...meta, blad: '2 / 4' }), doorsnedeBlad(o, keuzes, { ...meta, blad: '3 / 4' }), zaagBlad(o, keuzes, { ...meta, blad: '4 / 4' })];
}
