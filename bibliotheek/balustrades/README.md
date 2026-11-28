# Bibliotheek: balustrades (2026-11-13)

Het tweede product voor Ians laswerkbedrijf, opgebouwd zoals de [taatsdeuren](../taatsdeuren/README.md). Het is een
configurator voor balustrades (borstweringen) op maat, voor binnen (vide en trap) en buiten (terras en balkon).

De eisen en de keuzes staan in [EISEN.md](EISEN.md). De normwaarden en de bronnen staan in
[docs/Normen-en-bronnen.md](docs/Normen-en-bronnen.md).

## Wat het is

**Vier soorten, elk met een paar stijlen:**

| Soort | Opbouw | Stijlen |
|---|---|---|
| Spijlen | staanders, handregel en onderregel, met verticale spijlen ertussen; gelast en gepoedercoat | Ø14 (Ø12 haalt de puntlast op de vulling niet), Ø16 + ronde handregel, vierkant 12, plat 40x8, vierkant 14 dicht |
| Horizontaal of plaat | staanders met horizontale staven boven een dichte plint tot 450 mm, of met een plaat | staven Ø16 of 50x8, plaat vlak, geperforeerd, lasergesneden lamellen of cirkels |
| Glas met staanders | gehard-gelaagd glas (55.2 of 66.2) in 4 glasklemmen Q-railing MOD 2500 met borgpen tussen stalen of inox staanders, met een handregel | koker + handregel koker 50x30, koker + inox handregel, inox Ø48,3 |
| Glas in een U-profiel | volglas geklemd in Q-railing Easy Glass Smart, 1010.4 (88.4 haalt de doorbuiging niet met ω = 0,1) | met of zonder inox U-handregel |

**Lijnen:**
- recht;
- met een hoek (L, 60-170°) of twee hoeken (U);
- schuin langs een trap (optrede en aantrede, met een vide erna);
- onder een schuin dak: het begin en/of het einde afgeschuind (zie hieronder).

**Bevestiging en afstand:**
- bovenop de vloer (voetplaat met 4 ankers) of tegen de zijkant (console met afstandhouders);
- chemisch anker (fischer FIS V Plus + FIS A) of keilbout (fischer FAZ II);
- de staanderafstand volgt uit de berekening, of je kiest hem zelf (boven de grens van de soort: rood);
- de ondergrond: volle betonplaat, holle welfsels, hout, stalen ligger of metselwerk, en de opbouw (chape + isolatie)
  erboven. Boven 40 mm opbouw komt de voetplaat op de draagvloer, vóór de chape;
- de voorste ankers 100 mm van de vloerrand (het staanderhart dus op 100 + e);
- langs een trap staat elke voetplaat op een trede; een trapplint volgt de treden (driehoek ≤ 110 mm);
- lange lijnen in gelaste secties (standaard ≤ 3 m) met werfnaden, buiten om de ± 6 m een uitzetvoeg.

**Veiligheid (NBN B 03-004, EN 1991-1-1 + ANB, EN 1991-1-4 + ANB, NBN S 23-002):**
- hoogte (ook 1200 mm langs de trap bij 12 m valhoogte);
- openingen ≤ 110 mm, ook de driehoek langs de trap en de spleet aan de vloerrand;
- niet beklimbaar tussen 110 en 450 mm;
- buiten de wind (vb,0 23-26 m/s, terrein, hoogte), gecombineerd met de lijnlast;
- de staander (buiging, doorbuiging met de handregel, las);
- de voetplaat en de ankers (trek per anker, dwarskracht naar de rand, de ondergrond);
- de handregel horizontaal en onder de verticale last van 1 kN;
- de vulling onder de puntlast van 0,5 kN;
- het glas (spanning, doorbuiging, ruitmaat tussen de klemmen).

