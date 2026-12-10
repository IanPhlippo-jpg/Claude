/// Opbouw van de gaatjesprint -U1 (versie 8.0: 50 x 60 mm, raster 2,54) in het vak achter de ventilator: waar elk onderdeel
// staat (vooraanzicht, onderdeelzijde), welke gaatjes het gebruikt en de draadbruggen aan de soldeerzijde per net. Een
// voorstel dat de netlijst van het aansluitschema volgt; maak-schema.mjs tekent er het opstellingsplan van en controleert
// dat geen twee onderdelen hetzelfde gaatje gebruiken en dat elk net verbonden is.
// Raster: kolom i = 0..18 (x = 2,22 + 2,54 i), rij j = 0..22 (z = 1,86 + 2,54 j), gezien van voren met de bovenkant van het
// vak boven; de 4 hoekgaten Ø2 (M2,5) zijn geen rastergaten.
// 8.0: 48 V. De twee regelaars (Pololu D42V55F5 en D42V55F24, 25,4 x 25,4) staan rechtop op een haakse header (één rij
// pennen op de print); -Q4 (schakelaar in de linkerwand) trekt hun EN laag: het schakelt geen vermogen.
export const PRINT = { b: 50, h: 60, x0: 2.22, z0: 1.86, steek: 2.54, ni: 19, nj: 23, hoekgaten: [[3, 3], [47, 3], [3, 57], [47, 57]] };
export const gx = (i) => PRINT.x0 + PRINT.steek * i;
export const gz = (j) => PRINT.z0 + PRINT.steek * j;

