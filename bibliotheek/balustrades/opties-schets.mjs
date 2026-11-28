// Kleine technische lijnschetsen (SVG, 240 x 180) van elke detailoptie: het begin of einde in zijaanzicht (de terugkeer
// naar de muur in bovenaanzicht), de hoek in bovenaanzicht, de overgang trap-bordes in zijaanzicht en de doorsnede van
// het leuningprofiel. Vaste lijndiktes (contour 2, dun 1, maatlijn 0,8), de belangrijkste maat gemaat. De lijnen zijn
// currentColor: de schets volgt het licht of donker thema van de pagina (in een blad: color="#111"). Deterministisch:
// dezelfde invoer geeft dezelfde tekst, en elke schets wordt bewaard (cache). Node en browser.

const f = (v) => (Math.round(v * 10) / 10).toString();
const gw = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
const lijn = (pts, w = 2, extra = '') => `<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke-width="${w}"${extra}/>`;
const vlak = (pts, op = 0.16, w = 2) => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="currentColor" fill-opacity="${op}" stroke-width="${w}"/>`;
const rechth = (x, y, w, h, op = 0.16, sw = 2) => vlak([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], op, sw);
const tekst = (x, y, t, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${o.h ?? 11}" stroke="none" fill="currentColor"${o.anker ? ` text-anchor="${o.anker}"` : ''}${o.vet ? ' font-weight="700"' : ''}>${String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
const pijl = (x, y, dx, dy) => { const n = [-dy, dx]; return `<polygon points="${f(x)},${f(y)} ${f(x + dx * 6 + n[0] * 2)},${f(y + dy * 6 + n[1] * 2)} ${f(x + dx * 6 - n[0] * 2)},${f(y + dy * 6 - n[1] * 2)}" fill="currentColor" stroke="none"/>`; };
/** maatlijn van a naar b met tekst (boven of links) */
function maat(a, b, t, kant = -1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1] * kant, u[0] * kant], m = [(a[0] + b[0]) / 2 + n[0] * 7, (a[1] + b[1]) / 2 + n[1] * 7 + 4];
  return `${lijn([a, b], 0.8)}${pijl(a[0], a[1], u[0], u[1])}${pijl(b[0], b[1], -u[0], -u[1])}${tekst(m[0], m[1], t, { anker: 'middle', vet: true })}`;
}
/** straalaanduiding: lijn van het middelpunt naar de boog met 'R ..' */
const straal = (c, p, t) => `${lijn([c, p], 0.8)}${pijl(p[0], p[1], (c[0] - p[0]) / Math.hypot(c[0] - p[0], c[1] - p[1]), (c[1] - p[1]) / Math.hypot(c[0] - p[0], c[1] - p[1]))}<circle cx="${f(c[0])}" cy="${f(c[1])}" r="1.5" fill="currentColor" stroke="none"/>${tekst(c[0] + 4, c[1] - 4, t, { vet: true })}`;
/** arcering van een muur of vloer: rechthoek met lijnen onder 45° */
function muur(x, y, w, h) {
  const l = [`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="none" stroke-width="1"/>`];
  for (let i = 7; i < w + h; i += 7) { const t0 = Math.max(0, i - w), t1 = Math.min(h, i); if (t1 > t0) l.push(lijn([[x + i - t0, y + t0], [x + i - t1, y + t1]], 0.6)); }
  return l.join('');
}
/** rondt de hoeken van een veelhoek (y naar beneden) af met straal R */
function rond2(pts, R) {
  const uit = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], p = pts[i], b = pts[i + 1], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const e1 = [(p[0] - a[0]) / l1, (p[1] - a[1]) / l1], e2 = [(b[0] - p[0]) / l2, (b[1] - p[1]) / l2], th = Math.acos(Math.max(-1, Math.min(1, e1[0] * e2[0] + e1[1] * e2[1])));
    if (!R || th < 1e-3) { uit.push(p); continue; }
    const T = R * Math.tan(th / 2), A = [p[0] - e1[0] * T, p[1] - e1[1] * T], m = [e2[0] - e1[0], e2[1] - e1[1]], ml = Math.hypot(...m), C = [p[0] + (m[0] / ml) * (R / Math.cos(th / 2)), p[1] + (m[1] / ml) * (R / Math.cos(th / 2))], sg = Math.sign(e1[0] * e2[1] - e1[1] * e2[0]), v = [A[0] - C[0], A[1] - C[1]];
    for (let j = 0; j <= 12; j++) { const q = (sg * th * j) / 12, c = Math.cos(q), sn = Math.sin(q); uit.push([C[0] + v[0] * c - v[1] * sn, C[1] + v[0] * sn + v[1] * c]); }
  }
  uit.push(pts[pts.length - 1]);
  return uit;
}
/** een boog (middelpunt c, straal r, van hoek a0 naar a1 in graden, y naar beneden) als punten */
const boog = (c, r, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
/** een band (dikke lijn) als dubbele lijn: de leuning in zijaanzicht */
const band = (pts, w) => `${lijn(pts, w + 2, ' stroke-linejoin="round" stroke-linecap="butt"')}${lijn(pts, w - 0.5, ' stroke="var(--schets-vul, #fff)" stroke-linejoin="round" stroke-linecap="butt"')}`;

const VB = (inhoud, titel = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" width="240" height="180" role="img" aria-label="${titel.replace(/"/g, '')}" font-family="IBM Plex Mono, Consolas, monospace" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${inhoud}</svg>`;

