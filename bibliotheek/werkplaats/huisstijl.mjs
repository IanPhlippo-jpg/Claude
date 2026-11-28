// Huisstijl van de werkplaats (2026-11-28, Ian: "geef alles een professionele look en niet vibe coded; voor gebruik tijdens
// een opmeting bij klanten"). Eén bron voor de kop (shell) en de drie configurators (deuren, balustrades, fitness):
//   TOKENS_CSS  kleuren, letters en maten als variabelen, licht (standaard, daglicht op de werf) en donker;
//   HUIS_CSS    de onderdelen (knoppen, velden, keuzes, tabbladen, tabellen, de bon, de prijs) zoals de apps ze gebruiken;
//               komt na de eigen stijl van een app, zodat dezelfde klassen overal hetzelfde ogen;
//   ICOON       lijniconen uit één set (24 x 24, lijn 1,75), inline, zonder CDN.
// Richting: een sober dealerwerktuig zoals dat van een profielfabrikant. Eén letter (IBM Plex Sans) met Plex Mono voor
// maten en bedragen, een neutraal grijs met een zweem blauw, één accent (staalblauw). De kleuren van de producten blijven
// alleen als klein merkteken. Raster van 8 px; aanraakdoelen van minstens 44 px.

const LICHT = `
  --bg: #f3f4f4; --vlak: #ffffff; --vlak2: #f7f8f8; --vlak3: #eaeced; --inkt: #1a1e22; --zacht: #5a636b; --lijn: #d5d9dc; --lijn2: #e7eaeb;
  --acc: #1f4e75; --acc-vlak: #e7eef5; --acc-inkt: #143552; --acc-op: #ffffff;
  --goed: #2b6e45; --goed-vlak: #e5f1e9; --waarsch: #8a5a07; --waarsch-vlak: #fbf1dc; --fout: #b3261e; --fout-vlak: #fbe8e6;
  --m-deur: #9a5a2e; --m-alu: #4f6f8f; --m-bal: #2f6b63; --m-fit: #66598a;
  --scene: #dfdfdb; --tekvlak: #f7f8f7; --schaduw: none; --schaduw-hoog: 0 12px 32px rgba(16, 22, 28, .18);
  --band: #ffffff; --band2: #ffffff; --bandinkt: #1a1e22;
  --s-rek: #66598a; --s-bank: #66598a; --s-kabel: #66598a; --s-plate: #66598a;`;
const DONKER = `
  --bg: #121416; --vlak: #1a1d20; --vlak2: #1f2326; --vlak3: #2a2f33; --inkt: #e6e9eb; --zacht: #9ba4ab; --lijn: #363c41; --lijn2: #2a2f33;
  --acc: #8db4d8; --acc-vlak: #1c2a37; --acc-inkt: #d3e4f3; --acc-op: #0f1a24;
  --goed: #79c597; --goed-vlak: #17301f; --waarsch: #e2b25e; --waarsch-vlak: #332712; --fout: #f2958b; --fout-vlak: #3a1d1a;
  --m-deur: #d09068; --m-alu: #93afc9; --m-bal: #7cbcb2; --m-fit: #ada0d0;
  --scene: #2b2a27; --tekvlak: #eef0ee; --schaduw: none; --schaduw-hoog: 0 12px 32px rgba(0, 0, 0, .5);
  --band: #1a1d20; --band2: #1a1d20; --bandinkt: #e6e9eb;
  --s-rek: #ada0d0; --s-bank: #ada0d0; --s-kabel: #ada0d0; --s-plate: #ada0d0; color-scheme: dark;`;
const VAST = `
  --tekst: "IBM Plex Sans", "Segoe UI", Roboto, Arial, sans-serif; --kop: var(--tekst); --mono: "IBM Plex Mono", Consolas, "Courier New", monospace;
  --f-xs: 12px; --f-s: 13px; --f-m: 15px; --f-l: 17px; --f-xl: 20px; --f-2xl: 24px; --f-3xl: 30px;
  --r: 6px; --r2: 8px; --doel: 44px;`;

