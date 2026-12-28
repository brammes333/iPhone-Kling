// Het riool: de vaste vormen waar je tegenaan loopt, de hekken, de golf, het water, en wat er wanneer gebeurt. Maten staan in rioolkaart.js, het beeld in rioolbeeld.js.
// Alleen regels, dus zonder three.js. De loopvloer ligt op y = 0, ver van de testwereld.
import { CFG, V } from './fysica.js';
import { bodemY, BUIS, BUIZEN, FILM, GAT, GENADE, GOLF, HAL, HEKKEN, KAMERS, KRATTEN, KROKODIL, LAAG, PLATFORMS, PUNTEN, RANDEN, REN, NAUW, STROOMING, WATER } from './rioolkaart.js';
import { Bommen } from './bom.js';
import { Pakket } from './pakket.js';
import { Vlotten, hoogOp, opVlot, vanVlot } from './vlot.js';
import { Hal } from './hal.js';
import { SLEUR } from './sleur.js';
import { Brokken } from './brokken.js';
import { Zwerm } from './zwerm.js';
import { SPRONG, SprongRegels } from './sprongfilm.js';
import { VastRegels } from './vast.js';
import { KLIM } from './kopklim.js';
import { leeft } from './leven.js';
import { Vloed } from './vloed.js';
import { stelIn } from './woest.js';
import { W2, WoestRegels } from './woestfilm.js';
import { B as BOMF, bstand, zetHoog } from './bomfilm.js';
import { U as BUISU, PLEKKEN as BUISP, SCHUIF } from './buisfilm.js';
const TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x)), kort = a => a - TAU * Math.round(a / TAU), GROEP = 0x0008ffff, KADE = 25.2, IN = 11.6;
const qy = y => ({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) }), qyz = (y, z) => { const a = Math.sin(y / 2), b = Math.cos(y / 2), c = Math.sin(z / 2), d = Math.cos(z / 2); return { x: a * c, y: a * d, z: b * c, w: b * d }; };
// een punt in een buis: langs = meters vanaf het begin, op = hoogte, zij = opzij
export const inBuis = (B, langs, op = 0, zij = 0) => ({ x: B.p.x + Math.sin(B.yaw) * langs + Math.cos(B.yaw) * zij, y: B.y + op, z: B.p.z + Math.cos(B.yaw) * langs - Math.sin(B.yaw) * zij });
export const langsBuis = (B, p) => { const x = p.x - B.p.x, z = p.z - B.p.z; return { langs: x * Math.sin(B.yaw) + z * Math.cos(B.yaw), zij: x * Math.cos(B.yaw) - z * Math.sin(B.yaw) }; };
// hoe hoog de golf is waar hij op ligt: bij de lage pijp zakt hij, en duikt hij eronderdoor
const golfHoogte = l => { const a = Math.abs(l - LAAG.langs), u = klem((a - SLEUR.bij[1]) / (SLEUR.bij[0] - SLEUR.bij[1]), 0, 1); return SLEUR.laag + (SLEUR.hoog - SLEUR.laag) * u * u * (3 - 2 * u); };
// per fase, als je daar weer begint: welke hekken achter hem dicht zijn, welke al open, welke robots al verslagen zijn, en of het hek in de sluishal open is
const VANAF = { ren: { dicht: [], open: [], weg: [] }, muis: { dicht: ['achter1'], open: [], weg: [] }, gang: { dicht: ['achter1'], open: ['uit1'], weg: ['rioolmuis'] }, vleermuis: { dicht: ['achter1', 'achter2'], open: ['uit1'], weg: ['rioolmuis'], hal: true }, baasgang: { dicht: ['achter1', 'achter2'], open: ['uit1', 'uit2'], weg: ['rioolmuis', 'rioolvleer'], hal: true }, baas: { dicht: ['achter1', 'achter2', 'achterB'], open: ['uit1', 'uit2'], weg: ['rioolmuis', 'rioolvleer'], hal: true } };
const A = BUIZEN[0], FASEN = { muis: ['muis', 'rioolmuis', 'uit1', 'gang', 'gang'], vleermuis: ['vleermuis', 'rioolvleer', 'uit2', 'baasgang', 'vleermuis'], baas: ['baas', 'krokodil', 'uitB', 'klaar', 'baas'] };

