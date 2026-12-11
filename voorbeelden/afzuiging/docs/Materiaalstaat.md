# Afzuiging: materiaalstaat

Revisie: versie 8.1 (2026-12-11), zie `revisie.mjs`. Welk materiaal, waarom, tot waar het mag en waar de cijfers vandaan
komen. Wat hier niet uit een datablad komt, staat als **aanname** aangeduid; de duurproeven horen bij
`Vrijgave-en-meetplan.md`.

## Geprinte delen

Printbed: 300 x 300 mm (8.0, Bambu Lab). Het bovenframe is weer één print (296 x 296); er is geen voedingsbox en geen
ronde kuip meer: alles zit in één rechte bak. Welke bestanden, hoeveel en in welke stand: `print/PRINTLIJST.md`.

| Onderdeel | Materiaal | Printstand | Belasting |
|---|---|---|---|
| Romp (284 x 284 x 128,5) en bodemplaat (284 x 284, 4 dik, met motorkap en ribben) | PETG wit | `print/PRINTLIJST.md` | de bodemplaat draagt de ventilator San Ace C225 star (de motor in een kom, 4 x M4 x 8 van onderen) en hangt met 6 x M3 x 8 in messing inzetmoeren aan de wanden; in de bak zitten ook de netadapter en de print (warmte: poort E1, het rekenblad heeft voor het vak van 8.x nog geen warmteberekening) |
| Bovenframe (één print, 4 magneten ingeprint), instroomplaat, instroomtuit met vingerrooster | PETG wit; **PA12-CF of PET-CF overwogen** voor de delen in de druppelzone (zie "Chemisch") | `print/PRINTLIJST.md` | licht; aceton van boven (druppelzone) |
| Filtercassette (214 x 220 x 12), ledgoot | PETG wit | `print/PRINTLIJST.md` | licht; de cassette gaat bij elke filterwissel uit en in; aceton van boven (druppelzone) |
| Leddiffuser | PETG melkwit of transparant, 100 % vulling | de bovenkant op het bed | licht; ligt recht onder de rand van het rooster (druppelzone) |
| Klikkader en 4 klikpennen (8.1) | PETG wit; de pennen 100 % vulling, plat geprint (de lagen langs de armen) en met MMA in een vakje onder het kader gelijmd | `print/PRINTLIJST.md` | de pennen veren bij elk klikken; poort M2 klikt 10 keer |
| Klauwen (4 x) en knopklauwen (2 x, zwart) | PETG, 100 % vulling | het dak op het bed | de enige blijvend belaste delen (rekenblad, hoofdstuk 6: 8.1 met M4, klauw 7 x 6, arm 16). Open beslissing van Ian: een vaste aanslag of een klauw in PA-CF |
| Knophouder, knopdeksel | PETG zwart | de plaat op het bed | licht; wordt aangeraakt met handschoenen |

**Filament PETG:** Prusament PETG (Prusa Research, technisch datablad *PETG TechSheet*), of een PETG met een datablad dat
minstens dezelfde waarden haalt. Uit dat datablad (ISO 527-1, geprinte proefstaven):

| Eigenschap | Waarde | Gebruikt in |
|---|---|---|
| vloeigrens liggend / staand XY / over de lagen (Z) | 47 / 50 / 30 MPa | klauwberekening: 47 in de laag, 30 over de lagen |
| elasticiteitsmodulus | 1,5 GPa (Z 1,4 GPa) | |
| warmtevervormingstemperatuur (HDT, 0,45 MPa) | 68 °C | grens voor de lucht in de bak rond de adapter: 60 °C; de delen die de adapter raken (wanden, bodemplaat) meet poort E1 met een thermokoppel |
| kruip | **niet gepubliceerd** (ook niet voor Eastman Eastar/Spectar) | **aanname:** blijvende spanning ≤ 1/5 van de vloeigrens = 9,4 MPa |
| brandgedrag | niet vlamdovend (geen UL94 V-0 op het datablad) | risicoanalyse, rij 18 |

**PA12-CF en PET-CF:** nylon 12 of PET met korte koolstofvezels; printen met een geharde nozzle, filament droog bewaren
(PA12 neemt vocht op). Waarden (HDT, sterkte, chemische bestendigheid) uit het datablad van het gekochte filament
overnemen: **nog niet ingevuld**. In 8.x zijn er geen delen meer in PA12-CF (de adapterklemmen van 7.4 vervallen met de box).

**Chemisch (Eastman Spectar-gegevens en de PETG-tabel van Brett Martin):**

