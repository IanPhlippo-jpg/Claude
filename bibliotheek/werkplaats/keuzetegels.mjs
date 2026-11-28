// Keuzetegels (2026-11-28, Ian: "samen kiezen" met de klant): grote tegels met een beeld, een kleine lijnschets, een titel en
// één regel uitleg, om samen met de klant door te lopen. Gedeeld door de configurators (balustrades: soort, vorm,
// bevestiging, stijl; later de opties van begin, einde, hoeken en handregels). Stijl: .keuzetegels in huisstijl.mjs.
//
//   const t = keuzeTegels(el, {
//     naam: 'soort',                       // de naam van de keuze (data-naam op de groep, voor tests en stijl)
//     label: 'Soort balustrade',           // toegankelijke naam van de groep
//     opties: [{ waarde, titel, uitleg,    // titel kort, uitleg één regel
//                beeld,                    // HTML (img of svg) of een functie die HTML geeft (pas opgebouwd als de tegel in beeld komt)
//                schets,                   // kleine lijnschets (svg), rechtsboven op de tegel
//                uit, reden }],            // uit = niet te kiezen, reden = waarom (staat op de tegel)
//     waarde,                              // de gekozen waarde
//     opKies: (waarde) => {},              // na een klik of de pijltjes
//     maat: 'groot' | 'middel' | 'klein',  // tegelbreedte (min. 240, 180 of 132 px)
//   });
//   t.zet(waarde)        kiest zonder opKies (na het tekenen van de app)
//   t.opties(lijst)      bouwt de tegels opnieuw (bv. andere stijlen per soort)
//   t.el                 het element
// Toetsen: pijltjes en Home/End verplaatsen de keuze (radiogroep met één tabstop).

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const VINK = '<svg class="kt-vink" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="10"/><path d="M5.5 10.2l3 3 6-6.4" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function keuzeTegels(el, { naam, label, opties = [], waarde, opKies, maat = 'middel' } = {}) {
  let lijst = opties, huidig = waarde;
  el.classList.add('keuzetegels'); el.dataset.maat = maat; el.dataset.naam = naam ?? '';
  el.setAttribute('role', 'radiogroup'); if (label) el.setAttribute('aria-label', label);
  const kijker = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { kijker.unobserve(e.target); vulBeeld(e.target); } }, { rootMargin: '200px' }) : null;
  function vulBeeld(knop) {
    const o = lijst.find((x) => String(x.waarde) === knop.dataset.waarde), vak = knop.querySelector('.kt-beeld');
    if (!o || !vak || vak.dataset.klaar) return;
    vak.dataset.klaar = '1';
    try { vak.innerHTML = typeof o.beeld === 'function' ? o.beeld() ?? '' : o.beeld ?? ''; } catch (e) { vak.innerHTML = ''; console.warn(e); }
  }
  function bouw() {
    el.innerHTML = lijst.map((o) => `<button type="button" role="radio" class="keuzetegel" data-waarde="${esc(o.waarde)}" aria-checked="false"${o.uit ? ' aria-disabled="true"' : ''} tabindex="-1">`
      + `${o.beeld != null ? '<span class="kt-beeld"></span>' : ''}${o.schets ? `<span class="kt-schets" aria-hidden="true">${o.schets}</span>` : ''}`
      + `<span class="kt-tekst"><b class="kt-titel">${esc(o.titel)}</b>${o.uitleg ? `<span class="kt-uitleg">${esc(o.uitleg)}</span>` : ''}${o.uit && o.reden ? `<span class="kt-reden">${esc(o.reden)}</span>` : ''}</span>${VINK}</button>`).join('');
    for (const k of el.querySelectorAll('.keuzetegel')) { if (typeof lijst.find((x) => String(x.waarde) === k.dataset.waarde)?.beeld === 'function' && kijker) kijker.observe(k); else vulBeeld(k); }
    zet(huidig);
  }
  function zet(w) {
    huidig = w;
    const knoppen = [...el.querySelectorAll('.keuzetegel')], gekozen = knoppen.find((k) => k.dataset.waarde === String(w));
    for (const k of knoppen) { k.setAttribute('aria-checked', String(k === gekozen)); k.tabIndex = k === (gekozen ?? knoppen[0]) ? 0 : -1; }
  }
  const kies = (k) => { if (!k || k.getAttribute('aria-disabled') === 'true') return; const o = lijst.find((x) => String(x.waarde) === k.dataset.waarde); zet(o.waarde); opKies?.(o.waarde); };
  el.addEventListener('click', (e) => kies(e.target.closest('.keuzetegel')));
  el.addEventListener('keydown', (e) => {
    const knoppen = [...el.querySelectorAll('.keuzetegel:not([aria-disabled="true"])')], i = knoppen.indexOf(e.target.closest('.keuzetegel'));
    if (i < 0) return;
    const j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: knoppen.length - 1 }[e.key];
    if (j == null) return;
    e.preventDefault(); const k = knoppen[(j + knoppen.length) % knoppen.length]; k.focus(); kies(k);
  });
  bouw();
  return { el, zet, opties: (l) => { lijst = l; bouw(); } };
}

/** kleine lijnschetsen voor tegels (48 x 32, lijn 1,75, kleur via currentColor) */
const sk = (d) => `<svg viewBox="0 0 48 32" width="48" height="32" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const TEGELSCHETS = {
  recht: sk('<path d="M6 22H42"/><path d="M6 22V10M18 22V10M30 22V10M42 22V10M6 10H42"/>'),
  hoek: sk('<path d="M8 6V26H40"/>'),
  u: sk('<path d="M8 6V26H40V6"/>'),
  trap: sk('<path d="M4 28H12V22H20V16H28V10H36V4H44"/><path d="M8 20L40 2" stroke-dasharray="3 3"/>'),
  boven: sk('<path d="M4 22H44M4 28H44"/><path d="M28 22V4M24 22H32"/>'),
  zij: sk('<path d="M4 16H34V28H4"/><path d="M38 4V30M34 20H38M34 26H38"/>'),
  binnen: sk('<path d="M6 28V12L24 4l18 8v16"/><path d="M14 28V18h20v10"/>'),
  buiten: sk('<path d="M4 28H44"/><path d="M10 28V14h18v14M28 18h14"/><circle cx="38" cy="8" r="3"/>'),
};
