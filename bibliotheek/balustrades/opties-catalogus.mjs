// De catalogus van de detailopties van een balustrade (keuze van Ian op 2026-11-28): het begin en het einde (paal,
// kap, tegen de muur, terug naar de muur of de paal, krul, afgeronde uitloop), de hoeken (verstek of gebogen, binnen-
// of buitenhoek), de overgang trap-bordes (knik, boog, zwanenhals) en het leuningprofiel. Per optie een Nederlandse
// titel, één zin wat ze doet en wanneer je ze kiest, en voor welke soort, bevestiging en plaats ze geldt. geldig()
// zegt of een optie past bij de huidige keuzes en zo niet, waarom niet (de tegel wordt grijs met die reden). Gewone
// gegevens, werkt in Node en in de browser.
import { PROFIEL, BUIG, SOORTEN } from './onderdelen.mjs';

/** het profiel van elke leuningkeuze (id in k.handregel / k.hr) */
export const LEUNINGEN = {
  plat: { titel: 'Platstaal 50x8', uitleg: 'Een plat liggende strip: licht en strak, maar niet rond te grijpen.', prof: 'plat50x8', voor: 'spijlen, staven, glas met staanders' },
  rond: { titel: 'Ronde buis Ø42,4', uitleg: 'Ligt goed in de hand (Ø 40-50 mm, CAWaB); de standaard langs een trap.', prof: 'buis42', voor: 'alle soorten (bij glas: inox op dragers; U-profiel: Q-railing)' },
  rond48: { titel: 'Ronde buis Ø48,3', uitleg: 'Steviger en voller in de hand; voor lange velden en publieke gebouwen.', prof: 'buis48', voor: 'spijlen en staven' },
  koker: { titel: 'Koker 50x30', uitleg: 'Rechthoekige koker, liggend: strak en stijf, de vulling hangt eronder.', prof: 'koker50x30x3', voor: 'spijlen, staven, glas met staanders' },
  inox: { titel: 'Inox Ø42,4 op dragers', uitleg: 'Geslepen inox op dragers boven een stalen bovenregel: niet coaten, blijft mooi in de hand.', prof: 'inox42', voor: 'spijlen en staven' },
  hout: { titel: 'Eik op stalen zadel', uitleg: 'Een eiken leuning 70x27 geschroefd op een stalen zadel: warm in de hand, alleen binnen.', prof: 'eik70x27', voor: 'spijlen en staven, binnen' },
  geen: { titel: 'Geen leuning', uitleg: 'Alleen glas: het strakst; alle bladen gehard en een attest van de resttrouw na breuk.', prof: null, voor: 'glas in een U-profiel' },
};

/** de keuzes voor het begin en het einde */
export const EINDEN = {
  paal: { titel: 'Eindpaal onder de leuning', uitleg: 'De leuning loopt over de laatste paal en is aan het einde dicht gelast. De standaard.', groep: 'paal' },
  'paal-vlak': { titel: 'Paal met vlakke kap', uitleg: 'De eindpaal steekt 40 mm boven de leuning en krijgt een gelaste vlakke kap; de leuning stopt tegen de paal.', groep: 'paal' },
  'paal-bol': { titel: 'Paal met bolle kap', uitleg: 'Zoals de vlakke kap, met een gesmede bolle kap: klassiek, voor een trap of een terras.', groep: 'paal' },
  'paal-schuin': { titel: 'Paal met schuine kap', uitleg: 'Bovenkant 30° afgeschuind en dicht gelast: regenwater loopt af, goed voor buiten.', groep: 'paal' },
  'muur-plaat': { titel: 'Tegen de muur: muurplaat', uitleg: 'Geen eindpaal: een muurplaat 80 x 8 met 2 of 3 ankers in de muur, leuning en regels erop gelast.', groep: 'muur' },
  'muur-flens': { titel: 'Tegen de muur: flenzen', uitleg: 'Leuning en regels lopen tot tegen de muur, elk met een gelaste flens en 2 ankers: het lichtst.', groep: 'muur' },
  'terug-muur': { titel: 'Leuning terug naar de muur', uitleg: 'De leuning draait aan het einde 90° naar de muur naast de loopzone en zit daar met een rozet vast: geen vrij einde.', groep: 'terug' },
  'terug-paal': { titel: 'Leuning terug naar de paal', uitleg: 'De leuning loopt voorbij de paal, buigt naar beneden en terug en is op de paal gelast: een gesloten lus.', groep: 'terug' },
  krul: { titel: 'Krul', uitleg: 'Het platstaal krult aan het einde naar beneden en naar binnen (warm gesmeed op een mal): klassiek en dicht.', groep: 'rond' },
  rond: { titel: 'Afgeronde uitloop', uitleg: 'De leuning buigt aan het einde in een ronde bocht naar beneden; het uiteinde is dicht gelast.', groep: 'rond' },
};
/** horizontale doorloop van de leuning voorbij de eindpaal (mm) */
export const UITLOPEN = [0, 300, 400];
/** de keuzes per hoek */
export const HOEKTYPES = {
  verstek: { titel: 'Hoek in verstek', uitleg: 'Leuning en regels in verstek gezaagd, doorgelast en vlak geslepen; een hoekpaal op de hoek. De standaard.' },
  gebogen: { titel: 'Gebogen hoek', uitleg: 'Leuning en regels in een boog met een straal naar keuze, een paal aan elk einde van de boog en de spijlen in de boog.' },
};
export const HOEKZIJDEN = {
  vide: { titel: 'Binnenhoek (rond een vide)', uitleg: 'De lijn draait naar de val-kant: de balustrade omsluit een vide of trapgat.' },
  balkon: { titel: 'Buitenhoek (rond een terras)', uitleg: 'De lijn draait weg van de val-kant: de balustrade loopt rond de hoek van een terras of balkon.' },
};
/** stralen om uit te kiezen voor een gebogen hoek (mm, op de lijn) */
export const HOEKSTRALEN = [150, 200, 300, 500, 800];
/** de overgang van de trap naar het bordes (de vide na de trap) */
export const OVERGANGEN = {
  knik: { titel: 'Knik in verstek', uitleg: 'De leuning knikt op de laatste trede in verstek (de helft van de trapknik). De standaard.' },
  boog: { titel: 'Vloeiende boog', uitleg: 'De leuning buigt in een boog van de trap naar het bordes: geen scherpe knik onder de hand.' },
  zwanenhals: { titel: 'Zwanenhals', uitleg: 'Langs de trap lager (900-1000 mm), op het bordes 1100 mm: de leuning stijgt in een S-bocht op de knikpaal.' },
};
export const TRAPHOOGTES = [900, 950, 1000];