| Middel | PETG | Wat het betekent |
|---|---|---|
| aceton (nagellakremover, gelremover) | **niet bestand**: zwelt, wordt rubberachtig (ca. 16 % gewichtstoename bij onderdompeling) | aceton nooit op de geprinte delen; een spat meteen droog deppen. Van bovenaf zie je alleen staal en een randje van 2,5 mm van het bovenframe. **Druppelzone:** wat door de sleuven van de plaat druppelt, valt op het filter in de cassette en, naast de cassette, op de leddiffuser, het klikkader en de rand van het bovenframe. Hoe snel een druppel het aantast, meet poort M3 (acetonproef); tot dan: morsen = de procedure "Na morsen" |
| ethanol 50 % en 96 % | bestand (< 1 % verandering) | reinigen en ontsmetten met alcohol |
| propanol | bestand | |
| water met zeep | bestand | |

ABS en ASA lossen op in aceton en zijn dus geen beter alternatief. Beter bestand tegen aceton zijn PP (moeilijk te
printen, hecht slecht) en de vezelversterkte materialen **PA12-CF en PET-CF**: polyamide en het kristallijne PET
verdragen ketonen volgens de algemene tabellen beter dan het amorfe PETG (**aanname**, niet uit het datablad van een
gekocht filament). Daarom worden het bovenframe, het klikkader, de cassette en de instroomplaat, de delen in de
druppelzone, in PA12-CF of PET-CF overwogen; poort M3 legt coupons van beide naast PETG in de acetonproef en beslist.
Voor de leddiffuser (melkwit, licht moet erdoor) is er geen vezelversterkt alternatief: die blijft PETG. Tot dan
blijft de plaatsing de maatregel: het staal ligt boven, het geprinte materiaal eronder.

## Lijm

**MMA-lijm (methacrylaat, tweecomponenten) voor kunststoffen**: voor het bovenframe op de romp, de instroomplaat, de
instroomtuit, de klikpennen in het klikkader en het messingbuisje. De magneten worden sinds 8.1 ingeprint (gesloten
kamer, pauze op Z 2,0): daar is geen lijm meer nodig.

| Eigenschap | Waarde |
|---|---|
| type | een MMA-lijm waarvan het datablad PET of PETG (en, als die gekozen worden, PA of composieten) als geschikte ondergrond noemt; merk en datablad bij de aankoop vastleggen (**nog niet gekozen**) |
| gebruikstemperatuur | uit het datablad; nodig: tot 60 °C (lucht in de bak rond de adapter) |
| voorbehandeling | volgens het datablad; in elk geval stofvrij en ontvet met alcohol (**niet met aceton**: dat tast het PETG aan) |
| veiligheid bij het lijmen | methacrylaten kunnen bij huidcontact allergie geven en ruiken sterk: nitrilhandschoenen, goed ventileren (risicoanalyse, levensfase montage) |

**Lijmproef** bij de vrijgave (poort M3: twee geschuurde PETG-strips, 24 uur uitharden, met de hand niet los te trekken;
een klikpen in een vakje van een kader-coupon: na 10 keer klikken nog vast; dezelfde proef op PA12-CF of PET-CF als
die gekozen worden).

## Inserts

**Messing inzetmoeren M3 x 5,7 (warm inpersen)**: 6 in de bussen van de romp voor de bodemplaat, die bij het onderhoud
los en vast gaat. Inpersen met een soldeerbout met een passende punt, recht en tot vlak met het oppervlak; gat Ø4,0
volgens het model en de opgave van de leverancier. Poort M2 controleert: 10 keer los en vast zonder doordraaien.

## Rubber en foam

| Onderdeel | Materiaal | Grenzen |
|---|---|---|
| kussentjes op de klauwen (4 x 5,5 x 7 x 3 op de module, 2 x 6 x 6 x 3 op de knop) | neopreen (CR) Shore A 40 ± 5, gelijmd met secondelijm-gel (cyanoacrylaat hecht goed op neopreen en op geschuurd PETG) | -30 tot +90 °C; de veer volgt uit de hardheid (rekenblad, hoofdstuk 6). Geen losse siliconen voor de kussentjes: die hechten met geen enkele gewone lijm |
| afdichtlip rond de filtercassette | siliconenrubber 0,5 mm, Shore A 50 tot 60, **met fabriekskleeflaag** (op schoon, ontvet PETG), uitgesneden met de snijmal | -40 tot +200 °C; bestand tegen aceton en alcohol (zwelt kort, geen blijvende schade). Vervangen als ze gescheurd, gezwollen of los is |
| draagband onder de cassette | zachte zelfklevende foamband 6 x 4 mm, EPDM-cel (tochtband) | draagt de cassette alleen (de afdichting is de lip); vervangen als hij plat of gescheurd is |
| doorvoer van de ledkabel in de ledgoot en de instroomplaat | neutrale siliconenkit | luchtdicht; lost niet op in alcohol |