/** de variabelen: in de pagina op :root, in een schaduwboom op :host (het thema volgt data-theme op het element) */
export const TOKENS_CSS = `
:root, :host {${VAST}${LICHT} }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]), :host(:not([data-theme="light"])) {${DONKER} } }
:root[data-theme="dark"], :host([data-theme="dark"]) {${DONKER} }
`;

/** het lettertype (Google Fonts, toegelaten door de CSP van een artifact) */
export const LETTER_URL = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap';

const i = (d) => `<svg class="ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
/** lijniconen, één set */
export const ICOON = {
  oog: i('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  plus: i('<path d="M12 5v14M5 12h14"/>'),
  lijst: i('<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
  bewaar: i('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>'),
  download: i('<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'),
  opladen: i('<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>'),
  instellingen: i('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  meten: i('<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>'),
  info: i('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  terug: i('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  sluit: i('<path d="M6 6l12 12M18 6 6 18"/>'),
  document: i('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  weg: i('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>'),
  groot: i('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
  let: i('<path d="M12 3 22 21H2z"/><path d="M12 10v5M12 18h.01"/>'),
  open: i('<path d="M4 20V8l8-5 8 5v12"/><path d="M9 20v-6h6v6"/>'),
  klant: i('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
};

/**
 * de onderdelen, voor de klassen die de drie configurators gebruiken (.balk, .bon, .groep, .keuze, .stalen, .knop, .tabs,
 * .prijs, .tegel, tabellen ...) en de nieuwe stukken (meethulp, veldmelding, opmeting). Komt na de stijl van de app.
 */
export const HUIS_CSS = `${TOKENS_CSS}
:host, :root { font: 400 var(--f-m)/1.5 var(--tekst); color: var(--inkt); background: var(--bg); -webkit-font-smoothing: antialiased }
h1, h2, h3 { font-family: var(--tekst); font-stretch: normal; letter-spacing: 0; text-transform: none; line-height: 1.2; color: var(--inkt) }
h1 { font-size: var(--f-3xl); font-weight: 600 } h2 { font-size: var(--f-xl); font-weight: 600 } h3 { font-size: var(--f-l); font-weight: 600 }
:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px }
.ic { flex: none; display: block }
.eyebrow { font: 500 var(--f-s) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht) }
.lab, fieldset legend, .groep > .lab, fieldset .lab { font: 600 var(--f-s)/1.3 var(--tekst); letter-spacing: 0; text-transform: none; color: var(--inkt); margin: 0 0 8px; padding: 0 }
.info, .status, .uitleg { color: var(--zacht) }
.status { font-size: var(--f-s) }

/* balk van een configurator: materiaal en pagina's */
.balk { background: var(--vlak); border-bottom: 1px solid var(--lijn) }
.balk .wrap { padding-block: 8px; gap: 8px 16px }
.merk { font: 600 var(--f-l) var(--tekst); letter-spacing: 0 }
.matkeus { background: var(--vlak3); border-radius: var(--r2); padding: 3px; gap: 2px }
.matkeus a { min-width: 0; min-height: var(--doel); padding: 4px 16px; border-radius: var(--r); color: var(--zacht); align-content: center }
.matkeus a b { font: 600 var(--f-m) var(--tekst); letter-spacing: 0; text-transform: none }
.matkeus a small { font: 400 var(--f-xs) var(--tekst) }
.matkeus a[data-mat][aria-current] { background: var(--vlak); color: var(--inkt); box-shadow: 0 0 0 1px var(--lijn) }
.matkeus a[aria-current] b::before { content: ""; display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 8px; background: var(--m-deur); vertical-align: 1px }
.matkeus a[data-mat="alu"][aria-current] b::before { background: var(--m-alu) }
.sub { gap: 0 }
.sub a { font: 500 var(--f-m) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht); padding: 10px 12px; min-height: var(--doel); display: inline-flex; align-items: center; border-bottom: 2px solid transparent }
.sub a:hover { color: var(--inkt) }
.sub a[aria-current] { color: var(--inkt); border-bottom-color: var(--acc) }

