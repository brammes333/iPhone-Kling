// Terug in de kroeg na de neushoorn (KroegSpel.boven): de bar is leeg, op Vinnie na. Hij roept je, praat even met je, loopt voor je uit naar de deur in de linkermuur, doet hem open en gaat samen met je de trap op. Halverwege draait hij zich om. Bovenaan ga je zonder laadscherm de klas in (planspel.js, S.plekken.samen).
// Hoort bij kroegspel.js, dat alleen vraagt: in, klaar, stap, vrij, natuur, wat, raad, onthou en uit. Hoe de trap eruitziet staat in kroegtrap.js, wat ze zeggen in kroegboventekst.js.
// fase: wacht (hij poetst een glas), praat (het gesprek), loopt (door de bar), deur (hij doet open), trap (omhoog tot onder de lamp), wist (hij draait zich om), boven (het laatste stuk), weg (naar de klas).
import { glad, klem, v3 } from './rioolbak.js';
import { mix } from './plek.js';
import { moe } from './knip.js';
import { KROEG, verzakt } from './kroeg.js';
import { OPGANG, SPIL } from './kroegtrap.js';
import { kl, lu } from './deelgeluid.js';
import { NIET } from './kroegtekst.js';
import { I } from './instellingen.js';
import { HEUP } from './slangloop.js';
import { BORDJE, KOM, PRAAT, RAAD, ROEPT, RUST, TREDE, WIST } from './kroegboventekst.js';
const O = OPGANG, PI = Math.PI, TOP = O.x - O.n * O.d, EIND = TOP - O.bordes, kort = a => Math.atan2(Math.sin(a), Math.cos(a)), zacht = (k, dt) => 1 - Math.exp(-k * dt);
// ---------------- de trap zoals hij er echt staat ----------------
/* alles in de kroeg staat scheef (verzakt): dit zijn de echte voorkanten en bovenkanten van de treden. KAPOT = daar zet Vinnie zijn voet nooit op */ const KAPOT = 5, RAND = Array.from({ length: O.n + 1 }, (_, i) => verzakt(O.x - i * O.d + .0175, Math.min(O.n, i + 1) * O.r, O.z)[0]), top = (i, z = O.z) => verzakt(i < O.n ? O.x - (i + .5) * O.d : TOP - .4, Math.min(O.n, i + 1) * O.r, z)[1], midden = i => (RAND[i] + RAND[i + 1]) / 2;
// hoe hoog de vloer is op die plek: de kroeg, een trede of het bordes
export const hoog = (x, z) => { if (x > RAND[0]) return 0; for (let i = 0; i < O.n; i++) if (x > RAND[i + 1]) return top(i, z); return verzakt(Math.max(EIND, x), O.n * O.r, z)[1]; };
// ---------------- de trap zoals Vinnies voeten hem zien (v.trap, zie slangloop.js) ----------------
/* zijn schoen is een halve meter lang en een trede maar dertig centimeter diep. Naar boven staan zijn tenen net tegen de trede erboven (TEEN = van zijn enkel tot daar) en steekt zijn hak over de rand, naar beneden staat zijn hak tegen de trede achter hem en steken zijn tenen over de rand. rand = de voorkant van trede i op die plek, op = 1 met zijn neus naar boven, -1 naar beneden. AF = zover is zijn heup nog van zijn enkel als zijn voet neerkomt, BAAN = zijn kant van de trap */ const BAAN = 5.24, TEEN = .405, rand = (i, z) => verzakt(O.x - i * O.d + .0175, Math.min(O.n, i + 1) * O.r, z)[0], opTree = (i, z, op) => { const a = rand(i, z), b = a - .155; return op > 0 ? mix(b, i < O.n - 1 ? rand(i + 1, z) + TEEN : a + .06, op * (.65 + .35 * op)) : b + .065 * op; }, VOL = i => i + 1 === KAPOT ? i + 2 : i + 1, AF = i => i === 0 ? .32 : i === 1 ? .26 : i === KAPOT + 1 ? .13 : i === KAPOT + 2 ? .16 : .20, landt = i => RAND[0] - opTree(i, BAAN, 1) - AF(i);
export const trapVan = OFF => {
  const op = yaw => -Math.sin(yaw), vloerX = u => RAND[0] + (u > 0 ? .07 + .36 * u : .11); return {
    laatste: O.n - 1, tot: O.n - 1, voorste: -.45, uit: .40, q: p => RAND[0] - (p.x - OFF.x), mee: op, volgende: VOL, landt,
    /* op welke trede hoort een voet die hier staat? Nooit op de kapotte. -1 = de vloer onderaan, O.n = de vloer bovenaan */ bij(p, yaw) { const x = p.x - OFF.x, z = p.z - OFF.z, u = op(yaw); if (x > (vloerX(u) + opTree(0, z, u)) / 2) return -1; if (x < rand(O.n - 1, z) - .27) return O.n; let b = 0, l = 9; for (let i = 0; i < O.n; i++) { const d = Math.abs(opTree(i, z, u) - x); if (i !== KAPOT && d < l) { l = d; b = i; } } return b; },
    /* en daar zetten */ zet(p, i, yaw) { const x = p.x - OFF.x, z = p.z - OFF.z, u = op(yaw); if (i < 0) return this.vloer(p); if (i >= O.n) { p.x = OFF.x + Math.min(x, rand(O.n - 1, z) - .10); p.y = OFF.y + hoog(p.x - OFF.x, z); return p; } p.x = OFF.x + opTree(i, z, u); p.y = OFF.y + top(i, z); return p; }, vloer(p) { p.x = Math.max(p.x, OFF.x + RAND[0] + .43); p.y = OFF.y; return p; }
  };
};
/* en de vloeiende lijn waar zijn lijf langs omhoog gaat: bij elke trede waar hij zijn voet op zet precies zo hoog dat zijn achterste been bijna gestrekt is. x = waar hij staat, zijn heupen zitten daar HEUP voor */ const LIJN = (() => { const K = [[-1e3, 0], [landt(0) - .40, 0]]; let vorig = 0; for (let i = 0; i < O.n; i = VOL(i)) { K.push([landt(i), vorig + .045]); vorig = top(i, BAAN); } K.push([landt(O.n - 1) + .33, vorig]); return K; })(), lijn0 = q => { for (let i = 1; i < LIJN.length; i++) if (q < LIJN[i][0]) return mix(LIJN[i - 1][1], LIJN[i][1], (q - LIJN[i - 1][0]) / (LIJN[i][0] - LIJN[i - 1][0])); return null; }, lijfQ = q => { if (q < LIJN[1][0] - .2) return 0; let h = 0; for (let j = -4; j <= 4; j++) h += lijn0(q + j * .028) ?? hoog(Math.min(RAND[0] - q + HEUP, TOP), BAAN); return h / 9; }, lijf = x => lijfQ(RAND[0] - x + HEUP), omkijk = yaw => -PI / 2 + klem(kort(yaw + PI / 2), -.34, .34);

