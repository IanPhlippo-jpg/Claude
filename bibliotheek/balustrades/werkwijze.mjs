// Werkwijze en uren van een balustrade: de stappen in de werkplaats (zagen, staanders op de voetplaat, vulling lassen,
// handregel in verstek, klemgaten, coaten of verzinken) en op de werf (uitzetten, boren, verankeren, stellen, glas).
// De uren zijn ervaringswaarden voor één lasser (SCHATTING, instelbaar). Elke stap verdeelt zijn uren over de
// categorieën van de prijs (basis, hoek, trap, glas, zij, buiten, plaatsen). Node en browser.
import { keel, keelDun } from './bereken.mjs';
import { PROFIEL } from './onderdelen.mjs';

export const UREN = {
  voorbereiden: 1.0, // tekening, materiaal klaarleggen, mal op de lastafel
  zaagPerStuk: 0.05, // zagen, ontbramen, merken
  voetplaat: 0.3, // per staander: haaks op de voetplaat hechten en rondom lassen
  console: 0.5, // per staander: 2 afstandhouders en de console
  regel: 0.15, // per regel tussen twee staanders
  spijl: 0.07, // per spijl: hechten, MIG aan beide kanten, slijpen
  staaf: 0.12, // per horizontale staaf
  plaat: 0.5, // per plaat of plint: passen, hechten om de 150, onderbroken lassen
  handregelPerM: 0.2, // handregel op de staanders lassen en slijpen
  verstek: 0.4, // per hoek of knik: verstek passen, doorlassen, vlak slijpen
  trapMal: 1.0, // per trap: de helling op de lastafel uitzetten
  trapFactor: 0.35, // extra op de uren van de schuine stukken
  klemgat: 0.1, // per klem: gat Ø11 boren, blindklinkmoer M8 zetten
  uprofiel: 0.3, // per stuk U-profiel: zagen, ontbramen, gaten nakijken
  coatKlaar: 0.6, // ontvetten, merken, naar de coater of verzinkerij
  plaatsenPerM: 1.5, // op de werf, per meter: uitzetten, boren, verankeren, stellen
  glasPerPlaat: 0.4, // op de werf: glas plaatsen (2 personen)
  zijFactor: 0.3, // extra op het plaatsen bij zijmontage (boren in de vloerrand, stellen)
  dakKnik: 0.8, // per afschuining onder het dak: helling op de lastafel uitzetten, knik in verstek passen en doorlassen
  dakStuk: 0.05, // per schuin gezaagd stuk onder het dak (spijl, staaf, staander, handregel): extra zagen en passen
  muurplaat: 0.5, // per muurplaat: regels en handregel erop passen en lassen
  dakPlaatsen: 0.5, // op de werf, per afschuining: helling en hoogte nameten, stellen onder het dak, muurplaat verankeren
  // P2-15: de vaste post per opdracht (SCHATTING, instelbaar)
  opmeten: 1.5, // bij de klant opmeten (ondergrond, opbouw, randen), foto's
  tekenen: 1.5, // offerte, tekening nakijken, bestellen
  ritten: 3, // aantal ritten: coater of verzinkerij heen en terug (2), werf (1)
  ritUren: 1.0, // per rit, laden en lossen inbegrepen
  opruimen: 1.0, // werkplaats en werf opruimen, afval
  glasPersonen: 2, // glas plaatsen met 2 personen (zuignappen)
  ontluchtGat: 0.03, // per ontluchtingsgat boren en ontbramen
  werfnaad: 0.4, // per werfnaad: lip boren in de werkplaats, op de werf bouten en stellen
  plaatsenPersonen: 1, // plaatsen per meter is voor 1 persoon
  // uiteinden, bochten en overgang (2026-11-28, SCHATTING)
  buigen: 0.5, // per bocht: buigmachine afstellen, buigen, nameten (of uitbesteden: ± € 35 per eenvoudige bocht, hausjournal.net)
  krul: 2.5, // per krul: platstaal warm smeden op een krulmal, uitrichten
  kap: 0.25, // per kap of eindplaatje: passen, rondom lassen, vlak slijpen
  flens: 0.3, // per flens, rozet of muurplaat aan een uiteinde: passen en lassen
  boogVeld: 1.0, // per gebogen hoek: de boog op de lastafel uitzetten, spijlen radiaal plaatsen
  zwanenhals: 1.0, // de S-bocht op de knikpaal passen en lassen
  muurAnker: 0.2, // op de werf: per anker in de muur boren, zetten, aanspannen
  hout: 0.3, // per meter eiken leuning: op maat, schroefgaten in het zadel, vastschroeven, kopse kanten afwerken
};

