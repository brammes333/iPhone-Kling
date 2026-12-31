// De oude mijnschacht (plek 'schacht', na de robotspin): de enige weg terug, en alleen omhoog. Rustig en mooi na het gevecht. Je springt en klimt 44 meter, ook met je grapple (ringen hangen er niet: de eigenaar kwam er niet goed bij), naar het avondlicht, achter je breekt de weg terug af, en bovenin duw je met je rug het luik open naar de straat (stadluik.js).
// Vallen mag: val je te ver, dan sta je weer op de laatste richel. Het beeld staat in schachtgang.js, hier de regels, de woorden en het filmpje van het luik.
import * as T from 'three';
import { v3, glad, klem } from './rioolbak.js';
import { mix } from './plek.js';
import { CFG } from './fysica.js';
import { WANDEN } from './wereld.js';
import { PlekSpel } from './plekspel.js';
import { Schachtgang, CZ, DEK, KOOI, LADDERS, ROTS, TOP, LUIKY, LUIKZ, KIST, WEG } from './schachtgang.js';
import { LADDER, ladderWand } from './ladder.js';
import { kromme, enkel } from './ontsnapping.js';
import { kl, lu } from './deelgeluid.js';
import { moe, nieuw } from './knip.js';
import { Mijnpraat } from './mijnpraat.js';
import { Regie } from './regie.js';

// alles wat er gezegd wordt (nummers staan in docs/delen/schacht.md)
const BEGIN = [{ t: 'We did it! A giant spider! And I was not scared for one second.', soort: 'blij', wacht: .7, na: 0 }, { wie: 'held', t: 'You screamed.', na: 0, wacht: .5, tempo: 'eigen' }, { t: 'That was my battle song.', soort: 'grap', wacht: .6, tempo: 'eigen', /* betrapt, en dan trots op zijn smoes */ regie: [['That', { kling: { voel: ['schrik', .5] } }], ['battle', { kling: { voel: ['blij', 1.6] } }]] }];
const HALSBAND = [{ t: 'Look at this. A collar. The size of a car tire.', soort: 'ernst', wacht: .3 }, { t: 'There is a name on it. Betty Two.', soort: 'ernst', na: .5 }, { wie: 'held', t: 'Don. That is what he wanted down here. The spider.', na: .35 }, { t: 'As a pet! He loses a crocodile, so he goes shopping for something worse.', soort: 'grap' }, { wie: 'held', t: 'He will not like what we did to it.', na: .3 }, { t: 'So we do not tell him. We walk into his bar, we smile, we ask for work.', soort: 'gewoon' }, { wie: 'held', t: 'And if he asks about a spider?', na: .4 }, { t: 'What spider?', soort: 'grap' }];
const HART = [{ t: 'Can I ask you something? Down there, with the spider. Were you scared?', soort: 'ernst', wacht: .3 }, { wie: 'held', t: 'Yes.', wacht: .5, na: .4 }, { t: 'You did not look scared.', soort: 'gewoon' }, { wie: 'held', t: 'My father used to say: being brave is being scared, and singing anyway.', wacht: .4, na: .5 }, { t: 'You did not sing.', soort: 'gewoon' }, { wie: 'held', t: 'Nobody needs to hear that. I sing like him.', na: .4 }, { t: 'One day I want to hear it. Badly. The whole song.', soort: 'blij' }];
const ONDER = { haak: ['Try to climb with your grapple! Hook the wall above that ledge.', 'blij'], put: ['Oh! Look up. That little line up there is real evening light!', 'blij'], kooi: ['Careful. That cage is older than my whole family.', 'ernst'], breuk: ['And there goes the way back. Good. I did not like it down there.', 'grap'], hoog: ['I can hear the street! Somebody is shouting. I missed that so much.', 'blij'], rots: ['You are good at this. I just float, but you are good at this.', 'blij'], top: ['You and me. All the way up from the bottom. I am proud of us.', 'blij'], val: [['I have got you! Well. The ledge has got you.', 'grap'], ['Down is the other way. We are going up.', 'grap'], ['Nobody saw that. I saw that. Again!', 'grap']] };

