// Zijn lichaam bij een stoot: zijn achterste voet duwt, dan draait zijn heup, dan zijn schouder en als laatste komt zijn arm. Zijn andere hand trekt tegelijk terug.
// Ook zijn handen als hij geen zwaard vasthoudt: ontspannen, open in de sprint en dicht als hij stoot. De baan van zijn vuist staat in stoot.js.
import * as T from 'three';
import { stootBaan } from './stoot.js';
import { hoekV } from './voeten.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, OP = v3(0, 1, 0), XA = v3(1, 0, 0), _q = Q(), _r = Q();
const lijn = (L, u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = glad(a[0], b[0], u); return a[1] + (b[1] - a[1]) * k; };
// graden, voor een rechtse stoot. Eerst de heup, dan de borst
const HEUP = [[0, 0], [.85, -16], [1.35, 8], [1.7, 24], [2.1, 20], [3, 0]], BORST = [[0, 0], [1, -24], [1.4, 0], [1.75, 32], [2.15, 26], [3, 0]], BUIG = [[0, 0], [1, 0], [1.65, 11], [2.1, 9], [3, 0]], DIEP = [[0, 0], [1, 14], [1.6, 60], [2.1, 52], [3, 0]];
const ANDER = [[0, [.13, 1.16, .30]], [1, [.13, 1.18, .34]], [1.6, [.24, 1.03, -.02]], [2.4, [.23, 1.04, .02]], [3, [.17, 1.08, .20]]];
const lijn3 = (L, u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = glad(a[0], b[0], u); return a[1].map((x, j) => x + (b[1][j] - x) * k); };
const V = ['F1', 'F2', 'F3', 'F4'], RUST = [[25, 33, 22], [30, 40, 27], [35, 47, 31], [40, 54, 36]], OPEN = [[4, 9, 6], [6, 11, 7], [8, 13, 8], [11, 16, 10]], DICHT = [[78, 88, 60], [80, 89, 60], [82, 90, 60], [84, 90, 60]], DUIM = { rust: [[5, 24, -4], [18, 0, 0], [20, 0, 0]], open: [[2, 10, 0], [10, 0, 0], [8, 0, 0]], dicht: [[12, 50, -10], [38, 0, 0], [44, 0, 0]] };

