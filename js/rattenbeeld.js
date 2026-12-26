// Alle ratten van de zwerm in een paar tekenopdrachten. Elke rat houdt zijn eigen lijf (muis.js zet elke poot en elke schakel van zijn staart), maar dat wordt niet zelf getekend:
// hier gaan alle dezelfde stukken bij elkaar, een opdracht per soort. Zo kosten 15 ratten minder dan vroeger een.
import * as T from 'three';
import { huid } from './robotvorm.js';
const _k = new T.Color(), _w = new T.Color('#ffffff'), _m = new T.Matrix4(), _g = new T.Matrix4(), HY = .13;
const MAAT = 1.28, LICHT = 1.75; // in het riool zijn ze een slag groter en lichter dan op het oefenveld: anders zie je ze niet in het donker
export class RattenBeeld {
  constructor(S) {
    this.S = S; const C = this.C = S.robots.cirkels.find(C => C.zwerm), H = huid('#ffffff'), L = this.L = new Map();
    C.robots.forEach((o, i) => o.vorm3.w.traverse(q => { if (!q.isMesh) return; q.layers.disableAll(); let e = L.get(q.geometry); if (!e) L.set(q.geometry, e = { licht: q.material === o.vorm3.g, per: C.robots.map(() => []), n: 0, k: 0 }); e.per[i].push(q); e.n++; }));
    for (const [g, e] of L) { const m = e.im = new T.InstancedMesh(g, e.licht ? H.g : H.m, e.n); m.setColorAt(0, _w); m.count = 0; m.castShadow = m.receiveShadow = !e.licht; m.frustumCulled = false; m.visible = false; S.scene.add(m); }
  }
  stap() {
    const { C, L, S } = this, aan = C.aan && S.riool.aan; for (const e of L.values()) { e.k = 0; e.im.visible = aan; } if (!aan) return;
    C.robots.forEach((o, i) => {
      if (o.stuk > 0 || !o.m3.visible) return; const M = o.vorm3, r = o.robot, f = LICHT + 3.4 * M.m.emissiveIntensity, q0 = o.m3.position, a = r.st === 'duik' || r.st === 'sprong' ? r.oog : 0; M.w.updateMatrixWorld(true); _g.makeScale(MAAT, MAAT, MAAT).setPosition(q0.x * (1 - MAAT), (q0.y - HY * o.m3.scale.y) * (1 - MAAT), q0.z * (1 - MAAT)); /* groter vanaf de vloer onder hem */ _k.setRGB(f * (1 + 1.5 * a), f * (1 + .25 * a), f); /* wie gaat springen kleurt rood */
      for (const e of L.values()) for (const q of e.per[i]) { e.im.setMatrixAt(e.k, _m.multiplyMatrices(_g, q.matrixWorld)); e.im.setColorAt(e.k++, e.licht ? M.g.color : _k); }
    });
    for (const e of L.values()) { e.im.count = e.k; if (e.k) { e.im.instanceMatrix.needsUpdate = true; e.im.instanceColor.needsUpdate = true; } }
  }
}
