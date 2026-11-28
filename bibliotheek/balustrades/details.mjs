// De details van een balustrade naast de rechte lijn: het begin en het einde (eindpaal met kap, muurplaat, flenzen,
// leuning terug naar de muur of de paal, krul, afgeronde uitloop, doorloop voorbij de paal), de gebogen hoek (leuning,
// regels en spijlen in een boog) en de overgang van de trap naar het bordes (boog of zwanenhals). Alles in mm in de
// coördinaten van model.mjs (z omhoog). Een gebogen stuk is één deel met een pad (de hartlijn als veelhoek), zijn
// lengte L en zijn bochten (straal en hoek), zodat de stuklijst, de buiglijst, de tekeningen en de 3D het volgen.
// Node en browser.
import { PROFIEL, BUIG, BUIGTOESLAG } from './onderdelen.mjs';
import { rMin, buigVlak } from './opties-catalogus.mjs';
import { NORM } from './normen.mjs';

const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const len = (p) => Math.hypot(p[0], p[1], p[2]);
const nrm = (p) => { const l = len(p) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
const kruis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const deg = (r) => (r * 180) / Math.PI, rad = (g) => (g * Math.PI) / 180;
const r1 = (v) => Math.round(v * 10) / 10;
const Z = [0, 0, 1];
/** v gedraaid rond de eenheidsas ax over a (Rodrigues) */
const draai = (v, ax, a) => { const c = Math.cos(a), s = Math.sin(a), k = kruis(ax, v), d = dot(ax, v) * (1 - c); return [v[0] * c + k[0] * s + ax[0] * d, v[1] * c + k[1] * s + ax[1] * d, v[2] * c + k[2] * s + ax[2] * d]; };
/** lengte van een pad */
export const padLengte = (pad) => pad.slice(1).reduce((t, p, i) => t + len(sub(p, pad[i])), 0);
/** de kleinste buigstraal op 10 mm naar boven */
export const rondOp = (v) => Math.ceil(v / 10) * 10;

/**
 * rondt de hoeken van een veelhoek af met straal R (getal of lijst per hoek; 0 = scherp, in verstek). Geeft het pad
 * (punten op de hartlijn), de bochten { R, hoek } en de versteken (halve hoek) en de lengte
 */
export function afronden(pts, R) {
  const pad = [pts[0]], bochten = [], verstek = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const Ri = Array.isArray(R) ? R[i - 1] : R, e1 = nrm(sub(pts[i], pts[i - 1])), e2 = nrm(sub(pts[i + 1], pts[i])), th = Math.acos(Math.min(1, Math.max(-1, dot(e1, e2))));
    if (th < 1e-4) continue;
    if (!Ri) { pad.push(pts[i]); verstek.push(r1(deg(th) / 2)); continue; }
    const T = Ri * Math.tan(th / 2), A = add(pts[i], e1, -T), C = add(pts[i], nrm(sub(e2, e1)), Ri / Math.cos(th / 2)), ax = nrm(kruis(e1, e2)), n = Math.max(4, Math.ceil(deg(th) / 6)), v0 = sub(A, C);
    for (let j = 0; j <= n; j++) pad.push(add(C, draai(v0, ax, (th * j) / n)));
    bochten.push({ R: Ri, hoek: r1(deg(th)) });
  }
  pad.push(pts[pts.length - 1]);
  // dubbele punten weg (een recht stuk van lengte 0 voor of na een bocht)
  const uniek = pad.filter((p, i) => i === 0 || len(sub(p, pad[i - 1])) > 0.01);
  return { pad: uniek, bochten, verstek, L: padLengte(uniek) };
}

