# Afzuiging: beschermingsconcept, meetplan en vrijgave

Revisie: versie 8.1 (2026-12-11), zie `revisie.mjs` (lijst van wijzigingen per revisie) en `EISEN-v8.md` (de keuzes van Ian voor versie 8). Dit document hoort bij de eindverslagen v1 (3,1/10), v2 (5,0/10), v3 (5,6/10) en v4 (6,4/10), bij het advies van Fable 5.2 (2026-11-12) en bij het advies van Fable 5.2 v1 (2026-11-17, `docs/Advies-Fable-5.2-v1.md`); de berekeningen staan in `Berekeningen.md` (gemaakt door `berekeningen.py`), de risicoanalyse en de CE-vragen in `Risicoanalyse-en-CE.md`. Het legt vast wat het
ontwerp moet bereiken, hoe dat gemeten wordt en wanneer de afzuiging in de salon gebruikt mag worden. Zolang niet
elke poort hieronder groen is, is de afzuiging een **ontwikkelprototype**: niet gebruiken met klanten of medewerkers.

Versie 8 is een nieuw ontwerp (vraag Ian, 2026-12-10 en 11): één rechte bak van 284 x 284 met een vlakke bodemplaat,
de ventilator San Ace C225 op 48 V, de netadapter Mean Well GST120A48-P1M en de besturingsprint in een vak in de bak
(geen voedingsbox en geen kabel tussen box en module meer), een nagelfilter 175 x 175 x 10 in een uitneembare
filtercassette, een ledstrip rond de cassette, en van boven geen schroeven (klikkader). **Geen enkele meting van 7.x
geldt nog voor 8.1**: alle poorten hieronder gaan opnieuw.

## 1. Wat al in de bestanden is opgelost

| Punt uit het verslag | Stand (8.1) |
|---|---|
| E02 revisiemix | één revisie uit `revisie.mjs` voor alle KCAD, STL's, tekeningen, mallen, schema, stuklijst, prijslijst, README en deze documenten; een test eist dezelfde revisie in elke uitvoer |
| E03 open/niet-manifold STL's | STL's uit de exacte B-rep-vorm; de test controleert per STL dat elke rand bij precies twee driehoeken hoort (open = 0); alle STL's in printstand voor een bed van 300 x 300 (`print/PRINTLIJST.md`) |
| E06 oude meetwaarde | meting is 1 s geldig; daarna geen drukwaarde, geen filterbalk, melding "meting niet actueel"; drukmeter wordt opnieuw gestart |
| E07 ongeldige ijking | ijken alleen met verse, plausibele metingen binnen 450 Pa en met toerental op elk punt; anders blijft de vorige ijking |
| E07 meetbereik | de filterbewaking werkt alleen op standen waar de vervanggrens (de vervangfactor van die stand x de schone waarde) onder 450 Pa blijft; anders "buiten bereik". **Voor de C225 en het nagelfilter niet opnieuw nagekeken** (zie "Firmware" hieronder) |
| E08 stop en herstart | UIT breekt een ijking in dezelfde regelstap af; stilstand op elke stand vanaf 20 % bewaakt; na stroomuitval altijd UIT; het scherm toont de bevestigde toestand van de module |
| E09 radio | koppeling per set (MAC en sleutel, versleuteld), volgnummers; boost vervalt in de module na 120 s; bij verbindingsverlies draait de module op de laatste gewone stand, hoogstens 10 min |
| E12 uitkloppen | geschrapt in de UI en de handleiding: filter in een zak vervangen |
| E14 instructies | freesmaat (286 x 286), schakelaar C&K D502 (sinds 8.0 in de linkerzijwand van de module), zekering Bel 0697W (72 V DC), draad 0,5 mm² voor 48 V en M overal gelijk |
| F52-2 afvoer | geen afvoer naar buiten (bewust, Ian 2026-11-12); uitblaas langs de sleuven van de bodemplaat en de zijwanden; L3 met PM2,5-criterium, L4 verplicht |
| F52-3 valse filtermelding | minimum over 5 min, hysterese (blijft tot een nieuwe ijking, ook na een herstart), "ander merk filter" als eigen handeling, ijking zonder filter geweigerd |
| F52-4 aanraakveiligheid | vingerrooster in het oog; stop na 3 s zonder filter of luchtstroom op elke stand; task-watchdog op module en knop; risicoanalyse en CE in een eigen document. **8.x volgt EN ISO 13857 tabel 4, niet tabel 5** (punt 2.5) |
| F52-5 tafelblad | latten tussen de huiden rond de uitsparing, MDF-freesmal met kopieerring, doorbuigberekening (6d) en doorbuigproef (M1) |
| F52 klein | ompolingsbeveiliging -R13 (8.0: SB5100); RC en ontdendering op de tacho, periodemeting; opbouwtekening van de print (schema blad 11); 0 % PWM = stil volgens de catalogus; acetonproef; time-out zonder knop en automatisch uit; koppelsleutel via X25519 |

