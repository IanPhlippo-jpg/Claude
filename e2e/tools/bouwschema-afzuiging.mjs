// Bouwschema van de afzuiging: per stap de onderdelen uit voorbeelden/bureau/Bureau.kcad in Phlippo CAD (de nieuwe
// delen uit elkaar geschoven in de richting waarin ze erin gaan), een beeld van het venster en de uitleg; samen een
// PDF (A4 liggend) in voorbeelden/afzuiging/tekeningen. Nodig: de dev-server met VITE_TEST_HOOKS op poort 5184
// (E2E_URL) en de stuklijst uit de werktekeningen (AFZUIGING_TEKENINGEN=1 npx vitest run src/qa/tekeningenAfzuiging.test.ts).
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { REVISIE_TEKST } from '../../voorbeelden/afzuiging/revisie.mjs';
import { ONDERHOUD } from '../../voorbeelden/afzuiging/onderhoud.mjs';
import { settle } from '../lib/wait.mjs';

const UIT = 'voorbeelden/afzuiging/tekeningen';
const BEELD = 'e2e-out/bouwschema';
mkdirSync(BEELD, { recursive: true });
const bureau = JSON.parse(readFileSync('voorbeelden/bureau/Bureau.kcad', 'utf8'));
delete bureau.format;
// versie 7.2: een stuk blad met de twee huiden en de latten ertussen (zonder honingraat), in het assenstelsel van de module
const detail = JSON.parse(readFileSync('voorbeelden/bureau/Tafelblad-detail.kcad', 'utf8'));
delete detail.format;
// 7.4 (P2-16): de maten van de normdelen komen uit het model (de naam van het onderdeel in de assemblage)
const deelNaam = (id) => bureau.components.find((c) => c.id === id).part.name;
const M4L = deelNaam('as51'), M4V = deelNaam('as41');
// positie in de stuklijst per benaming
const pos = new Map(readFileSync(`${UIT}/stuklijst.csv`, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).slice(1).map((r) => r.split(';').map((v) => v.replace(/^"(.*)"$/, '$1').replace(/""/g, '"'))).map(([p, , n]) => [n, p]));

// groepen onderdelen (id's zoals in Bureau.kcad, versie 8.1: alles in één doos)
const G = {
  blad: /^t1$/,
  romp: /^a1$/, frame: /^a6$/, magneten: /^a6m\d$/, inzet: /^avi\d$/, klikkader: /^a6k$/, klikpennen: /^a6p\d$/, rooster: /^a2$/,
  cassette: /^a3$/, nagelfilter: /^a3n$/, foam: /^a3f$/, lip: /^a3l$/, instroom: /^a9$/, tuit: /^a9t$/, meetbuis: /^a18$/,
  ledgoot: /^aled3$/, diffuser: /^aled1$/, strip: /^aled2$/, adapter20: /^a20$/, print: /^a22$/,
  bodem: /^a4$/, fan: /^a5$/, m4v: /^as4\d$/, m3: /^asv\d$/,
  klauwen: /^ak\d$/, rubber: /^akr\d$/, moeren: /^an\d$/, m4: /^as5\d$/, bladschroeven: /^bs\d$/,
  knophouder: /^a7$/, knopdeksel: /^a12$/, knop: /^a8$/, adapter: /^a14$/, usbknop: /^a15$/, knopklauwen: /^adk\d$/, knoprubber: /^adkr\d$/, knopmoeren: /^adn\d$/, m4knop: /^asd\d$/, m25knop: /^ask\d$/, m25deksel: /^asdk\d$/, m2knop: /^asu\d$/,
  kasten: /^[kl]\d+$/,
};
const of = (...namen) => namen.map((n) => G[n]);
const ROMP = of('romp', 'frame', 'magneten', 'inzet', 'klauwen', 'rubber', 'moeren', 'm4', 'instroom', 'tuit', 'foam', 'lip', 'meetbuis', 'ledgoot', 'diffuser', 'strip');
const VAK = of('adapter20', 'print');
const ONDER = of('bodem', 'fan', 'm4v', 'm3');
const MODULE = [...ROMP, ...VAK, ...ONDER];
const KNOP = of('knophouder', 'knopdeksel', 'knop', 'adapter', 'usbknop', 'knopklauwen', 'knoprubber', 'knopmoeren', 'm4knop', 'm25knop', 'm25deksel', 'm2knop');
const FILTERS = of('klikkader', 'klikpennen', 'cassette', 'nagelfilter', 'rooster');

