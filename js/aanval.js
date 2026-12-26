// Aan de haak op een vijand af: hij vliegt er plat door de lucht naartoe met zijn zwaard (of vuist) vooruit, doorboort hem en springt er meteen weer af.
// Is het een kill, dan duwt hij hem tegen de grond, landt erop en trekt het zwaard eruit. Van dichtbij wordt het een snelle stap en een steek.
// Hier staat waar zijn lichaam en het zwaard zijn. Zijn houding (aanvalhouding.js) en zijn arm (steekhouding.js) volgen.
import { CFG, V, sprongSnelheid } from './fysica.js';
import { STEEK } from './steek.js';
import { SCHADE, leeft } from './leven.js';
import { DoodsteekRegels } from './doodsteek.js';
import { RugRegels } from './rugsteek.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, KLING = .80, KNOK = .05, OP = { x: 0, y: 1, z: 0 };
export const AANVAL = {
  snel: 22, op: .06, kracht: 300, dichtbij: 2.5,             // vliegen in m/s, even afzetten, hoe hard hij optrekt, en vanaf hoe dichtbij het een stap wordt
  uithaal: .10, stoot: .09,                                  // van dichtbij: arm naar achteren, en steken
  voor: [.60, .78], zij: [.19, .19], hoog: [.12, -.14],       // waar zijn hand is vanaf zijn midden: staand en vliegend
  lig: .90, clip: 'SprStand', clipF: .5,                                                 // hoe plat hij ligt: de clip zelf ligt al schuin
  arm: .50, armOp: 28, greep: 24,                            // zijn arm: hoe lang, hoeveel graden hij schuin naar de kling toe loopt, en hoeveel het heft daarvoor in zijn vuist mag kantelen
  dik: .20, af: .11, bij: .80, sprong: 1.30, terug: 3.1, eruit: .08, uitV: 7, // dikte van zijn doel, voeten erop, hoe dicht hij dan bij het midden zit, en de sprong eraf
  rust: .12, trek: .50                                       // na een kill: even zitten, en het zwaard eruit
};
const FL = /* de fasen waarin hij los is van de grond */ { vlucht: 1, in: 1, af: 1, uit: 1, kill: 1, rug: 1 };