### Versie 8.0 en 8.1

Eerlijk gescheiden: wat in de bestanden is opgelost, en wat alleen een meting kan beslissen. Een oplossing in het model
is nog geen bewijs; de poort ernaast beslist.

| Punt | Opgelost in de bestanden (8.1) | Beslist pas door meting |
|---|---|---|
| alles in één doos (8.0) | de adapter GST120A48-P1M (167 x 67 x 35) en de besturingsprint in een vak achter de ventilator, onder de instroomplaat; C13 in de rechterzijwand, USB-C naar de knop en schakelaar -Q4 in de linkerzijwand; geen voedingsbox, geen M8-kabel, geen uitsparing onderaan het blad | E1 (warmte in het vak), E2, W1 (schakelaar bereikbaar) |
| ventilator C225 op 48 V (8.0) | San Ace C225 9TS48P0H001 (99,8 W, 1362 m³/h vrij, 590 Pa); elektriek op 48 V (schema: -T3, -T4, -Q2 IRF5210, -R13 SB5100, -K2 74AHCT125); de firmware houdt het totaal onder 110 W | stap 0 en L1 (werkpunt met het nagelfilter), G1 |
| instroom (8.0, 8.1) | instroomtuit naar de vorm van de Sanyo-nozzle 109-1134 (keel Ø146, R7), 2 mm in het oog Ø153; 4 mm axiale speling tot de waaier, radiaal 2,3 mm (uit het model) | stap 0, L1; M2 (voelermaat) |
| nagelfilter in een cassette (8.0, 8.1) | nagelfilter 175 x 175 x 10 in een kom van 176 x 176 in de cassette (214 x 220 x 12, twee grepen); de cassette op de foamband, de lip op de geleiderand dicht rondom; de cassette ligt 4 mm onder de RVS-plaat; verdeelruimte onder het filter 10 mm | L1 (drukval van het filter: geen fabrikantcurve), L3 (lek langs de cassette en langs het filter in de kom), O1 |
| minder hoog (8.1) | vlakke bodemplaat; de motor in een kom (4 x M4 x 8 van onderen), kap en 7 ribben tot 3 mm onder de waaier, kabelgoot in een holle rib; module 132,5 mm onder het bladoppervlak; zijsleuven 4 x 46 | M2 (passing, speling waaier tot de ribben), G1 (trillingen), B1 (knieën) |
| klauwen M4 (8.1) | M4 x 70 verzonken in de torens, klauw 7 breed en 6 dik, arm 16, rubber 5,5 x 7 x 3; as op x 131,8; het rubber grijpt 3,8 mm voorbij de uitsparing; venster 23 x 11 | M1 (kracht na een halve slag, uittrekken, kruip) |
| klikkader (8.1) | geen schroeven van boven: de M4-koppen 2 mm verzonken in de torens, een schuine rand (0,6 tot 2,45) erover met 4 losse klikpennen (plat geprint, met MMA in een vakje) in sleufjes 3,1 x 2,9 met een kamer in de torens | M2 (10 keer klikken en losmaken), M3 (lijm van de pennen) |
| magneten ingeprint (8.1) | gesloten kamer Ø8,2 in het bovenframe (0,4 tot 2,0), pauze op Z 2,0; de RVS-plaat ligt erop zonder persbouten | M2 (alle 4 houden even sterk), W1 (plaat zijwaarts duwen) |
| ledstrip (8.0) | WS2811 24 V (aanname tot de keuze vastligt) in een ledgoot rond de cassette, melkwitte kap; doorvoer van de kabel met kit | F1 (ledsturing: nog niet in de firmware), W1 |
| firmware | de firmware en de 55 tests zijn van 7.x (C175 op 24 V, geen leds) | **open:** grenzen, toerental, tacho en vervangfactoren voor de C225 en het nagelfilter, ledsturing; daarna F1 |

De firmwarebeslissingen zitten in `firmware/include/regel.h` en `firmware/include/bediening.h` en zijn beschreven in 55 tests
(`firmware/test/test_regel`). Die tests draaien op de pc met `python -m platformio test -e native` (GCC, WinLibs):
55 van de 55 geslaagd op 2026-11-12 (stand 7.2; sindsdien is de firmware niet aangepast aan versie 8).

## 2. Beschermingsconcept (E01, E04, E12, E13)

