// De missie van Don, het stuk buiten in de stad: samen zoeken naar het goede dak (eerst een hondenhok, dan een kippenhok), het dak met het kanon en Scraps die geld wil, wachten op de rand, Pinch die wordt opgepakt, schieten, en naar het wrak lopen. Hangt als stadsdeel aan de stad en telt in maten van de stad zelf (geen eigen midden).
// Dit bestand zegt wanneer wat gebeurt. Hoe het eruitziet en wat de grote stukken zelf doen staat ergens anders: missiehok.js (de twee hokken en de kippen), missiedrone.js (de drones), missiehouding.js (zitten op de rand), missietekst.js (alle zinnen), dakspul.js (het dak, de klim en het hokje van Scraps), kanon.js en kanonmik.js (schieten), schip.js, schipneer.js en schipwrak.js. Het begin, in de kamer met het whiteboard, is planspel.js.
// fase: niet (er is geen missie), zoek, dak, wacht, lokaas, mik, neer, na, wrak. Wat ervan bewaard wordt (S.plekken.s): zoek (0, 1, 2 = zoveel foute daken gehad), dak (je bent boven), betaald, schot (het schip ligt).
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { StadPlek } from './stadplek.js';
import { Korf, STOF, glad, klem, mix } from './stadbak.js';
import { nieuw, moe } from './knip.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { laadPersoon } from './persoon.js';
import { Gier } from './gier.js';
import { gierHok } from './gierhok.js';
import { Gezicht } from './gezicht.js';
import { meepraten } from './winkelcam.js';
import { HOND, KIP, KippenHok, bij as bijH, hondenHok_, schutting_ } from './missiehok.js';
import { HANGT, VangDrones } from './missiedrone.js';
import { klapHoog, KLAP } from './missiehouding.js';
import { WachtRand, WACHTSHOT } from './wachtrand.js';
import { PRIJS, TEKST } from './missietekst.js';
import { FLATSHOT, flatBegin, flatLoop, flatNog, flatStap, flatUit } from './wijsflat.js';
import { DakSpul, HOK, KLIM, ZIT } from './dakspul.js';
import { Kanon } from './kanon.js';
import { KanonMik } from './kanonmik.js';
import { Schip } from './schip.js';
import { SchipNeer } from './schipneer.js';
import { INGANG, SCHEUR, SchipWrak } from './schipwrak.js';
import { BUITEN } from './stadkroeg.js';
import { kl } from './deelgeluid.js';
const G = Math.PI / 180, zacht = (k, dt) => 1 - Math.exp(-k * dt), kort = a => Math.atan2(Math.sin(a), Math.cos(a));
// het dak van de hoogste flat, waar het kanon staat, waar Pinch heen loopt, het huis onder de brug, en waar je het wrak in gaat
export const DAK = { x0: 41, x1: 51, z0: 18, z1: 28, y: 15.43 }, KANON = { x: 46.4, y: 15.43, z: 25.2, yaw: Math.atan2(-24, 62) }, LOKAAS = { van: 9, x: 32, z: 64.5, y: -10.3 } /* op het droge: het stroompje begint een stap verder naar het zuiden (pinchplas.js), en in dat dichte water staken zijn poten er zomaar doorheen */, THUIS = [6, -8.6, 70.8], WRAK = INGANG;
// begin je op het dak (Start, of uit het menu), dan sta je naast het kanon
export const OPDAK = () => ({ x: KLIM?.boven?.x ?? 43, y: DAK.y, z: KLIM?.boven?.z ?? 20.5, yaw: KLIM?.boven?.yaw ?? .4 });
export const BEGIN = { missie: BUITEN };

export class StadMissie extends StadPlek {
  constructor(stad) {
    super(stad, 'missie', { straal: 1e9, zie: 1e9 }); stad.missie = this; this.fase = 'niet'; this.wrak = new SchipWrak(stad); this.wrak.deel = this; this.dak = new DakSpul(stad); this.dak.deel = this; stad.delen.push(this.dak, this.wrak); this.pinch = this.S.pinch; this.scraps = null; this.sc = { st: 'weg', t: 0 }; this.rand = new WachtRand(this);
  }
  *maak(g) {
    const { stad, S } = this, stof = stad.stad.stof; yield* hondenHok_(this, g, stof); if (moe()) yield; this.hok = new KippenHok(this); yield* this.hok.maak_(g, stof); if (moe()) yield; yield* schutting_(this, g, stof); if (moe()) yield; yield* this.ei_(g, stof); if (moe()) yield; this.drones = new VangDrones(this); yield* this.drones.maak_(g, stof); if (moe()) yield;
    this.kanon = yield* nieuw(Kanon, S, g); this.kanon.zet(KANON.x, KANON.y, KANON.z, KANON.yaw); if (moe()) yield; this.schip = yield* nieuw(Schip, S, g); if (moe()) yield; this.mik = new KanonMik(this); this.neer = new SchipNeer(this); this.haal();
  }
  // Scraps komt uit een bestand. achtergrond.js wacht erop voordat de stad klaar heet
  haal() { return this.halen ??= laadPersoon(GLTFLoader, 'gier.json').then(b => { if (b) { this.scraps = new Gier(this.S, b); this.scraps.toon(false); this.scZet(); } }).catch(e => console.warn('scraps', e)); }
  gasten() { return this.scraps ? [this.scraps.w] : []; }

  // ---------------- beginnen ----------------
  get s() { return this.S.plekken?.s || {}; }
  get bezig() { return this.fase !== 'niet'; }
  begint(moment, van) {
    const { s, S } = this, film = typeof van === 'string' && van.startsWith('m-') ? van : null; this.filmpje = film; this.act = null; this.stoppen(); const er = moment !== 'avond' && (s.plan || van === 'missie' || van === 'kanon' || van === 'wrak' || !!film); this.zoek = er ? (van === 'missie' || !van ? s.zoek || 0 : 2) : 0; this.betaald = !!(s.betaald || van === 'wrak' || film && film !== 'm-dak'); this.schotAf = er && (van === 'wrak' || !!s.schot && van !== 'missie' && van !== 'kanon' && !film);
    this.hok.zetNu(this.zoek > 1 ? 'plat' : 'heel'); this.dak.toon(er || !!s.kooi); this.kanon.toon?.(er || !!s.kooi); this.kanon.g && (this.kanon.g.visible = er || !!s.kooi); this.kanon.schoten = this.schotAf ? 3 : 0; this.schip.toon(false); this.wrak.zetStand(this.schotAf ? 'ligt' : 'weg'); this.drones.zet(false); this.uur = this.schotAf ? .55 : 0; if (er) this.stad.stad.licht(this.uur); this.scNaar('hok'); if (this.pinch) this.pinch.w.visible = false;
    this.fase = !er ? 'niet' : this.schotAf ? 'wrak' : van === 'kanon' || s.dak || film ? 'dak' : 'zoek'; this.faseT = 0; this.opT = 0; this.wachtT = 0; this.loopM = 0; if (film) this.speelFilm(film);
  }
  uit() { super.uit(); this.stoppen(); if (this.scraps) this.scraps.toon(false); if (this.pinch && this.fase !== 'niet') this.pinch.w.visible = false; this.fase = 'niet'; }
  stoppen() { const { S } = this, h = S.held; if (h.vlucht?.missie) h.vlucht = null; if (S.fig) S.fig.filmKijk = null; if (this.klingVast) { S.kling.vast = null; this.klingVast = false; } if (S.geldbeeld && this.geldAan) { S.geldbeeld.vast = false; this.geldAan = false; } this.gz_ = null; this.zitT = null; if (this.stad.gidsStil && this.gidsStil_) { this.stad.gidsStil = false; this.gidsStil_ = false; } this.mik?.stop?.(); this.neer?.breekAf(); this.rand.los(); }
  naar(f) { this.fase = f; this.faseT = 0; this.wachtT = 0; }
  gidsStil(aan) { this.gidsStil_ = aan; this.stad.gidsStil = aan; }
  bewaar(q) { this.S.plekken.bewaar(q); }

