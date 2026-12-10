// Zet de keuzes uit bibliotheek/taatsdeuren/opties.mjs om naar kiezer/opties.js (gewoon script, ook zonder module-server).
// Gebruik: node opties_js.mjs <kiezer-map>
import { RAL, AFWERKINGEN, GLAS } from '../../bibliotheek/taatsdeuren/opties.mjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const glas = Object.fromEntries(Object.entries(GLAS).map(([k, g]) => [k, { naam: g.naam, groep: g.groep, soort: g.soort }]));
const data = { RAL, AFWERKINGEN, GLAS: glas };
writeFileSync(join(process.argv[2], 'opties.js'), `// gegenereerd uit bibliotheek/taatsdeuren/opties.mjs\nwindow.OPTIES = ${JSON.stringify(data, null, 1)};\n`);
console.log('opties.js', RAL.length, 'RAL', Object.keys(AFWERKINGEN).length, 'afwerkingen', Object.keys(GLAS).length, 'glas');
