// De klas van Don (plek 'plan'): na het kooigevecht zit je in een veel te klein schoolbankje boven de kroeg en legt Don zijn plan uit. Daarna ben je alleen met Kling: praten, de slechte kaart bekijken, en door de deur naar buiten.
// Hoe het lokaal eruitziet: plankamer.js. De twee whiteboards: planbord.js. Elke zin met zijn gebaren: plantekst.js. Hier: de regels, de houding van de held in het bankje, de personages (Klas) en de film (Les).
// Een film is een rij stukken, net als in kooifilm.js: { s: camera (SHOT), z: zin, T: minstens zo lang, na: stilte erna, snij: [[woord, camera], ...], doe: bij het begin, bij: elk beeld, op: [[woord, functie], ...] }. Een stuk is klaar als zijn zin echt uitgesproken is, dus met opnames erbij schuift alles vanzelf mee.
import * as T from 'three';
import { v3, klem, glad } from './rioolbak.js';
import { mix } from './plek.js';
import { moe, nieuw } from './knip.js';
import { PlekSpel } from './plekspel.js';
import { SCHUIL } from './kling.js';
import { meepraten } from './winkelcam.js';
import { sta, zit } from './zetel.js';
import { Gezicht } from './gezicht.js';
import { draaiStand } from './woestfilm.js';
import { kl } from './deelgeluid.js';
import { BANK, KAARTB, KLAS, PLAN, PlanKamer } from './plankamer.js';
import { KLUIS, TAFEL, TROON, ZAK } from './planstoer.js';
import { GEWOON, KNOP } from './planlicht.js';
import { HOE, KAART, RUST, SAMEN, Z } from './plantekst.js';
const PI = Math.PI, GR = PI / 180, STEM = { vinnie: 'slang', sledge: 'hamerhaai', don: 'smolder', pinch: 'pinch', kling: 'kling', held: 'held' }, WIE = ['don', 'pinch', 'sledge', 'vinnie'], NIETS = { x: 0, z: 0, wacht: true };
const kort = a => Math.atan2(Math.sin(a), Math.cos(a)), zacht = (k, dt) => 1 - Math.exp(-k * dt);
// waar iedereen staat, in maten van de plek. bij = Don vlak voor je bankje, sta = waar jij staat als de les uit is, kaart = waar je de kaart leest
const PLEK = { /* zo kom je binnen, en waar je staat als je met iemand praat */ binnen: { x: 3.30, y: 0, z: 2.62, yaw: -2.2 }, bijwie: { don: { x: 1.30, y: 0, z: -1.72, yaw: 2.68 }, sledge: { x: 1.78, y: 0, z: -.52, yaw: -.62 }, vinnie: { x: -.92, y: 0, z: .98, yaw: -.70 }, pinch: { x: -1.38, y: 0, z: -.62, yaw: -.68 } }, don: { x: 1.98, z: -3.06 }, bij: { x: -.13, z: -.79 }, sta: { x: .15, y: 0, z: .80, yaw: PI }, kaart: { x: -.86, y: 0, z: 2.72, yaw: -.42 }, plan: { x: .1, y: 0, z: -1.7, yaw: PI } };
// een plek op het plan en op de kaart (x, y in stippen, zie planbord.js), in maten van de plek
const OP = (x, y, d = 0) => [x / 500 - 1.7 + PLAN.p.x, PLAN.p.y + .98 - y / 500, PLAN.p.z + d], OK = (x, y, d = 0) => [KAARTB.p.x + 1.0 - x / 500, KAARTB.p.y + .70 - y / 500, KAARTB.p.z - d];
// de camera vlak voor een stuk van het plan: het midden, hoe ver ervandaan, en hoe hij langzaam dichterbij komt
const bord = (x, y, ver, f = 40, dx = .12, dy = .03) => u => { const [a, b, c] = OP(x, y), d = ver * (1 - .05 * glad(0, 6, u)); return [[a + dx * d, b + dy * d, c + d], [a, b, c], f]; }, papier = (x, y, ver, f = 40, dx = .1, x2 = x, y2 = y, T_ = 5) => u => { const k = glad(0, T_, u), [a, b, c] = OK(mix(x, x2, k), mix(y, y2, k)); return [[a + dx * ver, b + .02, c - ver], [a, b, c], f]; };

// ---------------- de camera's ----------------
export const SHOT = {
  /* rit = de camera rijdt in een keer door over het bord, van tekening naar tekening (RIT) */ rit: { rit: true },
  rij: u => [[mix(.62, .36, glad(0, 5, u)), 1.40, -2.62], [-.42, .82, 1.0], 60], donstok: { gz: 'don', naar: 'held', hoek: -.20, hoog: -.20, ver: 1.18, kant: -.06 }, dondicht: { gz: 'don', naar: 'held', hoek: -.34, hoog: -.10, ver: .84 }, donlicht: { gz: 'don', naar: 'held', hoek: .30, hoog: -.20, ver: .92 },
  vinnieblind: u => [[-.36, 1.70 + .01 * u, .30], [-1.66, 1.70, 1.86], 54], staart: u => [[mix(-3.62, -3.70, glad(0, 1.6, u)), .40, .42], [-2.05, .74 + .10 * glad(.2, 1.4, u), 2.02], 58], staartdicht: u => [[-2.30, 1.24, -.02 + .03 * u], [-4.15, 1.34, .58], 64],
  /* mee met Pinch: q = waar hij nu is */ rent: (u, les) => { const q = les.pinP ??= v3(), P = les.S.pinch, O = les.sp.OFF; if (P) { q.copy(P.p).sub(O); if (u < .05 || !les.pinV) les.pinV = q.clone(); les.pinV.lerp(q, .16); } const v = les.pinV || q; return [[mix(-.15, .75, glad(-1.4, 3.4, v.x)), 1.18, -2.72], [v.x, .72, v.z + .25], 50]; }, knopje: u => [[3.26 + .03 * u, 1.14, -.02], [4.16, 1.16, 1.60], 50], mefar: u => [[.42 + .02 * u, 1.78, -1.36], [1.60, 2.02, -3.9], 44],
  titel: u => { const [a, b, c] = OP(430, 120), k = glad(1.0, 4, u); return [[a + mix(.10, .5, k), b - mix(.06, .35, k), c + mix(1.15, 2.6, k)], [a + mix(0, .55, k), b - mix(.02, .35, k), c], 40]; },
  les: u => [[mix(.62, .50, glad(0, 6, u)), 2.28, 3.92], [-.10, 1.18, -2.6], 60],
  voor: u => [[mix(.62, .54, glad(0, 5, u)), 1.62, -3.1], [-.30, .80, 1.1], 56],
  bank: u => [[-1.36 + .02 * u, .62, -1.30], [-.60, .60, .28], 40],
  cape: bord(1075, 690, 1.30, 40, -.15), capedicht: bord(1040, 760, .80, 38, -.2), b_drones: bord(690, 330, 1.25, 42, .15), b_pak: bord(690, 620, 1.2, 42, .1), b_schip: bord(1240, 250, 1.5, 42, -.1), b_kanon: bord(1440, 770, 1.45, 42, -.25), b_boem: bord(1330, 480, 1.7, 44, -.2), b_emmer: bord(700, 880, 1.35, 42, -.10, .1),
  donbord: u => [[-.55 + .03 * u, 1.62, -1.15], [.95, 1.62, -3.7], 50],
  pinchbord: u => [[-1.62 + .02 * u, 1.26, 1.10], [-1.22, 1.30, -4.0], 50],
  pinch: { gz: 'pinch', naar: 'don', hoek: -.55, hoog: .06, ver: 1.05 }, pinchheld: { gz: 'pinch', naar: 'held', hoek: .35, hoog: -.02 },
  don: { gz: 'don', naar: 'held', hoek: -.30, hoog: -.06 }, donpinch: { gz: 'don', naar: 'pinch', hoek: .45, hoog: -.05 }, donsledge: { gz: 'don', naar: 'sledge', hoek: .22, hoog: .0, ver: .86 }, dontrots: { gz: 'don', naar: 'held', hoek: .42, hoog: -.30, ver: 1.05 }, donbij: { gz: 'don', naar: 'held', hoek: -.40, hoog: -.30, ver: 1.0 }, donlach: { gz: 'don', naar: 'held', hoek: .14, hoog: -.16, ver: .84 },
  heldwijs: { gz: 'held', naar: 'pinch', hoek: -.26, hoog: .02, ver: 1.15 }, held: { gz: 'held', naar: 'don', hoek: .38, hoog: .02, ver: 1.12 }, heldser: { gz: 'held', naar: 'don', hoek: -.34, hoog: .0, ver: .98 }, heldop: { gz: 'held', naar: 'don', hoek: 1.08, hoog: .08, ver: 1.0 },
  vinnie: { gz: 'vinnie', naar: 'held', hoek: -.50, hoog: .0 }, sledge: { gz: 'sledge', naar: 'don', hoek: .34, hoog: -.10, ver: 1.18 }, sledgeheld: { gz: 'sledge', naar: 'held', hoek: -.55, hoog: -.42, ver: 1.02 },
  vinger: u => [[.50 - .02 * u, 1.36, -2.50], [.78, 1.66, .62], 52], duik: u => [[.30, 1.02, -2.10 + .03 * u], [.92, 1.24, .62], 48],
  draait: u => [[mix(1.30, 1.36, glad(0, 5, u)), 1.62, -1.10], [1.98, 1.93, -3.06], 38],
  allen: u => [[mix(.62, .54, glad(0, 3, u)), 1.62, -2.62], [-.62, .98, 1.2], 60],
  kaartver: papier(500, 350, 2.5, 38, .25), komt: u => [[-.24, 1.30, 1.66 - .02 * u], [-.30, 1.24, -2.0], 52],
  boven: u => [[-1.02, .98, .92], [-.30, 1.78, -1.16], 50], hand: u => [[-1.62 + .02 * u, 1.10, -.74], [-.40, 1.02, -.20], 52],
  bordje: u => [[3.05 + .03 * u, 2.72, 2.60], [4.35, 3.26, 2.85], 40], post: u => [[5.62, .98, 3.30], [3.70, .84, 1.86], 46], weg: u => [[mix(-1.62, -1.55, glad(0, 5, u)), 1.18, -.98], [2.3, 1.12, 2.05], 52]
};

// waar de camera heen rijdt: [x, y] in stippen, hoe ver ervandaan, en van welke kant hij kijkt
const RIT = { titel: [470, 170, 1.06, .16], jij: [1060, 690, 1.22, -.12], drones: [545, 420, 1.34, .16], pak: [690, 630, 1.10, .12], schip: [1250, 236, 1.42, -.12], patat: [1290, 316, .98, -.16], schot: [1215, 440, 1.72, -.18], kanon: [1420, 770, 1.30, -.24], emmer: [690, 880, 1.2, -.10] };

// ---------------- eigen houdingen ----------------
// Don zijn rechterhand (maten van zijn borst, zie HAND in smolder.js): een vuist om de hengel, en een hand om te schudden
const VUIST = [.8, 1.30, 1.38, 1.42], EIGEN = {
  stokwijs: { p: [.52, 1.46, .56], y: [-.10, .05, .99], z: [.45, .88, .10], k: [.7, .22, 1.30, 1.42] }, stokgrond: { p: [.66, 1.24, .42], y: [-.22, -.12, .97], z: [.97, .05, .22], k: VUIST }, stokrust: { p: [.52, 1.34, .50], y: [-.30, .58, .76], z: [.90, .34, .22], k: VUIST }, geef: { p: [.30, .76, 1.08], y: [-.12, -.10, .98], z: [.98, .05, .16], k: [.1, .42, .48, .52] }
};
/* Sledge aan zijn bankje. Hij zit, dus zijn eigen maten liggen een stuk boven het blad */ const SLEDGE = {
  tafel: { p: [.30, 1.20, .52], blad: [.32, .085, .44], d: [-.72, -.02, .69], r: [.10, .98, .10], h: 'plat', e: [.95, -.2, -.4], voor: .2 }, schrijf: { p: [.15, 1.24, .54], blad: [.30, .215, .50], d: [-.35, -.27, .90], r: [.55, .72, .42], h: 'pak', e: [.95, -.2, -.35], voor: .25, f: t => { const u = .5 + .5 * Math.sin(t * .9); return [.030 * Math.sin(t * 1.7) + .008 * Math.sin(t * 17) * u, .004 * Math.abs(Math.sin(t * 17)) * u, .012 * Math.sin(t * 13) * u]; } },
  vinger: { p: [.60, 2.56, .20], d: [-.02, 1, .04], r: [.25, .05, -.97], h: 'wijs', e: [.85, -.2, -.35], op: .42, f: t => [.030 * Math.sin(t * 5.4), .018 * Math.abs(Math.sin(t * 5.4)), 0] }, laagneer: { p: [.20, 1.21, .46], blad: [.32, .085, .48], d: [-.80, -.02, .58], r: [.10, .98, .12], h: 'plat', e: [.95, -.3, -.3], voor: .3 }
};
const VINNIE = { over: { p: [.50, 1.30, -.24], d: [.28, -.90, -.32], r: [.85, .25, -.45], h: 'los', e: [1, .1, -.5], hang: .3 } };
/* Pinch met zijn schaar in de lucht: hij heeft een vraag */ const VRAAG = { p: [.300, .905, .075], d: [.10, .99, .05], o: .30 }, WIJSP = { p: [.215, .720, .190], d: [.05, .55, .83] };

