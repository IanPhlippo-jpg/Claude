# Werkplaats: deuren, balustrades en fitness in één app (2026-11-28)

Ian: "bij de artifacten die we gemaakt hebben over fitness, deuren en balustrades deze zouden allemaal in 1 moeten komen
+ ... zet prijzen in 1 document en de schema's apart van alles".

## Wat het is

- **Eén pagina** met bovenaan Deuren (staal en aluminium), Balustrades, Fitness en Instellingen. Elke configurator draait in
  zijn eigen schaduwboom (eigen id's en stijl, eigen accentkleur) en wordt pas geladen als je hem opent.
- **Routes**: `#deuren/staal`, `#deuren/alu`, `#deuren/staal-werkplaats`, `#deuren/alu-werkplaats`,
  `#balustrades/balustrade`, `#balustrades/werkplaats`, `#fitness/catalogus`, `#fitness/toestel/FR-01`,
  `#fitness/werkplaats/FR-01`, `#instellingen/deuren` (of `balustrades`, `fitness`). De oude links van de drie losse pagina's
  (`#staal`, `#alu-werkplaats`, `#werkplaats`, `#toestel/FR-01`, ...) worden omgezet.
- **Werkplaats per product in drie tabbladen** (het gekozen tabblad blijft per product bewaard in de browser):
  - **Schema's**: alle tekeningen, bladen en 3D, met bovenaan een inhoudsopgave om meteen naar een tekening te springen;
  - **Werkvoorbereiding**: stuklijst, bestellijst en zaagplan, zaaglijst, werkwijze, berekening en nakijken, zonder prijzen;
  - **Prijzen**: één prijsdocument: kostprijs per regel met bron, kooponderdelen met prijs per eenheid, uren x uurloon,
    marge, verkoop excl. en incl. btw, de markt, en de gebruikte tarieven en materiaalprijzen met bron en datum. Als blad
    A4 op het scherm en met **Download PDF** (via de downloads-dienst).
- **Klantmodus**: `klant.html` (of `?klant`): geen werkplaats, instellingen of kostprijs.
- **Instellingen en opslag**: elke configurator bewaart zijn instellingen in de db op
  `data/users/<id>/instellingen-taatsdeuren|-balustrades|-fitness` (een document: vier segmenten; het oude pad
  `.../instellingen/taatsdeuren` had er vijf en werd door de db geweigerd, zodat alles alleen in de browser bleef) en in de
  browser (`taatsdeuren-*`, `balustrades-*`, `fitness-*`). De kop vraagt user, db en downloads één keer en geeft ze aan de
  drie configurators.

## Opmeting bij de klant (2026-11-28)

Ian gebruikt de app ter plaatse, met de klant erbij: "alles moet kloppen en proper zijn bij alle configuraties".

- **Maten eerst**: elke configurator begint met een blok Opmeting (deuren: opening, muurdikte, vloeropbouw, pivot-as,
  haaksheid; balustrades: vorm, lengtes, hoogte, hoek, trap, schuin dak; fitness: plafond en vrije vloer), met plaats en
  notities. Eenheid in het veld, numeriek toetsenbord, - en + op de hoofdmaten.
- **Hoe meten?** bij elk maatveld: een technische schets (inline SVG, licht en donker) met de maat in het accent en één
  regel uitleg; op de gsm schermvullend (`meten.mjs`).
- **Een maat die niet kan**: rode rand en de reden met de grens of de norm op het veld ("Min. 1.100 mm: NBN B 03-004"); het
  veld toont wat ingetikt werd; de klantsamenvatting toont de problemen in plaats van een prijs en de PDF wacht.
- **Klant en bewaren**: de balk Opmeting (klant, adres) boven elk product; **Bewaar** schrijft de opmeting per product naar
  `data/users/<id>/opmetingen/lijst/<opmeting>-<product>` (zonder account in de browser); **Opmetingen** toont ze om opnieuw
  te openen; **Nieuwe opmeting** maakt klant en maten leeg.
- **Klantsamenvatting** (`#samenvatting/<product>`): bedrijf, klant, beeld (3D of vooraanzicht), maten, keuzes, prijs incl.
  btw als richtprijs, geldig tot (Instellingen > Bedrijf), als PDF.
- **Klantweergave**: één tik in de kop; geen kostprijs, marges, marktband, werkplaats, instellingen of opmetingen van andere
  klanten; die routes sturen om. Uitzetten vraagt eerst. `klant.html` staat vast in klantweergave.
- **Instellingen > Bedrijf**: naam, logo, adres, btw, telefoon, e-mail, IBAN, geldigheid; in de kop, de samenvatting, het
  prijsdocument (scherm en PDF, het logo als JPEG) en de titelblokken van de tekeningen (`eigenaar.mjs`).

## Keuzetegels (`keuzetegels.mjs`) voor "samen kiezen"

```js
const t = keuzeTegels(el, {
  naam: 'soort', label: 'Soort balustrade', maat: 'groot' | 'middel' | 'klein',
  opties: [{ waarde, titel, uitleg, beeld /* HTML of () => HTML, lui */, schets /* kleine svg */, uit, reden }],
  waarde, opKies: (waarde) => {},
});
t.zet(waarde); t.opties(nieuweLijst);
```
Een radiogroep met één tabstop (pijltjes, Home, End), tegels van minstens 44 px, gekozen = accentrand en vinkje.
`TEGELSCHETS` heeft lijnschetsen voor recht, hoek, u, trap, boven, zij, binnen, buiten. Balustrades: vorm, soort en
bevestiging.

## Bestanden

| Bestand | Wat |
|---|---|
| `web/index.html` | de kop, de startpagina, de routes en het lui laden |
| `maak-werkplaats.mjs` | bouwt de map om te publiceren: `index.html`, `klant.html`, `js/apps/<app>.mjs` (elke configurator als `mount(ROOT, HOST, CTX)`) en `js/taatsdeuren|balustrades|fitness|werkplaats/` |
| `werkdoc.mjs` | gedeeld: de tabbladen, de stijl, het prijsdocument als HTML en als PDF (A4, Helvetica, zonder bibliotheek), de bedrijfsgegevens (`zetBedrijf`) |
| `huisstijl.mjs` | de huisstijl: variabelen (licht en donker), de onderdelen van de drie apps, lijniconen; `zetWerkStijl` zet hem in elke app |
| `meten.mjs` | meethulp (schetsen en uitleg per maatveld), maatvelden (eenheid, stappen), `veldFout` en `grensFout` |
| `keuzetegels.mjs` | grote keuzetegels voor samen kiezen met de klant |
| `eigenaar.mjs` | de bedrijfsnaam in de titelblokken van de tekeningen |
| `../<product>/prijsdoc.mjs` | het prijsdocument per product, uit dezelfde `kostprijs()` als voordien (rekent niets opnieuw) |

De bron van elke configurator blijft `../<product>/web/index.html`; die werkt ook los. Het bouwscript verandert er alleen
de regel met `@wortel` (ROOT, HOST en CTX komen uit `mount`), de paden `./js/` en de stijl (`:root` en `body` worden `:host`).

## Maken en testen

```bash
node bibliotheek/werkplaats/maak-werkplaats.mjs <map>   # index.html, klant.html en js/ om te publiceren
npx vitest run bibliotheek/tests/werkplaatsPrijzen.test.ts  # prijsdocument = de vroegere kostprijstabel, bladen zonder prijzen, bouwscript
node e2e/werkplaats.mjs <map> [map voor schermafbeeldingen]  # Playwright op de gebouwde map (eigen statische server)
node e2e/werkplaats-alles.mjs <map> [uitmap] [--snel]         # alle stijlen, soorten en toestellen op 4 schermen + combinaties + te kleine/grote maten
```

Publiceren: de hele map als één artifact (pagina `index.html`, de rest via `files` met `root` = de map), met de
mogelijkheden `user`, `db` en `downloads`. De instellingen van de drie oude artifacts staan in hun eigen opslag: kopieer ze
één keer naar het nieuwe artifact.
