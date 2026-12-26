// De laatste klap op de krokodil, in het filmpje (GENADE in rioolkaart.js): hij klimt op de kop en loopt naar de snuit (kopklim.js), heft langzaam het zwaard en steekt. De kop zwiept hem de lucht in (lancering.js), en met de val steekt hij het zwaard er met twee handen doorheen de grond in. Daarna trekt hij het eruit en springt hij ernaast.
// Hier staat waar hij en het zwaard zijn, als deel van aanval.js. Zijn houding komt uit rughouding.js (dezelfde als bij de neushoorn). Wat de krokodil doet staat in krokowond.js, de camera en het geluid in genade.js.
import { CFG, V } from './fysica.js';
import { GENADE as G } from './rioolkaart.js';
import { STEEK } from './steek.js';
import { kantel as slinger, klimStand, kopTop } from './kopklim.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), VOOR = .34; // zo ver voor zijn voeten gaat het zwaard erin
// het heft (links, omhoog, naar voren vanaf zijn voeten) en waar de kling heen wijst
const ZIJ = { h: [-.24, 1.10, .34], d: [-.10, .10, .98] }, LAAG = { h: [-.02, 1.00, .36], d: [0, -1, .10] }, HOOG = { h: [-.02, 1.84, .20], d: [0, -1, .10] }, VAL = { h: [-.01, 1.02, .38], d: [0, -1, .08] }, DIEP = { h: [0, .28, VOOR], d: [0, -1, 0] }, ERUIT = { h: [-.03, 1.10, .38], d: [0, -1, .04] }; /* DIEP: het heft blijft zo hoog boven de snuit dat hij er gehurkt met twee handen bij kan */
const tussen = (a, b, k) => { const m = (x, y) => x.map((v, i) => v + (y[i] - v) * k), d = m(a.d, b.d), l = Math.hypot(...d) || 1; return { h: m(a.h, b.h), d: d.map(x => x / l) }; };

// zijn hele lijf slingert mee als het beest spartelt: om zijn voeten heen, opzij (rol) en naar voren (buig). Zwaard en handen gaan precies zo mee
const kantel = (s, [x, y, z]) => { const [r, b] = s.kantel || [0, 0], a = x * Math.cos(r) - y * Math.sin(r), c = x * Math.sin(r) + y * Math.cos(r); return [a, c * Math.cos(b) - z * Math.sin(b), c * Math.sin(b) + z * Math.cos(b)]; };