// ---------------- waar alles gebeurt ----------------
/* POETS = waar hij een glas staat te poetsen, voor de bar. BIJ = waar jij dan staat. DEUR = waar hij staat om de deur open te doen. HALT = onder de lamp, op trede TREDE_ en met zijn gezicht naar beneden (BOVENOP = daar komt hij aan, met zijn gezicht nog naar boven), HELD = waar jij dan staat */ const POETS = { x: -1.20, z: -2.35, yaw: .15 }, BIJ = { x: -.44, y: 0, z: -.45 }, DEUR = { x: -7.26, z: 4.72 }, TREDE_ = 9, HALT = opTree(TREDE_, BAAN, -1) - .075, BOVENOP = opTree(TREDE_, BAAN, 1) + .075, HELD = { x: midden(4), y: top(4, 5.98) + .02, z: 5.98 };
const naar = (a, b) => Math.atan2(b.x - a.x, b.z - a.z); BIJ.yaw = naar(BIJ, POETS); HELD.yaw = naar(HELD, { x: HALT, z: BAAN });
/* hoe hard hij loopt, door de deur en op het bordes (hal), en op de trap: een trede per stap. En hoe ver je achter mag blijven voor hij wacht, en weer verder gaat */ const GANG = { bar: 1.18, hal: 1.0, trap: .60, ver: 3.7, weer: 2.5 }, REN = 7.4;
const s = (a, b, k, l, f, T_ = 6) => u => { const q = glad(0, T_, u); return [[0, 1, 2].map(i => mix(a[i], b[i], q)), [0, 1, 2].map(i => mix(k[i], (l || k)[i], q)), f]; };
// de camera's, net als SHOT in kroegspel.js
export const BOVENSHOT = {
  bsamen: s([1.62, 1.72, -.42], [1.34, 1.72, -.62], [-.98, 1.55, -1.42], null, 50), bvinnie: { gz: 'vinnie', naar: 'held', hoek: -.42, hoog: -.12 }, bvinnie2: { gz: 'vinnie', naar: 'held', hoek: .50, hoog: -.10, ver: .94 }, bheld: { gz: 'held', naar: 'vinnie', hoek: .46, hoog: .10, ver: 1.0 }, bheld2: { gz: 'held', naar: 'vinnie', hoek: .52, hoog: .12, ver: .90 },
  bdeur: s([-4.55, 1.62, 4.35], [-4.95, 1.62, 4.55], [-8.4, 1.42, 5.62], null, 48), bmee: s([-3.15, 1.55, 1.00], [-3.00, 1.55, .80], [-.80, 1.55, -1.55], null, 46),
  theld: { gz: 'held', naar: 'vinnie', hoek: -.40, hoog: .26 }, theldboos: { gz: 'held', naar: 'vinnie', hoek: .30, hoog: .36, ver: .84 }, tvinnie: { gz: 'vinnie', naar: 'held', hoek: -.36, hoog: -.26, ver: .96 }, tvinnie2: { gz: 'vinnie', naar: 'held', hoek: -.18, hoog: -.30, ver: .90 }, /* het dichtste beeld op de trap */ tdicht: { gz: 'vinnie', naar: 'held', hoek: -.26, hoog: -.38, ver: .80, kant: .04 }, theldna: { gz: 'held', naar: 'vinnie', hoek: .34, hoog: .24, ver: .80 }, tsamen: s([-8.95, 2.25, 6.35], [-9.10, 2.32, 6.30], [-11.4, 3.10, 5.45], null, 54)
};