  // ---------------- waar Kling je heen brengt (stadgids.js) ----------------
  get doel() {
    if (this.fase === 'zoek') return this.zoek < 1 ? D_HOND : this.zoek < 2 ? (this.gezien.has('plein') ? D_KIP : D_PLEIN) : this.p.y > DAK.y - 1 ? null : D_FLAT; if (this.fase === 'dak') return this.p.y > DAK.y - 1.5 ? null : D_FLAT; if (this.fase === 'wrak' && !this.wrak.binnen) return D_WRAK; return null;
  }
  plek_(id) { return [D_HOND, D_PLEIN, D_KIP, D_FLAT, D_WRAK].find(q => q.id === id); }
  // pijltje omhoog. Geeft true als hij iets zei
  tip() {
    const { S } = this, R = TEKST.raad, z = (r, p, hoe = 'op', straal = .7) => { this.stad.zeg(r[0], r[1], { voor: 3 }); if (p) S.kling.wijs(this.wer(v3(...p)), 3.6, straal, hoe); else S.kling.licht(1.8); return true; }, p = this.p, bij = (H, r) => Math.hypot(p.x - H.x, p.z - H.z) < r, weg = r => { const G = this.stad.gids; if (!G.R) { G.zoekT = 0; G.stap(1e-3); } const a = this.stad.gids.R?.[Math.min(this.stad.gids.i, this.stad.gids.R.length - 1)]; return z(r, a && [a.x, a.y + 1.3, a.z], 'plat', .9); };
    if (this.fase === 'zoek') return weg(this.zoek < 2 ? R.zoek : R.flat);
    if (this.fase === 'dak') return p.y < DAK.y - 1.5 ? weg(R.flat) : !this.betaald ? z(R.betaal, [HOK.sta.x, HOK.sta.y + 1.4, HOK.sta.z]) : (this.rand.tik(), z(R.zit, this.rand.zit_ ? null : [ZIT.x, ZIT.y + .6, ZIT.z], 'plat', .6)); if (this.fase === 'alarm') return this.rand.roep(1); if (this.fase === 'wrak') return this.wrak.binnen ? !!this.wrak.raad?.() : bij(WRAK, 14) && p.y < -7 ? z(R.gat, [SCHEUR.x, SCHEUR.y + .4, SCHEUR.z - .8]) : weg(R.wrak); return false;
  }
  raad() { return false; } /* via tip(), voor de rest van de stad aan (raad in stadspel.js) */

  // ---------------- elk beeld ----------------
  stil() { return !!this.act?.stil; }
  altijd(dt, p) {
    const c = this.S.camera.position, bij = Math.hypot(c.x - this.OFF.x - KIP.x, c.z - this.OFF.z - KIP.z) < 70; if (bij) this.hok.stap(dt); if (this.fase === 'niet') return; this.kanon.stap(dt); this.drones.stap(dt); this.scStap(dt); if (this.scraps?.w.visible) this.scraps.stap(dt, this.S.camera); if (this.pinchAan) { this.pinchStap(dt); this.pinch.stap(dt, this.S.camera); }
  }
  beeld(dt) {
    if (this.fase === 'niet') return; this.faseT += dt; const { S } = this, p = this.p; this.mee(); if (this.neer.bezig) this.neer.stap(dt); this['fase_' + this.fase]?.(dt, p); if (this.f) this.klingStap(dt); this.rand.stap(dt);
  }
  // de zin die net begint: Scraps en Pinch bewegen mee
  mee() { const { S } = this, z = S.praten.zin, q = S.praten.q; if (!q || q === this.pq || !z?.wie) return; this.pq = q; if (z.wie === 'gier' && this.scraps) meepraten(this.scraps, { t: z.t, g: (z.g || []).map(([w, g]) => [w, { ...g, ...(g.kijk ? { kijk: this.kijkPunt(g.kijk) } : {}) }]) }, q); if (z.wie === 'pinch' && this.pinch) this.pinch.zegt = q; }
  vrij() { const { S } = this; return !S.riool.film && !S.praten.bezig && !S.praat.nu && !S.held.flauw; }

  // ---------------- 1. zoeken ----------------
  fase_zoek(dt, p) {
    const { S } = this, h = S.held; if (this.f) return; if (this.zoek > 1) { if (this.opDak(p) && h.opGrond) { this.opT += dt; if (this.opT > .25) this.boven(); } else this.opT = 0; return; }
    if (this.zoek === 0 && this.faseT > 1.3 && !this.gezien.has('zoek') && this.vrij()) { this.gezien.add('zoek'); S.praat.zeg(TEKST.zoek.t, TEKST.zoek.soort, { voor: 3 }); S.kling.voel('blij', 2.5); }
    /* zien is genoeg: zodra het hok in beeld komt begint het gesprek vanzelf */ const kip = this.zoek === 1, H = kip ? KIP : HOND; if (h.opGrond && this.ziet(H, p, kip ? 11 : 12)) { this.zagT = (this.zagT || 0) + dt; /* praten ze nog, dan mogen ze die grap even afmaken */ if (this.zagT > (S.praten.bezig ? 5 : .35) || this.filmpje) { this.zagT = 0; kip ? this.opKip() : this.opHond(); } return; } this.zagT = 0;
    /* onderweg: Kling weet het zeker */ const zeg = (id, L) => { this.gezien.add(id); S.praten.begin(TEKST[L].map(q => ({ ...q })), { over: false }); }; this.loopM = (this.loopM || 0) + Math.hypot(h.snel().x, h.snel().z) * dt; if (!this.vrij()) return; if (!kip && this.loopM > 9 && !this.gezien.has('verdwaald')) zeg('verdwaald', 'verdwaald'); if (kip && !this.gezien.has('plein') && Math.hypot(p.x - D_PLEIN.x, p.z - D_PLEIN.z) < 7.5) { zeg('plein', 'plein'); this.gids_(); } if (kip && this.gezien.has('plein') && !this.gezien.has('brug') && p.z > 50 && p.y > -2) zeg('brug', 'brug');
  }
  // ziet hij het hok? Dichtbij genoeg, in beeld, en er staat niets voor
  ziet(H, p, r) { const x = H.x - p.x, z = H.z - p.z, l = Math.hypot(x, z); if (l > r || Math.abs(p.y - H.y) > 3) return false; if (this.filmpje || l < 3.2) return true; const { S } = this, y = S.cam.yaw + Math.PI; /* vlakbij hoeft hij er niet recht naar te kijken */ if (l > 5.5 && (x * Math.sin(y) + z * Math.cos(y)) / l < .78) return false; const a = this.wer(v3(p.x, p.y + 1.35, p.z)), b = this.wer(v3(H.x, H.y + .75, H.z)).sub(a), L = b.length(), q = S.world.castRay(new S.RAP.Ray(a, b.divideScalar(L)), L, true, undefined, undefined, undefined, S.held.lijf); return !q || q.timeOfImpact > L - 1.5; }
  // hij blijft staan waar hij het zag; is dat te ver weg voor het gesprek, dan staat hij er bij het eerste beeld al naast
  bijHok(H, x, z, yaw) { const [X, Z] = bijH(H, x, z), y = this.stad.vloer({ x: X, y: H.y + 1.6, z: Z }); this.kijkY = H.yaw + yaw; this.zetHeld({ x: X, y: Number.isFinite(y) ? y : H.y, z: Z, yaw: this.kijkY }); this.S.kling.p.copy(this.wer(v3(X, H.y + 1.8, Z))); this.klingS = null; }
  opHond() { const { S } = this; this.bijHok(HOND, -.42, -1.85, .16); this.gids_(); this.gesprek('hond', TEKST.opHond, { kling: q => { const [x, z] = bijH(HOND, .72, -1.02); return q.set(x, HOND.y + 1.52, z); }, klaar: () => { this.zoek = 1; this.bewaar({ zoek: 1 }); this.gids_(); this.wachtT = 0; if (this.filmpje) this.S.plekken.verder('missie'); } }); }
  opKip() {
    const { S } = this; this.bijHok(KIP, -.62, -2.05, .12); this.eiZet(false); this.gids_(); this.gesprek('kip', [...TEKST.opKip, ...TEKST.echt], { eerst: 'kipzicht', kling: (q, dt) => this.flat ? flatStap(this, q, dt) : q.set(KIP.x + .72, KIP.y + 1.58, KIP.z - 1.75), klaar: () => { flatUit(this); this.eiZet(true); if (this.hok.st !== 'plat') this.hok.zetVast(); this.hok.kippen.weg(); this.zoek = 2; this.bewaar({ zoek: 2 }); this.gids_(); if (this.filmpje) S.plekken.verder('missie'); } }); this.hok.opPlof = () => { this.schud(.10); this.stofT = 0; kl(S, 'M23', .9, {}, () => S.geluid.kraak?.(.7)); kl(S, 'M40', .7, { van: .25 }); };
  }
  // het ei waar hij in stapt: eerst heel, dan plat met de dooier eromheen
  *ei_(g, stof) { const k = new Korf(83); k.bol(0, .035, 0, .036, '#e9dcc6', 8, { plat: 1.2 }); this.eiHeel = new T.Mesh(k.los(), stof); if (moe()) yield; const q = new Korf(85); for (let i = 0; i < 7; i++) { const a = i * .9; q.cil(Math.sin(a) * (i < 4 ? .075 : .035), .004 + i * .0012, Math.cos(a) * (i < 4 ? .07 : .03), i < 4 ? .085 - i * .006 : .052 - (i - 4) * .006, .007, i < 4 ? '#ece3d2' : '#f0a81e', 9, { stof: STOF.glad }); } for (let i = 0; i < 6; i++) q.kist(Math.sin(i * 1.1) * .15, .012, Math.cos(i * 1.1) * .13, .04, .020, .03, '#f6ecd8'); this.eiPlat = new T.Mesh(q.los(), stof); for (const m of [this.eiHeel, this.eiPlat]) { m.position.set(KIP.x - .44, KIP.y + .004, KIP.z - 1.82); m.receiveShadow = true; g.add(m); } this.eiPlat.visible = false; }
  eiZet(plat) { if (!this.eiHeel) return; this.eiHeel.visible = !plat; this.eiPlat.visible = plat; }
  gids_() { const q = this.stad.gids; q.R = null; q.voor = undefined; q.zoekT = 0; q.er = undefined; }
  natuur(DT) {
    const h = this.S.held;
    if (this.zitT !== null && this.zitT !== undefined) { const w = this.wer(v3(ZIT.x, ZIT.y, ZIT.z)), t = h.lijf.translation(); h.lijf.setTranslation({ x: w.x, y: t.y, z: w.z }, true); h.lijf.setLinvel({ x: 0, y: Math.min(0, h.lijf.linvel().y), z: 0 }, true); }
  }

