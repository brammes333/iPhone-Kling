// Wat er nog tussen zijn arm en zijn hand zit als hij zich losrukt: aderen en zenuwen (wens van de eigenaar, 2 januari 2027: "dat hij de laatste stukjes, bloedvaten, zenuwen, lostrekt").
// Negen draden van het snijvlak aan zijn hand naar het snijvlak aan zijn arm. Hoe verder uit elkaar, hoe strakker en dunner. Knapt er een, dan schieten de twee helften terug en blijven ze hangen. Hoort bij octopusarm.js; wanneer er een knapt zegt zaalslot.js.
import * as T from 'three';
import { glad, v3 } from './robotvorm.js';
const KL = ['#8e1238', '#efc9dc', '#5b2b94', '#c22a55', '#9fe9ee', '#731034', '#efc9dc', '#a5246a', '#8a1a46'], M = 9 /* punten per helft */, Z = 5, N = KL.length, _a = v3(), _b = v3(), _c = v3(), _d = v3(), _e = v3();
export class Draden {
  constructor(S) {
    this.L = KL.map((kl, i) => ({ i, a: i * 2.4, r: i === N - 1 ? .12 : .35 + .5 * ((i * .618) % 1), dik: [.020, .008, .016, .024, .007, .018, .009, .014, .034][i], rust: .16 + .30 * ((i * .381) % 1), af: -1, hoek: i * 1.7 })); const n = N * 2 * M * Z, ix = [], kl = new Float32Array(n * 3), k_ = new T.Color(); this.P = new Float32Array(n * 3);
    for (let d = 0; d < N * 2; d++) { k_.set(KL[d >> 1]); for (let j = 0; j < M * Z; j++) k_.toArray(kl, (d * M * Z + j) * 3); for (let m = 0; m < M - 1; m++) for (let z = 0; z < Z; z++) { const o = d * M * Z, a = o + m * Z + z, b = o + m * Z + (z + 1) % Z, c = a + Z, e = b + Z; ix.push(a, b, c, b, e, c); } }
    const g = this.geo = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(kl, 3)); g.setIndex(ix); this.m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .25, side: T.DoubleSide })); this.m.frustumCulled = false; this.m.castShadow = true; this.m.visible = false; S.scene.add(this.m); this.t = 0;
  }
  begin() { for (const q of this.L) q.af = -1; this.t = 0; this.m.visible = true; }
  /* de volgende n draden knappen. Geeft terug hoeveel er nog heel zijn */ knap(n) { for (const q of this.L) if (n > 0 && q.af < 0) { q.af = this.t; n--; } return this.L.filter(q => q.af < 0).length; }
  // A en B: de matrix van de twee snijvlakken, met y = naar buiten. r = hoe dik zijn arm is, vloer = hoe hoog de grond is, kort = zo kort blijven de losse einden
  stap(dt, A, B, r, vloer, kort = 1) {
    if (!this.m.visible) return; this.t += dt; this.L.forEach((q, i) => {
      const x = Math.cos(q.a) * r * q.r, z = Math.sin(q.a) * r * q.r, a = v3(x, 0, z).applyMatrix4(A), b = v3(x, 0, z).applyMatrix4(B), l = a.distanceTo(b), slap = Math.max(0, q.rust - l), dun = Math.min(1.15, Math.sqrt(q.rust / Math.max(.05, l))), tril = Math.max(0, l - q.rust) * .012;
      for (let h = 0; h < 2; h++) { const p0 = h ? b : a, p1 = h ? a : b, u = q.af < 0 ? 0 : 1 - Math.exp(-(this.t - q.af) * 16), rest = (.10 + .5 * q.rust) * kort, R = []; _c.subVectors(p1, p0).multiplyScalar(1 / Math.max(.001, l)); for (let m = 0; m < M; m++) { const s = m / (M - 1); /* heel: van het snijvlak naar het midden */ const p = v3().lerpVectors(p0, p1, s / 2), bol = Math.sin(Math.PI * s / 2); p.y -= (slap * .75 + .02) * bol; p.x += Math.sin(q.hoek) * slap * .5 * bol; p.addScaledVector(_d.set(Math.sin(this.t * 61 + i * 2), Math.sin(this.t * 73 + i), 0), tril * bol); if (u > 0) { /* los: teruggeschoten, en het hangt */ const w = Math.exp(-(this.t - q.af) * 2.2) * s, v = _e.copy(p0).addScaledVector(_c, rest * s * .55); v.y -= rest * s * s * .9; v.x += w * .10 * Math.sin(this.t * 19 + i * 1.9) + .05 * s * Math.sin(q.hoek + h); v.z += w * .08 * Math.cos(this.t * 23 + i) + .05 * s * Math.cos(q.hoek); p.lerp(v, u); } p.y = Math.max(vloer + .012, p.y); R.push(p); }
        R.forEach((p, m) => { _a.subVectors(R[Math.min(M - 1, m + 1)], R[Math.max(0, m - 1)]).normalize(); _b.crossVectors(_a, Math.abs(_a.y) > .9 ? _d.set(1, 0, 0) : _d.set(0, 1, 0)).normalize(); _d.crossVectors(_a, _b); const s = m / (M - 1), k = q.dik * (u > .5 ? 1 - .65 * s : dun * (1 + .55 * (1 - s) ** 3)); for (let y = 0; y < Z; y++) { const w = y / Z * 6.283, c = Math.cos(w) * k, e = Math.sin(w) * k, o = (((i * 2 + h) * M + m) * Z + y) * 3; this.P[o] = p.x + _b.x * c + _d.x * e; this.P[o + 1] = p.y + _b.y * c + _d.y * e; this.P[o + 2] = p.z + _b.z * c + _d.z * e; } }); }
    }); this.geo.attributes.position.needsUpdate = true;
  }
}
export const KORT = t => 1 - .75 * glad(2.2, 3.4, t); /* straks wikkelt hij er zijn tentakel omheen */