/** een gebogen of geknikt deel uit een pad */
function padDeel(rol, prof, r, seg, N, extra = {}) {
  return { rol, prof, a: r.pad[0], b: r.pad[r.pad.length - 1], pad: r.pad, L: r.L, buig: { bochten: r.bochten, verstek: r.verstek, toeslag: r.bochten.length ? BUIGTOESLAG.v : 0 }, zaag: [0, 0], zin: [1, 1], seg, N, cat: 'eind', ...extra };
}
/** een plaat in 3D: middelpunt c, breedte w langs u, hoogte h langs v, dikte t langs de normaal n */
function plaat3(rol, c, u, v, w, h, t, seg, N, d, extra = {}) {
  const n = nrm(kruis(u, v)), hz = Math.abs(v[2]) * h / 2 + Math.abs(u[2]) * w / 2 + Math.abs(n[2]) * t / 2;
  return { rol, seg, p: c, N, d, w: Math.round(w), h: Math.round(h), t, z: [c[2] - hz, c[2] + hz], cat: 'eind', gaten: [], as3: { c, u, v, n }, ...extra };
}

/** het uiteinde van een kant: het eindpunt van de handregel, de richting naar buiten, het segment */
function eindPunt(o, kant) {
  const segs = o.segs, s = kant === 'begin' ? segs[0] : segs[segs.length - 1];
  const hr = o.delen.filter((d) => (d.rol === 'handregel') && d.seg === s.i);
  if (!hr.length) return null;
  const proj = (p) => (p[0] - s.p0[0]) * s.d[0] + (p[1] - s.p0[1]) * s.d[1];
  const pts = hr.flatMap((d) => [d.a, d.b]).sort((a, b) => proj(a) - proj(b)), E0 = kant === 'begin' ? pts[0] : pts[pts.length - 1];
  const u = kant === 'begin' ? [-s.d[0], -s.d[1], 0] : [s.d[0], s.d[1], 0];
  const post = o.staanders.filter((x) => x.seg === s.i).sort((a, b) => a.t - b.t)[kant === 'begin' ? 0 : o.staanders.filter((x) => x.seg === s.i).length - 1];
  return { s, E0, u, t: proj(E0), post, hr: hr[kant === 'begin' ? 0 : hr.length - 1] };
}

/** de maten van een uiteinde (mm): de straal, het terugstuk naar de muur, de lus, de krul */
export const EINDMAAT = {
  terugMuur: { v: 120, bron: 'AANNAME: de muur naast de loopzone staat 120 mm van het hart van de leuning; vrije ruimte leuning-muur ≥ 40 mm (CAWaB 2017: 3,5-5 cm; DIN 18065: ≥ 5 cm)' },
  lusBeen: { v: 60, bron: 'AANNAME: rechte stuk van 60 mm tussen de twee bochten van de lus terug naar de paal' },
  rondBeen: { v: 40, bron: 'AANNAME: na de bocht naar beneden nog 40 mm recht, dicht gelast' },
  krulR: { v: 100, bron: 'AANNAME: krul van straal 100 tot 50 mm over 1,75 omwentelingen (warm gesmeed op een mal)' },
  kapBoven: { v: 40, bron: 'AANNAME: de eindpaal steekt 40 mm boven de leuning, kap 4 mm' },
  flens: { t: 6, bron: 'AANNAME: flens 6 mm dik (handregel 80 x 80, regel 60 x 40) met 2 ankers M10' },
};
const pr = (id) => PROFIEL[id] ?? { b: 42.4, h: 42.4, vorm: 'buis' };
/** de bocht van een profiel in een vlak: de kleinste straal op 10 mm (null = buigt niet) */
export function straalVoor(k, prof, waar) { const v = rMin(prof, buigVlak(k, waar)); return v == null ? null : rondOp(v); }

/**
 * het begin en het einde: kap, eindplaat, flens, muurplaat (zie model.mjs), terugstuk, lus, krul, afgeronde uitloop en
 * doorloop. Vult o.einden[kant] (type, dicht, uitsteek, bochten, laagste punt) en voegt delen, platen, muurankers en
 * kooponderdelen toe
 */
