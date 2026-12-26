// Zijn lichaam bij het slaan: eerst zijn voeten en heup, dan zijn borst en schouder, dan zijn arm en als laatste zijn pols.
// De tijden en de baan van de kling staan in slag.js. Zijn benen lopen gewoon door.
import * as T from 'three';
import { baan } from './slag.js';
import { hoekV } from './voeten.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, OP = v3(0, 1, 0), XA = v3(1, 0, 0), _q = Q(), _r = Q();
const lijn = (L, u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = glad(a[0], b[0], u); return a[1] + (b[1] - a[1]) * k; };
const HEUP = [[0, 0], [.85, -17], [1.3, 2], [1.75, 20], [2.4, 16], [3, 0]], BORST = [[0, 0], [1, -36], [1.5, 6], [1.95, 34], [2.35, 28], [3, 0]], BUIG = [[0, 0], [1, -6], [1.55, 13], [2, 18], [2.35, 14], [3, 0]], DIEP = [[0, 0], [1, 12], [1.55, 58], [2.0, 50], [3, 0]], ZIJ = [[0, 0], [1, 5], [1.7, -6], [2.2, -6], [3, 0]];
const POOL = [[1, [-.95, -.05, -.25]], [1.3, [-.9, -.35, .1]], [1.6, [-.75, -.65, .1]], [2, [-.55, -.60, .55]], [2.4, [-.6, -.6, .4]]], LINKS = [[0, [.30, .95, .10]], [1, [.26, 1.12, .30]], [1.5, [.36, .98, .08]], [2, [.42, .92, -.16]], [2.5, [.38, .90, -.08]]];
// waar zijn nek is als hij uit stand slaat (op de tijden van BAAN). Leunt hij verder door zijn vaart, dan gaat de hele baan met zijn borst mee
const NU = [1, 1.25, 1.4, 1.5, 1.62, 1.75, 2, 2.3], NEK = [[[.05, 1.20, .08], [.03, 1.21, .09], [.02, 1.21, .10], [.02, 1.20, .11], [.02, 1.20, .11], [.02, 1.19, .11], [.02, 1.19, .11], [0, 1.20, .07]], [[.03, 1.08, .13], [.02, .95, .23], [.03, .86, .29], [.04, .83, .31], [.06, .83, .30], [.06, .84, .29], [.05, .85, .27], [.02, .94, .19]]].map(L => L.map((q, i) => [NU[i], q]));
const lijn3 = (L, u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = glad(a[0], b[0], u); return v3(...a[1].map((x, j) => x + (b[1][j] - x) * k)); };

// in volle vaart: zijn borst draait van rechts naar links mee met de kling, en hij blijft voorover hangen
const RBORST = [[0, 0], [1, -38], [1.5, 0], [2, 36], [2.4, 28], [3, 0]], RBUIG = [[0, 0], [1, -4], [1.5, 0], [2, 0], [3, 0]], RDIEP = [[0, 0], [1, 3], [1.5, 11], [2, 9], [3, 0]], RPOOL = [[1, [-.70, -.66, -.26]], [1.4, [-.92, -.20, -.34]], [1.62, [-.97, -.12, -.20]], [2, [-.94, -.05, .33]], [2.4, [-.94, -.15, .30]]];