  // ---------------- 2. het dak ----------------
  opDak(p) { return p.y > DAK.y - .35 && p.y < DAK.y + 1.5 && p.x > DAK.x0 && p.x < DAK.x1 && p.z > DAK.z0 && p.z < DAK.z1; }
  boven() { this.naar('dak'); this.bewaar({ dak: true, waar: 'kanon' }); this.stad.gids.wis(); }
  fase_dak(dt, p) {
    const { S } = this; if (this.f) return; const op = this.opDak(p); if (!op) { if (this.geldAan) { S.geldbeeld.vast = this.geldAan = false; } this.gidsStil(false); this.rand.sta(); return; } this.gidsStil(true); if (!this.gezien.has('kanon')) { if (this.faseT > .5 && S.held.opGrond && this.vrij_()) { this.gezien.add('kanon'); if (this.betaald) { this.gezien.add('huis'); } else this.kanonFilm(); } return; }
    if (!this.betaald) { const g = S.geldbeeld; if (g && !g.vast) { g.vast = true; this.geldAan = true; } const q = this.sc.p || HOK.sta; S.doen.bied({ id: 'betaal', tekst: `Pay ${Math.min(PRIJS, S.geld?.geld ?? 0)}`, p: this.wer(v3(q.x, DAK.y + 1.3, q.z)), r: 2.6, doe: () => this.betaal() }); /* blijft hij treuzelen, dan zegt Kling het nog eens */ this.wachtT += dt; if (this.wachtT > 14 && this.vrij()) { this.wachtT = 0; this.tip(); } return; }
    /* Kling zit al op zijn kussen (wachtrand.js) */ this.rand.thuis(dt, p); S.doen.bied({ id: 'zit', tekst: 'Sit down and wait', p: this.wer(v3(ZIT.x, ZIT.y + .95, ZIT.z + .7)), r: 3, doe: () => this.wacht() }); this.wachtT += dt; if (this.wachtT > 16 && this.vrij()) { this.wachtT = -20; this.tip(); }
  }
  vrij_() { return !this.S.riool.film && !this.S.held.flauw; }
  // het kanon, en dan klapt het luik van zijn hokje open
  kanonFilm() { const { S } = this; S.praten.stop(); S.praat.wis?.(); this.zetBij(true); this.gesprek('kanon', [...TEKST.kanon, ...TEKST.scraps], { eerst: 'kanon', na: .7, kling: q => this.klingDak(q), klaar: () => { this.rondK = 0; this.scNaar('buiten'); this.wachtT = 4; if (this.filmpje) S.plekken.verder('kanon'); } }); }
  // hij staat in het gesprek altijd op dezelfde plek, tussen het kanon en het hokje: dan kloppen alle beelden
  zetBij(om) { const q = STA; this.bijRand = false; this.kijkY = q.yaw + (om ? Math.PI : 0); /* eerst staat hij met zijn neus naar het kanon */ this.zetHeld({ x: q.x, y: DAK.y, z: q.z, yaw: this.kijkY }); this.klingS = null; }
  klingDak(q) { const t = this.t; if (this.rondK) { const a = t * 1.1; return q.set(KANON.x + 2.3 * Math.sin(a), DAK.y + 2.2 + .25 * Math.sin(t * 1.7), KANON.z + 2.1 * Math.cos(a)); } /* altijd aan zijn rechterkant, iets voor hem: nooit tussen de camera en Scraps */ const P = this.bijRand ? ZIT : STA, y = this.kijkY - (this.bijRand ? -1.1 : 1.32), r = this.bijRand ? .95 : .92; return q.set(P.x + r * Math.sin(y), DAK.y + 1.60, P.z + r * Math.cos(y)); }
  betaal() { const { S } = this, G_ = S.geld, genoeg = G_.betaal(PRIJS); if (!genoeg && G_.geld > 0) G_.betaal(G_.geld); this.betaald = true; this.bewaar({ betaald: true }); this.zetBij(); this.gesprek('betaald', [...TEKST.betaald(genoeg), ...TEKST.weg, ...TEKST.huis], { eerst: 'gierdicht', kling: q => this.klingDak(q), klaar: () => { this.scNaar('hok'); if (S.geldbeeld) S.geldbeeld.vast = this.geldAan = false; this.wachtT = 0; if (this.filmpje) S.plekken.verder('kanon'); } }); }

  // ---------------- Scraps ----------------
  scNaar(st) { const q = this.sc; q.st = st; q.t = 0; q.u = st === 'buiten' ? 1 : 0; q.deur = st === 'buiten' ? 1 : 0; this.scraps?.doe({ nek: 0, zak: 0, lijf: [0, 0, 0] }) /* gierhok.js laat hem bukken */; this.scZet(); }
  scZet() { const q = this.sc, a = HOK.deur, b = HOK.sta, u = q.u || 0; q.p = { x: mix(a.x, b.x, u), z: mix(a.z, b.z, u) }; const c = this.scraps; if (!c) return; const aan = this.fase !== 'niet' && q.st !== 'hok' && q.st !== 'weg'; c.toon(aan); if (aan) c.neer(this.wer(v3(q.p.x, DAK.y, q.p.z)), this.scYaw()); this.dak.hokDeur(q.deur || 0); }
  scYaw() { const p = this.p, q = this.sc.p; return Math.atan2(p.x - q.x, p.z - q.z); }
  scStap(dt) {
    const q = this.sc, c = this.scraps; if (q.st === 'komt' || q.st === 'gaat') { gierHok(this, dt); return; } q.t += dt;
    if (q.st === 'buiten' && c) { const d = kort(this.scYaw() - (q.yaw ??= this.scYaw())); q.yaw += d * zacht(3, dt); c.zet(this.wer(v3(q.p.x, DAK.y, q.p.z)), q.yaw, 0); if (!this.S.praten.bezig && this.t % 9 < dt) c.doe({ gez: 'gretig', L: 'geld', R: 'rust', kijk: this.kijkPunt('held') }); }
  }

