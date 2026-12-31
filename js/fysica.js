// Beweging van de held als echte natuurkunde: massa, impulsen, zwaartekracht, luchtweerstand, lift en een touw dat alleen kan trekken.
// Dezelfde regels en getallen staan in HeldController.cs (Unity). Meters, seconden, kilo's.
import { HaakRegels } from './haak.js';
import { KlimRegels } from './klim.js';
import { LadderRegels } from './ladderstap.js';
import { TrapGang } from './trapgang.js';
import { SlagRegels } from './slag.js';
import { SteekRegels } from './steek.js';
import { AanvalRegels } from './aanval.js';
import { KlapRegels } from './klap.js';
import { PrikRegels } from './touwsteek.js';
import { KwakRegels } from './kwak.js';
import { WapenRegels } from './wapens.js';
import { SlidingRegels } from './sliding.js';
import { BomRegels } from './stunbom.js';
import { ZitRegels } from './zitten.js';
import { LevenHeld } from './heldleven.js';
import { BlokRegels } from './blok.js';
import { ZwemRegels } from './zwem.js';
import { SleurRegels } from './sleur.js';
import { SMAK, SmakRegels } from './smak.js';
import { BLOK } from './robotwaarden.js';
export const CFG = {
  massa: 60, g: 20, luchtweerstand: 0.006,           // eindsnelheid van een vrije val: wortel(g / luchtweerstand) = 58 m/s
  straal: 0.28, cilinder: 0.345, zweefhoogte: 0.975, // capsule rust op een veer: middelpunt 0,975 m boven de grond
  veer: 986, demping: 62, plakafstand: 0.22, maxHelling: 50,
  woede: { ren: .216, dash: .15, slag: .2 }, /* zoveel sneller is hij in zijn woede (held.woede, 0 tot 1): alleen in het gevecht met de robotspin (spinspel.js) */
  renSnelheid: 7.4, sprintDash: [18, 21, 24], sprintVaart: [13, 16, 19, 22], sprintBocht: 46, /* elke dash in de sprint: eerst een stoot, daarna blijft hij harder rennen */ versnelling: 42, bochtKracht: 34, bochtVolg: 9, remmen: 38, glijwrijving: 26, luchtsturing: 15,
  sprongHoogte: 2.2, superHoogte: 6.6, coyote: 0.1, buffer: 0.14, kortEspring: 2.2,
  dashSnelheid: 17, dashTerug: 14, dashExtra: 5, dashDuur: 0.208, dashOpbouw: 0.08, dashPauze: 0.45, naDash: 0.3, naDashRem: 18, // opbouwen in 0,08 s; de duur groeit mee zodat hij even ver komt
  rolSnelheid: 9, rolDuur: 0.55, rolWrijving: 1.5, rolSturing: 20, rolTerug: 8, rolZij: 7.5, rolVal: 8, rolValDuur: 0.62, rolTerugDuur: 0.62, duikSnelheid: 11, duikHoogte: 0.32, hurkSnelheid: 2.4,
  hoogHoogte: 2.6, hoogTop: 5.5, verHoogte: 1.9, verSnelheid: 8.2, borst: 1.2, kijkVer: 6.6, precisieTijd: 0.35, // sprongen: het spel kiest uit wat er voor hem ligt
  valHalf: 1, valDiep: 2.5, valRol: 5, zijwaarts: 1.25, zijDuur: 1.1, frontTijd: 0.28,
  tuimelVal: 12.7, struikelVal: 10.6, tuimelV: 4.6, tuimelKlap: 0.10, tuimelRem: 14, struikelDuur: 0.62, struikelRem: 9, balkBreed: 0.45, balkTraag: 2.4, balkSnel: 5.4, randRem: 130, vangV: 5.5, vangRem: 75, aanzet: 6, // op een trap: na meer dan 4 m vallen (12,7 m/s) rolt hij naar beneden, na 2,8 m struikelt hij; na een dash remmen de boosters tot de voet kan staan
  liftMax: 0.35, liftGrens: 2.2, weerstandVorm: 0.03, weerstandLift: 0.5, stuwkracht: 3, zweefDaling: 0.16, bankMax: 15,
  haakBereik: 30, haakSnelheid: 85, duwKracht: 540, slingerSturing: 9, losSprong: 3.6, tilMax: 110, // klein (tot 20 kg en 45 cm) met een hand, tot 110 kg met twee, daarboven gaat hijzelf
  dubbelHoogte: 2.0, flipSnelheid: 10.5, flipHoogte: 1.05, flipDuur: 0.6, achteruit: 3.3, achteruitDuur: 0, mikSnel: 2.4, // achteruit duwen is omdraaien; achteruit lopen hoort bij mikken
 
  klimAfstand: 0.44, hangHoogte: 0.60, hangAfstand: 0.30, afzet: 6.5, mantelDuur: 0.46,
  grip: 1.15, wankelKlap: 1.5, knalKlap: 12, omverKlap: 4.5, wankelDuur: 0.5, omverDuur: 1.15, landStoot: 9, superStoot: 120, dubbelStoot: 60, dashStoot: 130, stootBereik: 3.6
};
export const V = {
  add: (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k }), sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
  mul: (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k }), dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
  cross: (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }),
  len: a => Math.hypot(a.x, a.y, a.z), norm: a => { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; },
  rot: (q, v) => { const { x, y, z, w } = q, tx = 2 * (y * v.z - z * v.y), ty = 2 * (z * v.x - x * v.z), tz = 2 * (x * v.y - y * v.x); return { x: v.x + w * tx + y * tz - z * ty, y: v.y + w * ty + z * tx - x * tz, z: v.z + w * tz + x * ty - y * tx }; },
  inv: q => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w })
};
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), OMLAAG = { x: 0, y: -1, z: 0 }, Q0 = { x: 0, y: 0, z: 0, w: 1 };
function naar(ax, az, bx, bz, stap) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); return l <= stap || l < 1e-9 ? [bx, bz] : [ax + dx / l * stap, az + dz / l * stap]; }

// v0 = wortel(2 g h), gecorrigeerd voor luchtweerstand (h = ln(1 + k v^2 / g) / 2k) en de tijdstap
export const sprongSnelheid = (h, dt) => { const { g, luchtweerstand: k } = CFG; return (k > 0 ? Math.sqrt(g / k * (Math.exp(2 * k * h) - 1)) : Math.sqrt(2 * g * h)) + g * dt / 2; };