export function eindDetails(o, ctx) {
  const k = o.k, hrProf = o.hrProf, P = ctx.P;
  o.einden = {};
  for (const kant of ['begin', 'eind']) {
    const type = k[kant], U = k[kant + 'Uitloop'] ?? 0, info = { kant, type, uitloop: U, uitsteek: 0, dicht: true, bochten: [], laagste: null, wand: k[kant + 'Wand'] ?? -1 };
    o.einden[kant] = info;
    if (k.soort === 'glasU') { if (type === 'muur-flens' && k.hr === 'rond') o.eindKoop.push({ key: 'leuningdrager', n: 1 }); continue; }
    const ep = eindPunt(o, kant);
    if (!ep) { info.dicht = true; continue; }
    const { s, E0, u, post } = ep, N = s.N, hout = hrProf === 'eik70x27', inox = /^inox/.test(hrProf), buis = ['buis42', 'buis48', 'koker50x30x3'].includes(hrProf);
    const hrP = pr(hrProf), hrH = ctx.hoogtes(k, !!s.alfa).hrH;
    // afstand van het eindpunt van de leuning tot de buitenkant van de eindpaal (langs u)
    const gat = kant === 'begin' ? Math.max(0, (post ? post.t - (P?.b ?? 40) / 2 : 0) - ep.t) : Math.max(0, ep.t - (post ? post.t + (P?.b ?? 40) / 2 : ep.t));
    const sluit = (p, wat = 'eindplaat') => {
      if (inox) { (o.eindKoop ??= []).push({ key: 'inoxEindkap', n: 1 }); return; }
      if (!buis) return; // plat: afronden; eik: gefreesde kop
      const w = Math.round(hrP.h + 4), h = Math.round(hrP.b + 4);
      o.platen.push(plaat3(wat, p, [N[0], N[1], 0], Z, w, h, 3, s.i, N, s.d, { kant }));
    };
    if (type === 'paal') {
      if (U > 0) { const r = afronden([E0, add(E0, u, U)], 0); o.delen.push(padDeel('leuningeinde', hrProf, r, s.i, N, { kant, zaag: [r1(deg(s.alfa) / 2), 0], doorloop: U })); sluit(add(E0, u, U + 1.5)); info.uitsteek = U; info.dicht = !(k.vorm === 'trap'); info.ijl = true; }
      else sluit(add(E0, u, 1.5));
      continue;
    }
    if (type.startsWith('paal-')) {
      // de eindpaal steekt boven de leuning: kap erop (de paal zelf maakt model.mjs langer)
      const pd = o.delen.find((d) => d.rol === 'staander' && d.kantEind === kant); if (!pd) continue;
      const Pf = PROFIEL[pd.prof], top = pd.b, inoxP = Pf.koop;
      if (type === 'paal-bol') (o.eindKoop ??= []).push({ key: inoxP ? 'inoxBolkap' : `bolkap${Pf.b <= 40 ? 40 : Pf.b <= 50 ? 50 : Pf.b <= 60 ? 60 : 80}`, n: 1 }), (o.kappen ??= []).push({ p: top, r: Pf.b / 2 + 2, soort: 'bol', inox: inoxP });
      else if (type === 'paal-vlak' && inoxP) { (o.eindKoop ??= []).push({ key: 'inoxVlakkap', n: 1 }); (o.kappen ??= []).push({ p: top, r: Pf.b / 2 + 1, soort: 'vlak', inox: true }); }
      else {
        const sch = type === 'paal-schuin', a = rad(30), nn = sch ? nrm(add(Z, u, Math.tan(a))) : Z, vv = sch ? nrm(kruis(nn, [N[0], N[1], 0])) : [u[0], u[1], 0];
        const c = add(top, nn, 2), w = Pf.h + 4, h = sch ? Pf.b / Math.cos(a) + 4 : Pf.b + 4;
        o.platen.push(plaat3('kap', c, [N[0], N[1], 0], vv, w, h, 4, s.i, N, s.d, { kant, rvs: inoxP, schuin: sch ? 30 : 0 }));
      }
      continue;
    }
    if (type === 'muur-plaat' || type === 'muur-flens') {
      if (type === 'muur-flens') {
        // flens op de handregel en op elke regel, tegen de muur (de muur ligt op t = 0 of t = Lh)
        const t = kant === 'begin' ? EINDMAAT.flens.t / 2 : s.Lh - EINDMAAT.flens.t / 2, nu = [-u[0], -u[1], 0];
        const flens = (z, w, h) => { const c = add(add(s.punt(t), N, ctx.offN), [0, 0, z]); o.platen.push(plaat3('flens', c, [N[0], N[1], 0], Z, w, h, EINDMAAT.flens.t, s.i, N, s.d, { kant, gaten: [[-w / 4, 0], [w / 4, 0]], gatD: 12 })); for (const dz of [-1, 1]) o.muurAnkers.push({ p: add(add(c, [N[0], N[1], 0], (dz * w) / 4), nu, 0), richting: u, seg: s.i, kant, cat: 'eind' }); };
        const hh = ctx.hoogtes(k, !!s.alfa);
        flens(E0[2] - s.punt(t)[2], 80, 80);
        for (const rg of o.delen.filter((d) => /regel$/.test(d.rol) && d.rol !== 'handregel' && d.seg === s.i)) {
          const proj = (p) => (p[0] - s.p0[0]) * s.d[0] + (p[1] - s.p0[1]) * s.d[1], tp = kant === 'begin' ? Math.min(proj(rg.a), proj(rg.b)) : Math.max(proj(rg.a), proj(rg.b));
          if (Math.abs(tp - t) < EINDMAAT.flens.t + 1) flens((rg.a[2] + rg.b[2]) / 2 - s.punt(t)[2], 60, 40);
        }
      }
      continue;
    }
    // ---- gebogen of geknikte uiteinden
    const vlakV = buigVlak(k, 'verticaal'), Rv = straalVoor(k, hrProf, 'verticaal') ?? 0, Rp = straalVoor(k, hrProf, 'plan');
    let r = null;
    if (type === 'terug-muur') {
      const R = hout || k.hr === 'plat' || Rp == null ? 0 : Rp, L = Math.max(EINDMAAT.terugMuur.v, R + 30), Q1 = add(E0, u, U + R), Q2 = add(Q1, [-N[0], -N[1], 0], L);
      r = afronden([E0, Q1, Q2], R);
      // rozet tegen de muur naast de loopzone (of een leuningdrager bij eik)
      if (hout) (o.eindKoop ??= []).push({ key: 'leuningdrager', n: 1 });
      else { o.platen.push(plaat3('rozet', add(Q2, [-N[0], -N[1], 0], 3), [u[0], u[1], 0], Z, 80, 80, 6, s.i, N, s.d, { kant, gaten: [[-25, 0], [25, 0]], gatD: 12, rvs: inox })); for (const dx of [-25, 25]) o.muurAnkers.push({ p: add(add(Q2, [-N[0], -N[1], 0], 6), u, dx), richting: [-N[0], -N[1], 0], seg: s.i, kant, cat: 'eind' }); }
      info.uitsteek = U + R + hrP.h / 2; info.terug = L; info.zijMuur = true;
    } else if (type === 'rond') {
      const Q1 = add(E0, u, U + Rv), Q2 = add(Q1, Z, -(Rv + EINDMAAT.rondBeen.v));
      r = afronden([E0, Q1, Q2], Rv); sluit(add(Q2, Z, -1.5));
      info.uitsteek = U + Rv + hrP.h / 2;
    } else if (type === 'terug-paal') {
      const L1 = U + Rv + gat, Q1 = add(E0, u, U + Rv), Q2 = add(Q1, Z, -(2 * Rv + EINDMAAT.lusBeen.v)), Q3 = add(Q2, u, -(L1 - 0.5));
      r = afronden([E0, Q1, Q2, Q3], Rv);
      info.uitsteek = U + Rv + hrP.h / 2;
    } else if (type === 'krul') {
      // krul in het verticale vlak: eerst de doorloop, dan een spiraal naar beneden en naar binnen
      // de krul begint pas 0,65 R0 voorbij de paal: het binnenste van de spiraal blijft vrij van de paal
      const R0 = EINDMAAT.krulR.v, Fi = 1.75 * Math.PI, Uk = U + Math.round(0.65 * R0) + 10, M = add(add(E0, u, Uk), Z, -R0), pad = [E0], n = 48;
      for (let j = 0; j <= n; j++) { const f = (Fi * j) / n, rr = R0 * (1 - (0.5 * f) / Fi); pad.push(add(add(M, u, rr * Math.sin(f)), Z, rr * Math.cos(f))); }
      r = { pad, bochten: [{ R: R0 / 2, hoek: r1(deg(Fi)), krul: true }], verstek: [], L: padLengte(pad) };
      info.uitsteek = Uk + R0 + hrP.b / 2;
    }
    if (!r) continue;
    const deel = padDeel('leuningeinde', hrProf, r, s.i, N, { kant, eind: type, vlak: type === 'terug-muur' ? 'plan' : 'verticaal', buigvlak: type === 'terug-muur' ? buigVlak(k, 'plan') : vlakV });
    o.delen.push(deel);
    info.bochten = r.bochten; info.verstek = r.verstek; info.laagste = Math.min(...r.pad.map((p) => p[2] - s.punt(Math.max(0, Math.min(s.Lh, ep.t)))[2]));
  }
}

