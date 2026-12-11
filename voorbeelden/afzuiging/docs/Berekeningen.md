# Afzuiging: rekenblad

Gemaakt door `docs/berekeningen.py` (niet met de hand aanpassen). Invoer en bronnen staan bovenaan dat script.
Het is een ontwerpberekening: de metingen in `Vrijgave-en-meetplan.md` beslissen.

**Revisie: versie 8.1 (2026-12-11).** Het hele rekenblad rekent met het model van 8.1: de ventilator San Ace C225 9TS48P0H001 op 48 V (curve en tabel uit de catalogus van Sanyo Denki), het nagelfilter 175 x 175 x 10 in de filtercassette 214 x 220, het RVS-rooster van 296 x 296 op een frameopening van 275 x 275 (laserrapport: 435,9 cm² open, 49,8 %, 236,4 cm² boven de cassette), de instroomtuit met keel Ø146 en het vingerrooster, de uitblaas door de bodemplaat en de zijwanden, de netadapter Mean Well GST120A48-P1M en de print in het vak van de module (geen voedingsbox meer), de ledstrip op 24 V van de print en de uitsparing van 286 x 286. De bronnen staan bovenaan `berekeningen.py`.

**Zonder fabrikantwaarde (AANNAME, met een band):** de drukval en de vangst van het nagelfilter (een handelsfilter zonder datablad), de spreiding van de ventilator rond de cataloguscurve, het inbouwverlies, de ζ van de uitblaas, het vermogen van de ledstrip, de warmteoverdracht in het vak en de stijfheden van 6d. De metingen (L1, L2, G1, E1, M1, W1) beslissen.

## 1. Doel: hoeveel lucht

Vangst bij de bron: **1,0 m/s op 5 cm** boven het rooster (een nagelfrees werpt het stof weg: een actieve bron; ACGIH, Industrial Ventilation en HSE HSG258: 1,0 tot 2,5 m/s) en daarnaast 0,5 m/s op 10 cm. Model: Dalla Valle, opening met flens: v = Q / (0,75 (10x² + A)), A = 756 cm² (de opening van het frame, 275 x 275; het nagelfilter zelf is 306 cm²: de grotere A vraagt meer debiet voor dezelfde v op 5 cm, en met de opening van 8.1 telt A al mee naast 10x²). Dalla Valle geldt op de as en in stilstaande lucht: tocht en een draaiende frees maken het slechter; L2 meet met een draaiende frees en een deeltjesteller.

| debiet (m³/h) | v op 5 cm | v op 10 cm | v op 15 cm |
| ---: | ---: | ---: | ---: |
| 200 | 0,74 | 0,42 | 0,25 |
| 250 | 0,92 | 0,53 | 0,31 |
| 300 | 1,10 | 0,63 | 0,37 |
| 400 | 1,47 | 0,84 | 0,49 |
| 500 | 1,84 | 1,05 | 0,62 |

**Minimum: 272 m³/h**: 1,0 m/s op 5 cm vraagt 272 m³/h, 0,5 m/s op 10 cm vraagt 237 m³/h; het grootste telt, op elke beschermende stand tot de melding "filter vervangen" (het onderhoudseindpunt, 3b). **Ontwerpdebiet: 350 m³/h** met een schoon filter (1,29 m/s op 5 cm, 0,74 m/s op 10 cm). 1,0 m/s op 10 cm zou 474 m³/h vragen: alleen boost met een schoon filter haalt dat (615 m³/h). Meer debiet geeft vooral meer geluid.

**Werkhoogte: 5 cm boven het rooster**, af te dwingen met een lage polssteun of zijschotjes naast het rooster (keuze van Ian na W1). Boven 10 cm is de vangst niet ontworpen. Op 15 cm haalt boost met een schoon filter 0,76 m/s; op de dagstand (80 %) is het op 15 cm ongeveer 0,55 m/s. Wie hoger boven het rooster werkt, vangt dus minder: leg de hand van de klant op het blad of op de rand van de plaat, met de nagel laag boven het rooster.

## 2. Weerstand van de luchtweg zonder filter

| onderdeel | ζ | oppervlak (cm²) | Δp bij 350 m³/h (Pa) |
| --- | ---: | ---: | ---: |
| RVS-rooster (f = 0,44) | 6,38 | 756 | 6 |
| vingerrooster in de tuit (20 ribben 1,6 mm, een dwarsrib en drie ringen, f = 0,71) | 1,09 | 167 | 22 |
| instroomtuit (vorm Sanyo 109-1134, R7, keel Ø146; in de curve, rest) | 0,10 | 167 | 2 |
| uitblaas door de ring-, bodem- en zijsleuven (schatting, geen bron) | 2,50 | 279 | 18 |
| **samen** |  |  | **49** (34 tot 73) |

ζ van de platen volgens Idelchik (dunne geperforeerde plaat); de instroom en de uitblaas zijn schattingen. Daarom staat overal een band van 0,7x tot 1,5x.

**Rooster:** 236,4 cm² open boven de cassette en 199,5 cm² erbuiten (boven de ledgoot en het klikkader), die voor de helft meetellen (AANNAME: hun lucht moet 4 mm onder de plaat opzij naar het filter): werkzame open fractie 0,44 van de frameopening. **Uitblaas:** 279 cm² vrije doorgang (87 cm² ringsleuven onder de waaier, 102 cm² sleuven in de bodemplaat rond de ventilator, 90 cm² sleuven in de zijwanden). Het vingerrooster (spleten 5,6 mm voor EN ISO 13857, 6b) zit in de keel van de tuit.

## 3. Werkpunt per filter

Snijpunt van de ventilatorcurve (100 % en lager toerental, Q ~ n, p ~ n²) met filter plus luchtweg. "Vol" = 2x schoon (geen einddrukval van een fabrikant), alleen ter vergelijking: het filter wordt eerder vervangen (3b). Het nagelfilter staat er met beide grenzen van de aanname; de rest van het rekenblad rekent met de bovengrens.

| filter | Δp filter bij 350 (Pa) | max. debiet schoon | max. debiet vol | toerental voor 350 schoon | toerental voor 272 vol | dB(A) op 1 m / 0,5 m bij 350 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **gekozen:** nagelfilter 175 x 175 x 10, geplooid (bovengrens van de aanname) | 178 | 567–652 | 413–450 | 66 %–71 % | 75 %–77 % | 63–64 / 69–70 |
| nagelfilter 175 x 175 x 10 (ondergrens van de aanname) | 89 | 674–813 | 567–652 | 53 %–59 % | 56 %–60 % | 59–61 / 65–67 |
| vlakke mat M5 (ePM10 50 %), 20 mm, Nittmann V400S (ter vergelijking, past niet in de kom) | 368 | 405–439 | 246–254 | 88 %–91 % | — (haalt het niet) | 68–69 / 74–75 |

**Met het gekozen filter (schoon, bovengrens), per stand:** debiet en luchtsnelheid boven het midden van het rooster.

| toerental | min-1 | debiet (m³/h) | op 5 cm | op 10 cm | op 15 cm | dB(A) op 1 m (model) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 34 % (laagste stand) | 1000 | 116 | 0,43 | 0,24 | 0,14 | 52 |
| 50 % | 1450 | 218 | 0,80 | 0,46 | 0,27 | 58 |
| 60 % | 1740 | 292 | 1,07 | 0,62 | 0,36 | 62 |
| 70 % | 2030 | 370 | 1,36 | 0,78 | 0,46 | 64 |
| 75 % | 2175 | 409 | 1,51 | 0,86 | 0,50 | 66 |
| 80 % | 2320 | 449 | 1,65 | 0,95 | 0,55 | 67 |
| 100 % (boost) | 2900 | 615 | 2,26 | 1,30 | 0,76 | 70 |

