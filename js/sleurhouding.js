// Hoe het eruitziet als hij op de golf ligt: eerst tuimelt hij in het water, dan ligt hij op zijn buik bovenop, borst omhoog, en zoekt hij steun met zijn armen. Hij helt mee in de bocht die hij stuurt, zijn benen trappelen achter hem aan, en bij een botsing slaat hij even opzij.
// De regels staan in sleur.js. w = op de golf, tol = nog aan het tuimelen, plat = onder de lage pijp, bank = hoe ver hij opzij helt, klap = net gebotst.
import * as T from 'three';
import { SLEUR } from './sleur.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, KANT = [['Left', 1], ['Right', -1]], RUG = [['Spine', .3], ['Spine2', .3], ['Spine3', .2], ['Chest', .2]], NEK = [['Neck', .3], ['Neck2', .3], ['Head', .4]], e = new T.Euler(0, 0, 0, 'YXZ');

export const SleurHouding = {
  sleurStap(dt) {
    const { held } = this, s = held.sleur, W = this.su ??= { w: 0, t: 0, tol: 0, plat: 0, bank: 0, bv: 0, klap: 0, kant: 1, op: 0 }, naar = (n, x, k) => { W[n] += (x - W[n]) * (1 - Math.exp(-k * dt)); }; W.t += dt; naar('w', s ? 1 : 0, s ? 14 : 16); if (!s) { if (W.w < .01) W.w = 0; return W; }
    W.tol = 1 - glad(.25, .95, s.t); W.plat = glad(SLEUR.hoog - .15, SLEUR.laag + .1, s.hg); W.klap = s.bots < SLEUR.bots.T ? Math.sin(Math.PI * Math.sqrt(s.bots / SLEUR.bots.T)) : 0; W.kant = s.kant; /* helling: een veer, dus hij gaat iets te ver door en komt terug */ const wil = klem(s.zv / SLEUR.opzij, -1, 1); W.bv += ((wil - W.bank) * 90 - W.bv * 13) * dt; W.bank += W.bv * dt; naar('op', klem(held.snel().y * .12, -.3, .3), 8); return W;
  },
  sleurClip(tik) { if (!this.held.sleur) return 0; tik('Fall'); return 14; },
  // zijn lijf: plat op zijn buik met de borst omhoog, neus in de richting die hij op gaat
  sleurStand(Qd, yaw) {
    const s = this.held.sleur, W = this.su; if (!s) return 0; const { t, tol: a, bank: b } = W, vrij = 1 - W.plat, x = mix(mix(66, 88, W.plat) - 26 * W.op + 3 * Math.sin(t * 3.3 + .8) - 20 * W.klap, 80 + 15 * Math.sin(t * 9.4), a), y = b * .30 * (1 - a) + a * .25 * Math.sin(t * 7.3) - W.kant * .45 * W.klap, z = -b * .62 * (1 - .5 * W.plat) * (1 - a) + .05 * Math.sin(t * 2.3) * vrij + a * .65 * Math.sin(t * 6.1 + .6) + W.kant * .55 * W.klap; e.set(x / G, yaw + y, z); Qd.setFromEuler(e); return 13;
  },
  sleurRomp() {
    const W = this.su; if (!W || W.w < .01) return; const { w, t, tol: a, bank: b, plat: p } = W, borst = mix(mix(-34, -6, p), -22 + 16 * Math.sin(t * 9.4 + 1), a) - 16 * W.klap, zij = mix(-16 * b, 14 * Math.sin(t * 6.1), a), nek = mix(mix(-44, -14, p), -40, a);
    for (const [n, k] of RUG) this.extra(n, k * borst * w, k * zij * w, k * -12 * b * (1 - a) * w); for (const [n, k] of NEK) this.extra(n, k * (nek + 18 * W.klap) * w, k * 26 * b * (1 - a) * w, 0);
    for (const [k, s] of KANT) { const f = t * mix(6.4, 14, a) + (s > 0 ? 0 : 2.8), d = mix(1, 2.1, a); /* de beenslag: losjes, met het been aan de buitenkant van de bocht verder uit */ this.extra(k + 'UpperLeg', (mix(10, -14, a) + 13 * d * Math.sin(f)) * w, s * (9 + 12 * Math.max(0, s * b) + 10 * W.klap) * w, 0); this.extra(k + 'LowerLeg', (mix(20, 38, a) + 13 * d * Math.sin(f + 1)) * w); this.extra(k + 'Foot', 30 * w); }
  },
  // zijn armen: wijd op het water, om de beurt een haal om in balans te blijven. De arm aan de binnenkant van de bocht snijdt in het water, de andere gaat omhoog. Onder de lage pijp gaan ze naar voren
  sleurArmen() {
    const W = this.su; if (!W || W.w < .02) return; const { L } = this, { t, tol: a, bank: b, plat: p } = W, y = this.yh + .30 * b, fw = v3(Math.sin(y), 0, Math.cos(y)), li = v3(Math.cos(y), 0, -Math.sin(y)); this.wortel.updateMatrixWorld(true);
    for (const [k, s] of KANT) { const f = t * 11.5 + (s > 0 ? 0 : 2.4), h = t * 3.5 + (s > 0 ? 0 : Math.PI), binnen = Math.max(0, s * b), buiten = Math.max(0, -s * b), haal = Math.sin(h), S = L.plek(k + 'UpperArm', v3()), uit = mix(mix(.40 + .06 * Math.cos(h) + .08 * binnen, .10, p), .26 + .12 * Math.sin(f * .7), a), voor = mix(mix(.26 + .16 * haal - .12 * binnen, .54, p), .30 + .22 * Math.cos(f), a), op = mix(mix(-.12 + .10 * Math.cos(h) * (haal > 0 ? 1.4 : .6) - .12 * binnen + .34 * buiten + .38 * W.klap, -.06, p), .06 + .30 * Math.sin(f), a);
      this.reik(k, 'Palm', S.addScaledVector(li, s * uit).addScaledVector(fw, voor).add(v3(0, op, 0)), W.w); }
  }
};
