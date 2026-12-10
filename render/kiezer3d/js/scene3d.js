// De kamer, het licht, de camera en de beeldketen van de live 3D-kiezer, zo dicht mogelijk bij de Blender-scène
// (scratchpad/render/td01.py en render/lagen/td01_lagen.py): muren in witte pleister 200 dik, visgraatparket, de
// HDRI 'interior' (sterkte 0,6), drie vlaklampen, camera's 32 en 35 mm, AgX - Medium High Contrast met belichting x0,35
// via dezelfde tabel als de fotoechte pagina.
// Assen: Blender (x rechts, y de kamer in, z omhoog, m) -> three (x, z, -y).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LightProbeGenerator } from 'three/addons/lights/LightProbeGenerator.js';
import { RAL, AFWERKINGEN } from './opties.js';
import { maakOntwerp, bouwVleugel, bouwPlaten } from './deur3d.js';
import { laadAgx } from './fotoecht.js';

/** afstemming tegen de fotoechte lagen van TD-01 (vergelijk3d.py): lampen, omgeving, belichting, verzadiging van het weerkaatste licht */
export const IJK = { lamp: 0.95, omgeving: 1.0, belichting: 0.35, hoek: 28, bounces: 3, verzadiging: 0.45, vloerGlans: 0.6, achter: 1.2 };

const B2T = (x, y, z) => new THREE.Vector3(x, z, -y);

// ---------------------------------------------------------------- materialen
/** Blender: de lampen zijn onzichtbaar in spiegelingen (visible_glossy = False): enkel diffuus licht van de lampen */
// Diffuus omgevingslicht: uit sferische harmonischen (cosinus-gewogen, zoals echte instraling) van de kameropname in
// plaats van de ruwste PMREM-laag (die te veel kijkt naar wat recht voor het vlak ligt). userData.sh = 9 x Vector3.
// De omgevingsopname kent geen afscherming: het weerkaatste licht van de oranje vloer komt overal even sterk binnen. In
// Blender mengen de vele weerkaatsingen tussen de witte muren dat uit; U_VERZ (verzadiging van het diffuse
// omgevingslicht) benadert dat. userData.spec schaalt de spiegeling uit de omgeving (afstemming per materiaal).
const U_VERZ = { value: 0.45 };
function zonderLampGlans(m, extra = '') {
  m.userData.sh ??= Array.from({ length: 9 }, () => new THREE.Vector3());
  m.userData.shAan ??= { value: 0 };
  m.userData.spec ??= { value: 1 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSH = { value: m.userData.sh }; sh.uniforms.uSHaan = m.userData.shAan; sh.uniforms.uVerz = U_VERZ; sh.uniforms.uSpec = m.userData.spec;
    sh.fragmentShader = 'uniform vec3 uSH[ 9 ];\nuniform float uSHaan, uVerz, uSpec;\n' + sh.fragmentShader
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      #if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
      {
        vec3 shE = max( shGetIrradianceAt( inverseTransformDirection( geometryNormal, viewMatrix ), uSH ), 0.0 ) * envMapIntensity;
        shE = mix( vec3( dot( shE, vec3( 0.2126, 0.7152, 0.0722 ) ) ), shE, uVerz );
        iblIrradiance = mix( iblIrradiance, shE, uSHaan );
      }
      #endif
      #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
      radiance *= uSpec;
      #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directSpecular *= 0.0;
      #ifdef USE_CLEARCOAT
      clearcoatSpecularDirect *= 0.0;
      #endif`);
    if (extra) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', extra);
  };
  m.customProgramCacheKey = () => 'zlg' + (extra ? 'x' : '');
  return m;
}
// pleister: de textuur voor 65 % gemengd met (0,86 0,85 0,82), lineair, zoals de Mix-node in Blender
const MUUR_MAP = `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  diffuseColor.rgb *= mix( sampledDiffuseColor.rgb, vec3( 0.86, 0.85, 0.82 ), 0.65 );
#endif`;

