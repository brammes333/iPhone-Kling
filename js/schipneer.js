// De film van het neerstorten, na het derde schot: het schip tolt brandend weg, komt laag over het dak met het kanon, draait boven de smog, duikt over de poort het kanaal in en ploegt naar het huis toe, met Pinch ervoor (zin 103 tot 108). Aan het eind ligt het wrak er (schipwrak.js).
// Waar het schip is zegt neer(t) in schipbaan.js. this.T is de tijd van dat schip. Die loopt meestal gelijk, maar elk stuk zegt zelf hoe hard (r): zo wacht het schip op een zin, en gaat het wegrennen langzamer dan echt.
// Een film is een rij stukken: { s: beeld, r: hoe hard de tijd van het schip loopt, tot: tot welke tijd van het schip, z: zin, T: minstens zo lang, na: stilte erna, doe: aan het begin, bij: elk beeld }. Een stuk is klaar als zijn zin echt uitgesproken is, dus er kunnen later stemmen bij.
// deel = het stadsdeel van de missie (stadmissie.js): deel.stad, deel.schip, deel.wrak, deel.pinch. Overslaan mag altijd: rond() zet alles op zijn eindplek.
import * as T from 'three';
import { v3, TAU } from './rioolbak.js';
import { LICHT, STOF, glad, klem, mix, plaats } from './stadbak.js';
import { BODEM, gooi, kanaalY } from './stadkaart.js';
import { NEER, neer, punt } from './schipbaan.js';
import { SchipKorf } from './schipvorm.js';
import { Walm, klapWolk } from './schip.js';
import { Gezicht } from './gezicht.js';
import { klink } from './paniek.js';
// waar de held en Kling staan (dezelfde plek als erna in stadmissie.js), waar Pinch begint, waar hij neerkomt, en waarover hij valt
const DAK = 15.43, H = { x: 44.2, z: 26.7, yaw: .15 }, KL = [45.01, DAK + 1.6, 27.28], KL0 = [43.42, DAK + 1.92, 27.05], /* in het begin zweeft hij aan de andere kant van de held */ PIN = { x: 32, z: 66 }, PLOF = { x: 18.55, z: 75.05 }, BROK = { x: 17.72, z: 75.12 }, G = Math.PI / 180, N_PLAAT = 34, STOFKL = ['#c79c6e', '#a87d55'], kort = a => Math.atan2(Math.sin(a), Math.cos(a)), los = (a, b) => a + (b - a) * Math.random();

// de held duikt in elkaar met zijn armen over zijn hoofd. Alleen getallen, vluchthouding.js zet het op zijn botten. w = hoe ver
export function dukStand(t, w, kijk = 0) {
  const tr = .012 * Math.sin(t * 31); return { t, w, zwaard: 1 - glad(.05, .5, w) /* aan zijn riem: zijn handen zijn nodig */, om: 0, recht: 0, rap: 2, H: [.0, .50, -.10], yaw: 8, pit: 40, rol: 4, rug: [30, 0, 5], kop: [8 + kijk, -46, 6], gezicht: [.7, .8, .3], voet: { Left: { A: [.17, .12, .16], yaw: 14, p: 0, vast: true }, Right: { A: [-.17, .14, -.20], yaw: -8, p: 22, vast: true } }, hand: Object.fromEntries([['Left', 1], ['Right', -1]].map(([n, s]) => [n, { p: [.10, .10, .18], krom: 34, w: 1, g: { kop: [s * .115 + tr, .20, -.03], v: [-s * .8, .25, -.55], h: [0, -1, -.2], pool: [s * .9, -.1, .5] } }])) };
}

