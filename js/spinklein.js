// De kleintjes die de robotspin roept: kleine robotspinnen, zo groot als een kat. Allemaal samen in vier tekenopdrachten. Alleen beeld en lopen, nog geen regels.
import * as T from 'three';
import { v3, klem, glad, TAU } from './rioolbak.js';
import { STAAL, kegel, plaat, bol, samen } from './robotvorm.js';
import { toeval } from './plek.js';
const { rnd, tus } = toeval(61), G = Math.PI / 180, _m = new T.Matrix4(), _n = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = v3(), _s = v3(), NUL = new T.Matrix4().makeScale(0, 0, 0);
export const KLEIN = { maat: 1, snel: 5.6, breed: .75 };
export class Kleintjes {
  constructor(ouder, hoog, n = 18, kleur = '#ff3a22') {
    this.n = n; this.hoog = hoog; this.t = 0; const S = () => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .5, metalness: .2 }), F = new T.MeshBasicMaterial({ color: kleur, toneMapped: false });
    const lijf = samen([plaat(.30, .17, .34, '#4a5369', [0, 0, .05], { top: [.7, .7], voor: [.8, .8] }), plaat(.22, .13, .18, '#5b657e', [0, -.01, .27], { voor: [.8, .7] }), bol(.19, '#3a4256', [0, .07, -.28], [1, .85, 1.25], 1), plaat(.18, .07, .22, '#5b657e', [0, .20, -.28], { top: [.5, .5] }), kegel(.03, .004, .14, STAAL.tand, [-.05, -.12, .36], [2.7, 0, 0], 4), kegel(.03, .004, .14, STAAL.tand, [.05, -.12, .36], [2.7, 0, 0], 4)]), oog = samen([[-.055, .03, .36, .034], [.055, .03, .36, .034], [-.10, .06, .31, .020], [.10, .06, .31, .020], [0, .10, -.05, .03], [0, .245, -.26, .04]].map(([x, y, z, r]) => bol(r, '#ffffff', [x, y, z], [1, 1, .7], 0)));
    /* een geknikte poot: van de heup (0) schuin omhoog en dan naar de grond, naar +x */ const st = (a, b, r0, r1, k) => { const d = v3(...b).sub(v3(...a)), l = d.length(), g = new T.CylinderGeometry(r1, r0, l, 4, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); const c = new T.Color(k), n = g.attributes.position.count, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(q, 3)); return g; }, poot = samen([st([0, 0, 0], [.27, .19, 0], .036, .042, '#343b4e'), st([.27, .19, 0], [.47, -.06, 0], .044, .026, '#5b657e'), st([.47, -.06, 0], [.56, -.24, 0], .026, .003, STAAL.tand)]);
    this.L = new T.InstancedMesh(lijf, S(), n); this.O = new T.InstancedMesh(oog, F, n); this.P = new T.InstancedMesh(poot, S(), n * 8); for (const q of [this.L, this.O, this.P]) { q.castShadow = q !== this.O; q.frustumCulled = false; ouder.add(q); for (let i = 0; i < q.count; i++) q.setMatrixAt(i, NUL); } this.r = [];
  }
  // eentje komt uit een ei bij p gesprongen
  uit(p, naar, straks = 0) { if (this.r.length >= this.n) return; const a = Math.atan2(naar.x - p.x, naar.z - p.z) + tus(-.7, .7); this.r.push({ p: p.clone(), v: v3(Math.sin(a) * tus(2, 3.6), tus(3.6, 5.6), Math.cos(a) * tus(2, 3.6)), yaw: a, t: -straks, lucht: true, f: rnd() * TAU, m: tus(.85, 1.2) * KLEIN.maat, s: tus(.8, 1.25), kant: rnd() < .5 ? 1 : -1, ver: tus(1.5, 3.2), draai: rnd() * 9 }); }
  // naar = waar ze heen willen
  stap(dt, naar) {
    this.t += dt; this.r.forEach((r, i) => {
      r.t += dt; if (r.t < 0) return; /* zit hij op de held, of is hij stuk, dan zegt spinvecht.js waar hij is */ if (r.op) return; const h = this.hoog(r.p.x, r.p.z); if (r.lucht) { r.v.y -= 18 * dt; r.p.addScaledVector(r.v, dt); if (r.p.y < h && r.v.y < 0) { r.p.y = h; r.lucht = false; r.rust = tus(.05, .35); } }
      else if (r.dood !== undefined) { r.dood += dt; r.g = 0; } else if (r.rust > 0) r.rust -= dt; else { const dx = naar.x - r.p.x, dz = naar.z - r.p.z, d = Math.hypot(dx, dz) || 1, om = glad(r.ver + 1.6, r.ver, d), w = Math.atan2(dx, dz) + om * r.kant * 1.5 + .5 * Math.sin(this.t * 3.1 * r.s + r.f), z = klem(((w - r.yaw + Math.PI * 5) % TAU) - Math.PI, -1, 1); r.yaw += z * 9 * dt; /* rennen en ineens stilstaan, net als een echte */ const g = Math.sin(this.t * 2.3 * r.s + r.f * 3) > .72 ? 0 : 1; r.g = (r.g ?? 0) + (g - (r.g ?? 0)) * Math.min(1, 16 * dt); const v = KLEIN.snel * r.s * r.g; let x = Math.sin(r.yaw) * v, y = Math.cos(r.yaw) * v; for (const q of this.r) if (q !== r && !q.lucht) { const ex = r.p.x - q.p.x, ez = r.p.z - q.p.z, l = Math.hypot(ex, ez); if (l < KLEIN.breed && l > .001) { x += ex / l * (KLEIN.breed - l) * 9; y += ez / l * (KLEIN.breed - l) * 9; } } r.p.x += x * dt; r.p.z += y * dt; r.p.y = this.hoog(r.p.x, r.p.z); r.f2 = (r.f2 ?? 0) + v * dt * 5.4; }
    }); for (let i = this.r.length - 1; i >= 0; i--) if (this.r[i].dood > 1.6) this.r.splice(i, 1); this.teken();
  }
  // allemaal weg
  leeg() { this.r.length = 0; this.teken(); }
  teken() {
    this.r.forEach((r, i) => { if (r.t < 0) return; const m = r.m * glad(0, .15, r.t) * (r.dood ? 1 - glad(1.1, 1.6, r.dood) : 1), ru = r.dood !== undefined || r.rug ? 1 : 0, kan = r.lucht ? r.t * 7 : 0, w = r.f2 ?? 0, y = (ru ? .17 : r.op ? .10 : .25) * m + (r.lucht ? 0 : .02 * Math.sin(w * 2)); _m.compose(_p.set(r.p.x, r.p.y + y, r.p.z), _q.setFromEuler(_e.set(-kan * .0 + (r.lucht ? -.4 + r.t : 0), r.yaw, .05 * Math.sin(w) + (ru ? Math.PI * glad(0, .2, r.dood ?? 1) : 0), 'YXZ')), _s.setScalar(m)); /* plat tegen hem aan */ if (r.Q) _m.compose(_p.copy(r.p), r.Q, _s.setScalar(m)); this.L.setMatrixAt(i, _m); this.O.setMatrixAt(i, _m);
      for (let k = 0; k < 8; k++) { const s = k < 4 ? 1 : -1, j = k % 4, u = w + ((j + (s > 0 ? 0 : 1)) % 2) * Math.PI + j * .3, a = (s > 0 ? 0 : Math.PI) + s * -((1.5 - j) * 36 * G) + s * -.34 * Math.sin(u) * (r.g ?? 0), til = r.lucht ? .5 : .30 * Math.max(0, Math.cos(u)) * (r.g ?? 0); _n.compose(_p.set(s * .11, 0, .12 - j * .08), _q.setFromEuler(_e.set(0, a, til, 'YXZ')), _s.setScalar(1)); this.P.setMatrixAt(i * 8 + k, _n.premultiply(_m)); } }); for (let i = this.r.length; i < (this.vol ?? 0); i++) { this.L.setMatrixAt(i, NUL); this.O.setMatrixAt(i, NUL); for (let k = 0; k < 8; k++) this.P.setMatrixAt(i * 8 + k, NUL); } this.vol = this.r.length;
    for (const q of [this.L, this.O, this.P]) q.instanceMatrix.needsUpdate = true;
  }
}
