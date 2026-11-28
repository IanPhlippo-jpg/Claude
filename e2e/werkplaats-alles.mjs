// Rondgang over alle configuraties van de werkplaats-app (2026-11-28, Ian: "alles moet kloppen en proper zijn bij alle
// configuraties"). Op de gebouwde map (bibliotheek/werkplaats/maak-werkplaats.mjs), met een eigen statische server.
//
// Fase A, op vier schermen (gsm 390x844, tablet 820x1180 en 1180x820, laptop 1440x900): elke stijl (deuren staal en alu),
//   elke soort en stijl (balustrades) en elk toestel (fitness) op de gewone maat, in de configurator en de
//   klantsamenvatting.
// Fase B, op de laptop: de combinaties (kleinste, gewone en grootste maat per stijl; profielen x scharnieren x gebruik;
//   glas; vorm x binnen/buiten x bevestiging; hoeken, trap en schuin dak; versies, maten en opties per toestel), met de
//   werkplaats: het prijsdocument en het werkblad.
// Fase C: elk maatveld te klein en te groot: een zichtbare melding op het veld en een klantsamenvatting die wacht.
//
// Per configuratie: geen fouten in de console of de pagina; geen NaN, undefined, null, Infinity of [object in de tekst of
// in de bladen; geen maat of prijs van nul of kleiner; de kostprijs in Prijzen = kostprijs() van het model (in Node
// berekend uit dezelfde modules); 3D getekend (de canvas is niet leeg); het werkblad met de opgegeven maten; geen tekst
// buiten zijn vak (e2e/lib/overflowScan.mjs); geen horizontale scroll. De app wordt gestuurd met zijn eigen API
// (window.werkplaats.app(id).zet), elke configuratie wordt echt getekend.
//
// Gebruik: node e2e/werkplaats-alles.mjs [gebouwde map] [uitmap] [--snel]
//   uitmap krijgt samenvatting.json (aantallen en alle fouten) en schermafbeeldingen; --snel neemt elke vijfde stijl.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { inflateSync } from 'node:zlib';
import { scanDom } from './lib/overflowScan.mjs';

const ARG = process.argv.slice(2), SNEL = ARG.includes('--snel'), POS = ARG.filter((a) => !a.startsWith('--'));
const MAP = resolve(POS[0] ?? mkdtempSync(join(tmpdir(), 'werkplaats-alles-')));
if (!POS[0]) execFileSync(process.execPath, ['bibliotheek/werkplaats/maak-werkplaats.mjs', MAP], { stdio: 'inherit' });
const UIT = resolve(POS[1] ?? process.env.E2E_OUT ?? (process.platform === 'win32' ? 'e2e-out/werkplaats-alles' : '/tmp/werkplaats-alles'));
mkdirSync(join(UIT, 'shots'), { recursive: true });
const t0 = Date.now();