export class SchipNeer {
  constructor(deel) {
    this.deel = deel; this.S = deel.S; this.stad = deel.stad; const g = this.g = new T.Group(); deel.stad.g.add(g); g.visible = false; this.stof = new Walm(g, 96, false, 6); this.fel = new Walm(g, 70, true, 7);
    /* betonplaten die omhoog schieten: een vorm, elke plaat wordt elk beeld opnieuw neergezet */ const k = new SchipKorf(5), d = gooi(371); k.met(STOF.beton, () => { for (let i = 0; i < N_PLAAT; i++) { const b = d.tus(.7, 2.0), l = d.tus(.7, 2.2); k.wig([0, 0, 0], [b, d.tus(.22, .42), l], ['#a08c77', '#95816c', '#ab9781', '#8d7a66', '#7d654e'][i % 5], { top: [d.tus(.8, 1), d.tus(.8, 1)] }); } }); const e = k.los(); this.basis = e.attributes.position.array.slice(); this.per = this.basis.length / N_PLAAT; e.attributes.position.setUsage(T.DynamicDrawUsage); this.pM = new T.Mesh(e, deel.stad.stad.stof); this.pM.frustumCulled = false; g.add(this.pM); this.pP = e.attributes.position; this.platen = Array.from({ length: N_PLAAT }, () => ({ t: 99, p: v3(), v: v3(), a: v3(0, 1, 0), h: 0, w: 0, ligt: false })); this.pi = 0; this.driehoeken = this.basis.length / 9;
    /* het brok waar hij over struikelt */ const kb = new SchipKorf(6); kb.met(STOF.beton, () => { kb.wig([0, .07, 0], [.46, .17, .30], '#95816c', { top: [.75, .7], r: [.1, .5, .06] }); kb.wig([.06, .04, .42], [.24, .10, .22], '#8d7a66', { top: [.7, .7], r: [0, 1.1, 0] }); }); this.brok = new T.Mesh(kb.los(), deel.stad.stad.stof); this.brok.position.set(BROK.x, BODEM, BROK.z); g.add(this.brok);
    /* een waas van stof voor het hele beeld */ if (typeof document !== 'undefined') { const w = this.wz = document.createElement('div'); w.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle at 50% 60%,#cda377,#a3784f);opacity:0;pointer-events:none;z-index:4;display:none'; (document.getElementById('app') || document.body).append(w); } this.gezicht = new Gezicht(this.S, n => n === 'pinch' ? deel.pinch : null); this.bezig = false; this.legPlaten();
  }
  waas(k) { this.wk = k; const e = this.wz; if (!e) return; e.style.display = k > .004 ? 'block' : 'none'; e.style.opacity = klem(k); }
  wer(p, uit = v3()) { const O = this.stad.OFF ?? this.stad.g.position; return uit.set(p[0] + O.x, p[1] + O.y, p[2] + O.z); }
  zetHeld() { const s = this.stad; s.veilig = { x: H.x, y: DAK, z: H.z, yaw: H.yaw }; s.neer(this.S.held); }
  schud(k) { this.S.film.schud = Math.max(this.S.film.schud, k); }

  // ---------------- begin en eind ----------------
  begin(klaar) {
    const { S, deel } = this, sch = deel.schip, st = this.stad; S.praten.stop(); S.praat.wis?.(); S.doen.weg(); this.klaar_ = klaar; this.bezig = true; this.g.visible = true; this.brok.visible = false; this.stof.leeg(); this.fel.leeg(); for (const q of this.platen) q.t = 99; this.legPlaten(); this.gn = new Set();
    /* zijn baan begint precies waar hij nu is, met de vaart die hij nu heeft */ const er = sch.g.visible && sch.P.lengthSq() > 1; sch.toon(true); this.van = er ? sch.stand : null; if (sch.schild > 0) sch.breekSchild(); this.T = 0; this.r = 1; this.duk = this.dukW = 0; this.t = 0; this.nat = 0; this.wissel = false; this.vt = 0; this.oog = () => S.camera.position.clone();
    this.zetHeld(); this.kv = this.wer(KL0); this.kNaar = KL0; S.kling.vast = this.kv; S.kling.voel('bang', 9); this.pinchKlaar(); deel.wrak.zetStand('weg');
    const P = deel.pinch, nee = () => {}, L = [
      { s: 'tol', r: 1, tot: 2.1, doe: () => { klink(S, 'M29', .85, { toon: .8 }, nee); }, bij: () => { this.op('m0', .05, () => this.laatsteKlap(0)); this.op('m1', .65, () => this.laatsteKlap(1)); this.op('m2', 1.35, () => this.laatsteKlap(2)); } },
      { s: 'gezichten', r: 1, tot: 3.45 },
      { s: 'over', r: 1, tot: 6.0, bij: () => { this.op('duik', 3.75, () => { this.dukW = 1; this.kNaar = [H.x - .30, DAK + .95, H.z - .42]; }); this.st_(this.T > 4.0 && this.T < 4.85 ? .42 : 1); this.op('laag', 4.1, () => { klink(S, 'M33', 1, {}, nee); this.schud(.10); }); this.op('op', 5.35, () => { this.dukW = 0; this.kNaar = KL; }); } },
      { s: 'na', r: 1, tot: 7.3, doe: () => { this.st_(1); this.dukW = 0; } },
      /* Pinch. Achter hem komt het schip terug uit de smog */ { s: 'pinch', r: .92, tot: 10.93, z: ['pinch', 'Relax! It is still really far away!', 'pinch', 3.0], doe: () => { if (deel.drones?.aan && !deel.drones.weg) deel.drones.weg = .01; this.T = Math.max(this.T, 8.1); P.doe({ gez: 'dom', L: 'rust', R: 'rust', kijk: null, kop: [0, 0, 0], stoer: 0, snel: 1 }); }, bij: t => { this.opT('stoer', .12, () => P.doe({ gez: 'stoer', L: 'heup', R: 'wijs', kop: [-.12, 0, .10], stoer: 1 })); this.opT('wuif', 1.7, () => P.doe({ gez: 'trots', R: 'klaar', klik: 1, kop: [-.05, 0, -.12] })); /* praat hij nog, dan komt het schip wat langzamer */ this.r = this.zegt() ? mix(.92, .30, glad(8.8, 10.3, this.T)) : .95; } },
      { s: 'poort', r: 1, tot: 11.96, doe: () => { P.doe({ klik: 0, stoer: 0 }); }, bij: () => { this.op('raak', 11.32, () => { klink(S, 'M30', 1, {}, () => S.geluid.klap?.(1)); this.raak(); }); } },
      { s: 'kade', r: .30, tot: 12.30, bij: () => { this.op('klap', 12.0, () => { this.schud(.34); const q = this.q; for (const x of [-14, -7, 0, 7, 14, 20]) for (const s of [-1, 1]) for (const n of [0, 1]) this.wolk(punt(q, x + los(-2, 2), -4.6, s * (9 + 3 * n)), 5 + 2 * n, 7 + 4 * n, [los(-3, 1), 4, s * (6 + 5 * n)], .85, 3.8, '#d9b182'); for (let i = 0; i < 16; i++) this.spat([this.q.p[0] - los(8, 26), BODEM + .3, los(63, 70)], 13); this.schiet(punt(q, 0, -5, 8), 5, 9, 3); this.schiet(punt(q, 0, -5, -8), 5, 9, 3); }); } },
      /* hij draait zich om, en rent */ { s: 'schrik', r: .06, T: 1.15, doe: () => { P.doe({ gez: 'schrik', L: 'klaar', R: 'klaar', kop: [0, 0, 0], kijk: () => this.wer(punt(this.q, 20, 0)) }); this.pk.kijkom = 1; }, bij: () => this.opT('om', .62, () => { this.pk.kijkom = 0; P.doe({ kijk: null }); }) },
      { s: 'ren', r: .28, z: ['pinch', 'IT IS NOT FAR AWAY!', 'pinch', 2.4], T: 2.4, max: 13.3, na: 0, bij: t => { /* duurt zijn zin langer, dan schuift het schip langzamer: het staat nooit stil achter hem */ this.r = klem((13.2 - this.T) / Math.max(.6, 2.9 - t), .07, .34); }, doe: () => { this.pk.ren = true; P.doe({ gez: 'schrik', L: 'klaar', R: 'klaar', kop: [-.2, 0, 0], lijf: [.35, 0], kijk: null, snel: 1.6 }); } },
      { s: 'renzij', r: .42, tot: 13.6, T: .9, doe: () => { P.doe({ L: 'loop', R: 'bots' }); } },
      { s: 'sprong', r: .62, tot: 14.6, T: 1.6, bij: t => { this.opT('hop', .34, () => { this.pk.hop = 0; this.pk.hv = { ...this.pk.p }; P.doe({ gez: 'schrik', L: 'hap', R: 'hap', lijf: [.2, 0], kop: [-.4, 0, 0] }); }); this.opT('plof', 1.10, () => { this.schud(.16); P.x.plet = .9; for (let i = 0; i < 5; i++) this.wolk([this.pk.p.x + los(-.4, .4), BODEM + .1, this.pk.p.z + los(-.4, .4)], .5, 1.6, [los(-1, 1), .5, los(-1, 1)], .5); }); if (t > .95) this.waas(glad(.95, 1.55, t)); } },
      /* stilte */ { s: 'stil', r: 1, T: 3.4, na: 0, doe: () => this.omwissel(), bij: t => { this.waas(1 - glad(.4, 2.9, t)); this.opT('kijk', 2.2, () => P.doe({ gez: 'dom', kop: [-.45, 0, 0], L: 'rust', R: 'rust', lijf: [-.5, 0], kijk: this.oog })); } },
      { s: 'opstaan', r: 1, T: 2.3, na: 0, doe: () => { this.waas(0); this.pk.valW = 0; this.pk.wil = -Math.PI / 2; P.doe({ gez: 'dom', kop: [0, 0, 0], lijf: [0, 0], kijk: null }); }, bij: () => { this.opT('klop', .65, () => P.doe({ L: 'wrijf', R: 'rust', gez: 'dom', lijf: [.12, 0] })); this.opT('klop2', 1.1, () => { P.doe({ L: 'heup', R: 'bots' }); this.pof(); }); this.opT('klop3', 1.5, () => { P.doe({ L: 'bots', R: 'heup' }); this.pof(); }); } },
      { s: 'mijl', r: 1, T: 2.6, na: .55, z: ['pinch', 'Ha! Missed me by a mile!', 'pinch', 2.6], doe: () => { P.doe({ gez: 'trots', L: 'heup', R: 'wijs', lijf: [-.10, 0], kop: [-.1, 0, .12], stoer: 1 }); }, bij: () => this.opT('oog', .7, () => { deel.wrak.oogK = 1; }) },
      { s: 'stap', r: 1, T: 1.45, na: 0, doe: () => { P.doe({ gez: 'trots', L: 'loop', R: 'loop', stoer: 0, kop: [-.22, 0, 0], lijf: [-.08, 0] }); this.pk.stap = 0; }, bij: () => { this.opT('struik', .72, () => { this.pk.valW = 1; this.pk.valV = 5.2; P.doe({ gez: 'schrik', L: 'hap', R: 'hap' }); }); this.opT('bam', 1.0, () => { P.x.plet = .7; P.doe({ gez: 'au' }); this.schud(.05); for (let i = 0; i < 4; i++) this.wolk([this.pk.p.x - .5 + los(-.3, .3), BODEM + .08, this.pk.p.z + los(-.4, .4)], .3, 1.1, [los(-.8, .8), .4, los(-.8, .8)], .45); klink(S, 'M32', .65, { van: .5 }, () => S.geluid.klap?.(.25)); }); } },
      { s: 'gevallen', r: 1, T: 3.0, na: .7, z: ['pinch', '...That step was also closer.', 'pinch', 3.0], wacht: .55, doe: () => { P.doe({ gez: 'au', L: 'rust', R: 'rust', kop: [-.45, 0, .12], lijf: [-.55, 0], kijk: this.oog }); }, bij: () => this.opT('sip', .5, () => P.doe({ gez: 'sip' })) },
      /* en boven op het dak */ { s: 'klingdicht', r: 1, T: 3.6, na: .35, z: ['kling', 'He really cannot see how far away things are, with that one eye.', 'ernst', 4.6], doe: () => { this.duk = this.dukW = 0; S.kling.voel('grap', 8); } },
      { s: 'helddicht', r: 1, T: 2.0, na: 1.0, z: ['held', 'No. He really cannot.', 'gewoon', 2.4], doe: () => { this.kijkt = 'kling'; } }];
    this.R = L; this.i = -1; this.shot = L[0].s; this.shotT = 0; this.q = neer(0, this.van); this.film = st.film(this, 'neer', 900, { na: .02, /* geen overgang terug: dan vliegt de camera door zijn hoofd */ wat: () => ({ x: 0, z: 0, wacht: true, blokY: H.yaw + Math.PI }), klaar: over => this.rond(over) }); this.volgende();
  }
  volgende() { const b = this.b = this.R[++this.i]; if (!b) { if (this.film) this.film.t = this.film.T; return; } this.bT = this.naT = 0; this.gedaan = new Set(); this.r = b.r ?? 1; if (b.s !== this.shot) this.naarShot(b.s); this.spraak = null; if (b.z && !b.wacht) this.zeg(b.z); b.doe?.(); }
  zeg([wie, tekst, soort, T_]) { this.spraak = this.S.praat.zeg(tekst, soort, { wie, voor: 6, T: T_ + .4 }); if (wie === 'pinch' && this.deel.pinch) this.deel.pinch.zegt = this.spraak; }
  zegt() { return !!this.spraak && this.S.praat.heeft(this.spraak); }
  // een keer in de film, op tijd t van het schip. opT = op tijd t van dit stuk
  op(id, t, f) { if (this.T >= t && !this.gn.has(id)) { this.gn.add(id); f(); } } opT(id, t, f) { if (this.bT >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  naarShot(n) { this.shot = n; this.shotT = 0; } st_(k) { this.stad.tempo = k; }
  // klaar, of overgeslagen: hoe dan ook ligt het wrak er en is iedereen heel
  rond(over) {
    if (!this.bezig) return; this.bezig = false; const { S, deel } = this; if (over) { S.praat.wis?.(); if (S.praat.nu) S.praat.weg?.(S.praat.nu); } this.film = null; this.st_(1); this.waas(0); this.stof.leeg(); this.fel.leeg(); this.g.visible = false; if (S.held.vlucht?.neer) S.held.vlucht = null; S.kling.vast = S.kling.kijkt = null; if (S.fig) S.fig.filmKijk = null; S.film.schud = 0; this.donker(0);
    deel.schip.straal(0); deel.schip.toon(false); deel.wrak.zetStand('ligt'); const P = deel.pinch; if (P) { P.zegt = null; P.donker = 0; P.w.rotation.x = 0; P.doe({ gez: 'dom', L: 'rust', R: 'rust', kop: [0, 0, 0], lijf: [0, 0], kijk: null, stoer: 0, klik: 0, snel: 1 }); P.neer(this.wer([PLOF.x - 1.2, BODEM, PLOF.z]), -Math.PI / 2); } this.zetHeld(); this.klaar_?.(over);
  }
  // het schip is weg en het wrak ligt er. Dit gebeurt achter een dichte wolk stof
  omwissel() { if (this.wissel) return; this.wissel = true; const { deel, S } = this; this.T = NEER.T; deel.schip.toon(false); deel.wrak.zetStand('ligt'); for (const q of this.platen) q.t = 99; this.legPlaten(); this.brok.visible = true; const P = this.pk; P.p = { x: PLOF.x, y: 0, z: PLOF.z }; P.yaw = P.wil = -Math.PI / 2; P.ren = false; P.hop = null; P.val = P.valW = 1; P.v = 0; deel.pinch?.neer(this.wer([PLOF.x, BODEM, PLOF.z]), P.yaw); for (let i = 0; i < 26; i++) this.wolk([los(13, 26), BODEM + los(.2, 2.2), los(66, 86)], 4, 9, [los(-.9, .4), .25, los(-.4, .4)], .5, 5); klink(S, 'M50', .5, {}, () => {}); }

  // ---------------- stof, stukken en vuur ----------------
  wolk(p, maat, op = 1.6, v = [0, 0, 0], a = .62, T_ = 3, kl) { const i = Math.random() < .5 ? 0 : 1; this.stof.een(_p.set(...p), { v: _v.set(...v), op: op * .6, wijd: maat * .25, maat: maat * .8, naar: maat * los(1.9, 2.7), T: T_ * los(.7, 1.2), a, kleur: kl || STOFKL[i], kleur2: STOFKL[1], rem: 1.1 }); }
  pof() { const q = this.pk.p; for (let i = 0; i < 2; i++) this.wolk([q.x - .12 + los(-.1, .1), BODEM + los(.35, .7), q.z + los(-.2, .2)], .34, .8, [los(-.5, .1), .1, los(-.5, .5)], .75, 1.3); }
  laatsteKlap(n) { const s = this.deel.schip; if (!s.kapot[n]) s.motorKapot(n); else { const p = s.buiten(s.MM[n]); klapWolk(s.vuur, s.rook, p, 5, { v: s.V, n: .7 }); s.brokkelt(p, 5, 9); } this.schud(.07); }
  // betonplaten die omhoog schieten
  schiet(p, n, v, wijd = 2) { for (let i = 0; i < n; i++) { const q = this.platen[this.pi = (this.pi + 1) % N_PLAAT]; q.t = 0; q.ligt = false; q.p.set(p[0] + los(-wijd, wijd), Math.max(BODEM, kanaalY(p[0], p[2])) + .1, p[2] + los(-wijd, wijd)); q.v.set(los(-.55, .25), los(.7, 1.25), los(-.45, .45)).multiplyScalar(v); q.a.set(los(-1, 1), los(-.3, .3), los(-1, 1)).normalize(); q.h = los(0, 6); q.w = los(-6, 6); } }
  legPlaten() { const P = this.pP.array, B = this.basis, m = this.per; this.platen.forEach((q, i) => { const j0 = i * m; if (q.t > 90) { P.fill(-9999, j0, j0 + m); return; } _q.setFromAxisAngle(q.a, q.h); for (let j = j0; j < j0 + m; j += 3) { _a.set(B[j], B[j + 1], B[j + 2]).applyQuaternion(_q); P[j] = _a.x + q.p.x; P[j + 1] = _a.y + q.p.y; P[j + 2] = _a.z + q.p.z; } }); this.pP.needsUpdate = true; }
  platenStap(dt) { let n = 0; for (const q of this.platen) { if (q.t > 90 || q.ligt) continue; n++; q.t += dt; q.v.y -= 20 * dt; q.p.addScaledVector(q.v, dt); q.h += q.w * dt; const y = Math.max(BODEM, kanaalY(q.p.x, q.p.z)) + .16; if (q.p.y < y && q.v.y < 0) { q.p.y = y; if (q.v.y < -4) { q.v.y *= -.22; q.v.x *= .5; q.v.z *= .5; q.w *= .4; this.wolk([q.p.x, y, q.p.z], .8, 1, [0, 0, 0], .4, 1.4); } else { q.ligt = true; } } } if (n) this.legPlaten(); }
  // zijn neus boort zich in de bodem
  raak() { this.schud(.42); const q = this.q; for (let i = 0; i < 12; i++) this.wolk([los(50, 62), BODEM + .4, 76 + los(-8, 8)], 5, 6, [los(-7, 2), 4, los(-6, 6)], .8, 3.4); this.schiet([56, BODEM, 76], 12, 13, 4); for (let i = 0; i < 26; i++) this.vonk([los(52, 60), BODEM + .6, 76 + los(-6, 6)], 12); /* en water */ for (let i = 0; i < 14; i++) this.spat([los(50, 62), BODEM + .2, los(67, 72)], 11); klapWolk(this.fel, this.deel.schip.rook, v3(58, BODEM + 2, 76), 4, { n: .8 }); }
  vonk(p, v) { this.fel.een(_p.set(...p), { v: _v.set(los(-1, .35), los(.2, 1), los(-1, 1)).multiplyScalar(v), maat: .13, naar: .04, T: los(.4, 1.0), a: 1, fel: 4, kleur: '#fff0c8', kleur2: '#ff7a24', zwaar: 14, rem: .4, rek: .05, bodem: BODEM + .05 }); }
  spat(p, v) { this.stof.een(_p.set(...p), { v: _v.set(los(-.7, .3), los(.7, 1.2), los(-.6, .4)).multiplyScalar(v), maat: .5, naar: 2.2, T: los(.6, 1.1), a: .75, kleur: '#dfe3d2', kleur2: '#b9b397', zwaar: 17, rem: .5 }); }
  // terwijl hij over de bodem ploegt
  ploeg(dt) {
    const { T: t, q } = this; if (t < NEER.raak || t > NEER.ligt || this.wissel) return; const k = glad(NEER.ligt, 13.2, t), dT = dt * Math.max(.35, this.r); this.plT = (this.plT || 0) - dT; if (this.plT > 0) return; this.plT = .055; const n = t < 12 ? 20 : 17;
    for (const s of [-1, 1]) { const p = punt(q, los(n - 8, n + 1), -5, s * los(3, 7.5)); p[1] = Math.max(BODEM, kanaalY(p[0], p[2])) + .4; if (Math.random() < .5 + .5 * k) this.wolk(p, 2.2 + 2.6 * k, 2.4 * k + .4, [-3.5 * k + los(-1, 1), 1.2, s * (2 + 4 * k)], .66, 2.6); if (Math.random() < .55 * k) this.vonk(p, 9); if (Math.random() < .55 * k) this.schiet(p, 1, los(5, 9.5), 1.2); if (s < 0 && Math.random() < .6 * k) this.spat([p[0], BODEM + .2, los(66, 71)], 8); }
    /* de boeggolf */ if (Math.random() < .5 * k) { const p = punt(q, 23.5, -5, los(-4, 4)); this.schiet([p[0], BODEM, p[2]], 1, los(3, 6), 1); } this.schud(.03 + .09 * k);
  }

  // ---------------- Pinch ----------------
  pinchKlaar() { const P = this.deel.pinch; this.pk = { p: { x: PIN.x, y: 0, z: PIN.z }, yaw: -Math.PI / 2 + .25, wil: -Math.PI / 2 + .12, v: 0, val: 0, valW: 0, valV: 9, ren: false, hop: null, stap: null, kijkom: 0 }; if (!P) return; this.pk.yaw = Math.PI / 2; P.w.visible = true; /* hij heeft het licht achter zich: iets lichter, anders zie je zijn gezicht niet */ P.donker = -.25 - .75 * (this.stad.stad.uur || 0); P.zegt = null; P.w.rotation.order = 'YXZ'; P.w.rotation.x = 0; P.neer(this.wer([PIN.x, BODEM, PIN.z]), this.pk.yaw); }
  pinchStap(dt) {
    const K = this.pk, P = this.deel.pinch, p = K.p, t = this.T; if (!P) return; let v = 0, wil = K.wil; if (K.kijkom) wil = Math.PI / 2 + .5; if (this.b?.s === 'tol' || this.b?.s === 'gezichten' || this.b?.s === 'over' || this.b?.s === 'na') { wil = Math.PI / 2; }
    /* hij rent voor de neus uit: altijd een paar meter ervoor, en hij is zo dom om naar het midden te lopen */ if (K.ren && K.hop === null) { const n = punt(this.q, 23)[0] - 2.5, a = PIN.x, x = -Math.log(Math.exp(-a * 1.4) + Math.exp(-n * 1.4)) / 1.4, z = mix(PIN.z, PLOF.z - .3, glad(12.32, 13.4, t)); const ox = p.x, oz = p.z; K.renT = (K.renT || 0) + dt; const u = 1 - Math.exp(-Math.min(9, 1.5 + 9 * K.renT) * dt); p.x += (Math.min(p.x, x) - p.x) * u; p.z += (z - p.z) * u; v = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 1e-4); if (v > .2) wil = Math.atan2(p.x - ox, p.z - oz); v = Math.max(v, 1.5); }
    /* de sprong */ if (K.hop !== null) { K.hop += dt; const u = klem(K.hop / .76), a = K.hv; p.x = mix(a.x, PLOF.x, u); p.z = mix(a.z, PLOF.z, u); p.y = 1.15 * 4 * u * (1 - u) * .62 + mix(a.y, 0, u); wil = Math.atan2(PLOF.x - a.x, PLOF.z - a.z); K.val = glad(.1, .9, u); K.valW = 1; }
    else { p.y += (0 - p.y) * (1 - Math.exp(-12 * dt)); K.val += klem(K.valW - K.val, -dt * 1.5, dt * K.valV); }
    /* de ene stap na 'by a mile' */ if (K.stap !== null) { K.stap += dt; const s = klem(K.stap - .15, 0, .62) * .92 + .46 * glad(.70, 1.02, K.stap), x = PLOF.x - .10 - s; v = K.stap > .15 && K.stap < .77 ? 1.05 : 0; p.x = Math.min(p.x, x); }
    K.yaw += kort(wil - K.yaw) * (1 - Math.exp(-(K.ren ? 9 : 6.5) * dt)); P.w.rotation.x = 1.42 * K.val; const q = this.wer([p.x, BODEM + p.y + .10 * K.val, p.z], _w); if (K.val > .3) { /* zijn voeten horen bij hem, ook als hij ligt */ P.p.copy(q); P.yaw = K.yaw; P.v = 0; for (const f of P.voet) { const s = f.s * .098; f.p.set(q.x + s * Math.cos(K.yaw) - Math.sin(K.yaw) * .10 * K.val, q.y + (K.hop !== null ? .10 : .02 + .05 * K.val), q.z - s * Math.sin(K.yaw) - Math.cos(K.yaw) * .10 * K.val); f.yaw = K.yaw; f.u = 1; f.zw = false; } } else P.zet(q, K.yaw, v);
  }

  // ---------------- elk beeld ----------------
  // de schaduw van het schip over het dak: de zon gaat even weg
  donker(k) { const st = this.stad.stad; if (k <= 0 && !this.dkr) return; this.dkr = k > 0; st.licht(st.uur); if (k > 0) { LICHT.zonK.value.multiplyScalar(1 - .82 * k); st.zon.intensity *= 1 - .85 * k; st.rondom.intensity *= 1 - .35 * k; st.vul.intensity *= 1 - .5 * k; } }
  stap(dt) {
    if (!this.bezig || !this.film) return; const { S, deel } = this, b = this.b, sch = deel.schip; this.t += dt; this.bT += dt; this.shotT += dt; if (this.vers !== this.i) { this.vers = this.i; }
    /* het schip */ if (!this.wissel) { this.rn = (this.rn ?? 1) + (this.r - (this.rn ?? 1)) * (1 - Math.exp(-9 * dt)); let T_ = this.T + dt * (this.i ? this.rn : 1); if (b?.max) T_ = Math.min(T_, Math.max(this.T, b.max)); this.T = T_; this.q = neer(this.T, this.van); sch.zet(this.q.p, this.q.yaw, this.q.pitch, this.q.roll); sch.stap(dt, S.camera); this.ploeg(dt); /* zijn vuur: van ver een gerommel, boven het dak oorverdovend. In het kanaal neemt het ploegen het over */ const w = this.wer(this.q.p, this.hw ??= v3()); S.klank?.lus('M44', .8 * (1 - .55 * glad(11.2, 12.4, this.T)), { pos: w, ver: 45, vlug: .15 }); } else sch.stap(dt, S.camera);
    this.stof.dim = 1 - .55 * (this.stad.stad.uur || 0); this.stof.stap(dt, S.camera); this.fel.stap(dt, S.camera); this.platenStap(dt);
    /* hoe dicht hij boven het dak is: donker, trillen, en de wind trekt aan zijn cape */ { const [x, y, z] = this.q.p, d = Math.hypot(x - H.x, z - H.z), dak = b && this.i < 4 && this.T < 7.5 ? glad(32, 8, d) * glad(48, 30, y) : 0; this.donker(dak); if (dak > .05) this.schud(.02 + .16 * dak); }
    /* de held en Kling */ this.duk += klem(this.dukW - this.duk, -dt * 1.5, dt * 3.4); if (this.duk > 0) { if (!S.held.vlucht?.neer) { const a = v3().copy(S.p); a.y = this.wer([0, DAK, 0]).y; S.held.vlucht = { neer: true, af: a, tijd: () => this.t, stand: t => dukStand(t, glad(0, 1, this.duk)) }; } } else if (S.held.vlucht?.neer) S.held.vlucht = null; const kl = this.wer(this.kNaar || KL, _w2); this.kv.lerp(kl, 1 - Math.exp(-5 * dt)); this.kv.y += .0; S.kling.vast = this.kv; const ziet = !this.wissel ? this.wer(this.q.p, this.z_ ??= v3()) : this.wer([30, -7, 75], this.z_ ??= v3()); if (S.fig) S.fig.filmKijk = this.kijkt === 'kling' ? S.kling.p.clone() : ziet.clone(); S.kling.kijkt = b?.s === 'helddicht' ? null : b?.s === 'klingdicht' ? (this.kk ??= v3()).copy(S.p).lerp(S.camera.position, .55) : ziet;
    this.pinchStap(dt); b?.bij?.(this.bT, dt); if (!b || !this.film || b !== this.b) return; if (b.z && b.wacht && !this.spraak && this.bT > b.wacht) this.zeg(b.z); if (this.zegt() || b.z && !this.spraak) { this.naT = 0; return; } this.naT += dt; if (this.bT >= (b.T || 0) && this.naT >= (b.na ?? 0) && (b.tot === undefined || this.T >= b.tot)) this.volgende();
  }
  // de camera, in maten van de stad
  camera(t, P, L) {
    const b = SHOT[this.shot] || SHOT.tol, dt = klem(t - (this.camT ?? t), 0, .1); this.camT = t; if (b.gz) { const f = this.gezicht.zet(b, this.shotT, dt || 1 / 60, P, L); if (f) return f; } const [p, l, f] = (typeof b === 'function' ? b : SHOT.tol)(this.shotT, this); this.wer(p, P); this.wer(l, L); return f;
  }
}
const _p = v3(), _v = v3(), _a = v3(), _w = v3(), _w2 = v3(), _q = new T.Quaternion(), naar = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
// de beelden. u = hoe lang het beeld er al staat, m = de film (m.q = de stand van het schip, m.pk = Pinch)
const SHOT = {
  /* over de schouder van de held: het schip tolt weg */ tol: (u, m) => [[44.35 - .05 * u, DAK + 1.95, 23.05], naar(m.q.p, [H.x, DAK + 2.0, H.z + 4], .30), 58],
  /* hun gezichten, van voor het dak */ gezichten: (u, m) => [[43.95 + .06 * u, DAK + .98, 28.75 - .20 * u], [43.98, DAK + 1.62, 26.9], 48],
  /* hij komt recht over: de camera duikt mee en draait hem na */ over: (u, m) => { const d = glad(3.6, 4.4, m.T) * (1 - glad(5.2, 6, m.T)), [x, y, z] = m.q.p, p = [42.0 - .3 * d, DAK + mix(1.5, .62, d), 23.9]; const dx = x - p[0], dy = y - p[1], dz = z - p[2], h = Math.hypot(dx, dz), hoog = Math.min(dy / Math.max(h, .01), 1.55), yaw = Math.atan2(dx, dz); m.cy = m.cy === undefined || u < .02 ? yaw : m.cy + kort(yaw - m.cy) * .14; m.ch = m.ch === undefined || u < .02 ? hoog : m.ch + (hoog - m.ch) * .16; return [p, [p[0] + Math.sin(m.cy) * 10, p[1] + 10 * m.ch * .82, p[2] + Math.cos(m.cy) * 10], 72]; },
  na: (u, m) => [[41.2, DAK + 1.35 + .05 * u, 28.6 - .1 * u], naar(m.q.p, [H.x + 2, DAK + 2, H.z - 1], .14), 56],
  /* laag voor Pinch: achter hem de smog, en iets wat groter wordt */ pinch: (u, m) => [[PIN.x - 3.3 + .06 * u, BODEM + .30, PIN.z - .95], [PIN.x + 6.7, BODEM + 3.35, PIN.z - .85 + .10 * u], 38],
  poort: (u, m) => [[50.6, BODEM + 1.25, 58.6], naar(m.q.p, [60, -7, 74], glad(10.8, 11.5, m.T) * .72 + .1), 66],
  kade: (u, m) => [[27.5, 3.4, 47.6], [50 - 2 * u, -6.2, 73.5], 60],
  schrik: (u, m) => [[m.pk.p.x - 1.75, BODEM + .74, m.pk.p.z - .30], [m.pk.p.x + 1.4, BODEM + 1.02, m.pk.p.z + .62], 50],
  /* voor hem uit, achterstevoren */ ren: (u, m) => { const p = m.pk.p; return [[p.x - 2.0 - .1 * u, BODEM + .52, p.z - .15], [p.x + 2.2, BODEM + 1.45, p.z + 1.9], 56]; },
  /* van opzij: hoe klein hij is */ renzij: (u, m) => { const p = m.pk.p; return [[p.x - 2.4, BODEM + .9, p.z - 6.6], [p.x + 2.6, BODEM + 2.1, p.z + 1], 50]; },
  sprong: (u, m) => [[16.0, BODEM + .42, 73.1], [22.2, BODEM + 1.7, 75.6], 58],
  /* stilte: hij ligt plat, en alles achter hem is schip */ stil: u => [[14.4 - .06 * u, BODEM + 1.15, 72.6], [22, BODEM + 2.25, 75.9], 54],
  opstaan: u => [[15.6, BODEM + .85, 73.6], [19.6, BODEM + 1.5, 75.6], 50],
  mijl: u => [[15.95 + .05 * u, BODEM + .46, 73.72 + .03 * u], [18.95, BODEM + 1.12, 75.42], 41],
  stap: u => [[15.95, BODEM + .40, 73.0], [18.0, BODEM + .72, 75.2], 46],
  gevallen: (u, m) => { const p = m.pk.p; return [[p.x - 1.36 + .02 * u, BODEM + .29, p.z - 1.10], [p.x - .60, BODEM + .37, p.z - .05], 44]; },
  klingdicht: { gz: 'kling', naar: 'held', hoek: .36, hoog: -.12, ver: 1.3 }, helddicht: { gz: 'held', naar: 'kling', hoek: -.46, hoog: .02, ver: 1.1 }
};