/* kop van een pagina (was een donkere band): rustig, op het vlak */
.band { background: var(--vlak); color: var(--inkt); border-bottom: 1px solid var(--lijn) }
.band::after { display: none }
.band .wrap { padding-block: 24px; align-items: end; gap: 16px 32px }
.band .eyebrow { color: var(--zacht) }
.band h1 { font: 600 var(--f-3xl)/1.15 var(--tekst); margin-top: 4px }
.band p { opacity: 1; color: var(--zacht); margin-top: 8px }
.feiten { gap: 4px 24px; margin-top: 8px }
.feiten li { border: 0; padding: 0; border-radius: 0; font: 400 var(--f-s) var(--tekst); color: var(--zacht) }
.markt { min-width: 0 }
.markt span { font: 400 var(--f-xs) var(--tekst); letter-spacing: 0; text-transform: none; opacity: 1; color: var(--zacht) }
.markt b { font: 500 var(--f-xl) var(--mono); font-variant-numeric: tabular-nums; letter-spacing: -.01em }

/* stijlen en soorten kiezen */
.stijlkop { margin: 24px 0 8px }
.stijlkop h2 { font-size: var(--f-xl) }
.filter { gap: 8px; margin-bottom: 16px }
.filter button, .chips button, .windex button { min-height: var(--doel); padding: 6px 12px; border-radius: var(--r); border: 1px solid var(--lijn); background: var(--vlak); color: var(--inkt); font: 500 var(--f-s) var(--tekst) }
.filter button[aria-pressed="true"], .chips button[aria-pressed="true"] { border-color: var(--acc); background: var(--acc-vlak); color: var(--acc-inkt); font-weight: 600 }
.filter small { color: var(--zacht); font: 400 var(--f-xs) var(--mono) }
.stijl, .soort, .kaart { border-radius: var(--r2); border-color: var(--lijn); background: var(--vlak) }
.stijl span.t { padding: 8px }
.stijl i { font: 400 var(--f-xs) var(--mono); color: var(--zacht) }
.stijl b, .soort b { font: 600 var(--f-s)/1.3 var(--tekst) }
.stijl[aria-pressed="true"], .soort[aria-pressed="true"] { border-color: var(--acc); box-shadow: inset 0 0 0 1px var(--acc); background: var(--acc-vlak) }
.soort { --soortkl: var(--acc) }

/* de bon: keuzes in groepen */
.bon { border-radius: var(--r2); box-shadow: none; border: 1px solid var(--lijn) }
.bon > header { padding: 16px; border-bottom: 1px solid var(--lijn) }
.bon > header h2 { font: 600 var(--f-2xl)/1.2 var(--tekst) }
.bon > header .eyebrow { color: var(--zacht) !important; font-family: var(--mono); font-size: var(--f-xs) }
.groep { padding: 16px; border-bottom: 1px solid var(--lijn2) }
.groep.opmeting { background: var(--vlak2); border-bottom: 1px solid var(--lijn) }
.groep.opmeting > .groepkop { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 12px }
.groep.opmeting > .groepkop h3 { font-size: var(--f-l) }
.groep.opmeting > .groepkop span { font-size: var(--f-xs); color: var(--zacht) }
fieldset { margin: 0 0 16px } fieldset:last-child { margin-bottom: 0 }
.twee, .drie { gap: 12px 8px }
/* de bon is smal (380 px): keuzelijsten en maatvelden onder elkaar, zodat niets afgeknipt wordt */
.bon .twee, .bon .drie { grid-template-columns: minmax(0, 1fr) }
.veld { gap: 4px }
.veld > label, .veld .veldkop label { font: 500 var(--f-s) var(--tekst); color: var(--inkt) }
.veldkop { display: flex; align-items: center; justify-content: space-between; gap: 4px; min-height: 24px }
.veldkop label { min-width: 0 }
.opm-velden .veld > label { min-height: var(--doel); align-items: center; display: flex } .opm-velden .veldkop { min-height: var(--doel); align-items: center }

