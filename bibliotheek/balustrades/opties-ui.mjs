// De tegels met de detailopties in de configurator (browser): Begin en Einde (met "zelfde als begin"), Hoeken (per
// hoek, als er hoeken zijn), Overgang trap-bordes (bij een trap met een bordes) en Leuning. Elke tegel toont het
// 3D-fototje en de lijnschets, de titel en de uitleg; een keuze die niet past is grijs met de reden. Een klik roept
// wijzig({ ... }) en de pagina tekent alles opnieuw (de grote 3D, de prijs, de werkplaats).
import { catalogus, EINDEN, UITLOPEN, HOEKSTRALEN, TRAPHOOGTES, rMin, buigVlak } from './opties-catalogus.mjs';
import { schets } from './opties-schets.mjs';
import { duim3d } from './opties-duim.mjs';
import { tegelSectie } from './opties-tegels.mjs';
import { straalVoor, EINDMAAT } from './details.mjs';

const thema = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && matchMedia?.('(prefers-color-scheme: dark)').matches) ? 'donker' : 'licht'; };
const kies = (lijst, waarde, opties) => `<select data-veld="${lijst}">${opties.map(([v, t]) => `<option value="${v}"${String(v) === String(waarde) ? ' selected' : ''}>${t}</option>`).join('')}</select>`;