De klant leest alleen wat gecontroleerd is: "Hoogte, openingen en beklimbaarheid volgens NBN B 03-004; sterkte
voorberekend op ...". Wat niet gecontroleerd is (schokproeven, glas na breuk, de ondergrond ter plaatse, de ankers in
FIXPERIENCE, de normtekst), staat erbij en vinkt Ian af in de werkplaats.

Elke controle krijgt een oordeel groen, oranje of rood, met de formule en de bron.

## Onder een schuin dak (afschuining aan de uiteinden)

Op een zolder of vide onder een hellend dak zakt het dak aan het begin of het einde van de lijn zo laag dat de
balustrade het dak moet volgen. Per uiteinde (begin en einde apart):
- aan of uit, de **dakhelling** (15-60°, standaard 45), de **hoogte onder het dak aan de muur** (tegen het knieschot) en
  de **spleet** tot het dak (loodrecht op het dak, standaard 40 mm);
- de configurator rekent de horizontale **lengte van het schuine stuk** uit: xs = (H + spleet / cos θ − hmuur) / tan θ.
  Past het niet in de lijn (minstens 150 mm vlak tot het andere einde, de hoek of de andere knik), dan staat het op rood;
- bij een hoek of U geldt "begin" voor de eerste en "einde" voor de laatste lijn. Langs een trap kan alleen het einde
  (de vide na de trap).

Wat er verandert:
- **handregel:** loopt schuin onder het dak, met een knik (verstek de helft van de helling) op een knikstaander; aan de
  muur verticaal gezaagd;
- **staanders:** lager en bovenaan schuin gezaagd; de eindstaander staat met zijn voetplaat tegen het knieschot. Is de
  balustrade aan de muur lager dan 300 mm, dan komt er een **muurplaat** 80 x 8 met 2 ankers M10 in het knieschot;
- **spijlen** ingekort en bovenaan schuin; geen bovenregel in een schuin veld;
- **staven** eindigen schuin gezaagd tegen de schuine handregel; de **plint** en de **platen** worden schuin gelaserd;
- **glas:** trapezium (of vijfhoek op de knik), met de schuine zijde in de glasbestelling; met staanders 1 klem aan een
  lage kant (< 360 mm); in het U-profiel een voeg op de knik en een verbinder in de U-handregel;
- **berekening:** lengte past, opening dak-balustrade (spleet + 10 mm ≤ 110), lager dan H alleen onder het dak,
  hoogte aan de muur (≥ 150 mm), muurplaat (afschuiving van de ankers), klemmen aan een lage glaskant;
- **werkplaats:** stuklijst en zaaglijst met de schuine stukken en hun zaagsnede, A4 per schuin stuk met de helling,
  glasbestelling met hoogte links/rechts en schuine zijde, montage "Knik onder het dak", plaatsingsblad (helling en
  hoogte aan de muur eerst nameten);
- **prijs:** toeslag "Afschuining onder het dak" apart (uren voor knik, mal en schuine stukken, muurplaat, vormglas:
  omschreven rechthoek + 15 %, instelbaar);
- **3D en vooraanzicht:** het dak half doorzichtig met kepers, het knieschot, en in de bladen een streepstippellijn.

De regels onder het dak zijn **AANNAMES**: Buildwise en de Nederlandse Bbl zeggen er niets over (zie
`docs/Normen-en-bronnen.md`).

## Uiteinden, hoeken, overgang trap-bordes en leuning (2026-11-28)

Onder de grote 3D staan grote tegels om samen met de klant te kiezen:
- **Begin en einde**, met "einde zelfde als begin", de doorloop voorbij de paal en de muur in het verlengde;
- **Hoek 1 en 2**, alleen bij een hoek of U: verstek of gebogen met een straal, en binnenhoek of buitenhoek;
- **Overgang trap-bordes**, alleen bij een trap met een bordes: knik, boog of zwanenhals;
- **Leuning**: het profiel.

Elke tegel toont een 3D-fototje uit het echte model en een technische lijnschets, met de titel en één zin uitleg. Een
tegel die niet past, is grijs en zegt waarom. Een klik tekent alles opnieuw: de grote 3D, de prijs en de werkplaats.

