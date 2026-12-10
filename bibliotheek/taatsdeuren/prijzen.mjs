// Prijzen en kostprijs van een taatsdeur (excl. btw). Elke prijs heeft een bron; 'schatting' = geen prijs gevonden,
// vraag een offerte. Opgezocht op 2026-11-10. Werkt in Node en in de browser.
import { lijsten, laserKg, gewicht } from './deuren.mjs';
import { stappen, UREN, telling } from './werkwijze.mjs';
import { GLAS, OPBOUW, SCHARNIEREN, RAL, METALLIC } from './opties.mjs';
import { zaagplan } from './bestel.mjs';

const MS = 'https://www.metallshopper.de/p/';
/** staven: kg/m, prijs per m, omtrek (mm, voor de coating), bron */
export const STAAF = {
  koker40x40x2: { naam: 'koker 40x40x2', kgm: 2.31, prijs: 10.13, omtrek: 160, bron: `${MS}stahlrohr-vierkant-schwarz-40x40x2-mm-736015/` },
  koker40x20x2: { naam: 'koker 40x20x2', kgm: 1.68, prijs: 7.33, omtrek: 120, bron: `${MS}stahlrohr-vierkant-schwarz-40x20x2-mm-386628/` },
  koker60x40x2: { naam: 'koker 60x40x2', kgm: 3.01, prijs: 14.41, omtrek: 200, bron: 'metallshopper.de: 60x40x2 € 14,41/m (10/11/2026); 3,01 kg/m (bauhaus.at)' },
  koker60x60x2: { naam: 'koker 60x60x2', kgm: 3.64, prijs: 17.43, omtrek: 240, bron: 'schatting: € 4,79/kg zoals koker 60x40x2' },
  koker30x20x2: { naam: 'koker 30x20x2', kgm: 1.44, prijs: 6.9, omtrek: 100, bron: 'schatting: € 4,79/kg zoals koker 60x40x2' },
  plat20x10: { naam: 'platstaal 20x10', kgm: 1.57, prijs: 8.64, omtrek: 60, bron: 'schatting: € 5,50/kg zoals platstaal 30x8 bij metallshopper.de' },
  plat30x3: { naam: 'platstaal 30x3', kgm: 0.71, prijs: 3.9, omtrek: 66, bron: 'schatting: € 5,50/kg' },
  'koker20x10x1.5': { naam: 'koker 20x10x1,5 (scherp)', kgm: 0.64, prijs: 3.84, omtrek: 60, bron: 'schatting: € 6/kg (koker 20x10x1,5: 81 mm² = 0,64 kg/m)' },
  plat15x4: { naam: 'platstaal 15x4', kgm: 0.47, prijs: 2.6, omtrek: 38, bron: 'schatting: € 5,50/kg' },
  hoek15x15x2: { naam: 'hoeklijn 15x15x2', kgm: 0.44, prijs: 2.42, omtrek: 60, bron: 'schatting: € 5,50/kg (hoeklijn 15x15x2: 0,44 kg/m)' },
  hoek15x15x3: { naam: 'hoeklijn 15x15x3', kgm: 0.64, prijs: 3.52, omtrek: 60, bron: 'schatting: € 5,50/kg (hoeklijn 15x15x3: 0,64 kg/m, EN 10056-1)' },
  rond25: { naam: 'rond Ø25', kgm: 3.85, prijs: 21.2, omtrek: 79, bron: 'schatting: € 5,50/kg' },
  // ---- koopprofielen (staven van 6 m; wand 1,5 mm). Gewicht: Feon-profiellijst 08/2020 (Jansen) en Forster-planningsdocument
  // 988320 (03/21). Prijs per m of kg is nergens publiek: schatting per kg, offerte vragen (Jansen BE: info.belgium@jansen.com;
  // Forster Belux, Duffel: info.belux@forstersystems.com). zicht x diepte = buitenmaat (sponning niet getekend), iso = isolatiezone in de diepte.
  jansen30407: { naam: 'Jansen 30.407 Z (Economy 50, vleugel)', artikel: '30.407 Z', koop: true, zicht: 50, diepte: 50, wand: 1.5, lengte: 6000, kgm: 3.45, prijs: 41.4, omtrek: 220, bron: 'gewicht: Feon-profiellijst Jansen 08/2020 (feon.fi); prijs: schatting € 12/kg, offerte via Jansen (Breda, info.belgium@jansen.com)' },
  jansen30006: { naam: 'Jansen 30.006 Z (Economy 50, roede)', artikel: '30.006 Z', koop: true, zicht: 25, diepte: 50, wand: 1.5, lengte: 6000, kgm: 2.33, prijs: 27.96, omtrek: 150, bron: 'idem (Feon 08/2020); schatting € 12/kg' },
  jansen30007: { naam: 'Jansen 30.007 Z (Economy 50, kozijn)', artikel: '30.007 Z', koop: true, zicht: 50, diepte: 50, wand: 1.5, lengte: 6000, kgm: 2.96, prijs: 35.52, omtrek: 200, bron: 'idem (Feon 08/2020); schatting € 12/kg' },
  jansen402: { naam: 'Jansen glaslat 402.120 Z (20 x 20)', artikel: '402.120 Z', koop: true, lengte: 6000, kgm: 0.8, prijs: 9.6, omtrek: 60, bron: 'Jansen stalen glaslatten 402.112-402.140 Z, 0,55-1,05 kg/m (Feon 08/2020); prijs: schatting' },
  janisol602611: { naam: 'Jansen 602.611 Z (Janisol Arte 2.0, deurkozijn 40 x 60)', artikel: '602.611 Z', koop: true, zicht: 40, diepte: 60, wand: 1.5, iso: [20, 40], lengte: 6000, kgm: 2.25, prijs: 40.5, omtrek: 200, bron: 'gewicht: Feon 08/2020; maat: Janisol Arte 2.0-catalogus K1018330 (jansen.com); prijs: schatting € 18/kg (geïsoleerd), offerte via info.belgium@jansen.com' },
  janisol603611: { naam: 'Jansen 603.611 Z (Janisol Arte 2.0, vleugel 40 x 60)', artikel: '603.611 Z', koop: true, zicht: 40, diepte: 60, wand: 1.5, iso: [20, 40], lengte: 6000, kgm: 2.25, prijs: 40.5, omtrek: 200, bron: 'idem; schatting € 18/kg' },
  janisol601615: { naam: 'Jansen 601.615 Z (Janisol Arte 2.0, T-profiel 40 x 60)', artikel: '601.615 Z', koop: true, zicht: 40, diepte: 60, wand: 1.5, iso: [20, 40], lengte: 6000, kgm: 3.02, prijs: 54.36, omtrek: 220, bron: 'idem; schatting € 18/kg' },
  janisol405022: { naam: 'Jansen glaslat 405.022 (15 x 20, met clip 450.026)', artikel: '405.022', koop: true, lengte: 6000, kgm: 0.2, prijs: 6, omtrek: 50, bron: 'gewicht 0,16-0,26 kg/m (Feon 08/2020, Janisol Arte); prijs: schatting' },
  // ---- aluminium uit de webshop van Du Pont (Darby Doors, Grobbendonk), staven van 6 m, per meter; kg/m berekend (2,7 kg/dm³)
  dupontKoker5025: { naam: 'koker 50x25x2 alu (Du Pont 0709 RH502520A)', artikel: '0709 RH502520A', koop: true, alu: true, mat: 'aluminium, geanodiseerd', zicht: 25, diepte: 50, wand: 2, lengte: 6000, kgm: 0.77, prijs: 12.27, omtrek: 150, bron: 'webshop.du-pont.be, D22 Profielen ALU, lijstprijs excl. btw (10/11/2026)' },
  dupontKoker6030: { naam: 'koker 60x30x2 alu (Du Pont 0709 RH603020A)', artikel: '0709 RH603020A', koop: true, alu: true, mat: 'aluminium, geanodiseerd', zicht: 30, diepte: 60, wand: 2, lengte: 6000, kgm: 0.93, prijs: 15.0, omtrek: 180, bron: 'webshop.du-pont.be, D22 Profielen ALU, lijstprijs excl. btw (10/11/2026)' },
  dupontL2010: { naam: 'L-profiel 20x10x2 alu (Du Pont 0709 L201020A)', artikel: '0709 L201020A', koop: true, alu: true, mat: 'aluminium, geanodiseerd', L: [20, 10, 2], lengte: 6000, kgm: 0.151, prijs: 3.56, omtrek: 60, bron: 'webshop.du-pont.be, D22 Profielen ALU, lijstprijs excl. btw (10/11/2026)' },
  // ---- profielsysteem op maat voor de aanvraag bij een extrudeur (aanvraag.mjs): wand 1,8, EN AW-6063 T6, staven van 6 m.
  // Gewicht berekend uit de wanden (2,7 kg/dm³); prijs = schatting € 9/kg gepoedercoat tot de offerte er is.
  aanvraagP1: { naam: 'P1 vleugelprofiel 30 x 45 met glasgleuf (op maat)', artikel: 'P1', koop: true, alu: true, mat: 'aluminium EN AW-6063 T6, poedercoat', zicht: 30, diepte: 45, wand: 1.8, lengte: 6000, kgm: 0.79, prijs: 7.1, omtrek: 150,
    wanden: [[0, 30, 0, 1.8], [0, 30, 43.2, 45], [0, 1.8, 1.8, 43.2], [28.2, 30, 1.8, 14.5], [28.2, 30, 30.5, 43.2], [16.2, 30, 14.5, 16.3], [16.2, 30, 28.7, 30.5], [16.2, 18, 16.3, 28.7]],
    sleuf: { z0: 16.3, z1: 28.7, diep: 12, kanten: [1] }, holte: [14.4, 41.4], bron: 'schatting: profiel op maat, prijs volgt uit de offerte (Alibaba ± € 4,25-4,60/kg ingevoerd, poedercoat apart)' },
  aanvraagP2: { naam: 'P2 roede H 30 x 45 met glasgleuf aan beide kanten (op maat)', artikel: 'P2', koop: true, alu: true, mat: 'aluminium EN AW-6063 T6, poedercoat', zicht: 30, diepte: 45, wand: 1.8, lengte: 6000, kgm: 1.01, prijs: 9.1, omtrek: 150,
    wanden: [[0, 30, 0, 1.8], [0, 30, 43.2, 45], [0, 1.8, 1.8, 14.5], [0, 1.8, 30.5, 43.2], [28.2, 30, 1.8, 14.5], [28.2, 30, 30.5, 43.2], [0, 12, 14.5, 16.3], [0, 12, 28.7, 30.5], [18, 30, 14.5, 16.3], [18, 30, 28.7, 30.5], [12, 18, 14.5, 30.5]],
    sleuf: { z0: 16.3, z1: 28.7, diep: 12, kanten: [-1, 1] }, gaten: [[15, 19.5, 3.8], [15, 25.5, 3.8]], bron: 'idem' },
  aanvraagP3: { naam: 'P3 kozijnprofiel 40 x 50 (op maat of standaardkoker)', artikel: 'P3', koop: true, alu: true, mat: 'aluminium EN AW-6063 T6, poedercoat', zicht: 40, diepte: 50, wand: 2, lengte: 6000, kgm: 0.93, prijs: 8.4, omtrek: 180,
    wanden: [[0, 40, 0, 2], [0, 40, 48, 50], [0, 2, 2, 48], [38, 40, 2, 48]], holte: [36, 46], bron: 'idem' },
  aanvraagP4: { naam: 'P4 U-glasrubber EPDM voor glas 8-8,8 mm (op maat)', artikel: 'P4', koop: true, mat: 'EPDM Shore A 70, zwart', lengte: 50000, kgm: 0.07, prijs: 1.5, omtrek: 0,
    zicht: 11, diepte: 12.4, wanden: [[0, 11, 0, 1.8], [0, 11, 10.6, 12.4], [0, 2, 1.8, 10.6]], rubber: true, bron: 'schatting: U-rubber op rol van 50 m' },
  forster531755: { naam: 'Forster 531.755 (unico, deurkozijn 90 x 70)', artikel: '531.755', koop: true, zicht: 90, diepte: 70, wand: 1.5, iso: [20, 50], lengte: 6000, kgm: 4.87, prijs: 87.66, omtrek: 320, bron: 'Forster-planningsdocument 988320 unico (03/21), p. 146-154 (forster-profile.ch); breedte uit de doorsnede afgelezen; prijs: schatting € 18/kg, offerte via Forster Belux (Duffel)' },
  forster533751: { naam: 'Forster 533.751 (unico, vleugel 65 x 70)', artikel: '533.751', koop: true, zicht: 65, diepte: 70, wand: 1.5, iso: [20, 50], lengte: 6000, kgm: 3.95, prijs: 71.1, omtrek: 270, bron: 'idem; schatting € 18/kg' },
  forster531722: { naam: 'Forster 531.722 (unico, T-profiel 60 x 70)', artikel: '531.722', koop: true, zicht: 60, diepte: 70, wand: 1.5, iso: [20, 50], lengte: 6000, kgm: 2.919, prijs: 52.54, omtrek: 260, bron: 'idem; schatting € 18/kg' },
  forster901227: { naam: 'Forster glaslat 901227 (20 x 12, droog beglazen, clip 906577)', artikel: '901227', koop: true, lengte: 6000, kgm: 0.35, prijs: 7, omtrek: 50, bron: 'glaslatreeks 901226-901228 (Forster unico 988320), hoogte 20; breedte 12, gewicht en prijs: schatting' },
};
export const PRIJS = {
  laserPerKg: { v: 4.5, bron: 'schatting (geen publieke prijs gevonden): plaat S235 + snijden' },
  laserPerDeel: { v: 3, bron: 'schatting: opstart en snijtijd per onderdeel' },
  glas: Object.fromEntries(Object.entries(GLAS).map(([k, g]) => [k, { v: g.prijs, naam: g.soort, bron: g.bron }])),
  dubbelGlas: { v: OPBOUW.dubbel.meer.v, bron: OPBOUW.dubbel.meer.bron },
  metallic: METALLIC,
  glasVorm: { v: 0.4, bron: 'schatting: + 40 % voor een ruit met een boog (gesneden op een DXF)' },
  glasMin: { v: 0.3, bron: 'schatting: kleinste aangerekende ruit 0,3 m²' },
  glasKant: { v: 7.75, bron: 'kanten slijpen per m: https://www.glashandelonline.com/gekleurd-gelaagd-glas-44.2-grijs/Grijs/44.2/' },
  scharnier: Object.fromEntries(Object.entries(SCHARNIEREN).map(([k, s]) => [k, { v: s.prijs, naam: s.naam, bron: s.bron }])),
  poedercoat: { v: 50, bron: 'structuurlak, 1 laag, per m²: https://www.betuwe-poedercoating.nl/prijzen' },
  stralen: { v: 15, bron: 'per m²: https://smederijpapendrecht.nl/blog/staal-poedercoaten-kosten' },
  coatMin: { v: 140, bron: 'kleinste prijs voor een deur van ± 4 m²: https://smederijpapendrecht.nl/blog/staal-poedercoaten-kosten' },
  natlakPerM2: { v: 10.8, bron: 'CROP 2K-epoxyprimer € 43/l voor 5 m² (nonpaints.com) + Wixx 2K-PU € 14,24/l voor 6,5 m² (brico.be)' },
  lasdraad: { v: 4.1, bron: 'G3Si1 Ø0,8, 15 kg € 61,50: https://www.weldingshop.nl/en/products/lasdraad-mig-staal-d300-sg2-0-8mm-15kg' },
  gasMenggasPerL: { v: 40.5 / 4000, bron: 'K15 20 l (± 4000 l gas) € 49 incl. btw: https://www.weld-toorts.be/category/55/Gasflessen' },
  gasArgonPerL: { v: 44.5 / 4000, bron: 'argon 20 l € 53,85 incl. btw: https://www.weld-toorts.be/category/55/Gasflessen' },
  tigDraad: { v: 7.14, bron: 'SG2 Ø2,4, 5 kg € 35,70: https://www.valkenpower.com/de_DE/shop/inetig24m5-schweißstab-tig-stahl-sg2-24mm-1-meter-5kg-51470' },
  hoekverbinder: { v: 3.5, bron: 'schatting: hoekverbinder voor koker 50x25x2 / 60x30x2 (aluminium of zamak met stelschroeven); Du Pont verkoopt ze niet, vraag een aluminiumhandel' },
  tVerbinder: { v: 3, bron: 'schatting: T-verbinder voor koker 50x25x2' },
  klein: { v: 25, bron: 'schatting: glaskit, glasblokjes, RVS-schroeven M4, ankers voor het kozijn' },
  greepAlu: { v: 81, bron: 'Intersteel deurgreep 800 x 40 mm, € 49 incl. btw per stuk (hornbach.nl/p/intersteel-deurgreep-800x40-mm-rvs-geborsteld/6553417): 2 stuks rug aan rug = € 81 excl. btw' },
  poedercoatAlu: { v: 30, min: 60, bron: 'schatting: aluminiumprofielen in volle staven coaten samen met andere opdrachten (voorbehandeling inbegrepen); een losse deur bij de coater kost zoals staal (€ 50/m², min. € 140)' },
  inlegplaatAlu: { v: 12, bron: 'schatting: 2 inlegplaten RVS 6 mm (laser + tappen) per vleugel voor de pivot' },
  profielVerlies: { v: 0.1, bron: 'aluminium per meter aangerekend + 10 % zaagverlies: de restlengtes gaan naar de volgende deur' },
  schijven: { v: 10, bron: 'schatting: slijp- en fiberschijven, wolfraam' },
};
export const STANDAARD_KEUZES = { systeem: 'auto', opbouw: 'enkel', glas: 'helder', scharnier: 'budget', afwerking: 'poedercoat', ral: '9005', lak: 'fijnstructuur', uurloon: 45, marge: 35, plaatsen: true };

