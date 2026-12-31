// Sledge: de hamerhaai, de uitsmijter van de mobsters. Bruut, sterk en dom, en trots op slechte plannen. Gemaakt in Blender (blender/hamerhaai.py). De basis (stappen, mond, zinnen) staat in persoon.js.
// Hier wat alleen hij heeft: zijn gewicht (romp), twee ogen aan de zijkant die los van elkaar kijken (ogen), je met een oog keuren (doe({ keur: 'L' })), zijn vuisten en alles wat elkaar echt raakt (armen, vingers), iemand vastpakken (grijp), en wat naveert.
// Iemand bij zijn keel pakken: grijp(() => plek in de wereld, kracht 0 tot 1, dikte van de hals), elk beeld aanroepen mag, grijp(null) laat los. handpunt() = waar de hals in zijn vuist zit: hang daar het slachtoffer aan. baas() = zijn houding als nieuwe baas.
// Extra bij doe({...}): keur 'L' of 'R' (dat oog vlak bij je, null = gewoon), oogL en oogR (elk een eigen doel), pats: true (zijn bretel knalt terug), hijg 0 tot 1 (buiten adem), schraap 0 tot 1 (met zijn voet over de grond, als een stier), baas 0 tot 1 (borst vooruit, wijder schommelen).
import * as T from 'three';
import { Persoon, Q, draai, glad, klem, knie, kort, mix, v3 } from './persoon.js';
const GREEP = { y: .205, z: .092 }; /* het midden van wat hij vastheeft, vanaf zijn pols: zo ver langs zijn vingers, en zo ver onder zijn palm (plus de dikte) */
const PI2 = Math.PI * 2, deel = (k, dt) => 1 - Math.exp(-k * dt), _x = v3(1, 0, 0), _y = v3(0, 1, 0), _z = v3(0, 0, 1);
const OOGH = .803; /* zoveel (46 graden) staan zijn ogen naar buiten */

