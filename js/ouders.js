// Zijn vader en moeder, voor op het balkon in de film van vroeger. Gemaakt in Blender (blender/ouders.py) uit het hoofd van de held zelf: hij heeft het haar en de wenkbrauwen van zijn vader, en de ogen van zijn moeder. Hun gezicht en armen werken met dezelfde code als dat van het kind (Gezin in kind.js).
// Zo sluit je ze aan:
//   const O = new Ouders(S, groep, bron)          bron = await laadPersoon(GLTFLoader, 'ouders.json'), groep = waar ze in hangen (weg = S.scene)
//   O.toon(true)                                  aan of uit
//   O.zet(p, yaw)                                 het midden tussen hen in, op de vloer (in de maten van groep). yaw = waar ze heen kijken, net als bij het kind. Moeder staat rechts in beeld, vader links, 0,62 m uit elkaar
//   O.reling = { hoog: .95, ver: .45 }            de reling voor hen: daar liggen hun handen op (null = geen reling)
//   O.doe({ wie, actie, gez, kijk })              wie: 'vader', 'moeder' of 'samen' (dat is hij ook als je niets zegt)
//                                                 actie: 'rust' (ontspannen bij elkaar, zijn arm om haar heen), 'ziet' (daar is hij!), 'zwaai' (allebei anders), 'lach', 'schrik' (een tel: het zwaaien stokt, en ze kijken op naar iets groots)
//                                                 kijk: een punt in de wereld of een functie die er een geeft. gez: een ander gezicht (GEZ in kind.js)
//   O.stap(dt, camera)                            elk beeld een keer
//   O.nul()                                       terug naar het begin (rust, handen op de reling)
// Losse mensen: O.vader en O.moeder, gewone Persoon-figuren: speel({ t, g }) laat ze praten. ACTIE.schrik.T = hoe lang een actie duurt tot hij klaar is.
import * as T from 'three';
import { Gezin, GEZ, STOF } from './kind.js';
import { Q, draai, klem, mix, v3 } from './persoon.js';
const deel = (k, dt) => 1 - Math.exp(-k * dt);

// ---- hun gezichten: die van hun zoon, met een paar van henzelf ----
const OGEZ = { ...GEZ,
  gewoon: { lid: .02, on: .10, bh: .0030, bs: -.10, lachL: .30, lachR: .34, adem: [4.0, .8] },
  warm: { lid: .03, on: .20, bh: .0050, bs: -.14, lachL: .70, lachR: .74, breed: .45, adem: [3.6, .9] },
  blij: { lid: 0, on: .30, bh: .0095, bs: -.16, lachL: 1, lachR: 1, breed: .65, kaak: .34, adem: [2.8, 1] },
  lach: { lid: .26, on: .62, bh: .0095, bs: -.16, lachL: 1.1, lachR: 1.1, breed: .75, kaak: .66, tong: .5, adem: [1.3, 1.4] },
  stokt: { lid: 0, on: .06, bh: .0060, bs: -.06, lachL: .35, lachR: .30, breed: .35, kaak: .26, wijd: .55, adem: [3, .5] },
  verstijfd: { lid: 0, on: 0, bh: .0125, bs: -.34, kaak: .62, breed: .12, huil: .22, sipL: .3, sipR: .3, wijd: 1.2, pupil: .55, tril: .4, adem: [.8, .8] } };