  // ---------------- 3. wachten op de rand ----------------
  wacht() {
    const { S } = this, h = S.held; this.naar('wacht'); this.scNaar('hok'); if (h.wapen !== 'vuisten' && h.wapen !== 'zwaard') h.wapen = 'zwaard'; this.zetHeld({ x: ZIT.x, y: ZIT.y, z: ZIT.z, yaw: ZIT.yaw }); this.kijkY = ZIT.yaw; this.rand.pose(); this.rand.zit(true);
    /* Pinch komt pas als ze even gezeten hebben ('pinchkomt') */ this.pp = null; this.pinchAan = false; this.pakT = null; if (this.pinch) this.pinch.w.visible = false; this.drones.zet(true); this.gidsStil(true); this.gesprek('wacht', TEKST.wacht, { eerst: 'gazit', kling: q => this.klingRand(q), klaar: over => { this.fluit = 0; this.uur = .55; this.stad.stad.licht(.55); this.lokaas(); } });
  }
  klingRand(q) { const t = this.zitT || 0, y = ZIT.yaw, f = [Math.sin(y), Math.cos(y)], z = this.dolT > 0 ? .5 * Math.sin(this.dolT * 9) : 0, a = this.dolT > 0 ? .22 * Math.abs(Math.sin(this.dolT * 7)) : 0, w = this.fluit ? .10 * Math.sin(t * 5) : 0, /* oeps: hij zakt en schuift een stukje weg */ o = this.krimpK || 0, r = .80 + z * .3 + .16 * o; return q.set((ZIT.rand?.x ?? ZIT.x) + f[0] * (.12 + w * .3) + f[1] * r, (ZIT.rand?.y ?? ZIT.y) + .62 + .04 * Math.sin(t * 1.9) + a + w * .4 - .17 * o, (ZIT.rand?.z ?? ZIT.z) + f[1] * (.12 + w * .3) - f[0] * r); }
  fase_wacht(dt) {
    const { S } = this, f = this.f; if (this.zitT === null || this.zitT === undefined) return; this.zitT += dt; this.lachK += (this.lachW - this.lachK) * zacht(5, dt); this.scherpK += (this.scherpW - this.scherpK) * zacht(2.4, dt); this.krimpK += ((this.krimpW || 0) - this.krimpK) * zacht(7, dt); if (this.dolT > 0) this.dolT -= dt; this.schater(dt); this.rand.gluurStap(dt); this.rand.lijfStap(dt); const z = S.praten.zin; this.lachW = !S.praten.q ? 0 : z?.t?.startsWith('Ha!') ? 1.25 : z?.t?.startsWith('Dammit') ? 1 : z?.t?.startsWith('You laughed') ? .45 : 0;
    /* zijn hoofd: naar Kling als ze praten, of naar beneden naar Pinch */ const k = this.wer2(S.kling.p), b = [ZIT.x, ZIT.y + .95, ZIT.z], n = this.kijkNaar === 'pinch' ? [this.pp?.x ?? 32, -9.5, LOKAAS.z] : this.kijkNaar === 'ver' ? [ZIT.x - 9, 9, 60] : [k.x, k.y, k.z], dx = n[0] - b[0], dz = n[2] - b[2], y0 = ZIT.yaw / G, wy = y0 + klem(kort(Math.atan2(dx, dz) - ZIT.yaw) / G, -78, 78), wp = klem(Math.atan2(n[1] - b[1], Math.hypot(dx, dz)) / G, -42, 25), u = zacht(4.5, dt); if (this.rand.opU === null) this.kh = [mix(this.kh[0], wy, u), mix(this.kh[1], wp, u)];
    /* de zon zakt mee met het wachten */ if (f) { const uur = Math.min(.55, this.uur + dt * .55 / 85); if (uur - (this.uurZ ?? -1) > .006 || uur < (this.uurZ ?? 0)) { this.uurZ = uur; this.stad.stad.licht(uur); } this.uur = uur; }
  }
  // de lachbui: handen op zijn borst, twee klappen op zijn knie op de maat van zijn zin, dan een traan wegvegen, en zijn hoofd schudden om Kling
  schater(dt) {
    const { S } = this, z = S.praten.zin?.t || '', q = S.praat.nu, G_ = S.fig?.gelaat; let s = this.sch; if (s?.af) return; if (!s) { if (!z.startsWith('Ha!') || !S.praten.q) return; s = this.sch = { t: 0, borst: 0, buik: 0, knie: 0, hoog: 0, klap: 0, buig: 0, veeg: 0, u: 0, nee: 0, neer: 0, n: 0, kT: 9, vT: -1, bui: 1 }; }
    s.t += dt; const zin = z.startsWith('Dammit'), n = zin && q?.wie === 'held' ? q.n || 0 : 0, naar = (k, w, v) => { s[k] += (w - s[k]) * zacht(v, dt); if (Math.abs(s[k] - w) < .002) s[k] = w; };
    if (zin && s.vT < 0) { if (s.n < KLAPPEN.length && n >= Math.max(1, z.indexOf(KLAPPEN[s.n]) - 3) && (s.zT = (s.zT || 0) + dt) > .30 && s.kT > KLAP.T) { s.n++; s.kT = 0; s.raak = false; } /* zonder stem staat de tekst er veel sneller dan je hem zegt: eerst de klappen af */ if (s.n === KLAPPEN.length && s.kT > .85 && n >= z.indexOf('Ha ha') + 2) { s.vT = 0; this.shotZet('heldlacht'); } }
    s.kT += dt; if (!s.raak && s.kT >= KLAP.neer) { s.raak = true; s.klap = 1; kl(S, 'M47', .7, { van: .12 }); this.schud(.012); } const v = s.vT >= 0 ? (s.vT += dt) : -1, V = VEEG; s.klap *= Math.exp(-7 * dt); s.hoog = klapHoog(s.kT);
    naar('borst', !s.n && v < 0 ? 1 : 0, s.n ? 9 : 7); naar('buik', v < V.op ? 1 : 0, 7); naar('knie', s.n && v < V.op + .5 ? 1 : 0, s.n && v < 0 ? 16 : 5); naar('buig', s.n && v < 0 ? (s.kT < KLAP.op ? .25 : 1) : 0, s.kT > KLAP.op && v < 0 ? 15 : 5);
    s.veeg = v < 0 ? 0 : glad(V.op, V.oog, v) * (1 - glad(V.weg, V.neer, v)); s.u = glad(V.oog - .04, V.weg, v); const e = v - V.nee; s.nee = e > 0 && e < V.schud ? 19 * Math.sin(e * 6.283 / .66) * glad(0, .15, e) * (1 - glad(V.schud - .60, V.schud, e)) : 0; /* zijn hoofd zakt eerst, dan pas schudt hij nee */ s.neer = v < 0 ? 0 : glad(-.45, .05, e) * (1 - glad(V.schud - .10, V.schud + .55, e));
    if (G_) { /* van het lachen loopt er een traan. Zijn ogen knijpen dicht bij de klappen en als hij erlangs veegt */ G_.woede = { traan: s.n > 1 && s.kT > .3 || v >= 0 ? 1 : 0, droog: glad(V.oog, V.weg, v), toe: Math.max(.9 * glad(.10, .28, s.kT) * (1 - glad(.55, .8, s.kT)) * (v < 0 ? 1 : 0), glad(V.oog - .14, V.oog, v) * (1 - glad(V.weg, V.weg + .14, v))), snel: 5 }; const glim = glad(V.weg - .3, V.weg + .2, v) * (1 - glad(V.nee + V.schud + .5, V.nee + V.schud + 1.1, v)); /* schaterlachen: zijn mond wijd open op elke ha, zijn ogen half dicht */ const sch = v < 0 && !s.n ? s.borst : 0; if (sch > .05) G_.woede.toe = Math.max(G_.woede.toe, .72 * sch); G_.film = sch > .05 ? { oog: 'lacht', mond: 'lacht', w: sch, door: sch * Math.min(1, .62 + .8 * (S.stem?.hard?.('held') || 0)) } : glim > .01 ? { oog: 'blij', mond: 'glimlach', w: glim } : null; }
    /* Kling wacht tot hij klaar is */ if (v >= 0 && v < V.nee + V.schud + .25 && S.praten.uit_ < .1) S.praten.uit_ = .1; if (v > V.nee + V.schud + 1.3) this.schaterUit(true);
  }
  schaterUit(klaar) { const G_ = this.S.fig?.gelaat; if (this.sch && G_) { G_.woede = null; G_.film = null; } this.sch = klaar && this.sch ? { ...this.sch, borst: 0, buik: 0, knie: 0, klap: 0, buig: 0, veeg: 0, nee: 0, neer: 0 } : null; if (this.sch) this.sch.af = true; }
  wer2(p) { return this.lok(p, this._l ??= v3()); }

