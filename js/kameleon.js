// Cam Leon, de louche handelaar: een magere kameleon met een bak rommel voor zijn buik (blender/kameleon.py). Hij verkoopt van alles, en koopt later ook de bouten, het schroot en de energiecellen van de speler op.
// Hier: hoe hij beweegt en kijkt. Zijn ogen staan helemaal los van elkaar. Bouwt op persoon.js: de scene zegt waar hij is met zet(p, yaw, v), wat hij doet met doe({...}) en wat hij zegt met speel({ t, g }).
//   volg(kling, speler)     twee functies die een punt in de wereld geven: het ene oog volgt Kling, het andere kijkt de speler aan. Vliegt Kling naar de andere kant, dan wisselen zijn ogen van taak. volg(null) = uit
//   doe({ hebberig: 1 })    allebei zijn ogen schieten naar hetzelfde punt (doe({ prooi: punt of functie }), gewoon: wat de speler vasthoudt). hebberig: 0 = over
//   doe({ staart: 1 })      0 = afgerold, 1 = de krul van de tekening, 1.5 = strak opgerold, null = zijn gezicht bepaalt het
//   doe({ actie: 'schud' }) schud, knik, zucht, rammel, lik, schrik, knipoog
//   pak('fles') en leg()    hij pakt iets uit zijn bak en laat het zien, en legt het terug. Wat er los in ligt staat in kameleon.json (spul)
//   keur(zin)               hij keurt een boutje: een oog er vlak op, het andere op de speler, hoofdschudden, zuchten, en dan een veel te laag bod. bout(true) of bout(false): alleen het boutje in zijn hand
//   deal('hand')            hij steekt zijn hand uit. deal('munten', 4) = hij telt met twee vingers munten uit in zijn andere hand en houdt ze voor
//   opPas = f => {}         elke keer dat er een voet neerkomt (voor geluid)
import * as T from 'three';
import { Persoon, Q, draai, glad, klem, kort, mix, v3 } from './persoon.js';
import { pasPet, pasTanden, pasMondhoek, pasRing } from './kameleonpas.js';
const PI2 = Math.PI * 2, deel = (k, dt) => 1 - Math.exp(-k * dt), as = (v, h) => Q().setFromAxisAngle(v, h);

// ---------------- gezichten ----------------
// lid en on = hoe ver zijn oogleden open zijn (0 dicht, 1 helemaal weg achter de rand), bh = wenkbrauw omhoog (meter), bs = boos (+) of zielig (-), bk = zwaar over zijn oog, pup = pupil. oor = omhoog (+) of plat (-). Een lijstje van twee is links en rechts apart
// blik = wat zijn ogen doen: 'maf' (een kijkt je aan, de ander dwaalt), 'beide' (allebei op je), 'los' (allebei ergens anders), 'strak' (allebei op je en doodstil). staart = de krul
const GEZ = {
  rust: { blik: 'maf', lachL: .25, staart: 1 },
  verkoop: { lid: .52, on: .30, bh: .006, lachL: 1.0, lachR: .9, breed: .55, blik: 'maf', oor: .35, staart: 1.05 },
  sluw: { lid: [.34, .15], on: [.42, .24], bh: [.012, -.004], bs: [.05, .34], bk: [0, .25], lachL: 1.2, lachR: .1, breed: .25, snauwL: .25, blik: 'maf', oor: [.2, -.1], staart: 1.12 },
  beledigd: { lid: [.17, .21], on: .72, bh: [.014, .010], bs: -.10, sipL: 1.15, sipR: 1.15, pruil: .9, dicht: .7, neus: .7, blik: 'beide', oor: -.5, staart: .85 },
  verbaasd: { lid: 1, on: 1, bh: .016, bs: -.12, pup: .75, kaak: .34, tuit: .75, blik: 'beide', oor: .9, staart: .8 },
  schrik: { lid: 1, on: 1, bh: .020, bs: -.22, pup: .45, kaak: .62, breed: .75, sipL: .5, sipR: .5, snauwL: .4, snauwR: .4, blik: 'beide', oor: -1, staart: 1.5 },
  hebberig: { lid: 1, on: .40, bh: .014, pup: 1.6, kaak: .16, breed: .7, lachL: 1.25, lachR: 1.25, blik: 'beide', oor: .8, staart: 1.25 },
  boos: { lid: .22, on: .32, bh: -.004, bs: .60, bk: .30, pup: .85, sipL: .7, sipR: .7, snauwL: 1, snauwR: 1, neus: 1, breed: .35, blik: 'beide', oor: -.8, staart: .7 },
  sip: { lid: .27, on: .74, bh: .008, bs: -.62, sipL: 1.4, sipR: 1.4, pruil: .9, dicht: .4, blik: 'beide', oor: -.9, staart: .55 },
  bang: { lid: .58, on: .40, bh: .012, bs: -.50, pup: .6, breed: 1.0, sipL: .9, sipR: .9, bijt: .3, blik: 'los', oor: -1, staart: 1.45 },
  liegen: { lid: [.95, .42], on: [.92, .46], bh: [.016, .006], bs: -.14, pup: .8, breed: 1.0, lachL: .95, lachR: .7, blik: 'los', oor: [.6, -.4], staart: .25 },
  geheim: { lid: .24, on: .27, bh: -.002, bs: .16, bk: .16, tuit: .45, lachL: .35, blik: 'beide', oor: -.2, staart: 1.2 },
  lach: { lid: .30, on: .045, bh: .010, kaak: .50, breed: .7, lachL: 1.3, lachR: 1.3, neus: .5, blik: 'beide', oor: .5, staart: .9 },
  vies: { lid: [.13, .32], on: [.10, .30], bh: [-.004, .010], bs: [.40, .05], bk: [.3, 0], snauwL: 1.2, snauwR: .3, neus: 1, sipL: .4, sipR: .9, lik: .28, kaak: .12, blik: 'maf', oor: -.6, staart: .7 },
  denk: { lid: [.42, .20], on: [.56, .34], bh: [.012, 0], tuit: .65, sipL: .1, sipR: .9, dicht: .6, blik: 'maf', oor: [.3, 0], staart: 1.1 },
  keur: { lid: [.13, 1], on: [.11, 1], bh: [-.002, .016], bs: [.2, 0], bk: [.2, 0], tuit: .6, dicht: .6, pruil: .4, blik: 'beide', oor: [0, .6], staart: 1.15 },
  zucht: { lid: .10, on: .72, bh: .010, bs: -.40, sipL: .8, sipR: .8, tuit: .5, wang: .5, kaak: .08, blik: 'beide', oor: -.8, staart: .5 },
  trots: { lid: .10, on: .13, bh: .010, lachL: .95, lachR: .95, dicht: .8, pruil: .4, blik: 'beide', oor: .4, staart: 1.1 },
  strak: { lid: .20, on: .33, dicht: .9, blik: 'strak', oor: 0, staart: 1 }
};
for (const k in GEZ) { const g = GEZ[k]; g.lid ??= .97; g.on ??= .97; }

