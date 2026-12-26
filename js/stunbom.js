// De stunbom: de beloning van de krokodil. Hier staan alleen de regels: pakken, rollen, gooien, afgaan, drijven en opladen. De getallen staan in STUN (robotwaarden.js), hoe het eruitziet in stunbeeld.js en zijn houding in bomhouding.js.
// De held steekt eerst zijn zwaard weg (held.wapen is zolang 'vuisten', held.bomWapen onthoudt wat hij had), en pakt de bom met rechts van zijn riem, onder zijn cape (held.bomHand). Daar hangt hij klein, voor hem wordt hij groot (krimp.js). Na de worp pakt hij vanzelf zijn zwaard weer. Kijkt hij naar de grond, dan rolt de bom (hoe = 'rol'), naar iets hogers gooit hij met een boog ('gooi') en naar de lucht recht omhoog ('hoog'). Staat zijn focus op een monster, dan gooit hij altijd recht naar dat monster.
import { CFG, V } from './fysica.js';
import { leeft } from './leven.js';
import { STUN } from './robotwaarden.js';
import { WISSEL } from './wapens.js';
import { GROEI, WEGSCHOK, bomMaat } from './krimp.js';
import { WOEST } from './woest.js';
import { WATER } from './rioolkaart.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), STIL0 = { x: 0, y: 0, z: 0 }, LOS = 0xfffffffd /* nooit tegen de held zelf */, ONDERWEG = 0xfffb0000 /* aan het touw uit het water: door de randen heen, anders blijft hij hangen */, VLIEGT = { rol: 1, gooi: 1, hoog: 1, los: 1 };

const ZIJ = .62; // op dit deel van de weg terug is hij naast zijn heup
export class StunBom {
  constructor(wereld) {
    this.w = wereld; wereld.stun = this; const vul = STUN.gewicht / (7800 * 4.18879 * STUN.straal ** 3), o = this.o = wereld.maak({ k: 'Stun bomb', vorm: 'bal', s: [STUN.straal], stof: 'metaal', vul, p: [0, -30, 0], r: [0, 0, 0] });
    o.stunbom = true; o.soort = 'klein'; o.rb.setAngularDamping(.5); wereld.los.push(o); this.verdiend = false; this.st = 'weg'; this.t = 0; this.v = { ...STIL0 }; this.p = { ...STIL0 }; this.weg();
  }
  // in de testwereld heeft hij altijd alles, in het verhaal pas na de krokodil
  get heeft() { return !this.w.riool?.aan || this.verdiend; }
  get laadT() { return this.w.riool?.aan ? this.w.riool.soort === 'woest' ? WOEST.laad : STUN.laad : STUN.oefen; }
  get vliegt() { return !!VLIEGT[this.st]; }
  zeg(deel, meer) { this.w.ev.push({ t: 'stun', deel, ...meer }); }
  groep(g) { if (this.g_ === g) return; this.g_ = g; for (let i = 0; i < this.o.rb.numColliders(); i++) this.o.rb.collider(i).setCollisionGroups(g); }
  lijfWeg() { const o = this.o; o.stuk = Infinity; o.rb.setLinvel(STIL0, true); o.rb.setAngvel(STIL0, true); o.rb.setTranslation({ x: 0, y: -30, z: 0 }, true); o.rb.setEnabled(false); }
  weg() { this.lijfWeg(); this.st = 'weg'; this.t = 0; this.kwijt = false; }
  zet(p) { const o = this.o; o.p = [p.x, p.y, p.z]; if (!(o.stuk > 0)) o.stuk = 1; this.w.zetTerug(o); o.rb.setGravityScale(1, true); o.nieuw = true; this.g_ = null; this.groep(LOS); }

