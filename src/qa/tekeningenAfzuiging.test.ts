/**
 * Werktekeningen van de afzuiging (voorbeelden/afzuiging/tekeningen): AFZUIGING_TEKENINGEN=1 npx vitest run
 * src/qa/tekeningenAfzuiging.test.ts. Elk blad is A3 liggend in Europese projectie (ISO E): aanzichten met verborgen
 * lijnen weggewerkt uit de tekenmodule van Phlippo CAD (HLR), een doorsnede met arcering waar het binnenwerk telt,
 * hoofdmaten, een tabel met de belangrijke maten en het titelblok. Daarnaast de samenstellingstekening met ballonnen
 * en stuklijst, en de bewerkingen in het tafelblad.
 */
import { describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Component, Document, DrawingViewType } from '../core/document/types';
import { projectedView, sectionGeometry, modelBodies, type ViewGeo } from '../core/drawing/sheet';
import { viewFrame } from '../core/drawing/hlr';
import { visibleAnchors, layoutBalloons } from '../core/drawing/balloons';
import { Blad, kader as kaderBasis, onderdeelBlad as onderdeelBladBasis, teken, getal, open, H, type Deel, type P } from './werktekening';
// @ts-expect-error: het generatorscript is plain JavaScript
import { M, bodemMaten, tuitMaten } from '../../voorbeelden/afzuiging/maak-afzuiging.mjs';
import { REVISIE } from '../../voorbeelden/afzuiging/revisie.mjs';

const DIR = 'voorbeelden/afzuiging';
const UIT = `${DIR}/tekeningen`;
const DATUM = REVISIE.datum;
// P2-19: een prototype is niet vrijgegeven: geen "Goedgekeurd: Ian" in het titelblok
const PROJECT = { naam: 'Afzuiging Lush Beauty', datum: DATUM, revisie: REVISIE.versie, goedgekeurd: '— (prototype)', tolerantie: 'ISO 2768-c, passingen apart' };
const kader = (b: Blad, t: Parameters<typeof kaderBasis>[1]) => kaderBasis(b, t, PROJECT);
const onderdeelBlad = (d: Deel, blad: string) => onderdeelBladBasis(d, blad, DIR, PROJECT);

