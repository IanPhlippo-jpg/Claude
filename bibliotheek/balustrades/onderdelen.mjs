// Onderdelen van een balustrade: de stalen profielen (met doorsnede, gewicht, I en W voor de berekening), de
// kooponderdelen (glas, U-profiel, klemmen, ankers, kappen) met artikel, prijs en bron, en de vier soorten met hun
// stijlen. Prijzen excl. btw, opgezocht op 2026-11-13; 'SCHATTING' = geen publieke prijs, vraag een offerte.
// Gewone gegevens, werkt in Node en in de browser.
import { RAL, RAL_BRON, METALLIC, AFWERKINGEN } from '../taatsdeuren/opties.mjs';

export { RAL, RAL_BRON, METALLIC, AFWERKINGEN };

const RHO = 7.85e-6; // kg/mm³
/** doorsnede: A (mm²), I (mm⁴, buiging dwars op de balustrade), W (mm³), omtrek (mm), kg/m */
// Iv, Wv = traagheids- en weerstandsmoment voor een last in de richting b (verticaal bij een liggende regel of handregel);
// Wpl = plastisch weerstandsmoment voor een last in de richting h (de puntlast op een spijl of staaf)
function koker(b, h, t) { const A = b * h - (b - 2 * t) * (h - 2 * t), I = (b * h ** 3 - (b - 2 * t) * (h - 2 * t) ** 3) / 12, Iv = (h * b ** 3 - (h - 2 * t) * (b - 2 * t) ** 3) / 12; return { vorm: 'koker', b, h, t, A, I, W: I / (h / 2), Iv, Wv: Iv / (b / 2), omtrek: 2 * (b + h), kgm: A * RHO * 1000 }; }
function buis(D, t) { const d = D - 2 * t, A = (Math.PI / 4) * (D ** 2 - d ** 2), I = (Math.PI / 64) * (D ** 4 - d ** 4); return { vorm: 'buis', b: D, h: D, t, A, I, W: I / (D / 2), Iv: I, Wv: I / (D / 2), Wpl: (D ** 3 - d ** 3) / 6, omtrek: Math.PI * D, kgm: A * RHO * 1000 }; }
function rond(d) { const A = (Math.PI / 4) * d * d, I = (Math.PI / 64) * d ** 4; return { vorm: 'rond', b: d, h: d, A, I, W: I / (d / 2), Iv: I, Wv: I / (d / 2), Wpl: d ** 3 / 6, omtrek: Math.PI * d, kgm: A * RHO * 1000 }; }
function vol(b, h, vorm = 'plat') { const A = b * h, I = (b * h ** 3) / 12, Iv = (h * b ** 3) / 12; return { vorm, b, h, A, I, W: I / (h / 2), Iv, Wv: Iv / (b / 2), Wpl: (b * h * h) / 4, omtrek: 2 * (b + h), kgm: A * RHO * 1000 }; }

const GH = 'SCHATTING groothandel: € 1,45-1,75/kg (Opdenvelde, rondstaal 01/2024) + prijsstijging; winkel metaalshopper.nl € 4-7/kg';
/**
 * stalen profielen (S235JR, zwart, staven van 6 m). h = maat dwars op de balustrade (in de richting van de last), b = de
 * andere maat (langs de lijn bij een staander, verticaal bij een regel). I en W gelden voor buiging door een last dwars op de
 * balustrade. Prijs: per kg (instelbare staalprijs); norm = maatnorm.
 */