20 cm boven het rooster haalt geen enkele stand 0,5 m/s: dat vraagt 642 m³/h, meer dan boost met een schoon filter (615 m³/h). Alle werkpunten hierboven zijn zonder inbouwverlies (3g).

De stand is een fractie van het volle **toerental** (2900 min-1): de firmware regelt het toerental (ijktabel PWM -> toerental plus bijregeling op de tacho, regel.h). Debiet, geluid en warmte in dit rekenblad gebruiken dezelfde grootheid. De catalogus geeft de C225 van 15 % PWM (1000 min-1, 34 % van vol) tot 100 % PWM: daarom begint de zuigkracht op de knop bij 35 % (`minPct` in regel.h). Het geluid volgt ΔL = 40 log10(n/n_vol) (uit de twee catalogusregels: 70,5 dB(A) bij 2900 en 52,0 dB(A) bij 1000 min-1) en een vrije puntbron; roosterfluit, kastresonantie en galm komen erbij (meten: poort G1).

### 3b. Onderhoudseindpunt: de melding "filter vervangen" per stand

**Het eindpunt is de melding van de firmware** (het nagelfilter heeft geen einddrukval van een fabrikant): het filter gaat eruit zodra de knop "filter vervangen" toont. Tot dat moment moet elke beschermende stand het minimum (272 m³/h) halen. De drukmeter ziet rooster + filter. Per stand 36 scenario's: luchtweg 0,7x / 1x / 1,5x, verdeelruimte zonder en met de bovengrens (3c), ventilatorcurve −20 / 0 / +20 Pa (spreiding, AANNAME) en een toerental tot 3 % te laag (meer laat de bewaking niet toe: daarboven meldt ze "toerental"). De firmware meldt met 10 % marge op de reserve: f ≤ 1 + 0,9 (g − 1), met g de ongunstigste grens. f komt rechtstreeks uit `regel.h` (vervangStand, vervangFactor, beschermVanaf). Gerekend met de bovengrens van de drukval van het nagelfilter; met de ondergrens ligt g op elke stand hoger (meer reserve), dus deze grenzen zijn de strengste.

| stand (toerental) | schoon debiet (m³/h) | grens g (x schone sensordruk) | firmware f (regel.h) | debiet bij de melding, ongunstigst (m³/h) | oordeel |
| ---: | ---: | ---: | ---: | ---: | --- |
| 35 % | 110–125 | — (haalt het minimum niet) | lage stand | — | "lage stand": geen bescherming beloofd, geen filteroordeel |
| 40 % | 137–158 | — (haalt het minimum niet) | lage stand | — | "lage stand": geen bescherming beloofd, geen filteroordeel |
| 50 % | 197–232 | — (haalt het minimum niet) | lage stand | — | "lage stand": geen bescherming beloofd, geen filteroordeel |
| 60 % | 260–313 | — (haalt het minimum niet) | lage stand | — | "lage stand": geen bescherming beloofd, geen filteroordeel |
| 70 % | 327–397 | 1,07 | lage stand | — | "lage stand": geen bescherming beloofd, geen filteroordeel |
| 75 % | 362–440 | 1,15 | 1,13 | 284 | melding op tijd |
| 80 % | 396–484 | 1,21 | 1,19 | 293 | melding op tijd |
| 85 % | 432–529 | 1,27 | 1,24 | 295 | melding op tijd |
| 90 % | 467–575 | 1,32 | 1,28 | 306 | melding op tijd |
| 95 % | 501–621 | 1,37 | 1,33 | 316 | melding op tijd |
| 100 % (boost) | 537–668 | 1,42 | 1,37 | 325 | melding op tijd |

Onder 75 % meldt de firmware "lage stand" (geen bescherming beloofd). **75 % is de laagste beschermende stand volgens het model, zonder inbouwverlies: berekend, nog niet gemeten** (3g; `beschermVanaf` in regel.h wordt na poort L1 opnieuw vastgelegd). 70 % haalt het minimum schoon wel, maar met de volle band blijft er bijna geen reserve met marge over (g dicht bij 1: elke kleine schommeling zou "filter vervangen" geven). **Dagstand: 75 tot 80 %**: op 75 % is het 1,1 dB stiller, op 80 % gaat een filter langer mee.

**Koppeling met de firmware:** dit script leest `regel.h` zelf en stopt (exit ≠ 0) als een waarde daar niet meer klopt. Telkens het draait, keurt het ook een kopie van `regel.h` met de factoren 9/9/9 (mutatieproef): die moet afgekeurd worden, anders stopt het eveneens.

**Hoe lang gaat een filter mee?** Bij de melding mag de drukval van het filter stijgen tot (gewoon scenario); m = drukval vol / schoon bij hetzelfde debiet (een maat voor de belading):

| stand | filter schoon (Pa) | filter bij de melding (Pa) | stijging (Pa) | m bij de melding |
| ---: | ---: | ---: | ---: | ---: |
| 75 % | 208 | 238 | 30 | 1,34 |
| 80 % | 228 | 276 | 48 | 1,50 |
| 90 % | 270 | 357 | 87 | 1,79 |
| 100 % | 312 | 445 | 133 | 2,04 |

Wie op 75 % werkt, vervangt het filter dus vroeg; op 90 % gaat hetzelfde filter langer mee, maar is het luider (2,0 dB tegenover 80 %). Een nagelfilter kost ongeveer € 6; de knop toont de drukreserve, zodat je ziet wanneer het zover is. De melding komt pas als de druk 5 minuten lang boven de grens bleef (het minimum over het venster, 3e), en blijft dan staan tot een nieuw filter geijkt is.

### 3c. Verdeelruimte tussen filter en instroomplaat

Tussen de onderkant van het nagelfilter en de instroomplaat zit 11,0 mm (steunrand 6 mm boven de plaat, de foamband van 4 mm hoogstens tot 3 mm ingedrukt, de bodem van de kom 2 mm). Als het filter overal even veel lucht doorlaat, moet 33 % van het debiet radiaal naar de tuit (keel Ø146): door een ring van 5128 mm² is dat bij 250 m³/h 4,4 m/s. In werkelijkheid gaat meer lucht door het midden van het filter (boven de tuit), waar de weg het kortst is: het filter wordt niet gelijk benut, en de dynamische druk in de ring is **geen** verlies dat zomaar bij de rest opgeteld mag worden. Daarom twee scenario's (geen bewezen grenzen): verwaarloosbaar (gelijke benutting) en ζ = 0,5 op de ringsnelheid (6 Pa bij 250 m³/h, kwadratisch met het debiet). Beide zitten in de 36 scenario's van 3b. Het vingerrooster zit in de keel van de tuit (onder de plaat): boven de plaat is de ruimte vrij. De proefkast (stap 0) beslist of het zo werkt.

| stand | debiet zonder (m³/h) | debiet met ζ = 0,5 (m³/h) | v op 5 cm met ζ = 0,5 (m/s) | boven het minimum? |
| ---: | ---: | ---: | ---: | --- |
| 60 % | 292 | 283 | 1,04 | ja |
| 70 % | 370 | 358 | 1,32 | ja |
| 75 % | 409 | 396 | 1,46 | ja |
| 80 % | 449 | 434 | 1,60 | ja |
| 100 % | 615 | 591 | 2,18 | ja |

Het nagelfilter is een geschat filter (geen fabrikantcurve): 68 Pa bij 1,5 m/s over het vrije front (248 cm²: 175 x 175 boven het bodemrooster met vakjes 18 op steek 20), dus 178 Pa bij 350 m³/h (bovengrens van de aanname). Ligt de echte weerstand lager, dan is er meer debiet en meer reserve; poort L1 meet het (Q–Δp bij elke stand, schoon en bij de melding).

