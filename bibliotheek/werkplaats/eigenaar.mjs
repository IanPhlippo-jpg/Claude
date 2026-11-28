// De naam van het bedrijf in de titelblokken van de tekeningen (Eigenaar, Opgesteld door). Komt uit Instellingen > Bedrijf
// (werkdoc.mjs zetBedrijf); zonder bedrijfsgegevens staat er "Werkplaats". Geen andere afhankelijkheden: de tekenmodules
// van deuren, balustrades en fitness gebruiken het ook in Node (tests, bouwscripts).
let NAAM = '';
export const eigenaar = () => NAAM || 'Werkplaats';
export function zetEigenaar(naam) { NAAM = String(naam ?? '').trim(); }