**Doel:** nagelstof bij de bron wegzuigen, weg van het gezicht van klant en medewerker, en het grove stof
tegenhouden. Ontwerpbesluit van Ian (2026-12-10): een dun accordeonfilter van een nagelafzuiger, gangbaar en los te koop,
in een cassette die je van boven uitneemt. Het is geen HEPA-filter en vangt geen dampen (aceton, monomeer): de salon
moet goed geventileerd zijn.

1. **Filter (gekozen).** Nagelfilter 175 x 175 x 10 (vierkant vervangfilter van een nagelafzuiger, wit geplooid vlies).
   **Vangst en drukval:** de verkopers geven geen vangstklasse en geen drukvalcurve op. Wij beloven geen vangstgetal;
   poort L3 meet het met een absoluut criterium en L1 meet de drukval. Het filteroppervlak is kleiner dan dat van het
   autofilter van 7.x (EISEN-v8, "Gevolgen"): bij hoge stand stijgt de drukval. De laagste beschermende stand in de
   firmware (`beschermVanaf`) wordt pas vastgelegd na L1. Het eindpunt van het filter is de melding van de firmware.
   **Werkhoogte:** 5 cm boven het rooster, met 1,0 m/s: een nagelfrees werpt stof weg (actieve bron; ACGIH, Industrial
   Ventilation, geeft daarvoor 1,0 tot 2,5 m/s). 0,5 m/s op 10 cm blijft als tweede eis; het debiet dat daarvoor nodig
   is, staat in Berekeningen.md hoofdstuk 1. De werkhoogte wordt afgedwongen met een lage polssteun of zijschotjes naast
   het rooster (keuze na W1). Wie hoger werkt, vangt minder: de handleiding en de knop zeggen 5 cm.
   **Koolfilter:** in de maat 175 x 175 niet gezocht en niet doorgerekend.
2. **Afdichting.** De cassette ligt op een zachte foamband in een geleiderand (1 mm speling rondom). De afdichting is een
   lip van zelfklevend siliconenrubber (0,5 mm, Shore A 60) op de geleiderand, 2,5 mm over de rand van de cassette: bij
   het inleggen buigt de cassette haar naar onder, ze ligt rondom tegen de zijkant en de onderdruk drukt haar in de
   spleet. **Nieuw in 8.0:** het filter zelf ligt in een kom van 176 x 176 (0,5 mm rondom): daar is geen afdichting; of er
   lucht langs het filter gaat, meet L3. Ontbreekt het filter of ligt de cassette scheef, dan stopt de ventilator na
   3 s (onder 0,70 x schoon, grens van 7.x); een kleine kier ziet de drukmeter niet, daarom de controle bij elke
   wissel. O1 controleert de lip na 10 wissels.
3. **Onderhoud.** Eén procedure (`onderhoud.mjs`, ook in de README en het bouwschema): knop uit, schakelaar -Q4 uit (8.0:
   in de linkerzijwand van de module), 10 s wachten tot de ventilator stilstaat, dan de RVS-plaat eraf, de cassette aan
   de grepen eruit en het filter in een zak, nieuw filter in de cassette, de lip rondom nakijken, ijken (bevestigd).
   Niet uitkloppen en niet uitblazen. Daarnaast "Na morsen" en "Eens per jaar" (zelfde bestand).
   Een test controleert dat geen enkele uitvoer nog uitkloppen aanraadt.
4. **Afvoer.** De lucht gaat uit de bak naar onder (ringsleuven onder de waaier en uitlaatsleuven rond de ventilator in
   de bodemplaat) en opzij (links en rechts sleuven 4 x 46 in de zijwanden), onder het blad, de salon in. W1 kijkt of er
   tocht op de benen komt en of er stof van de vloer opwervelt; zo ja, sleuven van de bodemplaat deels dichtzetten en het
   rekenblad opnieuw draaien. **Een afvoer naar buiten is bewust niet gekozen (Ian, 2026-11-12).** Gevolg: het fijne stof
   dat door het filter gaat en alle dampen blijven in de salon. Daarom: aparte ventilatie van de salon, en **poort L4 is
   verplicht** vóór gebruik met klanten.