// ---- gezichten. lid = hoe ver zijn bovenste ooglid open staat, on = het onderste, bh = de rand boven zijn oog omhoog, bs = schuin (+ is kwaad), bk = naar voren, pup = zijn pupil, suf = zijn ogen zakken elk een andere kant op en hij knippert ongelijk. Twee getallen: links en rechts ----
const GEZ = {
  rust: { lid: .74, on: .66, bs: .06, sipL: .22, sipR: .12 },
  leeg: { lid: [.56, .44], on: .62, bh: [.004, -.004], bs: -.10, pup: 1.18, kaak: .30, sipL: .30, sipR: .30, tuit: .12, suf: 1 },
  denkt: { lid: [.40, .62], on: [.40, .50], bh: [-.012, .010], bs: [.34, -.16], kaak: .14, tuit: .30, sipL: .10, sipR: .55, snauwL: .15, suf: .7 },
  kwartje: { lid: 1.05, on: .85, bh: .013, bs: -.22, pup: .72, kaak: .34, tuit: .25 },
  trots: { lid: [.50, .54], on: .44, bh: .012, bs: -.10, lachL: .85, lachR: .70, breed: .35, dicht: .5, wang: .15 },
  grijns: { lid: .46, on: .30, bh: [.008, -.004], bs: [.04, .16], lachL: 1.0, lachR: .85, breed: .8, snauwL: .55, snauwR: .55, wang: .1 },
  lach: { lid: .20, on: .16, bh: .014, bs: -.14, lachL: 1.05, lachR: 1.05, breed: .7, kaak: .55, snauwL: .35, snauwR: .35, wang: .25 },
  bot: { lid: .40, on: .40, bh: -.010, bs: .24, sipL: .55, sipR: .55, dicht: .6, neus: .3 },
  dreigt: { lid: .44, on: .30, bh: -.016, bs: .40, pup: .82, sipL: .30, sipR: .30, snauwL: .35, snauwR: .75, neus: .7, breed: .15 },
  woest: { lid: .92, on: .60, bh: -.012, bs: .56, bk: .10, pup: .55, snauwL: 1.15, snauwR: 1.15, neus: 1.2, sipL: .55, sipR: .55, breed: .55, kaak: .30 },
  schrik: { lid: 1.12, on: .92, bh: .015, bs: -.30, pup: .55, kaak: .30, breed: .4, sipL: .5, sipR: .5 },
  sip: { lid: .38, on: .50, bh: .012, bs: -.42, sipL: 1.05, sipR: 1.05, dicht: .4 },
  vies: { lid: [.28, .42], on: [.22, .34], bh: [-.014, .004], bs: [.30, .06], snauwL: .95, snauwR: .15, neus: 1, sipL: .1, sipR: .75 },
  tevreden: { lid: [.66, .60], on: .44, bh: .008, bs: -.12, pup: 1.25, lachL: .55, lachR: .50, breed: .2, kaak: .06, suf: .35 },
  greep: { lid: [.80, .66], on: [.60, .66], bh: .010, bs: -.16, pup: [1.0, 1.3], lachL: .72, lachR: .50, breed: .35, kaak: .16, tuit: 0, wang: .1, suf: .25 },
  /* 30 december 2026: pas in een scène als de eigenaar ze op een plaatje heeft goedgekeurd */
  teder: { lid: .40, on: .42, bh: .014, bs: -.36, pup: 1.45, lachL: .55, lachR: .48, breed: .1, dicht: .5, suf: .3 },
  betrapt: { lid: [1.02, .86], on: .80, bh: [.016, .010], bs: -.24, pup: .58, breed: .95, snauwL: .35, snauwR: .35, sipL: .25, sipR: .25 },
  gekwetst: { lid: .46, on: .60, bh: .016, bs: -.54, pup: 1.25, sipL: .80, sipR: .80, tuit: .30, dicht: .5 }
};
// ---- vingers: [duim [naar zijn palm, krom, top, opzij uitgestoken], wijsvinger, middelvinger, pink]. 0 = gestrekt, 1 = vuist, twee getallen = elk kootje apart ----
const HAND = {
  los: [[.10, .20, .25], [.42, .52], [.48, .58], [.52, .62]], vuist: [[.90, .55, .85], [1, 1], [1, 1], [1, 1]], open: [[-.10, 0, .05], .06, .08, .10], plat: [[.05, .10, .10], .02, .02, .03], wijs: [[.80, .55, .80], [.02, .04], [.98, 1], [1, 1]],
  duim: [[-.20, -.35, -.30, 1.15], [1, 1], [1, 1], [1, 1]], pak: [[.30, .15, .35], [.55, .55], [.58, .58], [.60, .60]], haak: [[.05, .05, .15], [.45, .75], [.50, .80], [.55, .82]], krab: [[.15, .20, .30], [.30, .62], [.34, .66], [.36, .66]], rust: [[.05, .10, .20], [.22, .30], [.24, .34], [.28, .38]], sigaar: [[.30, .35, .55], [.42, .22], [.34, .20], [.95, .9]], twee: [[.90, .55, .85], [.02, .04], [.04, .05], [1, 1]]
};
const stoot = (t, bij, lang) => t < bij || t > bij + lang ? 0 : Math.sin(Math.PI * Math.sqrt((t - bij) / lang)); /* een vlugge tik die langzaam weer weg is */
const kraakU = t => .5 * glad(.45, .85, t) * (1 - glad(1.9, 2.4, t)) + .5 * stoot(t, .92, .28) + .6 * stoot(t, 1.40, .34); /* twee keer een ruk: krak, krak */
const BUITEN = v3(.10, .98, .10); /* zo houdt hij zijn hand rechtop langs zijn kop, als hij erlangs moet */
const klapU = t => glad(0, .26, t) * (1 - glad(.34, .46, t)) + .30 * glad(.80, 1.10, t) * (1 - glad(1.18, 1.30, t)); /* uithalen, slaan, en nog een zachte erachteraan */
// ---- armen: p = pols (zoals bij zijn linkerarm, vast aan zijn borst, of aan: 'Kop'), d = waar zijn vingers heen wijzen, r = de rug van zijn hand, h = vingers, e = waar zijn elleboog heen wil, voor = schouder naar voren, op = schouder omhoog, f(t) = een vaste beweging erbovenop. Met L en R apart is het een stand voor twee handen samen ----
const ARM = {
  hang: { p: [.87, 1.12, -.02], d: [.02, -1, .06], r: [.98, .04, -.14], h: 'los', hang: 1, e: [.9, -.1, -.6] },
  vuisten: { p: [.93, 1.20, .10], d: [.02, -.97, .22], r: [.96, .06, -.10], h: 'vuist', hang: .6, e: [.9, -.1, -.5], voor: .10 },
  ren: { p: [.74, 1.44, .34], d: [-.12, .05, .99], r: [.92, .35, .10], h: 'vuist', hang: 1.5, e: [.7, -.4, -.8] },
  over: { L: { p: [.02, 1.80, .63], d: [-.97, .22, -.10], r: [.05, .42, .90], h: 'rust', e: [.75, -.55, .35], voor: .5, op: .05 }, R: { p: [.04, 1.56, .54], d: [-.97, -.20, -.14], r: [.02, -.15, .98], h: 'rust', e: [.75, -.55, .30], voor: .45, op: .05 } },
  kraak: { L: { p: [.26, 1.60, .60], d: [-.97, .05, .22], r: [.10, .82, .56], h: 'vuist', e: [.85, -.5, -.1], voor: .3, f: t => { const u = kraakU(t); return [.05 * u, .02 * u, .01 * u]; } }, R: { p: [.30, 1.70, .66], d: [-.92, .22, .30], r: [.20, .60, .77], h: 'pak', e: [.85, -.45, -.1], voor: .3, f: t => { const u = kraakU(t); return [-.05 * u, .02 * u, .01 * u]; }, fk: t => .10 * kraakU(t) } },
  klap: { L: { p: [.12, 1.56, .52], d: [-.12, .50, .86], r: [.98, .08, .10], h: 'open', e: [.8, -.6, -.1], voor: .3, f: t => { const u = stoot(t, .46, .22) + .4 * stoot(t, 1.30, .18); return [.05 * u, -.02 * u, 0]; }, fk: t => .35 * glad(.46, .56, t) }, R: { p: [.36, 1.64, .62], d: [-.99, .05, .10], r: [.05, .80, .60], h: 'vuist', e: [.9, -.35, -.1], voor: .3, f: t => { const u = klapU(t); return [.34 * u, .06 * u, -.10 * u]; } } },
  bretels: { p: [.46, 1.66, .50], d: [-.80, .52, .10], r: [.12, .02, .99], h: 'haak', e: [.9, -.45, -.25], voor: .12 },
  stop: { p: [.34, 1.74, .82], d: [.04, .97, .20], r: [.02, .20, -.98], h: 'plat', e: [.6, -.75, -.1], voor: .3 },
  deur: { p: [.74, 1.86, .42], d: [-.92, .38, -.04], r: [.15, .46, .87], h: 'duim', e: [.9, -.7, -.2], voor: .1, op: .1, f: t => { const u = stoot(t, .45, .30) + stoot(t, .95, .22); return [.03 * u, .05 * u, -.07 * u]; } },
  /* boog = zo hoog is hij boven zijn brede kop: pas daarboven gaat zijn hand naar binnen, en hij gaat er ook weer over de buitenkant af */ /* zijn schouder blijft laag (op) en zijn elleboog gaat achterlangs: met een hoge schouder ging zijn bovenarm dwars door het oog aan die kant (de eigenaar, 31 december 2026). Zijn kop hoort erbij een beetje weg te kantelen (kop: derde getal onder nul) */ krab: { boog: 2.90, p: [.44, 2.965, -.20], d: [-.82, -.30, .50], r: [-.20, .93, .24], h: 'krab', aan: 'Kop', e: [1, -.05, -1.15], op: -.16, f: t => { const u = Math.sin(t * 21) * glad(.35, .5, t) * (.5 + .5 * glad(-.3, .3, Math.sin(t * 2.6))); return [.026 * u, .004 * u, .012 * u]; }, fk: t => .12 * Math.sin(t * 21 + 1) * glad(.35, .5, t) * (.5 + .5 * glad(-.3, .3, Math.sin(t * 2.6))) },
  wijs: { p: [.36, 1.80, .80], d: [-.12, .02, .99], r: [.30, .95, .02], h: 'wijs', e: [.7, -.6, -.2], voor: .35 },
  schouders: { p: [.86, 1.52, .36], d: [.62, .12, .78], r: [.10, -.96, .20], h: 'open', e: [.5, -.6, -.7], op: .42 },
  borst: { p: [.42, 1.70, .56], d: [-.86, .48, -.05], r: [.10, .10, .99], h: 'vuist', e: [.9, -.4, -.1], voor: .3 },
  hoog: { p: [.66, 2.28, .44], d: [-.05, .97, .20], r: [.62, -.20, -.70], h: 'vuist', e: [.8, -.5, -.2], op: .3, voor: .2 },
  kin: { p: [.32, 1.98, .50], d: [-.46, .84, .24], r: [.40, -.10, .90], h: 'pak', e: [.6, -.8, .1], voor: .35, aan: 'Kop' },
  heup: { p: [.66, 1.40, .16], d: [-.55, -.60, .56], r: [.45, .40, .80], h: 'vuist', e: [1, -.1, -.35] },
  laag: { p: [.52, 1.34, .66], d: [.02, .10, .99], r: [.05, .99, -.10], h: 'plat', e: [.8, -.4, -.5], voor: .15 },
  buik: { p: [.42, 1.50, .52], d: [-.97, .10, -.05], r: [.10, .15, .98], h: 'rust', e: [.9, -.3, -.2], voor: .2 },
  sigaar: { p: [.74, 1.62, .52], d: [-.30, .82, .48], r: [.62, -.10, .78], h: 'sigaar', e: [.95, -.5, -.1], voor: .22, f: t => [.012 * Math.sin(t * 1.7), .018 * Math.sin(t * 1.1), 0] },
  twee: { p: [.47, 1.62, .60], d: [.02, .97, .22], r: [-.35, .22, -.90], h: 'twee', e: [.7, -.7, -.1], voor: .25 },
  keten: { p: [.36, 1.72, .60], d: [-.80, .58, -.14], r: [.20, .06, .98], h: 'pak', e: [.9, -.45, -.1], voor: .25 },
  duimweg: { p: [.62, 1.66, .52], d: [-.55, .20, .80], r: [.50, .82, .15], h: 'duim', e: [.8, -.6, -.3], voor: .1 },
  tel: { p: [.44, 1.66, .60], d: [.02, .97, .22], r: [-.35, .22, -.90], h: 'wijs', e: [.7, -.7, -.1], voor: .25 }
};
const GANG = { x: .43, xloop: .29, hoog: .13, bal: .25, hiel: .16, uit: .36, T: 1.34, Tkort: .95, kort: .15, zwaai: .37, lift: .075, zak: .035, hup: .030, wieg: .060, heup: .15, rol: .06, leun: .07, arm: .23, ren: 2.2, renT: .60, renzwaai: .60, renleun: .36, renhup: .05, renlift: .20, buig: [.30, 0, 1] };