/**
 * glas: k = de kleur uit td01_lagen.py (Blender, per oppervlak). Gemeten op de fotoechte lagen geeft de ruit samen
 * ongeveer k^0,6 door (grijs: 0,8 x helder in beeld), dus kleur = k^0,6. Patroon via normal map (tegel in mm, sterk);
 * f = extra verlies (Cycles: meer weerkaatsing en totale reflectie in de ribbels en putjes), d = dikte voor de breking (groter dan 8,8 om de dubbele breking van Cycles na te bootsen), tr = doorlaat (de rest is
 * melkwit verstrooid: matte folie, chinchilla).
 */
const GLAS = {
  helder: { k: [0.93, 0.97, 0.955], ruw: 0 },
  extrahelder: { k: [0.975, 0.99, 0.985], ruw: 0 },
  grijs: { k: [0.44, 0.46, 0.47], ruw: 0 },
  brons: { k: [0.62, 0.47, 0.33], ruw: 0 },
  mat: { k: [0.95, 0.975, 0.97], ruw: 0.85, coat: true, tr: 0.95 },
  geribd: { k: [0.94, 0.97, 0.96], ruw: 0.18, n: 'geribd', tegel: 18, sterk: 0.8, d: 300, f: 0.8 },
  kathedraal: { k: [0.94, 0.97, 0.96], ruw: 0.32, n: 'kathedraal', tegel: 200, sterk: 2.5, d: 200, f: 0.62 },
  chinchilla: { k: [0.95, 0.975, 0.97], ruw: 0.35, n: 'chinchilla', tegel: 64, sterk: 2, d: 300, f: 0.8 },
};

