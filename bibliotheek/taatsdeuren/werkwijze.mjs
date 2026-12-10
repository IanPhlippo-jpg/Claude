// Werkwijze en uren van een taatsdeur (deuren.mjs): de stappen om hem zelf te maken met een lastafel, MIG/MAG en TIG,
// en het aantal uren per stap (voor de kostprijs). De uren zijn ervaringswaarden voor één lasser en instelbaar (UREN).
import { lijsten, lengte, MATEN, ZONDER_KOZIJN, SLIM } from './deuren.mjs';
const MATEN_AS = () => ZONDER_KOZIJN.spleet.scharnier + MATEN.taats;

/** uren per handeling (instelbaar in de configurator) */
export const UREN = {
  voorbereiden: 0.5, // tekening lezen, materiaal klaarleggen
  zaagPerStuk: 0.06, // zagen, ontbramen, merken (verstek iets langer)
  opspannen: 0.6, // per vleugel / zijlicht: mal en klemmen op de lastafel
  hoekTig: 0.3, // verstekhoek: hechten, TIG doorlassen, vlak slijpen
  tVerbinding: 0.15, // roede op het kader of op een roede: hechten, MIG/TIG, slijpen
  boogVerbinding: 0.25, // boog op een staander of kalf: passen, hechten, lassen
  boogLagenPerM: 0.6, // boog van het kader: 4 lagen op elkaar lassen en vlak slijpen, per meter
  latPerM: 0.12, // glaslat of lat op de roede: hechten om de 150, per meter
  tappenPerGat: 0.03, // M4 tappen voor de losse latten
  taatsplaten: 0.6, // taatsplaten inlassen en boren, greephouders
  verdekt: 0.5, // per verdekt scharnier: uitsparing in stijl en kozijn, lasbak inlassen in lijn, scharnier passen
  richten: 0.5, // per vleugel: richten op de lastafel, vlakheid nameten
  coatKlaar: 0.8, // ontvetten, maskeren, naar de coater (poedercoat)
  natlakken: 3.0, // zelf: ontvetten, primer, 2 lagen 2K, droogtijd niet meegeteld
  glasPerRuit: 0.35, // ruit plaatsen, kitten, latten schroeven
  paneel: 0.6, // stalen paneel passen, in het midden van de diepte hechten, rondom lassen en slijpen
  plaatsen: 3.0, // kozijn stellen en verankeren, taatspot boren en stellen, deur hangen (budget)
  plaatsenPremium: 4.0, // idem met FritsJurgens (frezen van de pot, afstellen)
  plaatsenVerdekt: 2.5, // kozijn stellen en verankeren, deur hangen en de scharnieren in 3D afstellen
};

/** aantal verbindingen en lengtes uit het ontwerp */
export function telling(o) {
  const L = lijsten(o);
  const alle = [...o.vleugels, ...o.vast];
  let hoeken = 0, tees = 0, boogV = 0, boogKaderM = 0;
  for (const v of o.vleugels) hoeken += v.delen.filter((d) => d.soort === 'kader').length; // 4 hoeken bij 4 kaderdelen
  const kozijnRegels = o.kozijn.delen.filter((d) => d.soort === 'kozijn' && d.a && Math.abs(d.a[1] - d.b[1]) < 1e-6);
  hoeken += kozijnRegels.filter((d) => d.a[1] > o.kozijn.H - o.sys.kozijn.zicht).length * 2; // bovenregel van het kozijn: 2 hoeken
  tees += (kozijnRegels.length - kozijnRegels.filter((d) => d.a[1] > o.kozijn.H - o.sys.kozijn.zicht).length) * 2 + o.kozijn.delen.filter((d) => d.soort === 'kozijn' && d.a && Math.abs(d.a[0] - d.b[0]) < 1e-6 && d.a[0] > o.sys.kozijn.zicht && d.a[0] < o.kozijn.B - o.sys.kozijn.zicht).length * 2; // kalf, onderregel en tussenstijl
  for (const v of alle) for (const d of v.delen) {
    if (d.soort === 'roede') tees += 2;
    if (d.soort === 'boog') boogV += 2;
    if (d.soort === 'boogkader') { boogV += 2; boogKaderM += lengte(d) / 1000; }
  }
  for (const d of o.kozijn.delen) if (d.soort === 'boogkozijn') { boogV += 2; boogKaderM += lengte(d) / 1000; }
  const isLat = (w) => /lat|glaslat|glasaanslag|achterkader/.test(w); // niet: latei, plaat
  const latM = L.zaag.filter((r) => isLat(r.wat)).reduce((s, r) => s + (r.l / 1000) * r.n, 0) + L.laser.filter((r) => isLat(r.wat) && r.vorm === 'boog').reduce((s, r) => s + ((r.hoek * Math.PI) / 180) * r.r / 1000 * r.n, 0);
  const stukken = L.zaag.reduce((s, r) => s + r.n, 0);
  const ruiten = alle.reduce((s, v) => s + v.ruiten.length, 0), panelen = alle.reduce((s, v) => s + (v.panelen?.length ?? 0), 0);
  return { hoeken, tees, boogV, boogKaderM, latM, stukken, ruiten, panelen, gaten: Math.ceil((latM * 1000) / 2 / 250) };
}