Alles volgt de keuze:
- **3D:** gebogen stukken, kappen, flenzen, muren.
- **Stuklijst:** gebogen stukken met hun bochten; zaaglengte met klemlengte.
- **Bestellijst:** ankers in de muur, kappen, dragers, eik, schroeven.
- **Werkwijze:** buigen, krul smeden, kappen, flenzen, ankers in de muur.
- **Prijs:** categorie "Uiteinden, bochten en overgang".
- **Berekening:** haakpunt, doorloop langs de trap, opening tot de muur, beklimbaarheid, buigstraal, boog, zwanenhals, grijpbare leuning.
- **Bladen:** het detailblad met de schetsen en de buiglijst, een buigtekening per gebogen stuk, en een montageblad per uiteinde, per boog en voor de overgang.

| Bestand | Wat |
|---|---|
| `opties-catalogus.mjs` | de opties met titel, uitleg, beperking en `geldig()` (waarom niet) |
| `details.mjs` | de geometrie: afronden (bochten), uiteinden, gebogen hoek, overgang |
| `opties-schets.mjs` | de lijnschetsen (SVG 240 x 180, currentColor, gecachet) |
| `opties-duim.mjs` | de 3D-fototjes (browser; één verborgen scene3d, licht en donker, gecachet) |
| `opties-tegels.mjs` | de losse tegelcomponent: `tegelSectie({ titel, uitleg, naam, opties, onKies, extra }, wortel)` |
| `opties-ui.mjs` | de secties in de configurator: `toonOpties(vak, o, wijzig)` |
| `opties-blad.mjs` | het detailblad (A3) met de buiglijst, en de buigtekening per stuk |

De tests staan in:
- `bibliotheek/tests/qaBalustrades.test.ts`, in de blokken `detailopties`. Het rooster telt 337 combinaties. Daarnaast zijn er normmeldingen met hun negatieve gevallen, de catalogus en de schetsen.
- `e2e/balustrade-opties.mjs`: het e2e-script dat de tegels doorklikt.

Draaien met:
```
node e2e/balustrade-opties.mjs [gebouwde map] [map voor de schermafbeeldingen]
```

## Gebruiken

**Sinds 2026-11-28 in de werkplaats-app** ([../werkplaats/README.md](../werkplaats/README.md)): de configurator draait samen
met de taatsdeuren en de fitnesstoestellen in één pagina, gebouwd met `node bibliotheek/werkplaats/maak-werkplaats.mjs <map>`. De werkplaats heeft drie
tabbladen: **Schema's** (alle tekeningen en 3D, met een inhoudsopgave), **Werkvoorbereiding** (lijsten en bladen zonder
prijzen, werkwijze, berekening en nakijken) en **Prijzen** (één prijsdocument: `prijsdoc.mjs`, op het scherm als A4 en als PDF). De pagina
`web/index.html` blijft de bron en werkt ook los (`maak-web.mjs`).

**Configurator** (`web/index.html` met de modules in `js/`) heeft drie pagina's:
- **Balustrade** (voor de klant):
  - de soort en de stijl, de lijn en de maten, plaats en gebruik, bevestiging, handregel, glas, RAL-kleur en structuur;
  - de balustrade in 3D (draaien en zoomen) of als vooraanzicht;
  - het oordeel over de veiligheid in één zin;
  - de prijs per strekkende meter met de toeslagen en de marktmeter.

  Hier staan geen werkplaatsschema's.
- **Werkplaats**:
  - berekening;
  - montage per verbinding (3D die je uit elkaar schuift, plus een A4-montageblad);
  - overzicht A3 (uitgeslagen vooraanzicht, bovenaanzicht, doorsnede);
  - stuk per stuk (A4 met lengte, zaagsnede en gaten);
  - stuklijst (ISO 7573);
  - lasdetails (ISO 2553);
  - boringen (ISO 15786);
  - bestellijst met zaagplan (6 m);
  - plaatsingsblad;
  - kostprijs met bronnen, werkwijze met uren, zaaglijst en de marktvergelijking.

  Downloads:
  - het dossier om af te drukken of als PDF te bewaren (HTML: A4 met prijs, werkwijze en berekening, dan alle bladen);
  - alle tekeningen (SVG in een ZIP, met de lijsten als CSV);
  - de lijsten (CSV).
