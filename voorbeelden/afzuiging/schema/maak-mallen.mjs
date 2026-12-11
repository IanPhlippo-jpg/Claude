// Freesmallen op ware grootte (1:1) op A4 bij het aansluitschema, apart per doos: node voorbeelden/afzuiging/schema/maak-mallen.mjs
// schrijft per doos mal-<doos>.html (A4 staand, 1 eenheid = 1 mm) en de SVG's; e2e/tools/schema-pdf.mjs maakt er
// Freesmal-<doos>-1op1-A4.pdf van. Alle maten komen uit maak-afzuiging.mjs (M).
//   afzuiging (4 bladen): de uitsparing 286 x 286 (8.0; past niet op één A4): vier kwarten met overlap en paspunten
//   knop (1 blad): het knopgat Ø44, uitgelijnd in de rechtervoorhoek van de uitsparing
//   afdichtlip (2 bladen): de snijmal van de lip rond de cassette (219 x 225), links en rechts
// 8.0: geen voedingsbox meer onder het blad: de mal van de box (onderkant, sleuf naar de knop) vervalt.
// Versie 7.2 (advies Fable 5.2): de papieren mal is te slap om met 1 mm speling langs te frezen. Daarom ook een stijve
// freesmal uit MDF 12 mm voor een bovenfrees met kopieerring Ø17 (Bosch 2 609 200 139 of gelijk) en een frees Ø12:
// de opening in de mal is (17 - 12) / 2 = 2,5 mm groter rondom (Bosch: afstand = (ring - frees) / 2), de hoeken R6 + 2,5.
// laser/freesmal-mdf.dxf (laag SNIJDEN en GRAVEREN) laat je samen met het rooster lasersnijden; tekening AFZ-21.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { M } from '../maak-afzuiging.mjs';
import { REVISIE_TEKST } from '../revisie.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 210, H = 297;
const { uitsparing: U, dial: D, filter: FI } = M;
const f = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- SVG-hulpjes (mm, y omlaag) ----
const lijn = (a, b, w = 0.25, extra = '') => `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" stroke="#111" stroke-width="${w}" ${extra}/>`;
const hart = (a, b) => lijn(a, b, 0.18, 'stroke-dasharray="8 1.5 1.5 1.5"');
const tekst = (p, s, h = 3, anker = 'start', extra = '') => `<text x="${p[0].toFixed(2)}" y="${p[1].toFixed(2)}" font-size="${h}" text-anchor="${anker}" font-family="Arial, Helvetica, sans-serif" ${extra}>${esc(s)}</text>`;
const cirkel = (c, r, w = 0.25, extra = '') => `<circle cx="${c[0].toFixed(2)}" cy="${c[1].toFixed(2)}" r="${r}" fill="none" stroke="#111" stroke-width="${w}" ${extra}/>`;
/** afgeronde rechthoek als pad (x0 < x1, y0 < y1) */
const rr = (x0, y0, x1, y1, r) => `M${x0 + r},${y0} H${x1 - r} A${r},${r} 0 0 1 ${x1},${y0 + r} V${y1 - r} A${r},${r} 0 0 1 ${x1 - r},${y1} H${x0 + r} A${r},${r} 0 0 1 ${x0},${y1 - r} V${y0 + r} A${r},${r} 0 0 1 ${x0 + r},${y0} Z`;
const pad = (d, w = 0.6, extra = '') => `<path d="${d}" fill="none" stroke="#111" stroke-width="${w}" ${extra}/>`;
const kruis = (c, k = 4) => lijn([c[0] - k, c[1]], [c[0] + k, c[1]], 0.2) + lijn([c[0], c[1] - k], [c[0], c[1] + k], 0.2) + cirkel(c, 1.2, 0.2);
const pijl = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]];
  const p = (s, t) => `${(b[0] - d[0] * s + n[0] * t).toFixed(2)},${(b[1] - d[1] * s + n[1] * t).toFixed(2)}`;
  return lijn(a, b, 0.25) + `<polygon points="${b[0].toFixed(2)},${b[1].toFixed(2)} ${p(3, 1)} ${p(3, -1)}" fill="#111"/>`;
};
const grijs = (d) => `<path d="${d}" fill="#e7e2dc" stroke="none"/>`;