// ---------------- armen: p = zijn pols (linkerarm), d = waar zijn vingers heen wijzen, r = de rug van zijn hand, h = de stand van zijn vingers, e = waar zijn elleboog heen wil. bak = zijn hand zit aan de bak vast ----------------
const UIT = [.95, -.25, -.35], ARM = {
  rust: { p: [.352, .772, .035], d: [.02, -.98, .16], r: [.96, .02, .22], h: 'los', e: [.5, -.2, -.9] },
  bak: { p: [.300, .915, .120], d: [-.04, -.07, .99], r: [.96, -.24, .04], h: 'klem', bak: 1, e: [.7, -.3, -.8] },
  leun: { p: [.205, 1.030, .335], d: [-.88, -.16, .32], r: [-.10, .97, .18], h: 'rand', bak: 1, raakt: 1, e: UIT },
  balie: { p: [.262, 1.106, .500], d: [-.30, -.10, .95], r: [.12, .985, .12], h: 'plat', e: [.9, .1, -.4] } /* plat op de balie voor hem (winkelspel.js) */,
  trommel: { p: [.262, 1.028, .225], d: [-.12, -.34, .93], r: [.10, .93, .35], h: 'trommel', bak: 1, raakt: 1, e: UIT },
  aanbied: { p: [.285, 1.120, .345], d: [.12, .10, .98], r: [.18, -.97, .10], h: 'plat', e: UIT },
  schouders: { p: [.405, 1.110, .150], d: [.78, .30, .55], r: [-.05, -.93, .34], h: 'open', e: [.5, -.8, -.5] },
  wijs: { p: [.225, 1.225, .375], d: [-.16, .20, .96], r: [.62, .76, -.05], h: 'wijs', e: UIT },
  wijsop: { p: [.290, 1.290, .235], d: [-.04, .98, .16], r: [.86, -.02, -.45], h: 'wijs', e: UIT },
  borst: { p: [.172, 1.128, .150], d: [-.93, .36, -.06], r: [.16, .12, .98], h: 'plat', e: UIT },
  geld: { p: [.262, 1.185, .330], d: [-.16, .60, .78], r: [.50, .60, -.40], h: 'geld', e: UIT, geld: 1 },
  fluister: { p: [.215, 1.330, .215], d: [-.12, .95, .28], r: [.72, -.10, .66], h: 'plat', e: UIT },
  stop: { p: [.262, 1.190, .330], d: [.08, .96, .22], r: [.10, .20, -.97], h: 'open', e: UIT },
  schrik: { p: [.315, 1.300, .180], d: [.22, .94, .18], r: [.30, .08, -.94], h: 'spreid', e: [.9, -.6, -.2], snel: 1.6 },
  wrijf: { p: [.036, 1.165, .325], d: [-.10, .30, .95], r: [.99, .05, .10], h: 'plat', e: UIT, wrijf: 1 },
  heup: { p: [.262, .835, .000], d: [-.62, -.62, .46], r: [.55, .10, .82], h: 'vuist', e: [1, .1, -.5] },
  pet: { p: [.300, 1.560, .245], d: [-.66, .70, .10], r: [.62, .55, .50], h: 'knijp', e: [.9, -.5, 0] },
  toon: { p: [.240, 1.225, .310], d: [-.35, .12, .93], r: [.93, .05, .34], h: 'greep', e: UIT },
  keur: { p: [.236, 1.372, .318], d: [-.16, .97, .02], r: [.66, .10, -.74], h: 'pincet', e: [.9, -.6, 0] },
  houd: { p: [.245, 1.190, .335], d: [-.16, .92, .36], r: [.72, .24, -.64], h: 'pincet', e: UIT } /* het boutje op borsthoogte */,
  boven: { p: [.310, 1.150, .240], d: [-.25, -.10, .96], r: [.70, .70, .10], h: 'los', e: UIT, snel: 1.5 } /* onderweg, over de spullen heen */,
  schud: { p: [.130, 1.190, .440], d: [-.06, .06, 1], r: [.98, .10, .05], h: 'plat', e: [.95, -.1, -.35], handen: 1 },
  palm: { p: [.140, 1.110, .300], d: [-.40, .12, .90], r: [.10, -.98, .14], h: 'kom', e: UIT },
  geef: { p: [.170, 1.105, .420], d: [-.10, .08, .99], r: [.06, -.99, .08], h: 'kom', e: UIT },
  muntop: { p: [.075, 1.315, .270], d: [-.80, -.30, .52], r: [.02, .86, .50], h: 'munt', e: UIT, snel: 1.5 },
  muntneer: { p: [.035, 1.245, .290], d: [-.80, -.38, .47], r: [-.05, .83, .55], h: 'munt', e: UIT, snel: 1.7 },
  muntweg: { p: [.205, 1.130, .120], d: [-.80, -.10, .30], r: [.30, .45, .84], h: 'munt', e: UIT, snel: 1.5 }
}, GRIJP = { p: [0, 0, 0], d: [-.12, -.62, .77], r: [.10, .77, .62], h: 'pak', e: UIT, snel: 1.35 }; /* p rekent grijpNaar() uit */
// vingers: [duim, wijsvinger, middelvinger, pink], 0 = gestrekt, 1 = vuist
const HAND = { los: [.10, .20, .27, .33], plat: [-.05, .04, .05, .08], open: [-.25, .02, .08, .14], spreid: [-.45, -.10, -.02, -.10], rand: [.20, [.28, .40], [.30, .42], [.32, .46]], klem: [.45, [.04, .10], [.06, .14], [.08, .20]], wijs: [.85, .0, 1.2, 1.25], vuist: [.95, 1.05, 1.1, 1.1], knijp: [.62, [.62, .50], [.36, .30], [.22, .24]], pincet: [.62, [.60, .50], [.92, .95], [1.0, 1.05]], greep: [.55, [.62, .72], [.64, .74], [.66, .78]], pak: [.15, [.30, .40], [.32, .42], [.34, .46]], kom: [.10, [.22, .20], [.20, .20], [.26, .24]], munt: [.70, [.42, .30], [.42, .30], [.95, 1.0]], trommel: [.1, .2, .2, .2], geld: [.6, .5, .5, .6] };

// ---------------- maten ----------------
const OOG = { as: v3(.92, .06, .36).normalize(), kijk: Math.atan2(.30, .95), max: 1.44 /* zo ver mag zijn pupil van het midden van zijn oogkas */, zicht: 1.06 /* en in een gesprek zo ver van de camera weg */, lid: 1.95, drempel: .12 };
const BAK = { x: .272, z0: .085, z1: .410, y: .992 }, DUIMTOP = [.084, .122, -.020], VINGERTOP = [.037, .224, 0], GREEP = [.004, .098, -.040], NST = 14;
const VEER = [{ n: 'Tas', k: 150, d: 8, m: .40, grens: .22 }, { n: 'Buidel', k: 80, d: 5, m: .7, grens: .6 }, { n: 'Buidel2', k: 95, d: 5, m: .7, grens: .5 },
  ...['L', 'R'].flatMap(n => [{ n: 'JasV1' + n, k: 90, d: 9, m: .55, grens: .55, rust: (t, me) => [Math.min(-me.duw(n, 1), -me.knieDuw(n) - me.veerVan('JasV1' + n).x), 0, (n === 'L' ? 1 : -1) * .16 * me.knieDuw(n)] }, { n: 'JasV2' + n, k: 60, d: 6, m: .6, grens: .6, rust: (t, me) => me.opKnie('JasV2' + n, n) }, { n: 'JasZ1' + n, k: 80, d: 8, m: .5, grens: .45, rust: (t, me) => [Math.min((me.duw(n, -1) - me.duw(n, 1)) * .55, me.knieDuw(n) > .02 ? -1.05 * me.knieDuw(n) - me.veerVan('JasZ1' + n).x : 9), 0, (n === 'L' ? 1 : -1) * (.05 * me.x.loop + .30 * me.knieDuw(n))] }, { n: 'JasZ2' + n, k: 55, d: 6, m: .6, grens: .6, rust: (t, me) => me.opKnie('JasZ2' + n, n) }]), { n: 'JasA1', k: 75, d: 8, m: .5, grens: .5, rust: (t, me) => [Math.max(me.duw('L', -1), me.duw('R', -1)) * .9, 0, 0] }, { n: 'JasA2', k: 50, d: 6, m: .6, grens: .6 }], JASHOEK = .045 /* zo schuin hangt zijn voorpand vanzelf */, BAKVEER = [{ n: 'Bak', k: 130, d: 5.5, m: .30, grens: .15 }];

export class Kameleon extends Persoon {
  constructor(S, bron) {
    super(S, bron, { polsVrij: true /* de winkel en de grot komen voor de bar: die zijn goedgekeurd zoals ze zijn */, wie: 'kameleon', gez: GEZ, arm: ARM, hand: HAND, loop: .95, veren: VEER, praatarm: ['aanbied', 'bak', 'wijsop', 'schouders', 'geld'], elleboog: [.6, -.4, -.7], mond: { kaak: .86, breed: .85, tuit: 1.05 }, adem: { T: 2.9, op: .007, borst: .02 }, stof: { oog: { roughness: .25, licht: .2 }, kop: { roughness: .62, licht: .12 }, lijf: { licht: .11 }, gloei: { licht: 1.4 } },
      gang: { x: .118, hoog: .105, bal: .108, hiel: .082, uit: .30, T: 1.22, Tkort: .62, kort: .20, zwaai: .42, lift: .07, zak: .022, hup: .016, wieg: .030, heup: .15, rol: .06, leun: .07, arm: .11, ren: 2.0, renT: .50, renzwaai: .62, renleun: .34, renhup: .05, renlift: .17, buig: [.30, 0, 1] } });
    /* persoon.js: drie stoffen met een eigen licht delen anders een programma, en dan geldt het licht van de eerste voor allemaal */ for (const n in this.m) this.m[n].material.customProgramCacheKey = () => 'kameleon-' + n;
    pasPet(this.m.lijf); pasMondhoek(this.m.kop); pasRing(this.m.kop, GEZ); pasTanden(this.m.kop); const G = this.rig, L = []; this.spul = bron.spul || {}; this.dingen = Object.entries(this.spul).map(([naam, n], i) => ({ naam, n, i, x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, u: 0, hand: null })); this.bakveer = BAKVEER.map(q => ({ op: false, ...q, x: 0, z: 0, vx: 0, vz: 0, oud: null, vel: v3() })); this.in = {}; for (const n of ['L', 'R']) this.in[n] = null;
    /* staart: hoe scherp elke bocht in de tekening is, en om welke as */ for (let i = 1; i <= NST; i++) { const a = G.b['Staart' + i].p0, b = i < NST ? G.b['Staart' + (i + 1)].p0 : a.clone().add(a.clone().sub(G.b['Staart' + (i - 1)].p0)); L.push(b.clone().sub(a).normalize()); } this.st = L.map((d, i) => { const p = i ? L[i - 1] : d, n = p.clone().cross(d), h = i ? p.angleTo(d) : 0; return { n: n.lengthSq() > 1e-6 ? n.normalize() : v3(1, 0, 0), h, c: 1, y: 0, vy: 0, d }; });
    this.maten = ['L', 'R'].map((n, i) => { const s = i ? -1 : 1, a = v3(OOG.as.x * s, OOG.as.y, OOG.as.z), u = v3(0, 1, 0).cross(a).normalize(); return { n, s, a, u, w: a.clone().cross(u) }; }); this.og = this.maten.map(m => ({ a: [0, m.s * OOG.kijk], van: [0, 0], naar: [0, 0], u: 1, T: .06, wacht: 0, sinds: 9, dw: [0, m.s * .6], dwT: 0, dicht: 0, kn: 9, rol: '' })); this.nieuw();
  }
  nieuw() { this.acts = []; this.sch = this.kni = this.zuT = this.likT = this.schrT = 9; this.pop = { y: 0, v: 0 }; this.vlg = null; this.heb = 0; this.mun = { hand: -1, stapel: 0 }; this.boutU = 0; this.boutAan = false; this.tongS = this.likS = 0; this.nekS = 0; this.draaiV = 0; this.yawOud = this.yaw; this.hits = 0; for (const q of this.bakveer) q.oud = null; for (const d of this.dingen) { d.hand = null; d.u = d.x = d.z = d.vx = d.vz = d.y = d.vy = 0; } this.in = { L: null, R: null }; }
  neer(p, yaw) { super.neer(p, yaw); if (this.og) this.nieuw(); return this; }
  doe(g) { const { actie, ...r } = g; super.doe(r); if (actie) for (const a of [actie].flat()) this.actie(a); return this; }
  kalm() { return this.doe({ ...this.rust, kop: [0, 0, 0], lijf: [0, 0, 0], zak: 0, schouder: 0, oogL: null, oogR: null, snel: 1, hebberig: 0, prooi: null, staart: null, nek: 0 }); }
  actie(a) { if (a === 'schud') this.sch = 0; else if (a === 'knik') this.kni = 0; else if (a === 'zucht') this.zuT = 0; else if (a === 'rammel') this.rammel(1); else if (a === 'lik') this.likT = 0; else if (a === 'schrik') { this.schrT = 0; this.pop.v = 1.1; this.rammel(1.6); } else if (a === 'knipoog') this.og[1].kn = -.12; else if (a === 'leg') this.leg(); else if (a.startsWith('pak:')) this.pak(a.slice(4)); else if (a === 'bout') this.bout(true); else if (a === 'boutweg') this.bout(false); }
  // een rijtje dingen na elkaar: [[tel, functie of doe], ...]
  rijtje(L) { const n = this.t; for (const [t, f] of L) this.acts.push({ t: n + t, f: typeof f === 'function' ? f : () => this.doe(f) }); this.acts.sort((a, b) => a.t - b.t); return L.at(-1)[0]; }