5. **Bereikbaarheid van de waaier (V3-11, F52-4, advies v1 P2-12).** In een salon komen kinderen: daarvoor geldt
   EN ISO 13857 **tabel 5** (personen vanaf 3 jaar). Het vingerrooster van 8.x reikt tot 10 mm boven de waaier: dat is de
   waarde van **tabel 4** (vanaf 14 jaar). Toestanden, met wat er tussen een vinger en de waaier zit:

   | Toestand | Wat er tussen zit | EN ISO 13857 (tabel 5: AANNAME, waarden uit het advies, na te kijken in de normtekst) |
   |---|---|---|
   | bedrijf | RVS-plaat (zonder gereedschap af te nemen: telt niet), cassette en filter (los: tellen niet), vast vingerrooster in de losse tuit (20 ribben 1,6 op steek 7,2: spleten 5,6 mm; dwarsrib, ringen r 24, 44 en 64): 10 mm van de bovenkant van de ribben tot de waaier | tabel 4, sleuf 4 < e ≤ 6: 10 mm nodig, 10 mm aanwezig: voldoet zonder marge (M2 meet de werkelijke maat). Tabel 5: 20 mm nodig: **voldoet niet; keuze voor Ian** |
   | service (plaat en cassette eruit) | alleen het vingerrooster; de instroomplaat is gelijmd en blijft; zonder filter stopt de ventilator na 3 s | idem |
   | tolerantie | ribben 1,6 ± 0,2 en steek 7,2 ± 0,1 (geprint): spleet hoogstens 5,9 mm | blijft in 4 < e ≤ 6 |
   | onder het blad | de sleuven van de bodemplaat (ringen en uitlaat) en de zijsleuven, 4 mm breed; van de buitenkant van de bodemplaat tot de waaier 11,6 mm (de kap en de ribben tot 3 mm onder de waaier), van de zijwand ongeveer 29 mm | e ≤ 4: tabel 4 vraagt 2 mm; tabel 5 na te kijken in de normtekst |

   **Sterkte (V4-07):** balkrooster met 10 N op elke plaats: doorbuiging tegen de vrije ruimte tot de waaier
   (Berekeningen.md 6b). De bodemplaat krijgt in W1 een stootproef.

   Dit is een rekenkundige controle met de maten uit het model, geen keuring; de testvinger (IEC 61032, probe B) wordt
   in poort W1 op de unit gezet. De procedure blijft: eerst uitschakelen en stilstand, ook al houdt het rooster een vinger
   tegen. De stop zonder filter is een aanvulling (geen veiligheidsfunctie met een prestatieniveau; zie de risicoanalyse).
6. **Morsroute (V4-09).** Begrensd scenario: een fles van 15 ml valt om op het rooster. Het rekenblad (hoofdstuk 7)
   rekende met het autofilter van 7.x; voor het nagelfilter van 10 mm is het **nog na te rekenen**. Wat er door het filter
   komt, valt door het vingerrooster op de waaier en wordt in de bak geslingerd. **Anders dan in 7.x zitten de adapter
   (230 V aan de C14) en de print in dezelfde bak** (in het vak achter de ventilator); er is geen scheidingswand of
   druiprand boven het vak getekend (keuze voor Ian, risicoanalyse rij 29). Aceton tast PETG aan (proef M3); voor het
   bovenframe, het klikkader, de cassette en de instroomplaat (de druppelzone) wordt PA12-CF of PET-CF overwogen
   (`Materiaalstaat.md`, proef M3). Daarom de vaste procedure "Na morsen" (`onderhoud.mjs`, README), met de
   **netstekker eruit**. Geen open vlam of verwarmd gereedschap boven het rooster.

## 3. Draagconstructie (E10, F52-5)

- **Module:** het frame (296 x 296) ligt met een rand van 5 mm op de bovenhuid rond de uitsparing van 286 x 286;
  daaronder zit rondom een lat van 28 x 44 mm tussen de huiden (gelijmd). De klauwen klemmen onder de onderhuid op
  dezelfde latten. Op de arm van elke klauw zit een rubberkussen (neopreen Shore A 40, 3 mm): draai de M4 x 70 tot het
  rubber het blad raakt en dan een halve slag. De kracht na een halve slag staat in Berekeningen.md hoofdstuk 6 (8.1,
  herrekend voor M4). Het moment van "contact" voel je pas na een deel van een slag; neopreen relaxeert daarna. Een vaste
  aanslag of een klauw in PA-CF is een **open beslissing van Ian** (hoofdstuk 5); M1 controleert. Het gewicht rust op
  het frame. De module weegt meer dan in 7.x (de adapter en de grotere ventilator zitten erin): de massa is **nog niet
  vastgelegd** (weging bij M2).
- **Blad:** doorbuiging met de uitsparing in de vrije overspanning van 680 mm: Berekeningen.md 6d. IKEA geeft 50 kg
  verdeeld en 15 kg geconcentreerd, en verkoopt LAGKAPTEN voor huishoudelijk gebruik: een salon en uitsparingen vallen
  daarbuiten. Voor en achter de uitsparing blijft 157 mm blad. **Eerste keuze voor een salon: een massief blad
  (multiplex 30 mm)**; eiken 26 tot 30 mm kan ook.