const PET = 1.27, RVS = 7.9;
/** P2-19: geprinte delen: de vorm komt uit de STL, de tekening geeft controlematen en de passingen met hun tolerantie */
const STL = (naam: string, passing: string) => [`Vorm: print/${naam}.stl (rev. ${REVISIE.versie}); de tekening geeft controlematen`, `Passingen: ${passing}`, 'Overige maten ± 0,3 (FDM-print)'];
const m = M as Record<string, any>;
const BM = bodemMaten() as Record<string, number>, TM = tuitMaten() as Record<string, number>;
// 8.1: maten die uit M volgen (zelfde formules als maak-afzuiging.mjs)
const F8 = m.filter, KD = m.kader, KP = m.kader.pen, LD = m.led;
const gidsX = F8.x + F8.speling + F8.gids.dik, gidsZ = F8.z + F8.speling + F8.gids.dik;
const kaderBuiten = 2 * (m.frame.opening.x - KD.speling), kaderBinnen = [2 * (gidsX + LD.strip.b[1]), 2 * (gidsZ + LD.strip.b[1])];
const DELEN: Deel[] = [
  { f: 'Romp.kcad', nr: 'AFZ-01', naam: 'Romp', materiaal: 'PETG (wit)', maken: '3D-print rechtop, de onderrand op het bed, 5 wanden, 40 % gyroid, zonder support', snede: true, dichtheid: PET, maten: [
    `Buitenmaat ${getal(m.romp.b)} x ${getal(m.romp.d)} x ${getal(-BM.top)}, wand ${getal(m.romp.wand)}, hoeken R${getal(m.romp.r)}: één rechte bak`,
    `4 torens in de hoeken, as op x ±${getal(m.klauw.x)} en z ±${getal(m.klauw.z)}`,
    `Gaten M4: Ø4,4 x ${-m.romp.onder - 1} diep; kop verzonken 90° (Ø8,6 x 2) in de toren`,
    `Klauwkanaal ${2 * (m.klauw.naaf + 0.5)} x ${2 * (m.klauw.naaf + 0.5)} van ${getal(m.toren.top)} tot ${getal(m.toren.bodem)} (Y), zwaaivenster tot ${getal(m.toren.zwaai)}; venster in de zijwand, sleuf ${getal(m.klauw.breed + 1.5)} breed`,
    `Klikgaten: sleufje ${getal(KP.gat)} x ${getal(KP.plat + 0.3)} met kamer ${getal(KP.kamer.d)} x ${getal(KP.plat + 0.3)} op x ±${KP.x}, z ±${KP.z}`,
    `Richel instroomplaat: 3 treden van 1 mm onder Y ${getal(m.inlaat.top - m.inlaat.dikte)}, ook langs de torens (lijmen, luchtdicht)`,
    `6 bussen onderaan: inzetmoer M3 in Ø4,0 x 7 (bodemplaat, M3 x 8)`,
    `Zijventilatie links en rechts: 25 sleuven 4 x ${m.ventilatie.y[1] - m.ventilatie.y[0]} op steek 8 (Y ${getal(m.ventilatie.y[0])} tot ${getal(m.ventilatie.y[1])})`,
    `Rechts: gat C13 ${m.vak.adapter.c14.b + 6} x ${m.vak.adapter.c14.h + 6}, R3 (netsnoer); links: USB-C 9,5 x 3,6 en schakelaar 19,4 x 12,9`,
    ...STL('Romp', 'M4 Ø4,4 +0,2/0, inzetmoer Ø4,0 ± 0,1, klikgat 3,1 +0,1/0'),
  ] },
  { f: 'Bovenframe.kcad', nr: 'AFZ-02', naam: 'Bovenframe', materiaal: 'PETG (wit)', maken: '3D-print plat, 5 wanden, 6 lagen boven/onder; pauze op Z 2,0 (magneten)', dichtheid: PET, maten: [
    `Buitenmaat ${getal(m.frame.b)} x ${getal(m.frame.d)} x ${getal(m.frame.dikte)}, hoeken R${getal(m.frame.r)}`,
    `Opening ${getal(2 * m.frame.opening.x)} x ${getal(2 * m.frame.opening.z)}, hoeken R${getal(m.frame.opening.r)}`,
    `4 gesloten magneetkamers Ø${getal(m.magneten.d + 0.2)} van ${getal(m.magneten.kamer[0])} tot ${getal(m.magneten.kamer[1])} op x ±${getal(m.magneten.plaats[0][0], 2)}, z ±${m.magneten.plaats[0][1]}`,
    'Magneten Ø8 x 1,5 ingeprint: pauze op Z 2,0, allemaal dezelfde pool naar boven',
    'Eén print (bed 300 x 300); op de romp gelijmd (MMA), rondom luchtdicht',
    ...STL('Bovenframe', 'magneetkamer Ø8,2 +0,1/0'),
  ] },
  { f: 'Rooster-LB.kcad', nr: 'AFZ-03', naam: 'RVS-plaat met LB-rooster', materiaal: 'RVS 430 (magnetisch), 1,5 mm, geborsteld', maken: 'Lasersnijden volgens laser/rooster.dxf', dichtheid: RVS, maten: [
    `Plaat ${getal(m.frame.b)} x ${getal(m.frame.d)} x 1,5, hoeken R${getal(m.frame.r)}`,
    'Rand 11 mm zonder gaten; LB-monogram in het midden',
    'Sleuven 5 mm, stegen 2 mm, nergens smaller dan 1,6 mm',
    'Geen gaten of persbouten: de plaat ligt los op de 4 magneten van het frame',
    'Eén stuk staal, geen losse eilanden (zie het laserrapport)',
    'Snijden volgens laser/rooster.dxf (laag SNIJDEN)',
    'Randen braamvrij (ISO 13715), boven gebroken 0,2 tot 0,5 mm,',
    'braamzijde onder (ook in de bestelling vermelden)',
  ] },
  { f: 'Instroomplaat.kcad', nr: 'AFZ-04', naam: 'Instroomplaat', materiaal: 'PETG (wit)', maken: '3D-print plat, de randen naar boven', snede: true, dichtheid: PET, maten: [
    `Plaat ${getal(m.inlaat.dikte)} dik op Y ${getal(m.inlaat.top - m.inlaat.dikte)}, past tussen de torens in de romp (0,3 speling)`,
    `Steunrand ${F8.foam.b} breed en ${getal(F8.steun - m.inlaat.top)} hoog, buitenmaat ${2 * (F8.x + F8.speling)} x ${2 * (F8.z + F8.speling)}: foamband ${F8.foam.b} x ${F8.foam.h} erop`,
    `Geleiderand ${getal(F8.gids.dik)} dik rondom, tot Y ${getal(F8.steun + F8.foam.h + F8.gids.h)}: de cassette ${2 * F8.x} x ${2 * F8.z} x ${F8.h} met ${F8.speling} mm speling`,
    `Zitting 45° (Ø${getal(2 * (TM.kraag + 0.2))} boven) voor de instroomtuit (AFZ-13), op de as van de ventilator (z ${getal(m.kuip.z)}), MMA`,
    `Afdichtlip (siliconen ${getal(F8.lip.dik)}) op de geleiderand, ${getal(F8.lip.over)} over de cassette (snijmal)`,
    `Gat Ø3,1 voor het messingbuisje op x ${getal(m.achter.meet[0])}, z ${getal(m.achter.meet[1])}; doorvoer leds Ø${getal(2 * LD.doorvoer.r)} op x ${LD.doorvoer.x}, z ${LD.doorvoer.z} (kit)`,
    'Op de getrapte richel van de romp gelijmd',
    ...STL('Instroomplaat', 'zitting 45° ± 0,2, cassette +1 ± 0,3, Ø3,1 +0,1/0'),
  ] },
  { f: 'Bodemplaat.kcad', nr: 'AFZ-05', naam: 'Bodemplaat met motorkap', materiaal: 'PETG (wit)', maken: '3D-print plat, de vlakke onderkant op het bed, zonder support', snede: true, dichtheid: PET, maten: [
    `Plaat ${getal(m.romp.b)} x ${getal(m.romp.d)} x ${getal(m.bodem.dikte)}, R${getal(m.romp.r)}, onderkant Y ${getal(BM.onder)} (gelijk met de wanden, de bodem is vlak)`,
    `Ventilator op de as z ${getal(m.kuip.z)}: kom Ø${2 * BM.ri} x ${getal(BM.top - BM.motor)} voor de motor`,
    `4 x M4 verzonken 90° (Ø8,2) op Ø${getal(2 * m.fan.gat)} van onderen (M4 x 8, 5 mm in de motor)`,
    `Motorkap: ring Ø${2 * BM.ri} / Ø${2 * BM.ro} tot Y ${getal(BM.ribTop)} (${getal(m.bodem.vrij)} mm onder de waaier)`,
    `7 ribben ${getal(m.bodem.rib.b)} breed tot r ${getal(m.bodem.rib.r[1] - 3)}; een holle rib met kabelgoot ${getal(m.bodem.kabel.b)} x 3,1 naar het vak`,
    `Ringsleuven ${m.kuip.ringen.map(([a, b]: number[]) => `r ${a}-${b}`).join(', ')}, ${getal(m.kuip.spaken)} spaken van ${getal(m.kuip.spaak)}`,
    'Uitlaatsleuven 4 breed op steek 8 rondom de ventilator (buiten r 118)',
    '6 x M3 verzonken 90° (Ø6,4) in de bussen van de romp (M3 x 8 in inzetmoeren)',
    ...STL('Bodemplaat', 'kom motor Ø106 +0,3/0, M4 Ø4,4 ± 0,2, M3 Ø3,4 ± 0,2'),
  ] },
  { f: 'Filtercassette.kcad', nr: 'AFZ-06', naam: 'Filtercassette', materiaal: 'PETG (wit)', maken: '3D-print plat, het bodemrooster op het bed', snede: true, dichtheid: PET, maten: [
    `Bak ${2 * F8.x} x ${2 * F8.z} x ${F8.h}, hoeken R3`,
    `Kom ${F8.nagel.b + 2 * F8.nagel.kom} x ${F8.nagel.b + 2 * F8.nagel.kom} voor het nagelfilter ${F8.nagel.b} x ${F8.nagel.b} x ${F8.nagel.h}, bodem ${F8.nagel.bodem}`,
    'Holle rand rondom, wanden 1,6',
    'Bodemrooster: 9 x 9 vakjes 17,5 op steek 19,5 (stegen 2)',
    `2 grepen ${F8.greep.b} breed, vooraan en achteraan, gelijk met de rand`,
    'Ligt op de foamband in de geleiderand; de afdichtlip ligt rondom tegen de zijkant',
    ...STL('Filtercassette', `buitenmaat ${2 * F8.x} x ${2 * F8.z} ± 0,3`),
  ] },
  { f: 'Knophouder.kcad', nr: 'AFZ-07', naam: 'Knophouder', materiaal: 'PETG (zwart)', maken: '3D-print ondersteboven, de plaat op het bed', snede: true, dichtheid: PET, maten: [
    `Plaat Ø${getal(m.dial.d)} x ${getal(m.dial.plaat)}, buis Ø${getal(2 * m.dial.buis)} tot ${getal(m.dial.onder)} (in een gat Ø${getal(m.dial.gat)})`,
    `Kom voor de naaf: Ø${2 * m.dial.naaf[0][0]} x ${m.dial.naaf[0][1]} en Ø${2 * m.dial.naaf[1][0]} x ${m.dial.naaf[1][1]}`,
    '2 x M2,5 verzonken van onderen (Ø2,8) en 2 pennen Ø1,7 in de vloer, sleuf voor de FPC',
    `2 klauwkanalen op x ±${getal(m.dial.klauw.x)}, M4 verzonken 90° (Ø8,4) in de plaat`,
    'Groeven voor de adapterprint, 2 bussen (M2,5) voor het deksel diagonaal',
    `Opening USB-C ${getal(m.dial.usb.gat.b)} x ${getal(m.dial.usb.gat.y[1] - m.dial.usb.gat.y[0])} in de achterwand (kant van de sleuf), onderkant op Y ${getal(m.dial.usb.gat.y[0])}`,
    `2 palen Ø5 met gat Ø1,6 x 6 (M2) voor het USB-C-printje, x ±${getal(m.dial.usb.paal.x)}`,
  ] },
  { f: 'Knopdeksel.kcad', nr: 'AFZ-08', naam: 'Deksel van de knophouder', materiaal: 'PETG (zwart)', maken: '3D-print plat', dichtheid: PET, maten: [
    `Schijf Ø${getal(2 * m.dial.buis)} x ${getal(m.dial.deksel)}`,
    `2 x M2,5 verzonken 90° (Ø5,2) op (${m.dial.bus[0].join(', ')}) en (${m.dial.bus[1].join(', ')})`,
    'Dicht: de USB-C zit in de wand van de houder',
    `2 gaatjes Ø4 op x ±${getal(m.dial.klauw.x)} voor de punten van de M4 x 65`,
  ] },
  { f: 'Klauw.kcad', nr: 'AFZ-09', naam: 'Klauw (module)', materiaal: 'PETG (wit), 100 % vulling', maken: '3D-print plat, de bovenkant (dak) op het bed', snede: true, dichtheid: PET, maten: [
    `Naaf R${getal(m.klauw.naaf)}, arm ${getal(m.klauw.arm)} x ${getal(m.klauw.breed)}, dikte ${getal(m.klauw.dik)}`,
    `Gat Ø4,5; van onderen zeskantkamer SW ${getal(m.klauw.moer.s + m.klauw.moer.speling)} x ${getal(m.klauw.moer.m + 0.2)} voor een M4-moer (DIN 934)`,
    'De moer van onderen inpersen: ze draait niet mee, de klauw draait met de schroef',
    `Rubberkussen neopreen Shore A 40, ${getal(m.klauw.rubber.x[1] - m.klauw.rubber.x[0])} x ${getal(m.klauw.breed)} x ${getal(m.klauw.rubber.h)}, op de arm van ${getal(m.klauw.rubber.x[0])} tot ${getal(m.klauw.rubber.x[1])} mm (secondelijm)`,
    'Aantal: 4 (M4 x 70 DIN 7991)',
    ...STL('Klauw', `zeskant SW ${getal(m.klauw.moer.s + m.klauw.moer.speling)} +0,1/0`),
  ] },
  { f: 'Knopklauw.kcad', nr: 'AFZ-10', naam: 'Klauw (knophouder)', materiaal: 'PETG (zwart), 100 % vulling', maken: '3D-print plat, de bovenkant (dak) op het bed', snede: true, dichtheid: PET, maten: [
    `Naaf R${getal(m.dial.klauw.naaf)}, arm ${getal(m.dial.klauw.arm)} x ${getal(m.dial.klauw.breed)}, dikte ${getal(m.dial.klauw.dik)}`,
    `Gat Ø4,5; van onderen zeskantkamer SW ${getal(m.dial.klauw.moer.s + m.dial.klauw.moer.speling)} x ${getal(m.dial.klauw.moer.m + 0.2)} voor een M4-moer (DIN 934)`,
    'Aantal: 2',
  ] },
  { f: 'Klikkader.kcad', nr: 'AFZ-11', naam: 'Klikkader', materiaal: 'PETG (wit)', maken: '3D-print plat, de vlakke onderkant op het bed, zonder support', snede: true, dichtheid: PET, maten: [
    `Buitenmaat ${getal(kaderBuiten)} x ${getal(kaderBuiten)} (${getal(KD.speling)} binnen de opening van het frame)`,
    `Binnenmaat ${getal(kaderBinnen[0])} x ${getal(kaderBinnen[1])}: de buitenrand van de ledstrip`,
    `Schuine rand van ${getal(KD.rand)} dik binnen tot ${getal(KD.dik)} aan de buitenkant (net onder de RVS-plaat)`,
    `4 vakjes ${getal(KP.voet[0] + 0.2)} x ${getal(KP.plat + 0.2)} x ${getal(KP.voet[1])} onderaan op x ±${KP.x}, z ±${KP.z} voor de klikpennen (AFZ-12, MMA)`,
    'Dekt de verzonken koppen van de 4 M4 x 70; losmaken met een kunststof spatel onder de buitenrand',
    ...STL('Klikkader', `buitenmaat ${getal(kaderBuiten)} ± 0,2`),
  ] },
  { f: 'Klikpen.kcad', nr: 'AFZ-12', naam: 'Klikpen', materiaal: 'PETG (wit), 100 % vulling', maken: '3D-print plat (de lagen langs de armen)', dichtheid: PET, maten: [
    `Plat ${getal(KP.plat)} dik; voet ${KP.voet[0]} x ${getal(KP.voet[1])} (in het vakje van het klikkader gelijmd)`,
    `Schacht ${KP.d} breed en ${getal(KP.schacht)} lang met een spleet van ${KP.spleet}`,
    `Nok ${getal(KP.nok)} breed en ${getal(KP.nokH)} hoog, aanloop ${getal(KP.aanloop)} onder 45°`,
    `Klikt door het sleufje ${getal(KP.gat)} in de kamer ${getal(KP.kamer.d)} van de toren`,
    'Aantal: 4',
    ...STL('Klikpen', `schacht ${KP.d} ± 0,1, nok ${getal(KP.nok)} ± 0,1`),
  ] },
  { f: 'Instroomtuit.kcad', nr: 'AFZ-13', naam: 'Instroomtuit met vingerrooster', materiaal: 'PETG (wit)', maken: '3D-print rechtop, de keel op het bed, zonder support', snede: true, dichtheid: PET, maten: [
    `Keel Ø${getal(2 * m.inlaat.tuit.keel)}, afronding R${getal(m.inlaat.tuit.R)}, wand ${getal(m.inlaat.tuit.wand)}`,
    `${getal(m.fan.top - TM.onder)} mm in het oog Ø${getal(m.fan.oog)}, radiaal ${getal((m.fan.oog - 2 * TM.buiten) / 2)} mm vrij`,
    `Kraag 45° tot Ø${getal(2 * TM.kraag)}: ligt in de verzonken zitting van de instroomplaat (MMA)`,
    `Vingerrooster: ${getal(2 * m.inlaat.vinger.n)} ribben ${getal(m.inlaat.vinger.rib)} op steek ${getal(m.inlaat.vinger.steek)} (spleet ${getal(m.inlaat.vinger.steek - m.inlaat.vinger.rib)}),`,
    `dwarsrib, ringen r ${m.inlaat.vinger.ringen.join(', ')}; tot 10 mm boven de waaier`,
    ...STL('Instroomtuit', `keel Ø${getal(2 * m.inlaat.tuit.keel)} ± 0,3, kraag 45° ± 0,2`),
  ] },
  { f: 'Ledgoot.kcad', nr: 'AFZ-14', naam: 'Ledgoot', materiaal: 'PETG (wit)', maken: '3D-print plat', dichtheid: PET, maten: [
    `Vult de ruimte tussen de geleiderand en de wanden, van Y ${getal(m.inlaat.top + 0.1)} tot ${getal(LD.top - LD.kap)}`,
    `Kanaal rondom ${getal(LD.kanaal[1] - LD.kanaal[0])} breed (${getal(LD.kanaal[0])} tot ${getal(LD.kanaal[1])} buiten de geleiderand), bodem op Y ${getal(LD.bodem)}`,
    `Ledstrip ${getal(LD.strip.b[1] - LD.strip.b[0])} mm plat in het kanaal, leds naar boven`,
    `Gat Ø${getal(2 * LD.doorvoer.r)} voor de aders op x ${LD.doorvoer.x}, z ${LD.doorvoer.z}`,
    'Op de instroomplaat gelijmd (MMA)',
    ...STL('Ledgoot', 'kanaal 12 +0,3/0'),
  ] },
  { f: 'Leddiffuser.kcad', nr: 'AFZ-15', naam: 'Leddiffuser', materiaal: 'PETG (melkwit of transparant), 100 % vulling', maken: '3D-print plat, de bovenkant op het bed', dichtheid: PET, maten: [
    `Kap ${getal(LD.kap)} dik, even groot als de ledgoot, bovenkant op Y ${getal(LD.top)}`,
    `Lip ${getal(LD.lip[1] - LD.lip[0])} breed en ${LD.lip[2]} hoog die in het kanaal valt (centreren)`,
    `${getal(LD.top - LD.kap - (LD.bodem + LD.strip.h))} mm boven de leds: egaal licht rond de cassette`,
    ...STL('Leddiffuser', 'lip 1,2 ± 0,1'),
  ] },
];