- **Instellingen**:
  - uurloon, marge per soort, staalprijs, verzinkprijs, coatprijs, plaatsen per meter;
  - de standaarduren;
  - de glasprijzen;
  - wat de klant ziet (prijs excl. of incl. btw, of de kostprijs).

  Ze worden bewaard op het account (als de pagina gepubliceerd is), anders in de browser.

**Presentatie voor klanten** (los van de CAD, één bestand dat zonder internet werkt): `presentatie/uit/Balustrades.html`.

## Maken en testen

```bash
node bibliotheek/balustrades/maak-web.mjs <map>           # index.html + js/ (ook de gebruikte taatsdeuren-modules)
node bibliotheek/werkplaats/maak-werkplaats.mjs <map>    # de werkplaats-app: deuren, balustrades en fitness samen
node bibliotheek/balustrades/maak-presentatie.mjs [map]   # presentatie/uit/Balustrades.html (esbuild, three gebundeld)
npx vitest run bibliotheek/tests/qaBalustrades.test.ts              # 490 tests, ± 6 s (ook in npm run test:bibliotheek)
npm run typecheck
```

De test bouwt een rooster van 352 combinaties: soort x stijl x binnen/buiten x boven/zij x recht/hoek/U/schuine
hoek/trap x twee maten. Voor elke combinatie controleert hij:
- geen NaN in het model of de tekeningen;
- openingen ≤ 110 mm en niet beklimbaar waar het moet;
- hoogte ≥ de norm;
- de stuklijst sluit met de geometrie (handregel = lijn, velden + staanders = lijn, glas + voegen = lijn);
- het zaagplan klopt;
- de prijs en de berekening zijn eindig.

Onder een schuin dak bouwt de test 96 combinaties: soort x begin/einde/beide x recht/hoek/U x 15/45/60°, en de
andere stijlen met zijmontage. Hij controleert dat de bovenkant van de handregel het dak volgt met de spleet en er
nergens in komt, dat geen spijl, staander, staaf, plaat of glas door de handregel steekt, dat de stukken van de
handregel sluiten, de toeslag apart staat en de tekeningen geen NaN hebben. Randgevallen: te lang schuin stuk, lage muur
(muurplaat), heel lage muur (rood), 15° en 60°, spleet te groot of te klein, dak hoog genoeg, trap, glas in U-profiel.

Daarnaast zijn er tests die nakijken:
- dat de standaardprijs per soort in de marktband ligt;
- de veiligheidsregels (staven zonder plint, cirkels Ø60, te grote tussenruimte, te laag, de glaskeuze, een trap met
  verticale spijlen).

## Bestanden

| Bestand | Wat |
|---|---|
| `normen.mjs` | normwaarden met bron (hoogte, openingen, klimzone, lijnlast per categorie, γ, doorbuiging, glas) |
| `onderdelen.mjs` | profielen (I, W, kg/m), glasopbouw, kooponderdelen met artikel, prijs en winkel, ankers (N_Rd), de soorten en stijlen |
| `model.mjs` | de geometrie: lijn, staanders, regels, spijlen, staven, platen, glas, klemmen, U-profiel, voetplaten, consoles, ankers, openingen |
| `bereken.mjs` | staanderkeuze en -afstand, voetplaat, ankers, las, glas, handregel, oordeel |
| `stuklijst.mjs` | posities, kooponderdelen, zaagplan (6 m; U-profiel 2,5 m) |
| `prijzen.mjs`, `werkwijze.mjs` | kostprijs per categorie (toeslagen), uren per stap, `MARKT` en `MARKTBAND` |
| `tekeningen.mjs`, `blad.mjs` | alle bladen (ISO 5457, 7200, 128, 129, 5456-2 eerste hoek, 2553, 15786, 2768-m) |
| `montage.mjs` | scènes per verbinding en het A4-montageblad |
| `scene3d.mjs` | de 3D voor de klant (three.js 0.160) |
| `dossier.mjs` | het dossier (HTML) en de CSV |
| `web/index.html` | de configurator |
| `presentatie/` | de klantversie (één bestand) |
| `*.d.mts` | types voor de test |