// ---------------- de botsvormen: de linkermuur met een gat, de deur, en de trap ----------------
export function* trapBots(sp) {
  const { x: X, z: Z } = KROEG, vast = { glad: true }, laag = { glad: true, doorkijk: true }, d = (x, y, z, m, o = vast, h = {}) => sp.doos(x, y, z, m, 0, { ...o, ...h }), a = 4.82, b = 6.52, w = Z + .5; if (moe()) yield;
  d(-X - .15, 2.3, (a - w) / 2, [.5, 5, a + w]); d(-X - .15, 2.3, (b + w) / 2, [.5, 5, w - b]); d(-X - .15, (O.h + 4.8) / 2, (a + b) / 2, [.5, 4.8 - O.h, b - a]); if (moe()) yield;
  sp.deur2Bots = d(SPIL[0], O.h / 2, (a + b) / 2, [.16, O.h, b - a + .1]); sp.deur2Open = d(-7.56, O.h / 2, 6.42, [1.66, O.h, .14], laag); sp.deur2Open.setEnabled(false); if (moe()) yield;
  /* de vloer onder de deur, met de drempel, en dan een blok per trede: de voorkant recht omhoog, de bovenkant zo scheef als de plank */ d(-8.85, -.25, 5.7, [.6, .5, 2.6]); d(-8.60, -.10, 5.7, [.42, .26, 1.7]); for (let i = 0; i < O.n; i++) { if (moe()) yield; const y = (top(i, 4.9) + top(i, 6.4)) / 2, h = y + .5, x0 = RAND[i], x1 = RAND[i + 1] - .04; d((x0 + x1) / 2, y - h / 2, 5.65, [x0 - x1, h, 2.6], vast, { ex: -Math.atan((top(i, 6.4) - top(i, 4.9)) / 1.5) }); }
  if (moe()) yield; d((TOP + EIND) / 2, O.n * O.r - .45, 5.7, [O.bordes, .5, 2.6]); sp.vloer(EIND - .2, 4.4, RAND[O.n] + .02, 7.0, 5, 2, (x, z) => verzakt(x, O.n * O.r, z)[1], vast);
  /* de muren (die aan de voorkant ligt voor de leuning), het schuine plafond, het plafond boven het bordes en de eindmuur */ if (moe()) yield; const lang = -8.9 - EIND + .3, m = (-8.9 + EIND - .3) / 2; d(m, 4, 4.62 - .16, [lang, 10, .3]); d(m, 4, 6.62 + .15, [lang, 10, .3]); if (moe()) yield; const h = Math.atan2(O.r, O.d), L = (O.n * O.d + .5) / Math.cos(h); d((O.x + TOP) / 2, O.n * O.r / 2 + 3.02 + .2 / Math.cos(h), O.z, [L, .4, 2.6], vast, { ez: -h }); d((TOP + EIND) / 2 - .1, O.n * O.r + 3.05 + .2, O.z, [O.bordes + .4, .4, 2.6]); d(EIND - .16, 5.2, O.z, [.3, 4, 2.6]);
  /* waar Vinnie staat te poetsen: alleen in deze stand */ sp.boenB = sp.paal(POETS.x, 1.2, POETS.z, .36, 2.4, laag); sp.boenB.setEnabled(false);
}

export class Boven {
  constructor(sp) { this.sp = sp; this.fase = 'uit'; this.onth = null; this.rust = RUST.poetst; this.hf = [['vinnie', 0, 0, .40, 2.4, 0, 1]]; }
  get S() { return this.sp.S; }
  get v() { return this.sp.wie.vinnie; }
  /* je loopt met hem mee */ get mee() { return /^(loopt|deur|trap|boven|weg)$/.test(this.fase); }
  /* waar hij is, in maten van de kroeg */ get vp() { const p = this.v.p, O_ = this.sp.OFF, q = this.vp_ ??= v3(); return q.set(p.x - O_.x, p.y - O_.y, p.z - O_.z); }
  /* voor natuur en zwaai in kroegspel.js: zijn hoofd is het enige in de zaal */ hoofden() { if (this.v) { const q = this.vp, h = this.hf[0]; h[1] = q.x; h[2] = q.z; h[4] = q.y + 2.4; } return this.v ? this.hf : []; }

  // ---------------- erin en eruit ----------------
  in() {
    const { sp } = this, kr = sp.kr, L = kr.los?.[7]; this.t = 0; this.fase = 'wacht'; this.w = null; this.al = this.onth?.bij === this.S.plekken.s ? this.onth : null; this.geroepen = !!this.al; this.gepraat = !!this.al?.gepraat; this.rust = RUST.poetst; this.roepT = 1.0; this.kijkT = this.lagT = 0; this.komT = -99; this.stand = 0; this.standT = 0; this.greepK = this.greepW = 0; this.gezegd = new Set(); this.qo = null; this.oogT = 2; this.klaar_ = false;
    if (L) { /* de lamp van de kelderdeur hangt zolang op de trap. Er komt er nooit een bij */ sp.l7 ??= L.position.clone(); this.lamp ??= { k: L.color.clone(), d: L.distance }; L.color.set('#ffb870'); } this.bots(true); this.hoek = this.hoekV = 0; this.deurT = -1; kr.deur2(0); sp.poort(true);
  }
  bots(aan) { const { sp } = this; for (const c of [sp.vinB, sp.donB, sp.sledB, sp.pinB]) c?.setEnabled(!aan); sp.boenB?.setEnabled(aan && !this.gepraat); sp.deur2Bots?.setEnabled(true); sp.deur2Open?.setEnabled(false); }
  // alles is geladen
  klaar() {
    const { sp, v } = this; this.klaar_ = true; if (!v) { /* zonder Vinnie zit je nooit vast: de deur staat open */ this.fase = 'boven'; this.gepraat = true; this.open(); return; } v.toon(true); v.kalm(); v.pas = (f, av) => this.stapKlank(av); const q = this.gepraat ? { ...DEUR, yaw: PI * .35 } : POETS; v.neer(sp.wer(v3(q.x, 0, q.z)), q.yaw); if (this.gepraat) { /* je was even buiten: hij staat bij de deur te wachten */ this.rust = RUST.rug; this.doe(RUST.rug); this.fase = 'deur'; } else { v.glas(true, 1); this.doe(RUST.poetst); }
  }
  // lamp 7: eerst een warm schijnsel op de dichte deur, dan zie je waar hij zit. Gaat hij open, dan hangt de lamp boven de trap, en valt zijn licht de bar in
  lampStap() { const { kr } = this.sp, L = kr.los?.[7]; if (!L) return; const a = this.hoek > .16 || this.fase === 'boven' || !this.sp.deur2Bots?.isEnabled(), /* bij de bar: van voren op zijn gezicht, anders is hij zwart tegen het aquarium. Wijst hij de deur aan, dan schijnt hij daar: dat wisselt precies met het beeld mee */ b = !a && /^(wacht|praat)$/.test(this.fase) && !(this.sp.f && this.sp.shot === 'bdeur'), k = a ? glad(.16, .60, this.hoek) : 1 - glad(.02, .15, this.hoek); const f = !!this.sp.f; if (a) f ? L.position.set(kr.trapLicht.x + .22, kr.trapLicht.y - .32, kr.trapLicht.z - .34) : L.position.set(kr.trapLicht.x, kr.trapLicht.y + .05, kr.trapLicht.z); else if (b) L.position.set(-.35, 2.35, -.95); else L.position.set(-7.05, 2.55, 5.45); L.distance = a ? 10 : b ? 4.6 : 4.2; /* loop je er vlak onderdoor, dan brandt hij zachter: anders ben je even helemaal wit */ const p = this.sp.p, d = (p.x - L.position.x) ** 2 + (p.y + 1.3 - L.position.y) ** 2 + (p.z - L.position.z) ** 2; L.intensity *= k * (a ? f ? 1.7 : Math.min(1.7, .42 + .27 * d) : b ? .50 : .42); }
  onthou() { this.onth = { bij: this.S.plekken.s, gepraat: this.gepraat }; }
  uit() {
    const { sp, v } = this, kr = sp.kr, L = kr?.los?.[7]; if (this.fase === 'uit') return; this.fase = 'uit'; this.w = null; if (v) { this.trapVoeten(false); delete v.pas; delete v.pols; v.pols_ = false; v.wil.zak = 0; this.bk = this.bd = 0; v.kalm(); v.doe({ kijk: null, nek: null }); v.zin = null; } if (L && this.lamp) { L.color.copy(this.lamp.k); L.distance = this.lamp.d; if (sp.l7) L.position.copy(sp.l7); } this.bots(false); sp.boenB?.setEnabled(false); kr?.deur2(0);
  }
  doe(g) { this.sp.doe('vinnie', g); }

