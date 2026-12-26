// Zijn houding bij het steken naar een monster aan het touw: zijwaarts als bij boogschieten, linkerarm voor hem uit aan het touw, rechterelleboog ver naar achteren. Dan stapt hij uit als een schermer: eerst zijn been, dan zijn heup, dan zijn borst, en zijn linkerhand trekt het touw tot naast zijn heup naar achteren.
// Waar zijn rechterhand en het monster zijn staat in touwsteek.js. Zijn rechterarm volgt in steekhouding.js.
import * as T from 'three';
import { hoekV } from './voeten.js';
import { PRIK } from './robotwaarden.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, OP = v3(0, 1, 0), _q = Q(), _r = Q();
export const PRIKSTAND = {
  heup: [-44, 14], borst: [-34, 26], buig: [1, 14], zak: [.085, .16], gewicht: [-.09, .27], // klaarstaan en uitgestapt: graden (min is rechterschouder naar achteren), hoe diep, en waar zijn gewicht is: eerst op zijn achterste been
  links: [[.10, .02, .53], [.13, -.05, .36], [.34, -.40, -.20]],                        // zijn linkerhand vanaf zijn linkerschouder: ver weg, aangetrokken, en helemaal naar achteren
  elleboog: [[1, .30, .10], [.5, .65, -.58]],                                           // waar zijn elleboog heen wijst: naar achteren, naar rechts en omhoog
  pols: { b: [-44, 42], z: [-20, 20], t: [-80, 80], n: [0, 0, 0], los: .12 },                    // hoe ver zijn pols mag om de kling recht vooruit te houden: buigen, opzij en draaien
  voor: { z: .23, x: .05, yaw: .12 }, achter: { z: -.27, x: -.07, yaw: -1.15 }, uitval: { x: -.10, yaw: -.06 }, bij: { z: .02, x: .11, yaw: .16 }, // zijn voeten: links voor, rechts dwars achter. Dan stapt rechts erlangs, en ten slotte komt links ernaast
  hiel: 34, til: .10                                                                     // zo ver komt zijn achterste hiel los, en zo hoog gaat zijn voet in de stap
};
export const PrikHouding = {
  prikStap(dt) { const s = this.held.prik, W = this.pk ??= { w: 0, b: 0, k: 0, tr: 0, kh: 0, kb: 0, kl: 0, kv: 0, zak: 0 }; if (s) { if (W.nr !== s) { W.nr = s; W.voet = null; } W.k = s.k; W.kh = s.heup; W.kb = s.borst; W.kl = s.links; W.kv = s.been * (.3 + .7 * s.lunge / PRIK.uitval); W.tr += (s.trek - W.tr) * (1 - Math.exp(-22 * dt)); W.vuist = s.vuist; W.yaw = Math.atan2(s.f.x, s.f.z); } W.w = klem(W.w + (s ? dt / .12 : -dt / .16), 0, 1); if (s?.na > 0) W.w = Math.min(W.w, 1 - .96 * s.na); /* hij komt terug naar gewoon staan, niet terug naar de schiethouding */ W.b = s ? Math.min(1, s.stil) * W.w : Math.max(0, W.b - dt / .10); if (W.w <= 0) W.nr = null; return W; },
  prikClip(tik, vh) { const s = this.held.prik; if (!s) return 0; const x = s.o.stuk > 0 ? null : s.b.translation(); if (x && s.fase === 'stand') this.kijkDoel = v3(x.x, x.y, x.z); if (!this.held.opGrond || vh >= .8 && s.fase === 'stand') return -1; tik('Idle'); return 24; },
  prikRomp(dt) {
    const W = this.prikStap(dt), C = PRIKSTAND, w = glad(0, 1, W.w); if (w < .003) return; const { L } = this, b = glad(0, 1, W.b), m = (a, k) => a[0] + (a[1] - a[0]) * k, heup = m(C.heup, W.kh) * b, borst = m(C.borst, W.kb) * w + m(C.heup, W.kb) * .5 * Math.max(0, w - b), buig = m(C.buig, W.kb) * w;
    L.zetD('Hips', L.D('Hips', _q).premultiply(_r.setFromAxisAngle(OP, heup / G))); for (const [n, a, c] of [['Spine', .06, .26], ['Spine2', .06, .26], ['Spine3', .44, .24], ['Chest', .44, .24]]) this.extra(n, buig * c, 0, borst * a); const terug = -(heup + borst) * .95; for (const [n, a] of [['Neck', .28], ['Neck2', .28], ['Head', .44]]) this.extra(n, -buig * 1.3 * a, 0, terug * a); /* zijn gezicht blijft naar het monster */ W.zak = (C.zak[0] + (C.zak[1] - C.zak[0]) * W.kv) * b; W.gew = (C.gewicht[0] + (C.gewicht[1] - C.gewicht[0]) * W.kv) * b;
  },
  prikElleboog(pool, n, rechts) { const [a, b] = PRIKSTAND.elleboog, k = this.pk?.k || 0, m = i => a[i] + (b[i] - a[i]) * k; pool.copy(n).multiplyScalar(m(0)).addScaledVector(rechts, m(1)).addScaledVector(OP, m(2)); },
  prikPols(w) { const p = PRIKSTAND.pols; return { b: p.b, z: p.z, t: p.t, n: p.n, los: 1 + (p.los - 1) * w, ook: null }; },
  // staat hij, dan zet hij zijn linkervoet voor en zijn rechter dwars achter zich. Bij de steek stapt zijn rechtervoet langs zijn linker naar voren. Die blijft staan met zijn hiel los, en komt er daarna bij
  prikVoeten(dt, P) {
    const W = this.pk, s = this.held.prik, { voeten: vt } = this; if (!W || !s || !this.held.opGrond || s.stil < .02) {
      if (W?.voet) { W.voet = null; this.prikUit = { Left: vt.f.Left.p.clone(), Right: vt.f.Right.p.clone() }; this.voetenVrij(); } return false; }
    const C = PRIKSTAND, y = W.yaw, d = v3(Math.sin(y), 0, Math.cos(y)), l = v3(d.z, 0, -d.x), S = W.voet ??= { t: 0, vers: vt.w < .6, Left: { p: vt.f.Left.p.clone(), y: vt.f.Left.yaw, k: vt.f.Left.pitch }, Right: { p: vt.f.Right.p.clone(), y: vt.f.Right.yaw, k: vt.f.Right.pitch } }; S.t += dt; const g = glad(0, .14, S.t), vo = this.voetY, O = s.van ? v3(s.van.x, vo, s.van.z) : v3(P.x, vo, P.z), zet = (n, x, yy, z, yaw, pitch) => this.zetVoet(vt.f[n], x, yy + (S.vers ? 0 : Math.max(0, S[n].p.y - vo) * (1 - g)), z, yaw, pitch + (S.vers ? 0 : S[n].k * (1 - g)), S.vers ? g : 1), op = (z, x) => O.clone().addScaledVector(d, z).addScaledVector(l, x), st = s.lunge / PRIK.uitval, uit = st > 0 ? s.been : 0, bij = st > 0 ? glad(.10, .92, s.na) : 0, bult = u => Math.sin(Math.PI * u);
    { const A = C.voor, B = C.bij, q = S.Left, a = op(A.z, A.x), e = a.clone().lerp(op((PRIK.uitval + PRIK.bij + B.z) * st, B.x), bij); if (S.vers && S.t <= dt * 1.5) { q.p.copy(e); q.y = y + A.yaw; } zet('Left', q.p.x + (e.x - q.p.x) * g, vo + .05 * bult(g) + .05 * bult(bij), q.p.z + (e.z - q.p.z) * g, q.y + hoekV(q.y, y + A.yaw + (B.yaw - A.yaw) * bij) * g, C.hiel * st * glad(.25, 1, uit) * (1 - glad(0, .9, bij))); }
    { const A = C.achter, B = C.uitval, q = S.Right, e = op(A.z + ((PRIK.uitval + PRIK.voet) * st - A.z * (st > 0 ? 1 : 0)) * uit, A.x + (B.x - A.x) * uit * (st > 0 ? 1 : 0)); if (S.vers && S.t <= dt * 1.5) { q.p.copy(e); q.y = y + A.yaw; } zet('Right', q.p.x + (e.x - q.p.x) * g, vo + .05 * bult(g) + C.til * bult(uit), q.p.z + (e.z - q.p.z) * g, q.y + hoekV(q.y, y + A.yaw + (B.yaw - A.yaw) * glad(0, .7, uit)) * g, 8 * g * (1 - uit) + 26 * bult(Math.min(1, uit * 1.6)) * (uit < .625 ? 1 : 0) - 14 * bult(klem((uit - .5) * 2, 0, 1))); }
    this.slT.copy(d).multiplyScalar(W.gew || 0).setY(-W.zak); return true;
  },
  // rent hij meteen weg, dan zwaait de voet die loskomt verder vanaf de plek waar hij stond
  prikLos(P) { const u = this.prikUit; this.prikUit = null; if (u) for (const n in u) { const f = this.voeten.f[n], p = u[n]; if (f.st === 'zwaai') f.naG = { x: p.x - P.x, y: p.y, z: p.z - P.z, u: f.u }; } },
  // zijn linkerarm: gestrekt aan het touw, en hij trekt het monster naar zich toe
  prikArm(dt, P) {
    const W = this.pk; if (!W || W.w < .02) return; const { L, held } = this, s = held.prik, w = glad(0, 1, W.w), y = W.yaw, d = v3(Math.sin(y), 0, Math.cos(y)), l = v3(d.z, 0, -d.x), S = L.plek('LeftUpperArm', v3()), [A, B, D] = PRIKSTAND.links, mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), q = mix(mix(A, B, W.tr), D, W.kl), doel = S.clone().addScaledVector(l, q[0] * .5).addScaledVector(OP, q[1]).addScaledVector(d, q[2]), x = s && s.k < 1 && !(s.o.stuk > 0) ? s.b.translation() : null, r = x ? v3(x.x, x.y, x.z).sub(doel).normalize() : d.clone(), pool = l.clone().multiplyScalar(.75).addScaledVector(OP, -.35).addScaledVector(d, -.55);
    for (let i = 0; i < 3; i++) { const a = L.plek('LeftHand', v3()).sub(L.plek('LeftLowerArm', v3())).normalize().multiplyScalar(.7).addScaledVector(r, .5).normalize(); this.zetHand('Left', a, l.clone().negate(), w); this.reik('Left', 'Palm', doel, w, pool); }
    if (held.haak && s) { const H = L.plek('LeftHand', v3()), Pm = L.plek('LeftPalm', v3()); this.touwPunt = Pm.clone().addScaledVector(r, .05); this.touwKop = [H, Pm]; }
  }
};
