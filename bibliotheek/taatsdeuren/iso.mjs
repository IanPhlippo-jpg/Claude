// Een kleine isometrische (trimetrische) tekenmachine voor technische lijntekeningen in SVG: convexe vaste lichamen
// (prisma's, afgeknotte kegels, cilinders), een parallelle camera, verborgen vlakken weg (achtervlakken niet, delen van
// achter naar voor), lichte vlakken met zwarte zichtbare randen, en hulpjes om ballonnen te plaatsen (projectie,
// omhullende, snijden van een wijslijn met een deel). Werkt in Node en in de browser; zonder afhankelijkheden.

const f = (v) => (Math.round(v * 100) / 100).toString();
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kruis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => add(a, mul(sub(b, a), t));

/** een punt in 3D uit (u, v) in het vlak loodrecht op as ('x' | 'y' | 'z') en de plaats a langs de as */
const P3 = (as, u, v, a) => (as === 'z' ? [u, v, a] : as === 'y' ? [u, a, v] : [a, u, v]);

/**
 * een convex lichaam tussen twee evenwijdige veelhoeken (zelfde aantal punten): poly0 op a0 en poly1 op a1 langs as.
 * opts: { glad: true (zijvlakken van een cilinder: geen randen ertussen), hol: wand (de eindvlakken en de schuine
 * zijvlakken van een buis tonen de holte), verstek: [indexen van zijden die een verstekvlak zijn] }
 */