// ---------------- het luik openduwen ----------------
// wanneer: stap = op de kist, duw = drie keer duwen, open = hij knalt open, licht = alles wordt licht, T = klaar
export const DUW = { stap: .75, duw: [1.35, 2.45, 3.55], open: 3.86, licht: 4.35, T: 5.0 }; const HZ = LUIKZ + .02, HY = TOP + KIST, G = Math.PI / 180, bult = (a, b, c, d, t) => glad(a, b, t) * (1 - glad(c, d, t));
/* hoe hard hij duwt, en hoe ver het luik openstaat */ const druk = t => Math.max(...DUW.duw.map((d, i) => i < 2 ? bult(d - .02, d + .22, d + .50, d + .66, t) * (.75 + .25 * i) : glad(d - .02, d + .28, t))); export const luikHoek = t => t < DUW.open ? .045 * bult(DUW.duw[0] + .08, DUW.duw[0] + .20, DUW.duw[0] + .45, DUW.duw[0] + .56, t) + .11 * bult(DUW.duw[1] + .06, DUW.duw[1] + .24, DUW.duw[1] + .48, DUW.duw[1] + .58, t) + .05 * glad(DUW.duw[2] + .08, DUW.open, t) : .05 + 1.95 * glad(DUW.open, DUW.open + .34, t);
const HEUP = kromme([[0, 0, HY + .60, HZ - .16], [DUW.stap, 0, HY + .63, HZ - .14], [DUW.duw[0] - .12, 0, HY + .55, HZ - .15], [DUW.duw[0] + .25, 0, HY + .665, HZ - .12], [DUW.duw[0] + .62, 0, HY + .57, HZ - .15], [DUW.duw[1] - .10, 0, HY + .53, HZ - .16], [DUW.duw[1] + .26, 0, HY + .69, HZ - .12], [DUW.duw[1] + .62, 0, HY + .56, HZ - .15], [DUW.duw[2] - .14, 0, HY + .48, HZ - .17], [DUW.duw[2] + .22, 0, HY + .70, HZ - .12], [DUW.open, 0, HY + .76, HZ - .09], [DUW.open + .26, 0, HY + .87, HZ - .03], [DUW.T, 0, HY + .87, HZ - .03]]);
/* [voorover, rug voorover, hoofd omhoog] */ const BUIG = kromme([[0, 36, 24, -20], [.45, 36, 23, 8], [DUW.stap, 36, 24, -22], [DUW.duw[0] - .12, 40, 26, -34], [DUW.duw[0] + .25, 33, 22, -30], [DUW.duw[0] + .62, 40, 26, -24], [DUW.duw[1] - .10, 42, 27, -36], [DUW.duw[1] + .26, 31, 21, -32], [DUW.duw[1] + .62, 40, 26, -20], [DUW.duw[2] - .14, 46, 28, -38], [DUW.duw[2] + .22, 30, 20, -30], [DUW.open, 24, 14, -10], [DUW.open + .26, 2, -2, 34], [DUW.T, 0, -4, 46]]);
export function duwStand(t) {
  const H = HEUP(t), [pit, rug, kop] = BUIG(t), k = druk(t), tril = k * (t < DUW.open ? 1 : 0), O = { t, w: 1, H: [H[0] + .004 * tril * Math.sin(t * 71), H[1] + .004 * tril * Math.sin(t * 83), H[2]], yaw: 0, pit, rol: 1.2 * tril * Math.sin(t * 57), rug: [rug, 0, 0], kop: [6 * Math.sin(t * 1.3), kop, 0], voet: {}, hand: {}, gezicht: [.95 * k * (t < DUW.open ? 1 : .0), glad(DUW.open, DUW.open + .3, t) * .7, .5 * glad(DUW.open + .1, DUW.open + .4, t)], zwaard: 0 };
  for (const [n, s] of [['Left', 1], ['Right', -1]]) { O.voet[n] = { A: enkel(s * .19, HY, HZ - .08 + s * .11, s * 14, 0), yaw: s * 14, p: 0, vast: true }; /* zijn handen op zijn knieen, en bij het openknallen duwen ze het luik weg */ const op = (1 - glad(DUW.open - .02, DUW.open + .16, t)), knie = [s * .20, H[1] - .235, H[2] + .30], los = glad(DUW.open, DUW.open + .24, t); O.hand[n] = { p: [mix(.16, .24, los), mix(-.38, .40, los), mix(.10, .10, los)], krom: mix(34, 8, los), w: op, g: { p: knie, v: [-s * .25, -.62, .74], h: [-s * .30, -.76, -.58], pool: [s * .92, .10, -.38] } }; }
  return O;
}

