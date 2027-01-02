// De deur aan de westkant van de grote zaal in het wrak (schipbinnen.js): twee zware helften in de donkere doorgang waar de sleepsporen heen lopen. Erachter is de zaal van de octopus-baas (zaalspel.js).
// Na het gesprek bij de rij is het licht uit. Daarna (fase 'donker') is alleen een beetje noodlicht over, en boven de deur gaat een rode lamp aan. Kling wijst erheen. Loop je ertegenaan, of kies je "Push open", dan duwt hij de helften met twee handen open en loopt hij naar binnen. Aan het eind roept dit deel.klaar() aan.
// Alle maten zijn die van het wrak. De zaal leunt een beetje (scheef), dus de helften draaien in die scheve ruimte mee.
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { glad, klem, mix, plaats } from './stadbak.js';
import { moe } from './knip.js';
import { ALIEN, SchipKorf } from './schipvorm.js';
import { klink } from './paniek.js';
import { draaiStand } from './woestfilm.js';
const { a: A, b: B, c: C, d: D } = ALIEN, TAU = Math.PI * 2, X = -13.3 /* de voorkant van de deur */, HZ = 1.96 /* hier draaien ze */, HOOG = 5.0, WEST = -TAU / 4;
/* de tijden van de film: handen erop, duwen zonder dat er iets gebeurt, hij schiet los, langzaam open, de laatste duw, en naar binnen */ export const DUW = { op: .45, los: 1.75, kruip: 2.15, zwaai: 4.35, laat: 4.75, binnen: 5.0, zwart: 6.25, T: 7.0 }, RUIM = .66 /* zo ver staat hij van de deur */;
// hoe ver de deur open is (in graden) en hoe ver hij naar voren is gelopen, op tijd t
export const open = t => 3.5 * glad(DUW.los, DUW.los + .10, t) + 25 * glad(DUW.kruip, DUW.zwaai, t) + 52 * glad(DUW.zwaai, DUW.zwaai + 1.5, t), weg = t => .10 * glad(DUW.los, DUW.los + .15, t) + .82 * glad(DUW.kruip, DUW.zwaai + .25, t);

// een stap per been: [van, tot, naar], in meters die hij heeft afgelegd. Zo staat elke voet stil tot hij echt verzet wordt
const STAP = { Left: [.22, [[.34, .58, .74]]], Right: [-.42, [[.06, .30, .22], [.64, .88, 1.02]]] }, voet = (n, s) => { let [z, L] = STAP[n], h = 0; for (const [a, b, naar] of L) { const u = glad(a, b, s); if (u > 0 && u < 1) h = Math.sin(Math.PI * u); z = mix(z, naar, u); } return [z - s, h]; };
// de held duwt: diep door zijn benen, zijn rug naar voren, twee handen plat op de deur. Kijkt naar +z; draaiStand zet hem naar het westen
export function duwStand(t) {
  const s = weg(t), zet = glad(DUW.op, DUW.op + .5, t) /* hij zet kracht */, kruip = glad(DUW.los, DUW.kruip, t), klaar = glad(DUW.zwaai, DUW.laat, t), k = zet * (1 - klaar), beef = k * (1 - .6 * kruip) * Math.sin(t * 53), schok = Math.exp(-6 * Math.abs(t - DUW.los - .06)) * (t > DUW.los ? 1 : 0), arm = mix(.60, .74, klaar), g = open(t) / 360 * TAU, O = { t, w: glad(0, .3, t) * (1 - glad(DUW.laat, DUW.binnen, t)), zwaard: 0, om: 0, recht: 0, rap: 1.6, H: [0, .90 - .10 * k - .03 * schok + .002 * beef, -.10 * k + .06 * schok], yaw: 0, pit: 9 + 15 * k, rol: 0, rug: [7 + 10 * k + .5 * beef, 0, 0], kop: [0, -10 - 14 * k + .8 * beef, 0], gezicht: [.75 * k, .2 * k, .25 * schok], voet: {}, hand: {} };
  for (const [n, z] of [['Left', 1], ['Right', -1]]) { const [vz, h] = voet(n, s); O.voet[n] = { A: [z * .15, .115 + .09 * h + (vz < -.2 ? .05 : 0), vz], yaw: z * 9, p: 34 * glad(-.12, -.45, vz), vast: h < .05 }; O.hand[n] = { p: [z * .15, -.42, .06], krom: 8, w: 1, g: { p: [z * (.24 + .9 * (1 - Math.cos(g))), 1.24 + .03 * (z > 0) + .003 * beef, Math.min(arm, .58 + 1.66 * Math.sin(g) - s + .02)], v: [z * .10, .80, .22], h: [0, 0, 1], pool: [z * .8, -.9, -.2] } }; }
  return draaiStand(O, WEST);
}

