// De pagina: stijl, maten, weergave, kleur, afwerking, glas; de live 3D-scène en de fotoechte lagen voor TD-01.
import { RAL, AFWERKINGEN, GLAS } from './opties.js';
import { GRENZEN, minMaat, ZONDER_KOZIJN } from './deuren.js';
import { KIEZER_STIJLEN, GROEPEN, codeVan, svgStijl, ROEDE } from './deur3d.js';
import { maakScene } from './scene3d.js';
import { maakFoto } from './fotoecht.js';

const $ = (s) => document.querySelector(s);
const st = { groep: 'Recht', stijl: 'strak', B: 1000, H: 2400, view: 'hoofd', ral: '9005', afw: 'fijnstructuur', glas: 'helder', modus: 'live' };
const code = codeVan;
const stijl = () => KIEZER_STIJLEN.find((s) => s.id === st.stijl);
const SP = ZONDER_KOZIJN.spleet;
const fotoKan = () => st.stijl === 'strak' && st.B === 1000 && st.H === 2400;

// ------------------------------------------------------------------ knoppen
function knop(parent, html, aan, klik) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.onclick = klik; b.setAttribute('aria-pressed', aan); parent.appendChild(b); return b; }
function markeer(sel, idx) { [...document.querySelectorAll(sel + ' > button')].forEach((b, i) => b.setAttribute('aria-pressed', i === idx)); }
// stijlen per groep: eerst een groep kiezen, dan de tegels van die groep (tekeningen pas maken als de groep open gaat)
const tegelCache = new Map();
function tegels() {
  const doos = $('#stijlen'); doos.replaceChildren();
  for (const s of KIEZER_STIJLEN.filter((x) => x.groep === st.groep)) {
    if (!tegelCache.has(s.id)) tegelCache.set(s.id, svgStijl(s.id, s.std.B, s.std.H, 72));
    const b = knop(doos, `${tegelCache.get(s.id)}<b>${code(s.id)}</b><small>${s.naam}</small>`, s.id === st.stijl, () => { st.stijl = s.id; tegels(); keuze(); });
    b.title = `${code(s.id)} ${s.naam}: ${s.uitleg}`;
  }
  [...document.querySelectorAll('#groepen > button')].forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === st.groep));
}
for (const g of GROEPEN) {
  const n = KIEZER_STIJLEN.filter((x) => x.groep === g).length;
  knop($('#groepen'), `${g} <small>${n}</small>`, g === st.groep, () => { st.groep = g; tegels(); }).dataset.g = g;
}
tegels();
RAL.forEach((r, i) => {
  const b = knop($('#ral'), `<i class="${r.metallic ? 'met' : ''}" style="background-color:${r.hex}"></i><b>${r.code === 'brons' ? 'Brons' : r.code}</b>`, r.code === st.ral, () => { st.ral = r.code; markeer('#ral', i); keuze(); });
  b.title = `RAL ${r.code} ${r.naam}`;
});
Object.entries(AFWERKINGEN).forEach(([k, a], i) => knop($('#afw'), `<span>${a.naam}<small>${a.uitleg}</small></span>`, k === st.afw, () => { st.afw = k; markeer('#afw', i); keuze(); }));
Object.entries(GLAS).forEach(([k, g], i) => knop($('#glas'), `<img src="assets/icons/glas_${k}.webp" alt=""><span>${g.naam}<small>${g.soort}</small></span>`, k === st.glas, () => { st.glas = k; markeer('#glas', i); keuze(); }));
[...document.querySelectorAll('#view button')].forEach((b, i) => (b.onclick = () => { st.view = b.dataset.v; markeer('#view', i); keuze(); }));
[...document.querySelectorAll('#modus button')].forEach((b, i) => (b.onclick = () => { st.modus = b.dataset.m; markeer('#modus', i); keuze(); }));

// ------------------------------------------------------------------ maten
function grenzen() { const m = minMaat(stijl()); return { B: [Math.max(GRENZEN.B[0], m.B), GRENZEN.B[1]], H: [Math.max(GRENZEN.H[0], m.H), GRENZEN.H[1]] }; }
const fmt = (n) => n.toLocaleString('nl-BE');
function controleer(as) {
  const inp = $('#in' + as), g = grenzen()[as], t = inp.value.trim(), v = Number(t), naam = as === 'B' ? 'breedte' : 'hoogte';
  let fout = '';
  if (t === '' || !Number.isFinite(v)) fout = `Typ de ${naam} van de opening in mm.`;
  else if (!Number.isInteger(v)) fout = 'Typ hele millimeters, zonder komma.';
  else if (v < g[0]) fout = `Te klein: de ${naam} is minstens ${fmt(g[0])} mm voor ${code(st.stijl)}.`;
  else if (v > g[1]) fout = `Te groot: de ${naam} is hoogstens ${fmt(g[1])} mm.`;
  $('#veld' + as).classList.toggle('fout', !!fout); inp.setAttribute('aria-invalid', String(!!fout)); $('#meld' + as).textContent = fout;
  return fout ? null : v;
}
function maten() {
  const B = controleer('B'), H = controleer('H'), g = grenzen();
  $('#grens').textContent = `Breedte ${fmt(g.B[0])} tot ${fmt(g.B[1])} mm, hoogte ${fmt(g.H[0])} tot ${fmt(g.H[1])} mm.`;
  if (B !== null) st.B = B; if (H !== null) st.H = H;
  return B !== null && H !== null;
}
for (const as of ['B', 'H']) $('#in' + as).addEventListener('input', () => keuze());