export class Riool {
  constructor(wereld) {
    this.w = wereld; wereld.riool = this; this.aan = false; this.film = null; this.filmZag = false; this.fase = 'ren'; this.punt = 'begin'; this.tijd = 0; this.golf = null; this.renT = 0; this.veilig = null; this.open = {};
    const R = wereld.R; this.lijf = wereld.world.createRigidBody(R.RigidBodyDesc.fixed()); this.bouw();
    this.kratten = KRATTEN.map(([l, z]) => { const p = inBuis(A, l, bodemY(Math.abs(z) + .5) + .52, z), o = wereld.maak({ k: 'Krat', vorm: 'doos', s: [1, 1, 1], stof: 'hout', vul: .055, p: [p.x, p.y, p.z], r: [0, 0, 0] }); o.riool = o.broos = true; wereld.los.push(o); return o; });
    this.brokken = new Brokken(this); this.zwerm = new Zwerm(this); this.hal = new Hal(this); this.vlotten = new Vlotten(wereld, this); this.bommen = new Bommen(wereld); this.pakket = new Pakket(wereld); this.vloed = new Vloed(this); this.soort = 'verhaal';
  }
  // ---------------- de vaste vormen ----------------
  vast(d, p, q) { const M = this.w.R.CoefficientCombineRule; return this.w.world.createCollider(d.setTranslation(p.x, p.y, p.z).setRotation(q || qy(0)).setFriction(.9).setFrictionCombineRule(M.Min).setRestitution(0).setRestitutionCombineRule(M.Max).setCollisionGroups(GROEP), this.lijf); }
  doos(p, x, y, z, q) { return this.vast(this.w.R.ColliderDesc.cuboid(x / 2, y / 2, z / 2), p, q); }
  ton(p, r, y0, y1) { return this.vast(this.w.R.ColliderDesc.cylinder((y1 - y0) / 2, r), { x: p.x, y: (y0 + y1) / 2, z: p.z }); }
  bouw() {
    /* een echt ronde buis: hoek a vanaf de bodem (0 = onderin). Onderin platen van 10 graden, hoger dan 60 graden van 20. De hoeken liggen precies op straal R */
    const { R: r, cy } = BUIS, G = Math.PI / 180, plaat = (B, a, da, l0, l1, dik, br, ri = r * Math.cos(da / 2)) => { const ap = ri + dik / 2; this.doos(inBuis(B, (l0 + l1) / 2, cy - Math.cos(a) * ap, Math.sin(a) * ap), br || 2 * r * Math.sin(da / 2) + .2, dik, l1 - l0, qyz(B.yaw, a)); };
    const PZ = r * Math.sin(60 * G) + .04, PY = cy - r * Math.cos(60 * G); /* de put onder een gat: zo breed (half), en zo hoog komen zijn wanden */
    for (const B of BUIZEN) {
      const q = qy(B.yaw), e0 = -.7, e1 = B.l + .7; for (let i = 0; i < 12; i++) plaat(B, (70 + i * 20) * G, 20 * G, e0, e1, .6);
      let van = e0; for (const [g0, g1] of [...B.gaten, [e1, e1]]) {
        for (let i = 0; i < 12; i++) plaat(B, (i * 10 - 55) * G, 10 * G, van, g0, .9); van = g1; if (g1 <= g0) continue;
        const m = (g0 + g1) / 2, l = g1 - g0, h = PY + GAT.diep; this.doos(inBuis(B, m, -GAT.diep - .25), 2 * PZ + 1, .5, l + 2, q); for (const s of [1, -1]) { this.doos(inBuis(B, m, PY - h / 2, s * (PZ + .5)), 1, h, l + 2, q); const k = m + s * (l / 2 + .5); this.doos(inBuis(B, k, (-.25 - GAT.diep) / 2), 2 * PZ, GAT.diep - .25, 1, q); for (const z of [1, -1]) this.doos(inBuis(B, k, (.6 - GAT.diep) / 2, z * (2.6 + PZ) / 2), PZ - 2.6, GAT.diep + .6, 1, q); }
      }
      /* de mond bij een kamer: een kraag die de hoeken van de rechte opening dichtmaakt, en een schuin stukje van de bodem (-.2) naar de vloer (0) */
      for (const s of [1, -1]) { const l = s > 0 ? 0 : B.l, p = inBuis(B, l), K = Object.values(KAMERS).find(K => Math.abs(Math.hypot(p.x - K.x, p.z - K.z) - K.r) < 1.6) || (B.id === 'B' && s < 0 || B.id === 'E' && s > 0 ? HAL : null); if (!K) continue; for (const a of [30, 60, 120, 150, 210, 240, 300, 330]) plaat(B, a * G, 0, Math.min(l - s * .7, l + s), Math.max(l - s * .7, l + s), 2.2, 3.5, r + .1);
        const E = K === KAMERS.baas ? 1 : 1.2, L = 1.4, dy = r - cy, f = Math.atan2(dy, L) * s / 2, c1 = q.w, s1 = q.y, c2 = Math.cos(f), s2 = Math.sin(f); this.doos(inBuis(B, l + s * (E + L / 2 - .15 * Math.sin(2 * Math.abs(f))), -dy / 2 - .15 * Math.cos(2 * f)), 2.8, .3, Math.hypot(L, dy), { x: c1 * s2, y: s1 * c2, z: -s1 * s2, w: c1 * c2 }); }
    }
    // de lage buis en de ingestorte ingang
    this.doos(inBuis(A, LAAG.langs, LAAG.onder + LAAG.dik / 2), 2 * (r + .3), LAAG.dik, LAAG.dik, qy(A.yaw)); this.doos(inBuis(A, 7.6, cy + .4), 2 * (r + .3), 2 * r, 1.6, qy(A.yaw));
    this.doos(inBuis(A, -.2, cy), 2 * (r + .3), 2 * r + 1, .8, qy(A.yaw)); { const D = BUIZEN[3]; this.doos(inBuis(D, D.l + .2, cy), 2 * (r + .3), 2 * r + 1, .8, qy(D.yaw)); } // het einde van de uitgang
    // de kamers: vloer, plafond en wanden met een opening bij elke buis
    for (const [n, K] of Object.entries(KAMERS)) {
      const baas = n === 'baas', y0 = baas ? WATER.bodem : 0, w = Math.asin(4.75 / K.r), gat = []; for (const B of BUIZEN) for (const l of [0, B.l]) { const p = inBuis(B, l), x = p.x - K.x, z = p.z - K.z; if (Math.abs(Math.hypot(x, z) - K.r) < 1.6) gat.push([Math.atan2(x, z), B.y]); }
      this.ton(K, K.r + .7, y0 - 1, y0); this.ton(K, K.r + .7, K.hoog, K.hoog + 1); gat.sort((a, b) => a[0] - b[0]);
      const wand = (h0, h1, a, b) => { const m = Math.max(1, Math.ceil((h1 - h0) / (TAU / 24) - 1e-6)), d = (h1 - h0) / m; for (let i = 0; i < m; i++) { const h = h0 + (i + .5) * d; this.doos({ x: K.x + Math.sin(h) * (K.r + .4), y: (a + b) / 2, z: K.z + Math.cos(h) * (K.r + .4) }, 2 * (K.r + .8) * Math.tan(d / 2) + .04, b - a, .8, qy(h)); } };
      gat.forEach(([h, y], i) => { const v = i + 1 < gat.length ? gat[i + 1][0] : gat[0][0] + TAU; wand(h + w, v - w, y0, K.hoog); wand(h - w, h + w, y + cy + r - .05, K.hoog); if (y0 < 0 || y > 0) wand(h - w, h + w, y0, y - .25); });
    }
    // de kades in de grote ruimte (de drijvende platforms maakt vlot.js)
    { const K = KAMERS.baas; for (const k of RANDEN) { const m = (k.r0 + k.r1) / 2; this.doos({ x: K.x + Math.sin(k.h) * m, y: WATER.bodem / 2, z: K.z + Math.cos(k.h) * m }, k.b, -WATER.bodem, k.r1 - k.r0, qy(k.h)); } }
    // de hekken
    this.hekken = HEKKEN.map(h => { const c = this.doos({ x: h.p.x, y: (h.y || 0) + (r + cy) / 2, z: h.p.z }, 2 * r + .2, r + cy + .5, .4, qy(h.yaw)); c.setEnabled(h.dicht); return { ...h, col: c, k: h.dicht ? 1 : 0 }; });
  }
  hek(id, dicht, stil) { const h = this.hekken.find(h => h.id === id); if (h.dicht === dicht) return; h.dicht = dicht; h.col.setEnabled(dicht); if (stil) h.k = dicht ? 1 : 0; else if (!h.nat) this.zeg(dicht ? 'hekDicht' : 'hekOpen', { id, pos: { x: h.p.x, y: (h.y || 0) + 2, z: h.p.z } }); }
  zeg(deel, meer) { this.w.ev.push({ t: 'riool', deel, ...meer }); }
  cirkel(id) { return this.w.vijanden?.cirkels.find(C => C.id === id); }