/** bewerkingen in het tafelblad: bovenaanzicht (uitsparing, knopgat) met maten vanaf de randen en het onderaanzicht.
 *  8.0: geen voedingsbox meer onder het blad: geen uitsparing en geen sleuf onderaan */
function tafelbladBlad(blad: string): string {
  const model = open('voorbeelden/bureau/LAGKAPTEN-tafelblad.kcad');
  const b = new Blad();
  const u = m.uitsparing, d = m.dial;
  const boven = projectedView(model, 'top'), onder = projectedView(model, 'bottom');
  // bovenaanzicht 1:10 linksboven
  const s = 0.1;
  const T = teken(b, boven, s, [106, 222], { mid: [0, 0] });
  b.tekst([106, T.y1 + 15], 'Bovenaanzicht (1:10, voorkant onderaan)', 3.2, 'middle', { vet: true });
  b.maatH(T.x0, T.x1, T.y1, T.y1 + 8, '1400');
  b.maatV(T.y0, T.y1, T.x0, T.x0 - 8, '600');
  const p = (x: number, z: number) => T.to([x, -z]);
  const ul = p(-u.b / 2, u.d / 2), k = p(d.x, d.z);
  b.maatH(T.x0, ul[0], T.y0, T.y0 - 7, getal(700 - u.b / 2));
  b.maatH(T.x0, k[0], T.y0, T.y0 - 14, getal(700 + d.x));
  b.maatV(T.y0, ul[1], T.x1, T.x1 + 7, getal(300 - u.d / 2));
  b.maatV(T.y0, k[1], T.x1, T.x1 + 15, getal(300 - d.z));
  // onderaanzicht 1:10 linksonder (blad omgedraaid over de lange rand: de voorkant ligt nu boven)
  const O = teken(b, onder, s, [106, 108], { mid: [0, 0] });
  b.tekst([106, O.y1 + 6], 'Onderaanzicht (1:10, blad omgedraaid, voorkant boven)', 3.2, 'middle', { vet: true });
  b.maatH(O.x0, O.x1, O.y0, O.y0 - 7, '1400');
  // bewerkingen
  const regels = [
    'Bovenkant (doorgaand):',
    `- uitsparing ${u.b} x ${u.d}, hoeken R${u.r} (MDF-mal AFZ-21, kopieerring Ø17, frees Ø12), midden`,
    `- gat Ø${d.gat} (gatzaag), ${700 + d.x} van links, ${300 - d.z} van voor`,
    'Onderkant (niet doorgaand):',
    '- 4 voorboorgaten Ø2,5 x 14 aan de kopse randen (22 mm): schroeven naar de ALEX-kasten',
    '- geen uitsparing en geen sleuf meer (8.0: alles zit in de module)',
    '  de USB-C-kabel naar de knop loopt met clips onder het blad',
    'Maten vanaf de linkerrand en de voorrand (waar je zit).',
    'Bestaand blad van 7.x: de uitsparing van 212 wordt 286 gefreesd;',
    'de oude uitsparing van de box en de sleuf onderaan blijven over.',
    'EERST (B-2): proefgat Ø3 in het midden van de uitsparing, met een haakje',
    'de huiden en de rand voelen; huid niet 3 mm of rand breder dan 30 mm:',
    'maten van de latten aanpassen. Een massief blad is voor een salon de eerste keuze.',
    'LAGKAPTEN is vanbinnen een honingraat: daarna latten',
    `tussen de huiden lijmen (AFZ-21): ${m.latten.module.h} x ${m.latten.module.b} rond de module.`,
    `Knieruimte: de module hangt ${getal(-M.onder)} mm onder het bovenvlak (vlakke bodem).`,
  ];
  let ty = 272;
  b.tekst([292, ty], 'Bewerkingen', 3.4, 'start', { vet: true });
  for (const r of regels) { ty -= 5.2; b.tekst([292, ty], r, 2.45); }
  kader(b, { nr: 'AFZ-20', naam: 'Tafelblad LAGKAPTEN: bewerkingen', materiaal: 'LAGKAPTEN 1400 x 600 x 34 (IKEA)', maken: 'Bovenfrees, kopieerring Ø17, frees Ø12, gatzaag Ø44, boor Ø2,5', massa: '—', schaal: '1:10', blad });
  return b.svg();
}

