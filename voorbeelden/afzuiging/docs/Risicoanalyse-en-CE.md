# Afzuiging: risicoanalyse en CE

Revisie: versie 8.1 (2026-12-11), zie `revisie.mjs`. Eerste versie 7.2 op advies van Fable 5.2 (punt 4), in 7.4 aangevuld
op advies van Fable 5.2 v1 (`docs/Advies-Fable-5.2-v1.md`, P2-12, P2-13 en P2-14), in 8.1 bijgewerkt voor het nieuwe
ontwerp (één bak met de 48 V-adapter erin, ventilator San Ace C225, nagelfilter in een cassette, ledstrip, klikkader).
Dit document zet op een rij welke regels gelden, wat de grenzen van de machine zijn, welke risico's er zijn en hoe het
ontwerp ze aanpakt, en wat nog **ontbreekt** of **na te gaan** is. Het is geen keuring en geen juridisch advies: de
vrijgave vraagt een deskundige (elektricien voor E2, arbeidshygiënist of preventieadviseur voor L4) en, voor de
CE-vragen, iemand die de richtlijnen kent. Bronnen staan bij elke bewering; wat niet gevonden werd, staat er eerlijk
als "niet gevonden".

## 1. Wat is het, juridisch?

- **Een machine.** Een afzuiging met een ventilator is een samenstel met een aangedreven bewegend deel (de waaier).
  Richtlijn 2006/42/EG (Machinerichtlijn), art. 1(2)(k), sluit alleen bepaalde elektrische producten onder de
  laagspanningsrichtlijn uit (huishoudelijke toestellen, audio/video, IT, gewone kantoormachines, laagspanningsschakelmateriaal,
  elektromotoren); een afzuigtoestel voor een salon staat daar niet tussen. Bron: legislation.gov.uk, Directive 2006/42/EC,
  article 1. **Conclusie (geen letterlijke tekst uit de bron): de Machinerichtlijn is van toepassing.**
- **Machineverordening (EU) 2023/1230:** vervangt de Machinerichtlijn; van toepassing vanaf **20 januari 2027**
  (gecorrigeerde datum, corrigendum PB L 169 van 4-7-2023). Wordt de afzuiging na die datum in gebruik genomen, dan geldt
  de verordening. Bron: eur-lex.europa.eu (corrigendum) en de tekst van de verordening, art. 2(2)(p).
- **Eigen gebruik valt onder de plicht.** Artikel 2 i) van 2006/42/EG noemt als fabrikant ook wie een machine ontwerpt
  of bouwt "voor eigen gebruik"; de verordening 2023/1230 houdt dat aan. Wie de afzuiging bouwt en in de eigen zaak in
  gebruik neemt, is dus fabrikant en moet vóór de ingebruikname de conformiteitsbeoordeling doen: technisch dossier,
  EU-conformiteitsverklaring en CE-markering.
- **Laagspanningsrichtlijn 2014/35/EU (LVD):** geldt van 50 tot 1000 V AC en van 75 tot 1500 V DC (art. 1). De afzuiging
  zelf werkt sinds 8.0 op 48 V DC (ventilator) en 24 V en 5 V (leds, besturing): **buiten de LVD**. De netadapter (230 V)
  valt er wel onder en draagt zelf de CE-markering van Mean Well. Nieuw in 8.0: de adapter zit in de module zelf (in het
  vak achter de ventilator), het netsnoer gaat in de zijwand van de module. Bron: legislation.gov.uk, Directive
  2014/35/EU, article 1.
- **Radioapparatuur 2014/53/EU (RED):** de knop en de module zenden op 2,4 GHz (ESP-NOW): het geheel is radioapparatuur.
  De RED dekt ook de EMC- en veiligheidseisen van zo'n toestel (de EMC-richtlijn 2014/30/EU apart is dan niet nodig voor
  het radiodeel).