De aders van de ventilator lopen sinds 8.1 in een kabelgoot in een holle rib van de bodemplaat naar het vak (geen
doorvoer door een kuip meer); de tussenstekker Molex Micro-Fit 3.0 (4-polig) laat de ventilator zonder solderen los.

## Filter

Nagelfilter 175 x 175 x 10 (gangbaar vierkant vervangfilter van een nagelafzuiger, wit geplooid vlies; in het model
polyester, **aanname**: de verkoper geeft meestal geen materiaal of vangstklasse op). Het ligt in een kom van 176 x 176
in de filtercassette. Het hoeft niet tegen ontsmettingsmiddelen te kunnen: het wordt vervangen, niet gereinigd. De
cassette zelf wordt afgenomen met een middel op alcohol.

## Magneten

Neodymium N42 (NdFeB, Ni-Cu-Ni-coating), schijf Ø8 x 1,5, ingeprint in het bovenframe (8.1: een gesloten kamer Ø8,2
van 0,4 tot 2,0 boven het bed, 0,5 mm PETG erover). Gewone N-kwaliteiten verliezen blijvend kracht boven ongeveer
80 °C; het bed staat op 80 °C, de magneten gaan er pas bij de pauze in en liggen dan in een frame dat al afkoelt
(**aanname**: de temperatuur in de kamer tijdens de laatste lagen is niet gemeten; M2 trekt na het printen de plaat
eraf en kijkt of alle 4 even sterk houden). Niet kiezen: N50/N52 (bij sommige leveranciers maar tot 60 °C).

## Metaal

| Onderdeel | Materiaal |
|---|---|
| rooster (lasersnede) | RVS 430 (1.4016), 1,5 mm, geborsteld, 296 x 296: **magnetisch**, de plaat ligt op de magneten (geen persbouten). 304 en 316 zijn niet magnetisch en vallen dus af. 430 is minder corrosievast dan 304: er kunnen vlekjes of roestpuntjes komen (vocht, zout van handen, chloor). Met een middel op alcohol reinigen en droog afnemen, geen chloor; vlekjes weg met een RVS-reiniger of een zachte schuurspons in de richting van het borstelpatroon (jaarlijkse controle, `onderhoud.mjs`). **Randen:** alle randen braamvrij (ISO 13715), bovenzijde gebroken 0,2 tot 0,5 mm, braamzijde onder; zo op de tekening en in de bestelling |
| inzetmoeren | messing, M3 x 5,7, warm ingeperst (zie "Inserts") |
| schroeven en moeren | RVS A2 (DIN 7991, DIN 934): M4 x 70 en M4-moeren voor de klauwen, M4 x 8 voor de ventilator (5 mm in de motor; de schroefdiepte uit de datasheet van de C225 nog na te kijken), M3 x 8 voor de bodemplaat |
| meetbuisje | messing Ø3 x 0,5 (12 mm, in de instroomplaat) |

## Hout en mallen

| Onderdeel | Materiaal | Grenzen |
|---|---|---|
| latten tussen de huiden van het blad | vuren, geschaafd, 28 x 44, 4 stuks rond de uitsparing van 286 x 286 | gelijmd met PU-lijm D4 of houtlijm D3 op de vezelplaat; droog binnen; de klauwen klemmen eronder. Eerst het proefgat (poort B2): de binnenkant van LAGKAPTEN is onbekend |
| massief blad (eerste keuze voor een salon) | multiplex 30 mm | IKEA verkoopt LAGKAPTEN voor huishoudelijk gebruik; met een massief blad vallen de latten weg |
| freesmal | MDF 12 mm, lasergesneden (400 x 400, alleen de module) | alleen gereedschap; vlak en droog bewaren |

## Reinigen en ontsmetten

**Schülke mikrozid AF liquid** (alcoholisch oppervlakteontsmettingsmiddel zonder aldehyden; per 100 g 25 g ethanol en
35 g 1-propanol). Volgens Schülke goed verdragen door metalen en kunststoffen, behalve alcoholgevoelige kunststoffen
zoals acrylglas. Beide alcoholen zijn voor PETG "bestand" (tabel hierboven). Sproeien op een doek, niet in het rooster
(de vloeistof loopt anders op het filter en in de bak met de adapter; zie de morsroute in `Vrijgave-en-meetplan.md`).

Gelijkwaardig: elk ontsmettingsmiddel op basis van ethanol of propanol zonder aceton, ketonen of chloor.

## Bronnen

- Prusament PETG TechSheet (Prusa Research)
- Eastman, chemische bestendigheid Spectar/Eastar copolyester; Brett Martin, chemical resistance PETG
- MMA-lijm, PA12-CF en PET-CF: datablad van het gekozen product (nog bij het dossier te leggen)
- Schülke mikrozid AF liquid, productinformatie
- ISO 13715 (randen van werkstukken)