/** de kleinste buigstraal (mm) van een profiel in een vlak ('zacht' of 'hard'), of null als het niet buigt */
export const rMin = (prof, vlak = 'zacht') => BUIG[prof]?.[vlak] ?? (PROFIEL[prof]?.hout ? null : null);
/** het staalprofiel van de leuning (zoals model.mjs hrProfiel) */
export const leuningProf = (k) => (k.hr === 'rond' ? (k.soort === 'glasstaal' ? 'inox42' : 'buis42') : k.hr === 'rond48' ? 'buis48' : k.hr === 'koker' ? 'koker50x30x3' : k.hr === 'inox' ? 'inox42' : k.hr === 'hout' ? 'eik70x27' : k.hr === 'geen' ? null : 'plat50x8');
/** hoe het leuningprofiel in een vlak buigt: in het verticale vlak (naar beneden) of in het grondvlak (op de hoek) */
export const buigVlak = (k, waar) => {
  // een liggend plat of een liggende koker buigt naar beneden langs de zachte as, in het grondvlak langs de harde as
  if (k.hr === 'plat' || k.hr === 'koker') return waar === 'plan' ? 'hard' : 'zacht';
  return 'zacht';
};
const ok = { ok: true, reden: '' }, nee = (reden) => ({ ok: false, reden });
const heeftDak = (k, kant) => !!k[kant === 'begin' ? 'dakBegin' : 'dakEind'];

/**
 * past een optie bij de keuzes k (genormaliseerd: soort, hr, plaats, vorm, dakBegin/dakEind)? wat = 'einde' | 'hoek' |
 * 'overgang' | 'leuning'; kant = 'begin' of 'eind' (einde); geeft { ok, reden }
 */