/* velden: 44 px, eenheid erin, rood met de reden als de maat niet kan */
input[type="number"], input[type="text"], input[type="search"], input[type="email"], input[type="tel"], input[type="date"], select, textarea {
  font: 400 16px/1.3 var(--tekst); min-height: var(--doel); padding: 8px 12px; border: 1px solid var(--lijn); border-radius: var(--r); background: var(--vlak); color: var(--inkt); width: 100%; min-width: 0 }
input[type="number"] { font-family: var(--mono); font-variant-numeric: tabular-nums; appearance: textfield; -moz-appearance: textfield }
input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0 }
textarea { min-height: 88px; resize: vertical }
select { padding-right: 32px }
input:focus, select:focus, textarea:focus { outline: 2px solid var(--acc); outline-offset: -1px; border-color: var(--acc) }
input[aria-invalid="true"], select[aria-invalid="true"] { border-color: var(--fout); outline: 2px solid var(--fout); outline-offset: -1px; background: var(--fout-vlak) }
.metmaat { position: relative; display: flex; align-items: stretch; min-width: 0 }
.metmaat input { padding-right: 48px; flex: 1 }
.metmaat .eenheid { position: absolute; right: 1px; top: 1px; bottom: 1px; display: grid; place-items: center; min-width: 40px; padding: 0 8px; font: 400 var(--f-s) var(--tekst); color: var(--zacht); pointer-events: none; border-radius: 0 var(--r) var(--r) 0 }
.stepper { display: grid; grid-template-columns: var(--doel) minmax(0, 1fr) var(--doel); min-width: 0 }
.stepper > button { min-height: var(--doel); border: 1px solid var(--lijn); background: var(--vlak2); color: var(--inkt); font: 500 18px var(--tekst); cursor: pointer; padding: 0 }
.stepper > button:first-child { border-radius: var(--r) 0 0 var(--r); border-right: 0 }
.stepper > button:last-child { border-radius: 0 var(--r) var(--r) 0; border-left: 0 }
.stepper .metmaat input { border-radius: 0; text-align: right }
.stepper > button:active { background: var(--vlak3) }
.veldmelding { display: flex; gap: 6px; align-items: flex-start; margin: 4px 0 0; font: 500 var(--f-s)/1.35 var(--tekst); color: var(--fout) }
.veldmelding .ic { width: 16px; height: 16px; margin-top: 1px }
.veldmelding small { display: block; font-weight: 400; color: var(--zacht) }
.veldhint { margin: 4px 0 0; font-size: var(--f-xs); color: var(--zacht) }

/* keuzes: vakken van 44 px, gekozen = accentrand */
.keuze { gap: 8px }
.keuze label { min-height: var(--doel); display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: var(--r); border: 1px solid var(--lijn); background: var(--vlak); font: 400 var(--f-s)/1.3 var(--tekst); color: var(--inkt) }
.keuze label:has(input:checked) { border-color: var(--acc); background: var(--acc-vlak); color: var(--acc-inkt); font-weight: 500; box-shadow: inset 0 0 0 1px var(--acc) }
.keuze label:has(input:disabled) { opacity: .5; cursor: not-allowed }
.keuze input[type="checkbox"] { position: static; opacity: 1; pointer-events: auto; width: 18px; height: 18px; margin: 0; accent-color: var(--acc) }
.keuze label:has(input:focus-visible), .stalen label:has(input:focus-visible) { outline: 2px solid var(--acc); outline-offset: 2px }
.schakel { min-height: var(--doel); gap: 12px; font-size: var(--f-s) }
.schakel input { width: 20px; height: 20px; accent-color: var(--acc); flex: none }
.stalen { gap: 8px }
.stalen label { font: 400 var(--f-xs)/1.2 var(--tekst); color: var(--inkt) }
.stalen .c { font: 500 var(--f-xs) var(--mono) }
.proef { border-radius: var(--r) }
.stalen label:has(input:checked) .proef { outline: 2px solid var(--acc); outline-offset: 2px }
.gekozen { font-size: var(--f-s) }
.stalen.lak { grid-template-columns: repeat(3, minmax(0, 128px)) }