// ---------------------------------------------------------------- de modellen in Node (dezelfde modules als de app)
const B = (p) => import(pathToFileURL(join(MAP, 'js', p)).href);
const D = await B('taatsdeuren/deuren.mjs'), DP = await B('taatsdeuren/prijzen.mjs'), DW = await B('taatsdeuren/werkwijze.mjs'), DO = await B('taatsdeuren/opties.mjs');
const BM = await B('balustrades/model.mjs'), BP = await B('balustrades/prijzen.mjs'), BW = await B('balustrades/werkwijze.mjs'), BO = await B('balustrades/onderdelen.mjs');
const FC = await B('fitness/catalogus.mjs'), FP = await B('fitness/prijzen.mjs'), FW = await B('fitness/werkwijze.mjs'), FO = await B('fitness/opties.mjs');
const eur = (v) => `€ ${(Math.round(v * 100) / 100).toLocaleString('nl-BE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const MAT = {
  staal: { stijl: 'boog', B: 1000, H: 2400, Z: 400, gebruik: 'binnen', systeem: 'auto', opbouw: 'enkel', glas: 'helder', scharnier: 'budget', afwerking: 'poedercoat', kleur: '9005', lak: 'fijnstructuur', plaatsen: true },
  alu: { stijl: 'drievak', B: 1000, H: 2400, Z: 400, gebruik: 'binnen', systeem: 'aanvraag', opbouw: 'enkel', glas: 'helder', scharnier: 'budget', afwerking: 'poedercoat', kleur: '9005', lak: 'fijnstructuur', plaatsen: false },
};
/** de kostprijs van een deur zoals de app hem rekent (teken() in bibliotheek/taatsdeuren/web/index.html, standaardinstellingen) */
function deurKost(mat, st) {
  const s = D.STIJLEN.find((x) => x.id === st.stijl), mm = D.minMaat(s);
  const Bb = Math.min(D.GRENZEN.B[1], Math.max(mm.B, st.B)), Hh = Math.min(D.GRENZEN.H[1], Math.max(mm.H, st.H));
  const k = mat === 'alu' ? { ...st, gebruik: 'binnen', opbouw: 'enkel', scharnier: 'budget', afwerking: 'poedercoat' } : st;
  const o = D.ontwerp(s.id, Bb, Hh, { gebruik: k.gebruik, systeem: k.systeem, opbouw: k.opbouw, scharnier: k.scharnier, zijlicht: k.Z });
  const r = DP.kostprijs(o, { gebruik: k.gebruik, systeem: k.systeem, opbouw: o.opbouw, glas: k.glas, scharnier: k.scharnier, afwerking: k.afwerking, ral: k.kleur, lak: k.lak, uurloon: 45, marge: mat === 'alu' ? 20 : 35, uren: { ...DW.UREN }, plaatsen: !!k.plaatsen });
  return { kost: r.kostprijs, verkoop: r.verkoop, maten: [Bb, Hh] };
}
const BAL_INST = () => ({ versie: 1, ...JSON.parse(JSON.stringify(BP.STANDAARD)), uren: { ...BW.UREN } });
function balKost(st) { const o = BM.ontwerp(st), r = BP.kostprijs(o, BAL_INST()); return { kost: r.kostprijs, verkoop: r.verkoop, maten: [Math.round(o.segs[0].Lh), o.k.H] }; }
const FIT_INST = () => ({ versie: 1, ...JSON.parse(JSON.stringify(FP.STANDAARD)), uren: { ...FW.UREN } });
const optVan = (x = {}) => { const af = {}; for (const k of ['ral', 'leer', 'chroom', 'logo']) if (x[k] != null) af[k] = x[k]; return { ...(x.maat ? { maat: x.maat } : {}), ...(x.opties?.length ? { opties: [...x.opties].sort() } : {}), ...(Object.keys(af).length ? { afwerking: af } : {}) }; };
function fitKost(id, versie, v) { const o = FC.toestel(id, versie, optVan(v)), r = FP.kostprijs(o, FIT_INST()); return { kost: r.kostprijs, verkoop: r.verkoop, incl: r.incl, maten: [o.maten.B, o.maten.D, o.maten.H] }; }

// ---------------------------------------------------------------- de configuraties
const elke = (l, n) => (SNEL ? l.filter((_, i) => i % n === 0) : l);
const DEUR_STAAL = elke(D.STIJLEN, 5), DEUR_ALU = elke(D.STIJLEN.filter((s) => !D.heeftBoog(s)), 5);
const BAL = Object.entries(BO.SOORTEN).flatMap(([soort, S]) => S.stijlen.map((x) => ({ soort, stijl: x.id })));
const FIT = elke(FC.TOESTELLEN, 5);
const deurConf = (mat, s, extra = {}, naam = '') => ({ app: 'deuren', route: mat, werk: `${mat}-werkplaats`, naam: `deur ${mat} ${s.id}${naam}`, staat: { mat, staat: { ...MAT[mat], stijl: s.id, B: s.std.B, H: s.std.H, gemeten: true, ...extra }, opm: {} }, verwacht: () => deurKost(mat, { ...MAT[mat], stijl: s.id, B: s.std.B, H: s.std.H, ...extra }) });
const balConf = (x, extra = {}, naam = '') => ({ app: 'balustrades', route: 'balustrade', werk: 'werkplaats', naam: `balustrade ${x.soort} ${x.stijl}${naam}`, staat: { st: { ...BM.STD, soort: x.soort, stijl: x.stijl, gemeten: true, ...extra }, opm: {} }, verwacht: () => balKost({ ...BM.STD, soort: x.soort, stijl: x.stijl, ...extra }) });
const fitConf = (t, versie = 'thuis', v = {}, naam = '') => ({ app: 'fitness', route: `toestel/${t.id}`, werk: `werkplaats/${t.id}`, naam: `fitness ${t.id} ${versie}${naam}`, staat: { id: t.id, versie, var: { [t.id]: v }, opm: {} }, verwacht: () => fitKost(t.id, versie, v) });
const FASE_A = [...DEUR_STAAL.map((s) => deurConf('staal', s)), ...DEUR_ALU.map((s) => deurConf('alu', s)), ...BAL.map((x) => balConf(x)), ...FIT.map((t) => fitConf(t))];

const FASE_B = [];
for (const mat of ['staal', 'alu']) for (const s of mat === 'staal' ? DEUR_STAAL : DEUR_ALU) {
  const mm = D.minMaat(s);
  FASE_B.push(deurConf(mat, s, { B: mm.B, H: mm.H, gemeten: true }, ` kleinste ${mm.B}x${mm.H}`), deurConf(mat, s, {}, ' gewoon'), deurConf(mat, s, { B: D.GRENZEN.B[1], H: D.GRENZEN.H[1], gemeten: true }, ` grootste ${D.GRENZEN.B[1]}x${D.GRENZEN.H[1]}`));
}
const strak = D.STIJLEN[0], boog = D.STIJLEN.find((s) => s.id === 'boog'), drievak = D.STIJLEN.find((s) => s.id === 'drievak');
for (const s of [strak, boog]) for (const systeem of ['auto', 'koker', 'koker60', 'breed', 'breeddiep', 'systeem', 'janisol', 'forster']) for (const scharnier of ['budget', 'premium', 'verdekt']) for (const gebruik of ['binnen', 'buiten'])
  FASE_B.push(deurConf('staal', s, { systeem, scharnier, gebruik }, ` ${systeem} ${scharnier} ${gebruik}`));
for (const glas of Object.keys(DO.GLAS)) for (const opbouw of ['enkel', 'dubbel']) FASE_B.push(deurConf('staal', strak, { glas, opbouw }, ` glas ${glas} ${opbouw}`));
for (const glas of Object.keys(DO.GLAS)) for (const systeem of ['aanvraag', 'darby']) FASE_B.push(deurConf('alu', drievak, { glas, systeem }, ` glas ${glas} ${systeem}`));
for (const lak of Object.keys(DO.AFWERKINGEN)) for (const afwerking of ['poedercoat', 'natlak']) for (const c of DO.RAL.filter((_, i) => i % 6 === 0)) FASE_B.push(deurConf('staal', boog, { lak, afwerking, kleur: c.code, plaatsen: false }, ` ${afwerking} ${lak} ${c.code}`));
for (const x of BAL) for (const vorm of ['recht', 'hoek', 'u', 'trap']) for (const plaats of ['binnen', 'buiten']) for (const bevestiging of ['boven', 'zij'])
  FASE_B.push(balConf(x, { vorm, plaats, bevestiging, ...(vorm === 'trap' ? { H: 1000 } : {}) }, ` ${vorm} ${plaats} ${bevestiging}`));
for (const soort of Object.keys(BO.SOORTEN)) {
  const x = BAL.find((b) => b.soort === soort);
  for (const vorm of ['recht', 'hoek', 'u']) for (const L of [BM.GRENZEN.L[0], BM.GRENZEN.L[1]]) FASE_B.push(balConf(x, { vorm, L1: L, L2: L, L3: L }, ` ${vorm} L ${L}`));
  for (const hoek of [60, 90, 135, 170]) FASE_B.push(balConf(x, { vorm: 'u', hoek }, ` u hoek ${hoek}`));
  for (const [optrede, aantrede] of [[140, 340], [180, 260], [220, 200]]) FASE_B.push(balConf(x, { vorm: 'trap', H: 1000, optrede, aantrede }, ` trap ${optrede}/${aantrede}`), balConf(x, { vorm: 'trap', H: 1100, L2: 1500, optrede, aantrede, dakEind: true }, ` trap+vide ${optrede}/${aantrede} dak`));
  for (const H of [1100, 1200, 1300]) FASE_B.push(balConf(x, { H }, ` H ${H}`));
  FASE_B.push(balConf(x, { dakBegin: true, dakEind: true }, ' dak begin en einde'), balConf(x, { vorm: 'hoek', dakBegin: true, dakBeginHelling: 45 }, ' hoek dak 45°'));
}
// de detailopties (balustrade-opties, 2026-11-28): elk geldig begin/einde, elke leuning, elke hoek en straal, elke overgang
const BC = await B('balustrades/opties-catalogus.mjs');
for (const soort of Object.keys(BO.SOORTEN)) for (const x of BAL.filter((b) => b.soort === soort).slice(0, SNEL ? 1 : 2)) for (const vorm of ['recht', 'hoek', 'trap']) {
  const basis = { vorm, ...(vorm === 'trap' ? { H: 1100, L2: 1500 } : {}) }, C = BC.catalogus(BM.ontwerp({ ...BM.STD, soort, stijl: x.stijl, ...basis }).k);
  for (const e of C.begin.filter((o) => o.ok)) FASE_B.push(balConf(x, { ...basis, begin: e.id, eindZelfde: true }, ` ${vorm} begin en einde ${e.id}`));
  for (const l of C.leuning.filter((o) => o.ok)) FASE_B.push(balConf(x, { ...basis, handregel: l.id }, ` ${vorm} leuning ${l.id}`));
  if (vorm === 'hoek') for (const h of C.hoek.filter((o) => o.ok)) for (const R of h.id === 'gebogen' ? BC.HOEKSTRALEN : [300]) for (const zijde of C.zijde.map((z) => z.id)) FASE_B.push(balConf(x, { ...basis, hoekAType: h.id, hoekAR: R, hoekAZijde: zijde }, ` hoek ${h.id} R${R} ${zijde}`));
  if (vorm === 'trap') for (const g of C.overgang.filter((o) => o.ok)) FASE_B.push(balConf(x, { ...basis, overgang: g.id }, ` overgang ${g.id}`));
}
for (const t of FIT) {
  for (const versie of ['thuis', 'semi', 'pro']) FASE_B.push(fitConf(t, versie));
  for (const maat of (t.maten ?? []).filter((m) => m !== 'standaard')) FASE_B.push(fitConf(t, 'thuis', { maat }, ` maat ${maat}`));
  const ids = (FO.OPTIES[t.optiesSoort ?? t.soort] ?? []).map((o) => o.id), past = FC.toestel(t.id, 'thuis', { opties: ids }).gekozenOpties.filter((o) => o.gelukt).map((o) => o.id);
  for (const id of past) FASE_B.push(fitConf(t, 'pro', { opties: [id] }, ` optie ${id}`));
  if (past.length > 1) FASE_B.push(fitConf(t, 'semi', { opties: past, ral: '5011', leer: 'bruin', chroom: false, logo: false }, ' alle opties, RAL 5011, bekleding bruin'));
}

// ---------------------------------------------------------------- server en browser
const SKELET = '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>';
const TYPE = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const srv = createServer(async (q, r) => {
  try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(MAP, p.endsWith('/') ? `${p}index.html` : p); if (!f.startsWith(MAP)) throw new Error('buiten de map'); let b = await readFile(f); if (/index\.html$/.test(f)) b = Buffer.concat([Buffer.from(SKELET), b, Buffer.from('</body></html>')]); r.writeHead(200, { 'content-type': TYPE[f.slice(f.lastIndexOf('.'))] ?? 'application/octet-stream' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => srv.once('listening', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch(process.platform === 'win32' ? { channel: process.env.PW_CHANNEL ?? 'msedge' } : { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const NEP = () => { window.claude = { use: async (n) => (n === 'downloads' ? { save: async () => {} } : null) }; };

// ---------------------------------------------------------------- de controles
const fouten = [], opmerkingen = [], tel = { configuraties: 0, controles: 0, perFase: {} };
const fout = (soort, waar, wat) => { fouten.push({ soort, waar, wat: String(wat).slice(0, 400) }); if (fouten.length <= 60) console.log(`FAIL ${soort} | ${waar} | ${String(wat).slice(0, 200)}`); };
const CONSOLE_OK = [/favicon/i, /Failed to load resource/i, /WebGL|GL_|GPU stall|swiftshader/i, /ResizeObserver loop/i];
/** de zichtbare tekst van de pagina en de actieve app, de bladen (SVG als data-URL of inline) en de bedragen */
const lees = () => {
  const host = [...document.querySelectorAll('.app')].find((h) => !h.hidden), root = host?.shadowRoot;
  const zichtbaar = (r) => [...(r?.children ?? [])].filter((e) => e.tagName !== 'STYLE' && e.checkVisibility?.()).map((e) => e.innerText).join('\n');
  const tekst = `${document.body.innerText}\n${zichtbaar(root)}`;
  const bladen = [];
  for (const r of [document, root].filter(Boolean)) {
    for (const img of r.querySelectorAll('img[src^="data:image/svg"]')) if (img.checkVisibility()) bladen.push(decodeURIComponent(img.getAttribute('src').split(',').slice(1).join(',')));
    for (const s of r.querySelectorAll('svg')) if (s.checkVisibility() && s.getBBox && s.textContent.trim()) bladen.push(s.outerHTML);
  }
  // bedragen buiten de schaal van de marktmeter (die begint bij € 0)
  const bedragen = [];
  const loop = (r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const el = n.parentElement; if (!el || el.closest('.schaal, [hidden], style, script') || !el.checkVisibility()) continue; for (const m of n.textContent.matchAll(/€\s?(-?\d[\d.]*(?:,\d+)?)/g)) bedragen.push(+m[1].replace(/\./g, '').replace(',', '.')); } };
  loop(document.body); if (root) loop(root);
  return { tekst, bladen, bedragen, sw: document.documentElement.scrollWidth, vw: innerWidth };
};
const SLECHT = /\bNaN\b|\bundefined\b|\bnull\b|\bInfinity\b|\[object /;
const tekstNa = (waar, x) => {
  const m = x.tekst.match(SLECHT); if (m) fout('tekst', waar, `"${m[0]}" in de tekst: …${x.tekst.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' ')}…`);
  for (const b of x.bladen) { const t = b.replace(/<[^>]+>/g, ' '), mb = t.match(SLECHT); if (mb) { fout('blad', waar, `"${mb[0]}" in een blad: …${t.slice(Math.max(0, mb.index - 60), mb.index + 40).replace(/\s+/g, ' ')}…`); break; } const ma = b.match(/="(NaN|undefined|null|Infinity)"/); if (ma) { fout('blad', waar, `attribuut ${ma[0]} in een blad`); break; } }
  const nul = x.bedragen.filter((v) => !(v > 0)); if (nul.length) fout('prijs', waar, `bedrag van nul of minder: ${nul.slice(0, 3).join(', ')}`);
  if (x.sw > x.vw + 1) fout('hscroll', waar, `de pagina scrollt opzij: ${x.sw} > ${x.vw}`);
  tel.controles += 4;
};
const OVERFLOW = new Set(['overflow', 'clipped', 'outside', 'offscreen', 'overlap', 'ellipsis-no-tooltip', 'off-window']);
async function overloop(page, waar) {
  const r = await page.evaluate(scanDom).catch((e) => ({ findings: [{ kind: 'scanfout', path: '', text: e.message }] }));
  for (const f of r.findings.filter((x) => OVERFLOW.has(x.kind))) fout(`overloop-${f.kind}`, waar, `${f.path} "${f.text}"${f.other ? ` ⟷ ${f.other}` : ''}`);
  tel.controles++;
}
/** een PNG van Playwright: zijn er genoeg verschillende kleuren (getekende 3D), of is hij leeg? */
function pngKleuren(buf) {
  let p = 8, w = 0, h = 0, kt = 6; const idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), typ = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len); if (typ === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); kt = d[9]; } else if (typ === 'IDAT') idat.push(d); p += 12 + len; }
  const bpp = kt === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(idat)), rij = w * bpp, uit = Buffer.alloc(rij * h), kleuren = new Set();
  for (let y = 0; y < h; y++) {
    const f = raw[y * (rij + 1)], src = raw.subarray(y * (rij + 1) + 1, (y + 1) * (rij + 1));
    for (let x = 0; x < rij; x++) {
      const a = x >= bpp ? uit[y * rij + x - bpp] : 0, b = y ? uit[(y - 1) * rij + x] : 0, c = x >= bpp && y ? uit[(y - 1) * rij + x - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      uit[y * rij + x] = (src[x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255;
    }
  }
  for (let i = 0; i < uit.length; i += bpp * 7) kleuren.add((uit[i] >> 3) << 10 | (uit[i + 1] >> 3) << 5 | uit[i + 2] >> 3);
  return kleuren.size;
}
async function drieD(page, waar) {
  // de 3D laadt three.js van het CDN: de eerste keer wachten tot de canvas er is
  await page.waitForFunction(() => { const root = [...document.querySelectorAll('.app')].find((h) => !h.hidden)?.shadowRoot; return !!root && [...root.querySelectorAll('.kamer canvas, .drie3d canvas')].some((x) => x.checkVisibility()); }, null, { timeout: 30000 }).catch(() => {});
  const vak = await page.evaluate(() => { const root = [...document.querySelectorAll('.app')].find((h) => !h.hidden)?.shadowRoot, c = root && [...root.querySelectorAll('.kamer canvas, .drie3d canvas')].find((x) => x.checkVisibility()); if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  tel.controles++;
  if (!vak || vak.w < 100 || vak.h < 100) { fout('3d', waar, `geen zichtbare 3D-canvas (${JSON.stringify(vak)})`); return; }
  await page.waitForTimeout(250);
  const png = await page.screenshot({ clip: { x: Math.max(0, vak.x), y: Math.max(0, vak.y), width: Math.min(vak.w, 600), height: Math.min(vak.h, 450) } });
  const n = pngKleuren(png); if (n < 12) fout('3d', waar, `de 3D-canvas is leeg (${n} kleuren)`);
}
const wachtRender = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
async function naar(page, hash) { await page.evaluate((h) => { if (location.hash !== h) location.hash = h; }, hash); await page.waitForFunction((h) => { const r = window.werkplaats?.route?.(); return location.hash === h && r; }, `#${hash.replace(/^#/, '')}`, { timeout: 60000 }); }
async function zet(page, c) {
  await naar(page, `#${c.app}/${c.route}`);
  await page.waitForFunction((id) => !!window.werkplaats?.app(id), c.app, { timeout: 90000 });
  await page.evaluate(({ id, s, r }) => { window.werkplaats.app(id).zet(s); if (location.hash !== `#${id}/${r}`) location.hash = `#${id}/${r}`; }, { id: c.app, s: c.staat, r: c.route });
  await wachtRender(page); await page.waitForTimeout(120);
}
async function nieuwePagina(vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: vp.w < 700, hasTouch: vp.w < 1300 });
  await ctx.addInitScript(NEP);
  const page = await ctx.newPage(), log = [];
  page.on('pageerror', (e) => log.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !CONSOLE_OK.some((re) => re.test(m.text()))) log.push(`console: ${m.text()}`); });
  await page.goto(`${URL0}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.werkplaats, null, { timeout: 60000 });
  return { ctx, page, log };
}
const logNa = (w, waar) => { if (w.log.length) { for (const l of [...new Set(w.log)]) fout('console', waar, l); w.log.length = 0; } tel.controles++; };

// ---------------------------------------------------------------- fase A: elke stijl, soort en toestel op vier schermen
const VP = [{ id: 'gsm', w: 390, h: 844 }, { id: 'tablet', w: 820, h: 1180 }, { id: 'tablet-liggend', w: 1180, h: 820 }, { id: 'laptop', w: 1440, h: 900 }];
async function faseA(vp) {
  const w = await nieuwePagina(vp), geschoten = new Set();
  for (const c of FASE_A) {
    const waar = `A ${vp.id} ${c.naam}`;
    try {
      await zet(w.page, c);
      const x = await w.page.evaluate(lees); tekstNa(waar, x);
      await overloop(w.page, waar);
      await drieD(w.page, waar);
      if (!geschoten.has(c.app)) { geschoten.add(c.app); await w.page.evaluate(() => scrollTo(0, 0)); await w.page.screenshot({ path: join(UIT, 'shots', `${c.app}-${vp.id}.png`), fullPage: true, timeout: 120000 }); }
      // de klantsamenvatting: zelfde prijs incl. btw als het model, geen fouten bij een gewone maat
      const s = await w.page.evaluate((id) => { const z = window.werkplaats.app(id).samenvatting(); return { incl: z.prijs.incl, excl: z.prijs.excl, fouten: z.fouten, maten: z.maten }; }, c.app);
      const v = c.verwacht();
      if (Math.abs(s.excl - v.verkoop) > 0.01) fout('prijs', waar, `samenvatting excl. ${s.excl} <> model ${v.verkoop}`);
      // een stijl die de norm niet haalt (de berekening is rood) mag: de samenvatting toont het en wacht; elke andere melding is een fout
      const norm = s.fouten.filter((x) => x.startsWith('Berekening:')), anders = s.fouten.filter((x) => !x.startsWith('Berekening:'));
      if (anders.length) fout('samenvatting', waar, `meldt fouten bij een gewone maat: ${anders.join(' | ')}`);
      if (norm.length && !opmerkingen.some((o) => o.waar.endsWith(c.naam))) opmerkingen.push({ waar: c.naam, wat: norm.join(' | ') });
      for (const [k, val] of s.maten) { const n = String(val).match(/-?\d[\d.]*(,\d+)?/g)?.map((q) => +q.replace(/\./g, '').replace(',', '.')) ?? []; if (n.some((q) => q < 0 || (q === 0 && !/opbouw/i.test(k)))) fout('maat', waar, `maat ${k}: ${val}`); }
      await naar(w.page, `#samenvatting/${c.app}`); await w.page.waitForFunction(() => document.querySelector('#voorstel h1'), null, { timeout: 30000 });
      const y = await w.page.evaluate(lees); tekstNa(`${waar} samenvatting`, y);
      const bedrag = await w.page.evaluate(() => document.getElementById('vs-bedrag')?.textContent ?? '');
      if (!s.fouten.length && bedrag !== `€ ${Math.round(s.incl).toLocaleString('nl-BE')}`) fout('prijs', `${waar} samenvatting`, `toont "${bedrag}", verwacht € ${Math.round(s.incl)}`);
      await overloop(w.page, `${waar} samenvatting`);
      if (!geschoten.has(`${c.app}-sv`)) { geschoten.add(`${c.app}-sv`); await w.page.screenshot({ path: join(UIT, 'shots', `${c.app}-samenvatting-${vp.id}.png`), fullPage: true, timeout: 120000 }); }
      tel.controles += 3;
    } catch (e) { fout('stap', waar, e.message.split('\n')[0]); }
    logNa(w, waar); tel.configuraties++;
  }
  await w.ctx.close();
}

