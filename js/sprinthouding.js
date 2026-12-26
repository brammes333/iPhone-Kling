// Zijn houding in de sprint (L3): romp ver voorover met een rechte rug, hoofd omhoog, en beide armen gestrekt achter zich.
// Zijn benen lopen gewoon door (voeten.js). Slaat hij, dan neemt slaghouding.js zijn rechterarm even over.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, OP = v3(0, 1, 0), Z = v3(0, 0, 1), XA = v3(1, 0, 0), _q = Q(), _r = Q();
export const HOUDING = { romp: 9, laag: 17, uit: 15, rek: .996, greep: 40 }; // graden: zoveel verder voorover, armen onder waterpas, armen naar buiten. rek = hoe gestrekt zijn armen zijn. greep = zo ver draait het handvat in zijn vuist, zodat zijn zwaard in het verlengde van zijn arm ligt

export const SprintHouding = {
  // hoe ver hij in de houding zit. In een sprong blijven zijn armen achter hem tot het hoogste punt, en in een dash vooruit de hele tijd
  sprintStap(dt, loco, vh) {
    const h = this.held, v = h.snel(), W = this.an ??= { w: 0, r: 0, t: 0 }, stoot = h.dashT > 0 && h.vaartN > 0 && h.dash?.soort === 'voor' && !h.dash.lucht, kan = (h.sprintK || 0) > .3 && vh > 7.8 && !h.trap && !h.balk && !h.haak && !h.steek && (h.dashT <= 0 || stoot) && h.rolT <= 0 && !h.sliding && !h.duik && !h.klim && !h.mantel && h.wankelT <= 0 && h.omverT <= 0, wil = kan && (loco || stoot || !h.opGrond && h.gesprongen && h.dubbel && v.y > 0) ? 1 : 0;
    W.w = klem(W.w + (wil ? dt : -dt) / .2, 0, 1); W.g = glad(0, 1, W.w); W.r += ((loco || stoot ? W.g : W.g * .4) - W.r) * (1 - Math.exp(-14 * dt)); W.t += dt; return W;
  },
  sprintRomp(dt, loco, vh) {
    const w = this.sprintStap(dt, loco, vh).r, L = this.L; if (w < .003) return; const a = HOUDING.romp * w;
    L.zetD('Hips', L.D('Hips', _q).premultiply(_r.setFromAxisAngle(XA, a * .7 / G))); for (const [n, k] of [['Spine', .5], ['Spine2', .2], ['Spine3', -.2], ['Chest', -.2], ['Neck', -.4], ['Neck2', -.4], ['Head', -.35]]) this.extra(n, a * k); /* onderrug buigt, borst blijft open, en zijn hoofd kijkt vooruit */
  },
  // beide armen achter hem: ze zwaaien niet mee met zijn passen, ze trillen alleen licht door de vaart
  sprintArm(dt, P) {
    const W = this.an, w = W?.g || 0; if (w < .003) return; const { L } = this, y = this.yh, R = Q().setFromAxisAngle(OP, y).multiply(_q.setFromAxisAngle(Z, -(this.leunZ || 0) * .8 / G)), t = W.t, sg = this.sg?.w || 0, hel = W.hel = this.held.opGrond ? Math.atan(klem(this.sl, -.8, .8)) * .9 : (W.hel || 0) * Math.exp(-6 * dt); /* op een helling lopen zijn armen gelijk met de grond */
    for (const [k, s] of [['Left', 1], ['Right', -1]]) {
      const w_ = k === 'Right' || this.sg?.vuist ? w * (1 - glad(.3, 1, sg)) : w; if (w_ < .003) continue; for (const n of ['Shoulder', 'Scapula']) { const b = k + n, D = L.D(b, Q()); L.zetD(b, D.slerp(Q(), w_ * .85)); } this.extra(k + 'Shoulder', 0, 0, 0); L.b[k + 'Shoulder'].updateWorldMatrix(false, true);
      const tr = .9 * Math.sin(t * 57 + s) + .6 * Math.sin(t * 83 + s * 2), la = (HOUDING.laag + tr * .8) / G + hel, ui = (HOUDING.uit + .7 * Math.sin(t * 69 + s * 3)) / G, d = v3(Math.sin(ui) * s, -Math.sin(la), -Math.cos(la)).normalize().applyQuaternion(R), S = L.plek(k + 'UpperArm', v3()), l = L.plek0[k + 'Hand'].distanceTo(L.plek0[k + 'LowerArm']) + L.b[k + 'LowerArm'].position.length(), pool = v3(s * .9, .25, .1).applyQuaternion(R);
      this.reik(k, 'Hand', S.addScaledVector(d, l * HOUDING.rek), w_, pool); if (k === 'Left' || this.held.wapen === 'vuisten') this.zetHand(k, d, v3(0, .5, 0).addScaledVector(v3(-s, 0, 0).applyQuaternion(R), .85).normalize(), w_);
    }
  }
};