/* meldingen */
.melding { margin: 0 16px 16px; padding: 12px; border: 1px solid color-mix(in srgb, var(--waarsch) 40%, transparent); border-left-width: 1px; border-radius: var(--r); background: var(--waarsch-vlak); color: var(--inkt); font-size: var(--f-s) }
.veilig { margin: 0 16px 16px; padding: 12px; border-radius: var(--r); font-size: var(--f-s) }
.veilig b { font-size: var(--f-s); font-weight: 600 }
.stip { width: 8px; height: 8px }

/* prijs */
.prijs { padding: 16px; background: var(--vlak); border-top: 1px solid var(--lijn) }
.prijs .lab { font: 500 var(--f-s) var(--tekst); text-transform: none; letter-spacing: 0; color: var(--zacht); margin: 0 }
.prijs .bedrag { font: 600 32px/1.15 var(--mono); color: var(--inkt); letter-spacing: -.02em; font-variant-numeric: tabular-nums; margin-top: 4px }
.prijs .sub2 { font-size: var(--f-s); color: var(--zacht) }
.meter .lat { height: 6px; border-radius: 3px }
.meter .bandje { border-radius: 3px }
.meter .pin { top: -5px; height: 16px; width: 3px; border-radius: 1px }
.meter .schaal { font: 400 var(--f-xs) var(--mono) }
.chip { border-radius: var(--r); padding: 4px 8px; font: 500 var(--f-xs) var(--tekst); margin-top: 8px }
.chip::before { width: 6px; height: 6px }
.opbouw { margin-top: 12px; font-size: var(--f-s); gap: 4px; padding-top: 12px; border-top: 1px solid var(--lijn2) }
.opbouw span:last-child { font: 400 var(--f-s) var(--mono) }

/* weergave en tabbladen */
.tabs { border-bottom: 1px solid var(--lijn); gap: 0 }
.tabs button { font: 500 var(--f-m) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht); min-height: var(--doel); padding: 8px 16px; border-bottom: 2px solid transparent }
.tabs button[aria-selected="true"] { color: var(--inkt); border-bottom-color: var(--acc) }
.toon { border-radius: 0 0 var(--r2) var(--r2); box-shadow: none }
.kamer .hint, .drie3d .hint { font: 400 var(--f-xs) var(--tekst); color: #2a2f33; background: rgba(255, 255, 255, .88); border-radius: var(--r) }
.maten { font: 400 var(--f-s) var(--mono); gap: 4px 16px }
.oef { font-size: var(--f-s) }

/* knoppen */
.knop { min-height: var(--doel); display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 16px; border-radius: var(--r); border: 1px solid var(--lijn); background: var(--vlak); color: var(--inkt); font: 500 var(--f-s)/1.2 var(--tekst); text-decoration: none; cursor: pointer }
.knop:hover { background: var(--vlak3); color: var(--inkt) }
.knop.vol, .knop.vol:hover { background: var(--acc); border-color: var(--acc); color: var(--acc-op); filter: none }
.knop.vol:hover { background: color-mix(in srgb, var(--acc) 88%, #000) }
.knop:disabled, .knop:disabled:hover { opacity: .5; background: var(--vlak); color: var(--inkt) }
.knop.vol:disabled { background: var(--acc); color: var(--acc-op) }
.knoppen { gap: 8px }

/* werkplaats en instellingen */
.wkop { padding-block: 24px 16px }
.wkop h1 { font: 600 var(--f-3xl)/1.2 var(--tekst) }
.matlabel { font: 500 var(--f-xs) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht); background: none; padding: 0; border-radius: 0; display: inline-flex; align-items: center; gap: 8px; margin-bottom: 4px }
.matlabel::before { content: ""; width: 8px; height: 8px; border-radius: 2px; background: var(--m, var(--m-deur)) }
.tegels { gap: 8px }
.tegel { border-radius: var(--r2) }
.tegel span { font: 400 var(--f-xs) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht) }
.tegel b { font: 500 var(--f-xl) var(--mono); font-variant-numeric: tabular-nums }
section.deel { margin-top: 32px }
section.deel > h2 { font: 600 var(--f-xl) var(--tekst); border-bottom: 1px solid var(--inkt); padding-bottom: 8px; margin-bottom: 16px }
section.deel > h2 small { font: 400 var(--f-s) var(--tekst) }
.tabelvak { border-radius: var(--r2) }
table { font-size: var(--f-s) }
th { font: 600 var(--f-xs) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht); padding: 8px 12px }
td { padding: 8px 12px }
td.n { font: 400 var(--f-s) var(--mono); font-variant-numeric: tabular-nums }
.inst table input { width: 120px; min-height: 40px; text-align: right }
.mtabs button, .stukknop { border-radius: var(--r); min-height: var(--doel); font-family: var(--tekst) }
.mtabs button[aria-pressed="true"] { border-color: var(--acc); background: var(--acc-vlak); color: var(--acc-inkt) }
.stukknop .nr, .mlijst .nr { font-family: var(--mono) }
.wtabs { border-bottom: 1px solid var(--lijn); gap: 0; margin-top: 24px }
.wtabs button { font: 500 var(--f-m) var(--tekst); letter-spacing: 0; text-transform: none; color: var(--zacht); background: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: 8px 16px; min-height: var(--doel) }
.wtabs button small { font: 400 var(--f-xs) var(--tekst); color: var(--zacht) }
.wtabs button[aria-selected="true"] { background: none; color: var(--inkt); border-bottom-color: var(--acc) }
.windex { gap: 8px; padding: 16px 0 }
.windex button:hover, .windex button:focus-visible { border-color: var(--acc); background: var(--acc-vlak); color: var(--acc-inkt) }
dialog { border-radius: var(--r2); border: 1px solid var(--lijn); box-shadow: var(--schaduw-hoog); background: var(--vlak); color: var(--inkt) }
dialog::backdrop { background: rgba(10, 14, 18, .55) }
footer { font-size: var(--f-xs); color: var(--zacht) }