**Filter deels kwadratisch:** met n = 1,3 in plaats van 1 (zelfde drukval bij 350 m³/h) is de weerstand eronder lager en erboven hoger:

| stand | debiet n = 1 (m³/h) | debiet n = 1,3 (m³/h) |
| ---: | ---: | ---: |
| 75 % | 409 | 401 |
| 80 % | 449 | 436 |
| 100 % | 615 | 579 |

Het verschil blijft binnen de band van de luchtweg (0,7x tot 1,5x); L1 meet de echte exponent.

### 3g. Inbouwverlies van de ventilator

De curve van Sanyo geldt met de nozzle 109-1134 in een vrije opstelling. De instroom heeft die vorm (tuit R7, keel Ø146, 2 mm in het oog), maar de waaier blaast in de bak van de romp (7,5 mm tot de voorwand, de bodemplaat 3 mm onder de waaier) en door sleuven: dat kost de ventilator debiet en druk. Geen bron geeft hoeveel: AANNAME 0, 10 en 20 % (Q x (1 − d), p x (1 − d)²). Per stand het debiet schoon en bij de melding "filter vervangen" (gewoon scenario, firmwarefactor uit regel.h):

| stand | schoon / bij de melding, 0 % (m³/h) | schoon / bij de melding, 10 % (m³/h) | schoon / bij de melding, 20 % (m³/h) | haalt het minimum |
| ---: | ---: | ---: | ---: | --- |
| 75 % | 409 / 350 | 350 / 287 | 292 / 228 | 0 %: ja, 10 %: ja, 20 %: nee |
| 80 % | 449 / 363 | 385 / 294 | 323 / 228 | 0 %: ja, 10 %: ja, 20 %: nee |
| 85 % | 490 / 375 | 421 / 301 | 354 / 228 | 0 %: ja, 10 %: ja, 20 %: nee |
| 90 % | 531 / 393 | 457 / 314 | 385 / 235 | 0 %: ja, 10 %: ja, 20 %: nee |
| 100 % | 615 / 429 | 531 / 338 | 449 / 248 | 0 %: ja, 10 %: ja, 20 %: nee |

**Gevolg:** de laagste stand die tot de melding het minimum haalt is 75 % bij 0 % inbouwverlies, 75 % bij 10 % inbouwverlies, geen stand bij 20 %. De belofte "75 % vangt het stof" is dus **berekend, niet gemeten**. Stap 0 van het meetplan (proefkast met de echte romp, bodemplaat, instroomplaat en tuit) en poort L1 meten het werkelijke werkpunt; daarna worden `beschermVanaf` en de vervangfactoren in regel.h opnieuw vastgelegd. De band 0,7x tot 1,5x op de luchtweg verandert de curve van de ventilator niet en dekt dit dus niet.

### 3d. Geluid bij het dagwerkpunt

Werkpunt: de medewerker zit tegenover de klant, het oor op ± 0,5 m van het rooster. Model: vrije puntbron (70,5 dB(A) op 1 m bij vol toerental volgens de catalogus, ΔL = 40 log10 n uit de catalogusregels bij 15 en 100 % PWM), plus een budget van 1,5 dB voor rooster, kast en galm.

| stand | debiet (m³/h) | dB(A) op 1 m | dB(A) op 0,5 m (model) | op 0,5 m met budget | op 0,5 m, bovengrens (+6 dB) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 34 % | 116 | 52,0 | 58,0 | 59,5 | 64,0 |
| 60 % | 292 | 61,6 | 67,6 | 69,1 | 73,6 |
| 75 % | 409 | 65,5 | 71,5 | 73,0 | 77,5 |
| 80 % | 449 | 66,6 | 72,6 | 74,1 | 78,6 |
| 90 % | 531 | 68,7 | 74,7 | 76,2 | 80,7 |
| 100 % (boost) | 615 | 70,5 | 76,5 | 78,0 | 82,5 |

**Comfortdoel (projectkeuze, geen norm): ≤ 72 dB(A) op de oorpositie**, budget inbegrepen. Met de C225 haalt de dagstand van 80 % dat **niet** (model 72,6 + 1,5 = 74,1 dB(A)); het doel geldt tot ongeveer 71 % toerental, en dat is onder de laagste beschermende stand (75 %: 73,0 dB(A)). Vangst en comfort botsen dus: **keuze voor Ian** na G1 (het doel verhogen, of op de laagste beschermende stand werken). Gehoorgrenzen voor werknemers (vanaf 80 dB(A) over 8 uur) liggen hoger; het doel gaat over comfort.

**Eerlijk:** 73 tot 79 dB(A) op oorhoogte is **niet stil**: bij 70 dB(A) achtergrond praat je op 0,6 m met stemverheffing. Ligt de gemeten waarde op de werkplek boven 70 dB(A), dan moet de handleiding de gemeten emissiewaarde vermelden (Machinerichtlijn 2006/42/EG bijlage I, 1.7.4.2 u; verordening (EU) 2023/1230 bijlage III, 1.7.4.2); eronder "niet meer dan 70 dB(A)". Stiller kan door dichter bij de bron te vangen (werkhoogte 5 cm, 1) in plaats van harder te draaien. Poort G1 meet het, ook in tertsbanden (toon), eerst op de proefopstelling (meetplan, stap 0).

### 3h. Eigenfrequenties van de ventilator op zijn bevestiging

Het werkgebied is 17 tot 48 Hz (35 tot 100 %, 2900 min-1). Een eigenfrequentie in dat gebied versterkt de onbalans (en kan de waaier tegen de tuit doen aanlopen, 6b); we willen elke eigenfrequentie boven √2 x 48 = 68 Hz. Model: de ventilator (1220 g, catalogus) als star lichaam; zwaartepunt 30 tot 50 mm boven het steunvlak (AANNAME), traagheid om een liggende as 48,6 x 10⁻⁴ kg m² (cilinder Ø225 x 99, AANNAME). Rubber: E uit de Shore-hardheid (Gent), G = E / 3; dwars: afschuiving in serie met buiging.

| bevestiging | axiaal (Hz) | dwars en kantelen, laagste (Hz) | tweede (Hz) | alle boven 68 Hz? |
| --- | ---: | ---: | ---: | --- |
| rubberbuffer Ø15 x 10 M4, NR 55 Shore A (7.2 en 7.3; axiaal 80 N/mm volgens Halder) | 82 | 19 | 41 | **nee**: in of vlak bij het werkgebied |
| rubberbuffer Ø15 x 8 M4, Shore A 70 (de stijfste M4-buffer die we vonden) | 118 | 28 | 64 | **nee**: in of vlak bij het werkgebied |
| **8.1: star in de kom van de bodemplaat (8 spaken, 7 ribben), inklemming 0,5** | 47 | 33 | 2700 | **nee**: in of vlak bij het werkgebied |
| **8.1: star in de kom van de bodemplaat (8 spaken, 7 ribben), inklemming 1,0** | 66 | 47 | 2700 | **nee**: in of vlak bij het werkgebied |

**Gevolg:** elke rubberbuffer met M4-draad (de motor heeft 4 x M4) heeft dwars en kantelend een eigenfrequentie in of vlak bij het werkgebied; daarom staat de ventilator star. In 8.1 staat hij in een kom van de bodemplaat, en die plaat is tussen de motor en de wanden sterk uitgesneden (ringsleuven onder de waaier, uitlaatsleuven rondom). Het eenvoudige model hierboven (balken, inklemming 0,5 tot 1: AANNAME) geeft een laagste eigenfrequentie van ongeveer 33 Hz: **onder de grens van 68 Hz, in of vlak boven het werkgebied: niet aangetoond (open punt)**. Poort G1 doet een oploop van 35 tot 100 % met een versnellingsmeter op de bodemplaat en op het blad: geen resonantie in het werkgebied, geen aanlopen. Helpt dat niet, dan een stijvere bodemplaat (hogere ribben tot onder de waaier, minder ringsleuven of een dikkere plaat): **keuze voor Ian** na G1.