export function loft(poly0, poly1, as, a0, a1, opts = {}) {
  const n = poly0.length, A = poly0.map(([u, v]) => P3(as, u, v, a0)), B = poly1.map(([u, v]) => P3(as, u, v, a1));
  const c = mul(add(A.reduce(add, [0, 0, 0]), B.reduce(add, [0, 0, 0])), 1 / (2 * n));
  const vlakken = [{ pts: [...A].reverse(), soort: 'kap' }, { pts: [...B], soort: 'kap' }];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; vlakken.push({ pts: [A[i], A[j], B[j], B[i]], soort: opts.glad ? 'glad' : opts.verstek?.includes(i) ? 'verstek' : opts.snede?.includes(i) ? 'snede' : 'zij', i }); }
  // elke veelhoek naar buiten richten (tegen de wijzers van buiten gezien)
  for (const vl of vlakken) { const nn = norm(kruis(sub(vl.pts[1], vl.pts[0]), sub(vl.pts[2], vl.pts[0]))); const m = mul(vl.pts.reduce(add, [0, 0, 0]), 1 / vl.pts.length); if (dot(nn, sub(m, c)) < 0) vl.pts.reverse(); vl.n = norm(kruis(sub(vl.pts[1], vl.pts[0]), sub(vl.pts[2], vl.pts[0]))); }
  return { vlakken, c, hol: opts.hol ?? 0, as };
}
export const prisma = (poly, as, a0, a1, opts) => loft(poly, poly, as, a0, a1, opts);
export const doos = (x0, x1, y0, y1, z0, z1, opts) => prisma([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 'z', z0, z1, opts);
const ring = (cu, cv, r, n = 20) => Array.from({ length: n }, (_, i) => [cu + r * Math.cos((2 * Math.PI * i) / n), cv + r * Math.sin((2 * Math.PI * i) / n)]);
/** cilinder (of afgeknotte kegel r0 -> r1) langs as, hart (cu, cv) in het vlak loodrecht op de as */
export const cilinder = (as, cu, cv, r0, a0, a1, r1 = r0, n = 20) => loft(ring(cu, cv, r0, n), ring(cu, cv, r1, n), as, a0, a1, { glad: true });

/** een deel verschuiven (uit elkaar) */
export function verschuif(lichaam, d) {
  return { ...lichaam, c: add(lichaam.c, d), vlakken: lichaam.vlakken.map((v) => ({ ...v, pts: v.pts.map((p) => add(p, d)) })) };
}

/** parallelle camera: yaw (graden, rond y), pitch (graden, naar beneden kijken); x rechts, y omhoog, z naar achteren */
export function camera(yaw = 50, pitch = 22) {
  const Y = (yaw * Math.PI) / 180, Pp = (pitch * Math.PI) / 180;
  const c = [Math.sin(Y) * Math.cos(Pp), Math.sin(Pp), -Math.cos(Y) * Math.cos(Pp)], r = [Math.cos(Y), 0, Math.sin(Y)], u = kruis(r, c);
  return { c, r, u, xy: (p) => [dot(p, r), -dot(p, u)], diepte: (p) => dot(p, c) };
}

/** de vulkleur van een vlak: licht, een beetje schaduw volgens de normaal */
function tint(vl, basis) {
  const L = norm([-0.35, 0.85, -0.4]), k = 0.86 + 0.14 * Math.max(0, dot(vl.n, L));
  const h0 = basis.replace('#', ''), hex = h0.length === 3 ? [...h0].map((c) => c + c).join('') : h0, rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${rgb.map((x) => Math.round(Math.min(255, x * k))).join(',')})`;
}

/**
 * de delen tekenen: delen = [{ id, lichamen: [lichaam], kleur, verstekKleur }]; in = (x, y) -> papier. Delen van achter
 * naar voor (het midden van het deel), per deel enkel de vlakken die naar de camera kijken, dan de zichtbare randen.
 * Geeft { svg, schermDelen: [{ id, vlakken: [[[x, y]...]], hull }] } (voor de ballonnen en de controle).
 */
export function tekenDelen(cam, delen, naarPapier, { lijn = 0.28, lijnGlad = 0.22 } = {}) {
  const el = [], scherm = [];
  // doorzichtige delen (muur, vloer, latei als aanduiding): enkel hun randen, dun en grijs, onder de rest
  for (const d of delen.filter((x) => x.doorzichtig)) for (const l of d.lichamen) {
    const P = (p) => naarPapier(cam.xy(p)), gezien = new Set();
    for (const v of l.vlakken) v.pts.forEach((p, i) => { const q = v.pts[(i + 1) % v.pts.length], k = [p, q].map((x) => x.map((y) => Math.round(y)).join(',')).sort().join('|'); if (gezien.has(k)) return; gezien.add(k); const [a, b] = [P(p), P(q)]; el.push(`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#9aa0a6" stroke-width="0.15"/>`); });
  }
  const lijst = delen.filter((x) => !x.doorzichtig).flatMap((d) => d.lichamen.map((l) => ({ d, l, z: cam.diepte(l.c) }))).sort((a, b) => a.z - b.z);
  for (const { d, l } of lijst) {
    const voor = l.vlakken.filter((v) => dot(v.n, cam.c) > 1e-9), P = (p) => naarPapier(cam.xy(p));
    const vlak = (pts, vul) => `<polygon points="${pts.map((p) => P(p)).map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${vul}" stroke="${vul}" stroke-width="0.05" stroke-linejoin="round"/>`;
    for (const v of voor) el.push(vlak(v.pts, tint(v, v.soort === 'verstek' ? d.verstekKleur ?? d.kleur : d.kleur)));
    // de holte van een buis in de eindvlakken en de verstekvlakken
    if (l.hol) for (const v of voor.filter((x) => x.soort === 'verstek' || x.soort === 'snede')) {
      const [a, b, c2, e] = v.pts, t = l.hol, lab = Math.hypot(...sub(b, a)), lad = Math.hypot(...sub(e, a));
      const ta = (v.soort === 'verstek' ? t * Math.SQRT2 : t) / lab, td = t / lad; // langs de schuine snede is de wand t·√2 breed
      const q = (p, s1, s2) => add(add(a, mul(sub(b, a), s1)), mul(sub(e, a), s2));
      const binnen = [q(0, ta, td), q(0, 1 - ta, td), q(0, 1 - ta, 1 - td), q(0, ta, 1 - td)];
      el.push(`<polygon points="${binnen.map((p) => P(p)).map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="#8f969b" stroke="#111" stroke-width="${lijn * 0.8}"/>`);
      void c2;
    }
    // randen: een rand tussen een voorvlak en een achtervlak (omtrek), of tussen twee voorvlakken die niet glad in elkaar overgaan
    const sleutel = (p, q) => { const a = p.map((x) => Math.round(x * 100)).join(','), b = q.map((x) => Math.round(x * 100)).join(','); return a < b ? `${a}|${b}` : `${b}|${a}`; };
    const randen = new Map();
    for (const v of l.vlakken) v.pts.forEach((p, i) => { const q = v.pts[(i + 1) % v.pts.length], k = sleutel(p, q); if (!randen.has(k)) randen.set(k, { p, q, vl: [] }); randen.get(k).vl.push(v); });
    for (const { p, q, vl } of randen.values()) {
      const vz = vl.filter((v) => dot(v.n, cam.c) > 1e-9);
      if (!vz.length) continue;
      const omtrek = vz.length < vl.length || vl.length === 1, scherp = vl.length === 2 && !(vl[0].soort === 'glad' && vl[1].soort === 'glad');
      if (!omtrek && !scherp) continue;
      const [a, b] = [P(p), P(q)];
      el.push(`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#111" stroke-width="${omtrek ? lijn : lijnGlad}" stroke-linecap="round"/>`);
    }
    // gaten: ellips (projectie van een cirkel) op een zichtbaar vlak
    for (const g of l.gaten ?? []) {
      if (dot(g.n, cam.c) <= 1e-9) continue;
      const ax1 = norm(Math.abs(g.n[1]) > 0.9 ? [1, 0, 0] : kruis(g.n, [0, 1, 0])), ax2 = kruis(g.n, ax1);
      const pts = Array.from({ length: 24 }, (_, i) => { const t = (2 * Math.PI * i) / 24; return P(add(g.p, add(mul(ax1, g.r * Math.cos(t)), mul(ax2, g.r * Math.sin(t))))); });
      el.push(`<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${g.vul ?? '#555'}" stroke="#111" stroke-width="0.18"/>`);
      if (g.r2) { const p2 = Array.from({ length: 24 }, (_, i) => { const t = (2 * Math.PI * i) / 24; return P(add(g.p, add(mul(ax1, g.r2 * Math.cos(t)), mul(ax2, g.r2 * Math.sin(t))))); }); el.push(`<polygon points="${p2.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="#111" stroke-width="0.15"/>`); }
    }
    const zp = voor.map((v) => v.pts.map(P));
    const sd = scherm.find((x) => x.id === d.id) ?? (scherm.push({ id: d.id, vlakken: [] }), scherm[scherm.length - 1]);
    sd.vlakken.push(...zp);
  }
  for (const s of scherm) s.hull = hull(s.vlakken.flat());
  return { svg: el.join(''), schermDelen: scherm };
}