/* fitness: catalogus */
.filters .veld > label { font: 500 var(--f-s) var(--tekst) }
.chips { gap: 8px }
.chips button i { border-radius: 2px }
.kaart .nr { font: 400 var(--f-xs) var(--mono); color: var(--zacht) }
.kaart b { font: 600 var(--f-m) var(--tekst) }
.kaart .pr b { font-family: var(--mono); font-weight: 500 }
dl.feiten { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 4px 16px; margin: 0; font-size: var(--f-s) }
dl.feiten dt { color: var(--zacht) } dl.feiten dd { margin: 0 }
.oef span { border-radius: var(--r) }
dl.feiten dd { font-family: var(--mono) }
.open-punten { border-radius: var(--r) }

/* opmeting: bovenaan elke configurator, de maten eerst; op de gsm één kolom */
.opmeting-vak { background: var(--vlak); border: 1px solid var(--lijn); border-radius: var(--r2); margin: 24px 0 16px }
.opmeting-vak > .groepkop { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 16px; padding: 16px 16px 0 }
.opmeting-vak > .groepkop h2 { font-size: var(--f-xl) }
.opmeting-vak > .groepkop p { margin: 0; font-size: var(--f-s); color: var(--zacht) }
.opmeting-vak > .vormkeuze { padding: 16px 16px 0 }
.opm-velden { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; padding: 16px; align-items: start }
.opm-velden .breed { grid-column: span 2 } .opm-velden textarea { min-height: 72px }
.opmeting-vak > .info { padding: 0 16px 16px; margin: 0 }
.opmeting-vak .dak, .haaks { border-top: 1px solid var(--lijn2); padding: 16px }
.opmeting-vak .plaatsvak { border-top: 1px solid var(--lijn2); padding: 16px; display: grid; gap: 8px }
.opmeting-vak .plaatsvak h3 { font-size: var(--f-m); margin: 0 }
.opmeting-vak .plaatsvak .opm-velden { padding: 8px 0 }
.plaats-rij { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px }
.plaats-rij fieldset { margin: 0 }
.opmeting-vak .dak h3 { font-size: var(--f-m); margin: 0 0 4px } .opmeting-vak .dak > p { margin: 0 0 8px }
.opmeting-vak .dakkant + .dakkant { margin-top: 8px; padding-top: 8px; border-top: 0 }
.opmeting-vak .dakkant .opm-velden { padding: 8px 0 0 }
.haaks { padding-block: 0 } .haaks summary { min-height: var(--doel); display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500; font-size: var(--f-s) }
.haaks .opm-velden { padding: 0 0 16px }
.haaks .uitkomst { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 0 0 16px; font-size: var(--f-s) }
.haaks .uitkomst .let { color: var(--waarsch) } .num { font-family: var(--mono); font-variant-numeric: tabular-nums }
.kiezen { margin: 8px 0 16px } .kiezen > h2 { font-size: var(--f-xl); margin: 0 0 8px }
@media (max-width: 560px) { .opm-velden .breed { grid-column: auto } }

