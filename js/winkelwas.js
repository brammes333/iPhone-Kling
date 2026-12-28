// De schoonmaakmachine van Cam Leon (het lijkt verdacht veel op een magnetron): je zet Kling erin, het deurtje gaat dicht, hij tolt giechelend rond in het schuim, de ruit trilt, en hij komt er glimmend uit (winkelglans.js).
// Alles in maten van de winkel (winkelspel.js, hier p). V zegt wanneer alles gebeurt, in tellen van het filmpje. De eerste keer vertelt Cam er eerst iets over, de keren daarna begint het filmpje later.
import * as T from 'three';
import { v3, glad, klem } from './rioolbak.js';
import { mix } from './plek.js';
import { Los, WINKEL, zet } from './winkel.js';
import { KENNIS, KLINGS, REGELS } from './winkeltekst.js';
import { bubbel, ding, giechel, noot } from './winkelgeluid.js';
import { kl, lu } from './deelgeluid.js';
import { knip, moe, nieuw } from './knip.js';
// klets = Kling mag, in = hij vliegt erin, dicht = het deurtje slaat dicht, aan = draaien, cam = even naar Cam die toekijkt, plat = hij plakt tegen de ruit, ding = klaar, uit = hij komt eruit, zegt = zijn regel
export const V = { klets: 5.8, in: 8.8, dicht: 9.35, aan: 9.95, cam: 12.2, terug: 13.8, plat: 14.5, ding: 16.0, open: 16.35, uit: 16.65, zegt: 17.6, T: 21.6 };
const [MX, MY, MZ] = WINKEL.machine, RUIT = v3(MX - .28, MY + .34, MZ - .12), BIN = v3(MX + .01, MY + .315, MZ - .12), VOOR = v3(MX - .92, MY + .46, MZ - .22), HOORN = v3(MX + .05, MY + 1.10, MZ + .34), N = 44, M = 26, PLEK = { x: 3.25, y: 0, z: -.20, yaw: 1.32 };
const kracht = t => glad(V.aan, V.aan + .9, t) * (1 - glad(V.ding - .9, V.ding + .1, t));
export class Was {
  constructor(p) {
    knip(this.bouw_Was(...arguments));
  }
  *bouw_Was(p) {
    this.p = p; const g = p.g, deur = this.deur = (yield* nieuw(Los, g, r => r.ruitdeur(zet(-.30, 0, 0)))).w; deur.position.set(RUIT.x, RUIT.y, RUIT.z + .30); if (moe()) yield; deur.rotation.set(0, -Math.PI / 2, 0, 'YXZ'); this.u = this.v = this.wil = 0; this.hoek = 0; this.keer = 0;
    this.sop = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#f4fbff', roughness: .12, transparent: true, opacity: .62, depthWrite: false, emissive: '#9fd0e0', emissiveIntensity: .18 }), N + M); if (moe()) yield; this.sop.frustumCulled = false; this.sop.visible = false; this.sop.renderOrder = 3; g.add(this.sop);
    const r = p.toeval; this.Q = Array.from({ length: N }, () => ({ a: r() * 6.283, h: r(), r: .07 + .17 * Math.sqrt(r()), s: .014 + .036 * r() ** 2, w: .6 + .8 * r() })); if (moe()) yield; this.H = Array.from({ length: M }, () => ({ t: 9, T: 1, x: 0, z: 0, s: .03, f: r() * 6 })); this.m = new T.Matrix4(); if (moe()) yield; this.n = this.uit = 0; this.lamp = p.wk.los[7]; this.lamp0 = this.lamp.intensity;
  }
  get bezig() { return this.p.f?.naam === 'was'; }
  // het filmpje. eerst = Cam vertelt erbij wat het is
  begin(eerst) {
    const { p } = this, { S } = p; this.eerst = eerst; this.keer++; this.vorig = -1; this.zinnen = 0; p.zetHeld(PLEK); this.kp = p.lok(S.kling.p).clone(); this.kp.set(PLEK.x + .35, 1.75, PLEK.z + .55); const t0 = eerst ? 0 : V.in - 1.3; if (eerst) this.kp.set(2.16, 1.70, -2.35); this.vorig = t0 - .001; if (!eerst) this.wil = 1;
    p.film('was', V.T, { t: t0, na: .9, baas: { cam: (t, P, L) => this.cam(t, P, L), naamAan: false }, wat: () => ({ x: 0, z: 0, wacht: true, blokY: PLEK.yaw, blik: PLEK.yaw }), klaar: over => this.klaar(over) }); if (eerst && p.cam) p.zegt(REGELS.was[0], false); else S.kling.voel('blij', 2);
  }
  klaar(over) { const { p } = this, { S } = p; S.kling.baan = S.kling.kijkt = null; S.kling.p.copy(p.wer(v3(VOOR.x - .3, VOOR.y + .1, VOOR.z))); this.lamp.intensity = this.lamp0; S.geluid.motor(0); this.wil = 0; this.n = 0; if (over) { this.u = this.v = 0; if (S.praat.nu) S.praat.weg(); for (const q of this.H) q.t = 9; } if (!p.glans.aan) p.glim(); p.naWas(this.keer, over); }
  op(t) { const f = this.p.f; return this.vorig < t && f.t >= t; }
  cam(t, P, L) {
    const { p } = this; if (t < V.klets) { const u = glad(0, V.klets, t); p.kader(P, L, [2.55 - .25 * u, 1.62, -.55], [1.42, 1.36, -2.6]); return 38; }
    if (t < V.aan - .1) { const u = glad(V.klets, V.aan, t); p.kader(P, L, [mix(2.75, 3.0, u), 1.66, mix(1.75, 1.55, u)], [4.72, 1.38, .48]); return mix(42, 37, u); }
    const k = kracht(t), s = .0045 * k; if (t < V.cam || t >= V.terug && t < V.open - .1) { const u = t < V.cam ? glad(V.aan, V.cam, t) : glad(V.terug, V.open, t); p.kader(P, L, [mix(3.72, 3.86, u) + s * Math.sin(t * 71), 1.40 + s * Math.sin(t * 83), t < V.cam ? .36 : .86], [4.9, 1.31, .64]); return 36; }
    if (t < V.terug) { const u = (t - V.cam) / (V.terug - V.cam); p.kader(P, L, [1.78 - .06 * u, 1.52, -1.02 - .06 * u], [1.36, 1.44, -2.55]); return 35; }
    const u = glad(V.open, V.T - .6, t); p.kader(P, L, [mix(2.95, 2.72, u), mix(1.52, 1.62, u), mix(1.25, .75, u)], [mix(4.55, 4.0, glad(V.uit, V.uit + 1.2, t)), 1.44, .46]); return 37;
  }
  // waar Kling is, en waar hij heen kijkt
  kling(t, dt) {
    const { p } = this, { S } = p, K = S.kling, d = this.d ??= v3(), kijk = this.kijk ??= v3(); let tol = 0, vast = false;
    if (t < V.klets) { d.set(2.16 + .06 * Math.sin(t * 1.7), 1.70 + .05 * Math.sin(t * 2.3), -2.35); kijk.set(1.35, 1.6, -2.5); if (t > 1.6) kijk.copy(RUIT); }
    else if (t < V.in) { const a = t - V.klets; d.copy(VOOR); d.y += .04 * Math.sin(t * 4) + .10 * Math.max(0, Math.sin(klem((a - 1.7) / 1.1, 0, 1) * Math.PI * 3)); d.z += -.25 * (1 - glad(0, 1.3, a)); /* even omkijken naar de held: mag ik? */ if (a > .55 && a < 1.5) p.lok(K.blik.gezicht('held', kijk), kijk); else kijk.copy(BIN); }
    else if (t < V.dicht) { const u = glad(V.in, V.dicht - .06, t); d.copy(VOOR).lerp(BIN, u); d.y += .10 * Math.sin(Math.PI * u); kijk.copy(BIN); kijk.x += .5; vast = true; }
    else if (t < V.uit) { const k = kracht(t); this.hoek += 8.4 * k * dt; const h = this.hoek, pl = glad(V.plat, V.plat + .12, t) * (1 - glad(V.plat + .75, V.plat + 1.0, t)); d.copy(BIN); d.x += .035 * k * Math.sin(h * 1.7) * (1 - pl) - .115 * pl; d.y += .045 * k * Math.sin(t * 9.3) + (-.02) * (1 - k); d.z += .045 * k * Math.cos(h * 1.3) * (1 - pl); tol = .95 * k * Math.sin(t * 6.3) * (1 - pl) + .12 * pl * Math.sin(t * 60); if (k < .02 && t < V.ding) kijk.copy(RUIT).setX(RUIT.x - 1); else kijk.set(d.x - Math.cos(h) * 2, d.y + Math.sin(h * .7) * .8, d.z + Math.sin(h) * 2); if (pl > .3 || t > V.ding) kijk.set(d.x - 2, d.y + .1, d.z); vast = true; }
    else { const u = glad(V.uit, V.uit + 1.1, t), a = t - V.uit; d.copy(BIN).lerp(this.eind ??= v3(3.98, 1.50, .50), u); d.y += .16 * Math.sin(Math.PI * u) + .03 * Math.sin(a * 3); d.z += .10 * Math.sin(a * 5) * Math.exp(-a * .9); tol = .45 * Math.sin(a * 7) * Math.exp(-a * 1.4); p.lok(K.blik.gezicht('held', kijk), kijk); /* kijk mij nou: tegen de held */ if (t > V.zegt + 1.2 && t < V.zegt + 2.3) { const h = (t - V.zegt - 1.2) / 1.1 * Math.PI * 2, x = kijk.x - d.x, z = kijk.z - d.z; kijk.set(d.x + x * Math.cos(h) + z * Math.sin(h), kijk.y, d.z - x * Math.sin(h) + z * Math.cos(h)); } }
    if (vast) this.kp.copy(d); else this.kp.lerp(d, 1 - Math.exp(-7 * dt)); K.baan = { p: p.wer(this.kp, this.kpw ??= v3()), tol }; K.kijkt = p.wer(kijk, this.kkw ??= v3());
  }
  stap(dt) {
    const { p } = this, { S } = p, film = this.bezig, t = film ? p.f.t : 0, k = film ? kracht(t) : 0;
    if (film && dt > 0) {
      this.kling(t, dt); const op = q => this.op(q), G = S.geluid, nu = S.klank?.kan('Y29');
      if (op(V.klets)) { p.zegLos(KLINGS.was1); S.kling.voel('blij', 4); } if (op(V.klets + .5)) { this.wil = 1; kl(S, 'Y28', .34, {}, () => { G.tik(.4, 900); noot(S, 420, .16, .04, { naar: 640, soort: 'triangle' }); }); } if (op(V.in)) { G.zoef(.16, .3); S.kling.voel('blij', 2); } if (op(V.dicht)) { this.wil = 0; this.v = -9; } if (op(V.dicht + .10)) { kl(S, 'Y28', .42, { toon: .82 }, () => { G.klap(.22); G.blik(.25); }); p.schud(.05); } if (op(V.aan - .22)) kl(S, 'Y11', .32, {}, () => { G.tik(.5, 1500); noot(S, 880, .1, .05, { soort: 'square' }); });
      if (nu) { lu(S, 'Y29', .34 * k, { toon: .75 + .3 * k }); if (k > .25 && (this.gi = (this.gi || 0) - dt) <= 0) { this.gi = 4.6; kl(S, 'Y30', .22, { wissel: .05 }); } if (k > .05) { this.bo = (this.bo || 0) + 8.4 * k * dt; if (this.bo > 6.283) { this.bo -= 6.283; this.klop = 1; } if (Math.random() < dt * 9 * k) this.hoorn(); } } else G.motor(.16 * k, 240 + 420 * k); if (k > .05 && !nu) { this.gi = (this.gi || 0) - dt; if (this.gi <= 0) { this.gi = .42 + Math.random() * .35; giechel(S, .9, 1 + .25 * k); } this.bu = (this.bu || 0) - dt; if (this.bu <= 0) { this.bu = .05 + Math.random() * .12; bubbel(S, .5 * k); } this.bo = (this.bo || 0) + 8.4 * k * dt; if (this.bo > 6.283) { this.bo -= 6.283; G.tok(.16); this.klop = 1; } if (Math.random() < dt * 9 * k) this.hoorn(); }
      if (op(V.plat)) { kl(S, 'Y31', .42, {}, () => { G.whomp(.25); giechel(S, 1.1, .8); }); this.klop = 2.2; } if (op(V.cam) && p.cam) p.cam.doe({ gez: 'strak', L: 'balie', R: 'trommel', kop: [.02, .05, .10], lijf: [.08, 0, 0] }); if (op(V.cam + 1.0) && p.cam) p.cam.doe({ gez: 'zucht', actie: 'zucht' });
      if (op(V.ding)) kl(S, 'Y03', .32, { toon: 1.15 }, () => ding(S, 1.1)); if (op(V.open)) { this.wil = 1; this.v = 4; kl(S, 'Y28', .36, {}, () => G.zoef(.22, .7)); for (let i = 0; i < 9; i++) this.hoorn(true); } if (op(V.uit)) { G.zoef(.14, .4); S.kling.voel('rol', 1.0); } if (op(V.uit + .55)) { p.glim(); kl(S, 'Y32', .36, {}, () => [1319, 1568, 2093, 2637, 3136].forEach((f, i) => noot(S, f, .7, .035, { soort: 'sine', na: i * .06, los: .95, op: .004 }))); } if (op(V.zegt)) { S.kling.voel('blij', 4); p.zegLos(this.keer % 2 ? KLINGS.was3 : KLINGS.was4); } if (op(V.uit + 1.5)) this.wil = 0; if (!this.eerst && this.keer > 1 && t > V.zegt + 2.2) p.f.t = p.f.T;
      this.vorig = t;
    }
    /* het deurtje is een veer: hij zwaait door en klapt terug */ this.klop = (this.klop || 0) * Math.exp(-11 * dt); const doel = this.wil; for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += ((doel - this.u) * 95 - this.v * 11) * h; this.u += this.v * h; } if (this.u < 0) { this.u = 0; this.v *= -.25; } const tr = k * .006 + .010 * this.klop; this.deur.rotation.y = -Math.PI / 2 + this.u * 1.85 + tr * Math.sin(p.t * 97); this.deur.position.set(RUIT.x + tr * .6 * Math.sin(p.t * 113), RUIT.y + tr * .5 * Math.sin(p.t * 89), RUIT.z + .30);
    this.lamp.intensity = this.lamp0 + (film && t > V.dicht && t < V.uit + 1 ? 2.2 + 1.6 * k * (.5 + .5 * Math.sin(p.t * 23)) : 0);
    /* schuim: binnen kolkt het mee, buiten stijgen bellen op */ const wil = film && t > V.aan && t < V.uit + .4 ? 1 : 0; this.n += (wil - this.n) * (1 - Math.exp(-(wil ? 2.2 : 3.5) * dt)); let iets = this.n > .02; const m = this.m; for (let i = 0; i < N; i++) { const q = this.Q[i]; q.a += (1.2 + 7 * k * q.w) * dt; const s = this.n > .02 ? q.s * klem(this.n * 1.6 - i / N * .6, 0, 1) : 0, y = .10 + .40 * ((q.h + .10 * Math.sin(q.a * .8 + i)) % 1) * (.35 + .65 * Math.max(k, .15)); m.makeScale(Math.max(s, 1e-4), Math.max(s, 1e-4), Math.max(s, 1e-4)); m.setPosition(BIN.x + .01 + Math.sin(q.a) * q.r * .95, MY + y, BIN.z + Math.cos(q.a) * q.r); this.sop.setMatrixAt(i, m); }
    for (let i = 0; i < M; i++) { const q = this.H[i]; q.t += dt; const u = q.t / q.T, aan = u >= 0 && u < 1; if (aan) iets = true; const s = aan ? q.s * glad(0, .15, u) * (1 - glad(.94, 1, u)) : 1e-4; m.makeScale(s, s, s); if (aan) m.setPosition(q.x + .09 * Math.sin(q.f + u * 6) * u - q.dx * u, q.y + q.h * u, q.z + .09 * Math.cos(q.f * 1.3 + u * 5) * u); this.sop.setMatrixAt(N + i, m); } this.sop.visible = iets; if (iets) this.sop.instanceMatrix.needsUpdate = true;
  }
  // een bel uit de toeter, of (deur) uit het open deurtje
  hoorn(deur = false) { const q = this.H.find(q => q.t >= q.T); if (!q) return; const o = deur ? RUIT : HOORN; q.t = 0; q.T = 1.3 + Math.random() * 1.2; q.x = o.x + (Math.random() - .5) * .12; q.y = o.y + (Math.random() - .5) * (deur ? .3 : .05); q.z = o.z + (Math.random() - .5) * .16; q.dx = deur ? .5 + Math.random() * .4 : .05; q.h = deur ? .5 + Math.random() * .5 : .7 + Math.random() * .5; q.s = .018 + Math.random() * .035; q.f = Math.random() * 6; }
}