// ---------------------------------------------------------------- fase B: de combinaties met de werkplaats, op de laptop
async function faseB(lijst, deel) {
  // twee soorten pagina's naast elkaar: de configurator (tekst, 3D, overlopen) en de werkplaats (prijsdocument, werkblad)
  const w = await nieuwePagina(VP[3]), t1 = Date.now();
  await w.page.evaluate(() => { for (const p of ['deuren', 'balustrades', 'fitness']) localStorage.setItem(`werkplaats-tab-${p}`, 'prijzen'); });
  for (const [i, c] of lijst.entries()) {
    const waar = `B ${c.naam}${deel === 'werk' ? ' werkplaats' : ''}`;
    try {
      if (deel === 'conf') {
        await zet(w.page, c);
        tekstNa(waar, await w.page.evaluate(lees));
        await overloop(w.page, waar);
        await drieD(w.page, waar);
      } else {
        await naar(w.page, `#${c.app}/${c.werk}`);
        await w.page.waitForFunction((id) => !!window.werkplaats?.app(id), c.app, { timeout: 90000 });
        await w.page.evaluate(({ id, s, r }) => { window.werkplaats.app(id).zet(s); if (location.hash !== `#${id}/${r}`) location.hash = `#${id}/${r}`; }, { id: c.app, s: c.staat, r: c.werk });
        await w.page.waitForFunction(() => [...document.querySelectorAll('.app')].find((h) => !h.hidden)?.shadowRoot?.querySelector('[data-kern="kostprijs"] b'), null, { timeout: 60000 });
        await wachtRender(w.page);
        const r = await w.page.evaluate(() => { const root = [...document.querySelectorAll('.app')].find((h) => !h.hidden).shadowRoot, t = (s) => root.querySelector(s)?.textContent.trim() ?? '';
          const svgs = [...root.querySelectorAll('#blad svg, #w-overzicht img, #w-blad img')].map((e) => (e.tagName === 'IMG' ? decodeURIComponent(e.getAttribute('src').split(',').slice(1).join(',')) : e.outerHTML));
          return { kost: t('[data-kern="kostprijs"] b'), verkoop: t('[data-kern="verkoop"] b'), blad: svgs.join(' ').replace(/<[^>]+>/g, ' ') }; });
        const v = c.verwacht();
        if (r.kost !== eur(v.kost)) fout('kostprijs', waar, `Prijzen toont ${r.kost}, kostprijs() geeft ${eur(v.kost)}`);
        if (r.verkoop && r.verkoop !== eur(v.verkoop)) fout('prijs', waar, `verkoop ${r.verkoop} <> ${eur(v.verkoop)}`);
        if (!(v.kost > 0) || !(v.verkoop > v.kost)) fout('prijs', waar, `kostprijs ${v.kost}, verkoop ${v.verkoop}`);
        const bladNum = r.blad.replace(/(\d)[ .  ](?=\d{3}\b)/g, '$1');
        const mist = v.maten.filter((m) => !new RegExp(`(^|[^\\d])${Math.round(m)}([^\\d]|$)`).test(bladNum));
        if (mist.length) fout('werkblad', waar, `de maten ${mist.join(', ')} staan niet op het werkblad`);
        tekstNa(waar, await w.page.evaluate(lees));
        tel.controles += 4;
      }
    } catch (e) { fout('stap', waar, e.message.split('\n')[0]); }
    logNa(w, waar); tel.configuraties++;
    if (i % 100 === 99) console.log(`  B ${deel}: ${i + 1}/${lijst.length} (${Math.round((Date.now() - t1) / 1000)} s)`);
  }
  await w.ctx.close();
}