const r2 = (x) => Math.round(x * 100) / 100;
/** de vaste post per opdracht in uren (opmeten, tekenen, ritten, opruimen) */
export const vastUren = (U = UREN) => (U.opmeten ?? 0) + (U.tekenen ?? 0) + (U.ritten ?? 0) * (U.ritUren ?? 0) + (U.opruimen ?? 0);
const gw = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');

/** de stappen met hun uren en categorieën */
export function stappen(o, sl, U = UREN) {
  const k = o.k, S = [], P = sl.posities, tel = (rol) => P.filter((p) => p.rol === rol).reduce((t, p) => t + p.n, 0);
  const telTrap = (rol) => o.delen.filter((d) => d.rol === rol && d.cat === 'trap').length;
  const stap = (titel, cats, tekst, proces = '') => { const c = Object.fromEntries(Object.entries(cats).filter(([, u]) => u > 0).map(([a, u]) => [a, r2(u)])); S.push({ titel, uren: r2(Object.values(c).reduce((t, u) => t + u, 0)), cats: c, tekst, proces }); };
  const stukken = P.filter((p) => p.soort === 'staaf' || p.soort === 'koopstaaf').reduce((t, p) => t + p.n, 0);
  const nSt = o.staanders.length, zij = k.bevestiging === 'zij', trap = k.vorm === 'trap', m = o.lengte / 1000, nHoek = o.hoeken + o.knikken;
  stap('Opdracht: opmeten, offerte, ritten', { opdracht: vastUren(U) }, `Opmeten bij de klant (ondergrond: ${k.ondergrond ?? 'beton'}, opbouw ${k.opbouw ?? 0} mm, randen en hoogtes; ${U.opmeten} u), offerte en tekening (${U.tekenen} u), ${U.ritten} ritten (coater of verzinkerij heen en terug, werf; ${U.ritUren} u per rit), opruimen (${U.opruimen} u).`);
  stap('Voorbereiden en zagen', { basis: U.voorbereiden + stukken * U.zaagPerStuk }, `Zaag de ${stukken} stukken volgens de zaaglijst en het zaagplan (staven van 6 m). Schuine stukken langs de trap op ${trap ? gw((Math.atan(k.optrede / k.aantrede) * 180) / Math.PI) : 0}°, de handregel in verstek op de hoeken. Ontbramen en elk stuk merken met zijn positienummer.`);
  if (k.soort === 'glasU') {
    stap('U-profiel op maat', { basis: tel('uprofiel') * U.uprofiel }, `Zaag de ${tel('uprofiel')} stukken U-profiel (alu, zaagblad voor aluminium), verstek op de hoeken. Controleer de voorgeboorde gaten (anker om de ${o.ankerAfstand} mm) en boor bij waar nodig Ø11. Niet lassen, niet coaten: het profiel is geanodiseerd.`, 'zagen');
  } else {
    const aSt = o.staander ? keel(PROFIEL[o.staander.prof]) : 4;
    if (zij) stap('Staanders met console en afstandhouders', { zij: nSt * U.console }, `${nSt} staanders: las 2 afstandhouders (koker 40x40x3, 30 lang) haaks op de staander, 40 en 210 mm onder de vloerpas, en de console (lasergesneden, ${o.staander?.voet.b} x 230 x ${o.staander?.voet.t}) erop. Hoeklas a3 rondom (ISO 2553). Gebruik een mal zodat alle consoles even ver van de top staan.`, 'MAG');
    else stap('Staanders op de voetplaat', { basis: nSt * U.voetplaat }, `${nSt} staanders haaks op de voetplaat (${o.staander?.voet.b} x ${o.staander?.voet.l} x ${o.staander?.voet.t}, lasergesneden met ${o.staander?.voet.gaten.length} ankergaten). Hecht, controleer haaks met de winkelhaak in 2 richtingen, en las rondom (hoeklas a${aSt}, zoals de berekening en het lasblad).${k.vorm === 'trap' ? ' Langs de trap staat elke staander op een trede: lengte per staander volgens het plaatsingsblad.' : ''}`, 'MAG');
    const reg = tel('onderregel') + tel('bovenregel');
    if (reg) stap('Regels tussen de staanders', { basis: reg * U.regel, trap: (telTrap('onderregel') + telTrap('bovenregel')) * U.regel * U.trapFactor }, `${reg} regels (koker 40x20x2): leg de staanders op de lastafel op hun afstand, hecht de regels haaks (langs de trap op de helling, schuin gezaagd) en las ze rondom (a${keelDun(2)}: wand 2 mm).`, 'MAG');
    if (tel('spijl')) stap('Spijlen lassen', { basis: tel('spijl') * U.spijl, trap: telTrap('spijl') * U.spijl * U.trapFactor }, `${tel('spijl')} spijlen tussen de onderregel en de ${tel('bovenregel') ? 'bovenregel' : 'handregel'}: gebruik een latje met de tussenruimte als mal, hecht onder en boven, las rondom (a${keelDun(2)}: de regel heeft een wand van 2 mm) en slijp de lassen vlak. Langs de trap staan de spijlen verticaal en zijn ze schuin gezaagd.`, 'MAG');
    if (tel('staaf')) stap('Horizontale staven lassen', { basis: tel('staaf') * U.staaf, trap: telTrap('staaf') * U.staaf * U.trapFactor }, `${tel('staaf')} staven tussen de staanders: afstandsblokjes als mal, hecht beide uiteinden en las rondom (a${keelDun(3)}: wand van de staander 3 mm). Langs de trap lopen ze evenwijdig met de helling.`, 'MAG');
    const pl = P.filter((p) => p.rol === 'plaat' || p.rol === 'plint' || p.rol === 'trapplint').reduce((t, p) => t + p.n, 0), tp = P.filter((p) => p.rol === 'trapplint').reduce((t, p) => t + p.n, 0);
    if (pl) stap('Platen inlassen', { basis: (pl - tp) * U.plaat, trap: tp * U.plaat }, `${pl} platen (lasergesneden, ${[...new Set(P.filter((p) => /plaat|plint/.test(p.rol)).map((p) => p.t))].join(' en ')} mm)${tp ? `, waarvan ${tp} trapplinten die de treden volgen (onder de onderregel, 30 mm boven de treden)` : ''}: in het midden van de staander, ${k.plaats === 'buiten' ? 'rondom doorgelast (verzinken: geen spleten waar beitszuur blijft zitten)' : 'hechten om de 150 mm aan beide kanten en onderbroken lassen 30/150 (zodat de plaat niet trekt)'}; a${keelDun(P.find((p) => /plaat|plint/.test(p.rol))?.t ?? 3)}.`, 'MAG');
    stap('Handregel lassen', { basis: m * U.handregelPerM + (k.hr === 'hout' ? m * (U.hout ?? 0) : 0), hoek: Math.max(0, o.hoeken - (o.bogen?.length ?? 0)) * U.verstek, trap: o.knikken * U.verstek + (trap ? U.trapMal : 0) }, `Leg de handregel (${PROFIEL[o.hrProf]?.naam ?? 'plat 50x8'}${k.hr === 'hout' ? ' op het zadel plat 40x8: eerst het zadel lassen, na het coaten de eik vastschroeven om de 300 mm' : ''}) op de staanders; ${nHoek ? `${nHoek} verstek${nHoek > 1 ? 'ken' : ''} doorlassen (V-naad) en vlak slijpen; ` : ''}las hem op elke staander (hoeklas a3 aan beide kanten). ${k.soort === 'glasstaal' && k.hr === 'rond' ? 'Inox handregel: niet lassen, op de dragers schroeven.' : ''}`, 'MAG / TIG');
    if (o.klemmen.length) stap('Gaten voor de glasklemmen', { glas: o.klemmen.length * U.klemgat }, `${o.klemmen.length} gaten Ø11 in de staanders (2 per kant per glasplaat), blindklinkmoer M8 zetten. Na het coaten: de klemmen losjes vastzetten.`, 'boren');
    const nGat = o.delen.reduce((t, d) => t + (d.ontlucht?.length ?? 0), 0);
    if (o.st.staander !== 'inox') stap(k.plaats === 'buiten' ? 'Naar de verzinkerij en de coater' : 'Klaarmaken voor de coater', k.plaats === 'buiten' ? { basis: U.coatKlaar + m * 0.05 + nGat * U.ontluchtGat, buiten: 0.5 } : { basis: U.coatKlaar + m * 0.05 + nGat * U.ontluchtGat }, k.plaats === 'buiten' ? `Buiten: boor de ${nGat} ontluchtingsgaten Ø10 volgens de stukbladen (elke staander diagonaal onder en boven, en achter elke regel; EN ISO 14713-2), ontvetten, naar de verzinkerij (thermisch verzinken, EN ISO 1461), dan duplex poedercoaten. Ankergaten en klinkmoeren afstoppen.` : `Boor de ${nGat} ontluchtingsgaten Ø6 volgens de stukbladen (een gesloten koker gast uit in de oven), ontvetten, de klinkmoeren en ankergaten afstoppen, merken. Laten stralen en poedercoaten.`);
  }
  // uiteinden, bochten en overgang (opties-catalogus.mjs)
  const gebogen = o.delen.filter((d) => d.buig), nBocht = gebogen.reduce((t, d) => t + d.buig.bochten.filter((b) => !b.krul).length, 0), nKrul = gebogen.reduce((t, d) => t + d.buig.bochten.filter((b) => b.krul).length, 0);
  const nKap = o.platen.filter((p) => ['kap', 'eindplaat'].includes(p.rol)).length + (o.kappen ?? []).length, nFlens = o.platen.filter((p) => ['flens', 'rozet'].includes(p.rol) || (p.rol === 'muurplaat' && p.cat === 'eind')).length, nBoog = o.bogen?.length ?? 0, zh = o.overgang?.soort === 'zwanenhals';
  if (nBocht + nKrul + nKap + nFlens + nBoog) {
    const einden = ['begin', 'eind'].map((x) => `${x === 'begin' ? 'begin' : 'einde'}: ${k[x]}${k[x + 'Uitloop'] ? ` (doorloop ${k[x + 'Uitloop']} mm)` : ''}`).join('; ');
    stap('Uiteinden, bochten en overgang', { eind: gebogen.filter((d) => d.cat === 'eind').reduce((t, d) => t + d.buig.bochten.filter((b) => !b.krul).length, 0) * U.buigen + nKrul * U.krul + nKap * U.kap + nFlens * U.flens, hoek: gebogen.filter((d) => d.cat === 'hoek').reduce((t, d) => t + d.buig.bochten.length, 0) * U.buigen + nBoog * U.boogVeld, trap: gebogen.filter((d) => d.cat === 'trap').reduce((t, d) => t + d.buig.bochten.length, 0) * U.buigen + (zh ? U.zwanenhals : 0) },
      `${einden}. ${nBocht ? `${nBocht} bocht${nBocht > 1 ? 'en' : ''} koud buigen volgens de buiglijst (straal op het hart, klemlengte 100 mm aan elke kant laten staan en na het buigen afzagen; of uitbesteden)` : ''}${nKrul ? `${nBocht ? '; ' : ''}${nKrul} krul${nKrul > 1 ? 'len' : ''} warm smeden op de krulmal` : ''}${nKap ? `; ${nKap} kap${nKap > 1 ? 'pen' : ''} of eindplaatjes rondom lassen en vlak slijpen` : ''}${nFlens ? `; ${nFlens} flenzen, rozetten of muurplaten aan de uiteinden lassen` : ''}${nBoog ? `; ${nBoog} gebogen hoek${nBoog > 1 ? 'en' : ''}: boog op de lastafel uitzetten, spijlen radiaal` : ''}${zh ? '; zwanenhals op de knikpaal passen en doorlassen' : ''}.`, 'buigen / MAG');
  }
  // onder het dak
  const nDak = o.dakKnikken ?? 0;
  if (nDak) {
    const nSchuin = o.delen.filter((d) => d.dak).length + o.panelen.filter((p) => p.uv && p.rol !== 'glas').length, nMuur = o.platen.filter((p) => p.rol === 'muurplaat' && p.cat !== 'eind').length;
    const hk = o.dak.filter((e) => e.nodig).map((e) => `${e.kant === 'begin' ? 'begin' : 'einde'} ${gw(e.hoek, 0)}°, muur ${e.muur} mm, schuin stuk ${Math.round(e.xs)} mm`).join('; ');
    stap('Afschuining onder het dak', { dak: nDak * U.dakKnik + nSchuin * U.dakStuk + nMuur * U.muurplaat }, `${hk}. Zet de helling op de lastafel uit (mal met de hoek). ${nSchuin} schuine stukken: ${k.soort === 'glasU' ? 'de U-handregel volgt het dak met een verbinder op de knik' : 'spijlen, staanders en staven op de helling gezaagd; de handregel aan de muur verticaal en op de knik in verstek (de helft van de helling), doorlassen (V-naad) en vlak slijpen'}.${nMuur ? ` ${nMuur} muurplaat${nMuur > 1 ? 'en' : ''} 80 x 8: de regels en de handregel erop lassen.` : ''}`, 'MAG');
  }
  // op de werf
  const nGlas = P.filter((p) => p.soort === 'glas').reduce((t, p) => t + p.n, 0);
  const nNaad = k.soort === 'glasU' ? 0 : o.werfnaden?.length ?? 0, pers = U.glasPersonen ?? 2;
  const nMuurEind = (o.muurAnkers ?? []).filter((x) => x.cat === 'eind').length;
  stap('Plaatsen', { plaatsen: m * U.plaatsenPerM * (U.plaatsenPersonen ?? 1) + nGlas * U.glasPerPlaat * pers + nDak * (U.dakPlaatsen ?? 0) + nNaad * (U.werfnaad ?? 0) + nMuurEind * (U.muurAnker ?? 0), zij: zij ? m * U.plaatsenPerM * U.zijFactor : 0 }, `${zij ? 'Zijmontage: boor de ankers in de vloerrand' : 'Bovenop de vloer: zet de voetplaten uit'} volgens het plaatsingsblad, ${o.ankers.length} ankers, stel waterpas en loodrecht met uitvulplaatjes${nNaad ? `, ${nNaad} werfnaden bouten (lip en insteekmof${o.werfnaden.some((x) => x.uitzet) ? '; de uitzetvoeg met 10 mm speling in de sleufgaten' : ''})` : ''}${nMuurEind ? `, ${nMuurEind} ankers M10 in de muur aan de uiteinden` : ''}${nGlas ? `, plaats ${nGlas} glasplaten (${pers} personen, zuignappen: ${U.glasPerPlaat} u per plaat per persoon)` : ''}.${nDak ? ' Onder het dak: meet eerst de helling en de hoogte aan de muur na (plaatsingsblad) en houd de spleet tot het dak.' : ''}`);
  return S;
}
