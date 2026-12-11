// De onderhoudsprocedures van de afzuiging: het bouwschema neemt deze stappen over en de README toont dezelfde tekst
// (src/qa/tekstenAfzuiging.test.ts controleert dat, en dat geen enkele uitvoer nog "uitkloppen" aanraadt).
//
// Waarom zo: met de cassette eruit ligt het oog van de ventilator open onder de instroomplaat (met het vaste
// vingerrooster in de tuit). Een UIT van de knop is geen spanningsloze motor: eerst de schakelaar -Q4 in de linkerwand van
// de module uit (de regelaars en de besturing uit, -Q2 open) en wachten tot de waaier stilstaat. Het nagelfilter ligt in
// de kom van de cassette; het stof zit aan de bovenkant. De afdichting is een siliconenlip op de geleiderand: die moet na
// elke wissel rondom tegen de cassette liggen (een kleine kier ziet de drukmeter niet).
// Versie 8.0/8.1: alles in één doos (adapter en print in het vak achter de ventilator), nagelfilter in een cassette, de
// ventilator op een vlakke bodemplaat (6 x M3), klikkader over de klauwschroeven. Na morsen eerst het netsnoer eruit: de
// adapter zit in dezelfde bak.
export const STILSTAND_S = 10; // uitloop van de waaier na het uitschakelen: een schatting met marge, na te meten in poort F1

/** filter vervangen (bij de melding "filter vervangen") */
export const ONDERHOUD = [
  'Zet de afzuiging uit met de knop en daarna met de schakelaar in de linkerwand van de module (de ventilator krijgt dan geen spanning).',
  `Wacht ${STILSTAND_S} seconden tot de ventilator stilstaat. Grijp nooit in de module zolang je hem nog hoort draaien.`,
  'Doe handschoenen en een stofmasker FFP2 aan en houd een vuilniszak open naast het rooster.',
  'Neem de RVS-plaat eraf (ze ligt op magneten) en til de cassette aan de twee grepen recht omhoog eruit (de lip buigt mee): het stof blijft bovenop.',
  'Neem het nagelfilter uit de cassette, leg het meteen in de zak en sluit de zak. Niet uitkloppen, niet uitblazen, geen perslucht.',
  'Neem de cassette, de lip, de foamband en de instroomplaat af met een vochtige doek. Is de lip gescheurd of los, of de foamband plat, vervang ze.',
  'Leg een nieuw nagelfilter 175 x 175 x 10 vlak in de kom van de cassette en zet de cassette recht naar onder door de lip tot op de foamband, de grepen voor en achter.',
  'Kijk en voel rondom: de lip ligt overal naar onder gebogen tegen de zijkant van de cassette, zonder kier.',
  'Leg de RVS-plaat erop en zet de schakelaar aan. Houd de knop 5 seconden ingedrukt, bevestig "Nieuw filter?" met kort drukken en wacht tot het ijken klaar is.',
];

/** na morsen (een fles valt om op het rooster) */
export const NA_MORSEN = [
  'Zet de schakelaar in de linkerwand van de module meteen uit, trek het netsnoer uit de module (rechterwand) en wacht tot de ventilator stilstaat. Veeg het rooster droog met keukenpapier.',
  'Neem de RVS-plaat eraf. Het natte nagelfilter gaat in een zak en weg (ook als het nog maar half vol was); dep de cassette droog.',
  'Kijk met een zaklamp door het vingerrooster: is de instroomplaat droog en de waaier droog en schoon, ga dan naar de laatste stap.',
  'Is er vloeistof voorbij het filter gekomen: trek de USB-C-kabel uit, wip het klikkader los (kunststof spatel), draai de vier klauwschroeven los en til de module eruit. Schroef de bodemplaat met de ventilator los (6 x M3, van onderen), kijk ook in het vak bij de adapter en de print, en dep alles droog. Reinig met een middel op alcohol, nooit met aceton.',
  'Afkeuren en vervangen: een PETG-deel dat wit, zacht of plakkerig is geworden (aceton), of een lip die gezwollen is. Draait de waaier met de hand niet vrij en stil rond, of ruikt de motor verbrand: nieuwe ventilator. Is de netadapter of de print nat geworden: niet meer aansluiten, vervangen.',
  'Laat alles minstens een uur open drogen. Bouw weer in (bodemplaat, module, klauwen: contact plus een halve slag, klikkader, netsnoer en USB-C-kabel).',
  'Leg een nieuw filter in zoals bij het filter vervangen en ijk. De knop moet daarna "x Pa, y tpm" tonen zonder rode of oranje melding; anders uit laten en nakijken.',
];

/** eens per jaar */
export const JAARLIJKS = [
  'Bij een filterwissel, met de schakelaar uit en de ventilator stil: zuig de instroomplaat en het vingerrooster af met een stofzuiger met een smal mondstuk.',
  'Til de module eruit (zoals na morsen), schroef de bodemplaat los en zuig de waaier, de ringsleuven, de uitlaatsleuven en de zijsleuven af. Kijk of de waaier vrij draait, of de 4 M4-schroeven van de ventilator vast zitten, of de kabel in de goot van de bodemplaat heel is en of de klauwen, het rubber en de klikpennen heel zijn.',
  'Zuig het vak met de adapter en de print stofvrij (netsnoer uit) en vervang het propje vlies op de "+"-poort van de drukmeter.',
  'Reinig de RVS-plaat met een middel op alcohol en droog ze af; vlekjes of roestpuntjes (RVS 430 is minder corrosievast dan 304) weg met een RVS-reiniger of een zachte schuurspons, in de richting van het borstelpatroon.',
  'Druk de knop na de inbouw 5 seconden in en ijk opnieuw met een nieuw filter.',
];