export class SchachtSpel extends PlekSpel {
  constructor(S, id) { super(S, id, { off: v3(1500, 0, 1500), ver: 90 }); this.mp = new Mijnpraat(this); }
  /* vlak voor een van de twee korte films laat hij de stok los: de film begint pas als hij stilstaat */ wat(w) { return this.mp.halt ? { x: 0, z: 0, wacht: true, blokY: w.blokY, blik: w.blik } : super.wat(w); }
  get start() { return { x: 0, y: 0, z: 2.2, yaw: Math.PI }; }
  *maak(g) {
    const b = this.beeld_ = yield* nieuw(Schachtgang, g); for (const [x, y, z, m, yaw, o] of b.bots_) { if (moe()) yield; this.doos(x, y, z, m, yaw, { ...o }); }
    /* de kooi is een los lijf: hij zakt als je erop staat */ if (moe()) yield; const K = this.kooiL = this.bewegend(KOOI.x, KOOI.y, KOOI.z), k = KOOI.b; this.kooiC = [this.doos(0, -.09, 0, [k, .18, k], 0, { lijf: K }), this.doos(k / 2, 1.1, 0, [.08, 2.3, k], 0, { lijf: K, klim: false, doorkijk: true }), this.doos(0, 2.36, k / 2, [k, .10, .10], 0, { lijf: K, klim: false, doorkijk: true }), this.doos(k / 4, 1.1, k / 2, [k / 2 + .06, 2.3, .08], 0, { lijf: K, klim: false, doorkijk: true })]; if (moe()) yield; this.kooi = { y: KOOI.y, v: 0, x: 0, vx: 0, st: 'heel', t: 0, sta: 0 };
    /* de rotsen waar hij tegenop klimt, voor klim.js in maten van de wereld */ const [x0, x1, , z1, , top] = ROTS, w = this.wer({ x: (x0 + x1) / 2, y: 35.0, z: z1 }); this.wand = { p: [w.x, w.y - .02, w.z], n: { x: 0, z: 1 }, e: { x: 1, z: 0 }, b: x1 - x0 - .1, top: w.y - 35.0 + top, g: b.greep.map(q => ({ ...q, y: q.y + this.OFF.y })) };
    /* de ladders met gele sporten: hand voor hand omhoog (ladder.js), en een dunne botsvorm zodat je er ook van opzij niet doorheen loopt */ if (moe()) yield; this.ladW = {}; this.ladC = {}; for (const n in LADDERS) { if (moe()) yield; const l = LADDERS[n], q = this.wer({ x: l.x, y: l.y, z: l.z }); this.ladW[n] = ladderWand({ ...l, x: q.x, y: q.y, z: q.z }); this.ladC[n] = this.doos(l.x, l.y + (l.h + l.onder) / 2, l.z, [LADDER.b, l.h - l.onder - .1, .05], l.yaw, { doorkijk: true }); }
    /* stof dat uit de balken valt en opwolkt: een paar losse wolkjes die steeds opnieuw gebruikt worden */ if (moe()) yield; this.pofs = Array.from({ length: 22 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: PlekSpel.gloed(), color: '#b89a7c', transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; g.add(s); return { s, t: 9, T: 1, p: v3(), v: v3(), r: 1, k: .3 }; }); if (moe()) yield; this.pofI = 0;
  }
  // hoek = hoe breed hij uitwaaiert
  pof(p, { n = 1, r = .6, v = [0, .3, 0], wijd = .3, T: T_ = 1.6, k = .28, kleur = '#b89a7c' } = {}) { for (let i = 0; i < n; i++) { const q = this.pofs[this.pofI = (this.pofI + 1) % this.pofs.length], R = () => (Math.random() - .5) * 2 * wijd; q.t = 0; q.T = T_ * (.7 + .6 * Math.random()); q.p.set(p.x + R(), p.y + R() * .4, p.z + R()); q.v.set(v[0] + R(), v[1] * (.6 + .8 * Math.random()), v[2] + R()); q.r = r * (.7 + .6 * Math.random()); q.k = k; q.s.material.color.set(kleur); q.s.visible = true; } }