export const PROFIEL = {
  koker40x40x3: { naam: 'koker 40x40x3', norm: 'EN 10219-2', ...koker(40, 40, 3) },
  koker40x40x4: { naam: 'koker 40x40x4', norm: 'EN 10219-2', ...koker(40, 40, 4) },
  koker50x50x3: { naam: 'koker 50x50x3', norm: 'EN 10219-2', ...koker(50, 50, 3) },
  koker50x50x4: { naam: 'koker 50x50x4', norm: 'EN 10219-2', ...koker(50, 50, 4) },
  koker60x60x4: { naam: 'koker 60x60x4', norm: 'EN 10219-2', ...koker(60, 60, 4) },
  koker80x80x5: { naam: 'koker 80x80x5', norm: 'EN 10219-2', ...koker(80, 80, 5) },
  koker40x20x2: { naam: 'koker 40x20x2', norm: 'EN 10219-2', ...koker(20, 40, 2) },
  koker50x30x3: { naam: 'koker 50x30x3 (handregel, liggend)', norm: 'EN 10219-2', ...koker(30, 50, 3) },
  plat40x8: { naam: 'platstaal 40x8', norm: 'EN 10058', ...vol(8, 40) },
  plat50x8: { naam: 'platstaal 50x8', norm: 'EN 10058', ...vol(8, 50) },
  plat50x12: { naam: 'platstaal 50x12', norm: 'EN 10058', ...vol(12, 50) },
  plat60x12: { naam: 'platstaal 60x12', norm: 'EN 10058', ...vol(12, 60) },
  plat3: { naam: 'plaat 3 mm', norm: 'EN 10029', vorm: 'plaat', t: 3, kgm2: 23.55 },
  buis42: { naam: 'buis Ø42,4x2,6', norm: 'EN 10219-2', ...buis(42.4, 2.6) },
  buis48: { naam: 'buis Ø48,3x2,6', norm: 'EN 10219-2', ...buis(48.3, 2.6) },
  plat40x8z: { naam: 'platstaal 40x8 (zadel onder de houten leuning)', norm: 'EN 10058', ...vol(8, 40) },
  // eiken leuning 70 x 27 (liggend) op een stalen zadel; sterkte en stijfheid als D30 (EN 338): fm,k 30 · kmod 0,9 / γM 1,3
  eik70x27: { naam: 'eiken leuning 70x27, geschuurd (op het zadel geschroefd)', norm: 'EN 338 D30 (AANNAME)', koop: true, hout: true, mat: 'eik (binnen)', staaf: 2700, eurM: 28.46, ...vol(27, 70), kgm: 0.07 * 0.027 * 700, fy: 20.8, E: 11000,
    bron: 'brico.be trapleuning eiken onbehandeld 27x70 mm 270 cm (art. 5190463): € 92,99 = € 34,44/m, AANNAME incl. btw → € 28,46/m excl.; hornbach.nl eiken 27x70 100 cm € 25,95 incl. btw. Sterkte AANNAME D30 (EN 338): fm,d = 0,9 · 30 / 1,3 = 20,8 N/mm², E = 11 000 N/mm²' },
  rond12: { naam: 'rond Ø12', norm: 'EN 10060', ...rond(12) },
  rond14: { naam: 'rond Ø14', norm: 'EN 10060', ...rond(14) },
  rond16: { naam: 'rond Ø16', norm: 'EN 10060', ...rond(16) },
  vkt12: { naam: 'vierkant 12', norm: 'EN 10059', ...vol(12, 12, 'vkt') },
  vkt14: { naam: 'vierkant 14', norm: 'EN 10059', ...vol(14, 14, 'vkt') },
  inox48: { naam: 'inox buis Ø48,3x2,6 (1.4301, geslepen K320)', norm: 'EN 10296-2', koop: true, eurM: 32.5, ...buis(48.3, 2.6), fy: 230, E: 200000, bron: 'SCHATTING: Ø42,4x2 geslepen € 20,92/m (metallshopper.de) naar gewicht' },
  inox42: { naam: 'inox buis Ø42,4x2 (1.4301, geslepen K320)', norm: 'EN 10296-2', koop: true, eurM: 20.92, ...buis(42.4, 2), fy: 230, E: 200000, bron: 'metallshopper.de, Ø42,4x2 geslepen € 20,92/m excl. btw (13/11/2026); metaalshopper.nl € 37,98/m' },
};
/**
 * kleinste buigstraal (mm, op het hart = CLR) bij koud buigen, per profiel en per vlak: 'zacht' = de makkelijke as (een
 * liggend profiel in het verticale vlak), 'hard' = op kant. 'krul' = warm gesmeed met een krulmal (alleen platstaal).
 */
const BS = 'Biegetechnik Sachsen, buigtabel met doorn (cdn.techpilot.com/.../biegerei_03-20.pdf)', BR = 'Biegetechnik Sachsen, tabel rolbuigen S235JR (cdn.techpilot.com/.../rundformen_tab_12-20.pdf)';
export const BUIG = {
  buis42: { zacht: 140, hard: 140, bron: `REMS buigsegmenten Ø42,4 zonder doorn: R 140 op de neutrale as (rems.de, DVGW VP 392); met doorn R 100 (${BS})` },
  buis48: { zacht: 150, hard: 150, bron: `${BS}: Ø48,3 met doorn R 120-150; zonder doorn vuistregel ≥ 3 · D = 145 (heimwerker.de, Ermeto)` },
  inox42: { zacht: 140, hard: 140, bron: `AANNAME zoals buis Ø42,4 (${BS}: RVS altijd gegloeid, zelfde gereedschap); REMS R 140` },
  inox48: { zacht: 150, hard: 150, bron: `AANNAME zoals buis Ø48,3 (${BS})` },
  koker50x30x3: { zacht: 145, hard: 145, bron: `${BS}: kokers tot 50x50x4 met doorn R 145, als flens of als reif (beide assen)` },
  koker40x20x2: { zacht: 80, hard: 80, bron: `${BS}: kokers tot 40x40x3 met doorn R 80` },
  plat50x8: { zacht: 150, hard: 200, krul: 24, bron: `${BR}: platstaal 50x10 plat gebogen R 150, 40x8 op kant R 165 (50x8 op kant AANNAME R 200); krul warm gesmeed AANNAME R ≥ 3 · t = 24` },
  plat40x8z: { zacht: 150, hard: 200, bron: `${BR} (zoals 50x8, AANNAME)` },
  rond16: { zacht: 30, hard: 30, bron: `${BS}: rond tot Ø22 met doorn R 30` },
  eik70x27: { zacht: null, hard: null, bron: 'geen norm gevonden: gelamineerd eik buigen vraagt ± 20-25 x de lameldikte (woodworker.de, forum); hier niet gebogen, alleen in verstek' },
};
/** klemlengte voor de buigmachine: aan elke kant van een gebogen stuk 100 mm extra, na het buigen afgezaagd (AANNAME) */
export const BUIGTOESLAG = { v: 100, bron: 'AANNAME: de buigmachine klemt het stuk; aan beide kanten 100 mm extra lengte, na het buigen afzagen' };
export const STAALPRIJS = { v: 2.2, bron: GH };
/** inox buiten: 1.4404 (316) in plaats van 1.4301 (304) tegen vliegroest aan zee of bij een zwembad; meerprijs SCHATTING */
export const INOX316 = { meer: 0.25, bron: 'SCHATTING + 25 % voor 1.4404 (316) tegenover 1.4301 (304), naar de prijsverhouding bij rvsland.nl en metallshopper.de' };
export const STAAFLENGTE_M = 6;

