// De kringen door het zand van de vechtkuil: elke stamp van de neushoorn in het midden stuurt een ronde golf naar buiten, tot aan de wand. Ze komen zo dicht achter elkaar dat springen niet helpt.
// De regels zijn van de natuurkundestap (natuur): een kring raakt iedereen die laag bij de grond is als hij bij zijn voeten is. Wie met zijn zwaard in het hout hangt is altijd veilig. Zweven helpt niet: het zand slaat hoog op.
// Het beeld: het zand van kooi.js golft echt mee (golfU in de zandshader), met een gloeiende kam, opspringend zand (een hoop punten) en planken die rammelen als hij bij de wand is.
import * as T from 'three';
import { v3 } from './rioolbak.js';
export const GOLF = { n: 14, v: 9.4, van: .7, tot: 12.1, hoog: 1.6, zweef: 4.8, breed: .42, op: .95 }; // hoeveel kringen er tegelijk kunnen zijn, hoe snel (m/s), waar hij begint en ophoudt, hoe hoog je voeten moeten zijn (en als je zweeft), hoe breed hij raakt, en hoe hoog het zand golft
export class Golven {
  constructor(kooi) {
    this.kooi = kooi; this.L = []; this.nr = 0; const n = 90, p = new Float32Array(GOLF.n * n * 3), a = new Float32Array(GOLF.n * n * 4); for (let i = 0; i < GOLF.n * n; i++) a.set([(i / GOLF.n | 0) / n * Math.PI * 2 + Math.random() * .07, i % GOLF.n, Math.random(), Math.random()], i * 4);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aQ', new T.BufferAttribute(a, 4)); const m = this.punt = new T.Points(g, new T.ShaderMaterial({ uniforms: { uG: kooi.golfU, uH: kooi.schermH, uL: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aQ; uniform vec3 uG[${GOLF.n}]; uniform float uH; varying float k, w;
      void main() { vec3 q = uG[int(aQ.y + .5)]; float na = aQ.z * 1.9, r = q.x - na, u = na / 1.9, h = q.y * (.65 + 3.6 * aQ.w * u * (1.1 - u) * 1.6 + .25 * aQ.w); vec3 P = vec3(sin(aQ.x) * r, h, cos(aQ.x) * r); k = r < .5 || r > 11.35 ? 0. : q.y * (1. - u * u) * (.35 + .65 * aQ.w); w = q.z * (1. - u); vec4 v = modelViewMatrix * vec4(P, 1.); gl_Position = projectionMatrix * v; gl_PointSize = uH * (.10 + .34 * aQ.w * (.4 + u)) / max(.6, -v.z); if (k <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`, fragmentShader: 'uniform float uL; varying float k, w; void main() { vec2 c = gl_PointCoord - .5; float a = max(0., 1. - dot(c, c) * 4.); gl_FragColor = vec4(mix(vec3(.42, .27, .13), vec3(.95, .42, .12), w * .55) * uL, a * a * k * .55); }' })); m.frustumCulled = false; m.renderOrder = 3; m.visible = false; kooi.w.add(m);
  }
  wis() { this.L.length = 0; this.beeld(); }
  // een nieuwe kring. k = hoe hard (1 = gewoon), laatste = de laatste van een reeks
  nieuw(k = 1, laatste = false) { if (this.L.length >= GOLF.n) this.L.shift(); const slot = [...Array(GOLF.n).keys()].find(i => !this.L.some(g => g.slot === i)) ?? 0, g = { r: GOLF.van, k, slot, nr: ++this.nr, laatste }; this.L.push(g); return g; }
  get druk() { return this.L.length > 0; }
  // hoe lang tot de laatste kring bij de wand is
  get rest() { let t = 0; for (const g of this.L) t = Math.max(t, (GOLF.tot - g.r) / GOLF.v); return t; }
  // elke natuurkundestap. p = de voeten van de held in maten van de kuil, veilig = hij hangt aan zijn zwaard. raak(g, richting) als een kring hem pakt, wand(g) als hij bij de planken is
  natuur(DT, p, { veilig, zweeft, raak, wand, langs }) {
    if (!this.L.length) return; const d = Math.hypot(p.x, p.z), hoog = zweeft ? GOLF.zweef : GOLF.hoog; for (const g of this.L) {
      g.r += GOLF.v * DT; const bij = Math.abs(d - g.r) < GOLF.breed; if (bij && !g.mij && !veilig && p.y < hoog) { const l = d || 1; if (raak(g, d > .2 ? { x: p.x / l, y: 0, z: p.z / l } : { x: 0, y: 0, z: 1 }) !== 'niets') g.mij = true; } if (!g.langs && g.r > d) { g.langs = true; langs?.(g); } if (!g.wand && g.r > 11.0) { g.wand = true; wand?.(g); } }
    if (this.L[0].r > GOLF.tot) this.L = this.L.filter(g => g.r <= GOLF.tot);
  }
  // elk beeld: de zandshader en de punten krijgen de stand
  beeld(rest = 0) { const U = this.kooi.golfU.value; for (const u of U) u.set(-9, 0, 0); for (const g of this.L) { const r = g.r + rest * GOLF.v, op = Math.min(1, (g.r - .3) / 1.6), af = Math.min(1, Math.max(0, (GOLF.tot - g.r) / .8)); U[g.slot].set(r, GOLF.op * g.k * op * (.35 + .65 * af), g.k * Math.min(1, op + .3) * af); } this.punt.visible = this.L.length > 0; }
}