  erin(van) {
    for (const W of [this.wand, ...Object.values(this.ladW)]) if (!WANDEN.includes(W)) WANDEN.push(W); const { S } = this; this.hoogst = 0; this.klaarT = -1; this.valN = this.hulpT = 0; this.top_ = 0; this.tikT = 3; this.dreunT = 9; this.open = 0; this.heelKooi(); for (const q of this.pofs) { q.t = 9; q.s.visible = false; } S.kling.wijs?.(null); if (van !== 'film') S.praten.begin(BEGIN.map(q => ({ ...q })), { over: false });
  }
  eruit() { const { S } = this; this.mp.weg(); for (const W of [this.wand, ...Object.values(this.ladW)]) this.wegWand(W); S.held.vlucht = null; S.fig.capeOp = 0; Object.assign(S.kling, { baan: null, vast: null, kijkt: null }); }
  // een klimwand weghalen, en hangt hij eraan, dan laat hij los
  wegWand(W) { const i = WANDEN.indexOf(W), h = this.S.held; if (i >= 0) WANDEN.splice(i, 1); if (h.klim && (h.klim.W === W || h.klim.wand === W)) h.klim = null; }
  heelKooi() { const K = this.kooi, b = this.beeld_; this.ladT = undefined; this.ladC.kooi.setEnabled(true); Object.assign(K, { y: KOOI.y, v: 0, x: 0, vx: 0, st: 'heel', t: 0, sta: 0 }); const w = this.wer({ x: KOOI.x, y: KOOI.y, z: KOOI.z }); this.kooiL.setTranslation(w, true); this.kooiL.setNextKinematicTranslation(w); for (const c of this.kooiC) c.setEnabled(true); b.kooi.visible = b.ladder.visible = true; b.kooi.rotation.set(0, 0, 0); b.kooi.position.set(KOOI.x, KOOI.y, KOOI.z); b.ladder.position.copy(b.ladder0.p); b.ladder.rotation.copy(b.ladder0.e); b.kabelT = 1; b.luik.rotation.x = 0; }

  // staat hij op de kooi?
  get opKooi() { const p = this.p, K = this.kooi, h = this.S.held; return K.st !== 'weg' && h.opGrond && !!h.grond && Math.abs(p.x - KOOI.x) < KOOI.b / 2 + .2 && Math.abs(p.z - KOOI.z) < KOOI.b / 2 + .2 && Math.abs(p.y - K.y) < .3; }
  veiligStap(dt) { if (this.opKooi) { this.rustT = 0; return; } super.veiligStap(dt); }
  // elke natuurkundestap: de kooi zakt langzaam als je erop staat (en neemt je mee), en veert terug
  natuur(DT) {
    const K = this.kooi, h = this.S.held; if (K.st === 'weg') return; K.t += DT; const op = this.opKooi, y0 = K.y; if (op && !K.was) { K.v -= 1.3; K.vx += .5; } K.was = op; K.sta = op ? K.sta + DT : Math.max(0, K.sta - DT * .5);
    if (K.st === 'heel') { const doel = KOOI.y - (op ? .18 + Math.min(1.5, Math.max(0, K.sta - .5) * .42) : 0); K.v += (26 * (doel - K.y) - 7.5 * K.v) * DT; K.vx += (-9 * K.x - 1.1 * K.vx + (op ? .25 * Math.sin(K.t * 3.1) : 0)) * DT; } else { K.v -= 13 * DT; K.vx += 1.1 * DT; }
    K.y += K.v * DT; const dx = .10 * K.vx * DT; K.x += K.vx * DT; if (op) { h.trap = h.trapS = null; const t = h.lijf.translation(); h.lijf.setTranslation({ x: t.x + dx, y: t.y + Math.min(0, K.y - y0), z: t.z }, true); } this.kooiL.setNextKinematicTranslation((this.k_ ??= v3()).set(this.OFF.x + KOOI.x + .10 * K.x, this.OFF.y + K.y, this.OFF.z + KOOI.z)); if (K.st === 'valt' && K.y < .75) { K.st = 'weg'; K.y = .15; for (const c of this.kooiC) c.setEnabled(false); this.neer(); }
  }
  // je staat op de etage: achter je knapt de ladder van de wand, en de kooi gaat mee naar beneden
  breuk() {
    const K = this.kooi, { S } = this; if (K.st !== 'heel') return; K.st = 'los'; K.t = 0; this.ladT = 0; kl(S, 'X57', .84, { wissel: 0 }, () => { S.geluid.kraak(.9); S.geluid.snap(.8); }); this.schud(.10); this.wegWand(this.ladW.kooi); this.ladC.kooi.setEnabled(false); this.pof(v3(LADDERS.kooi.x, 14.5, CZ + 2.3), { n: 5, r: .5 }); this.wijs({ x: 1.3, y: 13.8, z: CZ + 1.4 }, 1.6, 1.4, 'om');
  }
  neer() { const A = this.S.geluid, d = this.p.y; if (!this.S.klank?.kan('X57')) { A.klap(1); A.knal(.55); A.scheur(.4); } this.schud(.16); this.pof(v3(KOOI.x, .6, KOOI.z), { n: 9, r: 1.8, v: [0, 1.4, 0], wijd: 1.2, T: 3.4, k: .30 }); const b = this.beeld_; b.kooi.position.set(KOOI.x + .3, .28, KOOI.z); b.kooi.rotation.set(.10, .35, -.16); this.dreunT = 0; }