  // ---------------- 4. het lokaas ----------------
  // Pinch loopt over de bodem van het kanaal, van zijn kant van de brug naar de drones
  pinchBegin() { this.pinchAan = true; this.pp = { x: LOKAAS.van, y: LOKAAS.y, z: LOKAAS.z, y0: LOKAAS.y, v: 0 }; this.pw = { yaw: Math.PI / 2, zwaai: 4.5 }; if (!this.pinch) return; this.pinch.w.visible = true; this.pinch.donker = 0; this.pinch.neer(this.wer(v3(this.pp.x, this.pp.y, this.pp.z)), Math.PI / 2); this.pinch.doe({ gez: 'trots', L: 'rust', R: 'loop', kop: [0, 0, 0], lijf: [0, 0], kijk: null, snel: 1, klik: 0 }); }
  pinchZet(x) { if (!this.pp) this.pinchBegin(); Object.assign(this.pp, { x, y: LOKAAS.y, v: 0 }); this.pinch?.neer(this.wer(v3(x, LOKAAS.y, LOKAAS.z)), Math.PI / 2); }
  pinchStap(dt) {
    if (this.fase === 'neer' || this.fase === 'na' || this.fase === 'wrak') return; /* in de film van het neerstorten is schipneer.js de baas */ const q = this.pp, P = this.pinch; if (!P || !q) return; if (this.fase === 'wacht') { q.v = q.x < LOKAAS.x - .05 ? .43 : 0; q.x = Math.min(LOKAAS.x, q.x + q.v * dt); this.pw.zwaai -= dt; const zw = this.pw.zwaai > 0; P.doe(zw ? { L: 'klaar', R: 'loop', gez: 'trots', kijk: this.kijkPunt('dak') } : { L: 'loop', R: 'loop', gez: 'dom', kijk: null }); if (this.pw.zwaai < -13) this.pw.zwaai = 2.6; }
    if (this.pakT !== undefined && this.pakT !== null) { this.pakT += dt; const u = glad(.25, 2.4, this.pakT); this.drones.til = glad(0, .3, this.pakT); q.y = mix(q.y0, q.y0 + 3.15, u) + .06 * Math.sin(this.t * 2.6) * u; this.pw.yaw = Math.PI / 2 + .5 * Math.sin(this.t * .9) * u; q.v = u > .02 ? 0 : q.v; }
    P.zet(this.wer(v3(q.x, q.y, q.z), this._pw ??= v3()), this.pw.yaw, q.v); this.drones.doel = q;
  }
  lokaas() {
    const { S } = this; this.naar('lokaas'); this.rand.los(); this.zitUit(); this.pinchZet(LOKAAS.x); this.pw.yaw = Math.PI / 2; this.drones.zoekt = .02; this.pakT = null; S.kling.voel('ernst', 5);
    this.gesprek('lokaas', TEKST.lokaas, { eerst: 'pinchroep', kling: q => this.klingMik(q), klaar: () => { if (this.filmpje === 'm-wacht') { S.plekken.verder('kanon'); return; } this.alarm(); } });
  }
  // hij hangt aan de straal, en dan komt het schip: opstaan, en zelf naar het kanon rennen (wachtrand.js). Daarna pas schieten()
  alarm() { this.scanW = this.zoektW = false; this.drones.zoekt = this.drones.scan = this.drones.til = 1; if (this.pakT === null || this.pakT === undefined) { /* losse film uit Scenes: de drones hangen al boven hem */ this.pakT = 9; for (let i = 0; i < 40; i++) { this.drones.stap(.05); this.pinchStap(.05); } } this.rand.alarm(); }
  fase_alarm(dt, p) { this.rand.jaag(dt, p); }
  fase_lokaas(dt) { const d = this.drones, z = S_ => S_; if (this.scanW) d.scan += (1 - d.scan) * zacht(3, dt); if (this.zoektW) d.zoekt = Math.min(1, d.zoekt + dt / 1.8); }
  zitUit() { const { S } = this, h = S.held; if (h.vlucht?.missie) h.vlucht = null; this.zitT = null; if (this.sch) { this.schaterUit(); this.sch = null; } if (S.fig) S.fig.filmKijk = null; }
  klingMik(q) { return q.set(KANON.x - 1.3, DAK.y + 1.9 + .05 * Math.sin(this.t * 2), KANON.z + 1.0); }

  // ---------------- 5. schieten, en neer ----------------
  /* o: hoe hij begint als hij er zelf heen rende (begin in kanonmik.js) */ schieten(o) { const { S } = this; this.scanW = this.zoektW = false; this.rand.los(); this.naar('mik'); this.gidsStil(true); this.uur = .55; this.stad.stad.licht(.55); S.kling.vast = null; this.klingVast = false; this.scNaar('hok'); this.schip.toon(true); this.mik.begin(() => this.neerGaan(), o); }
  neerGaan() { this.naar('neer'); this.bewaar({ schot: true, waar: 'wrak' }); this.drones.til = 0; this.mik.stop(); this.neer.begin(() => this.nadien()); }
  // het ligt stil. Hij staat nog op het dak, naast wat er van het kanon over is
  nadien() {
    const { S } = this; this.schip.toon(false); this.drones.zet(false); this.wrak.zetStand('ligt'); this.schotAf = true; this.pinchAan = false; if (this.pinch) this.pinch.w.visible = false; this.naar('na'); this.zetHeld({ x: NA.x, y: DAK.y, z: NA.z, yaw: NA.yaw }); this.kijkY = NA.yaw; this.scNaar('buiten');
    this.gesprek('na', TEKST.na, { eerst: 'nauitzicht', kling: q => q.set(NA.x + 1.0 * Math.sin(NA.yaw + .8), DAK.y + 1.6, NA.z + 1.0 * Math.cos(NA.yaw + .8)), klaar: () => { this.sc.st = 'gaat'; this.sc.t = 0; this.naar('wrak'); this.gidsStil(false); this.gids_(); if (this.filmpje) S.plekken.verder('kanon'); } });
  }

  // ---------------- 6. naar het wrak ----------------
  fase_wrak(dt, p) {
    const { S } = this; if (this.f || this.wrak.binnen) return; const l = Math.hypot(p.x - WRAK.x, p.z - WRAK.z); if (p.y < -7 && l < 17 && !this.gezien.has('bijwrak') && this.vrij()) { this.gezien.add('bijwrak'); S.praten.begin(TEKST.bijwrak.map(q => ({ ...q })), { over: false }); S.kling.voel('ernst', 6); }
  }
  // het licht is uit, daarbinnen (schipwrak.js roept dit aan)
  klaar() { const { S } = this; this.bewaar({ waar: 'wrak' }); this.stoppen(); if (this.filmpje) { S.plekken.verder('wrak'); return; } S.plekken.einde({ kop: 'To be continued', tekst: 'Something is still in there.<br>And it is awake.' }); }