/** afgeronde rechthoek (x0, y0 linksonder, y omhoog) */
function rrB(b: Blad, x0: number, y0: number, w: number, h: number, r: number, sw = 0.5, extra = '') {
  const Y = (v: number) => H - v, x1 = x0 + w, y1 = y0 + h;
  b.el.push(`<path d="M${x0 + r},${Y(y0)} H${x1 - r} A${r},${r} 0 0 0 ${x1},${Y(y0 + r)} V${Y(y1 - r)} A${r},${r} 0 0 0 ${x1 - r},${Y(y1)} H${x0 + r} A${r},${r} 0 0 0 ${x0},${Y(y1 - r)} V${Y(y0 + r)} A${r},${r} 0 0 0 ${x0 + r},${Y(y0)} Z" fill="none" stroke="#111" stroke-width="${sw}" ${extra}/>`);
}

/** de freesmal uit MDF met kopieerring en de latten tussen de huiden van het blad (8.0: alleen de mal van de module) */
function malBlad(blad: string): string {
  const b = new Blad();
  const { mdf: D, latten: L, uitsparing: u, blad: dik } = m;
  const off = (D.ring - D.frees) / 2, s = 0.2; // 1:5
  const M2 = { naam: 'Freesmal module', plaat: D.plaat.afzuiging, open: [u.b + 2 * off, u.d + 2 * off], r: u.r + off, c: [85, 170] as P, uit: [u.b, u.d] };
  const [pw, ph] = M2.plaat, [ow, oh] = M2.open, [cx, cy] = M2.c;
  rrB(b, cx - pw * s / 2, cy - ph * s / 2, pw * s, ph * s, 10 * s, 0.5);
  rrB(b, cx - ow * s / 2, cy - oh * s / 2, ow * s, oh * s, M2.r * s, 0.5);
  rrB(b, cx - M2.uit[0] * s / 2, cy - M2.uit[1] * s / 2, M2.uit[0] * s, M2.uit[1] * s, (M2.r - off) * s, 0.2, 'stroke-dasharray="1.5 1"');
  b.lijn([cx - pw * s / 2 - 3, cy], [cx + pw * s / 2 + 3, cy], 0.18, 'stroke-dasharray="6 1.2 1.2 1.2"');
  b.lijn([cx, cy - ph * s / 2 - 3], [cx, cy + ph * s / 2 + 3], 0.18, 'stroke-dasharray="6 1.2 1.2 1.2"');
  b.maatH(cx - pw * s / 2, cx + pw * s / 2, cy - ph * s / 2, cy - ph * s / 2 - 7, `${pw}`);
  b.maatV(cy - ph * s / 2, cy + ph * s / 2, cx - pw * s / 2, cx - pw * s / 2 - 7, `${ph}`);
  b.maatH(cx - ow * s / 2, cx + ow * s / 2, cy + oh * s / 2, cy + ph * s / 2 + 6, `${getal(ow)}`);
  b.tekst([cx, cy - 4], `opening ${getal(ow)} x ${getal(oh)}, R${getal(M2.r)}`, 2.4, 'middle');
  b.tekst([cx, cy - 8], `voor de uitsparing ${u.b} x ${u.d}, R${u.r}`, 2.2, 'middle');
  b.tekst([cx, cy + ph * s / 2 + 12], `${M2.naam} (MDF ${D.dikte}, 1:5)`, 3.2, 'middle', { vet: true });
  // doorsnede door de rand van de uitsparing met de lat (2:1), vanaf de as van de klauw tot voorbij de lat
  const h = u.b / 2, C = m.klauw, ro = m.romp.b / 2, fo = m.frame.opening.x, fb = m.frame.b / 2;
  const k = 2, x0 = 150, y0 = 150, X = (x: number) => x0 + (x - (h - 14)) * k, Y = (y: number) => y0 + (y + dik) * k;
  const rh = (xa: number, ya: number, xb: number, yb: number, sw = 0.5, vul = 'none') => b.rect(Math.min(X(xa), X(xb)), Math.min(Y(ya), Y(yb)), Math.abs(X(xb) - X(xa)), Math.abs(Y(yb) - Y(ya)), sw, vul);
  rh(h, 0, h + 65, -L.huid); rh(h, -dik, h + 65, -dik + L.huid); // huiden
  rh(h, -dik + L.huid, h + L.module.b, -L.huid, 0.6, '#e9d8b4'); // lat
  rh(ro - m.romp.wand, 0, ro, -30); rh(fo, 0, fb, m.frame.dikte); rh(fo - 1, m.frame.dikte, fb, m.frame.dikte + 1.5, 0.5, '#d6d9dd'); // romp, frame, plaat
  rh(C.x + C.rubber.x[0], -dik, C.x + C.rubber.x[1], -dik - C.rubber.h, 0.4, '#555'); rh(C.x - C.naaf, -dik - C.rubber.h, C.x + C.arm, -dik - C.rubber.h - C.dik); // rubber en klauw
  b.lijn([X(C.x), Y(4)], [X(C.x), Y(-dik - 12)], 0.18, 'stroke-dasharray="6 1.2 1.2 1.2"');
  b.tekst([X(h + 22), Y(-17)], `lat ${L.module.h} x ${L.module.b} (vuren)`, 2.6, 'middle');
  b.tekst([X(h + 66), Y(-1.5) - 0.8], `bovenhuid ${L.huid} (aanname)`, 2.2, 'start');
  b.tekst([X(h + 66), Y(-dik + 1.5) - 0.8], 'onderhuid', 2.2, 'start');
  b.tekst([X(fo - 1.5), Y(3) - 0.8], 'RVS-plaat en frame', 2.2, 'end');
  b.tekst([X(C.x - 6), Y(-dik - 12) - 2], `klauw M4 (as ${getal(C.x)}), rubber ${getal(C.x + C.rubber.x[1] - h)} onder het blad`, 2.2, 'start');
  b.maatV(Y(-dik + L.huid), Y(-L.huid), X(h + L.module.b), X(h + L.module.b) + 8, `${L.module.h}`);
  b.maatH(X(h), X(h + L.module.b), Y(0), Y(0) + 14, `${L.module.b}`);
  b.tekst([X(h + 25), Y(0) + 24], 'Doorsnede door de rand van de uitsparing (2:1)', 3.2, 'middle', { vet: true });
  // onderaanzicht van de latten (1:5)
  const s2 = 0.1, lx = 365, ly = 175, P2 = (x: number, z: number): P => [lx + x * s2, ly + z * s2];
  const box = (xa: number, za: number, xb: number, zb: number, vul = '#e9d8b4') => { const a = P2(Math.min(xa, xb), Math.min(za, zb)); b.rect(a[0], a[1], Math.abs(xb - xa) * s2, Math.abs(zb - za) * s2, 0.4, vul); };
  const uw = u.b / 2, ud = u.d / 2, Lm = L.module.b;
  box(-uw, -ud, uw, ud, 'none');
  box(uw, -ud, uw + Lm, ud); box(-uw - Lm, -ud, -uw, ud); box(-uw, ud, uw, ud + Lm); box(-uw, -ud - Lm, uw, -ud);
  b.tekst(P2(0, 0), `module ${u.b} x ${u.d}`, 2.2, 'middle');
  b.tekst([lx, ly - (ud + Lm) * s2 - 7], 'Latten, van onderen gezien (1:10)', 3.2, 'middle', { vet: true });
  b.tekst(P2(-uw, ud + Lm + 12), `4 x ${L.module.h} x ${Lm} x ${L.module.l} (vuren)`, 2.2);
  // werkwijze
  const regels = [
    `Frezen: bovenfrees met kopieerring Ø${D.ring} (Bosch 2 609 200 139 of gelijk) en frees Ø${D.frees};`,
    `afstand = (${D.ring} - ${D.frees}) / 2 = ${getal(off)} mm: de opening in de mal is rondom ${getal(off)} mm groter, hoeken R${u.r} + ${getal(off)}.`,
    'De mal laat je samen met het rooster lasersnijden uit MDF 12 mm: laser/freesmal-mdf.dxf (SNIJDEN, GRAVEREN = hartlijnen).',
    'Mal met dubbelzijdige tape en 2 lijmklemmen op het blad, hartlijnen op de potloodlijnen (700 van links, 300 van voor).',
    'In 3 tot 4 gangen; de honingraat is papier. Daarna de honingraat 45 mm diep rond de uitsparing wegsnijden,',
    'de latten met PU-lijm of houtlijm D3 op beide huiden schuiven, binnenkant gelijk met de uitsparing, klemmen (24 h).',
    '8.0: geen mal en geen lat meer voor een voedingsbox (alles zit in de module).',
    'Kern 28 mm volgt uit huiden van 3 mm (aanname): meet in de eerste uitsparing en schaaf de lat op de echte maat.',
  ];
  let ty = 102;
  b.tekst([165, ty + 6], 'Werkwijze', 3.4, 'start', { vet: true });
  for (const r of regels) { b.tekst([165, ty], r, 2.1); ty -= 4.2; }
  kader(b, { nr: 'AFZ-21', naam: 'Freesmal MDF en latten in het tafelblad', materiaal: 'MDF 12 mm; vurenhout 28 x 44', maken: 'Lasersnijden (mal); zagen en lijmen (latten)', massa: '—', schaal: '1:5, 1:10, 2:1', blad });
  return b.svg();
}