const r2 = (x) => Math.round(x * 100) / 100;
/** staaloppervlak (m²) voor de coating: staven (omtrek x lengte) en laserdelen (2 x vlak) */
export function oppervlak(L) {
  return L.zaag.reduce((s, r) => s + ((STAAF[r.prof]?.omtrek ?? 120) * r.l * r.n) / 1e6, 0) + L.laser.reduce((s, r) => s + (2 * laserKg(r) / (r.t * 7.85e-6)) / 1e6 / (r.n ? 1 : 1), 0);
}

/** de kostprijs: regels [omschrijving, bedrag, bron], uren, kostprijs, verkoopprijs */
export function kostprijs(o, k = {}) {
  const K = { ...STANDAARD_KEUZES, ...k }, L = lijsten(o), regels = [];
  const regel = (wat, bedrag, bron = '') => regels.push({ wat, bedrag: r2(bedrag), bron });
  // staal: 10 % zaagverlies; koopprofielen in hele staven van de handel (zaagplan), de rest (glaslat, platstaal) ook
  if (o.sys.koop) {
    const z = zaagplan(o, K), koop = z.profielen.filter((p) => STAAF[p.prof]?.koop), ander = z.profielen.filter((p) => !STAAF[p.prof]?.koop);
    if (o.sys.alu) regel(`Profielen ${o.sys.kort}: ${koop.map((p) => `${p.artikel} ${String(Math.round(p.nodig * 10) / 10).replace('.', ',')} m`).join(', ')} (per meter + 10 % zaagverlies)`, koop.reduce((t, p) => t + p.nodig * p.prijsM, 0) * (1 + PRIJS.profielVerlies.v), `${STAAF[o.sys.kader.staaf]?.bron ?? ''}; ${PRIJS.profielVerlies.bron}`);
    else regel(`Profielen ${o.sys.kort}: ${koop.map((p) => `${p.n} x ${p.artikel}`).join(', ')} (hele staven, zaagplan)`, koop.reduce((t, p) => t + p.prijs, 0), STAAF[o.sys.kader.staaf]?.bron ?? '');
    if (ander.length) regel(`Staven (${ander.map((p) => p.naam).join(', ')})`, ander.reduce((t, p) => t + p.prijs, 0), 'metallshopper.de en schattingen per staaf');
    if (o.sys.alu && o.scharnier !== 'verdekt') regel(`Inlegplaten voor de pivot (2 per vleugel)`, PRIJS.inlegplaatAlu.v * o.vleugels.length, PRIJS.inlegplaatAlu.bron);
    if (o.sys.alu) regel(`Greep: deurgreep 800 mm mat zwart, rug aan rug${o.vleugels.length > 1 ? ` x ${o.vleugels.length}` : ''}`, PRIJS.greepAlu.v * o.vleugels.length, PRIJS.greepAlu.bron);
  } else {
    const staven = L.zaag.reduce((s, r) => s + (STAAF[r.prof]?.prijs ?? 0) * (r.l / 1000) * r.n, 0) * 1.1;
    regel('Staven (zaaglijst, + 10 % zaagverlies)', staven, 'metallshopper.de en schattingen per staaf');
  }
  const lkg = L.laser.reduce((s, r) => s + laserKg(r), 0), ldelen = L.laser.reduce((s, r) => s + r.n, 0);
  if (ldelen) regel(`Lasersnijden (${r2(lkg)} kg, ${ldelen} delen)`, lkg * PRIJS.laserPerKg.v + ldelen * PRIJS.laserPerDeel.v, PRIJS.laserPerKg.bron);
  const g = PRIJS.glas[K.glas] ?? PRIJS.glas.helder;
  let glas = 0, kant = 0;
  for (const r of L.glas) {
    const m2 = Math.max(PRIJS.glasMin.v, r.m2);
    glas += m2 * (g.v + (o.opbouw === 'dubbel' ? PRIJS.dubbelGlas.v : 0)) * (r.vorm === 'rechthoek' ? 1 : 1 + PRIJS.glasVorm.v) * r.n;
    kant += (2 * (r.b + r.h) / 1000) * PRIJS.glasKant.v * r.n;
  }
  regel(`Glas: ${o.opbouw === 'dubbel' ? `dubbel glas, ${g.naam} | 14 | 6 gehard` : g.naam} (${L.glas.reduce((s, r) => s + r.n, 0)} ruiten)`, glas, o.opbouw === 'dubbel' ? `${g.bron}; ${PRIJS.dubbelGlas.bron}` : g.bron);
  if (K.glasKant) regel('Glas: kanten geslepen', kant, PRIJS.glasKant.bron); // niet nodig: de latten dekken de kanten af
  // scharnier: een pivot per vleugel, of verdekte scharnieren (3 per vleugel); te zwaar voor de Neo -> Tectus
  const G0 = gewicht(o, STAAF), zwaarste = Math.max(...G0.vleugels);
  let sk = SCHARNIEREN[K.scharnier] ? K.scharnier : 'budget';
  if (sk === 'verdekt' && zwaarste > SCHARNIEREN.verdekt.maxKg) sk = 'verdektZwaar';
  // aluminium deur: de pivot van Du Pont die het gewicht draagt
  if (o.sys.pivot && SCHARNIEREN[sk].soort === 'pivot') sk = ['revolta100', 'revolta120', 'pivotica150'].find((x) => zwaarste <= SCHARNIEREN[x].maxKg) ?? 'pivotica150';
  // stalen deur zonder kozijn (TD-01): FritsJurgens System One Slim (Ian, 2026-12-10); prijs = AANNAME
  if (o.zonderKozijn && SCHARNIEREN[sk].soort === 'pivot') sk = 'slim';
  const sch = PRIJS.scharnier[sk], aantal = (SCHARNIEREN[sk].aantal ?? 1) * o.vleugels.length;
  regel(`Scharnier: ${sch.naam}${SCHARNIEREN[sk].aantal ? ` (${aantal} stuks)` : ` x ${o.vleugels.length}`}`, sch.v * aantal, sch.bron);
  const m2 = oppervlak(L);
  if (o.sys.gecoat) regel('Poedercoat: de profielen komen gecoat van de extrudeur (in de profielprijs)', 0, o.sys.kader.uitleg);
  else if (K.afwerking === 'natlak') regel(`Natlak zelf (${r2(m2)} m², primer + 2K)`, m2 * PRIJS.natlakPerM2.v + 15, PRIJS.natlakPerM2.bron);
  else {
    const kleur = RAL.find((c) => c.code === K.ral) ?? RAL[0], meer = kleur.metallic ? 1 + PRIJS.metallic.v : 1;
    if (o.sys.alu) regel(`Voorbehandelen (aluminium) en poedercoaten RAL ${kleur.code} ${kleur.naam}, staven in volle lengte (${r2(m2)} m²)`, Math.max(PRIJS.poedercoatAlu.min, m2 * PRIJS.poedercoatAlu.v * meer), kleur.metallic ? `${PRIJS.poedercoatAlu.bron}; ${PRIJS.metallic.bron}` : PRIJS.poedercoatAlu.bron);
    else regel(`Stralen en poedercoaten RAL ${kleur.code} ${kleur.naam} (${r2(m2)} m²)`, Math.max(PRIJS.coatMin.v, m2 * (PRIJS.poedercoat.v * meer + PRIJS.stralen.v)), kleur.metallic ? `${PRIJS.poedercoat.bron}; ${PRIJS.metallic.bron}` : PRIJS.poedercoat.bron);
  }
  // lassen: draad ± 1 % van het staalgewicht, gas en wolfraam/TIG-draad naar de lasuren
  // K.uren: eigen standaarduren per handeling (instellingen), anders die uit werkwijze.mjs
  const G = G0, S = stappen(o, { ...K, scharnierModel: sk }, { ...UREN, ...(K.uren ?? {}) }), lasUren = S.filter((s) => /lassen|Roeden|Bogen|Taats|latten/i.test(s.titel)).reduce((t, s) => t + s.uren, 0);
  if (o.sys.alu) {
    // geschroefd: hoekverbinders in de kokers, T-verbinders voor de roeden, RVS-schroeven (niet bij Du Pont: schatting)
    const tl = telling(o);
    regel(o.sys.verbinders ? `${o.sys.verbinders.titel} (${tl.hoeken} hoeken, ${tl.tees} roede-uiteinden)` : `Hoekverbinders (${tl.hoeken}) en T-verbinders (${tl.tees}) voor de kokers, RVS-schroeven en kleefkit`, tl.hoeken * PRIJS.hoekverbinder.v + tl.tees * (o.sys.tPrijs ?? PRIJS.tVerbinder.v) + 15, PRIJS.hoekverbinder.bron);
  } else regel('Lasdraad, gas, TIG-draad', G.staal * 0.012 * PRIJS.lasdraad.v + lasUren * 0.5 * 60 * 12 * PRIJS.gasMenggasPerL.v + lasUren * 0.5 * 60 * 8 * PRIJS.gasArgonPerL.v + lasUren * 0.1 * PRIJS.tigDraad.v, `${PRIJS.lasdraad.bron}; ${PRIJS.gasMenggasPerL.bron}`);
  regel('Kit, blokjes, schroeven, schijven', PRIJS.klein.v + PRIJS.schijven.v, 'schatting');
  const materiaal = regels.reduce((s, r) => s + r.bedrag, 0);
  // plaatsen apart: de stap blijft in de werkwijze, maar telt alleen mee als K.plaatsen
  const pl = S.find((s) => s.titel === 'Plaatsen'), plUren = pl?.uren ?? 0;
  if (pl && !K.plaatsen) pl.apart = true;
  const uren = S.reduce((t, s) => t + s.uren, 0) - (K.plaatsen ? 0 : plUren);
  const arbeid = uren * K.uurloon;
  const kost = materiaal + arbeid;
  const plaatsen = { uren: plUren, kost: r2(plUren * K.uurloon), verkoop: r2(plUren * K.uurloon * (1 + K.marge / 100)), inbegrepen: !!K.plaatsen };
  return { regels, materiaal: r2(materiaal), uren: r2(uren), arbeid: r2(arbeid), kostprijs: r2(kost), verkoop: r2(kost * (1 + K.marge / 100)), plaatsen, gewicht: G, stappen: S, keuzes: K, oppervlak: r2(m2), scharnier: sk, maxKg: Math.min(o.sys.kader.diepte >= 50 && SCHARNIEREN[sk].maxKgDiep ? SCHARNIEREN[sk].maxKgDiep : SCHARNIEREN[sk].maxKg, o.sys.maxVleugel?.kg ?? Infinity) };
}