const OHAND = { los: [.30, .28, .34, .40, .46], reling: [.55, [.30, .72], [.30, .74], [.30, .74], [.30, .72]], open: [-.12, .02, .02, .05, .08], schouder: [.10, [.22, .34], [.24, .36], [.26, .38], [.28, .40]], pak: [.45, .56, .60, .62, .60], half: [.15, .22, .30, .34, .38], hart: [.20, .20, .22, .26, .30] };
/* ---- armen, voor de linkerkant. De punten van vader; die van moeder staan eronder. reling = zijn hand ligt echt op de reling (op die plek van opzij), wie = vast aan de ander ---- */
const VARM = {
  rust: { p: [.292, .862, .040], d: [-.04, -1, .10], r: [1, -.05, .10], h: 'los' },
  reling: { p: [.215, 1.02, .36], d: [-.10, -.22, .97], r: [.10, .96, .22], h: 'reling', e: [.9, -.5, -.5], reling: .225, snel: .9 },
  om: { p: [.455, 1.215, -.150], d: [.86, .10, .42], r: [-.30, .55, -.78], h: 'schouder', e: [.35, -.75, -.6], om: 1, snel: .6 },
  zwaai: { p: [.300, 1.815, .070], d: [.10, 1, .06], r: [.05, .06, -1], h: 'open', zwaai: [.30, 1.10, .36], e: [.9, .1, -.35], snel: .62, veer: .72 },
  half: { p: [.300, 1.560, .190], d: [.12, .96, .24], r: [.05, .25, -.96], h: 'half', e: [.9, -.4, -.3], snel: .8 },
  schild: { p: [.330, 1.200, .300], d: [.72, .30, .62], r: [-.30, .50, .80], h: 'half', e: [.6, -.7, -.4], snel: 1.1 }
};
const MARM = {
  rust: { p: [.234, .818, .036], d: [-.04, -1, .10], r: [1, -.05, .10], h: 'los' },
  reling: { p: [.175, .985, .34], d: [-.22, -.20, .95], r: [.14, .96, .22], h: 'reling', e: [.9, -.5, -.5], reling: .175, snel: .9 },
  zwaai: { p: [.262, 1.475, .165], d: [.10, 1, .08], r: [.05, .08, -1], h: 'open', zwaai: [.34, 2.15, .40, [.230, 1.235, .085]], e: [.75, -.75, -.1], snel: .85, veer: .70 },
  hart: { p: [.040, 1.190, .165], d: [-.88, .46, -.02], r: [.12, .12, .98], h: 'hart', e: [.8, -.7, 0], snel: .8 },
  half: { p: [.215, 1.370, .200], d: [-.05, .94, .30], r: [.05, .30, -.95], h: 'half', e: [.8, -.6, -.1], snel: .9 },
  mond: { p: [.082, 1.362, .160], d: [-.72, .69, .02], r: [.30, .20, .93], h: 'hart', e: [.8, -.7, .1], snel: 1.2 },
  grijp: { p: [.170, 1.150, .190], d: [.60, .10, .78], r: [.45, .80, -.35], h: 'pak', e: [.4, -.9, -.2], grijp: 1, snel: 1.15 }
};
// ---- wat ze doen: per mens [[tel, wat er dan verandert], ...]. L en R zijn hun eigen linker- en rechterarm. Vader staat links in beeld: zijn linkerarm is de kant van moeder ----
export const ACTIE = {
  rust: { T: .8, vader: [[0, { gez: 'gewoon', L: 'om', R: 'reling', lijf: [.10, .04, .10], kop: [0, 0, .04], schouder: 0, snel: 1 }]], moeder: [[0, { gez: 'warm', L: 'reling', R: 'reling', lijf: [.14, .07, -.12], kop: [0, 0, .12], schouder: 0, snel: 1 }]] },
  ziet: { T: 1.0, vader: [[0, { gez: 'warm', L: 'om', R: 'reling', kop: [-.03, 0, 0] }], [.30, { gez: 'blij', lijf: [.17, 0, .04], kop: [.03, 0, -.05] }]], moeder: [[0, { gez: 'nieuwsgierig', L: 'reling', R: 'reling', kop: [.02, 0, 0] }], [.16, { gez: 'blij', lijf: [.22, 0, 0], kop: [-.05, 0, -.06], schouder: .25 }], [.7, { schouder: 0 }]] },
  zwaai: { T: 1.4, vader: [[.22, { gez: 'blij', L: 'om', R: 'zwaai', lijf: [-.02, -.05, .04], kop: [-.04, 0, .05], schouder: 0 }]], moeder: [[0, { gez: 'blij', L: 'zwaai', R: 'reling', lijf: [.10, .03, 0], kop: [-.02, 0, -.07], schouder: .12 }], [1.1, { gez: 'lach', kop: [-.05, 0, .06] }], [2.0, { gez: 'blij', kop: [0, 0, -.05] }]] },
  lach: { T: 1.6, vader: [[0, { gez: 'lach', lijf: [-.06, 0, .03], kop: [-.12, 0, .06], schouder: .2 }], [.9, { gez: 'blij', kop: [0, 0, 0], schouder: 0 }]], moeder: [[.12, { gez: 'lach', R: 'hart', lijf: [.10, .05, -.06], kop: [.06, -.20, .10], schouder: .25 }], [1.1, { gez: 'blij', kop: [0, 0, 0], schouder: .05 }]] },
  schrik: { T: 1.3, vader: [[0, { gez: 'stokt', kop: [0, 0, 0], snel: 1 }], [.10, { R: 'half' }], [.38, { gez: 'verbaasd', lijf: [-.06, 0, 0] }], [.62, { gez: 'verstijfd', L: 'schild', lijf: [-.14, 0, .14], schouder: .7 }]], moeder: [[0, { gez: 'stokt', L: 'half', kop: [0, 0, 0], snel: 1 }], [.26, { gez: 'verbaasd', lijf: [-.04, 0, 0] }], [.50, { gez: 'verstijfd', L: 'mond', R: 'grijp', lijf: [-.12, -.08, -.10], schouder: .8 }]] }
};
/* in schrik gaan eerst hun ogen omhoog, dan pas hun hoofd */ const TRAAG = { schrik: 4.2 };
const HAAR = (k, m, grens) => ({ k, d: 11, m, grens }), VEREN_V = [['HaarKL', 320, .35, .12], ['HaarKR', 320, .35, .12], ['HaarKA', 320, .35, .12], ['HaarZL', 340, .35, .10], ['HaarZR', 340, .35, .10], ['HaarA', 340, .35, .10], ['PonyL', 300, .4, .10], ['PonyM', 300, .4, .10], ['PonyR', 300, .4, .10]].map(([n, k, m, g]) => ({ n, ...HAAR(k, m, g), uit: n.startsWith('Pony') ? 1 : 0 }));
const VEREN_M = [{ n: 'HaarA', k: 60, d: 6, m: .7, grens: .35, val: .80, uit: -1 }, { n: 'HaarZL', k: 70, d: 6.5, m: .7, grens: .30, val: .75 }, { n: 'HaarZR', k: 66, d: 6.5, m: .7, grens: .30, val: .75 }, { n: 'PonyM', k: 260, d: 11, m: .4, grens: .10, uit: 1 }, { n: 'PonyL', k: 90, d: 7, m: .6, grens: .22, val: .55, uit: 1 }, { n: 'PonyR', k: 86, d: 7, m: .6, grens: .22, val: .55, uit: 1 }], TIP_M = { HaarA: v3(0, -.42, -.06), HaarZL: v3(.04, -.34, -.03), HaarZR: v3(-.04, -.34, -.03), PonyM: v3(-.04, -.13, .03), PonyL: v3(.05, -.30, 0), PonyR: v3(-.05, -.30, 0) };

