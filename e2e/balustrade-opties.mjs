// E2e van de detailopties van de balustrade-configurator (keuze van Ian 2026-11-28): de gebouwde map (maak-web.mjs)
// via een eigen statische server. De tegels Begin/Einde, Hoeken, Overgang trap-bordes en Leuning staan er; elk
// 3D-fototje laadt (een echte PNG van 480 x 360); een klik op een tegel verandert de grote 3D en de prijs; een tegel die
// niet past is uitgeschakeld en noemt de reden (en een klik verandert niets); "zelfde als begin" laat de eindtegels
// verschijnen; geen horizontale scroll op een gsm. Schermafbeeldingen op gsm (390) en tablet (820).
// Gebruik: node e2e/balustrade-opties.mjs [gebouwde map] [map voor de schermafbeeldingen]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { checks, exitCode, track } from './lib/check.mjs';

const { results, check } = checks(), errors = [];
const MAP = resolve(process.argv[2] ?? mkdtempSync(join(tmpdir(), 'balustrade-opties-e2e-')));
if (!process.argv[2]) execFileSync(process.execPath, ['bibliotheek/balustrades/maak-web.mjs', MAP], { stdio: 'inherit' });
const SHOTS = resolve(process.argv[3] ?? process.env.E2E_OUT ?? (process.platform === 'win32' ? 'e2e-out/balustrade-opties' : '/tmp/balustrade-opties-e2e'));
mkdirSync(SHOTS, { recursive: true });

