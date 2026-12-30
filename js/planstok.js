// De hengel van Don in de klas (hoort bij Klas in planspel.js): hij zit altijd in zijn vuist, of hij staat tegen de muur. Hij glijdt nooit door zijn hand.
// Tekent of tikt hij (klas.tekent), dan staat Don zelf rechts naast die plek van het bord (naast), loopt hij met de punt mee, en gaat zijn hand zo dat de punt het bord precies raakt. Er komt dus alleen iets op het bord waar de punt is.
// klop = tikken (hard, of zacht bij het wijzen), reis = de punt gaat los van het bord ergens anders heen en landt met een tikje, teken = eerst naar het begin van een tekening en dan tekenen. Het geluid valt op het beeld waarop de punt het bord raakt.
import * as T from 'three';
import { v3, klem, glad } from './rioolbak.js';
import { mix } from './plek.js';
import { sta } from './zetel.js';
import { kl } from './deelgeluid.js';
import { PLAN } from './plankamer.js';
const OP_ = v3(0, 1, 0), v_ = new T.Matrix4(), zacht = (k, dt) => 1 - Math.exp(-k * dt);
// yaw = zo staat hij als hij tekent: met zijn rechterhand aan de kant van het bord. hand = waar zijn vuist dan het liefst is (zijn eigen maten), L = van zijn vuist tot de punt, uit = zo ver staat zijn vuist van het bord af, x1 = verder naar rechts kan niet (de kluis en zijn tafel)
const NAAST = { yaw: -1.80, hand: v3(-.60, 1.42, .66), L: 1.325, uit: .66, x1: 2.50, z1: -2.42 }, BORDZ = PLAN.p.z + .035;
// zo staat hij tegen de muur als hij hem weggezet heeft: onder op de vloer, boven tegen de planken
const MUUR = { onder: v3(1.84, .012, -3.74), boven: v3(1.72, 1.74, -4.150) };
// van het begin van de opname tot de klap: zo valt het geluid op het beeld zelf (gemeten)
const KLAP = { M34: .018, M22: .016 };
export const STOK = {
  stokBegin() { this.knip = false; this.rs = this.tk = this.kp_ = null; this.klopK = this.hef = this.hefK = this.stokS = 0; (this.hc ??= v3()).set(0, 0, 0); (this.loopV ??= v3()).set(0, 0, 0); this.stokDir = null; this.vers_ = true; },
  // ---- tikken: n keer, om de zoveel tellen, de eerste na `eerst`. zacht = hij wijst alleen iets aan ----
  klop(n = 2, om = .40, eerst = .30, zacht = false) { this.kp_ = { t: 0, i: 0, zacht, L: Array.from({ length: n }, (_, i) => eerst + i * om) }; },
  tik(eerst = .2) { this.klop(1, .4, eerst, true); },
  klopStap(dt) {
    const q = this.kp_; this.klopK = 0; if (!q) return; q.t += dt; while (q.i < q.L.length && q.t >= q.L[q.i]) { q.i++; this.raakt(q.zacht ? .55 : 1); } if (q.i >= q.L.length) { if (q.t > q.L.at(-1) + .3) this.kp_ = null; return; }
    const x = 1 - (q.L[q.i] - q.t) / .24; if (x > 0) this.klopK = (q.zacht ? .55 : 1) * (x < .62 ? glad(0, .62, x) : 1 - ((x - .62) / .38) ** 2);
  },
  // de punt raakt het bord. k = 1: zo hard dat het hele bord rammelt
  raakt(k = .55) { const { S, kamer, spel } = this, G = S.geluid; if (k < .9) { kamer.plan.klop(.12 * k); kl(S, 'M22', k, { van: KLAP.M22 }, () => G.tok?.(.35)); return; } kamer.plan.klop(1); spel.schud(.035); kamer.schrik = Math.max(kamer.schrik, .30); kl(S, 'M34', .95, { van: KLAP.M34 }, () => { G.klap(.55); G.tok?.(.9); }); },
  // de stift krast zolang hij tekent of iets meesleept. Het eind van de opname is het duidelijkst
  krast(T_, k = .75) { kl(this.S, 'M21', k, { van: Math.max(.45, 3.2 - T_), lang: Math.min(2.7, T_) }); },
  // ---- de punt gaat ergens anders heen (x, y in stippen), los van het bord, en landt daar met een tikje ----
  reis(x, y, T_ = .5, k = .55) { this.rs = { van: [...(this.focus || this.kamer.plan.stift() || [x, y])], naar: [x, y], t: 0, T: T_, k }; this.focus = [...this.rs.van]; },
  // ---- tekenen: naar het begin van de tekening (T0 tellen, 0 = daar is hij al), en dan volgt de punt de lijn ----
  teken(naam, T_, T0 = 0) { const P = this.kamer.plan, [x0, y0, , y1] = P.stuk[naam].r; this.tk = { naam, T: T_ }; if (T0 > 0) this.reis(x0, (y0 + y1) / 2, T0, 0); else this.rs = null; this.tekenStap(); },
  tekenStap() { const q = this.tk, P = this.kamer.plan; if (!q || this.rs) return; const s = P.stuk[q.naam]; if (!q.aan) { const [x0, y0, , y1] = s.r; q.aan = true; this.focus = [x0, (y0 + y1) / 2]; P.toon(q.naam, q.T); P.nu = q.naam; this.krast(q.T); return; } if (s.u > 0 && s.u < 1) this.focus = null; if (s.u >= 1) { /* hij blijft waar de lijn ophoudt */ const [, y0, x1, y1] = s.r; this.focus = [x1, (y0 + y1) / 2 + .26 * (y1 - y0) * Math.sin(17)]; this.tk = null; } },
  puntStap(dt) {
    this.klopStap(dt); const q = this.rs; let h = 0; if (q) { q.t += dt; const u = klem(q.t / q.T, 0, 1), e = glad(0, 1, u); this.focus = [mix(q.van[0], q.naar[0], e), mix(q.van[1], q.naar[1], e)]; h = u < .22 ? glad(0, .22, u) : u > .80 ? 1 - ((u - .80) / .20) ** 2 : 1; h *= Math.min(1, .35 + q.T * .9); if (u >= 1) { this.rs = null; if (q.k > 0) this.raakt(q.k); } } this.reisK = h; this.tekenStap(); this.hefK = (this.hefK || 0) + ((this.hef || 0) - (this.hefK || 0)) * zacht(12, dt);
  },
  // ---- waar Don staat ----
  // rechts naast een punt van het bord, zodat zijn vuist er precies een hengel vandaan is
  naast(P) {
    const { yaw, hand: g, L, uit, x1, z1 } = NAAST, s = Math.sin(yaw), c = Math.cos(yaw), ox = g.x * c + g.z * s, oz = -g.x * s + g.z * c, D = Math.sqrt(Math.max(.30, L * L - (P.y - g.y) ** 2)); let dz = Math.min(uit, D * .85), x = P.x + Math.sqrt(D * D - dz * dz) - ox; if (x > x1) { x = x1; const ex = klem(x1 + ox - P.x, .10, D); dz = Math.sqrt(D * D - ex * ex); } return [x, Math.min(z1, BORDZ + dz - oz)];
  },
  // elke stap, voor zijn eigen stap. knip = er is net een ander camerabeeld: dan staat hij meteen goed, en anders loopt hij met de punt mee
  plekStap(dt) {
    const d = this.S.don, K = this.knip; this.knip = false; if (!d?.regie || this.muur || this.loop.don) return; const O = this.spel.OFF, p = d.p;
    if (!this.tekent) { if (K && Math.hypot(p.x - O.x - this.plekDon.x, p.z - O.z - this.plekDon.z) > .02) { sta(d, this.wer(this.plekDon.x, 0, this.plekDon.z), d.yaw); this.draaiNu(); this.stokDir = null; } return; }
    const [x, z] = this.naast(this.punt('bord', this.np ??= v3()).sub(O)), V = this.loopV; if (K) { sta(d, this.wer(x, 0, z), NAAST.yaw); d.regie.yaw = NAAST.yaw; this.da = undefined; const h = d.h[1]; h.rij = []; h.naam = 'stokwijs'; h.naar = d.stand('stokwijs'); h.u = 1; h.zak = 0; this.hc.set(0, 0, 0); V.set(0, 0, 0); this.stokS = this.hefK = 0; this.vers_ = true; /* zijn hand staat er ook meteen */ const M = (this.km ??= new T.Matrix4()).makeRotationY(NAAST.yaw).setPosition(d.p), P = this.punt('bord', this.pp ??= v3()), y = v3().copy(NAAST.hand).applyMatrix4(M).sub(P).negate().normalize().transformDirection(v_.copy(M).invert()), z_ = v3(-h.naar.z.x, h.naar.z.y, h.naar.z.z); z_.addScaledVector(y, -z_.dot(y)).normalize(); this.handBij(P, h, { p: NAAST.hand, y, z: z_ }, M, v_.copy(M).invert(), true, dt); h.naar.y.set(-y.x, y.y, y.z); return; }
    for (const [as, w] of [['x', x + O.x], ['z', z + O.z]]) { const y = p[as] - w, om = 4.2, c = V[as] + om * y, e = Math.exp(-om * dt); V[as] = klem((V[as] - om * c * dt) * e, -1.5, 1.5); p[as] += V[as] * dt; }
  },
  // ---- de hengel in zijn vuist (d.regie.na: na zijn eigen stap, dan staat zijn hand al goed) ----
  stokStap(dt) {
    const d = this.S.don, m = this.kamer.stok, h = d.h[1], N = h.nu; if (!this.aan || !m.visible || !N) return; if (this.muur) { this.stokNeer(); return; }
    const O = this.spel.OFF, M = d.w.matrixWorld, Mi = (this.hi ??= new T.Matrix4()).copy(M).invert(), n = h.naam, g = (this.sg ??= v3()).copy(N.p).addScaledVector(N.y, .10).addScaledVector(N.z, -.05).applyMatrix4(M), r = this.sr ??= v3(), T_ = this.kamer.puntY, zb = O.z + BORDZ, snel = !this.stokDir || this.vers_; let s = 0;
    if (this.tekent) {
      /* de punt: op het bord, of er net los van. Zijn hand gaat mee, en de laatste paar centimeter glijden door zijn vuist */ const l = Math.max(.24 * this.klopK, .085 * (this.reisK || 0), .12 * (this.hefK || 0)), P = this.punt('bord', this.pp ??= v3()); P.z += l; P.y += l * (this.klopK > 0 ? .5 : .22); r.copy(P).sub(g); const L = r.length(); r.divideScalar(L); (this.stokDir ??= v3()).copy(r); s = this.stokS = klem(T_ - L, -.20, .20); this.handBij(P, h, N, M, Mi, snel, dt);
    } else {
      if (n === 'stokwijs') r.copy(this.punt(this.stokNaar, this.sp_ ??= v3())).sub(g).normalize(); /* schuin naar buiten, net los van zijn schouder en zijn hoed (nagemeten met stralen: naar achteren gaat hij door zijn jas), of rechtop naast zich, zoals je een hengel vasthoudt */ else if (n === 'stokrust') r.set(-.46, 1, -.06).normalize().transformDirection(M); else r.set(-.13, 1, .16).normalize().transformDirection(M);
      if (!this.stokDir) this.stokDir = r.clone(); this.stokDir.lerp(r, zacht(n === 'stokwijs' ? 9 : 7, dt)).normalize(); s = this.stokS += (0 - this.stokS) * zacht(6, dt); /* nooit door het bord heen: dan wijst hij er schuin langs */ const R = this.stokDir, w = (zb + .03 - g.z) / (T_ - s); if (R.z < w) { const k = Math.sqrt(Math.max(0, 1 - w * w) / Math.max(1e-6, R.x * R.x + R.y * R.y)); R.set(R.x * k, R.y * k, w).normalize(); }
      if (n === 'stokwijs' && !h.naar.los) h.naar.p.lerp(this.hp0 ??= d.stand('stokwijs').p, zacht(5, dt));
    }
    const R = this.stokDir; m.position.copy(g).addScaledVector(R, -s).sub(O); m.quaternion.setFromUnitVectors(OP_, R); this.vers_ = false;
    /* zijn vingers langs de hengel: h.naar is waar zijn hand heen gaat, in maten van zijn borst en gespiegeld */ if (n === 'stokwijs' && h.naar) { const w = (this.hw ??= v3()).copy(R).transformDirection(Mi); w.x *= -1; if (w.z > .12 || this.tekent) h.naar.y.lerp(w, snel ? 1 : zacht(this.tekent ? 14 : 8, dt)).normalize(); }
  },
  // zijn pols zo dat zijn vuist precies een hengel van de punt af is, op de lijn naar waar hij hem het liefst houdt
  handBij(P, h, N, M, Mi, snel, dt) {
    if (h.naam !== 'stokwijs') return; const q = (this.hq ??= v3()).copy(NAAST.hand).applyMatrix4(M).sub(P).setLength(NAAST.L).add(P).applyMatrix4(Mi).addScaledVector(N.y, -.10).addScaledVector(N.z, .05); q.set(klem(q.x, -1.0, .02), klem(q.y, .95, 2.05), klem(q.z, .10, 1.0));
    if (!snel) { const e = (this.he ??= v3()).copy(q).sub(N.p); this.hc.addScaledVector(e, 1 - Math.exp(-7 * dt)); this.hc.clampLength(0, .22); } q.add(this.hc); h.naar.p.set(-q.x, q.y, q.z);
  },
  // weggezet: hij leunt tegen de muur naast het bord
  stokNeer() { const m = this.kamer.stok, r = (this.sr ??= v3()).copy(MUUR.boven).sub(MUUR.onder).normalize(); m.position.copy(MUUR.onder).addScaledVector(r, this.kamer.kont); m.quaternion.setFromUnitVectors(OP_, r); }
};
export const NAASTYAW = NAAST.yaw;