// ------------------------------------------------------------------ samenvatting en kopiëren
function ralTekst() { const r = RAL.find((x) => x.code === st.ral); return r.code === 'brons' ? r.naam : `RAL ${r.code} ${r.naam}`; }
function regel() {
  const s = stijl(), r = RAL.find((x) => x.code === st.ral);
  return `${code(s.id)} ${s.naam} · opening ${st.B} x ${st.H} mm (vleugel ${st.B - SP.scharnier - SP.sluit} x ${st.H - SP.vloer - SP.boven}) · ${ralTekst()} · ${AFWERKINGEN[st.afw].naam}${r.metallic ? ' (metallic)' : ''} · glas ${GLAS[st.glas].naam.toLowerCase()} · ${st.view === 'hoofd' ? 'half open' : 'gesloten'}`;
}
$('#kopie').addEventListener('click', () => {
  const tekst = regel(), veld = $('#kopieveld'), meld = $('#kopiemelding');
  const terugval = () => { veld.value = tekst; veld.classList.add('toon'); veld.focus(); veld.select(); meld.textContent = 'Kopiëren lukte niet automatisch: de tekst is geselecteerd, kopieer hem met Ctrl+C (of lang drukken).'; };
  try {
    if (!navigator.clipboard?.writeText) throw new Error('geen klembord');
    navigator.clipboard.writeText(tekst).then(() => { veld.value = tekst; veld.classList.add('toon'); meld.textContent = 'Gekopieerd. Stuur deze regel door voor een fotoechte render.'; }, terugval);
  } catch { terugval(); }
});

// ------------------------------------------------------------------ beeld
const doek = $('#doek');
let scene = null, foto = null, laatsteBouw = { ms: 0 };
const fotoCv = $('#foto');
function bijwerkTekst(ok = true) {
  const s = stijl(), r = RAL.find((x) => x.code === st.ral);
  $('#titel').textContent = `${code(s.id)} ${s.naam}`;
  $('#stijlNaam').textContent = s.uitleg;
  $('#ralNaam').textContent = `RAL ${r.code === 'brons' ? '' : r.code + ' '}${r.naam}`;
  $('#vleugel').innerHTML = !ok ? 'Vleugel: typ eerst een geldige breedte en hoogte.' : `Vleugel <b>${fmt(st.B - SP.scharnier - SP.sluit)} × ${fmt(st.H - SP.vloer - SP.boven)} mm</b> <span class="grens">(opening min 5 + 5 opzij, 6 boven, 11 onder)</span>`;
  $('#samen').innerHTML = `<b>${code(s.id)} ${s.naam}</b> · ${fmt(st.B)} × ${fmt(st.H)} mm · ${ralTekst()} · ${AFWERKINGEN[st.afw].naam}${r.metallic ? ' (metallic)' : ''} · glas ${GLAS[st.glas].naam.toLowerCase()} · ${st.view === 'hoofd' ? 'half open' : 'gesloten'}`;
}
let fotoNr = 0;
async function keuze() {
  const ok = maten();
  bijwerkTekst(ok);
  $('#kopie').disabled = !ok;
  const kan = ok && fotoKan();
  $('#modus').hidden = !kan;
  const fotoAan = kan && st.modus === 'foto';
  doek.classList.toggle('fotomodus', fotoAan);
  $('#etiket').textContent = fotoAan ? 'Fotoecht · Blender Cycles, vooraf gerenderd' : matchMedia('(pointer: coarse)').matches ? 'Live 3D · tik op Draaien in 3D om rond te kijken' : 'Live 3D · sleep om rond te kijken';
  if (!ok) return;
  if (scene) laatsteBouw = scene.toon({ stijl: st.stijl, B: st.B, H: st.H, view: st.view, ral: st.ral, afw: st.afw, glas: st.glas });
  if (fotoAan) {
    const nr = ++fotoNr, traag = setTimeout(() => $('#laden').classList.remove('weg'), 120);
    foto ??= maakFoto(fotoCv);
    await foto?.teken(st);
    clearTimeout(traag); if (nr === fotoNr) $('#laden').classList.add('weg');
  }
}
$('#herstel').onclick = () => scene?.herstel();

// voor tests: keuze zetten en wachten tot het beeld klaar is
window.kies = async (k) => {
  Object.assign(st, k);
  if (k.B !== undefined) $('#inB').value = k.B; if (k.H !== undefined) $('#inH').value = k.H;
  if (k.stijl) st.groep = KIEZER_STIJLEN.find((s) => s.id === k.stijl).groep;
  tegels(); markeer('#ral', RAL.findIndex((x) => x.code === st.ral));
  markeer('#afw', Object.keys(AFWERKINGEN).indexOf(st.afw)); markeer('#glas', Object.keys(GLAS).indexOf(st.glas));
  markeer('#view', st.view === 'hoofd' ? 0 : 1); markeer('#modus', st.modus === 'foto' ? 1 : 0);
  await keuze();
  await scene?.klaar();
  return { bouwMs: laatsteBouw.ms, renderMs: scene?.laatsteMs };
};
window.kiezer = { st, regel, get scene() { return scene; }, ROEDE };

keuze();
maakScene(doek).then((s) => {
  scene = s; $('#laden').classList.add('weg'); keuze();
}).catch((e) => { console.error(e); $('#laden').textContent = '3D kon niet laden'; });