// ---------------------------------------------------------------- fase C: te kleine en te grote maten geven een melding
const VELDEN = {
  deuren: { route: 'staal', velden: [['B', 699, 2401], ['H', 1899, 3201], ['o-muur', 40, 900], ['o-vloer', null, 400], ['o-pivot', 10, 900]] },
  balustrades: { route: 'balustrade', velden: [['L1', 500, 13000], ['H', 1000, 1400]], extra: [['vorm', 'hoek', [['L2', 500, 13000], ['hoek', 50, 175]]], ['vorm', 'u', [['L3', 500, 13000]]], ['vorm', 'trap', [['optrede', 130, 230], ['aantrede', 190, 350], ['H', 850, 1400]]], ['dak', 'dakEind', [['dakEindHelling', 10, 65], ['dakEindSpleet', 15, 120], ['dakEindMuur', null, 2600]]]] },
  fitness: { route: 'toestel/FR-01', velden: [['o-plafond', 1500, null], ['o-vloerB', 400, null], ['o-vloerD', 400, null]] },
};
async function faseC(vp) {
  const w = await nieuwePagina(vp);
  for (const [app, def] of Object.entries(VELDEN).filter(([a]) => !process.env.ALLEEN || a === process.env.ALLEEN)) {
    const lijst = [[null, def.velden], ...(def.extra ?? []).map(([soort, v, velden]) => [[soort, v], velden])];
    for (const [voor, velden] of lijst) {
      await naar(w.page, `#${app}/${def.route}`); await w.page.waitForFunction((id) => !!window.werkplaats?.app(id), app, { timeout: 90000 });
      await w.page.evaluate((id) => window.werkplaats.app(id).nieuw(), app);
      if (voor?.[0] === 'vorm') await w.page.evaluate((v) => [...document.querySelectorAll('.app')].find((h) => !h.hidden).shadowRoot.querySelector(`#k-vorm [data-waarde="${v}"]`).click(), voor[1]);
      if (voor?.[0] === 'dak') await w.page.evaluate((id) => { const r = [...document.querySelectorAll('.app')].find((h) => !h.hidden).shadowRoot, el = r.getElementById(id); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }, voor[1]);
      for (const [id, laag, hoog] of velden) for (const waarde of [laag, hoog].filter((x) => x != null)) {
        const waar = `C ${vp.id} ${app} ${voor ? voor.join(' ') + ' ' : ''}${id} = ${waarde}`;
        const veld = w.page.locator(`.app:not([hidden]) #${id}`);
        await veld.scrollIntoViewIfNeeded(); await veld.fill(String(waarde)); await veld.dispatchEvent('change'); await wachtRender(w.page);
        const m = await w.page.evaluate((i) => { const r = [...document.querySelectorAll('.app')].find((h) => !h.hidden).shadowRoot, el = r.getElementById(i), mel = el.closest('.veld')?.querySelector('.veldmelding'); return { inv: el.getAttribute('aria-invalid'), tekst: mel?.checkVisibility() ? mel.textContent : '', waarde: el.value }; }, id);
        tel.controles += 3;
        if (m.inv !== 'true' || !m.tekst) fout('validatie', waar, `geen zichtbare melding op het veld (aria-invalid=${m.inv}, "${m.tekst}")`);
        else if (!/(Min|Max)\. [\d.]+|Te (laag|klein)/.test(m.tekst)) fout('validatie', waar, `melding zonder grens of reden: "${m.tekst}"`);
        if (m.waarde !== String(waarde)) fout('validatie', waar, `het veld toont ${m.waarde} in plaats van wat ingetikt werd (${waarde})`);
        const s = await w.page.evaluate((a) => window.werkplaats.app(a).samenvatting().fouten, app);
        if (!s.length) fout('validatie', waar, 'de klantsamenvatting meldt niets');
        await naar(w.page, `#samenvatting/${app}`); await w.page.waitForFunction(() => document.querySelector('#voorstel h1'), null, { timeout: 30000 });
        const blok = await w.page.evaluate(() => ({ fout: !!document.querySelector('.vs-fout')?.checkVisibility(), prijs: !!document.getElementById('vs-bedrag'), pdf: document.getElementById('vs-pdf').disabled }));
        if (!blok.fout || blok.prijs || !blok.pdf) fout('validatie', `${waar} samenvatting`, `de samenvatting wacht niet: ${JSON.stringify(blok)}`);
        if (vp.id === 'gsm' && !w.geschoten?.[app]) { (w.geschoten ??= {})[app] = 1; await w.page.screenshot({ path: join(UIT, 'shots', `validatie-samenvatting-${app}-${vp.id}.png`) }); }
        await naar(w.page, `#${app}/${def.route}`);
        if (vp.id === 'gsm' && !w.geschoten?.[`${app}-veld`]) { (w.geschoten ??= {})[`${app}-veld`] = 1; await veld.scrollIntoViewIfNeeded(); await w.page.evaluate(() => scrollBy(0, -120)); await w.page.screenshot({ path: join(UIT, 'shots', `validatie-veld-${app}-${vp.id}.png`) }); }
        // terug naar een geldige waarde: de melding moet weg
        await w.page.evaluate(({ a, v }) => window.werkplaats.app(a).nieuw(v), { a: app });
        if (voor?.[0] === 'vorm') await w.page.evaluate((v) => [...document.querySelectorAll('.app')].find((h) => !h.hidden).shadowRoot.querySelector(`#k-vorm [data-waarde="${v}"]`).click(), voor[1]);
        if (voor?.[0] === 'dak') await w.page.evaluate((id) => { const r = [...document.querySelectorAll('.app')].find((h) => !h.hidden).shadowRoot, el = r.getElementById(id); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }, voor[1]);
        logNa(w, waar);
      }
    }
  }
  await w.ctx.close();
}