/* keuzetegels (keuzetegels.mjs): groot beeld, lijnschets, titel en één regel; om samen met de klant te kiezen */
.keuzetegels { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--kt-min, 180px), 1fr)); gap: 8px }
.keuzetegels[data-maat="groot"] { --kt-min: 240px } .keuzetegels[data-maat="klein"] { --kt-min: 132px }
.keuzetegel { position: relative; display: flex; flex-direction: column; min-height: var(--doel); min-width: 0; padding: 0; text-align: left; border: 1px solid var(--lijn); border-radius: var(--r2); background: var(--vlak); color: var(--inkt); font: inherit; cursor: pointer; overflow: hidden }
.keuzetegel:hover { border-color: color-mix(in srgb, var(--acc) 50%, var(--lijn)) }
.keuzetegel[aria-checked="true"] { border-color: var(--acc); box-shadow: inset 0 0 0 1px var(--acc) }
.keuzetegel[aria-disabled="true"] { cursor: not-allowed; opacity: .55 }
.keuzetegel:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px }
.kt-beeld { display: grid; place-items: center; aspect-ratio: 16 / 9; background: var(--tekvlak); border-bottom: 1px solid var(--lijn2); overflow: hidden }
.keuzetegels[data-maat="klein"] .kt-beeld { aspect-ratio: 4 / 3 }
.kt-beeld img, .kt-beeld svg { display: block; width: 100%; height: 100%; object-fit: contain }
.kt-schets { position: absolute; right: 8px; bottom: 8px; color: var(--zacht); line-height: 0 }
.kt-beeld ~ .kt-schets { top: 8px; bottom: auto; left: 8px; right: auto; background: color-mix(in srgb, var(--vlak) 90%, transparent); border-radius: var(--r); padding: 2px }
.keuzetegel:not(:has(.kt-beeld)) .kt-schets { position: static; padding: 12px 12px 0 }
.kt-tekst { display: grid; gap: 2px; padding: 8px 12px 12px; min-width: 0 }
.keuzetegel:not(:has(.kt-beeld)) .kt-tekst { padding-top: 8px }
.kt-titel { font: 600 var(--f-m)/1.3 var(--tekst); padding-right: 24px }
.kt-uitleg { font: 400 var(--f-s)/1.35 var(--tekst); color: var(--zacht) }
.kt-reden { font: 500 var(--f-xs)/1.3 var(--tekst); color: var(--waarsch) }
.kt-vink { position: absolute; right: 8px; top: 8px; display: none; fill: var(--acc); stroke: var(--acc-op) }
.kt-beeld ~ .kt-vink, .kt-beeld ~ .kt-tekst ~ .kt-vink { top: 8px }
.keuzetegel[aria-checked="true"] .kt-vink { display: block }
@media (max-width: 560px) { .keuzetegels { --kt-min: 148px } .keuzetegels[data-maat="groot"] { --kt-min: 100% } }

/* klantweergave: wat alleen voor de werkplaats is, verdwijnt */
:host([data-klant]) [data-intern], :root[data-klant] [data-intern] { display: none !important }

