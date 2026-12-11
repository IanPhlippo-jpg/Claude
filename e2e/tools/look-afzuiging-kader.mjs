// look: het klikkader van de afzuiging (8.1): los, op de module zonder rooster en de schroeven eronder (dev-server 5184)
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { settle } from '../lib/wait.mjs';
const UIT = 'e2e-out/kader';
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

await open(lees('Klikkader.kcad'));
await kijk('Control+7', 'kader-iso');
await kijk('Control+6', 'kader-onder');
const zonder = (weg) => { const d = lees('Afzuiging.kcad'); d.components = d.components.filter((c) => !KNOP.test(c.id) && !weg.includes(c.id)); return d; };
await open(zonder(['a2']));
await kijk('Control+7', 'zonder-rooster-iso');
await kijk('Control+5', 'zonder-rooster-boven');
await open(zonder(['a2', 'a6k']));
await kijk('Control+7', 'zonder-kader-iso');
await kijk('Control+5', 'zonder-kader-boven');
console.log('errors', JSON.stringify(errors));
await browser.close();
