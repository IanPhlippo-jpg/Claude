// De vleugel in 3D uit deuren.ontwerp(): koker 40x40 in verstek, glasaanslag plat 20x10, kit, één ruit 44.2, kit,
// achterkader koker 20x10x1,5, greep Ø25 x 800 voor en achter, en de roeden als platstaal op het glas (voor en achter).
// Lokaal in mm: x naar rechts (0 = scharnierkant), y omhoog (0 = onderkant vleugel), z = -diepte (voorkant z = 0).
import * as THREE from 'three';
import { ontwerp, ZONDER_KOZIJN, OPBOUW_IAN, MATEN, STIJLEN, lagenIan } from './deuren.js';

// Ian (2026-12-10): alle stijlen zonder kozijn, taats in de opening (spleten 5 / 5 / 6 / 11).
// 2026-12-11 (Ian: meer soorten): elke stijl met één rechthoekige vleugel, zonder zijlicht of vast bovenlicht (66).
export const KIEZER_STIJLEN = STIJLEN.filter((s) => s.vleugels === 1 && !s.zijlicht && !s.bovenlicht && s.vorm !== 'volleBoog');
/** groepen in de volgorde van de bibliotheek */
export const GROEPEN = [...new Set(KIEZER_STIJLEN.map((s) => s.groep))];
/** code zoals in de bibliotheek en de schema's: TD-01 .. TD-100 (plaats in STIJLEN) */
export const codeVan = (id) => `TD-${String(STIJLEN.findIndex((s) => s.id === id) + 1).padStart(2, '0')}`;
for (const s of KIEZER_STIJLEN) if (!ZONDER_KOZIJN.stijlen.includes(s.id)) ZONDER_KOZIJN.stijlen.push(s.id);

/** roeden: platstaal op één doorlopende ruit, voor en achter gelijmd. AANNAME: 20 x 5 (zicht x dikte) */
export const ROEDE = { b: 20, t: 5 };
const K = 40; // koker 40x40
const L = lagenIan(8.8, K); // a0 3,6 a1 13,6 g0 15,6 g1 24,4 k0 26,4 k1 36,4
const A = OPBOUW_IAN;
const DL = K + A.aanslag.b; // daglicht: 60 uit de rand van de vleugel

export function maakOntwerp(id, B, H) {
  return ontwerp(id, B, H, { systeem: 'koker', scharnier: 'slim' });
}

const vorm = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
const rh = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** extrusie van z = -d1 tot z = -d0 (diepte d0..d1 vanaf de voorkant), met een kleine afronding b */
function extr(shape, d0, d1, b = 0) {
  const depth = d1 - d0 - 2 * b;
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 48 });
  g.translate(0, 0, -d1 + b);
  return g;
}
function ring(x0, y0, x1, y1, zicht, d0, d1, b = 0) {
  const s = vorm(rh(x0, y0, x1, y1));
  s.holes.push(new THREE.Path(rh(x0 + zicht, y0 + zicht, x1 - zicht, y1 - zicht).reverse().map(([x, y]) => new THREE.Vector2(x, y))));
  return extr(s, d0, d1, b);
}

/** de roeden (hartlijnen uit het ontwerp) als vlakke vormen in het daglicht, met de breedte ROEDE.b */
function roedeVormen(v) {
  const wG = 30; // de roede van het ontwerp (koker): de vakken eindigen op w/2 = 15 van een hartlijn
  const ext = (wG - ROEDE.b) / 2; // onze roede is smaller: uiteinden die op een andere roede stoten 5 langer
  const x0 = DL, x1 = v.B - DL, y0 = DL, y1 = v.H - DL, w = ROEDE.b / 2, uit = [];
  for (const d of v.delen) {
    if (d.soort === 'roede' && d.a) {
      const staand = Math.abs(d.a[0] - d.b[0]) < 1e-6;
      let [a, b] = staand ? [d.a[1], d.b[1]] : [d.a[0], d.b[0]];
      if (a > b) [a, b] = [b, a];
      const [lo, hi] = staand ? [y0, y1] : [x0, x1];
      a = a <= lo - DL + K + 1 ? lo : a - ext; // aan het kader: tot het daglicht; anders tegen de dwarsroede
      b = b >= hi + DL - K - 1 ? hi : b + ext;
      a = Math.max(lo, a); b = Math.min(hi, b);
      if (b - a < 1) continue;
      const c = staand ? d.a[0] : d.a[1];
      uit.push(vorm(staand ? rh(c - w, a, c + w, b) : rh(a, c - w, b, c + w)));
    } else if (d.soort === 'boog') {
      const s = new THREE.Shape(), g0 = (d.g0 * Math.PI) / 180, g1 = (d.g1 * Math.PI) / 180;
      s.absarc(d.c[0], d.c[1], d.r + w, g0, g1, false);
      s.absarc(d.c[0], d.c[1], d.r - w, g1, g0, true);
      uit.push(s);
    }
  }
  return uit;
}