/**
 * kader volgens ISO 5457 (A4 staand: archiefrand 20 mm links, 10 mm rondom, centreermerken), kop met uitleg,
 * controlemaat van 100 mm en een smal titelblok rechtsonder met de velden van ISO 7200 (de mal staat op ware grootte en
 * neemt bijna het hele blad, daarom twee regels)
 */
function kader(nr, titel, uitleg, soort = 'Freesmal') {
  const s = [];
  s.push(`<rect x="20" y="10" width="180" height="277" fill="none" stroke="#111" stroke-width="0.5"/>`);
  s.push(lijn([W / 2, 0], [W / 2, 15], 0.5), lijn([W / 2, H], [W / 2, H - 15], 0.5), lijn([0, H / 2], [25, H / 2], 0.5), lijn([W, H / 2], [W - 15, H / 2], 0.5));
  s.push(tekst([23, 16], `${soort} 1:1 · ${titel}`, 4.2, 'start', 'font-weight="bold"'));
  uitleg.forEach((t, i) => s.push(tekst([23, 22 + i * 4.4], t, 2.9)));
  // controlemaat
  const y = 266;
  s.push(lijn([23, y], [123, y], 0.35));
  for (let i = 0; i <= 10; i++) s.push(lijn([23 + i * 10, y], [23 + i * 10, y - (i % 5 ? 2 : 3.5)], 0.25));
  s.push(tekst([73, y + 4.5], 'controlemaat 100 mm: meet na voor je begint', 2.6, 'middle'));
  s.push(tekst([23, y + 9], 'afdrukken op 100 % (ware grootte), niet "passend maken"', 2.4));
  // titelblok (ISO 7200): titel, tekeningnummer, blad; eigenaar, revisie en datum, schaal, documentsoort
  const x0 = 110, y0 = 271, rh = 8;
  s.push(`<rect x="${x0}" y="${y0}" width="90" height="16" fill="none" stroke="#111" stroke-width="0.5"/>`, lijn([x0, y0 + rh], [200, y0 + rh], 0.25));
  const veld = (x, rij, label, waarde, h = 2.4, vet = false) => {
    const yy = y0 + rij * rh;
    if (x > x0) s.push(lijn([x, yy], [x, yy + rh], 0.25));
    s.push(tekst([x + 1, yy + 2.4], label, 1.6, 'start', 'fill="#555"'), tekst([x + 1, yy + 6.6], waarde, h, 'start', vet ? 'font-weight="bold"' : ''));
  };
  veld(x0, 0, 'Titel', `${soort} ${titel.split(' (')[0]}`.slice(0, 34), 2.2, true);
  veld(x0 + 56, 0, 'Tekeningnr.', '§NR§', 2.4, true);
  veld(x0 + 77, 0, 'Blad', `${nr}/§TOTAAL§`, 2.2);
  veld(x0, 1, 'Eigenaar', 'Phlippo CAD · Ian', 2.1);
  veld(x0 + 30, 1, 'Rev. / uitgifte', REVISIE_TEKST.replace('versie ', ''), 1.9);
  veld(x0 + 56, 1, 'Schaal', '1:1', 2.1);
  veld(x0 + 69, 1, 'Soort / taal', 'mal · nl', 2.0);
  return s.join('\n');
}