  // ---------------- een gesprek met de camera erbij ----------------
  // L = zinnen uit missietekst.js. kling(q) zet q op de plek waar hij hangt (maten van de stad), klaar(over) komt ook na Skip
  gesprek(naam, L, { kling, klaar, eerst, na = .8 } = {}) {
    const { S } = this; S.praten.stop(); S.doen.weg(); this.shotZet(eerst || L[0].b); this.klingP = kling; this.klingVast = true; this.kijkNaar = 'kling'; let af = false;
    const f = this.film(naam, 900, { na, wat: () => ({ x: 0, z: 0, wacht: true, blokY: this.kijkY, blik: this.blikY }), klaar: over => { if (af) return; af = true; S.praten.stop(); if (over) S.praat.wis?.(); S.kling.vast = null; S.kling.kijkt = null; this.klingVast = false; this.klingP = null; if (S.fig) S.fig.filmKijk = null; if (S.held.vlucht?.missie) this.zitUit(); this.rondK = 0; klaar?.(over); /* daarna staat de camera achter hem en kijk je mee */ /* daarna staat de camera achter hem; bij Scraps iets opzij, want recht achter hem staat het kanon */ if (!this.filmpje) { this.kamNa = 3; this.shotNa = naam === 'kanon' ? 1.2 : 0; } } });
    S.praten.begin(L.map(z => ({ ...z, doe: () => { if (z.b) this.shotZet(z.b); this.kijkNaar = z.kijk || (z.b?.includes('gier') || z.wie === 'gier' ? 'gier' : 'kling'); if (z.naar === 'gier') this.S.kling.kijkt = this.kijkPunt('gier')(); else S.kling.kijkt = null; if (this.rondK && z.doe !== 'rondkanon') this.rondK = 0; if (z.doe) this.gebeurt(z.doe); } })), { over: false, klaar: () => { if (this.f === f) f.T = f.t + .05; } }); return f;
  }
  // na de regels van het lijf: het mikken (kanonmik.js) heeft ook de echte tijd nodig, want de wereld gaat er soms trager
  erna(dt, dtEcht) { if (this.mik.aan) this.mik.stap(dt, dtEcht); if (this.kamNa > 0) { this.kamNa--; this.S.cam.yaw = this.kijkY + (this.shotNa || 0) + Math.PI; this.S.cam.pitch = .14; } }
  shotZet(n) { if (!n || n === this.shot && this.shotT < 1e9 && this.f && this.f.t > .1) { this.shot = n || this.shot; return; } this.shot = n; this.shotT = 0; }
  klingStap(dt) {
    const { S } = this, k = S.kling; this.shotT += dt; if (this.klingP) { const q = this._kq ??= v3(); this.klingP(q, dt); this.wer(q, this._kw ??= v3()); this.klingS ??= this._kw.clone(); if (this.klingS.distanceTo(this._kw) > 12) this.klingS.copy(this._kw); this.klingS.lerp(this._kw, zacht(this.rondK ? 3 : 6, dt)); k.vast = this.klingS; } if (S.fig && !(S.held.vlucht?.missie)) S.fig.filmKijk = this.kijkPunt(this.kijkNaar)();
    if (this.hok.st === 'valt' && this.hok.t > .95 && !this.stofT) { this.stofT = 1; this.schud(.05); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; S.scherf?.wolkje?.(this.wer(v3(KIP.x + 1.2 * Math.sin(a), KIP.y + .1, KIP.z + 1.0 * Math.cos(a))), { x: Math.sin(a), z: Math.cos(a) }, .5, STOFJE); } this.hok.veren(v3(KIP.x, KIP.y + .7, KIP.z), 16, .9); }
  }
  // een plek om naar te kijken, in de wereld. Als functie, want hij kan bewegen
  kijkPunt(n) { const c = (this.kp_ ??= {})[n] ??= { u: v3() }, u = c.u; return () => { const { S } = this; if (n === 'held') { const L = S.fig?.L; if (L?.b?.Head) { L.plek('Head', u); u.y += .15; } else u.copy(S.p); return u; } if (n === 'kling') return u.copy(S.kling.p); if (n === 'gier') { const g = this.scraps; if (g?.rig?.b?.Kop) { g.rig.punt('Kop', g.rig.b.Kop.p0, u); return u.applyMatrix4(g.w.matrixWorld); } const q = this.sc.p; return this.wer(v3(q.x, DAK.y + 1.5, q.z), u); } const q = { bak: [bijH(HOND, -.98, 0)[0], HOND.y, bijH(HOND, 0, -.42)[1]], ei: [KIP.x - .4, KIP.y, KIP.z - 1.8], kanon: [KANON.x, KANON.y + 1.1, KANON.z], hok: [HOK.deur.x, DAK.y + 1.2, HOK.deur.z], huis: THUIS, pinch: this.pp ? [this.pp.x, this.pp.y + .8, this.pp.z] : [32, -9.5, LOKAAS.z], dak: [ZIT.x, DAK.y + 1, ZIT.z], wrak: [40, -6, 72], loop: n === 'loop' ? flatLoop(this) : null }[n]; return q ? this.wer(v3(...q), u) : u.copy(S.kling.p); }; }
  gebeurt(w) {
    const { S } = this, k = S.kling; this.rand.gebeurt(w); if (w === 'ei') { /* een stap opzij, midden in een ei */ this.eiZet(true); this.schud(.012); kl(S, 'M23', .30, { toon: 2.4, lang: .35 }, () => S.geluid.kraak?.(.3)); } else if (w === 'boos') { kl(S, 'M40', .55, { toon: 1.06, van: .3 }); this.schud(.03); this.hok.veren(v3(KIP.x, KIP.y + 1.9, KIP.z - .3), 8, .8); k.voel('bang', 2); } else if (w === 'klein') { k.voel('ernst', 7); } else if (w === 'instort') { this.hok.plof(); } else if (w === 'wijsflat') { flatBegin(this); this.hok.kippen.weg(); } else if (w === 'flatnog') flatNog(this); else if (w === 'rondkanon') { this.rondK = 1; } else if (w === 'rand') { /* ze zijn naar de rand gelopen: het beeld verspringt hier toch */ this.bijRand = true; this.kijkY = Math.atan2(THUIS[0] - ZIT.x, THUIS[2] - ZIT.z); this.zetHeld({ x: ZIT.x, y: DAK.y, z: ZIT.z, yaw: this.kijkY }); this.klingS = null; } else if (w === 'uithok') { this.zetBij(); /* hij draait zich om, buiten beeld */ this.sc.st = 'komt'; this.sc.t = 0; this.sc.u = 0; this.sc.yaw = null; k.voel('bang', 2); this.schud(.03); kl(S, 'M41', .85, {}, () => S.geluid.blik?.(.6)); } else if (w === 'inhok') { this.sc.st = 'gaat'; this.sc.t = 0; } else if (w === 'kijkscraps') k.kijkt = this.kijkPunt('gier')(); else if (w === 'fluit') { this.fluit = 1; k.voel('blij', 5); } else if (w === 'kwaad') { /* de grap valt verkeerd: hij buigt naar Kling toe en zegt niets */ this.scherpW = .5; } else if (w === 'oeps') { this.krimpW = 1; k.voel('bang', 3.2); } else if (w === 'lacht') { /* Kling blijft nog even klein, anders hangt hij half voor de camera */ this.scherpW = 0; k.voel('blij', 6); } else if (w === 'dol') { this.dolT = 1.346; /* begint precies onderaan */ this.krimpW = this.krimpK = 0; this.klingS = null; /* het beeld verspringt hier toch */ k.voel('blij', 4); } else if (w === 'omslag') { this.fluit = 0; this.scherpW = 1; this.drones.zoekt = .02; k.voel('ernst', 9); } else if (w === 'roep') { /* de camera staat aan zijn linkerkant: die schaar blijft laag, of je ziet zijn mond niet */ this.pinch?.doe({ gez: 'stoer', L: 'heup', R: 'klaar', lijf: [-.1, 0], kijk: this.dronePunt() }); } else if (w === 'scan') { this.zoektW = this.scanW = true; } else if (w === 'bank') { this.pinch?.doe({ gez: 'nadenk', L: 'heup', R: 'wrijf', lijf: [0, 0], kijk: this.dronePunt() }); } else if (w === 'pak') { this.pakT = 0; this.pinch?.doe({ gez: 'trots', L: 'loop', R: 'klaar', kijk: null }); this.schud(.02); }
    if (w !== 'fluit' && w !== 'dol') this.fluit = w === 'fluit' ? 1 : 0;
  }
  dronePunt() { return () => { const q = this.drones.oog; return this.wer(q, this._dp ??= v3()); }; }
  camera(t, P, L) {
    const b = SHOT[this.shot] || SHOT.held, dt = klem(t - (this.camT ?? t), 0, .1); this.camT = t; if (b.gz) { const z = this.gz_ ??= new Gezicht(this.S, n => n === 'gier' ? this.scraps : n === 'pinch' ? this.pinch : null), f = z.zet(b, this.shotT, dt || 1 / 60, P, L); if (f) return f; } if (this.gz_) /* het volgende gezicht begint op zijn eigen plek, ook als het hetzelfde beeld is als het vorige gezicht */ this.gz_.nu = null; const [p, l, f] = typeof b === 'function' ? b(this, this.shotT) : SHOT.kipwijd(this, this.shotT); this.wer(P.set(...p), P); this.wer(L.set(...l), L); return f;
  }

  // ---------------- losse films in Scenes ----------------
  speelFilm(id) { if (id === 'm-hond') { this.naar('zoek'); this.zoek = 0; this.hok.zetNu('heel'); this.bijHok(HOND, -.42, -1.85, .16); } else if (id === 'm-kip') { this.naar('zoek'); this.zoek = 1; this.hok.zetNu('heel'); this.gezien.add('plein'); this.bijHok(KIP, -.62, -2.05, .12); } else if (id === 'm-dak') { this.betaald = false; } else if (id === 'm-wacht') { this.gezien.add('kanon'); this.wacht(); } else if (id === 'm-schot' || id === 'm-neer') { /* zelf schieten, of alleen de film van het neerstorten */ this.gezien.add('kanon'); this.pinchBegin(); this.pinchZet(LOKAAS.x); this.drones.zet(true); if (id === 'm-schot') this.alarm(); else { this.uur = .55; this.stad.stad.licht(.55); this.neerGaan(); } } }
}