/* Pinch zittend: heup = van zijn voeten tot zijn zitvlak, v = hoe ver naar voren op het zitje, voet en hoog = waar zijn voetjes bengelen */ const PINZIT = { heup: .20, v: .02, voet: .17, hoog: .045 };

// ---------------- wie er in de klas zitten ----------------
class Klas {
  constructor(spel) { this.spel = spel; this.S = spel.S; this.mee = {}; this.terug = {}; this.loop = {}; this.hoofd = v3(); this.aan = false; this.vraagK = 0; }
  get wie() { return this.S.plekken?.L.kroeg?.wie || {}; }
  haal() { return this.S.plekken?.L.kroeg?.haal?.() || Promise.resolve(); }
  get kamer() { return this.spel.kamer; }
  wer(x, y, z) { return this.spel.wer(v3(x, y, z)); }
  iemand(n) { return n === 'don' ? this.S.don : n === 'pinch' ? this.S.pinch : this.wie[n]; }
  // ---- op hun plek en weer weg ----
  in() {
    const { S } = this, d = S.don, P = S.pinch; this.mee = {}; this.terug = {}; this.loop = {}; this.aan = true; this.spreekt = 'don'; this.dk = 'held'; this.vlug = 14; this.da = undefined; this.trekT = 7; this.schudT = -1; this.stokNaar = 'bord'; this.stokDir = null; this.stokS = 0; this.muur = false; this.vraagK = 0; this.vraagt = false; this.pl = this.kp_ = null; this.kamer.staart.zie(true);
    if (d) {
      if (!this.dt_) this.dt_ = { p: d.p.clone(), yaw: d.yaw, thuis: d.thuis, bordP: d.bordP }; d.regie = { yaw: 0, v: 0, wind: 0, na: dt => this.stokStap(dt), stap() {} }; d.film = true; d.zegt = null; d.trek = null; d.x.lach = 0; d.donker = 0; d.toon(true); for (const c of d.vast) c.setEnabled(false); sta(d, this.wer(PLEK.don.x, 0, PLEK.don.z), -.6); d.regie.yaw = d.yaw;
      /* zijn eigen handen erbij: smolder.js kent alleen zijn eigen lijst */ const M = Object.getPrototypeOf(d); d.stand = n => { const h = EIGEN[n]; return h ? { p: v3(...h.p), y: v3(...h.y).normalize(), z: v3(...h.z).normalize(), k: h.k, aan: 'Borst', sig: 0, mik: 0, wuif: 0, bord: 0, schud: 0, veeg: 0, klets: 0 } : M.stand.call(d, n); }; d.hand = (i, n, snel) => { const h = d.h[i]; if (!EIGEN[n]) return M.hand.call(d, i, n, snel); if ((h.rij.at(-1)?.naam ?? h.naam) === n) return; M.hand.call(d, i, 'dij', snel); const q = h.rij.at(-1); if (q?.naam === 'dij') { q.naam = n; q.T = n === 'geef' ? .34 : .46; } };
      d.hand(0, 'sigrust'); d.hand(1, 'stokwijs');
    }
    if (P) { P.w.visible = true; P.zegt = null; P.donker = 0; P.pas = () => {}; this.pinchZit(); } this.zetWie(); this.kamer.stok.visible = this.kamer.pen.visible = true; for (const n of WIE) this.doe(n, RUST[n]);
  }
  // Pinch in zijn bankje: zijn billen op het zitje, en zijn beentjes komen niet bij de grond en bengelen. staat = hij is op zijn bankje geklommen
  pinchZit() { const P = this.S.pinch, B = BANK.pinch, s = Math.sin(B.yaw), c = Math.cos(B.yaw); if (!P) return; this.pinZit = 'zit'; this.pinWil = B.yaw; delete P.thuis; P.neer(this.wer(B.x + s * PINZIT.v, B.y - PINZIT.heup, B.z + c * PINZIT.v), B.yaw); P.thuis = n => { const t = this.spel.t * 3.1 + (n > 0 ? 0 : 1.7), v = PINZIT.voet + .035 * Math.sin(t), x = n * .085; return v3(P.p.x + x * c + v * s, P.p.y + PINZIT.hoog + .012 * Math.cos(t), P.p.z - x * s + v * c); }; for (const f of P.voet) f.p.copy(P.thuis(f.s)); }
  pinchOp(p, yaw) { const P = this.S.pinch; if (!P) return; this.pinZit = null; delete P.thuis; P.neer(p, yaw); this.pinWil = yaw; }
  pinchStaat() { const B = BANK.pinch; this.pinchOp(this.wer(B.x, B.y + .002, B.z + .02), B.yaw); this.pinZit = 'staat'; }
  // ---- "Pinch! Lights!": hij springt van zijn bankje, rent voor de hele klas langs naar het knopje bij de deur, springt ernaast, en dan nog een keer. Terug rent hij dwars door het licht van de bouwlamp
  haalLicht() { const P = this.S.pinch; if (!P) { this.kamer.zetLicht({ peer: [0, 0, 0], raam: 0, bouw: 1 }); return; } this.pl = { t: 0, n: 0, waar: 'af' }; this.pinZit = 'lucht'; this.pinWil = 1.9; this.doe('pinch', { gez: 'schrik', L: 'loop', R: 'loop', kop: [-.1, 0, 0], lijf: [.10, 0], kijk: null, stoer: 0 }); }
  plStap(dt) {
    const q = this.pl, { S, kamer } = this, P = S.pinch, G = S.geluid; if (!q || !P) return; q.t += dt; const t = q.t, B = BANK.pinch, naar = (w, extra) => { q.waar = w; q.t = 0; Object.assign(q, extra); };
    const staat = (x, y, z, sp = 0) => { const p = this.wer(x, y, z), Y = P.yaw + klem(kort(this.pinWil - P.yaw), -14 * dt, 14 * dt), s = Math.sin(Y), c = Math.cos(Y); P.zet(p, Y, 0); for (const f of P.voet) { const l = f.s * .085, v = sp * (.05 + .07 * Math.sin(t * 24 + (f.s > 0 ? 0 : PI))); f.p.set(p.x + l * c + v * s, p.y, p.z - l * s + v * c); f.yaw = Y; f.u = 1; f.zw = false; } };
    /* van zijn bankje af */ if (q.waar === 'af') { const u = klem(t / .40, 0, 1); staat(mix(B.x, -1.50, u), B.y * (1 - u) + .24 * 4 * u * (1 - u), mix(B.z, .02, u), 1); if (u >= 1) { this.pinchOp(this.wer(-1.50, 0, .02), P.yaw); this.pl = q; naar('ren'); this.doe('pinch', { gez: 'schrik', L: 'loop', R: 'loop', lijf: [.20, 0], kop: [-.10, 0, 0] }); this.gaat('pinch', [[-1.02, -.80], [1.0, -.88], [1.90, -.45], [2.78, .42], [3.72, 1.24], [KNOP.x - .36, KNOP.z]], 4.9, PI / 2, () => { if (this.pl === q) { naar('sta'); this.pinWil = PI / 2; } }); } return; }
    const X = KNOP.x - .36, Z_ = KNOP.z;
    /* de eerste sprong is te laag, de tweede is raak */ if (q.waar === 'sta') { const s1 = klem((t - .10) / .40, 0, 1), s2 = klem((t - .92) / .46, 0, 1), y = .15 * 4 * s1 * (1 - s1) + .37 * 4 * s2 * (1 - s2); staat(X, y, Z_, y > .02 ? 1 : 0); if (!q.a) { q.a = 1; this.doe('pinch', { gez: 'stoer', L: 'trekL', R: 'trekR', kop: [-.38, 0, 0], lijf: [-.05, 0], snel: 2.4 }); } if (t > .30 && q.a === 1) { q.a = 2; kl(S, 'M22', .5, { toon: .7, van: .16 }, () => { G.tok?.(.5); }); } if (t > .52 && q.a === 2) { q.a = 3; this.doe('pinch', { gez: 'sip', kop: [-.42, 0, .10] }); } if (t > .86 && q.a === 3) { q.a = 4; this.doe('pinch', { gez: 'schrik', kop: [-.38, 0, 0] }); }
      if (t > 1.15 && q.a === 4) { q.a = 5; kamer.hevel = 0; kl(S, 'M35', .9, {}, () => { G.klap(.45); G.tok?.(.9); }); q.uit = 0; } if (q.a === 5 && t > 1.42) { q.a = 6; this.doe('pinch', { gez: 'trots', L: 'heup', R: 'heup', kop: [-.05, 0, 0], lijf: [-.06, 0], kijk: 'don', snel: 1, stoer: 1 }); } }
    /* de lampen gaan een voor een uit, en in het donker rent hij terug */ if (q.uit !== undefined) { q.uit += dt; const U = [.16, .52, .84]; while (q.n < 3 && q.uit >= U[q.n]) { const i = q.n++, L = [...kamer.LW.peer]; L[[1, 0, 2][i]] = 0; kamer.zetLicht({ peer: L, raam: [.75, .45, 0][i] }); kl(S, 'M36', .6, { toon: 1 - .07 * i }, () => { G.klap(.3); G.knetter?.(.25); }); } if (q.uit > 1.42 && !q.aan) { q.aan = true; kamer.zetLicht({ peer: [0, 0, 0], raam: 0, bouw: 1 }); kl(S, 'M37', .85, {}, () => { G.klap(.45); G.knetter?.(.5); G.zoem?.(.2, 100); }); this.doe('pinch', { gez: 'schrik', L: 'loop', R: 'loop', lijf: [.20, 0], kop: [-.08, 0, 0], kijk: null, stoer: 0 }); this.pinchOp(this.wer(X, 0, Z_), P.yaw); this.pl = q; q.waar = 'terug'; this.gaat('pinch', [[2.75, -.55], [.95, -2.20], [-.10, -2.88]], 5.0, undefined, () => { if (this.pl === q) { q.waar = 'spring'; q.t = 0; this.pinWil = -PI / 2; } }); } }
    /* hij struikelt over zijn eigen haast en springt: zijn schaduw staat even groot op het hele bord */ if (q.waar === 'spring') { const u = klem(q.t / .62, 0, 1); staat(mix(-.10, -2.35, u), .62 * 4 * u * (1 - u), mix(-2.88, -2.92, u), 1); if (!q.b) { q.b = 1; this.doe('pinch', { gez: 'schrik', L: 'hap', R: 'hap', kop: [-.12, 0, 0] }); } if (u >= 1) { this.pinchOp(this.wer(-2.35, 0, -2.92), P.yaw); this.pl = q; q.waar = 'terug'; this.doe('pinch', { L: 'loop', R: 'loop' }); this.gaat('pinch', [[-1.80, -1.95], [-1.45, -.40]], 4.6, undefined, () => {}); } }
  }
  lichtKlaar() { this.pl = null; delete this.loop.pinch; this.kamer.hevel = 0; this.S.pinch?.doe({ snel: 1 }); if (this.kamer.LW.bouw < 1) this.kamer.zetLicht({ peer: [0, 0, 0], raam: 0, bouw: 1 }, true); }
  // ---- hard met de stok op het bord: n keer, om de zoveel tellen, de eerste na `eerst` ----
  klop(n = 2, om = .40, eerst = .30) { this.kp_ = { t: 0, i: 0, L: Array.from({ length: n }, (_, i) => eerst + i * om) }; }
  klopStap(dt) { const q = this.kp_, { S, kamer, spel } = this, G = S.geluid; this.klopK = 0; if (!q) return; q.t += dt; while (q.i < q.L.length && q.t >= q.L[q.i]) { q.i++; kamer.plan.klop(1); spel.schud(.035); kamer.schrik = Math.max(kamer.schrik, .30); kl(S, 'M34', .95, { van: .36 }, () => { G.klap(.55); G.tok?.(.9); }); } if (q.i >= q.L.length) { if (q.t > q.L.at(-1) + .3) this.kp_ = null; return; } const x = 1 - (q.L[q.i] - q.t) / .24; if (x > 0) this.klopK = x < .62 ? glad(0, .62, x) : 1 - ((x - .62) / .38) ** 2; }
  zetWie() {
    const { vinnie: v, sledge: h } = this.wie, { x: X, y: Y, z: ZZ } = this.spel.OFF; if (v && !v.aan_) { v.aan_ = true; v.toon(true); v.kalm(); v.glas?.(false); v.arm_ = v.o.arm; v.o.arm = { ...v.o.arm, ...VINNIE }; const B = BANK.vinnie; zit(v, { x: B.x + X - Math.sin(B.yaw) * .07, y: B.y + Y - .045, z: B.z + ZZ - Math.cos(B.yaw) * .07, yaw: B.yaw, vloer: Y, ver: .84, wijd: .12, uit: .16, buig: [-.10, 0, 1] }); this.doe('vinnie', RUST.vinnie); }
    if (h && !h.aan_) { h.aan_ = true; h.toon(true); h.kalm(); h.grijp?.(null); h.arm_ = h.o.arm; h.o.arm = { ...h.o.arm, ...SLEDGE }; const B = BANK.sledge; zit(h, { x: B.x + X, y: B.y + Y, z: B.z + ZZ, yaw: B.yaw, vloer: Y, ver: .50, wijd: .56, uit: .38 }); this.doe('sledge', RUST.sledge);
      /* zijn handen liggen op het blad, hoe hij ook leunt: anders tellen ze vanaf zijn borst en zakken ze erdoorheen. blad = [opzij, boven het blad, naar voren] */ const M = Object.getPrototypeOf(h); h.pols = (hd, p, d, r) => { M.pols?.call(h, hd, p, d, r); const a = SLEDGE[h.wil[hd.n]]; if (!a?.blad) return; const u = glad(.05, .40, hd.tp), f = a.f ? a.f(hd.tp, h) : [0, 0, 0], q = (this.bl ??= v3()).set(hd.s * (a.blad[0] + f[0]), B.y + Y - h.p.y + B.blad - B.y + a.blad[1] + f[1], a.blad[2] + f[2]); p.lerp(q, u); d.lerp(q.set(hd.s * a.d[0], a.d[1], a.d[2]), u).normalize(); r.lerp(q.set(hd.s * a.r[0], a.r[1], a.r[2]), u).normalize(); }; }
  }
  uit() {
    const { S } = this, d = S.don, P = S.pinch, o = this.dt_; this.aan = false; this.mee = {}; this.terug = {}; this.loop = {}; this.pl = this.kp_ = null; if (this.kamer) { const K = this.kamer; K.zetLicht(GEWOON, true); K.lux.naar(0, true); K.lux.trekZet(0); K.staart.zie(false); K.bijDeur = false; K.hevel = 1; K.schrik = 0; K.bundelK = 1; }
    if (d && o) { d.regie = null; d.film = false; d.zegt = null; delete d.thuis; delete d.stand; delete d.hand; d.zetel = null; d.bordP = o.bordP; if (d.jas) d.jas.steun = null; for (const h of d.h) { h.rij = h.rij.filter(q => !EIGEN[q.naam]); if (EIGEN[h.naam]) h.naam = 'laag'; } d.stap(0, false, S.camera); d.p.copy(o.p); d.yaw = o.yaw; d.wil = { gez: 'verveeld', kop: [0, 0, 0], lijf: 0, kijk: null }; d.hand(0, 'zak'); d.hand(1, 'zak'); for (const v of d.voet) { v.p.copy(d.thuis(v.s)); v.yaw = d.yaw; v.u = 1; v.zw = false; } this.dt_ = null; }
    if (P) { P.w.visible = false; P.zegt = null; delete P.thuis; this.pinZit = null; } for (const n of ['vinnie', 'sledge']) { const q = this.wie[n]; if (q?.aan_) { q.aan_ = false; q.grijp?.(null); if (q.arm_) { q.o.arm = q.arm_; q.arm_ = null; } delete q.thuis; delete q.pols; q.zetel = null; q.kalm(); q.toon(false); } } if (this.kamer) this.kamer.stok.visible = this.kamer.pen.visible = false;
  }
  // ---- waar iemand naar kijkt, in de wereld ----
  punt(n, uit = v3()) {
    const { kamer, spel } = this; if (n === 'held') return uit.copy(this.hoofd); if (n === 'bord') return this.focus ? kamer.plan.punt(...this.focus, uit) : kamer.plan.pen(undefined, uit); if (n === 'kaart') return kamer.kaart.punt(500, 350, uit); if (n === 'deur') return spel.wer(v3(4.4, 1.4, 2.85), uit); if (n === 'papier') return spel.wer(v3(BANK.sledge.x, .62, BANK.sledge.z - .55), uit);
    const k = this.iemand(n) && (this.gz ??= new Gezicht(this.S, q => this.iemand(q))).kop(n, uit); return k || spel.wer(v3(0, 1.4, -2), uit);
  }
  doe(n, g) {
    const q = { ...g }, k = q.kijk; if (n === 'don') { const d = this.S.don; if (!d) return; if (k !== undefined) { this.dk = ['neer', 'opzij', 'lucht', 'voor', 'handen', 'camera'].includes(k) ? null : k; if (this.dk) q.kijk = 'bord'; } if (q.wijs) this.stokNaar = q.wijs; else if (q.R) this.stokNaar = 'bord'; delete q.wijs; if (q.gez && q.gez !== 'lach') d.x.lach = 0; d.doeStap(q); return; }
    if (typeof k === 'string') { const u = v3(); q.kijk = () => this.punt(k, u); } if (n === 'pinch') { this.vraagt = q.R ? q.R === 'vraag' : this.vraagt; if (q.R === 'vraag') q.R = 'wijs'; this.S.pinch?.doe(q); return; } this.wie[n]?.doe(q);
  }
  // iedereen die niets zegt kijkt naar wie er praat
  luister(wie, L = ['pinch', 'vinnie']) { for (const n of L) if (n !== wie && !this.mee[n] && !this.loop[n]) this.doe(n, { kijk: wie }); }
  // ---- een zin: woord voor woord meebewegen ----
  begint(id, q) {
    const [n, t, g = []] = Z[id]; delete this.terug[n]; this.spreekt = n; this.luister(n); if (n !== 'held' && n !== 'kling' && !this.iemand(n)) return; if (n === 'vinnie' || n === 'sledge') { const p = this.wie[n]; meepraten(p, { t, g: g.map(([w, a]) => { const u = v3(), k = a.kijk; return [w, typeof k === 'string' ? { ...a, kijk: () => this.punt(k, u) } : a]; }) }, q); this.mee[n] = { q, g: [], i: 0, plek: [] }; return; }
    if (n !== 'don' && n !== 'pinch') return; this.mee[n] = { q, i: 0, g, plek: this.plekken(t, g) }; if (n === 'don') this.S.don.zegt = { z: { t, g: [] }, q, soort: 'film', i: 0, t: 0, plek: [] }; else this.S.pinch.zegt = q;
  }
  plekken(t, g) { let van = 0; return g.map(([w]) => { const i = t.indexOf(w, van); van = i < 0 ? van : i + 1; return Math.max(0, i); }); }
  stap(dt) {
    if (!this.aan) return; const { S } = this; this.zetWie(); this.klopStap(dt);
    for (const n in this.mee) { const m = this.mee[n]; if (!m) continue; const nu = S.praat.nu === m.q || S.praat.bij === m.q, k = nu ? m.q.n : S.praat.rij.includes(m.q) ? -1 : 1e9; while (m.i < m.g.length && k >= m.plek[m.i]) this.doe(n, m.g[m.i++][1]); if (k === 1e9) { this.mee[n] = null; this.terug[n] = 1.6; } }
    for (const n in this.terug) if ((this.terug[n] -= dt) <= 0) { delete this.terug[n]; if (!this.loop[n] && !this.stilK) this.doe(n, n === 'don' && this.muur ? { ...RUST.don, R: 'zak' } : RUST[n]); }
    this.loopStap(dt); this.donKijk(dt); const P = S.pinch; if (P && this.pinZit === 'zit') { for (const f of P.voet) { f.p.copy(P.thuis(f.s)); f.yaw = P.yaw; f.u = 1; f.zw = false; } } else if (P && this.pl) { if (!this.loop.pinch || this.pl.uit !== undefined) this.plStap(dt); } else if (P && !this.loop.pinch) { const Y = P.yaw + klem(kort(this.pinWil - P.yaw), -5 * dt, 5 * dt); P.zet(P.p, Y, 0); }
    if (P) { /* zijn schaar hoog in de lucht: pinch.js kent die stand niet, dus telt hij de stap terug die pinch.js zo zet */ const k = this.vraagK += ((this.vraagt ? 1 : 0) - this.vraagK) * zacht(9, dt), h = P.h.find(q => q.n === 'R'); if (k > .01 && dt > 0 && h) { const e = Math.exp(-13 * (P.wil.snel ?? 1) * dt), w = .02 * Math.sin(this.spel.t * 7); ['x', 'y', 'z'].forEach((as, i) => { const wil = mix(WIJSP.p[i], VRAAG.p[i] + (i === 0 ? w : 0), k), wd = mix(WIJSP.d[i], VRAAG.d[i], k); h.p[as] = (wil - WIJSP.p[i] * (1 - e)) / e; h.d[as] = (wd - WIJSP.d[i] * (1 - e)) / e; }); } }
    const d = S.don; if (d && !d.zegt && !d.trek && !this.mee.don && !this.loop.don && (this.trekT -= dt) <= 0) { d.trek = { t: 0 }; this.trekT = 11; } if (d && this.schudT >= 0) { this.schudT += dt; const h = d.h[1]; if (h.naam === 'geef') h.naar.p.y = EIGEN.geef.p[1] + .055 * Math.sin(this.schudT * 8.6) * glad(.1, .3, this.schudT) * (1 - glad(1.7, 2.0, this.schudT)); }
  }
  // Don draait eerst zijn ogen en zijn kop, en dan zijn hele lijf. vlug = hoe snel (rad per tel)
  donKijk(dt) {
    const d = this.S.don; if (!d?.regie) return; const P = this.punt(this.dk || this.dkOud || 'held', this.dp ??= v3()); if (this.dk) this.dkOud = this.dk; const dx = P.x - d.p.x, dz = P.z - d.p.z, l = Math.max(.5, Math.hypot(dx, dz)), a = Math.atan2(dx, dz); if (this.da === undefined) { this.da = a; this.dl = l; this.dy = P.y; d.yaw = d.regie.yaw = a; }
    this.da = kort(this.da + klem(kort(a - this.da), -this.vlug * dt, this.vlug * dt)); const u = zacht(6, dt); this.dl += (l - this.dl) * u; this.dy += (P.y - this.dy) * u; (this.bordP ??= v3()).set(d.p.x + Math.sin(this.da) * this.dl, this.dy, d.p.z + Math.cos(this.da) * this.dl); d.bordP = this.bordP;
    if (this.loop.don) return; const w = kort(this.da - d.regie.yaw), vrij = this.dk === 'bord' ? .80 : .30; this.draaitDon = Math.abs(w) > (this.draaitDon ? vrij * .6 : vrij); if (this.draaitDon) d.regie.yaw = kort(d.regie.yaw + klem(w - Math.sign(w) * vrij * .5, -1, 1) * Math.min(2.6, this.vlug * 1.4) * dt * 1.6);
  }
  // op een camerawissel staat hij meteen goed, zonder dat je hem ziet draaien
  draaiNu() { const d = this.S.don; if (!d?.regie || this.loop.don) return; const P = this.punt(this.dk || 'held'); sta(d, d.p.clone(), Math.atan2(P.x - d.p.x, P.z - d.p.z)); d.regie.yaw = d.yaw; this.da = undefined; }
  // iemand loopt: langs de punten P, v = hoe hard, yaw = waar hij aan het eind heen kijkt
  gaat(n, P, v, yaw, klaar) { const h = this.iemand(n); if (h) this.loop[n] = { h, P: P.map(p => [...p]), v, yaw, s: 0, klaar }; }
  loopStap(dt) {
    for (const n in this.loop) {
      const q = this.loop[n]; if (!q) continue; const { h } = q, p = h.p, O = this.spel.OFF, dx = q.P[0][0] + O.x - p.x, dz = q.P[0][1] + O.z - p.z, l = Math.hypot(dx, dz); let rest = l; for (let i = 1; i < q.P.length; i++) rest += Math.hypot(q.P[i][0] - q.P[i - 1][0], q.P[i][1] - q.P[i - 1][1]); q.s = Math.min(q.v, q.s + (n === 'pinch' ? 9 : 3.4) * dt, Math.sqrt(2 * (n === 'pinch' ? 9 : 2.6) * Math.max(0, rest)) + .04); const st = Math.min(l, q.s * dt), yaw0 = n === 'don' ? h.regie.yaw : h.yaw, a = rest < .40 && q.yaw !== undefined ? q.yaw : l > .02 ? Math.atan2(dx, dz) : yaw0, Y = yaw0 + klem(kort(a - yaw0), (n === 'pinch' ? -9 : -2.8) * dt, (n === 'pinch' ? 9 : 2.8) * dt);
      if (l > 1e-4) { p.x += dx / l * st; p.z += dz / l * st; } const v = rest > .03 ? q.s : 0; if (n === 'don') { h.regie.yaw = Y; h.regie.v = v; } else { if (n === 'pinch') this.pinWil = Y; h.zet(p, Y, v); } if (l < .04 && q.P.length > 1) q.P.shift(); else if (rest < .015) { if (n === 'don') h.regie.v = 0; else h.zet(p, Y, 0); delete this.loop[n]; q.klaar?.(); }
    }
  }
  // ---- de hengel in zijn vuist ----
  // na zijn eigen stap (d.regie.na): dan staat zijn hand al goed. Wijst hij, dan wijst de punt naar het stuk van het plan waar het over gaat; anders is het een staf op de grond, of hij ligt over zijn schouder
  stokStap(dt) {
    const d = this.S.don, m = this.kamer.stok, h = d.h[1], N = h.nu; if (!this.aan || !m.visible || !N) return; const O = this.spel.OFF; if (this.muur) { /* hij staat tegen de muur, naast het bord */ m.position.set(1.72, .462, -3.90); m.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(-.05, 1, -.105).normalize()); m.position.y = .47; return; }
    const M = d.w.matrixWorld, n = h.naam, g = (this.sg ??= v3()).copy(N.p).addScaledVector(N.y, .10).addScaledVector(N.z, -.05).applyMatrix4(M), r = this.sr ??= v3(); let s = 0;
    if (n === 'stokwijs') { r.copy(this.punt(this.stokNaar, this.sp_ ??= v3())).sub(g).normalize(); } else if (n === 'stokrust') r.set(-.16, .74, -.65).normalize().transformDirection(M); else r.set(-.05, 1, .04).normalize().transformDirection(M);
    if (!this.stokDir) this.stokDir = r.clone(); this.stokDir.lerp(r, zacht(n === 'stokwijs' ? 9 : 7, dt)).normalize(); const R = this.stokDir, K = this.kamer.kont, T_ = this.kamer.puntY; if (n !== 'stokwijs' && n !== 'stokrust') s = -klem((g.y - O.y) / Math.max(.4, R.y) - K - .012, 0, .85); this.stokS += (s - this.stokS) * zacht(9, dt);
    /* nooit door het bord heen */ let ver = this.stokS; if (R.z < -.05) { const l = (g.z - O.z - (PLAN.p.z + .035)) / -R.z; if (T_ - ver > l) ver = T_ - l; } m.position.copy(g).addScaledVector(R, -ver).sub(O); m.quaternion.setFromUnitVectors(this.op_ ??= v3(0, 1, 0), R);
    /* vlak voor het bord zie je alleen de punt: die tekent */ const P = this.tekent && this.punt('bord', this.pp ??= v3()); if (P) { const v = (this.pr ??= v3()).copy(g).sub(P); v.z = Math.max(v.z, .55 * v.length()); v.normalize(); m.quaternion.setFromUnitVectors(this.op_, v.clone().negate()); m.position.copy(P).sub(O).addScaledVector(v, T_ + .01 + .20 * (this.klopK || 0)); }
    /* de vingers langs de hengel: h.naar is waar zijn hand heen gaat, in maten van zijn borst en gespiegeld */ if (n === 'stokwijs' && h.naar) { const w = (this.hw ??= v3()).copy(g).addScaledVector(R, 1).applyMatrix4((this.hi ??= new T.Matrix4()).copy(M).invert()).sub(N.p); w.x *= -1; if (w.z > .12) h.naar.y.lerp(w.normalize(), zacht(8, dt)).normalize(); }
  }
  erna(dt) { if (!this.aan) return; const { S } = this; for (const n of ['vinnie', 'sledge']) if (this.wie[n]?.aan_) this.wie[n].stap(dt, S.camera); if (S.pinch) S.pinch.stap(dt, S.camera); /* het potloodje zit in Sledges vuist, en verdwijnt daar bijna in */ const h = this.wie.sledge, m = this.kamer.pen; if (h?.aan_) { h.handpunt(m.position); m.position.sub(this.spel.OFF); m.position.y -= .035; m.rotation.set(.35, 0, -.30 + .25 * Math.sin(this.spel.t * 17) * (h.wil.R === 'schrijf' ? 1 : 0)); m.visible = h.wil.R === 'schrijf' || h.wil.R === 'laagneer'; } else m.visible = false; }
}

