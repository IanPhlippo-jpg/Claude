// Het werkplaatsblad van de detailopties (A3): per uiteinde, per hoek, de overgang trap-bordes en de leuning de
// lijnschets met de maten van deze balustrade, wat het is en hoe je het maakt, de buiglijst (elk gebogen stuk met
// straal, hoek, vlak, gestrekte lengte en zaaglengte met de klemlengte) en de bevestiging aan de muur. Daarnaast de
// tekening van een gebogen stuk op zijn A4 (stuk per stuk). Node en browser.
import { schets } from './opties-schets.mjs';
import { EINDEN, HOEKTYPES, HOEKZIJDEN, OVERGANGEN, LEUNINGEN } from './opties-catalogus.mjs';
import { EINDMAAT } from './details.mjs';
import { PROFIEL, BUIG, BUIGTOESLAG, ANKER } from './onderdelen.mjs';
import { NORM, LEUNINGNORM } from './normen.mjs';
import { A3, svg, tk, tabel, titelblok, g, f } from './blad.mjs';
import { stuklijst, bochtTekst } from './stuklijst.mjs';

const rij = (t, max) => { const w = String(t).split(' '), uit = ['']; for (const x of w) { if ((uit.at(-1) + ' ' + x).length > max) uit.push(x); else uit[uit.length - 1] += (uit.at(-1) ? ' ' : '') + x; } return uit; };
/** een schets als geneste SVG op het blad (zwarte lijnen, witte vulling) */
const inBlad = (s, x, y, w) => s.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" width="240" height="180"', `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f((w * 180) / 240)}" viewBox="0 0 240 180" color="#111"`).replaceAll('var(--schets-vul, #fff)', '#fff');

/** de detailvakken van dit ontwerp: [{ titel, wat, id, maten, tekst }] */
export function detailVakken(o) {
  const k = o.k, uit = [], hr = PROFIEL[o.hrProf];
  for (const kant of ['begin', 'eind']) {
    const e = o.einden?.[kant] ?? { type: k[kant] }, E = EINDEN[e.type], b = (e.bochten ?? [])[0];
    const extra = [e.uitloop ? `doorloop ${e.uitloop} mm voorbij de paal` : '', b ? (b.krul ? `krul R ${b.R * 2}-${b.R} mm warm gesmeed` : `bocht R ${Math.round(b.R)} mm`) : '', e.terug ? `terugstuk ${e.terug} mm tot de muur, rozet 80 x 80 x 6 + 2 ankers M10` : '', e.wand >= 0 && !e.type.startsWith('muur-') ? `muur in het verlengde op ${e.wand} mm` : '', e.type === 'muur-plaat' ? 'muurplaat 80 x 8 tot onder de leuning, 2 of 3 ankers M10' : '', e.type === 'muur-flens' ? `flens ${EINDMAAT.flens.t} mm op de leuning (80 x 80) en op elke regel (60 x 40), elk 2 ankers M10` : '', e.type.startsWith('paal-') ? `eindpaal ${EINDMAAT.kapBoven.v} mm boven de leuning` : ''].filter(Boolean);
    uit.push({ titel: `${kant === 'begin' ? 'Begin' : 'Einde'}: ${E?.titel ?? e.type}`, wat: 'einde', id: e.type, maten: { H: k.H, uitloop: e.uitloop, R: b ? (b.krul ? b.R * 2 : Math.round(b.R)) : undefined, terug: e.terug }, tekst: `${E?.uitleg ?? ''} ${extra.join('; ')}.` });
  }
  const nHoek = k.vorm === 'hoek' ? 1 : k.vorm === 'u' ? 2 : 0;
  for (let i = 0; i < nHoek; i++) {
    const X = i ? 'B' : 'A', t = k[`hoek${X}Type`], bg = (o.bogen ?? []).find((x) => x.seg === i + 1);
    uit.push({ titel: `Hoek ${i + 1}: ${HOEKTYPES[t].titel}, ${HOEKZIJDEN[k[`hoek${X}Zijde`]].titel.toLowerCase()}`, wat: 'hoek', id: t, maten: { R: k[`hoek${X}R`], zijde: k[`hoek${X}Zijde`] }, tekst: bg ? `Boog R ${bg.R} mm op de lijn (R ${bg.Rv} op de staanders), ${bg.hoek}°, raaklengte ${bg.T} mm; ${bg.spijlen} spijlen radiaal, opening ${g(bg.gat, 1)} mm; een staander op elk raakpunt.` : `${HOEKTYPES[t].uitleg}` });
  }
  if (k.vorm === 'trap' && k.L2 > 0) uit.push({ titel: `Overgang trap-bordes: ${OVERGANGEN[k.overgang].titel}`, wat: 'overgang', id: k.overgang, maten: { H: k.H, Htrap: k.Htrap, R: o.overgang ? Math.round(o.overgang.R) : undefined }, tekst: o.overgang ? `${OVERGANGEN[k.overgang].uitleg} Bocht${o.overgang.soort === 'zwanenhals' ? 'en' : ''} R ${Math.round(o.overgang.R)} mm${o.overgang.soort === 'zwanenhals' ? `, stijging ${Math.round(o.overgang.rise)} mm op de knikpaal` : ''}.` : OVERGANGEN.knik.uitleg });
  uit.push({ titel: `Leuning: ${LEUNINGEN[k.hr]?.titel ?? k.hr}`, wat: 'leuning', id: k.soort === 'glasstaal' && k.hr === 'rond' ? 'inox' : k.hr, maten: {}, tekst: `${LEUNINGEN[k.hr]?.uitleg ?? ''} Profiel ${hr?.naam ?? '-'}${BUIG[o.hrProf] ? `; kleinste buigstraal R ${BUIG[o.hrProf].zacht ?? '-'} mm (zachte as)` : ''}.` });
  return uit;
}

/** de buiglijst: elk gebogen of geknikt stuk met zijn bochten */
export function buigLijst(o) {
  const sl = stuklijst(o);
  return sl.posities.filter((p) => p.buig && (p.buig.bochten.length || p.buig.verstek?.length)).map((p) => ({ pos: p.pos, n: p.n, naam: p.naam, prof: PROFIEL[p.prof]?.naam ?? p.prof, bochten: bochtTekst(p.voorbeeld), gestrekt: Math.round(p.hart), zaag: Math.round(p.L), vlak: p.voorbeeld.vlak === 'plan' ? 'in het grondvlak' : 'verticaal', as: p.voorbeeld.buigvlak === 'hard' ? 'harde as (op kant)' : 'zachte as' }));
}

/** het A3-blad "Uiteinden, bochten en overgang" */
export function detailBlad(o, meta = {}) {
  const el = [], V = detailVakken(o), kol = 4, w = 86, h = 64 + 30;
  el.push(tk(26, 18, 'Uiteinden, hoeken, overgang trap-bordes en leuning: wat Ian met de klant koos', 3.2, { vet: true }));
  V.forEach((v, i) => {
    const x = 26 + (i % kol) * (w + 8), y = 24 + Math.floor(i / kol) * h;
    el.push(`<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h - 4}" fill="none" stroke="#bbb" stroke-width="0.2"/>`);
    el.push(inBlad(schets(v.wat, v.id, v.maten), x + 1, y + 1, w - 2));
    el.push(tk(x + 2, y + 69, v.titel.slice(0, 52), 2.5, { vet: true }));
    rij(v.tekst, 62).slice(0, 7).forEach((t, j) => el.push(tk(x + 2, y + 73 + j * 2.8, t, 2.05)));
  });
  let y = 24 + Math.ceil(V.length / kol) * h + 2;
  const BL = buigLijst(o);
  el.push(tk(26, y, `Buiglijst (straal op het hart; klemlengte ${BUIGTOESLAG.v} mm aan elke kant, na het buigen afzagen)`, 3, { vet: true }));
  if (BL.length) { const [t] = tabel(26, y + 3, [['Pos', 10, 1], ['Aantal', 13, 1], ['Stuk', 70], ['Profiel', 42], ['Bochten', 90], ['Vlak', 30], ['As', 32], ['Gestrekt', 20, 1], ['Zaaglengte', 22, 1]], BL.slice(0, 8).map((b) => [b.pos, b.n, b.naam, b.prof, b.bochten, b.vlak, b.as, b.gestrekt, b.zaag]), 4.2, 2.0); el.push(t); y += 3 + 4.2 * (Math.min(8, BL.length) + 1) + 5; }
  else { el.push(tk(26, y + 5, 'Geen gebogen stukken: alles in verstek of haaks.', 2.4)); y += 10; }
  const mA = (o.muurAnkers ?? []).filter((x) => x.cat === 'eind'), A = ANKER[o.k.anker === 'keil' ? 'keil10' : 'chem10'];
  el.push(tk(26, y, 'Bevestiging aan de muur en normen', 3, { vet: true }));
  const regels = [mA.length ? `${mA.length} ankers ${A.naam} in de muur (muurplaat, flenzen of rozet): de muur ter plaatse nakijken (beton of vol metselwerk; geen holle steen zonder zeefhuls).` : 'Geen ankers in de muur aan de uiteinden.',
    `Leuningeinden: ${LEUNINGNORM.einde.bron}.`, o.k.vorm === 'trap' ? `Doorloop langs de trap: ${LEUNINGNORM.doorloop.bron}.` : '', `Buigstralen: ${BUIG[o.hrProf]?.bron ?? '-'}.`, `Openingen ≤ ${NORM.opening.v} mm ook aan de uiteinden (tussen de balustrade en de muur).`].filter(Boolean);
  let yy = y + 4; for (const r of regels) for (const t of rij(r, 230).slice(0, 2)) { if (yy < 252) el.push(tk(26, yy, t, 2.1)); yy += 2.8; }
  el.push(titelblok(o, A3, { ...meta, titel: 'Uiteinden, bochten en overgang', schaal: '-', type: 'detailtekening' }));
  return svg(A3, el.join(''));
}