- **RoHS 2011/65/EU:** de afzuiging is elektrische en elektronische apparatuur; de RoHS-richtlijn hoort bij de
  CE-markering. Nodig: voor elk elektronisch onderdeel een RoHS-verklaring of een bewijs van de leverancier (voor de
  ESP32-C3 SuperMini, de VIEWE-knop en de ledstrip: **niet gevonden**).
- **AEEA/WEEE:** bij het afdanken gaat het toestel (elektronica, adapter, ventilator, ledstrip) naar het inzamelpunt voor
  elektrisch afval; het symbool hoort op het typeplaatje.
- **Wie is de fabrikant?** Wie het toestel bouwt en in gebruik neemt: Ian (de zaak). Er is nog geen naam of
  ondernemingsnummer ingevuld: **ontbreekt** op het typeplaatje.

## 2. De bouwstenen en hun papieren

| Onderdeel | Wat er is | Bron | Stand |
|---|---|---|---|
| Netadapter Mean Well GST120A48-P1M (48 V, 2,5 A, 120 W) | C14-inlaat met aarde (klasse I); de eigenschappen van de reeks (zwevende DC-uitgang, hiccup bij overlast, overspanningsbeveiliging, keuringen) **na te kijken in de datasheet van de GST120A**: wat hier eerder stond, kwam uit de datasheet van de GST90A | Mean Well, datasheet GST120A (bij het dossier te leggen) | **datasheet en DoC nog op te vragen** |
| Ventilator San Ace C225 9TS48P0H001 | catalogusgegevens: Ø225 x 99, 48 V, 99,8 W, 2900 min-1, 1362 m³/h vrij, 590 Pa, 70,5 dB(A) vol; 0 % PWM = stil | Sanyo Denki, catalogus 9TS-type | curve, gewicht, schroefdiepte van de motor en het gedrag bij een open stuurdraad nog na te kijken in de catalogus; een DoC als onderdeel is niet nodig (geen machine op zich), wel bewaren |
| ESP32-C3 SuperMini (op de print in het vak) | generiek bordje met de kale ESP32-C3-chip en een printantenne | — | **CE-/RED-verklaring: niet gevonden.** Espressif geeft CE-certificaten voor modules (ESP32-C3-MINI-1, -MINI-1U, -WROOM-02, -WROOM-02U) en een EU-DoC voor eigen modules en ontwikkelborden, niet voor de chip op een bordje van derden (espressif.com/en/certificates) |
| VIEWE-knop UEDX46460015-MD50E | specificatie (maattekening, pinnen) | spotpear.com (SPEC V1.1) | **CE-/RED-verklaring: niet gevonden** |
| Ledstrip WS2811, 24 V (-E1) | aanname tot de keuze vastligt (EISEN-v8) | — | **type en verklaringen nog niet gekozen** |
| Pololu D42V55F5 en D42V55F24, Sensirion SDP810, C&K D502, Bel Fuse 0697W, IRF5210, 74AHCT125 | datasheets | fabrikanten | aanwezig (onderdelen, geen eigen CE nodig; RoHS-verklaringen bij het dossier leggen) |

**Wat te doen met de ontbrekende verklaringen (keuze voor Ian, nog niet beslist):** (a) de ESP32-C3 SuperMini vervangen
door een bordje met een gecertificeerde module (bv. een ontwikkelbord van Espressif met ESP32-C3-MINI-1, waarvoor een EU-DoC
bestaat); de print in het vak (`M.vak.print`, schema blad 11) moet dan mee; (b) de VIEWE-knop vragen om een EU-DoC (RED),
of een andere knop met DoC kiezen; (c) beide laten zoals ze zijn en het radiodeel laten beoordelen. Tot dan staat in het
technisch dossier: "RED-conformiteit van de radiomodules niet aangetoond".

## 3. Risicoanalyse (werkwijze EN ISO 12100: grenzen, gevaar, situatie, maatregel, rest, controle)

### 3.1 Grenzen van de machine (EN ISO 12100, 5.3)