  // ---------------- lopen ----------------
  // langs de punten P (in maten van de kroeg). Hij wacht als je achterblijft, kijkt om, en roept je na een tijdje
  gaan(P, v, yaw, klaar) { this.w = { P: P.map(p => [...p]), v, yaw, klaar, s: 0, stop: false }; this.lagT = 0; }
  loopStap(dt) {
    const { sp, v, w } = this, O_ = sp.OFF, p = v.p, q = this.vp, h = sp.p, H = { x: h.x, z: h.z }; if (this.om && w) return this.keerStap(dt); let yaw = this.kant ?? v.yaw, st = 0, rem = 1; const trap = !!v.trap && q.x < -8.6;
    if (w) {
      let [x, z] = w.P[0], dx = x - q.x, dz = z - q.z, l = Math.hypot(dx, dz); while (w.P.length > 1 && l < .42) { w.P.shift(); [x, z] = w.P[0]; dx = x - q.x; dz = z - q.z; l = Math.hypot(dx, dz); } let rest = l; for (let i = 1; i < w.P.length; i++) rest += Math.hypot(w.P[i][0] - w.P[i - 1][0], w.P[i][1] - w.P[i - 1][1]);
      const E = w.P.at(-1), ver = Math.hypot(H.x - q.x, H.z - q.z), voor = Math.hypot(H.x - E[0], H.z - E[1]) < Math.hypot(q.x - E[0], q.z - E[1]) + .3; w.stop = !sp.f && !voor && ver > (w.stop ? GANG.weer : GANG.ver);
      if (w.stop && (w.s || 0) < .15) { /* hij draait zich half om en kijkt waar je blijft. Op de trap doet zijn lange nek dat, en blijven zijn voeten staan */ this.lagT += dt; yaw = naar(q, H); if (trap) yaw = omkijk(yaw); if (this.lagT > 1.6 && this.t - this.komT > 13 && !this.S.praten.bezig && !this.S.praat.nu) { this.komT = this.t; sp.los(KOM); } } else if (!w.stop) { if (this.lagT > 0) { this.lagT = 0; if (!v.zin) this.doe(this.rust); } yaw = rest < .30 && w.yaw !== undefined ? w.yaw : Math.atan2(dx, dz); }
      const mis = kort(Math.atan2(dx, dz) - v.yaw); rem = klem(Math.cos(mis) * 1.25, 0, 1); /* op de trap keert hij zich eerst helemaal om, zet zijn voeten naast elkaar, en gaat dan pas verder */ if (trap && (w.s || 0) < .05) { w.los = (w.los || 0) + (Math.abs(mis) < .3 ? dt : 0); if (Math.abs(mis) > .3 || (w.los < .9 && (v.voet.some(f => f.zw) || v.voet[0].trede !== v.voet[1].trede))) rem = 0; } const wil = w.stop ? 0 : Math.min(v.trap ? mix(w.v, GANG.trap, glad(-7.9, -8.7, q.x) * (1 - glad(TOP + .20, TOP - .25, q.x))) : w.v, Math.sqrt(2 * 1.6 * Math.max(0, rest)) + .05) * Math.max(rem, rest < .30 ? .6 : 0); w.s += klem(wil - w.s, -3.2 * dt, 1.35 * dt); st = Math.min(l, w.s * dt); if (l > 1e-4) { /* hij loopt een bocht: met zijn neus vooruit, niet schuin opzij */ const a = rest < .55 ? v.yaw + mis : v.yaw + klem(mis, -.22, .22); p.x += Math.sin(a) * st; p.z += Math.cos(a) * st; } if (rest < .02 || (rest < .06 && w.s < .08)) { const k = w.klaar; this.kant = w.yaw ?? v.yaw; yaw = this.kant; this.w = null; st = 0; k?.(); }
    }
    /* draaien: rustig beginnen en rustig ophouden */ let d = kort(yaw - v.yaw); /* helemaal omkeren: terug langs dezelfde kant, geen heel rondje */ if (Math.abs(d) > 2.5 && Math.abs(v.yaw + d + PI / 2) > Math.abs(v.yaw + d - Math.sign(d) * 2 * PI + PI / 2) + .01) d -= Math.sign(d) * 2 * PI; const hd = Math.min(trap ? 1.7 : 2.3, Math.sqrt(9 * Math.abs(d))) * Math.sign(d); this.yv = (this.yv || 0) + klem(hd - (this.yv || 0), -10 * dt, 10 * dt); let dy = this.yv * dt; if (Math.abs(dy) >= Math.abs(d) && dy * d >= 0) { dy = d; this.yv = 0; }
    /* staat hij op een trede en draait hij zich om, dan draait hij om zijn eigen voeten heen */ if (trap && dt > 0 && st / dt < .10) { const a = v.yaw, b = a + dy, c = (BOVENOP - HALT) / 2; p.x += c * (Math.sin(a) - Math.sin(b)); p.z += c * (Math.cos(a) - Math.cos(b)); }
    p.y = O_.y + lijf(p.x - O_.x); v.zet(p, v.yaw + dy, this.w && dt > 0 ? st / dt : 0); this.buk(dt);
  }
  // onder de lamp keert hij zich weer om, en dat is meteen het begin van het klimmen: zijn rechtervoet draait een trede omhoog, zijn linkerbeen komt er in een boog omheen en landt een trede verder. Zo hoeft hij niet te trippelen en zakt hij nergens
  keer() { const { v, sp } = this, a = TREDE_ + 1, b = TREDE_ + 2, z = BAAN; v.trap.plan = [{ i: 1, k: a, z: z + .02, yaw: -.95, T: .54, b: [.02, -.04] }, { i: 0, k: b, z: z + .36, yaw: -PI / 2 + .40, T: .62, b: [.24, .12] }].map(q => ({ ...q, p: sp.wer(v3(opTree(q.k, q.z, -Math.sin(q.yaw)), top(q.k, q.z), q.z)) })); const y = kort(v.yaw), q = this.vp; this.om = { t: 0, T: 1.22, y, d: -PI / 2 - y, q: RAND[0] - q.x - HEUP * Math.sin(y), z: q.z + HEUP * Math.cos(y), hy: q.y }; }
  keerStap(dt) { const { v, om, sp, w } = this, s = Math.min(1, (om.t += dt) / om.T), e = glad(0, 1, s), yaw = om.y + om.d * glad(.04, .96, s), d = landt(TREDE_ + 2) - om.q, k = GANG.trap * om.T, q = om.q + (3 * d - k) * s * s + (k - 2 * d) * s * s * s; w.s = GANG.trap * e; v.zet(v.p.set(RAND[0] - q - HEUP * Math.sin(yaw), mix(om.hy, lijfQ(q), e), mix(om.z, BAAN + .17, e) - HEUP * Math.cos(yaw)).add(sp.OFF), yaw, w.s); if (s >= 1) { this.om = null; this.yv = 0; } this.buk(dt); }
  // hij is bijna drie meter lang: onder de deur door en op de trap maakt hij zich klein. Dat doet hij met zijn hals en zijn rug, nooit met zijn knieen: dan lijkt hij door zijn benen te zakken
  buk(dt) {
    const { v } = this, x = this.vp.x, D = glad(-7.26, -7.80, x) * (1 - glad(-8.75, -9.35, x)), trap = glad(-8.6, -9.4, x), af = glad(-.3, .6, Math.sin(v.yaw)) /* kijkt hij de trap af, dan hangt zijn kop voorover en is het plafond daar lager */; this.bd = (this.bd || 0) + (D - (this.bd || 0)) * zacht(5, dt); this.bk = (this.bk || 0) + (trap - (this.bk || 0)) * zacht(5, dt); const bd = this.bd, bk = this.bk;
    v.wil.zak = .05 * bd; const n = v.wil.nek ||= [0, 0, 0]; n[1] = -.31 * bd - (.10 + .30 * af) * bk; n[2] = .14 * bd + (.05 + .08 * af) * bk; if (!v.zin && !this.sp.f) { v.wil.lijf = [.40 * bd + .20 * bk * (1 - af), 0, 0]; v.wil.nader = -.55 * bd; }
  }
  // op de trap zet hij zijn voeten echt op de treden, een voor een (slangloop.js). tot = verder dan die trede gaat hij niet
  trapVoeten(aan, tot = O.n - 1) { const { v, sp } = this; if (!v) return; if (!aan) { v.trap = null; delete v.grond; return; } const O_ = sp.OFF; if (!v.trap) { v.trap = trapVan(O_); v.grond = (x, z) => O_.y + hoog(x - O_.x, z - O_.z); for (const f of v.voet) f.trede = v.trap.bij(f.p, v.yaw); } v.trap.tot = tot; }
  stapKlank(av) { const { S, sp, v } = this; if (!sp.klaar_) return; const x = this.vp.x; if (x < RAND[0]) { kl(S, 'B12', .20 * klem(av, .4, 1), { pos: v.p, ver: 5, toon: .82 }, () => S.geluid.tok?.(.14)); if (this.stapN = ((this.stapN || 0) + 1) % 3) return; S.geluid.kraak?.(.10); } else kl(S, 'J15', .16 * klem(av, .4, 1), { pos: v.p, ver: 5, toon: .9 }); }