// ---- blad 1 tot 4: de uitsparing van de afzuiging in vier kwarten (8.0: 286 x 286 past niet op één A4) ----
/** kx: -1 links, 1 rechts; kz: 1 achter (boven op het blad), -1 voor (onder op het blad) */
function uitsparingKwart(kx, kz, nr) {
  const hb = U.b / 2, hd = U.d / 2, overlap = 10, marge = 20;
  // het middelpunt van de uitsparing op het blad: het kwart plus de overlap past tussen de kop (y 38) en de controlemaat (y 262)
  const cx = kx < 0 ? 187 : 33, cy = kz > 0 ? 203 : 97;
  const xs = (x) => cx + x, ys = (z) => cy - z; // bovenaanzicht: achter boven, voor (-z) onderaan
  const s = [];
  // zichtbaar stuk: dit kwart plus 10 mm over de twee hartlijnen (overlap)
  const lo = kx < 0 ? -hb - marge : -overlap, hi = kx < 0 ? overlap : hb + marge;
  const zlo = kz < 0 ? -hd - marge : -overlap, zhi = kz < 0 ? overlap : hd + marge;
  const id = `k${nr}`;
  s.push(`<defs><clipPath id="${id}"><rect x="${xs(lo)}" y="${ys(zhi)}" width="${hi - lo}" height="${zhi - zlo}"/></clipPath></defs>`);
  // de overlapstrook (grijs) langs de hartlijnen: daar komt het volgende deel op
  s.push(`<g clip-path="url(#${id})">`);
  s.push(grijs(`M${xs(0)},${ys(zhi)} H${xs(kx * overlap * -1)} V${ys(zlo)} H${xs(0)} Z`));
  s.push(grijs(`M${xs(lo)},${ys(0)} H${xs(hi)} V${ys(-kz * overlap)} H${xs(lo)} Z`));
  s.push(pad(rr(xs(-hb), ys(hd), xs(hb), ys(-hd), U.r), 0.6));
  // middellijn van een frees Ø12 (6 mm binnen de rand) en een voorboorgat Ø10 in de hoek
  s.push(pad(rr(xs(-hb + 6), ys(hd - 6), xs(hb - 6), ys(-hd + 6), Math.max(U.r - 6, 0.01)), 0.18, 'stroke-dasharray="2 1.5"'));
  const c = [xs(kx * (hb - 5.3)), ys(kz * (hd - 5.3))];
  s.push(cirkel(c, 5, 0.2, 'stroke-dasharray="1 1"'), kruis(c, 2));
  s.push(hart([xs(-hb - 15), ys(0)], [xs(hb + 15), ys(0)]), hart([xs(0), ys(hd + 15)], [xs(0), ys(-hd - 15)]));
  s.push('</g>');
  // paspunten op de hartlijnen (komen op de buurdelen terug)
  for (const v of [0, 70]) { s.push(kruis([xs(0), ys(kz * v)], 5)); if (v) s.push(kruis([xs(kx * v), ys(0)], 5)); }
  s.push(tekst([xs(kx * 75), ys(-kz * 5) + (kz > 0 ? -1 : 4)], 'overlap: hier komt het buurdeel op', 2.4, 'middle'));
  // maten naar de randen van het blad
  const rand = kx * hb, zr = kz * (hd - 30);
  s.push(pijl([xs(rand), ys(zr)], [xs(rand + kx * 18), ys(zr)]), tekst([xs(rand + kx * 9), ys(zr) - 2], `${f(700 - hb)}`, 2.8, 'middle'));
  s.push(tekst([xs(rand + kx * 9), ys(zr) + 4], kx < 0 ? 'tot links' : 'tot rechts', 2.4, 'middle'));
  const zrand = kz * hd;
  s.push(pijl([xs(kx * 40), ys(zrand)], [xs(kx * 40), ys(zrand + kz * 14)]), tekst([xs(kx * 40) + 2, ys(zrand + kz * 9)], `${f(300 - hd)} tot de ${kz < 0 ? 'voorrand' : 'achterrand'}`, 2.8));
  // uitleg binnen de uitsparing
  const tx = xs(kx * 72), ty = ys(kz * 72);
  s.push(tekst([tx, ty - 10], kz < 0 ? 'VOOR (kant waar je zit)' : 'ACHTER', 3, 'middle', 'font-weight="bold"'));
  s.push(tekst([tx, ty - 3], `uitsparing ${U.b} x ${U.d}, R${U.r}, doorgaand`, 2.8, 'middle'));
  s.push(tekst([tx, ty + 2], 'dikke lijn = rand van de uitsparing', 2.6, 'middle'));
  s.push(tekst([tx, ty + 7], 'stippellijn = middellijn frees Ø12', 2.6, 'middle'));
  s.push(tekst([tx, ty + 12], 'cirkel in de hoek = voorboren Ø10', 2.6, 'middle'));
  const naam = `${kz > 0 ? 'achter' : 'voor'}${kx < 0 ? 'links' : 'rechts'}`;
  const uitleg = [`Deel ${nr} van 4 (${naam}). Knip langs de buitenkant van de grijze strook; leg de delen 10 mm over elkaar:`,
    'de kruisjes en de hartlijnen vallen samen. Plak ze samen en dan met afplaktape op het blad (midden: 700 van links, 300 van voor).',
    'Alleen om af te tekenen en na te meten: frezen langs de MDF-mal (AFZ-21) met kopieerring Ø17 en frees Ø12.'];
  return kader(nr, `uitsparing, deel ${nr} (${naam})`, uitleg) + '\n' + s.join('\n');
}

