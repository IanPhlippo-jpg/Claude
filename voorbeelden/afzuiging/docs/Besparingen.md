# Afzuiging: goedkoper maken

Revisie: versie 8.1 (2026-12-11), zie `revisie.mjs`. De prijzen komen uit `tekeningen/prijslijst.csv` en de README
(december 2026): kopen € 783,44, lasersnijden € 99,00, filament € 80,00, vrijgave en gereedschap € 1075,00, eindtotaal
€ 2037,44. De besparingen hieronder zijn ongeveer.

Twee lijsten. Lijst 1 kan zonder de veiligheid te raken; elk punt heeft wel een nadeel. Lijst 2 is waar je **niet** op
bespaart: daar hangt de veiligheid van af. Prijzen incl. btw, ongeveer; nog niets is aangepast in het model.

## Lijst 1: veilig besparen

| # | Wat | Nu | Goedkoper | Besparing | Nadeel / voorwaarde |
|---|---|---|---|---|---|
| 1 | Ventilator San Ace C225 9TS48P0H001 (56 % van wat je koopt) | € 439 | offertes bij meer distributeurs (DigiKey Ierland vraagt € 363 excl. btw; RS, Farnell, een Sanyo-distributeur); of een andere radiale 48 V-ventilator **met** gegevensblad (curve, geluid), PWM, tacho en blokkeerbeveiliging | onbekend: eerst offertes | een ander type eerst narekenen (rekenblad, hoofdstuk 3) en de bodemplaat aanpassen; zonder gegevensblad niet doen (zie lijst 2) |
| 2 | Drukmeter SDP810 met slangetje en messingbuisje | € 49 | weglaten: "filter vol" bepalen uit het toerental van de ventilator; stilstand blijft bewaakt via de tacho | ± € 49 | **afgeraden:** dan vallen ook "filter ontbreekt of sluit niet af" en de vervangmelding per stand weg; alleen een trend uit het toerental |
| 3 | Regelaars 48 → 5 V en 48 → 24 V (Pololu D42V55F5 en D42V55F24) | € 64 | kleinere regelaars met stroombegrenzing en thermische beveiliging en een ingang tot minstens 60 V: de 5 V-zijde vraagt ongeveer 0,8 A (knop 0,45 A en -K1 0,34 A), de leds hoogstens 0,6 A bij 24 V (schema, blad 3) | mogelijk € 20–30 | eerst een type met datablad kiezen en het schema aanpassen; nooit een naamloze module zonder beveiliging (lijst 2) |
| 4 | Nagelfilter 175 x 175 x 10 (2 stuks) | € 12 | per 5 of 10 kopen | ± € 1–2 per filter | het formaat moet juist zijn (175 x 175 x 10), anders sluit de cassette niet af |
| 5 | USB-C-kabel met haakse stekkers | € 9 | gewone rechte USB-C-kabel | ± € 5 | steekt verder uit onder het blad |
| 6 | Knop VIEWE 1,5" AMOLED (ESP32-S3) | € 34 | draaiknop (encoder) met klein OLED-schermpje op een ESP32-C3 | ± € 20 | minder mooi (geen rond kleurenscherm, geen LB-logo in kleur); knophouder en firmware opnieuw |
| 7 | Leds (strip, regelaar -T4, buffer -K2, melkwitte kap) | ± € 65 | weglaten | ± € 65 | wens van Ian (kleur volgt de zuigstand, filtermelding rood); de goot blijft nodig als vulstuk |
| 8 | Laser: opstartkost en verzending | € 10 | rooster samen bestellen met ander lasersnijwerk (meerdere stuks) | ± € 5–10 per stuk | alleen bij meer stuks |
| 9 | MDF-freesmal (laser) | € 14 | zelf een stijve mal zagen (multiplex 12 mm, opening 291 x 291 R8,5, nauwkeurig op 0,2 mm) | € 14 | de nauwkeurigheid hangt dan van jou af |

Samen (3, 4, 5, 6, 8): ongeveer **€ 50 tot 70 minder** op wat je koopt (€ 783). Het meeste zit in de ventilator (1): vraag
eerst offertes.

