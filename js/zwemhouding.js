// Hoe hij zwemt: watertrappelen (rechtop, armen heen en weer, benen die trappen) en de schoolslag (schuin voorover, lange halen). Ook hoe hij in de bek van de krokodil hangt.
// De regels staan in zwem.js. Alles vloeit: w = in het water, lig = van rechtop naar liggend, hang = in de bek.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, TAU = 2 * Math.PI;
const KANT = [['Left', 1], ['Right', -1]], e = new T.Euler(0, 0, 0, 'YXZ');
// de baan van een hand bij de slag, in meters vanaf zijn schouder: [opzij, omhoog, vooruit]. Halen, binnen langs zijn borst, en weer uitstrekken
const BAAN = [[0, [.04, .02, .56]], [.18, [.26, -.04, .46]], [.36, [.42, -.16, .10]], [.50, [.22, -.26, .06]], [.62, [.02, -.18, .20]], [.80, [.03, -.02, .50]], [1, [.04, .02, .56]]];
const punt = f => { let i = 0; while (i < BAAN.length - 2 && f > BAAN[i + 1][0]) i++; const [a, p] = BAAN[i], [b, q] = BAAN[i + 1], u = glad(a, b, f); return p.map((x, j) => mix(x, q[j], u)); };

export const ZwemHouding = {
  zwemStap(dt) {
    const { held } = this, z = held.zwem, W = this.zw ??= { w: 0, lig: 0, f: 0, t: 0, hang: 0, rol: 0, slag: 0, uit: 9 }, k = (n, x, s) => { W[n] += (x - W[n]) * (1 - Math.exp(-s * dt)); }; W.t += dt; W.uit = z ? 0 : W.uit + dt; k('w', z ? 1 : 0, z ? 9 : 14); k('hang', held.gepakt ? 1 : 0, 12); if (z) { k('lig', z.lig, 5); W.slag = z.slagT < .55 ? 1 : 0; const n = Math.hypot(z.vx, z.vz); W.f = (W.f + dt * mix(.55, W.slag ? 1.9 : 1.05, z.lig)) % 1; W.snel = n; W.nieuw = false; } else if (W.w < .01) { W.w = 0; W.lig = 0; } return W;
  },
  zwemClip(D, tik) { const W = this.zw; if (this.held.gepakt) { tik('Fall'); return 16; } if (this.held.zwem) { tik('Idle'); return 12; } return 0; },
  // hoe zijn lijf in het water ligt. In de bek hangt hij dwars tussen de tanden
  zwemStand(Qd, yaw) {
    const { held } = this, W = this.zw, z = held.zwem, g = held.gepakt; if (g?.q) { Qd.set(g.q.x, g.q.y, g.q.z, g.q.w); return 30; } /* in de hand van de octopus: rechtop */ if (g) { const r = g.o.robot, a = r.yaw + (r.kopY || 0) + Math.PI / 2; e.set(1.32 + .10 * Math.sin(W.t * 17), a, .22 * Math.sin(W.t * 13)); Qd.setFromEuler(e); return 34; }
    if (!z) return 0; const haal = Math.sin(W.f * TAU), p = mix(7 + 3 * Math.sin(W.t * 1.7), 63 + 7 * haal, W.lig), duik = z.t < .7 ? glad(.7, .1, z.t) * 26 : 0; e.set((p + duik) / G, yaw, (mix(3, 5, W.lig) * Math.sin(W.t * mix(1.3, 2.6, W.lig))) / G); Qd.setFromEuler(e); return 9;
  },
  // zijn rug, nek en benen: trappelen als hij rechtop hangt, en bij de slag de knieen naar buiten en dan strekken
  zwemRomp() {
    const W = this.zw; if (!W || W.w < .01 && W.hang < .01) return; const w = W.w * (1 - W.hang), l = W.lig, x = (n, a, b = 0, c = 0) => this.extra(n, a * w, b * w, c * w);
    for (const [n, k] of [['Spine', .3], ['Spine2', .3], ['Spine3', .2], ['Chest', .2]]) x(n, k * mix(4, -20, l)); for (const [n, k] of [['Neck', .3], ['Neck2', .3], ['Head', .4]]) x(n, k * mix(-6, -44, l)); /* zijn gezicht blijft boven water */
    const trek = glad(.30, .56, W.f) * (1 - glad(.60, .78, W.f)); for (const [k, s] of KANT) { const f = W.t * 6.2 + (s > 0 ? 0 : Math.PI), op = mix(38 + 20 * Math.sin(f), 8 + 62 * trek + 7 * Math.sin(W.t * 7 + (s > 0 ? 0 : Math.PI)) * (1 - trek), l), knie = mix(58 + 30 * Math.sin(f + 1.1), 14 + 88 * trek + 10 * Math.max(0, Math.sin(W.t * 7 + 1 + (s > 0 ? 0 : Math.PI))) * (1 - trek), l), uit = mix(14 + 8 * Math.cos(f), 5 + 30 * trek, l); x(k + 'UpperLeg', -op, 0, s * uit * .4); x(k + 'UpperLeg', 0, s * uit, 0); x(k + 'LowerLeg', knie); x(k + 'Foot', mix(22, 46 - 40 * trek, l)); }
    if (W.hang > .02) { const h = W.hang; for (const [k, s] of KANT) { const f = W.t * 15 + (s > 0 ? 0 : 2.4); this.extra(k + 'UpperLeg', (-26 + 34 * Math.sin(f)) * h, s * 9 * h, 0); this.extra(k + 'LowerLeg', (46 + 30 * Math.sin(f + 1)) * h); } for (const [n, k] of [['Spine', .4], ['Spine3', .3], ['Chest', .3]]) this.extra(n, -26 * k * h); }
  },
  // zijn armen: heen en weer over het water, of een lange haal. Langs de weg die zijn hand aflegt, dus zijn elleboog gaat vanzelf mee
  zwemArmen() {
    const W = this.zw; if (!W || W.w < .02 || W.hang > .5) return; const { L } = this, w = W.w * (1 - W.hang), y = this.yh, fw = v3(Math.sin(y), 0, Math.cos(y)), li = v3(Math.cos(y), 0, -Math.sin(y)); this.wortel.updateMatrixWorld(true);
    for (const [k, s] of KANT) { const S = L.plek(k + 'UpperArm', v3()), f = W.t * 3.1 + (s > 0 ? 0 : .5), a = [.34 + .13 * Math.sin(f), -.20 + .05 * Math.cos(f * 2), .26 + .12 * Math.cos(f)], b = punt(W.f), q = a.map((x, i) => mix(x, b[i], W.lig)); this.reik(k, 'Palm', S.addScaledVector(li, s * q[0]).addScaledVector(fw, q[2]).add(v3(0, q[1], 0)), w); }
  }
};
