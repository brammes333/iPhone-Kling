// Hoe hij gaat zitten, zit en weer opstaat. Zitten: op zijn kont, benen licht gebogen voor zich, achterover leunend op zijn handen achter zijn rug.
// Alles hangt aan een getal: u = 0 is staan, u = 1 is zitten. Opstaan is dezelfde weg terug, dus hij kan op elk moment omkeren zonder sprong. Wanneer hij gaat zitten staat in zitten.js.
import * as T from 'three';
import { GREEP, KLING } from './vrij.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, OP = v3(0, 1, 0), _q = Q(), _s = v3();
export const ZITSTAND = {
  heup: .108, achter: -.31, leun: 60, land: 57, voor: 20, rug: 22, rol: 14, draai: 12, // heup = hoogte van zijn bekken, achter = hoe ver achter de plek waar hij stond, verder in graden: leun = achterover in rust, land = achterover als zijn kont neerkomt, voor = voorover onderweg, rug = hoe rond zijn rug is, rol en draai = naar zijn linkerhand toe
  hand: { Left: [.26, -.44, .034], Right: [.33, -.46, .078], leeg: [.26, -.44, .037] }, zwaard: [.95, .30], vuist: .1, elleboog: [-.9, .5, 0], // opzij, achter zijn heup en hoogte van zijn handpalm (rechts ligt die op het handvat, leeg = rechts zonder zwaard). zwaard = waar de kling heen wijst: opzij en naar achteren
  voet: { Left: [.13, .57, 0, .14], Right: [.17, .66, -10, .22] }, // opzij, voor zijn heup, hoek van zijn voet (- is op zijn hiel) en hoe ver hij naar buiten staat
  zak: [.03, .50], arm: { Left: [.14, .44], Right: [.16, .62] }, been: { Right: [.53, .75], Left: [.70, .92] }, scheef: .6, wacht: [5, 9], leeft: { links: { T: 2.8, ky: 48 }, rechts: { T: 2.8, ky: -48 }, lucht: { T: 3.6, ky: 10, kp: 40 }, knie: { T: 3.2, knie: .16 }, tik: { T: 2.4, tik: -11 } }, // van u tot u: zakken, handen neerzetten en voeten verplaatsen. wacht = zoveel seconden tussen twee kleine dingen
};
const KANT = [['Left', 1], ['Right', -1]];