/** samenstelling: opengewerkte isometrie met ballonnen en de stuklijst */
function samenstellingBlad(blad: string): { svg: string; stuklijst: string[][] } {
  const asm = open(`${DIR}/Afzuiging.kcad`) as Document & { components: Component[] };
  // opengewerkt (8.1): rooster, klikkader, cassette en ledkap omhoog, bodemplaat met ventilator omlaag, de knop opzij
  const op = (c: Component): [number, number, number] => {
    const [x, y, z] = c.position;
    const id = c.id;
    if (id === 'a2') return [x, y + 230, z];
    if (id === 'a6k' || /^a6p\d$/.test(id)) return [x, y + 190, z];
    if (id === 'a3' || id === 'a3n') return [x, y + 140, z];
    if (id === 'aled1') return [x, y + 100, z];
    if (id === 'a3l') return [x, y + 75, z];
    if (id === 'a3f') return [x, y + 60, z];
    if (/^a6m\d/.test(id)) return [x, y + 30, z];
    if (/^as5\d/.test(id)) return [x, y + 60, z];
    if (['a4', 'a5'].includes(id) || /^as4\d|^asv\d/.test(id)) return [x, y - 140, z];
    if (id === 'a20' || id === 'a22') return [x, y - 70, z - 60];
    if (/^a(7|8|12|14|15|dkr?\d|dn\d|sd\d|sk\d|sdk\d|su\d)$/.test(id)) return [x, y + 40, z - 300];
    return [x, y, z];
  };
  const comps = asm.components.map((c) => ({ ...c, position: op(c) }));
  const doc = { ...asm, components: comps } as Document;
  const g = projectedView(doc, 'isometric');
  const b = new Blad();
  const s = Math.min(235 / (g.max[0] - g.min[0]), 200 / (g.max[1] - g.min[1]));
  const c: P = [148, 162];
  const T = teken(b, g, s, c, { hartlijnen: false });
  // stuklijst: één regel per onderdeel (naam zonder <n>), aantal
  const naamVan = (c2: Component) => c2.name.replace(/<\d+>$/, '');
  const groepen = new Map<string, Component[]>();
  for (const c2 of comps) { const n = naamVan(c2); groepen.set(n, [...(groepen.get(n) ?? []), c2]); }
  const tekeningVan: Record<string, string> = Object.fromEntries(DELEN.map((dd) => [open(`${DIR}/${dd.f}`).name, dd.nr]));
  const rijen = [...groepen.entries()].map(([naam, cs], i) => {
    const doc2 = cs[0].part as Document;
    const mat = (doc2.material?.name ?? '—');
    const nr = tekeningVan[doc2.name] ?? (/^M[\d,]+ x |DIN|zelftappend|cilinderkop/.test(naam) ? 'norm' : 'koop');
    return { pos: i + 1, naam, aantal: cs.length, mat, nr, ids: cs.map((x) => x.id) };
  });
  // ballonnen bij een zichtbaar punt van het eerste exemplaar
  const bodies = modelBodies(doc);
  const fr = viewFrame('isometric');
  const anchors = visibleAnchors(bodies.map((x) => ({ id: x.id, geometry: x.geometry })), fr);
  const ankers = rijen.map((r) => anchors.get(r.ids[0]) ?? anchors.get(r.ids.find((id) => anchors.has(id)) ?? '') ?? ([0, 0] as [number, number])).map((a) => T.to(a));
  const lay = layoutBalloons(ankers, { x: T.x0 - 6, y: T.y0 - 6, w: T.x1 - T.x0 + 12, h: T.y1 - T.y0 + 12 }, 'square', { offset: 8, gap: 7.5 });
  lay.positions.forEach((p, i) => {
    b.lijn(ankers[i], p, 0.18); b.cirkel(ankers[i], 0.5, 0.5);
    b.el.push(`<circle cx="${p[0].toFixed(2)}" cy="${(H - p[1]).toFixed(2)}" r="3.2" fill="#fff" stroke="#111" stroke-width="0.35"/>`);
    b.tekst([p[0], p[1] - 1.1], String(rijen[i].pos), 3, 'middle', { vet: true });
  });
  // stuklijst rechts
  const x0 = 280, kol = [x0, x0 + 8, x0 + 16, x0 + 72, x0 + 118];
  let y = 280;
  b.tekst([x0, y], 'Stuklijst', 3.4, 'start', { vet: true });
  y -= 5;
  const kop = ['Pos', 'Aant.', 'Benaming', 'Materiaal / type', 'Tek.'];
  kop.forEach((t, i) => b.tekst([kol[i], y], t, 2.3, 'start', { vet: true }));
  b.lijn([x0, y - 1.2], [x0 + 125, y - 1.2], 0.25);
  const h2 = Math.min(4.2, (y - 58) / rijen.length);
  for (const r of rijen) {
    y -= h2;
    const kort = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
    [String(r.pos), String(r.aantal), kort(r.naam, 34), kort(r.mat, 30), r.nr].forEach((t, i) => b.tekst([kol[i], y], t, 2.1));
  }
  b.tekst([24, 280], 'Opengewerkte isometrie (schaal vrij)', 3.2, 'start', { vet: true });
  kader(b, { nr: 'AFZ-00', naam: 'Samenstelling afzuiging (alles in één doos) en knop', materiaal: 'zie stuklijst', maken: 'Montage volgens het bouwschema', massa: '—', schaal: 'vrij', blad });
  return { svg: b.svg(), stuklijst: rijen.map((r) => [String(r.pos), String(r.aantal), r.naam, r.mat, r.nr]) };
}