export class Ouder extends Gezin {
  constructor(S, bron, wie) {
    const V = wie === 'vader'; super(S, bron, { wie, gez: OGEZ, arm: V ? VARM : MARM, hand: OHAND, loop: 1.1, mond: { kaak: .7, breed: .6, tuit: .9 }, elleboog: [.6, -.5, -.7], nekgrens: [.85, 1.0], nekmax: [-.72, .5, 1.05, .35], oogmaat: V ? .85 : 1, stof: STOF, gang: { x: V ? .125 : .10, hoog: V ? .100 : .092, bal: .09, hiel: .055, uit: .16, T: .95, Tkort: .55, wieg: .02, heup: .08, buig: [.12, 0, 1] }, adem: { T: V ? 3.8 : 3.4, op: .004, borst: .010 } });
    this.V = {}; this.vader = V;
  }
  maak() { const V = this.wie === 'vader'; this.schA = 0; V ? this.veert(VEREN_V) : this.veert(VEREN_M, TIP_M); }
  naveren(dt) { Gezin.prototype.naveren.call(this, dt); }
  romp(dt) { /* ademen, en meedeinen met het zwaaien of het lachen */ const F = OGEZ[this.wil.gez] || OGEZ.gewoon, [aT, aD] = F.adem || [3.6, 1], A = this.adW ??= [3.6, 1]; A[0] = mix(A[0], aT, deel(2.5, dt)); A[1] = mix(A[1], aD, deel(2.5, dt)); this.adf = ((this.adf || 0) + dt / A[0]) % 1; const a = this.adf, op = a < .42 ? a / .42 : 1 - (a - .42) / .58, e = op * op * (3 - 2 * op); this.ademt = (e - .4) * A[1]; this.schA = .10 * this.ademt; const lacht = this.lachT = mix(this.lachT || 0, this.wil.gez === 'lach' ? 1 : 0, deel(6, dt)); this.schA += .16 * lacht * Math.max(0, Math.sin(this.t * 24)); const X = this.x, w = this.h.reduce((q, h) => q + (h.wip || 0) * Math.sin((h.wf || 0) - .3) * h.s, 0); X.zijW = w; super.romp(dt); const G = this.rig, D = draai(.018 * lacht * Math.sin(this.t * 24) - .015 * this.ademt, -.05 * w, -.035 * w); G.mee('Borst', G.b.Rug.D.clone().invert().multiply(G.b.Borst.D).multiply(D)); }
  /* handen die echt ergens op liggen: de reling, de schouder van de ander */ vastHand(h, p, H, a, dt) {
    const G = this.rig, zet = (k, doel, d, r) => { const u = h[k] = mix(h[k] || 0, doel ? 1 : 0, deel(doel ? 6 : 14, dt)); return u; }, S = this.samen, r = S?.reling; const kr = zet('kr', !!(a.reling && r)); if (kr > .01 && r) { const px = a.reling || h.rx || .2; h.rx = px; const q = v3(h.s * px, r.hoog + .032, r.ver - .075); p.lerp(q, kr * kr * (3 - 2 * kr)); H.slerp(this.handQ(h, v3(h.s * -.10, -.16, .98), v3(h.s * .08, .98, .16)), kr); }
    const kg = zet('kg', !!(a.grijp && S)); if (kg > .01 && S) { /* haar hand ligt over zijn onderarm heen, met haar vingers eromheen */ const V = S.vader, naar = q => q.applyMatrix4(V.w.matrixWorld).applyMatrix4(this.inv), a0 = V.rig.b.OnderL.p0, b0 = V.rig.b.HandL.p0, A = naar(V.rig.punt('OnderL', a0.clone(), v3())), B = naar(V.rig.punt('OnderL', b0.clone(), v3())), f = B.clone().sub(A).normalize(), q = A.clone().lerp(B, .58), sch = G.b['Boven' + h.n].p0, r = v3(0, 1, 0).addScaledVector(f, -f.y).normalize(), d = f.clone().cross(r); if (d.dot(q.clone().sub(sch)) < 0) d.negate(); q.addScaledVector(r, .046).addScaledVector(d, -.060); const L = q.clone().sub(sch), mx = this.arml ??= (G.lang('Boven' + h.n, 'Onder' + h.n) + G.lang('Onder' + h.n, 'Hand' + h.n)) * .96; if (L.length() > mx) q.copy(sch).addScaledVector(L.normalize(), mx); const u = kg * kg * (3 - 2 * kg); p.lerp(q, u); H.slerp(this.handQ(h, d, r), u); }
    const ko = zet('ko', !!(a.om && S)); if (ko > .01 && S) { const M = S.moeder, q = M.rig.punt('Borst', v3(-.150, 1.215, -.150), v3()).applyMatrix4(M.w.matrixWorld).applyMatrix4(this.inv); p.lerp(q, ko * ko * (3 - 2 * ko)); } }
  extra(dt) { void dt; }
}