/**
 * glasopbouw (gelaagd veiligheidsglas, alle bladen thermisch gehard): dikte, bladen, folie, kg/m², prijs/m².
 * Webshop: glashandelonline.com (gehard gelaagd, vanaf-prijs, incl. btw / 1,21). Werkprijs = handelsprijs (SCHATTING:
 * werkspot.nl € 140-220/m² voor maatwerk), instelbaar.
 */
const GO = 'glashandelonline.com/veiligheidsglas/gehard-gelaagd-glas (vanaf-prijs, incl. btw / 1,21)';
export const GLASOPBOUW = {
  '55.2': { naam: '55.2 gehard-gelaagd (10,76 mm)', blad: 5, n: 2, folie: 0.76, dikte: 10.76, kgm2: 25.4, prijs: 140, webshop: 168.26, bron: `${GO}: € 168,26/m²; handelsprijs SCHATTING € 140` },
  '66.2': { naam: '66.2 gehard-gelaagd (12,76 mm)', blad: 6, n: 2, folie: 0.76, dikte: 12.76, kgm2: 30.4, prijs: 158, webshop: 191.32, bron: `${GO}: € 191,32/m²; handelsprijs SCHATTING € 158` },
  '88.4': { naam: '88.4 gehard-gelaagd (17,52 mm)', blad: 8, n: 2, folie: 1.52, dikte: 17.52, kgm2: 41.6, prijs: 190, webshop: 238.35, bron: `${GO}: € 238,35/m²; handelsprijs SCHATTING € 190` },
  '1010.4': { naam: '1010.4 gehard-gelaagd (21,52 mm)', blad: 10, n: 2, folie: 1.52, dikte: 21.52, kgm2: 51.6, prijs: 236, webshop: 295.12, bron: `${GO}: € 295,12/m²; handelsprijs SCHATTING € 236` },
};
export const GLASKANT = { v: 0, bron: 'AANNAME: gehard glas wordt altijd met geslepen kanten geleverd (in de m²-prijs); los slijpen € 7,75/m (glashandelonline.com)' };
/** tint van het glas: meerprijs (deel van de glasprijs) en de kleur in 3D */
export const GLASTINT = {
  helder: { naam: 'Helder', meer: 0, tint: '#dfeef1', dekking: 0.14, bron: '' },
  extrahelder: { naam: 'Extra helder', meer: 0.35, tint: '#f1f8f8', dekking: 0.08, bron: 'SCHATTING + 35 % (verhouding gehard extra helder / helder bij glasopmaat.be)' },
  grijs: { naam: 'Grijs (fumé)', meer: 0.45, tint: '#5d6366', dekking: 0.45, bron: 'SCHATTING + 45 % (gekleurde folie of getint glas)' },
  mat: { naam: 'Mat (satijn)', meer: 0.25, tint: '#eef2f2', dekking: 0.74, bron: 'SCHATTING + 25 % (matte PVB-folie)' },
};