export const ZitHouding = {
  zitStap(dt) {
    const z = this.held.zit, W = this.zt ??= { u: 0, w: 0, hand: { Left: 0, Right: 0 }, rw: 0, t: 0, rust: 0, rel: 0, pit: 0 }; if (z) { if (!W.aan) { W.aan = true; W.nieuw = true; } W.op = !!z.op; W.u = z.u; W.v = z.v; W.t += dt; } else { if (W.aan) { W.aan = false; W.los = true; } W.u = Math.max(0, W.u - dt * 2.2); W.t = 0; }
    const u = W.u, C = ZITSTAND; W.w = glad(0, .5, u); for (const [k] of KANT) W.hand[k] = glad(...C.arm[k], u); W.rw = W.hand.Right; W.zw = glad(.10, .52, u); W.zak = glad(...C.zak, u); W.buig = C.rug * glad(.20, .60, u) + 12 * glad(0, .2, u) * (1 - glad(.2, .45, u)); this.zitLeeft(dt, z); return W;
  },
  // kleine dingen: over zijn schouder kijken als hij gaat zitten, even natrillen als hij neerkomt, en daarna steeds iets anders
  zitLeeft(dt, z) {
    const W = this.zt, C = ZITSTAND, u = W.u, naar = (n, x, k) => { W[n] = (W[n] || 0) + (x - (W[n] || 0)) * (1 - Math.exp(-k * dt)); if (Math.abs(W[n]) < 1e-4) W[n] = 0; }; if (u <= 0) { W.ky = W.kp = W.knie = W.tik = W.veer = W.veerV = W.tikW = 0; W.doet = null; return; }
    if (z && !z.op && W.u0 < .5 && u >= .5) W.veerV = -34; W.u0 = u; W.veerV = (W.veerV || 0) + (-90 * (W.veer || 0) - 9 * (W.veerV || 0)) * dt; W.veer = (W.veer || 0) + W.veerV * dt;
    let ky = 0, kp = 0, knie = 0, tik = 0; const kijkt = z && !z.op ? glad(.04, .16, u) * (1 - glad(.34, .56, u)) : 0; ky += 58 * kijkt; kp -= 30 * kijkt;
    if (z && !z.op && u >= 1) { if (!W.doet) { W.wacht = (W.wacht ?? 3) - dt; if (W.wacht <= 0) { const kan = Object.keys(C.leeft).filter(n => n !== W.laatst); W.laatst = kan[Math.floor(Math.random() * kan.length)]; W.doet = { ...C.leeft[W.laatst], n: W.laatst, t: 0 }; } } const d = W.doet; if (d) { d.t += dt; ky += d.ky || 0; kp += d.kp || 0; knie += d.knie || 0; tik += d.tik || 0; if (d.t >= d.T) { W.doet = null; W.wacht = C.wacht[0] + Math.random() * (C.wacht[1] - C.wacht[0]); } } } else { W.doet = null; W.wacht = 3; }
    naar('ky', ky, 5); naar('kp', kp, 5); naar('knie', knie, 3); naar('tikW', tik, 9); W.tik = W.tikW ? W.tikW * Math.max(0, Math.sin((W.doet?.t ?? 0) * 2 * Math.PI * 1.7)) : 0;
  },
  // het vlak waar hij op zit: vooruit, zijn links en recht van de grond af
  zitVlak(yaw) { const W = this.zt, n = this.held.grond?.n || OP, N = v3(n.x, n.y, n.z).lerp(OP, 1 - glad(.05, .5, W.u)).normalize(), f = v3(Math.sin(yaw), 0, Math.cos(yaw)); f.addScaledVector(N, -f.dot(N)).normalize(); return { n: N, f, l: v3().crossVectors(N, f) }; },
  zitStand(Qd, yaw) {
    const W = this.zt, C = ZITSTAND, u = W?.u || 0; if (!W?.aan) return 0; const V = this.zitVlak(yaw), e = this.euZ ??= new T.Euler(0, 0, 0, 'YXZ'); if (W.nieuw) W.q0 = this.q.clone().premultiply(_q.setFromAxisAngle(OP, -yaw)); W.q0.slerp(_q.identity(), 1 - Math.exp(-dtVan(this) * 5)); /* zo stond hij net nog, dat verdwijnt rustig */
    const p = C.voor * glad(0, .20, u) * (1 - glad(.20, .42, u)) - C.land * glad(.20, .48, u) - (C.leun - C.land) * glad(.52, .96, u), r = C.rol * glad(.20, .40, u) * (1 - glad(.42, .60, u)); W.pitch = p; W.rol = r;
    Qd.setFromRotationMatrix((this.mZ ??= new T.Matrix4()).makeBasis(V.l, V.n, V.f)).multiply(_q.setFromEuler(e.set((p + (W.veer || 0)) / G, 0, r / G))).multiply(W.q0); return 60;
  },
  zitRomp() {
    const W = this.zt, C = ZITSTAND, u = W?.u || 0; if (u < .002) return; this.L.zetD('Hips', this.L.D('Hips', Q()).slerp(_q.identity(), W.w)); const b = W.buig, d = C.draai * glad(.16, .38, u) * (1 - glad(.40, .58, u)); for (const [n, k] of [['Spine', .3], ['Spine2', .3], ['Spine3', .2], ['Chest', .2]]) { const x = this.L.ontleed(this.L.D(n), n); this.extra(n, b * k, -x[1] * W.w, -x[2] * W.w); } /* recht op zijn heupen, anders komt zijn rechterhand niet bij de grond */ for (const [n, k] of [['Spine3', .5], ['Chest', .5]]) this.extra(n, 0, 0, d * k);
    const op = glad(.45, .8, u); for (const [k, s] of KANT) this.extra(k + 'Shoulder', 0, s * 9 * op, 0); /* door het leunen zitten zijn schouders iets hoger */
  },
  // zijn heupen en voeten. Geeft true zolang hij hier de baas over is
  zitVoeten(dt, P) {
    const W = this.zt, C = ZITSTAND, { L, wortel, voeten: vt } = this; if (!W) return false; if (!W.aan) { if (W.los) { W.los = false; W.vrij = true; this.voetenVrij(); this.dq = 14; } return false; }
    const u = W.u, y = this.yh, V = this.zitVlak(y), plek = (a, b) => { const q = v3(P.x, 0, P.z).addScaledVector(V.f, a).addScaledVector(V.l, b); q.y = this.slidingY(q.x, q.z); return q; }; wortel.updateMatrixWorld(true); const H = L.plek('Hips', v3());
    if (W.nieuw) { W.nieuw = false; W.h0 = (W.hl ? W.hl.clone() : H.clone().sub(P)); W.p0 = {}; W.f0 = {}; for (const [k] of KANT) { const f = vt.f[k], q = f.p.clone().sub(P); W.f0[k] = [q.dot(V.f), q.dot(V.l), f.yaw, f.pitch]; f.voor = null; } }
    const seat = plek(C.achter, 0).addScaledVector(V.n, C.heup), h0 = W.h0.clone().add(P), wil = v3().lerpVectors(h0, seat, glad(0, .44, u)); wil.y = mix(h0.y, seat.y, W.zak); wortel.position.add(wil.sub(H)); wortel.updateMatrixWorld(true);
    for (const [k, s] of KANT) {
      const f = vt.f[k], a = W.f0[k], [zij, voor, pt, uit] = C.voet[k], [b, e] = C.been[k], x = glad(b, e, u), q = plek(mix(a[0], C.achter + voor, x), mix(a[1], s * zij, x)), til = .075 * Math.sin(Math.PI * klem((u - b) / (e - b), 0, 1)) ** 1.2, tik = k === 'Right' ? W.tik || 0 : 0;
      this.zetVoet(f, q.x, q.y + til, q.z, a[2] + (y + s * uit - a[2]) * x, mix(a[3] * (1 - glad(0, .3, u)), pt, x) + 14 * til / .075 + tik, 1); f.p.copy(q).addScaledVector(V.n, til); f.n.copy(V.n); const kn = glad(.10, .52, u), dy = Math.atan2(Math.sin(f.yaw - y), Math.cos(f.yaw - y)), py = dy - klem(dy * .45, -.16, .16) + s * .06; f.pool = v3().addScaledVector(V.f, Math.cos(py) * (1 - .7 * kn)).addScaledVector(V.n, kn).addScaledVector(V.l, Math.sin(py) * (1 - kn) + s * kn * (.20 + (k === 'Left' ? W.knie || 0 : 0)));
    }
    return true;
  },
  // net weer los: zijn heupen gaan vloeiend naar waar het lopen of springen ze wil hebben
  zitNa(dt, P) {
    const W = this.zt; if (!W) return; const { L, wortel } = this; if (W.vrij) { W.vrij = false; wortel.updateMatrixWorld(true); W.rest = W.hl.clone().add(P).sub(L.plek('Hips', v3())); if (W.rest.length() > .6) W.rest.setLength(.6); } if (W.rest) { W.rest.multiplyScalar(Math.exp(-13 * dt)); if (W.rest.length() < .002) W.rest = null; else wortel.position.add(W.rest); }
    wortel.updateMatrixWorld(true); W.hl = L.plek('Hips', v3()).sub(P);
  },
  // zijn handen, als allerlaatste: van waar zijn arm hangt gaan ze over een vloeiende baan naar hun plek op de grond
  zitHanden(P) {
    const W = this.zt, C = ZITSTAND, { L, held } = this; if (!W || W.u < .002) return; const V = this.zitVlak(this.yh), leeg = held.wapen === 'vuisten' || this.riemW > .5, wp = L.b.Weapon, neer = V.n.clone().negate(), riem = this.riemW > 0 ? wp.matrixWorld.clone() : null;
    for (const [k, s] of KANT) {
      const zw = k === 'Right' && !leeg, w = W.hand[k], [b0, b1] = C.arm[k], wh = glad(b0, b0 + (b1 - b0) * .78, W.u), d = Math.max(wh, zw ? W.zw : 0), [zij, ach, hoog] = k === 'Right' && !zw ? C.hand.leeg : C.hand[k]; if (d < .001) continue; const f = v3().addScaledVector(V.f, -1).addScaledVector(V.l, s * (zw ? C.vuist : .45)).normalize(), W0 = zw ? wp.getWorldQuaternion(Q()).multiply(L.inv.Weapon) : null;
      const S = L.plek(k + 'UpperArm', v3()), E0 = L.plek(k + 'LowerArm', v3()), H0 = L.plek(k + 'Hand', v3()), p0 = L.plek(k + 'Palm', v3()), wil = v3(P.x, 0, P.z).addScaledVector(V.f, C.achter + ach).addScaledVector(V.l, s * zij); { const z = 1 - glad(b1 - .14, b1, W.u); if (z > 0) { const q = S.clone().sub(P); wil.addScaledVector(V.f, (q.dot(V.f) - C.achter + .26) * z).addScaledVector(V.l, (q.dot(V.l) - s * .11) * z); } } /* onderweg hangt de plek nog aan zijn schouder, want verder komt zijn arm niet */ wil.y = this.slidingY(wil.x, wil.z); wil.addScaledVector(V.n, hoog);
      const buig = E0.sub(S.clone().add(H0).multiplyScalar(.5)).normalize(), pool = buig.lerp(v3().addScaledVector(V.f, C.elleboog[0]).addScaledVector(V.l, s * C.elleboog[1]).addScaledVector(V.n, C.elleboog[2]).normalize(), glad(0, .7, wh)), hg = mix(p0.y, wil.y, w), q = p0.lerp(wil, wh); q.y = hg; /* eerst naar achteren, dan pas omlaag */ const laag = this.slidingY(q.x, q.z) + hoog * glad(0, .1, w); if (q.y < laag) q.y = laag; const n = [k + 'ForeTwist', k + 'Hand'], nu = n.map(x => L.b[x].quaternion.clone());
      const leg = () => { n.forEach((x, j) => L.b[x].quaternion.copy(nu[j])); L.b[n[0]].updateWorldMatrix(false, true); this.zetHand(k, f, neer, d); return L.plek(k + 'Palm', v3()).distanceTo(q); }; leg(); if (w > 0) for (let i = 0; i < 14; i++) { this.reik(k, 'Palm', q, 1, pool); if (((W.fout ??= {})[k] = leg()) < .001) break; if (i === 13) W.fout[k] = this.reik(k, 'Palm', q, 1, pool); } /* de pols draait mee met zijn arm, dus arm en hand om de beurt tot het echt klopt */ if (!zw) this.zitVingers(k, w);
      if (zw) { const G0 = L.plek('Weapon', v3()), laagst = r => { const p = G0.clone().addScaledVector(r, KLING); return this.slidingY(p.x, p.z) + .014 - G0.y; }, t = v3().addScaledVector(V.l, -C.zwaard[0]).addScaledVector(V.f, -C.zwaard[1]).normalize(); t.y += laagst(t) / KLING; t.normalize(); const x = v3(1, 0, 0).applyQuaternion(W0), nn = V.n.clone().multiplyScalar(this.zitKant ??= Math.sign(x.dot(V.n)) || 1), y = v3().crossVectors(t, nn).normalize(); nn.crossVectors(y, t); const Wv = Q().setFromRotationMatrix(this.mZ.makeBasis(nn, y, t)); W.kl = W0.slerp(Wv, W.zw); { const r = v3(0, 0, 1).applyQuaternion(W.kl), h = laagst(r) - r.y * KLING; if (h > 0) { const r1 = r.clone(); r1.y = Math.min(.9, r.y + h / KLING); const m = Math.sqrt(1 - r1.y * r1.y) / (Math.hypot(r.x, r.z) || 1); r1.x *= m; r1.z *= m; W.kl.premultiply(_q.setFromUnitVectors(r, r1)); } } /* onderweg schuift de punt over de grond, nooit erdoorheen */ W.plat = W.kl.angleTo(L.b.RightHand.getWorldQuaternion(Q()).multiply(L.inv.RightHand).multiply(GREEP)) * G; L.zetD('Weapon', wp.parent.getWorldQuaternion(Q()).multiply(L.inv[wp.parent.name]).invert().multiply(W.kl)); wp.updateWorldMatrix(false, true); } /* de kling ligt plat op de grond */
    }
    if (riem) { const o = wp.parent, m = o.matrixWorld.clone().invert().multiply(riem); m.decompose(wp.position, wp.quaternion, _s); wp.updateWorldMatrix(false, true); } /* het handvat aan zijn riem blijft daar */
  },
  // waar hij heen kijkt. Zijn heupen liggen achterover, dus het deel dat zijn rug al goedmaakt hoort er niet bij. Kijkt de camera hem van voren aan, dan kijkt hij gewoon rustig voor zich uit
  zitKijk(rel, pit) { const W = this.zt, w = W.w, m = 1 - glad(75, 115, Math.abs(rel)) * w, recht = W.aan ? (W.pitch || 0) + W.buig : 0, k = 1 + .2 * w; if (W.aan) { const d = (recht - (W.recht ?? recht)) * k; this.kijkt.hp.x += d * .74; this.kijkt.bp.x += d * .19; } W.recht = W.aan ? recht : null; /* zijn nek beweegt meteen mee met zijn romp, anders loopt zijn hoofd achter */ return [(rel * m + W.ky) * k, (recht + (pit - recht) * m + W.kp) * k]; },
  zitScheef(hy) { const W = this.zt; return W?.aan ? C_.scheef * ((W.pitch || 0) + W.buig) * Math.sin(hy / G) / 3 : 0; }, /* kijkt hij opzij, dan houdt hij zijn hoofd toch bijna recht */
  zitBuig(q) { return this.zt?.aan ? q.multiply(_q.setFromAxisAngle(_s.set(1, 0, 0), this.zt.buig / G)) : q; },
  zitVingers(k, w) { const L = this.L, s = k === 'Left' ? 1 : -1; for (let i = 0; i < 5; i++) for (let j = 1; j < 4; j++) { const n = i ? `${k}F${i}_${j}` : `${k}Thumb${j}`, b = L.b[n], o = b.quaternion.clone(); L.zetD(n, L.maak(n, i ? [j === 1 ? 0 : 2, j === 1 ? s * (i - 2.5) * -5 : 0, 0] : j === 1 ? [6, s * -6, s * 24] : [j === 2 ? 4 : 0, 0, 0], Q())); L.klem(n); b.quaternion.slerpQuaternions(o, b.quaternion.clone(), w); } L.b[k + 'Hand'].updateWorldMatrix(false, true);
    if (w > .5) for (let i = 1; i < 5; i++) { const n = `${k}F${i}_`, a = L.plek(n + 1, v3()), t = L.plek(n + 3, v3()), op = this.slidingY(t.x, t.z) + .014 - t.y; if (op <= 0) continue; const x = L.ontleed(L.D(n + 1), n + 1).slice(); x[0] -= Math.asin(Math.min(.6, op / a.distanceTo(t))) * G * (w - .5) * 2; L.zetD(n + 1, L.maak(n + 1, x, Q())); L.klem(n + 1); L.b[n + 1].updateWorldMatrix(false, true); } /* kantelt zijn hand iets, dan buigen zijn vingers mee met de grond */ }
};
const C_ = ZITSTAND, dtVan = f => f.dtZ || 1 / 60;