export function geldig(wat, id, k, kant = 'begin') {
  const S = SOORTEN[k.soort], glasU = k.soort === 'glasU', prof = leuningProf(k);
  if (wat === 'leuning') {
    if (!LEUNINGEN[id]) return nee('Onbekend profiel.');
    if (!S.handregels.includes(id)) return nee(glasU ? 'Bij glas in een U-profiel hoort de U-handregel van Q-railing of geen leuning.' : id === 'geen' ? 'Zonder leuning kan alleen bij volglas in een U-profiel.' : k.soort === 'glasstaal' ? 'Bij glas met staanders: koker, plat of inox Ø42,4 op dragers (de klemmen hangen aan de staanders).' : 'Niet voor deze soort.');
    if (id === 'hout' && k.plaats === 'buiten') return nee('Eik buiten werkt en vergrijst, en het zadel houdt water vast: alleen binnen.');
    return ok;
  }
  if (wat === 'einde') {
    const E = EINDEN[id]; if (!E) return nee('Onbekende keuze.');
    const dak = heeftDak(k, kant);
    if (glasU) {
      if (id === 'paal') return ok;
      if (id === 'muur-flens') return ok;
      return nee('Glas in een U-profiel heeft geen staanders: alleen een vrij einde met eindkap of tegen de muur.');
    }
    if (dak && !['paal', 'muur-plaat', 'muur-flens'].includes(id)) return nee('Onder het schuine dak eindigt de balustrade tegen het knieschot: alleen een eindpaal, een muurplaat of flenzen.');
    if (id === 'muur-flens' && k.soort !== 'spijlen') return nee(k.soort === 'glasstaal' ? 'Het glas wordt aan een staander of een muurplaat geklemd: kies Muurplaat.' : 'Staven en platen worden aan een staander of een muurplaat gelast: kies Muurplaat.');
    if (['terug-paal', 'rond'].includes(id) && prof && rMin(prof, buigVlak(k, 'verticaal')) == null) return nee('Een eiken leuning buig je niet: kies een paal met kap of de leuning in verstek terug naar de muur.');
    if (id === 'krul' && k.hr !== 'plat') return nee(prof === 'eik70x27' ? 'Een krul smeed je in staal, niet in eik.' : `Een krul smeed je in platstaal; ${PROFIEL[prof]?.naam ?? 'dit profiel'} buigt koud pas vanaf R ${rMin(prof) ?? '-'} mm, dan wordt de krul te groot. Kies Afgeronde uitloop.`);
    return ok;
  }
  if (wat === 'hoek') {
    if (!HOEKTYPES[id]) return nee('Onbekende keuze.');
    if (id === 'verstek') return ok;
    if (k.soort !== 'spijlen') return nee(glasU ? 'Het U-profiel van Q-railing buigt niet: hoeken altijd met het hoekstuk.' : k.soort === 'glasstaal' ? 'Gebogen glas kan alleen op aanvraag (gebogen gehard-gelaagd glas, dure mal).' : 'Een gebogen plaat of plint moet gerold worden: op aanvraag.');
    if (rMin(prof, buigVlak(k, 'plan')) == null) return nee('Een eiken leuning buig je niet in een boog: alleen in verstek.');
    return ok;
  }
  if (wat === 'overgang') {
    if (!OVERGANGEN[id]) return nee('Onbekende keuze.');
    if (k.vorm !== 'trap' || !(k.L2 > 0)) return nee('Alleen bij een trap met een bordes of vide erna.');
    if (id === 'knik') return ok;
    if (glasU) return nee('De U-handregel van Q-railing knikt met een verbinder; buigen kan niet.');
    if (!prof || rMin(prof, buigVlak(k, 'verticaal')) == null) return nee('Een eiken leuning buig je niet: alleen een knik in verstek.');
    if (id === 'zwanenhals' && k.soort !== 'spijlen') return nee('Onder de S-bocht verspringt de vulling: glas, staven of een plaat zouden mee moeten springen. Alleen bij spijlen.');
    return ok;
  }
  return nee('Onbekend.');
}

/** alle opties van een soort met hun geldigheid voor k (voor de tegels en de tests) */
export function catalogus(k) {
  const lijst = (wat, bron, kant) => Object.entries(bron).map(([id, x]) => ({ wat, id, kant, ...x, ...geldig(wat, id, k, kant) }));
  return {
    begin: lijst('einde', EINDEN, 'begin'), eind: lijst('einde', EINDEN, 'eind'),
    hoek: lijst('hoek', HOEKTYPES), zijde: Object.entries(HOEKZIJDEN).map(([id, x]) => ({ wat: 'zijde', id, ...x, ok: true, reden: '' })),
    overgang: lijst('overgang', OVERGANGEN), leuning: lijst('leuning', LEUNINGEN),
  };
}
/** waar een optie voor dient, in één regel (voor de documentatie en de tegels) */
export const BEPERKINGEN = {
  einde: {
    paal: 'alle soorten; bij glas in een U-profiel: eindkap op het profiel',
    'paal-vlak': 'soorten met staanders; niet onder een schuin dak', 'paal-bol': 'soorten met staanders; niet onder een schuin dak', 'paal-schuin': 'soorten met staanders; niet onder een schuin dak',
    'muur-plaat': 'soorten met staanders; ook onder een schuin dak', 'muur-flens': 'spijlen en glas in een U-profiel; ook onder een schuin dak',
    'terug-muur': 'soorten met staanders; niet onder een schuin dak (plat, koker en eik in verstek, buis gebogen)', 'terug-paal': 'buigbare leuning (geen eik); niet onder een schuin dak',
    krul: 'leuning in platstaal; niet onder een schuin dak', rond: 'buigbare leuning (geen eik); niet onder een schuin dak',
  },
  hoek: { verstek: 'alle soorten', gebogen: 'spijlen met een buigbare leuning (straal ≥ de kleinste buigstraal, de boog niet langer dan de staanderafstand)' },
  overgang: { knik: 'trap met een bordes erna', boog: 'trap met een bordes, buigbare leuning, niet in een U-profiel', zwanenhals: 'trap met een bordes, spijlen met een buigbare leuning' },
  leuning: Object.fromEntries(Object.entries(LEUNINGEN).map(([id, x]) => [id, x.voor])),
};
