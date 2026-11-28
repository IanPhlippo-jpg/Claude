// Opmeten bij de klant (2026-11-28, Ian: "kleine foto's met hoe ik dingen moet opmeten zou handig zijn"). Gedeeld door de
// drie configurators:
//   SCHETS[sleutel](nadruk)  een technische schets (inline SVG, thema via de klassen .ms ... in huisstijl.mjs) met de maat
//                            die je meet in het accent; de andere maten dun en grijs;
//   MEETHULP[sleutel]        titel, één regel uitleg en de schets per maatveld;
//   meethulp(ROOT, paren)    zet "Hoe meten?" bij een veld (of een groep) en opent de schets groot (op de gsm schermvullend);
//   maatVelden(ROOT)         eenheid in het veld (mm, °, m), numeriek toetsenbord, - en + om te stappen;
//   veldFout(input, fout)    rode rand en de reden onder het veld ({ tekst, sub }), of weg met null;
//   grensFout(v, [min, max], reden)  de standaardmelding voor een maat buiten het bereik.
import { ICOON } from './huisstijl.mjs';

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = (v) => Math.round(v * 10) / 10;
const W = 360, H = 240;
const svg = (inh, titel) => `<svg class="ms" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titel)}" xmlns="http://www.w3.org/2000/svg">${inh}</svg>`;
const T = (x, y, t, { a = 'middle', c = '', r = 0 } = {}) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}"${c ? ` class="${c}"` : ''}${r ? ` transform="rotate(${r} ${r1(x)} ${r1(y)})"` : ''}>${esc(t)}</text>`;
const P = (d, c = 'lijn') => `<path class="${c}" d="${d}"/>`;
const R = (x, y, w, h, c = 'bouw') => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`;
/** maatlijn van (x1,y1) naar (x2,y2) met schuine streepjes (ISO 129) en de tekst erlangs (leesbaar van onder of links);
 * zij = -1 zet de tekst aan de andere kant, pos = de plaats van de tekst langs de lijn (0 tot 1) */
function maat(x1, y1, x2, y2, t, aan = true, zij = 1, pos = 0.5) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, sx = (ux - uy) * 4, sy = (uy + ux) * 4;
  const streep = (x, y) => `M${r1(x - sx)} ${r1(y - sy)}L${r1(x + sx)} ${r1(y + sy)}`;
  let hoek = (Math.atan2(dy, dx) * 180) / Math.PI; if (hoek >= 90) hoek -= 180; if (hoek < -90) hoek += 180;
  const hr = (hoek * Math.PI) / 180, opx = Math.sin(hr), opy = -Math.cos(hr), d = zij > 0 ? 6 : -16;
  const mx = x1 + dx * pos + opx * d, my = y1 + dy * pos + opy * d;
  return P(`M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}${streep(x1, y1)}${streep(x2, y2)}`, aan ? 'maat' : 'dun') + (t && aan ? T(mx, my, t, { c: 'mt', r: Math.abs(hoek) < 0.1 ? 0 : hoek }) : '');
}
const boog = (cx, cy, r, a0, a1, c = 'maat') => { const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)]; const [xa, ya] = p(a0), [xb, yb] = p(a1); return P(`M${r1(xa)} ${r1(ya)}A${r} ${r} 0 0 0 ${r1(xb)} ${r1(yb)}`, c); };

// ---------------------------------------------------------------- deuren
function deurOpening(n = 'B') {
  return svg(R(30, 24, 64, 172) + R(266, 24, 64, 172) + R(94, 24, 172, 30) + R(16, 196, 328, 16, 'bouw2') + P('M16 196H344', 'lijn')
    + maat(94, 118, 266, 118, 'breedte', n === 'B') + maat(236, 196, 236, 54, 'hoogte', n === 'H')
    + T(180, 44, 'bovendorpel (latei)', { c: 'nm' }) + T(300, 230, 'afgewerkte vloer') + T(62, 110, 'muur', { c: 'nm' }), 'Opening van de deur');
}
function deurHaaks(n = 'b') {
  const b = n === 'b', h = n === 'h', d = n === 'd';
  return svg(R(30, 20, 60, 178) + R(270, 20, 60, 178) + R(90, 20, 180, 22) + R(16, 198, 328, 14, 'bouw2') + P('M16 198H344', 'lijn')
    + maat(90, 62, 270, 62, 'boven', b, 1, 0.5) + maat(90, 120, 270, 120, 'midden', b, 1, 0.3) + maat(90, 178, 270, 178, 'onder', b, 1, 0.5)
    + maat(104, 198, 104, 42, 'links', h, -1, 0.7) + maat(256, 198, 256, 42, 'rechts', h, 1, 0.7)
    + maat(118, 192, 242, 48, 'diagonaal 1', d, 1, 0.78) + maat(118, 48, 242, 192, 'diagonaal 2', d, 1, 0.22), 'Haaksheid van de opening');
}
function deurMuur() {
  return svg(R(20, 80, 110, 84) + R(230, 80, 96, 84) + R(126, 80, 4, 84, 'bouw2') + R(230, 80, 4, 84, 'bouw2')
    + P('M138 118H222', 'lijn') + P('M138 126H222', 'lijn') + P('M138 118V126M222 118V126', 'lijn')
    + P('M326 80H350M326 164H350', 'hulp') + maat(344, 164, 344, 80, 'muurdikte', true)
    + T(180, 60, 'binnen', { c: 'nm' }) + T(180, 196, 'gang of buiten', { c: 'nm' }) + T(75, 126, 'muur') + T(130, 74, 'pleister', { a: 'end' }), 'Muurdikte in de opening (bovenaanzicht)');
}
function deurVloer() {
  return svg(R(16, 160, 250, 56) + R(16, 132, 250, 28, 'bouw2') + R(16, 112, 250, 20) + R(16, 104, 250, 8, 'bouw2')
    + P('M200 20V100H214V20', 'lijn') + R(194, 100, 26, 22, 'bouw2') + P('M194 100H220V122H194Z', 'lijn')
    + P('M266 104H310M266 160H310', 'hulp') + maat(302, 160, 302, 104, 'vloeropbouw', true, -1)
    + T(24, 98, 'afwerking (tegel, parket)', { a: 'start' }) + T(24, 126, 'chape', { a: 'start' }) + T(24, 150, 'isolatie', { a: 'start' }) + T(24, 194, 'ruwe vloer (beton)', { a: 'start' })
    + T(222, 60, 'deur', { a: 'start', c: 'nm' }) + T(226, 120, 'pivot', { a: 'start', c: 'nm' }), 'Vloeropbouw voor de pivot');
}
function deurPivot() {
  const px = 150, py = 122, a = (28 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return svg(R(20, 100, 100, 44) + R(240, 100, 100, 44)
    + P(`M124 ${py}H236`, 'lijn dik') + P(`M${r1(px - 26 * c)} ${r1(py - 26 * s)}L${r1(px + 86 * c)} ${r1(py + 86 * s)}`, 'hulp')
    + `<circle class="maatvlak" cx="${px}" cy="${py}" r="4.5"/>`
    + P(`M120 100V62M${px} ${py - 8}V62`, 'hulp') + maat(120, 70, px, 70, 'tot de as', true)
    + T(70, 166, 'scharnierkant', { c: 'nm' }) + T(290, 166, 'slotkant', { c: 'nm' }) + T(px + 8, py - 10, 'as', { a: 'start' }) + T(180, 196, 'deur dicht, en open (stippellijn)'), 'Plaats van de pivot');
}
// ---------------------------------------------------------------- balustrades
function balLengte() {
  const paneel = (x0, vrij) => R(x0, 40, 16, 130) + (vrij ? '' : R(x0 + 148, 40, 16, 130)) + R(x0 + 16, 40, vrij ? 148 : 132, 70, 'bouw2')
    + P(`M${x0 + 16} 110H${x0 + (vrij ? 160 : 148)}`, 'lijn dik')
    + maat(x0 + 16, 132, x0 + (vrij ? 160 : 148), 132, 'lengte', true) + T(x0 + 82, 80, 'vloer') + T(x0 + 82, 160, 'vide')
    + T(x0 + 82, 24, vrij ? 'Vrij uiteinde' : 'Muur tot muur', { c: 'nm' });
  return svg(paneel(10, false) + paneel(190, true) + T(268, 200, 'tot het einde van de vloer'), 'Lengte van de balustrade (bovenaanzicht)');
}
function balHoek(n = 'hoek') {
  const cx = 120, cy = 60, k = 600 / 6, p1 = [cx + k * 0.6, cy], p2 = [cx, cy + k * 0.6];
  return svg(R(cx, 20, 220, 40, 'bouw2') + R(20, cy, 100, 160, 'bouw2') + R(20, 20, 100, 40, 'bouw2')
    + P(`M340 ${cy}H${cx}V220`, 'lijn dik')
    + (n === 'hoek' ? boog(cx, cy, 34, 0, -90).replace(/A34 34 0 0 0/, 'A34 34 0 0 1') + T(cx + 32, cy + 34, 'hoek', { c: 'mt', a: 'start' })
      + P(`M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}`, 'hulp') + T(cx + 40, cy + 64, 'bij 90°: 849 mm', { a: 'start' }) + `<circle class="maatvlak" cx="${p1[0]}" cy="${p1[1]}" r="3"/><circle class="maatvlak" cx="${p2[0]}" cy="${p2[1]}" r="3"/>` + T(p1[0], cy - 8, '600') + T(cx - 8, p2[1] + 4, '600', { a: 'end' })
      : maat(cx, cy + 16, 340, cy + 16, 'lengte 1', true, -1) + maat(cx + 16, 220, cx + 16, cy, 'lengte 2', true, -1))
    + T(240, 44, 'vloer') + T(60, 150, 'vloer') + T(240, 150, 'vide'), 'Hoek tussen de vloerranden (bovenaanzicht)');
}
function balHoogte() {
  return svg(R(16, 160, 190, 52) + R(16, 148, 190, 12, 'bouw2') + P('M16 148H206', 'lijn')
    + P('M180 148V40M196 148V40', 'lijn') + R(170, 30, 36, 10, 'bouw2') + P('M170 30H206V40H170Z', 'lijn')
    + P('M206 30H262M206 148H262', 'hulp') + maat(254, 148, 254, 30, 'hoogte', true)
    + T(24, 140, 'afgewerkte vloer', { a: 'start', c: 'nm' }) + T(24, 192, 'draagvloer', { a: 'start' }) + T(300, 120, 'vide') + T(188, 22, 'handregel'), 'Hoogte van de balustrade');
}
function vloerOpbouw() {
  return svg(R(16, 150, 250, 64) + R(16, 122, 250, 28, 'bouw2') + R(16, 104, 250, 18) + R(16, 96, 250, 8, 'bouw2')
    + P('M266 96H310M266 150H310', 'hulp') + maat(302, 150, 302, 96, 'opbouw', true)
    + T(24, 92, 'afgewerkte vloer', { a: 'start', c: 'nm' }) + T(24, 117, 'chape', { a: 'start' }) + T(24, 140, 'isolatie', { a: 'start' }) + T(24, 186, 'draagvloer (beton, welfsel)', { a: 'start' }), 'Opbouw van de vloer');
}
function balTrap(n = 'hoogte') {
  const hr = (x) => 108 - (x - 60) * (88 / 160);
  return svg(R(16, 190, 328, 22, 'bouw2') + P('M16 190H60', 'lijn')
    + `<polygon class="bouw" points="60,190 60,168 100,168 100,146 140,146 140,124 180,124 180,102 220,102 220,80 344,80 344,104 236,104 108,190"/>`
    + P(`M60 ${hr(60)}L220 20H336`, 'lijn dik') + P('M60 168V108M140 124V64M220 80V20M300 80V20', 'lijn')
    + maat(180, 102, 180, hr(180), 'hoogte', n === 'hoogte') + maat(44, 190, 44, 168, 'optrede', n === 'optrede')
    + maat(100, 156, 140, 156, 'aantrede', n === 'aantrede', -1) + P('M60 190V228M220 80V228', 'hulp') + maat(60, 222, 220, 222, 'trap, horizontaal', n === 'lengte', -1)
    + T(290, 98, 'overloop') + T(150, 228, ''), 'Balustrade langs een trap');
}
function balDak(n = 'muur') {
  const t = Math.tan((25 * Math.PI) / 180), yr = (x) => 110 - (x - 76) * t, xs = 76 + 32 / t, ph = [110, 132 - 34 * t], q = [ph[0] - 20 * Math.sin(0.436), ph[1] - 20 * Math.cos(0.436)];
  return svg(R(60, 110, 16, 90) + R(16, 200, 328, 14, 'bouw2') + P('M16 200H344', 'lijn')
    + `<polygon class="bouw" points="76,110 300,${r1(yr(300))} 300,${r1(yr(300) - 12)} 76,98"/>`
    + P(`M76 132L${r1(xs)} 100H334`, 'lijn dik') + P(`M82 132V200M${r1(xs)} 100V200M240 100V200M330 100V200`, 'lijn')
    + P('M60 110H38M60 200H38', 'hulp') + maat(44, 200, 44, 110, 'aan de muur', n === 'muur')
    + maat(ph[0], ph[1], q[0], q[1], '', n === 'spleet') + T(q[0] - 8, q[1] - 6, 'spleet', { a: 'end', c: n === 'spleet' ? 'mt' : '' })
    + P(`M220 ${r1(yr(220))}H292`, 'hulp') + boog(220, yr(220), 56, 0, 25, n === 'helling' ? 'maat' : 'dun') + T(282, yr(220) - 8, 'helling', { c: n === 'helling' ? 'mt' : '', a: 'start' })
    + T(68, 232, 'knieschot') + T(150, 52, 'onderkant dak', { a: 'end' }) + T(286, 190, 'vloer'), 'Balustrade onder een schuin dak');
}
function balBevestiging() {
  const paneel = (x0, zij) => R(x0, 120, 130, 60) + R(x0, 102, 130, 18, 'bouw2') + P(`M${x0} 102H${x0 + 130}`, 'lijn')
    + (zij ? P(`M${x0 + 136} 40V196M${x0 + 132} 140H${x0 + 140}M${x0 + 132} 168H${x0 + 140}`, 'lijn') + P(`M${x0 + 146} 120H${x0 + 158}M${x0 + 146} 180H${x0 + 158}`, 'hulp') + maat(x0 + 154, 180, x0 + 154, 120, 'betonrand', true, -1)
      : P(`M${x0 + 100} 40V102M${x0 + 88} 102H${x0 + 114}`, 'lijn') + P(`M${x0 + 92} 102V140M${x0 + 108} 102V140`, 'dun') + P(`M${x0 + 130} 120H${x0 + 146}M${x0 + 130} 102H${x0 + 146}`, 'hulp') + maat(x0 + 142, 120, x0 + 142, 102, 'opbouw', true, -1))
    + T(x0 + 65, 24, zij ? 'Tegen de zijkant' : 'Bovenop de vloer', { c: 'nm' }) + T(x0 + 8, 160, 'draagvloer', { a: 'start' });
  return svg(paneel(10, false) + paneel(180, true), 'Bevestiging bovenop of tegen de zijkant');
}
function balWind() {
  return svg(R(16, 210, 328, 14, 'bouw2') + P('M16 210H344', 'lijn') + R(60, 40, 150, 170, 'bouw2') + P('M60 40H210V210M60 40V210', 'lijn')
    + R(210, 88, 70, 10) + P('M276 88V56M220 88V56M220 56H280', 'lijn') + P('M60 120H210M60 170H210', 'dun')
    + P('M280 210H312M280 88H312', 'hulp') + maat(306, 210, 306, 88, 'hoogte', true, -1)
    + T(135, 34, 'woning', { c: 'nm' }) + T(222, 236, 'maaiveld', { a: 'start' }) + T(250, 80, 'terras'), 'Hoogte van het terras boven de grond');
}
function balUitloop() {
  return svg(R(16, 200, 300, 14, 'bouw2') + P('M16 200H316', 'lijn') + R(316, 30, 28, 184)
    + P('M40 70H300', 'lijn dik') + P('M60 70V200M130 70V200M200 70V200', 'lijn') + P('M40 120H200', 'dun')
    + P('M200 70V44M316 44V40', 'hulp') + maat(200, 50, 316, 50, 'vrije ruimte', true) + maat(200, 92, 300, 92, 'uitloop', false, -1)
    + T(200, 230, 'laatste paal', { c: 'nm' }) + T(330, 24, 'muur, deur of looplijn', { a: 'end' }) + T(100, 190, 'vloer'), 'Uitloop van de leuning voorbij de laatste paal');
}
function balWand() {
  return svg(R(20, 60, 230, 80, 'bouw2') + R(290, 40, 34, 170) + P('M40 140H230', 'lijn dik') + `<circle class="maatvlak" cx="230" cy="140" r="5"/>`
    + P('M230 146V180M290 140V180', 'hulp') + maat(230, 172, 290, 172, 'opening', true, -1)
    + T(135, 104, 'vloer') + T(135, 180, 'vide') + T(230, 128, 'laatste paal', { a: 'end', c: 'nm' }) + T(307, 30, 'muur in het verlengde'), 'Muur in het verlengde van de balustrade (bovenaanzicht)');
}
function balStraal() {
  const cx = 90, cy = 210, r = 150, pt = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = pt(12), [x2, y2] = pt(78), [xm, ym] = pt(45), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return svg(`<path class="bouw2" d="M${cx} ${cy}L${r1(cx + r)} ${cy}A${r} ${r} 0 0 0 ${cx} ${cy - r}Z"/>` + P(`M${r1(cx + r)} ${cy}A${r} ${r} 0 0 0 ${cx} ${cy - r}`, 'lijn dik')
    + maat(x1, y1, x2, y2, 'koord c', false, -1, 0.3) + maat(mx, my, xm, ym, 'pijl h', true, 1) + P(`M${cx} ${cy}L${r1(mx)} ${r1(my)}`, 'hulp')
    + T(cx + 6, cy - 8, 'middelpunt', { a: 'start' }) + T(150, 150, 'vloer') + T(x1 - 6, y1 + 18, 'koord c', { a: 'end', c: 'nm' }) + T(270, 70, 'vide') + T(250, 228, 'R = c² / (8 h) + h / 2', { c: 'nm' }), 'Straal van een gebogen hoek (bovenaanzicht)');
}
// ---------------------------------------------------------------- fitness
function fitPlafond() {
  return svg(R(16, 196, 328, 16, 'bouw2') + P('M16 196H344', 'lijn') + R(16, 14, 328, 16) + R(196, 30, 46, 26) + P('M110 30V44', 'lijn') + `<circle class="dun" cx="110" cy="50" r="6"/>`
    + P('M140 196V70M200 196V70M140 70H200M140 150H200', 'hulp')
    + P('M242 56H290M242 196H290', 'hulp') + maat(282, 196, 282, 56, 'plafondhoogte', true)
    + T(219, 46, 'balk', { c: 'nm' }) + T(170, 186, 'toestel') + T(30, 50, 'plafond', { a: 'start' }) + T(30, 188, 'vloer', { a: 'start' }), 'Plafondhoogte');
}
function fitVloer(n = 'B') {
  return svg(R(20, 20, 320, 14) + R(20, 34, 14, 186) + R(326, 34, 14, 186) + R(240, 34, 70, 12, 'bouw2') + T(275, 60, 'radiator')
    + P('M60 220V200a60 60 0 0 1 60-60', 'hulp') + T(64, 232, 'deur', { a: 'start' })
    + R(34, 46, 200, 90, 'bouw2') + P('M34 46H234V136H34Z', 'hulp')
    + maat(34, 58, 234, 58, 'breedte', n === 'B', -1) + maat(220, 136, 220, 46, 'diepte', n === 'D', -1)
    + T(134, 110, 'vrije vloer', { c: 'nm' }), 'Vrije vloer (bovenaanzicht)');
}

/** de schetsen per soort; een functie met de maat die in het accent staat */
export const SCHETS = { deurOpening, deurHaaks, deurMuur, deurVloer, deurPivot, balLengte, balHoek, balHoogte, vloerOpbouw, balTrap, balDak, balBevestiging, balWind, balUitloop, balWand, balStraal, fitPlafond, fitVloer };

/** per maatveld: titel, één regel uitleg (en eventueel een tweede, kleiner) en de schets */
export const MEETHULP = {
  'deur-B': { titel: 'Breedte van de opening', regel: 'Meet tussen de afgewerkte zijkanten (pleister of tegels inbegrepen), boven, in het midden en onder. Neem de kleinste.', s: () => deurOpening('B') },
  'deur-H': { titel: 'Hoogte van de opening', regel: 'Van de afgewerkte vloer tot onder de bovendorpel, links en rechts. Neem de kleinste.', sub: 'Ligt de vloer er nog niet, meet vanaf de ruwe vloer en trek de vloeropbouw ervan af.', s: () => deurOpening('H') },
  'deur-haaks-b': { titel: 'Breedte boven, midden en onder', regel: 'Drie keer de breedte, op 10 cm onder de latei, halfweg en op 10 cm boven de vloer. Gebruik de kleinste.', s: () => deurHaaks('b') },
  'deur-haaks-h': { titel: 'Hoogte links en rechts', regel: 'Van de afgewerkte vloer tot onder de latei, tegen elke zijkant. Gebruik de kleinste.', s: () => deurHaaks('h') },
  'deur-haaks-d': { titel: 'De twee diagonalen', regel: 'Van hoek tot hoek, kruiselings. Verschillen ze meer dan 5 mm, dan is de opening scheef: maak de deur op de kleinste maat.', s: () => deurHaaks('d') },
  'deur-muur': { titel: 'Muurdikte in de opening', regel: 'Van de ene afgewerkte muurkant tot de andere, in de opening gemeten (pleister of tegels inbegrepen).', s: deurMuur },
  'deur-vloer': { titel: 'Vloeropbouw', regel: 'Hoeveel de afgewerkte vloer boven de ruwe vloer ligt (chape, isolatie en tegel samen). De pivot komt in de ruwe vloer of in de chape.', s: deurVloer },
  'deur-pivot': { titel: 'Plaats van de pivot', regel: 'Van de zijkant van de opening aan de scharnierkant tot de draaias. Standaard 100 mm.', s: deurPivot },
  'bal-lengte': { titel: 'Lengte van de balustrade', regel: 'Langs de vloerrand waar de balustrade komt: van muur tot muur, of van de muur tot het einde van de vloer bij een vrij uiteinde.', s: balLengte },
  'bal-lengte-hoek': { titel: 'Lengte per stuk', regel: 'Elk stuk langs de vloerrand, tot het snijpunt van de twee randen in de hoek.', s: () => balHoek('L') },
  'bal-hoek': { titel: 'Hoek tussen de vloerranden', regel: 'De hoek binnenin, tussen de twee vloerranden. Zonder hoekmeter: zet op elke rand 600 mm uit vanaf de hoek en meet de afstand ertussen (849 mm = 90°).', s: () => balHoek('hoek') },
  'bal-H': { titel: 'Hoogte van de balustrade', regel: 'Van de afgewerkte vloer tot de bovenkant van de handregel. Langs een trap: verticaal boven de neus van een trede.', s: balHoogte },
  'bal-opbouw': { titel: 'Opbouw van de vloer', regel: 'Van de bovenkant van de draagvloer tot de afgewerkte vloer: chape en isolatie samen. Zichtbaar aan de rand van de vide, of vraag het aan de aannemer.', s: vloerOpbouw },
  'bal-trap-L': { titel: 'Lengte langs de trap', regel: 'Horizontaal gemeten, van de neus van de onderste tot de neus van de bovenste trede. Lukt dat niet: de aantrede x het aantal aantreden (één minder dan het aantal optreden).', s: () => balTrap('lengte') },
  'bal-trap-H': { titel: 'Hoogte langs de trap', regel: 'Verticaal, van de neus van een trede tot de bovenkant van de handregel.', s: () => balTrap('hoogte') },
  'bal-optrede': { titel: 'Optrede', regel: 'De hoogte van één trede: van de bovenkant van een trede tot de bovenkant van de volgende. Meet over vijf treden en deel door vijf.', s: () => balTrap('optrede') },
  'bal-aantrede': { titel: 'Aantrede', regel: 'Horizontaal, van de neus van een trede tot de neus van de volgende.', s: () => balTrap('aantrede') },
  'bal-dak-helling': { titel: 'Dakhelling', regel: 'De hoek van de onderkant van het dak met de waterpas, gemeten met een hoekmeter of een app op de gsm tegen een spar.', s: () => balDak('helling') },
  'bal-dak-muur': { titel: 'Hoogte aan de muur', regel: 'Van de afgewerkte vloer tot onder het dak, tegen het knieschot gemeten.', s: () => balDak('muur') },
  'bal-dak-spleet': { titel: 'Spleet tot het dak', regel: 'De gewenste ruimte tussen de bovenkant van de balustrade en het dak, loodrecht op het dak (max. 110 mm, min. 20 mm).', s: () => balDak('spleet') },
  'bal-bevestiging': { titel: 'Bovenop of tegen de zijkant', regel: 'Bovenop: de staander staat door de opbouw heen op de draagvloer; meet de opbouw. Zijkant: meet de hoogte van de betonrand, zonder pleister of steenstrip.', s: balBevestiging },
  'bal-uitloop': { titel: 'Ruimte voor de uitloop', regel: 'Hoeveel vrije ruimte er is voorbij de laatste paal, horizontaal tot een muur, een deur of de looplijn. De leuning loopt 300 of 400 mm door en die ruimte moet vrij blijven.', s: balUitloop },
  'bal-wand': { titel: 'Muur in het verlengde', regel: 'Van het einde van de balustrade (de laatste paal of het einde van de vloerrand) tot de muur die erachter komt. Tegen de muur is 0 mm.', sub: 'Een opening groter dan 110 mm moet dicht: een paal of een muurplaat (NBN B 03-004, openingen ≤ 110 mm).', s: balWand },
  'bal-straal': { titel: 'Straal van de bocht', regel: 'Span een koord over de bocht van de vloerrand (c) en meet in het midden de pijl tot de rand (h). R = c² / (8 h) + h / 2.', sub: 'Voorbeeld: c = 1000 mm en h = 134 mm geeft R ≈ 1000 mm.', s: balStraal },
  'bal-wind': { titel: 'Hoogte boven het maaiveld', regel: 'Van de grond rond het huis tot de vloer van het terras of balkon, in meter. Tel de verdiepingen x 3 m als je niet kan meten.', s: balWind },
  'fit-plafond': { titel: 'Plafondhoogte', regel: 'Van de vloer tot het laagste punt boven de plaats van het toestel: balk, lamp of buis.', s: fitPlafond },
  'fit-B': { titel: 'Breedte van de vrije vloer', regel: 'Langs de muur waar het toestel komt, tot een kast, radiator of deur.', s: () => fitVloer('B') },
  'fit-D': { titel: 'Diepte van de vrije vloer', regel: 'Van de muur de kamer in, tot het eerste obstakel of de looplijn naar de deur.', s: () => fitVloer('D') },
};

/** het venster met de schets (één per ROOT), op de gsm schermvullend */
function venster(ROOT) {
  let d = ROOT.querySelector('dialog.meetvenster');
  if (d) return d;
  d = (ROOT.ownerDocument ?? document).createElement('dialog');
  d.className = 'meetvenster'; d.setAttribute('aria-labelledby', 'mv-titel');
  d.innerHTML = `<header><h2 id="mv-titel"></h2><button type="button" class="sluitknop" data-mv-sluit aria-label="Sluiten">${ICOON.sluit}</button></header><div class="schets"></div><p class="regel"></p>`;
  d.querySelector('[data-mv-sluit]').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  // naar een andere pagina (ook met de knop Terug): het venster mag de pagina niet blijven afdekken
  addEventListener('hashchange', () => { if (d.open) d.close(); });
  (ROOT.body ?? ROOT).appendChild(d);
  return d;
}
/** toont de meethulp van een sleutel */
export function toonMeethulp(ROOT, sleutel) {
  const m = MEETHULP[sleutel]; if (!m) return;
  const d = venster(ROOT);
  d.querySelector('h2').textContent = m.titel;
  d.querySelector('.schets').innerHTML = m.s();
  d.querySelector('.regel').innerHTML = `${esc(m.regel)}${m.sub ? `<small>${esc(m.sub)}</small>` : ''}`;
  d.dataset.sleutel = sleutel;
  if (!d.open) d.showModal();
}
/**
 * zet "Hoe meten?" bij velden of groepen: paren = [[id, sleutel], ...]. Bij een invoerveld komt de knop rechts van het
 * label, bij een fieldset rechts van de legende. Een functie als sleutel kiest bij het klikken (bv. per vorm).
 */
export function meethulp(ROOT, paren) {
  for (const [id, sleutel] of paren) {
    const el = ROOT.getElementById(id); if (!el) continue;
    const doel = el.tagName === 'FIELDSET' ? el.querySelector('legend') : el.tagName === 'INPUT' || el.tagName === 'SELECT' ? ROOT.querySelector(`label[for="${id}"]`) : el;
    if (!doel || doel.parentElement?.querySelector(`[data-meet-voor="${id}"]`)) continue;
    const b = (ROOT.ownerDocument ?? document).createElement('button');
    b.type = 'button'; b.className = 'meetknop'; b.dataset.meetVoor = id;
    b.innerHTML = `${ICOON.meten}<span>Hoe meten?</span>`;
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); toonMeethulp(ROOT, typeof sleutel === 'function' ? sleutel() : sleutel); });
    const kop = (ROOT.ownerDocument ?? document).createElement('div');
    kop.className = 'veldkop';
    doel.replaceWith(kop); kop.append(doel, b);
    b.setAttribute('aria-label', `Hoe meten: ${doel.textContent.trim()}`);
  }
}

/**
 * maatvelden voor de tablet: inputs met data-eenheid krijgen de eenheid in het veld, inputmode decimal, en met
 * data-stap ook - en + (stapt met die waarde en stuurt 'change', zodat de app gewoon herrekent).
 */
export function maatVelden(ROOT) {
  const doc = ROOT.ownerDocument ?? document;
  for (const inp of ROOT.querySelectorAll('input[data-eenheid]')) {
    if (inp.closest('.metmaat')) continue;
    inp.setAttribute('inputmode', 'decimal'); inp.setAttribute('enterkeyhint', 'next');
    const w = doc.createElement('span'); w.className = 'metmaat';
    inp.replaceWith(w); w.append(inp);
    const e = doc.createElement('span'); e.className = 'eenheid'; e.textContent = inp.dataset.eenheid; w.append(e);
    if (inp.dataset.stap) {
      const s = doc.createElement('span'); s.className = 'stepper'; w.replaceWith(s);
      const knop = (t, r, naam) => { const b = doc.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `${naam} ${inp.dataset.stap} ${inp.dataset.eenheid}`); b.tabIndex = -1; b.addEventListener('click', () => { const v = Number(inp.value) || 0, st = Number(inp.dataset.stap); inp.value = String(Math.round((v + r * st) / st) * st); inp.dispatchEvent(new Event('change', { bubbles: true })); }); return b; };
      s.append(knop('−', -1, 'Min'), w, knop('+', 1, 'Plus'));
    }
  }
}

/** een losse knop "Hoe meten?" (voor velden die de app zelf opbouwt, zoals de keuzes onder de optietegels) */
export function meetKnop(ROOT, sleutel) {
  const b = (ROOT.ownerDocument ?? document).createElement('button');
  b.type = 'button'; b.className = 'meetknop'; b.dataset.meet = sleutel; b.innerHTML = `${ICOON.meten}<span>Hoe meten?</span>`;
  b.setAttribute('aria-label', `Hoe meten: ${MEETHULP[sleutel]?.titel ?? ''}`);
  b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); toonMeethulp(ROOT, sleutel); });
  return b;
}

/** rode rand en de reden onder het veld; fout = { tekst, sub } of null */
export function veldFout(inp, fout) {
  if (!inp) return;
  const veld = inp.closest('.veld') ?? inp.parentElement;
  let m = veld.querySelector(':scope > .veldmelding');
  if (!fout) { inp.removeAttribute('aria-invalid'); if (m) { m.remove(); inp.removeAttribute('aria-describedby'); } return; }
  inp.setAttribute('aria-invalid', 'true');
  if (!m) { m = (inp.ownerDocument ?? document).createElement('p'); m.className = 'veldmelding'; m.id = `${inp.id}-fout`; m.setAttribute('role', 'alert'); veld.append(m); }
  m.innerHTML = `${ICOON.let}<span>${esc(fout.tekst)}${fout.sub ? `<small>${esc(fout.sub)}</small>` : ''}</span>`;
  inp.setAttribute('aria-describedby', m.id);
}
/** de melding voor een maat buiten [min, max]; reden = { min, max } met de uitleg per kant; eenheid standaard mm */
export function grensFout(v, [min, max], reden = {}, eenheid = 'mm') {
  // maten zonder duizendtal-punt, zoals op de tekeningen (1100 mm)
  const g = (x) => String(Math.round(x));
  if (v === '' || v == null || !Number.isFinite(Number(v))) return { tekst: 'Vul een maat in.' };
  if (Number(v) < min) return { tekst: `Min. ${g(min)} ${eenheid}${reden.min ? `: ${reden.min}` : ''}.`, sub: reden.sub };
  if (Number(v) > max) return { tekst: `Max. ${g(max)} ${eenheid}${reden.max ? `: ${reden.max}` : ''}.`, sub: reden.sub };
  return null;
}