/** de tekening van een gebogen stuk (A4 per stuk): het stuk in zijn eigen vlak, de bochten en de lengtes */
export function buigTekening(o, p) {
  const d = p.voorbeeld, pad = d.pad, el = [];
  // vlak van het stuk: e1 = eerste richting, e2 = de richting die het verst afwijkt, loodrecht gemaakt
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nr = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
  // het vlak van het stuk: verticaal (bochten naar beneden, zwanenhals) of het grondvlak (terug naar de muur, gebogen hoek)
  const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let n = [0, 0, 1], best = 0;
  for (let i = 1; i < pad.length; i++) for (const j of [Math.floor(pad.length / 2), pad.length - 1]) { const c = kr(sub(pad[i], pad[0]), sub(pad[j], pad[0])), l = Math.hypot(...c); if (l > best) { best = l; n = c.map((x) => x / l); } }
  let e1, e2;
  if (Math.abs(n[2]) < 0.5) { e2 = nr(sub([0, 0, 1], n.map((x) => x * n[2]))); e1 = nr(kr(e2, n)); if (dot(e1, sub(pad[pad.length - 1], pad[0])) < 0) e1 = e1.map((x) => -x); }
  else { const r = sub(pad[1], pad[0]); e1 = nr([r[0], r[1], 0]); e2 = nr(kr(n[2] > 0 ? n : n.map((x) => -x), e1)); }
  const uv = pad.map((q) => [dot(sub(q, pad[0]), e1), dot(sub(q, pad[0]), e2)]), us = uv.map((x) => x[0]), vs = uv.map((x) => x[1]), D = PROFIEL[d.prof]?.b ?? 40;
  const bw = Math.max(...us) - Math.min(...us) + D, bh = Math.max(...vs) - Math.min(...vs) + D, s = Math.min(190 / bw, 58 / bh, 0.5), x0 = 32 + (D / 2 - Math.min(...us)) * s, y0 = 36 + (Math.max(...vs) + D / 2) * s;
  const P = (q) => [x0 + q[0] * s, y0 - q[1] * s], dik = Math.max(1, D * s);
  el.push(`<polyline points="${uv.map((q) => P(q).map(f).join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="${f(dik + 0.5)}" stroke-linejoin="round"/>`, `<polyline points="${uv.map((q) => P(q).map(f).join(',')).join(' ')}" fill="none" stroke="#c9ced3" stroke-width="${f(dik - 0.2)}" stroke-linejoin="round"/>`);
  el.push(`<polyline points="${uv.map((q) => P(q).map(f).join(',')).join(' ')}" fill="none" stroke="#111" stroke-width="0.13" stroke-dasharray="4 0.8 0.6 0.8"/>`);
  el.push(tk(32, 108, `Gestrekte lengte op het hart ${Math.round(p.hart)} mm; zaaglengte ${Math.round(p.L)} mm (${d.buig?.toeslag ? `+ ${d.buig.toeslag} mm klemlengte aan elke kant` : 'zonder klemlengte'}). Schaal ± 1:${Math.round(1 / s)}.`, 2.3, { kleur: '#333' }));
  el.push(tk(32, 113, `Bochten: ${bochtTekst(d) || '-'} (${d.vlak === 'plan' ? 'in het grondvlak' : 'verticaal'}, ${d.buigvlak === 'hard' ? 'harde as' : 'zachte as'}). ${BUIG[d.prof]?.bron ?? ''}`.slice(0, 190), 2.3, { kleur: '#333' }));
  return el.join('');
}