// een veer met gewicht: x volgt doel, met om = hoe snel en ze = hoe gedempt
class Veer { constructor(om, ze, x = 0) { this.om = om; this.ze = ze; this.x = x; this.v = 0; } stap(doel, dt) { const n = Math.ceil(dt / .009), d = dt / n; for (let i = 0; i < n; i++) { this.v += ((doel - this.x) * this.om * this.om - 2 * this.ze * this.om * this.v) * d; this.x += this.v * d; } return this.x; } }

export class Hamerhaai extends Persoon {
  constructor(S, bron) {
    super(S, bron, { wie: 'hamerhaai', loop: 1.1, gez: GEZ, arm: { hang: ARM.hang }, hand: HAND, gang: GANG, mond: { kaak: 1.05, breed: .8, tuit: 1 }, adem: { T: 3.8, op: .008, borst: .02 }, stof: { oog: { roughness: .22, licht: .22 }, goud: { roughness: .34 }, kop: { roughness: .62 } }, veren: [] }); this.o.arm = ARM;
  }
  maak() {
    const V = (om, ze, x) => new Veer(om, ze, x); this.vs = { vaart: V(4.2, .48), hoog: V(11, .42), gew: V(2.6, .8), nx: V(8, .82), ny: V(6.4, .84), nz: V(6.5, .7), keur: V(4.6, .85), borst: V(6, .7), schL: V(8, .45), schR: V(8, .45), armL: V(5, .7), armR: V(5, .7) };
    this.stil = { adem: 0, hijg: 0, gew: 1, gewT: 2, aanloop: 0, tong: 0, tand: 0, suf: 0, sufX: [0, 0, 0, 0], sufT: 0, pats: 9 }; this.vol = {}; for (const h of this.h) h.tp = 9; this.greep = null;
    for (const n of ['L', 'R']) { this.vol['Bret' + n] = { x: V(26, .22), z: V(26, .22) }; this.vol['Mouw' + n] = { x: V(17, .28), z: V(17, .28), oud: null, vel: v3() }; } this.vol.Ketting = { x: V(8, .20), z: V(7, .16) }; this.vol.Hanger = { x: V(12, .14), z: V(11, .12) };
  }

  // ---- wat de scene zegt ----
  doe(g) { const { pats, ...r } = g; if (pats) this.stil.pats = 0; for (const h of this.h) if (r[h.n] && r[h.n] !== this.wil[h.n]) h.tp = 0; return super.doe(r); }
  kalm() { return super.kalm().doe({ keur: null, hijg: 0, schraap: 0, baas: 0 }); }
  // de nieuwe baas: net te veel borst en kin, en een sigaar tussen zijn vingers die er niet is. Dat heeft hij van Don
  baas() { return this.doe({ gez: 'trots', L: 'bretels', R: 'sigaar', lijf: [-.20, 0, .10], kop: [-.24, .06, .05], schouder: .15, baas: 1, keur: null }); }

  // ---- iemand vastpakken met zijn rechterhand ----
  grijp(punt, kracht = 0, straal = .09) { if (!punt) { if (this.greep) this.greep.los = true; return this; } const g = this.greep ??= { s: 0, u: 0, c: 0, k: 0, m: v3() }; g.los = false; g.punt = typeof punt === 'function' ? punt : () => punt; g.kracht = klem(kracht, 0, 1); g.r = straal; return this; }
  handpunt(uit = v3()) { const G = this.rig, h = this.h[1], b = G.b.HandR; return G.punt('HandR', b.p0.clone().addScaledVector(h.y0, GREEP.y).addScaledVector(h.z0, -GREEP.z - (this.greep?.r ?? .09)), uit).applyMatrix4(this.w.matrixWorld); }
  greepStap(dt) {
    const g = this.greep; if (!g) return 0; g.s = klem(g.s + (g.los ? g.c > .3 ? 0 : -dt / .75 : dt / .80), 0, 1); g.u = glad(0, 1, g.s); g.c = klem(g.c + (g.los ? -dt / .22 : g.s > .90 ? dt / .26 : 0), 0, 1); g.k = mix(g.k, g.los ? 0 : g.kracht, deel(5, dt)); if (g.punt) g.m.copy(g.punt()).applyMatrix4(this.inv); if (g.los && g.s <= 0) this.greep = null; g.tril = g.c * g.k * (Math.sin(this.t * 71) + .6 * Math.sin(this.t * 53 + 1)); return g.u;
  }
  pols(h, p, d, r) {
    const g = this.greep; if (!g || h.n !== 'R') return; const G = this.rig, sch = G.punt('SchouderR', G.b.BovenR.p0, v3()), d_ = g.m.clone().sub(sch); d_.y *= .45; d_.normalize(); const op = v3(0, 1, 0).addScaledVector(d_, -d_.y).normalize(), r_ = d_.clone().cross(op), t = g.m.clone().addScaledVector(d_, -GREEP.y).addScaledVector(r_, GREEP.z + g.r - .010 * g.k);
    const w = 1 - g.u; t.addScaledVector(r_, .20 * w).addScaledVector(d_, -.10 * w); t.y += .0035 * g.tril; t.addScaledVector(r_, .002 * g.tril); p.lerp(t, g.u); d.lerp(d_, g.u); r.lerp(r_, g.u);
  }
  // zijn vingers sluiten precies om een ronde hals: elk kootje draait tot het hem raakt
  sluit(r, k) { const cy = GREEP.y, cz = GREEP.z + r, R = r + .062 - .014 * k, af = (y, z, a, l) => { const q = klem((cy - y) * Math.cos(a) + (cz - z) * Math.sin(a), 0, l); return Math.hypot(y + Math.cos(a) * q - cy, z + Math.sin(a) * q - cz); }, zoek = (y, z, a0, l, max) => { let a = 0; while (a < max && af(y, z, a0 + a + .03, l) > R) a += .03; return a; }, a1 = zoek(.232, 0, 0, .118, 1.42), y = .232 + .118 * Math.cos(a1), z = .118 * Math.sin(a1), a2 = zoek(y, z, a1, .112, 1.72); return [a1 / 1.42, a2 / 1.72]; }
  knijp(h, wil) { const g = this.greep; if (!g || h.n !== 'R') return; const [k1, k2] = this.sluit(g.r, g.k), c = glad(0, 1, g.c), doel = [mix(0, .12, c), mix(.75, 1.30, c), mix(.05, .95 + .10 * g.k, c)]; for (let v = 0; v < 3; v++) doel.push(mix(.10 + v * .03, k1, c), mix(.14 + v * .03, k2, c)); for (let i = 0; i < 9; i++) wil[i] = mix(wil[i], doel[i], g.u); wil[9] = mix(wil[9] || 0, 0, g.u); }
  // hij praat traag en houdt stiltes. z.stil = [['woord', tellen], ...]: zo lang wacht hij voor dat woord. z.tel = letters per tel. Met zijn echte stem loopt de tekst met het geluid mee en telt dit niet
  speel(z, o = {}) {
    const q = super.speel(z, o); if (q.stem || q.klok) return q; const t = z.t, S_ = []; let van = 0, T_ = 0; for (const [w, s] of z.stil || []) { const i = w ? t.indexOf(w, van) : t.length; if (i < 0) { console.warn('hamerhaai, stilte niet gevonden:', w); continue; } van = i + 1; S_.push([i, s]); T_ += s; } const R = z.tel || 13.5; let k = 0;
    q.klok = x => { let n = 0, tt = x; for (const [i, s] of S_) { const d = (i - n) / R; if (tt < d) return Math.floor(n + tt * R); tt -= d; n = i; if (tt < s) return n; tt -= s; } return Math.floor(n + tt * R); }; q.duur = t.length / R + T_; q.T = o.T ?? q.duur + 1.1; return q;
  }

