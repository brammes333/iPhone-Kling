// De vechtkuil onder de bar (plek 'kooi'): de regels van het gevecht met de neushoorn van Don. Het beeld staat in kooi.js, de neushoorn in kooineus.js, de kringen in kooigolf.js, de vier in de loge en het praten in kooiloge.js, de zinnen in kooitekst.js, het begin en het einde in kooifilm.js.
// Hoe het gaat: hij valt een paar keer aan, loopt dan naar het midden en stampt een lange reeks. De kringen vullen de hele kuil: alleen met je zwaard in het hout ben je veilig, in het staal ketst het af. Hij wordt steeds sneller tot je stunbom hem raakt; dan kun je hem echt pijn doen, en daarna begint hij meteen weer aan een reeks. Drie rondes, en elke ronde is er minder heel hout.
import * as T from 'three';
import { v3, klem, glad } from './rioolbak.js';
import { PlekSpel } from './plekspel.js';
import { Kooi, KOOI as K, hoekVan, opRing, vakVan } from './kooi.js';
import { GOLF, Golven } from './kooigolf.js';
import { KN } from './kooineus.js';
import { Loge } from './kooiloge.js';
import { KooiFilm } from './kooifilm.js';
import { HoutLes } from './kooiles.js';
import { klink } from './paniek.js';
import { moe, nieuw } from './knip.js';
import { SCHUIL, schuilPlek } from './kling.js';
import { VOEL } from './trillen.js';
import { gangBots, gangPlek, gangS, HOL, LANG } from './kooigang.js';
import { GAT } from './plek.js';
const PI = Math.PI;
export const FEL = {
  naam: 'The Pipes', bom: 12, bomDood: 8, genees: 35, ring: 15,                 // zo lang laadt de stunbom hier, na doodgaan is hij er sneller, en zoveel leven krijg je er per ronde bij
  stuk: [[5, 16, 20], [1, 3, 5, 8, 11, 14, 16, 20, 23]], goed: [2, 6, 9, 15, 18, 22],   // kapotte planken in ronde 1 en 2, en in ronde 3 zijn alleen deze nog goed (daar brandt licht op)
  minst: [0, 16, 9, 6], boosRust: 10, stil: 1.1                       // zoveel goede vakken blijven er altijd. Zijn kwaadheid hoor je hooguit eens per tien tellen
};
/* de camera als hij aan zijn zwaard hangt: zij = zoveel meter naast hem, uit = iets dichter bij de planken dan hij, voor = zo ver voor hem langs als hij van kant wisselt, hoek = zoveel rad kijkt hij van de neushoorn terug naar de held, beeld = beeldhoek, om = zoveel rad loopt de neushoorn door voor de camera van kant wisselt */
export const WANDCAM = { zij: 1.75, uit: .12, voor: 1.7, hoek: .66, beeld: 100, om: .3 }, wandLeeg = () => ({ w: 0, wv: 0, s: 0, c: 0, cv: 0, om: 0, x: 0, y: 0, z: 0, yv: 0, pv: 0, bij: false });
/* na het gevecht loop je door zijn tunnel naar buiten (kooigang.js). s = hoeveel meter je in het nieuwe stuk bent. voor = zo ver vliegt Kling voor je uit, eind = hier word je door het daglicht opgeslokt */
const GANG = { voor: 4.6, hoog: 1.75, eind: 1.5, stil: 9 }, S_bezig = sp => { const { nu, bij } = sp.S.praat; return !!(nu && !sp.loge.klaar(nu) || bij && !sp.loge.klaar(bij)); };
export class KooiSpel extends PlekSpel {
  constructor(S, id) { super(S, id, { off: v3(1700, 0, -1000), ver: 60 }); this.robots = true; this.stofKleur = new T.Color('#a07c50'); this.bomLaad = FEL.bom; this.loge = new Loge(this); this.regie = new KooiFilm(this); this.les = new HoutLes(this); this.kp = v3(); this.fase = 'uit'; this.klokT = 0; this.wandCam = wandLeeg(); this.wandBeeld = WANDCAM.beeld; }
  // los gespeeld uit Scenes, Fights: een kort begin en einde, dan je tijd, en van het verhaal wordt niets bewaard
  get apart() { return !this.S.plekken.reeks && !this.S.kijkje; }
  get start() { return { x: 0, y: .02, z: 6.4, yaw: PI }; }
  *maak(g) { /* Vinnie en Sledge horen bij de kroeg, maar zitten hier ook: dan zijn ze klaar voor deze lampen voor je er komt (achtergrond.js) */ this.halen = this.loge.haal(); this.gasten = this.loge.wie; this.kooi = yield* nieuw(Kooi, g); this.golf = new Golven(this.kooi); this.wanden(); yield* gangBots(this); const z = this.zwart = document.createElement('div'); if (moe()) yield; z.style.cssText = 'position:fixed;inset:0;z-index:5;background:#040303;opacity:0;pointer-events:none'; document.getElementById('app').append(z); }
  // de vloer, en per vak onderaan staal en daarboven hout. Bovenin een deksel dat je niet ziet
  wanden() {
    const o = { wrijving: .9 }, W2 = K.R * Math.tan(PI / K.N); this.paal(0, -.55, 0, 13, 1.1, { ...o, glad: true }); for (let i = 0; i < K.N; i++) { const a = hoekVan(i), p = opRing(a, K.R + .5); const l = this.doos(p.x, K.staal / 2 - .2, p.z, [2 * W2 + .3, K.staal + .4, 1], a, { ...o, glad: true }); const c = this.doos(p.x, (K.staal + 15) / 2, p.z, [2 * W2 + .3, 15 - K.staal, 1], a, { ...o }); c.vak = i; if (i === K.hek) { /* gaat zijn hek open, dan zijn deze twee weg en blijft alleen de muur erboven */ this.hekBots = [l, c]; this.doos(0, (K.hekH + 15) / 2, -K.R - .62, [3.3, 15 - K.hekH, .9], 0, { ...o, glad: true, klim: false }); } } this.paal(0, 15.2, 0, 13, .4, { doorkijk: true, glad: true });
  }
  get neus() { return this.S.robots.cirkels.find(c => c.id === 'kooi').robots[0]; }