  // ---------------- de deur ----------------
  /* de ijzeren ring op de deur, in maten van de kroeg, bij de hoek waar hij nu staat */ ring(uit = v3()) { const [x, y, z] = this.rp ??= verzakt(-8.33, 1.12, 5.05), a = x - SPIL[0], b = z - SPIL[2], c = Math.cos(this.hoek), n = Math.sin(this.hoek); return uit.set(SPIL[0] + a * c - b * n, y, SPIL[2] + a * n + b * c); }
  open() { this.deurT = 0; const { S, sp } = this; kl(S, 'U30', .55, { toon: .74, wissel: 0, pos: sp.wer(v3(-8.4, 1.2, 5.7)), ver: 6 }, () => S.geluid.kraak(.8)); }
  // eerst langzaam, met zijn hand aan de ring, en dan valt hij vanzelf open tegen de muur
  deurStap(dt) {
    const { sp, S } = this; if (this.deurT >= 0) { const t = this.deurT += dt, vol = 1.50, k = t < 1.3 ? .62 * glad(0, 1.5, t) : null; if (k !== null) { this.hoekV = (k - this.hoek) / Math.max(dt, 1e-4); this.hoek = k; } else if (this.hoek < vol || Math.abs(this.hoekV) > .02) { this.hoekV += (2.4 - this.hoekV * 1.1) * dt; this.hoek += this.hoekV * dt; if (this.hoek > vol) { this.hoek = vol; if (this.hoekV > .5) { kl(S, 'H07', .10, { toon: .7, wissel: .1 }, () => S.geluid.tok(.7)); S.geluid.tok?.(.35); } this.hoekV *= -.24; if (Math.abs(this.hoekV) < .06) this.hoekV = 0; } } sp.kr.deur2(this.hoek); if (this.hoek > .30) sp.deur2Bots.setEnabled(false); if (this.hoek > 1.40) sp.deur2Open.setEnabled(true); }
    /* zijn linkerhand aan de ring. Hij laat los als de deur vanzelf gaat */ const v = this.v; if (!v) return; this.greepK += (this.greepW - this.greepK) * zacht(this.greepW ? 7 : 5, dt); if (this.greepK > .01 && !v.pols_) { v.pols_ = true; const M = Object.getPrototypeOf(v); v.pols = (h, p, d, r) => { M.pols.call(v, h, p, d, r); if (h.n !== 'L') return; const k = this.greepK, R = sp.wer(this.ring(this.r1 ??= v3()), this.r2 ??= v3()).applyMatrix4(v.inv), n = (this.r3 ??= v3()).copy(R).sub(v.rig.b.BovenL.p).normalize(); d.lerp(n, k).normalize(); p.lerp(R.addScaledVector(n, -.21), k); r.lerp(this.r4 ??= v3(.45, .85, .1), k).normalize(); }; } else if (this.greepK <= .01 && v.pols_ && !this.greepW) { v.pols_ = false; delete v.pols; }
  }

