// De zwerm in de rattenkamer: 15 ratten die in drie gulpen met het water mee uit een tweede buis komen, hoog in de wand naast de uitgang.
// Wat nog in de buis zit telt als kapot (o.stuk = Infinity): dan doet er verder niets iets mee. Alleen regels en getallen, zonder three.js. Wat je ziet en hoort staat in zwermbeeld.js.
import { KAMERS, ONDIEP } from './rioolkaart.js';
import { geefLeven, leeft } from './leven.js';
const K = KAMERS.muis, TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const ZWERM = {
  buis: { h: 0, y: 6.9, r: 1.35, uit: 1.3 },     // hoek in de kamer, hoogte van het hart, straal, en hoe ver de mond uit de wand steekt
  gulp: [3, 5, 7], om: [.36, .25, .17],          // hoeveel ratten per gulp, en hoeveel tellen ertussen
  lang: [1.2, 2.4], kort: [.4, 1.7],             // stil en daarna gerommel, na de sprong en als je hier opnieuw begint
  bol: 1.05,                                     // zoveel tellen voor het barst begint het rooster op te bollen
  bijna: 1, pas: 3, na: 12, aan: .9,             // de volgende gulp komt als er nog zoveel over zijn (niet eerder dan na 3 tellen), of na 12. Zo lang hoor je hem aankomen
  gooi: [4.6, 7.0], op: [1.0, 2.8], schud: .66,  // hoe hard ze eruit komen (voor het water uit, dan zie je ze) en omhoog, en hoe lang ze zich afschudden
  samen: 2, tussen: .5,                          // hooguit zoveel vallen er tegelijk aan, en nooit in dezelfde tel
  rond: [2.8, 5.2], bij: 1.0, los: .74, duw: 7   // hoe ver ze om je heen lopen, hoe dicht ze bij elkaar komen, en vanaf waar en hoe hard ze elkaar echt opzij duwen
};
const Z = ZWERM.buis, S_ = Math.sin(Z.h), C_ = Math.cos(Z.h);
export const AANTAL = ZWERM.gulp.reduce((a, b) => a + b, 0), RICHT = { x: -S_, z: -C_ }, MOND = { x: K.x + S_ * (K.r - Z.uit), y: Z.y, z: K.z + C_ * (K.r - Z.uit) };
export const VAL2 = { y: Z.y - Z.r + .40, voet: ONDIEP, v: [4.4, 2.3], barst: 1.0, zakt: 1.5, binnen: .25 }; // het water: zie WATERVAL in sprongfilm.js

export class Zwerm {
  constructor(riool) { this.r = riool; this.zet(); }
  get C() { return this.r.cirkel('rioolmuis'); }
  // alles zit nog achter het rooster en er gebeurt niets
  zet() { Object.assign(this, { loopt: false, klaar: false, t: -9, T0: 9, gulp: 0, gulpT: 99, aan: null, rij: [], eruit: 0, nul: 0 }); }
  // het begint (weer). kort = zonder de sprong ervoor
  begin(kort) { this.zet(); const [stil, rommel] = kort ? ZWERM.kort : ZWERM.lang; this.loopt = true; this.T0 = rommel; this.t = -stil - rommel; }
  // al verslagen: het water loopt nog, de buis is leeg
  leegAf() { this.zet(); Object.assign(this, { klaar: true, t: 99, gulp: 3, eruit: AANTAL }); }
  levend() { let n = 0; for (const o of this.C?.robots || []) if (leeft(o)) n++; return n; }
  // hoeveel er nog zijn, ook die nog in de buis zitten
  over() { return this.klaar ? 0 : AANTAL - this.eruit + this.levend(); }
  // hoort de teller in beeld? Zolang het gevecht duurt, en na de laatste rat nog 1,2 tel op 0. `loopt` blijft na het gevecht aan staan: daarom telt hier de fase, anders blijft hij de rest van het spel op 0 staan
  telt(dt) { this.nul = !this.loopt || this.r.film ? 0 : this.r.fase === 'muis' ? 1.2 : Math.max(0, this.nul - dt); return this.nul > 0; }
  leeg() { return this.klaar || this.loopt && this.eruit >= AANTAL && this.levend() === 0; }
  stap(dt, held) {
    if (!this.loopt || this.klaar || held.flauw) return; const C = this.C, R = this.r.w.vijanden, was = this.t, t = this.t += dt, langs = x => was < x && t >= x, zeg = (d, m) => this.r.zeg(d, m); if (!C?.aan) return;
    if (langs(-this.T0)) zeg('zwermRommel', { pos: { ...MOND } }); if (langs(0)) zeg('zwermBarst', { pos: { ...MOND } }); if (t < 0) return; this.gulpT += dt;
    if (!this.rij.length && this.gulp < ZWERM.gulp.length) {
      if (this.aan === null && (this.gulp === 0 || this.gulpT > ZWERM.pas && this.levend() <= ZWERM.bijna || this.gulpT > ZWERM.na)) { this.aan = this.gulp ? 0 : ZWERM.aan; if (this.gulp) zeg('zwermZwelt', { n: this.gulp, pos: { ...MOND } }); }
      if (this.aan !== null && (this.aan += dt) >= ZWERM.aan) { const n = ZWERM.gulp[this.gulp]; this.rij = Array.from({ length: n }, (_, i) => .12 + i * ZWERM.om[this.gulp]); zeg('zwermGulp', { n: this.gulp, aantal: n, pos: { ...MOND } }); this.gulp++; this.gulpT = 0; this.aan = null; }
    }
    while (this.rij.length && this.gulpT >= this.rij[0]) { this.rij.shift(); const o = C.robots[this.eruit++]; if (o) spuit(o, R); }
  }
}
// een rat komt met het water mee naar buiten: hij tuimelt gewoon als elk ander ding, tot hij op de vloer smakt
export function spuit(o, R) {
  const r = o.robot, k = r.i % 3 - 1, rnd = () => R.rnd() - .5, v = ZWERM.gooi[0] + (ZWERM.gooi[1] - ZWERM.gooi[0]) * R.rnd(), zij = k * 1.0 + rnd() * 1.6, x = k * .55; o.stuk = 0; o.nieuw = true; o.rb.setEnabled(true); geefLeven(o);
  Object.assign(r, { st: 'spoel', t: 0, yaw: Z.h + Math.PI, wakker: 1, op: true, naT: 1 + R.rnd() * .8, oog: .3, flits: 0, vliegt: false, trekt: 0, stilT: 0, uitT: 0, dood: false, tik: {}, vers: true, eruit: true }); r.S.begin?.(o, R); r.stuurt = true; R.stuur(o, false);
  o.rb.setTranslation({ x: MOND.x + RICHT.z * x, y: Z.y - Z.r + .45 + (r.i % 2) * .22, z: MOND.z - RICHT.x * x }, true); o.rb.setLinvel({ x: RICHT.x * v + RICHT.z * zij, y: ZWERM.op[0] + (ZWERM.op[1] - ZWERM.op[0]) * R.rnd(), z: RICHT.z * v - RICHT.x * zij }, true); o.rb.setAngvel({ x: rnd() * 16, y: rnd() * 10, z: rnd() * 16 }, true); R.zeg(o, 'spuit');
}