export class SchipDeur {
  constructor(bi, { V, scheef, Bak, stof }) { Object.assign(this, { bi, V, scheef, Bak, stof, t: 0, g: 0 }); this.H = []; }
  get w() { return this.bi.w; }
  get S() { return this.bi.S; }
  // de twee helften, elk een eigen vorm met hetzelfde licht als de zaal. L = de lampen van de zaal
  *maak_(ouder, L, kl, rust) {
    const { V } = this; for (const s of [-1, 1]) {
      const k = new SchipKorf(93 + s, this.scheef), m = s * HZ / 2, b = HZ - .03, tand = y => s * (.05 + (Math.round(y / .62) % 2 ? .10 : 0)); k.ruis = .08;
      k.wig([X - .16, V + HOOG / 2, m], [.30, HOOG, b], B); /* drie dikke platen erop, schuin naar het midden */ for (const [y, h, kleur] of [[.85, 1.45, D], [2.45, 1.45, A], [4.05, 1.45, D]]) k.pantser([[X, V + y - h / 2, s * .10], [X, V + y - h / 2, s * (HZ - .08)], [X, V + y + h / 2, s * (HZ - .08)], [X, V + y + h / 2, s * .10]], [X - 2, V + y, m], kleur, { h: .10, rand: .04, schuin: .07 });
      /* de naad in het midden: tanden die in elkaar grijpen */ for (let i = 0; i < 8; i++) { const y = .35 + i * .62; k.wig([X + .04, V + y, tand(y)], [.20, .46, .17], C, { top: [1, .9] }); }
      /* scharnieren, en krassen van binnenuit waar het metaal bol staat */ for (const y of [.7, 2.5, 4.3]) { k.staaf([X + .05, V + y - .24, s * (HZ - .04)], [X + .05, V + y + .24, s * (HZ - .04)], .10, C, 7); k.wig([X + .07, V + y, s * (HZ - .42)], [.07, .20, .72], C); } k.wig([X + .12, V + (s > 0 ? 3.1 : 1.7), s * 1.05], [.16, .62, .74], D, { top: [.5, .5], r: [0, 0, 0] });
      if (moe()) yield; const e = yield* k.los_(), bak = new this.Bak(e, L, kl, rust); yield* bak.reken_(); const q = new T.Mesh(e, this.stof()); q.matrixAutoUpdate = false; q.frustumCulled = false; ouder.add(q); this.H.push({ s, bak, q }); if (moe()) yield;
    }
    this.zet(0);
  }
  // de lijst eromheen zit in de zaal zelf: de rode lamp boven de deur (groep 9) hoort daarbij
  lamp_(k, gr) { const { V } = this; k.wig([X + .22, V + 5.72, 0], [.42, .34, 1.25], D, { top: [.8, .9] }); k.uit([[X + .30, V + 5.53, -.46], [X + .52, V + 5.53, -.46], [X + .52, V + 5.53, .46], [X + .30, V + 5.53, .46]], [X, 99, 0], '#ff5a36', { gloed: 2.6, fase: gr(9) }); k.uit([[X + .44, V + 5.60, -.46], [X + .44, V + 5.60, .46], [X + .44, V + 5.80, .46], [X + .44, V + 5.80, -.46]], [X - 9, V + 5.7, 0], '#ff4a2a', { gloed: 2.2, fase: gr(9) }); }
  // draai de helften g graden open, van je af. De zaal is scheef, dus: eerst recht zetten, dan draaien, en weer scheef
  zet(g) { this.g = g; const { V } = this, Z = new T.Matrix4().set(1, -.025, 0, .025 * V, 0, 1, 0, 0, 0, -.055, 1, .055 * V, 0, 0, 0, 1), U = Z.clone().invert(); for (const { s, q } of this.H) { const h = s * (HZ - .04), M = new T.Matrix4().makeTranslation(X, 0, h).multiply(new T.Matrix4().makeRotationY(s * g / 360 * TAU)).multiply(new T.Matrix4().makeTranslation(-X, 0, -h)); q.matrix.copy(Z).multiply(M).multiply(U); q.matrixWorldNeedsUpdate = true; } }
  botsen(Z) { /* de deur zelf, en daarachter een klein donker hok met een vloer */ const { w } = this, { V } = this; this.dicht_ = w.doos(X - .1, V + 2.6, 0, [.5, 5.4, 4.2], 0, { klim: false }); Z(this.dicht_); Z(w.doos(-15.3, V - .5, 0, [3.4, 1, 4.4], 0, { klim: false })); Z(w.doos(-16.7, V + 2.6, 0, [.6, 5.4, 4.6], 0, { klim: false })); for (const s of [-1, 1]) Z(w.doos(-15.2, V + 2.6, s * 2.3, [3.4, 5.4, .6], 0, { klim: false })); /* de omgevallen balk ernaast */ Z(w.doos(-12.35, V + 2.4, -3.35, [.7, 4.8, 1.0], 0, { klim: false })); }
  weg() { const L = this.bi.lampen[2]; if (L?.eerst) { Object.assign(L, L.eerst, { k: [...L.eerst.k0] }); L.eerst = null; this.punt(L); } this.zet(0); this.t = 0; this.film = null; this.duwT = 0; this.tipT = 0; this.rood = 0; if (this.S.held.vlucht?.deur) this.S.held.vlucht = null; }
  punt(l) { const p = this.w.stad.stad.los?.find(p => p.l === l); if (p) { p.position.set(l.x, l.y, l.z); p.color.setRGB(1, l.k0[1] / l.k0[0], l.k0[2] / l.k0[0]); } }
  kleur() { for (const { bak } of this.H) { bak.aan.set(this.bi.zl.aan); bak.kleur(); } }