  // ---------------- het gesprek ----------------
  praat() {
    const { sp, S, v } = this; if (this.fase !== 'wacht') return; sp.stilte(); S.praten.stop(); if (S.praat.nu) S.praat.weg(); this.geroepen = true; this.fase = 'praat'; sp.straks = null; v.zin = null; sp.zetHeld(BIJ); v.neer(sp.wer(v3(POETS.x, 0, POETS.z)), naar(POETS, BIJ)); this.kant = v.yaw; this.doe(RUST.poetst);
    sp.toneel('kroegtrap', PRAAT, () => { this.glasWeg(); this.gepraat = true; this.rust = RUST.rug; v.zin = null; this.doe({ ...RUST.rug, kijk: null }); sp.boenB.setEnabled(false); /* je kijkt al de goede kant op: hij loopt langs je heen */ sp.zetHeld({ ...BIJ, yaw: -.50 }); this.fase = 'loopt'; this.gaan([[-1.72, .10], [-1.62, 3.30], [-2.70, 4.62], [-6.0, 4.80], [DEUR.x, DEUR.z]], GANG.bar, -PI / 2, () => { this.fase = 'deur'; this.stand = 0; }); }, { voor: .6 });
  }
  // het glas zet hij op de bar: net op de wissel van het beeld
  glasWeg() { const { v, S } = this; if (!v?.glasAan) return; v.glas(false); S.geluid.tok?.(.5); }
  // een zin die begint: is er iets te doen, en is het woord voor een ander beeld al gezegd?
  zinnen() { const { sp, S } = this, z = S.praten.zin, q = S.praten.q; if (!z?.m || !q) return; if (q !== this.qo) { this.qo = q; if (z.m.doe) this[z.m.doe]?.(); } if (z.m.snij && sp.f) for (const [w, n] of z.m.snij) if (q.n > q.tekst.indexOf(w)) sp.naarShot(n); }
  // in een gesprek kijk je naar zijn gezicht, tenzij de regie iets anders zegt (held: in kroegboventekst.js)
  kijkAan() { const { sp, S } = this; if (!sp.f || !S.fig || sp.rg.kijkt || !/^(praat|wist)$/.test(this.fase)) return; const p = this.v && sp.gz_().kop('vinnie', this.aanP ??= v3()); /* op de trap hangt hij hoog boven je: keek je hem recht aan, dan zag je alleen je kin */ if (p && this.fase === 'wist') p.y -= .45; S.fig.filmKijk = p || null; }

