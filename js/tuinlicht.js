// De late zon in de tuin van Cam Leon (tuin.js), die midden in de stad ligt. De huizen eromheen houden de echte zon tegen, dus hier schijnt dezelfde zon van de stad tussen de huizen aan de westkant door: in warme banen over de grond, met lange schaduwen.
// Er komt geen lamp bij. De tuin rekent een keer uit wat waar in de schaduw staat (bak), en zijn stoffen kijken daarin (stof) in plaats van in de schaduwkaart van de stad. De schaduw van de held en van wat er beweegt komt uit de kaart die de stad toch al om hem heen tekent.
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { ZON } from './stadbak.js';
import { heel, moe } from './knip.js';
const D = v3(ZON.x, ZON.y, ZON.z).normalize(), R = v3(0, 1, 0).cross(D).normalize(), U = D.clone().cross(R), N = 1024;
// tussen de huizen aan de westkant door: hoe hoog de schaduwrand daar ligt, van achter in de tuin naar voren. x = de westmuur
export const WEST = -11.4, GLOB = /* glsl */`
varying vec3 vTu; uniform highp sampler2D tuKaart; uniform vec3 tuD, tuR, tuU, tuLamp; uniform vec4 tuVak; uniform float tuHeel, tuKracht;
float tuRand(float z) { return 3.7 - 3.1 * smoothstep(-6.6, -5.4, z) * (1. - smoothstep(-2.3, -1.5, z)) - 1.5 * smoothstep(-1.2, -.2, z) * (1. - smoothstep(1.9, 2.5, z)) - 3.2 * smoothstep(3.1, 3.9, z) * (1. - smoothstep(6.1, 7.2, z)); }
float tuPunt(ivec2 i, float d) { vec2 q = texelFetch(tuKaart, clamp(i, ivec2(0), ivec2(${N - 1})), 0).rg; return step(max(q.r, q.g * tuHeel), d); }
float tuZacht(vec2 u, float d) { vec2 g = u * ${N}. - .5, f = fract(g); ivec2 i = ivec2(floor(g)); return mix(mix(tuPunt(i, d), tuPunt(i + ivec2(1, 0), d), f.x), mix(tuPunt(i + ivec2(0, 1), d), tuPunt(i + ivec2(1, 1), d), f.x), f.y); }
float tuZon(vec3 n) {
  vec3 p = vTu + n * .05; float t = (p.x - (${WEST.toFixed(1)})) / -tuD.x, h = p.y + tuD.y * t, z = p.z + tuD.z * t, r = tuRand(z), s = .10 + .022 * max(t, 0.), k = smoothstep(r - s, r + s, h); if (k <= 0.) return 0.;
  vec2 u = (vec2(dot(p, tuR), dot(p, tuU)) - tuVak.xy) / tuVak.zw; float d = dot(p, tuD) + .05; vec2 e = vec2(.7 / ${N}.); k *= (tuZacht(u + e * vec2(-1., -.4), d) + tuZacht(u + e * vec2(.4, -1.), d) + tuZacht(u + e * vec2(1., .4), d) + tuZacht(u + e * vec2(-.4, 1.), d)) * .25; return k;
}
`;
export class TuinZon {
  // weg = waar de tuin in de wereld ligt, lamp = de geleende lamp die alleen de held verlicht: de tuin zelf doet er niet aan mee (in maten van de tuin)
  constructor(weg, lamp = null) { this.u = { tuKaart: { value: null }, tuD: { value: D }, tuR: { value: R }, tuU: { value: U }, tuVak: { value: new T.Vector4(0, 0, 1, 1) }, tuHeel: { value: 1 }, tuKracht: { value: 1.55 } /* hoeveel feller dan de zon van de stad: de grond ligt plat en vangt laag licht slecht */, tuLamp: { value: v3(0, -999, 0) }, tuWeg: { value: weg.clone() } }; if (lamp) this.u.tuLamp.value.copy(lamp).add(weg); }
  // vast = de driehoeken die altijd blijven, los = die er na de klap niet meer zijn (lijsten met getallen, in maten van de tuin)
  *bak_(vast, los = []) {
    const kaart = new Float32Array(N * N * 2).fill(-999), al = [...vast, ...los]; let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9; for (const p of al) { if (moe()) yield; for (let i = 0; i < p.length; i += 3) { if (!(i % 192) && moe()) yield; const x = p[i], y = p[i + 1], z = p[i + 2], u = x * R.x + y * R.y + z * R.z, v = x * U.x + y * U.y + z * U.z; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; } } if (moe()) yield; u0 -= .1; v0 -= .1; const B = u1 + .1 - u0, H = v1 + .1 - v0; this.u.tuVak.value.set(u0, v0, B, H);
    const teken = function* (p, k) { for (let i = 0; i < p.length; i += 9) { if (moe()) yield; const q = [0, 3, 6].map(j => { const x = p[i + j], y = p[i + j + 1], z = p[i + j + 2]; return [(x * R.x + y * R.y + z * R.z - u0) / B * N, (x * U.x + y * U.y + z * U.z - v0) / H * N, x * D.x + y * D.y + z * D.z]; }), [a, b, c] = q, o = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(o) < 1e-7) continue; const X0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) - .5)), X1 = Math.min(N - 1, Math.ceil(Math.max(a[0], b[0], c[0]) - .5)), Y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) - .5)), Y1 = Math.min(N - 1, Math.ceil(Math.max(a[1], b[1], c[1]) - .5)); for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const px = x + .5, py = y + .5, e = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / o, f = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / o, g = 1 - e - f; if (e < -.02 || f < -.02 || g < -.02) continue; const d = e * a[2] + f * b[2] + g * c[2], n = (y * N + x) * 2 + k; if (d > kaart[n]) kaart[n] = d; } } };
    if (moe()) yield; for (const p of vast) { if (moe()) yield; yield* teken(p, 0); } for (const p of los) { if (moe()) yield; yield* teken(p, 1); } const t = new T.DataTexture(kaart, N, N, T.RGFormat, T.FloatType); if (moe()) yield; t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; this.u.tuKaart.value = t; return this;
  }
  // een stof van de tuin: de zon door de huizen heen, met de schaduw van de tuin zelf en die van de held
  stof(m) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = 'varying vec3 vTu; uniform vec3 tuWeg;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 q = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
  q = instanceMatrix * q;
  #endif
  vTu = (modelMatrix * q).xyz - tuWeg; }`); const L = T.ShaderChunk.lights_fragment_begin; let n = 0; const licht = L.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \],([^;]*?)\) : 1\.0;/, (r, a) => { n++; return `if (UNROLLED_LOOP_INDEX == 0) directLight.color *= tuZonK * tuKracht; else directLight.color *= receiveShadow ? getShadow( directionalShadowMap[ i ],${a}) : 1.0;`; }).replace(/getPointLightInfo\( pointLight, geometryPosition, directLight \);/, r => { n++; return r + ' if (distance(pointLight.position, tuLampZ) < .5) directLight.color = vec3(0.);'; }); if (n !== 2) console.error('tuinlicht: de lichtregels van three zijn veranderd', n);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n').replace('void main() {', GLOB + 'void main() {').replace('#include <lights_fragment_begin>', `vec3 tuLampZ = (viewMatrix * vec4(tuLamp, 1.)).xyz; float tuZonK = tuZon(inverseTransformDirection(normal, viewMatrix));
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
  { DirectionalLightShadow q = directionalLightShadows[1]; tuZonK = min(tuZonK, getShadow(directionalShadowMap[1], q.shadowMapSize, q.shadowIntensity, q.shadowBias, q.shadowRadius, vDirectionalShadowCoord[1])); }
  #endif
  ` + licht); }; m.customProgramCacheKey = () => 'tuinzon'; m.needsUpdate = true; return m;
  }
}