  // ---------------- weg uit zijn hand ----------------
  // hoe hoog het plafond hier is, met wat ruimte
  plafond(q, max) { const h = this.w.world.castRay(new this.w.R.Ray(q, { x: 0, y: 1, z: 0 }), max, true, undefined, undefined, undefined, undefined, k => !k.parent()?.isDynamic()); return h ? h.timeOfImpact - STUN.straal - .3 : max; }
  hoogte(van, punt) { return klem(punt.y - van.y, .6, Math.max(.6, Math.min(STUN.hoog.top, this.plafond(van, STUN.hoog.top)))); }
  // met welke vaart hij weggaat, zodat de boog precies door punt gaat. Is het plafond laag, dan gooit hij vlakker
  vaart(hoe, van, punt) {
    const e = V.sub(punt, van), l = Math.hypot(e.x, e.z) || 1, g = CFG.g; if (hoe === 'hoog') { const H = this.hoogte(van, punt), vy = Math.sqrt(2 * g * H), s = Math.min(l, STUN.hoog.ver) / (vy / g); return { x: e.x / l * s, y: vy, z: e.z / l * s }; }
    let T = klem(Math.hypot(l, e.y) / 16, .35, 1.1); const top = Math.min(...[0, .35, .7].map(u => this.plafond({ x: van.x + e.x * u, y: van.y, z: van.z + e.z * u }, 7))), m = Math.sqrt(2 * g * Math.max(.12, top)); if (e.y / T + g * T / 2 > m && m * m > 2 * g * e.y) T = Math.max(.2, (m + Math.sqrt(m * m - 2 * g * e.y)) / g); return { x: e.x / T, y: e.y / T + g * T / 2, z: e.z / T };
  }
  gooi(held, W) {
    const p = held.pos(), k = held.kijk, L = STUN.hand[W.hoe], van = { x: p.x + k.x * L[2] + k.z * L[0], y: p.y - CFG.zweefhoogte + L[1], z: p.z + k.z * L[2] - k.x * L[0] }; { const d = V.sub(van, p), l = V.len(d), h = this.w.world.castRay(new this.w.R.Ray(p, V.mul(d, 1 / l)), l + STUN.straal, true, undefined, undefined, undefined, held.lijf, k => !k.parent()?.isDynamic()); if (h) { const u = Math.max(0, h.timeOfImpact - STUN.straal - .03) / l; van.x = p.x + d.x * u; van.y = p.y + d.y * u; van.z = p.z + d.z * u; } } /* nooit in een muur beginnen */
    this.zet(van); this.st = W.hoe; this.t = 0; this.lijf = W.lijf || null; this.mis = 0; this.top = false; this.van = { ...van }; const naar = this.doelVan(W), e = V.sub(naar, van), l = Math.hypot(e.x, e.z) || 1; let v;
    if (W.hoe === 'rol') { this.d = { x: e.x / l, z: e.z / l }; this.doel = { ...W.punt }; this.ver = Math.min(l, STUN.rol.ver); v = { x: this.d.x * STUN.rol.snel, y: -1, z: this.d.z * STUN.rol.snel }; }
    else { v = this.vaart(W.hoe, van, naar); const o = W.hoe === 'gooi' && W.lijf && this.w.van(W.lijf); if (o && leeft(o)) { const a = o.rb.linvel(), T = l / (Math.hypot(v.x, v.z) || 1), k = o.robot?.S.slik ? .95 : .8; v = this.vaart('gooi', van, { x: naar.x + a.x * T * k, y: Math.max(naar.y, this.w.riool?.aan && o.robot?.S.slik ? WATER.y : -99), z: naar.z + a.z * T * k }); } } /* een monster dat loopt: hij gooit een stukje voor hem uit */
    this.o.rb.setLinvel(v, true); this.o.rb.setAngvel(W.hoe === 'rol' ? { x: this.d.z * STUN.rol.snel / STUN.straal, y: 0, z: -this.d.x * STUN.rol.snel / STUN.straal } : { x: 7, y: 2, z: 3 }, true); this.v = v; held.bomLaad = this.laadT; this.zeg('los', { hoe: W.hoe, pos: { ...van } });
  }
  // hij laat de bom los omdat zijn handen iets anders moeten doen: die schiet uit zijn hand terug naar zijn riem, en krimpt onderweg
  achter(held) { if (this.st !== 'weg') return; this.maat0 = bomMaat(held).k; const p = held.pos(), k = held.kijk; this.af_ = { x: p.x - k.z * .27 + k.x * .27, y: p.y - CFG.zweefhoogte + 1.06, z: p.z + k.x * .27 + k.z * .27 }; this.kort = true; this.st = 'terug'; this.t = STUN.terug * .4; }
  doelVan(W) { const o = W.lijf && this.w.van(W.lijf); return o && leeft(o) ? { ...o.rb.translation() } : W.punt; }