const fasen = (process.env.FASEN ?? 'ABC').split('');
// ALLEEN=balustrades (of deuren, fitness): alleen dat product
if (process.env.ALLEEN) for (const l of [FASE_A, FASE_B]) l.splice(0, l.length, ...l.filter((c) => c.app === process.env.ALLEEN));
if (fasen.includes('A')) { await Promise.all(VP.map((vp) => faseA(vp))); tel.perFase.A = `${FASE_A.length} configuraties x ${VP.length} schermen`; console.log(`fase A klaar (${Math.round((Date.now() - t0) / 1000)} s)`); }
if (fasen.includes('B')) { const helft = (l, k) => l.filter((_, i) => i % 2 === k); await Promise.all([faseB(helft(FASE_B, 0), 'conf'), faseB(helft(FASE_B, 1), 'conf'), faseB(helft(FASE_B, 0), 'werk'), faseB(helft(FASE_B, 1), 'werk')]); tel.perFase.B = `${FASE_B.length} configuraties op 1440 x 900`; console.log(`fase B klaar (${Math.round((Date.now() - t0) / 1000)} s)`); }
if (fasen.includes('C')) { await Promise.all([faseC(VP[0]), faseC(VP[1])]); tel.perFase.C = 'elk maatveld te klein en te groot, op gsm en tablet'; }
await browser.close(); srv.close();

const perSoort = fouten.reduce((m, f) => { m[f.soort] = (m[f.soort] ?? 0) + 1; return m; }, {});
const samen = { datum: new Date().toISOString(), map: MAP, snel: SNEL, duur_s: Math.round((Date.now() - t0) / 1000), ...tel, aantallen: { deurenStaal: DEUR_STAAL.length, deurenAlu: DEUR_ALU.length, balustrades: BAL.length, fitness: FIT.length, faseA: FASE_A.length, faseB: FASE_B.length, schermen: VP.map((v) => `${v.w}x${v.h}`) }, fouten: fouten.length, perSoort, opmerkingen, lijst: fouten };
writeFileSync(join(UIT, 'samenvatting.json'), JSON.stringify(samen, null, 1));
console.log(`${tel.configuraties} configuraties, ${tel.controles} controles, ${fouten.length} fouten ${JSON.stringify(perSoort)}; ${Math.round((Date.now() - t0) / 1000)} s; ${join(UIT, 'samenvatting.json')}`);
process.exitCode = fouten.length ? 1 : 0;