// ---------------- vaste plekken in de gesprekken ----------------
const richt = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), STOFJE = new T.Color('#b7a487');
/* op het dak staat hij tussen het kanon en het hokje van Scraps, met zijn gezicht naar het hokje */ const STA = (() => { const d = richt(HOK.sta, KANON), x = HOK.sta.x + Math.sin(d) * 1.75, z = HOK.sta.z + Math.cos(d) * 1.75; return { x, z, yaw: d + Math.PI }; })();
/* na het neerstorten: bij de rand, met zijn gezicht naar het kanaal */ const NA = { x: 44.2, z: 26.7, yaw: .15 };
/* D_PLEIN: daar brengt Kling je tussendoor voor niets heen, dan ben je langer samen op pad */ const D_HOND = { id: 'm-hond', x: bijH(HOND, 0, -1.9)[0], z: bijH(HOND, 0, -1.9)[1], y: HOND.y, r: 3 }, D_PLEIN = { id: 'm-plein', x: -13, z: -9, y: 3.2, r: 6 }, D_KIP = { id: 'm-kip', x: KIP.x, z: KIP.z - 2.6, y: KIP.y, r: 3 };
/* de weg omhoog: eerst naar de brandtrap van het huis ernaast, dan de punten van dakspul.js */ const D_FLAT = { id: 'm-flat', x: 36.4, z: 31.4, y: 0, r: 4, weg: (gids, p) => { const O = (KLIM?.weg || []).map(q => ({ ...q, dak: true })), laag = p.y < 2.5; if (!laag) { let b = 0, l = 1e9; O.forEach((q, i) => { const d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.8, q.z - p.z); if (d < l) { l = d; b = i; } }); if (l < 6) return O.slice(b); } const R = gids.net.zoek(p, D_FLAT); return R ? [...gids.net.punten(R), ...O] : O; } };
/* van het dak af (springen mag), de trap van de kade af, en langs het schip */ const D_WRAK = { id: 'm-wrak', ...WRAK, r: 5, weg: (gids, p) => { const q = p.y > 2 ? { x: 47.5, y: 0, z: 40 } : p, R = gids.net.zoek(q, WRAK), in_ = { x: SCHEUR.x, y: SCHEUR.y, z: SCHEUR.z + 1.4 }; return [...(R ? [...(p.y > 2 ? [q] : []), ...gids.net.punten(R)] : [{ x: 47.5, y: 0, z: 40 }, { x: 47.5, y: 0, z: 45.5 }, { x: 47.5, y: -10.3, z: 60 }, { ...WRAK }]), in_]; } };