// ---------------------------------------------------------------- het begin of het einde (zijaanzicht, het uiteinde links)
const Y0 = 160, YH = 44, XP = 92; // vloer, hart van de leuning, eindpaal
function balustrade(x0, { kap = false, paal = true, spijlen = true } = {}) {
  const el = [lijn([[8, Y0], [232, Y0]], 1)];
  for (let x = 12; x < 232; x += 9) el.push(lijn([[x, Y0], [x - 5, Y0 + 6]], 0.6));
  if (paal) el.push(rechth(x0 - 6, kap ? YH - 22 : YH + 6, 12, Y0 - (kap ? YH - 22 : YH + 6), 0.16));
  el.push(lijn([[x0 + (paal ? 6 : 0), Y0 - 22], [232, Y0 - 22]], 2));
  if (spijlen) for (let x = x0 + 22; x < 232; x += 18) el.push(lijn([[x, YH + 6], [x, Y0 - 22]], 1.4));
  return el.join('');
}
function eindSchets(id, c) {
  const R = Math.max(14, Math.min(40, (c.R ?? 140) / 4.5)), U = Math.min(50, (c.uitloop ?? 0) / 8), el = [];
  const hrMaat = c.uitloop ? maat([XP - U, YH - 16], [XP, YH - 16], `${c.uitloop}`) : '';
  if (id === 'paal' || id.startsWith('paal-')) {
    const kap = id !== 'paal';
    el.push(balustrade(XP, { kap }));
    if (kap) {
      el.push(band([[XP + 6, YH], [232, YH]], 10));
      if (id === 'paal-vlak') el.push(rechth(XP - 8, YH - 25, 16, 3, 0.5));
      if (id === 'paal-bol') el.push(vlak([...boog([XP, YH - 22], 8, 180, 360, 10)], 0.5));
      if (id === 'paal-schuin') el.push(vlak([[XP - 8, YH - 18], [XP + 8, YH - 28], [XP + 8, YH - 25], [XP - 8, YH - 15]], 0.5));
      el.push(maat([XP - 30, YH - 5], [XP - 30, YH - 22], '40', 1));
    } else {
      el.push(band([[XP - 6 - U, YH], [232, YH]], 10), lijn([[XP - 6 - U, YH - 5], [XP - 6 - U, YH + 5]], 3), hrMaat);
      el.push(maat([34, Y0], [34, YH - 5], `H ${c.H ?? 1100}`, 1));
    }
  } else if (id === 'muur-plaat' || id === 'muur-flens') {
    el.push(muur(24, 18, 22, Y0 - 18), balustrade(54, { paal: false }));
    if (id === 'muur-plaat') { el.push(rechth(46, YH + 6, 5, Y0 - 26 - YH, 0.4), band([[46, YH], [232, YH]], 10)); for (const y of [YH + 30, Y0 - 40]) el.push(lijn([[30, y], [58, y]], 1.4, ' stroke-dasharray="3 2"')); el.push(tekst(60, YH + 24, 'muurplaat 80x8', { h: 10 }), tekst(60, YH + 36, '+ ankers M10', { h: 10 })); }
    else { el.push(band([[52, YH], [232, YH]], 10), rechth(46, YH - 9, 6, 18, 0.5), rechth(46, Y0 - 30, 6, 16, 0.5)); for (const y of [YH, Y0 - 22]) el.push(lijn([[30, y], [58, y]], 1.4, ' stroke-dasharray="3 2"')); el.push(tekst(60, YH + 24, 'flens 6 + 2 x M10', { h: 10 })); }
  } else if (id === 'terug-muur') {
    // bovenaanzicht: de leuning komt van rechts en draait naar de muur boven
    const y = 120, x = 90, r = c.R ? R : 0;
    el.push(muur(20, 14, 212, 20));
    const pad = rond2([[232, y], [x, y], [x, 40]], r);
    el.push(band(pad, 10), rechth(x - 14, 34, 28, 5, 0.5), lijn([[232, y + 26], [60, y + 26]], 1, ' stroke-dasharray="6 3"'), tekst(150, y + 40, 'loopzone', { h: 10 }));
    el.push(maat([x - 30, 34], [x - 30, y], `${c.terug ?? 120}`, 1), r ? straal([x + r, y - r], [x + r - r * Math.SQRT1_2, y - r + r * Math.SQRT1_2], `R ${c.R}`) : tekst(x - 26, y + 18, 'verstek 45°', { h: 10 }));
  } else if (id === 'terug-paal') {
    el.push(balustrade(XP));
    const xb = XP - 6 - U - R, pad = rond2([[232, YH], [xb, YH], [xb, YH + 2 * R + 8], [XP - 6, YH + 2 * R + 8]], R);
    el.push(band(pad, 10), straal([xb + R, YH + R], [xb + R - R * Math.SQRT1_2, YH + R - R * Math.SQRT1_2], `R ${c.R ?? 140}`), hrMaat);
  } else if (id === 'krul') {
    el.push(balustrade(XP));
    const M = [XP - 6 - U - 18, YH + 26], pts = [];
    for (let j = 0; j <= 40; j++) { const fi = (1.75 * Math.PI * j) / 40, r = 26 * (1 - (0.5 * fi) / (1.75 * Math.PI)); pts.push([M[0] - r * Math.sin(fi), M[1] - r * Math.cos(fi)]); }
    el.push(band([[232, YH], [XP - 6 - U - 18, YH], ...pts.slice(1)], 9), maat([M[0] - 26, YH + 58], [M[0] + 26, YH + 58], `Ø ${(c.R ?? 100) * 2}`, 1), hrMaat);
  } else if (id === 'rond') {
    el.push(balustrade(XP));
    const xb = XP - 6 - U - R, pad = rond2([[232, YH], [xb, YH], [xb, YH + R + 12]], R);
    el.push(band(pad, 10), lijn([[xb - 5, YH + R + 12], [xb + 5, YH + R + 12]], 3), straal([xb + R, YH + R], [xb + R - R * Math.SQRT1_2, YH + R - R * Math.SQRT1_2], `R ${c.R ?? 140}`), hrMaat);
  }
  return el.join('');
}