  // ---------------- een stap, voor de natuurkunde ----------------
  stap(held, dt) {
    const o = this.o; this.t += dt; if (this.st === 'weg') { if (o.stuk !== Infinity) this.lijfWeg(); return; } if (!held) return;
    if (this.st === 'terug') { /* eerst naar de zijkant van zijn heup, dan van opzij onder zijn cape door naar zijn riem */
      const u = klem(this.t / STUN.terug, 0, 1), v = this.kort ? klem((u - .4) / .6, 0, 1) : u, p = held.pos(), k = held.kijk, bij = (r, h, n) => ({ x: p.x - k.z * r + k.x * n, y: p.y + h, z: p.z + k.x * r + k.z * n }), S = bij(.42, .02, .08), a = bij(.085, -.055, -.150), mix = (q, e, f) => ({ x: q.x + (e.x - q.x) * f, y: q.y + (e.y - q.y) * f, z: q.z + (e.z - q.z) * f });
      if (v < ZIJ) { const w = v / ZIJ, f = .85 * w * w * (3 - 2 * w) + .15 * w; this.p = mix(this.af_, S, f); this.p.y += Math.sin(w * Math.PI) * (this.kort ? .04 : .7); } else { const w = (v - ZIJ) / (1 - ZIJ), b = bij(.32, -.03, -.17); this.p = mix(mix(S, b, w), mix(b, a, w), w); } if (u >= 1) { this.st = 'weg'; this.zeg('riem', { pos: { ...a } }); } return;
    }
    if (o.stuk > 0) { this.weg(); return; } const q = o.rb.translation(), v = o.rb.linvel(), h = held.haak, vast = !!h && h.lijf?.handle === o.rb.handle && (h.st === 'vast' || h.st === 'sling'); this.p = { x: q.x, y: q.y, z: q.z };
    if (vast) { // de haak raakt hem: in de lucht of rollend gaat hij meteen af. Alleen uit het water kun je hem ophalen
      if (this.st !== 'vast') { if (this.st !== 'drijft') { held.los(); this.af('haak'); return; } this.st = 'vast'; this.t = 0; this.bij = false; o.rb.setGravityScale(1, true); } this.bij ||= V.len(V.sub(q, held.pos())) < 1.9; this.g_ = null; this.groep(this.bij ? LOS : ONDERWEG); if (this.bij && V.len(v) > 3 && this.raakt()) { held.los(); this.af('raak'); } return;
    }
    if (this.st === 'vast') { this.st = 'los'; this.t = 0; this.v = v; this.g_ = null; this.groep(LOS); return; }
    /* de krokodil opnieuw spelen: dan raakt hij hem wel. In het water ligt hij als een mijn te wachten */ if (this.t > .04 && this.st !== 'zinkt' && this.bijKroko(q, this.st === 'drijft' ? WOEST.raak.drijf : WOEST.raak.vlieg)) { this.af(this.st === 'drijft' ? 'mijn' : 'raak'); return; }
    if (this.st === 'drijft' || this.st === 'zinkt') { this.water(q, v, dt); return; }
    const w = this.w.riool?.aan ? this.w.riool.waterBij(q) : null; if (w && q.y < w.y - .02) { this.wat = w; this.st = 'drijft'; this.t = 0; this.v = v; o.rb.setGravityScale(0, true); this.zeg('plons', { pos: { x: q.x, y: w.y, z: q.z } }); this.water(q, v, dt); return; }
    if (q.y < -25 || this.t > 9) { this.af('tijd'); return; }
    if (this.dichtbij(q)) { this.af('raak'); return; }
    if (this.st === 'rol') { this.rol(q, v, dt); return; }
    const g = o.rb.gravityScale(), dv = V.len(V.sub(v, { x: this.v.x, y: this.v.y - CFG.g * g * dt, z: this.v.z })); if (this.t > .05 && dv > 1.5) { this.af('raak'); return; } this.v = v; if (this.st === 'hoog') { const hang = Math.abs(v.y) < STUN.hoog.traag; if (hang && !this.top) { this.top = true; this.zeg('top', { pos: { ...this.p } }); } o.rb.setGravityScale(hang ? 2 * STUN.hoog.traag / STUN.hoog.hang / CFG.g : 1, true); }
  }
  // rollen: hij houdt vaart naar het doel, de vloer en de zwaartekracht doen de rest. Tegen iets hards, of op zijn plek: af. Van een rand af: dan valt hij, en gaat hij beneden af
  rol(q, v, dt) {
    const o = this.o, R = STUN.rol, d = this.d, b = this.lijf && this.w.van(this.lijf); if (b && leeft(b)) { const a = b.rb.translation(), n = Math.atan2(d.x, d.z), e = klem(kort(Math.atan2(a.x - q.x, a.z - q.z) - n), -R.draai * dt, R.draai * dt); if (Math.hypot(a.x - q.x, a.z - q.z) > .8) { d.x = Math.sin(n + e); d.z = Math.cos(n + e); } this.ver = Math.min(R.ver, Math.hypot(a.x - this.van.x, a.z - this.van.z) + 1); }
    const weg = Math.hypot(q.x - this.van.x, q.z - this.van.z), s = R.snel - (R.snel - R.traag) * klem(weg / Math.max(1, this.ver), 0, 1), voor = v.x * d.x + v.z * d.z; if (v.y < -3.2 && this.t > .2) { this.st = 'gooi'; this.v = v; return; } this.mis = this.t > .05 && voor < this.s_ * .55 ? this.mis + 1 : 0; if (this.mis > 1) { this.af('raak'); return; } if (weg >= this.ver - .06 && v.y > -2.2) { this.af('plek'); return; }
    this.s_ = s; o.rb.setLinvel({ x: d.x * s, y: v.y, z: d.z * s }, true); o.rb.setAngvel({ x: d.z * s / STUN.straal, y: 0, z: -d.x * s / STUN.straal }, true);
  }
  // in het water: vijf tellen drijven, en dan zinkt hij. Hij gaat daar niet af
  water(q, v, dt) {
    const o = this.o, w = this.wat, zink = this.st === 'zinkt'; if (!zink && this.t > STUN.drijf) { this.st = 'zinkt'; this.t = 0; this.zeg('zinkt', { pos: { x: q.x, y: w.y, z: q.z } }); } if (zink && this.t > STUN.zink) { this.weg(); this.kwijt = true; return; }
    const a = w.stroom?.(q.x, q.z), f = Math.exp(-3 * dt), y = w.y + .03 + .04 * Math.sin(this.t * 2.6); o.rb.setLinvel({ x: v.x * f + (a?.x || 0) * (1 - f), y: zink ? -.9 : klem((y - q.y) * 7, -4, 3), z: v.z * f + (a?.z || 0) * (1 - f) }, true); o.rb.setAngvel({ x: .4, y: .6, z: .1 }, true);
  }
  // zit de krokodil hier zo dichtbij?
  bijKroko(q, ver) { const R = this.w.vijanden; if (!R?.aan || !this.w.riool?.aan || this.w.riool.soort === 'verhaal' || this.w.riool.fase !== 'baas') return null; return R.lijst.find(o => o.robot.S.slik && o.robot.S.stunbaar(o, R) && q.y < o.rb.translation().y + 5 && o.robot.S.lijfAf(o, q) < ver) || null; }
  raakt() { let ja = false; const c = this.o.col, W = this.w.world; W.contactPairsWith(c, k => { if (!ja) W.contactPair(c, k, m => { if (m.numContacts() > 0) ja = true; }); }); return ja; }
  // vlak bij een monster gaat hij af: hij hoeft het niet precies te raken
  dichtbij(q) { return this.t < .04 ? null : this.nabij(q); }
  nabij(q) { const R = this.w.vijanden; if (!R?.aan) return null; return R.lijst.find(b => { if (!leeft(b) || b.robot.st === 'wacht') return false; if (b.robot.S.slik) return false; const a = b.rb.translation(), m = b.half + STUN.straal + .22; return Math.abs(a.y - q.y) < b.hy + .5 && Math.hypot(a.x - q.x, a.y - q.y, a.z - q.z) < m; }) || null; }