  // ---------------- begin, opnieuw, weg ----------------
  erin(van) {
    this.kooi.t = 0; this.zeiN = {}; this.boosN = {}; this.keerDood = 0; this.loge.gezegd = []; this.loge.haal(); this.loge.in(true); this.bultK = 0; this.klingLos = false; this.zwart.style.opacity = 0; this.fase = 'uit'; this.klokT = 0; this.les.wis(); this.opzet(); const w = van === 'film' ? this.filmpje || 'p-kooi' : ''; this.filmpje = null; if (w === 'p-kooieind') this.regie.einde(true); else this.regie.begin(this.apart && van !== 'film' /* S.kijkje staat dan nog niet aan */);
  }
  eruit() { const { S } = this; this.gangDicht(); this.regie.uit(); this.les.wis(); this.fase = 'uit'; this.loge.uit(); this.golf.wis(); S.baas.wis(); S.kling.baan = S.kling.kijkt = null; S.kling.dood = null; S.kling.k.visible = true; S.fig.bultF = null; S.geluid.rommel(0); S.geluid.zoem(0); this.zwart.style.opacity = 0; this.rij = []; this.praatjes = []; const h = S.held; if (h.vlucht?.kooi) h.vlucht = null; const r = this.neus.robot; r.pose = null; r.oogOp = undefined; r.lichtK = r.eigenK = 1; r.oogG = 0; }
  // alles zoals het gevecht begint: hele planken, de neushoorn vol en in het midden achter
  opzet() {
    const { S, kooi } = this, R = S.robots, o = this.neus, C = o.robot.C; this.rij = []; this.praatjes = []; this.vT = 0; this.stilT = 0; this.boosT = 4; this.wild = .2; this.reeks = null; this.hangT_ = 0; this.bomKlaarT = 0; this.schokT = 0; this.stapW = 0; this.sterkst = 0; this.eindT = 0; this.flakker = 0; this.kraakT = 0; this.wandCam = wandLeeg(); this.losT = 0; this.laatMis = -9; this.eersteStorm = true; this.les.weg(); this.gangDicht();
    kooi.herstel(FEL.stuk[0]); this.golf.wis(); kooi.zetHek(0); kooi.logeK = 1; kooi.tunnelK = 0; kooi.alleLampen(1); if (!C.aan) R.zet(true); else R.cirkelTerug(C); this.zetNeus(0, -4.6, 0, 'wacht'); S.held.bomLaad = 0; if (S.held.vlucht?.kooi) S.held.vlucht = null;
  }
  // zet de neushoorn ergens neer, in maten van de kuil
  zetNeus(x, z, yaw, st) { const o = this.neus, r = o.robot, y = r.y0 || 0; r.yaw = yaw; o.rb.setTranslation({ x: this.OFF.x + x, y: y + o.hy, z: this.OFF.z + z }, true); o.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); this.S.robots.stuur(o, true); if (st) this.S.robots.naar(o, st); r.vers = true; r.C.beurt = null; }
  // het gevecht zelf begint (na het filmpje, na overslaan en na doodgaan)
  vecht(opnieuw = false) {
    const { S } = this, r = this.neus.robot; this.fase = 'vecht'; r.pose = null; r.lichtK = r.eigenK = 1; r.oogG = 0; r.oogOp = undefined; S.held.bomLaad = opnieuw ? FEL.bomDood : FEL.bom; r.naT = 1.1; r.reeksen = 0; this.zetNeus(0, -4.4, 0, 'loop'); this.reeksN = 0; this.kooi.zetHek(0); this.kooi.alleLampen(1); this.kooi.tunnelK = 0; if (this.loge.staat) this.loge.donStaat(false); this.camNa = 3; if (opnieuw) { for (const k in this.zeiN) if (k[0] === 'K') this.zeiN[k] = 0; } else S.bericht.toon(FEL.naam, 'Three rounds. One of you walks out.', 2.6);
  }
  terugPlek() { if (this.fase === 'gang') return super.terugPlek(); const q = this.start, w = this.wer(q); return { x: w.x, y: w.y, z: w.z, yaw: q.yaw }; }
  veiligStap(dt) { if (this.fase === 'gang') super.veiligStap(dt); }
  opnieuw(held) { held.vrijT = 1.6; if (this.fase === 'gang') return; this.keerDood++; this.opzet(); this.vecht(true); }

  // ---------------- door zijn tunnel naar buiten ----------------
  gangOpen() { this.kooi.zetGang(true); for (const c of this.hekBots) c.setEnabled(false); }
  gangDicht() { this.kooi.zetGang(false); GAT.aan.value = 0; for (const c of this.hekBots) c.setEnabled(true); if (this.S.kling) this.S.kling.leid = null; this.gs = null; }
  // de film is klaar: je loopt weer zelf. Kling kruipt onder je cape vandaan en vliegt voor je uit
  gangIn() { const { S } = this, K_ = S.kling; this.fase = 'gang'; this.gangOpen(); this.gs = -20; this.gT = this.gStil = this.gKlaar = this.gRust = this.gNa = 0; this.gZei = new Set(); this.klingLos = true; S.fig.bultF = S.fig.filmKijk = null; K_.baan = K_.kijkt = null; K_.k.visible = true; this.rij = []; this.praatjes = []; const p = this.p; this.veilig = { x: p.x, y: .02, z: p.z, yaw: Math.atan2(S.held.kijk.x, S.held.kijk.z) }; S.held.start = { ...this.wer(v3(p.x, .02, p.z)) }; }
  gangZeg(id, na) { if (this.gZei.has(id)) return true; if (na && !this.gZei.has(na) || S_bezig(this)) return false; /* pas afstrepen als hij echt klinkt: vlak na een andere zin weigert de loge hem nog */ if (!this.loge.zeg(id, 4)) return false; this.gZei.add(id); return true; }
  gangStap(dt) {
    const { S, kooi } = this, p = this.p, s = this.gs = gangS(p.x, p.z), v = S.held.snel(), loopt = Math.hypot(v.x, v.z) > 1.2; this.regie.hou?.(); /* de neushoorn blijft liggen */ this.gT += dt; this.gStil = loopt ? 0 : this.gStil + dt; kooi.gangLoop(s); /* stutten, ribben en bordjes tussen de camera en de held lossen op in stipjes */ { const h = S.held.pos(); GAT.held.value.set(h.x, h.y + .15, h.z); GAT.aan.value += ((S.riool.film || S.film.aan ? 0 : 1) - GAT.aan.value) * Math.min(1, dt * 8); } /* druppels en een beetje tocht, en hoe verder van de kuil hoe meer je ze hoort */ S.klank?.lus('M43', .45 * glad(-10, 4, s), { vlug: .4 });
    /* Kling wijst de weg: altijd een stukje voor je uit, midden in de tunnel. In de kuil hangt hij bij het hek */ const K_ = S.kling, w = s < -11.5 ? { x: 0, z: -10.2 } : gangPlek(klem(s + GANG.voor * (1 - .5 * glad(HOL - 5, HOL - 3, s) * (1 - glad(HOL - 1, HOL + 2, s))), -9, LANG - .8)), e = K_.leid ??= { p: { x: 0, y: 0, z: 0 }, staart: .28 }, bij = 1.5 * glad(HOL - 8, HOL - 5, s) * (1 - glad(HOL - 1, HOL + 2, s)) /* hij gaat even boven zijn bed kijken */; e.p.x = w.x + this.OFF.x + .14 * Math.sin(this.t * 1.3) + (w.rx || 0) * bij; e.p.y = this.OFF.y + GANG.hoog + .12 * Math.sin(this.t * 2.3); e.p.z = w.z + this.OFF.z + .14 * Math.cos(this.t * 1.1) + (w.rz || 0) * bij; e.wacht = this.gStil > .35;
    if (this.gT > .5) this.gangZeg('KX29'); /* in zijn hok loopt hij vanzelf rustig (wat), tot hij "Sledge." gezegd heeft: wie door bleef rennen hoorde dat nooit, en dat legt uit waarom Sledge dankjewel zei */ if (s > HOL - 5) { if (!this.gZei.has('KX30')) this.gangZeg('KX30'); else if (!this.gZei.has('HX14') && s < HOL + 12) { if (S_bezig(this)) this.gNa = 0; else if ((this.gNa = (this.gNa || 0) + dt) > 1.0) this.gangZeg('HX14'); } } { const w = s > HOL - 5 && s < HOL + 12 && !(this.gZei.has('HX14') && !S_bezig(this)) ? 1 : 0; this.gRust = (this.gRust || 0) + klem(w - (this.gRust || 0), -1.6 * dt, 1.8 * dt); } /* hij zegt het helemaal of niet: past het nog voor je buiten bent */ if (s > 27.5 && !this.gRust && (LANG - GANG.eind - s) / Math.max(2.5, Math.hypot(v.x, v.z)) > 2.9) this.gangZeg('KX31');
    if (this.gStil > GANG.stil && !S_bezig(this)) { this.gStil = -14; this.loge.zeg(s < -9 ? 'KX29' : 'KX32', 3); K_.licht?.(3); }
    if (s > LANG - GANG.eind && !this.gKlaar) { this.gKlaar = 1; S.plekken.naar('uitkooi', { uit: .35, in_: 1.3, kleur: '#fff3dc' }); }
  }

  // ---------------- het hout ----------------
  goed(i) { return i !== 12 && !this.kooi.isStuk(i); }
  // kan het zwaard hier in? p in wereldmaten
  steekMag(p) { const q = this.lok(p); return q.y > K.staal + .03 && q.y < K.hout && this.goed(vakVan(Math.atan2(q.x, q.z))); }
  // de haak pakt alleen heel hout: niet het staal, niet de tralies, niet waar de planken weg zijn
  vlak(h, q) { const c = h.collider; if (c.gladde) return null; if (c.vak === undefined) return undefined; if (!this.goed(c.vak)) return null; const y = q ? q.y - this.OFF.y : 3; return y > K.staal + .1 && y < K.hout ? undefined : null; }
  get hangt() { const h = this.S.held; return !!h.klim?.steek || h.steek?.fase === 'in'; }
  telGoed() { let n = 0; for (let i = 0; i < K.N; i++) if (this.goed(i)) n++; return n; }
  breekVak(i, min) { if (!this.goed(i) || this.telGoed() <= min) return false; this.kooi.versplinter(i, 16); const p = this.wer(this.kooi.P(i, 0, 3.4, .1)); klink(this.S, 'J45', .75, { pos: p, ver: 14 }, () => { this.S.geluid.scheur(.4); this.S.geluid.kraak(.5); this.S.geluid.tok(.7); }); return true; }
  // een nieuwe ronde: hij slaat op de grond, planken springen van de wand en in de laatste ronde vallen er lampen uit
  minderHout(ronde) { const over = ronde === 2 ? FEL.stuk[1] : [...Array(K.N).keys()].filter(i => i !== 12 && !FEL.goed.includes(i)); let n = 0; for (const i of over) if (this.goed(i) && this.telGoed() > FEL.minst[ronde]) { this.na_.push([.05 + n++ * .055, () => this.kooi.versplinter(i, 8)]); } if (n) this.klinkBij('J45', .8, 0, 3, -8, () => { this.S.geluid.scheur(.5); this.S.geluid.kraak(.7); }); if (ronde === 3) { this.na_.push([.5, () => { this.flakker = 1.6; }]); } }
  klinkBij(id, hard, x, y, z, oud, o = {}) { return klink(this.S, id, hard, { pos: this.wer(v3(x, y, z)), ver: 14, ...o }, oud); }

  // ---------------- elke natuurkundestap: de kringen ----------------
  natuur(DT) {
    if (this.fase !== 'vecht') return; const h = this.S.held, p = this.p; this.golf.natuur(DT, p, { veilig: this.hangt, zweeft: !!h.zweeft, raak: (g, r) => { const hoe = h.krijgGolf({ pos: { ...h.pos() }, richt: r, schade: FEL.ring }); if (hoe !== 'niets') this.golfRaak(); return hoe; }, langs: g => { g.wasHangt = this.hangt; this.S.voel(VOEL.ring(g.laatste)); /* elke kring voel je als hij bij je is, ook als je veilig hangt */ if (this.hangt) this.langsN = (this.langsN || 0) + 1; this.klinkBij('J41', .34, p.x, .3, p.z, () => this.S.geluid.zoef(.35, .5)); }, wand: () => { this.kooi.wild.value = Math.max(this.kooi.wild.value, .8); for (let i = 0; i < K.N; i += 2) this.kooi.klap(i, .55); if (this.hangt) { this.schud(.05); this.kraak(.5); } } });
  }
  golfRaak() { const { S } = this; this.schud(.10); S.voel(VOEL.ringRaak()); this.wild = Math.min(1.5, this.wild + .3); if (this.t - this.laatLos < 2.2 && this.t - this.laatLos > .05) this.zin('KX10', 4, { keer: 2 }); else this.les.geraakt(); S.scherf.wolkje(v3(S.p.x, S.p.y - .8, S.p.z), { x: 0, y: 1, z: 0 }, .5, this.stofKleur); }
  kraak(k) { if (this.t - this.kraakT < .9) return; this.kraakT = this.t; const p = this.S.held.pos(); klink(this.S, 'J44', .5 * k, { pos: p }, () => this.S.geluid.kraak(.25 * k)); }

  // ---------------- wat er gebeurt ----------------
  wereld(e) {
    if (e.t !== 'robot' || e.o !== this.neus || this.fase === 'uit') return; const { S } = this, r = e.o.robot, G = S.geluid, p = this.lok(e.pos || e.o.rb.translation()), q = e.o.rb.translation(), pos = { x: q.x, y: q.y, z: q.z }; if (this.regie.robot(e, p)) return; if (this.fase !== 'vecht') return;
    switch (e.deel) {
      case 'midden': { this.reeks = { eerst: e.eerst, van: this.t, n: 0 }; this.reeksN = (this.reeksN || 0) + 1; const knop = !this.les.klaar; /* nog niet geleerd: dan staat de knop erbij */ if (e.eerst) { this.zin('KX05', 5, { zeker: true }); this.zin('KX06', 5, { zeker: true, na: .1, tot: 6, knop }); } else this.zin('KX24', 5, { keer: 5, knop }); klink(S, 'J36', .5, { pos, toon: .8 }, () => G.grom(1)); break; }
      case 'steiger': if (e.eerst) { /* de eerste keer wacht hij tot Kling het verteld heeft */ const T_ = this.loge.duur('KX05') + this.loge.duur('KX06') * .82 + .3 - (this.t - this.reeks.van); r.opT = klem(T_, KN.reeks.eerst, 6.2); } else if (this.reeksN % 2 === 0) this.zin('HX12', 3, { boos: true, na: .3, tot: 2.4 }); klink(S, 'J36', .8, { pos }, () => G.brul(.8)); break;
      case 'beef': { const g = this.golf.nieuw(1, e.n === e.van - 1); this.reeks ??= { n: 0 }; this.reeks.n = e.n + 1; this.reeks.tot = e.van; const af = Math.hypot(this.p.x - p.x, this.p.z - p.z), k = 1 / (1 + af / 7); klink(S, 'J40', .85, { pos: e.pos, ver: 16, wissel: .08 }, () => { G.klap(.95); G.whomp?.(.5); }); this.schud(.10 + .16 * k); /* de stamp zelf trilt niet, wel elke kring die bij je aankomt (langs) */ S.hap = Math.max(S.hap || 0, .035); for (let j = 0; j < 7; j++) { const a = j / 7 * 2 * PI; S.scherf.wolkje(v3(e.pos.x + Math.sin(a) * .9, .12, e.pos.z + Math.cos(a) * .9), { x: Math.sin(a), y: .5, z: Math.cos(a) }, .8, this.stofKleur); } this.wild = Math.min(1.5, this.wild + .10); for (let i = 0; i < K.N; i += 3) this.kooi.klap(i, .16); break; }
      case 'hijg': this.reeksKlaar = this.t; break;
      case 'schraap': if (e.ram) this.zin('KX25', 5, { keer: 3 }); else if (this.eersteStorm) { this.eersteStorm = false; this.zin('KX25', 5, { keer: 2 }); } G.slip?.(.4, .6); break;
      case 'storm': klink(S, 'J38', .75, { pos: e.o.rb.translation(), ver: 12 }, () => { G.brul(.5); G.zoef(.6, .7); }); this.wild = Math.min(1.5, this.wild + .25); break;
      case 'knal': { klink(S, 'J39', .95, { pos: e.pos, ver: 18 }, () => { G.klap(1); G.blik(1); }); const i = vakVan(Math.atan2(p.x, p.z)); for (const j of [-2, -1, 0, 1, 2]) this.kooi.klap((i + j + K.N) % K.N, 1 - .25 * Math.abs(j)); this.schud(.22); S.vonk.spat(v3(e.pos.x, 1.2, e.pos.z), { x: -e.d.x, y: .7, z: -e.d.z }, 26, 1.2); this.wild = 1.3; if (e.ram) this.ramRaak(i, e); else { this.zin('KX16', 3, { keer: 2, na: .35, tot: 2, rustig: true }); if (r.ronde > 1) this.breekVak(i, r.ronde === 2 ? 11 : 99); this.loge.boe(); } this.publiek('boos', .6); break; }
      case 'stun': this.zin(r.ronde === 3 && !this.zeiN.HX05 ? 'HX05' : 'KX13', 4, { keer: 4, na: .25, tot: 2.5 }); this.publiek('boos', .8); this.loge.boe(); this.sufN = (this.sufN || 0) + 1; if (r.ronde === 2 && !this.zeiN.HX04) this.wilZacht = true; break;
      case 'wekt': this.zin('KX14', 5, { keer: 4 }); break;
      case 'schud': klink(S, 'J36', .6, { pos, toon: 1.1 }, () => G.brul(.6)); if (this.wilZacht) { this.wilZacht = false; this.praat(['HX04', 'KX19'], 3); } break;
      case 'ronde': this.golf.wis(); S.held.genees(FEL.genees, { ...S.held.pos() }); S.bericht.toon('Round ' + (e.ronde === 2 ? 'two' : 'three'), e.ronde === 2 ? 'He is just warming up' : 'Nothing left to hold on to', 2.2); klink(S, 'J36', 1, { pos }, () => G.brul(1.1)); this.wild = 1.4; break;
      case 'boos': { this.schud(.3); klink(S, 'J40', 1, { pos: e.pos }, () => { G.klap(1); G.whomp?.(.9); }); this.minderHout(e.ronde); if (e.ronde === 2) this.zin('KX18', 4, { na: .5, tot: 4 }); this.praat(e.ronde === 2 ? ['DX08', 'PX04', 'DX09'] : ['VX02', 'DX10'], 2, 2.6); break; }
      case 'pantser': if (e.soort !== 'stun') { G.tik(.5, 900); if ((this.misN = (this.misN || 0) + 1) % 14 === 6) this.zin('KX12', 3, { keer: 3, als: () => S.held.bomLaad <= 0 }); } break;
      case 'kill': this.les.weg(); this.tempo = 1; this.fase = 'eind'; this.eindT = 0; this.golf.wis(); this.rij = []; this.praatjes = []; break;
    }
  }
  // hij ramt de wand onder je: de planken breken en je valt
  ramRaak(i, e) { const h = this.S.held, p = this.p, j = vakVan(Math.atan2(p.x, p.z)), d = Math.min((i - j + K.N) % K.N, (j - i + K.N) % K.N); if (this.hangt && d <= 1) { this.breekVak(j, 5); h.steekUit?.(); } }
  held(e) {
    const { S } = this, G = S.geluid; if (this.fase !== 'vecht') return;
    if (e.t === 'steek') {
      if (e.deel === 'kets') { const laag = this.lok(e.pos).y < K.staal + .03; klink(S, 'J43', .7, { pos: e.pos }, () => { G.blik(.45); G.tik(1, 2100); }); S.vonk.spat(v3(e.pos.x, e.pos.y, e.pos.z), { x: e.n.x, y: .5, z: e.n.z }, 22, 1.1); S.hap = Math.max(S.hap || 0, .05); this.schud(.05); if (this.t - this.laatMis > 3) { this.laatMis = this.t; if (laag) this.zin('KX07', 5, { keer: 5 }); else this.zin('KX28', 5, { keer: 4, tot: 1.2 }); } }
      if (e.deel === 'vast' || e.deel === 'punt') { const i = vakVan(Math.atan2(this.lok(e.pos).x, this.lok(e.pos).z)); this.kooi.klap(i, .5); if (e.deel === 'punt') klink(S, 'J42', .55, { pos: e.pos }); }
      if (e.deel === 'vast') { this.les.gelukt(); this.hangT_ = 0; this.langsN = 0; if (this.reeks) { this.zin('KX08', 4, { keer: 2, na: .1, tot: 1.5 }); if (!this.zeiMuur) { this.zeiMuur = true; this.praat(['DX05', 'PX02', 'DX06', 'DX07', 'VX01', 'PX03', 'SX03'], 2, 1.5); } this.publiek('boos', .4); } }
      if (e.deel === 'uit') this.laatLos = this.t;
    }
    if (e.t === 'au') { this.wild = 1.4; this.publiek('juich', e.dood ? 1 : .7); this.loge.juich(); if (e.dood) { this.rij = []; this.praatjes = []; this.golf.wis(); this.zin('KX17', 5, { na: .5, tot: 3, dring: false }); return; } if (e.over < 50 && !this.boosN.HX11) this.zin('HX11', 3, { boos: true, na: .6, tot: 3 }); else if (e.schade >= 15) this.zin('HX10', 3, { boos: true, na: .7, tot: 3 }); if (Math.random() < .4) this.na_.push([.6, () => this.klinkBij('J48', .4, -5, 6, 8, () => G.scherf?.(.4) ?? G.tik(.8, 3200))]); }
  }
  publiek(hoe, k) { if (this.t - (this.publiekT ?? -9) < 1.6) return; this.publiekT = this.t; klink(this.S, hoe === 'juich' ? 'J31' : 'J32', .55 * k, {}, () => { this.S.geluid.stem(hoe === 'juich' ? 210 : 150, hoe === 'juich' ? 260 : 96, 1.3, .10 * k, { hz: 23, diep: .8, toon: 900, ruis: .95, op: .18 }); }); }

  // ---------------- wat er gezegd wordt ----------------
  // een zin die nu past. voor: zie kooiloge.js. dring = er komt nu iets op je af: Kling mag dan door een ander heen praten (vanzelf bij voor 5). rustig = hij laat eerst een ander uitpraten. keer = hooguit zo vaak per gevecht, na = zoveel tellen later, tot = en daarna niet meer als hij er niet tussen kwam, als = klopt het dan nog
  zin(id, voor, { keer = 1, na = 0, tot = 2.5, als, boos, zeker, rustig, knop, dring = voor >= 5 } = {}) { if (this.rij.some(q => q.id === id) || (this.zeiN[id] || 0) >= keer && !zeker) return; if (boos && ((this.boosN[id] || 0) >= 2 || this.boosT > 0)) return; this.rij.push({ id, voor, na, tot: na + tot, als, boos, rustig, knop, dring }); }
  // een gesprekje van een paar zinnen, zodra het even stil is
  praat(L, voor, na = 0) { L = L.filter(id => !this.zeiN[id]); if (L.length) this.praatjes.push({ L, voor, na }); }
  zinStap(dt) {
    const { S, loge } = this, { nu, bij } = S.praat, bezig = nu && !loge.klaar(nu) || bij && !loge.klaar(bij); this.boosT = Math.max(0, this.boosT - dt); this.stilT = bezig ? 0 : this.stilT + dt; let beste = null; for (const q of this.rij) { q.na -= dt; q.tot -= dt; if (q.tot <= 0 || q.als && !q.als()) { q.weg = true; continue; } if (q.na <= 0 && (!beste || q.voor + (q.dring ? 9 : 0) > beste.voor + (beste.dring ? 9 : 0))) beste = q; } this.rij = this.rij.filter(q => !q.weg);
    const r = this.neus.robot, P = this.praatjes[0], kan = P && !(P.voor < 3 && (this.reeks || r.st === 'suf' && r.t > KN.suf - KN.waakt - 1.5)) /* niet tijdens een reeks */, midden = kan && P.loopt; /* de mobsters zijn met elkaar aan het praten: die maken het eerst af, en dan pas Kling */
    if (beste && (beste.dring || !midden && (!bezig || beste.voor > (nu?.voor ?? 0) && !beste.rustig)) && (!beste.boos || this.boosT <= 0 && this.stilT > .15)) { if (loge.zeg(beste.id, beste.voor, 0, { dring: beste.dring, ...beste.knop && { knop: this.les.knop } })) { this.zeiN[beste.id] = (this.zeiN[beste.id] || 0) + 1; if (beste.boos) { this.boosN[beste.id] = (this.boosN[beste.id] || 0) + 1; this.boosT = FEL.boosRust; } if (beste.id[0] === 'K') this.bultK = 1; this.rij = this.rij.filter(q => q !== beste); } return; }
    if (!P) return; P.na -= dt; if (P.na > 0 || bezig || !kan || !P.loopt && this.rij.some(q => q.na <= 0) || this.stilT < .25) return; const id = P.L[0]; if (loge.zeg(id, P.voor)) { this.zeiN[id] = 1; P.loopt = true; P.L.shift(); } if (!P.L.length) this.praatjes.shift();
  }
  // Kling vertelt wat je moet doen, als je het vraagt
  raad() { if (this.fase === 'gang') { this.loge.zeg(this.gs < -9 ? 'KX29' : 'KX32', 4); this.S.kling.licht?.(3); return; } if (this.fase !== 'vecht') return; const r = this.neus.robot, h = this.S.held, id = r.st === 'suf' ? 'KX22' : r.st === 'midden' || r.st === 'steiger' || r.st === 'stamp' ? 'KX21' : h.bomLaad <= 0 ? 'KX22' : ['KX21', 'KX23', 'KX22'][(this.raadN = (this.raadN || 0) + 1) % 3]; if (this.loge.zeg(id, 4, 0, id === 'KX21' && !this.les.klaar ? { knop: this.les.knop } : {})) this.bultK = 1; }

  // ---------------- elk beeld ----------------
  beeld(dt) {
    const { S, kooi } = this, h = S.held, r = this.neus.robot; this.na_ ??= []; for (const q of this.na_) if ((q[0] -= dt) <= 0) { q[1](); q.weg = true; } if (this.na_.some(q => q.weg)) this.na_ = this.na_.filter(q => !q.weg);
    this.regie.stap(dt); this.loge.stap(dt); this.schuil(dt); this.stapSpoor(dt); this.wild += ((this.fase === 'vecht' ? .22 + .35 * r.heet : .15) - this.wild) * (1 - Math.exp(-.9 * dt)); if (this.fase !== 'eind') kooi.wild.value += (Math.min(1.4, this.wild) - kooi.wild.value) * (1 - Math.exp(-6 * dt)); kooi.stap(dt); this.golf.beeld(0); this.geluid(dt); if (this.flakker > 0) { this.flakker -= dt; const uit = [1, 4]; for (const i of uit) kooi.lampK[i] = this.flakker > 0 ? (Math.random() < .45 ? .1 : .8) : .10; if (this.flakker <= 0) { FEL.goed.forEach(i => kooi.schijn(i, 1)); for (let i = 0; i < 6; i++) kooi.lampK[i] = i === 1 || i === 4 ? .08 : .78; } kooi.dim(); }
    if (this.fase === 'gang') this.gangStap(dt); else if (this.fase === 'vecht') this.vechtStap(dt, h, r); else if (this.fase === 'eind') { this.eindT += dt; if (!h.aanval && !h.steek && !h.klim && this.eindT > 1.6 && r.val1 || this.eindT > 6) this.regie.einde(); }
  }
  // de camera helpt mee, alleen als je hem zelf even met rust laat. Hangt hij aan zijn zwaard, dan gaat de camera naast hem tegen de planken staan en kijkt hij de kuil in: hij groot aan de ene rand, de neushoorn aan de andere (WANDCAM). Laat hij los, dan blijft hij naar de neushoorn kijken en zakt de camera weer achter hem
  // wandCam = wat spel.js ervan nodig heeft: w = hoe ver hij er is (0 tot 1), x en z = de plek naast hem in meters, y = hoogte erbij
  kijkMee(dt, h) {
    const { S } = this, c = S.cam, W = this.wandCam, kort = a => Math.atan2(Math.sin(a), Math.cos(a)), p = S.p, x = p.x - this.OFF.x, z = p.z - this.OFF.z, l = Math.hypot(x, z) || 1, ux = x / l, uz = z / l, tx = uz, tz = -ux, hangt = this.hangt, weg = !!S.riool.film || !!h.flauw;
    if (hangt && !weg) this.losT = 2.4; else this.losT = weg || h.klim ? 0 : Math.max(0, (this.losT || 0) - dt); const q = this.neus.rb.translation(), kant = (() => { const dx = q.x - p.x, dz = q.z - p.z; return Math.atan2(dx * tx + dz * tz, -(dx * ux + dz * uz)); })(); /* waar de neushoorn is, gezien vanaf hem: 0 = recht de kuil in, + = de kant van t */
    /* aan welke kant de camera staat: niet aan de kant van de neushoorn, anders staan ze samen niet in beeld. Loopt hij door naar de andere kant, dan schuift de camera voor hem langs */
    if (hangt && !weg) { const wand = Math.atan2(x, z) + Math.PI, wil = Math.abs(kant) > .14 ? -Math.sign(kant) : kort(c.yaw - wand) < 0 ? 1 : -1; if (!W.s || W.w < .02) { W.s = wil; W.c = wil; W.cv = 0; W.om = 0; } else { W.om = kant * W.s > WANDCAM.om ? W.om + dt : 0; if (W.om > .22) { W.s = -W.s; W.om = 0; } } W.bij = true; }
    else if (weg || h.klim || l < 8.4 || !(this.losT > 0) && c.stil < .45) W.bij = false; /* van de wand af, of je draait zelf */
    const doel = W.bij ? hangt ? 1 : glad(8.4, 10.3, l) : 0, veer = (n, v, naar, om) => { W[v] += (om * om * (naar - W[n]) - 2 * om * W[v]) * dt; W[n] += W[v] * dt; }; veer('w', 'wv', doel, hangt ? 6.2 : 8); if (W.w < .001 && !doel) W.w = W.wv = 0; if (!(W.w > 0)) { W.s = 0; W.yv = W.pv = 0; } veer('c', 'cv', W.s || W.c, 5);
    const af = Math.max(0, 1 - Math.abs(W.c)); W.x = tx * WANDCAM.zij * W.c + ux * (WANDCAM.uit - WANDCAM.voor * af); W.z = tz * WANDCAM.zij * W.c + uz * (WANDCAM.uit - WANDCAM.voor * af); W.y = .25 * af;
    if (weg || c.stil < .45 && !this.lockNeus || S.lock.nu && !this.lockNeus || !(W.bij && hangt) && !(this.losT > 0 && !h.klim)) { W.yv = W.pv = 0; return; }
    /* waar hij heen kijkt: naar de neushoorn, en een stuk terug naar de held zodat die in de rand van het beeld blijft */ const kx = p.x + W.x * W.w, kz = p.z + W.z * W.w, ver = Math.hypot(q.x - kx, q.z - kz), naar = Math.atan2(kx - q.x, kz - q.z), held = Math.atan2(kx - p.x, kz - p.z), tus = kort(held - naar), bij = W.w * Math.sign(tus) * Math.min(WANDCAM.hoek, Math.abs(tus) * .5) * Math.min(1, Math.abs(W.c)), hoog = Math.atan2(p.y + .9 - q.y - .2, Math.max(2, ver)), om = 6.2;
    const dy = kort(naar + bij - c.yaw); W.yv += (om * om * dy - 2 * om * W.yv) * dt; c.yaw += W.yv * dt; W.pv += (om * om * (klem(hoog * .75, .10, .55) - c.pitch) - 2 * om * W.pv) * dt; c.pitch += W.pv * dt;
  }
  // staat de lock op de neushoorn terwijl hij hangt, dan stuurt kijkMee (dan zie je hem en de held samen)
  get lockNeus() { const q = this.S.lock.nu; return !!q && this.hangt && !this.S.riool.film && q.lijf?.handle === this.neus?.rb.handle; }
  lockBij(oy, op) { return this.lockNeus && Math.abs(oy) + Math.abs(op) < .02; }
  vechtStap(dt, h, r) {
    const { S } = this; this.vT += dt; if (!h.flauw) this.klokT += dt; if (r.st === 'wacht' && !S.riool.film) S.robots.naar(this.neus, 'loop'); if (this.hangt) this.hangT_ += dt; this.kijkMee(dt, h);
    if (this.vT > 3.5 && !this.reeksN) this.zin('HX09', 3, { boos: true, tot: 3 }); /* de reeks loopt nog zolang er kringen zijn */ const R = this.reeks; if (R && r.st !== 'midden' && r.st !== 'steiger' && r.st !== 'stamp' && !this.golf.druk) this.reeks = null;
    if (R && this.hangt) { if (this.langsN >= 3) this.zin('HX13', 3, { boos: true, tot: .6 }); /* 'now' valt precies als de laatste kring voorbij is */ if (R.tot && !R.nu) { const om = KN.reeks.om[0] + (KN.reeks.om[1] - KN.reeks.om[0]) * r.heet, rest = Math.max(0, R.tot - R.n) * om + (this.golf.rest || 0), d = this.loge.duur('KX09'); if (rest < d * .72 && R.n > 2) { R.nu = true; this.zin('KX09', rest < .5 ? 3 : 4, { keer: 3, tot: .4, dring: true }); } } }
    if (r.heet > .5 && r.st === 'loop') this.zin('KX11', 3, { keer: 1, tot: 5, rustig: true }); const klaar = h.bomLaad <= 0 && !h.bomHand && r.st !== 'suf'; this.bomKlaarT = klaar ? this.bomKlaarT + dt : 0; if (klaar && !this.reeks) { if (this.bomKlaarT > .4 && !this.zeiN.KX12) this.zin('KX12', 4, { tot: 6, rustig: true }); else if (this.bomKlaarT > 7) { this.bomKlaarT = 0; this.zin('KX15', 3, { keer: 4, tot: 4, rustig: true }); } } if (r.ronde === 3 && r.st === 'suf' && this.neus.leven.nu < 150) this.zin('SX04', 2, {});
  }
  erna(dt, dtEcht) {
    const { S } = this, r = this.neus.robot, o = this.neus; this.loge.erna(dt); if (this.camNa > 0) { this.camNa--; const q = S.held.kijk; S.cam.yaw = Math.atan2(q.x, q.z) + PI; S.cam.pitch = .10; } this.regie.erna(dt, dtEcht); if (this.fase === 'vecht' && !S.riool.film) { this.tempo = this.les.stap(dtEcht); this.zinStap(dtEcht); }
    S.baas.stap(dtEcht, { aan: this.fase === 'vecht' && !S.riool.film, naam: FEL.naam, deel: Math.max(0, o.leven.nu / o.leven.vol), rondes: KN.rondes, klok: r.st === 'suf' ? klem(1 - r.t / KN.suf, 0, 1) : null });
  }
  // zijn hoeven laten sporen achter, en je voelt hem lopen
  stapSpoor(dt) { const o = this.neus, r = o.robot, q = this.lok(o.rb.translation()), v = o.rb.linvel(), s = Math.hypot(v.x, v.z); if (r.st === 'dood' || !this.kooi) return; this.stapW += s * dt; const l = s > 7 ? 1.25 : .85; if (this.stapW < l) return; this.stapW = 0; const k = this.stapK = -(this.stapK || 1), a = Math.atan2(v.x, v.z), S_ = Math.sin(a), C_ = Math.cos(a), x = q.x + C_ * .5 * k + S_ * .5, z = q.z - S_ * .5 * k + C_ * .5; if (Math.hypot(x, z) < 11) this.kooi.spoorBij(x, z, a, 1); const pos = { ...o.rb.translation() }, ver = Math.hypot(this.p.x - q.x, this.p.z - q.z); klink(this.S, 'J37', s > 7 ? .5 : .34, { pos, ver: 10, wissel: .1 }, () => this.S.geluid.klap(.16 + .10 * klem(1 - ver / 12, 0, 1))); this.S.scherf.wolkje(this.wer(v3(x, .1, z)), { x: -S_ * .3, y: .7, z: -C_ * .3 }, s > 7 ? .8 : .4, this.stofKleur); if (ver < 9 && s < 7 && !this.S.riool.film) this.schud(.012 * (1 - ver / 9)); }
  geluid(dt) { const { S } = this, G = S.geluid, r = this.neus.robot, w = this.kooi.wild.value; if (S.held.flauw && this.fase === 'vecht') return; const vol = (this.stilte ?? 1) * (this.fase === 'gang' ? glad(2, -16, this.gs ?? -20) : 1); if (S.klank?.kan('J30')) S.klank.lus('J30', (.12 + .22 * Math.min(1.2, w)) * vol, { vlug: .3 }); else G.rommel((.030 + .055 * Math.min(1.2, w)) * vol, 260 + 160 * w); if (this.fase === 'vecht' && r.st !== 'suf' && r.heet > .15) { const k = glad(.15, 1, r.heet); if (S.klank?.kan('J46')) S.klank.lus('J46', .30 * k, { pos: { ...this.neus.rb.translation() }, toon: .85 + .4 * r.heet, ver: 12 }); else G.zoem(.030 * k, 70 + 90 * r.heet); } else G.zoem(0); }
  // Kling zit onder je cape: een bult op je rug die beweegt als hij praat, en trilt als de grond trilt
  schuil(dt) {
    const { S } = this, C = S.fig.L?.b?.Chest; if (!C || this.klingLos) { S.fig.bultF = null; S.kling.k.visible = true; return; } const zeg = S.praat.van('kling') ? 1 : 0; this.bultK += (zeg - this.bultK) * (1 - Math.exp(-7 * dt)); const k = this.bultK, y = S.held.front ? Math.atan2(S.held.front.x, S.held.front.z) : 0, m = C.getWorldPosition(this.cp ??= v3()), p = this.kp, b = this.golf.druk ? .012 * Math.sin(this.t * 61) : 0; /* vast op zijn rug, hoe hij ook hangt of rent */ const Q = C.getWorldQuaternion(this.cq ??= new T.Quaternion()).multiply(S.fig.L.inv.Chest), f = (this.cf ??= v3()).set(0, 0, 1).applyQuaternion(Q); schuilPlek(S.fig, p, .02 * Math.sin(this.t * 2.1) + .035 * k * Math.sin(this.t * 13) + b); S.kling.k.visible = false; /* je ziet alleen de bult: in een gevecht waait je cape te vaak op */ S.kling.baan = { p, tol: 0 }; S.kling.kijkt = this.kk ??= v3(); this.kk.set(p.x + Math.sin(y + 2.2) * 3, p.y + .4, p.z + Math.cos(y + 2.2) * 3); if (S.held.vlucht?.kooi && this.regie.ligt) p.set(m.x, m.y - .42, m.z + .16); /* hij ligt op zijn buik: Kling zelf zie je niet, alleen de bult op zijn rug */ const B = S.fig.bultF ??= { p: v3(), r: .2 }; B.p.copy(p); B.r = SCHUIL.bult + .016 * k * Math.abs(Math.sin(this.t * 13)); S.kling.verstop(true); if (S.held.vlucht?.kooi) { /* plat op zijn buik zit hij dieper onder de cape. Hij komt er heel langzaam uit, want van een sprong slaat de cape over zijn hoofd */ const w = 1 - glad(1.4, 2.3, this.regie.ligT); if (w > 0) { schuilPlek(S.fig, B.p).addScaledVector(f, .17 * w - .035 * k * Math.abs(Math.sin(this.t * 9)) * w); B.r = SCHUIL.bult; } }
  }
  wat(w) { const q = super.wat(this.les.wat(w)), k = this.fase === 'gang' ? this.gRust || 0 : 0; if (k < .01 || this.S.riool.film) return q; /* rustig door zijn hok: de stok telt minder, en hij dasht of springt er niet doorheen */ const m = Math.hypot(q.x || 0, q.z || 0), c = m > .32 ? 1 + (.32 / m - 1) * k : 1, r = { ...q, x: (q.x || 0) * c, z: (q.z || 0) * c }; if (k > .4) Object.assign(r, { spring: false, spring1: false, dash1: false, rol1: false, sprint: false, sprint1: false }); return r; }
  camera(t, P, L) { return this.regie.camera(t, P, L); }
  stil() { return this.fase !== 'vecht' && this.fase !== 'gang' && !this.S.riool.film; }
}