// ---------------------------------------------------------------- de hoek (bovenaanzicht)
function hoekSchets(id, c) {
  const el = [], buiten = c.zijde === 'balkon', R = id === 'gebogen' ? Math.max(16, Math.min(60, (c.R ?? 300) / 6)) : 0, x = 150, y = 46;
  // de val-kant gearceerd: binnenhoek = de vide binnen de hoek (rechtsonder), buitenhoek = buiten (linksboven is het terras)
  el.push(muurVlak(buiten ? [[x + 12, 8], [232, 8], [232, 172], [x + 12, 172]] : [[x - 12, y + 12], [x - 12, 172], [10, 172], [10, y + 12]]));
  el.push(tekst(buiten ? 200 : 60, buiten ? 100 : 140, buiten ? 'val-kant' : 'vide', { h: 10, anker: 'middle' }));
  const pad = rond2([[10, y], [x, y], [x, 172]], R);
  el.push(band(pad, 9));
  if (R) { el.push(straal([x - R, y + R], [x - R + R * Math.SQRT1_2, y + R - R * Math.SQRT1_2], `R ${c.R}`)); for (const p of [[x - R, y], [x, y + R]]) el.push(rechth(p[0] - 5, p[1] - 5, 10, 10, 0.5, 1.4)); }
  else { el.push(lijn([[x - 9, y - 9], [x + 9, y + 9]], 1.4), rechth(x - 5, y - 5, 10, 10, 0.5, 1.4), tekst(x + 12, y - 10, 'verstek 45°', { h: 10 })); }
  return el.join('');
}
const muurVlak = (pts) => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="currentColor" fill-opacity="0.07" stroke="none"/>`;

// ---------------------------------------------------------------- de overgang trap-bordes (zijaanzicht)
function overgangSchets(id, c) {
  const el = [], xk = 150, yk = 48, a = Math.atan(0.55), dz = id === 'zwanenhals' ? 22 : 0, R = id === 'boog' ? 34 : 14, Hp = 64;
  const neus = (x) => yk + Hp + (xk - x) * Math.tan(a);
  for (let x0 = xk - 22; x0 > 24; x0 -= 22) el.push(lijn([[x0, neus(x0) + 12], [x0, neus(x0)], [x0 + 22, neus(x0)], [x0 + 22, neus(x0) - 12]], 1));
  el.push(lijn([[xk, yk + Hp], [232, yk + Hp]], 1));
  const trap = (x) => yk + dz + (xk - x) * Math.tan(a);
  if (id === 'knik') el.push(band([[30, trap(30)], [xk, yk], [232, yk]], 9), lijn([[xk - 6, yk - 9], [xk + 6, yk + 9]], 1.2), tekst(xk + 6, yk - 12, 'verstek', { h: 10 }));
  else if (id === 'boog') { el.push(band(rond2([[30, trap(30)], [xk, yk], [232, yk]], R), 9)); const T = R * Math.tan(a / 2); el.push(straal([xk + T, yk + R], [xk + T - R * 0.5, yk + R - R * 0.866], `R ${c.R ?? 140}`)); }
  else {
    const xv = xk - 4;
    el.push(band(rond2([[30, trap(30)], [xv, trap(xv)], [xv, yk], [232, yk]], R), 9), maat([205, yk + 4], [205, yk + Hp], `H ${c.H ?? 1100}`, 1), maat([60, trap(60) + 4], [60, neus(60)], `${c.Htrap ?? 900}`, 1));
  }
  el.push(rechth(xk - 12, yk + 6 + dz, 8, Hp - 6 - dz, 0.16, 1.6));
  return el.join('');
}

// ---------------------------------------------------------------- het leuningprofiel (doorsnede, 1:1 ongeveer x 2)
function leuningSchets(id) {
  const el = [], cx = 120, cy = 86, s = 2.2;
  const rond = (D, t, inox = false) => { const ym = inox ? cy - (D / 2) * s - 14 : cy + (D / 2) * s + 18; el.push(`<circle cx="${cx}" cy="${cy}" r="${f((D / 2) * s)}" fill="currentColor" fill-opacity="${inox ? 0.08 : 0.16}" stroke-width="2"/>`, `<circle cx="${cx}" cy="${cy}" r="${f((D / 2 - t) * s)}" fill="var(--schets-vul, #fff)" stroke-width="1"/>`); el.push(maat([cx - (D / 2) * s, ym], [cx + (D / 2) * s, ym], `Ø ${gw(D)}`, inox ? -1 : 1)); };
  if (id === 'plat') { el.push(rechth(cx - 25 * s, cy - 4 * s, 50 * s, 8 * s, 0.3)); el.push(maat([cx - 25 * s, cy + 30], [cx + 25 * s, cy + 30], '50', 1), maat([cx + 25 * s + 14, cy - 4 * s], [cx + 25 * s + 14, cy + 4 * s], '8', -1)); }
  else if (id === 'rond') rond(42.4, 2.6);
  else if (id === 'rond48') rond(48.3, 2.6);
  else if (id === 'inox') { rond(42.4, 2, true); el.push(rechth(cx - 4 * s, cy + 21.2 * s, 8 * s, 22, 0.3, 1.4), rechth(cx - 18, cy + 21.2 * s + 22, 36, 12, 0.16, 1.4), tekst(cx + 26, cy + 21.2 * s + 18, 'drager', { h: 10 })); }
  else if (id === 'koker') { el.push(rechth(cx - 25 * s, cy - 15 * s, 50 * s, 30 * s, 0.16), rechth(cx - 22 * s, cy - 12 * s, 44 * s, 24 * s, 0, 1)); el.push(maat([cx - 25 * s, cy + 15 * s + 16], [cx + 25 * s, cy + 15 * s + 16], '50', 1), maat([cx + 25 * s + 14, cy - 15 * s], [cx + 25 * s + 14, cy + 15 * s], '30', -1)); }
  else if (id === 'hout') { el.push(`<rect x="${f(cx - 35 * s * 0.85)}" y="${f(cy - 20)}" width="${f(70 * s * 0.85)}" height="${f(27 * s * 0.85)}" rx="8" fill="currentColor" fill-opacity="0.32" stroke-width="2"/>`, rechth(cx - 20 * s * 0.85, cy - 20 + 27 * s * 0.85, 40 * s * 0.85, 8 * s * 0.85, 0.5)); el.push(maat([cx - 35 * s * 0.85, cy - 32], [cx + 35 * s * 0.85, cy - 32], 'eik 70 x 27', -1), tekst(cx + 40, cy + 54, 'zadel 40x8', { h: 10 })); }
  else { el.push(rechth(cx - 9, 24, 18, 140, 0.1, 1.6), lijn([[cx - 4, 24], [cx - 4, 164]], 0.8), tekst(cx + 18, 40, 'glas zonder leuning', { h: 10 })); }
  return el.join('');
}

const CACHE = new Map();
/**
 * de schets van een optie als SVG-tekst. wat = 'einde' | 'hoek' | 'overgang' | 'leuning'; c = de maten die de optie in
 * deze configuratie krijgt: { R, uitloop, H, Htrap, zijde, terug }
 */
export function schets(wat, id, c = {}) {
  const sleutel = `${wat}|${id}|${JSON.stringify(c)}`;
  if (CACHE.has(sleutel)) return CACHE.get(sleutel);
  const inhoud = wat === 'einde' ? eindSchets(id, c) : wat === 'hoek' ? hoekSchets(id, c) : wat === 'overgang' ? overgangSchets(id, c) : leuningSchets(id);
  const s = VB(inhoud, `${wat} ${id}`);
  CACHE.set(sleutel, s);
  return s;
}
/** de maten die een optie in de huidige configuratie krijgt (voor de schets) */
export function schetsMaten(wat, id, k, extra = {}) {
  return { H: k.H, Htrap: k.Htrap, uitloop: wat === 'einde' ? extra.uitloop ?? 0 : undefined, R: extra.R, zijde: extra.zijde, terug: extra.terug };
}