export class Held {
  constructor(R, wereld, start) {
    this.R = R; this.wereld = wereld; const world = this.world = wereld.world ?? wereld; this.start = start; const c = CFG;
    this.lijf = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(start.x, start.y + c.zweefhoogte, start.z).lockRotations().setGravityScale(0).setCcdEnabled(true).setCanSleep(false));
    this.vorm = world.createCollider(R.ColliderDesc.capsule(c.cilinder, c.straal).setMass(c.massa).setFriction(0).setRestitution(0)
      .setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitutionCombineRule(R.CoefficientCombineRule.Min).setCollisionGroups(0x0002ffff), this.lijf);
    this.tast = new R.Ball(0.2); this.losB = null; this.telt = k => { const b = k.parent(); return !(this.losB !== null && b?.handle === this.losB) && !(b?.isDynamic() && this.wereld.van?.(b)?.robot?.klein) && !(this.sliding && b?.isDynamic() && (this.wereld.van?.(b)?.m ?? 99) < 60); }; // wat aan het touw draait, is geen grond en geen muur. En glijdend klimt hij niet op kleine losse dingen
     this.ev = []; this.reset();
  }
  reset(p = this.start) { this.plak = null; this.traagK = 1; this.stroop = 0; this.spoelT = 0; if (this.vlucht?.smak) this.vlucht = null; this.smak = null; this.slag = this.slagZet = this.steek = this.aanval = this.naAanval = this.klap = this.prik = this.kwak = null; this.wapen = this.bomWapen || this.wapen || 'zwaard'; this.bomWapen = this.bomWorp = this.bomWeg = this.bomGooi = null; this.bomHand = false; this.wapenWil = null; this.wapenT = 0; this.steekWil = false; this.slaanBuf = 0; this.sprintAan = false; this.sprintK = this.sprintUit = this.vaartN = 0; this.sliding = null; this.sprintNa = this.slidingW = 0; this.slidingHoud = false; this.zit = this.zitDruk = this.zitNa_ = null; this.zitT = this.zitKijk = 0; this.blok = null; this.blokT = 9; this.blokNa = 0; this.levenVol();
    this.lijf.setTranslation({ x: p.x, y: p.y + CFG.zweefhoogte, z: p.z }, true); this.lijf.setLinvel({ x: 0, y: 0, z: 0 }, true);
    Object.assign(this, { grond: null, opGrond: false, luchtT: 0, sprongT: 9, springBuf: 0, rolBuf: 0, gesprongen: false, dashT: 0, dashWacht: 0, naT: 0, luchtDash: true, rolT: 0, laag: false, zweeft: false, superT: 0,
      zwem: null, sleur: null, sleurNa: 9, stuw: null, sprongDoel: null, rolMin: 0, hoogte_: CFG.zweefhoogte, gepakt: null, haak: null, rond: null, nadraai: null, gooide: null, muurY: null, dashAf: 0, uitloopT: 0, naDashT: 9, luchtS: 0, kijk: { x: 0, z: 1 }, hoek: 0, dubbel: true, saltoT: 0, achterT: 0, klim: null, mantel: null, wankelT: 0, omverT: 0, wens3: null, klimWacht: 0, duwT: 0, kijkSlot: 0, bank: 0, trek: 0, wens: null, G: 1, val: 0, dashRicht: { x: 0, z: 1 } });
    this.naDubbel = false; this.zetLaag(false);
    Object.assign(this, { dash: null, front: { x: 0, z: 1 }, frontT: 0, rol: null, rolKant: 1, duik: null, hurk: false, sprong: 'stand', been: 1, boog: null, vastP: null, luchtTop: 99, aanloop: null, zijT: 0, uitT: 0, landRem: 0, hadInp: false, startW: 0, keerW: 0, vl: null, klok: 0, trap: null, trapY: null, balk: null, rand: null, struikelT: 0, bonk: 0, vang: null, vangT: 9, trapS: null, naRolT: 0, wiebelW: 0, duwtje: null, knalK: null });
  }
  pos() { return this.lijf.translation(); } snel() { const v = this.lijf.linvel(), m = this.mee; return m && !this.meeIn ? { x: v.x - m.x, y: v.y - m.y, z: v.z - m.z } : v; } /* mee = de vaart van de trein of auto onder hem (stadrit.js): zijn eigen snelheid telt vanaf het dak */ zetSnel(v) { const m = this.mee; this.lijf.setLinvel(m && !this.meeIn ? { x: v.x + m.x, y: v.y + m.y, z: v.z + m.z } : v, true); }
  zetLaag(aan) {                                     // rollen: de capsule krimpt tot een bol van 0,6 m
    this.laag = aan; this.vorm.setHalfHeight(aan ? 0.02 : CFG.cilinder); this.vorm.setTranslationWrtParent({ x: 0, y: aan ? -0.30 : 0, z: 0 });
  }
  hoofdVrij() { const p = this.pos(); return !this.world.castShape({ x: p.x, y: p.y - 0.3, z: p.z }, Q0, { x: 0, y: 1, z: 0 }, new this.R.Ball(0.24), 0, 0.72, true, undefined, undefined, undefined, this.lijf); }
  voelGrond(p) {
    const start = { x: p.x, y: p.y + (this.laag ? -0.2 : 0), z: p.z }, basis = p.y - start.y;
    const h = this.world.castShape(start, Q0, OMLAAG, this.tast, 0, CFG.zweefhoogte + CFG.plakafstand + 0.1, true, undefined, undefined, undefined, this.lijf, this.telt);
    if (!h) return null;
    const toi = h.time_of_impact ?? h.timeOfImpact, punt = h.witness1; let n = h.normal1;
    /* raakt hij een rand, voel dan een centimeter naar binnen: precies op de rand is het de ene stap de bovenkant en de volgende de zijkant, en dan stuitert hij */ const r = this.world.castRayAndGetNormal(new this.R.Ray({ x: punt.x - n.x * 0.012, y: punt.y + 0.15, z: punt.z - n.z * 0.012 }, OMLAAG), 0.4, true, undefined, undefined, undefined, this.lijf, this.telt);
    if (r && r.normal.y > 0.2) n = r.normal;
    if (n.y < Math.cos(CFG.maxHelling * Math.PI / 180)) return null;
    const lijf = h.collider.parent(), dyn = lijf && lijf.isDynamic() ? lijf : null;
    return { afst: basis + toi + 0.2, n, punt, schuin: h.collider.doorkijk === 'dun' && n.y < .95 /* een brandtrap */, lijf: dyn, v: dyn ? dyn.velocityAtPoint(punt) : { x: 0, y: 0, z: 0 } };
  }
  /* zijn vaart ten opzichte van drijvend afval waar hij op staat (vlot.js). Overal anders gewoon zijn vaart */
  snelOp() { const s = this.snel(), q = this.opGrond && this.grond?.vlot ? this.grond.v : null; return q ? { x: s.x - q.x, y: s.y - q.y, z: s.z - q.z } : s; }
  duw(v) { if (this.grond?.lijf) this.grond.lijf.applyImpulseAtPoint(V.mul(v, -CFG.massa), this.grond.punt, true); } // actie = -reactie

  stap(dt, i) {
    if (this.wereld.spin?.aan) i = this.wereld.spin.invoer(i); i = this.smakInvoer(this.blokInvoer(this.aanvalInvoer(this.zitInvoer(this.levenInvoer(i, dt), dt)), dt), dt); this.stapWapen(dt, i); i = this.bomInvoer(i, dt); const c = CFG, p = this.pos(), v0 = this.snel(); let v = { ...v0 };
    this.wens3 = null; this.wankelT -= dt; this.omverT -= dt; if (this.omverT > 0) { if (this.omverT < c.omverDuur - 0.35 && (i.spring1 || i.rol1 || i.dash1)) this.omverT = 0; else i = { x: 0, z: 0 }; } // omver: na een derde seconde mag je zelf opspringen
    if (this.gepakt) return this.stapGepakt(dt, p, i); if (this.spoelT > 0 && !this.zwem) { /* de vloedgolf neemt hem mee: een vaste boog tot in het water */ this.spoelT -= dt; this.opGrond = false; this.grond = null; this.luchtT = .2; this.sprongT += dt; this.klok++; this.lijf.setLinvel({ x: this.spoelV.x, y: this.lijf.linvel().y - c.g * dt, z: this.spoelV.z }, true); return; } if (this.sprongDoel && (this.sprongDoel.t -= dt) < 0) this.sprongDoel = null; if (this.sleur && !this.sleurAf(dt, i, p)) return this.stapSleur(dt, i, p); this.sleurNa += dt; if (this.zwem) return this.stapZwem(dt, i, p);
    if (this.mantel) { this.slag = null; return this.stapMantel(dt, p); }
    this.mik = false; this.saltoT -= dt; this.klimWacht -= dt; this.kijkSlot -= dt; this.sprongT += dt; this.dashWacht -= dt; this.springBuf -= dt; this.rolBuf -= dt; this.naT -= dt; this.superT -= dt; this.uitT -= dt; this.landRem -= dt; this.uitloopT -= dt; this.naDashT = this.dashT > 0 ? 0 : (this.naDashT ?? 9) + dt; if (this.dashAf > 0) { this.dashAf -= dt; if (this.opGrond && this.rolT <= 0 && this.naDashT > 0.35 && !this.trapS?.op) this.dashAf = 0; else if (!this.opGrond || this.trapS?.op) this.dashOm = true; } this.startW -= dt; this.keerW -= dt; this.klok++;
    if (i.spring1) this.springBuf = c.buffer; if (i.rol1) this.rolBuf = 0.2;
    this.houdtSpring = !!i.spring; let mag = Math.min(1, Math.hypot(i.x, i.z)), inp = mag > 0.05 ? { x: i.x / Math.hypot(i.x, i.z), z: i.z / Math.hypot(i.x, i.z) } : null;
    this.stapSprint(i, mag, dt); if (this.sprintAan && inp && mag > .15 && !this.trap && !this.balk) mag = 1; /* in de sprint bepaalt de stick alleen nog de richting */ this.tikLos(dt); if (this.klim) { this.slag = null; this.stapSteek(dt, p, v0); this.boog = this.duik = this.vl = null; return this.stapKlim(dt, i, p, inp); } this.stapNadraai(dt); if (this.nadraai && inp) this.nadraai = null;
    const inp0 = inp, mag0 = mag; { const h = this.haak; if (h?.st === 'sling' && (h.rust ? this.rond?.aan || Math.abs(this.rond?.som || 0) > 1.8 || Math.abs(this.rond?.w || 0) > 3.4 && this.rond.stil < .1 || h.stickT < .16 && Math.hypot(v.x, v.z) < .8 : h.werp || h.op || !(h.duwT > .8))) inp = null; else if (h?.st === 'vast' && h.soort === 'krat') inp = null; else if (h?.st === 'vast' && h.soort === 'punt' && h.loop > 0 && this.opGrond) { const a = this.anker(), x = a.x - p.x, z = a.z - p.z, l = Math.hypot(x, z); if (l > 1) { inp = { x: x / l, z: z / l }; mag = 1; } } else if (h?.st === 'vast' && h.soort !== 'punt') inp = null; if (this.prikVast() || this.kwakVast()) inp = null; }
    { const f = this.front, k = this.kijk; if (f.x * k.x + f.z * k.z > 0.7 || (this.frontT += dt) > c.frontTijd) { this.front = { ...k }; this.frontT = 0; } } // waar zijn romp heen stond: een snelle tik opzij plus Dash is dus een dash opzij

    if (this.vl) v = this.stapVloei(v, dt); this.struikelT -= dt; this.vangT += dt;
    this.tastTrap(p, v, inp); // trap, balk of rand onder of voor hem
    this.stapGang(p, v, inp, mag, dt, this.opGrond && this.rolT <= 0 && this.dashT <= 0 && !this.klim && !this.vastP && this.omverT <= 0 && this.wankelT <= 0 && !this.hurk && this.sprongT > 0.12 && !(this.haak && this.haak.st !== 'vlucht' && this.haak.st !== 'mis') && !(this.vang && !this.vang.neer) && !this.grond?.lijf);
    // --- grond ---
    let g = this.voelGrond(p); const vast = this.haak?.st === 'vast'; if (!this.trap) { this.gangY = null; this.gangAf = 0; } if (this.trap && !g?.lijf) { const t = this.gangHoogte(p, this.trapHoogte(p) || (g && (this.gang || this.gangAf) ? { y: p.y - g.afst, n: { x: 0, y: 1, z: 0 } } : null), dt); if (t) g = { afst: p.y - t.y, n: { x: 0, y: 1, z: 0 }, punt: { x: p.x, y: t.y, z: p.z }, lijf: null, v: { x: 0, y: 0, z: 0 }, helling: t.n, vorm: t.vorm }; } // op een trap loopt zijn lichaam over de lijn door de treden, de voeten kiezen de treden
    if (this.sprongT < 0.12 || (g && !this.opGrond && v.y - g.v.y > 1) || (g && g.afst > c.zweefhoogte + (this.opGrond ? c.plakafstand : 0.03)) || (vast && this.haak.soort !== 'krat' && this.haak.soort !== 'punt' && this.haak.hop) || this.aanvalLos() || this.klapLos()) g = null;
    const was = this.opGrond, gr0 = this.grond; this.grond = g; this.opGrond = !!g; this.naRolT -= dt; this.wiebelW -= dt;
    if (g) { if (!was) { this.val = Math.max(0, g.v.y - v.y); this.saltoT = 0; if (this.val > 7) this.stoot(p, null, (this.val - 5) * c.landStoot); if (this.naT > 0) this.naT = 0; if (this.klap) this.ev.push({ t: 'land', kracht: 6, hoogte: this.klap.hoog, soort: 'klap', s: 0 }); else v = this.land(p, v, inp, g); this.zweeft = false; } this.luchtT = 0; this.gesprongen = false; this.luchtDash = this.dubbel = true; this.muurY = null; this.steekWil = false; }
    else { this.luchtT += dt; /* met de vaart van een dash van een trap of helling af zonder te springen: dan neemt hij de vaart omhoog niet mee, anders vliegt hij boven aan de trap door */ if (was && (this.dashAf > 0 || gr0?.schuin /* boven aan een brandtrap ook gewoon rennend: anders landt hij op de leuning, en daar kwam hij niet meer af */) && !this.gesprongen && this.sprongT > .12 && v.y > 1.6 && !vast && !this.aanval && !this.klap && !this.klim) v.y = 1.6; }
    this.stapSliding(dt, i, p, v, inp, Math.min(1, Math.hypot(i.x, i.z)));

    // --- haak: afvuren, vliegen, loslaten ---
    if (i.haak1) { const h = this.haak; if (!h || h.st === 'mis') this.schiet(i.doel, p); else if (h.st === 'sling') this.slingKnop(i); else this.los(); }
    if (i.haak0 && this.haak && this.haak.st !== 'mis' && !this.haak.werp) { if (this.haak.st === 'sling') this.slingKnop(i); else this.los(); } // knop losgelaten: gooien of laten gaan
    let krat = this.haak?.soort === 'krat' && this.haak.st !== 'vlucht';
    if (this.haak?.st === 'vlucht' || this.haak?.st === 'mis') this.vlieg(dt, p);
    if (this.haak?.st === 'vast' && !krat && (!this.opGrond || this.haak.soort !== 'punt') && (this.springBuf > 0 || this.rolBuf > 0)) {
      if (this.springBuf > 0) { if (this.haak.voet) { const d = this.haak.voet.d; v = { x: -d.x * c.afzet, y: sprongSnelheid(1.9, dt), z: -d.z * c.afzet }; this.kijk = { x: -d.x, z: -d.z }; this.gesprongen = true; this.sprong = 'afzet'; this.sprongT = 0; this.ev.push({ t: 'afzet' }); } else v = V.add(v, { x: 0, y: c.losSprong, z: 0 }); this.ev.push({ t: 'losSprong' }); }
      this.springBuf = this.rolBuf = 0; this.los(); this.luchtDash = this.dubbel = true;
    } else if ((this.haak?.st === 'vast' || krat) && i.rol1) { this.los(); this.rolBuf = 0; } else if (krat && this.haak.tw && this.haak.st === 'sling' && i.spring1) this.los(); // een zwaar ding laat hij meteen los
    if (this.gooide && (this.gooide.t += dt) > 6) this.gooide = null;

    // --- dash ---
    if (i.dash1 && this.dashWacht <= 0 && (this.opGrond || this.luchtDash)) {
      if (this.haak) this.los();
      const d = inp || this.kijk, f = this.front, hoek = Math.abs(Math.atan2(f.z * d.x - f.x * d.z, f.x * d.x + f.z * d.z)) * 180 / Math.PI, lucht = !this.opGrond, soort = !inp || hoek < 50 ? 'voor' : hoek > 130 ? 'terug' : 'zij';
      if (lucht) this.luchtDash = false; this.boog = this.duik = this.vastP = this.vl = null; if (this.laag && this.hoofdVrij()) this.stopRol();
      if (lucht && soort === 'terug') { this.kijk = { ...f }; v = this.flip(v, d, dt); g = null; }
      else {
        const s0 = v.x * d.x + v.z * d.z, sneller = soort === 'voor' && !lucht && this.sprintAan && !!inp && !this.trapS?.op && !this.balk && s0 > c.renSnelheid * .9; if (sneller) { this.vaartN = Math.min(3, this.vaartN + 1); this.ev.push({ t: 'vaart', n: this.vaartN }); } const s = (sneller ? c.sprintDash[this.vaartN - 1] : Math.max(soort === 'terug' ? c.dashTerug : c.dashSnelheid, s0 + (soort === 'terug' ? 0 : c.dashExtra))) * (1 + c.woede.dash * (this.woede || 0)) * (1 - .5 * (this.stroop || 0)) /* in kleverig web kom je maar half zo ver */, ob = c.dashOpbouw * Math.max(1, Math.hypot(d.x * s - v.x, d.z * s - v.z) / 17), T = c.dashDuur + ob / 2 * (1 - klem(s0 / s, -1, 1));
        this.dash = { t: 0, T, ob, d: { ...d }, s, soort, lucht, kant: Math.sign(f.z * d.x - f.x * d.z) || 1, van: { x: v.x, z: v.z }, y0: v.y, u: 0 }; this.dashT = T; this.dashAf = 3; this.dashOm = false; this.dashWacht = c.dashPauze; this.dashRicht = { ...d }; this.stoot(p, { x: -d.x, y: 0, z: -d.z }, c.dashStoot); this.zweeft = false;
        this.kijk = soort === 'voor' ? { ...d } : { ...f }; if (soort !== 'voor') this.kijkSlot = T + 0.1; this.zijT = this.achterT = 0; this.ev.push({ t: lucht ? 'luchtdash' : 'dash', soort, kant: this.dash.kant });
      }
    }
    let dasht = this.dashT > 0;
    if (dasht) {                                     // snelheid vloeiend opbouwen: per stap een beetje erbij, nooit een sprong
      const q = this.dash; q.t += dt; const u = klem(q.t / q.ob, 0, 1), w = u * u * (3 - 2 * u), du = w - q.u; q.u = w; const ex = (q.d.x * q.s - q.van.x) * du, ez = (q.d.z * q.s - q.van.z) * du; v = { x: v.x + ex, y: q.lucht ? v.y + (klem(q.y0, 0, 2) - q.y0) * du : v.y, z: v.z + ez }; if (this.opGrond) this.duw({ x: ex * 0.3, y: 0, z: ez * 0.3 });
      this.dashT -= dt; if (this.dashT <= 0) { this.naT = c.naDash; this.vang = { soort: q.soort, d: { ...q.d }, kant: q.kant, f: { ...this.front }, t: 0 }; }
    }

    if (this.vang) this.stapVang(v, inp, dt);
    this.stapBlik(i, inp, v, dt);

    // --- rol ---
    const naDash = this.dash?.soort === 'voor' && this.dashAf > 0 && this.naDashT < 0.3, inLucht = naDash && !this.opGrond && !this.duik && !vast && !this.haak && Math.hypot(v.x, v.z) > 6 && this.straalNeer(p.x, p.y, p.z, 7) !== null; if (naDash && i.rol1) this.rolBuf = Math.max(this.rolBuf, 0.25);
    if (this.rolBuf > 0 && (this.opGrond || inLucht) && this.rolT <= 0 && (!dasht || this.dash.t > 0.05)) {
      const s = Math.hypot(v.x, v.z), na = this.dash && (dasht || this.naT > 0 || naDash) ? this.dash.soort : null, T = this.trap, omlaag = inLucht || naDash && !dasht && this.dashOm || !!(T && this.trapS && v.x * T.d.x + v.z * T.d.z < 0 && this.trapS.S > T.r[0].s); let d = inp || (s > 1 ? { x: v.x / s, z: v.z / s } : this.kijk); const f = this.front, h = Math.abs(Math.atan2(f.z * d.x - f.x * d.z, f.x * d.x + f.z * d.z)) * 180 / Math.PI;
      this.rolBuf = 0; if (na && na !== 'voor') d = this.dash.d; const soort = na === 'voor' ? 'duik' : na || (h > 130 ? 'terug' : h > 60 && s < 4 ? 'zij' : 'voor');
      if (soort === 'duik') {  const n = klem(omlaag ? Math.max(s, this.dash.s) : s, c.duikSnelheid, omlaag ? 19 : 14), vy = inLucht ? Math.max(v.y, v.y * 0.4 + 1.2) : sprongSnelheid(c.duikHoogte, dt); if (!inLucht) this.duw({ x: 0, y: vy, z: 0 }); this.vloei(v, d.x * n, d.z * n); v = { x: v.x, y: vy, z: v.z }; this.kijk = { ...d }; this.duik = { d: { ...d } }; this.dashT = 0; dasht = false; this.zetLaag(true); this.gesprongen = true; this.kort = false; this.sprongT = 0; this.luchtT = c.coyote; this.opGrond = false; this.grond = g = null; this.ev.push({ t: 'duik' }); }
      else { this.dashT = 0; dasht = false; v = this.startRol(soort, d, v); }
    }
    const trapRol = this.dashAf > 0 && !!this.trapS?.op && Math.hypot(v.x, v.z) > 6;
    if (this.rolT > 0) {
      const r = this.rol; if (r.soort === 'trap') this.stapTuimel(v, p, inp, dt); else if (r.door > 0) { const n = Math.floor(r.door / 0.5); r.door += dt; if (Math.floor(r.door / 0.5) > n) { if (this.hoofdVrij() && !trapRol) r.door = 0; else if (!trapRol && Math.hypot(v.x, v.z) < 3.2) { this.rolT = r.door = 0; this.hurk = true; this.ev.push({ t: 'hurk' }); } } }
      else { const f0 = this.rolT / r.T; this.rolT -= dt; if (f0 > 0.3 && this.rolT / r.T <= 0.3 && (trapRol || !this.hoofdVrij()) && (r.soort === 'voor' || r.soort === 'duik' || r.soort === 'val')) { r.door = dt; this.ev.push({ t: 'rolDoor' }); } else if (inp && this.opGrond && this.rolT > 0 && this.rolT / r.T < (r.soort === 'terug' ? 0.24 : 0.17) && (r.soort === 'terug' || r.soort === 'zij') && inp.x * r.d.x + inp.z * r.d.z < 0.35 && this.hoofdVrij()) { this.stopRol(); this.startW = 0.45; this.kijkSlot = 0; this.ev.push({ t: 'afzetrol', soort: r.soort, kant: r.kant }); } else if (this.rolT <= 0) { if (this.hoofdVrij()) this.stopRol(); else { this.rolT = 0; this.hurk = true; this.ev.push({ t: 'hurk' }); } } }
    } // te laag om op te staan: doorrollen, of gehurkt verder
    if (this.hurk && this.hoofdVrij()) { this.hurk = false; this.zetLaag(false); }

    // --- springen: precies de snelheid die de gewenste hoogte haalt ---
    const kanSpring = this.opGrond || (this.luchtT < c.coyote && !this.gesprongen);
    if (this.springBuf > 0 && kanSpring && (this.haak?.st !== 'vast' || this.opGrond)) { // aan het touw op de grond: afzetten en gaan slingeren
      const vrij = !this.laag || this.hoofdVrij(), sup = this.rolT > 0 && vrij && this.rol?.soort !== 'val' && this.rol?.soort !== 'trap', gy = g ? Math.max(0, g.v.y) : 0;
      if (dasht && this.dash.soort === 'terug') { this.kijk = { x: -this.dash.d.x, z: -this.dash.d.z }; this.dashT = 0; dasht = false; v = this.flip(v, this.dash.d, dt); this.springBuf = 0; g = null; } // dash naar achteren plus Spring: salto
      else if (vrij) {
        const k = sup ? { soort: 'super', h: c.superHoogte } : this.kiesSprong(p, v, inp, dasht), nv = { x: v.x, y: (k.vy ?? sprongSnelheid(k.h, dt)) + gy, z: v.z }; this.vl = null; if (k.v && !k.boog) this.vloei(v, k.d.x * k.v, k.d.z * k.v, 0.12);
        this.duw(V.sub(nv, v)); v = nv; this.sprong = k.soort; this.boog = k.boog || null; this.luchtTop = k.top || 99; this.vastP = null; this.springBuf = 0; this.gesprongen = true; this.sprongT = 0; this.kort = false; this.superT = sup ? 9 : 0; this.opGrond = false; this.grond = g = null; this.luchtT = c.coyote; if (k.d && k.soort !== 'stand') this.kijk = { ...k.d };
        if (this.rolT > 0 || this.laag) this.stopRol(); this.dashT = 0; dasht = false; this.been = -this.been; if (sup) this.stoot(p, null, c.superStoot); this.ev.push({ t: sup ? 'super' : 'sprong', soort: k.soort, been: this.been, T: k.boog?.T, wand: k.wand });
      }
    } else if (i.spring1 && !this.opGrond && this.luchtT > c.coyote && !vast && !this.bijnaGrond(p, v) && !(this.bijnaMuur(p, v, inp0) && (this.springBuf = 0.24))) {
      if (this.dubbel) {
        v.y = sprongSnelheid(c.dubbelHoogte, dt); this.dubbel = false; this.boog = null; this.luchtTop = 99; if (this.duik) { this.duik = null; if (this.hoofdVrij()) this.zetLaag(false); } this.sprong = 'dubbel'; this.springBuf = 0; this.gesprongen = true; this.sprongT = 0; this.kort = false; this.superT = this.saltoT = 0; this.naDubbel = true;
        if (inp && Math.hypot(v.x, v.z) < 9.6) this.vloei(v, v.x + (inp.x * this.renTop() - v.x) * 0.6, v.z + (inp.z * this.renTop() - v.z) * 0.6); this.stoot(p, { x: 0, y: -1, z: 0 }, c.dubbelStoot); this.ev.push({ t: 'dubbel' });
      } else if (!this.haak) this.zweeft = true;
    }
    if (this.naDubbel && !i.spring) this.naDubbel = false; if (this.naDubbel && v.y < 0 && !this.opGrond && !this.haak) { this.zweeft = true; this.naDubbel = false; } // Spring blijven vasthouden gaat over in zweven
    if (this.zweeft && (!i.spring || this.opGrond || (this.haak && this.haak.st !== 'vlucht') || dasht)) this.zweeft = false;
    if (this.gesprongen && !i.spring && this.superT <= 0 && this.saltoT <= 0 && !this.boog && !this.duik && !this.haak) this.kort = true;

    krat = krat && !!this.haak;                      // kan net gegooid of losgelaten zijn
    // --- krachten ---
    this.bank = 0; const w = this.wens; this.wens = null; let muur = null;
    if (w && !dasht) { const dx = w.x - v0.x, dz = w.z - v0.z, l = Math.hypot(dx, dz); if (l > 0.04) muur = { x: dx / l, z: dz / l }; if (this.vaartN && Math.hypot(w.x, w.z) - Math.hypot(v0.x, v0.z) > 2.5) this.vaartN = 0; } // iets hield ons tegen: daar duwen we met begrensde kracht
    if (g) {
      const vlak = d => 1 / Math.hypot(1, (g.n.x * d.x + g.n.z * d.z) / g.n.y), s = Math.hypot(v.x - g.v.x, v.z - g.v.z); let rx = v.x - g.v.x, rz = v.z - g.v.z; const ox = rx, oz = rz;
      if (this.vastP) {                                    // precisielanding: stilzetten op de rand
        const q = this.vastP; q.t -= dt; const ex = q.x - p.x, ez = q.z - p.z, ax = klem(400 * ex - 40 * rx, -110, 110), az = klem(400 * ez - 40 * rz, -110, 110); rx += ax * dt; rz += az * dt; if (q.t <= 0 || (inp && (!q.inp || inp.x * q.inp.x + inp.z * q.inp.z < 0.8)) || dasht) this.vastP = null; if (!inp) q.inp = null; if (!inp && this.vastP) q.t = Math.max(q.t, 0.02);
      } else if (this.rolT > 0) {                          // rollen: weinig wrijving, de helling versnelt of remt
        const hn = g.helling || g.n; rx += c.g * hn.x * hn.y * dt; rz += c.g * hn.z * hn.y * dt; const s2 = Math.hypot(rx, rz), d = this.rol.soort !== 'trap' && inp || { x: rx / (s2 || 1), z: rz / (s2 || 1) }, doel = Math.max(0, s2 - (trapRol ? 0 : this.dashAf > 0 ? c.rolWrijving * .45 : c.rolWrijving) * dt);
        [rx, rz] = naar(rx, rz, d.x * doel, d.z * doel, c.rolSturing * dt); if (this.rol.soort !== 'terug' && this.rol.soort !== 'zij' && s2 > 2) this.kijk = { x: rx / Math.hypot(rx, rz), z: rz / Math.hypot(rx, rz) };
      } else if (this.sliding && !dasht) [rx, rz] = this.slidingV(rx, rz, dt); else if (this.slidingHoud && !dasht) { /* de stick gaat even door het midden: nog niet remmen */ } else if (!dasht) {
        this.mik = i.mik !== undefined && !krat && !this.vang && this.wankelT <= 0 && this.omverT <= 0; if (this.mik) { const y = Math.atan2(this.kijk.x, this.kijk.z); let d = (i.mik - y) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const n = y + klem(d, -11 * dt, 11 * dt); this.kijk = { x: Math.sin(n), z: Math.cos(n) }; this.front = { ...this.kijk }; this.frontT = 0; this.kijkSlot = Math.max(this.kijkSlot, dt * 2); } // mikken: borst en voeten naar het richtpunt, opzij en achteruit stappen
        const k = this.kijk; if (inp && i.achter && !krat && this.kijkSlot <= 0 && (this.achterT > 0 || (inp.x * k.x + inp.z * k.z < -0.6 && s < 4))) { if (this.achterT <= 0) this.achterT = c.achteruitDuur; this.achterT -= dt; if (this.achterT <= 0) this.achterT = -0.001; } else this.achterT = 0;
        { // zachtjes opzij: zijwaarts lopen, na een seconde draait hij gewoon mee. Tegen een muur blijft hij schuifelen
          const zij = inp && !krat && !this.mik && mag <= 0.62 && s < 2.8 && Math.abs(inp.x * k.x + inp.z * k.z) < 0.6; if (zij && this.achterT <= 0) { if (this.zijT === 0) this.zijT = c.zijDuur; if (this.zijT > 0) { this.zijT -= dt; if (this.zijT <= 0) this.zijT = this.muurStraal(p, 0, k, 0.8) ? 0.2 : -1; } } else if (!zij) this.zijT = 0; }
        this.voelLopen(inp, mag, v, g, s);
        const los = g.lijf && this.wereld.van?.(g.lijf), gr = los ? this.wereld.grip(los) * c.g * c.grip : 1e9;   // op een los voorwerp zet je je niet harder af dan de wrijving toelaat
        const rem = this.struikelT > 0 ? 0.62 : this.mik ? (this.blok ? BLOK.snel : c.mikSnel) / c.renSnelheid * Math.min(1, 0.5 / Math.max(mag, 0.1) + 0.5) : this.hurk ? c.hurkSnelheid / c.renSnelheid : this.achterT > 0 ? c.achteruit / c.renSnelheid : this.zijT > 0 ? c.zijwaarts / c.renSnelheid / Math.max(mag, 0.3) : krat ? (this.haak.tw ? 0.62 / (1 + this.haak.m / 150) : this.haak.rust ? 0.92 - this.haak.m * 0.006 : 0.86) : 1;
        if (inp) { const top = Math.min((rem === 1 ? this.renTop() : c.renSnelheid) * rem * mag * vlak(inp) + (this.stuw ? this.stuwTop(inp) * mag : 0), this.steunTop(inp, mag)), doel = s > top ? Math.max(top, s - (this.struikelT > 0 ? c.struikelRem : this.uitloopT > 0 ? 10 : this.dashAf > 0 && this.trapS?.op ? 11 : c.glijwrijving) * dt) : top, vooruit = s > 0.1 ? (rx * inp.x + rz * inp.z) / s : 1, a = this.vang ? c.vangRem : vooruit > 0.8 && s < top && s > 3.4 ? Math.min(c.versnelling, c.aanzet * (top - s) + 5) : c.versnelling; const sl_ = this.wankelT > 0 ? 0.2 : this.landRem > 0 ? 0.3 : 1; if (vooruit > 0.8 && s > 3.4 && !this.vang) { const u = Math.atan2(rz * inp.x - rx * inp.z, rx * inp.x + rz * inp.z), m = Math.min((c.bochtKracht + (c.sprintBocht - c.bochtKracht) * (this.sprintK || 0)) * sl_, gr) / s * dt, d = Math.max(-m, Math.min(m, u * (1 - Math.exp(-c.bochtVolg * dt)))), k = Math.cos(d), q = Math.sin(d), s1 = s < doel ? Math.min(doel, s + Math.min(a * sl_, gr) * dt) : Math.max(doel, s - Math.min(a * sl_, gr) * dt); [rx, rz] = [(rx * k + rz * q) * s1 / s, (rz * k - rx * q) * s1 / s]; } /* de bocht kost geen snelheid: richting en vaart apart */ else [rx, rz] = naar(rx, rz, inp.x * doel, inp.z * doel, Math.min(a * sl_, gr) * dt); }
        else [rx, rz] = naar(rx, rz, (this.slagZet ?? (this.nadraai ? this.nadraaiV() : null))?.x || 0, (this.slagZet ?? (this.nadraai ? this.nadraaiV() : null))?.z || 0, Math.min(this.smak && this.omverT > 0 ? (this.smak.plat ? SMAK.rem : 0) : this.omverT > 0 ? 12 : this.wankelT > 0 || this.naRolT > 0 ? 9 : this.struikelT > 0 ? c.struikelRem : Math.max(this.vang ? this.vang.neer ? c.vangRem * 0.75 : c.vangRem : s > this.renTop() + .1 ? c.glijwrijving : c.remmen, this.randRem(p, rx, rz, s)), gr) * dt);
      }
      if (this.balk && this.rolT <= 0 && !this.vastP) [rx, rz] = this.opBalk(p, rx, rz, inp, dt, dasht); else if (this.rand && (!inp || this.sliding) && !dasht && s < 3 && this.rolT <= 0 && !this.vastP) [rx, rz] = this.opRand(rx, rz, s, dt);
      if (muur) { const in_ = (rx - ox) * muur.x + (rz - oz) * muur.z, te = in_ - c.duwKracht / c.massa * dt; if (te > 0) { rx -= muur.x * te; rz -= muur.z * te; } }
      const a = { x: rx - ox, y: 0, z: rz - oz }; this.duw(a); v.x = rx + g.v.x; v.z = rz + g.v.z;
      const snel_ = Math.hypot(rx, rz), na_ = this.dashAf > 0, hn = !(na_ && snel_ > 9) && g.vorm || g.helling || g.n, steil = -(hn.x * rx + hn.z * rz) / hn.y, top_ = Math.max(1.3 * snel_, 4.5), vyVlak = (na_ && g.vorm ? klem(steil, -top_, top_) : steil) + g.v.y, /* zo hard als na een dash past zijn lijf niet meer in de treden: dan gaf een steile trede hem 35 m/s omhoog, en vloog hij 22 m de lucht in */ fout = c.zweefhoogte - g.afst; let ay = c.veer * fout - c.demping * (v.y - vyVlak);
      if (vast && !krat && this.haak && this.haak.soort !== 'punt' && this.trek > c.massa * c.g * 0.6) ay = Math.max(0, ay);
      const vy = v.y + ay * dt; this.duw({ x: 0, y: vy - v.y + c.g * dt, z: 0 }); v.y = vy; this.G = 1;
    } else {
      if (this.zweeft) { v = this.zweef(v, inp, dt); this.uitT = 1.2; }
      else {
        if (!dasht) { v.y -= c.g * (this.kort && v.y > 0 && this.gesprongen && !this.haak ? c.kortEspring : 1) * dt; }
        if (this.boog) { const q = this.boog, yr = p.y - q.y, w = v.y * v.y + 2 * c.g * yr; if ((i.spring1 && this.sprongT > 0.03) || (inp && q.inp && inp.x * q.d.x + inp.z * q.d.z < 0.2) || w < 0 || this.haak) this.boog = null; else { const T = (v.y + Math.sqrt(w)) / c.g; if (T > 0.03) [v.x, v.z] = naar(v.x, v.z, (q.x - p.x) / T, (q.z - p.z) / T, 95 * dt); } }
        else if (inp && !dasht && !this.duik) { const vastNu = this.haak?.st === 'vast' && !krat, a = c.luchtsturing, cur = v.x * inp.x + v.z * inp.z;
          if (!vastNu) { const e = klem(Math.min(this.renTop() * mag, this.luchtTop) - cur, 0, a * dt); v.x += inp.x * e; v.z += inp.z * e; const zx = v.x - inp.x * (v.x * inp.x + v.z * inp.z), zz = v.z - inp.z * (v.x * inp.x + v.z * inp.z), zl = Math.hypot(zx, zz), r = Math.min(zl, a * 0.5 * dt); if (zl > 1e-4) { v.x -= zx / zl * r; v.z -= zz / zl * r; } } }
        if (this.balk && !dasht && !vast && !this.boog && v.y < 1) [v.x, v.z] = this.opBalk(p, v.x, v.z, inp, dt * 0.35, false);
        if (this.naT > 0 && !vast && !this.duik) { const s = Math.hypot(v.x, v.z), n = Math.max(Math.min(s, this.renTop() + 2), s - c.naDashRem * dt); if (s > 0.01) { v.x *= n / s; v.z *= n / s; } }
        const s = V.len(v), k = Math.max(0, 1 - c.luchtweerstand * s * dt); v = V.mul(v, k);
      }
    }
    // --- touw ---
    this.trek = 0; if (this.prik?.over || this.kwakHoudt()) this.rond = null; else if (this.haak?.st === 'vast' && !this.aanval) v = this.touw(dt, p, v, inp, mag, i); else if (this.haak?.st === 'sling') v = this.sling(dt, p, v, i, inp0, mag0); else if (this.rond) this.rond = null;
    if (this.aanval) v = this.stapAanval(dt, i, p, v); else if (this.klap) v = this.stapKlap(dt, i, p, v, inp0); else if (this.prik) v = this.stapPrik(dt, i, p, v, inp0); else if (this.kwak) v = this.stapKwak(dt, p, v, inp0); else if (this.grond?.lijf && !this.haak && !this.steek) v = this.popAf(v, dt); else if (this.steek && !this.klim) v = this.stapSteek(dt, p, v); v = this.stapSlag(dt, i, p, v, inp0); if (this.schuif) v = this.blokSchuif(v, dt);

    this.wens = { x: v.x, z: v.z }; this.wens3 = v; this.lijf.setLinvel(v, true);
    const s = Math.hypot(v.x, v.z), kr = this.saltoT > 0 || this.achterT > 0 || this.zijT > 0 || this.vastP || this.boog || this.duik || this.kijkSlot > 0 || (krat && this.haak && !this.haak.rust) || (this.haak?.st === 'vast' && this.haak.soort !== 'krat') || this.nadraai || this.afKijk && !inp ? null : inp && !dasht && this.rolT <= 0 && !this.zweeft && this.haak?.st !== 'vast' ? inp : s > 1.5 && !this.opGrond ? { x: v.x / s, z: v.z / s } : null; if (kr) this.kijk = { x: kr.x, z: kr.z }; if (kr && kr === inp && this.vaartN && this.opGrond && s > 13.5) { const x = v.x / s * .6 + inp.x * .4, z = v.z / s * .6 + inp.z * .4, l = Math.hypot(x, z); if (l > .3) this.kijk = { x: x / l, z: z / l }; } /* zo hard rent hij niet meer schuin weg: hij kijkt mee met de bocht */
    if (this.haak?.st === 'vast' && this.haak.soort === 'punt' && !this.opGrond) { if (s > 2) { const k = this.kijk, u = { x: v.x / s, z: v.z / s }, m = u.x * k.x + u.z * k.z; if (m > -0.15) { const w = 1 - Math.exp(-7 * dt), x = k.x + (u.x - k.x) * w, z = k.z + (u.z - k.z) * w, l = Math.hypot(x, z) || 1; this.kijk = { x: x / l, z: z / l }; } } } else if (this.haak?.st === 'vast' && (this.haak.lijf || !this.opGrond)) { const a = this.anker(), x = a.x - p.x, z = a.z - p.z, l = Math.hypot(x, z); if (l > 0.5) this.kijk = { x: x / l, z: z / l }; }
    if (!this.haak || this.haak.st === 'vlucht' || this.haak.st === 'mis' || krat && this.haak.rust && !this.opGrond) this.zoekKlim(dt, i, p, v, inp, dasht); this.muurHand = this.opGrond && inp && !this.haak && !dasht && this.rolT <= 0 && Math.hypot(this.snel().x, this.snel().z) < 1.2 ? this.muurStraal(p, 0.25, inp, 0.62) : null; if (this.muurHand?.dun) this.muurHand = null; /* een leuning of een paal is geen muur */ // loopt hij tegen een muur, dan stopt hij met zijn hand ertegen
    if (p.y < -25) { this.los(); this.reset(); this.ev.push({ t: 'terug' }); }
  }
  // een nieuwe snelheid nooit in een klap: het verschil komt er vloeiend bij over T seconden
  vloei(v, x, z, T = 0.09) { T = Math.max(T, Math.hypot(x - v.x, z - v.z) * 0.0062); this.vl = { x: x - v.x, z: z - v.z, t: 0, T, u: 0 }; return v; }
  stapVloei(v, dt) { const q = this.vl; q.t += dt; const u = Math.min(1, q.t / q.T), w = u * u * (3 - 2 * u), d = w - q.u; q.u = w; if (u >= 1) this.vl = null; return { x: v.x + q.x * d, y: v.y, z: v.z + q.z * d }; }
  stopRol() { if (this.rolT > -1 && Math.hypot(this.snel().x, this.snel().z) > 8.5) this.uitloopT = 1.4; this.rolT = 0; this.hurk = false; if (this.laag) this.zetLaag(false); }
  startRol(soort, d, v) {                            // vijf rollen: voor, duik (na een dash), val (na een hoge val), terug en zij
    const c = CFG, s = Math.hypot(v.x, v.z), n = { voor: Math.max(c.rolSnelheid, s), duik: Math.max(c.rolSnelheid, s), val: klem(s, c.rolVal, 12), terug: klem(s, c.rolTerug, 11), zij: klem(s, c.rolZij, 11) }[soort], T = Math.max(this.rolMin || 0, soort === 'val' ? c.rolValDuur : soort === 'terug' ? c.rolTerugDuur : c.rolDuur), f = this.front; this.rolMin = 0;
    this.rolKant = soort === 'zij' ? Math.sign(f.z * d.x - f.x * d.z) || 1 : -this.rolKant; this.rol = { soort, T, kant: this.rolKant, d: { ...d } }; this.rolT = T; this.kijk = soort === 'terug' ? { x: -d.x, z: -d.z } : soort === 'zij' ? { ...f } : { ...d }; if (soort === 'terug' || soort === 'zij') this.kijkSlot = T + 0.05;
    this.zijT = this.achterT = 0; this.vastP = null; this.zetLaag(true); this.ev.push({ t: 'rol', soort, kant: this.rolKant }); return this.vloei(v, d.x * n, d.z * n);
  }
  // Landen: de valhoogte volgt uit de klap zelf (h = v^2 / 2g), dus boosters en touw tellen vanzelf mee
  land(p, v, inp, g) {
    const c = CFG, h = this.val * this.val / (2 * c.g), s = Math.hypot(v.x - g.v.x, v.z - g.v.z), voor = s > 0.5 ? (v.x * this.kijk.x + v.z * this.kijk.z) / s : 1, uit = (this.zweeft || this.uitT > 0) && s > 6 && h < c.valRol, b = this.boog, d = this.duik; this.boog = this.duik = null; this.uitT = 0; this.luchtTop = 99;
    if (this.trapS?.op && this.omverT <= 0 && !this.laag && this.dashAf <= 0) { this.teHard(v, p, this.val); if (this.rolT > 0) { this.ev.push({ t: 'land', kracht: Math.min(this.val, 6), hoogte: h, soort: 'licht', s }); return v; } }
    let soort = d ? 'duik' : b?.soort === 'precisie' ? 'precisie' : uit ? 'uitloop' : h < c.valHalf ? 'licht' : h < c.valDiep ? 'half' : h < c.valRol ? 'diep' : s > 4 && !this.haak ? 'rol' : 'zwaar'; if (this.omverT > 0) soort = 'omver';
    this.ev.push({ t: 'land', kracht: this.val, hoogte: h, soort, s }); if (soort === 'precisie') { this.vastP = { x: b.mx, z: b.mz, t: c.precisieTijd, inp: inp ? { ...inp } : null }; return v; }
    if (d) { this.rolBuf = 0; return this.startRol('duik', d.d, v); } if (soort === 'rol') { this.rolBuf = 0; return this.startRol(voor < -0.3 ? 'terug' : 'val', { x: v.x / s, z: v.z / s }, v); } if (soort === 'zwaar') this.landRem = 0.3;
    if (this.sprong === 'loop' && this.houdtSpring && soort !== 'omver') this.springBuf = 0.05; return v;      // Spring vast: meteen de volgende looppassprong
  }
  // het lichaam heeft eigen bewegingen voor starten, remmen, omkeren en scherp draaien: hier merken we wanneer dat is
  voelLopen(inp, mag, v, g, s) {
    const rx = v.x - g.v.x, rz = v.z - g.v.z; if (inp) { const cos = s > 0.5 ? (rx * inp.x + rz * inp.z) / s : 1, kant = Math.sign(rz * inp.x - rx * inp.z) || 1;
      if (s < 1.2 && mag > 0.62 && this.startW <= 0 && this.achterT <= 0) { this.startW = 0.45; this.ev.push({ t: 'start' }); } else if (s > 4 && this.keerW <= 0 && cos < 0.55 && !this.vang) { this.keerW = 0.3; this.startW = 0.3; this.ev.push({ t: cos < -0.5 ? 'keer' : 'draai', kant }); } this.hadInp = true; }
    else if (this.hadInp) { this.hadInp = false; if (s > 4 && !this.vang && !this.trapS?.op) this.ev.push({ t: 'rem' }); }
    if (inp && s > 4 && !this.haak) { if (this.klok % 4 === 0) this.aanloop = this.zoekAanloop(this.pos(), { x: rx / s, z: rz / s }, s); } else this.aanloop = null;
  }
  // ---------------- steun: trappen, balken en randen ----------------
  // vlakke straal tegen iets steils: afstand en richting van de wand
  hor(x, y, z, d, l, los = false) { const h = this.world.castRayAndGetNormal(new this.R.Ray({ x, y, z }, { x: d.x, y: 0, z: d.z }), l, true, undefined, undefined, undefined, this.lijf, los ? undefined : k => !k.parent()?.isDynamic()); if (!h || h.timeOfImpact < 1e-4 || Math.abs(h.normal.y) > 0.3) return null; const n = Math.hypot(h.normal.x, h.normal.z); return { d: h.timeOfImpact, x: x + d.x * h.timeOfImpact, z: z + d.z * h.timeOfImpact, n: { x: h.normal.x / n, z: h.normal.z / n } }; }
  // vanaf een gevonden rand alle treden omhoog en omlaag aflopen. r = randen van laag naar hoog: s = plek langs d, y = hoogte erachter
  bouwTrap(d, s, y, p) {
    const e = { x: d.z, z: -d.x }, w = p.x * e.x + p.z * e.z, X = (q, h) => ({ x: d.x * q + e.x * w, y: h, z: d.z * q + e.z * w }), neer = (q, h, l) => { const o = X(q, h), t = this.straalNeer(o.x, o.y, o.z, l); return t === null || t < 1e-4 ? null : h - t; }, r = [{ s, y }], ok = h => h > 0.06 && h < 0.36;
    for (let i = 0; i < 80; i++) { const a = r.at(-1), o = X(a.s + 0.01, a.y + 0.03), h = this.hor(o.x, o.y, o.z, d, 2.2); if (!h || h.n.x * d.x + h.n.z * d.z > -0.98) break; const q = a.s + 0.01 + h.d, y1 = neer(q + 0.02, a.y + 0.6, 0.7); if (y1 === null || !ok(y1 - a.y)) break; r.push({ s: q, y: y1 }); }
    let y0 = neer(r[0].s - 0.02, r[0].y + 0.05, 0.6); if (y0 === null || !ok(r[0].y - y0)) return null;
    for (let i = 0; i < 80; i++) { const a = r[0]; let l = 0.85, o = X(a.s - l, y0 - 0.04), h = this.hor(o.x, o.y, o.z, d, l - 0.01); if (!h) { l = 2.25; o = X(a.s - l, y0 - 0.04); h = this.hor(o.x, o.y, o.z, d, l - 0.01); } if (!h || h.n.x * d.x + h.n.z * d.z > -0.98) break; const q = a.s - l + h.d, y1 = neer(q - 0.02, y0 + 0.05, 0.6); if (y1 === null || !ok(y0 - y1)) break; r.unshift({ s: q, y: y0 }); y0 = y1; }
    const n = r.length; if (n < 2) return null; return { d: { ...d }, r, y0, n, t: (r[n - 1].s - r[0].s) / (n - 1), h: (r[n - 1].y - y0) / n };
  }
  zoekTrap(p, y, m, s) {
    for (const a of [m, { x: -m.x, z: -m.z }, { x: m.z, z: -m.x }, { x: -m.z, z: m.x }]) {
      const h = this.hor(p.x, y + 0.045, p.z, a, a === m ? 1 + Math.min(2.4, (s || 0) * 0.34) : 1); if (h) { const d = { x: -h.n.x, z: -h.n.z }, t = this.straalNeer(h.x + d.x * 0.02, y + 0.6, h.z + d.z * 0.02, 0.6); if (t !== null && t > 0.2 && t < 0.55) { const T = this.bouwTrap(d, h.x * d.x + h.z * d.z, y + 0.6 - t, p); if (T) return T; } }
      for (const q of a === m && s > 3.4 ? [0.35, 0.8, 1.25, 1.7, 2.3, 2.9, 3.5] : [0.35, 0.8, 1.25, 1.7]) { const x = p.x + a.x * q, z = p.z + a.z * q, t = this.straalNeer(x, y + 0.05, z, 1.2); if (t !== null && t < 0.1) continue; if (t === null || t < 1e-4) break; const b = this.hor(x, y - 0.04, z, { x: -a.x, z: -a.z }, q + 0.3); if (!b) break; const d = { x: -b.n.x, z: -b.n.z }, T = this.bouwTrap(d, b.x * d.x + b.z * d.z, y, p); if (T) return T; break; }
    } return null;
  }
  // waar op de trap is hij? S = plek langs de trap, i = trede (-1 = ervoor), op = tussen de eerste en laatste rand
  trapStand(p) { const T = this.trap, S = p.x * T.d.x + p.z * T.d.z, r = T.r; let i = -1; while (i + 1 < T.n && S >= r[i + 1].s) i++; return { S, i, y: i < 0 ? T.y0 : r[i].y, op: S > r[0].s - 0.05 && S < r[T.n - 1].s + 0.02 }; }
  // zijn lichaam loopt over de lijn door het midden van de treden
  trapHoogte(p) {
    const T = this.trap, r = T.r, n = T.n, S = p.x * T.d.x + p.z * T.d.z, W = i => Math.min(i > 0 && i < n ? r[i].s - r[i - 1].s : T.t, 0.5) / 2; if (S <= r[0].s - W(0) || S >= r[n - 1].s + W(n)) return null;
    let i = 0; while (i < n - 1 && S > (i < n - 1 ? (r[i].s + r[i + 1].s) / 2 : 1e9)) i++; const lo = i ? r[i - 1].y : T.y0, hi = r[i].y, a = S < r[i].s ? W(i) : W(i + 1), u = klem((S - r[i].s) / (2 * a), -0.5, 0.5), k = Math.abs(u) < 0.5 ? (hi - lo) / (2 * a) : 0, l = Math.hypot(1, k); return { y: (lo + hi) / 2 + (hi - lo) * u, n: { x: -k * T.d.x / l, y: 1 / l, z: -k * T.d.z / l } }; // diepe treden zijn vlak, alleen rond de rand gaat het omhoog
  }
  tastTrap(p, v, inp) {
    const k = this.klok, op = this.opGrond, T = this.trap; if (T) { const q = this.trapStand(p); if (q.S < T.r[0].s - 3.9 || q.S > T.r[T.n - 1].s + 3.9) this.trap = null; else if (k % 6 === 0) { const t = this.straalNeer(p.x, p.y, p.z, 4); if (t === null || p.y - t < q.y - T.h * 1.2 - 0.03) this.trap = null; } }
    this.trapS = this.trap ? this.trapStand(p) : null; if (this.haak?.st === 'vast' && !op) { this.balk = this.rand = null; return; }
    if (k % 4 === 0 && !this.trap && (op || v.y < 1)) { const y = op && this.grond ? p.y - this.grond.afst : (t => t === null ? null : p.y - t)(this.straalNeer(p.x, p.y, p.z, 3.5)), s = Math.hypot(v.x, v.z); if (y !== null && !(op && this.grond.lijf)) { this.trap = this.zoekTrap(p, y, s > 1 ? { x: v.x / s, z: v.z / s } : inp || this.kijk, s); this.trapS = this.trap ? this.trapStand(p) : null; } }
    if (this.trapS?.op) this.balk = this.rand = null; else if (k % 4 === 2) this.tastBalk(p, op, v);
  }
  // smalle steun: rondom voelen waar de grond ophoudt, en van buitenaf meten hoe de zijkant staat
  tastBalk(p, op, v) {
    this.rand = null; const oud = this.balk; this.balk = null; let y; if (op && this.grond) y = p.y - this.grond.afst; else { if (v.y > 1) return; const t = this.straalNeer(p.x, p.y, p.z, 2.6); if (t === null) return; y = p.y - t; }
    const a0 = Math.atan2(this.kijk.x, this.kijk.z), H = []; for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, d = { x: Math.sin(a), z: Math.cos(a) }, x = p.x + d.x * 0.42, z = p.z + d.z * 0.42, t = this.straalNeer(x, y + 0.12, z, 0.42); if (t !== null) continue; const h = this.hor(x, y - 0.045, z, { x: -d.x, z: -d.z }, 0.7, true); if (!h) continue; const af = h.n.x * (h.x - p.x) + h.n.z * (h.z - p.z); if (!H.some(q => q.n.x * h.n.x + q.n.z * h.n.z > 0.97)) H.push({ n: h.n, af }); }
    for (let i = 0; i < H.length; i++) for (let j = 0; j < i; j++) { const a = H[i], b = H[j]; if (a.n.x * b.n.x + a.n.z * b.n.z > -0.97) continue; const br = a.af + b.af; if (br > CFG.balkBreed || br < 0.04) continue; let as = { x: a.n.z, z: -a.n.x }; const ref = oud ? oud.as : this.kijk; if (as.x * ref.x + as.z * ref.z < 0) as = { x: -as.x, z: -as.z }; const e = (a.af - b.af) / 2; this.balk = { as, n: a.n, b: br, y, c: { x: p.x + a.n.x * e, z: p.z + a.n.z * e } }; return; }
    if (H.length) { H.sort((a, b) => a.af - b.af); this.rand = { n: H[0].n, af: H[0].af, y }; }
  }
  // naar het midden van de balk sturen, behalve als de stick duidelijk opzij wijst
  opBalk(p, rx, rz, inp, dt, dasht) {
    const q = this.balk, n = q.n; if (inp && Math.abs(inp.x * q.as.x + inp.z * q.as.z) < 0.6 || dasht && Math.abs(this.dash.d.x * q.as.x + this.dash.d.z * q.as.z) < 0.8) return [rx, rz];
    const e = (q.c.x - p.x) * n.x + (q.c.z - p.z) * n.z, lat = rx * n.x + rz * n.z, d = klem(klem(e * 10, -1.8, 1.8) - lat, -(dasht ? 160 : 60) * dt, (dasht ? 160 : 60) * dt); return [rx + n.x * d, rz + n.z * d];
  }
  // stil op een rand: hij vangt zich op met zijn tenen eroverheen
  opRand(rx, rz, s, dt) { const q = this.rand; if (q.af > 0.13 || q.af < (this.wiebelW > 0 ? -0.09 : -0.045)) return [rx, rz]; if (s > 0.7 && this.wiebelW <= 0) { this.wiebelW = 1.2; this.ev.push({ t: 'wiebel', n: { ...q.n }, s }); } const uit = rx * q.n.x + rz * q.n.z, d = klem(klem((q.af - 0.12) * 9, -1.2, 0) - uit, -70 * dt, 70 * dt); return d < 0 ? [rx + q.n.x * d, rz + q.n.z * d] : [rx, rz]; }
  // stick los en er komt een rand aan: precies hard genoeg remmen om ervoor te staan
  randRem(p, rx, rz, s) { if (s < 4.2 || this.trap && this.trapS?.op) return 0; /* rustig lopend mag hij tot zijn tenen over de rand: zie opRand */ const y = p.y - this.grond.afst, l = s * s / (2 * CFG.remmen) + 0.45, d = { x: rx / s, z: rz / s }; for (let q = 0.1; q < l; q += 0.15) { const t = this.straalNeer(p.x + d.x * q, y + 0.3, p.z + d.z * q, 0.9); if (t === null) return s < 9.7 || this.vang ? Math.min(CFG.randRem, s * s / (2 * Math.max(0.03, q - 0.17))) : 0; } return 0; }
  // sprint: een klik zet hem aan, en hoe ver de stick geduwd is maakt dan niet meer uit. Hij gaat uit bij nog een klik, een losse stick, mikken, klimmen, hurken of iets aan het touw. Op trap en balk telt hij niet mee
  stapSprint(i, mag, dt) {
    const h = this.haak, ding = h && h.st !== 'vlucht' && h.st !== 'mis' && h.soort === 'krat'; if (i.sprint1) { this.sprintAan = !this.sprintAan; this.sprintUit = -.5; if (this.sprintAan) { this.sprintT = 0; this.ev.push({ t: 'sprint' }); } } this.sprintT = (this.sprintT ?? 9) + dt;
    if (this.sprintAan) { this.sprintUit = mag < .15 ? (this.sprintUit || 0) + dt : this.sprintUit < 0 && this.sprintT < .5 ? this.sprintUit + dt : 0; if (this.sprintUit > .25 || i.mik !== undefined || this.klim || this.hurk || ding || this.omverT > 0) this.sprintAan = false; }
    if (!this.sprintAan || this.rolT > 0 || this.trapS?.op || this.balk) this.vaartN = 0; /* de extra vaart van een dash houdt hij zolang hij doorrent */ const doel = this.sprintAan && !this.trap && !this.balk ? 1 : 0; this.sprintK = klem((this.sprintK || 0) + klem(doel - (this.sprintK || 0), -dt / .3, dt / .22), 0, 1);
  }
  renTop() { const r = CFG.renSnelheid * (1 + CFG.woede.ren * (this.woede || 0)); return r + (CFG.sprintVaart[this.vaartN || 0] - r) * (this.sprintK || 0); }
  // hoe hard kan hij hier? trap op en af, balk
  steunTop(inp, mag) {
    const c = CFG, vol = klem((mag - 0.5) / 0.4, 0, 1), m = (a, b) => a + (b - a) * vol; if (this.trap && this.trapS) return this.steunTopTrap(inp, mag); this.trapV = 99;
    if (this.balk && Math.abs(inp.x * this.balk.as.x + inp.z * this.balk.as.z) > 0.6) { const v = c.balkTraag + (c.balkSnel - c.balkTraag) * klem((this.balk.b - 0.10) / 0.30, 0, 1); return m(v * 0.42, v); } return 99;
  }
  // van de trap rollen doet hij alleen na een echte harde klap (meer dan 4 m vallen), of als hij heel hard scheef neerkomt
  teHard(v, p, klap = 0) {
    if (this.dashAf > 0) return; const c = CFG, T = this.trap, af = -(v.x * T.d.x + v.z * T.d.z); if (klap > c.tuimelVal && af > 1.2 && T.n > 2 && this.trapS.i > 0) { const s = Math.hypot(v.x, v.z), d = { x: v.x / s, z: v.z / s }; this.vang = this.vl = this.boog = null; this.zijT = this.achterT = this.dashT = this.naT = this.struikelT = 0; this.rolKant = -this.rolKant; this.rol = { soort: 'trap', T: c.rolDuur, kant: this.rolKant, d, door: 0.0001, i: this.trapS.i, n: 0, t: 0 }; this.rolT = c.rolDuur * 0.3; this.zetLaag(true); this.kijk = { ...d }; this.kijkSlot = 0; if (s > 7) this.vloei(v, d.x * 7, d.z * 7, 0.12); this.ev.push({ t: 'tuimel', kant: this.rolKant, s }); }
    else if (klap > c.struikelVal && af > 1.2 && this.struikelT < -0.5 && this.trapS.i > 0) { this.struikelT = c.struikelDuur; this.vang = null; this.ev.push({ t: 'struikel', s: af }); }
  }
  // van de trap rollen: elke trede een klap die vaart kost. De helling doet de rest. Stick naar je toe = eerder opvangen
  stapTuimel(v, p, inp, dt) {
    const c = CFG, r = this.rol, s = Math.hypot(v.x, v.z), q = this.trapS; r.t += dt; if (q && q.i !== r.i) { r.i = q.i; r.n++; v.x *= 1 - c.tuimelKlap; v.z *= 1 - c.tuimelKlap; if (this.opGrond) v.y += 0.7; this.ev.push({ t: 'tree', s }); }
    const tegen = inp && s > 0.1 && (inp.x * v.x + inp.z * v.z) / s < -0.3; if (tegen) { r.tegen = true; const n = Math.max(0, s - c.tuimelRem * dt) / Math.max(s, 1e-3); v.x *= n; v.z *= n; }
    const n0 = Math.floor(r.door / 0.5); r.door += dt * klem(s / 2.64, 0.9, 2.6) * 0.5; const rond = Math.floor(r.door / 0.5) > n0, uit = !q?.op || (r.tegen && s < 3.6) || s < 1.4;
    if (rond && uit && r.t > 0.2 && this.hoofdVrij()) { const nog = !!q?.op; r.soort = 'voor'; r.door = 0; this.rolT = r.T * 0.3; this.naRolT = nog ? 0 : 0.9; if (nog) this.struikelT = c.struikelDuur; this.ev.push({ t: 'opvang', nog }); }
  }
  // Spring op de trap is een extra grote steensprong: drie of vier treden (diepe treden minder, korte treden op volle vaart vijf of zes, anders valt hij stil in de lucht), omhoog en omlaag, precies op een trede
  trapSprong(p, s, d) {
    const T = this.trap, q = this.trapS; if (!T || !q || s < 0.5) return null; const c0 = d.x * T.d.x + d.z * T.d.z, dir = c0 < 0 ? -1 : 1, co = Math.abs(c0); if (co < 0.6) return null; const S = dir * q.S, j0 = this.jBij(T, dir, S), g = CFG.g, y = this.qTrede(T, dir, j0).y; if (j0 >= T.n || S < this.qTrede(T, dir, 0).e - 1.1) return null; let b = null;
    const v = Math.max(s, 2.2), nw = klem(s * 0.42 / T.t, klem(1.5 / T.t, 1, 3), 6); for (let j = j0 + 1; j <= Math.min(T.n, j0 + Math.max(4, Math.round(nw))); j++) {
      const z = this.zone(T, dir, j, co), dy = z.y - y; if (dy > 1.35) break; for (const v1 of [v * 0.85, v, Math.min(7.8, v * 1.15 + 0.3)]) for (const h of [0.2, 0.35, 0.5, 0.7, 0.95]) { const top = Math.max(h, dy + 0.3), t = (Math.sqrt(2 * g * top) + Math.sqrt(2 * g * (top - dy))) / g, x = klem(v1 * t, (z.lo - S) / co, (z.hi - S) / co), n = x / t; if (x < 0.55 || n > Math.max(s + 1.1, 3.4)) continue; const k = Math.abs(j - j0 - nw) * 0.5 + Math.abs(n - s) * 0.45 + Math.max(0, dy < 0 ? top - 0.4 : dy + 0.35 - top) * 0.8 + (dy < 0 && j < j0 + 3 && T.t < 0.6 ? 0.8 : 0); if (!b || k < b.k) b = { k, j, x, t, n, top, y: z.y }; } }
    if (!b) return null; return { soort: 'ver', vy: Math.sqrt(2 * g * b.top) + g / 240, d, v: b.n, boog: { soort: 'trap', x: p.x + d.x * b.x, z: p.z + d.z * b.x, y: b.y + CFG.zweefhoogte, d, inp: true, T: b.t, j: b.j - j0, i: this.qTrede(T, dir, b.j).i } };
  }
  // na een dash: de boosters remmen tot de voet kan staan, dan een brede opvang. Wijst de stick een andere kant op, dan zet hij met dat been meteen af
  stapVang(v, inp, dt) {
    const q = this.vang; q.t += dt; if (!this.opGrond || this.rolT > 0 || this.dashT > 0 || this.haak || this.vastP || this.wankelT > 0 || this.omverT > 0 || q.t > 0.9) { this.vang = null; return; }
    const gv = this.grond.v, s = (v.x - gv.x) * q.d.x + (v.z - gv.z) * q.d.z, mee = inp ? inp.x * q.d.x + inp.z * q.d.z : 0; if (mee > 0.5) { this.vang = null; this.kijkSlot = 0; this.startW = 0.45; this.ev.push({ t: 'dashdoor', soort: q.soort, kant: q.kant, neer: !!q.neer }); return; }
    if (!q.neer) { this.kijkSlot = Math.max(this.kijkSlot, dt * 2); if (s <= CFG.vangV) { q.neer = true; q.tn = 0; this.vangT = 0; this.ev.push({ t: 'vang', soort: q.soort, kant: q.kant, s }); } return; }
    q.tn += dt; if (inp) { this.vang = null; this.kijkSlot = 0; this.startW = 0.45; this.ev.push({ t: 'afzet2', soort: q.soort, kant: q.kant, kijk: { ...q.f } }); return; } if (q.tn > 0.42 || s < 0.1 && q.tn > 0.3) this.vang = null;
  }
  vrijeWeg(a, d, l) { const h = this.world.castRay(new this.R.Ray(a, d), l, true, undefined, undefined, undefined, this.lijf, this.telt); return h ? h.timeOfImpact : l; }
  /* is er in dit vak helemaal niets? (de cape vraagt het voor hij met tien of twintig stralen gaat zoeken) */ leeg(x0, y0, z0, x1, y1, z1) { const B = this.vak_ ??= new this.R.Cuboid(1, 1, 1), h = B.halfExtents; h.x = (x1 - x0) / 2 + .01; h.y = (y1 - y0) / 2 + .01; h.z = (z1 - z0) / 2 + .01; return !this.world.intersectionWithShape({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2 }, Q0, B, undefined, undefined, undefined, this.lijf); }
  raak(a, d, l) { const h = this.world.castRayAndGetNormal(new this.R.Ray(a, d), l, true, undefined, undefined, undefined, this.lijf); return h ? { t: h.timeOfImpact, n: h.normal } : null; }
  // blijft hij te lang over zijn schouder kijken, dan stapt hij met zijn voeten mee tot hij recht vooruit kijkt
  stapBlik(i, inp, v, dt) {
    const mag = i.blik !== undefined && this.opGrond && !inp && !this.haak && this.dashT <= 0 && this.rolT <= 0 && !this.klim && !this.vang && !this.balk && !this.hurk && this.wankelT <= 0 && this.omverT <= 0 && this.landRem <= 0 && Math.hypot(v.x, v.z) < 0.4; if (!mag) { this.blikT = 0; this.omstap = false; return; }
    const y = Math.atan2(this.kijk.x, this.kijk.z); let d = (i.blik - y) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const a = Math.abs(d); if (!this.omstap) { this.blikT = a > 1.22 ? (this.blikT || 0) + dt : 0; if (this.blikT > 0.55) { this.omstap = true; this.omKant = Math.sign(d) || 1; this.ev.push({ t: 'omstap', kant: this.omKant }); } return; }
    if (a < 0.10) { this.omstap = false; this.blikT = 0; return; } const s = a > 2.8 ? this.omKant : Math.sign(d), n = y + s * Math.min(a, Math.min(3.4, 1.0 + a * 3) * dt); this.kijk = { x: Math.sin(n), z: Math.cos(n) }; this.front = { ...this.kijk }; this.frontT = 0;
  }
  straalNeer(x, y, z, l) { const h = this.world.castRay(new this.R.Ray({ x, y, z }, OMLAAG), l, true, undefined, undefined, undefined, this.lijf, this.telt); return h ? h.timeOfImpact : null; }
  // komt er een muur, gat of laag ding aan? Dan passen zijn laatste passen zich vast aan. De knop hoeft daar niet op te wachten
  zoekAanloop(p, d, s) {
    const y = p.y - CFG.zweefhoogte, w = this.muurStraal(p, -0.275, d, s * 0.42 + 0.6); if (w) { const t = this.straalNeer(p.x + d.x * (w.d + 0.15), y + 2.6, p.z + d.z * (w.d + 0.15), 2.6); if (t !== null && 2.6 - t > CFG.borst) return { soort: 'hoog', t: Math.max(0, w.d - 0.4) / s }; }
    for (const q of [0.45, 0.75, 1.1]) { const t = this.straalNeer(p.x + d.x * s * q * 0.35, y + 1.1, p.z + d.z * s * q * 0.35, 2.2); if (t === null) return { soort: 'ver', t: q * 0.35 }; if (1.1 - t > 0.2) return { soort: 'ver', t: q * 0.35 }; } return null;
  }
  // hoogteprofiel recht vooruit, elke 10 cm: hoogte boven zijn voeten, -9 = niets binnen 2,4 m onder hem, 9 = hoger dan 3,4 m
  terrein(p, d, ver) { const y = p.y - CFG.zweefhoogte, uit = []; for (let s = 0.3; s <= ver; s += 0.1) { const t = this.straalNeer(p.x + d.x * s, y + 3.4, p.z + d.z * s, 5.8); uit.push({ s, h: t === null ? -9 : t < 1e-4 ? 9 : 3.4 - t }); } return uit; }
  kiesSprong(p, v, inp, dasht) {
    const c = CFG, s = Math.hypot(v.x, v.z), d = inp || (s > 1.5 ? { x: v.x / s, z: v.z / s } : this.kijk), stand = { soort: 'stand', h: c.sprongHoogte, d }; if (this.haak || dasht) return dasht ? { soort: 'ver', h: c.verHoogte, d } : stand;
    const g = c.g, tijd = (vy, r) => (vy + Math.sqrt(Math.max(0, vy * vy - 2 * g * r))) / g, vlucht = (h, r) => tijd(Math.sqrt(2 * g * h), r), wil = inp || s > 2;
    { const q = this.sprongDoel; this.sprongDoel = null; if (q) { const x = q.x - p.x, z = q.z - p.z, D = Math.hypot(x, z), r = { x: x / D, z: z / D }, h = klem(1.5 + D * .12, 1.8, 2.7), y = q.y ?? p.y, T = vlucht(h, y - p.y); return { soort: 'ver', vy: Math.sqrt(2 * g * h) + g / 240, d: r, v: D / T, boog: { soort: 'ver', x: q.x, z: q.z, y, d: r, inp: !!inp, T } }; } } /* bij de uitleg in de eerste buis: precies over het gat, ook als je vroeg springt. En van de golf af (sleur.js): y = hoe hoog hij dan neerkomt */
    if (!wil) return stand; const trap = this.trapSprong(p, s, d); if (trap) return trap; const T0 = this.terrein(p, d, c.kijkVer);
    // smalle rand om op te landen: rustig aan altijd, in volle vaart alleen als er links en rechts een gat is
    const smal = (T, dd) => { for (let i = 4; i < T.length - 1; i++) { if (T[i].h - T[i - 1].h < 0.3 || T[i].h > 1.7 || T[i].h < -1.6) continue; let j = i; while (j + 1 < T.length && Math.abs(T[j + 1].h - T[i].h) < 0.06) j++; if (j - i > 4 || j + 1 >= T.length || T[i].h - T[j + 1].h < 0.3) continue; const gat = T[i - 1].h < -0.8 && T[j + 1].h < -0.8; if (s < 3.6 || gat) { const m = (T[i].s + T[j].s) / 2; if (m > 0.9 && m < 5.6) return { m, h: T[i].h, d: dd }; } i = j; } return null; };
    let r = smal(T0, d); if (!r && s < 3.6) for (const a of [7, -7, 14, -14]) { const q = a * Math.PI / 180, dd = { x: d.x * Math.cos(q) + d.z * Math.sin(q), z: d.z * Math.cos(q) - d.x * Math.sin(q) }; if ((r = smal(this.terrein(p, dd, 5.8), dd))) break; }
    if (r) { const top = Math.max(0.45, r.h + 0.4) + r.m * 0.06, T = vlucht(top, r.h), m = r.m - 0.10; return { soort: 'precisie', vy: Math.sqrt(2 * g * top) + g / 240, d: r.d, v: m / T, boog: { soort: 'precisie', x: p.x + r.d.x * m, z: p.z + r.d.z * m, mx: p.x + r.d.x * r.m, mz: p.z + r.d.z * r.m, y: p.y + r.h, d: r.d, inp: !!inp, T } }; }
    let gat = null, wand = null; for (let i = 1; i < T0.length; i++) { const a = T0[i]; if (!gat && a.h < -1 && a.s < 2.8) gat = a.s; const vorig = T0[i - 1].h; if (a.h > c.borst && a.h - vorig > 0.6) { wand = a; break; } }
    if (T0[0].h > c.borst) wand = T0[0];
    if (wand && gat !== null && wand.h > 1.5 && wand.h < 3.35 && wand.s > 1.6) {    // over een gat naar een muur: katsprong, handen op de rand
      const r2 = wand.h - c.hangHoogte - c.zweefhoogte, top = Math.max(1.3, r2 + 0.45), T = vlucht(top, r2), m = wand.s - 0.05 - c.hangAfstand; return { soort: 'kat', vy: Math.sqrt(2 * g * top) + g / 240, d, v: Math.min(9.5, m / T), wand: wand.h, boog: { soort: 'kat', x: p.x + d.x * m, z: p.z + d.z * m, y: p.y + r2, d, inp: !!inp, T } }; }
    if (wand && wand.s < Math.max(1.3, s * 0.42 + 0.7)) {                            // rand boven borsthoogte: volleybalsprong, vaart wordt hoogte
      const h = Math.min(wand.h, 2.2), T = vlucht(c.hoogHoogte, h); return { soort: 'hoog', h: c.hoogHoogte, d, v: klem((wand.s + 0.5) / T, 2.4, Math.max(2.4, s * 0.75)), top: c.hoogTop, wand: wand.h }; }
    if (s > 3.4) {
      const L = []; for (let i = 1; i < T0.length; i++) { const a = T0[i]; if (a.h > 0.14 && a.h < 0.75 && a.h - T0[i - 1].h > 0.12) { let j = i, mx = a.h; while (j + 1 < T0.length && T0[j + 1].h > 0.1 && T0[j + 1].h < 0.8) { j++; mx = Math.max(mx, T0[j].h); } if (T0[j].s - a.s < 1.05) L.push({ a: a.s, b: T0[j].s, h: mx }); else break; i = j; } else if (a.h < -0.6 || a.h > 0.8) break; }
      if (L.length && L[0].a < 3 && (L.length > 1 || this.sprong === 'loop')) { const q = L[0], m = L[1] && L[1].a - q.b > 0.9 ? (q.b + L[1].a) / 2 : q.b + Math.max(0.7, q.a * 0.8), x = (q.a + q.b) / 2 / m, T = klem(Math.max(m / 8, Math.sqrt(2 * (q.h + 0.16) / (g * x * (1 - x)))), 0.3, 0.8); return { soort: 'loop', vy: g * T / 2 + g / 240, d, v: m / T, boog: { soort: 'loop', x: p.x + d.x * m, z: p.z + d.z * m, y: p.y, d, inp: !!inp, T } }; }
    }
    if (s > 2.6) { let n = Math.max(s, c.verSnelheid); if (gat !== null) { const e = T0.find(a => a.s > gat && a.h > -1 && a.h < 1.2); if (e) n = Math.max(n, Math.min(9.2, (e.s + 0.4) / vlucht(c.verHoogte, e.h))); } return { soort: 'ver', h: c.verHoogte, d, v: n }; }
    return stand;
  }
  stoot(p, richt, druk) { this.wereld.stoot?.({ x: p.x, y: p.y - 0.6, z: p.z }, richt, druk, CFG.stootBereik); }
  // hard ergens tegenaan: hoeveel vaart hij daar in een keer kwijtraakt. Gewoon rennend ergens tegenaan telt niet (knalKlap)
  knalTegen(kracht) { if (kracht < CFG.knalKlap || this.klok - (this.knalK ?? -99) < 60) return; this.knalK = this.klok; this.ev.push({ t: 'tegen', kracht }); }
  // na de botsingen: hoeveel snelheid gaf een los voorwerp ons mee? Alleen het deel dat van het voorwerp zelf kwam telt
  naStap(w) {
    const som = this.klapV ??= { x: 0, y: 0, z: 0 }; som.x *= 0.88; som.y *= 0.88; som.z *= 0.88; // een klap duurt soms een paar stappen: optellen over 0,07 s
    if (!this.wens3 || this.omverT > 0) return; const v = this.snel(), d = V.sub(v, this.wens3), l = V.len(d); if (l < 0.05) return; let u = V.mul(d, 1 / l); let klap = 0, wie = null;
    this.world.contactPairsWith(this.vorm, k => { const o = w.van(k.parent()); if (!o || o.robot || (this.haak?.lijf && this.haak.lijf.handle === o.rb.handle)) return; const vo = V.dot(o.v0, u), rel = vo - V.dot(this.wens3, u); if (rel > 0.1 && vo > 0) { const f = l * Math.min(1, vo / rel); if (f > klap) { klap = f; wie = o; } } });
    if (!wie) return this.knalTegen(-(d.x * this.wens3.x + d.z * this.wens3.z) / (Math.hypot(this.wens3.x, this.wens3.z) || 1)); som.x += u.x * klap; som.y += u.y * klap; som.z += u.z * klap; klap = V.len(som); u = V.mul(som, 1 / klap);
    const c = CFG; this.duwRicht = { x: u.x, z: u.z }; if (klap > 0.45 && klap < c.wankelKlap && this.wankelT <= 0 && this.klok - (this.duwtje || -99) > 40) { this.duwtje = this.klok; this.ev.push({ t: 'duwtje', klap }); } if (klap < c.wankelKlap || this.wankelT > c.wankelDuur * 0.6) return; const h = Math.hypot(u.x, u.z), om = klap > c.omverKlap; if (h > 0.2) this.kijk = { x: -u.x / h, z: -u.z / h };
    som.x = som.y = som.z = 0; this.los(); this.klim = this.vl = this.boog = this.duik = this.vastP = null; this.dashT = this.zijT = 0; this.zweeft = false; if (this.rolT > 0 || this.laag) this.stopRol(); this.kijkSlot = om ? c.omverDuur : c.wankelDuur * 0.8; if (om) { this.omverT = c.omverDuur; this.zetSnel({ x: v.x, y: Math.max(v.y, 2.2), z: v.z }); this.sprongT = 0; } this.wankelT = om ? 0 : c.wankelDuur; this.ev.push({ t: om ? 'omver' : 'wankel', klap, wie });
  }

  zweef(v, inp, dt) {                                // lift staat loodrecht op de luchtstroom, weerstand ertegenin: hoogte wordt snelheid en andersom
    const c = CFG, s = Math.max(0.5, V.len(v)), u = V.mul(v, 1 / s), sh = Math.hypot(v.x, v.z), h = sh > 0.5 ? { x: v.x / sh, z: v.z / sh } : { ...this.kijk };
    const max = Math.min(c.liftMax * s * s, c.liftGrens * c.g), wil = c.g + 3.5 * (-c.zweefDaling * Math.max(sh, 4) - v.y); let op = klem(wil, 0, max);
    let zij = 0; if (inp) { const kruis = h.z * inp.x - h.x * inp.z, dot = h.x * inp.x + h.z * inp.z, hoek = Math.atan2(kruis, dot); zij = klem(hoek * 14, -c.bankMax, c.bankMax) * klem(sh / 8, 0.3, 1); const rest = Math.sqrt(Math.max(0, max * max - op * op)); zij = klem(zij, -Math.max(rest, max * 0.35), Math.max(rest, max * 0.35)); }
    const boven = V.norm(V.sub({ x: 0, y: 1, z: 0 }, V.mul(u, u.y))), kop = Math.abs(u.y) > 0.97 ? V.norm({ x: h.x, y: 0, z: h.z }) : boven, rechts = { x: h.z, y: 0, z: -h.x };
    const lift = Math.hypot(op, zij), wst = c.weerstandVorm * s * s + c.weerstandLift * lift * lift / (s * s + 4);
    let n = V.add(v, kop, op * dt); n = V.add(n, rechts, zij * dt); n = V.add(n, u, -wst * dt); n = V.add(n, { x: h.x, y: 0, z: h.z }, c.stuwkracht * dt); n.y -= c.g * dt;
    this.bank = Math.atan2(zij, Math.max(4, op)); this.G = lift / c.g; return n;
  }

  flip(v, d, dt) {                                   // achterwaartse salto op de boosters: gezicht blijft van de camera af
    const c = CFG, nv = { x: v.x, y: sprongSnelheid(c.flipHoogte, dt), z: v.z }; this.vloei(v, d.x * c.flipSnelheid, d.z * c.flipSnelheid); this.duw({ x: 0, y: nv.y, z: 0 });
    this.kijk = { x: -d.x, z: -d.z }; this.saltoT = 0.75; this.sprong = 'salto'; this.dashWacht = c.flipDuur; this.sprongT = 0; this.opGrond = false; this.grond = null; this.gesprongen = true; this.kort = this.zweeft = false; this.luchtT = c.coyote; this.klimWacht = 0.4; if (this.rolT > 0) this.stopRol(); this.ev.push({ t: 'flip' }); return nv;
  }
  bijnaGrond(p, v) { return v.y < -1 && !!this.world.castRay(new this.R.Ray(p, OMLAAG), CFG.zweefhoogte + Math.min(0.5, -v.y * 0.05), true, undefined, undefined, undefined, this.lijf); }

}
Object.assign(Held.prototype, HaakRegels, KlimRegels, LadderRegels, TrapGang, SlagRegels, SteekRegels, AanvalRegels, KlapRegels, PrikRegels, KwakRegels, WapenRegels, SlidingRegels, ZitRegels, LevenHeld, BlokRegels, ZwemRegels, SleurRegels, BomRegels, { smakOver: SmakRegels.smakOver, smakInvoer: SmakRegels.smakInvoer });