  // ---------------- in het donker ----------------
  begin() {
    const { S, w, V, bi } = this; this.t = 0; this.duwT = this.tipT = 0; this.rood = 0; this.gedaan = new Set(); w.zetHeld({ x: bi.rijPlek[0], y: V, z: bi.rijPlek[1], yaw: WEST }); this.kamNa = 3; S.kling.zet(true); S.kling.voel('bang', 12);
    /* een van de vier lampen van de stad hangt nu rood boven de deur: dan valt het ook op hem */ const l = bi.lampen[2], q = w.wer(v3(X + 1.5, V + 4.1, 0)), O = w.stad.OFF; l.eerst = { x: l.x, y: l.y, z: l.z, r: l.r, k0: [...l.k0], zone: l.zone }; Object.assign(l, { x: q.x - O.x, y: q.y - O.y, z: q.z - O.z, r: 17, k0: [1.15, .20, .10], zone: 9 }); this.punt(l);
  }
  een(t, id, f) { if (this.t >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  geluid(id, k, o) { klink(this.S, id, k, { pos: this.w.wer(v3(X, this.V + 2, 0)), ver: 30, ...o }); }
  stap(dt) {
    const { S, w, V, bi } = this, p = w.p; this.t += dt; bi.zwart(1 - glad(.25, 1.5, this.t)); this.een(.5, 'sleept', () => this.geluid('M49', .8, { toon: .85 })); /* dan springt de lamp boven de deur aan */ this.een(2.3, 'lamp', () => { this.geluid('M36', .5, { toon: .7 }); this.wijs(5); });
    if (this.film) { this.filmStap(); return; } if (S.riool.film || S.held.flauw || this.t < 1.2) return;
    const d = p.x - X, bij = d < 2.6 && Math.abs(p.z) < 2.3; if (bij) S.doen.bied({ id: 'wrakdeur', tekst: 'Push open', p: w.wer(v3(X + .3, V + 1.5, 0), this.dp ??= v3()), r: 2.9, doe: () => this.duw() });
    /* loop je er gewoon tegenaan, dan duwt hij ook */ const h = S.held, tegen = bij && d < .75 && h.hadInp && h.kijk.x < -.6; this.duwT = tegen ? this.duwT + dt : 0; if (this.duwT > .3) { this.duw(); return; } this.tipT += dt; if (!bij && this.tipT > 9) { this.tipT = 0; this.wijs(5); }
  }
  wijs(T_) { this.S.kling.wijs(this.w.wer(v3(X + .9, this.V + 2.2, 0)), T_, .6, 'op'); }
  /* wat de lampen nu doen */ licht(zl) { const u = glad(2.3, 2.45, this.t), h = this.t < 3.1 && Math.sin(this.t * 47) > .1 ? .35 : 1; this.rood = u * h * (.90 + .10 * Math.sin(this.t * 2.6)); for (let i = 0; i < 7; i++) zl.zet(i, .13); zl.zet(7, .35); zl.zet(8, 0); zl.zet(9, this.rood); }

  // ---------------- open duwen ----------------
  duw() {
    const { S, w, V, bi } = this; if (this.film) return; S.praten.stop(); S.praat.wis?.(); S.doen.weg(); S.kling.wijs(null); bi.zwart(0); this.t = Math.max(this.t, 4); this.gedaan = new Set(['sleept', 'lamp']); S.fig?.toneel?.zwaardWeg(); const x = X + RUIM; w.zetHeld({ x, y: V, z: 0, yaw: WEST }); this.kv = w.wer(v3(x + .75, V + 1.85, -.95)); this.dicht_.setEnabled(false); S.kling.vast = this.kv; S.kling.p.copy(this.kv); S.kling.voel('bang', 20); const af = w.wer(v3(x, V, 0)); this.af0 = af.x; bi.shot = 'duw'; bi.shotT = 0; this.ft = 0;
    S.held.vlucht = { deur: true, toneel: true, af, tijd: () => this.ft, stand: duwStand };
    this.film = bi.film = w.film('wrakdeur', DUW.T, { na: .01, wat: () => ({ x: this.ft > DUW.binnen ? -.42 : 0, z: 0, wacht: this.ft <= DUW.binnen, blokY: WEST, blik: WEST }), klaar: () => this.af_() });
  }
  een2(t, id, f) { if (this.ft >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  filmStap() {
    const { S, w, V, bi } = this, t = this.ft = this.film?.t ?? this.ft; const h = S.held.vlucht; bi.shotT = t; this.zet(open(t)); if (h?.deur) { h.af.x = this.af0 - weg(t); const L = S.held.lijf; /* zijn lijf gaat mee, dan staat hij straks al goed als hij zelf gaat lopen */ L.setTranslation({ x: h.af.x, y: L.translation().y, z: h.af.z }, true); S.held.zetSnel?.({ x: 0, y: 0, z: 0 }); }
    this.een2(DUW.op, 'kracht', () => this.geluid('M24', .30, { toon: .55, lang: 1.2 })); this.een2(DUW.los, 'los', () => { this.geluid('J34', .9, { toon: .5 }); S.film.schud = Math.max(S.film.schud, .02); }); this.een2(DUW.kruip, 'kruip', () => this.geluid('M24', .75, { toon: .7, lang: 2.6 })); this.een2(DUW.zwaai + .1, 'zwaai', () => { this.geluid('M49', 1, { toon: .7 }); });
    /* zijn handen laten los: vanaf hier loopt hij zelf, het donker in */ this.een2(DUW.binnen, 'binnen', () => { S.held.vlucht = null; }); { /* Kling blijft vlak achter zijn schouder */ const q = w.p; w.wer(v3(q.x + .80, V + 1.85, -.95 + .55 * glad(DUW.zwaai, DUW.zwart, t)), this.kw ??= v3()); this.kv.lerp(this.kw, .10); } S.kling.vast = this.kv; S.kling.kijkt = w.wer(v3(X - 3, V + 2.2, 0), this.kk ??= v3()); bi.zwart(glad(DUW.zwart - .55, DUW.zwart + .1, t));
  }
  af_() { const { S, bi } = this; if (bi.fase === 'klaar') return; bi.fase = 'klaar'; bi.film = this.film = null; S.held.vlucht = null; S.kling.vast = S.kling.kijkt = null; bi.zwart(1); this.w.deel?.klaar?.(); }
  /* je gaat ergens anders heen terwijl hij nog duwt */ stop() { const { S } = this; if (!this.film) return; this.film = null; S.held.vlucht = null; S.kling.vast = S.kling.kijkt = null; }
  erna() { if (this.kamNa > 0) { this.kamNa--; this.S.cam.yaw = WEST + Math.PI; this.S.cam.pitch = .08; } }
}
// het beeld: schuin achter hem. Gaat de deur open, dan schuift het naar het midden en kijk je mee het donker in
export const DEURSHOT = V => ({ duw: u => { const k = glad(2.6, 5.6, u); return [[X + 3.3 + .3 * k - .05 * u, V + mix(1.05, 1.35, k), mix(2.35, .55, k)], [X + mix(.35, -.6, k), V + mix(1.22, 1.38, k), mix(-.10, -.05, k)], mix(44, 46, k)]; } });