  // ---------------- wat hij kan ----------------
  volg(kling, speler = null) { this.vlg = kling ? { kling, speler, oog: -1, zoek: 0 } : null; return this; }
  bout(aan = true) { this.boutAan = !!aan; return this; }
  keur(zin = KEUR) {
    this.acts = []; this.bout(true); this.doe({ R: 'keur', L: 'bak', gez: 'keur', kop: [.02, .10, -.05], hebberig: 0, oogR: () => this.boutPlek(), oogL: 'kijk' });
    return this.rijtje([[.75, { kop: [.06, .16, -.12], nek: .85 }], [1.25, () => this.boutDraai = 1], [1.95, { gez: 'zucht', R: 'houd', kop: [.02, 0, .05], nek: -.15, actie: 'schud' }], [2.85, { actie: 'zucht', oogR: 'kijk' }], [3.55, () => { if (zin) this.speel(zin); else this.doe({ gez: 'sluw' }); }]]);
  }
  deal(hoe = 'hand', n = 4) {
    this.acts = []; if (hoe === 'hand') { this.bout(false); this.doe({ R: 'schud', L: 'bak', gez: 'verkoop', lijf: [.12, 0, -.10], kop: [-.06, 0, .10], hebberig: 0, oogR: null, oogL: null }); return this.rijtje([[.70, () => this.schudT = 0], [1.75, { gez: 'sluw' }]]); }
    n = klem(n, 1, 5); this.bout(false); this.mun = { hand: -1, stapel: 0 }; const L = [[0, { L: 'palm', R: 'muntweg', gez: 'denk', kop: [.20, .06, .05], oogL: () => this.palmPlek(), oogR: 'kijk' }]]; let t = .42;
    for (let i = 0; i < n; i++) { const w = i === n - 1 ? .30 : 0; /* de laatste laat hij niet graag los */ L.push([t, () => this.mun.hand = i], [t + .03, { R: 'muntop' }], [t + .30, { R: 'muntneer' }], [t + .46 + w, () => { this.mun.hand = -1; this.mun.stapel = i + 1; }], [t + .50 + w, { R: i < n - 1 ? 'muntweg' : 'bak' }]); t += .72 + w; }
    L.push([t + .05, { L: 'geef', gez: 'verkoop', lijf: [.16, .0, .12], kop: [-.06, 0, .08], oogL: null, oogR: null }]); return this.rijtje(L);
  }
  // iets uit zijn bak: de hand aan die kant gaat erboven hangen, grijpt het, en houdt het omhoog. naar = de armstand daarna
  pak(naam, { hand = null, naar = 'toon' } = {}) { const d = this.dingen.find(q => q.naam === naam); if (!d) { console.warn('kameleon: dat ligt niet in zijn bak:', naam); return 0; } const n = hand || (this.rig.b[d.n].p0.x > 0 ? 'L' : 'R'); if (this.in[n]) this.leg(n); const w = this.h.find(q => q.n === n).kant === 'over' ? 0 : .12 /* hij moet eerst nog om de rand heen */; this.grijpNaar(n, d); return this.rijtje([[.34 + w, () => { d.hand = n; this.in[n] = d; this.rammel(.35); }], [.40 + w, { [n]: naar }]]); }
  leg(hand = null) { let T_ = 0; for (const n of hand ? [hand] : ['L', 'R']) { const d = this.in[n]; if (!d) continue; this.grijpNaar(n, d); T_ = this.rijtje([[.34, () => { d.hand = null; this.in[n] = null; this.rammel(.5); }], [.42, () => { if (this.wil[n] === 'grijp' + n) this.doe({ [n]: 'boven' }); }], [.66, () => { if (this.wil[n] === 'boven') this.doe({ [n]: 'bak' }); }]]); } return T_; }
  grijpNaar(n, d) { const p = this.rig.b[d.n].p0, s = n === 'L' ? 1 : -1, h = d.naam === 'cel' || d.naam === 'moer' || d.naam === 'cellen' ? .05 : d.naam === 'blik' || d.naam === 'bol' || d.naam === 'blikje' || d.naam === 'kistje' ? .07 : .15; this.o.arm['grijp' + n] = { ...GRIJP, p: [p.x * s + .055, p.y + h + .125, p.z - .085], raakt: 1 }; this.doe({ [n]: 'grijp' + n }); }
  rammel(k = 1) { this.hits++; for (const d of this.dingen) { const a = this.kans() * PI2; d.vx += Math.cos(a) * 2.6 * k * (.5 + this.kans()); d.vz += Math.sin(a) * 2.6 * k * (.5 + this.kans()); if (d.y < .001) d.vy = (.18 + .30 * this.kans()) * Math.min(1.5, k); } }
  pas(f, av) { this.rammel(klem(av, .2, 2.4) * .30); this.opPas?.(f, av); }