  // ---- voeten: wijd als hij staat, smaller als hij loopt. Hij schraapt met zijn voet als een stier ----
  thuis(s, yaw = this.yaw) { const x = s * mix(this.gang.x, this.gang.xloop, this.x?.loop || 0), S_ = Math.sin(yaw), C = Math.cos(yaw), q = v3(this.p.x + x * C, this.p.y, this.p.z - x * S_); if (this.grond) q.y = this.grond(q.x, q.z); return q; }
  voeten(dt) { const Z = this.stil, R = Math.abs(this.v) > this.gang.ren; Z.aanloop = R ? Math.min(1, Z.aanloop + dt / 1.3) : Math.max(0, Z.aanloop - dt * 2); this.gang.renT = mix(.42, .60, glad(0, 1, Z.aanloop)); this.gang.renleun = mix(.60, .34, glad(.2, 1, Z.aanloop)); super.voeten(dt); }
  pas(f, av) { const k = klem(av / 1.1, .3, 1.7); this.vs.hoog.v -= .62 * k; this.vs['sch' + f.n].v -= .9 * k; this.vs['sch' + (f.n === 'L' ? 'R' : 'L')].v -= .45 * k; this.opPas?.(f, k); }
  enkel(f, inv) { const q = super.enkel(f, inv), s = this.x.schraap || 0; if (s > .01 && f.n === 'R') { const u = (this.stil.schT || 0) % 1.1 / 1.1, z = u < .35 ? mix(-.42, .14, glad(0, .35, u)) : mix(.14, -.42, glad(.38, .66, u)), y = u < .35 ? .15 * Math.sin(Math.PI * u / .35) : .012; q.z += z * s; q.y += y * s; } return q; }

  // bij het optillen blijft zijn teen gebogen tot er ruimte onder is, anders zakt de neus van zijn schoen door de vloer (in persoon.js klapt hij in een keer recht)
  benen(dt) { super.benen(dt); const G = this.rig; for (const f of this.voet) if (f.zw && f.hel > 0) { const b = G.b['Teen' + f.n], y = b.p.y - .05 - (this.grond ? f.van.y - this.p.y : 0); G.mee('Teen' + f.n, draai(-klem(f.hel - Math.asin(klem(y / .24, 0, 1)), 0, f.hel), 0, 0)); } }

  // ---- romp: alles komt een tel later dan zijn voet, en hij zakt na ----
  romp(dt) {
    const G = this.rig, X = this.x, W = this.wil, Z = this.stil, S = this.vs, g = this.gang, H = this.H, t = this.t, l = X.loop, R = X.ren, mid = (this.Zw + 1) / 2, f = this.fase, rust = 1 - l; for (let i = 0; i < 3; i++) X.lijf[i] = mix(X.lijf[i], W.lijf[i] || 0, deel(4.6, dt)); const gu = this.greepStap(dt), gk = gu ? this.greep?.k || 0 : 0; X.baas = mix(X.baas || 0, W.baas || 0, deel(4, dt)); /* lachen: zijn hele lijf schudt, traag en zwaar */ X.lacht = mix(X.lacht || 0, W.gez === 'lach' ? 1 : 0, deel(5, dt)); const hi = this.schud = X.lacht * Math.pow(Math.max(0, Math.sin(t * 15.5)), 1.4); X.zak = mix(X.zak, W.zak || 0, deel(6, dt)); X.schraap = mix(X.schraap || 0, W.schraap || 0, deel(6, dt)); Z.schT = X.schraap > .02 ? (Z.schT || 0) + dt : 0;
    S.vaart.stap(this.v, dt); const rem = this.v - S.vaart.x, k = S.keur.stap(W.keur === 'L' ? 1 : W.keur === 'R' ? -1 : 0, dt), ak = Math.abs(k); X.keur = k;
    /* ademen: vlug in, langzaam uit. Na het rennen hijgt hij */ Z.hijg = Math.max(W.hijg || 0, R > .5 ? Math.min(1, Z.hijg + dt * .25) : Math.max(0, Z.hijg - dt * .09)); Z.adem = (Z.adem + dt / mix(this.ademM.T, 1.15, Z.hijg)) % 1; const u = Z.adem, ad = this.ad = u < .42 ? glad(0, .42, u) : 1 - glad(.42, 1, u);
    /* stil: zijn gewicht gaat af en toe van het ene been naar het andere */ if ((Z.gewT -= dt) < 0) { Z.gewT = 3.5 + this.kans() * 4.5; Z.gew = -Math.sign(Z.gew) * (.55 + .45 * this.kans()); } const gew = S.gew.stap(rust * Z.gew * (1 - X.schraap), dt);
    X.stap = Math.cos(PI2 * 2 * (f - mid)) * mix(g.hup, -g.renhup, R) * l; X.zij = Math.cos(PI2 * (f - mid - .04)) * g.wieg * l * (1 - .55 * R) + .050 * gew - .03 * k; const hd = -Math.cos(PI2 * (f - this.Zw)) * g.heup * l, rl = -Math.cos(PI2 * (f - this.Zw / 2)) * g.rol * l * (1 - .4 * R) - .035 * gew, leun = mix(g.leun, g.renleun, R) * l * Math.sign(this.v || 1);
    const hoog = S.hoog.stap(0, dt), wip = this.wipje || 0, buk = X.schraap * .42 + ak * .10; G.zet('Root', Q()); const bp = G.b.Bekken.p0.clone().add(v3(X.zij, X.stap + hoog - g.zak - X.zak * H * .4 - X.schraap * .07 - .004 * (1 - ad), -.25 * X.zak * H - .12 * (X.lijf[0] + buk) * H - .05 * leun + .05 * ak)); bp.y -= this.tekort(bp, hd, rl);
    G.zet('Bekken', draai(leun * .45 + .30 * (X.lijf[0] + buk) + .35 * X.zak + klem(rem, -2, 2) * -.02, hd + .3 * X.lijf[2] - .10 * k, rl + .35 * X.lijf[1]), bp);
    /* zijn bovenlijf loopt achter: het rolt over het been waar hij op staat, en valt door als hij stopt */ const laat = f - .07, zw = -Math.cos(PI2 * (laat - this.Zw)), px = leun * .55 + .70 * (X.lijf[0] + buk) - .25 * X.zak + .035 * ad * (1 + Z.hijg) - .015 + .035 * wip + gu * (.10 + .05 * gk) + .030 * hi - S.hoog.x * .9 + (rem < 0 ? -rem * .15 : rem * .05), py = -zw * g.heup * (2.0 + 1.1 * X.baas) * l * (1 - .25 * R) + .30 * gu + .75 * X.lijf[2] - .24 * k + (this.vs.ny.x) * .10, pz = -Math.cos(PI2 * (laat - mid)) * (.075 + .03 * X.baas) * l * (1 - .5 * R) - rl * .8 + .65 * X.lijf[1] + .02 * gew - .07 * k, tors = draai(px, py, pz - .05 * gu), op = v3(0, this.ademM.op * H * ad * (1 + Z.hijg), 0); G.mee('Rug', Q().slerp(tors, .5)); G.mee('Borst', Q().slerp(tors, .5), op);
  }