**Versie 8.0 tegenover 7.4:** duurder door de ventilator (de C225 op 48 V tegen de C175 op 24 V), de 48 V-adapter
GST120A48-P1M (120 W) en twee regelaars, de leds en het grotere rooster (296 x 296). Er vervallen de voedingsbox met haar
deksel en klemmen, de M8-bus, -stekker en -kabel, de persbouten, de ronde kuip en de MDF-mal van de box: alles zit in één doos.

## Na te gaan

- **Echte print (PCB)** in plaats van de gaatjesprint: minder soldeerwerk en fouten, een paar euro per stuk bij een
  printfabrikant, maar een ontwerp in KiCad (niet gemaakt in 8.1) en een minimumbestelling.
- **Ventilator:** de prijs van de C225 schommelt het meest; vraag bij twee of drie distributeurs een offerte met levertijd.

## Lijst 2: hier niet op besparen (veiligheid)

| Wat | Waarom het blijft |
|---|---|
| Netadapter Mean Well GST120A48-P1M (€ 46) | Het enige deel met 230 V, ingebouwd in het vak van de module. Gekeurd, **klasse I** (C14-inlaat met aarde), met kortsluit-, overlast- en overspanningsbeveiliging. Of de DC-uitgang zwevend is, meet poort E2 ("min aan aarde?"). Een naamloze adapter kan isolatie- of brandproblemen hebben. |
| Netsnoer met randaarde en IEC-lock, aan/uit-schakelaar C&K D502 en zekering Bel 0697W 3,15 A traag (72 V DC) | Samen een twintigtal euro. De zekering heeft een DC-waarde boven 48 V op het datablad: een zekering met alleen een wisselspanningswaarde kan een gelijkstroomboog niet zeker onderbreken. Ze is de reserve achter de beveiliging van de adapter; niet weglaten of zwaarder kiezen. De schakelaar (-Q4) schakelt alleen EN van de regelaars. |
| Regelaars met beveiliging (-T3, -T4) | Een goedkope buck-module zonder beveiliging kan bij een defect 48 V op de USB naar de knop of op de ledstrip zetten (knop, strip en kabel kapot, kabel warm). |
| Ventilator zonder gegevensblad (AliExpress) | Onbekende blokkeerbeveiliging (een vastgelopen motor kan heet worden), onbekend debiet en geluid. |
| PETG voor de romp en de bodemplaat | De adapter zit nu in de module; PLA wordt zacht rond 55–60 °C. Rekenblad hoofdstuk 5 (8.1): de lucht in het vak tot ongeveer 54 °C op de dagstand (ongunstig model), het oppervlak van de adapter warmer: PLA kan dat niet; poort E1 meet het. |
| Draaddikte | 0,5 mm² voor 48 V, 24 V en M (de ventilator neemt tot 2,08 A), 0,25 mm² alleen voor de signalen; niet dunner. |
| Ompolingsdiode -R13, RC en klem op de tacho | -R13 beschermt de print als de ingekorte DC-kabel verkeerd om zit (de adapter gaat dan in hiccup); het RC-filter houdt stoorpulsen van de PWM uit de toerentalmeting (anders valse "toerental wijkt af"); de klem beschermt de ingang van de ESP32-C3 als er spanning op de tachodraad komt. |
| Magneten in het frame (€ 2) | Zonder schuift de RVS-plaat onder een arm weg en ligt de cassette open. |
| Toerentalbewaking (tacho) | Meldt een stilstaande, geblokkeerde of afgeremde ventilator (meer dan 3 % naast het doel); zonder geldig toerental geen filteroordeel. |
| MOSFET -Q2 en de elco -C2 (47 µF / 100 V) | -Q2 maakt de ventilator spanningsloos als de besturing wegvalt; -C2 vangt de inschakelpiek aan de regelaars op. |
| Afdichtlip (siliconenrubber, € 12) | Zonder lip kan er lucht met stof langs de cassette naar de ventilator en terug in de salon; de drukmeter ziet een kleine kier niet. |
| Filter en vingerrooster | Een ander merk nagelfilter in dezelfde maat mag (lijst 1, punt 4), maar nooit zonder filter: dan komt vijlsel in de ventilator of fijn stof terug in de salon. Het vingerrooster in de instroomtuit blijft altijd. |