  // ---------------- lopen: aarzelend. Zijn voet schiet naar voren, weifelt even terug, en dan pas zet hij hem neer ----------------
  voeten(dt) {
    super.voeten(dt); const w = this.x.loop * (1 - this.x.ren) * klem(1.5 - Math.abs(this.v) * .5, 0, 1); this.rust_ = 1 - this.x.loop;
    if (Math.abs(this.v) > .10 && w > .01) for (const f of this.voet) if (f.zw) { const u = f.u, e = u * u * (3 - 2 * u); if (e < .004) continue; const e2 = .88 * glad(0, .62, u) + .12 * glad(.76, 1, u) - .10 * Math.sin(Math.PI * klem((u - .50) / .34, 0, 1)), k = mix(1, e2 / e, w); f.p.x = f.van.x + (f.p.x - f.van.x) * k; f.p.z = f.van.z + (f.p.z - f.van.z) * k; f.p.y += .022 * w * Math.sin(Math.PI * klem((u - .35) / .60, 0, 1)); f.hel += .22 * w * Math.sin(Math.PI * klem((u - .45) / .45, 0, 1)); }
    /* persoon.js laat een voet na het neerzetten een halve centimeter zweven: hier staat hij echt */ for (const f of this.voet) if (!f.zw && f.u >= 1) f.p.y = this.grond ? this.grond(f.p.x, f.p.z) : this.thuis(f.s).y; /* de neus van zijn schoen mag nergens door de grond: hij buigt mee, en wat overblijft tilt hij op */ for (const f of this.voet) { f.teen = -Math.max(0, f.hel) * (f.zw || f.u < 1 ? 1 - glad(.02, .34, f.u) : 1); if (f.zw || f.u < 1) { const g = this.grond ? this.grond(f.p.x, f.p.z) : f.van.y; f.p.y = Math.max(f.p.y, g + .104 * Math.sin(Math.max(0, f.hel + f.teen))); } }
  }
  benen() { super.benen(); for (const f of this.voet) this.rig.mee('Teen' + f.n, draai(f.teen || 0, 0, 0)); }
  // zijn romp wiegt naar voren en terug, zijn borst net andersom, en stil staat hij ook nooit helemaal stil
  romp(dt) {
    const G = this.rig, X = this.x, g = this.gang, W = this.wil, H = this.H, t = this.t, l = X.loop, R = X.ren, mid = (this.Zw + 1) / 2, f = this.fase, rust = 1 - l; for (let i = 0; i < 3; i++) X.lijf[i] = mix(X.lijf[i], W.lijf[i] || 0, deel(7, dt)); X.zak = mix(X.zak, W.zak || 0, deel(8, dt)); this.heb = mix(this.heb, W.hebberig || 0, deel(W.hebberig ? 14 : 6, dt)); this.zuT += dt; this.schrT += dt; this.ademF = (this.ademF || 0) + dt * PI2 / this.ademM.T * (1 + .6 * l + .8 * R);
    const zu = this.zuT < 1.5 ? glad(0, .45, this.zuT) - 1.6 * glad(.45, .85, this.zuT) + .6 * glad(.95, 1.5, this.zuT) : 0, schr = this.schrT < 1.4 ? Math.exp(-this.schrT * 3.2) : 0, ad = Math.sin(this.ademF) + zu * 3.2, hb = this.heb, M = this.mnd;
    const tw = PI2 * 2 * (f - mid), wz = (.9 * Math.sin(tw - .5) + .32 * Math.sin(2 * tw + .4)) * .030 * l * (1 - .85 * R) + (Math.sin(t * .83) * .6 + Math.sin(t * .37 + 1)) * .009 * rust; X.stap = Math.cos(tw) * mix(g.hup, -g.renhup, R) * l; X.zij = Math.cos(PI2 * (f - mid)) * g.wieg * l * (1 - .6 * R) + (Math.sin(t * .47) + .6 * Math.sin(t * 1.03 + 1)) * .015 * rust;
    const hd = -Math.cos(PI2 * (f - this.Zw)) * g.heup * l, rl = -Math.cos(PI2 * (f - this.Zw / 2)) * g.rol * l, leun = Math.sign(this.v || 1) * mix(g.leun, g.renleun, R) * l; this.pop.v += (-190 * this.pop.y - 13 * this.pop.v) * dt; this.pop.y += this.pop.v * dt;
    G.zet('Root', Q()); const bp = G.b.Bekken.p0.clone().add(v3(X.zij, X.stap - g.zak - X.zak * H * .4 - Math.sin(this.ademF) * .002 + Math.max(-.05, this.pop.y) * .8 - .03 * schr, wz - .25 * X.zak * H - .10 * X.lijf[0] * H - .05 * schr)); bp.y -= this.tekort(bp, hd, rl); G.zet('Bekken', draai(leun * .5 + .35 * X.lijf[0] + .35 * X.zak + wz * 1.2, hd + .3 * X.lijf[2], rl + .4 * X.lijf[1] - X.zij * .7), bp);
    const tors = draai(leun * .5 + .65 * X.lijf[0] - .20 * X.zak + this.ademM.borst * ad * .5 - wz * 3.4 + .05 * M.nadruk * M.w - .16 * schr + .10 * hb, -hd * 1.7 + .7 * X.lijf[2] + X.nek[1] * .10 + .03 * Math.sin(t * 1.7) * M.w, -rl * 1.4 + .6 * X.lijf[1] - X.zij * 1.1), op = v3(0, this.ademM.op * H * ad, 0), half = Q().slerp(tors, .5); G.mee('Rug', half); G.mee('Borst', half, op); this.groep(this.bakveer, dt);
  }
  groep(L, dt) { const oud = this.veer; this.veer = L; super.naveren(dt); this.veer = oud; if (L === this.bakveer) { const q = L[0]; this.rig.mee('Bak', draai(q.x + .03 * this.mnd.nadruk * this.mnd.w + (this.leunt || 0) * .06, 0, q.z), v3(0, -.010 * (this.leunt || 0) + klem(this.pop.y, -.03, .03) * -.4, 0)); } }
  // hoe ver een dij naar voren (kant 1) of naar achteren (-1) staat: zo ver gaat het pand van zijn jas mee
  // hoe ver zijn voorpand naar voren moet om zijn knie en zijn bovenbeen vrij te laten: gerekend met de echte plek van zijn been, dus er prikt niets door zijn jas
  knieDuw(n) {
    const c = this.kd ??= {}; if (c[n]?.t === this.t) return c[n].x; const G = this.rig, B = G.b.Bekken, iq = B.D.clone().invert(), H = G.b['Dij' + n].p, K = G.b['Scheen' + n].p, P = G.b['JasV1' + n].p0; let x = 0;
    for (const [u, r] of [[.6, .070], [.8, .076], [1, .082], [1.12, .076]]) { const q = H.clone().lerp(K, u).sub(B.p).applyQuaternion(iq).add(B.p0), dy = P.y - q.y, dz = q.z - P.z, L = Math.hypot(dy, dz); if (dy < .05) { x = Math.max(x, .9); continue; } x = Math.max(x, (Math.atan2(dz, dy) + Math.asin(Math.min(.9, r / L)) - JASHOEK) * glad(.52, .44, L * Math.cos(Math.atan2(dz, dy) - JASHOEK))); }
    x = klem(x, 0, 1.2); c[n] = { t: this.t, x }; return x;
  }
  opKnie(naam, n) { const q = this.veerVan(naam); return [-Math.max(0, q.x) * glad(0, .10, this.knieDuw(n)), 0, 0]; } /* de onderste helft van zijn pand mag niet terugzwaaien zolang zijn knie erachter zit */
  veerVan(naam) { return (this.vv ??= Object.fromEntries(this.veer.map(q => [q.n, q])))[naam]; }
  duw(n, kant) { const G = this.rig, q = v3(0, -1, 0).applyQuaternion(G.b['Dij' + n].D).applyQuaternion(G.b.Bekken.D.clone().invert()), k = Math.atan2(q.z, -q.y); return klem(kant > 0 ? k - .10 : -k - .06, 0, 1.3); }

  // ---------------- hoofd: zijn ogen zijn er eerst, zijn hoofd komt er later en minder ver achteraan ----------------
  doel() { if (!this.wil.kijk && this.vlg?.speler) return this.vlg.speler().clone().applyMatrix4(this.inv); return super.doel(); }
  prooi() { const p = this.wil.prooi, q = typeof p === 'function' ? p() : p; if (q) return q.clone().applyMatrix4(this.inv); if (this.vlg?.speler) return this.vlg.speler().clone().applyMatrix4(this.inv).add(v3(0, -.45, 0)); return v3(-.06, 1.12, 1.15); }
  hoofd(dt) {
    const G = this.rig, X = this.x, W = this.wil, t = this.t, M = this.mnd, w = M.w, hb = this.heb, kp = G.punt('Borst', G.b.Kop.p0, v3()).add(v3(0, .13, 0)), d = this.doel().lerp(this.prooi(), hb).sub(kp), by = klem(Math.atan2(d.x, d.z), -1.7, 1.7), bx = klem(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -1.0, .9);
    X.nek[0] = mix(X.nek[0], klem(bx * .62, -.55, .55), deel(4.5, dt)); X.nek[1] = mix(X.nek[1], klem(by * .80, -1.05, 1.05), deel(4.5, dt)); for (let i = 0; i < 3; i++) X.kop[i] = mix(X.kop[i], W.kop[i] || 0, deel(9, dt)); this.nekS = mix(this.nekS, klem((W.nek || 0) + .8 * hb, -1, 1), deel(8, dt)); this.sch += dt; this.kni += dt;
    const sc = this.sch < 1.15 ? Math.sin(this.sch * PI2 * 2.1) * .30 * glad(0, .12, this.sch) * (1 - glad(.75, 1.15, this.sch)) : 0, kn = this.kni < .8 ? Math.sin(this.kni * PI2 * 2.5) * .16 * (1 - glad(.4, .8, this.kni)) : 0, zu = this.zuT < 1.6 ? -.10 * glad(0, .4, this.zuT) + .34 * glad(.45, .9, this.zuT) - .24 * glad(1.1, 1.6, this.zuT) : 0, schr = this.schrT < 1.4 ? Math.exp(-this.schrT * 3) : 0, ns = this.nekS, l = X.loop * (1 - X.ren);
    const kx = X.nek[0] + X.kop[0] + (.12 * M.nadruk + .03 * M.luid) * w + .018 * Math.sin(t * .8) + kn + zu - .22 * schr + .05 * l * Math.sin(PI2 * 2 * this.fase + 1), ky = X.nek[1] + X.kop[1] + .075 * Math.sin(t * 1.55) * w + .025 * Math.sin(t * .53) + sc, kz = X.kop[2] + (.065 * Math.sin(t * 1.27 + 1) + .035 * Math.sin(t * 2.9)) * w + .02 * Math.sin(t * .37) + sc * .15; this.kijkt = [bx, by, kx, ky];
    const recht = Q().slerp(G.b.Borst.D.clone().invert(), .55), n1 = .55 * ns + .10 * schr; G.mee('Nek', recht.multiply(draai(kx * .22 + n1, ky * .25, kz * .25))); G.mee('Nek2', draai(kx * .28 + .12 * ns, ky * .30, kz * .30)); G.mee('Kop', draai(kx * .50 - n1 - .12 * ns, ky * .45, kz * .45));
  }

