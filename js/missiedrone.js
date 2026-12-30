// De drie politiedrones die Pinch oppakken in de missie van Don (stadmissie.js). Dezelfde vorm als de drones in de stad (staddrone.js), maar deze doen alleen wat de film zegt: je kunt ze niet raken en ze scannen jou niet.
// Ze hangen boven het lege kanaal, draaien zich naar Pinch om, zetten hun licht op hem, en de middelste tilt hem op met een straal. Alles in maten van de stad.
import * as T from 'three';
import { glad, klem, mix, TAU } from './stadbak.js';
import { Bundel, HAL, bladVorm_, oogVorm_, rompVorm_ } from './staddrone.js';
import { moe } from './knip.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), zacht = (k, dt) => 1 - Math.exp(-k * dt), AMBER = new T.Color('#ffb04a'), ROOD = new T.Color('#ff4a2a'), BLAUW = new T.Color('#7fc4ff'), _m = new T.Matrix4(), _n = new T.Matrix4(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _s = v3(1, 1, 1), _p = v3(), _k = new T.Color(), NEUS = v3(0, 0, 1);
// waar ze hangen: om de plek heen waar Pinch blijft staan
export const HANGT = [[34.6, -6.2, 66.4], [36.2, -5.3, 62.6], [35.6, -5.6, 70.2]];
export class VangDrones {
  constructor(plek) { this.plek = plek; this.t = 0; }
  *maak_(g, stof) {
    const w = this.g = new T.Group(); g.add(w); const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; w.add(m); return m; }, licht = () => new T.MeshBasicMaterial({ toneMapped: false }), kl = m => { for (let i = 0; i < m.count; i++) m.setColorAt(i, _k.setRGB(0, 0, 0)); return m; };
    if (moe()) yield; this.M = { romp: inst(yield* rompVorm_(), stof, 3), kop: inst(yield* oogVorm_(), stof, 3), blad: inst(yield* bladVorm_(), stof, 12), lens: kl(inst(new T.CircleGeometry(.078, 14), licht(), 3)), lampR: kl(inst(new T.BoxGeometry(.235, .070, .105), licht(), 3)), lampA: kl(inst(new T.BoxGeometry(.235, .070, .105), licht(), 3)) }; this.M.romp.castShadow = true; if (moe()) yield; this.bundels = [new Bundel(w), new Bundel(w), new Bundel(w)];
    this.L = HANGT.map(([x, y, z], i) => ({ i, thuis: v3(x, y, z), p: v3(x, y, z), v: v3(), yaw: 1.2 + i * 2.1, pitch: 0, rol: 0, licht: 0, blad: i * 2, kijk: v3(0, -1, 1).normalize(), mik: v3() })); this.zet(false);
  }
  // aan of uit, en weer op hun plek
  zet(aan) { this.aan = aan; this.g.visible = aan; this.zoekt = this.scan = this.til = this.weg = 0; this.doel = null; this.laat = null; for (const q of this.L) { q.p.copy(q.thuis); q.v.set(0, 0, 0); q.licht = 0; q.yaw = 1.2 + q.i * 2.1; } for (const b of this.bundels) b.m.visible = false; }
  // waar de middelste zijn straal vandaan heeft
  get oog() { return this.L[0].p; }
  // zoekt = ze draaien zich om, scan = hun licht staat op hem, til = de straal trekt (0 tot 1), weg = ze vluchten (tellen sinds dat begon), doel = waar ze naar kijken
  stap(dt) {
    if (!this.aan) return; this.t += dt; const { t, M } = this, D = this.doel; if (this.weg > 0) this.weg += dt;
    for (const q of this.L) {
      const i = q.i, w = this.weg, uit = w > 0 ? v3(18 + 20 * i, 9 + 7 * i, (i - 1) * 34) : null, W = _p.copy(q.thuis); W.x += .35 * Math.sin(t * .7 + i * 2) * (1 - this.zoekt); W.y += .16 * Math.sin(t * 1.3 + i * 1.7); W.z += .35 * Math.cos(t * .6 + i) * (1 - this.zoekt); if (D && this.zoekt > 0 && !uit) { const n = i ? 2.6 : .15; /* de middelste komt recht boven hem hangen */ const a = i === 1 ? -2.2 : 2.2; W.lerp(i ? v3(D.x + 2.2 + .4 * i, D.y0 + 3.6 + .5 * i, D.z + a) : v3(D.x + .2, D.y0 + 6.3, D.z), glad(0, 1, this.zoekt)); } if (uit) { const u = glad(0, 2.6, w); W.copy(q.van ??= q.p.clone()).addScaledVector(uit, u * u); } else q.van = null;
      const vx = q.v.x, vz = q.v.z; q.v.addScaledVector(W.clone().sub(q.p), 9 * dt).multiplyScalar(Math.exp(-4.2 * dt)); if (uit) { q.v.copy(W).sub(q.p).multiplyScalar(6); } q.p.addScaledVector(q.v, dt); const kijkt = D && this.zoekt > .02 && !uit, a = kijkt && i ? Math.atan2(D.x - q.p.x, D.z - q.p.z) : uit ? Math.atan2(uit.x, uit.z) : q.yaw + .25 * Math.sin(t * .4 + i * 2) * dt, d = a - q.yaw; q.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * zacht(kijkt || uit ? 4 : 60, dt); const c = Math.cos(q.yaw), s = Math.sin(q.yaw), voor = q.v.x * s + q.v.z * c, zij = q.v.x * c - q.v.z * s; q.pitch += (klem(voor * .09, -.45, .45) - q.pitch) * zacht(5, dt); q.rol += (klem(-zij * .09, -.45, .45) - q.rol) * zacht(5, dt);
      _q.setFromEuler(_e.set(q.pitch, q.yaw, q.rol)); _m.compose(q.p, _q, _s.set(1.15, 1.15, 1.15)); M.romp.setMatrixAt(i, _m); const O = v3(0, -.30, .24).applyMatrix4(_m), wil = D && this.zoekt > .02 ? v3(D.x, D.y + .5, D.z).sub(O).normalize() : v3(Math.sin(t * .5 + i * 2) * .7, -1, Math.cos(t * .6 + i) * .7).normalize(); q.kijk.lerp(wil, zacht(5, dt)).normalize(); _q2.setFromUnitVectors(NEUS, q.kijk); _n.compose(O, _q2, _s.set(1.15, 1.15, 1.15)); M.kop.setMatrixAt(i, _n); _n.compose(O.clone().addScaledVector(q.kijk, .178), _q2, _s); M.lens.setMatrixAt(i, _n);
      q.blad += dt * 38; for (let j = 0; j < 4; j++) { _n.makeRotationY(q.blad * (j % 2 ? 1 : -1) + j).setPosition(HAL[j][0], .035, HAL[j][1]).premultiply(_m); M.blad.setMatrixAt(i * 4 + j, _n); }
      /* rustig amber, en rood met blauw als ze iemand hebben */ const z = this.zoekt, kn = Math.sin(t * 9 + i) > 0; q.licht += ((z > .4 ? 1 : 0) - q.licht) * zacht(6, dt); for (const [n, x, kl, aan] of [['lampR', -.155, ROOD, kn], ['lampA', .155, z > .4 ? BLAUW : AMBER, !kn]]) { _n.makeTranslation(x, .215, .02).premultiply(_m); M[n].setMatrixAt(i, _n); M[n].setColorAt(i, _k.copy(kl).multiplyScalar(aan ? 2.6 : .35)); } M.lens.setColorAt(i, _k.copy(z > .4 ? ROOD : AMBER).multiplyScalar(2.2));
      const B = this.bundels[i], k = uit ? 0 : i ? .5 * this.scan : Math.max(.35 * this.scan, .52 * this.til); B.m.visible = k > .01; if (B.m.visible) { B.U.van.value.copy(O).addScaledVector(q.kijk, .2); const g = D ? D.y0 : -10.3; B.U.naar.value.set(D ? D.x : O.x, i ? (D ? D.y : g) : g, D ? D.z : O.z); B.U.r.value = i ? .7 : mix(.8, 1.55, this.til); B.U.kl.value.copy(i || !this.til ? ROOD : BLAUW).multiplyScalar(i ? .8 : 1.5 + .25 * Math.sin(t * 21)); B.U.k.value = k; }
    }
    for (const n in M) { M[n].instanceMatrix.needsUpdate = true; if (M[n].instanceColor) M[n].instanceColor.needsUpdate = true; } if (this.weg > 5) this.zet(false);
  }
}