// ---------------------------------------------------------------- HDRI (RGBE in base64) -> equirect HalfFloat
async function laadHdri() {
  const [m, t] = await Promise.all([fetch('assets/env/interior.json').then((r) => r.json()), fetch('assets/env/interior_rgbe.b64.txt').then((r) => r.text())]);
  const bin = atob(t.trim()), W = m.w, H = m.h, uit = new Uint16Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const rij = (H - 1 - y) * W; // bestand van boven naar onder, textuur v = 0 onderaan
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, e = bin.charCodeAt(i + 3), f = e ? Math.pow(2, e - 136) : 0, o = (rij + x) * 4;
      uit[o] = THREE.DataUtils.toHalfFloat(bin.charCodeAt(i) * f); uit[o + 1] = THREE.DataUtils.toHalfFloat(bin.charCodeAt(i + 1) * f);
      uit[o + 2] = THREE.DataUtils.toHalfFloat(bin.charCodeAt(i + 2) * f); uit[o + 3] = 0x3c00;
    }
  }
  const tex = new THREE.DataTexture(uit, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  tex.colorSpace = THREE.LinearSRGBColorSpace; tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------- AgX (Blender-tabel) als laatste stap
function maakToonPass(T) {
  const { m, a } = T;
  const fwd = new THREE.DataTexture(a.slice(m.fwd[0], m.fwd[0] + m.fwd[1]), 1024, 1, THREE.RedFormat, THREE.FloatType);
  fwd.needsUpdate = true;
  const n = m.lutN, src = a.subarray(m.lut[0], m.lut[0] + m.lut[1]), h = new Uint16Array(n * n * n * 4);
  for (let i = 0; i < n * n * n; i++) { h[4 * i] = THREE.DataUtils.toHalfFloat(src[3 * i]); h[4 * i + 1] = THREE.DataUtils.toHalfFloat(src[3 * i + 1]); h[4 * i + 2] = THREE.DataUtils.toHalfFloat(src[3 * i + 2]); h[4 * i + 3] = 0x3c00; }
  const lut = new THREE.Data3DTexture(h, n, n, n); lut.format = THREE.RGBAFormat; lut.type = THREE.HalfFloatType;
  lut.minFilter = lut.magFilter = THREE.LinearFilter; lut.unpackAlignment = 1; lut.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
    uniforms: { tBeeld: { value: null }, uFwd: { value: fwd }, uLut: { value: lut }, uExp: { value: IJK.belichting }, uN: { value: n } },
    vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; precision highp sampler3D;
      uniform sampler2D tBeeld, uFwd; uniform sampler3D uLut; uniform float uExp, uN; in vec2 vUv; layout(location = 0) out vec4 uit;
      float fwd1(float L) {
        float u = clamp((log2(max(L, 0.0) + exp2(-20.0)) + 20.0) / 25.0, 0.0, 1.0) * 1023.0;
        int i = min(int(u), 1022); float f = u - float(i);
        return mix(texelFetch(uFwd, ivec2(i, 0), 0).r, texelFetch(uFwd, ivec2(i + 1, 0), 0).r, f);
      }
      void main() {
        vec3 L = max(texture(tBeeld, vUv).rgb, 0.0) * uExp;
        vec3 e = clamp(vec3(fwd1(L.r), fwd1(L.g), fwd1(L.b)), 0.0, 1.0);
        uit = vec4(texture(uLut, (e * (uN - 1.0) + 0.5) / uN).rgb, 1.0);
      }`,
  });
  const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  return { sc, mat, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}

// ---------------------------------------------------------------- de scène
export async function maakScene(houder) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.domElement.className = 'live';
  houder.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 0.8, 0.05, 40);
  const pmrem = new THREE.PMREMGenerator(renderer);

  // texturen
  const tl = new THREE.TextureLoader();
  const laad = (n, srgb, rep = 1) => new Promise((ok, fout) => tl.load(`assets/tex/${n}.webp`, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(rep, rep); ok(t); }, undefined, fout));
  const [pd, pr, pn, vd, vr, vn, korrel, gGeribd, gKath, gChin, hdri, agx] = await Promise.all([
    laad('white_plaster_02_diff', true), laad('white_plaster_02_rough'), laad('white_plaster_02_nor_gl'),
    laad('herringbone_parquet_diff', true), laad('herringbone_parquet_rough'), laad('herringbone_parquet_nor_gl'),
    laad('coat_korrel_n', false, 1 / 20), laad('glas_geribd_n'), laad('glas_kathedraal_n'), laad('glas_chinchilla_n'), laadHdri(), laadAgx()]);
  const glasN = { geribd: gGeribd, kathedraal: gKath, chinchilla: gChin };

  const M = {
    muur: zonderLampGlans(new THREE.MeshStandardMaterial({ map: pd, roughnessMap: pr, roughness: 1, normalMap: pn, normalScale: new THREE.Vector2(0.25, 0.25) }), MUUR_MAP),
    vloer: zonderLampGlans(new THREE.MeshStandardMaterial({ map: vd, roughnessMap: vr, roughness: 0.9, normalMap: vn, normalScale: new THREE.Vector2(0.5, 0.5) })),
    coat: zonderLampGlans(new THREE.MeshPhysicalMaterial({ color: '#0a0a0d', roughness: 0.82, metalness: 0 })),
    kit: zonderLampGlans(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.01, 0.01, 0.01), roughness: 0.35 })),
    glas: zonderLampGlans(new THREE.MeshPhysicalMaterial({ transmission: 1, ior: 1.52, thickness: 8.8, roughness: 0, metalness: 0, color: 0xffffff })),
  };
  // de kamer achter de deur krijgt een eigen omgevingsopname (eigen materialen met dezelfde texturen)
  M.muurA = M.muur.clone(); M.muurA.userData = {}; zonderLampGlans(M.muurA, MUUR_MAP); M.vloerA = M.vloer.clone(); M.vloerA.userData = {}; zonderLampGlans(M.vloerA);
  const VOOR = [M.muur, M.vloer, M.coat, M.kit, M.glas], ACHTER = [M.muurA, M.vloerA];
  // muren zijn gesloten dozen: de achterkant in de schaduwkaart (geen strepen bij strijklicht)
  M.muur.shadowSide = M.muurA.shadowSide = THREE.BackSide;

  const env = { hdri: pmrem.fromEquirectangular(hdri).texture, kamer: null };
  const kubus = [0, 1].map(() => new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }));
  const kubusCam = kubus.map((k) => new THREE.CubeCamera(0.05, 30, k));
  scene.add(...kubusCam);
  scene.background = hdri; scene.backgroundRotation.y = Math.PI; scene.backgroundIntensity = 0.6;

  // lampen: elke vlaklamp van Blender als n x n spots over zijn oppervlak (zachte schaduw zoals een vlaklamp);
  // lichtsterkte P / pi verdeeld over de spots (lambertiaanse straler, op de as)
  const lampen = [];
  const vlak = (P, kleur, n, ua, va, kaart) => {
    const spots = [];
    for (let i = 0; i < n * n; i++) {
      const l = new THREE.SpotLight(new THREE.Color(...kleur), 1, 0, THREE.MathUtils.degToRad(80), 1, 2);
      l.castShadow = true; l.shadow.mapSize.set(kaart, kaart); l.shadow.radius = 3; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.02;
      l.shadow.camera.near = 0.2; l.shadow.camera.far = 14; l.userData.P = P / (n * n);
      // plaats in het vlak van de lamp (Blender-assen ua, va, in m vanaf het midden)
      l.userData.d = [((i % n) + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5];
      scene.add(l, l.target); lampen.push(l); spots.push(l);
    }
    return { spots, ua, va };
  };
  // raam links: 1,6 (verticaal) x 1,4 (y); plafondlampen 1,2 en 1,6 in het vlak x-y (let op: de volgorde telt, zie
  // hieronder: de laatste lamp met schaduw is geen raamspot)
  const raam = vlak(900, [1, 0.96, 0.9], 2, [0, 1.4, 0], [0, 0, 1.6], 1024);
  // De deur werpt geen schaduw van het raamlicht: in Blender is die lamp 1,6 x 1,4 groot en de schaduw van het dunne
  // kader verdwijnt in de halfschaduw; met 2 x 2 spots zou ze als strepen op de muur vallen. three.js kent geen
  // schaduwfilter per lamp: de deur wordt verborgen terwijl de schaduwkaart van een raamspot getekend wordt (de
  // lijst van de hoofdweergave staat dan al vast).
  let opname = false;
  for (const l of lampen) {
    const isRaam = raam.spots.includes(l), orig = l.shadow.updateMatrices.bind(l.shadow);
    l.shadow.updateMatrices = (light) => { const zien = !isRaam && !opname; if (deur) deur.visible = zien; if (platen) platen.visible = zien; orig(light); };
  }
  const plafond = vlak(220, [1, 0.93, 0.84], 2, [1.2, 0, 0], [0, 1.2, 0], 1024);
  const achter = vlak(260, [1, 0.95, 0.88], 1, [1.6, 0, 0], [0, 1.6, 0], 1024);

  // beeldketen: lineair HalfFloat (4x MSAA) -> AgX-tabel
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
  const toon = maakToonPass(agx);
  toon.mat.uniforms.tBeeld.value = rt.texture;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false; controls.rotateSpeed = 0.6; controls.zoomSpeed = 0.8;
  controls.maxPolarAngle = Math.PI * 0.62; controls.minPolarAngle = Math.PI * 0.2;

  let kamer = null, deur = null, platen = null, ruimte = null, st = null, kamerSleutel = '', kubusNodig = true, schaduwNodig = true;

  // ------------------------------------------------ kamer (maten zoals td01.py, meegroeiend met de opening)
  function doos(bx0, bx1, by0, by1, bz0, bz1, m, schaal, mA) {
    const g = new THREE.BoxGeometry(bx1 - bx0, bz1 - bz0, by1 - by0);
    const c = B2T((bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2);
    g.translate(c.x, c.y, c.z);
    // Blender: Object-coördinaten (wereld, m) x schaal, doosprojectie
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (ax > 0.5) uv.setXY(i, -z * schaal, y * schaal); else if (ay > 0.5) uv.setXY(i, x * schaal, -z * schaal); else uv.setXY(i, x * schaal, y * schaal);
    }
    // muur in de opening: de voorkant (+z) hoort bij de kamer voor, de achterkant (-z) bij de kamer achter
    const me = new THREE.Mesh(g, mA ? [m, m, m, m, m, mA] : m); me.receiveShadow = true; me.castShadow = m !== M.vloer && m !== M.vloerA;
    return me;
  }
  function bouwKamer(B, H, s) {
    if (kamer) { scene.remove(kamer); kamer.traverse((x) => x.geometry?.dispose()); }
    const G = new THREE.Group(), sx = Math.max(1, s), RH = Math.max(2.9, H + 0.5), MU = 0.2;
    const XL = -2.2 * sx, XR = B + 2.6 * sx, YA = 3.6 + (sx - 1) * 1.5, YV = -Math.max(4, 4 * sx + 0.5);
    const w = (a, b, c, d, e, f, m = M.muur, mA) => G.add(doos(a, b, c, d, e, f, m, 0.6, mA));
    const h = MU / 2; // naad tussen de twee kamers: midden in de muur
    w(XL, 0, 0, MU, 0, RH, M.muur, M.muurA); w(B, XR, 0, MU, 0, RH, M.muur, M.muurA); w(0, B, 0, MU, H, RH, M.muur, M.muurA);
    w(XL, XR, YA, YA + 0.1, 0, RH, M.muurA); w(XR, XR + 0.1, MU, YA + 0.1, 0, RH, M.muurA);
    w(XL, XR + 0.1, YV, h, RH, RH + 0.05); w(XL, XR + 0.1, h, YA + 0.1, RH, RH + 0.05, M.muurA);
    w(XL - 0.1, XL, YV, h, 0, RH); w(XL - 0.1, XL, h, YA + 0.1, 0, RH, M.muurA);
    G.add(doos(XL - 0.1, XR + 0.1, YV, h, -0.02, 0, M.vloer, 0.45), doos(XL - 0.1, XR + 0.1, h, YA + 0.1, -0.02, 0, M.vloerA, 0.45));
    w(XL, 0, -0.012, 0, 0, 0.07); w(B, XR, -0.012, 0, 0, 0.07);
    scene.add(G); kamer = G;
    ruimte = { B, H, s, sx, RH, XL, XR, YA, YV };
    // lampen op hun plaats uit td01.py (hoogte onder het plafond)
    const zet = (v, p, d) => { for (const l of v.spots) { const [a, b] = l.userData.d, q = [0, 1, 2].map((k) => p[k] + a * v.ua[k] + b * v.va[k]); l.position.copy(B2T(...q)); l.target.position.copy(B2T(q[0] + d[0], q[1] + d[1], q[2] + d[2])); } };
    zet(raam, [XL + 0.1, -1.6 * sx, 1.6], [1, 0, 0]);
    zet(plafond, [0.6 * B, -1.6 * sx, RH - 0.05], [0, 0, -1]);
    zet(achter, [0.8 + (B - 1) / 2, 2.2 * sx, RH - 0.05], [0, 0, -1]);
    zetLampen();
  }
  function zetLampen() { for (const l of lampen) l.intensity = (l.userData.P / Math.PI) * IJK.lamp * (achter.spots.includes(l) ? IJK.achter : 1); }

  // ------------------------------------------------ camera's (td01.py), meegeschaald met de opening
  function kader(view) {
    const { B, H, s } = ruimte;
    if (view === 'vooraanzicht') {
      const t = [B / 2, 0.1, (1.2 * H) / 2.4];
      return { fov: 2 * Math.atan(18 / 35), t, p: [t[0], t[1] - 3.4 * s, t[2] + 0.05] };
    }
    const t = [0.45 * B, 0.1, (1.15 * H) / 2.4];
    return { fov: 2 * Math.atan(18 / 32), t, p: [t[0] + 1.7 * s, t[1] - 2.85 * s, t[2] + 0.25] };
  }
  function zetZicht(view) {
    const k = kader(view);
    camera.fov = THREE.MathUtils.radToDeg(k.fov); camera.updateProjectionMatrix();
    camera.position.copy(B2T(...k.p)); controls.target.copy(B2T(...k.t));
    const d = camera.position.distanceTo(controls.target);
    controls.minDistance = Math.min(1.2, d * 0.4); controls.maxDistance = d * 1.15;
    controls.update();
  }
  // de camera blijft in de kamer, voor de muur
  const klem = (v, a, b) => Math.min(b, Math.max(a, v));
  function binnen() {
    if (!ruimte) return;
    const { XL, XR, YV, RH, B, H } = ruimte, p = camera.position, t = controls.target;
    p.x = klem(p.x, XL + 0.3, XR - 0.3); p.y = klem(p.y, 0.2, RH - 0.2); p.z = klem(p.z, 0.45, -YV - 0.3);
    t.x = klem(t.x, -0.5, B + 0.5); t.y = klem(t.y, 0.3, H); t.z = klem(t.z, -0.6, 0.6);
  }

  // ------------------------------------------------ deur
  function zetUiterlijk(k) {
    const r = RAL.find((x) => x.code === k.ral) ?? RAL[0], af = AFWERKINGEN[k.afw] ?? AFWERKINGEN.fijnstructuur, c = M.coat;
    c.color.set(r.hex); c.roughness = af.ruw; c.metalness = r.metallic ? 0.7 : 0;
    c.normalMap = af.korrel ? korrel : null; c.normalScale.set(1, 1);
    c.clearcoat = k.afw === 'zijdeglans' ? 0.25 : 0; c.clearcoatRoughness = 0.18;
    c.needsUpdate = true;
    const g = GLAS[k.glas] ?? GLAS.helder, gm = M.glas;
    gm.color.setRGB(g.k[0] ** 0.6, g.k[1] ** 0.6, g.k[2] ** 0.6).multiplyScalar(g.f ?? 1); gm.roughness = g.ruw;
    gm.thickness = g.d ?? 8.8; gm.transmission = g.tr ?? 1;
    gm.clearcoat = g.coat ? 1 : 0; gm.clearcoatRoughness = 0.02;
    gm.normalMap = g.n ? glasN[g.n] : null;
    if (g.n) { glasN[g.n].repeat.set(1 / g.tegel, 1 / g.tegel); gm.normalScale.set(g.sterk, g.sterk); }
    gm.needsUpdate = true;
  }
  function bouwDeur(o) {
    for (const x of [deur, platen]) if (x) { scene.remove(x); x.traverse((y) => y.geometry?.dispose()); }
    const v = bouwVleugel(o, M);
    deur = v.groep; deur.position.copy(B2T(0.105, 0.1, 0.011));
    platen = bouwPlaten(o, M); platen.position.copy(B2T(0.105, 0.1, 0));
    scene.add(deur, platen);
    zetHoek();
  }
  const zetHoek = () => { if (deur && st) deur.rotation.y = THREE.MathUtils.degToRad(st.view === 'hoofd' ? -IJK.hoek : 0); };

  // ------------------------------------------------ omgeving: de HDRI, dan opnames van de kamer (weerkaatsingen)
  // twee opnames (kamer voor en kamer achter), IJK.bounces keer herhaald: elke ronde een weerkaatsing meer. De spiegeling
  // komt uit de PMREM van de opname, het diffuse licht uit haar sferische harmonischen.
  // Tijdens een nieuwe opname blijft het beeld de vorige opname gebruiken (geen flits bij het typen van een maat).
  let vangt = null, getoond = null, opnameMs = 0;
  function zetStaat(t) {
    for (const [lijst, i] of [[VOOR, 0], [ACHTER, 1]]) for (const m of lijst) {
      const e = t ? t.env[i] : null;
      if (m.envMap !== e) { m.envMap = e; m.needsUpdate = true; }
      m.envMapIntensity = 1; m.userData.shAan.value = t ? 1 : 0;
      if (t) t.sh[i].forEach((c, j) => m.userData.sh[j].copy(c));
    }
  }
  async function vangKamer() {
    kubusNodig = false;
    const t0 = performance.now();
    scene.environment = env.hdri; scene.environmentRotation.y = Math.PI; scene.environmentIntensity = 0.6 * IJK.omgeving;
    const { B, sx } = ruimte;
    kubusCam[0].position.copy(B2T(B / 2, -1.4 * sx, 1.3)); kubusCam[1].position.copy(B2T(B / 2, 1.8 * sx, 1.3));
    let opn = null;
    for (let n = 0; n < (IJK.bounces ?? 3); n++) {
      zetStaat(opn);
      opname = true;
      if (deur) deur.visible = false; if (platen) platen.visible = false;
      kubusCam[0].update(renderer, scene); kubusCam[1].update(renderer, scene);
      opname = false;
      if (deur) deur.visible = true; if (platen) platen.visible = true;
      zetStaat(getoond);
      const nieuw = kubus.map((k) => pmrem.fromCubemap(k.texture).texture);
      const sh = await Promise.all(kubus.map((k) => LightProbeGenerator.fromCubeRenderTarget(renderer, k)));
      if (opn) for (const t of opn.env) t.dispose();
      opn = { env: nieuw, sh: sh.map((p) => p.sh.coefficients.map((c) => c.clone())) };
    }
    const oud = getoond; getoond = opn; zetStaat(getoond);
    if (oud) for (const t of oud.env) t.dispose();
    opnameMs = performance.now() - t0;
  }

  // ------------------------------------------------ tekenen
  let maatW = 0, maatH = 0, gevraagd = false;
  function maat() {
    const w = houder.clientWidth || 480, h = Math.round(w * 1.25), dpr = Math.min(2, devicePixelRatio || 1);
    const W = IJK.vast || Math.min(1200, Math.round(w * dpr)), H = Math.round(W * 1.25);
    if (W !== maatW || H !== maatH) { maatW = W; maatH = H; renderer.setSize(W, H, false); rt.setSize(W, H); }
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = 0.8; camera.updateProjectionMatrix();
    return h;
  }
  let laatsteMs = 0;
  function render() {
    gevraagd = false;
    if (!ruimte) return;
    const t0 = performance.now();
    maat();
    toon.mat.uniforms.uExp.value = IJK.belichting; U_VERZ.value = IJK.verzadiging;
    M.vloer.userData.spec.value = M.vloerA.userData.spec.value = IJK.vloerGlans;
    // schaduwkaarten enkel opnieuw na een wijziging van de kamer of de deur (niet bij het rondkijken)
    if (schaduwNodig) { renderer.shadowMap.needsUpdate = true; schaduwNodig = false; }
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    if (deur) deur.visible = true; if (platen) platen.visible = true;
    renderer.setRenderTarget(null); renderer.render(toon.sc, toon.cam);
    laatsteMs = performance.now() - t0;
    // daarna de kamer opnieuw opnemen (gebruikt de schaduwkaarten van dit beeld)
    if (kubusNodig && !vangt) { vangt = vangKamer().then(() => { vangt = null; vraag(); }); }
  }
  const vraag = () => { if (!gevraagd) { gevraagd = true; requestAnimationFrame(render); } };
  controls.addEventListener('change', () => { binnen(); vraag(); });
  new ResizeObserver(() => vraag()).observe(houder);

  // gsm/tablet: vegen scrollt de pagina; met de knop zet je het draaien aan (zoals kamer.mjs)
  if (matchMedia('(pointer: coarse)').matches) {
    const knop = document.createElement('button');
    knop.type = 'button'; knop.className = 'draaiknop';
    const slot = (aan) => { controls.enabled = aan; renderer.domElement.style.touchAction = aan ? 'none' : 'pan-y'; knop.textContent = aan ? 'Klaar' : 'Draaien in 3D'; knop.setAttribute('aria-pressed', String(aan)); houder.classList.toggle('draait', aan); };
    knop.addEventListener('click', () => slot(!controls.enabled));
    houder.append(knop); slot(false);
  }

  return {
    canvas: renderer.domElement, renderer, scene, camera, controls, M, IJK,
    /** k = { stijl, B, H (mm), view, ral, afw, glas }; bouwt opnieuw wat veranderd is; geeft de bouwtijd in ms */
    toon(k) {
      const t0 = performance.now();
      const vorig = st; st = { ...k };
      const o = maakOntwerp(k.stijl, k.B, k.H);
      const B = k.B / 1000, H = k.H / 1000, s = Math.max(0.55 + 0.45 * B, H / 2.4); // 1 bij 1000 x 2400 (de Blender-camera)
      const ks = `${k.B}|${k.H}`;
      if (ks !== kamerSleutel) { bouwKamer(B, H, s); kamerSleutel = ks; kubusNodig = true; }
      if (!vorig || vorig.stijl !== k.stijl || vorig.B !== k.B || vorig.H !== k.H) bouwDeur(o);
      zetUiterlijk(k); zetHoek(); schaduwNodig = true;
      if (!vorig || vorig.view !== k.view || vorig.B !== k.B || vorig.H !== k.H) zetZicht(k.view);
      const ms = performance.now() - t0;
      vraag();
      return { ms, o };
    },
    herstel() { if (st) zetZicht(st.view); vraag(); },
    opnieuw() { zetLampen(); kubusNodig = true; schaduwNodig = true; vraag(); },
    render, vraag, klaar: async () => { render(); while (vangt || kubusNodig) { await vangt; if (kubusNodig && !vangt) render(); } render(); },
    get laatsteMs() { return laatsteMs; },
    get opnameMs() { return opnameMs; },
  };
}