/** de stappen met hun uren; keuzes: { scharnier: 'budget'|'premium', afwerking: 'poedercoat'|'natlak' } */
export function stappen(o, keuzes = {}, U = UREN) {
  const t = telling(o), nv = o.vleugels.length + o.vast.length, premium = keuzes.scharnier === 'premium', nat = keuzes.afwerking === 'natlak';
  const heeftBoog = t.boogV > 0;
  const S = [];
  const stap = (titel, uren, tekst, proces = '') => S.push({ titel, uren: Math.round(uren * 100) / 100, tekst, proces });
  stap('Voorbereiden en zagen', U.voorbereiden + t.stukken * U.zaagPerStuk,
    [`Zaag de ${t.stukken} stukken volgens de zaaglijst; kader en kozijn in verstek 45°, roeden recht. Ontbramen en elk stuk merken.`,
      heeftBoog ? 'Laat de bogen en de taatsplaten lasersnijden (DXF uit de configurator); controleer de straal met de mal 1:1.' : o.zonderKozijn ? `Laat de greephouders lasersnijden of zaag ze uit platstaal. De taats is een koopset (${SLIM.naam}): geen taatsplaten.` : 'Laat de taatsplaten en greephouders lasersnijden of zaag ze uit platstaal.'].join(' '));
  stap('Kader opspannen op de lastafel', U.opspannen * nv,
    'Leg de kaderdelen op de lastafel en zet ze vast met haakse aanslagen en klemmen in het Ø28-raster. Meet de diagonalen (gelijk tot 1 mm) voor je hecht.');
  stap('Kader hechten en lassen', t.hoeken * U.hoekTig,
    `${t.hoeken} verstekhoeken: hecht binnen en buiten, las de zichtkant met TIG (ER70S-6 Ø1,6, 90-110 A) en de binnenkant met MIG/MAG (G3Si1 Ø0,8, 18 V, Ar/CO₂). Las beurtelings tegenover elkaar, zodat het kader vlak blijft. Slijp de zichtkant vlak (korrel 80, daarna een fiberschijf 120).`, 'TIG zichtkant · MIG binnen');
  if (t.tees) stap('Roeden plaatsen', t.tees * U.tVerbinding,
    `${t.tees / 2} roeden: leg de kern 20x10 op afstandsblokken zodat ze in het midden van de diepte ligt (glas in het midden). Hecht ze en las ze rondom met TIG; slijp ze vlak.`, 'TIG');
  if (heeftBoog) stap('Bogen inlassen', t.boogV * U.boogVerbinding + t.boogKaderM * U.boogLagenPerM,
    `${t.boogV / 2 === 1 ? "1 boog" : `${t.boogV / 2} bogen`}. Leg de lasergesneden boog op de mal 1:1 en hecht hem op de poten, het kalf of de staanders.${t.boogKaderM ? ` De boog van het kader en het kozijn bestaat uit lagen van 10 mm: klem de lagen op elkaar, hecht ze om de 100 mm en las de naden aan de buitenkant met MIG. Slijp ze daarna rond tot één geheel (${(Math.round(t.boogKaderM * 10) / 10).toString().replace('.', ',')} m boog).` : ''}`, 'TIG zichtkant · MIG lagen');
  if (t.panelen) stap('Paneel inlassen', t.panelen * (U.paneel ?? 0.6),
    `${t.panelen === 1 ? 'Het paneel' : `De ${t.panelen} panelen`} (plaat 3 mm, 1 mm kleiner dan het vak): leg ${t.panelen === 1 ? 'het' : 'ze'} op afstandsblokken van ${String((o.sys.kader.diepte - 3) / 2).replace('.', ',')} mm, zodat ${t.panelen === 1 ? 'het' : 'ze'} in het midden van de diepte ligt. Hecht om de 100 mm aan beide kanten en las beurtelings, kort (MIG, 17 V), zodat de plaat niet trekt. Slijp de zichtkant vlak.`, 'MIG');
  const verdekt = o.scharnier === 'verdekt', n3 = 3 * o.vleugels.length, zwaar = keuzes.scharnierModel === 'verdektZwaar';
  if (verdekt) stap('Verdekte scharnieren inbouwen', n3 * (U.verdekt ?? 0.5) + 0.3 * o.vleugels.length,
    `${n3} scharnieren (${zwaar ? 'Simonswerk Tectus TE 640 3D met de stalen delen' : 'Argenta Invisible Neo L-7 met de RVS-lasbak'}): 250 mm onder de bovenkant, 250 mm boven de onderkant en één in het midden. Teken de uitsparing in de scharnierstijl en in het kozijn af met de mal (${zwaar ? '240 x 32' : '170 x 32'} mm), boor de hoeken en zaag uit. Las de lasbakken in met een richtlat door alle drie, zodat ze in één lijn staan. Las 2 greephouders op de staander aan de sluitkant en het aanslagprofiel op het kozijn.`, 'TIG');
  // zonder kozijn (TD-01): FritsJurgens System One Slim (Ian, 2026-12-10); plaatsen van de gaten en de bevestiging boven: AANNAME
  const Z = SLIM, kg = (x) => String(x).replace('.', ',');
  if (!verdekt && o.zonderKozijn) stap('Taats (System One Slim) en greephouders', U.taatsplaten * o.vleugels.length,
    `Onderregel, na het zagen en voor het lassen: zaag of frees in de onderwand de uitsparing ${kg(Z.onder.uitsparing[0])} x ${kg(Z.onder.uitsparing[1])}, midden op de taatsas (${MATEN.taats} mm uit de scharnierkant, lange kant van het verstek), en boor 2 x Ø${kg(Z.bout.d)} verzonken 90° tot Ø${kg(Z.bout.verz)} op ${Z.bout.uitAs} mm links en rechts van de as (AANNAME). Bovenregel: boor de bovenwand Ø${Z.boven.gat} op de taatsas voor de pen Ø${Z.boven.pen} (AANNAME); de Top pivot Slim (${Z.boven.h} hoog) schuift in de bovenregel: hoe hij erin gaat en vastzit volgens de handleiding (AANNAME). Na het coaten (de pivots niet mee in de oven): schuif de bottom pivot (${Z.onder.l} x ${Z.onder.b} x ${Z.onder.h}) in de uitsparing en zet hem vast met 2 bouten ${Z.bout.m} verzonken. Las 2 greephouders op de staander aan de sluitkant (hart 20 uit de rand). Maten volgens de montagehandleiding ${Z.naam} nakijken.`, 'MIG');
  else if (!verdekt) stap('Taatsplaten en greephouders', U.taatsplaten * o.vleugels.length,
    `Las de taatsplaat onder in de onderregel en de taatsplaat boven in de bovenregel. Leg ze op het hart van de taatsas: ${'100'} mm uit de scharnierkant. Boor en tap de gaten volgens het scharnier. Las 2 greephouders op de staander aan de sluitkant (hart 20 uit de rand).`, 'MIG');
  stap('Glaslatten en latten op de roeden', t.latM * U.latPerM + t.gaten * U.tappenPerGat,
    `Hecht de vaste latten aan de voorkant om de 150 mm (${(Math.round(t.latM * 10) / 10).toString().replace('.', ',')} m lat). Achter: boor de hoeklijnen 15x15x2 en de latten van de roeden Ø4,5 en verzink ze 90° tot Ø9. Tap de binnenwand van het kader en de kern van de roeden M4 om de 250 mm (${t.gaten} gaten).`, 'TIG punten');
  // Ians opbouw (TD-01): de aanslag wordt mee op het kader gezet, het achterkader is een los kader in verstek, de ruit gaat
  // er van achteren in op kit en het achterkader wordt verlijmd en met 4 verborgen schroeven M4 vastgezet
  if (o.sys.opbouwIan) { const s = S[S.length - 1]; s.titel = 'Glasaanslag en achterkader'; s.uren = Math.round((t.latM * U.latPerM + 4 * U.tappenPerGat + 4 * U.hoekTig * 0.5) * 100) / 100; s.tekst = `Zet de glasaanslag (plat 20x10, in verstek) 3,6 mm achter de voorkant op de binnenkant van de koker (de opbouw ligt in het midden van de 40). Zaag het achterkader (koker 20x10x1,5) in verstek en maak er één rechthoek van, 1 mm vrij van de koker rondom. Boor in het midden van elke zijde van het achterkader Ø4,5 en verzink de dagkant 90° tot Ø9; boor en tap de koker op dezelfde plaats M4 (Ø3,3), 31,4 mm uit de voorkant (4 gaten).`; s.proces = ''; }
  stap('Richten en nameten', U.richten * nv, 'Meet de vlakheid op de lastafel (ten hoogste 2 mm over de hoogte) en de diagonalen. Richt zo nodig koud of met een kleine vlam. Breek alle randen.');
  if (nat) stap('Zelf natlakken', U.natlakken, 'Ontvetten met siliconenverwijderaar, 2K-epoxyprimer, 2 lagen 2K-PU-lak zwart mat. Laat 24 uur drogen voor het glazen.');
  else stap('Klaarmaken voor de coater', U.coatKlaar, 'Ontvetten, de getapte gaten afstoppen (siliconenpluggen), merken. Laten stralen (SA 2½) en poedercoaten in RAL 9005 structuur.');
  stap('Glazen', 0.5 + t.ruiten * U.glasPerRuit,
    `${t.ruiten} ruiten ${o.opbouw === 'dubbel' ? 'dubbel glas 44.2 | 14 | 6 gehard (veiligheidsglas aan beide kanten)' : 'veiligheidsglas'}. Leg glasblokjes (3 mm) onder elke ruit, kit tegen de vaste lat (transparante glaskit), zet de losse latten met M4 verzonken RVS.`);
  if (o.sys.opbouwIan) { const s = S[S.length - 1]; s.tekst = `${t.ruiten === 1 ? 'De ruit' : `${t.ruiten} ruiten`} veiligheidsglas 44.2, van achteren: 2 glasblokjes 3 mm onderaan, een kitvoeg van 2 mm tegen de aanslag, de ruit erin, kit achter het glas en een kitbed voor het achterkader. Druk het achterkader in de kit en draai de 4 schroeven M4 x 25 verzonken (zwart) zijdelings in de koker, met een haakse schroevendraaier of een bitverlenger. Van voren en van achteren zie je geen schroef.`; }
  stap('Plaatsen', verdekt ? (U.plaatsenVerdekt ?? 2.5) : premium ? U.plaatsenPremium : U.plaatsen,
    o.zonderKozijn ? `Zonder kozijn (${Z.naam}, ${Z.gebruik}): laat de lateiplaat ${Z.latei.l} x ${Z.latei.b} x ${Z.latei.t} gelijk met de onderkant in de latei of het plafond, het hart op ${MATEN_AS()} mm uit de muur aan de scharnierkant en in het midden van de deurdikte, en zet ze vast met ${Z.latei.ankers} betonschroeven (gatenpatroon: AANNAME). Breng het hart met een laser of een schietlood te lood naar de vloer en leg daar de vloerplaat ${Z.vloerplaat.l} x ${Z.vloerplaat.b} x ${Z.vloerplaat.t} op de afgewerkte vloer (geen uitsparing), de lange kant in het vlak van de dichte deur: boor ${Z.vloerplaat.pennen} gaten Ø${Z.vloerplaat.pen} voor de pennen en zet de plaat vast. Zet de deur met de bottom pivot op de vloerplaat, draai de pen Ø${Z.boven.pen} van de Top pivot Slim ${kg(Z.boven.uit)} mm uit in de lateiplaat (± ${Z.boven.stel} regelbaar). Spleten: ${ZONDER_KOZIJN.spleet.scharnier} opzij, ${ZONDER_KOZIJN.spleet.boven} boven (4-10), ${ZONDER_KOZIJN.spleet.vloer} onder (ondersnijding van de vloerplaat). Vrij zwaaiend 360°, niet zelfsluitend. Maten volgens de montagehandleiding nakijken.` : verdekt ? 'Stel het kozijn waterpas en loodrecht in de opening en veranker het (6 x 8 mm). Hang de deur aan de scharnieren en stel ze af in de drie richtingen (spleet rondom 4 mm, 10 mm onder de deur).' : `Stel het kozijn waterpas en loodrecht in de opening en veranker het (6 x 8 mm). Boor de taatspot in de vloer op het hart van de as, monteer de bovenpen in het kozijn, en hang en stel de deur. ${premium ? 'FritsJurgens: volgens de handleiding van het systeem frezen en de demping instellen.' : 'Budgetscharnier: de stelschroef op 1-2 mm speling onder de deur.'}`);
  // koopprofielen: de verwerking volgens de fabrikant (zagen, lassen, roeden, glazen)
  const V = o.sys.verwerking;
  if (V) for (const s of S) {
    if (s.titel === 'Voorbereiden en zagen') s.tekst = `Zaag de ${t.stukken} stukken volgens de zaaglijst en het zaagplan (staven van 6 m, bestellijst). ${V.zagen} Merk elk stuk met zijn positienummer uit de stuklijst.`;
    else if (s.titel === 'Kader hechten en lassen') { s.tekst = `${t.hoeken} verstekhoeken. ${V.lassen}${V.uurHoek ? '' : ' Meet de diagonalen voor en na het lassen.'}`; s.proces = V.proces ?? 'MAG / puls-TIG'; if (V.lassenTitel) s.titel = V.lassenTitel; if (V.uurHoek) s.uren = Math.round(t.hoeken * V.uurHoek * 100) / 100; }
    else if (s.titel === 'Roeden plaatsen') { s.tekst = `${t.tees / 2} roeden. ${V.roeden}`; s.proces = V.proces ?? 'MAG / puls-TIG'; if (V.roedenTitel) s.titel = V.roedenTitel; if (V.uurTee) s.uren = Math.round(t.tees * V.uurTee * 100) / 100; }
    else if (s.titel === 'Taatsplaten en greephouders' && V.taats) { s.titel = 'Pivot en greep monteren'; s.uren = Math.round((o.sys.alu ? 0.4 : 0.6) * o.vleugels.length * 100) / 100; s.tekst = V.taats; }
    else if (s.titel === 'Klaarmaken voor de coater' && V.coat) { s.tekst = V.coat; if (o.sys.alu) { s.titel = o.sys.gecoat ? 'Gecoate profielen nakijken' : 'Staven naar de coater (vooraf, volle lengte)'; s.uren = o.sys.gecoat ? 0.2 : 0.3; } }
    else if (s.titel === 'Kader opspannen op de lastafel' && o.sys.alu) { s.titel = 'Kader op de montagetafel'; s.uren = Math.round(0.3 * nv * 100) / 100; s.tekst = 'Leg de kaderdelen op de montagetafel (of de lastafel met een karton of vilt tegen krassen) tegen haakse aanslagen. Meet de diagonalen (gelijk tot 1 mm) voor de lijm uithardt.'; s.proces = 'geschroefd'; }
    else if (s.titel === 'Richten en nameten' && o.sys.alu) { s.uren = Math.round(0.25 * nv * 100) / 100; s.tekst = 'Meet de diagonalen en de vlakheid (ten hoogste 2 mm over de hoogte). Aluminium niet richten met een vlam: een hoek die scheef staat los, rechtzetten en opnieuw aanspannen.'; }
    else if (s.titel === 'Glaslatten en latten op de roeden') { s.titel = o.sys.verbinders ? 'Glasrubber op maat' : 'Glaslatten op maat'; s.uren = Math.round(t.latM * (o.sys.verbinders ? 0.03 : U.latPerM * 0.5) * 100) / 100; s.tekst = `Zaag de glaslatten op maat per ruitzijde (${(Math.round(t.latM * 10) / 10).toString().replace('.', ',')} m, zie de stuklijst) en merk ze; ze worden bij het glazen vastgezet. ${o.sys.glaslat.uitleg}.`; }
    else if (s.titel === 'Glazen') { if (V.uurRuit) s.uren = Math.round((0.3 + t.ruiten * V.uurRuit) * 100) / 100; s.tekst = `${t.ruiten} ruiten ${o.opbouw === 'dubbel' ? 'isolerend glas 44.2 | 14 | 6 gehard' : 'veiligheidsglas 44.2'}. ${V.glas}`; }
  }
  return S;
}