  // ---------------- hij gaat af ----------------
  af(door) {
    const p = { ...this.p }, { w } = this, R = w.vijanden, onder = w.world.castRay(new w.R.Ray({ x: p.x, y: p.y + .02, z: p.z }, { x: 0, y: -1, z: 0 }), 1.6, true, undefined, undefined, undefined, undefined, k => !k.parent()?.isDynamic()), lucht = !onder || onder.timeOfImpact > 1.1, ver = lucht ? STUN.lucht : STUN.grond, wie = []; this.lijfWeg(); this.af_ = p; this.kort = false; this.maat0 = 1; this.st = 'terug'; this.t = -.16; /* de klap zelf eerst even laten zien */
    { const o = this.bijKroko(p, WOEST.raak.klap); if (o && o.robot.S.stunRaak(o, R)) wie.push({ o, kroko: true }); }
    if (R?.aan) for (const o of R.lijst) { if (!leeft(o) || o.robot.st === 'wacht' || wie.some(w => w.o === o)) continue; const q = o.rb.translation(), l = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); if (l - o.half * .6 > ver || R.muurTussen({ x: p.x, y: p.y + .22, z: p.z }, { x: q.x, y: q.y + .1, z: q.z })) continue; const d = { x: (q.x - p.x) / (l || 1), y: 0, z: (q.z - p.z) / (l || 1) }; if (o.robot.S.slik) { wie.push({ o, groot: true }); continue; } w.tref(o, 'stun', d, .3); const dood = !leeft(o); if (!dood) R.verdoof(o, STUN.tijd, d); wie.push({ o, dood }); }
    for (const o of w.los) if (o.pop && leeft(o)) { const q = o.rb.translation(), l = V.len(V.sub(q, p)); if (l - o.half < ver) { w.tref(o, 'stun', { x: (q.x - p.x) / l, y: 0, z: (q.z - p.z) / l }, .4); wie.push({ o }); } } w.stoot(p, null, STUN.duw, ver); this.zeg('af', { pos: p, lucht, ver, door, wie });
  }
}