/** onderdelen: aanduiding, omschrijving, omtrek [i0, j0, i1, j1] in rastercellen (inclusief), pennen { naam: [i, j] } */
export const ONDERDELEN = [
  { code: '-T3', naam: 'D42V55F5 (rechtop)', omtrek: [1, 1, 10, 1], pennen: { VIN: [2, 1], GND: [3, 1], VOUT: [4, 1], EN: [5, 1] }, noot: 'haakse header; pinvolgorde op het bordje nakijken' },
  { code: '-C2', naam: '47 µF 100 V', rond: 5, omtrek: [11, 0, 15, 4], pennen: { '+': [12, 2], '-': [14, 2] } },
  { code: '-T4', naam: 'D42V55F24', omtrek: [16, 2, 17, 11], pennen: { VIN: [16, 3], GND: [16, 4], VOUT: [16, 5], EN: [16, 6] }, noot: 'haakse header; pinvolgorde op het bordje nakijken' },
  { code: '-B1', naam: 'SDP810', omtrek: [0, 4, 5, 13], pennen: { VDD: [1, 13], GND: [2, 13], SDA: [3, 13], SCL: [4, 13] }, noot: 'poorten naar boven; aansluitingen volgens het datablad' },
  { code: '-K1', naam: 'ESP32-C3 SuperMini', omtrek: [7, 5, 14, 11], pennen: {
    '5V': [7, 5], GND: [8, 5], '3V3': [9, 5], GPIO4: [10, 5], GPIO3: [11, 5], GPIO5: [7, 11], GPIO6: [8, 11], GPIO7: [9, 11], GPIO10: [12, 11] },
    noot: 'USB-C naar rechts; alleen de gebruikte pinnen getekend: nakijken op de opdruk' },
  { code: '-F1', naam: 'T 3,15 A', omtrek: [15, 12, 17, 13], pennen: { 1: [17, 13], 2: [15, 13] } },
  { code: '-X1', naam: '', noot: 'klem 48 V; -R13 eronder op de pennen', omtrek: [16, 15, 18, 19], pennen: { 1: [17, 16], 2: [17, 18] } },
  { code: '-K2', naam: '74AHCT125N', omtrek: [7, 13, 13, 16], pennen: {
    14: [7, 13], 13: [8, 13], 12: [9, 13], 10: [11, 13], 9: [12, 13], 1: [7, 16], 2: [8, 16], 3: [9, 16], 4: [10, 16], 5: [11, 16], 7: [13, 16] },
    noot: 'DIP-14, pen 1 linksonder; ongebruikte poorten: ingang aan M, OE aan 5 V' },
  { code: '-C4', naam: '100 nF', omtrek: [6, 14, 6, 15], pennen: { 1: [6, 14], 2: [6, 15] }, staand: true },
  { code: '-R18', naam: '330 Ω', omtrek: [14, 15, 14, 16], pennen: { 1: [14, 16], 2: [14, 15] }, staand: true },
  { code: '-R2', naam: '10 kΩ', omtrek: [0, 15, 0, 16], pennen: { 1: [0, 15], 2: [0, 16] }, staand: true },
  { code: '-R3', naam: '10 kΩ', omtrek: [1, 15, 1, 16], pennen: { 1: [1, 15], 2: [1, 16] }, staand: true },
  { code: '-R7', naam: '4,7 kΩ', omtrek: [2, 15, 2, 16], pennen: { 1: [2, 15], 2: [2, 16] }, staand: true },
  { code: '-R8', naam: '4,7 kΩ', omtrek: [3, 15, 3, 16], pennen: { 1: [3, 15], 2: [3, 16] }, staand: true },
  { code: '-R9', naam: '56 kΩ', omtrek: [4, 15, 4, 16], pennen: { 1: [4, 15], 2: [4, 16] }, staand: true },
  { code: '-R10', naam: '56 kΩ', omtrek: [5, 15, 5, 16], pennen: { 1: [5, 15], 2: [5, 16] }, staand: true },
  { code: '-Q1', naam: 'BC546', omtrek: [2, 18, 4, 18], pennen: { C: [2, 18], B: [3, 18], E: [4, 18] } },
  { code: '-R1', naam: '1 kΩ', omtrek: [2, 19, 3, 19], pennen: { 1: [3, 19], 2: [2, 19] } },
  { code: '-R11', naam: '10 kΩ', omtrek: [5, 18, 5, 19], pennen: { 1: [5, 18], 2: [5, 19] }, staand: true },
  { code: '-Q3', naam: 'BC546', omtrek: [6, 18, 8, 18], pennen: { C: [6, 18], B: [7, 18], E: [8, 18] } },
  { code: '-R6', naam: '1 kΩ', omtrek: [6, 19, 7, 19], pennen: { 1: [7, 19], 2: [6, 19] } },
  { code: '-Q2', naam: 'IRF5210', omtrek: [9, 18, 11, 18], pennen: { G: [9, 18], D: [10, 18], S: [11, 18] }, noot: 'staand, de metalen rug naar achter' },
  { code: '-R5', naam: '33 kΩ', omtrek: [8, 20, 9, 20], pennen: { 1: [9, 20], 2: [8, 20] } },
  { code: '-R4', naam: '10 kΩ', omtrek: [10, 20, 11, 20], pennen: { 1: [11, 20], 2: [10, 20] } },
  { code: '-R17', naam: 'BZX79-C15', omtrek: [12, 18, 12, 19], pennen: { K: [12, 18], A: [12, 19] }, staand: true },
  { code: '-R16', naam: 'BAT85', omtrek: [13, 19, 13, 20], pennen: { A: [13, 19], K: [13, 20] }, staand: true },
  { code: '-C3', naam: '2,2 nF', omtrek: [14, 19, 14, 20], pennen: { 2: [14, 19], 1: [14, 20] }, staand: true },
  { code: '-R15', naam: 'BAT85', omtrek: [15, 19, 15, 20], pennen: { K: [15, 19], A: [15, 20] }, staand: true },
  { code: '-R14', naam: '4,7 kΩ', omtrek: [15, 21, 16, 21], pennen: { 1: [15, 21], 2: [16, 21] }, stil: true },
];
// draden van de print naar buiten (soldeerogen aan de rand): -Q4 (schakelaar, linkerwand), -X8 (USB-C, linkerwand),
// -X12 (tussenstekker van de ventilator), -X13 (ledstrip). 48 V en M 0,5 mm², de rest 0,25 mm²
export const DRADEN = [
  { code: '-Q4:1', cel: [0, 2], net: 'EN', draad: '0,25 mm²' }, { code: '-Q4:2', cel: [0, 3], net: 'M', draad: '0,25 mm²' },
  { code: '-X8:VBUS', cel: [0, 18], net: 'L5', draad: '0,25 mm²' }, { code: '-X8:CC1', cel: [0, 19], net: 'CC1', draad: '0,25 mm²' },
  { code: '-X8:CC2', cel: [0, 20], net: 'CC2', draad: '0,25 mm²' }, { code: '-X8:GND', cel: [1, 20], net: 'M', draad: '0,25 mm²' },
  { code: '-X12:4', cel: [4, 22], net: 'PWM', draad: '0,25 mm²' }, { code: '-X12:1', cel: [10, 22], net: 'FAN+', draad: '0,5 mm²' },
  { code: '-X12:3', cel: [12, 22], net: 'M', draad: '0,5 mm²' }, { code: '-X12:2', cel: [14, 22], net: 'TACHO', draad: '0,25 mm²' },
  { code: '-X13:1', cel: [18, 3], net: 'L24', draad: '0,5 mm²' }, { code: '-X13:3', cel: [18, 5], net: 'M', draad: '0,5 mm²' },
  { code: '-X13:2', cel: [18, 9], net: 'LED', draad: '0,25 mm²' },
];
/** de netlijst (zoals het aansluitschema): net -> pennen 'code.pen' */
export const NETTEN = {
  'X1+': ['-X1.1', '-F1.1'],
  'L+': ['-F1.2', '-C2.+', '-T3.VIN', '-T4.VIN', '-Q2.S', '-R4.1', '-R17.K'],
  M: ['-X1.2', '-C2.-', '-T3.GND', '-T4.GND', '-K1.GND', '-B1.GND', '-Q1.E', '-Q3.E', '-R11.2', '-C3.2', '-R16.A', '-K2.1', '-K2.5', '-K2.7',
    '-K2.9', '-K2.12', '-C4.2', '-Q4:2', '-X8:GND', '-X12:3', '-X13:3'],
  EN: ['-T3.EN', '-T4.EN', '-Q4:1'],
  L5: ['-T3.VOUT', '-R9.1', '-R10.1', '-X8:VBUS', '-K2.14', '-K2.4', '-K2.10', '-K2.13', '-C4.1'],
  '5V K1': ['-K1.5V'], // via -R12 op de soldeerzijde (OP_PENNEN)
  L3: ['-K1.3V3', '-R2.1', '-R3.1', '-R7.1', '-R8.1', '-B1.VDD', '-R15.K'],
  L24: ['-T4.VOUT', '-X13:1'],
  PWM_GPIO: ['-K1.GPIO3', '-R1.1'],
  Q1B: ['-R1.2', '-Q1.B', '-R2.2'],
  PWM: ['-Q1.C', '-X12:4'],
  GPIO4: ['-K1.GPIO4', '-R15.A', '-C3.1', '-R16.K', '-R14.1'],
  TACHO: ['-R14.2', '-R3.2', '-X12:2'],
  GPIO7: ['-K1.GPIO7', '-R6.1'],
  Q3B: ['-R6.2', '-Q3.B', '-R11.1'],
  Q3C: ['-Q3.C', '-R5.2'],
  GATE: ['-R5.1', '-R4.2', '-Q2.G', '-R17.A'],
  'FAN+': ['-Q2.D', '-X12:1'],
  SDA: ['-K1.GPIO5', '-R7.2', '-B1.SDA'],
  SCL: ['-K1.GPIO6', '-R8.2', '-B1.SCL'],
  CC1: ['-R9.2', '-X8:CC1'],
  CC2: ['-R10.2', '-X8:CC2'],
  DATA3: ['-K1.GPIO10', '-K2.2'],
  DATA5: ['-K2.3', '-R18.1'],
  LED: ['-R18.2', '-X13:2'],
};
/** vaste draadbruggen (rastercellen, van pen tot pen) waar de print vol zit; de rest legt maak-schema.mjs zelf */
export const VAST = {};
/** diodes aan de soldeerzijde, met de poten op twee pennen gesoldeerd (geen eigen gaatjes): -R13 (SB5100) over -X1
 *  (DO-201AD past niet in het raster) en -R12 (1N5819) van -T3.VOUT naar -K1.5V. ring = de pen aan de kant van de kathode */