const RVL = 'rvsland.nl (incl. btw / 1,21, 13/11/2026)';
/** kooponderdelen: artikel, prijs per eenheid, bron */
export const KOOP = {
  // ---- Q-railing Easy Glass Smart (aluminium U-bodemprofiel, geklemd glas 12-21,52 mm)
  qrTop: { naam: 'Q-railing Easy Glass Smart vloerprofiel topmontage MOD 8210, 2500 mm, alu geanodiseerd', artikel: '168210-025-00-18', eenheid: 'st (2,5 m)', lengte: 2500, prijs: 313.19, winkel: 'rvs-products.nl', bron: 'rvs-products.nl Easy Glass Smart MOD 8210 2500 mm: € 313,19-399,18 excl. btw (13/11/2026)' },
  qrZij: { naam: 'Q-railing Easy Glass Smart vloerprofiel zijmontage (Y) MOD 8240, 2500 mm, alu geanodiseerd', artikel: 'MOD 8240 2500', eenheid: 'st (2,5 m)', lengte: 2500, prijs: 528.88, winkel: 'rvs-products.nl', bron: 'rvs-products.nl/p/.../easy-glass-smart-vloerprofiel-zijmontage-2500-mm-model-8240: € 528,88 excl. btw' },
  qrRubber: { naam: 'Q-railing rubberset Easy Glass Smart MOD 8200 (per profiel van 2,5 m)', artikel: 'MOD 8200', eenheid: 'set', prijs: 65.76, winkel: 'rvsland.nl', bron: `${RVL}: vanaf € 65,76; AANNAME: één set per profiel van 2,5 m` },
  qrEindkap: { naam: 'Q-railing eindkap Easy Glass Smart MOD 8212', artikel: 'MOD 8212', eenheid: 'st', prijs: 37.21, winkel: 'rvsland.nl', bron: `${RVL}: € 37,21 (zwart € 43,64)` },
  qrHoek: { naam: 'Q-railing hoekstuk 90° Easy Glass Smart MOD 8211', artikel: 'MOD 8211', eenheid: 'st', prijs: 144.64, winkel: 'rvsland.nl', bron: `${RVL}: € 144,64` },
  qrDrain: { naam: 'Q-railing drainageprofiel MOD 8217 (buiten, per 2,5 m)', artikel: 'MOD 8217', eenheid: 'st', prijs: 26.57, winkel: 'rvsland.nl', bron: `${RVL}: € 26,57` },
  qrHandregel: { naam: 'Q-railing U-handregel (glasframebuis) Ø42,4x1,5 inox MOD 6920, op maat', artikel: '136920-042-50-12', eenheid: 'm', prijs: 39.24, winkel: 'rvsland.nl', bron: `${RVL}: € 39,24; AANNAME per meter (lengte op maat tot 5 m)` },
  qrHandRubber: { naam: 'Q-railing glasrubber voor de U-handregel MOD 5124 (8-21,52 mm), rol 5 m', artikel: 'MOD 5124', eenheid: 'rol 5 m', lengte: 5000, prijs: 54.29, winkel: 'rvsland.nl', bron: `${RVL}: vanaf € 54,29; AANNAME rol van 5 m` },
  qrHandKap: { naam: 'Q-railing eindkap handregel Ø42,4 MOD 6732', artikel: 'MOD 6732', eenheid: 'st', prijs: 11.43, winkel: 'rvsland.nl', bron: `${RVL}: € 11,43` },
  qrHandHoek: { naam: 'Q-railing verbinder/hoek handregel Ø42,4 MOD 6790', artikel: 'MOD 6790', eenheid: 'st', prijs: 15.0, winkel: 'rvsland.nl', bron: `${RVL}: € 15,00` },
  // ---- glas met staanders
  // MOD 2100 is volgens q-railing.com maar voor glas 6-10 mm: 55.2 (10,76) en 66.2 (12,76) vragen de MOD 2500 (6-12,76 mm)
  klemVlak: { naam: 'Q-railing glasklem MOD 2500 vlak (koker), RVS 316, glas 6-12,76 mm', artikel: 'MOD 2500 vlak', eenheid: 'st', prijs: 15.5, winkel: 'rvsland.nl', bron: 'q-railing.com/en/shop/products/142500-000-12: MOD 2500 "D shape", glas 6-12,76 mm, vlak / Ø42,4 / Ø48,3; prijs SCHATTING € 15,50 (MOD 2100 kost € 11,14 bij rvsland.nl)' },
  klemRond: { naam: 'Q-railing glasklem MOD 2500 Ø48,3, RVS 316, glas 6-12,76 mm', artikel: 'MOD 2500 Ø48,3', eenheid: 'st', prijs: 15.5, winkel: 'rvsland.nl', bron: 'q-railing.com/en/shop/products/142500-000-12 (Ø48,3); prijs SCHATTING € 15,50' },
  borgpen: { naam: 'Q-railing borgpen MOD 5015 voor glasklem MOD 2500/2600, Ø8, RVS 316', artikel: 'MOD 5015', eenheid: 'st', prijs: 3.5, winkel: 'rvsland.nl', bron: 'q-railing.com/en/shop/products/205015-22: security pin MOD 5015 "for MOD 2500/2600"; prijs SCHATTING € 3,50; AANNAME: het glas krijgt per klem een gat volgens de montagehandleiding (vóór het harden boren)' },
  klinkmoer: { naam: 'Blindklinkmoer M8 RVS, platte kraag (voor de glasklem in de koker)', artikel: 'DIN EN ISO 15983 / M8', eenheid: 'st', prijs: 0.35, winkel: 'groothandel', bron: 'SCHATTING € 0,35/st (doos 100)' },
  bout8: { naam: 'Inbusbout M8x16 RVS A2 (ISO 7380, bolkop)', artikel: 'ISO 7380 M8x16 A2', eenheid: 'st', prijs: 0.25, winkel: 'groothandel', bron: 'SCHATTING' },
  handregeldrager: { naam: 'Handregeldrager voor Ø42,4, RVS, vlak voetje (op de koker gelast of geschroefd)', artikel: 'Q-railing MOD 0560 of gelijkwaardig', eenheid: 'st', prijs: 12, winkel: 'rvsland.nl', bron: 'SCHATTING € 12/st' },
  rozet: { naam: 'Afdekrozet Ø48,3 RVS 316 (voetplaatkap)', artikel: 'Umakov A14/0512-048', eenheid: 'st', prijs: 2.6, winkel: 'umakovshop.com', bron: 'umakovshop.com Ø42,4 € 2,29 excl. btw; Ø48,3 SCHATTING € 2,60' },
  inoxEindkap: { naam: 'Eindkap Ø42,4 RVS (handregel)', artikel: 'Q-railing MOD 6732', eenheid: 'st', prijs: 11.43, winkel: 'rvsland.nl', bron: `${RVL}: € 11,43` },
  // ---- ankers
  fisv: { naam: 'Injectiemortel fischer FIS V Plus 360 S', artikel: 'fischer 558752', eenheid: 'koker 360 ml', prijs: 18.51, winkel: 'klium.be', perKoker: 20, bron: 'klium.be fischer 558752: € 18,51 excl. btw; AANNAME ± 20 gaten Ø14 x 110 per koker' },
  fisa10: { naam: 'Ankerstang fischer FIS A M10x130, 5.8 verzinkt (moer + ring)', artikel: 'fischer FIS A M10x130', eenheid: 'st', prijs: 1.9, winkel: 'galaxus.be', bron: 'SCHATTING (M12x160 € 2,3-2,7 bij galaxus.be / sfs.ch)' },
  fisa12: { naam: 'Ankerstang fischer FIS A M12x160, 5.8 verzinkt (moer + ring)', artikel: 'fischer FIS A M12x160', eenheid: 'st', prijs: 2.5, winkel: 'galaxus.be', bron: 'galaxus.be / sfs.ch (CHF 270,50 per 100): ± € 2,3-2,7' },
  fisa12a4: { naam: 'Ankerstang fischer FIS A M12x160 A4 (RVS 316, buiten)', artikel: 'fischer FIS A M12x160 A4', eenheid: 'st', prijs: 5.8, winkel: 'galaxus.be', bron: 'SCHATTING € 5,80' },
  fisa10a4: { naam: 'Ankerstang fischer FIS A M10x130 A4 (RVS 316, buiten)', artikel: 'fischer FIS A M10x130 A4', eenheid: 'st', prijs: 4.4, winkel: 'galaxus.be', bron: 'SCHATTING € 4,40 (verhouding M10/M12 zoals verzinkt)' },
  fish16: { naam: 'Zeefhuls fischer FIS H 16x85 K (holle welfsel, metselwerk)', artikel: 'fischer FIS H 16x85 K', eenheid: 'st', prijs: 0.9, winkel: 'galaxus.be', bron: 'SCHATTING € 0,90' },
  bout12: { naam: 'Bout M12x50 8.8 verzinkt (ISO 4017) + moer + 2 ringen (op een stalen ligger)', artikel: 'ISO 4017 M12x50 8.8', eenheid: 'st', prijs: 0.9, winkel: 'groothandel', bron: 'SCHATTING € 0,90' },
  bout12a4: { naam: 'Bout M12x50 A4-80 + moer + 2 ringen (buiten, op een stalen ligger)', artikel: 'ISO 4017 M12x50 A4-80', eenheid: 'st', prijs: 2.6, winkel: 'groothandel', bron: 'SCHATTING € 2,60' },
  houtbout: { naam: 'Doorgaande bout M12 8.8 + contraplaat 60x60x6 (houten balk), laten rekenen', artikel: 'M12 8.8 + contraplaat', eenheid: 'st', prijs: 2.5, winkel: 'groothandel', bron: 'SCHATTING € 2,50; AANNAME tot een ingenieur het hout rekent (EN 1995-1-1)' },
  werfnaad: { naam: 'Werfverbinding: geboute lip 40x5 in de regels en insteekmof in de handregel, 2 x M8 RVS per naad', artikel: 'eigen maak + ISO 7380 M8 A2', eenheid: 'naad', prijs: 6, winkel: 'groothandel', bron: 'SCHATTING € 6 per naad (bouten en het stuk staal)' },
  faz10: { naam: 'Keilbout fischer FAZ II 10/10 (M10, hef 60), verzinkt', artikel: 'fischer FAZ II 10/10', eenheid: 'st', prijs: 3.59, winkel: 'gamma.be', bron: 'gamma.be € 8,69 per 2 incl. btw (/ 1,21); doos 50 FAZ II Plus 10/10 K € 1,26/st (galaxus)' },
  faz12: { naam: 'Keilbout fischer FAZ II 12/20 (M12, hef 70), verzinkt', artikel: 'fischer FAZ II 12/20', eenheid: 'st', prijs: 4.9, winkel: 'gamma.be', bron: 'SCHATTING € 4,90' },
  faz12a4: { naam: 'Keilbout fischer FAZ II 12/20 A4 (RVS, buiten)', artikel: 'fischer FAZ II 12/20 A4', eenheid: 'st', prijs: 9.0, winkel: 'galaxus.be', bron: 'SCHATTING € 9,00' },
  faz10a4: { naam: 'Keilbout fischer FAZ II 10/10 A4 (RVS, buiten)', artikel: 'fischer FAZ II 10/10 A4', eenheid: 'st', prijs: 6.5, winkel: 'galaxus.be', bron: 'SCHATTING € 6,50' },
  // ---- uiteinden, hoeken en overgang (opgezocht 2026-11-28)
  bolkap40: { naam: 'Smeedkap staal 40x40 met bolle kop, om te lassen (onbehandeld)', artikel: 'mycamas Schmiedekappe 40x40 Typ Cas', eenheid: 'st', prijs: 4.03, winkel: 'mycamas.de', bron: 'mycamas.de Schmiedekappe 40 x 40 Typ Cas staal: € 4,79 incl. 19 % MwSt → € 4,03' },
  bolkap50: { naam: 'Smeedkap staal 50x50 met bolle kop, om te lassen', artikel: 'smeedkap 50x50 bol', eenheid: 'st', prijs: 5.2, winkel: 'mycamas.de', bron: 'SCHATTING naar de 40x40 (mycamas.de € 4,03 excl.) x 1,3' },
  bolkap60: { naam: 'Smeedkap staal 60x60 met bolle kop, om te lassen', artikel: 'smeedkap 60x60 bol', eenheid: 'st', prijs: 6.4, winkel: 'mycamas.de', bron: 'SCHATTING naar de 40x40 x 1,6' },
  bolkap80: { naam: 'Smeedkap staal 80x80 met bolle kop, om te lassen', artikel: 'smeedkap 80x80 bol', eenheid: 'st', prijs: 8.9, winkel: 'mycamas.de', bron: 'SCHATTING naar de 40x40 x 2,2' },
  inoxBolkap: { naam: 'RVS halfronde eindkap Ø48,3 (bolle paalkap, inslaan)', artikel: 'metaalshopper RVS halfronde eindkap', eenheid: 'st', prijs: 6.6, winkel: 'metaalshopper.nl', bron: 'metaalshopper.nl RVS halfronde eindkap Ø42,4 € 7,00 (AANNAME incl. btw); Ø48,3 SCHATTING € 6,60 excl.' },
  inoxVlakkap: { naam: 'RVS vlakke afdekkap Ø48,3 om te lassen, K320', artikel: 'RVS vlakke kap Ø48,3', eenheid: 'st', prijs: 3.3, winkel: 'edelstahl-handel.com', bron: 'edelstahl-handel.com afdekkap 40x40 V2A om te lassen € 1,89 incl. MwSt; Ø48,3 SCHATTING € 3,30 excl.' },
  leuningdrager: { naam: 'Leuningdrager muur voor ronde leuning Ø42,4 (gecoat), met muurplaatje', artikel: 'metaalshopper leuningdrager Ø42,4', eenheid: 'st', prijs: 18.14, winkel: 'metaalshopper.nl', bron: 'metaalshopper.nl/leuningdragers: € 21,95 incl. btw = € 18,14 excl.' },
  houtschroef: { naam: 'RVS houtschroef 5x50 met ring (eiken leuning op het zadel, om de 300 mm)', artikel: 'RVS A2 5x50 TX', eenheid: 'st', prijs: 0.15, winkel: 'groothandel', bron: 'SCHATTING € 0,15/st (doos 200)' },
  vulplaat: { naam: 'Uitvulplaatjes kunststof (set 1-2-3-5 mm) onder de voetplaat', artikel: 'stelplaatjes', eenheid: 'set', prijs: 0.8, winkel: 'groothandel', bron: 'SCHATTING' },
};

