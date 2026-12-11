# Eisen afzuiging versie 8 (2026-12-10)

Vraag van Ian: nieuwe Bambu Lab-printer (bed 300 x 300), afzuiging groter maken, luchtafzuiging verbeteren, RGB-leds
langs de binnenkant.

## Keuzes van Ian (2026-12-10)
| Punt | Keuze |
|---|---|
| Maat rooster | tot 300 x 300 |
| Ventilator | meer zuigkracht én stiller werken |
| Leds | RGB, langs de binnenkant, bediend via de draaiknop (kleur, helderheid, effect) |
| Meldingen leds | filter vol: kort rood knipperen; kleur volgt de zuigstand |
| Behuizing (2e vraag) | alles in één doos: de voeding zit mee in de afzuiging, geen aparte box meer |
| Filter (2e vraag) | dun accordeonfilter: een vervangfilter van een nagelafzuiger, gangbaar type (ik kies) |
| Cassette | het filter zit in een cassette die je van boven uitneemt |
| Voeding | gekeurde adapter ingebouwd; het netsnoer gaat rechtstreeks in de module |
| Leds rond cassette (4e vraag) | ledstrip rondom de filtercassette, met een kapje erover; cassette blijft los uit te halen |
| Klauwen (4e vraag) | zo compact en efficiënt mogelijk, deftig en goed werkend |
| Bovenplaat (4e vraag) | geen rondjes/gaten: de plaat ligt op magneten |
| Ventilatie en hoogte (5e vraag) | meer ventilatie langs de zijkanten; de module minder hoog |
| Vorm (3e vraag) | geen ronde kuip in het midden: de bak even breed als het bovenste stuk, alles één geheel |

## Wat blijft (eerdere keuzes)
- PETG, printen zonder support; van boven alleen RVS (rooster met LB-monogram, frame-rand 2,5 mm).
- Module zakt van boven in een gefreesde uitsparing, 4 klauwen met rubber, blad 10 tot 50 mm.
- Filter langs boven uitneembaar; het filter beschermt de ventilator.
- 230 V alleen in de gekeurde adapter; knop VIEWE 1,5" in het blad.
- Geen schermpje op de module, geen afvoer naar buiten.

## Uitwerking (mijn keuzes binnen de beslisruimte)
- **Buitenmaat 296 x 296** (frame en RVS-plaat): het grootste vierkant dat met marge in één stuk op het bed van 300 past.
  Het bovenframe wordt weer één print (geen 4 latten meer).
- **Ventilator San Ace C225 9TS48P0H001** (Ø225 x 99, 48 V, 99,8 W, 2900 min-1, 1362 m³/h vrij, 590 Pa, 70,5 dB(A) vol;
  0 % PWM = stil). Dezelfde zuigkracht als nu haalt hij op ongeveer de helft van zijn toerental (ongeveer 15 dB stiller);
  op de dagstand zuigt hij meer dan nu en is hij toch stiller. Gevolg: 48 V-voeding en onderdelen voor 48 V.
- **Filter: vierkant vervangfilter van een nagelafzuiger, 175 x 175 x 10** (wit geplooid vlies, de meest verkochte
  maat; los en in pakjes te koop). Het ligt in een **filtercassette** (PETG, 214 x 220 x 12; 8.1, was 200 x 220) op een bodemrooster, met
  twee grepen vooraan en achteraan. Rooster eraf (magneten), cassette eruit, filter wisselen, terugleggen. De cassette
  ligt op de foamband en de geleiderand met de afdichtlip houdt ze rondom dicht: de lucht gaat alleen door het filter.
- **Leds:** adresseerbare 24 V-strip, 10 mm breed (WS2811-familie, aanname tot de keuze vastligt), plat met de leds naar
  boven in een goot rondom de filtercassette, met een melkwitte kap van 2,5 mm erover (8 mm boven de leds: egaal licht).
  De cassette (8.1: 214 x 220, groter op vraag van Ian; het kanaal voor de leds is nu 12 mm) zit binnen de geleiderand en gaat er los tussenuit.
- **Klauwen:** dezelfde werking (M5 van boven, klauw zwaait uit en trekt omhoog), maar de 4 torens zitten nu in de
  hoeken van de bak: geen losse blokken meer midden langs de zijwanden, meer plaats voor cassette en leds.
- **Minder hoog:** de ruimte onder het filter 10 mm (was 19), het vingerrooster tot 10 mm boven de waaier (EN ISO
  13857 tabel 4, spleten 5,6 mm), bussen onder de motor 6 mm (was 8): de module hangt 11 mm minder diep (bodem 143,5
  onder het bladoppervlak). Zijventilatie: links en rechts 25 sleuven 4 x 50 onder het blad en de klauwen.
- **RVS-plaat zonder persbouten:** RVS 430 is magnetisch, de plaat ligt los op de 4 magneten van het frame. Van boven
  geen rondjes meer.
  Gevoed uit de 48 V via een kleine regelaar; data van de ESP32-C3 op de print in het vak.