export const OP_PENNEN = [
  { code: '-R13', naam: 'SB5100', van: '-X1.1', naar: '-X1.2', ring: '-X1.1' },
  { code: '-R12', naam: '1N5819', van: '-T3.VOUT', naar: '-K1.5V', ring: '-K1.5V', label: [1.6, -1.5, 'start'] },
];
export const KLEUR = { 'L+': '#c62828', 'X1+': '#c62828', L24: '#c62828', 'FAN+': '#c62828', M: '#1565c0', L5: '#ef6c00', '5V K1': '#ef6c00', L3: '#8d6e63' };

/** de cel van een pen 'code.pen' of van een draad 'code:pen' */
export function cel(ref) {
  const d = DRADEN.find((x) => x.code === ref);
  if (d) return d.op ? cel(d.op) : d.cel;
  const [code, pen] = [ref.slice(0, ref.indexOf('.')), ref.slice(ref.indexOf('.') + 1)];
  const o = ONDERDELEN.find((x) => x.code === code);
  if (!o || !o.pennen[pen]) throw new Error(`onbekende pen ${ref}`);
  return o.pennen[pen];
}

/** controle: geen gaatje twee keer, elke pen in precies één net, alle pennen binnen het raster */
export function controleer() {
  const bezet = new Map();
  const zet = (c, wie) => {
    const k = c.join(',');
    if (c[0] < 0 || c[0] >= PRINT.ni || c[1] < 0 || c[1] >= PRINT.nj) throw new Error(`${wie} buiten het raster`);
    if (bezet.has(k)) throw new Error(`gaatje ${k} dubbel: ${bezet.get(k)} en ${wie}`);
    bezet.set(k, wie);
  };
  for (const o of ONDERDELEN) for (const [p, c] of Object.entries(o.pennen)) zet(c, `${o.code}.${p}`);
  for (const d of DRADEN) if (!d.op) zet(d.cel, d.code);
  // geen gaatje te dicht bij een hoekgat (de kop van de M2,5: Ø4,5 plus marge)
  for (const [k, wie] of bezet) {
    const [i, j] = k.split(',').map(Number);
    for (const [hx, hz] of PRINT.hoekgaten) if (Math.hypot(gx(i) - hx, gz(j) - hz) < 2.8) throw new Error(`${wie} te dicht bij het hoekgat`);
  }
  // omtrekken overlappen niet (behalve de rand van een rond onderdeel)
  const vlak = new Map();
  for (const o of ONDERDELEN) {
    const [i0, j0, i1, j1] = o.omtrek;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = `${i},${j}`;
      if (vlak.has(k)) throw new Error(`${o.code} overlapt ${vlak.get(k)} in ${k}`);
      vlak.set(k, o.code);
    }
  }
  for (const d of DRADEN) if (!d.op && vlak.has(d.cel.join(','))) throw new Error(`${d.code} ligt onder ${vlak.get(d.cel.join(','))}`);
  const inNet = new Map();
  for (const [n, refs] of Object.entries(NETTEN)) for (const r of refs) {
    cel(r);
    if (inNet.has(r)) throw new Error(`${r} in twee netten`);
    inNet.set(r, n);
  }
  const alle = [...ONDERDELEN.flatMap((o) => Object.keys(o.pennen).map((p) => `${o.code}.${p}`)), ...DRADEN.map((d) => d.code)];
  const los = alle.filter((r) => !inNet.has(r));
  if (los.length) throw new Error(`niet verbonden: ${los.join(', ')}`);
  return { gaatjes: bezet.size, netten: Object.keys(NETTEN).length };
}