  // ---------------- elk beeld, ook in een film ----------------
  stap(dt) {
    if (this.fase === 'uit') return; this.lampStap(); if (!this.klaar_) return; this.t += dt; this.zinnen(); this.kijkAan(); this.deurStap(dt); const { v, sp } = this; if (!v) return; this.loopStap(dt);
    this.camStap(dt); /* waar hij heen kijkt als hij niets zegt */ if (sp.f || v.zin || sp.straks?.length) return; if (this.fase === 'wacht') { if ((this.kijkT -= dt) < 0) { this.kijkT = .5; const h = sp.p, q = this.vp; this.doe({ kijk: Math.hypot(h.x - q.x, h.z - q.z) < 4.2 || this.S.praten.bezig ? 'held' : 'glas' }); } return; }
    /* onderweg kijkt hij af en toe om of je er nog bent */ if (this.w && !this.w.stop) { this.oogT -= dt; if (this.oogT < 0) this.oogT = 4.6; const om = this.oogT < 1.3; if (om !== this.om_) { this.om_ = om; this.doe({ kijk: om ? 'held' : null }); } } else if (this.fase !== 'deur' || !this.greepW) { this.om_ = undefined; this.doe({ kijk: 'held' }); }
  }
  // loop je met hem mee en laat je de camera met rust, dan kijkt die vanzelf de goede kant op: naar Vinnie, en op de trap langs de treden omhoog. Je loopt daar te langzaam voor de gewone camera (spel.js)
  camStap(dt) { const { S, sp } = this, c = S.cam, p = sp.p; if (sp.f || !this.mee || !I.mee || !(c.stil > .8)) return; const q = this.vp, trap = p.x < -8.15, d = kort((trap ? PI / 2 : naar(p, q) + PI) - c.yaw), vrij = trap ? 0 : .55; if (Math.abs(d) > vrij) c.yaw += (d - Math.sign(d) * vrij) * zacht(trap ? 2.4 : 1.1, dt) * glad(.8, 1.6, c.stil); if (trap) c.pitch += (.10 - c.pitch) * zacht(1.6, dt); }
  // en als je zelf loopt
  vrij(dt, p) {
    const { sp, S, v } = this, h = S.held, fase = this.fase; sp.binnenT += dt; if (fase === 'weg') return;
    if (!this.geroepen && (this.roepT -= dt) <= 0) { this.geroepen = true; sp.fluister_ = sp.rij(ROEPT); S.praten.begin(sp.fluister_, { over: false }); } const los = !S.praten.bezig || sp.fluistert, stil = !S.praten.bezig && !S.praat.nu;
    if (fase === 'wacht') {
      sp.achterBar(dt, p); if (h.slag !== sp.slagZag) { sp.slagZag = h.slag; if (h.slag) { sp.zwaai(p); if (stil && this.t - sp.zeiZwaard > 25) { sp.zeiZwaard = this.t; sp.los(NIET.zwaard); sp.terugRust('vinnie', 4.5); } } } if (p.y > 1.15 && p.z < -3.7 && p.x < 2.6 && h.opGrond && this.t - sp.zeiBar > 30 && stil) { sp.zeiBar = this.t; sp.los(NIET.bar); sp.terugRust('vinnie', 5); }
      if (los) this.bied('kroegvinnie', 'Talk to Vinnie', POETS.x, 1.2, POETS.z + .8, 2.0, () => this.praat()); /* je trekt zelf aan de deur: dicht. Hij heeft het gehoord */ if (los) this.bied('kroegtrapdeur', 'Open door', -8.2, 1.2, 5.5, 1.8, () => this.trek()); if (stil && Math.hypot(p.x + 8.1, p.z - 5.6) < 1.5 && this.t - this.komT > 16) this.trek(true);
    }
    if (los && !/^(trap|wist|boven)$/.test(fase) && sp.binnenT > 5) this.bied('kroegweg', 'Leave', 0, 1.3, 6.0, 1.7, () => sp.weg());
    if (fase === 'deur') this.opendoen(dt, p); else if (fase === 'trap') this.omhoog(p); else if (fase === 'boven' && (!v || !this.w || this.vp.x < -13.05) && p.x < (v ? -11.9 : -13.6) && (!v || Math.hypot(p.x - this.vp.x, p.z - this.vp.z) < 3.4)) this.weg();
  }
  bied(id, tekst, x, y, z, r, doe) { const { sp, S } = this; S.doen.bied({ id, tekst, p: sp.wer(v3(x, y, z), (sp.bp ??= {})[id] ??= v3()), r, praat: true, doe }); }
  trek(zacht_) { const { sp, S } = this; if (!zacht_) kl(S, 'J17', .30, { van: .9, wissel: .04 }, () => { S.geluid.tok(.6); S.geluid.tok(.4); }); if (this.t - this.komT < 5) return; this.komT = this.t; sp.stilte(); if (S.praten.bezig) return; if (S.praat.nu) S.praat.weg(); sp.los(KOM); sp.terugRust('vinnie', 5); }
  // bij de deur: hij wacht tot je er bent, zegt iets over de zesde trede, pakt de ring en trekt
  opendoen(dt, p) {
    const { sp, S, v } = this, q = this.vp, ver = Math.hypot(p.x - q.x, p.z - q.z); this.standT += dt; const zet = n => { this.stand = n; this.standT = 0; };
    if (this.stand === 0) { this.kant = naar(q, p); if (ver < 3.3 && !S.praten.bezig && !S.praat.nu) { zet(1); S.praten.begin(sp.rij(TREDE), {}); } else if (ver > 4.6 && this.standT > 5 && this.t - this.komT > 14 && !S.praten.bezig && !S.praat.nu) { this.komT = this.t; sp.los(KOM); } return; }
    if (this.stand === 1) { if (this.standT > 1.9) { this.kant = -PI / 2 + .12; } if (this.standT > 2.5) { this.greepW = 1; v.wil.L = 'glas'; v.wil.kijk = () => sp.wer(this.ring(this.r5 ??= v3()), this.r6 ??= v3()); zet(2); } return; }
    if (this.stand === 2) { if (this.standT > .55) { this.open(); zet(3); } return; }
    if (this.stand === 3) { if (this.standT > 1.15 && this.greepW) { this.greepW = 0; this.doe({ ...RUST.rug, kijk: 'held' }); } if (this.hoek > 1.15 && !S.praten.bezig) { this.fase = 'trap'; this.trapVoeten(true, TREDE_); this.gaan([[-7.75, 5.10], [-8.45, 5.40], [-9.25, 5.30], [-10.2, BAAN], [BOVENOP, BAAN]], GANG.hal, undefined, () => { /* hij kijkt over zijn schouder of je komt */ this.kant = omkijk(PI / 2 - .42); this.halt = this.t; }); } }
  }
  omhoog(p) {
    const { sp, S } = this, x = this.vp.x; if (!this.gezegd.has('bord')) { if (p.x < -8.75 && x < -9.35 && !S.praten.bezig && !S.praat.nu) { this.gezegd.add('bord'); S.praten.begin(sp.rij(BORDJE), {}); } return; } if (this.w || S.praten.bezig || S.praat.nu || this.t - (this.halt || 0) < .7) { if (!this.w) this.kant = omkijk(naar(this.vp, p)); return; } this.kant = omkijk(naar(this.vp, p)); if (Math.hypot(p.x - x, p.z - BAAN) < 3.3) this.wist();
  }
  // onder de lamp draait hij zich om. Jij staat vijf treden lager
  wist() {
    const { sp, S, v } = this; if (S.praat.nu) S.praat.weg(); this.fase = 'wist'; sp.straks = null; v.zin = null; sp.zetHeld(HELD); v.neer(sp.wer(v3(HALT, lijf(HALT), BAAN)), naar({ x: HALT, z: BAAN }, HELD)); this.kant = v.yaw; this.doe({ ...RUST.rug, kijk: 'held' });
    sp.toneel('kroegwist', WIST, () => { v.zin = null; this.doe({ ...RUST.rug, kijk: null }); sp.zetHeld({ ...HELD, yaw: -PI / 2 }); this.fase = 'boven'; this.trapVoeten(true); this.gaan([[-13.1, BAAN + .10], [-14.3, BAAN + .06], [-15.2, 5.45]], GANG.hal, -PI / 2); this.keer(); }, { voor: .5 });
  }
  // de klas in. samen: planspel.js laat jullie dan achter elkaar binnenkomen
  weg() { const { S } = this; if (this.fase === 'weg') return; this.fase = 'weg'; S.doen.weg?.(); S.plekken.samen = !!this.v; S.plekken.naar('plan', { uit: .45, in_: .55 }); }