/** een beeld: welke groepen, welke verschoven (dx, dy, dz in mm), van onderen bekeken (180° om Z gedraaid) en de toets van het aanzicht */
const beeld = (toon, schuif = [], opts = {}) => ({ toon, schuif, ...opts });
const STAPPEN = [
  {
    titel: 'Uitsparingen in het tafelblad', tijd: '1 uur', gereedschap: 'Bovenfrees met kopieerring Ø17 en frees Ø12, MDF-freesmal (laser), gatzaag Ø44, boor Ø2,5, stofzuiger',
    beelden: [beeld(of('blad')), beeld(of('blad'), [], { onder: true })],
    extra: 'MDF-freesmal 400 x 400 (laser/freesmal-mdf.dxf, tekening AFZ-21); de papieren mallen in schema/ zijn alleen om af te tekenen en na te meten.',
    tekst: [
      'Bovenkant, doorgaand: de uitsparing 286 x 286 mm met hoeken R6 in het midden, langs de MDF-mal met kopieerring Ø17 en frees Ø12 (de opening van de mal is rondom 2,5 mm groter). Het gat Ø44 voor de knop (950 van links, 100 van voor) met de gatzaag.',
      'Onderaan komt niets meer (geen uitsparing voor een box, geen sleuf): alleen 4 voorboorgaten Ø2,5 x 14 aan de kopse randen voor de schroeven naar de kasten.',
      'Alle maten staan op tekening AFZ-20 en AFZ-21. Frees in drie tot vier gangen: LAGKAPTEN is vanbinnen een honingraat van papier.',
      'Vooraf: boor een proefgat Ø3 in het midden van de uitsparing en voel met een haakje de huiden en de rand (B-2); plak een kartonnen doos van 284 x 284 x 98,5 onder het blad en ga aan beide kanten zitten (B-1, knieruimte).',
    ],
    delen: [],
  },
  {
    titel: 'Latten tussen de huiden', tijd: '30 min + een nacht drogen', gereedschap: 'Mes, lange schroevendraaier, PU-lijm of houtlijm D3, lijmklemmen, zaag',
    detail: true,
    beelden: [beeld([/^(h\d|l\d)$/], [[/^l\d$/, [0, -60, 0]]], { onder: true, detail: true }), beeld([/^(h\d|l\d)$/], [], { detail: true, snede: { plane: 'right', offset: 0, flip: false, cap: true }, toets: 'Control+4' })],
    tekst: [
      'Snij in de uitsparing van de module de honingraat rondom 45 mm diep weg (mes en een lange schroevendraaier), tussen de twee huiden.',
      'Zaag vier latten 28 x 44 mm van 286 mm (vuren, geschaafd; meet eerst de kern na: 28 mm bij huiden van 3 mm).',
      'Smeer lijm op de boven- en onderkant, schuif elke lat in de holte, de binnenkant gelijk met de rand van de uitsparing, en klem ze tot de lijm hard is.',
    ],
    delen: [],
  },
  {
    titel: 'Magneten in het bovenframe', tijd: '15 min (tijdens het printen)', gereedschap: 'Printer met pauze, een magneet als hulp voor de pool',
    beelden: [beeld(of('frame', 'magneten'), [[G.magneten, [0, 20, 0]]])],
    tekst: [
      'Het bovenframe is één print van 296 x 296 x 2,5 (bed 300 x 300). Zet in de slicer een pauze op Z 2,0: dan liggen de vier kamers Ø8 open.',
      'Leg de vier magneten Ø8 x 1,5 in de kamers, allemaal met dezelfde pool naar boven: zet ze eerst op een stapel en neem ze er één voor één af (ze moeten allemaal even sterk aantrekken).',
      'Laat de printer verder gaan: de laatste 0,5 mm sluit de magneten in. Geen lijm nodig.',
    ],
    delen: ['Bovenframe', 'Neodymiummagneet Ø8 x 1,5'],
  },
  {
    titel: 'Lijmen: frame op de romp, inzetmoeren', tijd: '30 min + een nacht drogen', gereedschap: 'MMA-lijm, lijmklemmen of gewichten, soldeerbout',
    beelden: [beeld(of('romp', 'frame', 'magneten', 'inzet'), [[G.frame, [0, 45, 0]], [G.magneten, [0, 45, 0]], [G.inzet, [0, -25, 0]]])],
    tekst: [
      'Lijm het bovenframe rondom op de bovenrand van de romp: de naad moet luchtdicht zijn.',
      'Druk met de soldeerbout de 6 messing inzetmoeren M3 in de bussen onderaan de wanden, vlak met de onderkant.',
      'Laat alles een nacht uitharden voor je verder gaat.',
    ],
    delen: ['Romp', 'Bovenframe', 'Inzetmoer M3 x 5,7 messing'],
  },
  {
    titel: 'Klauwen met rubber en M4-schroeven', tijd: '15 min', gereedschap: 'Inbussleutel 2,5 mm, secondelijm-gel, mes',
    beelden: [beeld(of('romp', 'frame', 'klauwen', 'rubber', 'moeren', 'm4'), [[G.moeren, [0, -15, 0]], [G.m4, [0, 70, 0]]], { ingeklapt: true })],
    tekst: [
      'Snij vier kussentjes van 5,5 x 7 mm uit het neopreen van 3 mm en lijm er één met secondelijm op de bovenkant van elke arm, aan het uiteinde (9,5 tot 15 mm van het schroefgat). Snij ook twee van 6 x 6 voor de knopklauwen (7,5 tot 13,5 mm).',
      'Druk in elke klauw van onderen een M4-moer in de zeskantkamer (eventueel met een tik of een warme bout).',
      'Schuif elke klauw liggend door het venster onderaan de zijwand in het kanaal van de toren, tot het gat onder de schroef zit.',
      `Steek de ${M4L.replace(' DIN 7991', '')} van bovenaf in de verzonken toren en draai hem een paar slagen in de moer: de klauw blijft ingeklapt binnen de romp liggen.`,
    ],
    delen: ['Klauw', 'Klauwrubber', 'M4 zeskantmoer DIN 934', M4L],
  },
  {
    titel: 'Instroomplaat, tuit, foamband en afdichtlip', tijd: '45 min', gereedschap: 'MMA-lijm, siliconeslangetje 3 x 5 mm, schaar, scherp mes, lat, snijmal',
    beelden: [beeld(of('romp', 'frame', 'klauwen', 'm4', 'instroom', 'tuit', 'foam', 'lip', 'meetbuis'), [[G.instroom, [0, 90, 0]], [G.tuit, [0, 60, 0]], [G.meetbuis, [0, 90, 0]], [G.foam, [0, 120, 0]], [G.lip, [0, 150, 0]]])],
    tekst: [
      'Lijm de instroomtuit (de kraag van 45°) met MMA in de verzonken zitting van de instroomplaat, en een messingbuisje in de plaat: dat is het meetpunt onder het filter.',
      'Leg de plaat op de getrapte richel in de romp (die loopt ook langs de torens) en lijm ze rondom: ook langs de torens, want onder de plaat zit het vak met de adapter en de print.',
      'Schuif een siliconeslangetje op het buisje onder de plaat (het gaat later naar de drukmeter in het vak).',
      'Kleef de foamband (6 x 4) rondom op de steunrand, binnen de geleiderand; de naad op een korte kant.',
      'Snij de afdichtlip in één stuk uit het zelfklevende siliconenrubber met de snijmal (schema/Snijmal-afdichtlip-1op1-A4.pdf, 2 bladen) en kleef ze op de bovenkant van de geleiderand, de buitenrand gelijk met de buitenkant: 3,5 mm steekt naar binnen uit.',
    ],
    delen: ['Instroomplaat', 'Instroomtuit', 'Messingbuisje Ø3 x 12', 'Foamband 6 x 4', 'Afdichtlip'],
  },
  {
    titel: 'Leds rond de cassette', tijd: '30 min', gereedschap: 'MMA-lijm, soldeerbout, krimpkous, siliconenkit',
    beelden: [beeld(of('romp', 'frame', 'instroom', 'tuit', 'foam', 'lip', 'ledgoot', 'strip', 'diffuser'), [[G.ledgoot, [0, 50, 0]], [G.strip, [0, 90, 0]], [G.diffuser, [0, 130, 0]]])],
    tekst: [
      'Lijm de ledgoot op de instroomplaat, rond de geleiderand van de cassette.',
      'Leg de ledstrip (WS2811, 24 V) plat in het kanaal, de leds naar boven. Soldeer drie aders (24 V, data, GND) aan het begin, steek ze door het gat in de goot en de doorvoer in de plaat naar het vak en zet de doorvoer dicht met kit (luchtdicht).',
      'Druk de melkwitte leddiffuser met zijn lip in het kanaal.',
    ],
    delen: ['Ledgoot', 'Ledstrip RGB 24 V', 'Leddiffuser'],
  },
  {
    titel: 'Vak: netadapter en besturingsprint', tijd: '2 uur (print solderen)', gereedschap: 'Soldeerbout, krimptang Micro-Fit, multimeter, schroevendraaier',
    beelden: [beeld([...ROMP, ...VAK], [[G.adapter20, [0, -120, 0]], [G.print, [0, -120, 0]]], { onder: true })],
    tekst: [
      'Bouw de besturingsprint volgens het aansluitschema (opbouw op blad 12).',
      'Zet de netadapter rechtop tegen de achterwand, de C14 tegen het gat in de rechterwand, en de print links ernaast. Hoe adapter en print vastzitten, is nog niet getekend (open punt).',
      'Kort de DC-kabel van de adapter in, meet met de multimeter welke ader + is en klem + op -X1.1 en − op -X1.2 (-R13 beschermt bij een vergissing).',
      'Zet de schakelaar -Q4 en de USB-C-bus -X8 (2 x M2 x 5) in de linkerwand. Steek het slangetje van het meetpunt op de "−"-poort van de drukmeter; schuif een stukje slang van 10 cm op de "+"-poort, open einde naar onder, met een propje filtervlies erin. Steek de ledkabel in -X13.',
    ],
    delen: ['Mean Well GST120A48-P1M', 'Besturingsprint'],
  },
  {
    titel: 'Ventilator op de bodemplaat', tijd: '20 min', gereedschap: 'Inbussleutel 2,5 mm, krimptang Micro-Fit',
    beelden: [beeld(of('bodem', 'fan', 'm4v'), [[G.fan, [0, 60, 0]], [G.m4v, [0, -40, 0]]], { onder: true }), beeld(of('bodem', 'fan'), [], { snede: { plane: 'right', offset: 0, flip: false, cap: true }, toets: 'Control+4' })],
    tekst: [
      `Zet de motor in de kom van de bodemplaat en schroef hem van onderen vast met 4 x ${M4V.replace(' DIN 7991', '')} verzonken door de vloer van de kap: 5 mm in de motor, niet tot op de bodem van het gat. Hij staat star (geen rubber).`,
      'Leg de vier aders in de kabelgoot van de holle rib naar het vak en krimp de stekker van de tussenstekker (Molex Micro-Fit 3.0, -X12) erop.',
      'De waaier mag nergens de kap raken: draai hem met de hand. Op het bovenste beeld (van onderen gezien) staan de 4 schroeven uitgeschoven boven hun gaten.',
    ],
    delen: ['San Ace C225 9TS48P0H001', 'Bodemplaat', M4V],
  },
  {
    titel: 'Bodemplaat aan de romp', tijd: '15 min', gereedschap: 'Inbussleutel 2 mm',
    beelden: [beeld(MODULE, [[G.bodem, [0, -140, 0]], [G.fan, [0, -140, 0]], [G.m4v, [0, -140, 0]], [G.m3, [0, -185, 0]]], { onder: true })],
    tekst: [
      'Steek de tussenstekker van de ventilator in die van de print (rood +, zwart −, geel tacho, bruin PWM; eerst nameten met de datasheet).',
      'Duw de bodemplaat tegen de onderkant van de wanden en schroef ze vast met 6 x M3 x 8 verzonken in de inzetmoeren: de bodem is daarna helemaal vlak.',
      'Draai de waaier met de hand door het vingerrooster: hij moet vrij en stil lopen (poort M2 meet de spelingen).',
    ],
    delen: ['M3 x 8 DIN 7991'],
  },
  {
    titel: 'Module in het blad', tijd: '5 min', gereedschap: 'Inbussleutel 2,5 mm',
    beelden: [beeld([G.blad, ...MODULE], MODULE.map((g) => [g, [0, 260, 0]]), { ingeklapt: true }), beeld([G.blad, ...MODULE], [], { onder: true })],
    tekst: [
      'Laat de module van bovenaf in de uitsparing zakken tot het frame op het blad ligt.',
      'Draai de vier M4-schroeven (verzonken in de torens) rechtsom aan: de klauw kruipt omhoog, de schuine kant van de kamer duwt hem vanzelf naar buiten door het venster, en daarna schuift hij in de sleuf omhoog tot het rubber de onderkant van het blad raakt (de schroef gaat dan zwaarder).',
      'Draai daarna elke schroef een halve slag verder (de inbussleutel wijst de andere kant op) en stop: 5 tot 8 N per klauw. Een hele slag is te veel.',
    ],
    delen: [],
  },
  {
    titel: 'Klikkader, cassette en RVS-plaat', tijd: '10 min + lijm laten uitharden', gereedschap: 'MMA-lijm',
    beelden: [beeld([G.blad, ...MODULE, ...FILTERS], [[G.klikkader, [0, 70, 0]], [G.klikpennen, [0, 70, 0]], [G.cassette, [0, 130, 0]], [G.nagelfilter, [0, 180, 0]], [G.rooster, [0, 250, 0]]])],
    tekst: [
      'Lijm de 4 klikpennen met MMA in de vakjes onder het klikkader (de spleet van voor naar achter) en laat de lijm uitharden.',
      'Druk het klikkader in de opening van het frame tot de 4 pennen in de torens klikken: de schroeven zijn dan bedekt (losmaken: een kunststof spatel onder de buitenrand).',
      'Leg het nagelfilter 175 x 175 x 10 in de kom van de cassette en zet de cassette recht naar onder door de lip op de foamband. Kijk en voel rondom: de lip ligt overal tegen de zijkant van de cassette.',
      'Leg de RVS-plaat erop: de magneten in het frame houden ze op haar plaats.',
    ],
    delen: ['Klikkader', 'Klikpen', 'Filtercassette', 'Nagelfilter 175 x 175 x 10', 'Rooster LB'],
  },
  {
    titel: 'Knop', tijd: '30 min', gereedschap: 'Inbussleutel 2 mm, kruiskop PH0, soldeerbout',
    beelden: [beeld(KNOP, [[G.knop, [0, 30, 0]], [G.m4knop, [0, 50, 0]], [G.knopmoeren, [0, -48, 0]], [G.m25knop, [0, -12, 0]], [G.adapter, [0, -70, 0]], [G.usbknop, [40, -55, 40]], [G.m2knop, [40, -68, 40]], [G.knopdeksel, [0, -110, 0]], [G.m25deksel, [0, -122, 0]], [G.knopklauwen, [0, -30, 0]], [G.knoprubber, [0, -30, 0]]]),
      beeld(KNOP, [], { toets: 'Control+2' })],
    tekst: [
      'Druk een M4-moer in elke knopklauw (met het rubberkussentje van stap 5 erop). Zet de houder in het gat Ø44, schuif de klauwen van onderen in hun kanaal en draai de M4 x 65 van bovenaf in tot het rubber het blad raakt, dan een halve slag.',
      'Steek de FPC van de knop door de sleuf in de kom, zet de knop in de kom en schroef hem van onderen vast met 2 x M2,5 x 6 verzonken.',
      'Soldeer 4 draden (VBUS, GND, D+, D-) van de adapterprint naar het USB-C-printje. Steek de FPC in de adapterprint en schuif de print in de groeven.',
      'Leg het USB-C-printje (zonder gaten) tussen de 2 palen: de bus steekt opzij onderaan door de wand. Schroef het deksel vast: de 2 pennetjes van het deksel klemmen het printje.',
    ],
    delen: ['Knophouder', 'Knopklauw', 'Knopklauwrubber', 'M4 zeskantmoer DIN 934', 'M4 x 65 DIN 7991', 'VIEWE-knop 1,5"', 'M2,5 x 6 DIN 7991', 'Adapterprint knop', 'USB-C-bus knophouder', 'Knopdeksel', 'M2,5 x 8 DIN 7991'],
  },
  {
    titel: 'Kabels, en het blad vast op de kasten', tijd: '15 min', gereedschap: 'Zelfklevende clips, schroevendraaier',
    beelden: [beeld([G.blad, ...MODULE, ...KNOP, G.bladschroeven], [], { onder: true }), beeld([G.blad, ...MODULE, ...FILTERS, ...KNOP], [], { toets: 'Control+3' })],
    tekst: [
      'Leg een USB-C-kabel (haakse stekkers) van de linkerwand van de module onder het blad naar de knop, steek hem opzij in de knophouder en zet hem vast met zelfklevende clips (niets hangt lager dan de module).',
      'Het netsnoer (C13 met IEC-lock) gaat rechts rechtstreeks in de module; leg het in een kabelgoot langs de zijwand van een ALEX-kast.',
      'Schroef het blad met 4 spaanplaatschroeven 4 x 30 van onderen door de bovenplaat van de ALEX-kasten vast, in de voorboorgaten aan de kopse randen (bovenste lade eruit).',
    ],
    delen: ['Spaanplaatschroef 4 x 30 verzonken'],
  },
  {
    titel: 'Opstarten en ijken', tijd: '10 min', gereedschap: 'Computer met USB-C-kabel (alleen om te flashen)',
    beelden: [beeld([/./])],
    tekst: [
      'Flash de firmware van de knop en de module (zie de README, PlatformIO, envs knop en module).',
      'Steek het netsnoer in de module (rechterwand) en in het stopcontact en zet de schakelaar in de linkerwand aan.',
      'Koppel de knop met de module (10 s indrukken, dan de module met de schakelaar drie keer kort aan en uit). Houd de knop daarna 5 seconden ingedrukt, bevestig "Nieuw filter?" met kort drukken en wacht tot het ijken klaar is: de drukmeter onthoudt de schone waarde. Een filter van een ander merk: op "Nieuw filter?" 3 s vasthouden.',
      'Draaien regelt de zuigkracht, klikken zet aan en uit. Meldt de knop Filter vervangen, volg dan de volgende stap.',
    ],
    delen: [],
  },
  {
    titel: 'Onderhoud: het filter vervangen', tijd: '5 min', gereedschap: 'Handschoenen, stofmasker FFP2, vuilniszak, vochtige doek',
    beelden: [beeld([G.blad, ...MODULE, ...FILTERS], [[G.cassette, [0, 120, 0]], [G.nagelfilter, [0, 170, 0]], [G.rooster, [0, 240, 0]]])],
    tekst: ONDERHOUD,
    delen: ['Nagelfilter 175 x 175 x 10'],
  },
];