/**
 * de gebogen hoeken: leuning, regels en spijlen in een boog tussen twee staanders op de raakpunten. model.mjs zet de
 * staanders en kort de rechte stukken in; hier komen de bogen en de spijlen erin
 */
export function hoekBogen(o, ctx) {
  const k = o.k, P = ctx.P; o.bogen = [];
  for (const s of o.segs) {
    if (!s.boogT) continue;
    const v = o.segs[s.i - 1], th = rad(s.draai), sg = Math.sign(th), T = s.boogT, R = s.boogR, A = v.punt(v.Lh - T), C = add(A, v.N, sg * R);
    const r0 = sub(add(A, v.N, ctx.offN), C), Rv = len(r0), pt = (f, z) => add(add(C, draai(r0, Z, f), 1), Z, z), radiaal = (f) => { const w = nrm(draai(r0, Z, f)); return [-w[0] * sg, -w[1] * sg, 0]; };
    const hh = ctx.hoogtes(k, false), fa = ((P.b / 2) / Rv) * sg, fb = th - fa;
    const boog = (f0, f1, z) => { const n = Math.max(6, Math.ceil(Math.abs(deg(f1 - f0)) / 5)), pad = []; for (let j = 0; j <= n; j++) pad.push(pt(f0 + ((f1 - f0) * j) / n, z)); return { pad, bochten: [{ R: Math.round(Rv), hoek: r1(Math.abs(deg(f1 - f0))) }], verstek: [], L: padLengte(pad) }; };
    const padU = (pad) => pad.map((p) => { const f = Math.atan2(dot(kruis(r0, sub(p, C)), Z), dot(r0, sub(p, C))); return v.Lh - T + (2 * T * f) / th; });
    const hrR = boog(0, th, hh.H - hh.hrH / 2);
    o.delen.push({ ...padDeel('handregelboog', o.hrProf, hrR, v.i, v.N, { cat: 'hoek', vlak: 'plan', buigvlak: buigVlak(k, 'plan') }), padU: padU(hrR.pad) });
    for (const [rol, zz] of [['onderregel', hh.onderregel], ['bovenregel', hh.bovenregel]]) if (zz) { const rr = boog(fa, fb, (zz[0] + zz[1]) / 2); o.delen.push({ ...padDeel('regelboog', 'koker40x20x2', rr, v.i, v.N, { cat: 'hoek', vlak: 'plan', buigvlak: 'zacht', regel: rol }), padU: padU(rr.pad) }); }
    // spijlen in de boog, gelijk verdeeld zoals in een recht veld
    const sp = o.st.spijl, Ps = PROFIEL[sp], dS = Ps.b, gDoel = Math.min(o.st.gat ?? k.tussenruimte, k.tussenruimte), Lf = Rv * Math.abs(fb - fa);
    const n = Math.max(1, gDoel <= NORM.opening.v ? Math.ceil((Lf - gDoel) / (dS + gDoel) - 1e-9) : Math.floor((Lf - gDoel) / (dS + gDoel) + 1e-9)), gat = (Lf - n * dS) / (n + 1);
    const top = hh.bovenregel ? hh.vulTop : hh.H - hh.hrH;
    for (let i = 0; i < n; i++) { const f = fa + (sg * (gat * (i + 1) + dS * i + dS / 2)) / Rv; o.delen.push({ rol: 'spijl', prof: sp, a: pt(f, hh.onderregel[1]), b: pt(f, top), zaag: [0, 0], zin: [1, -1], seg: v.i, N: radiaal(f), cat: 'hoek', inBoog: true, uBoog: v.Lh - T + (2 * T * f) / th }); }
    const gatBuiten = (gat * (Rv + Ps.h / 2)) / Rv;
    o.openingen.push({ wat: 'tussen de spijlen in de gebogen hoek (buitenkant)', mm: r1(gatBuiten), max: NORM.opening.v, seg: v.i });
    o.bogen.push({ seg: s.i, R, Rv: Math.round(Rv), hoek: r1(Math.abs(deg(th))), T: Math.round(T), veld: Math.round(Rv * Math.abs(th)), spijlen: n, gat: r1(gat), zijde: sg > 0 ? 'vide' : 'balkon' });
  }
}

