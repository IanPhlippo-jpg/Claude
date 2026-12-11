// De STL's voor de printer van de afzuiging, uit de exacte (B-rep) vorm, in printstand; elk bestand dicht en manifold.
// Een eigen testbestand: een eigen, verse OCCT-kernel (na alle onderdelen van qaAfzuiging raakt het geheugen vol).
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as THREE from 'three';
import { rebuildDocument } from './rebuildStreng';
import { stlControle } from './stlControle';
import { setBrepKernel } from '../core/features/brepKernel';
import { occtKernel } from '../core/occt/brep';
import { parseDocument } from '../core/document/persistence';
import type { Document } from '../core/document/types';

const DIR = 'voorbeelden/afzuiging';
const open = (f: string): Document => parseDocument(readFileSync(`${DIR}/${f}`, 'utf8'));
type R = { bodies: { geometry: THREE.BufferGeometry }[] };

describe('afzuiging, STL', () => {
  afterAll(() => setBrepKernel(null));
  // AFZUIGING_STL=1 npx vitest run src/qa/stlAfzuiging.test.ts: de STL's voor de printer, uit de exacte vorm, in printstand
  // (Z omhoog): de romp en de kuip rechtop (bodem op het bed), het frame en de platen plat, de knophouder met de plaat op het bed.
  it.skipIf(!process.env.AFZUIGING_STL)('STL voor de printer', async () => {
    const require = createRequire(import.meta.url);
    const init = (await import('replicad-opencascadejs')).default as unknown as (o: { wasmBinary: Uint8Array }) => Promise<unknown>;
    const OC = await init({ wasmBinary: readFileSync(require.resolve('replicad-opencascadejs/wasm')) });
    const replicad = await import('replicad');
    replicad.setOC(OC as never);
    setBrepKernel(occtKernel(OC, replicad));
    const { mkdirSync, writeFileSync, rmSync, readdirSync } = await import('node:fs');
    const { prepareTriangles, stlBinary } = await import('../core/document/export3d');
    const plat = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1); // (x, y, z) -> (x, -z, y)
    const rand = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1); // (x, y, z) -> (x, z, -y)
    const vlakOp = new THREE.Matrix4(); // al met Z omhoog (de klikpen ligt plat)
    const stand: Record<string, THREE.Matrix4> = {
      // 8.1: bed 300 x 300; het bovenframe is weer één stuk (met de ingeprinte magneten: pauze op Z 2,0)
      'Romp.kcad': plat, 'Bovenframe.kcad': plat, 'Klikkader.kcad': plat, 'Klikpen.kcad': vlakOp, 'Filtercassette.kcad': plat,
      'Instroomplaat.kcad': plat, 'Instroomtuit.kcad': plat, 'Bodemplaat.kcad': plat, 'Ledgoot.kcad': plat,
      // de ledkap met de bovenkant op het bed (de lip wijst omhoog)
      'Leddiffuser.kcad': rand,
      'Knophouder.kcad': rand, 'Knopdeksel.kcad': plat,
      // 7.4 (P3-10): klauwen omgekeerd, het dak (bovenkant) op het bed: de moerkamer opent naar boven, geen brug
      'Klauw.kcad': rand, 'Knopklauw.kcad': rand,
    };
    // alleen de oude STL's weg (PRINTLIJST.md blijft staan)
    mkdirSync(`${DIR}/print`, { recursive: true });
    for (const f of readdirSync(`${DIR}/print`)) if (f.endsWith('.stl')) rmSync(`${DIR}/print/${f}`);
    for (const [f, m] of Object.entries(stand)) {
      const r = rebuildDocument(open(f)) as unknown as R & { brep?: Record<string, unknown> };
      expect(Object.keys(r.brep ?? {}).length, `${f}: STL niet uit de exacte vorm`).toBe(1);
      const geo = r.bodies[0].geometry.clone().applyMatrix4(m);
      const { tris } = prepareTriangles([{ geometry: geo }], { format: 'stl' });
      writeFileSync(`${DIR}/print/${f.replace('.kcad', '.stl')}`, new Uint8Array(stlBinary(tris[0], f.replace('.kcad', ''))));
      geo.computeBoundingBox();
      const s = geo.boundingBox!.getSize(new THREE.Vector3());
      expect(Math.max(s.x, s.y), f).toBeLessThanOrEqual(296); // 8.0: bed 300 x 300 met 2 mm marge (frame en plaat 296)
      const c = stlControle(geo);
      expect({ f, open: c.open, dubbel: c.dubbel }).toEqual({ f, open: 0, dubbel: 0 });
      expect(c.plat, f).toBeLessThan(c.driehoeken / 100); // hoogstens enkele gedegenereerde driehoekjes
    }
  }, 600000);
});