**Geluidsdemping in de uitblaas:** tussen de waaier en de wanden van de bak is 7,5 mm aan de voorkant: daar past geen akoestisch schuim. Blijkt G1 te luid, dan is schuim op de binnenkant van de zijwanden (buiten de sleuven) de volgende stap.

### 3e. Valse meldingen "filter vervangen" (versie 7.2)

Op 80 % meldt de firmware bij 1,185 x de schone sensordruk (geïnterpoleerd tussen 75 en 85 %). Wat verschuift die verhouding zonder dat het filter voller is? Per geval de verhouding sensordruk / schoon met een schoon filter:

| geval | debiet (m³/h) | sensordruk / schoon | zonder venster | met het minimum over 5 min |
| --- | ---: | ---: | --- | --- |
| schoon, gewone lucht | 449 | 1,00 | geen melding | ook geen melding |
| luchtdichtheid +5 % (koud, hoge luchtdruk) | 459 | 1,02 | geen melding | ook geen melding |
| toerental 3 % te hoog (rand van de bewaking) | 469 | 1,05 | geen melding | ook geen melding |
| beide samen | 479 | 1,07 | geen melding | ook geen melding |
| hand op het rooster: 25 % van de gaten dicht | 438 | 1,03 | geen melding | ook geen melding |
| hand op het rooster: 50 % van de gaten dicht | 408 | 1,10 | geen melding | ook geen melding |
| hand op het rooster: 75 % van de gaten dicht | 306 | 1,28 | **valse melding** | geen melding als de hand niet 5 min onafgebroken ligt |

Een hand op het rooster doet de druk onder het filter stijgen (meer onderdruk), net als een vol filter. Daarom beslist de firmware sinds 7.2 op het **minimum over 5 minuten** werktijd op een te bewaken stand (10 emmers van 30 s): een hand, een arm of een handdoek die even op het rooster ligt, telt niet. Pas als de druk 5 minuten aan een stuk boven de grens blijft, komt de melding, en dan blijft ze staan (hysterese, ook na een herstart) tot een nieuw filter geijkt is. Luchtdichtheid en toerentalband samen blijven onder de grens (tabel; zo getest in test_regel).

**Ander merk filter:** nagelfilters van een ander merk kunnen veel meer of minder weerstand hebben (de aanname alleen al loopt van 1x tot 2x). Een ijking meer dan 15 % boven de eerste wordt geweigerd; sinds 7.2 is "ander merk filter" een eigen handeling op de knop (op "Nieuw filter?" 3 s vasthouden): de eerste ijking vervalt en de nieuwe wordt de referentie. Een ijking onder 0,70 x de eerste wordt geweigerd (geijkt zonder filter of met een kier).

### 3f. Filter ontbreekt of geen luchtstroom: stoppen (versie 7.2)

Zonder filter is de luchtweg lichter: meer debiet, maar de sensor ziet alleen nog het rooster. De verhouding sensordruk / schoon (bij hetzelfde toerental) per stand, over de band van de luchtweg (0,7x tot 1,5x); de firmware stopt na 3 s onder 0,70 x:

| stand | zonder filter (x schoon) | schoon, toerental 3 % te laag (x schoon) | onderscheid |
| ---: | ---: | ---: | --- |
| 35 % | 0,11 | 0,95 | ja |
| 50 % | 0,12 | 0,95 | ja |
| 75 % | 0,14 | 0,95 | ja |
| 80 % | 0,14 | 0,95 | ja |
| 100 % | 0,16 | 0,96 | ja |

Zonder filter ligt de sensordruk op elke stand ver onder de grens, een schoon filter op een iets te laag toerental ruim erboven: de stop kan op elke stand. De firmware vergelijkt met de schone druk bij het **gemeten** toerental (uit de ijking) en oordeelt pas als de ventilator opgelopen is: tijdens de zachte start geen valse stop (getest). Daarna start de ventilator pas weer na UIT en een nieuwe AAN op de knop. Een kleine kier ziet de drukmeter niet (6c): daarom blijft de controle van de lip bij elke wissel; en het vingerrooster is de vaste afscherming (6b), de stop komt erbovenop.

## 4. Elektriek

Alles zit in het vak van de module: de netadapter -T1 (Mean Well GST120A48-P1M, 48 V, 120 W, klasse I, C14) en de print -U1 met -X1, -R13, -F1, -C2, de regelaars -T3 (5 V) en -T4 (24 V voor de leds), -Q1 tot -Q3, -K1 en -K2. Het vermogen van de ventilator tegen het toerental: een kromme a + b n³ door de twee catalogusregels (11,5 W bij 1000 min-1, 99,8 W bij 2900 min-1: a = 7,7 W, b = 92,1 W; de vorm is een AANNAME, de punten niet).

| post | waarde |
| --- | --- |
| ventilator vol toerental (catalogus) | 99,8 W, 2,08 A |
| ventilator op de dagstand (80 %) | 54,9 W |
| ledstrip vol (AANNAME 14 W) via -T4, η 0,90 | 15,6 W uit 48 V; 0,58 A van de 4 A van de D42V55F24 (15 %) |
| 5 V gemiddeld (knop + module + drukmeter + diode) via -T3, η 0,80 | 2,1 W |
| 5 V piek (knop en module zenden tegelijk) | 0,78 A van de 6 A van de D42V55F5 (13 %) |
| totaal op 48 V: dagstand 80 %, leds vol, 5 V gemiddeld | 72,5 W, 1,51 A: adapter 60 %, zekering 48 % van In |
| totaal op 48 V: boost 100 %, leds hoogstens 50 % (firmware), 5 V gemiddeld | 109,7 W, 2,29 A: adapter 91 %, zekering 73 % van In |
| totaal op 48 V: boost 100 %, leds 50 %, 5 V-piek (knop en module zenden tegelijk) | 112,4 W, 2,34 A: adapter 94 %, zekering 74 % van In |
| totaal op 48 V: foutgeval: boost 100 %, leds vol (grens van de firmware weg), 5 V-piek | 120,2 W, 2,50 A: adapter 100 %, zekering 80 % van In |

**Vermogensbudget:** op de dagstand 73 W, met boost en de leds op 50 % 110 W: onder de 110 W die schema blad 3 als grens neemt. Zelfs als de firmware de leds niet begrenst en beide ESP32 tegelijk zenden, blijft het bij 120 W, onder de overlastgrens van de adapter (105 % = 126 W). **Aanloop:** de catalogus geeft als hoogste opgenomen vermogen van de C225 200 W ("maximum rated input"), en de handleiding van Sanyo Denki waarschuwt dat de inschakelstroom een veelvoud van de nominale stroom kan zijn. Boven 126 W (105 %) gaat de adapter in hiccup. De firmware start de ventilator zacht (50 % per seconde, regel.h, getest); of de aanloop daarmee onder 126 W blijft, staat nergens: **poort E1 meet de stroom bij het aanzetten en bij boost (open punt)**.

**Beveiliging, van de bron naar de last:**