/**
 * ankers: rekenwaarde trek N_Rd (kN) in gescheurd beton C20/25. FAZ II: N_perm uit de fischer-tabel (ETA-05/0069, γL
 * = 1,4 inbegrepen) x 1,4. FIS V + FIS A: AANNAME (ETA-02/0024 nakijken in fischer FIXPERIENCE). gat = boorgat in
 * beton, plaatgat = gat in de voetplaat (ISO 273 / ETA).
 */
export const ANKER = {
  keil10: { naam: 'keilbout fischer FAZ II 10/10', koop: 'faz10', koopA4: 'faz10a4', d: 10, hef: 60, gat: 10, diep: 75, plaatgat: 12, NRd: 8.7, VRd: 9.8, bron: 'fischer FAZ II-lasttabel (ETA-05/0069): N_perm 6,2 kN gescheurd, M10 hef 60 → N_Rd ≈ 6,2 x 1,4 = 8,7 kN' },
  keil12: { naam: 'keilbout fischer FAZ II 12/20', koop: 'faz12', koopA4: 'faz12a4', d: 12, hef: 70, gat: 12, diep: 90, plaatgat: 14, NRd: 13.3, VRd: 14.0, bron: 'fischer FAZ II-lasttabel (ETA-05/0069): N_perm 9,5 kN gescheurd, M12 hef 70 → N_Rd ≈ 13,3 kN' },
  chem10: { naam: 'fischer FIS V Plus + FIS A M10x130', koop: 'fisa10', koopA4: 'fisa10a4', mortel: true, d: 10, hef: 90, gat: 12, diep: 90, plaatgat: 12, NRd: 9.0, VRd: 8.5, bron: 'AANNAME N_Rd 9 kN (M10, hef 90, gescheurd C20/25), na te kijken in ETA-02/0024' },
  chem12: { naam: 'fischer FIS V Plus + FIS A M12x160', koop: 'fisa12', koopA4: 'fisa12a4', mortel: true, d: 12, hef: 110, gat: 14, diep: 110, plaatgat: 14, NRd: 14.0, VRd: 12.5, bron: 'AANNAME N_Rd 14 kN (M12, hef 110, gescheurd C20/25), na te kijken in ETA-02/0024' },
  zeef12: { naam: 'fischer FIS V Plus + zeefhuls FIS H 16x85 + FIS A M12', koop: 'fisa12', koopA4: 'fisa12a4', huls: 'fish16', mortel: true, d: 12, hef: 85, gat: 16, diep: 90, plaatgat: 14, NRd: null, VRd: null, bron: 'geen rekenwaarde in de configurator: holle welfsel of metselwerk hangt af van de steen of de welfsel; vraag de waarde aan fischer (FIXPERIENCE) en de fabrikant van de welfsels' },
  bout12: { naam: 'bout M12 8.8 door de flens van de stalen ligger', koop: 'bout12', koopA4: 'bout12a4', d: 12, hef: 0, gat: 13, diep: 0, plaatgat: 14, NRd: 48.6, VRd: 32.4, bron: 'EN 1993-1-8 tabel 3.4: Ft,Rd = 0,9 · fub · As / γM2 = 0,9 · 800 · 84,3 / 1,25 = 48,6 kN; Fv,Rd = 0,6 · 800 · 84,3 / 1,25 = 32,4 kN; de ligger zelf (flens, torsie) is niet gerekend' },
  hout12: { naam: 'doorgaande bout M12 met contraplaat in de houten balk', koop: 'houtbout', koopA4: 'houtbout', d: 12, hef: 0, gat: 13, diep: 0, plaatgat: 14, NRd: null, VRd: null, bron: 'niet gerekend: hout volgens EN 1995-1-1 (stuik onder de contraplaat, splijten, balk op torsie) door een ingenieur laten rekenen' },
};
/** de ondergrond (draagvloer) en wat hij betekent voor de verankering */
export const ONDERGROND = {
  beton: { naam: 'Volle betonplaat', anker: null, bron: 'ankerwaarden in gescheurd beton C20/25 (zie ANKER)' },
  welfsel: { naam: 'Holle welfsels met druklaag', anker: 'zeef12', bron: 'holle vloerplaat: injectie met zeefhuls, nooit de betonwaarde; niet in de ribben boren; zijmontage in een welfselrand kan niet' },
  hout: { naam: 'Houten roostering', anker: 'hout12', bron: 'doorgaande bouten met contraplaat; hout niet gerekend (EN 1995-1-1)' },
  staal: { naam: 'Stalen ligger', anker: 'bout12', bron: 'bouten M12 8.8 door de flens; de ligger zelf nakijken' },
  metselwerk: { naam: 'Metselwerk', anker: 'zeef12', bron: 'injectie met zeefhuls; geen rekenwaarde zonder de steen te kennen' },
};
/** randafstand van de voorste ankers tot de vloerrand (bovenop de vloer) */
export const RANDAFSTAND = { c: 100, bron: 'AANNAME c ≥ 100 mm van de voorste ankers tot de vloerrand (± 1,4 hef bij de keilbout, ± 0,9 hef chemisch; ETA nakijken); het staanderhart staat zo op c + e van de rand' };
/** randafstand: een anker dicht bij de vloerrand draagt minder (AANNAME) */
export const RAND = { boven: 0.75, zij: 0.6, bron: 'AANNAME: reductie voor randafstand (boven: ± 100 mm van de vloerrand; zij: ± 60 mm onder de vloerpas). Reken het echte anker na met fischer FIXPERIENCE' };

