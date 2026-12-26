// Is een groot beest versuft, dan springt hij met L2 op zijn rug en steekt hij met twee handen recht naar beneden. Daarna springt hij eraf, naar een kant zonder muur.
// Hier staat waar hij en het zwaard zijn. Zijn houding staat in rughouding.js, de schade in robotwaarden.js.
import { CFG, V, sprongSnelheid } from './fysica.js';
import { STEEK } from './steek.js';
import { NEUSHOORN } from './robotwaarden.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, TAU = 2 * Math.PI, kort = a => a - TAU * Math.round(a / TAU);
export const RUG = {
  snel: 20, duur: [.42, 1.1], boog: [1.05, .8], los: .45,  // vliegen in m/s, hoe lang dat minstens en hoogstens duurt, hoe hoog hij van dichtbij en van ver springt, en wanneer hij het touw loslaat
  op: -.09, voor: .34,                                     // zijn rug ligt zo ver boven het punt "rug" van het beest, en zo ver voor zijn voeten gaat het zwaard erin
  wacht: .05, steek: .13, rust: .22, trek: .38,            // geland, steken, even zitten, en het zwaard eruit
  sprong: .8, weg: 4.2                                     // eraf: hoe hoog, en hoe hard opzij
};
// het heft (links, omhoog, naar voren vanaf zijn voeten) en waar de kling heen wijst
const VOOR = { h: [-.20, 1.22, .46], d: [0, .20, .98] }, HOOG = { h: [-.05, 1.60, .30], d: [0, -.95, .31] }, DIEP = { h: [-.02, .17, .34], d: [0, -1, 0] }, ERUIT = { h: [-.06, 1.12, .38], d: [0, -1, .04] };
const VUIST = { VOOR: { h: [-.20, 1.2, .40], d: [0, 0, 1] }, HOOG: { h: [-.06, 1.66, .10], d: [0, .9, .4] }, DIEP: { h: [-.06, .10, .38], d: [0, -1, .2] }, ERUIT: { h: [-.14, .95, .34], d: [0, 0, 1] } };
const tussen = (a, b, k) => { const m = (x, y) => x.map((v, i) => v + (y[i] - v) * k), d = m(a.d, b.d), l = Math.hypot(...d) || 1; return { h: m(a.h, b.h), d: d.map(x => x / l) }; };