- **Adapter:** overlast vanaf 105 tot 160 % van 120 W, dus 2,6 tot 4,0 A; dan hiccup (zet telkens even af en herstelt vanzelf). Overspanning (105 tot 135 %) en oververhitting: uit tot de stekker opnieuw in gaat (datablad Mean Well GST120A).
- **Zekering -F1:** Bel Fuse 0697W3150-01, traag, 3,15 A, 350 V AC / **72 V DC**, I²t 66 A²s (IEC 60127-3 blad 4; de 72 V DC komt uit de catalogus van de leverancier: het datablad van Bel nog bij het dossier leggen). Bij 0,83 tot 1,27 x In smelt ze niet of pas na lange tijd (1,5 x In: ≥ 60 min): de adapter begrenst dus eerst. De zekering beschermt de bedrading op de print en de aders als de adapter zelf faalt of als er een fout is die hij niet ziet (schema blad 3).
- **Schakelaar -Q4:** C&K D502J12S215PQA in de linkerzijwand. Sinds 8.0 schakelt hij geen vermogen meer: gesloten trekt hij EN van -T3 en -T4 naar M (de regelaars hebben intern 1 MΩ naar VIN: onder 0,5 V uit, boven 1 V aan; Pololu). Door de schakelaar loopt dan 2 x 48 µA (48 V over 1 MΩ per regelaar). Uit = 5 V en 24 V weg, -K1 zonder spanning, dus -Q2 open: de ventilator spanningsloos. De 48 V blijft op de print (stekker eruit voor werk aan het vak). De opgave van C&K is 10 A bij 30 V DC; of de schakelaar 48 V over het open contact mag hebben, staat in die opgave niet: **na te kijken in het datablad van C&K (open punt)**.
- **Ingang van de regelaars:** -C2 47 µF / 100 V vlak bij VIN (spanningspieken bij het insteken door de kabelinductie). De D42V55F5 en D42V55F24 mogen tot 60 V aan de ingang en hebben een ompolingsbeveiliging, een stroombegrenzing, een thermische uitschakeling en een zachte start (Pololu).
- **Ventilator spanningsloos zonder besturing:** -Q2 (IRF5210, P-kanaal, −100 V, RDS(on) hoogstens 0,06 Ω bij VGS −10 V) schakelt de 48 V naar de ventilator; -Q3 (BC546B) trekt zijn gate laag via de deler van 10 en 33 kΩ (schema blad 4; UGS = −48 x 10 / 43 = −11,2 V, binnen ±20 V; -R17 BZX79-C15 beperkt tot 15 V) zodra GPIO7 van -K1 hoog is. -R11 houdt de basis van -Q3 laag: zonder 5 V of 3,3 V, tijdens een reset of bij het flashen staat -Q2 open en krijgt de ventilator geen spanning. Verlies in -Q2: 2,08² x 0,06 Ω = 0,26 W, zonder koellichaam 16 K boven de lucht in het vak (RthJA 62 °C/W, Infineon).
- **Ompoling:** de DC-kabel van de adapter wordt ingekort en op -X1 geschroefd: wie de aders verwisselt, zet −48 V op de print. Daarom zit -R13 (Schottky SB5100, 5 A / 100 V volgens de bestellijst) in sperrichting over -X1. Juist aangesloten spert ze (geen verlies). Verkeerd om geleidt ze: de adapter gaat in hiccup (2,6 tot 4,0 A in korte pulsen) en blijft daar tot de stekker eruit gaat; -F1 ziet die stroom niet (schema blad 3). De regelaars hebben bovendien hun eigen ompolingsbeveiliging. Meet + en − na vóór het vastschroeven (bouwschema).
- **Tachoklem:** -R15/-R16 (BAT85) achter -R14 (4,7 kΩ, 0,6 W): een sluiting tussen +48 V en de tacho-ader duwt 10,2 mA in -R15 naar 3,3 V in plaats van in de beschermdiode van GPIO4; -R14 verbruikt dan 0,49 W (onder 0,6 W). De tacho zelf is een open collector van hoogstens 30 V en 5 mA (Sanyo Denki): -R3 10 kΩ naar 3,3 V geeft 0,33 mA.
- **Tacho:** -R14 en -C3 (2,2 nF naar M) bij GPIO4: τ = 10 µs; een tachopuls (hoogstens 97 Hz bij 2900 min-1, 2 pulsen per omwenteling) gaat er ongeschonden door, een stoorpiek van de PWM (25 kHz) niet. In de software telt een flank pas 1,5 ms na de vorige en komt het toerental uit de tijd tussen de pulsen (resolutie 1 µs).
- **Leds:** -T4 heeft geen eigen schakelaar (EN aan -Q4, samen met -T3): aan, uit en dimmen gaan over de data (GPIO10, -K2 74AHCT125 naar 5 V, -R18 330 Ω). Zonder data blijft een WS2811-strip donker na het inschakelen; de firmware zet hem bij elke start eerst zwart (module/main.cpp, leds.h).
- **Watchdog:** op de ESP32-C3 en de knop een task-watchdog van 3 s: loopt de lus vast, dan herstart de chip. Tijdens die herstart is -Q2 open (ventilator spanningsloos) en daarna staat alles UIT.
- **Terugvoeding:** de Schottky-diode -R12 (1N5819) zit tussen de 5 V en de 5V-pin van de ESP32-C3: hangt de module aan een computer om te flashen, dan voedt de computer alleen de ESP32-C3, niet de regelaar en niet de knop. De knop flash je met de kabel uit de module (in de computer): dan is er geen tweede bron.

**Waarheidstabel: wat doet de ventilator bij een fout?** (veilige toestand = stil en spanningsloos)

| toestand | 48 V | 5 V / 3,3 V | -Q2 (48 V naar de ventilator) | PWM | ventilator | wat de gebruiker ziet |
| --- | --- | --- | --- | --- | --- | --- |
| normaal UIT | ja | ja | open (GPIO7 laag) | 0 % | stil, spanningsloos | knop: UIT; leds uit |
| normaal AAN | ja | ja | dicht | geregeld | draait | knop: stand, Pa, tpm; leds in de kleur van de stand |
| 5 V of 3,3 V valt weg (48 V blijft) | ja | nee | open (basis laag via -R11) | zwevend | stil, spanningsloos | knop zwart |
| reset of flashen van -K1 | ja | ja | open (pinnen hoogohmig) | zwevend | stil | knop: UIT? (geen status) |
| kortsluiting in de USB-C-kabel naar de knop | ja | zakt (-T3 begrenst) | open | zwevend | stil | knop zwart |
| radio weg, -K1 werkt | ja | ja | dicht | laatste gewone stand | draait verder (geen boost), na 10 min stil | knop: AAN? / UIT? |
| filter eruit of slang los | ja | ja | open na 3 s | 0 % | stil na 3 s | knop: gestopt, filter ontbreekt |
| 4 uur geen bediening | ja | ja | open | 0 % | stil | knop: 4 uur niets gedaan: uit |
| firmware loopt vast | ja | ja | open (watchdog-herstart) | zwevend | stil, daarna UIT | knop: UIT? / afzuiging herstart |
| PWM-draad los of gebroken | ja | ja | dicht | los | **vol toerental** (open stuurdraad = 100 %) | knop: toerental wijkt af; UIT op de knop maakt hem spanningsloos |
| ventilator te traag of PWM verzadigd | ja | ja | dicht | geregeld | draait | knop: toerental wijkt af (geen filteroordeel) |
| -Q4 op uit | ja (op de print) | nee | open | — | stil, spanningsloos | knop zwart, leds uit |
| -F1 gesmolten of stekker eruit | nee | nee | open | — | stil | knop zwart |

Na elke herstart van -K1 staat de afzuiging UIT tot een nieuwe handeling op de knop (regel.h, getest).