  // ---- kop: eerst zijn ogen, dan zwaar zijn kop erachteraan. keur = een oog vlak bij je ----
  hoofd(dt) {
    const G = this.rig, X = this.x, W = this.wil, S = this.vs, Z = this.stil, t = this.t, M = this.mnd, w = M.w, k = S.keur.x, ak = Math.abs(k), kp = G.punt('Borst', G.b.Kop.p0, v3()).add(v3(0, .10, 0)), pm = this.doelM = this.doel(), d = pm.clone().sub(kp), by = klem(Math.atan2(d.x, d.z), -1.6, 1.6), bx = klem(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -1.1, 1.0), g = this.o.gez[W.gez] || {}; Z.suf = mix(Z.suf, g.suf || 0, deel(3, dt)); for (let i = 0; i < 3; i++) X.kop[i] = mix(X.kop[i], W.kop[i] || 0, deel(6, dt));
    const ren = -X.ren * mix(.34, .16, glad(.2, 1, Z.aanloop)), kx = S.nx.stap(mix(klem(bx * .72, -.5, .62), klem(bx * .5, -.3, .45), ak), dt), ky = S.ny.stap(mix(klem(by * .82, -.95, .95), klem(by, -.9, .9), ak) - OOGH * k, dt), kz = S.nz.stap(-.24 * k + .07 * Z.suf * Math.sin(t * .6), dt); X.nek[0] = kx; X.nek[1] = ky;
    const E = [kx + X.kop[0] + (.11 * M.nadruk + .03 * M.luid) * w + .012 * Math.sin(t * .7) + .06 * Z.suf * (1 - w) - ren + X.schraap * .30 - .05 * this.schud - .02 * this.ad, ky + X.kop[1] + .045 * Math.sin(t * .95) * w + .02 * Math.sin(t * .43), kz + X.kop[2] + .04 * Math.sin(t * .7 + 1) * w + .012 * Math.sin(t * .31)]; this.kijkt = [bx, by, E[0], E[1]];
    const recht = Q().slerp(G.b.Borst.D.clone().invert(), .60); G.mee('Nek', recht.multiply(draai(E[0] * .4, E[1] * .42, E[2] * .4)), v3(0, -.02 * ak - .02 * X.ren, .06 * ak + .06 * X.ren)); G.mee('Kop', draai(E[0] * .6, E[1] * .58, E[2] * .6));
  }