  // ---------------- ogen: elk oog heeft zijn eigen taak en zijn eigen sprongen. a = [omhoog, opzij] ten opzichte van zijn kop ----------------
  oogHoek(i, p) { const G = this.rig, m = this.maten[i], d = p.clone().sub(G.punt('Kop', G.b['Oog' + m.n].p0, v3())).applyQuaternion(G.b.Kop.D.clone().invert()).normalize(); return [Math.asin(klem(d.y, -1, 1)), Math.atan2(d.x, d.z)]; }
  oogRicht(a) { const c = Math.cos(a[0]); return v3(Math.sin(a[1]) * c, Math.sin(a[0]), Math.cos(a[1]) * c); }
  // niet verder dan zijn oogkas toelaat: een kegel rond het midden van die kas
  oogGrens(i, a) { const m = this.maten[i], d = this.oogRicht(a), h = m.a.angleTo(d); if (h <= OOG.max) return a; const k = m.a.clone().cross(d).normalize(), q = m.a.clone().applyQuaternion(as(k, OOG.max)); return [Math.asin(klem(q.y, -1, 1)), Math.atan2(q.x, q.z)]; }
  // tijdens een gesprek: de pupil draait nooit zo ver weg dat je hem niet meer ziet. this.zicht = een functie die de plek van de camera geeft (null = uit)
  inZicht(i, a) { const G = this.rig, m = this.maten[i], c = this.zicht().clone().applyMatrix4(this.inv).sub(G.punt('Kop', G.b['Oog' + m.n].p0, v3())).applyQuaternion(G.b.Kop.D.clone().invert()).normalize(), d = this.oogRicht(a), h = c.angleTo(d); if (h <= OOG.zicht) return a; const k = c.clone().cross(d).normalize(), q = c.applyQuaternion(as(k, OOG.zicht)); return this.oogGrens(i, [Math.asin(klem(q.y, -1, 1)), Math.atan2(q.x, q.z)]); }
  // een plek om naar te dwalen: opzij, omhoog, achterom, in zijn bak
  dwaal(i, ver = 1) { const s = this.maten[i].s, L = [[.05, 1.15], [.75, .75], [-.15, 2.05], [.35, 1.75], [-.70, .55], [.15, .45], [-.35, 1.35], [.95, 1.4]], q = L[Math.floor(this.kans() * L.length)]; return [q[0] * ver + (this.kans() - .5) * .2, s * (q[1] * mix(.7, 1, ver) + (this.kans() - .5) * .3)]; }
  spring(o, naar) { o.van = [...o.a]; o.naar = naar; o.u = 0; o.sinds = 0; o.T = .038 + .045 * Math.min(1, Math.hypot(naar[0] - o.a[0], naar[1] - o.a[1]) / 1.4); }
  ogen(dt) {
    const G = this.rig, W = this.wil, F = this.x.gez, gz = GEZ[W.gez] || GEZ.rust, praat = this.mnd.w > .3, kijkP = this.doel(), [A, B] = this.og; let blik = gz.blik || 'maf'; this.knipper(dt);
    /* wie doet wat */ const taak = [null, null], V = this.vlg; if (this.hebWas !== !!W.hebberig) { this.hebWas = !!W.hebberig; A.wacht = B.wacht = 0; A.sinds = B.sinds = 9; }
    if (W.hebberig) taak[0] = taak[1] = { p: this.prooi(), samen: 1 };
    else if (V) {
      const kl = V.kling().clone().applyMatrix4(this.inv), lk = kl.clone().sub(G.b.Kop.p).applyQuaternion(G.b.Kop.D.clone().invert()), wil = lk.x > 0 ? 0 : 1; if (V.oog < 0) V.oog = wil; if (V.zoek > 0) V.zoek -= dt; else if (wil !== V.oog && Math.abs(lk.x) > .10) { V.oog = wil; V.zoek = .46; V.k = 0; for (const [i, o] of this.og.entries()) { o.zk = [this.dwaal(i, .7), i === wil ? null : this.dwaal(i, 1)]; o.zi = 0; } if (this.kans() < .6) this.og[1 - wil].kn = -.10; }
      for (const i of [0, 1]) { const p = i === V.oog ? kl : V.speler ? V.speler().clone().applyMatrix4(this.inv) : kijkP; if (V.zoek > 0) { /* even kwijt: allebei zoeken, eerst de een en dan de ander */ const o = this.og[i], k = V.zoek > (i === V.oog ? .34 : .20) ? 0 : 1; taak[i] = o.zk[k] ? { a: o.zk[k], snel: 1 } : { p, beweegt: 1 }; } else taak[i] = { p, beweegt: 1 }; }
    }
    /* Kling test zijn ogen (oogtest.js): het ene volgt hem zonder sprongen en staat wijd open, het andere kijkt gewoon naar de speler. volg = -1: ze schieten uit elkaar (los) */ const O_ = W.hebberig ? null : this.test, open = this.wijd ??= [0, 0]; for (const i of [0, 1]) { open[i] = mix(open[i], O_?.open[i] || 0, deel(9, dt)); if (O_) taak[i] = O_.los ? { a: O_.los[i], samen: 1 } : O_.volg === i ? { p: O_.p.clone().applyMatrix4(this.inv), beweegt: 1, glij: 13 } : { p: V?.speler ? V.speler().clone().applyMatrix4(this.inv) : kijkP, beweegt: 1 }; }
    for (const [i, o] of this.og.entries()) {
      const eigen = O_ ? null : W['oog' + this.maten[i].n]; if (eigen && !W.hebberig) { taak[i] = Array.isArray(eigen) ? { a: [eigen[0], eigen[1]] } : { p: eigen === 'kijk' ? kijkP : (typeof eigen === 'function' ? eigen() : eigen).clone().applyMatrix4(this.inv), beweegt: 1 }; } if (taak[i]) continue;
      /* uit zichzelf */ if ((o.dwT -= dt) < 0) { if (blik === 'los') { o.vrij = true; o.dw = this.dwaal(i); if (i && Math.sign(o.dw[0]) === Math.sign(A.dw[0]) && Math.abs(o.dw[0]) > .3) o.dw[0] *= -1; o.dwT = .28 + this.kans() * .55; } else if (blik === 'maf') { const ander = this.og[1 - i]; o.vrij = !o.vrij && !ander.vrij && this.kans() < .75; if (o.vrij) o.dw = this.dwaal(i, .85); o.dwT = o.vrij ? .55 + this.kans() * 1.1 : .5 + this.kans() * (praat ? 1.6 : 1.1); } else { o.vrij = false; o.dwT = .3; } }
      taak[i] = o.vrij && (blik === 'los' || blik === 'maf') ? { a: o.dw } : { p: kijkP };
    }
    const puls = W.hebberig ? 1 + .10 * Math.sin(this.t * 13) : 1; for (const [i, o] of this.og.entries()) {
      const m = this.maten[i], n = m.n, ander = this.og[1 - i], q = taak[i]; let wil = q.p ? this.oogHoek(i, q.p) : [...q.a]; if (blik !== 'strak' && !q.samen) { if ((o.trT = (o.trT || 0) - dt) < 0) { o.trT = .5 + this.kans() * 1.3; o.tr = [(this.kans() - .5) * .10, (this.kans() - .5) * .12]; } if (!q.beweegt) { wil[0] += o.tr[0]; wil[1] += o.tr[1]; } } wil = this.oogGrens(i, wil); if (this.zicht && !W.hebberig) wil = this.inZicht(i, wil); o.sinds += dt; o.wacht -= dt; o.wil = wil;
      if (o.u < 1) { o.u = Math.min(1, o.u + dt / o.T); const u = o.u, e = 1 - (1 - u) ** 3 + .10 * Math.sin(Math.PI * u) * u; for (const j of [0, 1]) o.a[j] = mix(o.van[j], o.naar[j], e); if (o.u >= 1) o.wacht = q.samen ? .02 : q.snel ? .05 : .10 + this.kans() * .08; }
      else { const fout = Math.hypot(wil[0] - o.a[0], (wil[1] - o.a[1]) * Math.cos(wil[0])); if (q.beweegt || q.samen) for (const j of [0, 1]) o.a[j] = mix(o.a[j], wil[j], deel(q.glij || 3.2, dt)); /* een bewegend ding: een beetje meeglijden, en steeds een sprongetje erachteraan */ if (fout > (q.glij ? .5 : q.beweegt ? OOG.drempel * .7 : q.samen ? .03 : OOG.drempel * .45) && o.wacht <= 0 && (q.samen || ander.sinds > .07)) this.spring(o, wil); }
      /* bol en pupil: de pupil blijft rechtop staan */ const D = draai(-o.a[0], o.a[1], 0).multiply(draai(0, m.s * OOG.kijk, 0).invert()); G.mee('Oog' + n, D); G.mee('Pupil' + n, Q()); const pk = F.pup[i] * (1 + .45 * open[i]) * puls * (1 - .12 * (o.u < 1)); G.b['Pupil' + n].o.scale.set(pk, 1, mix(1, pk, .8));
      /* oogleden: draaien om de as van zijn oogkas en schuiven een beetje met zijn blik mee. Helemaal open zakken ze weg onder de rand */ if (O_) o.dicht = Math.max(o.dicht * (1 - open[i]), O_.knijp); const g = this.oogRicht(o.a), boven = klem(mix(F.lid[i], .97, open[i]) + .08 * o.a[0], 0, 1) * (1 - o.dicht), onder = klem(mix(F.on[i], .97, open[i]) - .06 * o.a[0], 0, 1) * (1 - .92 * o.dicht) * (1 - (O_?.knijp || 0)), mee = .90 * (1 - glad(.84, .97, Math.min(boven, onder))), K = this.lidStand(i, g, mee), scheef = m.s * F.bs[i] * mee; for (const [b, v, kt] of [['Lid', boven, -1], ['Onderlid', onder, 1]]) { G.mee(b + n, as(g, kt < 0 ? scheef : scheef * .35).multiply(K).multiply(as(m.u, kt * v * OOG.lid))); G.b[b + n].o.scale.setScalar(1.004 - .31 * glad(.60, .70, v)); }
      const bh = F.bh[i] + (.007 * this.mnd.nadruk * this.mnd.w - .004 * o.dicht) + .004 * Math.max(0, o.a[0]); o.bh = bh; G.mee('Brauw' + n, as(m.a, -m.s * F.bs[i] * .55).multiply(as(m.u, F.bk[i] * .8)), m.w.clone().multiplyScalar(bh).addScaledVector(m.a, .15 * Math.abs(bh)));
    }
  }
  // de stand van zijn ooglidkegel: van zijn oogkas (0) naar zijn blik toe (1), en altijd recht overeind
  lidStand(i, g, mee) { const m = this.maten[i], d = m.a.clone().lerp(g, mee).normalize(), u = v3(0, 1, 0).cross(d); if (u.lengthSq() < .02) return Q().setFromUnitVectors(m.a, d); u.normalize(); const w = d.clone().cross(u), basis = (x, y, z) => new T.Matrix4().makeBasis(x, y, z); return Q().setFromRotationMatrix(basis(u, w, d).multiply(basis(m.u, m.w, m.a).transpose())); }
  // knipperen: meestal allebei, met een klein verschil, en soms maar een
  knipper(dt) { const M = this.mnd, W = this.wil; if ((this.knT -= dt) < 0) { this.knT = this.kans() < .18 ? .26 : (1.6 + this.kans() * 3.2) * (M.w > .4 ? .75 : 1); if (!W.hebberig && this.schrT > .8) { const q = this.kans(), a = q < .22 ? [1] : q < .44 ? [0] : [0, 1]; for (const [k, i] of a.entries()) this.og[i].kn = -(k ? .03 + this.kans() * .07 : 0); } } for (const o of this.og) { o.kn += dt; const k = o.kn; o.dicht = k < 0 ? 0 : k < .06 ? k / .06 : k < .10 ? 1 : k < .22 ? 1 - (k - .10) / .12 : 0; } this.dicht = Math.min(this.og[0].dicht, this.og[1].dicht); }