- **Bedoeld gebruik:** nagelstof afzuigen bij de bron tijdens manicure en pedicure aan het eigen bureau van de salon
  (LAGKAPTEN 1400 x 600 op twee ALEX-kasten, of een massief blad), met een nagelfrees, vijl of polijstblok ongeveer
  5 cm boven het rooster. Binnen, droog, 10 tot 30 °C. Bediening met de knop; filterwissel en reinigen volgens
  `onderhoud.mjs`. Duur: een werkdag, tot 4 uur aan een stuk (daarna gaat hij vanzelf uit).
- **Voorzienbaar misbruik:** zonder filter, zonder cassette of zonder RVS-plaat laten draaien; vingers, borstels of
  vijlen door het rooster; vloeistof (aceton, nagellakremover, monomeer, ontsmettingsmiddel) op het rooster morsen of het
  rooster ermee reinigen; de stand lager zetten dan de laagste beschermende stand voor minder geluid; het filter reinigen
  en hergebruiken in plaats van vervangen; een ander of naamloos filter; spullen of een tas onder het blad tegen de
  module; op het blad zitten of staan; het bureau verschuiven met de module erin; werken met de hand hoger dan 5 cm;
  brandend of heet gereedschap boven het rooster; het klikkader eraf wrikken en aan de schroeven draaien.
- **Gebruikers en andere personen:** de medewerker (geïnstrueerd, ook wie het filter vervangt), de klant (niet
  geïnstrueerd, zit aan de achterkant met de knieën onder het blad), en **kinderen** die met een klant meekomen
  (vanaf 3 jaar, op ooghoogte van het rooster en op kniehoogte van de module). Daarom zou EN ISO 13857 **tabel 5**
  (personen vanaf 3 jaar) gelden. **Open punt (8.0):** het vingerrooster van 8.x reikt tot 10 mm boven de waaier: dat
  volgt tabel 4 (vanaf 14 jaar), niet tabel 5 (rij 1 en 20). Wie het toestel bouwt en onderhoudt (Ian of een technicus)
  is een aparte gebruiker.
- **Ruimte:** de module zit midden in het blad, met de netadapter en de print in een vak achteraan in de module (aan de
  klantzijde); het netsnoer gaat in de rechterzijwand, de USB-C naar de knop en de schakelaar -Q4 zitten in de
  linkerzijwand, onder het blad. De knop rechts vooraan. Onder het blad: knieën van twee personen in een opening van
  680 mm; de module hangt met een vlakke bodem 132,5 mm onder het bladoppervlak (bij een blad van 734 mm hoog: 601,5 mm
  boven de vloer).
- **Tijd:** het filter is een verbruiksdeel (melding van de firmware); lip en foamband jaarlijks nakijken; de geprinte
  delen verouderen door warmte (de adapter in de bak) en door aceton (druppelzone).
- **Levensfasen:**
  1. *Transport en opslag:* de module verpakt met de RVS-plaat los, randen beschermd.
  2. *Montage en ingebruikname:* **frezen van het blad** (uitsparing 286 x 286; fijn hout- en MDF-stof: afzuiging op de
     frees, FFP2, gehoorbescherming; **terugslag** van de bovenfrees: de mal vastklemmen, in de juiste richting frezen, in
     meerdere gangen); eerst B2 (proefgat) en B1 (kartonproef); lijmen met MMA (methacrylaat: huidcontact en dampen
     vermijden, nitrilhandschoenen, ventileren); inzetmoeren inpersen met een soldeerbout (brandwonden); de print in het
     vak bouwen en de adapter aansluiten; de elektrische keuring E2.
  3. *Gebruik:* zie de tabel hieronder.
  4. *Onderhoud en reiniging:* filterwissel (stof, schimmelsporen), reinigen, de bodemplaat los voor de ventilator
     (tussenstekker), werk aan de adapter en de print in het vak (**netstekker eruit**: de schakelaar -Q4 schakelt alleen
     de regelaars, niet de 230 V).
  5. *Buiten gebruik stellen en afdanken:* netstekker eruit; het filter met stof dicht in een zak bij het restafval;
     elektronica, adapter, ledstrip en ventilator naar het inzamelpunt voor elektrisch afval (WEEE); RVS en hout apart;
     de geprinte delen bij het restafval (PETG wordt zelden ingezameld).

