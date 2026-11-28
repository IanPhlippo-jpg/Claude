// Een kleine, losse tegelcomponent voor de keuzes met fototjes (balustrade-opties, 2026-11-28). Grote knoppen met een
// 3D-fototje en een lijnschets naast elkaar, de titel en één zin uitleg; een ongeldige keuze is grijs met de reden.
// Schone API, zodat ze later in een gedeelde werkplaatscomponent kan opgaan:
//   tegelSectie({ titel, uitleg, naam, opties: [{ id, titel, uitleg, schets, duim, ok, reden, gekozen }], onKies, extra }, wortel)
//     -> HTMLElement (section.ot-sectie); duim = data-URL, Promise<data-URL> of null; schets = SVG-tekst
//   zetTegelStijl(wortel) zet de CSS één keer in de pagina of de schaduwboom (thema via de CSS-variabelen van de pagina, met terugval).
// Stijl in de huisstijl van de werkplaats (bibliotheek/werkplaats/huisstijl.mjs: --vlak, --lijn, --acc, --tekst, --r2 ...),
// met een terugval voor de losse pagina; zelfde opbouw als de keuzetegels (keuzetegels.mjs).
const CSS = `
.ot-sectie { margin: 16px 0 0; padding: 16px; background: var(--vlak, #fff); border: 1px solid var(--lijn, #d5d9dc); border-radius: var(--r2, 8px); min-width: 0 }
.ot-sectie > header { display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; justify-content: space-between; margin-bottom: 12px }
.ot-sectie h3 { margin: 0; font: 600 var(--f-l, 17px)/1.3 var(--tekst, Arial) } .ot-sectie header p { margin: 0; color: var(--zacht, #5a636b); font-size: var(--f-s, 13px); max-width: 70ch }
.ot-extra { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin: 0 0 12px; font-size: var(--f-s, 13px) }
.ot-extra label { display: inline-flex; flex-wrap: wrap; gap: 8px; align-items: center; min-height: var(--doel, 44px) } .ot-extra select { width: auto; max-width: 100% }
.ot-rij { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 8px }
.ot-tegel { display: grid; grid-template-rows: auto auto 1fr; gap: 4px; text-align: left; padding: 8px 8px 12px; border: 1px solid var(--lijn, #d5d9dc); border-radius: var(--r2, 8px); background: var(--vlak, #fff); color: var(--inkt, #1a1e22); font: inherit; cursor: pointer; min-height: var(--doel, 44px); min-width: 0; position: relative }
.ot-tegel:hover { border-color: color-mix(in srgb, var(--acc, #1f4e75) 50%, var(--lijn, #d5d9dc)) }
.ot-tegel:focus-visible { outline: 2px solid var(--acc, #1f4e75); outline-offset: 2px }
.ot-tegel[aria-pressed="true"] { border-color: var(--acc, #1f4e75); box-shadow: inset 0 0 0 1px var(--acc, #1f4e75) }
.ot-tegel[aria-pressed="true"]::after { content: ""; position: absolute; top: 12px; right: 12px; width: 20px; height: 20px; border-radius: 50%; background: var(--acc, #1f4e75) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5.5 10.2l3 3 6-6.4' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 20px no-repeat }
.ot-tegel[aria-disabled="true"] { cursor: not-allowed; opacity: .55 } .ot-tegel[aria-disabled="true"] .ot-beeld { filter: grayscale(1) }
.ot-beeld { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; border-radius: var(--r, 6px); overflow: hidden }
.ot-beeld > * { display: block; width: 100%; aspect-ratio: 4 / 3; height: auto; border-radius: var(--r, 6px); background: var(--tekvlak, #f7f8f7) }
.ot-beeld img { object-fit: cover } .ot-beeld img:not([src]) { background: var(--vlak3, #eaeced) }
.ot-schets { color: #1d2023; --schets-vul: #f7f8f7 }
.ot-schets svg { display: block; width: 100%; height: 100% }
.ot-tegel b { font: 600 var(--f-m, 15px)/1.3 var(--tekst, Arial); padding: 4px 4px 0 } .ot-tegel span.u { font-size: var(--f-s, 13px); line-height: 1.35; color: var(--zacht, #5a636b); padding: 0 4px }
.ot-reden { font-size: var(--f-xs, 12px); line-height: 1.35; color: var(--waarsch, #8a5a07); font-weight: 500; padding: 0 4px }
@media (max-width: 560px) { .ot-rij { grid-template-columns: 1fr 1fr; gap: 8px } .ot-tegel { padding: 4px 4px 8px } .ot-beeld { grid-template-columns: 1fr } .ot-beeld .ot-schets { display: none } }
@media (max-width: 360px) { .ot-rij { grid-template-columns: 1fr } }`;

export function zetTegelStijl(wortel = document) {
  if (wortel.getElementById?.('ot-stijl')) return;
  const s = document.createElement('style'); s.id = 'ot-stijl'; s.textContent = CSS;
  // een gewone pagina: in de head; in de werkplaats-app (schaduwboom): in de boom zelf
  (wortel.head ?? wortel).appendChild(s);
}
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** één sectie met tegels; onKies(id) wordt alleen geroepen voor een geldige tegel */
export function tegelSectie({ titel, uitleg = '', naam, opties, onKies, extra = null }, wortel = document) {
  zetTegelStijl(wortel); const doc = document;
  const sec = doc.createElement('section'); sec.className = 'ot-sectie'; sec.dataset.sectie = naam;
  sec.innerHTML = `<header><h3>${esc(titel)}</h3>${uitleg ? `<p>${esc(uitleg)}</p>` : ''}</header>`;
  if (extra) { const x = doc.createElement('div'); x.className = 'ot-extra'; if (typeof extra === 'string') x.innerHTML = extra; else x.appendChild(extra); sec.appendChild(x); }
  const rij = doc.createElement('div'); rij.className = 'ot-rij'; rij.setAttribute('role', 'group'); rij.setAttribute('aria-label', titel);
  for (const op of opties) {
    const b = doc.createElement('button'); b.type = 'button'; b.className = 'ot-tegel'; b.dataset.optie = op.id; b.dataset.sectie = naam;
    b.setAttribute('aria-pressed', String(!!op.gekozen)); if (!op.ok) { b.setAttribute('aria-disabled', 'true'); b.title = op.reden; }
    b.innerHTML = `<span class="ot-beeld"><img alt="${esc(`3D: ${op.titel}`)}" width="240" height="180" decoding="async"><span class="ot-schets" aria-hidden="true">${op.schets ?? ''}</span></span><b>${esc(op.titel)}</b><span class="u">${esc(op.uitleg)}</span>${op.ok ? '' : `<span class="ot-reden">Kan niet: ${esc(op.reden)}</span>`}`;
    const img = b.querySelector('img');
    Promise.resolve(op.duim).then((url) => { if (url) img.src = url; else img.remove(); });
    b.addEventListener('click', () => { if (op.ok && !op.gekozen) onKies(op.id); });
    rij.appendChild(b);
  }
  sec.appendChild(rij);
  return sec;
}