- **Eén rechte bak (284 x 284):** de wanden van de romp lopen recht door tot een vlakke bodemplaat (284 x 284 x 4,
  6 x M3). Op de plaat staat de ventilator star op de naaf met ribben; de lucht gaat eruit langs ringsleuven onder de
  waaier en sleuven rondom de ventilator. De ronde kuip, haar oren en de kuipdichting vervallen.
- **Alles in één doos:** de ventilator staat 18 mm naar voren; achter de ventilator, onder de instroomplaat, zit een vak met
  de netadapter **Mean Well GST120A48-P1M** (167 x 67 x 35, 48 V 2,5 A, C14-inlaat) rechtop tegen de achterwand en de
  besturingsprint ernaast. Rechts in de zijwand het gat voor het netsnoer (C13), links de USB-C naar de knop en de
  schakelaar. Geen M8/M12-kabel en geen box meer.

## Gevolgen (eerlijk)
- De ventilator is 30 mm hoger: de kuip hangt dieper onder het blad (knieruimte opnieuw nameten).
- Een groter gat in het bestaande blad: de oude uitsparing (212) wordt groter gefreesd (286 x 286). De uitsparing voor de
  oude voedingsbox en de sleuf onderaan het blad blijven over (niet meer nodig).
- Het filteroppervlak van één nagelfilter (175 x 175) is kleiner dan dat van een autofilter: het filter is dun en vangt
  vooral stof; bij hoge stand stijgt de drukval. Het rekenblad (ronde 2) toont hoeveel; bij te veel drukval kan de
  cassette later voor twee filters naast elkaar (dan 300 breed, past niet in deze romp).
- Meerprijs vooral door de ventilator en de 48 V-adapter.

## 8.1: minder hoog (Ian, 2026-12-11)
- Optie 1: de motor (Ø104) staat in een kom van 1 mm in een **vlakke bodemplaat** (4 mm, gelijk met de onderkant
  van de wanden: niets steekt uit), M4 x 8 verzonken van onderen. Bovenop de plaat een ring rond de motor (de kap,
  Ø111), 7 ribben en een holle rib met een kabelgoot (8 x 3) naar het vak, tot 3 mm onder de waaier.
- Optie 2: cassette, ledgoot, instroomplaat en ventilator 4 mm hoger: de cassette ligt 4 mm onder de RVS-plaat, de
  verdeelruimte onder het filter blijft 10 mm.
- **Module 132,5 mm onder het bladoppervlak (was 143,5)**: bij een blad van 34 mm 98,5 mm onder de onderkant;
  met de rand van het frame 135 mm in totaal. De bodem is helemaal vlak.
- Zijventilatie: sleuven 4 x 46 (was 50), boven de bussen van de bodemplaat.
- **Klauwen compacter** (Ian: "steuntjes compacter"): M4 x 70 verzonken en een M4-moer (was M5), klauw 7 breed
  (was 8), arm 16 (was 18), naaf Ø11 (was 13), rubber 5,5 x 7 x 3 (was 7,5 x 8 x 4). Het venster in de zijwand is
  23 x 11 (was 26 x 12), de sleuf 8,5 breed (was 9); de torens binnen worden 3 mm korter. De klauw blijft 6 mm dik:
  de buigspanning blijft gelijk (kortere arm). Het rubber grijpt 3,8 mm voorbij de uitsparing (was 7); de as staat op 131,8 (was 133): de punt van de arm blijft binnen het frame en de verzinking ligt helemaal onder het klikkader.
- **Van boven geen schroeven** (Ian: de rand van het rooster toch klein, een kader dat na het vastzetten over de
  vijzen klikt): het frame heeft geen lippen meer, de kop van de M4 zit 2 mm verzonken in de bovenkant van de toren.
  Een **klikkader** (wit PETG) is een schuine rand (Ian: 'vanaf achter de ledstrip een afschuinende rand tot net onder
  de bovenplaat en de rand van de box'): van de buitenrand van de ledstrip (0,6 dik) loopt hij op tot 2,45 (net onder de
  RVS-plaat) aan de opening van het frame. Hij klikt met 4 losse klikpennen (plat geprint, 2,6 dik, gespleten schacht Ø3,
  nok 3,5; met MMA in een vakje onder het kader) in sleufjes 3,1 x 2,9 met een kamer 4,2 x 2,9 in de torens. Het kader zelf print
  met de vlakke onderkant op het bed, zonder support. Het rooster houdt zijn rand van 11 mm (open oppervlak 50 %).
- **Magneten ingeprint** (Ian): elke magneet zit in een gesloten kamer Ø8,2 in het bovenframe (van 0,4 tot 2,0 boven
  het bed). De printer pauzeert op Z 2,0 (M600 of pauze in de slicer), de magneten gaan erin met dezelfde pool naar
  boven, en de laatste 0,5 mm print eroverheen. Geen lijm meer voor de magneten.
- **Cassette groter** (Ian: de witte rand dichter naar buiten): 214 x 220 (was 200 x 220); het kanaal van de
  ledgoot 12 mm (was 16,5, de strip van 10 mm met 1 mm speling) en de torens 1,5 mm smaller. De witte rand van de
  ledkap ligt nu van de cassette tot vlak onder de dichte rand van het rooster.