/** samenstelling in doorsnede (vlak z = 0, van voren gezien): hoe alles in elkaar zit */
function doorsnedeBlad(blad: string): string {
  const asm = open(`${DIR}/Afzuiging.kcad`) as Document & { components: Component[] };
  const doc = { ...asm, components: asm.components.filter((c) => !/^a(7|8|12|14|15|dkr?\d|dn\d|sd\d|sk\d|sdk\d|su\d)$/.test(c.id)) } as Document;
  // P2-19: de snede ligt 4 mm naast het midden, niet in de dwarsrib van het vingerrooster (anders lijkt het massief)
  const sec = { parentId: 't', parentType: 'top' as DrawingViewType, axis: 'h' as const, at: 4, flip: true, label: 'B', autoHatch: true };
  const alles = sectionGeometry(doc, sec);
  const koop = /^(a5|a3n|a3f|a3l|aled2|akr\d|adkr\d|an\d|a18|a20|a22|avi\d|a6m\d|as\w*\d)$/; // 8.1: koopdelen en normdelen
  const eigen = sectionGeometry({ ...doc, components: (doc as Document & { components: Component[] }).components.filter((c) => !koop.test(c.id)) } as Document, sec);
  const g: ViewGeo = { ...alles, hatch: eigen.hatch, hatchVar: eigen.hatchVar };
  const b = new Blad();
  const s = 1;
  const T = teken(b, g, s, [190, 165]); // 8.1: 296 breed, de bladlijnen blijven binnen het kader
  b.maatH(T.x0, T.x1, T.y1, T.y1 + 10, getal(g.max[0] - g.min[0]));
  b.maatV(T.y0, T.y1, T.x0, T.x0 - 10, getal(g.max[1] - g.min[1]));
  // het blad (34 mm) als dunne lijnen ter oriëntatie
  const yb = T.to([0, 0])[1], yo = T.to([0, -m.blad])[1];
  for (const [x1, x2] of [[T.x0 - 15, T.to([-m.uitsparing.b / 2, 0])[0]], [T.to([m.uitsparing.b / 2, 0])[0], T.x1 + 15]]) {
    b.lijn([x1, yb], [x2, yb], 0.25, 'stroke-dasharray="3 1.5"'); b.lijn([x1, yo], [x2, yo], 0.25, 'stroke-dasharray="3 1.5"');
  }
  b.tekst([T.x1 + 1, yb + 2], 'blad 34 mm', 2.6); // rechts: links staat de maat van de hoogte
  b.maatV(yo, T.y0, T.x1, T.x1 + 10, getal(-m.blad - M.onder));
  b.tekst([T.x1 + 13, (yo + T.y0) / 2 - 18], 'onder het blad', 2.4, 'start', { hoek: 90 });
  b.tekst([150, T.y1 + 18], 'Doorsnede B-B, 4 mm voor het midden (van voren gezien)', 3.4, 'middle', { vet: true });
  const regels = [
    'Van boven naar onder:',
    '1  RVS-plaat met LB-rooster op het bovenframe (ingeprinte magneten), het klikkader over de M4-koppen',
    `2  filtercassette ${2 * m.filter.x} x ${2 * m.filter.z} met het nagelfilter 175 x 175 x 10 op de foamband, rondom de lip; ledgoot met ledstrip en kap`,
    `3  instroomplaat met steunrand en geleiderand, instroomtuit (R${m.inlaat.tuit.R}, keel Ø${2 * m.inlaat.tuit.keel}) met vingerrooster tot 10 mm boven de waaier`,
    `4  radiale ventilator San Ace C225 (48 V), ${getal(m.inlaat.top - m.inlaat.dikte - m.fan.top)} mm onder de instroomplaat; erachter het vak met de adapter en de print`,
    '5  vlakke bodemplaat met de motor in een kom (4 x M4 x 8), kap en ribben, ringsleuven en uitlaatsleuven',
    'Klauwen M4 met rubber in de vier hoeken klemmen onder het blad.',
  ];
  let ty = 92; // linksonder, onder de doorsnede en links van het titelblok (binnen het kader, ISO 5457)
  regels.push('Koopdelen (ventilator, filter, foam, rubber, adapter, print) niet gearceerd.');
  for (const r of regels) { b.tekst([26, ty], r, 2.7); ty -= 5.5; }
  kader(b, { nr: 'AFZ-00', naam: 'Samenstelling in doorsnede', materiaal: 'zie stuklijst', maken: 'Montage volgens het bouwschema', massa: '—', schaal: '1:1', blad });
  return b.svg();
}