| kabel | mm² | lus (m) | I (A) | R lus (Ω) | ΔU (V) | verlies (W) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| DC-snoer van de adapter tot -X1 (ingekort, 0,3 m) | 0,75 | 0,6 | 2,50 | 0,01 | 0,04 | 0,09 |
| montagedraad op de print, -Q2 en M naar -X12 (0,25 m) | 0,50 | 0,5 | 2,08 | 0,02 | 0,04 | 0,08 |
| aders van de ventilator (AWG 20, ca. 0,3 m tot -X12) | 0,52 | 0,6 | 2,08 | 0,02 | 0,04 | 0,09 |
| ledkabel -W4 naar -X13 (0,3 m), 24 V | 0,33 | 0,6 | 0,58 | 0,03 | 0,02 | 0,01 |
| USB-C vak -> knop, 5 V | 0,20 | 2,0 | 0,30 | 0,18 | 0,05 | 0,02 |

Bij een fout begrenst de adapter op hoogstens 4,0 A (hiccup), ook voor de aders van de ventilator (AWG 20). De spanningsval van enkele tientallen mV maakt voor de ventilator niets uit (bereik 36 tot 72 V). De tussenstekker -X12 (Molex Micro-Fit 3.0) draagt de ventilatorstroom over één contact heen en één terug; de toegelaten stroom per contact hangt bij Molex af van het aantal polen en de draad: na te kijken in het datablad van de gekochte reeks (open punt).

## 5. Warmte in het vak

Sinds 8.0 is er geen voedingsbox meer: de adapter en de print zitten in het vak achter de ventilator, in de romp onder het blad (z −142 tot −95, 284 breed, tot 122,5 mm onder het blad). In het vak: het verlies van de adapter (P_uit (1/η − 1), η 0,91 volgens Mean Well), van de regelaars (-T3 η 0,80, -T4 η 0,90: de ondergrens van Pololu), van -Q2 en wat de ESP32-C3, de drukmeter en de diode verbruiken (0,50 W), plus 0,3 W voor -F1 en de draden. De ventilator zelf zit in de luchtstroom, niet in het vak. Model: alleen de wanden (726 cm²: achterwand en zijwanden onder het blad, bodem, voorwand naar de bak van de ventilator) met h = 5 tot 10 W/m²K (AANNAME); openingen naar de bak of naar buiten tellen niet mee, dus het model is ongunstig. De adapter mag volgens de deratingcurve van Mean Well (230 V AC, horizontaal) 100 % last tot 45 °C, lineair dalend naar 50 % bij 70 °C.

| stand | P uit de adapter (W) | last adapter | verlies in het vak (W) | ΔT lucht in het vak (K) | lucht in het vak bij 25 °C | adapter mag tot | oordeel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 34 % (laagste stand), leds vol | 29,2 | 24 % | 5,85 | 8–16 | 33–41 °C | 70 °C | binnen de grenzen |
| 60 %, leds vol | 45,3 | 38 % | 7,56 | 10–21 | 35–46 °C | 70 °C | binnen de grenzen |
| 75 % (laagste beschermende stand), leds vol | 64,3 | 54 % | 9,58 | 13–26 | 38–51 °C | 68 °C | binnen de grenzen |
| 80 % (dagstand: hoogste gewone stand), leds vol | 72,5 | 60 % | 10,48 | 14–29 | 39–54 °C | 65 °C | binnen de grenzen |
| 100 % (boost), leds 50 % | 109,7 | 91 % | 13,78 | 19–38 | 44–63 °C | 49 °C | **te warm bij h = 5** |
| 80 % met zoveel boost als het tegoed toelaat (1/5 op 100 %, gemiddeld) | — | — | 11,14 | 15–31 | 40–56 °C | 62 °C (gemiddelde last 67 %) | binnen de grenzen |

**Boost** is continu op 100 % te warm in het ongunstige model, maar het boosttegoed laat hoogstens 1/5 van de tijd boost toe; gemiddeld (de laatste rij van de tabel) blijft het binnen de grenzen.

**Oppervlak van de adapter:** het model hierboven rekent de lucht, niet de behuizing. Bij 7,6 W verlies (dagstand) over 388 cm² is de behuizing 25 tot 39 K warmer dan de lucht in het vak (h 5 tot 8 W/m²K, AANNAME): 64 tot 93 °C op de dagstand. Mean Well geeft de werktemperatuur van de omgeving (tot 70 °C met derating), niet die van de behuizing. De wand van het vak is PETG (warmtevervorming 68 °C): waar de adapter de wand raakt, kan het PETG zacht worden. **Open punt:** afstandhouders tussen adapter en wand, of een hittebestendige tussenplaat (keuze voor Ian na E1). Poort E1 meet met thermokoppels op de adapter, de wand naast de adapter, de regelaars, -Q2 en de motor (4 uur op 100 % met de leds vol).

**Foutgeval:** blijft de ventilator door een fout continu op 100 % in een salon van 30 °C, dan wordt de lucht in het vak 49 tot 68 °C (h = 10 tot 5), tegen 58 °C voor het PETG en 49 °C voor de adapter op die last. Het boosttegoed (hoogstens 1/5 van de tijd op 100 %, begint na elke start op 0, regel.h, getest) houdt het gewone gebruik eronder; valt de besturing weg, dan staat de ventilator stil (hoofdstuk 4).

**Grenzen en gevolg:** op elke gewone stand blijft de lucht in het vak onder de grenzen, ook met het ongunstige model (h = 5, zonder openingen). Het continue foutgeval ligt erboven: de adapter schakelt bij oververhitting zelf af (Mean Well), het PETG van de romp heeft die bescherming niet. **Dit is een ontwerpberekening met een ongunstig model; poort E1 (4 uur, thermokoppels) beslist** (meetplan rij E1). Helpt het niet, dan ventilatiesleuven hoog in de achterwand van het vak (een echte schoorsteen) of de stand begrenzen: keuze voor Ian.

## 6. Bevestiging

**Versie 8.1:** de moduleklauw is M4 (M4 x 70 DIN 7991 met een M4-moer DIN 934, s 7), 7 breed en 6 dik, arm 16, naaf R5,5, rubber neopreen 5,5 x 7 x 3 van 9,5 tot 15 mm op de arm; de as staat op x 131,8. Uitgezwaaid wijst de arm naar buiten: de rand van de uitsparing (286 / 2) ligt 11,2 mm van de as, dus **grijpt maar 3,8 mm van het rubber** onder het blad (van 11,2 tot 15,0 mm). Alleen dat stuk wordt ingedrukt; de rest hangt boven de uitsparing. De klemkracht hieronder is daarom met een rubber van 3,8 x 7 gerekend.

Montage van beide klauwtypen: draaien tot het rubberkussen het blad raakt, dan **een halve slag** (180°; M4: 0,35 mm, was 0,40 mm met M5). De kracht volgt uit het rubber (Gent: E uit de Shore-hardheid, met de vormfactor) en de arm (PETG) in serie. De resultante van het contact ligt ergens op het rubber; beide randen worden gerekend, Shore 35 tot 45, koud en warm (40 °C: stijfheid en sterkte x 0,9, AANNAME). De blijvende spanning is 1/5 van de vloeigrens (47 MPa, Prusament PETG): 9,4 MPa. Dat is een AANNAME (er is geen gepubliceerde kruipwaarde voor PETG), geen datablad.

| klauw | arm (mm) | rubber onder het blad | veer rubber (N/mm) | kracht na een halve slag (N) | buigspanning (MPa) | kruipgrens arm, slechtst (N) | marge | dak boven de moer (N) |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| module (M4, 7 x 6) | 11,2 tot 15,0 | neopreen Shore A 40, 3 mm, 3,8 x 7 | 16–23 | 5–8 | 2,6 | 24 | 3,4 | 851 |
| knop (M4, 6 x 5) | 7,5 tot 13,5 | neopreen Shore A 40, 3 mm, 6,0 x 6 | 24–35 | 7–12 | 5,0 | 16 | 1,7 | 524 |

