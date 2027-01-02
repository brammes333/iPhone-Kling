// De cirkels met robots: wanneer worden ze wakker, wie is er aan de beurt, wanneer gaan ze terug en wanneer staan ze er weer. Ook de bollen en wat er tegen een robot aan vliegt.
// Wat een soort zelf doet staat in muis.js, vleermuis.js en neushoorn.js, alle getallen in robotwaarden.js, en wat je ziet in robotbeeld.js.
import { V } from './fysica.js';
import { STOFFEN, reken } from './wereld.js';
import { kort, yawQ } from './robotgang.js';
import { geefLeven, leeft } from './leven.js';
import { BLOK, CIRKELS, GEBIED, KWAK, VLEERMUIS, WORP } from './robotwaarden.js';
import { Muis } from './muis.js';
import { ZWERM, spuit } from './zwerm.js';
import { RingRegels } from './muisring.js';
import { Vleermuis } from './vleermuis.js';
import { Neushoorn } from './neushoorn.js';
import { golvenStap } from './stamp.js';
import { Krokodil } from './krokodil.js';
import { Kast } from './kast.js';
import { Kooineus } from './kooineus.js';
import { Octopus } from './octopus.js';
export const SOORTEN = { muis: Muis, vleermuis: Vleermuis, neushoorn: Neushoorn, krokodil: Krokodil, kast: Kast, kooineus: Kooineus, octopus: Octopus };
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = 2 * Math.PI, LOS = 0xfffffffd, VAST = 0xffffffff, groep = o => o.robot.S.groepen ?? (o.robot.klein ? LOS : VAST); // LOS: deze robot en de held lopen door elkaar heen, zodat hij nooit op een muis stapt
// staten waarin een robot niet zelf stuurt: hij hangt aan het touw, vliegt weg, valt of ligt
const VRIJ = { touw: 1, worp: 1, val: 1 };