describe('tekeningen', () => {
  it.skipIf(!process.env.AFZUIGING_TEKENINGEN)('werktekeningen, samenstelling en tafelblad', () => {
    mkdirSync(UIT, { recursive: true });
    const totaal = DELEN.length + 4;
    // AFZUIGING_ALLEEN=AFZ-00-doorsnede,AFZ-05: alleen die bladen opnieuw (8.1: de samenstelling alleen duurt bijna een uur)
    const alleen = process.env.AFZUIGING_ALLEEN?.split(',');
    const maak = (f: string) => !alleen || alleen.some((a) => f.startsWith(a));
    if (maak('AFZ-00-samenstelling')) {
      const sam = samenstellingBlad(`1 / ${totaal}`);
      writeFileSync(`${UIT}/AFZ-00-samenstelling.svg`, sam.svg);
      const csv = (v: string) => (/[;"]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const regels = [['Pos', 'Aantal', 'Benaming', 'Materiaal / type', 'Tekening'], ...sam.stuklijst].map((r) => r.map(csv).join(';'));
      writeFileSync(`${UIT}/stuklijst.csv`, `﻿${regels.join('\r\n')}\r\n`); // met BOM en CRLF: Excel opent het meteen goed
      expect(sam.stuklijst.length).toBeGreaterThan(20);
    }
    if (maak('AFZ-00-doorsnede')) writeFileSync(`${UIT}/AFZ-00-doorsnede.svg`, doorsnedeBlad(`2 / ${totaal}`));
    DELEN.forEach((d, i) => {
      const f = `${d.nr}-${d.naam.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}.svg`;
      if (maak(f)) writeFileSync(`${UIT}/${f}`, onderdeelBlad(d, `${i + 3} / ${totaal}`));
    });
    if (maak('AFZ-20')) writeFileSync(`${UIT}/AFZ-20-tafelblad.svg`, tafelbladBlad(`${totaal - 1} / ${totaal}`));
    if (maak('AFZ-21')) writeFileSync(`${UIT}/AFZ-21-freesmallen-en-latten.svg`, malBlad(`${totaal} / ${totaal}`));
  }, 10800000); // 7.4: op een drukke machine (andere agenten) duurde het 36 min; 8.1: de samenstelling is groter (meer dan 60 min)
});