export const DoodsteekRegels = {
  // kant = aan welke kant van de kop hij erop klimt en straks weer op de grond staat (1 = links van de krokodil)
  doodsteekStart(o, kant) {
    if (this.zwem) this.zwemUit?.(); this.los(); if (this.klap) this.klapWeg(); this.stopRol?.(); const p = this.pos(); Object.assign(this, { slag: null, prik: null, kwak: null, rond: null, sliding: null, slaanBuf: 0, slaanLater: false, steekWil: false, klim: null, omverT: 0, wankelT: 0, dashT: 0, zweeft: false, boog: null, duik: null }); if (this.wapen !== 'zwaard') { this.wapenVorig = this.wapen; this.wapen = 'zwaard'; this.wapenWil = null; this.ev.push({ t: 'wapen', naar: 'zwaard' }); }
    this.geenBots(o.rb, true); const w = { aanval: true, twee: true, op: 0, vuist: false, fase: 'vlucht', t: 0, w: 0, uitT: 0, n: null, d: null, hand: null, rel: null, diep: 0, gat: 9 };
    this.aanval = { o, b: o.rb, rug: true, dood: true, fase: 'rug', kop: 1, kant, twee: false, vuist: false, t: 0, dt: 0, plat: 0, neer: 0, op: 1, hef: 0, hop: 0, deel: 'klim', f: { ...this.kijk }, zw: w }; Object.assign(this, { opGrond: false, grond: null, luchtT: CFG.coyote, gesprongen: true, kort: false, sprongT: 0, klimWacht: .4 });
    /* tot hij eraf springt ligt elke beweging vast (kopklim.js): vluchthouding.js zet hem op zijn botten. Hieronder loopt zijn gewone houding door, die neemt het bij de sprong over */ const r = o.robot, S = r.S, F = () => this.wereld.riool?.film, plek = (x, y, z) => { const s = Math.sin(r.yaw), c = Math.cos(r.yaw), N = r.kopN; x *= kant; return [N.x + c * x + s * z, N.y + y, N.z - s * x + c * z]; }, C = { kant, yaw: 0, dip: 0, k: plek, kop: (x, y, z) => { const q = S.kopPunt(o, { x: x * kant, y, z }); return [q.x, q.y, q.z]; }, bek: z => Math.max(0, z - .57) * Math.tan(.56 * (r.bek || 0)) };
    this.vlucht = { af: { x: 0, y: 0, z: 0 }, tijd: () => (F()?.t ?? 0) + (this.restT?.() || 0), stand: t => { C.yaw = r.yaw * 180 / Math.PI; C.dip = r.kopV ? r.kopV.p.y - r.kopN.y : 0; return klimStand(t, C); } };
  },
  doodHop(n, T, boog, p) { /* de sprong ernaast */ const s = this.aanval; Object.assign(s, { hop: n, deel: 'heen', u: 0, dt: 0, T, boog, p0: { ...p }, f0: { ...s.f }, neer: 0, op: 0 }); Object.assign(this, { opGrond: false, grond: null, luchtT: CFG.coyote, gesprongen: true, kort: false, sprongT: 0, klimWacht: .4 }); this.ev.push({ t: 'aanval', deel: 'vlucht', rug: true }); },
  // waar hij moet staan (p), waar het zwaard erin gaat of waar hij naar kijkt (m), en welke kant hij op staat (f)
  doodPlek(s) {
    const o = s.o, r = o.robot, S = r.S, f = { x: Math.sin(r.yaw), y: 0, z: Math.cos(r.yaw) }, op = q => ({ x: q.x, y: q.y + CFG.zweefhoogte, z: q.z }); if (s.hop !== 3) { const m = S.kopPunt(o, S.snuitPlek), q = S.kopPunt(o, { x: 0, y: kopTop(S.snuitPlek.z - VOOR), z: S.snuitPlek.z - VOOR }); return { f, m, p: op(q) }; }
    const q = S.naastPlek(o, s.kant), n = { x: f.x * .86 + f.z * s.kant * .5, y: 0, z: f.z * .86 - f.x * s.kant * .5 }; return { f: n, m: V.add(q, n, 4), p: op(q) };
  },
  doodZwaard(p, s, w, q) { const f = s.f, w3 = a => { a = kantel(s, a); return { x: f.z * a[0] + f.x * a[2], y: a[1], z: -f.x * a[0] + f.z * a[2] }; }; s.op0 = w3([0, CFG.zweefhoogte, 0]); w.hand = V.add(V.sub(p, s.op0), w3(q.h)); w.d = V.norm(w3(q.d)); w.rel = V.sub(w.hand, p); },
  stapDood(dt, i, p, v) {
    const s = this.aanval, w = s.zw, F = this.wereld.riool?.film; s.t += dt; s.dt += dt; w.t += dt; if (F?.soort !== 'genade') { this.vlucht = null; this.aanvalWeg(); return v; } const t = F.t, K = this.doodPlek(s), naar = (q, max) => { const e = V.sub(q, p), l = V.len(e); return l > 1e-4 ? V.mul(e, Math.min(1 / dt, max / l)) : { x: 0, y: 0, z: 0 }; }, kijk = () => { this.kijk = { x: s.f.x, z: s.f.z }; this.front = { ...this.kijk }; this.kijkSlot = Math.max(this.kijkSlot, .12); };
    if (this.vlucht && t >= G.af) this.vlucht = null; /* op dat moment springt het beeld naar een andere camera */
    if (s.deel === 'klim') { // zijn lijf gaat mee met de houding. Net voor hij stilstaat begint zijn gewone houding er al onder, die neemt het straks over
      const O = this.vlucht.stand(t), a = O.yaw * Math.PI / 180; s.f = { x: Math.sin(a), y: 0, z: Math.cos(a) }; kijk(); if (t >= G.hef - .30) { s.deel = 'sta'; s.dt = 0; this.steek = w; } return naar({ x: O.H[0], y: O.H[1] - .80 + CFG.zweefhoogte, z: O.H[2] }, 6);
    }
    w.w = Math.min(1, w.w + dt / .26);
    if (s.deel === 'heen') {
      const u = s.u = Math.min(1, s.u + dt / s.T), a0 = Math.atan2(s.f0.x, s.f0.z), a = a0 + kort(Math.atan2(K.f.x, K.f.z) - a0) * glad(.05, .85, u); s.f = { x: Math.sin(a), y: 0, z: Math.cos(a) }; kijk(); this.doodZwaard(p, s, w, tussen(ERUIT, ZIJ, glad(.1, .9, u))); const wil = V.add(V.add(s.p0, V.sub(K.p, s.p0), u), { x: 0, y: s.boog * 4 * u * (1 - u), z: 0 });
      if (u < 1) return naar(wil, 60); s.dt = 0; { w.fase = 'uit'; w.uitT = STEEK.uit; this.aanval = null; this.naLos = { b: s.b, t: .5 }; Object.assign(this, { sprongT: 9, luchtT: 0, gesprongen: false, kijkSlot: .3 }); this.ev.push({ t: 'aanval', deel: 'klaar' }); return { x: 0, y: -2, z: 0 }; }
    }
    s.f = K.f; kijk(); { const r = s.o.robot, a = t - G.steek, sp = s.deel === 'rust' || s.deel === 'trek' ? r.spartel || 0 : 0; s.kantel = slinger(a, sp); const q = kantel(s, [0, CFG.zweefhoogte, 0]); s.voet = K.p; K.p = V.add(K.p, { x: s.f.z * q[0] + s.f.x * q[2], y: q[1] - CFG.zweefhoogte, z: -s.f.x * q[0] + s.f.z * q[2] }); } const vast = naar(K.p, s.deel === 'sta' ? 1.5 : 24);
    if (s.deel === 'sta') { /* beide armen samen langzaam omhoog, in een beweging. Boven rekt hij zich nog iets verder uit */ const u = klem((t - G.hef - .10) / (G.hoog - G.hef), 0, 1); s.hef = u * u * u * (u * (6 * u - 15) + 10); s.twee = true; this.doodZwaard(p, s, w, tussen(LAAG, HOOG, s.hef + .03 * glad(G.hoog, G.prik, t))); if (t >= G.zwiep && this.vlucht) { s.deel = 'lucht'; s.dt = 0; } return vast; }
    if (s.deel === 'lucht') { /* omhoog gezwiept en weer omlaag: zijn lijf volgt de vaste baan */ const O = this.vlucht?.stand(t); this.doodZwaard(p, s, w, HOOG); if (t >= G.stoot) { s.deel = 'neer'; s.dt = 0; } return O ? naar({ x: O.H[0], y: O.H[1] - .80 + CFG.zweefhoogte, z: O.H[2] }, 40) : vast; }
    if (s.deel === 'neer') { const u = klem(s.dt / G.steekT, 0, 1), k = u * u * (1.6 - .6 * u); s.neer = k; this.doodZwaard(p, s, w, tussen(tussen(HOOG, VAL, k), tussen(VAL, DIEP, k), k)); /* voor zijn borst langs */ if (k > .3) w.fase = 'in'; if (u >= 1) { s.deel = 'rust'; s.dt = 0; w.diep = .7; this.ev.push({ t: 'raak', soort: 'doorboor', rug: true, kill: true, pos: { ...K.m }, richt: { x: 0, y: -1, z: 0 }, stof: s.o.stof, k: s.o.k }); } return vast; }
    if (s.deel === 'rust') { this.doodZwaard(p, s, w, DIEP); if (t >= G.trek) { s.deel = 'trek'; s.dt = 0; } return vast; }
    const u = klem(s.dt / G.trekT, 0, 1); s.op = glad(0, .78, u); this.doodZwaard(p, s, w, tussen(DIEP, ERUIT, glad(.20, 1, u))); /* eerst komt zijn lijf omhoog, zijn armen trekken strak, en dan schiet het zwaard eruit */ if (u >= 1 && t >= G.af) { s.twee = false; w.fase = 'vlucht'; this.doodHop(3, G.T3, .75, p); } return vast;
  }
};