// ---- beelden maken in de app ----
const browser = await chromium.launch(process.platform === 'win32' ? { channel: process.env.PW_CHANNEL ?? 'msedge' } : { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const fouten = [];
page.on('pageerror', (e) => fouten.push(e.message));
await page.goto(process.env.E2E_URL ?? 'http://localhost:5184/', { timeout: 300000 }); // op een drukke machine laadt de dev-server traag
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('phlippo.theme', 'light'); });
await page.reload();
await page.waitForSelector('.k-viewport');
await page.click('.k-doctype:has-text("Part")');

const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
function samenstelling(b) {
  const doc = structuredClone(b.detail ? detail : bureau);
  const past = (c, groepen) => groepen.some((g) => g.test(c.id));
  doc.components = doc.components.filter((c) => past(c, b.toon));
  const hoek = (deg) => { const h = (deg * Math.PI) / 360; return [0, Math.sin(h), 0, Math.cos(h)]; };
  const blad = (b.detail ? detail : bureau).components.find((c) => c.id === 'a1').position[1]; // bovenkant van het blad
  for (const c of doc.components) {
    if (b.ingeklapt && /^a(k|n|kr)\d$/.test(c.id)) {
      // ingeklapt: de arm langs de wand van de toren, onderaan in de zwaaikamer (zoals de test in qaAfzuiging)
      const rechts = c.position[0] > 0;
      c.position = [c.position[0], blad - 60.5 + (/^an/.test(c.id) ? 0.2 : 0), c.position[2]];
      c.rotation = hoek(rechts ? 90 : 270);
    }
    for (const [g, d] of b.schuif) {
      if (!g.test(c.id)) continue;
      const v = d === 'buiten' ? [Math.sign(c.position[0]) * 45, 0, 0] : d;
      c.position = [c.position[0] + v[0], c.position[1] + v[1], c.position[2] + v[2]];
    }
    if (b.onder) {
      // van onderen: alles 180° om Z draaien (x en y wisselen van teken)
      c.position = [-c.position[0], -c.position[1], c.position[2]];
      c.rotation = qmul([0, 0, 1, 0], c.rotation ?? [0, 0, 0, 1]);
    }
  }
  doc.mates = [];
  return doc;
}
/** de explodelijnen (per uitgeschoven onderdeel de verschuiving, na het draaien voor "van onderen") en de ballonnen (het
 *  eerste exemplaar van elk onderdeel uit de stuklijst van de stap dat op het beeld staat) */