/* een model met twee mensen uit elkaar halen: de botten van moeder beginnen met M_ */
function splits(g, naam, voor) { let w = null; g.traverse(o => { if (!w && o.name === naam) w = o; }); const uit = new T.Group(); g.updateMatrixWorld(true); uit.add(w); uit.traverse(o => { if (o.isBone && voor) o.name = o.name.replace(voor, ''); if (o.isMesh) { o.material = o.material.clone(); o.material.name = o.material.name.replace(/[._]?\d+$/, ''); } }); return uit; }
export class Ouders {
  constructor(S, groep, bron) {
    this.S = S; this.groep = new T.Group(); (groep || S.scene)?.add(this.groep); const g = bron.g, m = splits(g, 'Moeder', /^M_/), v = splits(g, 'Vader', null); this.vader = new Ouder(S, { g: v, oog: bron.oog }, 'vader'); this.moeder = new Ouder(S, { g: m, oog: bron.oogM }, 'moeder'); this.L = [this.vader, this.moeder];
    for (const p of this.L) { this.groep.add(p.w); p.samen = this; } this.reling = { hoog: .95, ver: .45 }; this.p = v3(); this.yaw = 0; this.loopt = [null, null]; this.groep.visible = false; this.moeder.zaad = 4242; this.moeder.t = 1.7; this.nul();
  }
  get w() { return this.groep; }
  get aan() { return this.groep.visible; }
  toon(a) { this.groep.visible = a; for (const p of this.L) p.toon(a); return this; }
  plek(i) { const x = i ? .31 : -.31, S = Math.sin(this.yaw), C = Math.cos(this.yaw); return v3(this.p.x + x * C, this.p.y, this.p.z - x * S); }
  zet(p, yaw = this.yaw) { const ver = this.p.distanceTo(p) > .3 || !this.staat; this.p.copy(p); this.yaw = yaw; this.L.forEach((q, i) => ver ? q.neer(this.plek(i), yaw + (i ? -.10 : .10)) : q.zet(this.plek(i), yaw + (i ? -.10 : .10), 0)); this.staat = true; return this; }
  neer(p, yaw) { this.staat = false; return this.zet(p, yaw); }
  nul() { for (const p of this.L) { p.zin = null; p.kalm(); p.doe({ kijk: null }); p.o.traag = 0; } this.doe({ actie: 'rust' }); for (const p of this.L) { while (p.lijst?.length) p.doe(p.lijst.shift()[1]); } /* niet tegelijk knipperen */ this.vader.knT = 1.1; this.moeder.knT = 2.3; return this; }
  doe({ wie = 'samen', actie, gez, kijk, ...rest }) { this.L.forEach((p, i) => { if (wie !== 'samen' && wie !== p.wie) return; if (actie) { const A = ACTIE[actie]; if (!A) return console.warn('ouders: geen actie', actie); p.lijst = A[p.wie].map(q => [...q]); p.lt = 0; p.actie = actie; p.o.traag = TRAAG[actie] || 0; while (p.lijst.length && p.lijst[0][0] <= 0) p.doe(p.lijst.shift()[1]); } if (kijk !== undefined) p.doe({ kijk }); if (gez) p.doe({ gez }); if (Object.keys(rest).length) p.doe(rest); }); return this; }
  stap(dt, camera) { if (!this.aan || dt <= 0) return; for (const p of this.L) { p.lt += dt; while (p.lijst?.length && p.lt >= p.lijst[0][0]) p.doe(p.lijst.shift()[1]); } this.wereld(); this.moeder.stap(dt, camera); this.vader.stap(dt, camera); }
  /* zit de groep in een stad die ergens anders staat, dan rekenen ze in de maten van die groep: kijk is altijd een punt in de wereld */ wereld() { this.groep.updateWorldMatrix(true, false); }
}
// ---- voor de kijkhulp (tests/persoon): de twee samen doen zich voor als een personage ----
class Samen extends Ouders { constructor(S, b) { super(S, null, b); this.o = this.vader.o; this.rig = this.vader.rig; this.gang = this.vader.gang; this.vormen = this.vader.vormen; this.fase = 0; } kalm() { return this.nul(); } speel(z) { return (z.wie === 'moeder' ? this.moeder : this.vader).speel(z); } zet(p, yaw) { return super.zet(p, yaw); } doe(g) { return g.actie || g.wie ? super.doe(g) : (this.L.forEach(p => p.doe(g)), this); } }
export const PROEF = { bestand: 'ouders.json', maak: (S, bron) => new Samen(S, bron), zinnen: [
  { t: 'Look who is home!', wie: 'moeder', g: [['Look', { gez: 'blij' }], ['home', { gez: 'lach', kop: [.05, 0, .05] }]], na: { gez: 'blij', kop: [0, 0, 0] } },
  { t: 'Hey! There he is!', g: [['Hey', { gez: 'blij' }], ['There', { kop: [-.05, 0, .04] }]], na: { gez: 'warm', kop: [0, 0, 0] } }
] };
void Q; void klem;