// ---- blad 3: knopgat, uitgelijnd in de rechtervoorhoek van de uitsparing ----
function knopgat() {
  const hx = 32, hy = 95; // de rechtervoorhoek van de uitsparing op het blad
  const xs = (x) => hx + (x - U.b / 2), ys = (z) => hy + (z - U.d / 2) * 1; // z naar voor = naar onder
  const s = [];
  // het kwart van de uitsparing (wegknippen) en zijn rand
  s.push(grijs(`M10,30 H${hx} V${hy - U.r} A${U.r},${U.r} 0 0 1 ${hx - U.r},${hy} H10 Z`));
  s.push(pad(`M${hx},30 V${hy - U.r} A${U.r},${U.r} 0 0 1 ${hx - U.r},${hy} H10`, 0.6));
  s.push(tekst([20, 50], 'uitsparing', 2.8, 'middle'), tekst([20, 54], 'wegknippen', 2.8, 'middle'));
  s.push(tekst([hx + 2, 40], 'rechterrand van de uitsparing', 2.6), tekst([12, hy + 5], 'voorrand van de uitsparing', 2.6));
  const c = [xs(D.x), ys(D.z)];
  s.push(cirkel(c, D.gat / 2, 0.6), cirkel(c, 3, 0.25), kruis(c, D.gat / 2 + 6));
  s.push(tekst([c[0], c[1] + D.gat / 2 + 8], `gat Ø${D.gat} (gatzaag), doorgaand`, 3, 'middle', 'font-weight="bold"'));
  s.push(tekst([197, c[1] + D.gat / 2 + 12.5], 'middelpunt: centreerboor van de gatzaag', 2.8, 'end'));
  // maten vanaf de hoek
  s.push(pijl([hx, c[1]], [c[0] - D.gat / 2 - 1, c[1]]), pijl([c[0] - D.gat / 2 - 1, c[1]], [hx, c[1]]), tekst([(hx + c[0] - D.gat / 2) / 2, c[1] - 1.5], `${f(D.x - U.b / 2)} tot het middelpunt`, 2.6, 'middle'));
  s.push(lijn([hx, c[1] - 3], [hx, c[1] + 3], 0.25));
  s.push(pijl([c[0], hy], [c[0], c[1] - D.gat / 2 - 1]), pijl([c[0], c[1] - D.gat / 2 - 1], [c[0], hy]), tekst([c[0] + 1.5, (hy + c[1] - D.gat / 2) / 2], `${f(D.z - U.d / 2)}`, 2.6));
  s.push(lijn([hx, hy], [c[0] + 5, hy], 0.15, 'stroke-dasharray="1.5 1.5"'));
  s.push(tekst([105, 250], 'VOOR (kant waar je zit)', 3, 'middle', 'font-weight="bold"'), pijl([105, 255], [105, 268]));
  const uitleg = ['Knip het grijze kwart weg en leg de mal in de rechtervoorhoek van de uitsparing: de dikke lijnen tegen de randen.',
    `Controle: het middelpunt ligt ${f(700 + D.x)} mm van de linkerrand en ${f(300 - D.z)} mm van de voorrand.`,
    'Boor met de gatzaag eerst tot de centreerboor er onder uitkomt, en zaag van onderen af: zo splintert het blad niet.'];
  return kader(1, `knopgat Ø${D.gat}`, uitleg) + '\n' + s.join('\n');
}

