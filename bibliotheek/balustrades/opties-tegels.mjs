// Een kleine, losse tegelcomponent voor de keuzes met fototjes (balustrade-opties, 2026-11-28). Grote knoppen met een
// 3D-fototje en een lijnschets naast elkaar, de titel en één zin uitleg; een ongeldige keuze is grijs met de reden.
// Schone API, zodat ze later in een gedeelde werkplaatscomponent kan opgaan:
//   tegelSectie({ titel, uitleg, naam, opties: [{ id, titel, uitleg, schets, duim, ok, reden, gekozen }], onKies, extra }, wortel)
//     -> HTMLElement (section.ot-sectie); duim = data-URL, Promise<data-URL> of null; schets = SVG-tekst
//   zetTegelStijl(wortel) zet de CSS één keer in de pagina of de schaduwboom (thema via de CSS-variabelen van de pagina, met terugval).
const CSS = `
.ot-sectie { margin: 14px 0 0; padding: 14px 14px 10px; background: var(--vlak, #fff); border: 1px solid var(--lijn, #d2d7d6); border-radius: 12px; min-width: 0 }
.ot-sectie > header { display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: baseline; justify-content: space-between; margin-bottom: 10px }
.ot-sectie h3 { margin: 0; font: 750 19px var(--kop, Arial); font-stretch: 80% } .ot-sectie header p { margin: 0; color: var(--zacht, #59626a); font-size: 13px; max-width: 70ch }
.ot-extra { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin: 0 0 10px; font-size: 13.5px }
.ot-extra label { display: inline-flex; gap: 6px; align-items: center } .ot-extra select { width: auto; font-size: 14px; padding: 5px 8px }
.ot-rij { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 228px), 1fr)); gap: 10px }
.ot-tegel { display: grid; grid-template-rows: auto auto 1fr; gap: 6px; text-align: left; padding: 8px; border: 1px solid var(--lijn, #d2d7d6); border-radius: 10px; background: var(--vlak2, #f5f6f5); color: var(--inkt, #15181b); font: inherit; cursor: pointer; min-height: 44px; min-width: 0; position: relative }
.ot-tegel:hover { border-color: var(--zacht, #59626a) }
.ot-tegel[aria-pressed="true"] { border-color: var(--acc, #c2410c); box-shadow: inset 0 0 0 2px var(--acc, #c2410c); background: var(--acc-vlak, #fdeee4) }
.ot-tegel[aria-pressed="true"]::after { content: "✓"; position: absolute; top: 6px; right: 8px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; background: var(--acc, #c2410c); color: #fff; font: 700 13px/1 Arial }
.ot-tegel[aria-disabled="true"] { cursor: not-allowed; opacity: .62; background: var(--vlak3, #e4e7e6) } .ot-tegel[aria-disabled="true"] .ot-beeld { filter: grayscale(1) }
.ot-beeld { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; border-radius: 7px; overflow: hidden }
.ot-beeld > * { display: block; width: 100%; aspect-ratio: 4 / 3; height: auto; border-radius: 6px; background: var(--tekvlak, #f6f7f5) }
.ot-beeld img { object-fit: cover } .ot-beeld img:not([src]) { background: linear-gradient(90deg, var(--vlak3, #e4e7e6), var(--vlak2, #f5f6f5), var(--vlak3, #e4e7e6)); background-size: 200% 100%; animation: ot-laad 1.2s linear infinite }
.ot-schets { color: #1d2023; --schets-vul: #f6f7f5 }
.ot-schets svg { display: block; width: 100%; height: 100% }
.ot-tegel b { font: 700 15px var(--kop, Arial); font-stretch: 85%; line-height: 1.15 } .ot-tegel span.u { font-size: 12.5px; line-height: 1.35; color: var(--zacht, #59626a) }
.ot-reden { font-size: 12.5px; line-height: 1.35; color: var(--fout, #b3261e); font-weight: 600 }
@keyframes ot-laad { to { background-position: -200% 0 } }
@media (prefers-reduced-motion: reduce) { .ot-beeld img:not([src]) { animation: none } }
@media (max-width: 560px) { .ot-rij { grid-template-columns: 1fr 1fr; gap: 8px } .ot-tegel { padding: 6px } .ot-beeld { grid-template-columns: 1fr } .ot-beeld .ot-schets { display: none } .ot-tegel span.u { font-size: 12px } }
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