### 3.2 Gevaren en maatregelen

Ernst (E): 1 licht, 2 matig, 3 ernstig of blijvend. Kans (K): 1 zelden, 2 soms, 3 vaak. Risico = E x K vóór en na de
maatregelen.

| # | Gevaar | Situatie | Vóór | Maatregelen (ontwerp, firmware, handleiding) | Na | Controle |
|---|---|---|---|---|---|---|
| 1 | snijden, stoten aan de waaier | vinger (ook van een kind) door het rooster en de cassette in het oog | 3 x 2 | vast vingerrooster in de losse instroomtuit: 20 ribben 1,6 mm op steek 7,2 (spleet 5,6, geprint hoogstens 5,9), dwarsrib en ringen r 24, 44 en 64; de ribben reiken tot 10 mm boven de waaier. EN ISO 13857 tabel 4 (vanaf 14 jaar) vraagt voor een sleuf van 4 tot 6 mm 10 mm: voldoet, zonder marge. Tabel 5 (vanaf 3 jaar) vraagt 20 mm (AANNAME, na te kijken in de normtekst): **voldoet niet**. De plaat, de cassette en het filter tellen niet als afscherming | 3 x 1 (volwassenen); kinderen: **open** | rekenblad 6b, M2 (speling), W1 (testvinger); **keuze voor Ian**: hogere ribben (de module wordt dieper) of een andere afscherming |
| 2 | idem | plaat en cassette eruit terwijl de waaier draait (service, nieuwsgierigheid) | 3 x 2 | idem; zonder filter stopt de ventilator na 3 s op elke stand (firmware; de grenzen zijn nog die van 7.x, zie rij 30); procedure: eerst knop uit en schakelaar uit, 10 s wachten | 3 x 1 | F1, onderhoud.mjs |
| 3 | idem; breuk van de afscherming | hand, knie of voet onder het blad aan de sleuven van de bodemplaat of de zijwanden; een stoot breekt een steg | 3 x 1 | ringsleuven en uitlaatsleuven in de bodemplaat en de zijsleuven 4 x 46 zijn 4 mm breed; van de buitenkant van de bodemplaat tot de waaier is het 11,6 mm (de ribben en de kap tot 3 mm onder de waaier), van de zijwand ongeveer 29 mm (EN ISO 13857 tabel 4: 2 mm nodig voor e ≤ 4; tabel 5 na te kijken) | 2 x 1 | rekenblad 6b, W1 (testvinger, stootproef 2 J, IK07, EN 62262 op de bodemplaat: geen breuk) |
| 4 | onverwacht starten | stroomterugkeer, herstart van de besturing, watchdog | 2 x 2 | na elke start UIT tot een nieuwe handeling (startId, getest); -Q2 open zonder besturing | 2 x 1 | F1, waarheidstabel |
| 5 | ventilator op vol toerental zonder vraag | PWM-draad los of gebroken (bij de C175 gaf een open stuurdraad 100 %; voor de C225 na te kijken in de catalogus) | 1 x 1 | bewaking "toerental wijkt af"; UIT op de knop of de schakelaar maakt hem spanningsloos (-Q2, -Q4); de aders lopen binnen de bak in een kabelgoot in de bodemplaat (rij 25) | 1 x 1 | F1 |
| 6 | elektrische schok | 230 V aan de C14-inlaat van de adapter, in de module | 3 x 1 | 230 V alleen in de gekeurde adapter (klasse I, geaard netsnoer); geen eigen 230 V-bedrading; C13 met IEC-lock door een gat in de rechterzijwand; de adapter is alleen bereikbaar na het uitbouwen van de module en het afnemen van de bodemplaat (6 x M3) | 3 x 1 | E2 |
| 7 | brand, oververhitting van de elektronica | kortsluiting of overlast na de adapter | 3 x 1 | adapter met eigen begrenzing (datablad GST120A: overlast 105 tot 160 %, hiccup), zekering -F1 (T 3,15 A, 72 V DC), regelaars met stroombegrenzing; de firmware houdt het totaal onder 110 W (schema blad 3); geen vonken: borstelloze motor. De warmte in het vak: rekenblad hoofdstuk 5 (ongunstig model binnen de grenzen op de gewone standen; het oppervlak van de adapter tegen PETG is een open punt) | 3 x 1 | E1, E2 |
| 8 | beschadiging van de print, warmte | DC-kabel verkeerd om op -X1 | 2 x 2 | -R13 (SB5100) geleidt bij ompoling; de adapter gaat in zijn begrenzing (we beweren niet dat de zekering dan smelt); + en − nameten in de handleiding | 1 x 1 | E2 (labvoeding) |
| 9 | inademen van fijn stof | het filter laat fijn stof door; de lucht gaat terug in de salon (geen afvoer, keuze Ian) | 2 x 3 | vangst bij de bron op 5 cm met 1,0 m/s (eis; het rekenblad rekent dit voor 8.x, L2 meet); filter in een cassette met lip; ventilatie van de salon; FFP2 bij het vervangen | 2 x 2 | L2 (deeltjesteller op ademhoogte), L3 (PM2,5), **L4 verplicht** |
| 10 | inademen van dampen (aceton, monomeer) | het filter vangt geen dampen | 2 x 3 | aparte ventilatie; een koolfilter in de maat 175 x 175 is niet gezocht en niet doorgerekend | 2 x 2 | L4 |
| 11 | brand of explosie van dampen | acetondamp in de luchtweg | 3 x 1 | lage concentratie bij de bron (verdunning door het debiet); de motor is borstelloos (geen open vonk); geen open vlam boven het rooster (meetplan 2.6). **Anders dan in 7.x:** de adapter en de print zitten in dezelfde bak als de uitblaaslucht (na het filter), niet meer in een aparte box | 3 x 1 | **na te gaan** door de deskundige van L4 |
| 12 | lawaai | lange werkdag naast de afzuiging | 2 x 3 | C225 volgens de catalogus 70,5 dB(A) op vol toerental; op de dagstand draait hij lager (model: rekenblad 3d); de ventilator star op de bodemplaat (de motor in een kom); instroomtuit en 4 mm speling tegen tonen; de gemeten waarde in de handleiding (bijlage I, 1.7.4.2 u) | 2 x 2 | G1 (tertsbanden, oploop met versnellingsmeter) |
| 13 | knelpunt, stoten, ergonomie | knieën van medewerker en klant tegen de module: vlakke bodem 284 x 284 op 601,5 mm boven de vloer, van 158 tot 442 mm van de voorrand | 2 x 2 | geen uitsteeksels onder de bodem (8.1: alles vlak); hoeken R6; kartonnen proefmodel vóór het frezen; een vast bureau vraagt ongeveer 620 mm vrije hoogte (AANNAME EN 527-1, na te kijken): de module zit daar onder | 1 x 1 (na B1) | B1, W1 |
| 14 | aantasting door aceton | morsen op het rooster | 2 x 2 | RVS boven, lip in siliconen; procedure "Na morsen" met afkeurgrenzen; PA12-CF of PET-CF overwogen voor bovenframe, klikkader, cassette en instroomplaat; de leddiffuser blijft PETG | 2 x 1 | M3 (acetonproef) |
| 15 | vallen van de module | klauwen of schroeven los in de honingraat; blad schuift van de kasten | 2 x 1 | latten tussen de huiden rond de uitsparing van 286; klauwen M4 met rubber (kracht na een halve slag: rekenblad 6, 8.1); blad met 4 schroeven aan de ALEX-kasten; eerst B2 (proefgat). De module is zwaarder dan in 7.x (adapter en grotere ventilator erin): massa **nog niet vastgelegd** | 2 x 1 | B2, M1 |
| 16 | onbedoeld blijven draaien | radio weg, vergeten uit te zetten | 1 x 2 | stop na 10 min zonder knop en na 4 uur zonder bediening (getest) | 1 x 1 | F1 |
| 17 | misbruik van de radio | een vreemde knop neemt de afzuiging over | 1 x 1 | koppelen alleen na de handeling aan de module (60 s), sleutel via X25519, volgnummers; een actieve aanvaller in die 60 s is niet uitgesloten | 1 x 1 | F1 |
| 18 | brand van de geprinte behuizing | PETG is niet vlamdovend; in de bak zitten de adapter, de print en de motor; nagelstof (acrylaat, gel) in het filter en fijn stof dat erdoor gaat is brandbaar | 3 x 1 | adapter met begrenzing (datasheet), zekering -F1, borstelloze motor (blokkeerbeveiliging na te kijken in de catalogus); stof niet laten ophopen: filter op tijd vervangen, de bak jaarlijks reinigen; geen open vlam boven het rooster. **Rest:** de geprinte delen houden een brand niet tegen; een vlamdovend materiaal (UL94 V-0) is niet gekozen; de adapter staat in de uitblaaslucht, waar fijn stof op kan neerslaan | 3 x 1 | E1, O1; **na te gaan** door de deskundige of de verzekeraar |
| 19 | sensibilisatie (allergie) door (meth)acrylaatstof en schimmelsporen | nagelstof van gel en acryl bevat (meth)acrylaten, en nagelstof kan schimmelsporen bevatten (ook in een gebruikt filter); een allergie is blijvend | 3 x 2 | vangst bij de bron (rij 9); filter dicht in een zak vervangen, niet uitkloppen; nitrilhandschoenen en FFP2 bij de wissel; huidcontact met stof vermijden | 3 x 1 (doel; L2 en L4 beslissen) | L2, L4, O1 |
| 20 | kinderen | een kind steekt vingers of voorwerpen in het rooster of de sleuven onder het blad, kruipt onder het bureau, trekt aan kabels | 3 x 2 | vingerrooster volgens tabel 4 (rij 1: **voor kinderen open**); sleuven 4 mm en stootproef (rij 3); kabels kort en geborgd (rij 25); handleiding: kinderen niet zonder toezicht bij het bureau | 3 x 2 (tot rij 1 beslist is) | W1 |
| 21 | snijden aan de rand van de plaat | handen en polsen liggen op de RVS-plaat; een laserrand heeft een braam | 2 x 2 | alle randen braamvrij (ISO 13715), bovenzijde gebroken 0,2 tot 0,5 mm, braamzijde onder (tekening en bestelling); de plaat ligt los op de magneten (geen persbouten): W1 duwt zijwaarts | 1 x 1 | W1 (hand en pols over de rand), ontvangstcontrole |
| 22 | haken van nagels en sieraden | lange (kunst)nagels, ringen of armbanden in de sleuven van de plaat; een nagel breekt of scheurt | 2 x 2 | handleiding: ringen en armbanden af; in W1 proberen, en sleuven dwars op de vingerrichting vermijden als ze haken | 1 x 2 | W1 |
| 23 | bezwijken van het blad | LAGKAPTEN (honingraat, huishoudelijk gebruik volgens IKEA) verzwakt door de uitsparing van 286 x 286 (157 mm blad voor en achter); leunen, zitten op het blad | 2 x 2 | latten tussen de huiden; doorbuigberekening 6d; eerst B2 (proefgat); multiplex 30 mm als eerste keuze voor een salon; handleiding: niet op het blad zitten | 2 x 1 | B2, M1 (doorbuiging) |
| 24 | heet oppervlak van de adapter | werk aan de adapter na lang gebruik; warme wanden van de bak rond het vak | 2 x 1 | de adapter is alleen bereikbaar na het uitbouwen van de module en het afnemen van de bodemplaat; handleiding: stekker eruit en laten afkoelen | 1 x 1 | E1 (thermokoppel op de adapter en de wand van de bak) |
| 25 | losgetrokken kabels en aders | een knie of tas trekt aan het netsnoer (rechterzijwand) of de USB-C-kabel naar de knop (linkerzijwand); een gebroken PWM-ader | 2 x 2 | de aders van de ventilator lopen binnen de bak in de kabelgoot van de bodemplaat naar het vak, met een tussenstekker Molex Micro-Fit 3.0 en trekontlasting; netsnoer C13 met IEC-lock; de USB-C-kabel naar de knop loopt vrij onder het blad (geen sleuf meer): vastzetten met clips | 1 x 1 | M2, O1, F1, W1 |
| 26 | tocht en opgewerveld stof | de uitblaas gaat langs de ringsleuven en uitlaatsleuven van de bodemplaat naar onder (op de knieën en naar de vloer) en langs de zijsleuven opzij | 1 x 2 | zijsleuven links en rechts (naar de ladekasten); als het tocht of stof opwervelt: sleuven van de bodemplaat deels dichtzetten en het rekenblad opnieuw | 1 x 1 | W1 (hand op kniehoogte, rookproef) |
| 27 | struikelen, netstekker los | netsnoer onder het bureau; C13-stekker valt uit de adapter | 1 x 2 | netsnoer in een kabelgoot langs de zijwand van een ALEX-kast (het bureau heeft geen poten); C13 met IEC-lock | 1 x 1 | W1, E2 |
| 28 | stof, terugslag, lawaai bij de montage | frezen van de uitsparing van 286 x 286 in het blad met een bovenfrees | 2 x 2 | MDF-freesmal (400 x 400) vastgeklemd, kopieerring, in meerdere gangen; afzuiging op de frees, FFP2, gehoor- en oogbescherming (bouwbeschrijving) | 2 x 1 | B2 vooraf |
| 29 | vloeistof bij de elektronica (8.0) | gemorste vloeistof gaat voorbij het filter en valt door het vingerrooster op de waaier; de waaier slingert ze in de bak, waar ook de adapter (230 V aan de C14) en de print zitten | 3 x 1 | het filter houdt een fles van 15 ml vast (AANNAME, rekenblad 7, voor het nagelfilter van 10 mm nog na te rekenen); procedure "Na morsen": meteen de **netstekker** eruit, niet alleen de schakelaar; een scheidingswand of druiprand boven het vak is **niet getekend** (keuze voor Ian) | 3 x 1 (open) | O1 (morsen met water), E2 |
| 30 | firmware past niet bij de hardware (8.0) | de firmware is van 7.x (C175, 24 V, geen leds): grenzen van de drukmeting, toerental en tacho van de C225 en de ledsturing zijn nog niet bijgewerkt | 2 x 2 | geen gebruik vóór de firmware voor 8.x klaar is en F1 slaagt | 2 x 1 | F1 |
| 31 | licht van de leds (8.0) | de ledstrip onder een melkwitte kap, ongeveer 8 mm boven de leds; kijken in het rooster | 1 x 1 | diffuser in melkwit PETG; helderheid via de knop; foto-biologische veiligheid (EN 62471) van de gekozen strip **na te gaan** | 1 x 1 | W1 |