  // ---- ogen: elk aan een kant van zijn kop, dus elk zijn eigen hoek. Met keur kijkt het andere oog maar wat ----
  hoekNaar(n, pm, s) { const G = this.rig, d = pm.clone().sub(G.punt('Kop', G.b['Oog' + n].p0, v3())).applyQuaternion(G.b.Kop.D.clone().invert()).applyQuaternion(draai(0, -s * OOGH, 0)); return [-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z)]; }
  ogen(dt) {
    const G = this.rig, W = this.wil, X = this.x, F = X.gez, Z = this.stil, M = this.mnd; if ((this.sacT -= dt) < 0) { this.sacT = .4 + this.kans() * 1.7; const q = M.w > .3 ? .08 : .045; this.sac = [(this.kans() - .5) * q, (this.kans() - .5) * q * 1.8]; } if ((Z.sufT -= dt) < 0) { Z.sufT = 1.1 + this.kans() * 1.6; Z.sufX = [.10 + .26 * this.kans(), .20 + .35 * this.kans(), -.08 + .30 * this.kans(), .15 + .35 * this.kans()]; } this.knipper(dt); const dichtVan = k => k < .06 ? klem(k / .06, 0, 1) : k < .11 ? 1 : k < .26 ? 1 - (k - .11) / .15 : 0;
    ['L', 'R'].forEach((n, i) => {
      const s = i ? -1 : 1, A = draai(0, s * OOGH, 0), Ai = A.clone().invert(), eigen = W['oog' + n], st = this.oogen[n], ander = X.keur * s < -.3; let wil = eigen ? Array.isArray(eigen) ? eigen : this.hoekNaar(n, (typeof eigen === 'function' ? eigen() : eigen).clone().applyMatrix4(this.inv), s) : ander ? [.10 + .12 * Math.sin(this.t * .5 + 2), s * (.10 + .30 * Math.sin(this.t * .37))] : this.hoekNaar(n, this.doelM, s); if (!eigen) { wil = [wil[0] + this.sac[0], wil[1] + this.sac[1]]; const q = Z.suf * (1 - .5 * M.w); wil = [mix(wil[0], Z.sufX[i * 2], q), mix(wil[1], s * Z.sufX[i * 2 + 1], q)]; }
      const vlug = eigen ? 16 : mix(30, 5, Z.suf); st[0] = mix(st[0], klem(wil[0], -.42, .42), deel(vlug, dt)); st[1] = mix(st[1], klem(wil[1], s > 0 ? -.78 : -.55, s > 0 ? .55 : .78), deel(vlug, dt)); const om = a => A.clone().multiply(a).multiply(Ai); G.mee('Oog' + n, om(draai(st[0], st[1], 0))); G.mee('Pupil' + n, Q()); const p = F.pup[i]; G.b['Pupil' + n].o.scale.set(p, 1, p);
      /* links en rechts knipperen niet tegelijk als hij even niets snapt */ const dicht = dichtVan(this.kn - (i ? .16 * Z.suf : 0)), op = 1 - dicht, keurt = X.keur * s > .3 ? .16 : ander ? -.10 : 0; G.mee('Lid' + n, om(draai((st[0] * .8 - F.lid[i] - keurt) * op, 0, s * F.bs[i] * .45 * op))); G.mee('Onderlid' + n, om(draai((st[0] * .8 + F.on[i] + keurt * .6) * (1 - dicht * .8), 0, -s * F.bs[i] * .12))); G.mee('Brauw' + n, om(draai(F.bk[i], 0, s * F.bs[i])), v3(0, F.bh[i] + .010 * M.nadruk * M.w - .010 * dicht + keurt * .05, 0));
    });
  }

  // ---- mond: tong en tanden per letter ----
  mondNa(V, m, c, dt) {
    const Z = this.stil, w = this.mnd.w, tong = /[ltdn]/.test(c) ? 1 : /[r]/.test(c) ? .5 : /[szcx]/.test(c) ? .3 : 0, tand = /[szcxj]/.test(c) ? .62 : /[tdkg]/.test(c) ? .34 : /[eiy]/.test(c) ? .20 : /[ln]/.test(c) ? .22 : 0; Z.tong = mix(Z.tong, tong, deel(tong > Z.tong ? 34 : 16, dt)); Z.tand = mix(Z.tand, tand, deel(24, dt)); V.tong = Z.tong * w * .9; const q = Z.tand * w; V.snauwL += q * .55; V.snauwR += q * .55; if (tand > .5) V.breed += .25 * q;
    /* op een m, b of p gaan zijn lippen echt op elkaar, ook als hij grijnst of gromt */ const d = m[3] * w; V.snauwL *= 1 - .9 * d; V.snauwR *= 1 - .9 * d; V.breed *= 1 - .3 * d; if (this.stil.hijg > .05 && w < .5) V.kaak = Math.max(V.kaak, this.stil.hijg * (.16 + .22 * (1 - this.ad)) * (1 - w)); V.keel = Math.max(0, V.keel || 0); V.neus += .35 * this.stil.hijg * this.ad;
  }

  // ---- armen: zwaar, met een boogje, en waar ze elkaar of zijn lijf raken precies op hun plek ----
  armen(dt) {
    const G = this.rig, X = this.x, W = this.wil, S = this.vs, g = this.gang, t = this.t, l = X.loop, M = this.mnd, n_ = Math.min(5, Math.ceil(dt / .010)), dd = dt / n_, beat = M.nadruk * M.w; X.schouder = mix(X.schouder, W.schouder || 0, deel(7, dt)); const Bi = G.b.Borst.D.clone().invert(), naarBorst = p => p.sub(G.b.Borst.p).applyQuaternion(Bi).add(G.b.Borst.p0); G.punt('Borst', v3());
    for (const h of this.h) {
      const { n, s, G: P, V } = h, naam = this.o.arm[W[n]] ? W[n] : 'hang', a0 = this.o.arm[naam], a = h.a = a0[n] || a0, rust = naam === 'hang', R = rust ? X.ren : 0, vast = a.f ? 1.25 : 1, om = 10.5 * (a.snel || 1) * vast * W.snel, ze = a.veer || .74; h.tp += dt; const wil = { p: v3(...a.p), d: v3(...a.d), r: v3(...a.r) };
      if (R > .01) { const b = this.o.arm.ren; for (const q of ['p', 'd', 'r']) wil[q].lerp(v3(...b[q]), R); } if (a.aan) { const D = G.b[a.aan].D; wil.p.x *= s; wil.d.x *= s; wil.r.x *= s; naarBorst(G.punt(a.aan, wil.p, wil.p)); wil.d.applyQuaternion(D).applyQuaternion(Bi); wil.r.applyQuaternion(D).applyQuaternion(Bi); wil.p.x *= s; wil.d.x *= s; wil.r.x *= s; }
      if (a.boog) { h.boog = a.boog; const u = glad(a.boog - .16, a.boog, P.p.y) * glad(.0, .2, h.tp); wil.p.set(mix(1.02, wil.p.x, u), wil.p.y + .12 * (1 - u), wil.p.z); wil.d.lerp(BUITEN, 1 - u); } else if (h.boog) { if (P.p.x > .86 || P.p.y < h.boog - .55) h.boog = 0; else { wil.p.set(1.05, Math.max(wil.p.y, h.boog + .04), Math.min(wil.p.z, .1)); wil.d.copy(BUITEN); } }
      for (const q of ['p', 'd', 'r']) for (let k = 0; k < n_; k++) for (const as of ['x', 'y', 'z']) { V[q][as] += ((wil[q][as] - P[q][as]) * om * om - 2 * ze * om * V[q][as]) * dd; P[q][as] += V[q][as] * dd; }
      /* zwaaien bij het lopen, een tel achter zijn been aan */ const hang = mix(a.hang ?? .12, this.o.arm.ren.hang, R), zw = (S['arm' + n].om = mix(5, 13, R), S['arm' + n]).stap(-s * Math.cos(PI2 * (this.fase - this.Zw)) * l * hang, dt), gang = V.p.length(), p = P.p.clone(); p.z += g.arm * this.H * zw * (1 + .5 * X.ren) + Math.min(.13, gang * .045); p.x += Math.min(.10, gang * .03) * (rust ? 1 : .4); p.y += Math.abs(zw) * .035 + X.ren * zw * .16 - beat * .045 * (1 - Math.min(1, hang)) + .004 * Math.sin(t * 1.3 + s) + .012 * (this.ad - .5) * (1 - l); if (a.f) { const q = a.f(h.tp, this), u = glad(.10, .45, h.tp); p.x += q[0] * u; p.y += q[1] * u; p.z += q[2] * u; } p.x *= s;
      /* schouder: naar voren als zijn hand voor zijn borst komt, omhoog als zijn hand omhoog gaat, rollen bij elke stap */ const voor = Math.max(a.voor || 0, klem((P.p.z - .30) * .45, 0, .32)) + .16 * zw, op = (a.op || 0) + .28 * X.schouder + .30 * glad(1.75, 2.6, P.p.y) + S['sch' + n].stap(0, dt) + .035 * this.ad * (1 + 1.6 * this.stil.hijg) + .05 * Math.max(0, zw); const gr = n === 'R' && this.greep ? this.greep : null; h.voor = mix(h.voor || 0, gr ? mix(voor, .50, gr.u) : voor, deel(9, dt)); h.op = mix(h.op || 0, op + (gr ? gr.u * (.10 + .34 * gr.k) + .008 * gr.tril : 0) + .10 * this.schud, deel(16, dt)); G.mee('Schouder' + n, draai(0, -s * h.voor, s * h.op));
      const d = P.d.clone().normalize(), r = P.r.clone().normalize(); d.x *= s; r.x *= s; G.punt('Borst', p, p); d.applyQuaternion(G.b.Borst.D); r.applyQuaternion(G.b.Borst.D); this.pols?.(h, p, d, r);
      G.mee('Boven' + n, Q()); const sch = G.b['Boven' + n].p.clone(), l1 = G.lang('Boven' + n, 'Onder' + n), l2 = G.lang('Onder' + n, 'Hand' + n), ew = gr ? [.8, -.62, -.2] : a.e || [.7, -.5, -.5], ed = h.e ??= v3(...ew); ed.lerp(v3(...ew), deel(8, dt)); const el = knie(sch, p, l1, l2, v3(ed.x * s, ed.y, ed.z).applyQuaternion(G.b.Borst.D)); G.mik('Boven' + n, 'Onder' + n, el); G.mik('Onder' + n, 'Hand' + n, p);
      r.addScaledVector(d, -r.dot(d)); if (r.lengthSq() < 1e-4) r.set(0, 0, 1).addScaledVector(d, -d.z); r.normalize(); const D = Q().setFromRotationMatrix(this.basis(s, d, r).multiply(h.B0.clone().transpose())); G.zet('Hand' + n, D); this.mouw(h, D, dt); this.vingers(h, a, dt);
    }
  }
  // zijn onderarm draait met zijn hand mee, en de omgeslagen mouw buigt half met zijn elleboog mee
  mouw(h, D, dt) {
    const G = this.rig, { n, s } = h, O = G.b['Onder' + n], q = O.D.clone().invert().multiply(D), as = h.y0, dr = kort(2 * Math.atan2(q.x * as.x + q.y * as.y + q.z * as.z, q.w)); h.dr = h.dr === undefined ? dr : h.dr + kort(dr - h.dr); h.dr = kort(h.dr); G.mee('Rol' + n, Q().setFromAxisAngle(as, h.dr * .55 + (n === 'R' && this.greep ? .022 * this.greep.tril : 0)));
    const buig = G.b['Boven' + n].D.clone().invert().multiply(O.D), v = this.vol['Mouw' + n]; G.mee('Mouw' + n, Q().slerp(buig, .42).multiply(draai(v.x.x, 0, v.z.x)));
  }
  vingers(h, a, dt) {
    const G = this.rig, { n, s, as } = h, X = this.x, naam = a.h, rust = this.wil[n] === 'hang', L = HAND[naam] || HAND.los, t = this.t, vu = h.vu ??= [.2, .2, .2, .4, .4, .4, .4, .4, .4, 0], ex = a.fk ? a.fk(h.tp, this) : 0, R = rust ? X.ren : 0, wil = L[0].slice(0, 3); for (const q of L.slice(1)) wil.push(...(Array.isArray(q) ? q : [q, q])); if (R > .01) { const q = HAND.vuist; [...q[0].slice(0, 3), ...q.slice(1).flat()].forEach((x, i) => wil[i] = mix(wil[i], x, R)); } wil[9] = L[0][3] || 0; this.knijp(h, wil);
    for (let i = 0; i < 10; i++) vu[i] = mix(vu[i], wil[i], deel(i < 3 ? 11 : 14 - (i >> 1), dt)); for (const v of [1, 2, 3]) { const los = 1 - glad(.8, 1, vu[v * 2 + 1]), adem = .025 * Math.sin(t * 1.4 + v * 1.1 + s) * los, k1 = vu[v * 2 + 1] + adem + ex, k2 = vu[v * 2 + 2] + adem + ex; G.mee(`V${v}a${n}`, Q().setFromAxisAngle(as, -s * 1.42 * k1)); G.mee(`V${v}b${n}`, Q().setFromAxisAngle(as, -s * 1.72 * k2)); }
    const gr = n === 'R' && this.greep; if (gr && gr.c > 0) { /* pakt hij iemand vast, dan gaat zijn duim van de andere kant om de hals */ const b = G.b, D1 = b['Duim1' + n].p0, D2 = b['Duim2' + n].p0, H0 = b['Hand' + n].p0, R = gr.r + .060 - .012 * gr.k, om = (x, w) => H0.clone().addScaledVector(as, x).addScaledVector(h.y0, GREEP.y + R * Math.cos(w)).addScaledVector(h.z0, -GREEP.z - gr.r + R * Math.sin(w)), e1 = D2.clone().sub(D1).normalize(), l1 = D2.distanceTo(D1), e2 = h.e2 ??= h.y0.clone().addScaledVector(h.z0, -.27).normalize(), w1 = om(.165, -2.97).sub(D1).normalize(), J = D1.clone().addScaledVector(w1, l1), w2 = om(.150, -2.18).sub(J).normalize(), q1 = Q().setFromUnitVectors(e1, w1), q2 = q1.clone().invert().multiply(Q().setFromUnitVectors(e2.clone().applyQuaternion(q1), w2)).multiply(q1), c = glad(0, 1, gr.c); h.gd = [q1, q2, c]; } else h.gd = null;
    /* duim: om zijn hand heen naar de palm, dan krom, dan de top */ const [a1, a2, a3] = vu, y0 = h.y0, x0 = as; const naar = (q, i) => h.gd ? q.slerp(h.gd[i], h.gd[2]) : q; G.mee('Duim1' + n, naar(Q().setFromAxisAngle(h.z0, -s * .95 * vu[9]).multiply(Q().setFromAxisAngle(y0, s * 1.15 * a1)).multiply(Q().setFromAxisAngle(x0, -s * .75 * a2)), 0)); const u = h.dz ??= G.b['Duim2' + n].p0.clone().sub(G.b['Duim1' + n].p0).normalize().cross(h.z0).normalize(); G.mee('Duim2' + n, naar(Q().setFromAxisAngle(u, s * 1.2 * a3), 1));
  }

  // ---- alles wat naveert: zijn ketting, de bretels, de mouwen. En zijn borst als hij ademt ----
  naveren(dt) {
    const G = this.rig, mw = this.w.matrixWorld, S_ = Math.sin(this.yaw), C = Math.cos(this.yaw), Z = this.stil, V = this.vol; const vers = (o, P) => { if (!o.oud || o.oud.distanceTo(P) > .8) { o.oud = P.clone(); o.vel = v3(); o.a = v3(); } const v = P.clone().sub(o.oud).divideScalar(dt), a = v.clone().sub(o.vel).multiplyScalar(deel(22, dt) / dt).clampLength(0, 45); o.vel.lerp(v, deel(22, dt)); o.oud.copy(P); return [a.x * C - a.z * S_, a.y, a.x * S_ + a.z * C]; };
    const [ax, ay, az] = vers(this.vB ??= {}, G.punt('Borst', v3(0, 1.9, .3)).applyMatrix4(mw)), B = G.b.Borst.D, val = v3(0, -1, 0).applyQuaternion(B.clone().invert()), hx = Math.atan2(-val.z, -val.y), hz = Math.atan2(val.x, -val.y);
    /* de ketting ligt op zijn borst: hij kan er wel van af, maar er niet in */ const K = V.Ketting; let kx = K.x.stap(Math.min(0, hx) + klem(az * .010 - ay * .006, -.5, .5), dt); if (kx > .01) { K.x.x = .01; K.x.v *= -.25; kx = .01; } const kz = K.z.stap(hz * .5 - klem(ax * .012, -.4, .4), dt); G.mee('Ketting', draai(klem(kx, -.6, .02), 0, klem(kz, -.22, .22))); const N = V.Hanger; let nx = N.x.stap(kx * .8 + klem(az * .012 - ay * .010, -.6, .6), dt); if (nx > .02) { N.x.x = .02; N.x.v *= -.3; nx = .02; } G.mee('Hanger', draai(klem(nx, -.7, .03), 0, klem(N.z.stap(kz * .8 - klem(ax * .015, -.5, .5), dt), -.4, .4)));
    /* zijn bretels: trillen bij elke stap, komen naar voren als zijn duim erachter zit, en knallen terug */ if (Z.pats < 9) { if (Z.pats === 0) for (const h of this.h) if (this.wil[h.n] === 'bretels') { V['Bret' + h.n].z.x += .10; } Z.pats += dt; if (Z.pats > 1) Z.pats = 9; }
    for (const h of this.h) { const q = V['Bret' + h.n], in_ = this.wil[h.n] === 'bretels' ? glad(.25, .7, h.tp) : 0, trek = in_ * (Z.pats < .12 ? glad(0, .1, Z.pats) * .10 + .055 : Z.pats < 1 ? .02 : .055 + .008 * Math.sin(this.t * 1.1)), z = Math.max(-.004, q.z.stap(trek + klem(-ay * .0009 - az * .0006, -.02, .02), dt)), x = q.x.stap(in_ * .015 + klem(-ax * .0008, -.02, .02) * h.s, dt); G.mee('Bret' + h.n, Q(), v3(h.s * x, 0, z)); const m = V['Mouw' + h.n], [bx, by, bz] = vers(m, G.punt('Boven' + h.n, G.b['Onder' + h.n].p0, v3()).applyMatrix4(mw)); m.x.stap(klem(bz * .010, -.16, .16), dt); m.z.stap(klem(-bx * .010 - by * .004 * h.s, -.16, .16), dt); }
  }
  extra() { const v = .15 + .85 * this.ad * (1 + .45 * this.stil.hijg) + .8 * (this.x.baas || 0); for (const [I, i] of this.vormen.adem || []) I[i] = v; }
}
// ---- wat hij zegt. Weinig, hard en traag. Hij snapt alles een tel te laat, en lost het op met zijn handen ----
export const ZINNEN = [
  // 0 bij de deur
  { t: "Stop. Nobody goes in. Unless you're already in. Then you go out.", stil: [['Nobody', .7], ['Unless', .9], ['Then', 1.3]], g: [['Stop', { gez: 'bot', R: 'stop', L: 'hang', lijf: [.10, .12, 0], kop: [.10, 0, 0] }], ['Nobody', { gez: 'dreigt', kop: [.06, 0, .06] }], ['in.', { gez: 'bot' }], ['Unless', { gez: 'leeg', R: 'laag', lijf: [0, 0, 0], kop: [-.04, .10, .12] }], ['already', { gez: 'denkt', R: 'tel', kop: [-.10, .16, .10] }], ['Then', { gez: 'kwartje', kop: [-.06, 0, 0] }], ['you go', { gez: 'trots', R: 'deur', L: 'vuisten', kop: [-.08, -.10, -.06] }]], na: { gez: 'bot', L: 'over', R: 'over', kop: [0, 0, 0], lijf: [0, 0, 0] } },
  // 1 een vraag die hij niet snapt
  { t: "You want what? Say it again. Slower. No. Still nothing.", stil: [['Say', 1.4], ['Slower', .8], ['No', 2.6], ['Still', .8]], g: [['You', { gez: 'leeg', L: 'hang', R: 'hang', kop: [.02, 0, .10] }], ['what', { gez: 'denkt', lijf: [.12, 0, 0], kop: [.06, .06, .18] }], ['Say', { gez: 'bot', keur: 'L', kop: [0, 0, 0] }], ['again', { L: 'laag' }], ['Slower', { gez: 'leeg', L: 'hang', keur: 'L' }], ['No', { gez: 'denkt', R: 'krab', keur: null, lijf: [0, 0, 0], kop: [.10, -.05, .10] }], ['Still', { gez: 'sip', R: 'schouders', L: 'schouders', schouder: .5, kop: [.04, 0, -.12] }]], na: { gez: 'leeg', L: 'hang', R: 'hang', schouder: 0, kop: [0, 0, .06] } },
  // 2 dreigen in drie woorden
  { t: "Walk. Or fly.", stil: [['.', 1.1], ['Or', .8]], g: [['Walk', { gez: 'dreigt', L: 'kraak', R: 'kraak', lijf: [.16, 0, 0], kop: [.12, 0, 0] }], ['Or', { gez: 'grijns', kop: [.02, 0, .12] }], ['fly', { gez: 'grijns', L: 'vuisten', R: 'deur', lijf: [0, 0, 0], kop: [-.10, -.08, .08] }]], na: { gez: 'bot', L: 'vuisten', R: 'vuisten', kop: [0, 0, 0] } },
  // 3 de nieuwe baas legt zijn plan uit
  { t: "I'm boss now. I got a plan. We sell the bar. Then, with the money, we buy the bar. Now we got two bars.", stil: [['I got', .8], ['We sell', .9], ['Then', .8], ['we buy', .5], ['Now', 1.1]], g: [['boss', { gez: 'trots', L: 'bretels', R: 'borst', lijf: [-.20, 0, .06], kop: [-.24, 0, 0], schouder: .15, baas: 1 }], ['I got', { R: 'sigaar', kop: [-.20, .06, .08] }], ['plan', { gez: 'grijns' }], ['We sell', { gez: 'bot', R: 'tel', lijf: [0, 0, 0], kop: [0, 0, 0] }], ['bar', { R: 'laag' }], ['Then', { gez: 'denkt', R: 'tel', kop: [-.12, .12, .10] }], ['we buy', { gez: 'kwartje', R: 'wijs', lijf: [.10, 0, 0], kop: [.04, 0, 0] }], ['bar', { gez: 'trots' }], ['Now', { gez: 'denkt', R: 'twee', lijf: [0, 0, 0], kop: [.10, -.12, -.10] }], ['two', { gez: 'trots', lijf: [-.18, 0, .08], kop: [-.24, 0, .06] }], ['bars', { pats: true }]], na: { gez: 'trots', L: 'bretels', R: 'sigaar', lijf: [-.20, 0, .10], kop: [-.24, .06, .05] } },
  // 4 een grap waar hij zelf traag om lacht
  { t: "Guy says: break a leg. So I did. His. Heh. Heh heh heh.", stil: [['So', .8], ['His', 1.1], ['Heh', 1.9], ['Heh heh', .7]], tel: 12, g: [['Guy', { gez: 'rust', L: 'hang', R: 'duimweg', kop: [0, 0, .06] }], ['break', { gez: 'bot', R: 'tel' }], ['So', { gez: 'rust', L: 'kraak', R: 'kraak', kop: [.08, 0, 0] }], ['His', { gez: 'leeg', L: 'hang', R: 'laag', kop: [0, 0, .10] }], ['Heh.', { gez: 'kwartje', kop: [-.06, 0, 0], R: 'hang' }], ['.', { gez: 'grijns' }], ['Heh', { gez: 'lach', L: 'buik', R: 'buik', lijf: [-.12, 0, 0], kop: [-.22, 0, .06], schouder: .5 }], ['', { gez: 'lach', lijf: [.10, 0, 0], kop: [.10, 0, -.06] }]], na: { gez: 'trots', L: 'hang', R: 'hang', lijf: [0, 0, 0], kop: [0, 0, 0], schouder: 0 } },
  // 5 woedend
  { t: "WHO TOOK MY CHAIN?! I'll break you! I'll break the TABLE! I'll break... Oh. It's on me.", stil: [["I'll break you", .4], ["I'll break the", .25], ["I'll break...", .25], ['Oh', 1.6], ["It's", .9]], tel: 15, g: [['WHO', { gez: 'woest', L: 'vuisten', R: 'vuisten', lijf: [.24, 0, 0], kop: [.02, 0, 0], hijg: 1, schouder: .4, snel: 1.35 }], ['CHAIN', { L: 'hoog', R: 'hoog', kop: [-.10, 0, 0] }], ["I'll break you", { R: 'wijs', L: 'vuisten', lijf: [.28, 0, .10], kop: [.06, 0, .10] }], ["I'll break the", { L: 'klap', R: 'klap', kop: [.10, .10, -.10] }], ['TABLE', { gez: 'woest', lijf: [.30, 0, -.10] }], ["I'll", { L: 'hoog', R: 'hoog', lijf: [.05, 0, 0], kop: [-.14, 0, 0] }], ['...', { gez: 'leeg', kijk: 'hand', kop: [.30, 0, 0], snel: .7 }], ['Oh', { gez: 'kwartje', L: 'hang', R: 'keten', schouder: 0, hijg: .3, kop: [.18, 0, .08] }], ["It's", { gez: 'sip', kijk: null, kop: [.06, .10, .12], lijf: [0, 0, 0] }]], na: { gez: 'rust', hijg: 0, snel: 1, kijk: null, L: 'hang', R: 'hang', kop: [0, 0, 0] } },
  // 6 rekenen
  { t: "I did the math. All night. I won.", stil: [['All', .7], ['I won', 1.0]], g: [['I did', { gez: 'bot', L: 'heup', R: 'tel', kop: [0, 0, .06] }], ['All', { gez: 'sip', R: 'hang', kop: [.08, 0, -.08], zak: .1 }], ['I won', { gez: 'trots', L: 'klap', R: 'klap', zak: 0, kop: [-.18, 0, .06], lijf: [-.12, 0, 0] }]], na: { gez: 'trots', L: 'hang', R: 'hang', kop: [-.06, 0, 0], lijf: [0, 0, 0] } },
  // 7 iemand van dichtbij keuren, eerst met het ene oog en dan met het andere
  { t: "Hold still. This eye don't like you. This eye don't like you either.", stil: [['This', 1.3], ['This', 1.5]], g: [['Hold', { gez: 'bot', L: 'laag', R: 'hang', lijf: [.14, 0, 0] }], ['still', { keur: 'L', L: 'hang' }], ['This', { gez: 'dreigt' }], ['like', { gez: 'vies' }], ['This', { gez: 'denkt', keur: 'R' }], ["don't", { gez: 'dreigt' }], ['either', { gez: 'vies' }]], na: { gez: 'bot', keur: null, L: 'over', R: 'over', lijf: [0, 0, 0] } },
  // 8 bij de greep: de scene roept grijp() aan
  { t: "You talk too much. Now you don't. Huh. That works.", stil: [['Now', 1.4], ['Huh', 1.2], ['That', .8]], g: [['You', { gez: 'bot', L: 'hang', kop: [.08, 0, 0] }], ['Now', { gez: 'greep', kop: [0, 0, .10] }], ['Huh', { gez: 'kwartje', kop: [-.06, 0, .14] }], ['That', { gez: 'greep', kop: [-.04, 0, -.06] }]], na: { gez: 'greep' } }
];
export const PROEF = { bestand: 'hamerhaai.json', maak: (S, bron) => new Hamerhaai(S, bron), zinnen: ZINNEN, ogen: (f, K) => f.doe({ oogL: K.kling.visible ? () => K.kling.position : null, oogR: K.kling.visible ? () => K.speler.position.clone().add(v3(0, .7, 0)) : null }) };