/** de panelen (rechthoeken uit het ontwerp) tot tegen onze smallere roeden (5 langer per zijde) en binnen het daglicht */
function paneelRh(v) {
  const ext = (30 - ROEDE.b) / 2;
  return (v.panelen ?? []).map((p) => {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    return [Math.max(DL, Math.min(...xs) - ext), Math.max(DL, Math.min(...ys) - ext), Math.min(v.B - DL, Math.max(...xs) + ext), Math.min(v.H - DL, Math.max(...ys) + ext)];
  }).filter(([a, b, c, d]) => c - a > 1 && d - b > 1);
}
const paneelVormen = (v) => paneelRh(v).map(([a, b, c, d]) => vorm(rh(a, b, c, d)));

/**
 * bouwt de vleugel; mats = { coat, kit, glas }. Geeft { groep (in mm), vleugel: v, ms } terug. De groep heeft zijn
 * oorsprong op de taatsas (100 uit de scharnierkant, midden van de diepte), schaal 0,001 -> meter.
 */
export function bouwVleugel(o, mats) {
  const v = o.vleugels[0], VB = v.B, VH = v.H;
  const G = new THREE.Group();
  const add = (geo, m, schaduw = true) => { const me = new THREE.Mesh(geo, m); me.castShadow = schaduw; me.receiveShadow = true; G.add(me); return me; };
  // koker 40x40 (scherp, in verstek: één ring), afronding 0,6 zoals de render
  add(ring(0, 0, VB, VH, K, 0, K, 0.6), mats.coat);
  // glasaanslag plat 20x10 op 3,6 van de voorkant
  add(ring(K, K, VB - K, VH - K, A.aanslag.b, L.a0, L.a1, 0.4), mats.coat);
  // ruit: 3 mm speling tot de koker; kit 2 voor en achter, 17 breed (tot net onder de aanslag)
  const gs = A.glasSpeling, gx0 = K + gs, gx1 = VB - K - gs, gy0 = K + gs, gy1 = VH - K - gs;
  add(ring(gx0, gy0, gx1, gy1, A.aanslag.b - gs, L.a1, L.g0), mats.kit, false);
  add(ring(gx0, gy0, gx1, gy1, A.aanslag.b - gs, L.g1, L.k0), mats.kit, false);
  const ruit = add(extr(vorm(rh(gx0, gy0, gx1, gy1)), L.g0, L.g1, 0.6), mats.glas, false);
  ruit.renderOrder = 1;
  // achterkader koker 20x10x1,5: 1 speling per zijde in de koker
  const sp = A.achterkader.speling;
  add(ring(K + sp, K + sp, VB - K - sp, VH - K - sp, A.achterkader.b, L.k0, L.k1, 0.4), mats.coat);
  // roeden: platstaal 20x5 op het glas, voor (tegen g0) en achter (tegen g1)
  for (const s of roedeVormen(v)) {
    add(extr(s, L.g0 - ROEDE.t, L.g0, 0.3), mats.coat);
    add(extr(s, L.g1, L.g1 + ROEDE.t, 0.3), mats.coat);
  }
  // stalen paneel (plaat 3 mm): voor en achter tegen het glas, tot tegen de roeden en het daglicht
  for (const r of paneelVormen(v)) {
    add(extr(r, L.g0 - 3, L.g0, 0.3), mats.coat);
    add(extr(r, L.g1, L.g1 + 3, 0.3), mats.coat);
  }
  // greep Ø25 x 800 voor en achter, hart 20 uit de sluitkant, hart op 1050 boven de vloer; 2 houders Ø20 x 40
  const Gr = MATEN.greep, gxh = VB - Gr.afstand, gyh = Gr.hoogte - v.y, r = Gr.d / 2;
  const cil = new THREE.CylinderGeometry(r, r, Gr.lengte, 48, 1);
  const houder = new THREE.CylinderGeometry(10, 10, Gr.voet, 32, 1).rotateX(Math.PI / 2);
  for (const [zg, zh] of [[Gr.voet + r, Gr.voet / 2], [-(K + Gr.voet + r), -(K + Gr.voet / 2)]]) {
    const c = add(cil, mats.coat); c.position.set(gxh, gyh, zg);
    for (const dy of [-300, 300]) { const h = add(houder, mats.coat); h.position.set(gxh, gyh + dy, zh); }
  }
  G.position.set(-MATEN.taats, 0, K / 2); // de taatsas: 100 uit de scharnierkant, midden van de diepte
  const draai = new THREE.Group(); draai.add(G);
  draai.scale.setScalar(0.001);
  return { groep: draai, vleugel: v };
}