// hoe ze zich als zwerm bewegen: bij muis.js (alleen in een cirkel met zwerm: true)
export const MuisZwerm = {
  // ieder zijn eigen baan om hem heen, uit elkaar blijven, en af en toe over een ander heen
  zwermLoop(o, dt, R, held, ga, W) {
    const r = o.robot, C = r.C, p = held.pos(), q = o.rb.translation(), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1, a0 = Math.atan2(dx, dz); r.wis -= dt; r.hopT = (r.hopT || 0) - dt;
    if (r.wis <= 0) { r.wis = .7 + R.rnd() * 1.5; if (R.rnd() < .28) r.kant = -r.kant; r.rad = ZWERM.rond[0] + (ZWERM.rond[1] - ZWERM.rond[0]) * R.rnd() ** 1.4; r.vaart = .62 + .38 * R.rnd(); }
    const ver = l > r.rad + 2.5, a = a0 + r.kant * (ver ? .12 + .10 * Math.sin(r.i * 2.1) : klem(2.0 / l, .30, .95)), rad = ver ? l - 2.6 : r.rad; let x = p.x + Math.sin(a) * rad, z = p.z + Math.cos(a) * rad, sx = 0, sz = 0, ux = 0, uz = 0, voor = null; const vx = Math.sin(r.yaw), vz = Math.cos(r.yaw);
    for (const b of C.robots) { if (b === o || !leeft(b)) continue; const m = b.rb.translation(), ex = q.x - m.x, ez = q.z - m.z, e = Math.hypot(ex, ez); if (e > 1.5 || Math.abs(m.y - q.y) > .8) continue; const ruim = C.beurten?.includes(b) ? 1.45 : ZWERM.bij, w = Math.max(0, 1 - e / ruim) / (e || 1); sx += ex * w; sz += ez * w; { const los = ruim > ZWERM.bij ? 1.0 : ZWERM.los, u = Math.max(0, 1 - e / los) / (e || 1) * ZWERM.duw; ux += ex * u; uz += ez * u; } if (e < .62 && -(ex * vx + ez * vz) > .80 * e) voor = b; }
    if (voor && r.hopT <= 0 && q.y < o.hy + .05) { r.hopT = 1.1 + R.rnd() * 1.6; const v = o.rb.linvel(); o.rb.setLinvel({ x: vx * 4.2, y: 3.0, z: vz * 4.2 }, true); R.zeg(o, 'hup'); return; } /* er zit er een voor zijn neus: eroverheen */ if (q.y > o.hy + .10) return;
    x += sx * 3.2; z += sz * 3.2; if (l < 2.4) { const w = (2.4 - l) * 1.6 / l; x += dx * w; z += dz * w; } /* alleen wie aanvalt komt vlak bij hem */ { const cx = x - C.x, cz = z - C.z, c = Math.hypot(cx, cz), max = C.r - 1.0; if (c > max) { x = C.x + cx / c * max; z = C.z + cz / c * max; if (!ver && R.rnd() < 3 * dt) r.kant = -r.kant; } } ga({ x, z }, W.snel * (ver ? 1 : r.vaart)); if (ux || uz) { const v = o.rb.linvel(), u = Math.hypot(ux, uz), k = Math.min(1, 5 / u), [a, b] = R.binnen(o, v.x + ux * k, v.z + uz * k); o.rb.setLinvel({ x: a, y: v.y, z: b }, true); }
  }
};
