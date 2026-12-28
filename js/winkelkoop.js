// Verkopen aan Cam Leon: je bouten, schroot en cellen rammelen op de balie, hij houdt er een tegen het licht, zucht, zegt er iets van, en telt dan met tegenzin de munten uit. Wat het opbrengt staat in geld.js (WAARDE).
// Een filmpje dat zelf bepaalt hoe lang het duurt: het wacht op wat Cam zegt. Na de eerste keer gaat het keuren korter. Overslaan: alles is meteen verkocht.
import * as T from 'three';
import { v3, glad, klem } from './rioolbak.js';
import { mix } from './plek.js';
import { Los } from './winkel.js';
import { WAARDE } from './geld.js';
import { kies, RUST } from './winkeltekst.js';
import { kassa, noot } from './winkelgeluid.js';
import { kl } from './deelgeluid.js';
import { knip, moe, nieuw } from './knip.js';
const SOORT = ['bout', 'schroot', 'cel'], MAX = [22, 12, 3], PLEK = { x: 1.02, y: 0, z: -.74, yaw: Math.PI - .12 }, TOP = 1.07, MID = [1.06, -1.50];
export class Koop {
  constructor(p) {
    knip(this.bouw_Koop(...arguments));
  }
  *bouw_Koop(p) {
    this.p = p; const { g } = p, r = p.toeval, maak = function* (f) { const L = (yield* nieuw(Los, g, f)).w; L.updateMatrixWorld(true); L.visible = false; const M = []; L.traverse(o => { if (o.isMesh) M.push(o); }); return M; }, vorm = [yield* maak(q => { q.vorm('staal', new T.CylinderGeometry(.040, .040, .028, 6), '#a39a88', v3(0, .045, 0)); q.vorm('staal', new T.CylinderGeometry(.018, .018, .085, 7), '#b8a98a', v3(0, -.01, 0)); }), yield* maak(q => { q.d(0, 0, 0, [.17, .014, .10], '#8f5a3c', 0, 0, .1); q.d(.07, .018, .01, [.05, .014, .12], '#7f7266', .3, 0, .7); q.vorm('staal', new T.TorusGeometry(.035, .012, 5, 9), '#6f6a62', v3(-.05, .02, .02), [Math.PI / 2, 0, 0]); }), yield* maak(q => q.cel(v3(0, -.19, 0), 1))];
    if (moe()) yield; this.G = vorm.map((L, i) => L.map(m => { const q = new T.InstancedMesh(m.geometry, m.material, MAX[i]); q.castShadow = m.castShadow; q.receiveShadow = true; q.frustumCulled = false; q.visible = false; g.add(q); return q; })); if (moe()) yield; this.L = SOORT.map((_, i) => Array.from({ length: MAX[i] }, () => ({ x: MID[0] + (r() - .5) * .56, z: MID[1] + (r() - .5) * .24, l: Math.floor(r() * 2.4), t: r() * .55, e: [r() * 6, r() * 6, r() * 6], a: r() * 6, s: i ? .9 + r() * .3 : .8 + r() * .4 }))); if (moe()) yield; this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.q2 = new T.Quaternion(); this.eu = new T.Euler(); this.v = v3(); if (moe()) yield; this.s = v3(); this.n = [0, 0, 0]; this.keer = 0;
  }
  get wat() { const { geld } = this.p.S; return SOORT.map(s => geld.aantal(s)); }
  get iets() { return this.wat.some(n => n > 0); }
  begin() {
    const { p } = this, { S } = p, n = this.wat, g = n.reduce((a, k, i) => a + k * WAARDE[SOORT[i]], 0); this.g = g; this.n = [Math.min(MAX[0], Math.ceil(n[0] * .8)), Math.min(MAX[1], n[1]), Math.min(MAX[2], n[2])]; this.kort = this.keer++ > 0; this.zin = kies(n[2] && (!this.cel || Math.random() < .4) ? 'cel' : g < 16 ? 'weinig' : 'veel'); if (n[2]) this.cel = true; this.fase = 'val'; this.ft = 0; this.munten = klem(Math.round(1 + Math.log2(g + 1) * .55), 1, 5); this.gez = 0;
    p.zetHeld(PLEK); this.kp = v3(.34, 1.9, -1.8); for (let i = 0; i < 3; i++) for (const q of this.G[i]) q.visible = this.n[i] > 0; p.film('koop', 60, { na: .8, baas: { cam: (t, P, L) => this.cam(P, L), naamAan: false }, wat: () => ({ x: 0, z: 0, wacht: true, blokY: PLEK.yaw, blik: PLEK.yaw }), klaar: over => this.klaar(over) }); p.cam?.doe({ ...RUST, gez: 'keur', kop: [.10, .06, .06], lijf: [.14, 0, 0] }); this.beeld = 'balie'; this.bt = 0;
  }
  klaar(over) { const { p } = this, { S } = p; for (const L of this.G) for (const q of L) q.visible = false; S.kling.baan = S.kling.kijkt = null; let g = 0; for (const s of SOORT) g += S.geld.verkoop(s); this.kreeg = g; if (over) { if (S.praat.nu) S.praat.weg(); if (p.cam) { p.cam.acts = []; p.cam.zin = null; p.cam.mun = { hand: -1, stapel: 0 }; p.cam.bout(false); } } p.camRust(); p.naKoop(g, over); }
  naar(f) { this.fase = f; this.ft = 0; }
  toon(b) { this.beeld = b; this.bt = 0; }
  cam(P, L) {
    const { p } = this, u = glad(0, 5, this.bt), b = this.beeld; if (b === 'balie') { p.kader(P, L, [mix(3.15, 2.95, u), 1.78, mix(-.30, -.42, u)], [1.18, 1.18, -1.62]); return 42; } if (b === 'keur') { p.kader(P, L, [mix(1.80, 1.74, u), 1.56, mix(-.96, -1.08, u)], [1.30, 1.42, -2.40]); return 36; } if (b === 'munt') { p.kader(P, L, [mix(1.92, 1.84, u), 1.66, mix(-1.12, -1.22, u)], [1.40, 1.29, -2.32]); return 38; }
    p.kader(P, L, [mix(1.66, 1.60, u), 1.60, mix(-.86, -.98, u)], [1.40, 1.33, -2.35]); return 38;
  }
  stap(dt) {
    const { p } = this, { S } = p; if (p.f?.naam !== 'koop' || dt <= 0) return; const c = p.cam, G = S.geluid, t = (this.ft += dt), was = t - dt, op = q => was < q && t >= q; this.bt += dt; const zegt = () => this.q0 && (S.praat.nu === this.q0 || S.praat.rij.includes(this.q0));
    /* de spullen vallen uit zijn zak op de balie */ if (this.fase === 'val') { this.leg(t); const nu = S.klank?.kan('Y24'); if (nu) { if (op(.04)) kl(S, 'Y24', .36, {}); if (op(.62)) kl(S, 'Y24', .26, { toon: 1.15 }); } else if (t < 1.15 && Math.random() < dt * 26) { G.tok(.05 + Math.random() * .08); G.blik(.03 + .06 * Math.random()); } if (t > (this.kort ? 1.35 : 1.75)) { this.toon('keur'); if (!c) { this.q0 = S.praat.zeg(this.zin.t, 'kameleon', { wie: 'kameleon' }); this.naar('zegt'); } else if (this.kort) { c.bout(true); c.doe({ R: 'houd', L: 'bak', gez: 'keur', kop: [.04, .10, -.06], oogR: () => c.boutPlek(), oogL: 'kijk' }); this.naar('kijkt'); } else { c.keur(null); this.naar('keurt'); } } }
    else if (this.fase === 'keurt' && t > 3.6 || this.fase === 'kijkt' && t > .75) { this.q0 = p.zegt(this.zin, false); this.naar('zegt'); }
    else if (this.fase === 'zegt' && t > .3 && !zegt()) { this.leg(-1); this.toon('munt'); c?.rammel(1.4); kl(S, 'Y25', .32, {}, () => G.blik(.16)); const T_ = c ? c.deal('munten', this.munten) : 1.5; this.tT = T_; this.naar('telt'); }
    else if (this.fase === 'telt') { for (let i = 0; i < this.munten; i++) if (op(.42 + .72 * i + .46 + (i === this.munten - 1 ? .30 : 0))) kl(S, 'Y26', .30, { toon: 1 + .04 * i }, () => { noot(S, 2300 + 90 * i, .35, .04, { soort: 'sine', los: .95, op: .002 }); noot(S, 3650 + 70 * i, .22, .022, { soort: 'sine', los: .95, op: .002, na: .015 }); G.tik(.25, 3000); }); if (t > this.tT + .15) { this.toon('geef'); kl(S, 'Y27', .34, {}, () => kassa(S, 1)); c?.bout(false); this.q0 = p.zegt(kies('betaald'), true); this.naar('klaar'); } }
    else if (this.fase === 'klaar' && t > 1.3 && !zegt()) { p.f.t = p.f.T; }
    /* Kling hangt ernaast en kijkt mee */ const d = this.d ??= v3(); d.set(.34, 1.78, -2.02); if (this.beeld !== 'balie') d.set(1.88, 1.68, -2.92); d.x += .05 * Math.sin(p.t * 1.3); d.y += .05 * Math.sin(p.t * 2.1); d.z += .04 * Math.sin(p.t * 1.7); if (this.bt < dt * 1.5 && this.beeld === 'keur') this.kp.set(2.2, 1.9, -3.1); this.kp.lerp(d, 1 - Math.exp(-4 * dt)); S.kling.baan = { p: p.wer(this.kp, this.kw ??= v3()), tol: 0 }; if (c) S.kling.kijkt = this.beeld === 'balie' ? p.wer(this.v2 ??= v3(MID[0], TOP, MID[1]), this.kk ??= v3()) : p.camHoofd;
  }
  // waar elk stukje ligt op tel t: vallen, twee keer stuiteren, liggen. t < 0 = weg
  leg(t) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < MAX[i]; j++) { const q = this.L[i][j], a = t - q.t * (i === 2 ? 1.4 : 1), aan = t >= 0 && j < this.n[i] && a > 0; let y = 0, dr = 0, vx = 1; if (aan) { const h = .62, g = 14, t1 = Math.sqrt(2 * h / g); vx = klem(a / (t1 * 2.1), 0, 1); if (a < t1) { y = h - g * a * a / 2; dr = 1; } else { let b = a - t1, v = g * t1 * .34; dr = Math.max(0, 1 - b * 2.2); for (let k = 0; k < 2; k++) { const d = 2 * v / g; if (b < d) { y = v * b - g * b * b / 2; break; } b -= d; v *= .4; } } }
      const lig = glad(0, 1, 1 - dr); this.eu.set(q.e[0] + 9 * dr, q.e[1], q.e[2] + 7 * dr); this.q.setFromEuler(this.eu); /* liggend: plat op zijn kant */ this.eu.set(i === 1 ? .12 * Math.sin(q.a) : Math.PI / 2, q.a, i === 1 ? .1 : 0, 'YXZ'); this.q2.setFromEuler(this.eu); this.q.slerp(this.q2, lig); const l = i === 2 ? .06 : i === 1 ? .018 + .03 * q.l : .032 + .035 * q.l; this.v.set(mix(1.05, q.x, vx), TOP + l + y, mix(-1.18, q.z, vx)); const s = aan ? q.s : 1e-4; this.s.set(s, s, s); this.m.compose(this.v, this.q, this.s); for (const M of this.G[i]) { M.setMatrixAt(j, this.m); M.instanceMatrix.needsUpdate = true; } }
  }
}