/** taatsplaten van de FritsJurgens System One Slim (in mm, om de as): vloerplaat 80x40x9, lateiplaat 70x40 (3 zichtbaar) */
export function bouwPlaten(o, mats) {
  const G = new THREE.Group();
  const vp = new THREE.Mesh(new THREE.BoxGeometry(80, 9, 40), mats.coat); vp.position.set(0, 4.5, 0); vp.castShadow = vp.receiveShadow = true; G.add(vp);
  const lp = new THREE.Mesh(new THREE.BoxGeometry(70, 3, 40), mats.coat); lp.position.set(0, o.H - 1.5, 0); lp.receiveShadow = true; G.add(lp);
  G.scale.setScalar(0.001);
  return G;
}

/** kleine tekening (SVG) van de vleugel voor de stijltegels */
export function svgStijl(id, B, H, hoogte = 96) {
  const o = maakOntwerp(id, B, H), v = o.vleugels[0], s = hoogte / v.H, W = v.B * s;
  const y = (q) => (v.H - q) * s, x = (q) => q * s;
  let p = `<rect x="${x(0) + 0.75}" y="${0.75}" width="${W - 1.5}" height="${hoogte - 1.5}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
  p += `<rect x="${x(DL)}" y="${y(v.H - DL)}" width="${x(v.B - 2 * DL)}" height="${(v.H - 2 * DL) * s}" fill="currentColor" fill-opacity=".07" stroke="currentColor" stroke-width=".6"/>`;
  for (const d of v.delen) {
    if (d.soort === 'roede' && d.a) {
      const st = Math.abs(d.a[0] - d.b[0]) < 1e-6, a = st ? [d.a[0], Math.max(DL, d.a[1])] : [Math.max(DL, d.a[0]), d.a[1]], b = st ? [d.b[0], Math.min(v.H - DL, d.b[1])] : [Math.min(v.B - DL, d.b[0]), d.b[1]];
      p += `<line x1="${x(a[0])}" y1="${y(a[1])}" x2="${x(b[0])}" y2="${y(b[1])}" stroke="currentColor" stroke-width="1.1"/>`;
    } else if (d.soort === 'boog') {
      const a0 = [d.c[0] + d.r * Math.cos((d.g0 * Math.PI) / 180), d.c[1] + d.r * Math.sin((d.g0 * Math.PI) / 180)], a1 = [d.c[0] + d.r * Math.cos((d.g1 * Math.PI) / 180), d.c[1] + d.r * Math.sin((d.g1 * Math.PI) / 180)];
      p += `<path d="M${x(a0[0])} ${y(a0[1])} A${d.r * s} ${d.r * s} 0 0 0 ${x(a1[0])} ${y(a1[1])}" fill="none" stroke="currentColor" stroke-width="1.1"/>`;
    }
  }
  for (const [a, b, c, d] of paneelRh(v)) p += `<rect x="${x(a)}" y="${y(d)}" width="${(c - a) * s}" height="${(d - b) * s}" fill="currentColor" fill-opacity=".55"/>`;
  p += `<line x1="${x(v.B - 20)}" y1="${y(1450 - 11)}" x2="${x(v.B - 20)}" y2="${y(650 - 11)}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 ${W.toFixed(1)} ${hoogte}" width="${W.toFixed(1)}" height="${hoogte}" aria-hidden="true">${p}</svg>`;
}