  // ---------------- aan, uit, beginnen en opnieuw ----------------
  zet(aan, held) {
    this.zetSoort('verhaal'); this.aan = aan; this.ratten = 0; if (this.w.stun) { this.w.stun.verdiend = false; this.w.stun.weg(); } /* de stunbom moet je elke keer opnieuw verdienen */ if (held) { held.bomHand = false; held.bomWorp = null; held.bomLaad = 0; } this.film = null; this.filmZag = false; this.golf = null; this.zwerm.zet(); this.uit = this.buisK = false; this.buisW = 0; this.fase = 'ren'; this.punt = 'begin'; this.tijd = this.renT = 0; this.veilig = null; for (const h of HEKKEN) this.hek(h.id, h.dicht, true); for (const o of this.kratten) { this.w.zetTerug(o); o.nieuw = true; } this.brokken.heel(); this.hal.zet();
    this.w.vijanden?.zet(true); this.vlotten.reset(); this.bommen.zet?.(aan); this.bommen.reset?.(); this.pakket.reset(); if (!held) return; if (aan) { this.oudStart ??= held.start; this.begin(held); } else { held.los(); held.start = this.oudStart || held.start; this.oudStart = null; }
  }
  // de krokodil opnieuw: 'weer' is de gewone, 'woest' de Enraged. De getallen van het gevecht gaan om, en hij krijgt het leven dat erbij hoort
  zetSoort(soort) { stelIn(soort); this.soort = soort; this.naT = 0; this.wild = 0; this.vloed.reset(); this.lek = 0; this.uitslag = false; for (const o of this.cirkel('krokodil')?.robots || []) { o.vol = KROKODIL.leven; o.robot.rood = soort === 'woest' ? 1 : 0; } }
  // vanuit het hoofdmenu: na zet en begin. film = false: meteen vechten
  weer(soort, held, film = true) { this.vanaf({ fase: 'baas', punt: 'baas', tijd: 0 }, held); this.zetSoort(soort); this.opnieuw(held); if (this.w.stun) this.w.stun.verdiend = true; held.bomLaad = 0; if (!film || !this.filmMag) return; if (soort === 'woest') this.woestIn?.(held); else { this.filmZag = false; this.filmIn(held); } }
  // een nieuwe 25% bij de Enraged: het water wordt wilder. Bij 50% knappen eerst de leidingen in het plafond (woestscene.js)
  boosIn(n) { this.boos = n; if (n >= 2) this.wildWil = n === 2 ? .75 : 1; if (n === 2) { if (this.filmMag && this.leidingIn) this.leidingIn(this.w.held); else this.lek = 1; } }
  zetHeld(held, q, leven) { held.los(); held.reset({ x: q.x, y: q.y || 0, z: q.z }); if (leven !== undefined) held.leven = leven; held.vrijT = 1.5; held.kijk = { x: Math.sin(q.yaw), z: Math.cos(q.yaw) }; held.front = { ...held.kijk }; this.w.ev.push({ t: 'herstart', x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw }); }
  begin(held) { const q = PUNTEN.begin; held.start = { x: q.x, y: q.y || 0, z: q.z }; this.zetHeld(held, q); held.vrijT = 0; this.veilig = { y: 0, ...q }; }
  terugPlek() { return this.aan ? { y: 0, ...PUNTEN[this.punt] } : null; }
  // na doodgaan, als hij al op terugPlek() staat: wat nog niet verslagen was staat weer klaar
  opnieuw(held) {
    if (this.ratten === 1) { this.ratten = 0; this.w.vijanden.cirkelTerug(this.cirkel('rioolrat')); } this.veilig = this.terugPlek(); held.start = { x: this.veilig.x, y: this.veilig.y || 0, z: this.veilig.z }; held.vrijT = 1.5; if (this.fase === 'ren') { if (this.golf) this.zeg('golfWeg', {}); this.golf = null; this.renT = 0; for (const o of this.kratten) this.w.legTerug(o); this.brokken.heel(); } const F = FASEN[this.fase]; if (F) { const C = this.cirkel(F[1]); if (C) this.w.vijanden.cirkelTerug(C); if (this.fase === 'muis') this.zwerm.begin(true); if (this.fase === 'baas') { this.bommen.reset?.(); this.pakket.reset(); this.vloed.reset(); this.wild = this.wildWil = this.lek = this.boos = 0; if (this.soort === 'woest') { this.pakket.opKade(); held.bomLaad = 0; } if (this.soort !== 'verhaal') { this.tijd = 0; this.vlotten.reset(); } } } if (this.fase === 'gang') { const C = this.cirkel('rioolkast'); if (C) this.w.vijanden.cirkelTerug(C); }
  }