// ---- snijmal voor de afdichtlip (siliconenrubber 0,5 mm): buitenmaat = buitenkant van de geleiderand, binnenmaat 2,5 mm
// binnen de nominale rand van de cassette (maak-afzuiging.mjs, M.filter.lip). 8.1: 219 x 225 past niet op één A4: twee
// helften (links en rechts) met 10 mm overlap ----
function snijmalLip(kant /* -1 links, 1 rechts */) {
  const xg = FI.x + FI.speling + FI.gids.dik, zg = FI.z + FI.speling + FI.gids.dik, xi = FI.x - FI.lip.over, zi = FI.z - FI.lip.over;
  const overlap = 10, cx = kant < 0 ? 140 : 70, cy = 150, s = [];
  const lo = kant < 0 ? -xg - 5 : -overlap, hi = kant < 0 ? overlap : xg + 5, id = `l${kant < 0 ? 1 : 2}`;
  s.push(`<defs><clipPath id="${id}"><rect x="${cx + lo}" y="${cy - zg - 3}" width="${hi - lo}" height="${2 * zg + 6}"/></clipPath></defs>`);
  s.push(`<g clip-path="url(#${id})">`);
  s.push(`<path d="${rr(cx - xg, cy - zg, cx + xg, cy + zg, 2 + FI.gids.dik)} ${rr(cx - xi, cy - zi, cx + xi, cy + zi, 1)}" fill="#e7e2dc" fill-rule="evenodd" stroke="none"/>`);
  s.push(pad(rr(cx - xg, cy - zg, cx + xg, cy + zg, 2 + FI.gids.dik), 0.5), pad(rr(cx - xi, cy - zi, cx + xi, cy + zi, 1), 0.5));
  s.push(hart([cx, cy - zg - 3], [cx, cy + zg + 3]), hart([cx - xg - 3, cy], [cx + xg + 3, cy]));
  s.push('</g>');
  for (const z of [-80, 0, 80]) s.push(kruis([cx, cy + z], 4));
  if (kant > 0) s.push(lijn([cx - overlap, cy - zg - 3], [cx - overlap, cy + zg + 3], 0.3, 'stroke-dasharray="4 2"'));
  const tx = cx + kant * xi / 2;
  s.push(tekst([tx, cy - 20], 'binnenstuk: weg', 3, 'middle'), tekst([tx, cy - 15.5], `${f(2 * xi)} x ${f(2 * zi)}`, 2.8, 'middle'));
  s.push(tekst([tx, cy + 15], `buitenmaat ${f(2 * xg)} x ${f(2 * zg)}`, 2.6, 'middle'), tekst([tx, cy + 19], '(= buitenkant van de geleiderand)', 2.6, 'middle'));
  s.push(tekst([tx, cy + 25], `lip ${f(xg - xi)} mm breed: ${f(FI.gids.dik)} op de rand,`, 2.6, 'middle'), tekst([tx, cy + 29], `${f(xg - xi - FI.gids.dik)} steekt naar binnen uit`, 2.6, 'middle'));
  const uitleg = kant < 0
    ? ['Deel 1 (links). Knip deel 2 af langs zijn stippellijn en leg het 10 mm over deel 1: kruisjes en hartlijn op elkaar.',
      'Leg de mal op de zelfklevende siliconenplaat (0,5 mm, kleeflaag onder) en snij met een scherp mes en een lat langs beide',
      'dikke lijnen: één stuk rondom, zonder naad. Kleef de lip op de geleiderand, de buitenrand gelijk met de buitenkant.']
    : ['Deel 2 (rechts). Knip af langs de stippellijn links en leg het op deel 1 (kruisjes en hartlijn op elkaar).',
      `Controle: buitenmaat ${f(2 * xg)} x ${f(2 * zg)}, binnenmaat ${f(2 * xi)} x ${f(2 * zi)}.`];
  return `${kader(kant < 0 ? 1 : 2, `lip, deel ${kant < 0 ? "1" : "2"} (siliconen 0,5 mm)`, uitleg, 'Snijmal')}\n${s.join('\n')}`;
}

// ---- versie 7.2: freesmal uit MDF 12 mm (laser) voor een kopieerring ----
export const MDF = M.mdf;
export const MDF_OFFSET = (MDF.ring - MDF.frees) / 2;
/** de mal (8.0: alleen die van de module, 400 x 400 voor de uitsparing van 286 x 286; de mal van de box vervalt):
 *  buitenmaat, opening (met de offset van de kopieerring), boorgaatjes en hartlijnen; maten in mm, midden 0 */