/** zet de tegels in 'vak' voor ontwerp o; wijzig(veranderingen) past de keuzes aan en tekent opnieuw */
export function toonOpties(vak, o, wijzig) {
  const k = o.k, C = catalogus(k), th = thema(), Rv = straalVoor(k, o.hrProf, 'verticaal'), uit = [];
  const wortel = vak.getRootNode();
  vak.replaceChildren();
  const kop = document.createElement('h2'); kop.className = 'ot-kop'; kop.textContent = 'Details: begin, einde, hoeken en leuning'; kop.style.cssText = 'margin:20px 0 0;font-size:24px'; vak.appendChild(kop);
  const p = document.createElement('p'); p.style.cssText = 'margin:4px 0 0;color:var(--zacht);font-size:14px'; p.textContent = 'Kies samen met de klant: elke tegel toont het detail in 3D en als schets. Grijs = past niet bij deze balustrade (de reden staat erbij).'; vak.appendChild(p);
  const maten = (wat, id, kant) => {
    if (wat === 'einde') return { H: k.H, uitloop: ['paal', 'krul', 'rond', 'terug-muur', 'terug-paal'].includes(id) ? k[`${kant}Uitloop`] : 0, R: id === 'krul' ? EINDMAAT.krulR.v : id === 'terug-muur' ? straalVoor(k, o.hrProf, 'plan') ?? undefined : Rv ?? undefined, terug: EINDMAAT.terugMuur.v };
    if (wat === 'overgang') return { H: k.H, Htrap: k.Htrap, R: Rv ?? undefined };
    return {};
  };
  // ---- begin en einde
  for (const kant of ['begin', 'eind']) {
    if (kant === 'eind' && k.eindZelfde) continue;
    const opties = C[kant].map((x) => ({ ...x, gekozen: k[kant] === x.id, schets: schets('einde', x.id, maten('einde', x.id, kant)), duim: duim3d('einde', x.id, k, th) }));
    const eig = document.createElement('div');
    const kanUit = ['paal', 'krul', 'rond', 'terug-muur', 'terug-paal'].includes(k[kant]) && k.soort !== 'glasU';
    eig.innerHTML = `${kanUit ? `<label>Leuning doorlopen voorbij de paal ${kies(`${kant}Uitloop`, k[`${kant}Uitloop`], UITLOPEN.map((u) => [u, u ? `${u} mm` : 'niet'])) }</label>` : ''}
      <label>Muur in het verlengde ${kies(`${kant}Wand`, k[`${kant}Wand`], [[-1, 'geen muur'], [0, 'tegen de muur (0 mm)'], [50, 'opening 50 mm'], [100, 'opening 100 mm'], [150, 'opening 150 mm'], [250, 'ruimte 250 mm']])}</label>
      ${kant === 'begin' ? `<label><input type="checkbox" data-veld="eindZelfde"${k.eindZelfde ? ' checked' : ''}> Einde zelfde als begin</label>` : ''}`;
    uit.push(tegelSectie({ naam: kant, titel: kant === 'begin' ? (k.eindZelfde ? 'Begin en einde' : 'Begin') : 'Einde', uitleg: kant === 'begin' ? `Hoe de balustrade ${k.vorm === 'trap' ? 'onderaan de trap' : 'aan het begin'} stopt${k.eindZelfde ? ' (het einde is hetzelfde)' : ''}.` : `Hoe de balustrade ${k.vorm === 'trap' && !(k.L2 > 0) ? 'bovenaan de trap' : 'aan het einde'} stopt.`, opties, extra: eig, onKies: (id) => wijzig({ [kant]: id }) }, wortel));
  }
  // ---- hoeken
  const nHoek = k.vorm === 'hoek' ? 1 : k.vorm === 'u' ? 2 : 0;
  for (let i = 0; i < nHoek; i++) {
    const X = i ? 'B' : 'A', T = `hoek${X}`, Rmin = rMin(o.hrProf, buigVlak(k, 'plan'));
    const opties = C.hoek.map((x) => ({ ...x, gekozen: k[T + 'Type'] === x.id, schets: schets('hoek', x.id, { R: k[T + 'R'], zijde: k[T + 'Zijde'] }), duim: duim3d('hoek', x.id, { ...k, hoekAR: k[T + 'R'], hoekAZijde: k[T + 'Zijde'] }, th) }));
    const zijden = C.zijde.map((x) => ({ ...x, gekozen: k[T + 'Zijde'] === x.id, schets: schets('hoek', k[T + 'Type'], { R: k[T + 'R'], zijde: x.id }), duim: duim3d('zijde', x.id, { ...k, hoekAType: k[T + 'Type'], hoekAR: k[T + 'R'] }, th) }));
    const eig = k[T + 'Type'] === 'gebogen' ? `<label>Straal op de lijn ${kies(T + 'R', k[T + 'R'], [...new Set([...HOEKSTRALEN, k[T + 'R']])].sort((a, b) => a - b).map((r) => [r, `R ${r} mm${Rmin && r < Rmin ? ' (te klein voor dit profiel)' : ''}`]))}</label><span style="color:var(--zacht)">kleinste buigstraal van de leuning: R ${Rmin ?? '-'} mm</span>` : null;
    uit.push(tegelSectie({ naam: `hoek${X}`, titel: `Hoek ${i + 1}: verstek of gebogen`, uitleg: `Hoek ${i + 1} van ${180 - Math.abs(180 - k.hoek)}°.`, opties, extra: eig, onKies: (id) => wijzig({ [T + 'Type']: id }) }, wortel));
    uit.push(tegelSectie({ naam: `zijde${X}`, titel: `Hoek ${i + 1}: binnen- of buitenhoek`, uitleg: 'Aan welke kant ligt de val: binnen de hoek (vide, trapgat) of erbuiten (terras, balkon)?', opties: zijden, onKies: (id) => wijzig({ [T + 'Zijde']: id }) }, wortel));
  }
  // ---- overgang trap-bordes
  if (k.vorm === 'trap' && k.L2 > 0) {
    const opties = C.overgang.map((x) => ({ ...x, gekozen: k.overgang === x.id, schets: schets('overgang', x.id, maten('overgang', x.id)), duim: duim3d('overgang', x.id, k, th) }));
    const eig = k.overgang === 'zwanenhals' ? `<label>Hoogte langs de trap ${kies('Htrap', k.Htrap, TRAPHOOGTES.filter((h) => h <= k.H).map((h) => [h, `${h} mm`]))}</label>` : null;
    uit.push(tegelSectie({ naam: 'overgang', titel: 'Overgang trap–bordes', uitleg: 'Waar de helling van de trap overgaat in het vlakke bordes.', opties, extra: eig, onKies: (id) => wijzig({ overgang: id }) }, wortel));
  }
  // ---- leuning
  const lijst = C.leuning.filter((x) => x.ok || x.id !== 'geen' || k.soort === 'glasU');
  uit.push(tegelSectie({ naam: 'leuning', titel: 'Leuning', uitleg: 'Het profiel waar de hand op rust.', opties: lijst.map((x) => ({ ...x, titel: k.soort === 'glasU' && x.id === 'rond' ? 'U-handregel inox Ø42,4' : k.soort === 'glasstaal' && x.id === 'rond' ? 'Inox Ø42,4 op dragers' : x.titel, gekozen: k.hr === x.id, schets: schets('leuning', k.soort === 'glasstaal' && x.id === 'rond' ? 'inox' : x.id), duim: duim3d('leuning', x.id, k, th) })), onKies: (id) => wijzig({ handregel: id }) }, wortel));
  for (const s of uit) vak.appendChild(s);
  vak.querySelectorAll('[data-veld]').forEach((el) => el.addEventListener('change', () => {
    const v = el.dataset.veld;
    wijzig({ [v]: el.type === 'checkbox' ? el.checked : Number(el.value) });
  }));
  return { titels: Object.fromEntries(Object.entries(EINDEN).map(([id, x]) => [id, x.titel])) };
}