/** de vier soorten met hun stijlen */
export const SOORTEN = {
  spijlen: {
    naam: 'Staal met verticale spijlen', kort: 'Spijlen', kleur: '#c2410c',
    uitleg: 'Staanders op een voetplaat of tegen de vloerrand, een handregel en een onderregel; daartussen verticale spijlen, alles gelast en gepoedercoat.',
    staanders: ['koker40x40x3', 'koker40x40x4', 'koker50x50x3', 'koker50x50x4', 'koker60x60x4', 'koker80x80x5'], maxAfstand: 1600, minAfstand: 600,
    handregels: ['plat', 'rond', 'koker', 'rond48', 'inox', 'hout'],
    stijlen: [
      { id: 'S1', naam: 'Ronde spijl Ø14', spijl: 'rond14', handregel: 'plat', uitleg: 'klassiek en licht: ronde spijlen Ø14, platte handregel 50x8 (Ø12 haalt de puntlast van 0,5 kN op de vulling niet)' },
      { id: 'S2', naam: 'Ronde spijl Ø16, ronde handregel', spijl: 'rond16', handregel: 'rond', uitleg: 'steviger spijl Ø16 met een ronde handregel Ø42,4 die goed in de hand ligt' },
      { id: 'S3', naam: 'Vierkante spijl 12', spijl: 'vkt12', handregel: 'plat', uitleg: 'strak: vierkant 12 met een platte handregel' },
      { id: 'S4', naam: 'Platte spijl 40x8 (lamellen)', spijl: 'plat40x8', handregel: 'plat', uitleg: 'lamellen 40x8 dwars op de balustrade: van opzij gezien bijna dicht' },
      { id: 'S5', naam: 'Industrieel, vierkant 14 dicht', spijl: 'vkt14', gat: 70, handregel: 'plat', uitleg: 'vierkant 14 met een kleine tussenruimte: zwaar en industrieel' },
    ],
  },
  staven: {
    naam: 'Staal horizontaal of plaat', kort: 'Horizontaal / plaat', kleur: '#9a3412',
    uitleg: 'Staanders met horizontale staven of een vlakke, geperforeerde of lasergesneden plaat ertussen. Horizontale staven zijn beklimbaar: in een woning komt onderaan een dichte plint tot 450 mm.',
    staanders: ['koker40x40x3', 'koker40x40x4', 'koker50x50x3', 'koker50x50x4', 'koker60x60x4', 'koker80x80x5'], maxAfstand: 1600, minAfstand: 600,
    handregels: ['plat', 'rond', 'koker', 'rond48', 'inox', 'hout'],
    stijlen: [
      { id: 'H1', naam: 'Horizontale staven Ø16', vulling: 'staven', staaf: 'rond16', handregel: 'rond', uitleg: 'ronde staven Ø16; onderaan een plint (plaat 3 mm) tot 450 mm, zodat een kind er niet op klimt' },
      { id: 'H2', naam: 'Platte staven 50x8', vulling: 'staven', staaf: 'plat50x8', handregel: 'koker', uitleg: 'platte staven 50x8 liggend met een handregel koker 50x30 (de staven dragen de handregel niet); onderaan de plint tot 450 mm' },
      { id: 'H3', naam: 'Vlakke plaat', vulling: 'plaat', patroon: 'vlak', handregel: 'plat', uitleg: 'een dichte plaat tussen de staanders (3 mm binnen, 4 mm buiten): privacy op een terras' },
      { id: 'H4', naam: 'Geperforeerde plaat Rv 10-15', vulling: 'plaat', patroon: 'perfo', handregel: 'plat', uitleg: 'geperforeerd (gaten Ø10 om de 15 mm): licht en niet beklimbaar' },
      { id: 'H5', naam: 'Lasergesneden lamellen', vulling: 'plaat', patroon: 'lamel', handregel: 'plat', uitleg: 'verticale sleuven 18 mm breed uit de plaat gelaserd' },
      { id: 'H6', naam: 'Lasergesneden cirkels Ø60', vulling: 'plaat', patroon: 'cirkel', handregel: 'plat', uitleg: 'een patroon van cirkels Ø60 boven een dichte plint tot 450 mm; zonder plint zijn de gaten opstapjes (niet in een woning)' },
    ],
  },
  glasstaal: {
    naam: 'Glas met staal of inox', kort: 'Glas en staanders', kleur: '#0f766e',
    uitleg: 'Gelaagd veiligheidsglas (gehard-gelaagd) met 4 glasklemmen met borgpen tussen stalen of inox staanders, met een handregel erover.',
    staanders: ['koker40x40x4', 'koker50x50x4', 'koker60x60x4', 'koker80x80x5'], staandersInox: ['inox48'], maxAfstand: 1250, minAfstand: 600,
    handregels: ['koker', 'plat', 'rond'],
    stijlen: [
      { id: 'G1', naam: 'Stalen koker, handregel koker 50x30', staander: 'staal', handregel: 'koker', uitleg: 'stalen kokers in RAL, handregel koker 50x30 erover gelast (een platte 50x8 haalt de verticale last van 1 kN niet, want het glas draagt hem niet)' },
      { id: 'G2', naam: 'Stalen koker, inox handregel', staander: 'staal', handregel: 'rond', uitleg: 'stalen kokers in RAL met een inox handregel Ø42,4 op dragers' },
      { id: 'G3', naam: 'Inox staanders Ø48,3', staander: 'inox', handregel: 'rond', uitleg: 'alles in geslepen inox: staanders Ø48,3 op een voetplaat, ronde klemmen, handregel Ø42,4' },
    ],
  },
  glasU: {
    naam: 'Glas in een U-profiel', kort: 'Glas in U-profiel', kleur: '#2563a8',
    uitleg: 'Volglas: het glas staat geklemd in een aluminium bodemprofiel (Q-railing Easy Glass Smart), zonder staanders. Met of zonder inox U-handregel.',
    staanders: [], maxAfstand: 1200, minAfstand: 300,
    handregels: ['rond', 'geen'],
    stijlen: [
      { id: 'U1', naam: 'Volglas met U-handregel', handregel: 'rond', uitleg: 'het glas in het profiel, met een inox U-handregel op de glasrand' },
      { id: 'U2', naam: 'Volglas zonder handregel', handregel: 'geen', uitleg: 'enkel glas: het strakst; alle bladen gehard en de fabrikant moet de resttrouw na breuk aantonen' },
    ],
  },
};
export const STIJL = (soort, id) => SOORTEN[soort].stijlen.find((s) => s.id === id) ?? SOORTEN[soort].stijlen[0];
export const PATROON = {
  vlak: { naam: 'vlak', open: 0, klim: 0, bron: '' },
  perfo: { naam: 'geperforeerd Rv 10-15', open: 0.4, klim: 10, gewicht: 0.6, bron: 'gaten Ø10 < 20 mm: niet beklimbaar' },
  lamel: { naam: 'verticale sleuven 18 mm', open: 0.45, klim: 0, gewicht: 0.55, bron: 'verticale openingen zijn geen opstap' },
  cirkel: { naam: 'cirkels Ø60', open: 0.3, klim: 60, gewicht: 0.7, bron: 'een gat Ø60 is een opstap (> 20 mm) in de zone 110-450' },
};