/** vergelijk: verkoopprijzen van taatsdeuren in BE/NL (opgezocht 2026-11-12), omgerekend naar excl. btw (/ 1,21 waar de
 *  bron incl. btw is); per materiaal. montage: of het plaatsen inbegrepen is */
export const MARKT = [
  { mat: 'staal', wat: 'Meneer Aards (NL): stalen taatsdeur op maat, enkel', prijs: 764, montage: false, bron: 'https://meneeraards.nl/maatwerk-taatsdeur-op-maat-gemaakt/' },
  { mat: 'staal', wat: 'Zelfbouwmarkt.be: pivoterende stalen deur 3W Tirza 880 x 2040 (4 mm glas)', prijs: 743, montage: false, bron: 'https://zelfbouwmarkt.be/nl/pivoterende-stalen-binnendeur-3w-tirza-880-x-2040-mm/a/132899' },
  { mat: 'staal', wat: 'Stalen Deuren Centrum (NL, levert in BE): enkele taatsdeur vanaf', prijs: 1116, montage: false, bron: 'https://stalendeurencentrum.nl/taatsdeuren' },
  { mat: 'staal', wat: 'Binnendeurvanstaal.com: taatsdeur vanaf, met inmeten en plaatsen', prijs: 1240, montage: true, bron: 'https://www.binnendeurvanstaal.com/taatsdeuren' },
  { mat: 'staal', wat: 'Level Doors (NL): taatsdeur op maat vanaf, met montage', prijs: 1653, montage: true, bron: 'https://www.leveldoors.nl/blogs/stalen-deuren/wat-kost-een-stalen-deur-prijzen-op-maat-2026' },
  { mat: 'staal', wat: 'Deurenvanstaal.com: enkele taatsdeur vanaf, met montage', prijs: 2320, montage: true, bron: 'https://deurenvanstaal.com/prijs-stalen-deur/' },
  { mat: 'alu', wat: 'Aluminiumschuifpuionline: steellook taatsdeur vanaf (excl. beslag)', prijs: 450, montage: false, bron: 'https://www.aluminiumschuifpuionline.nl/tophits-stalen-look-deuren-de-beste-keuzes-in-2026/' },
  { mat: 'alu', wat: 'Meester in Glas: glazen taatsdeur zwart vanaf', prijs: 645, montage: false, bron: 'https://www.meesteringlas.com/glazen-taatsdeur-zwart/' },
  { mat: 'alu', wat: 'Eigen onderzoek (2026-11-11): aluminium taatsdeuren, hoogstens', prijs: 880, montage: false, bron: 'eigen onderzoek, excl. btw' },
  { mat: 'alu', wat: 'Meester in Glas: steel look taatsdeur Slim 3 op maat (configuratie)', prijs: 1290, montage: false, bron: 'https://www.meesteringlas.com/steel-look-taatsdeur-slim-3/' },
];
/** de marktband per materiaal (excl. btw, zonder plaatsen): gewoon = waar de meeste deuren zitten */
export const MARKTBAND = {
  staal: { laag: 750, hoog: 2300, tekst: 'stalen taatsdeuren op maat: € 750 tot 2 300 excl. btw (met plaatsen meestal € 1 250 tot 2 300)' },
  alu: { laag: 450, hoog: 880, tekst: 'aluminium steel-look taatsdeuren: € 450 tot 880 excl. btw, zonder plaatsen' },
};