function annotaties(s, b) {
  const doc = (b.detail ? detail : bureau);
  const toon = doc.components.filter((c) => b.toon.some((g) => g.test(c.id)));
  const lijnen = [];
  for (const c of toon) {
    let v = [0, 0, 0];
    for (const [g, d] of b.schuif) if (g.test(c.id) && Array.isArray(d)) v = [v[0] + d[0], v[1] + d[1], v[2] + d[2]];
    if (b.onder) v = [-v[0], -v[1], v[2]];
    if (Math.hypot(...v) > 1) lijnen.push({ id: c.id, v });
  }
  const ballonnen = [];
  const gezien = new Set();
  // ballonnen alleen op de uitgeschoven beelden (op een overzicht of een doorsnede zouden ze door elkaar lopen)
  if (b.schuif.length) for (const naam of s.delen) {
    const c = toon.find((x) => x.name.replace(/<\d+>$/, '') === naam);
    if (!c || gezien.has(naam)) continue;
    gezien.add(naam);
    ballonnen.push({ id: c.id, tekst: pos.get(naam) ?? naam });
  }
  return { lijnen, ballonnen, ids: toon.map((c) => c.id) };
}

/** in de pagina: een SVG over de viewport met de explodelijnen en de ballonnen (geprojecteerd met de camera van de app) */
function overlay({ lijnen, ballonnen, ids, clip }) {
  const scene = window.__phlippoScene, cam = window.__phlippoCamera.camera, proj = window.__phlippoProjectWorld;
  const meshes = new Map();
  scene.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position && !meshes.has(o.name)) meshes.set(o.name, o); });
  const V = cam.position.constructor;
  const kijk = new V(); cam.getWorldDirection(kijk);
  const centrum = (m) => { m.geometry.computeBoundingBox(); const c = new V(); m.geometry.boundingBox.getCenter(c); return c.applyMatrix4(m.matrixWorld); };
  // een zichtbaar punt van het onderdeel: hoekpunten van het onderdeel, het dichtst bij het midden van zijn beeld eerst; een
  // straal van de camera naar het punt mag geen ander onderdeel eerder raken (echte zichtbaarheid, geen schatting)
  const C = window.__phlippoCamera;
  const alle = [...meshes.values()].filter((m) => m.visible !== false && ids.includes(m.name)); // alleen de onderdelen (geen vloer, randen)
  const driehoeken = new Map(); // per mesh de hoekpunten in wereldcoördinaten (eenmalig)
  const wereld = (m) => {
    if (driehoeken.has(m)) return driehoeken.get(m);
    const p = m.geometry.attributes.position, idx = m.geometry.index, pts = [];
    for (let k = 0; k < p.count; k++) pts.push(new V(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(m.matrixWorld));
    const tri = idx ? Array.from(idx.array) : pts.map((_, k) => k);
    m.geometry.computeBoundingBox();
    const box = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    const r = { pts, tri, box };
    driehoeken.set(m, r);
    return r;
  };
  const doel = new V();
  /** wie raakt de straal door pixel (x, y) het eerst (tot `tot` langs de straal)? */
  const eerste = (x, y, tot, wie0) => {
    const ray = C.pixelToRay(x, y);
    const tw = tot ?? Infinity;
    let tmin = tw - 0.4, wie = wie0 ?? null;
    for (const o of alle) {
      const { pts, tri, box } = wereld(o);
      if (!ray.intersectsBox(box)) continue;
      for (let k = 0; k + 2 < tri.length; k += 3) {
        const h = ray.intersectTriangle(pts[tri[k]], pts[tri[k + 1]], pts[tri[k + 2]], false, doel);
        if (!h) continue;
        const t = h.clone().sub(ray.origin).dot(ray.direction);
        if (t < tmin) { tmin = t; wie = o; }
      }
    }
    return wie;
  };
  // zichtbaar: het punt zelf en de 4 pixels rondom (5 px; voor kleine delen zoals schroeven 2 px) tonen hetzelfde onderdeel
  const zichtbaar = (m, w) => {
    const px = C.worldToPixel(w), ray = C.pixelToRay(px.x, px.y);
    if (eerste(px.x, px.y, w.clone().sub(ray.origin).dot(ray.direction), m) !== m) return false;
    return [[5, 0], [-5, 0], [0, 5], [0, -5]].every(([dx, dy]) => eerste(px.x + dx, px.y + dy) === m)
      || [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([dx, dy]) => eerste(px.x + dx, px.y + dy) === m && m.geometry.attributes.position.count < 3000);
  };
  /** zichtbare punten van het onderdeel (tot 16), in de volgorde van `sleutel` (schermcoördinaten van de pagina) */
  const punten = (m, sleutel) => {
    const { pts } = wereld(m);
    const stap = Math.max(1, Math.floor(pts.length / 600));
    const kand = [];
    for (let k = 0; k < pts.length; k += stap) { const q = proj(pts[k].x, pts[k].y, pts[k].z); kand.push({ w: pts[k], d: sleutel(q.x, q.y) }); }
    kand.sort((a, b) => a.d - b.d);
    const zicht = [];
    for (const k of kand) { if (zichtbaar(m, k.w)) zicht.push(k.w); if (zicht.length >= 16) break; }
    return zicht; // leeg: niet zichtbaar op dit beeld, geen ballon
  };
  void kijk;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.id = 'bs-overlay';
  svg.setAttribute('style', `position:fixed;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;pointer-events:none;z-index:99999`);
  const el = (tag, attrs) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); svg.appendChild(e); return e; };
  for (const { id, v } of lijnen) {
    const m = meshes.get(id);
    if (!m) continue;
    const c = centrum(m), a = proj(c.x - v[0], c.y - v[1], c.z - v[2]), q = proj(c.x, c.y, c.z);
    el('line', { x1: a.x, y1: a.y, x2: q.x, y2: q.y, stroke: '#3a3a3a', 'stroke-width': 1.3, 'stroke-dasharray': '7 4' });
  }
  // ballonnen zoals de automatische ballonnen van SOLIDWORKS: buiten het silhouet van de delen, aan de kant die het dichtst bij
  // het ankerpunt ligt, rond het beeld gespreid, met een zo kort mogelijke aanwijslijn, en nooit twee lijnen die elkaar kruisen
  let kruisingen = 0;
  // silhouet: de convexe omhullende van alle zichtbare delen op het scherm
  const sp = [];
  for (const o of alle) {
    const { pts } = wereld(o), stap = Math.max(1, Math.floor(pts.length / 1500));
    for (let k = 0; k < pts.length; k += stap) { const q = proj(pts[k].x, pts[k].y, pts[k].z); sp.push([q.x, q.y]); }
  }
  sp.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const onder = [], boven = [];
  for (const q of sp) { while (onder.length >= 2 && kr(onder[onder.length - 2], onder[onder.length - 1], q) <= 0) onder.pop(); onder.push(q); }
  for (const q of [...sp].reverse()) { while (boven.length >= 2 && kr(boven[boven.length - 2], boven[boven.length - 1], q) <= 0) boven.pop(); boven.push(q); }
  const romp = [...onder.slice(0, -1), ...boven.slice(0, -1)];
  const binnen = (x, y) => romp.every((q, k) => kr(q, romp[(k + 1) % romp.length], [x, y]) >= 0);
  const afstand = (x, y) => Math.min(...romp.map((q, k) => {
    const r = romp[(k + 1) % romp.length], dx = r[0] - q[0], dy = r[1] - q[1], l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / l2));
    return Math.hypot(x - q[0] - t * dx, y - q[1] - t * dy);
  }));
  // het ankerpunt: van de zichtbare punten het punt het dichtst bij de rand van het silhouet (de kortste aanwijslijn)
  const lijst = ballonnen.map((bal) => {
    const m = meshes.get(bal.id); if (!m) return null;
    const ps = punten(m, afstand).map((p) => proj(p.x, p.y, p.z));
    if (!ps.length) return null;
    ps.sort((p, q) => afstand(p.x, p.y) - afstand(q.x, q.y));
    return { ...bal, a: ps[0] };
  }).filter(Boolean);
  if (lijst.length) {
    const R = 15, marge = R + 10;
    const snijdt = (p1, p2, p3, p4) => {
      const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
      return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
    };
    // afstand van een punt tot een lijnstuk (een aanwijslijn mag een andere ballon niet raken)
    const totLijn = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
    const inBeeld = (x, y) => x > clip.x + R + 4 && x < clip.x + clip.width - R - 4 && y > clip.y + R + 4 && y < clip.y + clip.height - R - 4;
    // per ankerpunt de kandidaten: in elke richting (om de 5°) het eerste punt buiten het silhouet met marge; kort eerst
    for (const l of lijst) {
      l.kand = [];
      for (let g = 0; g < 360; g += 5) {
        const h = (g * Math.PI) / 180, ux = Math.cos(h), uy = Math.sin(h);
        for (let d = 20; d < 900; d += 4) {
          const x = l.a.x + ux * d, y = l.a.y + uy * d;
          if (!inBeeld(x, y)) break;
          if (!binnen(x, y) && afstand(x, y) >= marge) { for (const extra of [0, 25, 50, 80]) if (inBeeld(x + ux * extra, y + uy * extra)) l.kand.push({ x: x + ux * extra, y: y + uy * extra, d: d + extra }); break; }
        }
      }
      l.kand.sort((p, q) => p.d - q.d);
    }
    // gretig, de ankers met de kortste beste lijn eerst; een kandidaat mag geen lijn kruisen, geen ballon raken en geen
    // andere lijn te dicht naderen
    const gezet = [];
    for (const l of [...lijst].sort((p, q) => (p.kand[0]?.d ?? 1e9) - (q.kand[0]?.d ?? 1e9))) {
      const ok = l.kand.find((c) => gezet.every((o) => {
        const a1 = [l.a.x, l.a.y], b1 = [c.x, c.y], a2 = [o.a.x, o.a.y], b2 = [o.b.x, o.b.y];
        return Math.hypot(c.x - o.b.x, c.y - o.b.y) > 2 * R + 8 && !snijdt(a1, b1, a2, b2)
          && totLijn(b2, a1, b1) > R + 4 && totLijn(b1, a2, b2) > R + 4;
      }));
      l.b = ok ?? l.kand[0] ?? { x: l.a.x + 60, y: l.a.y - 60 };
      gezet.push(l);
    }
    for (let p = 0; p < gezet.length; p++) for (let q = p + 1; q < gezet.length; q++) {
      if (snijdt([gezet[p].a.x, gezet[p].a.y], [gezet[p].b.x, gezet[p].b.y], [gezet[q].a.x, gezet[q].a.y], [gezet[q].b.x, gezet[q].b.y])) kruisingen++;
    }
    for (const l of gezet) {
      const bx = l.b.x, by = l.b.y;
      // de lijn stopt aan de rand van de ballon
      const dx = bx - l.a.x, dy = by - l.a.y, len = Math.hypot(dx, dy) || 1;
      el('line', { x1: l.a.x, y1: l.a.y, x2: bx - (dx / len) * R, y2: by - (dy / len) * R, stroke: '#1d1d1f', 'stroke-width': 1 });
      el('circle', { cx: l.a.x, cy: l.a.y, r: 2.6, fill: '#1d1d1f' });
      const kort = String(l.tekst).length <= 3;
      if (kort) el('circle', { cx: bx, cy: by, r: R, fill: '#fff', stroke: '#1d1d1f', 'stroke-width': 1.4 });
      else el('rect', { x: bx - 6 * String(l.tekst).length / 2 - 8, y: by - 12, width: 6 * String(l.tekst).length + 16, height: 24, rx: 12, fill: '#fff', stroke: '#1d1d1f', 'stroke-width': 1.4 });
      const t = el('text', { x: bx, y: by + 5, 'text-anchor': 'middle', 'font-family': 'Arial, Helvetica, sans-serif', 'font-size': kort ? 15 : 11, 'font-weight': 'bold', fill: '#1d1d1f' });
      t.textContent = l.tekst;
    }
  }
  document.body.appendChild(svg);
  return { kruisingen, ballonnen: lijst.length };
}