  // ---------------- mond: zijn tong doet mee met de l, n, t, d en s, en hij praat een beetje uit een mondhoek ----------------
  mondNa(V, m, c, dt) {
    const w = this.mnd.w, tl = { l: 1, n: .9, t: .9, d: .9, s: .45, z: .5, r: .55, c: .4, g: .1 }[c] || 0; this.tongS = mix(this.tongS, tl * w, deel(26, dt)); V.tong = Math.max(V.tong || 0, this.tongS); if (tl > .4 && m[3] < .3) V.kaak = Math.max(V.kaak, .16 * w * this.tongS); this.likT += dt; const k = this.likT, lk = k < .75 ? glad(0, .12, k) * (1 - glad(.45, .75, k)) * (.8 + .2 * Math.sin(k * 26)) : 0; this.likS = mix(this.likS, Math.max(lk, .55 * this.heb * (.6 + .4 * Math.sin(this.t * 7))) * (1 - w), deel(30, dt)); V.lik = Math.max((V.lik || 0) * (1 - w), this.likS); V.kaak = Math.max(V.kaak, .22 * this.likS);
    if (V.lik > .1) { V.dicht *= 1 - V.lik; V.kaak = Math.max(V.kaak, .16 * V.lik); } V.snauwL = (V.snauwL || 0) + .30 * w * m[1]; V.lachL += .16 * w; V.keel = (V.keel || 0) + .35 * this.mnd.luid * w + .10 * Math.max(0, Math.sin(this.ademF)); V.wang = (V.wang || 0) + .35 * m[3] * w * (c === 'p' || c === 'b' ? 1 : 0); V.pruil = (V.pruil || 0) * (1 - .5 * w); if (V.dicht > 0) V.dicht = Math.min(1, V.dicht); /* zijn mondhoeken gaan niet door de rand onder zijn oog */ for (const n of ['lachL', 'lachR']) if (V[n] > .7) V[n] = .7 + .25 * (1 - Math.exp(-(V[n] - .7) / .25)); for (const n of ['sipL', 'sipR']) if (V[n] > .8) V[n] = .8 + .3 * (1 - Math.exp(-(V[n] - .8) / .3));
  }

  // ---------------- armen: zijn handen gaan om de bak heen, nooit erdoor ----------------
  // van naast de bak naar erboven (en terug) gaat zijn hand eerst om de rand heen: een tussenstand, tot zijn vingertoppen vrij zijn
  armen(dt) {
    this.tafel?.voor(dt); /* achter zijn toonbank: kameleonhand.js */ const W = this.wil, A = this.o.arm, oud = { L: W.L, R: W.R };
    for (const h of this.h) {
      const n = h.n, a = A[W[n]] || A.rust, P = h.G, dl = P.d.length() || 1, ty = P.p.y + P.d.y / dl * .20, tx = P.p.x + P.d.x / dl * .20, naar = a.p[1] < .97 ? 'onder' : 'over', heup = naar === 'onder' && a.p[0] < .28; h.kant ??= P.p.y < 1 ? 'onder' : 'over'; if (naar === h.kant) continue;
      if (naar === 'over' ? Math.min(P.p.y - .085, ty) > BAK.y + .012 : heup ? P.p.z < .015 && P.p.y < 1.03 : Math.min(P.p.x, tx) > BAK.x + .022) { h.kant = naar; continue; }
      A['om' + n] = naar === 'over' && P.p.y < 1 && tx < BAK.x + .010 ? { ...a, p: [.430, .960, .010], d: [.30, .05, .95], r: [.94, .10, -.30], h: 'plat', bak: 0, raakt: 0, om: 1, snel: 1.7 } : naar === 'over' ? { ...a, p: [Math.max(a.p[0], .350), Math.max(a.p[1], 1.130), Math.min(a.p[2], .26)], d: a.d[1] > .25 ? a.d : [.10, .34, .93], r: a.d[1] > .25 ? a.r : [.90, .30, -.20], h: 'plat', bak: 0, raakt: 0, om: 1, snel: (a.snel || 1) * 1.3 } : { ...a, p: heup ? [.390, .960, -.030] : [.385, 1.075, .130], d: heup ? [-.10, -.40, .90] : [.16, .10, .98], r: [.90, .40, -.10], bak: 0, raakt: 0, om: 2, h: 'los', snel: 1.35 }; W[n] = 'om' + n;
    }
    super.armen(dt); for (const n of ['L', 'R']) if (W[n] === 'om' + n) W[n] = oud[n]; this.tafel?.na(dt);
  }
  pols(h, p, d, r) {
    const G = this.rig, a = this.o.arm[this.wil[h.n]] || ARM.rust, s = h.s, t = this.t, B = G.b.Bak; h.bk = mix(h.bk ?? 0, a.bak ? 1 : 0, .2); h.rk = mix(h.rk ?? 0, a.raakt || a.bak ? 1 : 0, .25);
    if (h.bk > .01) { const q = G.punt('Borst', G.b.Borst.p0, v3()), L = p.clone().sub(G.b.Borst.p).applyQuaternion(G.b.Borst.D.clone().invert()).add(G.b.Borst.p0); p.lerp(G.punt('Bak', L, q), h.bk); }
    if (a.wrijf) { const q = Math.sin(t * 15) * .022; p.addScaledVector(d, q * s); p.y += .006 * Math.sin(t * 15); } if (a.geld) p.y += .006 * Math.sin(t * 9); if (a.handen && this.schudT !== undefined && (this.schudT += this.dtNu) < 1.05) p.y += Math.sin(this.schudT * PI2 * 2.9) * .045 * (1 - glad(.7, 1.05, this.schudT));
    if (a.h === 'greep' && this.in[h.n]) { p.y += .012 * Math.sin(t * 3.1); r.applyQuaternion(as(v3(0, 1, 0), .22 * Math.sin(t * 2.2))); d.applyQuaternion(as(v3(0, 1, 0), .22 * Math.sin(t * 2.2))); }
    if (this.x.ren > .01) p.addScaledVector(v3(s, 0, 0).applyQuaternion(G.b.Borst.D), .035 * this.x.ren * (1 - h.rk));
    /* de bak: een doos om omheen te gaan */ const L = p.clone().sub(B.p).applyQuaternion(B.D.clone().invert()).add(B.p0), m = .058 * (1 - h.rk), x = Math.abs(L.x), buiten = Math.max(x - BAK.x - m, BAK.z0 - m - L.z, L.z - BAK.z1 - m, L.y - BAK.y - m); if (buiten < 0 && L.y > .70 && h.rk < .95) { const zij = BAK.x + m - x, op = BAK.y + m - L.y; if (a.om ? a.om === 2 : op < zij * 1.4 || a.p[1] > 1.02 && op < .16) L.y += op; else L.x += Math.sign(L.x || s) * zij; p.copy(L.sub(B.p0).applyQuaternion(B.D).add(B.p)); }
  }
  vingers(h, a, dt) {
    const t = this.t, H = this.o.hand; if (a.h === 'trommel') { const k = i => { const u = (t * 2.6 + i * .16 + (h.s > 0 ? 0 : .37)) % 1; return u < .5 ? .10 + .55 * Math.sin(u * PI2) : .10; }; H.trommel = [.1, [-.05, k(2)], [-.02, k(1)], [.02, k(0)]].map(q => q); } else if (a.h === 'geld') { const q = Math.sin(t * 13); H.geld = [.66 + .10 * q, [.62 - .10 * q, .46], [.62 - .06 * q, .48], [.80, .8]]; } super.vingers(h, a, dt);
  }
  // een punt dat aan zijn hand vastzit: [naar zijn duim, langs zijn vingers, uit de rug van zijn hand]
  handPunt(n, q, bot = 'Hand' + n) { const h = this.h[n === 'L' ? 0 : 1], b = this.rig.b['Hand' + n], x = h.s > 0 ? h.y0.clone().cross(h.z0) : h.z0.clone().cross(h.y0); return this.rig.punt(bot, b.p0.clone().addScaledVector(x, q[0]).addScaledVector(h.y0, q[1]).addScaledVector(h.z0, q[2]), v3()); }
  knijpPunt(n) { return this.handPunt(n, DUIMTOP, 'Duim2' + n).lerp(this.handPunt(n, VINGERTOP, 'V1b' + n), .5); }
  boutPlek() { return this.knijpPunt('R').applyMatrix4(this.w.matrixWorld); }
  palmPlek() { return this.handPunt('L', [0, .085, -.05]).applyMatrix4(this.w.matrixWorld); }