export class Robots {
  constructor(wereld) {
    this.w = wereld; wereld.vijanden = this; this.aan = true; this.bollen = []; this.golven = []; this.kijker = null; this.zaad = 7; this.tijd = 0; this.lijst = [];
    this.cirkels = CIRKELS.map(c => ({ ...c, thuis: { x: c.x, z: c.z, r: c.r, vak: c.vak || null }, S: SOORTEN[c.soort || c.id], robots: [], aan: true })); for (const C of this.cirkels) for (let i = 0; i < C.aantal; i++) C.robots.push(this.maak(C, i)); this.reset();
  }
  rnd() { return (this.zaad = this.zaad * 16807 % 2147483647) / 2147483647; }
  maak(C, i) {
    const { w } = this, R = w.R, M = R.CoefficientCombineRule, S = C.S, W = S.W, m = STOFFEN.metaal, o = reken({ k: W.naam, vorm: 'doos', s: S.maat, stof: 'metaal', vul: 1, p: [C.x, S.hy, C.z], r: [0, 0, 0] }); Object.assign(o, { m: W.gewicht, half: S.half, hy: S.hy, soort: S.soort, vol: W.leven, borst: 0, robot: { S, C, i, st: 'rust', t: 0, yaw: 0, wakker: 0, naT: 0, vliegt: false, oog: 0, klein: S.soort !== 'zwaar' } });
    o.rb = w.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...o.p).setCcdEnabled(true).setLinearDamping(.02).setAngularDamping(m.rol)); const L = S.botsvorm(R); L.forEach((d, j) => { const c = w.world.createCollider(d.setMass(o.m / L.length).setFriction(m.wrijving).setFrictionCombineRule(M.Min).setRestitution(m.stuiter).setRestitutionCombineRule(M.Max).setCollisionGroups(groep(o)), o.rb); if (!j) o.col = c; });
    o.v0 = { x: 0, y: 0, z: 0 }; geefLeven(o); w.opHandle.set(o.rb.handle, o); w.los.push(o); this.lijst.push(o); return o;
  }
  // ---------------- aan, uit en terug naar het begin ----------------
  // welke cirkels meedoen. Geen lijst = allemaal. In een proef kan een cirkel met minder robots en op een andere plek staan
  zet(aan, proef = null) {
    this.aan = aan; for (const C of this.cirkels) { C.aan = aan && (proef ? proef.soort === C.id : !!C.riool === !!this.w.riool?.aan && (C.plek || null) === (this.w.hier?.id || null)); /* plek = de cirkel hoort bij een plek van het tweede deel (S.hier.id), zoals 'stad' */ const T = C.thuis; Object.assign(C, proef && C.aan ? { x: proef.x ?? T.x, z: proef.z ?? T.z, r: proef.r ?? T.r, vak: proef.vak || null, aantal: proef.aantal ?? C.robots.length } : { x: T.x, z: T.z, r: T.r, vak: T.vak, aantal: C.robots.length }); } this.reset();
  }
  reset() { this.bollen.length = 0; this.golven.length = 0; this.zaad = 7; this.worp = null; for (const C of this.cirkels) this.cirkelTerug(C); }
  cirkelTerug(C, held) { Object.assign(C, { binnen: false, t: 0, uitT: 99, beurt: null, beurten: [], rust: .5, dood: 0, laatst: -1 }); C.los = false; if (C.zwerm) for (const o of C.robots) o.robot.eruit = false; this.bollen = this.bollen.filter(b => b.C !== C); this.golven = this.golven.filter(g => g.C !== C); for (const o of C.robots) this.terug(o, held); }
  // de robots van een cirkel met `later` komen nu: elk op zijn eigen plek, en meteen aan het rennen
  laatKomen(C, plek) { C.los = true; for (const o of C.robots) { this.terug(o); const q = plek(o.robot.i); o.robot.yaw = q.yaw; o.robot.wakker = 1; o.rb.setTranslation({ x: q.x, y: q.y + o.hy, z: q.z }, true); this.stuur(o, true); this.naar(o, 'aanloop'); o.robot.zij = q.zij; } }
  // waar hij rust: een paar bij elkaar in het midden
  thuis(o) { const r = o.robot, n = r.i / Math.max(1, r.C.aantal) * TAU + .6; return { x: r.C.x + Math.sin(n) * r.S.plek, z: r.C.z + Math.cos(n) * r.S.plek, yaw: n }; }
  // een robot heel en slapend op zijn plek. Is de held daar, dan aan de andere kant van de cirkel
  terug(o, held) {
    const r = o.robot, C = r.C, S = r.S, n = r.i / Math.max(1, C.aantal) * TAU + .6, p = held?.pos(); if (!C.aan || r.i >= C.aantal || C.later && !C.los) { if (o.stuk !== Infinity) { o.stuk = Infinity; o.rb.setEnabled(false); } return; } if (C.zwerm) { if (r.eruit) spuit(o, this); else { o.stuk = Infinity; o.rb.setEnabled(false); r.st = 'wacht'; r.oog = 0; } return; } /* de zwerm begint in de buis */ const was = o.stuk > 0;
    let x = C.x, z = C.z; if (p && Math.hypot(p.x - x, p.z - z) < GEBIED.afstand + S.plek + 1) { const a = Math.atan2(C.x - p.x, C.z - p.z), l = Math.min(C.r - S.plek - 3, GEBIED.afstand + S.plek + 1.5); const bol = new this.w.R.Ball(S.soort === 'zwaar' ? 2.4 : .6), g0 = C.plek ? C.y : 0, y = g0 + (S.soort === 'zwaar' ? 2.6 : .8), plek = b => [C.x + Math.sin(b) * l, C.z + Math.cos(b) * l]; for (let i = 0; i < 16; i++) { [x, z] = plek(a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3); if (Math.hypot(p.x - x, p.z - z) >= GEBIED.afstand && !this.muurTussen({ x, y: g0 + 1.6, z }, { x: p.x, y: Math.max(p.y, g0 + 1), z: p.z }) && !this.w.world.intersectionWithShape({ x, y, z }, { x: 0, y: 0, z: 0, w: 1 }, bol, undefined, undefined, undefined, undefined, k => !k.parent()?.isDynamic())) break; if (i === 15) [x, z] = plek(a); } /* nooit in of achter een muur */ } x += Math.sin(n) * S.plek; z += Math.cos(n) * S.plek;
    o.stuk = 0; o.rb.setEnabled(true); if (was || held) o.nieuw = true; r.y0 = C.plek ? this.grond(x, C.y + 1.5, z, C.grond?.(x, z) ?? C.y) + .02 : 0; o.p = [x, r.y0 + o.hy, z]; geefLeven(o); Object.assign(r, { st: 'rust', t: 0, yaw: n, wakker: 0, naT: 0, oog: 0, flits: 0, vliegt: false, trekt: 0, stilT: 0, stun: 0, plat: 0, dood: false, tik: {}, vers: true }); S.begin?.(o, this); this.stuur(o, true); o.rb.setTranslation({ x, y: C.plek ? o.p[1] : o.hy, z }, true); o.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); o.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); for (let i = 0; i < o.rb.numColliders(); i++) o.rb.collider(i).setCollisionGroups(groep(o));
  }
  // hoe hoog de vaste grond is onder een punt. Alleen voor cirkels met een plek (de stad): daar is de grond niet vlak, en r.y0 houdt hem bij onder elke robot
  grond(x, y, z, anders, held) { const h = this.w.world.castRay(new this.w.R.Ray({ x, y, z }, { x: 0, y: -1, z: 0 }), 14, true, undefined, undefined, undefined, held?.lijf, k => !k.parent()?.isDynamic()); return h ? y - h.timeOfImpact : anders; }
  // zelf sturen: hij draait dan alleen zoals wij dat zeggen. Anders tuimelt hij als elk ander ding
  stuur(o, zelf) { const r = o.robot; if (r.stuurt === zelf && !zelf) return; r.stuurt = zelf; o.rb.lockRotations(zelf, true); o.rb.setGravityScale(zelf && r.S.zweeft ? 0 : 1, true); if (zelf) o.rb.setRotation(yawQ(r.yaw), true); }
  naar(o, st) { const r = o.robot; r.st = st; r.t = 0; return r; }
  zeg(o, deel, meer) { this.w.ev.push({ t: 'robot', o, deel, ...meer }); }

  // ---------------- een stap: voor de natuurkunde ----------------
  stap(held) {
    this.w.held = held; if (!this.aan || !held) return; const dt = this.w.world.timestep; this.tijd += dt; for (const C of this.cirkels) if (C.aan) this.cirkelStap(C, held, dt); if (this.bollen.length) this.bolStap(held, dt); if (this.golven.length) golvenStap(this, held, dt);
  }
  cirkelStap(C, held, dt) {
    const p = held.pos(), d = Math.hypot(p.x - C.x, p.z - C.z), was = C.binnen; C.d = d; C.binnen = !held.flauw && !(C.id === 'rioolmuis' && this.w.riool?.dut()) /* de buis zit nog dicht */ && (C.overal || (was ? d < C.r + GEBIED.uit : d < C.r)) && (!C.plek || C.overal || p.y > C.y - 1.5 && p.y < C.y + (C.plafond ? 8.5 : 4.5)) /* op een dak erboven of in de put eronder tel je niet mee */; C.t += dt; if (C.binnen !== was) { C.t = 0; this.w.ev.push({ t: 'cirkel', C, binnen: C.binnen }); if (!C.binnen) { C.beurt = null; C.beurten = []; C.uitT = 0; } } C.uitT = C.binnen ? 0 : C.uitT + dt; C.rust = Math.max(0, C.rust - dt);
    const leven = C.robots.filter(o => leeft(o)), over = C.robots.some(o => o.robot.i < C.aantal && !(o.stuk > 0)); C.stil = false;
    if (!C.riool && !C.binnen && C.uitT > GEBIED.heel) for (const o of leven) o.leven.nu = o.leven.vol;
    if (!C.riool && (!over || !C.binnen && leven.length < C.aantal)) { C.dood += dt; if (C.dood > (C.terug ?? GEBIED.terug) && !(d < C.ver_)) { C.dood = 0; C.beurt = null; for (const o of C.robots) if (!leeft(o)) this.terug(o, held); } } else C.dood = 0;
    // slapen ze en is de held er niet, dan hoeft er niets uitgerekend te worden
    if (!C.binnen && C.robots.every(o => o.stuk > 0 || o.robot.st === 'rust' && o.robot.wakker <= 0) && held.haak?.lijf === undefined) { C.stil = true; if (!C.gelegd) { C.gelegd = true; for (const o of this.w.los) if (o.bij === C.id && !o.robot) this.w.legTerug(o); } return; } C.gelegd = false; /* de losse dingen in hun cirkel liggen dan ook weer klaar */
    for (const o of C.robots) if (!(o.stuk > 0)) this.robotStap(o, C, held, dt);
  }
  robotStap(o, C, held, dt) {
    const r = o.robot, S = r.S, h = held.haak, touw = h && h.lijf?.handle === o.rb.handle && h.soort === 'krat' && (h.st === 'vast' || h.st === 'sling'), q = o.rb.translation(); r.t += dt; r.naT = Math.max(0, r.naT - dt); if (r.stun > 0 && !(r.st === 'val' && (r.stunVal += dt) < 3)) r.stun = Math.max(0, r.stun - dt); /* valt hij nog uit de lucht, dan telt het nog niet */ r.flits = Math.max(0, (r.flits || 0) - dt / .16); if (r.mep > 0 && (r.mep -= dt) <= 0) for (let i = 0; i < o.rb.numColliders(); i++) o.rb.collider(i).setCollisionGroups(groep(o)); r.ver = Math.hypot(q.x - C.x, q.z - C.z);
    if (C.plek) { r.y0 = this.grond(q.x, q.y + .2, q.z, r.y0, held); if (!touw && !VRIJ[r.st] && (q.y < C.y - 2.4 || r.st === 'terug' && q.y > C.y + 13)) { this.terug(o, held); return; } } /* van een rand gevallen of ergens op beland: terug naar zijn nest */
    if (r.st === 'dood') { S.sterf(o, dt, this, held); return; } if (r.st === 'plat') { this.platStap(o, dt, held); return; }
    // wakker worden en in slaap vallen
    const op = C.binnen || r.st !== 'rust'; r.wakker = klem(r.wakker + (op ? dt : -dt) / GEBIED.wakker, 0, 1); if (r.st === 'rust' && r.wakker > 0 && op && !r.op) { r.op = true; this.zeg(o, 'wakker'); } else if (!op) r.op = false;
    if (touw) { if (r.st !== 'touw') { this.laatLos(o); this.naar(o, 'touw'); r.vliegt = false; this.stuur(o, false); S.gepakt?.(o, this); } r.trekt = h.st === 'vast' ? 1 : .6; S.touw?.(o, dt, this, held); return; }
    if (r.st === 'touw') { this.stuur(o, false); this.naar(o, held.gooide?.t < .1 && held.gooide.b.handle === o.rb.handle ? 'worp' : 'val'); }
    if (VRIJ[r.st]) { this.vrijStap(o, dt, held); return; }
    // buiten de lijn, of de held is weg: ophouden en terug naar het midden
    if (r.st !== 'terug' && r.st !== 'rust' && !S.blijft[r.st] && (!C.binnen || r.ver > C.r)) { this.laatLos(o); this.naar(o, 'terug'); r.vast = 0; }
    if (r.st === 'terug' && C.binnen && r.ver < C.r - GEBIED.rand) this.naar(o, S.actief); if (r.st === 'terug') { const w = r.ver; r.vast = w < (r.dichtst ?? 1e9) - .3 ? (r.dichtst = w, 0) : r.vast + dt; if (r.vast > 5) { this.terug(o, held); return; } } else r.dichtst = undefined; /* komt hij er niet langs, dan staat hij na 5 s weer op zijn plek */
    S.stap(o, dt, this, held);
  }
  // aan het vallen of weggegooid. Raakt hij iets hards, dan telt dat in naStap
  vrijStap(o, dt, held) {
    const r = o.robot, v = o.rb.linvel(), q = o.rb.translation(), s = Math.hypot(v.x, v.y, v.z); r.stilT = s < 1.6 && Math.abs(v.y) < .8 ? (r.stilT || 0) + dt : 0; if (r.st === 'worp' && r.t > 4 || r.stilT > .10 || r.st === 'val' && r.t > .12 && Math.abs(v.y) < .5 && q.y < (r.y0 || 0) + o.hy + .25) { r.stilT = 0; r.S.ligt(o, this, held); }
  }

  // ---------------- wie mag er aanvallen? ----------------
  // niemand anders bezig (in een zwerm hooguit een ander), en de held kan zich verweren. Waar je heen kijkt maakt niet uit: van buiten je beeld vallen ze ook aan (de gloed aan de rand waarschuwt dan: randgloed.js)
  mag(o, held) { const r = o.robot, C = r.C; return C.binnen && (C.zwerm ? C.beurten.length < ZWERM.samen : !C.beurt) && C.rust <= 0 && r.naT <= 0 && !held.flauw && held.omverT <= 0; }
  // om de beurt: is er een ander die er ook kan en na de vorige komt, dan gaat die eerst
  beurtVan(o, held) { const C = o.robot.C; if (C.zwerm) { const p = held.pos(), ver = b => { const q = b.rb.translation(); return Math.hypot(q.x - p.x, q.z - p.z) + (b.robot.i === C.laatst ? 3 : 0); }, l = ver(o); return !C.robots.some(b => b !== o && leeft(b) && b.robot.st === o.robot.st && b.robot.naT <= 0 && ver(b) < l); } /* in een zwerm gaat wie het dichtst bij is */ const n = C.aantal, na = i => (i - C.laatst - 1 + 2 * n) % n; return !C.robots.some(p => p !== o && leeft(p) && p.robot.st === o.robot.st && p.robot.naT <= 0 && na(p.robot.i) < na(o.robot.i)); }
  neem(o) { const C = o.robot.C; C.beurt = o; C.laatst = o.robot.i; if (C.zwerm) { C.beurten.push(o); C.rust = Math.max(C.rust, ZWERM.tussen); } }
  geef(o, rust = 0) { const C = o.robot.C; if (C.zwerm) { const i = C.beurten.indexOf(o); if (i < 0) return; C.beurten.splice(i, 1); C.beurt = C.beurten[0] || null; C.rust = Math.max(C.rust, rust * .5); return; } if (C.beurt === o) { C.beurt = null; C.rust = Math.max(C.rust, rust); } }
  laatLos(o) { this.geef(o, .6); o.robot.oog = 0; }
  // de kant waar de speler heen kijkt
  voor(held) { if (this.kijkYaw !== undefined && this.kijker) return this.kijkYaw; return Math.atan2(held.kijk.x, held.kijk.z); }
  // waar komt het vandaan? De dichtste bol die nog onderweg is, of anders de robot die aan de beurt is
  gevaar(held) { if (!this.aan) return null; const p = held.pos(); let b0 = null, l0 = 9; for (const b of this.bollen) if (b.st === 'heen') { const l = Math.hypot(b.p.x - p.x, b.p.z - p.z); if (l < l0 && b.v.x * (p.x - b.p.x) + b.v.z * (p.z - b.p.z) > 0) { l0 = l; b0 = b; } } if (b0) return Math.atan2(-b0.v.x, -b0.v.z); for (const C of this.cirkels) if (C.aan && C.binnen && C.beurt && leeft(C.beurt)) { const q = (C.zwerm && (C.beurten.find(o => o.robot.st === 'sprong') || C.beurten.find(o => o.robot.st === 'duik')) || C.beurt).rb.translation(); return Math.atan2(q.x - p.x, q.z - p.z); } return null; }
  onrust(held) { const p = held.pos(); return this.aan && this.cirkels.some(C => C.aan && C.binnen && Math.hypot(p.x - C.x, p.z - C.z) < C.r + GEBIED.uit && C.robots.some(o => leeft(o))); }
  // ---------------- muren ----------------
  // hoe ver is het naar iets vasts, vanaf a in richting d? Niets binnen max = null
  muurVer(a, d, max) { const h = this.w.world.castRay(new this.w.R.Ray(a, { x: d.x, y: d.y || 0, z: d.z }), max, true, undefined, undefined, undefined, undefined, k => !k.parent()?.isDynamic()); return h ? h.timeOfImpact : null; }
  muurTussen(a, b) { const e = V.sub(b, a), l = V.len(e); return l > .1 && this.muurVer(a, V.mul(e, 1 / l), l) !== null; }
  // om een muur heen lopen: de kleinste omweg waar hij langs past. Is de weg vrij, dan gewoon het doel zelf
  omheen(o, doel) {
    const q = o.rb.translation(), r = o.robot, x = doel.x - q.x, z = doel.z - q.z, l = Math.hypot(x, z), a0 = Math.atan2(x, z), B = this.omBol ??= new this.w.R.Ball(.95); if (l < .5) return doel;
    const vrij = a => !this.w.world.castShape({ x: q.x, y: 1.15, z: q.z }, { x: 0, y: 0, z: 0, w: 1 }, { x: Math.sin(a), y: 0, z: Math.cos(a) }, B, 0, Math.min(l, 6), false, undefined, undefined, undefined, undefined, k => !k.parent()?.isDynamic()); if (vrij(a0)) { r.omK = 0; return doel; }
    const k0 = r.omK ||= Math.sign(kort(r.yaw - a0)) || 1; for (let i = 1; i < 12; i++) for (const k of [k0, -k0]) if (vrij(a0 + k * i * .22)) { r.omK = k; const a = a0 + k * i * .22; return { x: q.x + Math.sin(a) * 5, z: q.z + Math.cos(a) * 5 }; } return doel;
  }
  // binnen de lijn blijven: de vaart naar buiten gaat eraf
  binnen(o, vx, vz, marge = GEBIED.rand) { const C = o.robot.C, q = o.rb.translation(), x = q.x - C.x, z = q.z - C.z; if (C.vak) { /* een lang vak in plaats van een kring */ const rem = (v, a, max) => { const over = Math.abs(a) - (max - marge); return over > -1 && v * a > 0 ? Math.sign(a) * Math.min(Math.abs(v), Math.max(0, -over * 6)) : v; }; return [rem(vx, x, C.vak.x), rem(vz, z, C.vak.z)]; } const l = Math.hypot(x, z) || 1, over = l - (C.r - marge); if (over < -1) return [vx, vz]; const u = (vx * x + vz * z) / l, max = -over * 6; if (u <= max) return [vx, vz]; return [vx + (max - u) * x / l, vz + (max - u) * z / l]; }
  // ligt dit punt in de kring (of het vak)? En het dichtste punt dat er wel in ligt
  inVak(C, x, z, marge = 0) { return C.vak ? Math.abs(x - C.x) <= C.vak.x - marge && Math.abs(z - C.z) <= C.vak.z - marge : Math.hypot(x - C.x, z - C.z) <= C.r - marge; }
  klemVak(C, x, z, marge = 0) { const a = x - C.x, c = z - C.z; if (C.vak) return { x: C.x + klem(a, marge - C.vak.x, C.vak.x - marge), z: C.z + klem(c, marge - C.vak.z, C.vak.z - marge) }; const l = Math.hypot(a, c), m = C.r - marge; return l > m ? { x: C.x + a * m / l, z: C.z + c * m / l } : { x, z }; }
  // een willekeurig punt erin
  ergens(C, marge = 0) { if (C.vak) return { x: C.x + (this.rnd() * 2 - 1) * (C.vak.x - marge), z: C.z + (this.rnd() * 2 - 1) * (C.vak.z - marge) }; const a = this.rnd() * TAU, l = Math.sqrt(this.rnd()) * (C.r - marge); return { x: C.x + Math.sin(a) * l, z: C.z + Math.cos(a) * l }; }
  // hoe ver het nog is tot de lijn, recht vooruit
  totLijn(o, dx, dz) { const C = o.robot.C, q = o.rb.translation(), x = q.x - C.x, z = q.z - C.z, b = x * dx + z * dz, c = x * x + z * z - C.r * C.r; return c > 0 ? 0 : -b + Math.sqrt(b * b - c); }

  // ---------------- geraakt en dood ----------------
  // verdoofd door de stunbom: hij valt neer en doet zolang niets (r.stun telt af). Is hij al verdoofd, dan begint het niet opnieuw
  verdoof(o, T, d) {
    const r = o.robot, S = r.S; if (r.stun > 0 || S.slik || r.st === 'dood' || r.st === 'spoel' || r.st === 'touw' || r.st === 'worp') return false; r.stun = r.stunT = T; r.stunVal = 0; this.geef(o, .5); r.oog = 0; this.zeg(o, 'stun', { T }); S.verdoof(o, T, this, d); return true;
  }
  geraakt(o, soort, d, kracht, kill) {
    const r = o.robot; r.flits = 1; if (!kill) { r.S.geraakt?.(o, soort, d, this); return; }
    const heel = r.C.herstel ?? r.S.W.herstel; this.laatLos(o); this.zeg(o, 'kill', { herstel: heel }); this.w.held?.genees?.(heel, { ...o.rb.translation() }); if (r.S.sterf) { this.stuur(o, true); r.vliegt = false; r.doodDoor = soort; this.naar(o, 'dood'); r.S.valt?.(o, soort, d, this); } else if (soort === 'kwak') r.vliegt = false; /* eerst plat, dan pas stuk: plat() */ else this.breek(o, d, 12 * kracht);
  }
  // op de grond geslagen (kwak.js): helemaal plat. Dood valt het na een tel uit elkaar, en anders veert het op en is het duizelig
  plat(o, yaw, dood) { const r = o.robot; this.stuur(o, true); r.yaw = yaw; r.oog = 0; r.plat = 1; r.platDood = dood; this.naar(o, 'plat'); }
  platStap(o, dt, held) {
    const r = o.robot, v = o.rb.linvel(); o.rb.setLinvel({ x: 0, y: v.y, z: 0 }, true); if (r.platDood) { r.plat = 1 - .16 * Math.exp(-r.t * 9) * Math.sin(r.t * 46) ** 2; if (r.t > KWAK.plat) { r.plat = 0; this.breek(o, { x: 0, z: 0 }, 5); } return; }
    r.plat = 1 - Math.min(1, r.t / KWAK.wak) ** 2; if (r.t >= KWAK.wak) { r.plat = 0; r.S.ligt(o, this, held); }
  }
  breek(o, d, klap = 14) { const v = o.rb.linvel(); this.w.breek(o, { x: d.x, y: .3, z: d.z }, klap, v); o.stuk = Infinity; o.robot.st = 'weg'; }

  // ---------------- na de natuurkunde: wat raakte wat? ----------------
  naStap(held) {
    if (!this.aan) return; const W = this.w, vast = held?.haak?.lijf?.handle; for (const C of this.cirkels) {
      if (!C.aan || C.stil && C.d > C.r + 40) continue; for (const o of C.robots) {
        if (!leeft(o)) continue; const r = o.robot; for (const k in r.tik) if ((r.tik[k] -= W.world.timestep) <= 0) delete r.tik[k];
        if (r.st === 'worp' && r.t > .03) { const v = o.rb.linvel(), dv = V.len(V.sub(v, o.v0)); if (dv > r.S.W.stuk) { const n = Math.hypot(o.v0.x, o.v0.z) || 1, d = { x: o.v0.x / n, y: 0, z: o.v0.z / n }; for (const p of this.lijst) if (p !== o && leeft(p) && this.raakt(o, p)) W.tref(p, 'worp', d, 1.2); this.zeg(o, 'smak', { klap: dv, pos: { ...o.rb.translation() } }); r.S.smak(o, d, this, held); continue; } }
        // losse dingen die er hard tegenaan vliegen, ook van een slag of een tik
        for (let i = 0; i < o.rb.numColliders(); i++) W.world.contactPairsWith(o.rb.collider(i), k => { const b = k.parent(); if (!b?.isDynamic() || b.handle === vast) return; const p = W.van(b); if (!p || p.robot || p.leven || r.tik[b.handle]) return; const s = V.len(p.v0); if (s < WORP.snel || !this.raakt(o, p)) return; r.tik[b.handle] = .5; r.nu = [p, s]; });
        if (r.nu) { const [p, s] = r.nu; r.nu = null; W.tref(o, p.soort === 'klein' ? 'dingKlein' : 'dingMiddel', { x: p.v0.x / s, y: 0, z: p.v0.z / s }, 1); this.zeg(o, 'ding', { pos: { ...p.rb.translation() } }); }
      }
    }
  }
  raakt(a, b) { let ja = false; for (let j = 0; j < a.rb.numColliders() && !ja; j++) for (let i = 0; i < b.rb.numColliders() && !ja; i++) this.w.world.contactPair(a.rb.collider(j), b.rb.collider(i), m => { if (m.numContacts() > 0) ja = true; }); return ja; }

  // ---------------- de bollen van de vleermuis ----------------
  schiet(o, van, naar) { const d = V.norm(V.sub(naar, van)); this.bollen.push({ C: o.robot.C, o, p: { ...van }, v: V.mul(d, o.robot.S.W.bol), T: o.robot.S.W.bolT, t: 0, st: 'heen', n: this.bolN = (this.bolN || 0) + 1 }); this.zeg(o, 'schot', { pos: { ...van }, d }); }
  bolWeg(b, deel, n) { this.w.ev.push({ t: 'bol', deel, pos: { ...b.p }, v: { ...b.v }, n }); b.weg = true; }
  bolStap(held, dt) {
    const world = this.w.world, R = this.w.R, straal = VLEERMUIS.bolStraal; for (const b of this.bollen) {
      b.t += dt; const l0 = V.len(b.v), C = b.C; if (b.st === 'terug') { if (!leeft(b.o)) { this.bolWeg(b, 'uit'); continue; } const a = b.o.rb.translation(), d = V.sub(a, b.p), l = V.len(d); b.v = V.mul(d, l0 / l); if (l < .65 + l0 * dt) { this.bolWeg(b, 'raak'); this.w.tref(b.o, 'bol', { x: b.v.x / l0, y: 0, z: b.v.z / l0 }, 1); continue; } }
      if (b.st === 'weg') b.v.y -= 14 * dt; const st = V.mul(b.v, dt), l = V.len(st), d = V.mul(st, 1 / l); if (b.st === 'heen') { const u = this.bolRaakt(b, st, held); if (u !== null) { b.p = V.add(b.p, st, u); this.bolHeld(b, held, d); if (b.weg || b.st !== 'heen') continue; } }
      const h = world.castRayAndGetNormal(new R.Ray(b.p, d), l + straal, true, undefined, undefined, undefined, held.lijf, k => { const q = k.parent(); return !q?.isDynamic() || !this.w.van(q)?.robot; }); if (h) { b.p = V.add(b.p, d, Math.max(0, h.timeOfImpact - straal)); this.bolWeg(b, 'raak', h.normal); continue; }
      b.p = V.add(b.p, st); if (b.t > (b.st === 'weg' ? .6 : b.T) || b.st !== 'terug' && Math.hypot(b.p.x - C.x, b.p.z - C.z) > C.r || b.st === 'heen' && !C.binnen) this.bolWeg(b, 'uit');
    } if (this.bollen.some(b => b.weg)) this.bollen = this.bollen.filter(b => !b.weg);
  }
  // raakt de bol in deze stap zijn lijf? Geeft terug hoe ver in de stap
  bolRaakt(b, st, held) { const c = held.pos(), van = { x: -st.x, z: -st.z }, laag = c.y - .68, hoog = c.y + (held.laag ? -.05 : .66), R = .30 + VLEERMUIS.bolStraal, ruim = held.blok ? BLOK.bol.ver : 0; /* blokt hij, dan slaat hij de bol al weg voor die bij zijn lijf is, ook als die er net naast gaat */ for (const u of [0, .5, 1]) { const x = b.p.x + st.x * u, y = b.p.y + st.y * u, z = b.p.z + st.z * u, q = klem(y, laag, hoog), l = Math.hypot(x - c.x, y - q, z - c.z); if (l < R || l < ruim && held.blokt(van, 'bol')) return u; } return null; }
  bolHeld(b, held, d) {
    const n = Math.hypot(d.x, d.z) || 1, hoe = held.krijg('bol', { o: b.o, pos: { ...b.p }, van: { x: -d.x / n, z: -d.z / n }, richt: { x: d.x / n, z: d.z / n } }); if (hoe === 'blok') { const k = held.kijk, s = b.n % 2 ? 1 : -1; b.st = 'weg'; b.t = 0; b.v = { x: (k.z * s * .85 + k.x * .25) * 13, y: 5.5, z: (-k.x * s * .85 + k.z * .25) * 13 }; b.p = V.add(b.p, { x: k.x, y: 0, z: k.z }, .25); } else if (hoe === 'tijd') { b.st = 'terug'; b.t = 0; b.v = V.mul(V.norm(V.sub(b.o.rb.translation(), b.p)), BLOK.bolSnel); } else this.bolWeg(b, hoe === 'mij' ? 'mij' : 'raak'); /* ook als hij net geraakt is spat de bol op hem uit elkaar, maar dan zonder schade */
  }

  // ---------------- een veilige plek net buiten de lijn ----------------
  buiten(p, ver) {
    const C = this.cirkels.filter(C => C.aan).sort((a, b) => Math.hypot(p.x - a.x, p.z - a.z) - a.r - Math.hypot(p.x - b.x, p.z - b.z) + b.r)[0]; if (!C) return null; const a0 = Math.atan2(p.x - C.x, p.z - C.z), R = this.w.R, l = C.r + ver, bol = new R.Ball(.45);
    for (let i = 0; i < 24; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 24, x = C.x + Math.sin(a) * l, z = C.z + Math.cos(a) * l; if (Math.abs(x) > 82 || Math.abs(z) > 82) continue; if (this.cirkels.some(K => K !== C && K.aan && Math.hypot(x - K.x, z - K.z) < K.r + 1)) continue; const vrij = !this.w.world.intersectionWithShape({ x, y: 1, z }, { x: 0, y: 0, z: 0, w: 1 }, bol), h = this.w.world.castRay(new R.Ray({ x, y: 9, z }, { x: 0, y: -1, z: 0 }), 12, true); if (vrij && h && Math.abs(9 - h.timeOfImpact) < .05) return { x, y: 0, z, yaw: Math.atan2(C.x - x, C.z - z), C }; } return { x: C.x + Math.sin(a0) * l, y: 0, z: C.z + Math.cos(a0) * l, yaw: a0 + Math.PI, C };
  }
}
Object.assign(Robots.prototype, RingRegels);
