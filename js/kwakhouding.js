// Zijn houding bij de grondklap: zijn linkerschouder draait naar achteren terwijl zijn arm omhoog zwaait, dan klapt alles naar voren en zakt hij diep door zijn knieen, rechtervoet voor.
// Waar zijn linkerhand en het monster zijn staat in kwak.js.
import * as T from 'three';
import { hoekV } from './voeten.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, OP = v3(0, 1, 0), _q = Q(), _r = Q();
export const KWAKSTAND = {
  heup: [16, -14], borst: [30, -26], buig: [-9, 40], bekken: 16,          // uitgehaald en geslagen: graden (plus is zijn linkerschouder naar achteren), en zoveel van het buigen doet zijn bekken
  zak: .29, gewicht: [-.05, .10],                                         // zo diep zakt hij, en waar zijn gewicht is
  voor: { z: .22, x: -.11, yaw: -.10 }, achter: { z: -.20, x: .12, yaw: .62 }, hiel: 30 // rechts voor, links achter met zijn hiel los
};
// met het kristal van de octopus: hetzelfde, maar hij gooit alles erin
const ZWAAR = { heup: [30, -24], borst: [44, -38], buig: [-24, 52], bekken: 26, zak: .40, gewicht: [-.12, .20], voor: { z: .36, x: -.14, yaw: -.10 }, achter: { z: -.34, x: .15, yaw: .72 }, hiel: 42 };
export const KwakHouding = {
  kwakStap(dt) {
    const s = this.held.kwak, W = this.kw ??= { w: 0, k: 0, d: 0, yaw: 0 }; if (s) { if (W.nr !== s) { W.nr = s; W.voet = null; W.k = -1; } W.yaw = Math.atan2(s.f.x, s.f.z); W.f = s.f; W.C = s.zwaar ? ZWAAR : KWAKSTAND; W.hand = s.hand; W.d = s.diep; W.op = s.fase === 'op' ? s.u : 1; W.k = s.fase === 'op' ? 0 : s.fase === 'neer' ? glad(.12, 1, s.u) : 1; }
    W.w = klem(W.w + (s && s.fase !== 'terug' ? dt / .07 : -dt / .22), 0, 1); if (W.w <= 0) { W.nr = null; W.d = 0; } return W;
  },
  kwakClip(tik) { const s = this.held.kwak; if (!s) return 0; const p = this.P, k = s.plek; this.kijkDoel = v3(p.x + s.f.x * k.ver, p.y - (s.fase === 'op' ? .2 : .85), p.z + s.f.z * k.ver); tik('Idle'); return 24; },
  kwakRomp(dt) {
    const W = this.kwakStap(dt), C = W.C || KWAKSTAND, w = glad(0, 1, W.w); if (w < .003) return; const { L } = this, m = a => (a[0] * W.op + (a[1] - a[0] * W.op) * W.k) * w, heup = m(C.heup), borst = m(C.borst), buig = m(C.buig), bk = C.bekken * W.k * w;
    L.zetD('Hips', L.D('Hips', _q).premultiply(_r.setFromAxisAngle(OP, heup / G)).premultiply(_r.setFromAxisAngle(v3(Math.cos(W.yaw), 0, -Math.sin(W.yaw)), bk / G))); for (const [n, a, c] of [['Spine', .06, .27], ['Spine2', .06, .27], ['Spine3', .44, .24], ['Chest', .44, .22]]) this.extra(n, buig * c, 0, borst * a); const terug = -(heup + borst) * .9; for (const [n, a] of [['Neck', .28], ['Neck2', .28], ['Head', .44]]) this.extra(n, -(buig + bk) * .55 * a, 0, terug * a);
  },
  // zijn voeten: rechts een stap naar voren, links blijft achter. Daarna gaan ze gewoon verder vanaf waar ze staan
  kwakVoeten(dt, P) {
    const W = this.kw, s = this.held.kwak, { voeten: vt } = this; if (!W || !s || !this.held.opGrond || s.fase === 'terug' && Math.hypot(this.vx || 0, this.vz || 0) > .8) { if (W?.voet) { W.voet = null; this.voetenVrij(); } return false; }
    const C = W.C || KWAKSTAND, y = W.yaw, d = v3(Math.sin(y), 0, Math.cos(y)), l = v3(d.z, 0, -d.x), vo = this.voetY, S = W.voet ??= { t: 0, vers: vt.w < .6, Left: { p: vt.f.Left.p.clone(), y: vt.f.Left.yaw, k: vt.f.Left.pitch }, Right: { p: vt.f.Right.p.clone(), y: vt.f.Right.yaw, k: vt.f.Right.pitch } }; S.t += dt;
    const zet = (n, A, g, til, hiel) => { const q = S[n], e = P.clone().addScaledVector(d, A.z).addScaledVector(l, A.x); if (S.vers && S.t <= dt * 1.5) { q.p.copy(e); q.y = y + A.yaw; q.k = 0; } e.copy(S[n + 'e'] ??= e.clone()); this.zetVoet(vt.f[n], q.p.x + (e.x - q.p.x) * g, vo + Math.max(0, q.p.y - vo) * (1 - g) + til * Math.sin(Math.PI * g), q.p.z + (e.z - q.p.z) * g, q.y + hoekV(q.y, y + A.yaw) * g, q.k * (1 - g) + hiel, S.vers ? Math.max(.2, g) : 1); };
    zet('Left', C.achter, glad(0, .13, S.t), .05, C.hiel * W.k * (s.fase === 'terug' ? W.d : 1)); zet('Right', C.voor, glad(.10, .30, S.t), .10, 0); this.slT.copy(d).multiplyScalar((C.gewicht[0] * W.op + (C.gewicht[1] - C.gewicht[0] * W.op) * W.k) * W.w).setY(-C.zak * W.d); return true;
  },
  // zijn linkerarm zwaait, met het touw in zijn vuist
  kwakArm(dt, P) {
    const W = this.kw; if (!W || W.w < .02 || !W.hand) return; const { L, held } = this, s = held.kwak, w = glad(0, 1, W.w), f = v3(W.f.x, 0, W.f.z), l = v3(f.z, 0, -f.x), voet = P.y - .975, doel = v3(P.x, voet + W.hand[1], P.z).addScaledVector(l, W.hand[0]).addScaledVector(f, W.hand[2]), houdt = !!held.kwakHoudt?.(), x = houdt ? s.b.translation() : null, r = x ? v3(x.x, x.y, x.z).sub(doel).normalize() : f.clone().multiplyScalar(.5).addScaledVector(OP, -.85).normalize(), pool = l.clone().multiplyScalar(.9).addScaledVector(OP, W.k > 0 ? .25 * (1 - W.k) - .1 : -.1).addScaledVector(f, -.35 + .25 * W.k);
    for (let i = 0; i < 3; i++) { const a = L.plek('LeftHand', v3()).sub(L.plek('LeftLowerArm', v3())).normalize().multiplyScalar(.75).addScaledVector(r, .45).normalize(); this.zetHand('Left', a, l.clone().negate(), w); this.reik('Left', 'Palm', doel, w, pool); }
    if (houdt) { const H = L.plek('LeftHand', v3()), Pm = L.plek('LeftPalm', v3()); this.touwPunt = Pm.clone().addScaledVector(r, .05); this.touwKop = [H, Pm]; } this.kwFout = L.plek('LeftPalm', v3()).distanceTo(doel) * w;
  }
};
