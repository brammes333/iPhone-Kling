// De basis van een plek die helemaal in code gemaakt is (tuin.js, brughuis.js): bakken voor de vormen, draden en vliezen, geverfde borden, rook, en alles samen in een paar tekenopdrachten.
import * as T from 'three';
import { Bak, v3, glad, TAU, zaai } from './rioolbak.js';
import { borden_, BORD } from './straathuis.js';
import { heel, moe, stuks } from './knip.js';
export const mix = (a, b, u) => a + (b - a) * u, OP = v3(0, 1, 0);
// getallen die bij hetzelfde begin altijd hetzelfde zijn, zodat een plek er elke keer precies zo uitziet
export function toeval(zaad) { let z = zaad; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647; return { nu: () => z, rnd, tus: (a, b) => a + (b - a) * rnd(), kies: L => L[Math.floor(rnd() * L.length)] }; }
// losse stenen waar de camera doorheen mag: wat vlak voor de camera of tussen hem en de held zit, valt in stipjes weg (GAT.held = de held in de wereld, GAT.aan = 0 in een film). De schaduw blijft
export const GAT = { held: { value: new T.Vector3() }, aan: { value: 0 } };
const doorkijk = m => { m.onBeforeCompile = s => { s.uniforms.gatH = GAT.held; s.uniforms.gatA = GAT.aan; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGat;').replace('#include <project_vertex>', '#include <project_vertex>\nvGat = mvPosition.xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGat; uniform vec3 gatH; uniform float gatA;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (gatA > .01) { vec3 h = (viewMatrix * vec4(gatH, 1.)).xyz; float t = dot(vGat, h) / max(dot(h, h), .01), d = length(vGat - h * t), r = mix(.55, 1.05, clamp(t, 0., 1.)), k = t > 0. ? max(smoothstep(r * .55, r, d), smoothstep(.80, .95, t)) : 1.; k = min(k, smoothstep(.5, 1.5, length(vGat))); k = mix(1., k, gatA); vec2 q = floor(gl_FragCoord.xy); if (k < fract(52.9829189 * fract(dot(q, vec2(.06711056, .00583715)))) * .98 + .01) discard; }`); }; return m; };
const STOF = {
  mat: () => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .92, metalness: 0, side: T.DoubleSide }),
  los: () => doorkijk(STOF.mat()), losfel: () => doorkijk(STOF.fel()),
  staal: () => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .50, metalness: .30, side: T.DoubleSide }),
  fel: () => new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide }),
  glas: () => new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .26, roughness: .2, metalness: 0, side: T.DoubleSide, depthWrite: false }),
  bord: null /* die maakt klaar() zelf: het vel met borden tekenen gaat in hapjes */
};
export class Plek {
  constructor(ouder, zaad) { zaai(zaad); this.w = new T.Group(); ouder.add(this.w); this.t = 0; this.B = Object.fromEntries(Object.keys(STOF).map(n => [n, new Bak()])); this.draad = []; this.vlies = { p: [], a: [] }; this.wolk = []; }
  // een dun vel: een driehoek met een eigen dekking per hoek
  vel(a, b, c, ka, kb = ka, kc = ka) { this.vlies.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); this.vlies.a.push(ka, kb, kc); }
  // een lijn die doorhangt. Geeft de punten terug, om iets aan te hangen
  lijn(a, b, zak, n = 14, kl = '#2b2523', r = .014) { const L = []; for (let i = 0; i <= n; i++) { const t = i / n; L.push(v3(mix(a.x, b.x, t), mix(a.y, b.y, t) - zak * 4 * t * (1 - t), mix(a.z, b.z, t))); if (i) this.B.mat.staaf(L[i - 1], L[i], r, kl, 3); } return L; }
  // een geverfd bord uit het vel van de drukke straat
  bord(naam, p, [b, h], yaw, scheef = 0) { const i = BORD.indexOf(naam), u0 = (i % 4) / 4, v1 = 1 - Math.floor(i / 4) / 8, M = new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(new T.Euler(0, yaw, scheef, 'YXZ')), v3(1, 1, 1)), P = (x, y, z) => v3(x, y, z).applyMatrix4(M), e = .004; this.B.mat.doos(p, [b + .08, h + .08, .05], yaw, '#5a432d', 0, scheef); this.B.bord.vlak(P(-b / 2, -h / 2, .032), P(b / 2, -h / 2, .032), P(b / 2, h / 2, .032), P(-b / 2, h / 2, .032), '#ffffff', P(0, 0, 9), [[u0 + e, v1 - 1 / 8 + e], [u0 + 1 / 4 - e, v1 - 1 / 8 + e], [u0 + 1 / 4 - e, v1 - e], [u0 + e, v1 - e]], .02); }
  // golfplaat tussen vier hoeken: a naar b loopt over de ribbels heen
  golfplaat(a, b, c, d, kleuren, kies, n = 16, diep = .05) { const N = v3().subVectors(b, a).cross(v3().subVectors(d, a)).normalize().multiplyScalar(diep), L = (p, q, i) => p.clone().lerp(q, i / n).addScaledVector(N, i % 2); for (let i = 0; i < n; i++) this.B.mat.vlak(L(a, b, i), L(a, b, i + 1), L(d, c, i + 1), L(d, c, i), kies(kleuren), null, null, .06); }
  // vorm op zijn plek: s = schaal, e = draaiing
  vorm(bak, geo, kl, p, e = [0, 0, 0], s = [1, 1, 1], ruis) { this.B[bak].vorm(geo, kl, new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(new T.Euler(e[0], e[1], e[2], 'YXZ')), v3(...s)), ruis); }
  // alles wat vaststaat in een paar tekenopdrachten. draad en vlies = hoe goed je de losse draden en vellen ziet
  klaar(...a) { return heel(this.klaar_(...a)); }
  *klaar_({ draad = .3, vlies = 1, kleur = '#f1e2c8' } = {}) {
    const { w } = this; for (const n in STOF) { if (moe()) yield; const q = yield* this.B[n].mesh_(n === 'bord' ? new T.MeshStandardMaterial({ map: yield* borden_(), vertexColors: true, roughness: .9 }) : STOF[n]()); if (!q) continue; q.castShadow = n === 'mat' || n === 'staal' || n === 'los'; q.receiveShadow = n !== 'fel' && n !== 'losfel'; q.frustumCulled = false; w.add(q); this[n + 'Mesh'] = q; }
    if (moe()) yield; if (this.draad.length) { const p = new Float32Array(this.draad.length * 3); yield* stuks(this.draad, (q, i) => p.set([q.x, q.y, q.z], i * 3)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: kleur, transparent: true, opacity: draad, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 3; w.add(m); }
    if (moe()) yield; if (this.vlies.a.length) { const c = new T.Color(kleur), k = new Float32Array(this.vlies.a.length * 4), g = new T.BufferGeometry(); yield* stuks(this.vlies.a, (a, i) => k.set([c.r, c.g, c.b, a * vlies], i * 4)); g.setAttribute('position', new T.Float32BufferAttribute(this.vlies.p, 3)); g.setAttribute('color', new T.BufferAttribute(k, 4)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 2; w.add(m); }
    if (moe()) yield; this.B = this.draad = this.vlies = null;
  }
  // de lucht: een koepel in warme smog, en de stad verder weg in lagen (hoe verder, hoe lichter). kl = laag, midden, hoog, zon, smog, en de twee kanten van een toren. rijen = [z, hoeveel smog, hoogte, breedte]
  koepel(...a) { return heel(this.koepel_(...a)); }
  *koepel_(zon, kl, rijen, [van, tot], { tus }) {
    const R = 240, n = 48, rij = [-.12, 0, .06, .13, .22, .34, .5, .75, 1.1, 1.571], p = [], k = [], c = new T.Color(), K = Object.fromEntries(Object.entries(kl).map(([n, q]) => [n, new T.Color(q)])), Z = v3(zon.x, zon.y * .62, zon.z).normalize(), tint = (a, h) => { const z = Math.max(0, v3(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)).dot(Z)); return c.copy(K.laag).lerp(K.mid, glad(.10, .55, h)).lerp(K.hoog, glad(.5, 1.3, h)).multiplyScalar(.92 + .42 * z ** 5).lerp(K.zon.clone().multiplyScalar(2), .78 * z ** 22); }, P = (a, h) => [Math.sin(a) * Math.cos(h) * R, Math.sin(h) * R - 2, Math.cos(a) * Math.cos(h) * R], vier = (A, f) => { for (const q of [0, 1, 2, 0, 2, 3]) { p.push(...A[q]); const e = f(q); k.push(e.r, e.g, e.b); } };
    if (moe()) yield; for (let j = 0; j < rij.length - 1; j++) { if (moe()) yield; for (let i = 0; i < n; i++) { if (moe()) yield; const a = i / n * TAU, b = (i + 1) / n * TAU, Q = [[a, rij[j]], [b, rij[j]], [b, rij[j + 1]], [a, rij[j + 1]]]; vier(Q.map(q => P(...q)), q => tint(...Q[q])); } }
    if (moe()) yield; for (const [z0, m, hg, d] of rijen) { if (moe()) yield; for (let x = van; x < tot; x += d * tus(.8, 1.3)) { if (moe()) yield; const z = z0 + tus(-6, 6), b = d * tus(.22, .40), h = hg * tus(.45, 1), D = K.donker.clone().lerp(K.smog, m), L = K.licht.clone().lerp(K.smog, m); vier([[x - b, -3, z + b], [x + b, -3, z + b], [x + b, h, z + b], [x - b, h, z + b]], () => D); for (const s of [-1, 1]) vier([[x + s * b, -3, z - b], [x + s * b, -3, z + b], [x + s * b, h, z + b], [x + s * b, h, z - b]], () => L); } }
    if (moe()) yield; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); if (moe()) yield; const m = this.hemel = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })); if (moe()) yield; m.frustumCulled = false; this.w.add(m);
  }
  // banen licht die schuin naar beneden vallen. L = [plek waar hij begint, halve breedte, hoe sterk], naar = de kant op, zij = hoe hij breed is
  stralen(L, naar, zij, kl = '#ffcc85') {
    const q = [], a = [], c = new T.Color(kl), Z = zij.clone().normalize(); for (const [van, b, sterk] of L) { const tot = van.clone().add(naar), s = Z.clone().multiplyScalar(b); for (const [u, w] of [[-1, 0], [0, 1]]) { const E = [[van.clone().addScaledVector(s, u), u ? 0 : sterk], [van.clone().addScaledVector(s, w), w ? 0 : sterk], [tot.clone().addScaledVector(s, w * 1.8), 0], [tot.clone().addScaledVector(s, u * 1.8), 0]]; for (const e of [0, 1, 2, 0, 2, 3]) { q.push(...E[e][0].toArray()); a.push(c.r, c.g, c.b, E[e][1]); } } }
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); e.setAttribute('color', new T.Float32BufferAttribute(a, 4)); const m = new T.Mesh(e, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = 5; this.w.add(m);
  }
  // rook die opstijgt uit een paar plekken. n = hoeveel wolken, hoog = hoe ver ze komen, maat = hoe groot ze beginnen en eindigen, wind = hoe ver ze afdrijven, sterk = hoe dicht
  rookUit(bron, { n = 12, hoog = 8, maat = [.7, 4.9], wind = [2.4, .8], sterk = .62, van = '#3f3532', naar = '#d8a57c', v = .085 } = {}, { rnd, tus }) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = rnd() * 30, r = tus(14, 32), q = x.createRadialGradient(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 0, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r); q.addColorStop(0, 'rgba(255,255,255,.17)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }
    const map = new T.CanvasTexture(c), o = { hoog, maat, wind, sterk, van: new T.Color(van), naar: new T.Color(naar), v }; for (let i = 0; i < n * bron.length; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 4; this.w.add(s); this.wolk.push({ s, o, b: bron[i % bron.length], t: rnd(), f: rnd() * TAU, d: rnd() < .5 ? 1 : -1 }); }
  }
  // het licht van een plek: een zon met schaduw (maat = hoe ver die reikt), de lucht, en losse lampen [kleur, sterkte, bereik, plek]
  lampen({ zon, kleur, sterk, maat = 18, lucht, vul, los = [] }) { const L = new T.Group(), z = new T.DirectionalLight(kleur, sterk); z.position.copy(zon).multiplyScalar(maat * 2.4); z.castShadow = true; z.shadow.mapSize.set(4096, 4096); Object.assign(z.shadow.camera, { left: -maat, right: maat, top: maat, bottom: -maat, near: 2, far: maat * 5 }); z.shadow.bias = -.0004; z.shadow.normalBias = .035; L.add(z, z.target, new T.HemisphereLight(...lucht)); if (vul) { const v = new T.DirectionalLight(vul[0], vul[1]); v.position.copy(vul[2]); L.add(v); } this.los = los.map(([k, s, r, p]) => { const q = new T.PointLight(k, s, r, 1.7); q.position.copy(p); L.add(q); return q; }); this.w.add(L); return L; }
  walm(dt) { for (const q of this.wolk) { const { o, s } = q, t = q.t = (q.t + dt * o.v) % 1; s.position.set(q.b.x + o.wind[0] * t * t + .06 * o.hoog * Math.sin(q.f + t * 4), q.b.y + o.hoog * t, q.b.z + o.wind[1] * t + .05 * o.hoog * Math.cos(q.f + t * 3)); s.scale.setScalar(mix(...o.maat, t)); s.material.rotation = q.f + q.d * t * .9; s.material.opacity = o.sterk * glad(0, .10, t) * (1 - glad(.35, 1, t)); s.material.color.copy(o.van).lerp(o.naar, glad(.05, .6, t)); } }
  stap(dt) { this.t += dt; this.walm(dt); }
}
