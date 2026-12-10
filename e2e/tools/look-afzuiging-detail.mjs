// look: detailfoto's van de afzuiging v8 ter controle (Ian): elk onderdeel apart, een opengewerkt beeld en doorsneden
// door de klauwen, de ledgoot, het vak met de adapter en de ventilator. Schrijft e2e-out/detail/*.png op 2x resolutie,
// zodat er later uitsneden van gemaakt kunnen worden. Gebruik: node e2e/tools/look-afzuiging-detail.mjs (dev-server 5184)
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { settle } from '../lib/wait.mjs';
const UIT = 'e2e-out/detail';
mkdirSync(UIT, { recursive: true });
const browser = await chromium.launch(process.platform === 'win32' ? { channel: process.env.PW_CHANNEL ?? 'msedge' } : { ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(process.env.E2E_URL ?? 'http://localhost:5184/');
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('phlippo.theme', 'light'); });
await page.reload();
await page.waitForSelector('.k-viewport');
await page.click('.k-doctype:has-text("Part")');
const MAP = 'voorbeelden/afzuiging/';
const lees = (f) => { const d = JSON.parse(readFileSync(MAP + f, 'utf8')); delete d.format; return d; };
const open = async (d) => { await page.evaluate((x) => window.__phlippoStore.getState().openDocument(x), d); await page.waitForTimeout(3000); }; // fixed: shot tool, time for the light and the exact bodies before the photo
// alleen het grafische venster fotograferen (zonder lint en boom)
const VENSTER = { x: 240, y: 145, width: 1650, height: 880 };
const kijk = async (toets, naam) => { await page.keyboard.press(toets); await settle(page); await page.keyboard.press('f'); await page.mouse.move(5, 1070); await page.waitForTimeout(1800); await page.screenshot({ path: `${UIT}/${naam}.png`, clip: VENSTER }); }; // fixed: shot tool, time for the light and the exact bodies before the photo
const snede = async (sv) => { await page.evaluate((x) => window.__phlippoStore.setState({ sectionView: x }), sv); await page.waitForTimeout(1500); }; // fixed: shot tool, time for the light and the exact bodies before the photo
const KNOP = /^a(7|8|12|14|15|dk\d|dkr\d|dn\d|sd\d|sk\d|sdk\d|su\d)$/;

// 1. elk onderdeel apart
const DELEN = [
  ['Romp', ['Control+7', 'Control+6']], ['Bodemplaat', ['Control+7', 'Control+6']], ['Bovenframe', ['Control+7']], ['Rooster-LB', ['Control+5']],
  ['Filtercassette', ['Control+7', 'Control+6']], ['Nagelfilter', ['Control+7']], ['Instroomplaat', ['Control+7']], ['Instroomtuit', ['Control+7']],
  ['Ledgoot', ['Control+7']], ['Leddiffuser', ['Control+7']], ['Ledstrip', ['Control+7']], ['Afdichtlip', ['Control+7']], ['Foamband', ['Control+7']],
  ['Klauw', ['Control+7']], ['Besturingsprint', ['Control+7']], ['Netadapter-GST120A48', ['Control+7']], ['Ventilator-San-Ace-C225', ['Control+7']],
  ['Knophouder', ['Control+7']],
];
for (const [deel, toetsen] of DELEN) {
  await open(lees(`${deel}.kcad`));
  for (const t of toetsen) await kijk(t, `deel-${deel}${t === 'Control+6' ? '-onder' : t === 'Control+5' ? '-boven' : ''}`);
}

// 2. opengewerkt: bovendelen omhoog, ventilator, adapter, print en bodemplaat omlaag
const OP = { a2: 330, a6m1: 270, a6m2: 270, a6m3: 270, a6m4: 270, a6: 270, a3l: 215, a3f: 215, a3n: 200, a3: 165, aled1: 120, aled2: 95, aled3: 70, a9: 35, as51: 420, as52: 420, as53: 420, as54: 420 };
const NEER = { a9t: -120, a5: -230, a20: -230, a22: -230, a4: -360, as41: -440, as42: -440, as43: -440, as44: -440 };
const opengewerkt = lees('Afzuiging.kcad');
opengewerkt.components = opengewerkt.components.filter((c) => !KNOP.test(c.id) && c.id !== 'a18');
for (const c of opengewerkt.components) {
  const dy = OP[c.id] ?? NEER[c.id] ?? (/^as[v]\d$/.test(c.id) ? -440 : /^avi\d$/.test(c.id) ? -400 : 0);
  c.position = [c.position[0], c.position[1] + dy, c.position[2]];
}
await open(opengewerkt);
await kijk('Control+7', 'opengewerkt-iso');
await kijk('Control+1', 'opengewerkt-voor');