  // ---------------- wat er achteraan komt: spullen, boutje en munten, pet, oren en zijn staart ----------------
  extra(dt) {
    const G = this.rig, W = this.wil, X = this.x, t = this.t, gz = GEZ[W.gez] || GEZ.rust, M = this.mnd; this.dtNu = dt; this.leunt = mix(this.leunt || 0, W.L === 'leun' || W.R === 'leun' ? 1 : 0, deel(7, dt)); while (this.acts.length && this.acts[0].t <= t) this.acts.shift().f(this);
    /* zijn spullen: elk ding wiebelt op zijn eigen bodem en wipt op bij een schok */ const bq = this.bakveer[0], sx = klem(bq.vx, -3, 3), sz = klem(bq.vz, -3, 3), nu = Math.max(1, Math.ceil(dt / .009)), dd = dt / nu;
    for (const d of this.dingen) {
      const k = 210 + 23 * (d.i % 5), dm = 5.5 + d.i % 3; for (let i = 0; i < nu; i++) { d.vx += (-k * d.x - dm * d.vx - sx * 5) * dd; d.vz += (-k * d.z - dm * d.vz - sz * 5) * dd; d.x = klem(d.x + d.vx * dd, -.20, .20); d.z = klem(d.z + d.vz * dd, -.20, .20); if (d.y > 0 || d.vy > 0) { d.vy -= 7 * dd; d.y += d.vy * dd; if (d.y <= 0) { d.y = 0; d.vy = d.vy < -.12 ? -d.vy * .32 : 0; } } }
      const b = G.mee(d.n, draai(d.x, 0, d.z), v3(0, d.y, 0)); d.u = klem(d.u + (d.hand ? 1 : -1) * dt / .10, 0, 1); if (d.u > 0) { const n = d.hand || d.was; d.was = n; const g = this.handPunt(n, GREEP), dun = d.naam === 'cel' || d.naam === 'cellen' || d.naam === 'moer', hg = dun ? .035 : d.naam === 'fles' ? .070 : d.naam === 'doos' || d.naam === 'pot' || d.naam === 'karaf' ? .065 : .035, U = G.b.Borst.D.clone().multiply(draai(.10 + .06 * Math.sin(t * 2.3), (n === 'L' ? .3 : -.3) + .22 * Math.sin(t * 2.2), (n === 'L' ? -.10 : .10))), p = g.sub(v3(0, hg, 0).applyQuaternion(U)), u = d.u * d.u * (3 - 2 * d.u); G.zet(d.n, b.D.clone().slerp(U, u), b.p.clone().lerp(p, u)); }
    }
    /* het boutje tussen duim en wijsvinger, en de munten */ this.boutU = klem(this.boutU + (this.boutAan ? 1 : -1) * dt / .12, 0, 1); this.boutH = (this.boutH || 0) + (this.boutDraai ? Math.sin(Math.PI * klem(this.boutDraai, 0, 1)) * 9 : 0) * dt; if (this.boutDraai && (this.boutDraai -= dt / .8) <= 0) this.boutDraai = 0; const zetK = (n, p, D, k) => { G.zet(n, D, p); G.b[n].o.scale.setScalar(Math.max(k, 1e-4)); }, HR = G.b.HandR.D;
    zetK('Bout', this.boutU ? this.knijpPunt('R') : G.b.Borst.p, HR.clone().multiply(as(this.h[1].y0, this.boutH)).multiply(as(v3(1, 0, 0), .5)), this.boutU * 1.45); const q = this.mun; for (let i = 0; i < 5; i++) { const n = 'Munt' + (i + 1), ligt = i < q.stapel, vast = i === q.hand; if (vast) zetK(n, this.knijpPunt('R'), HR.clone().multiply(as(v3(0, 0, 1), 1.2)), 1); else if (ligt) zetK(n, this.handPunt('L', [.004 * Math.sin(i * 2.1), .088 + .003 * Math.cos(i * 1.7), -.036 - .0056 * i]), G.b.HandL.D.clone().multiply(Q().setFromUnitVectors(v3(0, 1, 0), this.h[0].z0)), 1); else zetK(n, G.b.Borst.p, Q(), 0); }
    /* pet: wipt op als zijn wenkbrauwen omhoog gaan en als hij schrikt, en komt iets later terug */ const op = Math.max(this.og[0].bh, this.og[1].bh, 0) * .9 + Math.max(0, this.pop.y) * .5 + (this.schrT < .6 ? .05 * Math.sin(Math.PI * this.schrT / .6) : 0); this.petY = this.petY ?? 0; this.petV = (this.petV || 0) + ((op - this.petY) * 420 - (this.petV || 0) * 20) * dt; this.petY = klem(this.petY + this.petV * dt, -.002, .042); G.mee('Pet', draai(-this.petY * 1.6 + .02 * Math.sin(t * .7), 0, .5 * (this.og[0].bh - this.og[1].bh)), v3(0, this.petY, 0));
    /* oren */ for (const [i, m] of this.maten.entries()) { const w = Array.isArray(gz.oor) ? gz.oor[i] : gz.oor || 0, o = this.og[i]; o.oor = mix(o.oor || 0, w, deel(10, dt)); if ((o.oT = (o.oT ?? 2) - dt) < 0) { o.oT = 1.5 + this.kans() * 4; o.oU = 0; } o.oU = (o.oU ?? 9) + dt; const tik = o.oU < .3 ? Math.sin(o.oU / .3 * PI2) * .28 : 0; G.mee('Oor' + m.n, draai(.42 * o.oor + tik, -m.s * (.10 + .22 * o.oor), 0)); }
    this.staartStap(dt, gz);
  }
  // staart: de krul loopt van voren naar achteren door de ketting, met een golf eroverheen. Strak bij schrik, los bij een leugen
  staartStap(dt, gz) {
    const G = this.rig, X = this.x, t = this.t, l = X.loop, w = this.mnd.w, wil = this.wil.staart ?? gz.staart ?? 1, dy = kort(this.yaw - this.yawOud) / dt; this.yawOud = this.yaw; this.draaiV = mix(this.draaiV, klem(dy, -5, 5), deel(8, dt)); const lig = gz.blik === 'los' && wil < .5 ? 1 : 0;
    for (const [i, q] of this.st.entries()) {
      const ver = glad(4.5, 8, i), snel = wil > 1.3 ? 15 : 5.5, voor = i ? this.st[i - 1].c : wil; q.c = mix(q.c, i < 5 ? wil : mix(wil, voor, .55), deel(snel * mix(1, .62, i / NST), dt)); /* hoe verder, hoe later */ const golf = Math.sin(t * (1.5 + .9 * w + 1.2 * lig) - i * .55) * (.030 + .028 * w + .05 * lig) * mix(.4, 1.5, i / NST), pit = Math.sin(t * 1.13 - i * .42 + 1) * (.018 + .02 * w), krul = q.h * ((q.c - 1) * ver) + pit * (i > 1 ? 1 : 0);
      const zij = golf + (i < 5 ? (-.045 * l + .05 * X.zij / .03 * l + -.055 * this.draaiV * (this.draaiV > 0 ? .4 : 1) /* anders zwiept hij in zijn jas */) : -.03 * this.draaiV) + (i > 0 && i < 5 ? -.14 * (1 - l) : i > 4 && i < 11 ? .12 : 0) + (i > 7 ? -.035 * Math.max(0, q.c - 1.05) * 2 : 0), k = 95 - 4 * i; q.vy += (k * (zij - q.y) - 9 * q.vy) * dt; q.y = klem(q.y + q.vy * dt, -.5, .5); const op = i === 0 ? .38 * l - .25 * X.zak : i < 5 ? .03 * X.ren : 0; /* bij het lopen tilt hij hem op, anders slaat hij tegen zijn voeten */
      G.mee('Staart' + (i + 1), draai(op, q.y, 0).multiply(as(q.n, krul)));
    }
  }
}