- **Waarom zo weinig genoeg is:** het gewicht van de module en de druk van handen gaan via de rand van het bovenframe (5 mm rondom: frame 296 op een uitsparing van 286) naar het blad, niet via de klauwen. De klauwen houden de module alleen omlaag tegen optillen en trillen: samen minstens 20 N. De module is sinds 8.0 zwaarder (ventilator, netadapter en print zitten erin; nog niet gewogen); dat gewicht rust op het frame, niet op de klauwen. De knop weegt 50 g en wordt alleen gedraaid en ingedrukt.
- **Druk op het blad:** het rubber drukt met 3,8 x 7 mm op de onderhuid, met hoogstens 0,29 MPa: ver onder wat vezelplaat verdraagt (enkele MPa).
- **Minder grip:** lag het hele kussen (5,5 mm) onder het blad, dan gaf een halve slag tot 13 N; met 3,8 mm is het hoogstens 8 N per klauw. De marge op de kruipgrens is groot, de klemkracht klein. Poort M1 trekt eraan; is de module dan niet vast genoeg, dan een vaste aanslag of een dikker rubber (keuze voor Ian).
- **Een halve slag te veel** (dus een hele) geeft tot 14 N bij de buitenrand: onder de kruipgrens (24 N). De handleiding zegt toch "een halve slag" en toont het met de schroefgleuf.
- **Hoe robuust is "een halve slag"? (7.4, P2-9)** Het moment van het eerste contact voel je op ongeveer een kwart slag: dat geeft 3 tot 12 N (een kwart tot driekwart slag), terwijl de kruipgrens bij de buitenrand 24 N is. Neopreen relaxeert daarna nog 20 tot 30 %. Met M4 en het kleine contact blijft de kracht ver onder de grens; een vaste aanslag (de naaf loopt tegen een kraag, het rubber een vaste maat ingedrukt) blijft een **keuze voor Ian**; poort M1 controleert de klauwen na 1 week.
- **Voedingsbox:** vervalt sinds 8.0 (alles zit in de module); er gaan geen schroeven meer in de onderhuid.
- **Frame op het blad (versie 7.2):** de rand van 5 mm van het bovenframe ligt op de bovenhuid; daaronder zit rondom een lat van 28 x 44 mm tussen de huiden (6d): de last van een leunende arm gaat in hout, niet in 3 mm vezelplaat boven papier.
- **Ventilatorschroeven (8.1):** de ventilator staat in een kom van de bodemplaat; 4 x M4 x 8 verzonken van onderen door de vloer van de kap (3 mm): 5 mm indraaiing in de motor. Met de vloer ±0,2 (print) en de schroeflengte ±0,2 (ISO 4759-1, klasse A): 4,6 tot 5,4 mm. De maattekening van de C225 (catalogus Sanyo Denki) geeft 4 x M4 op Ø58 met "bolt length: 6 mm max." in de motor: 5,4 mm blijft eronder. Aanhaalmoment hoogstens 0,78 N·m (handleiding Sanyo Denki M0011876C). Poort M2 kijkt of de schroef niet op de bodem van het gat staat.

## 6b. Speling van de waaier en vingerrooster in het oog

**Maatketen waaier tot instroomplaat (8.1).** Nominaal hangt de waaier 4,0 mm onder de instroomplaat. Toleranties:

| schakel | ± (mm) |
| --- | ---: |
| hoogte ventilator (catalogus: 99 ± 1,5) | 1,5 |
| bodemplaat: vloer van de kom tot het steunvlak (print) | 0,2 |
| romp: bussen tot richel (print) | 0,3 |
| vlakheid instroomplaat (print, AANNAME) | 0,4 |
| **ongunstig opgeteld** | **2,4** |
| statistisch (wortel uit de som van de kwadraten) | 1,6 |

Axiale speling: ongunstig 1,6 mm, statistisch 2,4 mm (eis: ≥ 1,5 mm, poort M2 meet op vier plaatsen met een voelermaat). De ventilator staat star (3h): geen rubber in de keten. De tuit steekt nominaal 2,0 mm in het oog: ongunstig -0,4 tot 4,4 mm (bij een negatieve waarde een spleet in plaats van overlap: dat kost wat debiet, raakt niets). Radiaal: 2,3 mm tussen de tuit en het oog; scheefstand ongunstig 1,0 mm (gaten, bussen, instroomplaat, concentriciteit van het oog, AANNAME): er blijft minstens 1,3 mm. Een vulring onder de bussen (0,5 mm) stelt de hoogte bij als M2 te weinig speling meet.

Het vingerrooster: 20 ribben 1,6 mm breed en 12,0 mm hoog in de losse instroomtuit, op steek 7,2 (spleten 5,6 mm, met de printtolerantie hoogstens 5,9), en drie ringen (r 24, 44, 64). De onderkant ligt 2,0 mm in het oog, de bovenkant 10,0 mm boven de waaier. De tuit schermt de rand van het oog af.

**EN ISO 13857:2019, tabel 4 (personen vanaf 14 jaar, sleuf):** e ≤ 4 mm: 2 mm afstand; 4 < e ≤ 6: 10 mm; 6 < e ≤ 8: 20 mm; 8 < e ≤ 10: 80 mm; 10 < e ≤ 12: 100 mm (bron: overgenomen in de veiligheidsgids van Troax, p. 6; de norm zelf is niet gratis). Hier: e ≤ 5,9 mm, dus nodig 10 mm; aanwezig 10,0 mm, met de hoogtetolerantie van de ventilator ten minste 8,5 mm: **haalt tabel 4 nominaal, maar niet in het ongunstigste geval**. **In een salon komen kinderen: tabel 5 (vanaf 3 jaar).** AANNAME: sleuf 4 < e ≤ 6 mm vraagt daar 20 mm (waarde uit het advies, **na te kijken in de norm zelf**). **8.1 haalt dat niet** (10,0 mm: de ribben zijn 12,0 mm hoog, ze zouden 22 mm moeten zijn, of de spleten 4 mm of smaller). **Keuze voor Ian** (hogere ribben in de tuit, smallere spleten met meer drukval, of de beoordeling op tabel 4 met een waarschuwing in de handleiding); de geometrie is in deze stap niet veranderd. Binnen de keel is het eerste draaiende deel de naaf, dieper. De plaat en de cassette zijn zonder gereedschap af te nemen en tellen dus niet als afscherming; het vingerrooster is gelijmd (vaste afscherming). De sleuven in de bodemplaat en de zijwanden liggen onder het blad en zijn alleen bereikbaar met de module eruit (schakelaar uit, netsnoer eruit).

**Rekenmodel:** balkrooster (1681 knopen, 1758 balkjes) met buiging en wringing; de uiteinden van de ribben op de rand van het oog als scharnier (ongunstiger dan ingeklemd); PETG E = 1200 MPa (1500 min 20 % voor warmte en printrichting). Een last van **10 N** (projectkeuze, geen normwaarde) staat om de beurt op elke knoop (om de 2 mm). Grootste doorbuiging onder de last: **0,15 mm** (bij x = -22, z = 9); zonder de ringen zou dat 0,31 mm zijn.

**Ruimte onder de ribben:** de ribben steken 2,0 mm in het oog; daaronder is het oog open tot de naaf (ongeveer 40 mm, AANNAME). Een vinger (Ø12, bolle top R6, de ongunstigste vorm) zakt 0,7 mm in een spleet: dat blijft binnen de ribhoogte van 12,0 mm. Beschikbaar: 40,00 mm, doorbuiging 0,15 mm: **factor 269,6**. Het rooster zit vast in de gelijmde instroomplaat en blijft staan als de cassette eruit is. Poort W1 controleert het met een proefvinger, nooit met een draaiende ventilator (schakelaar UIT, netsnoer eruit).