/* meethulp: "Hoe meten?" naast een maatveld, met een schets in een venster (op de gsm schermvullend) */
.meetknop { display: inline-flex; align-items: center; gap: 4px; min-height: var(--doel); min-width: var(--doel); justify-content: flex-end; padding: 0 0 0 8px; margin: 0; border: 0; background: none; color: var(--acc); font: 500 var(--f-xs) var(--tekst); cursor: pointer; white-space: nowrap }
.meetknop .ic { width: 16px; height: 16px }
.meetknop:hover { text-decoration: underline; text-underline-offset: 3px }
dialog.meetvenster { width: min(720px, calc(100vw - 32px)); max-width: none; padding: 0 }
dialog.meetvenster > header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 8px 8px 16px; border-bottom: 1px solid var(--lijn) }
dialog.meetvenster > header h2 { font-size: var(--f-l) }
dialog.meetvenster .schets { padding: 16px; background: var(--vlak) }
dialog.meetvenster .schets svg { display: block; width: 100%; height: auto; max-height: 62vh }
dialog.meetvenster .regel { margin: 0; padding: 0 16px 16px; font-size: var(--f-m) }
dialog.meetvenster .regel small { display: block; margin-top: 4px; font-size: var(--f-s); color: var(--zacht) }
.sluitknop { min-width: var(--doel); min-height: var(--doel); display: grid; place-items: center; border: 0; background: none; color: var(--inkt); border-radius: var(--r); cursor: pointer }
.sluitknop:hover { background: var(--vlak3) }
@media (max-width: 600px) {
  dialog.meetvenster { width: 100vw; height: 100dvh; max-height: none; margin: 0; border: 0; border-radius: 0; display: grid; grid-template-rows: auto 1fr auto }
  dialog.meetvenster:not([open]) { display: none }
  dialog.meetvenster > header { padding-top: max(8px, env(safe-area-inset-top, 0px)) }
  dialog.meetvenster .schets { display: grid; align-items: center }
  dialog.meetvenster .schets svg { max-height: none }
  dialog.meetvenster .regel { padding-bottom: max(16px, env(safe-area-inset-bottom, 0px)) }
}
/* de schetsen: lijnen en vlakken uit de variabelen, de maat in het accent */
.ms .bouw { fill: var(--vlak3); stroke: var(--zacht); stroke-width: 1.25 }
.ms .bouw2 { fill: var(--vlak2); stroke: var(--zacht); stroke-width: 1.25 }
.ms .lijn { fill: none; stroke: var(--inkt); stroke-width: 1.75; stroke-linejoin: round; stroke-linecap: round }
.ms .lijn.dik { stroke-width: 4 }
.ms .dun { fill: none; stroke: var(--zacht); stroke-width: 1 }
.ms .hulp { fill: none; stroke: var(--zacht); stroke-width: 1; stroke-dasharray: 4 3 }
.ms .glas { fill: color-mix(in srgb, var(--acc) 10%, var(--vlak)); stroke: var(--inkt); stroke-width: 1.25 }
.ms .maat { fill: none; stroke: var(--acc); stroke-width: 2; stroke-linecap: round }
.ms .maatvlak { fill: var(--acc) }
.ms text { font: 400 12px var(--tekst); fill: var(--zacht) }
.ms text.mt { font: 600 13px var(--tekst); fill: var(--acc) }
.ms text.nm { font: 500 12px var(--tekst); fill: var(--inkt) }

@media (max-width: 880px) { .deur > :last-child, .hoofd > div:has(.drie3d#v3d) { order: -1 } .band .wrap { padding-block: 16px } .band h1 { font-size: var(--f-2xl) } .prijs .bedrag { font-size: 28px } }
@media (max-width: 700px) { .wtabs button { padding: 8px 4px; font-size: var(--f-s); text-align: center } }
@media (max-width: 560px) { .matkeus a { padding-inline: 12px } .sub a { padding-inline: 8px; font-size: var(--f-s) } .wkop h1 { font-size: var(--f-2xl) } }
`;