  beeld(dt) {
    const { S, beeld_: b } = this, p = this.p, K = this.kooi, A = S.geluid, film = !!this.f; b.stap(dt, this.f?.naam === 'luik' ? TOP : p.y, this.open); this.mp.stap(dt); if (!this.mp.aan) (this.rg ??= new Regie(S)).volg(dt);
    for (const q of this.pofs) { if (q.t >= q.T) { q.s.visible = false; continue; } q.t += dt; const u = q.t / q.T; q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(Math.exp(-1.6 * dt)); q.s.position.copy(q.p); q.s.scale.setScalar(q.r * (1 + 2.2 * Math.sqrt(u))); q.s.material.opacity = q.k * glad(0, .08, u) * (1 - glad(.25, 1, u)); }
    /* de kooi en de ladder */ if (K.st !== 'weg') { b.kooi.position.set(KOOI.x + .10 * K.x, K.y, KOOI.z); b.kooi.rotation.z = -.05 * K.x; b.kooi.rotation.x = .02 * Math.sin(K.t * 1.7) + .03 * K.x; } if (K.st === 'los') { if (K.t > .55) { K.st = 'valt'; K.v = 0; b.kabelT = .16; if (!S.klank?.kan('X57')) { A.snap(1); A.scheur(.5); } } else if (K.t > .2 && !S.klank?.kan('X57') && Math.random() < dt * 14) A.kraak(.3); }
    if (this.ladT !== undefined && K.st !== 'heel') { const t = this.ladT += dt, L = b.ladder, o = b.ladder0; if (t < 2.4) { const v = Math.max(0, t - .32), u = glad(0, .32, t); L.position.set(o.p.x + .10 * u + .12 * v, o.p.y - .16 * u - 7.5 * v * v, o.p.z - .12 * u - .75 * v); L.rotation.set(o.e.x - .13 * u - .8 * v, o.e.y + .3 * v, .06 * Math.sin(t * 40) * u * (1 - glad(.3, .5, t)) - .35 * v, 'YXZ'); if (L.position.y < 5.6 && !this.ladN) { this.ladN = true; if (!S.klank?.kan('X57')) A.klap(.6); } } else L.visible = false; }
    if (this.dreunT < 3) { const v = this.dreunT; this.dreunT += dt; /* na de dreun valt er overal nog gruis */ if (Math.random() < dt * 9 * (1 - v / 3)) { const a = Math.random() * 6; this.pof(v3(Math.cos(a) * 4, p.y + 2 + Math.random() * 4, CZ + Math.sin(a) * 4), { r: .22, v: [0, -1.6, 0], wijd: .08, k: .32 }); if (Math.random() < .5) A.tik(.10, 700); } }
    if (film) { if (this.mp.aan) this.klanken(dt, p); return; } const doet = !S.praat.nu && !S.praten.bezig; this.rust_ = doet ? (this.rust_ || 0) + dt : 0;
    /* waar hij is, en wat ze zeggen */ if (p.z < CZ + 4.2) this.eens('put', doet); /* en dan een keer: klimmen kan ook met je grapple */ if (this.gezien.has('put') && p.z < CZ + 3.6 && p.y < 21 && this.eens('haak', doet)) this.wijs({ x: -4.6, y: 5.9, z: CZ - 1.2 }, 4, .7, 'om'); if (p.y > 7.3 && p.y < 9) this.eens('kooi', doet && Math.hypot(p.x - KOOI.x, p.z - KOOI.z) < 5.5); const vast = S.held.opGrond && !this.opKooi; if (vast) this.hoogst = Math.max(this.hoogst, p.y); if (vast && p.y > 14.2 && K.st === 'heel') { this.ladN = false; this.breuk(); }
    if (K.st === 'weg' && p.y > 14.2) { /* eerst uitpraten, anders kapt hij zichzelf af */ if (this.eens('breuk', doet)) this.bandT = 0; if (this.bandT !== undefined && !this.gezien.has('band') && (this.bandT += dt) > 1 && this.rust_ > .5 && p.y < 26) { /* op de richel van Don, of anders op de volgende */ if (this.mp.kan('band', ['E', 'F'], HALSBAND, dt)) { this.gezien.add('band'); return; } } }
    if (p.y > 23.5 && p.y < 36 && this.rust_ > .6 && this.gezien.has('band') && !this.gezien.has('hart') && this.mp.kan('hart', ['G', 'H', 'I'], HART, dt)) { this.gezien.add('hart'); return; } if (p.y > 30 && !this.mp.halt) this.eens('hoog', doet); if (p.y > 37) this.eens('rots', doet && !!S.held.klim); if (p.y > TOP - .4 && vast) this.eens('top', doet);
    /* gevallen: terug naar de laatste richel. Een klein stukje vallen mag gewoon */ const v = S.held.snel(), q = this.veilig; if (!S.held.opGrond && !S.held.klim && v.y < -6 && p.y < q.y - 5.2 || this.hoogst > 14.2 && p.y < 13.0 || p.y < -4) this.terug();
    /* kom je een tijdje niet hoger, dan helpt Kling uit zichzelf */ if (p.y > this.top_ + .8) { this.top_ = p.y; this.hulpT = 0; } else if (doet) this.hulpT += dt; if (this.hulpT > 24) { this.hulpT = 4; this.raad(); }
    this.klanken(dt, p);
    if (p.y > TOP - .3 && Math.hypot(p.x, p.z - LUIKZ) < 2.6 && this.klaarT < 0) S.doen.bied({ id: 'luik', tekst: 'Push the hatch open', p: this.wer({ x: 0, y: TOP + 1.1, z: LUIKZ }), r: 2.7, praat: true, doe: () => this.duwOpen() });
  }
  // wind, water, hout en de straat: ook tijdens de twee korte films
  klanken(dt, p) {
    const { S } = this, K = this.kooi, A = S.geluid; lu(S, 'X55', .28 * (1 - .45 * glad(20, 44, p.y)), {}); lu(S, 'X56', K.st === 'heel' ? .34 * glad(.05, .5, Math.abs(K.v) + (K.sta > 0 ? .35 : 0)) : 0, { pos: this.wer((this._xk ??= v3()).set(KOOI.x, K.y + 1, KOOI.z)), ver: 9, vlug: .2 }); /* hoe dichter bij boven, hoe meer stad: wind over de daken */ lu(S, 'U02', .18 * glad(22, 44, p.y), {});
    /* water dat drupt, hout dat kraakt, en hoe hoger hoe meer straat */ if ((this.tikT -= dt) < 0) { this.tikT = 2.5 + Math.random() * 5; const nu = S.klank?.kan('X55'); if (Math.random() < .6) { if (!nu) A.drup(.05 + .06 * Math.random()); } else { if (!nu) A.kraak(.05 + .06 * Math.random()); this.pof(v3((Math.random() - .5) * 7, p.y + 3 + Math.random() * 3, CZ + (Math.random() - .5) * 7), { r: .25, v: [0, -.8, 0], wijd: .1, k: .22 }); } } A.stad(.16 * glad(16, 44, p.y), 420 + 500 * glad(20, 44, p.y));
  }
  // een zin die maar een keer komt, zodra het stil is
  eens(naam, nu) { if (!nu || this.gezien.has(naam)) return false; this.gezien.add(naam); const [t, soort] = ONDER[naam]; this.zeg(t, soort); return true; }
  terug() { const q = this.veilig, L = ONDER.val; this.zetHeld(q.y > 14.2 || this.hoogst < 14.2 ? { ...q } : { x: -1.6, y: DEK.E[2], z: CZ + 3.2, yaw: Math.PI / 2 }); this.S.held.vrijT = .5; if (!this.S.praat.nu && !this.S.praten.bezig) this.zeg(...L[this.valN++ % L.length]); this.S.geluid.zoef(.4); }
  raad() { const y = this.p.y; let w = WEG[0]; for (const q of WEG) if (y > q[0]) w = q; if (this.opKooi) w = WEG[3]; const [, p, t] = w; this.wijs({ x: p[0], y: p[1], z: p[2] }, 4, .7, w[3] === 'haak' ? 'om' : 'op'); this.zeg(t, 'gewoon', { voor: 3 }); }

