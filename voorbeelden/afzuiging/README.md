# Ingebouwde nagelstofafzuiging (Lush Beauty), versie 8.1 (2026-12-11)

Alle uitvoer (KCAD, STL, tekeningen, bouwschema, schema, freesmallen, prijslijst) komt uit dezelfde generator en draagt dit
revisienummer (`revisie.mjs`, met de lijst van wijzigingen). De berekeningen staan in `docs/Berekeningen.md`, het meet- en
vrijgaveplan in `docs/Vrijgave-en-meetplan.md`, de risicoanalyse en de CE-vragen in `docs/Risicoanalyse-en-CE.md`. De eisen
en keuzes van versie 8 staan in `EISEN-v8.md`.

Een afzuiging voor in het bureaublad, met het LB-monogram in het RVS-rooster en een lichtende rand van RGB-leds rond het filter.
De module zakt van bovenaf in een gefreesde uitsparing van 286 x 286 en klemt zich vast met vier geprinte klauwen (met een M4-moer erin), voor een blad van 10 tot 50 mm dik.
Een radiale ventilator San Ace C225 op 48 V zuigt door een gangbaar vervangfilter van een nagelafzuiger (175 x 175 x 10, wit geplooid) dat in een uitneembare cassette ligt. Het geplooide filter houdt vijlsel en grof stof tegen. Hoeveel van het fijnste stof het tegenhoudt, geeft de verkoper niet op (zie [Wat het filter wel en niet doet](#wat-het-filter-wel-en-niet-doet)); het is geen HEPA-filter en houdt geen dampen tegen.
**De gefilterde lucht, met het fijne stof dat erdoor gaat en alle dampen, gaat terug in de salon: een afvoer naar buiten is bewust niet gekozen (Ian, 2026-11-12). Zorg voor aparte ventilatie.**
Een VIEWE-knop van 1,5" (rond AMOLED-scherm) zit in het blad, regelt de zuigkracht en meldt wanneer het filter vol is.
Alles zit in één doos: de netadapter en de besturingsprint zitten in een vak achter de ventilator; het netsnoer gaat rechtstreeks in de module. Er komt geen enkele schroef door het bovenvlak van het bureau en van boven zie je geen schroef.

![Rooster](laser/rooster-voorbeeld.png)

## Wat er in 8.0 en 8.1 veranderde

Versie 8.0 (vraag Ian, 2026-12-10: nieuwe printer van 300 x 300, groter, meer zuigkracht, RGB-leds):

- **Groter, één rechte bak:** frame en RVS-plaat 296 x 296, de romp één bak van 284 x 284 met een vlakke bodemplaat; geen ronde kuip meer. Het bovenframe is weer één print.
- **Ventilator San Ace C225** (48 V, 99,8 W) in plaats van de C175 op 24 V: dezelfde zuigkracht haalt hij op ongeveer de helft van zijn toerental.
- **Alles in één doos:** de netadapter Mean Well GST120A48-P1M en de besturingsprint zitten in een vak achter de ventilator. De voedingsbox onder het blad, de M8-kabel en de sleuf naar de module vervallen.
- **Nagelfilter in een cassette:** 175 x 175 x 10 in een cassette van 214 x 220 (8.1) die je aan twee grepen van boven uitneemt.
- **Leds:** een adresseerbare 24 V-strip in een goot rond de cassette, met een melkwitte kap erover.
- **Elektriek op 48 V:** regelaars 48 naar 5 V en 48 naar 24 V, P-FET IRF5210 voor de ventilator, -Q4 schakelt alleen EN van de regelaars.
- **RVS-plaat zonder persbouten:** ze ligt los op 4 magneten (RVS 430 is magnetisch).

Versie 8.1 (vraag Ian, 2026-12-11: minder hoog, compacter, geen schroeven zichtbaar):

- **Minder hoog:** de motor staat in een kom van een vlakke bodemplaat (4 x M4 x 8 van onderen), met een kap en ribben bovenop de plaat. Cassette, ledgoot, instroomplaat en ventilator 4 mm hoger. **De module hangt 132,5 mm onder het bladoppervlak** (was 143,5); de bodem is helemaal vlak.
- **Klauwen compacter:** M4 x 70 met een M4-moer (was M5), klauw 7 breed, arm 16, rubber 5,5 x 7 x 3; venster in de zijwand 23 x 11; de as op x 131,8.
- **Van boven geen schroeven:** de kop van de M4 zit verzonken in de toren; een klikkader (een schuine witte rand van de ledstrip tot net onder de RVS-plaat) klikt er met 4 losse klikpennen over.
- **Magneten ingeprint** in het bovenframe (pauze op Z 2,0, geen lijm meer).
- **Cassette groter:** 214 x 220 (was 200 x 220), ledkanaal 12 mm.
- De volledige lijst staat in `revisie.mjs`.

## Opbouw

| Deel | Wat |
|---|---|
| RVS-plaat | RVS 430 (magnetisch), 296 x 296 mm, even groot als het frame; ligt los op 4 magneten die in het frame zijn ingeprint; geen persbouten, van boven geen rondjes |
| Bovenframe | PETG, één print van 296 x 296 x 2,5, op de romp gelijmd; de 4 magneten Ø8 x 1,5 zijn ingeprint (gesloten kamer, de printer pauzeert op Z 2,0) |
| Klikkader | PETG wit, een schuine rand van de buitenrand van de ledstrip (0,6 dik) tot net onder de RVS-plaat (2,45) aan de opening van het frame; geprint met de vlakke onderkant op het bed; 4 losse klikpennen (plat geprint, gespleten, nok 3,5) zitten met MMA in een vakje onderaan en klikken in de torens: ze dekken de koppen van de klauwschroeven |
| Filtercassette | PETG wit, 214 x 220 x 12, met een kom voor het nagelfilter 175 x 175 x 10 op een bodemrooster en twee grepen; ligt op een zachte foamband in een geleiderand, langs boven uitneembaar; een siliconenlip op de geleiderand dicht de rand rondom af; 4 mm onder de RVS-plaat |
| Leds | ledstrip WS2811 24 V (10 mm) plat in een ledgoot rond de cassette, met een melkwitte kap (leddiffuser) erover: een lichtende rand onder het rooster |
| Romp | één rechte bak van 284 x 284 x 128,5 (wand 4): de vier klauwtorens in de hoeken, de richel voor de instroomplaat, links en rechts 25 ventilatiesleuven, 6 bussen met messing inzetmoeren M3 voor de bodemplaat; rechts het gat voor het netsnoer (C13), links de USB-C naar de knop en de schakelaar -Q4 |
| Instroomplaat | met een verzonken zitting voor de losse instroomtuit (keel Ø146, afronding R7, 2 mm in het oog), met daarin het vaste vingerrooster (20 ribben, spleten 5,6 mm, tot 10 mm boven de waaier, drie ringen), een steunrand met foamband en een geleiderand met de afdichtlip voor de cassette; het meetpunt van de drukmeter (messingbuisje) en de doorvoer van de ledkabel zitten erin |
| Ventilator | San Ace C225 9TS48P0H001 (Ø225 x 99, 48 V, 99,8 W, PWM, tacho), star in een kom van de bodemplaat (4 x M4 x 8 van onderen), 18 mm naar voren |
| Bodemplaat | PETG, 284 x 284 x 4, vlak gelijk met de onderkant van de wanden; een kap rond de motor, 7 ribben en een holle rib met de kabelgoot naar het vak, tot 3 mm onder de waaier; ringsleuven onder de waaier en uitlaatsleuven rondom; 6 x M3 x 8 in de inzetmoeren |
| Vak | achter de ventilator, onder de instroomplaat: de netadapter Mean Well GST120A48-P1M (48 V, 120 W, klasse I) rechtop tegen de achterwand en de besturingsprint (ESP32-C3, drukmeter, regelaars, MOSFET) links |
| Knop | VIEWE 1,5" op een houder die niet breder is dan de knop, in een gat van Ø44 |

- **Diepte onder het blad:** de module hangt **132,5 mm onder het bladoppervlak**: bij een blad van 34 mm 98,5 mm onder de onderkant, met een vlakke bodem van 284 x 284 (bij een bureau van 734 mm: 601,5 mm boven de vloer). Met de rand van het frame en de plaat is ze 136,5 mm hoog. **Knieruimte (B-1):** de module zit midden in de knieopening; een vast bureau vraagt daar ongeveer 620 mm vrije hoogte (AANNAME EN 527-1, na te kijken). 601,5 mm is lager: vóór het frezen een kartonnen proefmodel onder het blad en zitten met een grote man aan beide kanten (poort B1 in het meetplan).
- **Van boven alleen staal en een witte rand:** de RVS-plaat bedekt het frame volledig; binnen het rooster zie je de lichtende ledrand en het klikkader, geen schroef. Van opzij zie je een randje PETG van 2,5 mm en de plaat van 1,5 mm, samen 4 mm boven het blad.
- **Filter vervangen:** zie [Onderhoud](#onderhoud-het-filter-vervangen): eerst uitschakelen en de ventilator laten stilvallen, dan het filter stofarm in een zak.
- **Kabels:** het netsnoer (C13 met IEC-lock) gaat rechts rechtstreeks in de module, in de C14 van de adapter. Tussen de module (linkerwand) en de knop loopt een USB-C-kabel vrij onder het blad, met clips vastgezet. De drukmeting zit binnen de module (slangetje van het meetpunt naar de drukmeter op de print).
- **Draadloos:** de knop en de ESP32-C3 in de module praten met elkaar via ESP-NOW, versleuteld met een sleutel die bij het koppelen uit X25519 komt (hij gaat niet over de lucht). Valt de verbinding weg, dan blijft de ventilator op zijn laatste gewone stand, **hoogstens 10 minuten**; de knop toont "AAN?" of "UIT?" met "geen verbinding": zonder recente bevestiging van de module toont hij nooit een zekere stand.
- **Aan/uit:** de wipschakelaar -Q4 zit in de linkerwand van de module, 95 mm onder het bladoppervlak: je bereikt hem door onder het blad te reiken (poort W1 kijkt of dat goed gaat). Hij schakelt de regelaars uit; de ventilator krijgt dan geen spanning. Na 4 uur zonder bediening gaat de afzuiging vanzelf uit.
- **Veilig:** 230 V zit alleen in de gekeurde netadapter (klasse I, met aarding), die je met een vergrendeld netsnoer (C13 met IEC-lock) op het stopcontact aansluit. Er is geen eigen bedrading op 230 V. Valt de besturing weg (5 V weg, reset, flashen, watchdog), dan schakelt een MOSFET de 48 V naar de ventilator af: hij staat dan stil (schema blad 4). Na elke herstart staat de afzuiging UIT tot je ze op de knop opnieuw aanzet. Het vingerrooster in het oog reikt tot 10 mm boven de waaier (EN ISO 13857 tabel 4, sleuf 4 tot 6 mm; de 20 mm van tabel 5 voor kinderen haalt 8.1 niet: **keuze voor Ian**, zie het meetplan); ontbreekt het filter of is er geen luchtstroom, dan stopt de ventilator na 3 s, op elke stand. De adapter en de print zitten in dezelfde bak als de luchtweg: na morsen eerst het netsnoer eruit (zie "Na morsen").
- **Luchtdicht:** lucht kan alleen langs het rooster binnen en langs de sleuven van de bodemplaat en de zijwanden buiten. Rond de cassette ligt een lip van 0,5 mm siliconenrubber op de geleiderand; de instroomplaat is rondom gelijmd (ook langs de torens); de doorvoer van de ledkabel zet je dicht met kit.
- **Stevig:** de kop van elke M4-schroef zit verzonken in de toren van de romp (onder het klikkader) en drukt de romp met het gelijmde frame op het blad, en dat ligt rondom op een houten lat tussen de huiden. De klauwen zijn geprint in PETG (6 mm, 100 % vulling) met een ingeperste M4-moer en een rubberkussen (neopreen Shore A 40, 3 mm) op de arm: aandraaien tot het rubber het blad raakt en dan **een halve slag**; het rubber begrenst de kracht (docs/Berekeningen.md, hoofdstuk 6: 5 tot 8 N per klauw, ver onder de grens van 24 N; maar 3,8 mm van het rubber grijpt onder het blad, de klemkracht is dus klein: poort M1 trekt eraan, een vaste aanslag of dikker rubber is een **keuze voor Ian**). De knopklauwen hebben hetzelfde, met rubber van 3 mm.
- **Geluid:** de C225 maakt vol 70,5 dB(A) (fabrikant); op de dagstand draait hij veel trager. Op 0,5 m rekent het rekenblad (8.1, hoofdstuk 3d) 73 dB(A) op 75 % en 74 dB(A) op 80 %, rooster en kast inbegrepen: niet stil, en boven het comfortdoel van 72 dB(A) (keuze na G1). Poort G1 meet het; boven 70 dB(A) vermeldt de handleiding de gemeten waarde.

## Zuigkracht en bediening

| Ventilator | Vrij uitblazend | Max. statische druk | Geluid (vol) | Vermogen |
|---|---|---|---|---|
| San Ace C225 9TS48P0H001 | 1362 m³/h | 590 Pa | 70,5 dB(A) | 99,8 W |

- **Met rooster en filter:** niet gemeten. Berekend (rekenblad 8.1, hoofdstuk 3) met een aangenomen drukval van het nagelfilter (er is geen datablad): schoon ongeveer 410 m³/h op 75 %, 450 m³/h op 80 % en 615 m³/h als boost. De cijfers in de tabel zijn de grenzen van de ventilator (vrij uitblazend en dichtgedrukt), geen werkpunt. Debiet, vangst en geluid worden gemeten volgens `docs/Vrijgave-en-meetplan.md`, eerst op een proefopstelling.
- **Werkhoogte: 5 cm boven het rooster.** Een nagelfrees werpt het stof weg: daar is 1,0 m/s nodig (ACGIH, HSE HSG258), dus minstens 272 m³/h op elke beschermende stand tot de melding "filter vervangen" (docs/Berekeningen.md, hoofdstuk 1). Leg de hand van de klant op een lage polssteun of tussen zijschotjes naast het rooster (welke: keuze na W1). Poort L2 meet met een draaiende frees en een deeltjesteller.
- **Firmware (8.1):** grenzen van de C225 (2900 min-1, PWM vanaf 15 %), vervangfactoren uit het rekenblad en de ledsturing. **Leds:** ze branden als de afzuiging aan staat, de kleur volgt de zuigstand (van amber laag naar warm wit hoog), rood bij een storing en twee korte rode flitsen om de 4 s bij "filter vervangen"; uit als de afzuiging uit staat. Boven 90 % gaan ze naar hoogstens de helft (vermogen). Toerental en grenzen worden na poort L1 en F1 opnieuw vastgelegd.
- **Draaien:** de zuigkracht gaat van 35 tot 80 % in stappen van 5 % (100 % alleen als boost). Onder 75 % meldt de knop "lage stand" (berekend, nog niet gemeten).
- **Ingedrukt draaien:** de leds dimmen in stappen van 10 % (0 = uit); de knop toont het 2 s en onthoudt het. De ventilator start zacht (50 % per seconde). De dagstand en de laagste beschermende stand worden vastgelegd na poort L1.
- **Drukken:** aan of uit. Na een stroomonderbreking of een herstart van de module staat alles UIT; de knop zegt dan "afzuiging herstart – druk om aan te zetten".
- **1 seconde indrukken:** boost, 2 minuten op 100 % (de module telt de tijd, ook zonder knop). Het boosttegoed begint na elke start leeg: de eerste boost kan na 40 s, en hoogstens 1/5 van de tijd staat op 100 %.
- **5 tot 10 seconden indrukken:** de knop vraagt "Nieuw filter?". Kort drukken = ijken op het schone filter; **3 s vasthouden = ander merk filter** (de eerste ijking vervalt en deze wordt de referentie); draaien of 10 s niets doen = annuleren. Doe dat na elke filterwissel. Ligt de nieuwe ijking meer dan 15 % boven de eerste ijking, dan weigert de module ze ("ijking geweigerd – ander merk? 5 s, dan 3 s"); onder 0,70 x de eerste ook ("filter ontbreekt?").
- **10 seconden indrukken:** opnieuw koppelen. Zet daarna de module met de schakelaar **drie keer kort aan en uit** (telkens korter dan 5 s) en laat hem de derde keer aan: dan staat zijn koppelvenster 60 s open. Koppel één module tegelijk; de knop neemt alleen het eerste antwoord aan en bevestigt het. Koppelen wist de ijking niet.
- **Filtermelding:** de drukmeter vergelijkt de weerstand met die van het schone filter. De balk toont de verbruikte drukreserve (geen gewicht aan stof). De ring wordt oranje met "filter vervangen" als de druk **5 minuten aan een stuk** boven de grens bleef (de grenzen per stand staan in `regel.h`, berekend voor het nagelfilter in rekenblad 3b). Een hand op het rooster of een korte schommeling geeft dus geen melding. De melding blijft staan, ook na een herstart, tot je een nieuw filter ijkt. **Dat is het moment om te vervangen.** Is de meting ouder dan 1 s, dan toont de knop geen drukwaarde ("meting niet actueel").
- **Filter ontbreekt of sluit niet af:** onder 0,70 x de schone druk: oranje melding, en na 3 s stopt de ventilator (op elke stand): "gestopt: filter ontbreekt of geen luchtstroom". Leg de cassette goed, kijk of de lip rondom aanligt en zet weer aan.
- **Storing (rood):** "geen luchtstroom" (slangetje van de drukmeting), "ventilator draait niet" (het toerental blijft weg; kijk de tussenstekker -X12 en de kabel in de goot van de bodemplaat na) of "toerental wijkt af" (meer dan 3 % naast het doel, 10 s lang: dan geeft de knop geen filteroordeel; een losse PWM-draad geeft vol toerental).
- **Vanzelf uit:** na 10 minuten zonder bericht van de knop ("gestopt: geen verbinding") en na 4 uur zonder bediening ("4 uur niets gedaan: uit"). Druk op de knop om weer aan te zetten.

## Wat het filter wel en niet doet

De afzuiging vangt stof bij de bron (boven het rooster) en houdt het grove deel in een gewoon vervangfilter van een
nagelafzuiger. De lucht gaat daarna terug in de salon: dit is geen ventilatie en geen luchtreiniger. Per bewering de bron:

| Bewering | Bron | Soort |
|---|---|---|
| Het nagelfilter 175 x 175 x 10 (wit geplooid vlies) is de meest verkochte vierkante maat van een vervangfilter voor nagelafzuigers, los en in pakjes te koop | webwinkels (december 2026) | handelaar |
| Het is een deeltjesfilter zonder actieve kool: dampen (aceton, monomeer) gaan erdoor | productbeschrijvingen | handelaar |
| Drukval en vangst van het fijnste stof | geen fabrikantcurve voor dit filter | **onbekend: we beloven geen getal; poort L1 meet de drukval, L3 meet PM2,5 voor en na** |
| Vangst bij de bron: 1,0 m/s op 5 cm boven het rooster | rekenblad hoofdstuk 1 (Dalla Valle) | model; het werkpunt met de C225 en het nagelfilter is berekend met een aangenomen filterweerstand (rekenblad 3); poort L2 meet het met een draaiende frees |
| Het filter beschermt de ventilator tegen vijlsel en stof | geplooid vlies vóór de waaier; vervangen bij de melding | ontwerp |
| Een koolfilter vangt dampen alleen zolang de kool niet verzadigd is en remt meer | algemeen; niet doorgerekend | **na te gaan: L1 en L3 opnieuw met een koolfilter** |

**Wat je zelf moet regelen:** aparte ventilatie van de salon voor dampen en voor het fijne stof dat terugkomt. Een afvoer
naar buiten (slang) is bewust niet gekozen (Ian, 2026-11-12): de afzuiging blaast vrij uit onder het blad. Een koolmat in
de cassette is een optie voor dampen; ze is niet doorgerekend en vraagt een nieuwe ijking ("ander merk filter") en de
metingen L1 en L3. Poort L4 (meting door een arbeidshygiënist of preventieadviseur) is verplicht vóór gebruik met klanten.

## Bestellijst

### Kopen

| Onderdeel | Aantal | Type of bestelnummer | Prijs per stuk | Totaal |
|---|---|---|--:|--:|
| Radiale ventilator Ø225, 48 V, 99,8 W, PWM, tacho (-M1) | 1 | San Ace C225 9TS48P0H001 (Sanyo Denki). DigiKey Ierland vraagt € 363 excl. btw (december 2026); andere distributeurs lager of hoger: vraag een offerte en de levertijd | € 439,00 | € 439,00 |
| Netadapter 48 V, 2,5 A (120 W), C14-inlaat, klasse I (-T1) | 1 | Mean Well GST120A48-P1M (RS: € 45,49 incl. btw) | € 46,00 | € 46,00 |
| Netsnoer C13 naar stopcontact (randaarde), vergrendeld (-W3) | 1 | IEC-lock C13, 3 x 1,0 mm², 1,5 m: de stekker kan niet uit de adapter getrokken worden | € 14,00 | € 14,00 |
| Knop met rond AMOLED-scherm 1,5", ESP32-S3 (-S1) | 1 | VIEWE UEDX46460015-MD50E, variant 1.5-Black-Knob (AliExpress, VIEWE Store) | € 34,00 | € 34,00 |
| Adapterprint FPC 10-polig 0,5 mm naar 2,54 mm (-X11) | 1 | FPC/FFC-breakout 10P, past in 23 x 47 mm | € 2,00 | € 2,00 |
| USB-C-bus, breakout 16-polig (USB 2.0, 5,1 kΩ op CC), 12 x 15 mm (-X7) | 1 | in de knophouder, geklemd tussen 2 palen en het deksel | € 1,50 | € 1,50 |
| USB-C-bus, breakout 6-polig, 20,3 x 12,7 mm met 2 gaten M2 (-X8) | 1 | in de linkerwand van het vak, levert 5 V aan de knop | € 1,00 | € 1,00 |
| USB-C-kabel C-C, 1 m, haakse stekkers (-W1) | 1 | USB 2.0 volstaat | € 9,00 | € 9,00 |
| ESP32-C3 SuperMini (-K1) | 1 | op de print in het vak: stuurt de ventilator en de leds, leest de drukmeter | € 7,00 | € 7,00 |
| Schakelende regelaar 48 V naar 5 V, 6 A (-T3) | 1 | Pololu D42V55F5 (#5571), $ 31,95 bij Pololu | € 32,00 | € 32,00 |
| Schakelende regelaar 48 V naar 24 V, 4 A (-T4) | 1 | Pololu D42V55F24 (#5579), voor de ledstrip | € 32,00 | € 32,00 |
| Verschildrukmeter ±500 Pa, I2C (-B1) | 1 | Sensirion SDP810-500PA | € 43,00 | € 43,00 |
| Wipschakelaar aan/uit, 1-polig (-Q4) | 1 | C&K D502J12S215PQA, inbouwgat 19,41 x 12,90 (wand 2 mm), in de linkerwand van het vak; schakelt alleen EN | € 8,50 | € 8,50 |
| Vlakstekerhulzen 4,8 mm, geïsoleerd | 2 | draden op de schakelaar | € 0,15 | € 0,30 |
| Zekering traag 3,15 A, 72 V DC, TE5 (-F1) | 1 | Bel Fuse 0697W3150-01, op de print | € 0,70 | € 0,70 |
| P-kanaal-MOSFET −100 V, −40 A, TO-220 (-Q2) | 1 | Infineon IRF5210PBF: schakelt de 48 V naar de ventilator | € 2,50 | € 2,50 |
| NPN-transistor 65 V, TO-92 (-Q1, -Q3) | 2 | BC546B | € 0,20 | € 0,40 |
| Viervoudige buffer 74AHCT125, DIP-14 (-K2) | 1 | TI SN74AHCT125N: leddata 3,3 V naar 5 V | € 0,80 | € 0,80 |
| Schottky-diode 5 A, 100 V, DO-201AD (-R13) | 1 | SB5100: ompolingsbeveiliging | € 0,40 | € 0,40 |
| Schottky-diode 1 A, 40 V (-R12) | 1 | 1N5819, in de 5 V naar de ESP32-C3 | € 0,20 | € 0,20 |
| Schottky-diode BAT85, DO-35 (-R15, -R16) | 2 | tachoklem | € 0,15 | € 0,30 |
| Zenerdiode 15 V, 0,5 W (-R17) | 1 | BZX79-C15: gatebescherming van -Q2 | € 0,10 | € 0,10 |
| Weerstanden 0,25 W | 12 | 2 x 1 kΩ, 4 x 10 kΩ, 1 x 33 kΩ, 2 x 4,7 kΩ, 2 x 56 kΩ, 1 x 330 Ω | € 0,10 | € 1,20 |
| Weerstand 4,7 kΩ 0,6 W metaalfilm (-R14) | 1 | tacho in serie | € 0,10 | € 0,10 |
| Elco 47 µF / 100 V, Ø10 (-C2) | 1 | vlak bij VIN van -T3 en -T4 | € 0,40 | € 0,40 |
| Keramische condensatoren 2,2 nF en 100 nF, 50 V (-C3, -C4) | 2 | RC-filter van de tacho, ontkoppeling van -K2 | € 0,10 | € 0,20 |
| Gaatjesprint 50 x 70 mm (-U1) | 1 | op 50 x 60 gesneden, gaten 2 mm | € 1,00 | € 1,00 |
| Printschroefklem 2-polig, steek 5 mm (-X1) | 1 | de DC-kabel van de adapter | € 0,50 | € 0,50 |
| Tussenstekker 4-polig, draad-draad (-X12) | 1 | Molex Micro-Fit 3.0: 43025-0400 + 43020-0400 + 4 x 43030-0007 + 4 x 43031-0007; de ventilator vervangen zonder solderen | € 2,50 | € 2,50 |
| Ledstrip adresseerbaar RGB, WS2811, 24 V, 10 mm, 60 leds/m (-E1) | 1 m | ca. 0,95 m rond de cassette, met stekker JST SM 3-polig (-X13) en 0,3 m kabel (-W4) | € 12,00 | € 12,00 |
| Montagedraad 0,25 mm² en 0,5 mm² | 1 m | 0,5 mm² voor 48 V, 24 V en M, 0,25 mm² voor de signalen | € 3,00 | € 3,00 |
| Kabelbinders 2,5 x 100 en 2 zelfklevende kabelclips | 1 | trekontlasting van de aders in het vak | € 3,00 | € 3,00 |
| Siliconeslang 3 x 5 mm | 1 m | drukmeting: van het meetpunt in de instroomplaat naar de drukmeter | € 3,00 | € 3,00 |
| Messingbuisje Ø3 x 0,5 mm | 40 mm | het meetpunt in de instroomplaat (12 mm) | € 3,00 | € 3,00 |
| Nagelfilter 175 x 175 x 10 (vervangfilter van een nagelafzuiger, wit geplooid) | 2 | één in de cassette, één in reserve (vaak per 2 of 5 verkocht) | € 6,00 | € 12,00 |
| Zachte zelfklevende foamband 6 x 4 mm (EPDM-cel, tochtband) | 1 rol van 5 m | 0,9 m op de steunrand: de cassette rust erop | € 6,00 | € 6,00 |
| Siliconenrubber 0,5 mm, Shore A 60, zelfklevend, 200 x 300 mm | 1 | de afdichtlip rond de cassette (uitsnijden met de snijmal) | € 12,00 | € 12,00 |
| Neopreen (CR) Shore A 40, 3 mm dik | 1 strook van 50 x 50 mm | 4 kussentjes van 5,5 x 7 op de moduleklauwen en 2 van 6 x 6 op de knopklauwen (snijden met een mes) | € 4,00 | € 4,00 |
| Secondelijm gel (cyanoacrylaat) | 1 | de rubberkussentjes op de klauwen | € 4,00 | € 4,00 |
| Neodymiummagneet Ø8 x 1,5 mm, N42 | 4 | ingeprint in het bovenframe (pauze op Z 2,0, de juiste pool naar boven) | € 0,50 | € 2,00 |
| Neutrale siliconenkit, klein tubetje | 1 | de doorvoer van de ledkabel in de goot dichtmaken | € 5,00 | € 5,00 |
| Constructielijm MMA (methacrylaat) voor PETG | 1 | het bovenframe op de romp, de instroomplaat, de tuit en het messingbuisje; het datablad moet PET/PETG noemen | € 15,00 | € 15,00 |
| Messing inzetmoer M3 x 5,7 (warm inpersen, bv. Ruthex RX-M3x5.7) | 6 | in de bussen van de romp, voor de bodemplaat (gat Ø4,0) | € 0,20 | € 1,20 |
| M3 x 8 verzonken (DIN 7991, A2) | 6 | de bodemplaat in de inzetmoeren | € 0,10 | € 0,60 |
| M4 x 8 verzonken (DIN 7991, A2) | 4 | de ventilator op de bodemplaat, van onderen (5 mm in de motor) | € 0,15 | € 0,60 |
| M4 x 70 verzonken (DIN 7991, A2) | 4 | klauwen van de module (verzonken in de torens, onder het klikkader) | € 0,50 | € 2,00 |
| M4 x 65 verzonken (DIN 7991, A2) | 2 | klauwen van de knophouder (de koppen liggen onder de voet van de knop) | € 0,40 | € 0,80 |
| M4 zeskantmoer (DIN 934, A2) | 6 | in de klauwen van de module (4) en van de knophouder (2) | € 0,10 | € 0,60 |
| M2,5 x 6 verzonken (DIN 7991) | 2 | knop in de houder, van onderen in de naaf | € 0,10 | € 0,20 |
| M2,5 x 8 verzonken (DIN 7991) | 2 | deksel van de knophouder | € 0,10 | € 0,20 |
| M2 x 5 zelftappend | 2 | USB-C-bus in de wand van het vak | € 0,10 | € 0,20 |
| Geschaafde vurenhouten lat 28 x 44 mm | 1,2 m | 4 x 290 mm rond de uitsparing van 286 x 286, tussen de huiden van het blad | € 4,20 | € 4,20 |
| PU-lijm D4 (of houtlijm D3) | 1 | de latten tussen de huiden van het blad | € 8,00 | € 8,00 |
| Spaanplaatschroef 4 x 30 verzonken (bv. SPAX) | 4 | het blad op de ALEX-kasten (voorboren Ø2,5 x 14) | € 0,06 | € 0,24 |
| **Totaal kopen** | | | | **€ 783,44** |

### Laten lasersnijden

| Bestand | Materiaal | Aantal | Prijs per stuk | Totaal |
|---|---|---|--:|--:|
| `laser/rooster.dxf` | RVS 430, 1,5 mm, geborsteld (magnetisch), 296 x 296 mm, hoeken R8; alle randen braamvrij (ISO 13715), bovenzijde gebroken 0,2 tot 0,5 mm, braamzijde onder (in de bestelling vermelden); geen persbouten (de plaat ligt op de magneten) | 1 | € 75,00 | € 75,00 |
| `laser/freesmal-mdf.dxf` | MDF 12 mm: alleen de freesmal van de module (400 x 400) snijden en de hartlijnen graveren; de mal van de box is niet meer nodig | 1 | € 14,00 | € 14,00 |
| opstart en verzending | | 1 | € 10,00 | € 10,00 |
| **Totaal lasersnijden** | | | | **€ 99,00** |

RVS 430 geborsteld 1,5 mm met een zeer lange snijlijn (ongeveer de helft van de plaat is open): vraag een offerte, niet elke lasersnijder heeft 430 (reken € 60 tot 110).

### Vrijgave en gereedschap

Wat de vrijgave zelf kost (meetplan) en het gereedschap dat niet in elke werkplaats ligt; meetgerief kan ook gehuurd of geleend worden.

| Onderdeel | Aantal | Waarvoor | Prijs per stuk | Totaal |
|---|---|---|--:|--:|
| Verzendkosten van zes of meer leveranciers | 1 | Sanyo-distributeur, Mean Well, AliExpress, elektronica, filters, schroeven (reken € 40 tot 80) | € 60,00 | € 60,00 |
| Schoepenanemometer of hittedraadanemometer | 1 | L1, L2 | € 60,00 | € 60,00 |
| Deeltjesteller (PM2,5, lenen of huren) | 1 | L2, L3 | € 200,00 | € 200,00 |
| Geluidsmeter klasse 2 met tertsbanden (huren) | 1 | G1 | € 80,00 | € 80,00 |
| Thermokoppelmeter met 2 voelers | 1 | E1 | € 30,00 | € 30,00 |
| Kopieerring Ø17 en spiraalfrees Ø12 hardmetaal | 1 | uitsparingen frezen | € 45,00 | € 45,00 |
| Meting arbeidshygiënist of preventieadviseur (L4) | 1 | verplicht vóór gebruik met klanten (reken € 400 tot 800) | € 600,00 | € 600,00 |
| **Totaal vrijgave en gereedschap** | | | | **€ 1075,00** |

Het rooster en de MDF-mal bestel je in één keer bij dezelfde lasersnijder (prijzen een indicatie: vraag een offerte; niet
elke lasersnijder snijdt MDF). De klauwen worden geprint.

Het rooster is één stuk, zonder losse eilanden, en geen steg of sleuf is smaller dan 1,6 mm. Rondom is een rand van 11 mm zonder gaten. Open: 435,9 cm² in totaal (49,8 % van de plaat), waarvan 236,4 cm² recht boven de cassette (laserrapport 8.1). Geen persbouten en geen gaten voor bevestiging: de plaat ligt op de magneten.

### Printen (PETG, zonder support, printbed 300 x 300)

PETG is taaier dan PLA, kruipt minder onder de klemkracht van de schroeven en kan tot 68 °C (Prusament PETG, HDT). Het kan **niet** tegen aceton (nagellakremover, gelremover): het zwelt. Reinig en ontsmet met een middel op alcohol, nooit met aceton; een spat meteen droog deppen. Van bovenaf zie je alleen staal, het klikkader en de ledkap; ABS en ASA lossen nog sneller op in aceton. Materialen, lijm en reinigingsmiddel met hun grenzen: `docs/Materiaalstaat.md`. De knophouder, het deksel en de knopklauwen in zwart, de ledkap in melkwit of transparant, de rest in wit.

Instellingen voor een zo sterk mogelijk resultaat:

| Instelling | Waarde | Waarom |
|---|---|---|
| Laaghoogte | 0,2 mm | goede hechting tussen de lagen |
| Wanden | 5 (2 mm bij een spuitmond van 0,4) | de sterkte zit vooral in de wanden; schroefgaten en klauwkanalen worden zo massief |
| Boven- en onderlagen | 6 | stevige platen en luchtdichte vlakken |
| Vulling | 40 % gyroid (klauwen, klikpennen en ledkap 100 %) | sterk in alle richtingen |
| Temperatuur | 240-245 °C, bed 80 °C | warmer = betere laaghechting |
| Koeling | 30-50 %, bij bruggen 100 % | weinig koeling voor sterkte, veel voor strakke bruggen |
| Snelheid | buitenwand 40 mm/s | nette en dichte wanden |
| Kap | open of op een kier | PETG heeft geen warme kamer nodig; zo blijft de koeling goed |

Droog PETG vooraf (4 uur op 65 °C) als de rol open heeft gelegen: vocht maakt het bros en draderig.

Welke bestanden, hoeveel, welke kleur en in welke stand: `print/PRINTLIJST.md` (14 STL's in printstand, elk dicht en manifold, getest). Het bovenframe krijgt een pauze op Z 2,0 voor de magneten; de 4 klikpennen worden plat geprint en onder het klikkader gelijmd. Massief gerekend ongeveer 2,3 kg PETG, met 40 % vulling ongeveer 1,6 kg. Romp, bovenframe, instroomplaat, ledgoot, ledkap en bodemplaat zijn tot 296 x 296 groot: alleen op een bed van 300 x 300.

Overhangen: alleen korte bruggen (de vensters en de vloer van de zwaaikamers van de klauwen, de kamers van de klikgaten, de vloer van de knophouder van 22 mm). De richels voor de instroomplaat zijn getrapt onder 45°. De instroomtuit is een los deel (de keel op het bed): zo print de plaat plat en de tuit zonder support. Het klikkader print met de vlakke onderkant op het bed, de schuine kant boven. Zet de brugkoeling op 100 %.

### Gereedschap

- **Bovenfrees met kopieerring Ø17 en frees Ø12:** Bosch-kopieerring 2 609 200 139 (17 mm) of gelijk, een spiraalfrees Ø12 (hardmetaal, snijlengte minstens 40 mm) en de MDF-freesmal van de lasersnijder (400 x 400) voor de uitsparing van 286 x 286 mm (hoeken R6). De opening van de mal is (17 − 12) / 2 = 2,5 mm groter rondom (tekening AFZ-21).
- **Gatzaag Ø44 mm:** voor de knop.
- **Mes, lange schroevendraaier, lijmklemmen, zaag:** voor de latten tussen de huiden.
- **Boor Ø2,5 en Ø3:** de 4 voorboorgaten (14 diep) van de schroeven van het blad op de kasten; het proefgat Ø3 (stap 0).
- **Soldeerbout met een stift voor inzetmoeren** (of een gewone punt van 3 mm): de 6 messing inzetmoeren M3 in de romp.
- **Scherp mes en een lat:** voor de afdichtlip (snijmal).
- **Soldeerbout, krimptang Micro-Fit en multimeter:** voor de gaatjesprint, de tussenstekker en om + en − van de DC-kabel na te meten.

### Wat het kost

Prijzen per stuk incl. 21 % btw, zonder verzendkosten: een indicatie van december 2026 bij de winkels in `tekeningen/prijslijst.csv`. Losse schroeven koop je meestal per zakje; de prijs per stuk is dan het zakje gedeeld door het aantal.

| Groep | Totaal |
|---|--:|
| Kopen (elektronica, ventilator, filter, schroeven en moeren) | € 783,44 |
| Laten lasersnijden (rooster en freesmal) | € 99,00 |
| Filament: 2 rollen PETG wit, 1 rol PETG zwart en 1 rol PETG melkwit of transparant | € 80,00 |
| Vrijgave en gereedschap (verzending, meetgerief, L4, frees) | € 1075,00 |
| **Eindtotaal** | **€ 2037,44** |

**Bandbreedte:** reken het eindtotaal met ± 15 % (prijzen van december 2026; de ventilator, de verzending en de meting van L4 schommelen het meest). Het duurste onderdeel is de ventilator San Ace C225 (DigiKey Ierland € 363 excl. btw, ongeveer € 439 incl. btw; vraag ook bij RS en Farnell een prijs), daarna het rooster (€ 75), de netadapter (€ 46), de drukmeter (€ 43), de knop (€ 34) en de twee regelaars (€ 32 per stuk). Een nieuw nagelfilter 175 x 175 kost € 3 tot € 8.

## Maken en monteren

0. **Eerst kijken en proberen (vóór je frezt).** (a) **Proefgat (B-2):** boor in het midden van de toekomstige uitsparing een gat Ø3 door de bovenhuid en voel met een haakje (een gebogen draad) hoe dik de huid is en waar de rand van spaanplaat of vezelplaat stopt (aan de kopse kanten: de schroeven naar de kasten moeten in die rand). De binnenkant van LAGKAPTEN is niet opgegeven (AANNAME: huiden 3 mm, rand minstens 30 mm); wijkt het af, pas de latten aan. IKEA verkoopt het blad voor huishoudelijk gebruik: voor een salon is een massief blad (multiplex berken 30 mm) de eerste keuze. (b) **Kartonproef (B-1):** plak een kartonnen doos van 284 x 284 x 98,5 mm onder het blad (zo diep hangt de module bij 34 mm) en ga aan beide kanten zitten, ook met een grote man: raken de knieën het, dan niet frezen en eerst beslissen (zie Opbouw, knieruimte). (c) **Proefkast (meetplan, stap 0):** romp, instroomplaat, tuit en bodemplaat met de ventilator, eerst meten.
1. **Uitsparingen in het blad.** Bestel de MDF-freesmal samen met het rooster (`laser/freesmal-mdf.dxf`). Zet de mal met dubbelzijdige tape en twee lijmklemmen op het blad, de gegraveerde hartlijnen op je potloodlijnen, en frees met de kopieerring Ø17 en de frees Ø12 in drie tot vier gangen.

   | Uitsparing | Gereedschap | Plaats |
   |---|---|---|
   | Afzuiging, 286 x 286 mm, hoeken R6 | MDF-mal, kopieerring Ø17, frees Ø12 | midden van het blad (700 van links, 300 van voor) |
   | Knop, Ø44 mm | gatzaag | 250 mm rechts van het midden, 100 mm van de voorkant |
   | Voorboorgaten voor de kasten, Ø2,5 x 14, onderaan | boor Ø2,5 | 4 stuks, 22 mm van de kopse randen, op 130 en 510 mm van de voorrand: het blad wordt van onderen op de ALEX-kasten geschroefd (4 x 30) |

   Onderaan het blad komt niets meer (geen uitsparing voor een box, geen sleuf). Een blad van 7.x: frees de uitsparing van 212 naar 286; de oude uitsparing van de box en de sleuf blijven over. De papieren mallen in `schema/` (`Freesmal-afzuiging`, 4 bladen, en `Freesmal-knop`, op 100 % afdrukken en de controlemaat van 100 mm nameten) zijn om af te tekenen en na te meten; frees langs de MDF-mal.
2. **Latten tussen de huiden.** LAGKAPTEN is vanbinnen een honingraat van papier: snij die in de uitsparing rondom 45 mm diep weg, lijm vier latten 28 x 44 x 286 (vuren) met PU-lijm op beide huiden, de binnenkant gelijk met de rand, en klem ze een nacht. Meet eerst de kern (28 mm bij huiden van 3 mm, een aanname). Tekening AFZ-21 en docs/Berekeningen.md 6d.
3. **Bovenframe en magneten:** print het bovenframe met een pauze op Z 2,0 (de kamers zijn dan open); leg de vier magneten erin, allemaal met dezelfde pool naar boven (test met één magneet: ze moeten allemaal even sterk aantrekken), en laat de printer verder gaan: de laatste 0,5 mm sluit ze in.
4. **Lijmen:** lijm het bovenframe met MMA op de bovenrand van de romp (rondom luchtdicht). Druk met de soldeerbout de 6 messing inzetmoeren M3 in de bussen onderaan de wanden, vlak met de onderkant. Laat de lijm een nacht uitharden.
5. **Klauwen:** druk in elke klauw van onderen een M4-moer in de zeskantkamer (een tik met een hamer, of de moer even opwarmen). Lijm met secondelijm een rubberkussen van 5,5 x 7 x 3 mm op de bovenkant van de arm, aan het uiteinde (tussen 9,5 en 15 mm van het schroefgat). Doe hetzelfde op de twee knopklauwen (6 x 6 x 3 mm, tussen 7,5 en 13,5 mm). Schuif elke klauw liggend door het venster onderaan de zijwand, tot het gat onder de schroef zit. Steek de M4 x 70 van bovenaf in de verzonken toren, draai hem in de moer en een paar slagen terug.
6. **Instroomplaat, tuit en leds:** lijm de instroomtuit (de kraag van 45°) met MMA in de verzonken zitting van de instroomplaat en een messingbuisje in de plaat (meetpunt). Leg de plaat op de getrapte richel (die loopt ook langs de torens) en lijm ze rondom. Schuif een siliconeslangetje op het buisje onder de plaat. Kleef de foamband op de steunrand (6 mm breed, binnen de geleiderand), de naad op een korte kant. Snij de afdichtlip uit met de snijmal (`schema/Snijmal-afdichtlip-1op1-A4.pdf`, 2 bladen, één stuk rondom) en kleef ze op de bovenkant van de geleiderand, de buitenrand gelijk met de buitenkant: 3,5 mm steekt naar binnen uit. Lijm de ledgoot op de instroomplaat, leg de ledstrip plat in het kanaal (leds naar boven), steek de aders door het gat in de goot en de doorvoer in de plaat naar het vak en zet de doorvoer dicht met kit. Druk de leddiffuser met de lip in het kanaal.
7. **Vak (van onderen):** bouw de print volgens `schema/Aansluitschema-afzuiging.pdf` (opbouw op blad 12). Zet de netadapter rechtop tegen de achterwand, de C14 tegen het gat in de rechterwand, en de print links ernaast. Hoe adapter en print vastzitten, is nog niet getekend (open punt). Kort de DC-kabel van de adapter in, **meet met de multimeter welke ader + is** en klem ze op -X1 (+ op 1; -R13 beschermt bij een vergissing: de adapter blijft dan in hiccup tot de stekker eruit gaat). Zet de schakelaar -Q4 en de USB-C-bus -X8 (2 x M2 x 5) in de linkerwand. Steek het slangetje van het meetpunt op de "−"-poort van de drukmeter; schuif een stukje slang van 10 cm op de "+"-poort, met het open einde naar onder en een propje filtervlies erin (tegen stof). Steek de ledkabel in -X13.
8. **Ventilator op de bodemplaat:** zet de motor in de kom van de bodemplaat en schroef hem van onderen vast met 4 x M4 x 8 verzonken (5 mm in de motor). Leg de vier aders in de kabelgoot van de holle rib naar het vak en krimp de stekker van de tussenstekker (Molex Micro-Fit 3.0, -X12) erop.
9. **Bodemplaat aan de romp:** steek de tussenstekker van de ventilator in die van de print (de draden: rood +, zwart −, geel tacho, bruin PWM; eerst nameten met de datasheet). Duw de bodemplaat tegen de onderkant van de wanden en schroef ze vast met 6 x M3 x 8 verzonken in de inzetmoeren. Draai de waaier met de hand door het vingerrooster: hij moet vrij en stil lopen (poort M2 meet de spelingen).
10. **Inbouwen:** laat de module in de uitsparing zakken en draai de vier M4-schroeven (in de hoeken, verzonken in de torens) rechtsom aan. Elke klauw zwaait naar buiten en schuift omhoog tot het rubber de onderkant van het blad raakt (de schroef gaat dan zwaarder). Draai daarna **een halve slag** verder (de inbussleutel wijst de andere kant op) en stop: de klauw duwt dan met 5 tot 8 N, ver onder zijn grens van 24 N. De klauwen houden de module alleen tegen optillen; het gewicht rust op het frame en via de lat op het blad (docs/Berekeningen.md, hoofdstuk 6).
11. **Kader, filter en plaat:** lijm de 4 klikpennen met MMA in de vakjes onder het klikkader (de spleet van voor naar achter) en laat de lijm uitharden. Druk het klikkader in de opening van het frame tot de 4 pennen in de torens klikken: de schroeven zijn dan bedekt (losmaken: een kunststof spatel onder de buitenrand). Leg het nagelfilter in de cassette en zet de cassette tussen de geleiderand op de foamband; de lip ligt rondom tegen de zijkant. Leg de RVS-plaat erop: de magneten houden ze op haar plaats.
12. **Knop:** druk een M4-moer in elke knopklauw. Zet de houder in het gat van Ø44, schuif de klauwen van onderen in hun kanaal en draai de M4 x 65 van bovenaf in tot het rubber van de klauwen het blad raakt, dan een halve slag. Steek de FPC door de sleuf in de kom, zet de knop in de kom en schroef hem van onderen vast met 2 x M2,5 x 6 verzonken. Soldeer 4 draden (VBUS, GND, D+, D-) van de adapterprint naar het USB-C-printje. Steek de FPC in de adapterprint en schuif de print in de groeven. Leg het USB-C-printje (zonder gaten) tussen de 2 palen: de bus steekt opzij onderaan door de wand. Schroef het deksel vast: de 2 pennetjes van het deksel klemmen het printje (het deksel is dicht).
    De USB-C zit 52 tot 56 mm onder het **bovenvlak** van het blad (bij elk blad hetzelfde; bij 34 mm dus 18 tot 22 mm onder de onderkant): tot een blad van 48 mm past de stekker onder het blad.
13. **Kabels:** leg de USB-C-kabel van de linkerwand van de module onder het blad naar de knop en zet hem vast met zelfklevende clips (niets hangt lager dan de module). Schroef het blad met 4 spaanplaatschroeven 4 x 30 van onderen door de bovenplaat van de ALEX-kasten vast (bovenste lade eruit; B-3).
14. **Opstarten:** steek het netsnoer in de module (rechterwand) en in het stopcontact, flash de firmware (zie hieronder) en zet de schakelaar aan. Koppel (zie Bediening), houd de knop 5 seconden ingedrukt, bevestig "Nieuw filter?" met kort drukken en wacht tot het ijken klaar is (40 s).

## Aansluitschema

Het aansluitschema staat in `schema/Aansluitschema-afzuiging.pdf`, opgemaakt zoals EPLAN Electric P8 het afdrukt en
volgens de Europese normen: IEC/EN 61082-1 (opbouw, kruisverwijzing /blad.kolom), IEC/EN 60617 (symbolen), IEC/EN
81346-1/-2 (aanduidingen =AFZ +VAK -K1), IEC 61355 (documentsoort per blad), ISO 7200 (titelblok) en ISO 5457 (A3 met
kader). De bladen zijn ook los beschikbaar als `schema/blad-1.svg` tot `schema/blad-14.svg`.

| Blad | Documentsoort | Inhoud |
|---|---|---|
| 1 | &EAA titelblad | project- en installatiegegevens, de normen |
| 2 | &EAB inhoudsopgave | alle bladen |
| 3 | &EFS schema | voeding: net (C13 met IEC-lock, L, N, PE), netadapter -T1 (48 V, 120 W), -X1, ompolingsbeveiliging -R13, -F1, -C2, regelaars -T3 (5 V) en -T4 (24 V leds), schakelaar -Q4 op EN; het vermogensbudget |
| 4 | &EFS schema | ventilator: -Q2 (P-FET, 48 V naar de ventilator) met -Q3, tussenstekker -X12, PWM met -Q1 (0 % = stil), tacho met RC-filter (-R14, -C3) en klem (-R15, -R16) naar -K1 |
| 5 | &EFS schema | besturing -K1 (ESP32-C3), drukmeter -B1 (de "+"-poort afgeschermd), USB-C-koppeling -X8 / -W1 / -X7 naar de knop -S1 |
| 6 | &EFS schema | leds: ledstrip -E1 (WS2811, 24 V) rond de filtercassette, niveauomzetter -K2 (74AHCT125), stekker -X13 |
| 7 tot 11 | &EMA klemmenplan | -X1, -X7, -X8, -X12 en -X13, een rij per klem met de doelen buiten en binnen |
| 12 | &ELU opstellingsplan | opbouw van de gaatjesprint -U1 (raster, plaatsing, draadbruggen, netlijst) |
| 13 en 14 | &EPC stuklijst | alle elektronica |

Aanduidingen volgens ISO/IEC 81346-2: -B sensor, -C condensator, -E ledstrip, -F zekering, -K besturing en
niveauomzetter, -M motor, -Q schakelen (hoofdschakelaar, transistoren, MOSFET), -R weerstand en diode, -S de knop, -T
voeding en regelaar, -U de print, -W kabel, -X klem, stekker en adapterprint.

Meet de draadkleuren van de ventilator na voor het solderen (datasheet van San Ace: rood +, zwart −, geel tacho, bruin PWM).

## Onderhoud: het filter vervangen

Dezelfde stappen staan in het bouwschema (uit `onderhoud.mjs`). Dit is het eindpunt van het filter: vervangen bij de melding "filter vervangen".

1. Zet de afzuiging uit met de knop en daarna met de schakelaar in de linkerwand van de module (de ventilator krijgt dan geen spanning).
2. Wacht 10 seconden tot de ventilator stilstaat. Grijp nooit in de module zolang je hem nog hoort draaien.
3. Doe handschoenen en een stofmasker FFP2 aan en houd een vuilniszak open naast het rooster.
4. Neem de RVS-plaat eraf (ze ligt op magneten) en til de cassette aan de twee grepen recht omhoog eruit (de lip buigt mee): het stof blijft bovenop.
5. Neem het nagelfilter uit de cassette, leg het meteen in de zak en sluit de zak. Niet uitkloppen, niet uitblazen, geen perslucht.
6. Neem de cassette, de lip, de foamband en de instroomplaat af met een vochtige doek. Is de lip gescheurd of los, of de foamband plat, vervang ze.
7. Leg een nieuw nagelfilter 175 x 175 x 10 vlak in de kom van de cassette en zet de cassette recht naar onder door de lip tot op de foamband, de grepen voor en achter.
8. Kijk en voel rondom: de lip ligt overal naar onder gebogen tegen de zijkant van de cassette, zonder kier.
9. Leg de RVS-plaat erop en zet de schakelaar aan. Houd de knop 5 seconden ingedrukt, bevestig "Nieuw filter?" met kort drukken en wacht tot het ijken klaar is.

### Na morsen

Een nagelfilter van 10 mm houdt minder vloeistof vast dan het oude autofilter: 15 ml blijft er meestal in, maar niet zeker (rekenblad hoofdstuk 7). De adapter en de print zitten in dezelfde bak: altijd zo:

1. Zet de schakelaar in de linkerwand van de module meteen uit, trek het netsnoer uit de module (rechterwand) en wacht tot de ventilator stilstaat. Veeg het rooster droog met keukenpapier.
2. Neem de RVS-plaat eraf. Het natte nagelfilter gaat in een zak en weg (ook als het nog maar half vol was); dep de cassette droog.
3. Kijk met een zaklamp door het vingerrooster: is de instroomplaat droog en de waaier droog en schoon, ga dan naar de laatste stap.
4. Is er vloeistof voorbij het filter gekomen: trek de USB-C-kabel uit, wip het klikkader los (kunststof spatel), draai de vier klauwschroeven los en til de module eruit. Schroef de bodemplaat met de ventilator los (6 x M3, van onderen), kijk ook in het vak bij de adapter en de print, en dep alles droog. Reinig met een middel op alcohol, nooit met aceton.
5. Afkeuren en vervangen: een PETG-deel dat wit, zacht of plakkerig is geworden (aceton), of een lip die gezwollen is. Draait de waaier met de hand niet vrij en stil rond, of ruikt de motor verbrand: nieuwe ventilator. Is de netadapter of de print nat geworden: niet meer aansluiten, vervangen.
6. Laat alles minstens een uur open drogen. Bouw weer in (bodemplaat, module, klauwen: contact plus een halve slag, klikkader, netsnoer en USB-C-kabel).
7. Leg een nieuw filter in zoals bij het filter vervangen en ijk. De knop moet daarna "x Pa, y tpm" tonen zonder rode of oranje melding; anders uit laten en nakijken.

### Eens per jaar

1. Bij een filterwissel, met de schakelaar uit en de ventilator stil: zuig de instroomplaat en het vingerrooster af met een stofzuiger met een smal mondstuk.
2. Til de module eruit (zoals na morsen), schroef de bodemplaat los en zuig de waaier, de ringsleuven, de uitlaatsleuven en de zijsleuven af. Kijk of de waaier vrij draait, of de 4 M4-schroeven van de ventilator vast zitten, of de kabel in de goot van de bodemplaat heel is en of de klauwen, het rubber en de klikpennen heel zijn.
3. Zuig het vak met de adapter en de print stofvrij (netsnoer uit) en vervang het propje vlies op de "+"-poort van de drukmeter.
4. Reinig de RVS-plaat met een middel op alcohol en droog ze af; vlekjes of roestpuntjes (RVS 430 is minder corrosievast dan 304) weg met een RVS-reiniger of een zachte schuurspons, in de richting van het borstelpatroon.
5. Druk de knop na de inbouw 5 seconden in en ijk opnieuw met een nieuw filter.

## Firmware

```bash
python -m pip install platformio
```

Er zijn twee programma's in één project: `knop` (scherm en bediening) en `module` (ventilator, drukmeter en leds, in het vak van de module). Ze praten draadloos met elkaar. Beide hebben een task-watchdog van 3 s. Het regelhart (`include/regel.h`, `include/bediening.h`) is op de pc getest: `python -m platformio test -e native` (57 tests, alle geslaagd op 2026-12-11; de envs knop en module bouwen). De firmware is van 8.1: C225 op 48 V, de leds op GPIO10 van de module (WS2811 via -K2), aan, uit en dimmen over de data (`include/leds.h`).

Knop: trek de USB-C-kabel uit de module en steek dat uiteinde in de computer.

```bash
cd voorbeelden/afzuiging/firmware
python -m platformio run -e knop -t upload
```

Module: neem de bodemplaat af en steek een USB-C-kabel in de USB-C van de ESP32-C3 op de print in het vak.

```bash
python -m platformio run -e module -t upload
```

De knop gebruikt GFX Library for Arduino (CO5300-driver). Tekst en cijfers zijn in Inter (SIL OFL), vooraf anti-aliased gerenderd met `logo/knopfont.py` naar `src/knop/fonts.h`; het LB-logo komt uit `logo/knoplogo.py`. Een voorbeeld van alle schermen staat in `firmware/ui/schermen.html`. Het protocol (versie 5, met de publieke sleutels en het levensteken) staat in `firmware/include/protocol.h`, de sleutelafspraak (X25519 en SHA-256 uit mbedtls) in `firmware/include/sleutel.h`.

## Bestanden

| Bestand | Wat |
|---|---|
| `Afzuiging-alles-afdrukken.pdf` | **alles in één PDF om af te drukken** (A4 staand, A4 liggend en A3: het voorblad zegt welke bladen A3 zijn): deze README, het bouwschema, de werktekeningen, het aansluitschema, de freesmallen en de snijmal op ware grootte, de knopschermen, de materiaalstaat, het rekenblad, het meetplan, de risicoanalyse en de besparingen; afdrukken op 100 % (`node e2e/tools/alles-afzuiging-pdf.mjs`) |
| `EISEN-v8.md` | de vragen en keuzes van Ian voor versie 8 en wat er in 8.1 veranderde |
| `Afzuiging.kcad` | assemblage van de afzuiging (met de adapter en de print in het vak) en de knop |
| `../bureau/Bureau.kcad` | het bureau met alles, de uitsparingen in het blad en de 4 schroeven naar de kasten |
| `../bureau/Tafelblad-detail.kcad` | een stuk blad met de twee huiden en de latten ertussen, met de afzuiging |
| `laser/`, `print/` | DXF's (rooster, MDF-freesmal) en de STL's met `print/PRINTLIJST.md` |
| `schema/` | aansluitschema (PDF en SVG, 14 bladen), de opbouw van de print (`print-u1.mjs`), de papieren mallen op ware grootte, per doos een PDF: `Freesmal-afzuiging-1op1-A4.pdf` (uitsparing, 4 bladen), `Freesmal-knop-1op1-A4.pdf` (knopgat) en `Snijmal-afdichtlip-1op1-A4.pdf` (2 bladen) |
| `tekeningen/Werktekeningen-afzuiging.pdf` | werktekeningen A3 (ISO E, eerste hoek): samenstelling met stuklijst (AFZ-00), doorsnede, alle zelfgemaakte delen (AFZ-01 tot AFZ-15), de bewerkingen in het blad (AFZ-20) en de MDF-freesmal met de latten (AFZ-21); losse SVG's, `stuklijst.csv` en `prijslijst.csv` (prijs per stuk, totaal per regel en eindtotaal) ernaast |
| `tekeningen/Bouwschema-afzuiging.pdf` | bouwschema A4, met beelden uit Phlippo CAD |
| `docs/` | rekenblad (`berekeningen.py` maakt `Berekeningen.md`), meetplan, materiaalstaat, besparingen, risicoanalyse en CE, typeplaatje (`maak-typeplaatje.mjs`) |
| `firmware/` | PlatformIO-project voor de knop en de module |
| `maak-afzuiging.mjs`, `logo/*.py`, `schema/maak-schema.mjs`, `schema/maak-mallen.mjs` | generators; alle maten staan bovenaan in `maak-afzuiging.mjs` |

## Onderhoud en veiligheid

- **Filter:** vervang het (in een zak) als de knop "filter vervangen" meldt. Ijk daarna opnieuw ("Nieuw filter?" bevestigen; een ander merk: 3 s vasthouden).
- **Gebruik:** gebruik de afzuiging nooit zonder filter. Zonder filter of met een slecht liggende cassette stopt de ventilator na 3 s ("gestopt: filter ontbreekt"); een kleine kier ziet de drukmeter niet: kijk bij elke wissel of de lip rondom aanligt.
- **Ventilatie:** de afzuiging blaast de gefilterde lucht terug in de salon (geen afvoer naar buiten, keuze van Ian). Dampen (aceton, monomeer) en het fijnste stof gaan erdoor: zorg voor aparte ventilatie en laat de blootstelling meten (poort L4).
- **Aceton:** het PETG onder de plaat kan er niet tegen. Een spat op de plaat meteen droog deppen; morsen: zie "Na morsen".
- **Netspanning:** 230 V zit alleen in de gekeurde netadapter in het vak van de module. Trek het netsnoer uit voor je de bodemplaat afneemt of de module uit het blad haalt. Het snoer heeft een vergrendelde C13 (IEC-lock) en ligt in een kabelgoot langs de zijwand van een ALEX-kast (het bureau heeft geen poten).
- **Vrijgave:** zolang niet elke poort van `docs/Vrijgave-en-meetplan.md` groen is, is dit een prototype: niet gebruiken met klanten. De CE-vragen en de risicoanalyse staan in `docs/Risicoanalyse-en-CE.md`; het typeplaatje (`docs/typeplaatje.svg`, 90 x 45 mm) komt op de module.