const TYPE = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const SKELET = '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0">';
const srv = createServer(async (q, r) => {
  try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(MAP, p.endsWith('/') ? `${p}index.html` : p); if (!f.startsWith(MAP)) throw new Error('buiten de map'); let b = await readFile(f); if (/[\\/]index\.html$/.test(f)) b = Buffer.from(SKELET + b.toString('utf8') + '</body></html>'); r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => srv.once('listening', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch(process.platform === 'win32' ? { channel: process.env.PW_CHANNEL ?? 'msedge' } : { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });

const tegel = (page, sectie, id) => page.locator(`.ot-tegel[data-sectie="${sectie}"][data-optie="${id}"]`);
/** wachten tot alle fototjes geladen zijn (of de tijd op is); geeft [geladen, totaal] */
const fototjes = (page, ms = 90000) => page.waitForFunction(() => { const im = [...document.querySelectorAll('.ot-tegel img')]; return im.length > 0 && im.every((i) => i.complete && i.naturalWidth > 0); }, null, { timeout: ms }).then(() => true, () => false);
const telling = (page) => page.evaluate(() => { const im = [...document.querySelectorAll('.ot-tegel img')]; return [im.filter((i) => i.complete && i.naturalWidth > 0).length, im.length, im.filter((i) => i.naturalWidth === 480 && i.naturalHeight === 360).length]; });
/** een vingerafdruk van de grote 3D (de pixels van het canvas) */
const beeld3d = (page) => page.evaluate(() => { const c = document.querySelector('#v3d canvas'); if (!c) return ''; const u = c.toDataURL('image/jpeg', 0.5); let h = 0; for (let i = 0; i < u.length; i += 7) h = (h * 31 + u.charCodeAt(i)) | 0; return `${u.length}:${h}`; });
const prijs = (page) => page.locator('#p-bedrag').textContent();
const geenHorScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const keuze = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('balustrades-keuze') || '{}'));

// ---------------------------------------------------------------- desktop: tegels, fototjes, kiezen, ongeldig
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), page = await ctx.newPage();
  track(page, errors);
  await page.goto(`${URL0}/index.html`);
  await page.locator('.ot-tegel').first().waitFor({ timeout: 60000 });
  await page.locator('#v3d canvas').waitFor({ timeout: 60000 });
  for (const s of ['begin', 'leuning']) check(`sectie ${s} staat er`, await page.locator(`.ot-sectie[data-sectie="${s}"]`).count() === 1);
  check('standaard (recht): geen hoek- en geen overgangtegels', await page.locator('.ot-sectie[data-sectie^="hoek"], .ot-sectie[data-sectie="overgang"]').count() === 0);
  check('10 tegels voor begin en einde', await page.locator('.ot-tegel[data-sectie="begin"]').count() === 10);
  check('elke tegel heeft een lijnschets', await page.locator('.ot-tegel .ot-schets svg').count() === await page.locator('.ot-tegel').count());
  const ok = await fototjes(page), [n, tot, scherp] = await telling(page);
  check('alle 3D-fototjes laden', ok && n === tot, `${n}/${tot}`);
  check('de fototjes zijn 480 x 360 (240 x 180 op pixeldichtheid 2)', scherp === tot, `${scherp}/${tot}`);
  // drie fototjes bewaren om na te kijken
  for (const id of ['paal-bol', 'krul', 'muur-plaat']) { const src = await tegel(page, 'begin', id).locator('img').getAttribute('src'); if (src) await writeFile(join(SHOTS, `fototje-${id}.png`), Buffer.from(src.split(',')[1], 'base64')); }
  // standaard: eindpaal gekozen
  check('standaard is de eindpaal gekozen', await tegel(page, 'begin', 'paal').getAttribute('aria-pressed') === 'true');
  // ongeldig: krul met een ronde buis (S1 heeft een platte leuning: krul past) -> kies eerst de ronde buis
  await tegel(page, 'leuning', 'rond').click(); await page.waitForTimeout(600);
  check('leuning ronde buis gekozen', await tegel(page, 'leuning', 'rond').getAttribute('aria-pressed') === 'true');
  const krul = tegel(page, 'begin', 'krul');
  check('krul is uitgeschakeld bij een ronde buis', await krul.getAttribute('aria-disabled') === 'true');
  check('de reden staat op de tegel', /buigt koud pas vanaf R 140/.test(await krul.locator('.ot-reden').textContent()), await krul.locator('.ot-reden').textContent());
  const p0 = await prijs(page), b0 = await beeld3d(page);
  await krul.click({ force: true }); await page.waitForTimeout(500);
  check('een klik op een uitgeschakelde tegel verandert niets', (await keuze(page)).begin === 'paal' && await prijs(page) === p0 && await beeld3d(page) === b0);
  // geldig: afgeronde uitloop -> 3D en prijs veranderen
  await tegel(page, 'begin', 'rond').click(); await page.waitForTimeout(1200);
  check('afgeronde uitloop gekozen (begin en einde)', (await keuze(page)).begin === 'rond' && await tegel(page, 'begin', 'rond').getAttribute('aria-pressed') === 'true');
  const p1 = await prijs(page), b1 = await beeld3d(page);
  check('de prijs verandert met het uiteinde', p1 !== p0, `${p0} -> ${p1}`);
  check('de grote 3D verandert met het uiteinde', b1 !== b0);
  // einde apart
  await page.locator('[data-veld="eindZelfde"]').uncheck(); await page.waitForTimeout(800);
  check('"zelfde als begin" uit: de eindtegels verschijnen', await page.locator('.ot-tegel[data-sectie="eind"]').count() === 10);
  await tegel(page, 'eind', 'muur-plaat').click(); await page.waitForTimeout(1000);
  check('einde tegen de muur met een muurplaat', (await keuze(page)).eind === 'muur-plaat' && await tegel(page, 'eind', 'muur-plaat').getAttribute('aria-pressed') === 'true');
  check('de 3D verandert met het einde', await beeld3d(page) !== b1);
  await page.locator('.ot-sectie[data-sectie="begin"]').evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: join(SHOTS, 'opties-begin-einde-desktop.png') });
  // hoek: vorm met een hoek -> hoektegels; gebogen
  await page.locator('#k-vorm [data-waarde="hoek"]').click(); // de vorm is een keuzetegel (werkplaats/keuzetegels.mjs) await page.waitForTimeout(1200);
  check('vorm met een hoek: hoektegels en binnen/buiten', await page.locator('.ot-sectie[data-sectie="hoekA"]').count() === 1 && await page.locator('.ot-sectie[data-sectie="zijdeA"]').count() === 1);
  const b2 = await beeld3d(page);
  await tegel(page, 'hoekA', 'gebogen').click(); await page.waitForTimeout(1200);
  check('gebogen hoek gekozen', (await keuze(page)).hoekAType === 'gebogen');
  check('de 3D toont de gebogen hoek', await beeld3d(page) !== b2);
  await tegel(page, 'zijdeA', 'balkon').click(); await page.waitForTimeout(1200);
  check('buitenhoek gekozen', (await keuze(page)).hoekAZijde === 'balkon');
  await page.locator('.ot-sectie[data-sectie="hoekA"]').evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: join(SHOTS, 'opties-hoek-desktop.png') });
  // trap met bordes: overgang
  await page.locator('#k-vorm [data-waarde="trap"]').click(); await page.waitForTimeout(1500);
  check('trap: overgangtegels', await page.locator('.ot-sectie[data-sectie="overgang"]').count() === 1);
  await tegel(page, 'overgang', 'zwanenhals').click(); await page.waitForTimeout(1200);
  check('zwanenhals gekozen', (await keuze(page)).overgang === 'zwanenhals');
  // eik buiten kan niet
  await page.locator('#plaats-buiten').check({ force: true }); await page.waitForTimeout(1200);
  check('eik is uitgeschakeld buiten, met de reden', await tegel(page, 'leuning', 'hout').getAttribute('aria-disabled') === 'true' && /alleen binnen/.test(await tegel(page, 'leuning', 'hout').textContent()));
  await page.locator('.ot-sectie[data-sectie="overgang"]').evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: join(SHOTS, 'opties-overgang-desktop.png') });
  const ok2 = await fototjes(page, 120000), [n2, tot2] = await telling(page);
  check('ook na het wisselen laden alle fototjes', ok2 && n2 === tot2, `${n2}/${tot2}`);
  await ctx.close();
}