## 6c. Afdichting van de cassette

De filtercassette (PETG, 214 x 220 x 12, geprint: maattolerantie AANNAME ±0,2 mm) ligt los op een zachte foamband (6 x 4) op de steunrand, tussen een geleiderand met 1 mm speling rondom. **De afdichting is een lip** van zelfklevend siliconenrubber (0,5 mm, Shore A 60, E ≈ 3,6 MPa) op de geleiderand, 2,5 mm over de nominale rand van de cassette: bij het inleggen buigt de cassette de lip naar onder en ze ligt rondom tegen de zijkant. De lucht boven de lip staat onder hogere druk dan eronder: de lip wordt in de spleet gedrukt (zelfversterkend). De foamband draagt de cassette.

**Maatketen (min/max):**

| geval | waarde | gevolg |
| --- | --- | --- |
| kleinste cassette (213,6 x 219,6), naar één kant geschoven | spleet tot 2,4 mm aan de andere kant | de lip reikt nog 1,3 mm tegen de zijkant: contact rondom |
| grootste cassette (214,4 x 220,4), naar één kant geschoven | spleet 0 mm aan die kant | de lip zit geklemd tussen cassette en rand: dicht |
| foamband 0 tot 3 mm ingedrukt (gewicht en onderdruk) | cassette 4 tot 1 mm hoger dan nominaal onder de RVS-plaat | de lip (2,5 mm neer) blijft over de rand |

**Wat er langs kan:** zou er rondom toch een spleet van 20 µm blijven, dan lekt er bij het grootste drukverschil (682 Pa, boost bij de melding, x 1,5) 0,08 m³/h langs de cassette (Poiseuille, 1 mm contact, omtrek 0,87 m): verwaarloosbaar. Bij 0,1 mm rondom is het 9,9 m³/h: dat sluit de lip juist uit. Ontbreekt de cassette of ligt ze scheef (grote omloop), dan zakt de sensordruk onder 0,70 x schoon en meldt de knop "filter ontbreekt of sluit niet af" (regel.h, 3f). Een kleine omloop ziet de drukmeter niet: daarom staat in de onderhoudsstappen "lip rondom tegen de cassette?" (zien en voelen).

**Het nagelfilter in de cassette** ligt in een kom van 176 x 176 (0,5 mm speling rondom) op het bodemrooster, zonder eigen afdichting: de geplooide rand veert tegen de wand van de kom. Hoeveel lucht langs de rand van het filter gaat, is niet berekend (de veerkracht van het vlies is niet gekend): **open punt, poort L1** (rookproef langs de rand van de kom).

## 6d. Tafelblad LAGKAPTEN met de uitsparing (8.1)

LAGKAPTEN is 34 mm dik: twee huiden van vezelplaat (hardboard) op een kern van papieren honingraat, met een rand van spaanplaat (IKEA). IKEA geeft 50 kg verdeeld en 15 kg geconcentreerd als grens. De dikte van de huiden staat nergens: **AANNAME 3 mm**, na te meten in het proefgat. Het blad ligt op twee ALEX-kasten: de vrije overspanning in het midden is 680 mm, en precies daar zit de uitsparing.

**Wat er weg is (ongunstigste doorsnede, x = 0):** sinds 8.0 is er geen voedingsbox en geen tweede uitsparing in de onderhuid meer: alleen de doorgaande uitsparing van 286 x 286 voor de module. Van 600 mm blijft 314 mm in beide huiden.

**Rekenmodel:** vrij opgelegde sandwichbalk over 680 mm met een last in het midden, de verzwakte doorsnede over de hele lengte (ongunstig). Buiging door de huiden (E vezelplaat 2500 tot 4000 MPa, AANNAME), afschuiving door de papieren kern (G 2 tot 6 MPa, AANNAME: geen fabrikantwaarde). De latten rond de uitsparing maken de randen stijf maar tellen hier niet mee.

| last in het midden | doorbuiging buiging (mm) | doorbuiging afschuiving kern (mm) | samen (mm) | spanning huid (MPa) | zelfde blad zonder gat (mm) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 150 N (15 kg: grens van IKEA voor een geconcentreerde last) | 0,5–0,9 | 0,4–1,3 | 1,0–2,2 | 0,9 | 1,1 |
| 300 N (iemand leunt met beide ellebogen) | 1,1–1,7 | 0,9–2,6 | 2,0–4,4 | 1,7 | 2,3 |
| 500 N (50 kg: zitten op het blad, buiten de grens) | 1,8–2,9 | 1,5–4,4 | 3,3–7,3 | 2,9 | 3,8 |

De spanning in de huid blijft klein (vezelplaat breekt bij enkele tientallen MPa). De doorbuiging met 15 kg is hoogstens ongeveer 2,2 mm, de kern bepaalt het meeste: dat is een AANNAME en daarom meet poort M1 het (doorbuigproef met 15 kg op het frame en 50 kg verdeeld). Met het gat buigt het blad ongeveer 1,9 keer zoveel als zonder (ongunstig gerekend).

**Latten tussen de huiden (werkwijze in de README en tekening AFZ-20):**

- **Rond de uitsparing (286 x 286, doorgaand):** vier geschaafde vurenhouten latten 28 x 44 mm, elk 290 mm lang, in de holte langs elke zijde. Na het frezen de honingraat rondom 45 mm diep wegsnijden, de lat met PU-lijm of houtlijm D3 op beide huiden schuiven, de binnenkant gelijk met de rand van de uitsparing, en klemmen tot de lijm hard is. De rand van het frame en de klauwen (onder de onderhuid) drukken dan op hout.
- **Kern 28 mm:** dat volgt uit de aanname van 3 mm per huid; is de kern anders, dan de lat op die maat schaven.
- **Alternatief:** een massief blad (multiplex berken 30 mm of massief eiken 26 tot 30 mm): geen latten nodig, de klauwen werken van 10 tot 50 mm. Duurder en zwaarder.

## 7. Morsen (begrensd scenario)

Scenario: een fles nagellak of remover van 15 ml valt om op het rooster. Een deel loopt door de gaten (50 % van 875 cm² open, 236 cm² recht boven de cassette, laserrapport 8.1); in het ongunstigste geval alles. De RVS-plaat en het siliconen van de lip kunnen ertegen; PETG niet tegen aceton (docs/Materiaalstaat.md). Het nagelfilter (175 x 175 x 10) heeft 0,12 tot 0,20 m² vlies (vouwsteek 3 tot 5 mm, AANNAME). AANNAME: vlies houdt 100 tot 300 g vloeistof per m² vast, dus 12 tot 61 ml: **15 ml blijft meestal in het filter, maar in het ongunstigste geval niet helemaal**. Wat langs de cassette op de instroomplaat valt (de gaten buiten de cassette), loopt over de plaat; wat door het filter of het vingerrooster komt, valt op de waaier en wordt naar buiten geslingerd door de sleuven van de bodemplaat en de zijwanden (onder het blad). De adapter en de print zitten in het vak achter de ventilator, in dezelfde romp: daarom eerst het netsnoer eruit.

Na morsen: schakelaar UIT, netsnoer eruit, stilstand, het nagelfilter in een zak (weg), en dan de inspectie met afkeurgrenzen uit `onderhoud.mjs` ("Na morsen"). Voor de waaier: de USB-C-kabel eruit, het klikkader los, de vier klauwen los en de module er van boven uit; dan de bodemplaat met de ventilator los (6 x M3, van onderen) en ook het vak bij de adapter en de print nakijken. Niets staat dan onder spanning of draait.

