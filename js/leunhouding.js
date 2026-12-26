// Hoe hij tegen een muur leunt: met zijn rug ertegen, armen over elkaar en een voet plat tegen de muur. Zijn zwaard staat naast hem tegen de muur. Alleen voor de held achter het hoofdmenu (menubeeld.js), die held.leunt heeft: { x, z = waar de muur is naast hem, n = van de muur af, yaw }.
// Zijn heupen, voeten en handen krijgen een vaste plek. Ademen, kijken, haar en cape doet figuur.js gewoon, net als bij staan.
import * as T from 'three';
import { KLING } from './vrij.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), G = 180 / Math.PI, OP = v3(0, 1, 0), _q = Q(), _s = v3();
export const LEUN = {
  heup: [.20, .84], schuin: -7, rol: 3, rug: 7, // heup = hoe ver zijn bekken van de muur is en hoe hoog. Verder in graden: schuin = achterover, rol = heup omlaag aan de kant van het opgetrokken been, rug = hoe rond zijn rug is
  staat: { ver: .37, zij: -.085, uit: -.20 }, muur: { hoog: .425, af: .077, zij: .075, uit: .10 }, // de voet waar hij op staat (rechts): hoe ver van de muur, opzij en gedraaid. De voet tegen de muur (links): hoe hoog, en af = hoe dik de plint is waar hij tegenaan staat
  hand: { Right: { p: [.055, -.135, .115], f: [.93, .10, -.28], h: [-.28, -.10, -1], pool: [-.80, -.60, -.10] }, Left: { p: [-.070, -.085, .165], f: [-.93, .12, -.26], h: [.26, -.15, -1], pool: [.80, -.60, -.05] } }, // armen over elkaar, vanaf zijn borst (links, op, voor): waar zijn handpalm ligt, waar zijn vingers en zijn handpalm heen wijzen, en zijn elleboog. Rechts ligt onder, links eroverheen
  krom: { Right: 14, Left: 26 }, zwaard: { zij: .47, schuin: 15, af: .055 } // hoe krom zijn vingers zijn. Het zwaard: hoe ver naast hem, hoe schuin, en hoe ver het handvat van de muur blijft
};
const KANT = [['Left', 1], ['Right', -1]];
export const LeunHouding = {
  leunVlak() { const { n, yaw } = this.held.leunt, N = v3(n.x, 0, n.z); return { n: N, l: v3().crossVectors(OP, N), f: v3(Math.sin(yaw), 0, Math.cos(yaw)) }; },
  leunStand(Qd, yaw) { const t = this.tijd; Qd.setFromEuler((this.euL ??= new T.Euler(0, 0, 0, 'YXZ')).set((LEUN.schuin + .4 * Math.sin(t * .31)) / G, yaw, LEUN.rol / G)); return 60; },
  leunRomp() { const L = this.L; L.zetD('Hips', _q.identity()); for (const [n, k] of [['Spine', .2], ['Spine2', .3], ['Spine3', .3], ['Chest', .2]]) { const x = L.ontleed(L.D(n), n); this.extra(n, LEUN.rug * k - x[0], -LEUN.rol * .3 - x[1], -x[2]); } for (const [k, s] of KANT) { const x = L.ontleed(L.D(k + 'Shoulder'), k + 'Shoulder'); this.extra(k + 'Shoulder', -x[0], s * 2 - x[1], s * 7 - x[2]); } },
  // zijn heupen op hun plek, een voet op de grond en een tegen de muur
  leunVoeten() {
    const { L, wortel, voeten: vt, held } = this, W = held.leunt, V = this.leunVlak(), C = LEUN, t = this.tijd, plek = (af, op, zij) => v3(W.x, op, W.z).addScaledVector(V.n, af).addScaledVector(V.l, zij); wortel.updateMatrixWorld(true);
    wortel.position.add(plek(C.heup[0], C.heup[1] + .003 * Math.sin(t * .47), .004 * Math.sin(t * .29)).sub(L.plek('Hips', v3()))); wortel.updateMatrixWorld(true); const yn = Math.atan2(V.n.x, V.n.z);
    { const f = vt.f.Right, p = plek(C.staat.ver, 0, C.staat.zij); this.zetVoet(f, p.x, 0, p.z, yn + C.staat.uit, 0, 1); f.p.copy(p); f.n.copy(OP); f.voor = null; f.pool = V.n.clone().addScaledVector(V.l, -.22); }
    { const f = vt.f.Left, p = plek(C.muur.af, C.muur.hoog, C.muur.zij); this.zetVoet(f, p.x, 0, p.z, 0, 0, 1); f.p.copy(p); f.n.copy(V.n); f.voor = null; /* zijn tenen wijzen omlaag: de draai zoeken die dat geeft */ const wil = OP.clone().negate().addScaledVector(V.l, Math.sin(C.muur.uit)), q = _q.setFromUnitVectors(OP, V.n).invert(); wil.applyQuaternion(q); f.yaw = Math.atan2(wil.x, wil.z); f.pool = V.n.clone().addScaledVector(V.l, .20).addScaledVector(OP, .1); }
    return true;
  },
  // als allerlaatste zijn armen en zijn zwaard
  leunArmen() {
    const { L, held } = this, C = LEUN, W = held.leunt, V = this.leunVlak(); L.b.Chest.updateWorldMatrix(true, true); const Qb = L.b.Chest.getWorldQuaternion(Q()).multiply(L.inv.Chest), M = L.plek('LeftUpperArm', v3()).add(L.plek('RightUpperArm', v3())).multiplyScalar(.5), in_ = ([x, y, z]) => v3(x, y, z).applyQuaternion(Qb);
    for (const k of ['Right', 'Left']) { const H = C.hand[k], p = in_(H.p).add(M), f = in_(H.f).normalize(), h = in_(H.h).normalize(), pool = in_(H.pool); for (let i = 0; i < 10; i++) { this.zetHand(k, f, h, 1); if (this.reik(k, 'Palm', p, 1, pool) < .002) break; } this.zetHand(k, f, h, 1); this.leunFout = { ...this.leunFout, [k]: L.plek(k + 'Palm', v3()).distanceTo(p) }; this.leunVingers(k); }
    { const b = L.b.Weapon, o = b.parent, a = C.zwaard.schuin / G, r = v3().addScaledVector(V.n, Math.sin(a)).addScaledVector(OP, -Math.cos(a)), p = v3(W.x, 0, W.z).addScaledVector(V.n, C.zwaard.af).addScaledVector(V.l, C.zwaard.zij); p.y = KLING * Math.cos(a) + .012; const x = v3().crossVectors(V.l, r).normalize(), y = v3().crossVectors(r, x), Wq = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, r)).multiply(L.rust.Weapon); o.updateWorldMatrix(true, false); const m = o.matrixWorld.clone().invert().multiply(new T.Matrix4().compose(p, Wq, b.getWorldScale(v3()))); m.decompose(b.position, b.quaternion, _s); b.updateWorldMatrix(false, true); }
  },
  leunVingers(k) { const L = this.L, s = k === 'Left' ? 1 : -1, c = LEUN.krom[k]; for (let i = 0; i < 5; i++) for (let j = 1; j < 4; j++) { const n = i ? `${k}F${i}_${j}` : `${k}Thumb${j}`; L.zetD(n, L.maak(n, i ? [c * (j === 1 ? .7 : 1), j === 1 ? s * (i - 2.5) * -4 : 0, 0] : j === 1 ? [10, s * -4, s * 14] : [12, 0, 0], Q())); L.klem(n); } L.b[k + 'Hand'].updateWorldMatrix(false, true); }
};