export const SlagHouding = {
  // hoe ver hij is. Wordt de slag afgebroken, dan zakt de houding in 0,15 s weg
  slagStap(dt) {
    const s = this.held.slag, W = this.sg ??= { w: 0, u: 0, yaw: 0, laag: 0, zak: 0 }; let wil = 0; if (s && !s.steek) { if (W.nr !== s) { W.nr = s; W.laag = s.laag; W.in = 0; W.vuist = s.vuist; W.ren = s.ren && !s.vuist; W.w0 = s.vuist ? W.w : 0; W.van = s.vuist && W.w > .05 && W.nu ? { ...W.nu } : null; } W.in += dt; W.u = s.stuit === undefined ? s.u : s.uS - .30 * Math.sin(Math.min(1, s.stuit / .10) * Math.PI / 2); W.yaw = s.yaw; W.laag = s.laag; W.stuit = s.stuit; wil = s.stuit === undefined ? glad(0, .55, s.u) * (1 - glad(2.30, 3, s.u)) : 1 - glad(.10, .30, s.stuit); W.w = Math.max(wil, s.u < 1 ? W.w0 : 0); } else W.w = Math.max(0, W.w - dt / .15); if (W.w <= 0) W.nr = null; return W;
  },
  slagRomp(dt) {
    const W = this.slagStap(dt), { L, held } = this, u = W.u, w = this.sgR = (this.sgR || 0) + (((W.nr && held.slag ? 1 : 0) * (W.stuit === undefined ? 1 : 1 - glad(.08, .3, W.stuit))) - (this.sgR || 0)) * (1 - Math.exp(-(held.slag ? 40 : 12) * dt)); if (w < .003) { W.zak = 0; return; } if (W.vuist) return this.stootRomp(W, u, w);
    const ren = this.renW || 0, dy = klem(hoekV(this.yh, W.yaw) * G, -60, 60), heup = lijn(HEUP, u) * w * (1 - .75 * ren), bu = lijn(W.ren ? RBUIG : BUIG, u), borst = (lijn(W.ren ? RBORST : BORST, u) + dy * .75) * w, buig = (bu + (lijn(W.ren ? RDIEP : DIEP, u) - bu) * W.laag) * w, zij = W.ren ? 0 : lijn(ZIJ, u) * w;
    L.zetD('Hips', L.D('Hips', _q).premultiply(_r.setFromAxisAngle(OP, heup / G)).premultiply(_r.setFromAxisAngle(XA, Math.max(0, buig - 12) * .30 / G))); for (const [n, k, b] of [['Spine', .06, .24], ['Spine2', .06, .24], ['Spine3', .44, .14], ['Chest', .44, .14]]) this.extra(n, buig * b, zij * b, borst * k);
    const terug = -(heup + borst) + dy * w * .9; for (const [n, k] of [['Neck', .28], ['Neck2', .28], ['Head', .44]]) this.extra(n, -buig * .55 * k, -zij * k, terug * k); /* zijn hoofd blijft naar het doel kijken */
    W.zak = W.ren ? .10 * W.laag * glad(.5, 1.5, u) * (1 - glad(2.1, 3, u)) * w : (.045 * glad(.3, 1, u) * (1 - glad(1.2, 1.9, u)) + .085 * glad(1.25, 1.85, u) * (1 - glad(2.2, 3, u)) + .26 * W.laag * glad(.5, 1.5, u) * (1 - glad(2.1, 3, u))) * w * (1 - .5 * ren); /* door zijn knieen: eerst laden, dan opvangen */
  },
  slagArm(dt, P) {
    const W = this.sg; if (!W || W.w < .01) return; if (W.vuist) return this.stootArm(dt, P); const { held, L } = this, q = baan(Math.max(1, W.u), W.laag, W.ren), sy = Math.sin(W.yaw), cy = Math.cos(W.yaw), kan = held.slagKantel(), R = kan ? Q().setFromAxisAngle(v3(kan.as.x, 0, kan.as.z), kan.hoek) : null, w3 = a => { const q = v3(cy * a.x + sy * a.z, a.y, -sy * a.x + cy * a.z); return R ? q.applyQuaternion(R) : q; }, O = v3(P.x, this.voetY, P.z); W.d = w3(v3(...q.d)).normalize();
    const uu = Math.max(1, W.u), nek = L.plek('Neck', v3()).sub(O).sub(w3(lijn3(NEK[0], uu).lerp(lijn3(NEK[1], uu), W.laag))); if (!R && nek.length() > .4) nek.setLength(.4); const hand = w3(v3(...q.h)).add(O).add(nek), pool = w3(lijn3(W.ren ? RPOOL : POOL, uu)); for (let i = 0; i < 3; i++) { this.reik('Right', 'Palm', hand, W.w, pool); }
    const hk = held.haak, wl = W.w * (hk ? 0 : 1) * (1 - .8 * (this.renW || 0)) * (held.opGrond ? .85 : .5); if (wl > .02) { const S = L.plek('LeftUpperArm', v3()), p = w3(lijn3(LINKS, W.u)).add(O); p.y -= W.zak * .7; this.reik('Left', 'Palm', p, wl, w3(v3(.8, -.3, -.6))); } // links gaat tegen de slag in, voor zijn evenwicht
  }
};