/** convexe omhullende (monotone chain) */
export function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && x(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (hi.length >= 2 && x(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
}
/** ligt q binnen de convexe veelhoek h (tegen de klok of met de klok) */
export function binnen(q, h) {
  let pos = 0, neg = 0;
  for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); if (c > 1e-9) pos++; else if (c < -1e-9) neg++; }
  return !(pos && neg);
}
const snijdt = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
/** snijdt het lijnstuk a-b de veelhoek h (een rand kruisen of erin liggen)? */
export function lijnDoorVeelhoek(a, b, h) {
  for (let i = 0; i < h.length; i++) if (snijdt(a, b, h[i], h[(i + 1) % h.length])) return true;
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return h.length > 2 && binnen(m, h);
}
/** overlappen twee convexe veelhoeken (scheidende as)? */
export function overlap(a, b) {
  for (const h of [a, b]) for (let i = 0; i < h.length; i++) {
    const p = h[i], q = h[(i + 1) % h.length], n = [q[1] - p[1], p[0] - q[0]];
    const pa = a.map((x) => x[0] * n[0] + x[1] * n[1]), pb = b.map((x) => x[0] * n[0] + x[1] * n[1]);
    if (Math.max(...pa) < Math.min(...pb) - 1e-6 || Math.max(...pb) < Math.min(...pa) - 1e-6) return false;
  }
  return true;
}
export { lerp, add, sub, mul, dot, norm, kruis };