export function mdfMallen() {
  const o = MDF_OFFSET;
  return [
    { naam: 'afzuiging', plaat: MDF.plaat.afzuiging, open: [U.b + 2 * o, U.d + 2 * o], r: U.r + o, gaatjes: [], uit: [U.b, U.d, U.r] },
  ];
}
/** DXF (R12, mm): per mal de buitenrand en de opening (SNIJDEN), de boorgaatjes Ø3 (SNIJDEN) en de hartlijnen (GRAVEREN) */
function dxf() {
  const e = [];
  const lijn = (l, a, b) => e.push(`0\nLINE\n8\n${l}\n10\n${a[0].toFixed(3)}\n20\n${a[1].toFixed(3)}\n11\n${b[0].toFixed(3)}\n21\n${b[1].toFixed(3)}`);
  const boog = (l, c, r, a0, a1) => e.push(`0\nARC\n8\n${l}\n10\n${c[0].toFixed(3)}\n20\n${c[1].toFixed(3)}\n40\n${r.toFixed(3)}\n50\n${a0}\n51\n${a1}`);
  const cirkel = (l, c, r) => e.push(`0\nCIRCLE\n8\n${l}\n10\n${c[0].toFixed(3)}\n20\n${c[1].toFixed(3)}\n40\n${r.toFixed(3)}`);
  const rrDxf = (l, cx, cy, w, h, r) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    lijn(l, [x0 + r, y0], [x1 - r, y0]); lijn(l, [x1, y0 + r], [x1, y1 - r]); lijn(l, [x1 - r, y1], [x0 + r, y1]); lijn(l, [x0, y1 - r], [x0, y0 + r]);
    if (r > 0) { boog(l, [x1 - r, y0 + r], r, 270, 360); boog(l, [x1 - r, y1 - r], r, 0, 90); boog(l, [x0 + r, y1 - r], r, 90, 180); boog(l, [x0 + r, y0 + r], r, 180, 270); }
  };
  let cx = 0;
  for (const m of mdfMallen()) {
    const [pw, ph] = m.plaat;
    cx += pw / 2;
    rrDxf('SNIJDEN', cx, 0, pw, ph, 10);
    rrDxf('SNIJDEN', cx, 0, m.open[0], m.open[1], m.r);
    for (const [x, z] of m.gaatjes) cirkel('SNIJDEN', [cx + x, -z], 1.5);
    // hartlijnen (graveren) tot 15 mm van de opening, en een V-inkeping in de rand op de hartlijnen
    lijn('GRAVEREN', [cx - pw / 2 + 5, 0], [cx - m.open[0] / 2 - 15, 0]); lijn('GRAVEREN', [cx + m.open[0] / 2 + 15, 0], [cx + pw / 2 - 5, 0]);
    lijn('GRAVEREN', [cx, -ph / 2 + 5], [cx, -m.open[1] / 2 - 15]); lijn('GRAVEREN', [cx, m.open[1] / 2 + 15], [cx, ph / 2 - 5]);
    cx += pw / 2 + 20;
  }
  return `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${e.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
}

// per doos een eigen set bladen met een eigen nummering
export const DOZEN = { afzuiging: [uitsparingKwart(-1, 1, 1), uitsparingKwart(1, 1, 2), uitsparingKwart(-1, -1, 3), uitsparingKwart(1, -1, 4)], knop: [knopgat()], afdichtlip: [snijmalLip(-1), snijmalLip(1)] };
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>\n${b}\n</svg>`;
for (const [doos, bladen] of Object.entries(DOZEN)) {
  const nr = { afzuiging: 'AFZ-M1', knop: 'AFZ-M2', afdichtlip: 'AFZ-M4' }[doos];
  const genummerd = bladen.map((b) => b.replace('§TOTAAL§', String(bladen.length)).replace('§NR§', nr));
  writeFileSync(join(HERE, `mal-${doos}.html`), `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Freesmal ${doos} 1:1</title><style>
@page{size:210mm 297mm;margin:0} html,body{margin:0} .blad{width:210mm;height:297mm;page-break-after:always;overflow:hidden} svg{display:block}
</style></head><body>
${genummerd.map((b) => `<div class="blad">${svg(b)}</div>`).join('\n')}
</body></html>`);
  genummerd.forEach((b, i) => writeFileSync(join(HERE, `mal-${doos}-${i + 1}.svg`), `${svg(b)}\n`));
}
mkdirSync(join(HERE, '..', 'laser'), { recursive: true });
writeFileSync(join(HERE, '..', 'laser', 'freesmal-mdf.dxf'), dxf());
console.log('geschreven: mal-afzuiging (4 bladen), mal-knop en mal-afdichtlip (2 bladen) (html en svg), laser/freesmal-mdf.dxf');