## Prijzen per meter (voorbeelden, excl. btw)

Recht 4,5 m, binnen, bovenop de vloer, woning, standaardinstellingen (uurloon € 45, vaste post per opdracht 7 u + 3 ritten),
na het advies van Fable 5.2 (2026-11-17):

| Balustrade | Staander / glas | Zonder plaatsen | Geplaatst | Markt (zonder plaatsen) |
|---|---|--:|--:|--:|
| Spijlen Ø14 | koker 40x40x3, 1115 h.o.h. | € 387 | € 480 | € 200-400 |
| Spijlen Ø16 + ronde handregel | koker 40x40x3 | € 408 | € 501 | € 200-400 |
| Horizontale staven Ø16 + plint | koker 40x40x3 | € 398 | € 491 | € 250-450 |
| Geperforeerde plaat | koker 40x40x3 | € 423 | € 516 | € 250-450 |
| Glas 55.2 tussen stalen kokers | koker 40x40x4, 1115 h.o.h. | € 550 | € 680 | € 300-450 |
| Glas tussen inox staanders | inox Ø48,3, 890 h.o.h. | € 625 | € 764 | € 300-450 (premium) |
| Glas 1010.4 in U-profiel + U-handregel | Q-railing Easy Glass Smart | € 722 | € 836 | € 340-600 |
| Glas 1010.4 in U-profiel zonder handregel | idem | € 660 | € 775 | € 340-600 |

De glasbalustrades liggen nu boven de markt: dikker glas in het U-profiel (ω = 0,1), heat-soak, een post risico glas,
de klemmen MOD 2500 met borgpen, glas plaatsen met 2 personen en de vaste post. Spijlen 4 m geplaatst: € 510/m tegen
€ 568/m bij Urban Steel (LANCO). De marktband staat er ter vergelijking; de test eist niet meer dat de prijs erin valt.

Bronnen van de marktprijzen:
- Urban Steel (BE);
- Rookton;
- Bouwplannen.be;
- Binnenbeglazing.be;
- eigen optelling van de kooponderdelen.

Alle links en de datum staan in `docs/Normen-en-bronnen.md`.

## Wat nog open is

- **Ankers:** de waarden zijn deels aangenomen. FIS V is niet nagekeken in de ETA, en de randafstand is vereenvoudigd.
  Reken het echte anker na met fischer FIXPERIENCE, zeker bij zijmontage en dicht bij de vloerrand.
- **Glas tussen klemmen:** vereenvoudigd berekend. Laat de klemfabrikant (Q-railing) de opbouw bevestigen.
- **Bij publieke gebouwen of een tribune (C5):** laat een ingenieur de berekening tekenen.
- **Q-railing:** Prime en Pro (zwaardere lasten) en de echte handelsprijzen (korting voor verwerkers) zijn op offerte.
  Vraag ook bij Q-railing na of de rubberset per 2,5 m of per meter verkocht wordt.
- **Trap met een vide:** de handregel heeft geen sprong. Over de hele lijn geldt 1100 mm, omdat de vide dat vraagt.
- **Onder een schuin dak:** geen bron gevonden; de regels zijn AANNAMES (opening tot het dak ≤ 110 mm). Het dak kan
  per uiteinde maar één helling hebben, en de afschuining kan niet over een hoek heen lopen. De vormtoeslag van het
  glas (15 %) is een SCHATTING: vraag de glasleverancier.