export const AanvalRegels = {
  ...RugRegels, ...DoodsteekRegels,
  // het midden van de borst van zijn doel, en een punt of richting die met zijn doel meedraait
  borst(o) { const S = o.robot?.S; if (S?.raakpunt) { const s = this.aanval; return V.add(o.rb.translation(), V.rot(o.rb.rotation(), s?.o === o && s.bl || S.raakpunt(o, this.pos()))); } /* zo groot dat hij hem aan de buitenkant raakt */ return V.add(o.rb.translation(), V.rot(o.rb.rotation(), { x: 0, y: o.borst ?? o.hy * .275, z: 0 })); },
  // zit hij eraan vast, dan wachten zijn knoppen tot hij weer los is. Wat hij in de tussentijd drukte, gebeurt daarna meteen
  aanvalInvoer(i) {
    const s = this.aanval, w = this.naAanval; if (this.opGrond) this.afKijk = false; if (w && (!s || s.fase === 'uit') && !(this.klap?.t < .15)) { this.naAanval = null; i = { ...i, ...w, doel: w.haak1 && !i.haak1 ? w.doel : i.doel, mikt: w.slaan1 && !i.slaan1 ? w.mikt : i.mikt }; }
    const k = this.klap; if (k && k.fase !== 'raak') return { ...i, spring: false, spring1: false, rol1: false, slaan1: false }; if (!(k ? k.t < .15 : s && (s.fase === 'af' || s.fase === 'kill' || s.rug))) return i; if (s) s.i = i; if (i.spring1 || i.rol1 || i.dash1 || i.haak1 || i.slaan1) { const n = this.naAanval ??= {}; for (const k of ['spring1', 'rol1', 'dash1', 'haak1', 'slaan1']) if (i[k]) n[k] = true; if (i.haak1) n.doel = i.doel; if (i.slaan1) n.mikt = i.mikt; } if (i.haak0 && this.naAanval) this.naAanval.haak1 = false;
    return { ...i, x: 0, z: 0, spring1: false, rol1: false, dash1: false, haak1: false, haak0: false, slaan1: false };
  },
  aanvalLos() { return !!this.aanval && !!FL[this.aanval.fase] && !this.aanval.staand; },
  // staat hij op een pop die weer overeind komt, dan hupt hij er zelf af
  popAf(v, dt) { const b = this.grond?.lijf, P = b && this.wereld.van?.(b)?.pop, k = this.kijk; if (!(P?.om > 0 && P.om < .04) || this.rolT > 0 || this.dashT > 0) return v; this.geenBots(b, true); this.naLos = { b, t: .3 }; Object.assign(this, { opGrond: false, grond: null, sprongT: 0, luchtT: CFG.coyote, gesprongen: true, kort: false, sprong: 'stand', kijkSlot: .4 }); this.ev.push({ t: 'sprong', soort: 'stand' }); return { x: -k.x * 2.6, y: sprongSnelheid(.7, dt), z: -k.z * 2.6 }; },
  // de haak zit vast in iets dat leeft
  aanvalStart(p) {
    const h = this.haak, o = h?.lijf && this.wereld.van?.(h.lijf); if (!leeft(o) || o.pop?.om || o.robot?.klein) return false; /* een lichte robot trekt hij naar zich toe */ const a = this.borst(o), x = a.x - p.x, z = a.z - p.z, l = Math.hypot(x, z), bij = V.len(V.sub(a, p)) < AANVAL.dichtbij, f = l > .15 ? { x: x / l, z: z / l } : { ...this.kijk }, vuist = this.wapen === 'vuisten'; if (this.rugKan(o)) return this.rugStart(o, p, f, vuist); /* versuft: bovenop hem */
    this.slag = null; this.slaanBuf = 0; this.slaanLater = this.steekWil = false; h.hop = !bij; this.geenBots(o.rb, true); this.steek = { aanval: true, vuist, fase: 'vlucht', t: 0, w: 0, uitT: 0, n: null, d: null, hand: null, rel: null, diep: 0, gat: 9 };
    this.aanval = { o, b: o.rb, fase: bij ? 'stap' : 'vlucht', staand: bij && this.opGrond, vuist, t: 0, plat: 0, stil: 0, f, zw: this.steek, L: vuist ? KNOK : KLING, diep: vuist ? KNOK : KLING }; this.ev.push({ t: 'aanval', deel: bij ? 'stap' : 'vlucht', vuist }); return true;
  },
  // stoppen: het touw is los, er zit iets in de weg of hij doet iets anders. Zijn vaart houdt hij
  aanvalWeg() { const s = this.aanval; if (!s) return; if (s.zw.fase === 'in') { s.zw.fase = 'uit'; s.zw.uitT = 0; } else if (s.zw.fase !== 'uit') { s.zw.fase = 'weg'; s.zw.uitT = 0; } this.aanval = null; this.naLos = { b: s.b, t: .05 }; },
  aanvalHand(s, d) { const k = s.plat, m = q => q[0] + (q[1] - q[0]) * k, f = s.f, u = d && k > 0 ? V.norm(V.add(V.mul({ x: f.x, y: 0, z: f.z }, 1 - k), d, k)) : { x: f.x, y: 0, z: f.z }; return V.add(V.add(V.mul(u, s.reik ?? m(AANVAL.voor)), { x: -f.z, y: 0, z: f.x }, m(AANVAL.zij)), OP, m(AANVAL.hoog)); },
  stapAanval(dt, i, p, v) {
    if (this.aanval.rug) return this.stapRug(dt, i, p, v); const A = AANVAL, s = this.aanval, w = s.zw, h = this.haak, a = this.borst(s.o); s.t += dt; w.t += dt; if (h?.st === 'vast') { h.pos = this.anker(); h.L = V.len(V.sub(p, h.pos)); h.reelT += dt; h.reelt = s.fase === 'vlucht'; }
    if (this.dashT > 0 || this.rolT > 0 || this.klim || this.omverT > 0 || s.o.stuk > 0 || s.t > 4) { if (h?.st === 'vast') this.los(); this.aanvalWeg(); return v; }
    { const x = a.x - p.x, z = a.z - p.z, l = Math.hypot(x, z); if ((s.fase === 'vlucht' || s.fase === 'stap') && l > .5) s.f = { x: x / l, z: z / l }; this.kijk = { ...s.f }; this.front = { ...s.f }; this.kijkSlot = Math.max(this.kijkSlot, .12); }
    if (s.fase === 'vlucht' || s.fase === 'stap' || s.fase === 'in') return this.aanvalHeen(dt, p, v, s, w, a);
    if (s.fase === 'af') return this.aanvalAf(dt, p, v, s, w, a); if (s.fase === 'uit') { this.aanvalZwaard(s, w, klem(s.t / A.eruit, 0, 1) * (s.diep + .04)); if (s.t < A.eruit) return { x: -s.f.x * A.uitV, y: 1.2, z: -s.f.z * A.uitV }; w.fase = 'uit'; w.uitT = STEEK.uit; this.aanval = null; this.naLos = { b: s.b, t: .05 }; return { x: -s.f.x * A.terug, y: sprongSnelheid(A.sprong, dt), z: -s.f.z * A.terug }; }
    return this.aanvalKill(dt, i, p, v, s, w, a);
  },
  aanvalHeen(dt, p, v, s, w, a) {
    const A = AANVAL, vliegt = s.fase === 'vlucht' || s.fase === 'in' && !s.stap; if (vliegt && s.fase === 'vlucht' && this.haak?.st !== 'vast') { this.aanvalWeg(); return v; }
    if (vliegt) s.plat = Math.min(1, s.plat + dt / .15); else { s.stap = true; const T = s.t0 ?? s.t; s.reik = T < A.uithaal ? .30 - .38 * glad(0, A.uithaal, T) : -.08 + (A.voor[0] + .08) * glad(A.uithaal, A.uithaal + A.stoot, T); }
    let rel = this.aanvalHand(s, w.d), H = V.add(p, rel); if (s.fase !== 'in') { const e = V.sub(a, H), l = V.len(e); if (l > .25) w.d = V.mul(e, 1 / l); w.d ??= { x: s.f.x, y: 0, z: s.f.z }; if (!vliegt) w.d = V.norm({ x: s.f.x, y: klem(w.d.y, -.5, .5), z: s.f.z }); } const d = w.d; w.rel = rel; w.hand = H; w.w = Math.min(1, w.w + dt / (vliegt ? .12 : .07));
    let gat = V.dot(V.sub(a, H), d) - A.dik - s.L; w.gat = gat; if (s.fase !== 'in' && gat <= 0) { if (s.stap && s.t < A.uithaal) gat = .01; else { if (s.o.robot) s.bl = s.o.robot.S.raakpunt(s.o, p); s.fase = 'in'; s.t0 = s.t; w.fase = 'in'; w.w = 1; const q = V.inv(s.b.rotation()), c = s.b.translation(), m = V.add(a, d, -A.dik); s.lok = V.rot(q, V.sub(m, c)); s.dl = V.rot(q, d); this.ev.push({ t: 'aanval', deel: 'punt', pos: m, vuist: s.vuist }); } }
    if (s.fase === 'in') { s.t0 += dt; const m = this.aanvalPunt(s); w.diep = klem(s.L - V.dot(V.sub(m.p, H), d), w.diep, s.diep); w.hand = V.add(m.p, d, -(s.L - w.diep)); if (w.diep >= s.diep - .02 || s.t0 - s.t > 1 || s.stap && s.t0 > .5) return this.aanvalRaak(p, v, s, w, a); }
    if (vliegt) { // recht op hem af. Vlak boven de grond blijft hij hangen, en zit er iets in de weg, dan houdt het op
      if (s.t < A.op) return { x: v.x * .9, y: Math.max(v.y, 1.5), z: v.z * .9 }; const wil = V.mul(d, A.snel), g = this.straalNeer(p.x, p.y, p.z, 1.2); if (g !== null && g < .72) wil.y = Math.max(wil.y, (.72 - g) * 20); const e = V.sub(wil, v), l = V.len(e), st = A.kracht * dt; v = l > st ? V.add(v, e, st / l) : wil; this.trek = CFG.massa * 40; this.G = 2;
      s.stil = V.len(this.snel()) < 4 && s.t > .2 ? s.stil + dt : 0; if (s.stil > .2) { this.los(); this.aanvalWeg(); return { x: v.x * .2, y: 0, z: v.z * .2 }; } return v; }
    const T = Math.max(.02, A.uithaal + A.stoot - (s.t0 ?? s.t)), af = (a.x - p.x) * s.f.x + (a.z - p.z) * s.f.z - (A.voor[0] + A.dik), sn = klem(af / T, -7, 13), vy = this.opGrond ? v.y : klem((a.y - A.hoog[0] - p.y) * 12, -9, 9); return { x: s.f.x * sn, y: vy, z: s.f.z * sn };
  },
  aanvalPunt(s) { const q = s.b.rotation(); return { p: V.add(s.b.translation(), V.rot(q, s.lok)), d: V.norm(V.rot(q, s.dl)) }; },
  // het zwaard zit in zijn doel en gaat daarmee mee. uit = hoe ver hij het er al uit getrokken heeft
  aanvalZwaard(s, w, uit = 0) { const m = this.aanvalPunt(s); w.d = m.d; w.hand = V.add(m.p, m.d, -(s.L - s.diep) - uit); w.diep = Math.max(0, s.diep - uit); w.rel = V.sub(w.hand, this.pos()); return m; },
  // de kling zit er tot het handvat in: schade, en het touw laat vanzelf los
  aanvalRaak(p, v, s, w, a) {
    const soort = s.vuist ? 'vliegstoot' : 'doorboor', f = { x: s.f.x, y: 0, z: s.f.z }, kill = s.o.leven.nu <= Math.min(SCHADE[soort], s.o.robot?.S.maxSchade?.(s.o) ?? Infinity); w.diep = s.diep; this.wereld.tref(s.o, soort, f, kill ? 1.5 : .3); this.ev.push({ t: 'raak', soort: 'doorboor', vuist: s.vuist, kill, pos: a, richt: { ...w.d }, stof: s.o.stof, k: s.o.k }); if (this.haak) this.los();
    s.fase = kill ? 'kill' : 'af'; s.staand = false; s.t = 0; s.plat0 = s.plat; this.opGrond = false; this.grond = null; this.luchtT = CFG.coyote; this.gesprongen = true; this.kort = this.zweeft = false; this.boog = this.duik = null; this.dubbel = this.luchtDash = true; this.klimWacht = .4; this.aanvalZwaard(s, w); return { x: v.x * .3, y: v.y * .3, z: v.z * .3 };
  },
  // geen kill: voeten ertegen en meteen achteruit weg, met een salto
  aanvalAf(dt, p, v, s, w, a) {
    const A = AANVAL, f = s.f; this.aanvalZwaard(s, w); s.plat = s.plat0 * (1 - glad(0, A.af * .8, s.t)); if (s.t < A.af) { const e = V.sub({ x: a.x - f.x * A.bij, y: a.y - .15, z: a.z - f.z * A.bij }, p), l = V.len(e), m = Math.min(l * 26, 14); return l > 1e-3 ? V.mul(e, m / l) : { x: 0, y: 0, z: 0 }; }
    s.o.pop && this.wereld.popKlap(s.o, { x: f.x, y: 0, z: f.z }, 1.15); s.fase = 'uit'; s.t = 0; Object.assign(this, { saltoT: .75, sprong: 'salto', kort: false, dashWacht: 0, sprongT: 0, gesprongen: true, klimWacht: .4, dubbel: true, luchtDash: true, uitT: 0, vl: null, afKijk: true }); this.kijk = { ...f }; this.ev.push({ t: 'flip' }, { t: 'aanval', deel: 'af', vuist: s.vuist, pos: V.add(a, f, -A.dik) });
    return { x: -f.x * A.uitV, y: 1.2, z: -f.z * A.uitV }; /* eerst recht achteruit, zodat de kling er in zijn eigen lijn uit gaat, dan omhoog */
  },
  // wel een kill: hij blijft eraan, gaat mee naar de grond en zit er gehurkt bovenop
  aanvalKill(dt, i, p, v, s, w, a) {
    const A = AANVAL, f = s.f; if (s.o.robot) { const r = s.o.robot.S.rug, k = glad(0, .42, s.t), m = (a, b) => V.add(V.mul(a, 1 - k), b, k); s.lok0 ??= s.lok; s.dl0 ??= s.dl; s.lok = m(s.lok0, { x: r.x, y: r.y + A.dik, z: r.z }); s.dl = V.norm(m(s.dl0, { x: 0, y: -1, z: 0 })); a = V.add(s.b.translation(), V.rot(s.b.rotation(), m(s.bl, r))); } /* een neushoorn kantelt niet: hij springt zelf met zijn zwaard naar de rug */ const q = s.landT === undefined ? 0 : klem((s.landT - A.rust) / A.trek, 0, 1), m = this.aanvalZwaard(s, w, Math.max(.20 * Math.min(1, s.diep / .8) * (s.neer || 0), glad(0, 1, q) * (s.diep + .06))), neer = glad(.05, .92, -m.d.y); s.neer = Math.max(s.neer || 0, neer); s.plat = (s.plat0 || 0) * (1 - s.neer); s.op = glad(.35, 1, q);
    const I = s.i || i, bew = Math.hypot(I.x, I.z) > .35 || !!this.naAanval; if (s.t > .15 && bew && s.neer > .5 || s.landT > A.rust + A.trek) { this.ev.push({ t: 'aanval', deel: 'klaar' }); this.aanval = null; w.fase = q > .9 ? 'weg' : 'uit'; w.uitT = 0; this.geenBots(s.b, false); this.naLos = null; this.sprongT = 9; this.opGrond = false; this.luchtT = 0; this.gesprongen = false; if (s.o.robot) { this.geenBots(s.b, true); this.naLos = { b: s.b, t: .3 }; Object.assign(this, { sprongT: 0, luchtT: CFG.coyote, gesprongen: true, kort: false, sprong: 'stand', kijkSlot: .4 }); this.ev.push({ t: 'sprong', soort: 'stand' }); return { x: -f.x * 4.2, y: sprongSnelheid(.8, dt), z: -f.z * 4.2 }; } /* en van zijn rug af */ return { x: v.x * .2, y: 0, z: v.z * .2 }; }
    if (s.landT !== undefined) s.landT += dt; else if (s.neer > .97 || s.t > .9) { s.landT = 0; s.neer = 1; this.ev.push({ t: 'aanval', deel: 'land', pos: { ...a } }); }
    const k = s.neer, n = 1 - k, e = V.sub({ x: a.x - f.x * (1.0 * n + .20 * k), y: a.y + (A.dik + CFG.zweefhoogte) * k + .05 * n, z: a.z - f.z * (1.0 * n + .20 * k) }, p), l = V.len(e), sn = Math.min(l * 30, 20); return l > 1e-3 ? V.mul(e, sn / l) : { x: 0, y: 0, z: 0 };
  }
};
