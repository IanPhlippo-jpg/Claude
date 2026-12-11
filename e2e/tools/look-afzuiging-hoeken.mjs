// look: het eindresultaat van de afzuiging v8 van elke hoek (Ian): de 4 schuine hoeken van boven en van onder, de 6
// standaardaanzichten, met en zonder de draaiknop. Schrijft e2e-out/hoeken/*.png op 2x resolutie.
// Gebruik: node e2e/tools/look-afzuiging-hoeken.mjs (dev-server met test hooks op 5184, of E2E_URL)
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { settle } from '../lib/wait.mjs';
const UIT = 'e2e-out/hoeken';
mkdirSync(UIT, { recursive: true });
const browser = await chromium.launch(process.platform === 'win32' ? { channel: process.env.PW_CHANNEL ?? 'msedge' } : { ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(process.env.E2E_URL ?? 'http://localhost:5184/');
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('phlippo.theme', 'light'); });
await page.reload();
await page.waitForSelector('.k-viewport');
await page.click('.k-doctype:has-text("Part")');
const lees = (f) => { const d = JSON.parse(readFileSync(`voorbeelden/afzuiging/${f}`, 'utf8')); delete d.format; return d; };
const open = async (d) => { await page.evaluate((x) => window.__phlippoStore.getState().openDocument(x), d); await page.waitForTimeout(3000); }; // fixed: shot tool, time for the light and the exact bodies before the photo
const VENSTER = { x: 240, y: 145, width: 1650, height: 880 };
const druk = async (toets, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(toets); await settle(page); } };
const foto = async (naam) => { await page.keyboard.press('f'); await page.mouse.move(5, 1070); await page.waitForTimeout(1800); await page.screenshot({ path: `${UIT}/${naam}.png`, clip: VENSTER }); console.log('foto', naam); }; // fixed: shot tool
// schuin: vanuit het vooraanzicht k x 90° om de verticale as, 45° erbij, en 30° kantelen (naar boven of naar onder)
const schuin = async (k, onder, naam) => {
  await druk('Control+1');
  await druk('Shift+ArrowLeft', k);
  await druk('ArrowLeft', 3);
  await druk(onder ? 'ArrowUp' : 'ArrowDown', 2);
  await foto(naam);
};
const KNOP = /^a(7|8|12|14|15|dk\d|dkr\d|dn\d|sd\d|sk\d|sdk\d|su\d)$/;
const geheel = lees('Afzuiging.kcad');
const module = lees('Afzuiging.kcad');
module.components = module.components.filter((c) => !KNOP.test(c.id));
for (const [doc, tag] of [[module, 'module'], [geheel, 'met-knop']]) {
  await open(doc);
  const hoeken = ['voor-links', 'links-achter', 'achter-rechts', 'rechts-voor'];
  for (let k = 0; k < 4; k++) await schuin(k, false, `${tag}-boven-${hoeken[k]}`);
  if (tag === 'module') {
    for (let k = 0; k < 4; k++) await schuin(k, true, `${tag}-onder-${hoeken[k]}`);
    for (const [t, n] of [['Control+1', 'voor'], ['Control+2', 'achter'], ['Control+3', 'links'], ['Control+4', 'rechts'], ['Control+5', 'boven'], ['Control+6', 'onder']]) { await druk(t); await foto(`${tag}-${n}`); }
  }
}
console.log('errors', errors);
await browser.close();
