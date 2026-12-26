// Zijn houding bij de aanval aan de haak: plat door de lucht achter zijn zwaard aan, voeten ertegen, en na een kill gehurkt op zijn doel.
// Waar hij is staat in aanval.js. Zijn rechterarm volgt het zwaard in steekhouding.js, zijn linkerhand houdt het touw.
import * as T from 'three';
import { AANVAL } from './aanval.js';
import { RugHouding } from './rughouding.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI;
export const AanvalHouding = {
  ...RugHouding,
  aanvalClip(tik) {
    const s = this.held.aanval, A = this.anim.a; if (!s || s.fase === 'uit') return 0; if (s.rug) return this.rugClip(tik, s); const b = s.zw.hand && this.held.borst(s.o); if (b) this.kijkDoel = v3(b.x, b.y, b.z); if (s.staand || s.stap && s.fase === 'in') return 0;
    if (s.fase === 'af') { tik('VoetTegen'); return 30; } A[AANVAL.clip].f = AANVAL.clipF; if (s.fase === 'kill') { const n = glad(.1, .9, s.neer || 0), op = s.op || 0; A.LandDiep.f = .30 + .55 * op; tik(AANVAL.clip, 1 - n); tik('LandDiep', n); return 24; } tik(AANVAL.clip); return 22;
  },
  aanvalStand(Qd, yaw) {
    const s = this.held.aanval; if (s?.rug) return this.rugStand(Qd, yaw, s); if (!s || s.fase === 'uit' || s.staand || s.stap && s.fase === 'in') return 0; const e = this.euA ??= new T.Euler(0, 0, 0, 'YXZ'), d = s.zw.d, el = d ? Math.asin(klem(d.y, -1, 1)) : 0, ligt = (90 / G - (s.fase === 'kill' ? 0 : el)) * AANVAL.lig * s.plat;
    e.set(s.fase === 'af' ? ligt - .25 * (1 - s.plat) : s.fase === 'kill' ? ligt + .12 * (s.neer || 0) * (1 - (s.op || 0)) : ligt, yaw, 0); Qd.setFromEuler(e); return s.fase === 'vlucht' || s.fase === 'in' ? 24 : 30;
  },
  // zijn lijf hangt achter zijn hand aan: zo is zijn arm bijna gestrekt en houdt hij het heft echt vast
  aanvalRomp(dt) {
    const s = this.held.aanval, W = this.av ??= { w: 0, p: v3() }, w = s?.zw, aan = s && !s.rug && w.hand && !s.staand && !(s.stap && s.fase === 'in') && (s.fase !== 'kill' || (s.neer || 0) < .5) && s.fase !== 'uit'; W.w = klem(W.w + (aan ? dt / .10 : -dt / .16), 0, 1); if (W.w <= 0) { W.p.set(0, 0, 0); return; }
    if (aan) { const P = this.P, H = s.fase === 'vlucht' && w.rel ? v3(P.x + w.rel.x, P.y + w.rel.y, P.z + w.rel.z) : v3(w.hand.x, w.hand.y, w.hand.z), d = w.d, f = s.f; this.wortel.updateMatrixWorld(true); const D = v3(d.x, d.y, d.z), op = v3(0, 1, 0).addScaledVector(D, -D.y).normalize(), h = AANVAL.armOp / G; H.addScaledVector(D, -AANVAL.arm * Math.cos(h)).addScaledVector(op, AANVAL.arm * Math.sin(h)).add(v3(-f.z * .02, 0, f.x * .02)).sub(this.L.plek('RightUpperArm', v3())).clampLength(0, .55); W.p.lerp(H, 1 - Math.exp(-(s.fase === 'vlucht' ? 16 : 40) * dt)); }
    this.wortel.position.addScaledVector(W.p, glad(0, 1, W.w));
  }
};