**Waarom er geen noodstop is (bijlage I, 1.2.4.3).** Die bepaling vraagt een noodstop, behalve als die het risico niet
verkleint, omdat hij de stoptijd niet verkort of geen bijzondere maatregel mogelijk maakt. Hier: de waaier is in
bedrijf afgeschermd (rijen 1 tot 3) en niet bereikbaar; de ventilator heeft geen rem, dus een noodstop zou hem even lang
laten uitlopen (ongeveer 10 s, voor de C225 nog te meten in F1) als de knop (UIT) of de schakelaar -Q4; er is geen ander
bewegend deel. Een noodstop voegt daarom niets toe. De knop UIT is altijd binnen bereik van de medewerker; de schakelaar
-Q4 zit in de linkerzijwand van de module, onder het blad (bereikbaarheid: W1). Dit is een motivering, geen oordeel van
een keuringsinstantie.

Resterende risico's die in de handleiding staan: de ventilator draait nog uit; fijn stof en dampen gaan terug in de
salon; een kleine kier langs de cassette of langs het filter in de cassette ziet de drukmeter niet; aceton tast het
PETG aan; de geprinte delen zijn niet vlamdovend; het geluid (de gemeten waarde uit G1); kinderen niet zonder toezicht
bij het bureau; na morsen de netstekker eruit.