// ---------------- de les ----------------
class Les {
  constructor(spel) { this.sp = spel; this.S = spel.S; this.L = null; this.shot = 'titel'; this.shotT = 0; }
  // zeg een zin, meteen. q.id = het nummer
  zeg(id) { const { praat } = this.S, [n, t] = Z[id], q = praat.zeg(t, HOE[id] || (n === 'held' || n === 'kling' ? 'gewoon' : STEM[n]), { wie: STEM[n], voor: 4, dring: false }); if (praat.nu !== q) { praat.rij = praat.rij.filter(a => a !== q); if (praat.bij) praat.weg(praat.bij); praat.begin(q); } q.id = id; (this.sp.gezegd ??= []).push(id); this.sp.klas.begint(id, q); return q; }
  // is een zin echt klaar? Met een opname als hij uitgesproken is, zonder als je hem hebt kunnen lezen
  klaar(q) { const { praat, stem } = this.S; if (!q) return true; if (praat.rij.includes(q)) return false; if (praat.nu !== q && praat.bij !== q) return true; return q.stem ? (stem?.rest(q) ?? 0) <= .03 : q.t > .55 + q.tekst.length / 16; }
  speel(L, klaar) {
    const { S, sp } = this; this.L = L; this.i = -1; this.shot = L[0].s; this.shotT = 0; S.praat.wis?.(); const Y = Math.atan2(S.held.kijk.x, S.held.kijk.z); this.f = sp.film('planles', 900, { na: .01, wat: () => ({ ...NIETS, blokY: Y, blik: Y }), klaar: over => { this.L = null; if (S.praat.nu) S.praat.weg(); S.praat.wis?.(); klaar(over); } }); this.volgende();
  }
  volgende() { const b = this.b = this.L[++this.i]; if (!b) { this.f.t = this.f.T; return; } this.bT = this.naT = 0; this.gedaan = new Set(); if (b.s && b.s !== this.shot) this.naarShot(b.s); b.voor?.(); this.q = b.z ? this.zeg(b.z) : null; const t = b.z ? Z[b.z][1] : ''; this.knippen = (b.snij || []).map(([w, s]) => [t.indexOf(w), s]); this.dingen = (b.op || []).map(([w, f]) => [t.indexOf(w), f]); this.sp.klas.tekent = false; b.doe?.(this.q); }
  op(t, id, f) { if (this.bT >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  // de camera rijdt naar een andere tekening. nieuw = na een ander beeld: dan begint hij er vlak naast en glijdt hij er in
  rit(n, nieuw = false) { const q = RIT[n], r = this.rt; if (!r || nieuw || this.shot !== 'rit') this.rt = { x: q[0] - 150, y: q[1] + 30, d: q[2] * 1.30, k: q[3], V: {}, q }; else r.q = q; }
  ritCam(P, L, dt) { const r = this.rt, O = this.sp.OFF, g = (k, doel, om) => { const y = r[k] - doel, v = r.V[k] || 0, c = v + om * y, e = Math.exp(-om * dt); r.V[k] = (v - om * c * dt) * e; r[k] = doel + (y + c * dt) * e; }; g('x', r.q[0], 2.5); g('y', r.q[1], 2.5); g('d', r.q[2], 1.9); g('k', r.q[3], 1.9); const t = this.sp.t, [a, b, c] = OP(r.x, r.y); P.set(a + O.x + r.k * r.d + .008 * Math.sin(t * .9), b + O.y + .03 * r.d + .006 * Math.sin(t * 1.3), c + O.z + r.d); L.set(a + O.x, b + O.y, c + O.z); return 42; }
  // een tekening gaat leven: fn(tellen) geeft waar hij heen beweegt (zie beweeg in planbord.js). Zonder fn hangt hij weer stil
  leef(n, fn = null) { if (fn) this.L_[n] = { fn, t: 0 }; else { delete this.L_[n]; this.sp.kamer.plan.beweeg(n); } }
  naarShot(n) { if (n && n !== this.shot) { this.shot = n; this.shotT = 0; } }
  stap(dt) {
    const b = this.b; if (!this.L || !b) return; this.bT += dt; this.shotT += dt; for (const n in this.L_) { const q = this.L_[n]; q.t += dt; this.sp.kamer.plan.beweeg(n, q.fn(q.t)); } { const b = this.shot === 'knopje', K = this.sp.kamer; if (K.bijDeur !== b) { K.bijDeur = b; K.lichtRust = 0; } } this.sp.kamer.bundelK = this.shot === 'rit' || this.shot === 'capedicht' ? .12 : 1; const k = !this.q ? -1 : this.klaar(this.q) ? 1e9 : this.q.n; let s = null; for (const [i, n] of this.knippen) if (k > i) s = n; if (s) this.naarShot(s); for (const q of this.dingen) if (k > q[0] && !q[2]) { q[2] = true; q[1](); } b.bij?.(this.bT, dt);
    if (this.q && !this.klaar(this.q)) { this.naT = 0; return; } this.naT += dt; if (this.bT >= (b.T || 0) && (!b.tot || b.tot() || this.bT > 9) && this.naT >= (b.na ?? .3)) this.volgende();
  }
  // het hele verhaal van de les, stuk voor stuk
  begin() {
    const { S, sp } = this, { klas, kamer } = sp, B = kamer.plan, zw = k => { sp.zwart.style.opacity = klem(k, 0, 1); }, z = sp.zit = { hand: 'blad', leun: 0, wring: 0, kijk: null }, G = S.geluid, gelaat = (oog, mond) => { if (S.fig?.gelaat) S.fig.gelaat.film = oog || mond ? { oog, mond, w: 1 } : null; }, stift = (n, T_) => { klas.focus = null; B.toon(n, T_); if (T_ > .2) kl(S, 'M21', .32, { van: .9, lang: Math.min(3, T_) }); }, tik = () => kl(S, 'M22', .55, { van: .16 }, () => G.tok?.(.35)), held = (oog, hand = 'blad', mond) => () => { gelaat(oog, mond); z.hand = hand; }, doe = (n, g) => { delete klas.terug[n]; klas.doe(n, g); }, don = g => doe('don', g);
    B.leeg(); this.L_ = {}; this.grijpT = undefined; kamer.hevel = 1; kamer.zetLicht(GEWOON, true); kamer.lux.naar(0, true); kamer.staart.zie(true); sp.fase = 'les'; klas.focus = [430, 110]; zw(1);
    this.speel([
      { s: 'rij', T: 1.15, na: 0, doe: () => { gelaat(null); don({ gez: 'gemeen', R: 'stokwijs', wijs: 'held', L: 'sigrust', kijk: 'held', lijf: .04 }); klas.draaiNu(); }, bij: t => zw(1 - glad(.10, .85, t)) },
      { s: 'rij', z: 'DM161', na: .55, snij: [['wanted', 'donstok']], op: [['job', () => { z.wring = .8; }]] },
      { s: 'dondicht', z: 'DM162', na: .10, snij: [['Vinnie', 'vinnieblind']], op: [['Vinnie', () => { klas.dk = 'vinnie'; doe('vinnie', { gez: 'verveeld', R: 'horloge', kijk: null, lijf: [-.24, 0, .12], kop: [.10, 0, .10] }); doe('pinch', { gez: 'dom', kijk: null, kop: [.16, 0, .14] }); }]] },
      /* hij kijkt er niet eens bij op: zijn staart doet het */ { s: 'staart', T: 3.75, na: 0, doe: () => { kamer.staart.wil = 1; doe('vinnie', { gez: 'verveeld', L: 'over', R: 'horloge', kijk: null, kop: [.14, 0, .12] }); }, bij: () => { this.op(1.30, 'dicht', () => this.naarShot('staartdicht')); const v = kamer.staart; if (v.k >= .99) { if (this.grijpT === undefined || this.grijpT > this.bT) this.grijpT = this.bT; v.trek = glad(.10, .24, this.bT - this.grijpT) * (1 - glad(.75, 1.1, this.bT - this.grijpT)); kamer.lux.trekZet(v.trek); this.op(this.grijpT + .20, 'val', () => { kamer.lux.naar(1); kl(S, 'M38', .8, { van: .28 }, () => { G.blik?.(.35); G.rommel?.(.4, 700); }); }); this.op(this.grijpT + .72, 'neer', () => { /* de klap onderaan zit al in de opname */ if (!S.klank?.kan('M38')) G.blik?.(.6); sp.schud(.012); }); this.op(this.grijpT + 1.05, 'los', () => { v.wil = 0; }); } } },
      { s: 'donpinch', z: 'DM172', na: .05, doe: () => { kamer.staart.wil = 0; kamer.lux.trekZet(0); klas.dk = 'pinch'; klas.draaiNu(); }, op: [['Lights', () => sp.schud(.02)]] },
      /* Pinch schrikt wakker, en rent voor de hele klas langs naar het knopje bij de deur */ { s: 'pinch', T: .62, na: 0, doe: () => { doe('pinch', { gez: 'schrik', L: 'klein', R: 'klein', kop: [-.14, 0, 0], kijk: 'don', stoer: 0 }); } },
      { s: 'rent', T: 1.0, na: 0, tot: () => !klas.pl || klas.pl.waar === 'sta', doe: () => { klas.haalLicht(); for (const n of ['vinnie', 'sledge']) doe(n, { kijk: 'pinch' }); z.kijk = 'pinch'; } },
      { s: 'knopje', T: .5, na: 0, tot: () => !klas.pl || klas.pl.uit > .10 },
      { s: 'les', T: 3.75, na: 0, doe: () => { don({ gez: 'trots', R: 'stokrust', L: 'sigrust', kijk: 'held', lijf: 0, kop: [0, 0, 0] }); z.kijk = null; for (const n of ['vinnie', 'sledge']) doe(n, { kijk: 'don' }); } },
      /* de titel: twee harde tikken, en dan rijdt de camera over het bord */ { s: 'rit', T: 2.5, na: 0, doe: () => { klas.lichtKlaar(); klas.pinchZit(); doe('pinch', RUST.pinch); this.rit('titel'); don({ gez: 'trots', R: 'stokwijs', L: 'sigrust', kijk: 'bord' }); klas.focus = [470, 118]; klas.tekent = true; klas.klop(2, .42, .55); }, bij: t => { klas.focus = [470 + 330 * glad(1.45, 2.3, t), 118 + 60 * glad(1.45, 2.3, t)]; this.op(1.5, 'v', () => this.rit('jij')); } },
      { s: 'rit', T: 1.0, na: 0, doe: () => { z.kijk = 'bord'; klas.focus = [1010, 520]; klas.tekent = true; }, bij: t => { klas.focus = [mix(800, 1040, glad(0, .8, t)), mix(178, 560, glad(0, .8, t))]; } },
      { s: 'heldwijs', z: 'HM02', na: .45, doe: held('geirriteerd', 'wijs') },
      { s: 'vinnie', z: 'VM03', na: .6, snij: [['The foldsss', 'capedicht']], doe: () => { gelaat(null); z.hand = 'blad'; z.kijk = null; } },
      /* en dit is heel belangrijk: dat hij zelf ver weg blijft */ { s: 'mefar', z: 'DM163', na: .35, snij: [['important', 'dondicht']], doe: () => { klas.focus = [1610, 150]; klas.tekent = true; klas.klop(3, .36, .30); } },
      { s: 'donlicht', z: 'DM04', na: .4, snij: [['Pinch walks', 'rit'], ['and he', 'donpinch']], op: [['Pinch walks', () => { this.rit('drones'); stift('drones', 1.2); this.leef('drones', t => ({ y: 5 * Math.sin(t * 3.1), r: .025 * Math.sin(t * 2.2) })); /* het kleine Pinchje hupt van zijn tekening naar de drones */ klas.focus = [300, 540]; klas.tekent = true; B.toon('loopt', 0); this.leef('loopt', t => { const u = glad(.1, 2.6, t), x = 205 * u, y = -150 * u - 34 * Math.abs(Math.sin(t * 8)) * (u < 1 ? 1 : 0); klas.focus = [330 + x, 610 + y]; return { x, y, r: .14 * Math.sin(t * 8) * (u < 1 ? 1 : 0) }; }); }], ['and he', () => { klas.tekent = false; klas.focus = [690, 330]; klas.dk = 'pinch'; klas.draaiNu(); stift('aas', 1.1); }]] },
      { s: 'pinchbord', z: 'PM05', na: .25, snij: [['my whole', 'pinch']], doe: () => { this.leef('loopt'); B.weg('loopt'); } },
      { s: 'rit', z: 'DM06', na: .3, snij: [['Step three', 'donlicht'], ['and the ship', 'rit'], ['pick him', 'donpinch']], doe: () => { this.rit('pak', true); stift('pak', .9); klas.tekent = true; this.leef('pak', t => { const k = glad(.8, 1.2, t) * (1 - glad(3.4, 4.2, t)); return { y: -26 * k * (1 + .3 * Math.sin(t * 5)), x: 5 * k * Math.sin(t * 31), r: .035 * k * Math.sin(t * 23) }; }); }, op: [['Step three', () => { klas.tekent = false; klas.dk = 'held'; klas.draaiNu(); }], ['and the ship', () => { /* het komt van heel ver aan zweven */ this.rit('schip', true); B.toon('schip', 0); klas.dk = 'bord'; klas.focus = [1500, 120]; klas.tekent = true; this.leef('schip', t => { const u = glad(0, 1.5, t); klas.focus = [mix(1560, 1330, u), mix(96, 150, u)]; return { s: mix(.10, 1, u), x: 250 * (1 - u), y: -120 * (1 - u) + 6 * Math.sin(t * 2.3) * u, r: -.25 * (1 - u) + .018 * Math.sin(t * 1.7) }; }); }], ['pick him', () => { klas.tekent = false; klas.dk = 'pinch'; klas.draaiNu(); doe('pinch', { gez: 'wauw', L: 'klein', R: 'klein' }); }]] },
      { s: 'rit', z: 'DM164', na: .35, snij: [['It is not', 'dondicht']], doe: () => { this.rit('patat', true); klas.focus = [1350, 384]; klas.tekent = true; klas.klop(3, .36, .35); }, op: [['It is not', () => { klas.dk = 'held'; klas.draaiNu(); }]] },
      { s: 'pinchbord', z: 'PM07', na: .5, snij: [['What is', 'pinch']], doe: () => { klas.focus = [217, 250]; } },
      { s: 'donpinch', z: 'DM08', na: .3 }, /* hij klimt er zelfs voor op zijn bankje */ { s: 'pinch', z: 'PM09', na: .35, doe: () => klas.pinchStaat() },
      { s: 'vinger', T: 1.25, na: 0, doe: () => { klas.pinchZit(); doe('sledge', { gez: 'denkt', L: 'tafel', R: 'vinger', lijf: [0, 0, .04], kop: [.04, 0, 0], kijk: 'don' }); z.kijk = 'sledge'; klas.focus = null; } },
      { s: 'vinger', z: 'SM10', na: .35, snij: [['Is this', 'sledge']] },
      { s: 'donsledge', z: 'DM11', na: .15, doe: () => { z.kijk = null; } }, { s: 'sledge', z: 'SM12', na: .7 },
      { s: 'donlicht', z: 'DM13', na: .35, snij: [['You, kid', 'donstok'], ['You shoot', 'rit']], doe: () => { klas.dk = 'held'; klas.draaiNu(); }, op: [['You, kid', () => { klas.dk = 'held'; doe('vinnie', { kijk: 'held' }); doe('sledge', { kijk: 'held', gez: 'bot' }); }], ['You shoot', () => { /* van YOU naar het schip, en BOEM */ this.rit('schot', true); klas.focus = [1120, 640]; klas.tekent = true; B.toon('schot', 0); const X = 120, Y = -330; let raak = 0; this.leef('schot', t => { const u = klem((t - .25) / .48, 0, 1); klas.focus = [1140 + X * u, 650 + Y * u]; if (u >= 1 && !raak) { raak = t; B.toon('boem', 0); klas.tekent = false; B.klop(.7); sp.schud(.03); kamer.schrik = .5; kl(S, 'M26', .6, {}, () => G.klap(.5)); this.leef('boem', q => ({ s: .3 + .7 * glad(0, .12, q) + .18 * Math.exp(-6 * q) * Math.sin(q * 26), r: .05 * Math.exp(-4 * q) * Math.sin(q * 30) })); this.leef('schip', q => { const e = glad(.05, 1.0, q), k = Math.exp(-2.6 * q); return { x: 14 * k * Math.sin(q * 41), y: 16 * e * (1 - glad(1.8, 3.2, q)) + 8 * k * Math.sin(q * 33), r: .16 * e * (1 - glad(1.8, 3.2, q)) }; }); } if (u >= 1) return { s: .001 }; return { x: X * u, y: Y * u, r: 1.918, s: 1.15 }; }); }]] },
      { s: 'held', z: 'HM14', na: .45, doe: held('verrast', 'schouders') },
      { s: 'rit', z: 'DM15', na: .35, snij: [['We built', 'dontrots'], ['It is already', 'donlicht']], doe: () => { gelaat(null); z.hand = 'blad'; this.leef('schot'); B.weg('schot'); this.rit('kanon', true); stift('kanon', 1.3); klas.tekent = true; let knal = false; /* een keer: this.op begint bij elke nieuwe zin opnieuw */ this.leef('kanon', t => { const k = t > 1.75 ? Math.exp(-5 * (t - 1.75)) : 0; if (t > 1.75 && !knal) { knal = true; B.klop(.5); sp.schud(.02); kl(S, 'M34', .5, { toon: .62, van: .36 }, () => G.klap(.35)); } return { x: 26 * k, y: 9 * k, r: .05 * k }; }); }, op: [['We built', () => { klas.tekent = false; klas.dk = 'held'; klas.draaiNu(); }]] },
      { s: 'heldser', z: 'HM16', na: .25, doe: held('geirriteerd') },
      /* hij weet het niet. Eerst zoekt hij het op zijn eigen bord, en dan draait hij zich heel langzaam om */ { s: 'draait', T: 4.3, na: 0, doe: () => { klas.focus = [1450, 700]; don({ gez: 'wantrouwig', R: 'stokwijs', L: 'sigrust', kijk: 'bord', kop: [0, 0, 0], lijf: .02 }); klas.draaiNu(); }, bij: () => { this.op(1.15, 'om', () => { klas.vlug = .62; don({ gez: 'wantrouwig', R: 'stokgrond', kijk: 'sledge', kop: [.05, 0, 0] }); }); } },
      { s: 'draait', z: 'DM17', na: .25, doe: () => { klas.vlug = 14; klas.focus = null; } },
      { s: 'allen', T: 1.9, na: 0, doe: () => { gelaat(null); z.kijk = 'sledge'; doe('vinnie', { kijk: 'sledge', gez: 'benieuwd', R: 'rust' }); doe('pinch', { kijk: 'sledge', gez: 'dom' }); doe('sledge', { gez: 'schrik', kijk: 'don', L: 'tafel', R: 'laagneer', kop: [0, 0, 0] }); }, bij: () => { this.op(.75, 'a', () => doe('sledge', { gez: 'denkt', kijk: 'vinnie' })); this.op(1.35, 'b', () => doe('sledge', { gez: 'kwartje', kijk: 'don' })); } },
      { s: 'sledge', z: 'SM18', na: .3 },
      { s: 'don', T: 1.5, na: 0, doe: () => { don({ gez: 'verveeld', kijk: 'sledge', kop: [.16, 0, 0], lijf: .02, doe: 'blaas' }); } },
      { s: 'pinch', z: 'PM159', na: .55, doe: () => { doe('sledge', { kijk: 'pinch', gez: 'denkt' }); } },
      { s: 'donpinch', z: 'DM160', na: .35, doe: () => { klas.dk = 'pinch'; klas.draaiNu(); }, op: [['close', () => doe('pinch', { gez: 'dom', L: 'rust', R: 'wrijf', kop: [-.06, 0, .16], stoer: 0 })]] },
      { s: 'pinch', T: 1.1, na: 0, doe: () => { klas.dk = 'held'; } },
      { s: 'vinnie', z: 'VM19', na: .9, snij: [['I did not', 'kaartver']], doe: () => { z.kijk = null; /* het peertje bij de kaart */ kamer.zetLicht({ peer: [0, .85, 0] }); }, op: [['map, my', () => {}]] },
      { s: 'heldser', z: 'HM20', na: .4, doe: () => { kamer.zetLicht({ peer: [0, 0, 0] }); held('geirriteerd', 'leun')(); } },
      { s: 'sledgeheld', z: 'SM21', na: .15 },
      { s: 'donsledge', z: 'DM22', na: .1, op: [['SLEDGE', () => { sp.schud(.05); kamer.schrik = 1; }]] },
      { s: 'duik', T: 1.25, na: 0, doe: () => { doe('sledge', { gez: 'schrik', L: 'laagneer', R: 'laagneer', lijf: [.42, 0, 0], kop: [.25, 0, 0], kijk: 'don' }); doe('vinnie', { gez: 'verveeld', kijk: null, R: 'das' }); } },
      /* hij komt voor je bankje staan */ { s: 'komt', T: 2.0, na: 0, tot: () => !klas.loop.don, doe: () => { gelaat(null); /* een peertje boven je bankje, net als bij een verhoor */ kamer.zetLicht({ peer: [.62, 0, 0] }); klas.muur = true; klas.vlug = 14; const d = S.don; if (d) { sta(d, sp.wer(v3(1.25, 0, -2.45)), -.9); d.regie.yaw = d.yaw; klas.da = undefined; } don({ gez: 'sip', L: 'sigrust', R: 'laag', kijk: 'held', lijf: .02, rood: 0, tril: 0 }); klas.gaat('don', [[PLEK.bij.x, PLEK.bij.z]], 1.05, -.08); } },
      { s: 'boven', z: 'DM23', na: .3, snij: [['kid', 'donbij'], ['Yours', 'b_emmer'], ['A full', 'donbij']], op: [['Yours', () => { /* Pinch mag de emmer aanwijzen */ stift('emmer', .8); const P = S.pinch; if (P) { klas.pinchOp(sp.wer(v3(-1.62, 0, -3.62)), 1.25); klas.pinWil = 1.0; doe('pinch', { gez: 'trots', L: 'heup', R: 'wijs', kijk: 'bord', kop: [-.1, 0, 0], stoer: 1 }); } }]] },
      { s: 'heldop', z: 'HM24', na: .15, op: [['to', () => { z.hand = 'geef'; }]], doe: held('rust') },
      /* een echte handdruk: zijn grote poot om jouw hand */ { s: 'hand', T: 1.35, na: 0, doe: () => { z.hand = 'geef'; don({ R: 'geef', lijf: .20 }); }, bij: () => { this.op(.74, 'vast', () => { klas.schudT = 0; }); } },
      { s: 'hand', z: 'DM25', na: .15, snij: [['Don Smolder', 'donbij']], voor: () => { z.hand = 'geef'; don({ R: 'geef' }); }, bij: () => { if ((this.q?.n || 0) > 24) this.op(0, 'los', () => { z.hand = 'blad'; don({ R: 'zak' }); }); } },
      /* en dan dat kleine lachje, als hij denkt dat je niet meer kijkt */ { s: 'donlach', T: 2.0, na: 0, doe: () => { klas.stilK = true; don({ gez: 'gemeen', kijk: 'opzij', kop: [.10, 0, .06], lijf: 0, L: 'sigrust' }); }, bij: () => { this.op(.65, 'l', () => { don({ gez: 'trots', kijk: 'opzij', kop: [.05, 0, .12] }); }); } },
      { s: 'boven', z: 'DM26', na: .15, snij: [['Pinch', 'donpinch']], op: [['Pinch', () => { klas.dk = 'pinch'; klas.draaiNu(); }]], doe: () => { klas.stilK = false; gelaat(null); kamer.hevel = 1; kamer.zetLicht(GEWOON); kamer.lux.naar(0); kl(S, 'M39', .6, {}, () => G.rommel?.(.4, 900)); const P = S.pinch; if (P) { klas.pinchZit(); doe('pinch', RUST.pinch); } } },
      { s: 'pinch', z: 'PM27', na: .05, doe: () => klas.pinchStaat() },
      /* rennen in de klas: het bordje boven de deur zegt het nog */ { s: 'bordje', T: .95, na: 0, doe: () => { if (S.pinch) S.pinch.w.visible = false; } },
      { s: 'post', T: 3.3, na: 0, doe: () => { const P = S.pinch; if (!P) return; P.w.visible = true; klas.pinchOp(sp.wer(v3(1.75, 0, .95)), 1.1); doe('pinch', { gez: 'stoer', L: 'loop', R: 'loop', kop: [-.08, 0, 0], lijf: [.16, 0], kijk: null, stoer: 0 }); klas.gaat('pinch', [[4.10, 2.06]], 2.7, undefined, () => { P.x.plet = .8; sp.schud(.05); kl(S, 'J05', .5, { toon: 1.5 }, () => G.klap(.4)); doe('pinch', { gez: 'au', L: 'rust', R: 'oog', lijf: [-.30, 0], kop: [-.20, 0, .2] }); this.au = this.bT; P.v = 0; }); z.kijk = 'pinch'; },
        bij: (t, dt) => { const P = S.pinch, a = this.au; if (!P || a === undefined) return; const u = t - a; if (u < .28) { const p = P.p; p.x -= 1.5 * dt; p.z -= .3 * dt; P.zet(p, klas.pinWil, 0); } this.op(a + .75, 'hm', () => doe('pinch', { gez: 'dom', kop: [0, 0, -.12], lijf: [0, 0], R: 'wrijf' })); this.op(a + 1.15, 'door', () => { doe('pinch', { gez: 'stoer', L: 'loop', R: 'loop', kop: [0, 0, 0], kijk: 'deur' }); klas.gaat('pinch', [[4.05, 2.62], [6.6, 2.50]], 2.3); }); } },
      /* en daar gaan ze: Don, Vinnie, en Sledge die nog bukt voor de deur */ { s: 'weg', T: 5.2, na: 0, doe: () => { this.au = undefined; const { vinnie: v, sledge: h } = klas.wie, d = S.don; klas.stilK = true; z.kijk = 'don'; kamer.staart.zie(false); if (S.pinch) S.pinch.w.visible = false; if (d) { sta(d, sp.wer(v3(2.35, 0, 1.55)), .95); d.regie.yaw = d.yaw; klas.dk = 'deur'; klas.da = undefined; don({ gez: 'verveeld', L: 'sigrust', R: 'laag', kijk: 'deur', lijf: 0, kop: [0, 0, 0] }); klas.gaat('don', [[3.6, 2.78], [6.3, 2.85]], 1.15); } if (v) { sta(v, sp.wer(v3(-.9, 0, 2.55)), 1.45); v.doe({ gez: 'verveeld', L: 'rug', R: 'rug', lijf: [0, 0, 0], kop: [0, 0, 0], kijk: null }); klas.gaat('vinnie', [[1.6, 2.75], [6.3, 2.85]], 1.15); } if (h) { sta(h, sp.wer(v3(1.10, 0, 1.50)), .8); h.doe({ gez: 'sip', L: 'hang', R: 'hang', lijf: [.05, 0, 0], kop: [.10, 0, 0], kijk: null }); this.sl = true; } },
        bij: () => { this.op(2.0, 'sl', () => { klas.gaat('sledge', [[2.3, 2.35], [3.4, 2.80], [6.3, 2.85]], 1.0); }); this.op(1.2, 'kijkt', () => { doe('sledge', { kijk: 'held', gez: 'lach', R: 'duimweg' }); }); this.op(2.3, 'neer', () => doe('sledge', { kijk: null, gez: 'rust', R: 'hang' })); this.op(3.0, 'k', () => { z.kijk = 'sledge'; }); } }
    ], () => sp.naLes());
  }
  camera(t, P, L) {
    const b = SHOT[this.shot], { sp } = this, O = sp.OFF; if (b?.rit) return this.ritCam(P, L, Math.min(.05, sp.beeldDt || 1 / 60)); if (b?.gz) { const f = (this.gz ??= new Gezicht(this.S, n => sp.iemand(n))).zet(b, this.shotT, sp.beeldDt || 1 / 60, P, L); if (f) return f; } const [p, l, f] = typeof b === 'function' ? b(this.shotT, this) : SHOT.les(this.shotT); P.set(p[0] + O.x, p[1] + O.y, p[2] + O.z); L.set(l[0] + O.x, l[1] + O.y, l[2] + O.z); return f;
  }
}
SHOT.boven2 = u => [[-1.02, 1.18, 1.05 - .02 * u], [1.35, 1.62, -3.0], 46];

// ---------------- de plek ----------------
export class PlanSpel extends PlekSpel {
  constructor(S, id) { super(S, id, { off: v3(2050, 0, -1000), ver: 60 }); this.binnen = true; this.klas = new Klas(this); this.les = new Les(this); this.kp = v3(); this.fase = 'uit'; this.praatje = null; }
  get start() { return { ...(this.fase === 'voor' ? PLEK.binnen : PLEK.sta) }; }
  *maak(g) {
    /* Vinnie en Sledge horen bij de kroeg, maar zitten hier ook: dan zijn ze klaar voor deze lampen voor je er komt (achtergrond.js) */ this.halen = this.klas.haal(); this.gasten = this.klas.wie; this.kamer = yield* nieuw(PlanKamer, g); if (moe()) yield; yield* this.bots_(); const z = this.zwart = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:5;background:#050304;opacity:0;pointer-events:none'; document.getElementById('app').append(z);
  }
  *bots_() {
    const { x: X, z: ZZ, h: H, deur: E, gang: V } = KLAS, vast = { glad: true }, laag = { glad: true, doorkijk: true }, d = (x, y, z, m, yaw = 0, o = laag) => this.doos(x, y, z, m, yaw, o), a = E.z - E.b / 2, b = E.z + E.b / 2; d(1.2, -.25, 0, [X * 2 + 4, .5, ZZ * 2 + .6], 0, vast); d(0, H + .2, 0, [X * 2, .4, ZZ * 2], 0, vast); d(-X - .22, H / 2, 0, [.5, H, ZZ * 2 + .6], 0, vast); if (moe()) yield; d(0, H / 2, -ZZ - .20, [X * 2, H, .5], 0, vast); d(X / 2, H / 2, ZZ + .22, [X * 3, H, .5], 0, vast);
    /* de muur met de deur, en het gangetje: aan het eind zit de buitendeur */ d(X + .22, H / 2, (a - .06 - ZZ) / 2, [.5, H, a - .06 + ZZ], 0, vast); d(X + .22, H / 2, (b + .06 + ZZ) / 2, [.5, H, ZZ - b], 0, vast); d(X + .12, (E.h + H) / 2, E.z, [.3, H - E.h, E.b], 0, laag); d((X + V) / 2 + .2, 1.6, a - .18, [V - X + .2, 3.2, .4], 0, vast); d((X + V) / 2 + .2, 1.6, b + .18, [V - X + .2, 3.2, .4], 0, vast); d(V + .10, 1.6, E.z, [.4, 3.2, E.b + .4], 0, vast); d((X + V) / 2 + .2, 3.2, E.z, [V - X, .3, E.b + .4], 0, laag); d(5.55, 1.2, a + .10, [1.14, 2.4, .20], 0, laag); if (moe()) yield;
    /* de bankjes: het blad en het zitje */ const bank = ({ x, z, yaw, y, blad, b: B, d: D, v }) => { const s = Math.sin(yaw), c = Math.cos(yaw), m = v + D / 2; d(x + s * m, blad / 2, z + c * m, [B, blad, D], yaw); d(x - s * .02, y / 2, z - c * .02, [B * .92, y, .26], yaw); }; bank(BANK.held); bank(BANK.sledge); bank(BANK.pinch); if (moe()) yield; d(2.45, .46, 3.45, [.62, .92, .66], 2.1); d(-.35, .20, 1.86, [.50, .42, .60], .9); const q = BANK.vinnie; d(q.x, .25, q.z, [.46, .50, .46], q.yaw); { const m = q.v + q.d / 2; d(q.x + Math.sin(q.yaw) * m, q.blad / 2, q.z + Math.cos(q.yaw) * m, [q.b, q.blad, q.d], q.yaw); } d(q.x - Math.sin(q.yaw) * .22, .52, q.z - Math.cos(q.yaw) * .22, [.46, 1.04, .08], q.yaw);
    /* iedereen zelf, alleen voor de les */ this.lijfB = [this.paal(PLEK.don.x, 1.1, PLEK.don.z, .52, 2.2, laag), this.paal(BANK.sledge.x, 1.0, BANK.sledge.z, .46, 2.0, laag), this.paal(q.x, 1.0, q.z, .27, 2.0, laag), this.paal(BANK.pinch.x, .6, BANK.pinch.z, .22, 1.2, laag)]; this.lijven(false); /* Dons tafel, zijn troon, de kluis, de bokszak, de bouwlamp met zijn accu, de kruk met de ezelsmuts, de ton met hengels, de viskratten, de emmer */ if (moe()) yield; d(TAFEL.x, TAFEL.h / 2, TAFEL.z, [TAFEL.b + .14, TAFEL.h, TAFEL.d + .18], TAFEL.yaw); d(TROON.x, .28, TROON.z, [.92, .56, .78], TROON.yaw); d(TROON.x - Math.sin(TROON.yaw) * .32, .85, TROON.z - Math.cos(TROON.yaw) * .32, [.92, 1.7, .22], TROON.yaw); d(KLUIS.x, .39, KLUIS.z, [.66, .78, .56], -.10); this.paal(ZAK.x, 1.24, ZAK.z, .20, 1.04, laag); this.paal(-2.86, .72, -1.62, .22, 1.44, laag); d(-3.38, .13, -1.92, [.36, .26, .22], .5); if (moe()) yield; this.paal(-3.72, .48, -3.55, .20, .96, laag); this.paal(3.92, .36, -3.72, .28, .72, laag); d(-3.74, .30, 3.56, [.74, .60, .50], 0); d(-3.05, .15, 3.72, [.72, .30, .50], .25); this.paal(2.45, .15, -.38, .155, .30, laag);
  }

  // ---------------- begin en weg ----------------
  erin(van) {
    const { S } = this; this.klingLos = false; this.bultK = 0; this.gezegd = []; this.gelezen = false; this.hintT = 0; this.praatje = null; this.camNa = 0; this.kb = null; this.zwart.style.opacity = 1; this.kamer.legProppen(); this.klas.haal(); this.klas.in(); this.gepraat = new Set(); this.gaatT = 0; this.wachtB = null; this.zwartK = 1; this.voorT = 0; this.tikT = 0;
    /* uit Scenes: meteen de les. S.kijkje staat dan nog niet aan, daarom ook van */ if (S.kijkje || van === 'film') { this.begin_(); return; } this.fase = 'voor'; this.kamer.plan.leeg(); this.lijven(true); this.zetHeld(this.start); this.camNa = 3;
  }
  // Don, Sledge, Vinnie en Pinch: voor de les loop je om ze heen
  lijven(aan) { for (const c of this.lijfB || []) c.setEnabled(aan); }
  // je gaat zitten: het wordt even zwart, en dan begint de les. meteen = zonder dat zwart (proeven)
  gaZitten(meteen = false) { if (this.fase !== 'voor') return; const { S } = this; if (meteen) { S.praten.stop(); this.begin_(); return; } this.fase = 'gaat'; this.gaatT = .42; S.doen.weg?.(); S.geluid.tok?.(.5); }
  begin_() { const { S } = this; this.lijven(false); if (S.praat.nu) S.praat.weg(); this.praatje = null; this.wachtB = null; this.zwartK = 0; this.fase = 'les'; this.zwart.style.opacity = 1; this.beeld_ = null; for (const n of WIE) this.klas.doe(n, RUST[n]); this.zetHeld(PLEK.sta); this.bankje(true); this.les.begin(); }
  // voor de les praat je met wie je wilt, met ieder een keer
  praatMet(n) { const { S } = this; if (this.fase !== 'voor' || S.riool.film) return; this.gepraat.add(n); if (S.praat.nu) S.praat.weg(); this.zetHeld(PLEK.bijwie[n]); this.klas.dk = n === 'don' ? 'held' : this.klas.dk; this.toneel('planpraat', VOOR[n].map(id => this.regel(id)), () => { this.wachtB = null; this.klas.doe(n, { ...RUST[n], kijk: n === 'don' ? 'held' : RUST[n].kijk }); }); }
  // elk beeld voor de les
  voorStap(dt) {
    const { S, klas } = this, p = this.p, z = S.praten.q; if (this.wachtB && z && z.tekst === Z[this.wachtB][1]) { klas.begint(this.wachtB, z); this.wachtB = null; } if (this.zwartK > 0 && this.fase === 'voor') { this.zwartK = Math.max(0, this.zwartK - dt / .8); this.zwart.style.opacity = this.zwartK; }
    if (this.fase === 'gaat') { this.gaatT -= dt; this.zwart.style.opacity = klem(1 - this.gaatT / .36, 0, 1); if (this.gaatT <= 0) this.begin_(); return; } if (this.f) return; this.voorT += dt; if (this.voorT > 7 && !this.gehint && !S.praat.nu) { this.gehint = true; this.fluister(); }
    const bied = (id, tekst, x, y, z_, r, doe) => S.doen.bied({ id, tekst, p: this.wer(v3(x, y, z_), (this.bp ??= {})[id] ??= v3()), r, doe }); for (const [n, naam, x, y, z_, r] of BIJWIE) if (!this.gepraat.has(n)) bied('plan' + n, 'Talk to ' + naam, x, y, z_, r, () => this.praatMet(n)); bied('planzit', 'Sit down', BANK.held.x, .95, BANK.held.z, 1.25, () => this.gaZitten());
  }
  fluister() { this.zeg(Z.KM171[1], HOE.KM171, { voor: 3 }); (this.gezegd ??= []).push('KM171'); }
  eruit() { const { S } = this; this.les.L = null; this.lijven(false); this.wachtB = null; this.gehint = false; this.klas.uit(); this.bankje(false); this.fase = 'uit'; this.praatje = null; S.kling.w.visible = S.kling.aan; S.praten.stop(); S.kling.baan = S.kling.kijkt = null; S.kling.dood = null; S.fig.bultF = null; S.fig.filmKijk = null; if (S.fig.gelaat) S.fig.gelaat.film = null; this.zwart.style.opacity = 0; }
  // na de les, ook als je hem overslaat: de mobsters zijn weg, het plan staat er helemaal, en jij staat naast je bankje
  naLes() {
    const { S } = this; this.klas.uit(); this.bankje(false); this.kamer.plan.alles(); this.zwart.style.opacity = 0; this.tempo = 1; S.fig.filmKijk = null; if (S.fig.gelaat) S.fig.gelaat.film = null; if (S.kijkje) { S.plekken.verder(this.id); return; } this.zetHeld(PLEK.sta); this.fase = 'samen'; this.toneel('plansamen', SAMEN.map(id => this.regel(id)), () => { this.vrij(); }, 'leeg');
  }
  vrij() { const { S } = this; this.fase = 'vrij'; this.klingLos = true; S.kling.w.visible = true; this.kb = null; S.kling.baan = S.kling.kijkt = null; this.camNa = 3; }
  iemand(n) { return n === 'kling' ? (this.kl_ ??= { rig: { b: { Kop: { p0: v3() } }, punt: (a, p, uit) => { uit.copy(this.S.kling.p); uit.y -= .14; return uit; } }, w: { matrixWorld: new T.Matrix4() } }) : n === 'kaart' ? (this.ka_ ??= { rig: { b: { Kop: { p0: v3() } }, punt: (a, p, uit) => this.kamer.kaart.punt(500, 330, uit) }, w: { matrixWorld: new T.Matrix4() } }) : this.klas.iemand(n); }
  zetHeld(q) { super.zetHeld(q); /* Kling zit onder je cape: hij komt niet eerst aanvliegen */ if (!this.klingLos && this.fase !== 'uit') this.S.kling.zet(true, this.wer(v3(q.x, q.y + 1.05, q.z))); }

  // ---------------- klem in het bankje ----------------
  bankje(aan) {
    const h = this.S.held; if (!aan) { if (h.vlucht?.plan) h.vlucht = null; this.zit = null; return; } const { OFF } = this, B = BANK.held; this.zit = { hand: 'blad', leun: 0, wring: 0, kijk: null }; this.zk = { yaw: 0, op: 0, rol: 0, leun: 0, draai: 0, L: null, R: null };
    h.vlucht = { plan: true, af: { get x() { return OFF.x + B.x; }, get y() { return OFF.y; }, get z() { return OFF.z + B.z; } }, tijd: () => this.t, stand: t => draaiStand(this.zitStand(t), B.yaw) };
  }
  // alles vanaf zijn zitje, met +z naar het bord: x is zijn linkerkant. Zijn knieen passen er niet onder, dus staan ze ernaast, bijna tegen zijn oren
  zitStand(t) {
    const k = this.zk, a = Math.sin(t * 1.9), w = (this.zit?.wring || 0) * Math.sin(t * 13), voet = s => ({ A: [s * .33, .12, .38], yaw: s * 27, p: 0, vast: true }), hand = (n, s) => { const q = k[n] || HANDEN.blad(s); return { p: [.15, -.42, .06], w: 1, krom: q.krom, g: { p: q.p, v: q.v, h: q.h, ...(q.pool ? { pool: q.pool } : {}) } }; };
    return { t, w: 1, H: [.010 * w, .322 + .003 * a, -.055], yaw: 2 * w, pit: -4, rol: 1.2 * w, rug: [17 + k.leun + 1.2 * a, k.draai, 0], kop: [k.yaw, k.op, k.rol + 2 * w], gezicht: [0, 0, 0], zwaard: 1, om: 0, recht: 1, rap: 1.4, kling: { w: 1, p: [.60, .035, -.34], d: [.10, 0, .995], plat: true }, voet: { Left: voet(1), Right: voet(-1) }, hand: { Left: hand('L', 1), Right: hand('R', -1) } };
  }
  zitStap(dt) {
    const z = this.zit, k = this.zk; if (!z || !this.S.held.vlucht?.plan) return; z.wring *= Math.exp(-1.1 * dt); const { klas, OFF } = this, B = BANK.held, n = z.kijk || (klas.spreekt === 'held' ? 'don' : klas.spreekt), P = klas.punt(n, this.kijkP ??= v3()), dx = P.x - OFF.x - B.x, dz = P.z - OFF.z - B.z, a = klem(kort(Math.atan2(dx, dz) - B.yaw) / GR, -78, 78), o = klem(Math.atan2(P.y - OFF.y - .98, Math.hypot(dx, dz)) / GR, -35, 42), u = zacht(4.6, dt); k.yaw += (a - k.yaw) * u; k.op += (o * .85 - k.op) * u; k.leun += ((z.hand === 'leun' ? 13 : z.hand === 'geef' ? 23 : 0) - k.leun) * zacht(3.4, dt); k.draai += ((z.hand === 'geef' ? 22 : 0) - k.draai) * zacht(4, dt);
    for (const [n_, s] of [['L', 1], ['R', -1]]) { const d = (z.hand === 'geef' && s < 0 && this.geefPlek()) || (HANDEN[z.hand] || HANDEN.blad)(s, this.t), q = k[n_]; if (!q) { k[n_] = { p: [...d.p], v: [...d.v], h: [...d.h], krom: d.krom }; continue; } const e = zacht(z.hand === 'geef' ? 11 : 7, dt); for (const w of ['p', 'v', 'h']) for (let i = 0; i < 3; i++) q[w][i] += (d[w][i] - q[w][i]) * e; q.krom += (d.krom - q.krom) * e; }
  }
  // de hand van Don, in de maten van het bankje: daar komt jouw rechterhand tegenaan
  geefPlek() { const d = this.S.don, N = d?.h[1]?.nu; if (!N || d.h[1].naam !== 'geef' || d.h[1].u < .55) return null; const M = d.w.matrixWorld, p = v3().copy(N.p).addScaledVector(N.y, .105).addScaledVector(N.z, -.062).applyMatrix4(M).sub(this.OFF), y = N.y.clone().transformDirection(M), z = N.z.clone().transformDirection(M), B = BANK.held, s = Math.sin(-B.yaw), c = Math.cos(-B.yaw), r = (a, b, e) => [a * c + e * s, b, -a * s + e * c]; return { p: r(p.x - B.x, p.y, p.z - B.z), v: r(-y.x, -y.y + .1, -y.z), h: r(-z.x, -z.y, -z.z), krom: 34 }; }

  // ---------------- een gesprek in beeld ----------------
  // een regel voor S.praten: shot = welke camera, snij = halverwege een andere
  regel(id, meer = {}) { const [n, t] = Z[id], b = BEELD[id] || {}; return { wie: STEM[n], t, soort: HOE[id] || 'gewoon', na: b.na ?? .35, wacht: b.wacht || 0, id, doe: () => { (this.gezegd ??= []).push(id); if (this.fase === 'voor') this.wachtB = id; this.naarBeeld(b.s); b.doe?.(this); }, ...meer }; }
  naarBeeld(n) { if (n && n !== this.beeld_) { this.beeld_ = n; this.beeldT = 0; } }
  toneel(naam, R, klaar, begin = BEELD[R[0].id]?.s) { const { S } = this, Y = Math.atan2(S.held.kijk.x, S.held.kijk.z); this.beeld_ = null; this.naarBeeld(begin); this.kijkNaar = 'kling'; this.praatje = { R, bezig: false }; this.film(naam, 240, { na: .9, wat: () => ({ ...NIETS, blokY: Y, blik: Y }), klaar: over => { S.praten.stop(); this.praatje = null; S.fig.filmKijk = null; if (over && S.praat.nu) S.praat.weg(); this.camNa = 3; klaar(over); } }); }
  camera(t, P, L) {
    if (this.fase === 'les') return this.les.camera(t, P, L); const O = this.OFF, z = this.S.praten.zin, b0 = z && BEELD[z.id], q = this.S.praten.q; if (b0?.snij && q) for (const [w, s] of b0.snij) if (q.n > q.tekst.indexOf(w)) this.naarBeeld(s); const b = BIJ[this.beeld_] || BIJ.samen; if (b.gz) { const f = (this.gz ??= new Gezicht(this.S, n => this.iemand(n))).zet(b, this.beeldT, this.beeldDt || 1 / 60, P, L); if (f) return f; } const [p, l, f] = (typeof b === 'function' ? b : BIJ.samen)(this.beeldT, this); P.set(p[0] + O.x, p[1] + O.y, p[2] + O.z); L.set(l[0] + O.x, l[1] + O.y, l[2] + O.z); return f;
  }
  // waar Kling hangt tijdens een gesprek: naast je hoofd, of bij de kaart, waar hij aanwijst waar het over gaat
  klingBij(dt) {
    const { S } = this, f = this.f; if (!f || (this.fase !== 'samen' && this.fase !== 'kaart')) return; const K = S.kling, u = this.kb ??= v3().copy(K.p), H = this.p, y = Math.atan2(S.held.kijk.x, S.held.kijk.z), w = this.kw ??= v3(); if (this.fase === 'samen') { if (f.t > .8 && this.beeld_ === 'leeg') this.naarBeeld('samen'); if (f.t < 1.15) return; if (!this.klingLos) { this.klingLos = true; u.copy(K.p); } const s = Math.sin(y + .56), c = Math.cos(y + .56); w.set(H.x + s * .92, 1.62, H.z + c * .92); } else if (this.beeld_ === 'twee') /* hij vliegt vast vooruit, naar de deur */ w.set(2.9, 1.72, 2.75); else { const q = this.kaartP || [330, 330]; /* naast wat hij aanwijst en iets lager, nooit ervoor: anders zie je de tekening niet */ const [a, b, c] = OK(q[0] + (q[0] < 500 ? -210 : 210), q[1] + 120, q[2] ?? .62); w.set(a, b, c); } this.wer(w, w); w.y += .022 * Math.sin(this.t * 2.3); u.lerp(w, zacht(3.4, dt)); K.baan = { p: u, tol: 0 };
  }

  // ---------------- elk beeld ----------------
  beeld(dt) {
    this.beeldDt = dt; const { S } = this, h = S.held, p = this.p, f = this.f, kl_ = this.klas; this.kamer.stap(dt); this.beeldT = (this.beeldT || 0) + dt; { const L = S.fig?.L; if (this.zit && L?.b?.Head) { L.plek('Head', kl_.hoofd); kl_.hoofd.y += .12; } else { const q = h.pos(); kl_.hoofd.set(q.x, q.y + .62, q.z); } } if (this.fase === 'voor' || this.fase === 'gaat') this.voorStap(dt); if (this.fase === 'les') this.les.stap(dt); kl_.stap(dt); this.zitStap(dt); this.klingBij(dt); this.schuil(dt);
    const q = this.praatje; if (q && !q.bezig && f && f.t > (this.fase === 'samen' ? 1.9 : .75)) { q.bezig = true; S.praten.begin(q.R, { klaar: () => { if (this.f === f) f.t = f.T; } }); } if (f) { if (this.fase === 'samen' || this.fase === 'kaart') S.fig.filmKijk = this.kijkNaar === 'kling' ? (this.fk ??= v3()).copy(S.kling.p) : this.kamer.kaart.punt(...(this.kaartP || [500, 330]).slice(0, 2), this.fk ??= v3()); else if (this.fase === 'voor') { const n = BEELD[S.praten.zin?.id]?.met; if (n) S.fig.filmKijk = this.klas.punt(n, this.fk ??= v3()); } return; }
    if (this.fase === 'voor') this.kamer.propStap(dt, p, h.snel()); if (this.fase !== 'vrij') return; this.kamer.propStap(dt, p, h.snel()); const bied = (id, tekst, x, y, z, r, doe) => S.doen.bied({ id, tekst, p: this.wer(v3(x, y, z), (this.bp ??= {})[id] ??= v3()), r, doe });
    bied('plankaart', 'Study the map', KAARTB.p.x, 1.45, 3.9, 2.0, () => this.leesKaart()); bied('planbord', 'Look at the plan', PLAN.p.x, 1.45, -3.9, 1.9, () => this.kijkPlan()); bied('plandeur', 'Go outside', 6.55, 1.25, KLAS.deur.z, 1.7, () => this.naarBuiten());
    /* loop je de gang in zonder de kaart, dan zegt Kling het */ if (!this.gelezen && p.x > KLAS.x + .5 && this.t - this.hintT > 12) this.hint();
  }
  erna(dt) { this.klas.erna(dt); if (this.camNa > 0) { this.camNa--; const { S } = this, q = S.held.kijk; S.cam.yaw = Math.atan2(q.x, q.z) + PI; S.cam.pitch = .14; } }
  stil() { return this.fase === 'weg' || this.fase === 'gaat'; }
  looptOp() { return { id: 'J15', k: 1 }; }

  // ---------------- wat je kunt doen ----------------
  hint() { /* zegt hij het nog, dan wijst hij alleen opnieuw */ this.hintT = this.t; if (this.S.praat.nu?.tekst !== Z.KM122[1]) { this.zeg(Z.KM122[1], 'ernst', { voor: 3 }); (this.gezegd ??= []).push('KM122'); } this.wijs(KAARTB.p, 3.4, .95, 'op'); }
  leesKaart() { const { S } = this; if (this.fase !== 'vrij') return; if (S.praat.nu) S.praat.weg(); this.fase = 'kaart'; this.kb = null; this.kaartP = [330, 330, .75]; this.zetHeld(PLEK.kaart); S.kling.zet(true, this.wer(v3(-1.55, 1.7, 2.6))); this.toneel('plankaart', KAART.map(id => this.regel(id)), () => { this.gelezen = true; this.vrij(); this.wijs(v3(4.5, 1.4, KLAS.deur.z), 4, .7, 'op'); }); }
  // het plan nog eens rustig bekijken: de camera gaat langs het bord
  kijkPlan() { const { S } = this; if (this.fase !== 'vrij') return; this.fase = 'plan'; this.zetHeld(PLEK.plan); this.beeld_ = 'langs'; this.beeldT = 0; const Y = PI; this.film('planbord', 9.5, { na: .6, wat: () => ({ ...NIETS, blokY: Y, blik: Y }), klaar: () => { this.fase = 'vrij'; this.camNa = 3; } }); S.fig.filmKijk = null; }
  naarBuiten() { const { S } = this; if (this.fase !== 'vrij') return; if (!this.gelezen) { this.hint(); return; } this.fase = 'weg'; kl(S, 'J16', .40, { wissel: .04 }, () => { S.geluid.tok?.(.6); }); if (!S.kijkje) S.plekken.bewaar({ plan: true }); this.verder(); }
  raad() { if (this.fase === 'voor' && !this.f && !this.S.praten.bezig) { this.fluister(); return; } if (this.S.praten.bezig || this.fase !== 'vrij') return; if (!this.gelezen) { this.hint(); return; } this.zeg(Z.KM39[1], HOE.KM39, { voor: 3 }); const p = this.p; this.wijs(p.x > KLAS.x ? v3(6.7, 1.4, KLAS.deur.z) : v3(4.5, 1.4, KLAS.deur.z), 4, .7, 'op'); }

  // Kling zit onder je cape: een bult op je rug die beweegt als hij praat (net als in de kroeg)
  schuil(dt) {
    const { S } = this, C = S.fig.L?.b?.Chest; if (!C || this.klingLos) { S.fig.bultF = null; return; } const zeg = S.praat.nu?.wie === 'kling' ? 1 : 0; this.bultK = (this.bultK || 0) + (zeg - (this.bultK || 0)) * zacht(7, dt); const k = this.bultK, m = C.getWorldPosition(this.cp ??= v3()), p = this.kp, H = S.held.pos(); /* net ergens anders neergezet: zijn lijf komt een beeld later mee */ if (Math.hypot(m.x - H.x, m.z - H.z) > 2.2) m.set(H.x, H.y + .30, H.z);
    const Q = C.getWorldQuaternion(this.rugQ ??= new T.Quaternion()).multiply(S.fig.L.inv.Chest), f = (this.rugF ??= v3()).set(0, 0, 1).applyQuaternion(Q), u = (this.rugU ??= v3()).set(0, 1, 0).applyQuaternion(Q); p.copy(m).addScaledVector(f, -.19).addScaledVector(u, -.11 + .010 * Math.sin(this.t * 2.1) + .018 * k * Math.sin(this.t * 13)); S.kling.verstop(true); /* zit je in het bankje, dan staat je cape van achteren open: je ziet alleen de bult */ S.kling.w.visible = this.fase !== 'les'; S.kling.baan = { p, tol: 0 }; S.kling.kijkt = (this.kk ??= v3()).copy(p).addScaledVector(f, -3).addScaledVector(u, .4); const B = S.fig.bultF ??= { p: v3(), r: .2 }; B.p.copy(p); B.r = SCHUIL.bult + .014 * k * Math.abs(Math.sin(this.t * 13));
  }
}
// waar zijn handen zijn in het bankje: p = de palm, v = waar zijn vingers heen wijzen, h = zijn handrug. s = 1 links, -1 rechts
const HANDEN = {
  blad: s => ({ p: [s * .100, .488, .350], v: [-s * .55, -.08, .83], h: [0, .99, .08], krom: 16 }), leun: s => ({ p: [s * .10, .490, .40], v: [-s * .72, -.06, .69], h: [0, .99, .08], krom: 26 }), wijs: (s, t) => s > 0 ? HANDEN.blad(s) : { p: [-.36, .84 + .010 * Math.sin(t * 3), .40], v: [.10, .10, .99], h: [-.25, .95, -.1], krom: 14 },
  schouders: s => ({ p: [s * .33, .74, .33], v: [s * .55, .10, .82], h: [s * .10, -.98, .15], krom: 10 }), geef: s => s > 0 ? HANDEN.blad(s) : { p: [-.12, .86, .52], v: [.10, .05, .99], h: [-.98, .10, .1], krom: 20 }
};
// voor de les: wie zegt wat, en waar je ze aanspreekt [wie, naam, x, y, z, hoe dichtbij]
const VOOR = { don: ['DM170'], sledge: ['SM165', 'HM166', 'SM167'], vinnie: ['VM168'], pinch: ['PM169'] }, BIJWIE = [['don', 'Don Smolder', PLEK.don.x, 1.7, PLEK.don.z, 1.9], ['sledge', 'Sledge', BANK.sledge.x, 1.5, BANK.sledge.z, 1.75], ['vinnie', 'Vinnie', BANK.vinnie.x, 1.5, BANK.vinnie.z, 1.5], ['pinch', 'Pinch', BANK.pinch.x, .9, BANK.pinch.z, 1.35]];
// de camera's nadat de mobsters weg zijn: jij en Kling. u = tellen, sp = de plek
const BIJ = {
  vdon: { gz: 'don', naar: 'held', hoek: -.34, hoog: -.24, ver: 1.05 }, vsledge: { gz: 'sledge', naar: 'held', hoek: .36, hoog: -.08, ver: 1.22 }, vsledge2: { gz: 'sledge', naar: 'held', hoek: -.30, hoog: -.04, ver: 1.05 }, vheld: { gz: 'held', naar: 'sledge', hoek: -.42, hoog: .06, ver: 1.05 }, vvinnie: { gz: 'vinnie', naar: 'held', hoek: -.42, hoog: .0 }, vpinch: { gz: 'pinch', naar: 'held', hoek: .36, hoog: .04 },
  samen: (u, sp) => { const p = sp.p; return [[p.x + 1.35, 1.52, p.z - 1.75 + .03 * u], [p.x - .12, 1.36, p.z - .20], 44]; }, leeg: u => [[1.05 + .03 * u, 1.50, .55], [4.45, 1.30, 2.80], 46], kling: { gz: 'kling', naar: 'held', hoek: -.42, hoog: .0, ver: 1.05 }, held: { gz: 'held', naar: 'kling', hoek: .40, hoog: .02, ver: 1.0 }, helddicht: { gz: 'held', naar: 'kling', hoek: -.36, hoog: .0, ver: .84 },
  achter: (u, sp) => [[-.12 - .02 * u, 1.66, .98], [-1.30, 1.50, 3.9], 47], kaart: papier(500, 350, 1.62, 47, -.12), kruis: papier(300, 300, .82, 44, -.1, 760, 300, 3.6), jij: papier(330, 460, .62, 42, .15), dak: papier(540, 612, .90, 44, .10), heldk: { gz: 'held', naar: 'kaart', hoek: .55, hoog: .0, ver: 1.0 }, klingk: { gz: 'kling', naar: 'held', hoek: -.42, hoog: .05, ver: .82 }, twee: u => [[-2.30 + .04 * u, 1.46, 1.42], [.95, 1.42, 2.95], 46],
  langs: u => { const k = glad(.3, 8.6, u), x = mix(300, 1420, k), y = 480 + 90 * Math.sin(k * PI * 2), [a, b, c] = OP(x, y); return [[a + .10, b + .05, c + 1.55], [a, b, c], 46]; }
};
// welk beeld bij welke zin, en waar Kling dan hangt bij de kaart [x, y, hoe ver van de kaart]
const kp = (q, kijk = 'kling') => sp => { sp.kaartP = q; sp.kijkNaar = kijk; };
const BEELD = {
  DM170: { s: 'vdon', met: 'don', na: .5 }, SM165: { s: 'vsledge', met: 'sledge', na: .3 }, HM166: { s: 'vheld', met: 'sledge', na: .5 }, SM167: { s: 'vsledge2', met: 'sledge', na: .7 }, VM168: { s: 'vvinnie', met: 'vinnie', na: .5 }, PM169: { s: 'vpinch', met: 'pinch', na: .5 },
  KM28: { s: 'samen', snij: [['That is the worst', 'kling']], wacht: .5 }, HM29: { s: 'held' }, KM30: { s: 'kling', na: .5 }, HM31: { s: 'helddicht', na: .7 },
  KM32: { s: 'achter', snij: [['Or did', 'kaart']], doe: kp([170, 250, .62], 'kaart') }, HM33: { s: 'heldk', snij: [['potato', 'jij']], doe: kp([120, 330, .70], 'kaart'), na: .5 }, KM34: { s: 'klingk', snij: [['X marks', 'kruis'], ['There are eleven', 'klingk']], doe: kp([330, 420, .55]) }, HM35: { s: 'heldk', doe: kp([120, 330, .70], 'kaart') }, KM36: { s: 'dak', doe: kp([700, 520, .55], 'kaart'), na: .6 }, HM37: { s: 'heldk', doe: kp([760, 330, .80], 'kaart') }, KM38: { s: 'klingk', na: 1.0 }, KM39: { s: 'klingk', snij: [['Follow', 'twee']], na: .5 }
};
