// Zijn houding bij het blokken. Met het zwaard: de kling schuin voor zich, zijn vrije hand vlak erachter. Met vuisten: zijn onderarmen gekruist voor zijn borst.
// Ook hoe zijn lijf schokt als hij geraakt wordt. De regels staan in blok.js en heldleven.js.
import * as T from 'three';
import { BLOK } from './robotwaarden.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// x = naar zijn linkerkant, y = boven zijn voeten, z = naar voren
export const BLOKSTAND = {
  hand: [-.24, 1.00, .37], kling: [.78, .60, .02], steun: .44,          // zijn vuist, waar de kling heen wijst, en hoe ver van zijn vuist zijn vrije hand erachter ligt
  tik: [[0, [-.40, 1.08, .20], [-.80, .45, .40]], [.42, [-.30, 1.08, .36], [-.55, .38, .74]], [.70, [-.02, 1.06, .46], [.35, .30, .88]], [1, [-.14, 1.02, .42], [.86, .42, .20]]], // de korte slag voor zich langs, als deel van zijn tijd
  kruis: { Right: [.10, 1.27, .33], Left: [-.10, 1.23, .39] }, stoot: [[0, [.04, 1.12, .26]], [.45, [-.10, 1.22, .42]], [.75, [-.42, 1.26, .40]], [1, [-.10, 1.30, .36]]],
  zak: .055, buig: 7, draai: 10, schok: .09
};
const lijn = (L, u, k) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], f = glad(a[0], b[0], u); return a[k].map((x, j) => x + (b[k][j] - x) * f); }, NEK = [0, 1.20, .08];
export const BlokHouding = {
  blokStap(dt) {
    const { held } = this, b = held.blok, W = this.bk ??= { w: 0, tik: 0, s: 0, v: 0, zak: 0, vuist: false, au: 0, ax: 0, az: 0 }; if (b) { W.vuist = held.wapen === 'vuisten'; if (b.schok === 0) { b.schok = 1; W.v += 26 * b.hard; } } const tik = b?.tik && b.t < BLOK.slag; W.w = klem(W.w + (b ? dt / (tik ? .06 : .08) : -dt / .14), 0, 1); W.u = tik ? b.t / BLOK.slag : 1; W.sT = klem((W.sT || 0) + (b && !W.vuist && W.u > .5 ? dt / .15 : -dt / .12), 0, 1); W.v += (-420 * W.s - 26 * W.v) * dt; W.s = klem(W.s + W.v * dt, -.2, 1.2); W.au *= Math.exp(-9 * dt); return W;
  },
  // een klap die hij niet blokt: zijn bovenlijf schokt kort mee
  auSchok(d, k) { const s = Math.sin(this.yh), c = Math.cos(this.yh), W = this.bk ??= { w: 0, tik: 0, s: 0, v: 0, zak: 0, au: 0 }; W.au = k; W.az = d.x * s + d.z * c; W.ax = d.x * c - d.z * s; },
  blokRomp(dt) {
    const W = this.blokStap(dt), C = BLOKSTAND, w = glad(0, 1, W.w); W.zak = C.zak * w + .05 * Math.max(0, W.s) * w; if (W.au > .01) for (const [n, k] of [['Spine', .15], ['Spine2', .15], ['Spine3', .3], ['Chest', .3], ['Neck2', .25], ['Head', .35]]) this.extra(n, W.az * 34 * W.au * k, 0, 0), this.extra(n, 0, -W.ax * 26 * W.au * k, W.ax * 18 * W.au * k); if (w < .01) return;
    const tk = W.u < 1 ? Math.sin(W.u * Math.PI * 1.5 - .6) : 0, y = (-C.draai * (W.vuist ? .3 : 1) + 16 * tk) * w, x = (C.buig - 15 * W.s) * w; for (const [n, k, b] of [['Spine', .06, .3], ['Spine2', .06, .3], ['Spine3', .44, .2], ['Chest', .44, .2]]) this.extra(n, x * b, 0, y * k); for (const [n, k] of [['Neck', .28], ['Neck2', .28], ['Head', .44]]) this.extra(n, (-x * .7 + (W.vuist ? 5 : 0)) * k, 0, -y * k);
  },
  blokArm(dt, P) {
    const W = this.bk; if (!W || W.w < .01) return; const { L } = this, C = BLOKSTAND, w = glad(0, 1, W.w), s = Math.sin(this.yh), c = Math.cos(this.yh), w3 = a => v3(c * a[0] + s * a[2], a[1], -s * a[0] + c * a[2]), O = v3(P.x, this.voetY - (W.zak || 0) * 0, P.z), nek = L.plek('Neck', v3()).sub(O).sub(w3(NEK)).clampLength(0, .3), plek = a => w3([a[0], a[1], a[2] - C.schok * W.s]).add(O).add(nek);
    if (W.vuist) { for (const [k, z] of [['Left', 1], ['Right', -1]]) { let p = C.kruis[k]; if (k === 'Right' && W.u < 1) p = lijn(C.stoot, W.u, 1); const doel = plek(p), pool = w3([z * .75, -.85, -.10]), palm = w3([0, 0, -1]); for (let i = 0; i < 3; i++) { this.reik(k, 'Palm', doel, w, pool); this.vuistRecht(k, palm, w); } } return; }
    const h = W.u < 1 ? lijn(C.tik, W.u, 1) : C.hand, d = W.u < 1 ? lijn(C.tik, W.u, 2) : C.kling; (W.d ??= v3()).lerp(w3(d).normalize(), W.nieuw === undefined || W.w < .2 ? 1 : 1 - Math.exp(-40 * dt)).normalize(); W.nieuw = 1; const doel = plek(h), pool = w3([-.85, -.65, -.25]); for (let i = 0; i < 3; i++) this.reik('Right', 'Palm', doel, w, pool); W.st = glad(0, 1, W.sT) * w; if (W.st > .01) this.reik('Left', 'Palm', doel.clone().addScaledVector(W.d, C.steun).add(w3([0, 0, -.04])), W.st, w3([.8, -.6, -.1]));
  },
  // zijn vrije hand ligt vlak achter de kling. Dit komt als laatste, als de kling zijn echte plek heeft
  blokHand() {
    const W = this.bk; if (!W || W.vuist || !(W.st > .02) || W.w < .02) return; const { L } = this, b = L.b.Weapon; b.updateWorldMatrix(true, false); const H = L.plek('Weapon', v3()), d = v3(0, 0, 1).applyQuaternion(b.getWorldQuaternion(new T.Quaternion()).multiply(L.inv.Weapon)), s = Math.sin(this.yh), c = Math.cos(this.yh), n = v3(-s, 0, -c).addScaledVector(d, d.x * s + d.z * c).normalize(); this.vlakHand('Left', H.addScaledVector(d, BLOKSTAND.steun).addScaledVector(n, .022), n, W.st);
  }
};
