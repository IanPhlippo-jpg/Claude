"""Prijslijst (tekeningen/prijslijst.csv) uit de tabellen 'Kopen' en 'Laten lasersnijden' in README.md en het filament:
python voorbeelden/afzuiging/prijslijst.py. Prijzen incl. 21 % btw, zonder verzending (indicatie december 2026)."""
import re
from pathlib import Path

HIER = Path(__file__).parent
t = (HIER / 'README.md').read_text(encoding='utf-8')
getal = lambda s: float(s.replace('€', '').strip().replace('.', '').replace(',', '.'))
fmt = lambda v: f'{v:.2f}'.replace('.', ',')


def tabel(kop):
    i = t.index(kop)
    blok = t[i:t.index('\n\n', t.index('|---', i))]
    rijen = []
    for regel in blok.split('\n')[2:]:
        cel = [c.strip() for c in regel.strip().strip('|').split('|')]
        if cel[0].startswith('**') or len(cel) < 5 or '€' not in cel[-1]:
            continue
        rijen.append(cel)
    return rijen


regels = [['Groep', 'Onderdeel', 'Aantal', 'Type / materiaal', 'Prijs per stuk (EUR, incl. btw)', 'Totaal (EUR, incl. btw)']]
totaal = 0.0
groepen = {}
for groep, kop in [('Kopen', '### Kopen'), ('Lasersnijden', '### Laten lasersnijden'), ('Vrijgave', '### Vrijgave en gereedschap')]:
    for c in tabel(kop):
        regels.append([groep, c[0].strip('`'), c[1], c[2], fmt(getal(c[3])), fmt(getal(c[4]))])
        totaal += getal(c[4])
        groepen[groep] = groepen.get(groep, 0.0) + getal(c[4])
for naam, n, w, pr in [('PETG wit, rol 1 kg', 2, 'romp (ca. 1,1 kg), frame, klikkader, cassette, goot, instroomplaat, tuit, bodemplaat, klauwen', 20), ('PETG zwart, rol 1 kg', 1, 'knophouder, deksel, knopklauwen: ca. 55 g', 20),
                       ('PETG transparant of melkwit, rol 1 kg', 1, 'de ledkap (diffuser)', 20)]:
    regels.append(['Printen', naam, str(n), w, fmt(pr), fmt(pr * n)])
    totaal += pr * n
regels.append(['Eindtotaal', '', '', '', '', fmt(totaal)])
q = lambda v: f'"{v.replace(chr(34), chr(34) * 2)}"' if (';' in v or '"' in v) else v
(HIER / 'tekeningen/prijslijst.csv').write_text('﻿' + '\r\n'.join(';'.join(q(c) for c in r) for r in regels) + '\r\n', encoding='utf-8')
# de totalen in de README zelf bijwerken (één bron: de tabellen; zo kan de README niet afwijken van de CSV)
e = lambda v: f'€ {fmt(v)}'
r = t
r = re.sub(r'(\| \*\*Totaal kopen\*\* \| \| \| \| )\*\*€ [\d.,]+\*\*', lambda m: m.group(1) + f'**{e(groepen["Kopen"])}**', r)
r = re.sub(r'(\| \*\*Totaal lasersnijden\*\* \| \| \| \| )\*\*€ [\d.,]+\*\*', lambda m: m.group(1) + f'**{e(groepen["Lasersnijden"])}**', r)
r = re.sub(r'(\| \*\*Totaal vrijgave en gereedschap\*\* \| \| \| \| )\*\*€ [\d.,]+\*\*', lambda m: m.group(1) + f'**{e(groepen["Vrijgave"])}**', r)
r = re.sub(r'(\| Vrijgave en gereedschap \([^)]*\) \| )€ [\d.,]+', lambda m: m.group(1) + e(groepen['Vrijgave']), r)
r = re.sub(r'(\| Kopen \(elektronica, ventilator, filter, schroeven en moeren\) \| )€ [\d.,]+', lambda m: m.group(1) + e(groepen['Kopen']), r)
r = re.sub(r'(\| Laten lasersnijden \([^)]*\) \| )€ [\d.,]+', lambda m: m.group(1) + e(groepen['Lasersnijden']), r)
r = re.sub(r'(\| \*\*Eindtotaal\*\* \| )\*\*€ [\d.,]+\*\*', lambda m: m.group(1) + f'**{e(totaal)}**', r)
if r != t:
    with open(HIER / 'README.md', 'w', encoding='utf-8', newline='\n') as f:
        f.write(r)
print('eindtotaal', fmt(totaal), '| kopen', fmt(groepen['Kopen']), '| laser', fmt(groepen['Lasersnijden']), '| vrijgave', fmt(groepen['Vrijgave']))