// 3. de module zonder de draaiknop: van boven, van onder, links en rechts
const mod = lees('Afzuiging.kcad');
mod.components = mod.components.filter((c) => !KNOP.test(c.id));
await open(mod);
for (const [t, n] of [['Control+7', 'module-iso'], ['Control+5', 'module-boven'], ['Control+6', 'module-onder'], ['Control+3', 'module-links'], ['Control+4', 'module-rechts'], ['Control+1', 'module-voor'], ['Control+2', 'module-achter']]) await kijk(t, n);
// zonder rooster en frame: de cassette, de ledgoot en de klauwen van boven
const open1 = lees('Afzuiging.kcad');
open1.components = open1.components.filter((c) => !KNOP.test(c.id) && !/^(a2|a6|a6m\d|as5\d)$/.test(c.id));
await open(open1);
await kijk('Control+5', 'zonder-rooster-boven');
await kijk('Control+7', 'zonder-rooster-iso');
// zonder cassette: de instroomplaat, de vingerbeveiliging en de ledgoot
open1.components = open1.components.filter((c) => !/^(a3|a3n|a3f|a3l)$/.test(c.id));
await open(open1);
await kijk('Control+7', 'zonder-cassette-iso');
// zonder bodemplaat: ventilator, adapter en print van onder
const onder = lees('Afzuiging.kcad');
onder.components = onder.components.filter((c) => !KNOP.test(c.id) && !/^(a4|asv\d|as4\d)$/.test(c.id));
await open(onder);
await kijk('Control+6', 'zonder-bodem-onder');
await kijk('Control+7', 'zonder-bodem-iso');

// 4. doorsneden van de module
await open(mod);
const SNEDEN = [
  [{ plane: 'right', offset: 0, flip: false, cap: true }, 'Control+4', 'snede-midden-zij'],
  [{ plane: 'front', offset: 18, flip: false, cap: true }, 'Control+1', 'snede-midden-voor'],
  [{ plane: 'front', offset: 128.5, flip: false, cap: true }, 'Control+1', 'snede-klauwen-voor'],
  [{ plane: 'right', offset: 133, flip: false, cap: true }, 'Control+4', 'snede-klauwen-zij'],
  [{ plane: 'right', offset: 108, flip: false, cap: true }, 'Control+4', 'snede-ledgoot-zij'],
  [{ plane: 'front', offset: -120, flip: false, cap: true }, 'Control+1', 'snede-vak-adapter'],
  [{ plane: 'top', offset: -80, flip: false, cap: true }, 'Control+5', 'snede-hoogte-ventilator'],
  [{ plane: 'top', offset: -12, flip: false, cap: true }, 'Control+5', 'snede-hoogte-ledgoot'],
  [{ plane: 'right', offset: 0, flip: false, cap: true }, 'Control+7', 'snede-midden-iso'],
  [{ plane: 'front', offset: 128.5, flip: false, cap: true }, 'Control+7', 'snede-klauwen-iso'],
  [{ plane: 'front', offset: -120, flip: false, cap: true }, 'Control+7', 'snede-vak-iso'],
];
for (const [sv, t, n] of SNEDEN) { await snede(sv); await kijk(t, n); }
await snede(null);

// 5. de draaiknop
const knop = lees('Afzuiging.kcad');
knop.components = knop.components.filter((c) => KNOP.test(c.id));
await open(knop);
await kijk('Control+7', 'knop-iso');
await kijk('Control+6', 'knop-onder');
await snede({ plane: 'front', offset: 200, flip: false, cap: true });
await kijk('Control+1', 'knop-snede');
await snede(null);
console.log('errors', errors);
await browser.close();