- **Binnenkant van LAGKAPTEN (controlestap vóór het frezen):** de dikte van de huiden (aanname 3 mm) en de breedte van
  de randlijst zijn onbekend. Daarom eerst poort B2: een proefgat Ø3 en met een haakje voelen.
- **Blad op de kasten:** het blad zit met 4 schroeven vast op de ALEX-kasten (de module en de kabels hangen eraan en
  mensen leunen erop). M1 duwt het blad zijwaarts.
- **Te bewijzen:** zie de poorten B en M hieronder (proefgat, doorbuiging, uittrekken, kruip, warmte).

## 3b. Werkplek (maten uit het model, bureau LAGKAPTEN 1400 x 600 x 34 op twee ALEX, blad 734 mm hoog)

De medewerker zit aan de voorrand, de klant aan de achterrand.

| Wat | Maat | Gevolg / controle in W1 |
|---|---|---|
| module | midden van het blad: 300 mm van de voorrand, 152 mm vrije rand voor het frame | de onderarm van de klant ligt op het blad of op een lage polssteun, de nagel ongeveer 5 cm boven het rooster (vangst: Berekeningen.md, hoofdstuk 1) |
| onderkant module (8.1) | een vlakke bodem van 284 x 284, 132,5 mm onder het bladoppervlak: 601,5 mm boven de vloer, van 158 tot 442 mm van de voorrand | de module hangt midden in de knieopening van 680 mm, aan beide kanten zitten knieën; een vast bureau vraagt ongeveer 620 mm vrije hoogte (AANNAME EN 527-1, na te kijken); **B1: kartonnen proefmodel vóór het frezen**, met de grootste gebruiker en de stoel op werkhoogte |
| vrije ruimte tussen de ladekasten | 680 mm breed | de module staat in het midden, beide knieën ernaast is niet mogelijk: knieën vóór de module |
| knop | 250 mm rechts van het midden, 100 mm van de voorrand, 16 mm boven het blad | met de rechterhand te bereiken zonder te leunen; linkshandig: de mal en `M.dial` spiegelen (x = -250) |
| vak met adapter en print | achteraan in de module (aan de klantzijde), onder de instroomplaat | niets steekt onder of naast de module uit; het netsnoer (C13 met IEC-lock) komt uit de rechterzijwand, in een kabelgoot langs de zijwand van een ALEX-kast (het bureau heeft geen poten) |
| schakelaar -Q4 (8.0) | in de linkerzijwand van de module, onder het blad, ongeveer 178 mm van de achterrand | **niet meer vanaf de achterrand te zien:** W1 kijkt of hij te bereiken is zonder onder het blad te kruipen |
| kabels (8.0) | het netsnoer rechts; de USB-C-kabel van de knop (rechts vooraan) naar de linkerzijwand van de module, vrij onder het blad (geen sleuf meer) | geen kabel waar een knie of een tas hem kan lostrekken (clips onder het blad); de aders van de ventilator en het slangetje van de drukmeter lopen binnen de bak |
| uitblaas (8.0) | naar onder langs de bodemplaat (op 601,5 mm hoogte) en opzij langs de zijsleuven | geen tocht op de benen van de klant, geen opgewerveld stof van de vloer (W1: hand op kniehoogte, rookproef) |
| armsteun | geen vaste: de onderarm rust op het blad of op de RVS-plaat (4 mm hoger; randen braamvrij, bovenzijde gebroken 0,2 tot 0,5 mm, braamzijde onder); om de werkhoogte van 5 cm af te dwingen een lage polssteun of zijschotjes naast het rooster (keuze na W1) | geen drukplek op de pols; de plaat ligt los op de magneten (geen persbouten): W1 duwt zijwaarts |

## 4. Meetplan en acceptatie

Meet op één complete, gemonteerde unit van deze revisie. Leg bij elke meting de revisie (`revisie.mjs` en de git-commit),
het filterproduct, de stand (%), het toerental en de omgeving vast.

**Stap 0 (eerst): proefopstelling.** Vóór er iets in serie geprint of gefreesd wordt: de ventilator C225, een
nagelfilter 175 x 175 x 10 in een geprinte cassette en een rooster (of een geprinte proefplaat met dezelfde open
fractie) met **de echte geprinte instroomplaat, instroomtuit en bodemplaat** van deze revisie, in een eenvoudige kast
van MDF met dezelfde binnenmaten (284 x 284, verdeelruimte 10 mm) en dezelfde sleuven in de bodem en de zijwanden.
Geen vereenvoudigde uitblaas: de inbouw rond de waaier (tuit, speling, kap, ribben, sleuven) is precies wat het
inbouwverlies bepaalt. Daarop L1 (Q-Δp), L2 (vangst op 5 en 10 cm) en G1 (geluid op 0,5 m) bij 50, 75 en 100 %.
Vergelijk het debiet met het rekenblad. Valt het debiet lager uit, dan eerst het model en de firmware bijstellen
(vervangfactoren en de laagste beschermende stand) voor er verder gebouwd wordt.