export const RugRegels = {
  // is dit beest versuft en heeft het een rug om op te staan?
  rugKan(o) { return !!o?.robot?.S.rug && o.robot.st === 'suf' && !o.robot.gestoken; },
  rugStart(o, p, f, vuist) {
    const h = this.haak; this.slag = null; this.slaanBuf = 0; this.slaanLater = this.steekWil = false; h.hop = true; this.geenBots(o.rb, true); this.steek = { aanval: true, twee: true, op: 0, vuist, fase: 'vlucht', t: 0, w: 0, uitT: 0, n: null, d: null, hand: null, rel: null, diep: 0, gat: 9 };
    const as = V.rot(o.rb.rotation(), { x: 0, y: 0, z: 1 }), dot = f.x * as.x + f.z * as.z, s = this.aanval = { o, b: o.rb, rug: true, fase: 'rug', deel: 'heen', twee: false, vuist, t: 0, u: 0, dt: 0, plat: 0, f, f0: { ...f }, kop: dot < -.25 ? -1 : 1, p0: { ...p }, zak: NEUSHOORN.suf.zak, zw: this.steek }; const d = V.len(V.sub(this.rugPlek(s).p, p)); s.T = klem(d / RUG.snel, ...RUG.duur); s.boog = d < 5 ? RUG.boog[0] : RUG.boog[1];
    Object.assign(this, { opGrond: false, grond: null, luchtT: CFG.coyote, gesprongen: true, kort: false, zweeft: false, boog: null, duik: null, sprongT: 0, dubbel: true, luchtDash: true, klimWacht: .4 }); this.ev.push({ t: 'aanval', deel: 'vlucht', vuist, rug: true }); return true;
  },
  // waar hij op de rug staat, en waar hij dan heen kijkt: in de lengte van het beest
  rugPlek(s) { if (s.dood) return this.doodPlek(s); const q = s.b.rotation(), r = s.o.robot.S.rug, as = V.rot(q, { x: 0, y: 0, z: 1 }), f = { x: as.x * s.kop, y: 0, z: as.z * s.kop }, m = V.add(s.b.translation(), V.rot(q, { x: r.x, y: r.y + RUG.op - s.zak, z: r.z })); return { f, m, p: V.add(V.add(m, f, -RUG.voor), { x: 0, y: CFG.zweefhoogte, z: 0 }) }; },
  rugZwaard(p, s, w, q) { const f = s.f, a = q.h, d = q.d, O = { x: p.x, y: p.y - CFG.zweefhoogte, z: p.z }, w3 = a => ({ x: f.z * a[0] + f.x * a[2], y: a[1], z: -f.x * a[0] + f.z * a[2] }); w.hand = V.add(O, w3(a)); w.d = V.norm(w3(d)); w.rel = V.sub(w.hand, p); },
  stapRug(dt, i, p, v) {
    if (this.aanval.dood) return this.stapDood(dt, i, p, v); const U = RUG, s = this.aanval, w = s.zw, o = s.o, B = s.vuist ? VUIST : { VOOR, HOOG, DIEP, ERUIT }; s.t += dt; s.dt += dt; w.t += dt; w.w = Math.min(1, w.w + dt / .10); s.zak += ((o.robot.st === 'suf' ? NEUSHOORN.suf.zak : 0) - s.zak) * (1 - Math.exp(-8 * dt)); const h = this.haak, K = this.rugPlek(s);
    if (h?.st === 'vast') { h.pos = this.anker(); h.L = V.len(V.sub(p, h.pos)); h.reelT += dt; h.reelt = true; } if (this.omverT > 0 || o.stuk > 0 || s.t > 4) { if (h) this.los(); this.aanvalWeg(); return v; }
    const kijk = () => { this.kijk = { ...s.f }; this.front = { ...s.f }; this.kijkSlot = Math.max(this.kijkSlot, .12); }, naar = (q, max) => { const e = V.sub(q, p), l = V.len(e); return l > 1e-4 ? V.mul(e, Math.min(1 / dt, max / l)) : { x: 0, y: 0, z: 0 }; };
    if (s.deel === 'heen') { // in een boog naar zijn rug. Halverwege laat hij het touw los en gaan zijn handen omhoog
      if (s.wil && V.len(V.sub(s.wil, p)) > .7) { if (h) this.los(); this.aanvalWeg(); return { x: v.x * .2, y: 0, z: v.z * .2 }; } /* er zit iets in de weg */ s.u = Math.min(1, s.u + dt / s.T); const u = s.u, k = u, a0 = Math.atan2(s.f0.x, s.f0.z), a = a0 + kort(Math.atan2(K.f.x, K.f.z) - a0) * glad(.25, .95, u); s.f = { x: Math.sin(a), y: 0, z: Math.cos(a) }; kijk(); if (u > U.los && !s.twee) { s.twee = true; if (this.haak) this.los(); }
      const wil = s.wil = V.add(V.add(s.p0, V.sub(K.p, s.p0), k), { x: 0, y: s.boog * 4 * k * (1 - k), z: 0 }); this.rugZwaard(p, s, w, tussen(B.VOOR, B.HOOG, glad(U.los - .1, .88, u))); this.trek = CFG.massa * 20; if (u >= 1) { s.deel = 'neer'; s.dt = 0; this.ev.push({ t: 'aanval', deel: 'land', pos: { ...K.m } }); } return naar(wil, 40);
    }
    s.f = K.f; kijk(); const vast = naar(K.p, 20);
    if (s.deel === 'neer') { const u = klem((s.dt - U.wacht) / U.steek, 0, 1), k = u * u * (1.6 - .6 * u); s.neer = k; this.rugZwaard(p, s, w, tussen(B.HOOG, B.DIEP, k)); if (k > .3) w.fase = 'in'; if (u >= 1) { s.deel = 'rust'; s.dt = 0; w.diep = .7; const kill = o.leven.nu <= NEUSHOORN.rugsteek; this.wereld.tref(o, 'rugsteek', { ...s.f }, .3); this.ev.push({ t: 'raak', soort: 'doorboor', rug: true, vuist: s.vuist, kill, pos: { ...K.m }, richt: { x: 0, y: -1, z: 0 }, stof: o.stof, k: o.k }); } return vast; }
    if (s.deel === 'rust') { this.rugZwaard(p, s, w, B.DIEP); if (s.dt > U.rust) { s.deel = 'trek'; s.dt = 0; } return vast; }
    const u = klem(s.dt / U.trek, 0, 1); s.op = glad(0, 1, u); this.rugZwaard(p, s, w, tussen(B.DIEP, B.ERUIT, s.op)); if (u < 1) return vast;
    const d = this.rugAf(p, K.f, s, i); this.ev.push({ t: 'aanval', deel: 'klaar' }, { t: 'sprong', soort: 'stand' }); w.fase = 'uit'; w.uitT = STEEK.uit; this.aanval = null; this.geenBots(s.b, true); this.naLos = { b: s.b, t: .5 }; Object.assign(this, { sprongT: 0, luchtT: CFG.coyote, gesprongen: true, kort: false, sprong: 'stand', kijkSlot: .5 }); this.kijk = { x: -d.x, z: -d.z }; this.front = { ...this.kijk }; return { x: d.x * U.weg, y: sprongSnelheid(U.sprong, dt), z: d.z * U.weg };
  },
  // eraf: waar je de stick heen duwt, anders de kant waar hij vandaan kwam. Staat daar een muur, dan de andere kant of achterlangs
  rugAf(p, f, s, i) {
    const I = s.i || i, l = { x: f.z, z: -f.x }, k = s.f0.x * l.x + s.f0.z * l.z > 0 ? -1 : 1, n = Math.hypot(I.x, I.z), kan = [...(n > .35 ? [{ x: I.x / n, z: I.z / n }] : []), { x: l.x * k, z: l.z * k }, { x: -l.x * k, z: -l.z * k }, { x: -f.x * s.kop, z: -f.z * s.kop }, { x: f.x * s.kop, z: f.z * s.kop }], bol = new this.R.Ball(.35);
    return kan.find(d => !this.world.castShape({ x: p.x, y: p.y - .3, z: p.z }, { x: 0, y: 0, z: 0, w: 1 }, { x: d.x, y: 0, z: d.z }, bol, 0, 4.2, true, undefined, undefined, undefined, this.lijf, c => !c.parent()?.isDynamic())) || kan[kan.length - 2];
  }
};