let n = 0;
// BS_ALLEEN=6,8: alleen de beelden van die stappen maken (om te controleren), zonder PDF
const ALLEEN = process.env.BS_ALLEEN?.split(',').map(Number);
// 8.1: eerst elk onderdeel apart laten herbouwen (elk met zijn eigen budget van 45 s; de app onthoudt het resultaat per
// onderdeel). Anders delen de zware onderdelen die voor het eerst samen op een beeld staan (rooster met logo,
// filtercassette) één budget en haalt de filtercassette het niet ("What's Wrong" over het beeld).
// Op een drukke machine haalt de filtercassette (bodemrooster met 81 openingen) zelfs alleen de 45 s niet: voor de
// foto's krijgt de rebuild 5 min (de dev-server levert dezelfde module als de app; niets aan het model verandert).
{
  const budget = await page.evaluate(async () => {
    const r = await import('/src/core/features/rebuild.ts');
    r.setRebuildBudget(300000);
    return r.rebuildBudgetMs;
  });
  if (budget !== 300000) throw new Error(`rebuild-budget niet gezet (${budget})`);
}
{
  const gehad = new Set();
  for (const c of bureau.components) {
    if (gehad.has(c.part.name)) continue;
    gehad.add(c.part.name);
    await page.evaluate((x) => window.__phlippoStore.getState().openDocument(x), { ...structuredClone(bureau), components: [c], mates: [] });
    await page.waitForFunction(() => !window.__phlippoStore.getState().rebuild?.pending, null, { timeout: 330000, polling: 250 });
  }
}
for (const [i, s] of STAPPEN.entries()) {
  s.foto = [];
  for (const b of s.beelden) {
    if (ALLEEN && !ALLEEN.includes(i + 1)) { n++; continue; }
    await page.evaluate((x) => window.__phlippoStore.getState().openDocument(x), samenstelling(b));
    await page.waitForTimeout(2500); // fixed: shot tool, time for the light and the exact bodies before the photo
    await page.evaluate((x) => window.__phlippoStore.setState({ sectionView: x }), b.snede ?? null);
    if (b.snede) await page.waitForTimeout(1500); // fixed: shot tool, time for the light and the exact bodies before the photo
    await page.keyboard.press(b.toets ?? 'Control+7');
    await settle(page);
    await page.keyboard.press('f');
    await page.mouse.move(5, 5);
    await page.waitForTimeout(1500); // fixed: shot tool, time for the light and the exact bodies before the photo
    // nooit een beeld met een onvolledig model (of met "What's Wrong" erover)
    const herbouwfouten = await page.evaluate(() => Object.keys(window.__phlippoStore.getState().rebuild?.errors ?? {}));
    if (herbouwfouten.length) throw new Error(`stap ${i + 1}: niet herbouwd: ${herbouwfouten.join(', ')}`);
    const f = `${BEELD}/stap-${String(i + 1).padStart(2, '0')}-${++n}.jpg`;
    // zonder de werkbalk bovenaan en het assenkruis onderaan
    const vb = await page.locator('.k-viewport').boundingBox();
    const clip = { x: vb.x + 2, y: vb.y + 44, width: vb.width - 4, height: vb.height - 104 };
    // 7.4 (vraag van Ian over stap 6): uitgeschoven delen krijgen een gestippelde explodelijn naar hun plaats, en de delen
    // van de stap een ballon met hun positie in de stuklijst (zoals een exploded view in SOLIDWORKS)
    if (!b.snede) {
      const r = await page.evaluate(overlay, { ...annotaties(s, b), clip });
      // controle (SOLIDWORKS-regel): geen twee aanwijslijnen die elkaar kruisen
      if (r.kruisingen) throw new Error(`stap ${i + 1}: ${r.kruisingen} aanwijslijnen kruisen elkaar`);
    }
    await page.screenshot({ path: f, type: 'jpeg', quality: 88, clip });
    await page.evaluate(() => document.getElementById('bs-overlay')?.remove());
    s.foto.push(f);
  }
}