## 4. Typeplaatje

![Typeplaatje](typeplaatje.png)

(Bron: `docs/typeplaatje.svg`, gemaakt uit `revisie.mjs`.)

Op een zelfklevend label (bv. polyester, **90 x 45 mm**) op de module. Er is geen box meer; de plaats is de onderkant van
de bodemplaat of de rechterzijwand naast het netsnoer (AANNAME, vast te leggen bij het typeplaatje). De velden volgen
bijlage I, 1.7.3 van de Machinerichtlijn (naam en adres van de fabrikant, aanduiding, type, serie, bouwjaar) en de
elektrische gegevens (230 V AC, 50 Hz, de netstroom, 48 V DC, de adapter van 120 W), met het WEEE-symbool en "lees de
handleiding". **Ontbreekt:** de naam en het adres van de zaak. **De CE-markering pas aanbrengen** als de
conformiteitsbeoordeling (technisch dossier, risicoanalyse, metingen, verklaring) rond is; tot dan "PROTOTYPE".

## 5. Verzekering en preventie

- **Verzekering:** meld de verzekeraar van de salon (brand en burgerlijke aansprakelijkheid uitbating) dat er een zelfgebouwd
  elektrisch toestel in het bureau zit, met de keuring E2 en dit dossier. **Na te gaan** bij de verzekeraar of dat
  gevolgen heeft voor de dekking (ook rij 18: geprinte behuizing die niet vlamdovend is, met de adapter erin).