export const StootHouding = {
  stootRomp(W, u, w) {
    const { L } = this, m = W.vuist === 'Right' ? 1 : -1, ren = this.renW || 0, dy = klem(hoekV(this.yh, W.yaw) * G, -60, 60), heup = lijn(HEUP, u) * m * w * (1 - .75 * ren), borst = (lijn(BORST, u) * m + dy * .75) * w, buig = (lijn(BUIG, u) + (lijn(DIEP, u) - lijn(BUIG, u)) * W.laag) * w;
    L.zetD('Hips', L.D('Hips', _q).premultiply(_r.setFromAxisAngle(OP, heup / G)).premultiply(_r.setFromAxisAngle(XA, Math.max(0, buig - 12) * .30 / G))); for (const [n, k, b] of [['Spine', .06, .26], ['Spine2', .06, .26], ['Spine3', .44, .14], ['Chest', .44, .14]]) this.extra(n, buig * b, 0, borst * k);
    const terug = -(heup + borst) + dy * w * .9; for (const [n, k] of [['Neck', .28], ['Neck2', .28], ['Head', .44]]) this.extra(n, -buig * .6 * k, 0, terug * k); /* zijn hoofd blijft naar het doel kijken */
    W.zak = (.05 * glad(.2, 1, u) * (1 - glad(2, 3, u)) + .26 * W.laag * glad(.5, 1.5, u) * (1 - glad(2.1, 3, u))) * w * (1 - .5 * ren);
  },
  // de stand van een vuist: zijn pols blijft recht in het verlengde van zijn onderarm. palm = kant waar zijn handpalm heen wijst
  vuistRecht(k, palm, w, f) { const L = this.L; f ??= L.plek(k + 'Palm', v3()).sub(L.plek(k + 'LowerArm', v3())).normalize(); this.zetHand(k, f, palm, w); },
  stootArm(dt, P) {
    const W = this.sg, { L, held } = this, sy = Math.sin(W.yaw), cy = Math.cos(W.yaw), kan = held.slagKantel(), R = kan ? Q().setFromAxisAngle(v3(kan.as.x, 0, kan.as.z), kan.hoek) : null, w3 = a => { const q = v3(cy * a.x + sy * a.z, a.y, -sy * a.x + cy * a.z); return R ? q.applyQuaternion(R) : q; }, O = v3(P.x, this.voetY, P.z), r = held.opGrond ? klem((this.vh || 0) / 7, 0, 1) : 0, nu = W.nu ??= {}, u = W.u; if (!held.slag) W.van = null;
    for (const [k, s] of [['Left', 1], ['Right', -1]]) {
      const slaat = k === W.vuist, bezet = !slaat && held.haak && held.haak.st !== 'mis', w = W.w * (slaat ? 1 : bezet ? 0 : .95 * (1 - .6 * (this.renW || 0))); let h = slaat ? stootBaan(Math.max(1, u), W.laag, s) : lijn3(ANDER, u).map((x, j) => j ? x : x * s); if (!slaat) { h[1] -= (W.zak || 0) * .8 + .20 * (W.laag || 0); h[2] += .16 * (W.laag || 0); } /* slaat hij laag, dan zakt zijn dekking mee met zijn romp */ else if (R) h[1] += .05;
      if (W.van?.[k]) { const m = glad(0, slaat ? .8 : 1, u); h = h.map((x, j) => W.van[k][j] + (x - W.van[k][j]) * m); } nu[k] = h.slice(); h[1] -= .10 * r; h[2] += .13 * r; if (w < .01) continue;
      const uit = slaat ? glad(1.05, 1.6, u) * (1 - glad(2.1, 2.9, u)) : 1 - glad(1, 1.6, u), doel = w3(v3(...h)).add(O), pool = w3(v3(s * (.45 + .1 * uit), -.35 - .45 * uit, -.9 * (1 - uit) - .1)), palm = w3(v3(-s * (1 - uit), .25 - 1.25 * uit, 0)); for (let i = 0; i < 3; i++) { this.reik(k, 'Palm', doel, w, pool); this.vuistRecht(k, palm, w); }
    }
  },
  // zijn vingers. Met zijn zwaard aan zijn riem knijpt zijn rechterhand nergens meer om: die staat dan gelijk aan zijn linkerhand, of losjes als links het touw vasthoudt
  handStand(dt) {
    const { held, L } = this, W = this.hs ??= { leeg: 0, Left: 0, Right: 0 }, vuist = held.wapen === 'vuisten', wis = this.t.wis ?? 9, leeg = (this.zsLeeg() ?? (vuist && wis > .15)) && !held.klim?.rots, s = held.steek, f = 1 - Math.exp(-(leeg ? 26 : 40) * dt); W.leeg += ((leeg ? 1 : 0) - W.leeg) * f; const a = held.aanval, kl = held.klap, st = vuist && (held.slag || (this.sg?.w || 0) > .25);
    const tv = vuist && held.tandvuist && !held.haak && !held.klim && !held.zwem && !held.mantel && !held.gepakt && !held.bomHand && !held.bomWorp && !held.bomWeg && !held.bomWapen, /* met de tandvuisten aan houdt hij zijn handen dicht */ bv = tv || this.bk?.vuist && this.bk.w > .1, dicht = { Left: st || bv || kl?.vuist && kl.t < .3 ? 1 : 0, Right: st || bv || kl?.vuist && kl.t < .3 || a?.vuist && a.fase !== 'uit' || held.prik?.vuist ? 1 : 0 }; for (const k of ['Left', 'Right']) W[k] = klem(W[k] + (dicht[k] ? dt / .06 : -dt / .16), 0, 1); if (W.leeg < .01 && W.Left <= 0 && W.Right <= 0) return;
    const open = vuist ? this.an?.g || 0 : 0, los = held.haak && !held.haak.tw, zet = (k, n, x, w) => { const b = k + n, d = k === 'Left' ? -1 : 1, D = L.maak(b, [x[0], x[1] * d, x[2] * d], Q()); if (w < 1) L.zetD(b, L.D(b, _q).slerp(D, w)); else L.zetD(b, D); };
    const meng = (x, y, k) => x.map((a, i) => a + (y[i] - a) * k); for (const k of ['Right', 'Left']) { const g = Math.max(glad(0, 1, W[k]), k === 'Right' && this.bh?.w > 0 ? this.bh.knijp || 0 : 0) /* zijn vingers om de stunbom */, w = k === 'Right' ? W.leeg : Math.max(open, g); if (w < .01) continue; V.forEach((v, i) => { for (let j = 1; j < 4; j++) { const n = `${v}_${j}`, l = L.ontleed(L.D('Left' + n), 'Left' + n); let x = k === 'Right' && los ? [RUST[i][j - 1], 0, 0] : [l[0], -l[1], -l[2]]; x = meng(meng(x, [OPEN[i][j - 1], 0, 0], open), [DICHT[i][j - 1], 0, 0], g); zet(k, n, x, w); } }); for (let j = 1; j < 4; j++) { const n = 'Thumb' + j, l = L.ontleed(L.D('Left' + n), 'Left' + n); let x = k === 'Right' && los ? DUIM.rust[j - 1] : [l[0], -l[1], -l[2]]; x = meng(meng(x, DUIM.open[j - 1], open), DUIM.dicht[j - 1], g); zet(k, n, x, w); } }
  }
};