  // ---- het luik ----
  duwOpen() {
    const { S } = this; if (this.klaarT >= 0) return; this.klaarT = 0; this.mp.weg(); if (S.praten.bezig) S.praten.stop(); S.held.los(); const w = this.wer({ x: 0, y: 0, z: 0 }), d = this.gedaan = new Set(); this.zetHeld({ x: -1.5, y: TOP + .02, z: HZ - .1, yaw: Math.PI / 2 }); this.film('luik', DUW.T, { na: 5, klaar: () => { S.held.vlucht = null; this.open = 0; this.klaarT = 9; this.verder(); } });
    S.held.vlucht = { af: { x: this.OFF.x, y: this.OFF.y, z: this.OFF.z }, tijd: () => (this.f?.t ?? DUW.T) + (this.f ? S.rest || 0 : 0), stand: duwStand, riem: () => null, klaar: null }; S.fig.capeOp = 0; d.clear();
  }
  op(t0, naam, fn) { if (this.f && this.f.t >= t0 && !this.gedaan.has(naam)) { this.gedaan.add(naam); fn(); } }
  erna(dt) {
    if (this.f?.naam !== 'luik') return; const { S, beeld_: b } = this, t = this.f.t, A = S.geluid; b.luik.rotation.x = -luikHoek(t); this.open = Math.max(.45 * glad(0, .12, luikHoek(t)), glad(DUW.open, DUW.licht, t)); const P = v3(0, LUIKY, LUIKZ);
    this.op(.1, 'zin', () => S.praat.zeg('Use your back! Not your head. Your back.', 'gewoon', { voor: 4 })); DUW.duw.forEach((d, i) => { this.op(d + .04, 'duw' + i, () => { if (i < 2) kl(S, 'X59', .50 + .10 * i, { wissel: .04 }, () => { A.kraak(.5 + .2 * i); A.blik(.3 + .2 * i); }); this.schud(.04 + .03 * i); this.pof(P, { n: 4 + i, r: .30, v: [0, -1.1, 0], wijd: .7, T: 1.5, k: .34, kleur: '#d8b48a' }); }); if (i < 2) this.op(d + .60, 'dicht' + i, () => { if (!S.klank?.kan('X59')) A.klap(.5); this.schud(.06); }); });
    this.op(DUW.duw[1] + .75, 'zin2', () => S.praat.zeg('Again! Push!', 'schrik', { voor: 4 })); this.op(DUW.open, 'open', () => { kl(S, 'X60', .85, { wissel: 0 }, () => { A.knal(.5); A.klap(1); A.blik(.9); }); this.schud(.22); this.pof(P, { n: 9, r: .6, v: [0, .8, 0], wijd: 1.0, T: 2.2, k: .4, kleur: '#ffd29a' }); });
  }
  camera(t, P, L) {
    if (this.mp.aan) return this.mp.camera(t, P, L);
    const u = glad(DUW.stap - .3, DUW.open, t), k = glad(DUW.open - .05, DUW.open + .4, t), w = this.OFF; /* laag naast hem, en bij het openknallen recht omhoog mee het licht in */ P.set(w.x + mix(1.85, 1.50, u), w.y + TOP + mix(1.55, 1.25, u) - .15 * k, w.z + LUIKZ + mix(1.65, 1.42, u)); L.set(w.x, w.y + mix(TOP + 1.72, TOP + 1.86, u) + .50 * k, w.z + LUIKZ - .08); return mix(56, 60, k);
  }
}