**Stap 0b (vóór het frezen van het blad): poorten B1 en B2.**

| Poort | Meting | Hoe | Acceptatie |
|---|---|---|---|
| B1 | knieruimte (advies v1 B-1) | kartonnen proefmodel van de module (284 x 284, vlakke bodem 601,5 mm boven de vloer), met tape onder het blad op de plaats uit het model; zitten met de grootste gebruiker aan de voorrand en een klant aan de achterrand, stoel op werkhoogte; daarna W1 | geen knie of dij raakt de module bij normaal zitten en opstaan; anders eerst het ontwerp aanpassen |
| B2 | binnenkant van het blad (advies v1 B-2) | proefgat Ø3 in de zone van de uitsparing; met een haakje de dikte van de huiden en de rand van de randlijst voelen; noteren | huiden en lijst bekend; de maten van de latten en de mal kloppen ermee, of ze worden aangepast; anders het massieve blad |

| Poort | Meting | Hoe | Acceptatie |
|---|---|---|---|
| L1 | debiet en drukval | Q-Δp bij 20, 40, 60, 75, 80, 90, 100 %, met een schoon nagelfilter en een filter op het moment van de melding; toerental en vermogen (48 V-zijde); eerst op de proefopstelling (stap 0) | curve vastgelegd; drukval van het nagelfilter gemeten (er is geen fabrikantcurve); bij de melding nog het debiet uit het rekenblad op de laagste beschermende stand. Pas dan worden `beschermVanaf` en de vervangfactoren voor 8.x vastgelegd |
| L2 | vangst bij de bron | met een **draaiende nagelfrees** op een proefhand: rookproef; anemometer op 5 en 10 cm boven de plaat; een **deeltjesteller op ademhoogte** van klant en medewerker, met en zonder afzuiging; met de polssteun of de zijschotjes | rook gaat zichtbaar naar het rooster; ≥ 1,0 m/s op 5 cm en ≥ 0,5 m/s op 10 cm op de laagste beschermende stand; de deeltjesconcentratie op ademhoogte is met afzuiging duidelijk lager dan zonder (verhouding vastleggen; het oordeel ligt bij L4) |
| L3 | vangst van het filter en lek | deeltjesteller (PM2,5, optisch) net boven het rooster en in de uitblaas onder de bodemplaat, tijdens het vijlen van gelnagels op een proefhand; schoon en na 3 filterwissels; ook langs de lip van de cassette, langs het filter in de kom van de cassette (0,5 mm rondom) en bij de doorvoer van de ledkabel | **absoluut:** PM2,5 in de uitblaas ≤ 50 % van die boven het rooster (projectkeuze: ≥ 50 % van de massa in het filter); geen daling na de wissels; lager dan 50 %: een ander nagelfilter, een afdichting in de kom, of de afvoer heroverwegen |
| L4 | blootstelling (**verplicht**) | stofmeting (inhaleerbaar en respirabel) en dampen (aceton, VOS) op ademhoogte van klant en medewerker tijdens een normale behandeling, met en zonder afzuiging | beoordeeld door een deskundige (arbeidshygiënist of preventieadviseur) volgens de Belgische regels (grenswaarden in de Codex over het welzijn op het werk; de deskundige bepaalt welke) |
| G1 | geluid en trillingen | dB(A) op oorhoogte van beide personen, achtergrond apart; ook in **tertsbanden** (tonen op de schoepfrequentie); **oploop van 20 tot 100 %** met een versnellingsmeter op de bodemplaat en op het blad | geen resonantiepiek in het werkgebied en geen aanlopen (geen schuurgeluid, geen sporen op de ribben, de kap of de tuit na de proef); op de dagstand ≤ 72 dB(A) op de oorpositie van de medewerker (comfortdoel, projectkeuze; model: Berekeningen.md 3d). De gemeten waarde gaat in de handleiding: boven 70 dB(A) de waarde zelf, anders "niet meer dan 70 dB(A)" (Machinerichtlijn bijlage I, 1.7.4.2 u; verordening 2023/1230). Hoger dan het doel: Ian beslist |
| E1 | warmte | 4 uur op 100 % met de leds vol: **thermokoppels op de behuizing van de adapter, op de wand van de bak naast de adapter, op de print (regelaars -T3 en -T4, -Q2) en op de motor**, lucht in het vak | alle onderdelen binnen hun specificatie met ≥ 10 °C marge; de geprinte wanden en de bodemplaat ≥ 10 °C onder de warmtevervormingstemperatuur van PETG (68 °C); de firmware blijft onder 110 W. Een warmteberekening voor het vak van 8.x is er nog niet |
| E2 | elektrische eindcontrole | door een elektricien: netsnoer en adapter (klasse I), aarding, C13 met IEC-lock door de rechterzijwand, zekering -F1, kabels en trekontlasting in het vak; **min aan aarde?** (weerstand tussen M en de aarde van het stopcontact; voor de GST120A na te kijken in de datasheet); ompoling (adapter verkeerd om op -X1 met een labvoeding met stroombegrenzing: -R13 geleidt, de bron gaat in begrenzing, niets wordt warm); de waarheidstabel (Berekeningen.md 4) | goedgekeurd; M zwevend tegen de aarde (of het verschil verklaard); in elke fouttoestand van de tabel staat de ventilator stil; de schakelaar -Q4 is geen netisolatie: stekker eruit voor werk aan het vak |
| F1 | firmware op de hardware | eerst: de firmware voor 8.x (C225 op 48 V, nagelfilter, ledsturing); dan foutinjectie: meter los, slang los of omgekeerd, stilstand, toerental afgeremd, UIT tijdens ijken, radio weg tijdens boost en tijdens UIT, alleen de module herstarten, stroomuitval, cassette eruit terwijl hij draait (op 30, 75 en 100 %), hand 1 min op het rooster, knop 10 min uit, de firmware laten vastlopen (watchdog), tacho met de PWM ernaast op de oscilloscoop, PWM-draad los, twee sets tegelijk koppelen, ander merk filter, tussenstekker Molex Micro-Fit 3.0 los, leds vol op 100 % zuigen (vermogensgrens); uitlooptijd van de waaier | gedrag zoals de tests in `test_regel`; zonder filter stil binnen 3 tot 6 s; geen valse filtermelding door een hand; na een herstart UIT; geen extra tachopulsen; het totaal blijft onder 110 W; de uitlooptijd past bij de 10 s van `onderhoud.mjs` |
| M1 | bevestiging en blad | klauwen met rubber (module en knop): tot contact + een halve slag op een stuk blad met latten; kracht per klauw controleren (rekenblad hoofdstuk 6); uittrekken en 7 dagen belasting; **doorbuigproef:** 15 kg op het frame (geconcentreerd) en 50 kg verdeeld over het blad, doorbuiging in het midden meten; het blad op de kasten **zijwaarts duwen** (4 schroeven) | geen loskomen, geen zichtbare vervorming of indruk, na 7 dagen geen merkbare kruip; doorbuiging met 15 kg ≤ 3 mm (model: Berekeningen.md 6d), geen kraken, de latten blijven vast; het blad verschuift niet op de kasten |
| M2 | printpassing en montage | testcoupons op het echte bed van 300 x 300: moerkamers M4, messing inzetmoeren M3 in de bussen van de romp, de cassette met lip in de geleiderand, het nagelfilter in de kom (twee merken), de klikpennen in de sleufjes van de torens, een magneetkamer met de pauze op Z 2,0; de bodemplaat 10 keer los en vast; het klikkader 10 keer klikken en met een kunststof spatel losmaken; **speling:** met een voelermaat op vier plaatsen de axiale speling tussen de waaier en de instroomplaat (model 4 mm), tussen de waaier en de kap en de ribben (model 3 mm) en de radiale speling tussen de tuit en het oog (model 2,3 mm); de module wegen | passen zonder forceren; de lip ligt rondom aan; geen pen breekt of zit los; de 4 magneten houden de plaat even sterk; axiale speling ≥ 1,5 mm op elke plaats; de tuit, de kap en de ribben raken de waaier nergens (kleinste speling vastleggen) |
| M3 | lijm, reiniging en aceton | MMA-lijm (methacrylaat) op twee geschuurde PETG-strips en een klikpen in een vakje van een kader-coupon (24 uur); dezelfde lijm op PA12-CF of PET-CF als die gekozen worden; een PETG-coupon 1 week dagelijks afnemen met het ontsmettingsmiddel (`docs/Materiaalstaat.md`); **acetonproef:** een druppel nagellakremover op een PETG-coupon, een melkwitte coupon van de leddiffuser, een PA12-CF- en een PET-CF-coupon, de siliconenlip, de foamband en een stuk RVS 430: 1 min laten liggen, afvegen, na 24 uur bekijken | lijm en ontsmetting: niet met de hand los, geen zwelling, geen dof of plakkerig oppervlak; aceton: vastleggen wat er gebeurt (PETG: verwacht zwelling; de lip: bestand; RVS: geen vlek) en daarmee het materiaal van de delen in de druppelzone kiezen en de procedure "Na morsen" afstemmen |
| O1 | onderhoud | 10 filterwissels met de procedure van punt 2.3; twee merken nagelfilter; eenmaal de procedure "Na morsen" met water (kijken of er water in het vak bij de adapter komt); eenmaal de bodemplaat los en weer vast (tussenstekker Molex Micro-Fit 3.0 los en vast) | geen stofwolk, de lip blijft rondom aanliggen (L3 opnieuw), geen water bij de adapter of de print, de trekontlasting van de aders houdt |
| W1 | werkplek en afscherming | 1:1-proef met twee personen (na B1): knieën, polsen, knop, schakelaar -Q4 in de linkerzijwand, kabels, uitblaas (tocht en opgewerveld stof op kniehoogte), polssteun of zijschotjes; testvinger (IEC 61032, probe B) met 10 N op het vingerrooster en op de sleuven van de bodemplaat en de zijwanden, in service, schakelaar uit en ventilator stil; **stootproef 2 J (IK07, EN 62262)** op de bodemplaat; **lange kunstnagels, ringen en sieraden** in de sleuven van de plaat; hand en pols over de rand van de plaat; een arm op de RVS-plaat die zijwaarts duwt; de leds van dichtbij bekijken | geen hinder; de testvinger raakt de waaier niet; de bodemplaat breekt niet; geen nagel of ring haakt vast (anders de sleufrichting aanpassen); de rand snijdt of schraapt niet; de plaat verschuift niet van het frame; de schakelaar is te bereiken; de leds verblinden niet; niemand zet de stand lager dan de laagste beschermende |