// ---------------- zinnen: voorbeelden, de eigenaar bepaalt later wat hij echt zegt ----------------
export const KEUR = { t: 'Rust. Dents. Sadness. Two credits, and I am robbing myself.', g: [['Rust', { gez: 'vies', R: 'houd', kop: [.04, -.12, -.06], oogR: null }], ['Dents', { kop: [.04, .10, .06] }], ['Sadness', { gez: 'sip', L: 'borst' }], ['Two', { gez: 'strak', L: 'wijsop', kop: [-.04, 0, 0], oogL: null }], ['robbing', { gez: 'beledigd', L: 'borst', kop: [-.12, .10, .10] }], ['', { gez: 'sluw', L: 'bak', kop: [0, 0, 0], nek: 0 }]] };
export const ZINNEN = {
  vlei: { t: 'My friend! That cape, those shoulders. Finally, a customer with taste.', g: [['My', { gez: 'verkoop', L: 'aanbied', R: 'aanbied', kop: [-.06, 0, .10], lijf: [-.06, 0, 0] }], ['That cape', { gez: 'verbaasd', L: 'bak', R: 'wijs', kop: [.04, .06, -.08], lijf: [.12, 0, 0] }], ['those', { gez: 'verkoop', L: 'wijs', R: 'wijs', kop: [.02, -.06, .10] }], ['Finally', { gez: 'trots', L: 'borst', R: 'bak', lijf: [-.04, 0, 0], kop: [-.10, 0, 0] }], ['taste', { gez: 'sluw', L: 'wrijf', R: 'wrijf', kop: [.08, .05, .08], lijf: [.10, 0, 0] }]], na: { gez: 'rust', L: 'bak', R: 'bak', kop: [0, 0, 0], lijf: [0, 0, 0] } },
  prijs: { t: 'This beauty? Forty credits. For you, my best friend... fifty.', g: [['This', { gez: 'verkoop', L: 'bak', kop: [.05, -.06, 0], actie: 'pak:fles' }], ['Forty', { gez: 'strak', L: 'wijsop', kop: [-.04, 0, 0] }], ['For', { gez: 'geheim', L: 'borst', lijf: [.10, 0, 0], kop: [.06, .04, .08] }], ['...', { gez: 'denk', L: 'geld', kop: [-.04, .12, .06] }], ['fifty', { gez: 'verkoop', kop: [0, 0, -.06], lijf: [.06, 0, 0] }], ['', { actie: 'leg' }]], na: { gez: 'rust', L: 'bak', kop: [0, 0, 0], lijf: [0, 0, 0] } },
  beledigd: { t: 'Stolen? Stolen! I am hurt. It was lost, very close to its owner.', g: [['Stolen?', { gez: 'verbaasd', L: 'schrik', R: 'schrik', kop: [-.10, 0, 0], lijf: [-.10, 0, 0], nek: -.5 }], ['Stolen!', { gez: 'beledigd', L: 'borst', R: 'heup', kop: [-.16, .14, .08], nek: 0 }], ['hurt', { gez: 'sip', kop: [.12, -.08, -.12] }], ['It was', { gez: 'denk', L: 'bak', R: 'aanbied', kop: [0, 0, .06], lijf: [0, 0, 0] }], ['very', { gez: 'sluw', L: 'geld', kop: [.05, .06, .10], lijf: [.10, 0, 0] }]], na: { gez: 'rust', L: 'bak', R: 'bak', kop: [0, 0, 0], lijf: [0, 0, 0] } },
  lieg: { t: 'That crate? Never seen it before. Both my eyes agree.', g: [['That', { gez: 'verbaasd', L: 'bak', R: 'bak', kop: [-.04, .10, 0] }], ['Never', { gez: 'liegen', L: 'schouders', R: 'schouders', schouder: 1, kop: [-.06, 0, .12] }], ['before', { schouder: 0, kop: [0, -.08, -.08] }], ['Both', { L: 'bak', R: 'wijsop', kop: [-.02, 0, .04] }], ['agree', { R: 'borst', kop: [.04, 0, -.08] }], ['', { actie: 'lik' }]], na: { gez: 'liegen', L: 'trommel', R: 'trommel', kop: [0, 0, 0] } },
  schrik: { t: 'Spider! Behind you! ...No. That is your shadow. Never do that again.', g: [['Spider', { gez: 'schrik', L: 'schrik', R: 'schrik', lijf: [-.20, 0, 0], kop: [-.08, 0, 0], actie: 'schrik' }], ['Behind', { R: 'wijs', nek: -.4 }], ['...', { gez: 'bang', R: 'stop', L: 'stop', lijf: [.02, 0, 0], kop: [.04, .12, .06], nek: .6 }], ['That is', { gez: 'zucht', L: 'borst', R: 'bak', actie: 'zucht', nek: 0, lijf: [0, 0, 0], kop: [0, 0, 0] }], ['Never', { gez: 'beledigd', L: 'bak', R: 'wijsop', kop: [-.08, 0, .06] }]], na: { gez: 'rust', R: 'bak', kop: [0, 0, 0] } },
  fluister: { t: 'Psst. Closer. Something fell from the sky. Right on my tomatoes.', g: [['Psst', { gez: 'geheim', R: 'fluister', L: 'bak', lijf: [.20, 0, 0], kop: [.06, .06, .12], nek: .5 }], ['Closer', { kop: [.10, -.04, .04] }], ['Something', { gez: 'verbaasd', L: 'wijsop', oogL: [1.0, .5], kop: [-.10, .06, .06] }], ['Right', { gez: 'sip', oogL: null, L: 'bak', kop: [.10, 0, -.10] }], ['tomatoes', { gez: 'sip', R: 'borst', nek: 0 }]], na: { gez: 'rust', L: 'bak', R: 'bak', lijf: [0, 0, 0], kop: [0, 0, 0], nek: 0 } },
  tuin: { t: 'Now my garden has legs. Eight each. Clear them out, and we talk business.', g: [['Now', { gez: 'sip', L: 'schouders', R: 'schouders', schouder: .7, kop: [.04, 0, .08] }], ['legs', { gez: 'bang', L: 'spin', R: 'spin', schouder: 0, kop: [0, 0, 0] }], ['Eight', { gez: 'vies', kop: [.02, .12, -.08] }], ['Clear', { gez: 'boos', L: 'bak', R: 'wijs', lijf: [.10, 0, 0], kop: [.04, 0, 0] }], ['we talk', { gez: 'sluw', R: 'geld', kop: [0, .04, .10] }]], na: { gez: 'verkoop', R: 'bak', kop: [0, 0, 0], lijf: [0, 0, 0] } },
  opkoop: { t: 'Bolts? Scrap? Fuel cells? Junk. Worthless junk. I will take all of it.', g: [['Bolts', { gez: 'vies', L: 'bak', R: 'aanbied', kop: [.08, .08, -.06] }], ['Scrap', { kop: [.08, -.08, .06] }], ['Fuel', { gez: 'hebberig', hebberig: 1, R: 'stop', lijf: [.10, 0, 0] }], ['Junk', { gez: 'strak', hebberig: 0, R: 'bak', lijf: [-.06, 0, 0], kop: [-.10, .10, 0] }], ['Worth', { gez: 'beledigd', kop: [-.12, -.10, .06], R: 'schouders' }], ['I will', { gez: 'hebberig', hebberig: 1, L: 'wrijf', R: 'wrijf', kop: [.04, 0, 0], lijf: [.14, 0, 0] }]], na: { gez: 'sluw', hebberig: 0, L: 'bak', R: 'bak', kop: [0, 0, 0], lijf: [0, 0, 0] } },
  duur: { t: 'One eyepatch. Nine million credits. At that price, I lose money.', g: [['One', { gez: 'strak', R: 'bak', kop: [0, 0, 0], actie: 'pak:doos' }], ['Nine', { gez: 'strak', R: 'wijsop' }], ['credits', { R: 'bak' }], ['At that', { gez: 'strak', R: 'borst', kop: [.02, 0, .05] }], ['', { actie: 'leg' }]], na: { gez: 'strak', L: 'bak', R: 'bak', kop: [0, 0, 0] } }
};
/* zijn vingers lopen als een spin */ ARM.spin = { p: [.245, 1.170, .330], d: [-.10, -.30, .95], r: [.05, .95, .30], h: 'trommel', e: UIT };
export const PROEF = { bestand: 'kameleon.json', maak: (S, bron) => new Kameleon(S, bron), zinnen: Object.values(ZINNEN), ogen: (f, K) => K.kling.visible ? f.volg(() => K.kling.position, () => K.speler.position.clone().setY(1.5)) : f.volg(null) };
