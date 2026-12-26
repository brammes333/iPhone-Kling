// Tanden die uit de bek van de krokodil vliegen als er een bom in afgaat. Alleen beeld: ze stuiteren op een hoop of de kade en blijven daar even liggen, of ze plonzen in het water.
import * as T from 'three';
import { PLATFORMS, WATER } from './rioolkaart.js';
import { hoogOp, opStuk, opVlot, vanVlot } from './vlot.js';
import { kegel, plaat, samen, v3 } from './robotvorm.js';
const  G_ = 15, _m = new T.Matrix4(), _q = new T.Quaternion(), _s = v3(), _p = v3();
export class Tanden {
  // veel = bij de laatste klap van de Enraged: dan vliegen ze allemaal, ook vlak langs de camera, en hebben ze een wortel in plaats van een blokje
  constructor(beeld, veel) { this.b = beeld; this.L = []; const N = this.N = veel ? 60 : 30, g = samen(veel ? [kegel(.082, .004, .46, '#efe7cf', [0, .20, 0], [0, 0, 0], 6), kegel(.052, .086, .13, '#c9bd98', [0, -.095, 0], [0, 0, 0], 6), kegel(.020, .050, .07, '#a08f6a', [0, -.19, 0], [0, 0, 0], 6)] : [kegel(.085, .006, .50, '#efe9d2', [0, .20, 0], [0, 0, 0], 5), plaat(.16, .12, .14, '#8d8a76', [0, -.10, 0], { top: [1.05, 1.05] })]); this.m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .4, emissive: '#fff2cf', emissiveIntensity: .10 }), N); this.m.frustumCulled = false; this.m.setMatrixAt(0, _m.makeScale(0, 0, 0)); this.m.count = 1; beeld.g.add(this.m); }
  erbij(p, v, s = 1, T_ = 9) { if (this.L.length >= this.N) this.L.shift(); const as = v3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); this.L.push({ p: v3(p.x, p.y, p.z), v: v3(v.x, v.y, v.z), q: new T.Quaternion().setFromAxisAngle(as, Math.random() * 6), as, w: 9 + Math.random() * 12, s, t: 0, T: T_, rust: null, n: 0 }); return this.L.at(-1); }
  // een handvol uit zijn bek: alle kanten op, het meest naar voren (yaw)
  spat(p, n, yaw) { for (let i = 0; i < n; i++) { const a = yaw + (Math.random() - .5) * 3.4, s = 2.5 + Math.random() * 5; this.erbij(p, { x: Math.sin(a) * s, y: 5 + Math.random() * 5, z: Math.cos(a) * s }, .8 + Math.random() * .4); } }
  // eentje die precies ergens neerkomt, na T tellen
  naar(p, d, tijd, s = 1.35) { const q = this.erbij(p, { x: (d.x - p.x) / tijd, y: (d.y - p.y) / tijd + G_ * tijd / 2, z: (d.z - p.z) / tijd }, s, 14); q.w = 13; return q; }
  wis() { this.L.length = 0; }
  stap(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const a = this.L[i]; a.t += dt; if (a.t > a.T) { this.L.splice(i, 1); continue; } if (a.rust) { if (a.rust.P) { if (a.rust.P.onder) { this.L.splice(i, 1); continue; } const q = opVlot(a.rust.P, a.rust.l); a.p.set(q.x, q.y, q.z); } continue; }
      a.v.y -= G_ * dt; a.p.addScaledVector(a.v, dt); a.q.premultiply(_q.setFromAxisAngle(a.as, a.w * dt)); const P = PLATFORMS.find(P => !P.onder && opStuk(P, a.p.x, a.p.z)), kade = !P && this.b.kadeBij(a.p.x, a.p.z), y = P ? hoogOp(P, a.p.x, a.p.z) : kade ? 0 : null;
      if (y !== null && a.p.y < y + .07 && a.p.y > y - .6 && a.v.y < 0) { a.p.y = y + .07; if (a.n++ > 2 || a.v.y > -1.6) { const d = v3(a.v.x || .1, 0, a.v.z || .1).normalize(); a.q.setFromUnitVectors(v3(0, 1, 0), d); a.rust = P ? { P, l: vanVlot(P, a.p) } : { P: null }; } else { a.v.y *= -.42; a.v.x *= .55; a.v.z *= .55; a.w *= .7; } } else if (y === null && a.p.y < WATER.y) { this.b.plons(_p.set(a.p.x, WATER.y, a.p.z), .22, .1); this.L.splice(i, 1); }
    }
    this.L.forEach((a, i) => this.m.setMatrixAt(i, _m.compose(a.p, a.q, _s.setScalar(a.s * Math.min(1, (a.T - a.t) / .5))))); this.m.count = this.L.length; if (this.L.length) this.m.instanceMatrix.needsUpdate = true;
  }
}