if (ALLEEN) { console.log('alleen de beelden van stap', ALLEEN.join(', '), '; fouten:', fouten); await browser.close(); process.exit(0); }

// ---- PDF ----
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const img = (f) => `data:image/jpeg;base64,${readFileSync(f).toString('base64')}`;
const N = STAPPEN.length;
const kop = (t) => `<div class="kop"><span>Bouwschema afzuiging Lush Beauty · ${REVISIE_TEKST}</span><span>${t}</span></div>`;
const voorblad = `<section class="blad voor">${kop('')}
  <h1>Bouwschema<br><small>Ingebouwde afzuiging (alles in één doos) en knop</small></h1>
  <div class="voorinhoud"><img src="${img(STAPPEN[N - 1].foto[0])}">
  <ol>${STAPPEN.map((s) => `<li>${esc(s.titel)} <em>${esc(s.tijd)}</em></li>`).join('')}</ol></div>
  <p class="noot">De posnummers verwijzen naar de stuklijst op tekening AFZ-00. Maten staan op de werktekeningen AFZ-01 tot AFZ-21, de bedrading in het aansluitschema.
  Print alle delen in PETG op een printer met een bed van 300 x 300, zonder support (zie print/PRINTLIJST.md).</p></section>`;
const bladen = STAPPEN.map((s, i) => `<section class="blad">${kop(`stap ${i + 1} / ${N}`)}
  <div class="stap"><div class="beelden b${s.foto.length}">${s.foto.map((f) => `<img src="${img(f)}">`).join('')}</div>
  <div class="tekst"><div class="nr">${i + 1}</div><h2>${esc(s.titel)}</h2>
  <p class="meta"><b>Tijd</b> ${esc(s.tijd)}<br><b>Gereedschap</b> ${esc(s.gereedschap)}</p>
  <ol>${s.tekst.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
  ${s.extra ? `<p class="meta"><b>Mal</b> ${esc(s.extra)}</p>` : ''}
  ${s.delen.length ? `<table><tr><th>Pos</th><th>Onderdeel</th></tr>${s.delen.map((d) => `<tr><td>${pos.get(d) ?? '–'}</td><td>${esc(d)}</td></tr>`).join('')}</table>` : ''}
  </div></div></section>`);
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:297mm 210mm;margin:0} *{box-sizing:border-box} body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#1d1d1f}
.blad{width:297mm;height:210mm;padding:10mm 12mm;page-break-after:always;overflow:hidden;position:relative}
.kop{display:flex;justify-content:space-between;font-size:9pt;color:#666;border-bottom:0.4mm solid #1d1d1f;padding-bottom:2mm;margin-bottom:5mm}
h1{font-size:30pt;margin:6mm 0 6mm} h1 small{font-size:14pt;font-weight:normal;color:#555}
.voorinhoud{display:flex;gap:8mm} .voorinhoud img{width:165mm;height:105mm;object-fit:contain;background:#f4f5f7;border:0.3mm solid #ccc}
.voorinhoud ol{font-size:11pt;line-height:1.55;margin:0;padding-left:6mm} .voorinhoud em{color:#777;font-style:normal;font-size:9pt}
.noot{font-size:9.5pt;color:#444;margin-top:6mm;max-width:250mm}
.stap{display:flex;gap:7mm;height:178mm} .beelden{flex:0 0 172mm;display:flex;flex-direction:column;gap:3mm}
.beelden img{width:100%;flex:1;min-height:0;object-fit:contain;background:#f4f5f7;border:0.3mm solid #ccc;border-radius:1mm}
.tekst{flex:1;font-size:10pt;line-height:1.4} .nr{font-size:34pt;font-weight:bold;color:#b08a5a;line-height:1}
h2{font-size:15pt;margin:2mm 0 3mm} .meta{font-size:9pt;color:#444} .tekst ol{padding-left:5mm} .tekst li{margin-bottom:2mm}
table{border-collapse:collapse;font-size:8.5pt;margin-top:2mm;width:100%} th,td{border-bottom:0.2mm solid #ccc;text-align:left;padding:0.6mm 1.5mm} th{background:#f1ede8}
</style></head><body>${voorblad}${bladen.join('')}</body></html>`;
const tmp = resolve(`${BEELD}/bouwschema.html`);
writeFileSync(tmp, html);
await page.setViewportSize({ width: 1123, height: 794 });
await page.goto(pathToFileURL(tmp).href);
await page.pdf({ path: `${UIT}/Bouwschema-afzuiging.pdf`, width: '297mm', height: '210mm', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
for (let i = 0; i <= N; i++) await page.locator('.blad').nth(i).screenshot({ path: `${BEELD}/blad-${i}.png` });
console.log('bouwschema:', N, 'stappen,', n, 'beelden; fouten:', fouten);
await browser.close();