// ---------------- de held ----------------
export const BomRegels = {
  bomVrij() { return !this.slag && !this.steek && !this.aanval && !this.klap && !this.haak && !this.klim && !this.zwem && !this.sleur && !this.gepakt && !this.mantel && !this.flauw && this.omverT <= 0 && !this.duik && !(this.rolT > 0) && !this.sliding; },
  // de bom weer weg. stil = zijn handen moeten nu meteen iets anders doen (haken, blokken, klimmen): dan schiet hij terug. Anders laat hij hem zelf krimpen en klikt hij hem achter op zijn riem vast: vlot in een gevecht, en rustig als er geen monsters bij zijn
  bomTerug(stil) { if (this.bomHand || this.bomWorp) { this.ev.push({ t: 'bom', deel: 'terug', stil }); if (!this.bomWorp?.los && this.bomT > STUN.pak.heup) { if (stil) this.wereld.stun?.achter(this); else this.bomWeg = { t: 0, van: bomMaat(this).k, T: this.wereld.vijanden?.onrust(this) ? STUN.pak.weg : STUN.pak.rust }; } } this.bomHand = false; this.bomWorp = this.bomGooi = null; },
  // het wapenwiel of driehoek: geeft terug of deze keuze over de bom ging
  bomKies(wat) { if (wat === 'bom') { if (!this.bomHand) this.bomWil = 1.5; return true; } this.bomWil = 0; if (!this.bomWapen) return false; if (wat !== 'vorig' && wat !== this.bomWapen) { this.wapenVorig = this.bomWapen; this.bomWapen = wat; } if (this.bomHand) this.bomTerug(); return true; },
  // zijn zwaard weer in zijn hand, met de gewone wisselbeweging
  zwaardTerug() { const w = this.bomWapen; this.bomWapen = null; if (!w || w === this.wapen) return; this.wapen = w; this.wapenWil = null; this.wapenT = WISSEL.T; this.ev.push({ t: 'wapen', naar: w, bom: true }); },
  bomInvoer(i, dt) { i = this.bomStap(i, dt * (this.bomSnel || 1), dt); if (this.bomWapen && !this.bomHand && !this.bomWorp && !this.bomWeg && !this.blok) this.zwaardTerug(); return i; }, // blokt hij, dan doet hij dat eerst nog met zijn armen
  bomStap(i, dt, dtW = dt) { // dt = de tijd van zijn handen, dtW = die van de wereld: bij de Enraged gaat de wereld langzamer als hij de bom pakt (BomTraag in woest.js)
    const B = this.wereld.stun; if (!B) return i; this.bomHeeft = B.heeft; if (!B.heeft) { this.bomHand = false; this.bomWorp = this.bomWeg = this.bomGooi = null; this.bomWil = 0; return i; }
    if (this.bomLaad > 0 && !this.wereld.riool?.film) { this.bomLaad = Math.max(0, this.bomLaad - dtW); if (!this.bomLaad) { B.kwijt = false; this.ev.push({ t: 'bom', deel: 'vol' }); } }
    if (this.bomWil > 0) { this.bomWil -= dt; if (this.bomLaad > 0) { this.bomWil = 0; this.ev.push({ t: 'bom', deel: 'nee', over: this.bomLaad }); } else if (this.bomVrij() && !(this.wapenT > 0) && !this.blok) { const zw = this.wapen !== 'vuisten'; this.bomWil = 0; this.bomWeg = this.bomGooi = null; this.bomHand = true; this.bomWapen ||= this.wapen; this.wapenWil = null; this.bomT = zw ? 0 : STUN.pak.riem; if (zw) { this.wapen = 'vuisten'; this.ev.push({ t: 'wapen', naar: 'vuisten', bom: true }); } this.ev.push({ t: 'bom', deel: 'pak' }); } } this.bomT = (this.bomT || 0) + dt;
    /* nog een keer L2 (of links) terwijl hij onderweg is: dan gaat hij meteen af, waar je ook kijkt */ if (i.bomAf && B.vliegt) { B.af('haak'); i = { ...i, haak1: false }; }
    const langs = (t, L, k = 1) => L.findIndex(x => t >= x * k && t - dt < x * k) + 1, G = this.bomWeg; if (this.bomHand) { const n = langs(this.bomT, GROEI); if (n) this.ev.push({ t: 'bom', deel: 'schok', n, groot: true }); if (langs(this.bomT, [STUN.pak.heup])) this.ev.push({ t: 'bom', deel: 'klik', los: true }); }
    if (G) { G.t += dt; const n = langs(G.t, WEGSCHOK, G.T), vast = G.t >= STUN.pak.klik * G.T; if (n) this.ev.push({ t: 'bom', deel: 'schok', n }); if (langs(G.t, [STUN.pak.klik], G.T)) this.ev.push({ t: 'bom', deel: 'klik' }); if (G.t > G.T) this.bomWeg = null; else if (i.slaan1 || i.haak1 || i.blok1 || i.rol1 || i.dash1 || !this.bomVrij()) { if (!vast) B.achter(this); this.bomWeg = null; } }
    const W = this.bomWorp; if (W) { const M = STUN[W.hoe]; W.t += dt; if (!W.los) { if (!this.bomVrij()) { this.bomTerug(true); return i; } this.bomRicht(W, dt); if (W.t >= M.los) { W.los = true; this.bomHand = false; B.gooi(this, W); } return { ...i, x: i.x * M.loop, z: i.z * M.loop, slaan1: false, haak1: false, haak0: false, blok: false, blok1: false, rol1: false, dash1: false, spring1: false }; } if (W.t > M.T || i.slaan1 || i.haak1 || i.blok1 || i.rol1 || i.dash1 || !this.bomVrij()) this.bomWorp = null; return i; }
    if (!this.bomHand) return i; if (!this.bomVrij()) { if (this.haak || this.klim || this.zwem || this.sleur || this.gepakt || this.flauw || this.omverT > 0) this.bomTerug(true); return { ...i, slaan1: false }; } if (i.haak1 || i.blok1 || this.blok) { this.bomTerug(true); return i; }
    if (i.slaan1) this.bomGooi = i.bomDoel || true; if (this.bomGooi) { if (this.bomT < STUN.pak.klaar) return { ...i, slaan1: false }; /* nog niet in zijn hand: hij gooit zodra dat kan */ const D = this.bomGooi !== true && this.bomGooi || { hoe: 'rol', punt: V.add(this.pos(), { x: this.kijk.x, y: 0, z: this.kijk.z }, 8) }, hoe = D.hoe === 'rol' && !this.opGrond ? 'gooi' : D.hoe; this.bomGooi = null; this.bomWorp = { t: 0, hoe, punt: { ...D.punt }, lijf: D.lijf || null, los: false }; this.sprintAan = false; this.bomRicht(this.bomWorp, dt); this.ev.push({ t: 'bom', deel: 'worp', hoe }); return { ...i, slaan1: false }; } return i;
  },
  // hij draait naar waar de bom heen gaat
  bomRicht(W, dt) { const p = this.pos(), a = this.wereld.stun.doelVan(W), x = a.x - p.x, z = a.z - p.z; if (Math.hypot(x, z) < .3) return; const n = Math.atan2(this.kijk.x, this.kijk.z), e = n + klem(kort(Math.atan2(x, z) - n), -16 * dt, 16 * dt); this.kijk = { x: Math.sin(e), z: Math.cos(e) }; this.kijkSlot = Math.max(this.kijkSlot, .15); }
};
// waar zijn hand is als hij loslaat, als hij naar punt kijkt: dezelfde som als in gooi()
function handPlek(held, hoe, punt) { const p = held.pos(), x = punt.x - p.x, z = punt.z - p.z, l = Math.hypot(x, z), k = l > .3 ? { x: x / l, z: z / l } : held.kijk, L = STUN.hand[hoe]; return { x: p.x + k.x * L[2] + k.z * L[0], y: p.y - CFG.zweefhoogte + L[1], z: p.z + k.z * L[2] - k.x * L[0] }; }
// wat je van tevoren ziet: een boog van punten vanaf zijn hand (hand = waar de bom nu is) en de plek waar hij echt uitkomt. Hij loopt de baan van de bom vooruit, met dezelfde sommen: rollen over de vloer, of vliegen tot hij iets raakt
// eind: p = de plek, n = hoe het vlak daar staat, soort = grond, muur, monster of water, o = het monster
export function voorbeeld(held, D, wereld, hand) {
  const B = wereld.stun, w = wereld.world, { Ray } = wereld.R, hoe = D.hoe === 'rol' && !held.opGrond ? 'gooi' : D.hoe, punt = B.doelVan(D), van = handPlek(held, hoe, punt), e = V.sub(punt, van), l = Math.hypot(e.x, e.z) || 1, eigen = B.o.rb.handle;
  const straal = (q, d, ver, vast) => { const n = V.len(d); if (n < 1e-6) return null; const f = V.mul(d, 1 / n), h = w.castRayAndGetNormal(new Ray(q, f), ver ?? n, true, undefined, undefined, undefined, held.lijf, c => c.parent()?.handle !== eigen && !(vast && c.parent()?.isDynamic())); return h ? { t: h.timeOfImpact, p: V.add(q, f, h.timeOfImpact), n: h.normal, o: wereld.van(h.collider.parent()) } : null; };
  const nat = q => { const a = wereld.riool?.aan ? wereld.riool.waterBij(q) : null; return a && q.y < a.y ? a : null; }, grond = (q, ver) => straal(q, { x: 0, y: -1, z: 0 }, ver, true);
  // vliegen vanaf q met vaart v, tot hij iets raakt
  const vlieg = (q, v, L) => { const stap = 1 / 40; L.push(q); for (let t = 0; t < 3.6; t += stap) { const g = CFG.g * (hoe === 'hoog' && Math.abs(v.y) < STUN.hoog.traag ? 2 * STUN.hoog.traag / STUN.hoog.hang / CFG.g : 1), r = { x: q.x + v.x * stap, y: q.y + v.y * stap - g * stap * stap / 2, z: q.z + v.z * stap }, h = straal(q, V.sub(r, q), V.len(V.sub(r, q)) + STUN.straal), b = B.nabij(r), a = nat(r); if (b || h?.o?.robot) { const o = b || h.o; L.push(r); return { p: { ...o.rb.translation() }, n: { x: 0, y: 1, z: 0 }, soort: 'monster', o }; } if (h) { L.push(h.p); return { p: h.p, n: h.n, soort: h.n.y > .6 ? 'grond' : 'muur' }; } if (a) { L.push(r); return { p: { x: r.x, y: a.y, z: r.z }, n: { x: 0, y: 1, z: 0 }, soort: 'water' }; } v = { x: v.x, y: v.y - g * stap, z: v.z }; q = r; L.push(q); } return { p: q, n: { x: 0, y: 1, z: 0 }, soort: 'lucht' }; };
  const uit = []; let eind; if (hoe === 'rol') {
    const d = { x: e.x / l, z: e.z / l }, ver = Math.min(l, STUN.rol.ver) - .06, st = .45; let q = { ...van }, y = grond({ x: van.x, y: van.y + .5, z: van.z }, 1.6)?.p.y ?? van.y - L_(), weg = 0; eind = null; while (!eind) { const s = Math.min(st, ver - weg), a = { x: q.x, y: y + STUN.straal + .07, z: q.z }; const h = straal(a, { x: d.x, y: 0, z: d.z }, s + STUN.straal), hard = h && Math.abs(h.n.y) < .6; if (hard) { const u = Math.max(0, h.t - STUN.straal); q = { x: q.x + d.x * u, y, z: q.z + d.z * u }; eind = { p: { ...q, y: grond({ x: q.x, y: y + .6, z: q.z }, 1.4)?.p.y ?? y }, soort: 'grond' }; break; } q = { x: q.x + d.x * s, y, z: q.z + d.z * s }; weg += s; const g = grond({ x: q.x, y: y + .75, z: q.z }, 1.7), a2 = nat({ x: q.x, y: y + .02, z: q.z }); if (a2) { eind = { p: { x: q.x, y: a2.y, z: q.z }, soort: 'water' }; break; } if (!g) { const L = []; eind = vlieg({ x: q.x, y: y + STUN.straal, z: q.z }, { x: d.x * STUN.rol.snel * .85, y: 0, z: d.z * STUN.rol.snel * .85 }, L); break; } /* van een rand af: dan valt hij */ y = g.p.y; q.y = y; if (B.nabij({ x: q.x, y: y + STUN.straal, z: q.z }) || weg >= ver - 1e-3) eind = { p: { ...q }, soort: 'grond' }; }
    eind.n ??= { x: 0, y: 1, z: 0 }; /* de boog is alleen om te laten zien waarheen: de bom zelf rolt */ const a = hand || van, b = { ...eind.p, y: eind.p.y + .06 }, m = Math.hypot(b.x - a.x, b.z - a.z), mid = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y), z: (a.z + b.z) / 2 }, h = Math.min(klem(.10 * m, .15, 1.5), Math.max(.1, B.plafond(mid, 2.4))); for (let i = 0; i <= 24; i++) { const u = i / 24; uit.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + 4 * h * u * (1 - u), z: a.z + (b.z - a.z) * u }); }
  } else {
    const L = []; eind = vlieg(van, B.vaart(hoe, van, punt), L); const lang = [0]; for (let i = 1; i < L.length; i++) lang.push(lang[i - 1] + V.len(V.sub(L[i], L[i - 1]))); const af = hand ? V.sub(hand, van) : { x: 0, y: 0, z: 0 }; let j = 0; for (let i = 0; i <= 24; i++) { const u = i / 24, m = u * lang.at(-1); while (j < L.length - 2 && lang[j + 1] < m) j++; const k = klem((m - lang[j]) / (lang[j + 1] - lang[j] || 1), 0, 1), w3 = (1 - u) ** 5, a = L[j], b = L[j + 1] || a; uit.push({ x: a.x + (b.x - a.x) * k + af.x * w3, y: a.y + (b.y - a.y) * k + af.y * w3, z: a.z + (b.z - a.z) * k + af.z * w3 }); }
  }
  return { hoe, L: uit, eind };
}
const L_ = () => STUN.hand.rol[1];