  // verder waar hij was (bewaard.js): na zet en begin. Wat al verslagen was blijft weg, en de hekken staan zoals ze toen stonden
  vanaf({ fase, punt, tijd = 0 }, held) {
    const V_ = VANAF[fase]; this.fase = fase; this.punt = punt; this.tijd = tijd; this.filmZag = fase === 'baas'; for (const h of HEKKEN) this.hek(h.id, V_.dicht.includes(h.id) || h.dicht && !V_.open.includes(h.id), true); if (V_.hal || punt === 'kast') this.hal.alOpen();
    if (V_.weg.includes('rioolmuis')) this.zwerm.leegAf(); for (const id of V_.weg) for (const o of this.cirkel(id)?.robots || []) { o.leven.nu = 0; o.stuk = Infinity; o.rb.setEnabled(false); } this.zetHeld(held, this.terugPlek()); this.opnieuw(held);
  }

  // ---------------- een stap ----------------
  stap(held, dt) {
    if (!this.aan) return; for (const h of this.hekken) h.k = klem(h.k + (h.dicht ? dt : -dt) / .5, 0, 1); if (!held) return; if (this.fase !== 'klaar' && this.film?.soort !== 'genade' && this.film?.soort !== 'bom' && !(this.film && this.soort !== 'verhaal')) this.tijd += dt; this.wild = (this.wild || 0) + klem((this.wildWil || 0) - (this.wild || 0), -.5 * dt, .25 * dt); if (!this.film && this.fase === 'muis') this.zwerm.stap(dt, held); this.vlotten.stap(dt); if (this.film) { const f = this.film; f.t += dt; if (f.soort === 'genade') this.genadeStap(f, held); else if (f.soort === 'sprong') this.sprongStap(f, held); else if (f.soort === 'woesteind') this.eindZet(f, held); else if (f.soort === 'leiding') { const n = W2.knap.filter(k => f.t >= k).length; if (n / 6 > this.lek) { this.lek = n / 6; this.zeg('leidingKnapt', { n: n - 1 }); } } held.vrijT = Math.max(held.vrijT, .3); if (f.t >= (f.T ?? FILM.T)) this.filmUit(held, false); if (f.soort === 'opening') { this.tijd = 0; if (f.golf) this.golfStap(held, held.pos(), dt); return; } } const p = held.pos(); this.faseStap(held, p, dt); this.hal.stap(held, dt); if (this.golf || this.fase === 'ren') this.golfStap(held, p, dt); this.waterStap(held, p, dt); this.vastStap(held, held.pos(), dt); this.bommen.stap?.(held, dt); this.pakket.stap(held, dt, this.fase === 'baas' && !this.film); if (this.fase === 'baas' && !this.film) this.vloed.stap(held, dt); if (this.fase === 'klaar' && this.soort !== 'verhaal' && !this.film && !this.uitslag && !held.flauw && (this.naT += dt) > (this.soort === 'woest' ? .3 : 4.2)) { this.uitslag = true; this.zeg('uitslag', { soort: this.soort, tijd: this.tijd }); }
  }
  // het filmpje als hij voor het eerst bij de krokodil binnenkomt. Hij staat stil en niets kan hem raken. Daarna, of als je het overslaat, begint het gevecht
  filmIn(held) { if (this.filmZag || !this.filmMag) return; this.filmZag = true; this.film = { t: 0 }; held.stopRol?.(); held.los(); const v = held.snel(); held.lijf.setLinvel({ x: 0, y: Math.min(0, v.y), z: 0 }, true); held.kijk = { x: 0, z: 1 }; held.front = { x: 0, z: 1 }; this.zeg('film', { aan: true }); }
  // de laatste klap op de krokodil: het filmpje begint in dezelfde stap als jouw klap, en wat je aan het doen was loopt gewoon door
  genadeIn(o, held) { if (this.film) return; const q = V.sub(held.pos(), o.rb.translation()), y = o.robot.yaw, kant = q.x * Math.cos(y) - q.z * Math.sin(y) < 0 ? -1 : 1; this.film = { t: 0, soort: 'genade', T: this.soort === 'weer' ? GENADE.Tweer : GENADE.T, o, kant, klaar: (h, over) => this.genadeUit(o, kant, h, over) }; this.film.wat = () => this.genadeLoop(held); this.zeg('film', { aan: true, soort: 'genade' }); }
  // na de klap loopt hij naar de zijkant van de kop: op tijd, waar hij ook stond. Stond hij achter de poot of voor de neus, dan loopt hij er eerst omheen
  // het filmpje erna: Kling maakt een stunbom van een bom die het niet meer doet (bomfilm.js, bomscene.js). Alleen als hij hem nog niet heeft
  bomKan() { return !!this.filmMag && !!this.w.stun && !this.w.stun.verdiend; }
  bomIn(held) {
    const P = PLATFORMS[0], z = -1.82, y = hoogOp(P, P.x, P.z + z); this.zetHeld(held, { x: P.x, y: y + .02, z: P.z + z, yaw: 0 }, held.leven); held.klap = held.slag = held.steek = held.aanval = null; zetHoog((x, z) => hoogOp(P, P.x + x, P.z + z) - hoogOp(P, P.x, P.z - 1.82)); const vloer = () => hoogOp(P, P.x, P.z + z); /* de hoop deint: alles deint mee */ this.film = { t: BOMF.begin, t0: BOMF.begin, soort: 'bom', T: BOMF.eind, get y() { return vloer(); }, klaar: h => { if (h) { h.vlucht = null; h.kijk = { x: 0, z: 1 }; h.front = { x: 0, z: 1 }; } this.w.stun.verdiend = true; if (h) h.bomLaad = 0; this.zeg('stunbom', {}); } };
    const f = this.film; held.vlucht = { af: { x: P.x, get y() { return vloer(); }, z: P.z }, stand: bstand, tijd: () => f.t + (held.restT?.() || 0) }; this.zeg('film', { aan: true, soort: 'bom' });
  }
  // na die scene: sta je op de kade bij de uitgang, dan rennen er drie ratten door de buis op je af. Pas als die op zijn kun je eruit. ratten: 0 = nog niet, 1 = ze zijn er, 2 = verslagen
  rattenStap(held, p) {
    if (this.soort !== 'verhaal') return true; /* opnieuw gespeeld: geen ratten, en het is al klaar */ const C = this.cirkel('rioolrat'), D = BUIZEN[3]; if (!C?.aan || !this.w.stun?.verdiend || this.ratten === 2) return false; if (this.ratten === 1) { if (C.robots.some(o => leeft(o))) return true; this.ratten = 2; this.zeg('rattenWeg', { tijd: this.tijd }); return false; }
    if (!held.opGrond || held.zwem || langsBuis(D, p).langs < -3.4) return false; this.ratten = 1; this.w.vijanden.laatKomen(C, i => { const zij = [0, .95, -.95][i], q = inBuis(D, i ? 15.1 : 14, bodemY(zij) + .02, zij); return { ...q, zij, yaw: Math.PI }; }); this.zeg('ratten', {}); return true;
  }
  // de ratten zijn weg, en je loopt naar het licht aan het eind van de buis: rustig, achter Kling aan (wandel in buisscene.js)
  get buisWacht() { return !!this.buisMag && this.aan && !this.buisK && !this.uit && !this.film && this.soort === 'verhaal' && this.fase === 'klaar' && this.ratten === 2 && this.buisW > .9; }
  // de drie ratten zijn weg en je loopt de buis in: Kling ziet iets, en Don Smolder komt binnen (buisfilm.js). Alleen in het verhaal, en alleen als er een pagina is die het kan laten zien (buisMag)
  buisKan(held, p, dt) { if (!this.buisMag || this.buisK || this.uit || this.film || this.soort !== 'verhaal' || this.ratten !== 2) return false; this.buisW += dt; return this.buisW > 1.1 && held.opGrond && !held.zwem && langsBuis(BUIZEN[3], p).langs > BUISP.begin + SCHUIF; }
  buisIn(held) { const D = BUIZEN[3], P = BUISP; this.buisK = true; this.zetHeld(held, { ...inBuis(D, P.begin + SCHUIF, bodemY(P.zij) + .02, P.zij), yaw: D.yaw }, held.leven); this.film = { t: 0, soort: 'buis', T: BUISU.T, wat: () => this.buisWat?.(), klaar: (h, over) => this.buisKlaar?.(over) }; this.zeg('film', { aan: true, soort: 'buis' }); }
  genadeLoop(held) {
    const uit = { x: 0, z: 0, blokY: 0, wacht: true }, f = this.film, r = f?.o?.robot; if (!r?.kopN || f.klimt || f.t < GENADE.loop || held.slag || held.klap || !held.opGrond) return uit; const p = held.pos(), s = Math.sin(r.yaw), c = Math.cos(r.yaw), dx = p.x - r.kopN.x, dz = p.z - r.kopN.z, x = (c * dx - s * dz) * f.kant, z = s * dx + c * dz; let nx = KLIM.x, nz = KLIM.z; if (z < -.6 && x < 2.3) { nx = 2.45; nz = z; } else if (z < .5 && x > 1.7) { nx = 2.4; nz = .8; } else if (z > 3 && x < .7) { nx = 1.1; nz = 3; }
    const ex = nx - x, ez = nz - z, l = Math.hypot(ex, ez); if (l < .05) return uit; const v = klem(l / Math.max(.10, GENADE.klim - .06 - f.t) / 6.5, .16, 1) * klem(l / .22, .3, 1) / l, a = ex * f.kant * v, b = ez * v; return { ...uit, x: c * a + s * b, z: -s * a + c * b };
  }
  genadeStap(f, held) {
    if (!f.klimt && f.t >= GENADE.klim) { f.klimt = true; this.genadeZet(f, held); held.doodsteekStart(f.o, f.kant); } if (f.klimt || held.zwem) return; /* tot hij klimt blijft hij op de hoop: van een sprong achteruit valt hij niet in het water */ const P = PLATFORMS[0], p = held.pos(), x = p.x - P.x, z = p.z - P.z, l = Math.hypot(x, z), v = held.snel(), u = (v.x * x + v.z * z) / (l || 1); if (l > 2.7 && l < 6 && u > 0) held.lijf.setLinvel({ x: v.x - u * x / l, y: v.y, z: v.z - u * z / l }, true);
  }
  // hij gaat klimmen. Op dit moment springt het beeld naar een andere camera: was hij nog niet helemaal bij de kop (hij stond voor de neus, of lag in het water), dan staat hij daar nu
  genadeZet(f, held) {
    const r = f.o.robot, s = Math.sin(r.yaw), c = Math.cos(r.yaw), N = r.kopN, x = N.x + c * KLIM.x * f.kant + s * KLIM.z, z = N.z - s * KLIM.x * f.kant + c * KLIM.z, p = held.pos(), l = Math.hypot(p.x - x, p.z - z); if (held.zwem || l > .30) this.zetHeld(held, { x, y: hoogOp(PLATFORMS[0], x, z) + .02, z, yaw: r.yaw - f.kant * 1.33 }, held.leven);
  }
  // klaar, of overgeslagen: de krokodil is weg en de held staat ernaast
  genadeUit(o, kant, held, over) {
    const R = this.w.vijanden, r = o.robot, q = r.S.naastPlek(o, kant), pos = r.S.mikPunt(o); if (held) { held.vlucht = null; if (over) { held.geenBots?.(o.rb, false); held.naLos = null; this.zetHeld(held, { ...q, y: q.y + .02, yaw: r.yaw + kant * .53 }, held.leven); } held.genees?.(KROKODIL.herstel, pos); } o.leven.nu = 0; o.stuk = Infinity; o.rb.setEnabled(false); Object.assign(r, { st: 'weg', kopV: null, spartel: 0 }); R.zeg(o, 'kill', { herstel: KROKODIL.herstel, film: true });
  }
  filmUit(held, over = true) { const f = this.film; if (!f) return; this.film = null; if (over) this.stilTril?.(); /* overgeslagen: dan trilt er niets na */ if (held) held.vrijT = 1.2; f.klaar?.(held, over); this.zeg('film', { aan: false, soort: f.soort }); if (f.soort === 'genade' && held && this.bomKan()) this.bomIn(held); }
  kamerIn(p, K, r) { return Math.hypot(p.x - K.x, p.z - K.z) < r && p.y > 0; }
  naarFase(f, punt, held) { this.fase = f; if (punt && punt !== this.punt) { this.punt = punt; const q = PUNTEN[punt]; if (held) held.start = { x: q.x, y: q.y || 0, z: q.z }; this.zeg('punt', { id: punt }); } }
  faseStap(held, p, dt) {
    const K = KAMERS; if (held.flauw || this.film?.soort === 'bom' || this.film?.soort?.startsWith('woest')) return; if (this.sprongKan(held, langsBuis(A, p).langs)) { this.sprongIn(held); return; } if (this.fase === 'ren' && this.kamerIn(p, K.muis, IN)) this.bijDeRatten(held); else if (this.fase === 'gang' && this.kamerIn(p, K.vleermuis, IN)) { this.hek('achter2', true); this.naarFase('vleermuis', 'vleermuis', held); this.veilig = this.terugPlek(); this.zeg('kamer', { id: 'vleermuis' }); }
    else if (this.fase === 'baasgang' && this.kamerIn(p, K.baas, KADE)) { this.hek('achterB', true); this.naarFase('baas', 'baas', held); this.veilig = this.terugPlek(); /* valt hij meteen in het water, dan niet terug achter het hek */ this.bommen.reset?.(); this.pakket.reset(); held.genees?.(100, { x: p.x, y: p.y + 1.6, z: p.z }); this.zeg('baas', {}); this.filmIn(held); } else if (this.fase === 'klaar' && this.rattenStap(held, p)) return; else if (this.fase === 'klaar' && this.buisKan(held, p, dt)) { this.buisIn(held); return; } else if (this.fase === 'klaar' && !this.uit && langsBuis(BUIZEN[3], p).langs > (this.buisK || this.buisMag && this.soort === 'verhaal' ? BUISP.uit + SCHUIF : 11) && Math.abs(langsBuis(BUIZEN[3], p).zij) < BUIS.R) { this.uit = true; this.zeg('uit', {}); }
    const F = FASEN[this.fase]; if (!F) return; const C = this.cirkel(F[1]); if (C?.aan) this.vangnet(held, p, dt, K[F[0]], C); if (!C || !C.aan || F[0] === 'muis' && !this.zwerm.leeg() || !C.robots.every(o => o.robot.i >= C.aantal || o.stuk > 0 || o.robot.st === 'dood' && F[0] !== 'baas')) return; if (!(F[0] === 'baas' && this.soort !== 'verhaal')) this.hek(F[2], false); this.naarFase(F[3], F[4], held); if (F[0] === 'baas') this.zeg('klaar', { tijd: this.tijd });
  }
  // komt hij of een robot toch buiten een dichte kamer terecht, dan gaan ze terug. Zo kan een hek nooit voor altijd dicht blijven
  vangnet(held, p, dt, K, C) {
    const weg = (q, m) => Math.hypot(q.x - K.x, q.z - K.z) > K.r + m || q.y < -12 || q.y > K.hoog + 1; this.uitT = weg(p, 1.4) ? (this.uitT || 0) + dt : 0; if (this.uitT > .5) { this.uitT = 0; this.zetHeld(held, this.terugPlek(), held.leven); } if (C.id === 'krokodil') return;
    for (const o of C.robots) if (o.robot.i < C.aantal && !(o.stuk > 0) && o.robot.st !== 'touw') { const r = o.robot; r.uitT = weg(o.rb.translation(), .8) ? (r.uitT || 0) + dt : 0; if (r.uitT > 1) { r.uitT = 0; this.w.vijanden.terug(o, held); } }
  }
  // het water dat hem achterna komt door de eerste buis
  golfStap(held, p, dt) {
    let g = this.golf; const { langs: l, zij } = langsBuis(A, p); held.stuw = null; if (!g) { if (this.fase !== 'ren' || held.flauw) return; this.renT += dt; if (this.renT > GOLF.na || l > 14) { this.golf = { langs: GOLF.start, v: GOLF.snel, rust: 0, st: 'komt', wacht: 0, af: l - GOLF.start }; this.zeg('golf', { pos: inBuis(A, GOLF.start, 1) }); } return; }
    if (this.film) { g.langs += g.v * dt; g.af = l - g.langs; return; } /* in een filmpje zegt de film hoe hard het gaat */
    if (g.st === 'weg') { g.weg = (g.weg || 0) + dt; g.v *= Math.exp(-3 * dt); g.langs = Math.min(GOLF.eind, g.langs + g.v * dt); if (g.weg > 1.6) this.golf = null; return; }
    if (this.fase !== 'ren') { g.langs = Math.min(GOLF.eind, g.langs + g.v * dt); if (g.langs >= GOLF.eind || (g.na = (g.na || 0) + dt) > 3) { g.st = 'weg'; this.zeg('golfWeg', { pos: inBuis(A, g.langs, 1) }); } return; }
    const C = GOLF, d = { x: Math.sin(A.yaw), y: 0, z: Math.cos(A.yaw) }, v = held.snel(), vl = v.x * d.x + v.z * d.z, af = g.af = l - g.langs, S = held.sleur; g.rust = Math.max(0, g.rust - dt);
    this.brokken.stap(held, l, zij, g, dt); if (S) { /* het water neemt hem mee: hij ligt er net achter de voorkant op */ g.v += (klem(vl + (af + .6) * 6, 0, 15) - g.v) * (1 - Math.exp(-14 * dt)); g.rust = C.rust[0]; g.st = 'sleur'; g.los = true; g.langs = Math.min(A.l, g.langs + g.v * dt); this.doorKisten(held, l, zij, v); if (l > A.l - .6) held.lanceer(6, 5); return; }
    /* hoeveel ruimte hij je hier laat: aan het begin wat meer, tot je de uitleg over dashen gehad hebt. Sta je stil, dan komt hij na `stil` tellen toch, helemaal vooraan na `wacht[0]` */ g.stil = vl < 3 && !held.zwem ? (g.stil || 0) + dt : 0; const voor = l < REN.dash + 9, ruim = g.stil > (voor ? C.wacht[0] : C.stil) ? 0 : voor ? C.adem : NAUW.some(([a, b]) => l > a && l < b) ? C.nauw : 0; if (!g.los && (l > 14 || vl > 2 || (g.wacht = (g.wacht || 0) + dt) > C.wacht[0])) g.los = true;
    if (g.rust > 0) { g.st = 'rust'; const los = held.sleurNa < 1.6 && !held.opGrond, wil = Math.min(held.zwem ? 1.4 : C.rust[1], Math.max(0, af - (los ? 4 : 1)) * 6); if (los) g.rust = Math.max(g.rust, .5); g.v += (wil - g.v) * Math.min(1, dt * (los ? 15 : 6)); } /* springt hij van de golf af, dan zakt die even in: hij krijgt een paar meter voorsprong */
    else { g.st = 'komt'; let wil = Math.min(C.top, C.snel + Math.max(0, af - C.bij) * C.trek); /* nooit verder dan ongeveer 8 meter achter je, ook als je sprint */ if (ruim) wil = klem(vl + (af - ruim) * 3, 0, wil); if (!g.los) wil = Math.min(wil, Math.max(0, af - C.wacht[1]) * 2.5); g.v += klem(wil - g.v, -30 * dt, (af > C.bij ? 40 : 14) * dt); }
    g.langs = Math.min(C.eind, g.langs + g.v * dt); g.af = l - g.langs; if (held.opGrond && !held.flauw) { const k = klem((C.duw[0] - g.af) / (C.duw[0] - C.duw[1]), 0, 1); if (k > 0) held.stuw = { k: C.duw[2] * k * k * (3 - 2 * k), x: d.x, z: d.z }; }
    const hoog = p.y - CFG.zweefhoogte - A.y - bodemY(0); if (g.rust > 0 || held.flauw || held.mantel || g.af > .5 || hoog > C.hoog || !held.zwem && hoog < -.4 && !held.laag) { if (g.af < .5 && g.rust <= 0) g.langs = l - .5; return; } /* trekt hij zich net op of valt hij net in een gat, dan wacht het water */
    const pos = { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }; this.zeg('golfRaak', { pos, zwem: !!held.zwem }); if (!(held.vrijT > 0)) held.golfKost(C.schade, 'golf', pos, d); held.sleurIn(A, l, { hoog: golfHoogte, land: (l, zij) => this.golfLand(l, zij) }); g.rust = C.rust[0]; /* ook als hij in een gat zwemt: het water tilt hem eruit */
  }
  // op de golf knalt hij dwars door de kisten heen. Samen is dat een botsing
  doorKisten(held, l, zij, v) {
    const p = held.pos(); for (const o of this.kratten) { if (o.stuk > 0) continue; const q = o.rb.translation(), k = langsBuis(A, q), dl = k.langs - l, dz = k.zij - zij; if (dl > 1.25 || dl < -.6 || Math.abs(dz) > .95 && !(held.sleur?.kist && dl < .3)) continue; this.w.breek(o, { x: dz * .8, y: .5, z: .7 }, 14, o.rb.linvel(), { x: v.x, z: v.z, px: p.x, pz: p.z }); const S = held.sleur; if (S && !(S.t < S.kist)) { S.kist = S.t + 1; held.golfBots({ x: q.x, y: q.y, z: q.z }, dz >= 0 ? 1 : -1); this.zeg('brokRaak', { pos: { ...q }, soort: 'krat' }); } }
  }
  // waar komt hij neer als hij nu van de golf springt? Een meter of negen verder, maar nooit in of vlak voor een gat, nooit op de lage pijp of in de kisten: daar gaat hij overheen, of hij blijft er een eind voor. null = hier kan het even niet
  golfLand(l, zij) {
    let n = l + 9; for (const [a, b] of A.gaten) if (n > a - 5 && l < b + .5) n = l > b - 12.6 ? Math.max(b + 1.5, l + 7) : l < a - 9.7 ? a - 4.2 : null; const over = (m, voor, na, kort) => { if (n === null || n < m - voor || l > m + na) return; if (l < m - kort[0]) n = Math.min(n, m - voor); else n = l < m - kort[1] || l > m - kort[2] ? null : klem(l + 9, m + na + 2.5, m + na + 4.5); };
    over(LAAG.langs, 5.5, 1.4, [11, 9, 2.8]); if (this.kratten.some(o => !(o.stuk > 0))) over(REN.krat + 1, 6.5, 2.2, [12, 9, 3.2]); if (n === null) return null; const z = klem(zij, -1.9, 1.9); return inBuis(A, Math.min(n, SPRONG.van + 1), bodemY(z), z);
  }
  // het water waar hij in kan vallen: waar het staat, hoe het stroomt, en bij welke rand hij eruit kan (zwem.js). null = hier niet
  waterBij(p) {
    const K = KAMERS.baas; if (Math.hypot(p.x - K.x, p.z - K.z) < K.r + .5) return this.meer ??= { y: WATER.y, soort: 'baas', stroom: (x, z) => { const a = x - K.x, b = z - K.z, l = Math.hypot(a, b) || 1, s = STROOMING * klem((l - 1) / 5, 0, 1) * klem((K.r + .2 - l) / 2, .3, 1); return { x: b / l * s, z: -a / l * s }; }, rand: (x, z) => this.randBaas(x, z) };
    { const w = this.hal.waterBij(p); if (w) return w; } for (const B of BUIZEN) { const { langs, zij } = langsBuis(B, p); if (Math.abs(zij) > BUIS.R) continue; const g = B.gaten.find(g => langs > g[0] - .6 && langs < g[1] + .6); if (g) return g.water ??= { y: B.y + GAT.water, soort: 'gat', rand: (x, z) => { const q = langsBuis(B, { x, z }), o = klem(q.zij, -2.8, 2.8), voor = q.langs - g[0] < g[1] - q.langs, l = voor ? g[0] : g[1], P = inBuis(B, l, bodemY(o), o), k = voor ? 1 : -1; return { ...P, n: { x: Math.sin(B.yaw) * k, z: Math.cos(B.yaw) * k }, af: Math.hypot(P.x - x, P.z - z), P: null }; } }; } return null;
  }
  // de dichtstbijzijnde rand van een stuk afval of een kade. n wijst naar het water
  randBaas(x, z) {
    let b = null; const beter = q => { if (!b || q.af < b.af) b = q; }, doos = (lx, lz, bx, bz) => { const cx = klem(lx, -bx, bx), cz = klem(lz, -bz, bz), ex = lx - cx, ez = lz - cz, l = Math.hypot(ex, ez); if (l < 1e-4) return null; /* midden op een zijde pakken, niet op de hoek */ const op = Math.abs(ex) > Math.abs(ez), hx = op ? Math.sign(ex) * bx : klem(cx, -bx + .5, bx - .5), hz = op ? klem(cz, -bz + .5, bz - .5) : Math.sign(ez) * bz; return { x: hx, z: hz, nx: op ? Math.sign(ex) : 0, nz: op ? 0 : Math.sign(ez), af: l }; };
    for (const P of PLATFORMS) { const l = vanVlot(P, { x, y: 0, z }); if (P.onder || P.y < WATER.y || Math.hypot(l.x, l.z) > P.s * 1.27 + 4) continue; const L = P.rand, n = L.length; let q = null; /* de rand is een rij rechte stukken: het dichtstbijzijnde punt, niet te dicht bij een hoek */ for (let i = 0; i < n; i++) { const A = L[i], C = L[(i + 1) % n], ax = Math.sin(A.a) * A.r, az = Math.cos(A.a) * A.r, ex = Math.sin(C.a) * C.r - ax, ez = Math.cos(C.a) * C.r - az, l2 = ex * ex + ez * ez, u = klem(((l.x - ax) * ex + (l.z - az) * ez) / l2, .12, .88), px = ax + ex * u, pz = az + ez * u, m = Math.sqrt(l2), nx = -ez / m, nz = ex / m, buiten = (l.x - px) * nx + (l.z - pz) * nz, k = buiten < 0 === (px * nx + pz * nz < 0) ? 1 : -1, af = Math.hypot(l.x - px, l.z - pz); if (k > 0 && (!q || af < q.af)) { const uit = px * nx + pz * nz > 0 ? 1 : -1; q = { x: px, y: A.y + (C.y - A.y) * u, z: pz, nx: nx * uit, nz: nz * uit, af }; } } if (!q || q.af > 4) continue; const w = opVlot(P, q), s = Math.sin(P.yaw), c = Math.cos(P.yaw), b_ = { ...w, n: { x: q.nx * c + q.nz * s, z: -q.nx * s + q.nz * c }, af: q.af, P }; b_.op = hoogOp(P, b_.x - b_.n.x * .62, b_.z - b_.n.z * .62); beter(b_); }
    const K = KAMERS.baas; for (const k of RANDEN) { const s = Math.sin(k.h), c = Math.cos(k.h), dx = x - K.x, dz = z - K.z, m = (k.r0 + k.r1) / 2, q = doos(dx * c - dz * s, dx * s + dz * c - m, k.b / 2, (k.r1 - k.r0) / 2); if (!q || q.af > 4) continue; const l = q.z + m; beter({ x: K.x + s * l + c * q.x, y: 0, z: K.z + c * l - s * q.x, n: { x: s * q.nz + c * q.nx, z: c * q.nz - s * q.nx }, af: q.af, P: null }); }
    return b;
  }
  // in het water vallen: hij zwemt, en trekt zich ergens op. Alleen als zijn leven op is begint hij opnieuw
  waterStap(held, p, dt) {
    this.vlotten.held = held; this.vlotten.neemMee(held); if (held.zwem) { held.zwem.w = this.waterBij(p) || held.zwem.w; return; } if (held.flauw || held.gepakt || held.mantel) return; const y = p.y - (held.laag ? .6 : CFG.zweefhoogte), nat = this.waterBij(p); if (nat && y < nat.y - .15 && (!held.opGrond || held.grond?.vlot?.onder)) { this.zeg('plons', { pos: { x: p.x, y: nat.y, z: p.z } }); held.zwemIn(nat); return; }
    // de laatste goede plek: vaste grond, met rondom ook vloer
    if ((this.vt = (this.vt || 0) - dt) > 0) return; this.vt = .1; const g = held.grond; if (!held.opGrond || !g || g.lijf || held.laag || held.omverT > 0 || held.haak?.st === 'vast' && !held.haak.lijf) return; const los = k => !k.parent()?.isDynamic(), W = this.w.world, r = .55; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, h = W.castRay(new this.w.R.Ray({ x: p.x + Math.sin(a) * r, y: y + .4, z: p.z + Math.cos(a) * r }, { x: 0, y: -1, z: 0 }), .7, true, undefined, undefined, undefined, held.lijf, los); if (!h) return; } this.veilig = { x: p.x, y: Math.max(0, y) + .02, z: p.z, yaw: Math.atan2(held.kijk.x, held.kijk.z) }; if (g.vlot) Object.assign(this.veilig, { vlot: g.vlot, plek: { ...vanVlot(g.vlot, p), y: .03 } });
  }
}

/* de sprong uit de eerste buis (sprongfilm.js) */
Object.assign(Riool.prototype, SprongRegels, VastRegels, WoestRegels);