/**
 * de overgang trap-bordes: 'boog' rondt de knik af; 'zwanenhals' laat de lagere trapleuning op de knikpaal in een
 * S-bocht stijgen tot de bordesleuning. Geeft { pad, trapTot, videVan, dip(t) } of null; model.mjs kort de rechte
 * handregels in en verlaagt de spijlen onder de boog met dip
 */
export function overgangPad(o, ctx) {
  const k = o.k, segs = o.segs;
  if (k.vorm !== 'trap' || segs.length < 2 || !['boog', 'zwanenhals'].includes(k.overgang)) return null;
  const s0 = segs[0], s1 = segs[1], a = s0.alfa, R0 = straalVoor(k, o.hrProf, 'verticaal'); if (R0 == null) return null;
  const hT = ctx.hoogtes(k, true), hV = ctx.hoogtes(k, false), off = ctx.offN;
  const P0 = (t) => add(add(s0.punt(t), s0.N, off), Z, hT.H - hT.hrH / 2), P1 = (t) => add(add(s1.punt(t), s1.N, off), Z, hV.H - hV.hrH / 2);
  if (k.overgang === 'boog') {
    const T = R0 * Math.tan(a / 2), r = afronden([P0(s0.Lh - T * Math.cos(a)), P0(s0.Lh), P1(T)], R0), zv = hV.H - hV.hrH / 2;
    const dip = (t) => (t >= 0 && t <= T ? Math.max(0, zv - (zv - R0 + Math.sqrt(Math.max(0, R0 * R0 - (t - T) ** 2)))) : 0);
    return { soort: 'boog', r, R: R0, trapTot: s0.Lh - T * Math.cos(a), videVan: T, dip, t0: 0, t1: T, sagitta: R0 * (1 / Math.cos(a / 2) - 1) };
  }
  // de S-bocht staat op de knikpaal; is het hoogteverschil te klein voor twee bochten, dan schuift de bocht wat
  // terug langs de trap (de trapleuning ligt daar lager), tot ten hoogste 60 mm
  const b = Math.PI / 2 - a, nodig = R0 * (Math.tan(b / 2) + 1) + 1, verschil = hV.H - hT.H + (hT.hrH - hV.hrH) / 2;
  const tp = Math.min(ctx.knikT, s0.Lh - Math.min(60, Math.max(0, (nodig - verschil) / Math.tan(a)))), C1 = P0(tp), C2 = add(C1, Z, (hV.H - hV.hrH / 2 + s1.p0[2]) - C1[2]), rise = C2[2] - C1[2];
  let R = R0; if (rise < R * (Math.tan(b / 2) + 1) + 1) R = Math.max(0, (rise - 1) / (Math.tan(b / 2) + 1));
  const T1 = R * Math.tan(b / 2), T2 = R, r = afronden([P0(tp - T1 * Math.cos(a)), C1, C2, add(C2, s1.d, T2)], R);
  const x0 = tp - s0.Lh, cx = x0 + T2, zv = hV.H - hV.hrH / 2;
  const dip = (t) => (t >= x0 && t <= cx ? Math.max(0, zv - (zv - R + Math.sqrt(Math.max(0, R * R - (t - cx) ** 2)))) : 0);
  return { soort: 'zwanenhals', r, R, Rmin: R0, rise, trapTot: tp - T1 * Math.cos(a), videVan: x0 + T2, dip, t0: x0, t1: cx, sagitta: R * (1 / Math.cos(b / 2) - 1) };
}
export { padDeel, plaat3 };