// ---------------------------------------------------------------- gsm en tablet: schermafbeeldingen, geen horizontale scroll
for (const [naam, vp] of [['gsm', { width: 390, height: 844, isMobile: true, hasTouch: true }], ['tablet', { width: 820, height: 1180, hasTouch: true }]]) {
  for (const thema of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, colorScheme: thema }), page = await ctx.newPage();
    track(page, errors);
    await ctx.addInitScript(() => localStorage.setItem('balustrades-keuze', JSON.stringify({ soort: 'spijlen', stijl: 'S2', vorm: 'trap', L1: 3000, L2: 1500, H: 1100, begin: 'rond', beginUitloop: 400, eindZelfde: false, eind: 'muur-plaat', overgang: 'boog' })));
    await page.goto(`${URL0}/index.html`);
    await page.locator('.ot-tegel').first().waitFor({ timeout: 60000 });
    await fototjes(page, 120000);
    check(`${naam} ${thema}: geen horizontale scroll`, await geenHorScroll(page), String(await page.evaluate(() => document.documentElement.scrollWidth)));
    await page.locator('#v3d').evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(400);
    await page.screenshot({ path: join(SHOTS, `3d-${naam}-${thema}.png`) });
    for (const s of ['begin', 'eind', 'overgang', 'leuning']) {
      const sec = page.locator(`.ot-sectie[data-sectie="${s}"]`);
      if (!(await sec.count())) { check(`${naam}: sectie ${s}`, false); continue; }
      await sec.evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(250);
      await page.screenshot({ path: join(SHOTS, `tegels-${s}-${naam}-${thema}.png`) });
    }
    await ctx.close();
  }
}

await browser.close(); srv.close();
console.log(`${results.filter((r) => r.ok).length}/${results.length} checks; schermafbeeldingen in ${SHOTS}`);
process.exitCode = exitCode(results, errors);