- **Preventieadviseur:** met personeel moet de werkgever de risico's op het werk beoordelen (Belgische welzijnswet en de
  Codex over het welzijn op het werk); de externe dienst voor preventie en bescherming kan L4 doen of laten doen. Zonder
  personeel blijft L4 aanbevolen voor de eigen gezondheid en die van de klanten.
- **Keuring van de elektrische installatie** van de salon zelf (AREI) staat los van dit toestel, maar het stopcontact
  moet geaard zijn (klasse I).

## 6. Technisch dossier (wat er is en wat ontbreekt)

| Stuk | Waar |
|---|---|
| beschrijving, tekeningen, schema's | README, `tekeningen/`, `schema/`, `print/PRINTLIJST.md` (één revisie: `revisie.mjs`) |
| eisen en keuzes van versie 8 | `EISEN-v8.md` |
| berekeningen | `docs/Berekeningen.md` |
| risicoanalyse, grenzen van de machine | dit document |
| meet- en vrijgaveplan, meetverslagen | `docs/Vrijgave-en-meetplan.md` (verslagen: nog te maken) |
| **handleiding** met de inhoud van bijlage I, 1.7.4 (bedoeld gebruik en voorzienbaar misbruik, installatie, bediening, onderhoud, resterende risico's, geluidsemissie) | **ontbreekt.** De README is een bouwbeschrijving, geen handleiding voor de gebruiker; `onderhoud.mjs` levert al de onderhoudsstappen |
| **geluidsverklaring** (bijlage I, 1.7.4.2 u: de gemeten A-gewogen emissiewaarde op de werkplek, of "niet meer dan 70 dB(A)") | **ontbreekt** (na G1) |
| verklaringen van de onderdelen | Mean Well GST120A48: datasheet en DoC op te vragen; ESP32-C3 SuperMini en VIEWE: **RED-verklaring niet gevonden** (keuze voor Ian, hoofdstuk 2); ledstrip: nog niet gekozen |
| **RoHS** (2011/65/EU) | **ontbreekt**: verklaringen van de leveranciers verzamelen; voor de SuperMini, de VIEWE-knop en de ledstrip niet gevonden |
| EU-conformiteitsverklaring van het geheel (Machinerichtlijn of vanaf 20 januari 2027 verordening 2023/1230, RED, RoHS) | **ontbreekt** (pas na de vrijgave) |