**Vrijgave:** pas als alle poorten groen zijn op dezelfde revisie, met een kort meetverslag, en de punten van
`Risicoanalyse-en-CE.md` afgehandeld zijn. Daarna stelt de firmware de minimale toegestane stand in op de bewezen
minimumstand (nu 20 %, `Instellingen.minPct`) en de laagste beschermende stand op de waarde uit L1 (`beschermVanaf`).

## 5. Wat Ian beslist

- ~~Filtervariant~~: beslist op 2026-12-10, nagelfilter 175 x 175 x 10 in een uitneembare cassette (eerder, 2026-11-08: een autofilter).
- ~~Afdichting~~: zachte foamband en de siliconenlip, nu rond de cassette.
- ~~Montagegrens klauwen~~: beslist op 2026-11-08, rubberkussen op de arm, een halve slag na contact.
- ~~Ventilator~~: beslist op 2026-12-10: meer zuigkracht en stiller, San Ace C225 op 48 V.
- ~~Afvoer naar buiten~~: beslist op 2026-11-12: niet; de afzuiging blaast vrij uit. Fijn stof en dampen blijven in de salon.
- ~~Vorm onder het blad~~: beslist op 2026-12-10: één rechte bak, alles in één doos; 2026-12-11: minder hoog, vlakke bodem.
- ~~Schroeven van boven~~: beslist op 2026-12-11: verzonken in de torens, een klikkader erover.
- **Vingerrooster voor kinderen:** EN ISO 13857 tabel 5 vraagt 20 mm (AANNAME), het rooster van 8.x haalt 10 mm (tabel 4): hogere ribben (de module wordt dieper) of een andere afscherming.
- **Vloeistof bij de elektronica:** een scheidingswand of druiprand boven het vak, of zo laten met de procedure "Na morsen".
- **Blootstellingsmeting (L4):** verplicht vóór gebruik met klanten (advies); wie, wanneer.
- **Dagstand:** pas na L1, met de C225 en het nagelfilter.
- **Klauwen:** een halve slag blijft voorlopig; kiezen tussen een vaste aanslag (de naaf loopt tegen een kraag) en
  een klauw in PA-CF.
- **Werkhoogte afdwingen:** een lage polssteun of zijschotjes naast het rooster, na W1.
- **Massief blad** (multiplex 30 mm, eerste keuze voor een salon) in plaats van LAGKAPTEN met latten; anders eerst B2.
- **Materiaal in de druppelzone:** PETG, PA12-CF of PET-CF voor bovenframe, klikkader, cassette en instroomplaat, na de acetonproef in M3.
- **Ledstrip:** het type (WS2811 24 V is een aanname) en de leverancier.
- **Radiomodules (RED):** ESP32-C3 SuperMini en VIEWE-knop houden, vervangen of laten beoordelen (`Risicoanalyse-en-CE.md`, hoofdstuk 2).
- **Echte print (PCB)** in plaats van de gaatjesprint.
- ~~C++-compiler~~: geïnstalleerd (WinLibs GCC 16.2, 2026-11-07); de firmwaretests slagen (stand 7.2).