// ---------------- de beelden ----------------
// met gz: vlak voor een gezicht (gezicht.js). Anders (m, u) => [waar de camera staat, waar hij heen kijkt, beeldhoek], in maten van de stad, u = hoe lang het al duurt
const rond = (q, h, r, y) => [q.x + r * Math.sin(h), y, q.z + r * Math.cos(h)], K = KANON, ZY = ZIT.yaw, zr = (v, z, h) => { const x = ZIT.rand?.x ?? ZIT.x, y = ZIT.rand?.y ?? ZIT.y, q = ZIT.rand?.z ?? ZIT.z; return [x + Math.sin(ZY) * v + Math.cos(ZY) * z, y + h, q + Math.cos(ZY) * v - Math.sin(ZY) * z]; };
/* zijn gezicht op de rand, vanaf de kant waar Kling hangt: zij = zo ver naar Kling toe, voor = zo ver over de rand */ const tegen = (m, zij, voor, h_, open) => { const h = m.lok(m.kijkPunt('held')(), m._hh ??= v3()); return [[h.x + Math.cos(ZY) * zij + Math.sin(ZY) * voor, h.y + h_, h.z - Math.sin(ZY) * zij + Math.cos(ZY) * voor], [h.x, h.y - .05, h.z], open]; };
/* de lachbui: bij deze woorden slaat hij op zijn knie. VEEG: tellen na het laatste ha ha */ const KLAPPEN = ['Kling!', 'shithead', 'filter'], VEEG = { op: .10, oog: .52, weg: 1.10, neer: 1.50, nee: 1.75, schud: 2.30 };
const hk = (H, x, y, z) => { const [X, Z] = bijH(H, x, z); return [X, H.y + y, Z]; };
const SHOT = {
  held: { gz: 'held', naar: 'kling', hoek: .45 }, kling: { gz: 'kling', naar: 'held', hoek: .38 }, klingklein: { gz: 'kling', naar: 'held', hoek: -.30, hoog: .26, ver: 1.0 }, klingdicht: { gz: 'kling', naar: 'held', hoek: .22, ver: .82 },
  /* het hondenhok: over zijn schouder als hij het ziet, dan van opzij, zodat je ziet hoe klein het is */ hondzicht: (m, u) => [hk(HOND, 1.05 - .05 * u, 1.55, -4.15 + .10 * u), hk(HOND, -.05, .72, 0), 46], hondwijd: (m, u) => [hk(HOND, -3.75 + .08 * u, .85, -1.75), hk(HOND, -.10, .80, -.80), 44], hondwijd2: (m, u) => [hk(HOND, 2.55 - .06 * u, 1.35, -3.05), hk(HOND, -.10, .92, -.85), 48], /* achter de bak: hij kijkt erin */ heldhond: (m, u) => [hk(HOND, -1.62 + .03 * u, .44, .62), hk(HOND, -.72, .74, -1.5), 54],
  /* het kippenhok: over zijn schouder, dan van opzij; ei = zijn laars */ kipzicht: (m, u) => [hk(KIP, .95 - .05 * u, 1.62, -4.75 + .10 * u), hk(KIP, .05, 1.02, 0), 47], kipwijd: (m, u) => [hk(KIP, 2.85 - .06 * u, 1.30, -3.5), hk(KIP, -.22, 1.05, -.95), 47], kipwijd2: (m, u) => [hk(KIP, -2.35 + .06 * u, 1.45, -4.2), hk(KIP, .10, 1.05, -.85), 50], ei: (m, u) => [hk(KIP, .18 - .03 * u, .44, -.92), hk(KIP, -.53, .14, -1.88), 38], heldboos: { gz: 'held', naar: 'kling', hoek: .22, hoog: -.12, ver: .95 }, heldzacht: { gz: 'held', naar: 'kling', hoek: -.42, ver: 1.05 },
  /* "Look up.": de flat met het kanon (wijsflat.js) */ ...FLATSHOT,
  /* het kanon: eerst van laag en ver, dan eromheen, dan het bordje */ kanon: (m, u) => [rond(K, -1.62 - .05 * u, 6.0, K.y + 1.15), [K.x + .2, K.y + 1.35, K.z], 52], kanon2: (m, u) => [rond(K, 2.1 + .13 * u, 4.6, K.y + 1.9), [K.x, K.y + 1.2, K.z], 46], kanon3: (m, u) => { const b = m.kanon.bordP?.() || [K.x, K.y + 1.3, K.z]; return [rond({ x: b[0], z: b[2] }, -1.94 + .22 - .03 * u, 1.75, b[1] + .22), b, 40]; },
  /* Scraps */ hok: (m, u) => [[HOK.sta.x + 2.1 * Math.sin(STA.yaw + Math.PI + .55), DAK.y + 1.30, HOK.sta.z + 2.1 * Math.cos(STA.yaw + Math.PI + .55)], [mix(HOK.deur.x, HOK.sta.x, .4), DAK.y + 1.25, mix(HOK.deur.z, HOK.sta.z, .4)], 52], hokdicht: (m, u) => [[STA.x + .3 * Math.sin(STA.yaw + 2.6) + .5, DAK.y + 2.42, STA.z + 1.3 * Math.cos(STA.yaw + 2.6)], [HOK.deur.x, DAK.y + 1.25, HOK.deur.z], 48], gier: { gz: 'gier', naar: 'held', hoek: -.44, ver: 1.3 }, gierdicht: { gz: 'gier', naar: 'held', hoek: -.34, ver: .95 }, gierkanon: { gz: 'gier', naar: 'held', hoek: -.52, ver: 1.6 }, gierna: { gz: 'gier', naar: 'held', hoek: .4, ver: 1.25 }, heldgier: { gz: 'held', naar: 'gier', hoek: .44 }, heldgierdicht: { gz: 'held', naar: 'gier', hoek: .30, ver: .85 }, klinggier: { gz: 'kling', naar: 'gier', hoek: .45 },
  /* het huis onder de brug, van boven */ uitzicht: (m, u) => { const y = Math.atan2(THUIS[0] - ZIT.x, THUIS[2] - ZIT.z), v = -1.75, z = -.78; return [[ZIT.x + v * Math.sin(y) + z * Math.cos(y), DAK.y + 2.05, ZIT.z + v * Math.cos(y) - z * Math.sin(y)], [THUIS[0], THUIS[1] + 7 - 3 * glad(0, 6, u), THUIS[2]], mix(46, 34, glad(0, 7, u))]; }, /* wat ze zien: het hokje onder de brug, heel klein */ huisver: (m, u) => [[ZIT.x, DAK.y + 1.7, ZIT.z + 1.2], [THUIS[0], THUIS[1] + 1.6, THUIS[2]], mix(21, 12.5, glad(.2, 3.6, u))], heldhuis: { gz: 'held', naar: 'kling', hoek: -.34, hoog: -.10, ver: 1.05 },
  /* op de rand */ overschouder: (m, u) => [zr(-1.55 + .02 * u, -.52, 1.42), [(m.pp?.x ?? 20) + 1.5 - 3 * glad(1.1, 4, u), -9.4, LOKAAS.z], mix(44, 15, glad(1.3, 5, u))], pinchver: (m, u) => { const q = m.pp || { x: 20, y: -10.3, z: LOKAAS.z }; return [[q.x + 2.6, q.y + .55, q.z - 1.9], [q.x + .1, q.y + .62, q.z], 40]; }, rand: (m, u) => [zr(3.0, 1.9 - .06 * u, .75), zr(0, .35, .62), 44], rand2: (m, u) => [zr(-2.0, -1.1 + .04 * u, .95), zr(.8, .4, .62), 50], tweerand: (m, u) => [zr(2.4, .45, .70), zr(0, .36, .66), 36], /* voor hem, over de rand, schuin van de kant van Kling */ heldrand: (m, u) => { const h = m.lok(m.kijkPunt('held')(), m._hh ??= v3()); return [[h.x + Math.sin(ZY) * (1.22 - .02 * u) + Math.cos(ZY) * .46, h.y + .02, h.z + Math.cos(ZY) * (1.22 - .02 * u) - Math.sin(ZY) * .46], [h.x + .06, h.y - .07, h.z], 37]; }, heldranddicht: (m, u) => { const h = m.lok(m.kijkPunt('held')(), m._hh ??= v3()); return [[h.x + Math.sin(ZY) * 1.02 + Math.cos(ZY) * .22, h.y - .20, h.z + Math.cos(ZY) * 1.02 - Math.sin(ZY) * .22], [h.x, h.y - .03, h.z], 34 - .5 * u]; }, /* bijna door de ogen van Kling: recht in zijn gezicht (de grap over zijn ouders) */ /* schiet hij in de lach, dan zakt de camera iets en gaat hij naar voren, over de rand: zo zie je zijn holle rug en zijn gezicht omhoog gaan, en hangt Kling er niet voor */ heldkwaad: (m, u) => { const b = m.sch?.borst || 0, q = tegen(m, .86 - .40 * b, .62 + .60 * b, .02 - .20 * b, 33 - 2.2 * glad(0, 2.6, u) + 4 * b); q[1][1] -= .10 * b; return q; }, /* van onderen: hij kijkt naar beneden als hij nee schudt */ heldlacht: (m, u) => tegen(m, .86, .74, .04 - .46 * (m.sch?.neer || 0), 37), /* hij slaat op zijn knie, en Kling hangt ernaast */ heldknie: (m, u) => [zr(2.10 - .04 * u, .92, .58), zr(.05, .40, .43), 38], klingrand: { gz: 'kling', naar: 'held', hoek: -.42 },
  /* samen zitten, de stilte, en het schip */ ...WACHTSHOT, drones: (m, u) => [[LOKAAS.x - 3.4, LOKAAS.y + 1.0, LOKAAS.z - 3.6], [LOKAAS.x + 2.2, LOKAAS.y + 3.6, LOKAAS.z], 56],
  /* Pinch en de drones */ pinchroep: (m, u) => { const q = m.pp; return [[q.x + 1.52 - .06 * u, q.y + .74, q.z - 1.06], [q.x + .05, q.y + .76, q.z], 44]; }, droneneer: (m, u) => { const q = m.pp, d = m.drones.L[0].p; return [[q.x - 1.1, q.y0 + .75, q.z + 1.5], [d.x, d.y + .1, d.z], 44]; }, pinchdicht: (m, u) => { const q = m.pp; return [[q.x + 1.16, q.y + .98, q.z - .66 + .02 * u], [q.x + .04, q.y + .84, q.z], 40]; }, pinchhoog: (m, u) => { const q = m.pp; return [[q.x + 2.5, mix(q.y0 + .7, q.y + .2, .8), q.z - 2.0], [q.x, q.y + .68, q.z], 40]; },
  /* hij kijkt naar beneden, naar het schip: van voren, vanaf de rand */ heldwrak: (m, u) => { const h = m.lok(m.kijkPunt('held')(), m._hh ??= v3()); return [[h.x - .42 + .02 * u, h.y - .16, h.z + 1.16], [h.x + .04, h.y - .05, h.z], 42]; },
  nauitzicht: (m, u) => [[NA.x - .9 - 1.7 * Math.sin(NA.yaw), DAK.y + 1.95, NA.z - 1.7 * Math.cos(NA.yaw)], [mix(34, 38, glad(0, 5, u)), -7, 72], 58]
};
