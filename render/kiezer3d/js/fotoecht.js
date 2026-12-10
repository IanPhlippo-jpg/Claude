// Fotoechte weergave van TD-01 Strak 1000 x 2400: de vooraf gerenderde Blender-lagen samengesteld in WebGL2, zoals de
// bestaande keuzepagina (render/lagen/kiezer/index.html), hier als module voor een eigen canvas.
import { RAL } from './opties.js';

const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uBase0, uB45, uB95, uF0, uF45, uF95, uG0, uG45, uG95, uDec, uFwd;
uniform highp sampler3D uLut;
uniform ivec4 rB45, rB95, rF0, rF45, rF95, rG0, rG45, rG95;
uniform int uH, uF, uG; uniform vec3 uC; uniform float uLutN;
out vec4 o;
float d1(float v) { return texelFetch(uDec, ivec2(int(v * 255.0 + 0.5), 0), 0).r; }
vec3 dec(vec3 v) { return vec3(d1(v.r), d1(v.g), d1(v.b)); }
vec4 laag(sampler2D t, ivec4 r, ivec2 px) {
  ivec2 q = px - r.xy;
  if (r.z == 0 || q.x < 0 || q.y < 0 || q.x >= r.z || q.y >= r.w) return vec4(0.0);
  vec4 s = texelFetch(t, q, 0); return vec4(dec(s.rgb), s.a);
}
float fwd1(float L) {
  float u = clamp((log2(max(L, 0.0) + exp2(-20.0)) + 20.0) / 25.0, 0.0, 1.0) * 1023.0;
  int i = min(int(u), 1022); float f = u - float(i);
  return mix(texelFetch(uFwd, ivec2(i, 0), 0).r, texelFetch(uFwd, ivec2(i + 1, 0), 0).r, f);
}
void main() {
  ivec2 px = ivec2(int(gl_FragCoord.x), uH - 1 - int(gl_FragCoord.y));
  vec3 I0 = dec(texelFetch(uBase0, px, 0).rgb);
  vec4 a = laag(uB45, rB45, px); vec3 I45 = mix(I0, a.rgb, a.a);
  a = laag(uB95, rB95, px); vec3 I95 = mix(I0, a.rgb, a.a);
  vec3 N0 = I0, N45 = I45, N95 = I95; const float lam = 0.45 / 0.95;
  if (uF == 1) { vec4 v0 = laag(uF0, rF0, px), v4 = laag(uF45, rF45, px), v9 = laag(uF95, rF95, px);
    vec3 d0 = v0.a * (v0.rgb - I0), d9 = v9.a * (v9.rgb - I95); N0 += d0; N95 += d9;
    N45 += rF45.z > 0 ? v4.a * (v4.rgb - I45) : (1.0 - lam) * d0 + lam * d9; }
  if (uG == 1) { vec4 v0 = laag(uG0, rG0, px), v4 = laag(uG45, rG45, px), v9 = laag(uG95, rG95, px);
    vec3 d0 = v0.a * (v0.rgb - I0), d9 = v9.a * (v9.rgb - I95); N0 += d0; N95 += d9;
    N45 += rG45.z > 0 ? v4.a * (v4.rgb - I45) : (1.0 - lam) * d0 + lam * d9; }
  vec3 c = uC, t = c / 0.95;
  vec3 C = ((N95 - N45) / 0.5 - (N95 - N0) / 0.95) / 0.45;
  vec3 L = max(N0 + (N95 - N0) * t + C * (c * c - 0.95 * c), 0.0) * 0.35;
  vec3 e = clamp(vec3(fwd1(L.r), fwd1(L.g), fwd1(L.b)), 0.0, 1.0);
  vec3 uvw = (e * (uLutN - 1.0) + 0.5) / uLutN;
  o = vec4(texture(uLut, uvw).rgb, 1.0);
}`;

function lin(hex) { return [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }

/** de AgX-tabellen (Blender, AgX - Medium High Contrast) uit assets/agx.json + agx.b64.txt: { m, a (Float32Array) } */
let tabelData = null;
export function laadAgx() {
  return (tabelData ??= Promise.all([fetch('assets/agx.json').then((r) => r.json()), fetch('assets/agx.b64.txt').then((r) => r.text())])
    .then(([m, t]) => ({ m, a: new Float32Array(Uint8Array.from(atob(t.trim()), (ch) => ch.charCodeAt(0)).buffer) })));
}

export function maakFoto(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ploc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(ploc); gl.vertexAttribPointer(ploc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  function tex2d(w, h, ifmt, fmt, type, data) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (data instanceof ImageBitmap) gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, fmt, type, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
    return t;
  }
  const LEEG = tex2d(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const cache = new Map();
  const laadTex = (url) => {
    if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); })
      .then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((bm) => tex2d(0, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bm)));
    return cache.get(url);
  };
  const metas = {};
  const meta = (view) => (metas[view] ??= fetch(`assets/foto/${view}/lagen.json`).then((r) => r.json()));
  const tabellen = laadAgx().then(({ m, a }) => {
    const dec = tex2d(256, 1, gl.R32F, gl.RED, gl.FLOAT, a.subarray(m.dec[0], m.dec[0] + m.dec[1]));
    const fwd = tex2d(1024, 1, gl.R32F, gl.RED, gl.FLOAT, a.subarray(m.fwd[0], m.fwd[0] + m.fwd[1]));
    const n = m.lutN, lut = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, lut);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGB16F, n, n, n, 0, gl.RGB, gl.FLOAT, a.subarray(m.lut[0], m.lut[0] + m.lut[1]));
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, p, v);
    return { dec, fwd, lut, n };
  });
  let volgnr = 0;
  /** st = { view: 'hoofd'|'vooraanzicht', ral, afw, glas }; geeft een Promise die klaar is als het beeld staat */
  async function teken(st) {
    const nr = ++volgnr, view = st.view;
    const r = RAL.find((x) => x.code === st.ral) ?? RAL[0], metal = r.metallic ? 1 : 0;
    const afw = (st.afw === 'fijnstructuur' && !metal) ? null : `afw_${st.afw}_m${metal}`;
    const glas = st.glas === 'helder' ? null : `glas_${st.glas}`;
    const [T, m] = await Promise.all([tabellen, meta(view)]);
    const namen = ['base_0', 'base_45', 'base_95', afw && afw + '_0', afw && afw + '_45', afw && afw + '_95', glas && glas + '_0', glas && glas + '_45', glas && glas + '_95'];
    const tex = await Promise.all(namen.map((n) => (n && m.lagen[n] ? laadTex(`assets/foto/${view}/${n}.webp`) : LEEG)));
    if (nr !== volgnr) return false;
    const [W, H] = m.size; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
    const units = [['uBase0', tex[0]], ['uB45', tex[1]], ['uB95', tex[2]], ['uF0', tex[3]], ['uF45', tex[4]], ['uF95', tex[5]], ['uG0', tex[6]], ['uG45', tex[7]], ['uG95', tex[8]], ['uDec', T.dec], ['uFwd', T.fwd]];
    units.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(n), i); });
    gl.activeTexture(gl.TEXTURE0 + 11); gl.bindTexture(gl.TEXTURE_3D, T.lut); gl.uniform1i(U('uLut'), 11);
    const rect = (n) => (n && m.lagen[n]) || [0, 0, 0, 0];
    [['rB45', 'base_45'], ['rB95', 'base_95'], ['rF0', namen[3]], ['rF45', namen[4]], ['rF95', namen[5]], ['rG0', namen[6]], ['rG45', namen[7]], ['rG95', namen[8]]].forEach(([u, n]) => gl.uniform4iv(U(u), rect(n)));
    gl.uniform1i(U('uH'), H); gl.uniform1i(U('uF'), afw ? 1 : 0); gl.uniform1i(U('uG'), glas ? 1 : 0);
    gl.uniform3fv(U('uC'), lin(r.hex)); gl.uniform1f(U('uLutN'), T.n);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
  return { teken };
}