  // ---------------- jij ----------------
  // loop je met hem mee, dan telt je stick voor een wandelpas: naast hem iets harder dan hij, ver achter hem iets vlugger, voor hem uit juist rustiger. En door hem heen kan niet
  wat(w) {
    const { sp, v } = this; if (sp.f || !this.mee || !this.klaar_ || !v) return w; if (this.fase === 'weg') return { x: -.15, z: 0, blik: undefined, blokY: w.blokY, wacht: w.wacht, doel: w.doel }; const p = sp.p, q = this.vp, trap = p.x < -8.3, E = this.w?.P.at(-1) || [q.x, q.z], ver = Math.hypot(p.x - q.x, p.z - q.z), voor = trap ? p.x < q.x - .2 : Math.hypot(p.x - E[0], p.z - E[1]) < Math.hypot(q.x - E[0], q.z - E[1]) - .4;
    /* op de trap gaat hij voor: naast hem mag, voorbij hem niet, tot hij bijna boven is */ const rem = this.fase === 'trap' && trap ? glad(-.05, .55, p.x - q.x) : 1, max = voor ? trap ? .85 : 1.6 : mix(1.55, trap ? 2.2 : 3.6, glad(1.4, 3.6, ver)); let x = w.x || 0, z = w.z || 0; const m = Math.hypot(x, z), g = max / REN; if (m > g) { x *= g / m; z *= g / m; } if (x < 0) x *= rem; const dx = (q.x - p.x) / (ver || 1), dz = (q.z - p.z) / (ver || 1), t = x * dx + z * dz; if (t > 0 && ver < 1.0) { const k = t * glad(1.0, .68, ver); x -= dx * k; z -= dz * k; } return { x, z, blik: w.blik, blokY: w.blokY, wacht: w.wacht, doel: w.doel };
  }
  natuur() {
    const { sp, v, S } = this, h = S.held; if (sp.f || !this.mee || !v || !this.klaar_) return; const p = sp.p, q = this.vp, duw = (x, z, min) => { const s_ = h.snel(), l = s_.x * x + s_.z * z; if (l < min) h.zetSnel({ x: s_.x + x * (min - l), y: s_.y, z: s_.z + z * (min - l) }); }; let dx = p.x - q.x, dz = p.z - q.z; const l = Math.hypot(dx, dz);
    if (l < .62 && Math.abs(p.y - q.y) < 1.6) { if (p.x < -8.3) { /* op de trap is er alleen plaats aan de kant van de leuning */ dx = dx * .4; dz = Math.abs(dz) + .2; } const L = Math.hypot(dx, dz) || 1; duw(dx / L, dz / L, .35 + 1.5 * (.62 - l)); }
    /* de deur zwaait open: je gaat er vanzelf voor opzij */ if (this.deurT >= 0 && this.hoek < 1.45 && p.x > -8.35) { const a = p.x - SPIL[0], b = SPIL[2] - p.z, r = Math.hypot(a, b); if (r < 2.0 && b > 0 && Math.atan2(a, b) > this.hoek - .05) duw(a / r * .8 + .2, -b / r, 1.7); }
  }
  // een stunbom in een lege bar: alleen Vinnie duikt weg
  knal(g) { this.sp.schrikt('vinnie', { ...g, L: this.rust.L }, 3); }
  raad() { const { sp, S } = this; if (S.praten.bezig && !sp.fluistert || this.fase === 'weg') return; sp.stilte(); sp.zeg(this.gepraat ? RAAD.mee : RAAD.praat, 'ernst', { voor: 3 }); sp.bultK = 1; if (this.v && !this.v.zin && !this.greepW) { this.doe({ R: 'wenk', kijk: 'held' }); sp.terugRust('vinnie', 1.8); } }
  // een lege zaal: alleen het aquarium, en een doek in een glas
  sfeer(dt) { const { sp, S, v } = this, B = KROEG.bak, A = sp.visP ??= sp.wer(v3((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.z)); lu(S, 'J02', .20, { pos: A, ver: 4 }); if (this.fase !== 'wacht' || S.praten.bezig || S.praat.nu || !v) { this.poetsT = Math.max(this.poetsT ?? 2, 2); return; } if ((this.poetsT = (this.poetsT ?? 2) - dt) < 0) { this.poetsT = 5 + Math.random() * 5; kl(S, 'J07', .18, { pos: v.p, ver: 7 }); } }
}
