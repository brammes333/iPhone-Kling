// De trein en de auto's van de stad: erop staan en meerijden, de haak aan de trein, en geraakt worden. Alleen regels, zonder beeld, dus ook te proberen zonder pagina.
// Wie meerijdt leeft in de maten van de wagen: held.mee is de vaart van de wagen onder hem. held.snel() telt vanaf de wagen, zijn lijf (linvel) telt vanaf de grond. Zo doen alle gewone regels (rennen, dash, rol, springen, slaan) het ook op het dak.
// Per natuurkundestap: voor(dt), dan held.stap, dan na(dt), dan de botsing (wereld.stap), dan klaar().
import { CFG, V, sprongSnelheid } from './fysica.js';
import { AUTOBOTS, POORTEN, SPOOR, TREIN, TREINBOTS, baanBijX, opBaan, treinStand } from './stadkaart.js';
export const RIT = {
  voel: 8, nog: 3, gat: .4,                 // zo ver boven een dak hoort hij er nog bij, zo dichtbij begint het, en zo lang mag er even niets onder hem zitten (tussen twee wagens)
  rem: .10, remT: .9, remVan: 7.8,          // op het dak gesprongen: het verschil in vaart is zo weg (s), alleen in het begin en alleen als het harder is dan rennen
  neus: 5.25, half: 1.48, dak: TREIN.dak,   // maten van de wagen: neus van de voorste, halve breedte, hoogte van het dak boven zijn vloer
  hoog: 1.15 - TREIN.vloer,                 // zijn voeten minstens een meter boven de rail: dan schept de neus hem op het dak
  schep: .15, schepT: .34,                  // zo snel is het verschil in vaart dan weg, en zo lang duurt het hooguit
  klap: 35, tik: 10, uit: .9,               // leven kwijt van de neus en van de zijkant, en zo lang gaat de trein daarna door hem heen
  weg: [9, 5.6], tikWeg: [4.6, 3.0],        // zo hard vliegt hij opzij en omhoog
  gevaar: 4.5, nu: [.35, .74],              // zoveel tellen van tevoren weet Kling het, en dan is het moment om te springen
  bots: 3, botsKlap: 12, botsWeg: [5.2, 3.2], // een auto: harder dan dit doet pijn, zoveel leven, en zo hard vliegt hij
  flap: 1.7, veeg: [3.6, 2.2],              // zo ver voor de poort vegen de flappen hem van het dak, en hoe hard
  kom: 1.9                                  // aan de haak: zo dicht bij de dakrand springt hij erop
};
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), VER = -600, DOOR = 0xfffffffd, ALLES = 0xffffffff, NEER = { x: 0, y: -1, z: 0 }, kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
// van de wereld naar de wagen en terug. x = opzij, y = boven zijn vloer, z = de rijrichting
export const naarLok = (q, p) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), x = p.x - q.x, z = p.z - q.z; return { x: x * c - z * s, y: p.y - q.y, z: x * s + z * c }; };
export const vanLok = (q, l) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return { x: q.x + l.x * c + l.z * s, y: q.y + l.y, z: q.z - l.x * s + l.z * c }; };
const richt = (q, x, z) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return { x: x * c + z * s, z: -x * s + z * c }; };

export class StadRit {
  // af = waar de stad in de wereld ligt. auto() = de stand van de auto (stadverkeer.js) in maten van de stad, of null. zag(wat, e) = wat er gebeurt: op, af, haak, schep, klap, tik, veeg, komt
  constructor({ held, R, world, af, auto = () => null, zag = () => {} }) {
    this.h = held; this.R = R; this.w = world; this.off = af; this.auto = auto; this.zag = zag; this.bol = new R.Ray({ x: 0, y: 0, z: 0 }, NEER); this.tk = 0; this.autoT = 0; this.L = [];
    const M = R.CoefficientCombineRule, maak = (soort, i, vormen, om) => { const lijf = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(af.x + i * 20, VER, af.z)), v = { soort, i, om, lijf, nu: null, straks: null, cols: [] }; for (const b of vormen) { const c = world.createCollider(R.ColliderDesc.cuboid(b.s[0] / 2, b.s[1] / 2, b.s[2] / 2).setTranslation(...b.p).setFriction(.9).setFrictionCombineRule(M.Min).setRestitution(0).setRestitutionCombineRule(M.Max), lijf); c.rijdt = v; c.doorkijk = true; v.cols.push(c); } this.L.push(v); return v; };
    this.trein = Array.from({ length: TREIN.n }, (_, i) => { const eind = i === 0 || i === TREIN.n - 1; return maak('trein', i, TREINBOTS.filter(b => !b.bij || b.bij === (eind ? 'neus' : 'romp')), i === TREIN.n - 1 ? Math.PI : 0); }); this.wagen = maak('auto', 0, AUTOBOTS, 0); this.wis();
  }
  wis() { this.op = null; this.opT = 0; this.gat = 0; this.uit = 0; this.schep = null; this.gewaar = this.riep = -99; this.zetDoor(false); const h = this.h; h.mee = null; h.meeIn = false; for (const v of this.L) this.leg(v, null); }
  begin(t) { this.tk = t; this.wis(); this.standen(0); for (const v of this.L) this.leg(v, v.straks); }
  weg() { this.wis(); }
  // de trein en de auto op tijd tk + dt
  standen(dt) {
    const t = this.tk + dt, o = this.off, st = this.st = treinStand(t); this.trein.forEach((v, i) => { const q = st.wagens[i]; v.straks = q.zichtbaar ? { x: q.x + o.x, y: q.y + o.y, z: q.z + o.z, yaw: q.yaw } : null; }); const a = this.auto(), d = t - this.autoT; this.wagen.straks = a ? { x: a.x + a.vx * d + o.x, y: a.y + o.y, z: a.z + a.vz * d + o.z, yaw: a.yaw } : null; this.wagen.v = a?.v || 0;
  }
  leg(v, q) { v.nu = q; const y = q ? q.yaw + v.om : 0, p = q || { x: this.off.x + v.i * 20, y: VER, z: this.off.z }; v.lijf.setTranslation({ x: p.x, y: p.y, z: p.z }, true); v.lijf.setRotation({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) }, true); }
  zetDoor(aan) { if (this.door === aan) return; this.door = aan; for (const v of this.L) for (const c of v.cols) c.setCollisionGroups(aan ? DOOR : ALLES); }
  // de vaart van de wagen precies onder punt p, bochten meegerekend
  vaart(v, p, dt) { if (!v.nu || !v.straks) return { x: 0, y: 0, z: 0 }; const q = vanLok(v.straks, naarLok(v.nu, p)); return Math.hypot(q.x - p.x, q.z - p.z) > 1 ? { x: 0, y: 0, z: 0 } : { x: (q.x - p.x) / dt, y: (q.y - p.y) / dt, z: (q.z - p.z) / dt }; }
  // rijdt er iets onder hem? h = hoe hoog zijn voeten erboven zijn
  onder(p) { this.bol.origin = p; const r = this.w.castRay(this.bol, RIT.voel + CFG.zweefhoogte, true, undefined, undefined, undefined, this.h.lijf), v = r?.collider.rijdt; return v?.nu ? { v, h: r.timeOfImpact - CFG.zweefhoogte } : null; }
  voeten(p) { return p.y - (this.h.laag ? .6 : CFG.zweefhoogte); }

  voor(dt) {
    const h = this.h, p = h.pos(); this.standen(dt); this.uit -= dt; if (this.uit <= 0 && !this.schep) this.zetDoor(false); const hk = h.haak?.rit ? h.haak : null;
    if (hk) { const v = hk.rit.v; if (!v.nu || v.soort === 'trein' && v.nu.x - this.off.x > POORTEN[1].x - 6) h.los(); else { const a = vanLok(v.nu, hk.rit.lok); hk.vastPunt = a; if (hk.st === 'vast') hk.pos = { ...a }; } }
    if (!this.schep && this.uit <= 0) this.raakt(p, dt);
    /* waar hoort hij bij: het ding aan zijn haak, of het dak onder zijn voeten */ let v = this.schep?.v || (h.haak?.rit && h.haak.st === 'vast' ? h.haak.rit.v : null); if (!v && this.uit <= 0 && !h.klim) { const o = this.onder(p); if (o && (this.op || o.h < RIT.nog)) { v = o.v; this.gat = 0; } else if (this.op?.nu && !h.opGrond && (this.gat += dt) < RIT.gat) v = this.op; }
    const M = v ? this.vaart(v, p, dt) : null, s = h.lijf.linvel(); if (!v && !this.op) return; const was = h.mee; if (was && !v) { if (h.wens) h.wens = { x: h.wens.x + was.x, z: h.wens.z + was.z }; h.mee = null; this.op = null; this.zag('af', {}); return; }
    if (v && !this.op) { this.opT = 0; this.op = v; if (h.wens) h.wens = { x: h.wens.x - M.x, z: h.wens.z - M.z }; h.mee = M; if (!h.haak?.rit) this.zag('op', { v }); } else { this.opT += dt; this.op = v; }
    /* zijn vaart in de maten van de wagen. In een bocht draait hij mee */ const m = h.mee, d = v.straks && v.nu ? kort(v.straks.yaw - v.nu.yaw) : 0, c = Math.cos(d), q = Math.sin(d), draai = a => a && ({ ...a, x: a.x * c + a.z * q, z: a.z * c - a.x * q }); let r = { x: s.x - m.x, y: s.y - m.y, z: s.z - m.z }; r = draai(r); h.kijk = draai(h.kijk); h.front = draai(h.front);
    /* net op het dak: het grote verschil in vaart remt hij in een paar passen weg */ if (!h.haak && !this.schep && this.opT < RIT.remT) { const l = Math.hypot(r.x, r.z), hg = this.onder(p)?.h ?? 9; if (l > RIT.remVan && (h.opGrond || hg < 1.1 && r.y < 1)) { const k = Math.max(RIT.remVan / l, Math.exp(-dt / RIT.rem)); r.x *= k; r.z *= k; } if (h.opGrond && l <= RIT.remVan) this.opT = 9; }
    if (h.haak?.rit && h.haak.st === 'vast') r = this.erop(p, r, dt) || r; h.lijf.setLinvel(r, true); h.mee = M; h.meeIn = true;
  }
  // na zijn eigen stap: de vaart van de wagen er weer bij, en alles waar hij naartoe onderweg is rijdt mee
  na(dt) {
    const h = this.h, M = h.mee; if (h.meeIn) { h.meeIn = false; if (M) { let s = h.lijf.linvel(); if (this.schep) s = this.schepStap(dt, s); h.lijf.setLinvel({ x: s.x + M.x, y: s.y + M.y, z: s.z + M.z }, true); for (const q of [h.boog, h.vastP, h.mantel?.van, h.mantel?.naar, h.mantel?.rand]) if (q) { q.x += M.x * dt; q.z += M.z * dt; if (q.mx !== undefined) { q.mx += M.x * dt; q.mz += M.z * dt; } } } else { this.op = null; this.schep = null; } }
    for (const v of this.L) { const q = v.straks, n = v.nu; if (!q && !n) continue; if (!q || !n || Math.hypot(q.x - n.x, q.z - n.z) > 2) { this.leg(v, q); continue; } const y = q.yaw + v.om; v.lijf.setNextKinematicTranslation({ x: q.x, y: q.y, z: q.z }); v.lijf.setNextKinematicRotation({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) }); }
  }
  klaar(dt) { this.tk += dt; for (const v of this.L) v.nu = v.straks; }

  // ---------------- de haak ----------------
  // het richtpunt zit op een wagen: de haak pakt altijd de rand van het dak, aan de kant waar je staat
  haakPunt(v, q, p) { if (!v.nu) return null; const l = naarLok(v.nu, q), van = naarLok(v.nu, p), auto = v.soort === 'auto', b = auto ? .6 : 1.36, lang = auto ? [-1.2, .6] : v.i === 0 ? [-5.2, 2.6] : v.i === TREIN.n - 1 ? [-2.6, 5.2] : [-5.2, 5.2], lok = { x: Math.abs(van.x) < b ? l.x : Math.sign(van.x) * b, y: (auto ? 1.29 : RIT.dak) + .05, z: klem(l.z, ...lang) }; return { punt: vanLok(v.nu, lok), n: { x: 0, y: 1, z: 0 }, lijf: null, vlak: true, rit: { v, lok } }; }
  // bijna bij de dakrand: loslaten en erop springen
  erop(p, r, dt) {
    const h = this.h, k = h.haak, v = k.rit.v, a = k.vastPunt; if (V.len(V.sub(a, p)) > RIT.kom) return null; const l = naarLok(v.nu, p), top = k.rit.lok.y - .05, op = top + CFG.zweefhoogte - l.y, vy = sprongSnelheid(Math.max(.35, op + .3), dt), t = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * CFG.g * op))) / CFG.g, x = (v.soort === 'auto' ? 0 : klem(l.x, -.7, .7)) - l.x, z = klem(l.z, v.soort === 'auto' ? -.9 : -4.6, v.soort === 'auto' ? .3 : 4.6) - l.z, w = richt(v.nu, klem(x / t, -6, 6), klem(z / t, -6, 6));
    h.los(); h.klimWacht = .6; h.gesprongen = true; h.kort = false; h.sprong = 'afzet'; h.sprongT = 0; h.opGrond = false; h.ev.push({ t: 'opveren' }); { const m = vanLok(v.nu, { x: l.x + x, y: top + CFG.zweefhoogte, z: l.z + z }), e = Math.hypot(m.x - p.x, m.z - p.z) || 1; h.boog = { soort: 'ver', x: m.x, z: m.z, y: m.y, d: { x: (m.x - p.x) / e, z: (m.z - p.z) / e }, inp: false, T: t }; } /* een vaste boog tot midden op het dak, na() laat hem meerijden */ this.opT = 9; this.op = v; this.zag('op', { v, haak: true }); return { x: w.x, y: vy, z: w.z };
  }

  // ---------------- geraakt ----------------
  raakt(p, dt) {
    const h = this.h, st = this.st, neus = this.trein[0].nu; this.waarschuw(p); if (this.op && h.opGrond || this.op?.soort === 'trein' && !h.haak) { this.flappen(p); if (this.op || this.uit > 0) return; } if (h.haak?.rit && h.haak.st === 'vast') return;
    for (const v of this.trein) { const q = v.nu; if (!q) continue; const l = naarLok(q, p), voet = this.voeten(p) - q.y, hoofd = p.y + (h.laag ? .1 : CFG.cilinder + CFG.straal) - q.y, zij = Math.abs(l.x); if (l.z < -6 || l.z > 8 || zij > RIT.half + .5 || voet > RIT.dak - .08 || hoofd < -.62) continue;
      if (v.i === 0 && l.z > 2.6 && l.z < RIT.neus + CFG.straal + TREIN.snel * dt * 2 && zij < 1.4) { if (voet >= RIT.hoog && !h.opGrond && !h.flauw && this.omhoogVrij(p)) this.opscheppen(v); else this.klap(v, l, RIT.klap, RIT.weg, 'klap', .55); return; }
      if (l.z > -5.6 && l.z < (v.i === 0 ? 3.4 : 5.6) && zij < RIT.half + CFG.straal + .05 && zij > 1.0) { const s = h.lijf.linvel(), rel = (s.x - TREIN.snel * Math.sin(q.yaw)) * Math.sin(q.yaw) + (s.z - TREIN.snel * Math.cos(q.yaw)) * Math.cos(q.yaw); if (Math.abs(rel) > 7) { this.klap(v, l, RIT.tik, RIT.tikWeg, 'tik', .25); return; } } }
    { const v = this.wagen, q = v.nu; if (q && this.op !== v && v.v > RIT.bots) { const l = naarLok(q, p), voet = this.voeten(p) - q.y; if (l.z > 0 && l.z < 2.24 + CFG.straal + v.v * dt * 2 && Math.abs(l.x) < .94 + CFG.straal * .7 && voet < .9 && voet > -1) this.klap(v, l, RIT.botsKlap, RIT.botsWeg, 'auto', .8); } }
  }
  omhoogVrij(p) { return !this.w.castRay(new this.R.Ray(p, { x: 0, y: 1, z: 0 }), 3.4, true, undefined, undefined, undefined, this.h.lijf, k => !k.rijdt); }
  // hij vliegt opzij van het spoor af, naar de kant waar hij al was. mee = hoeveel hij met de trein mee naar voren vliegt
  klap(v, l, n, [hard, hoog], wat, mee) { const h = this.h, kant = Math.abs(l.x) > .12 ? Math.sign(l.x) : 1, d = richt(v.nu, kant, mee), s = Math.hypot(d.x, d.z), w = { x: d.x / s, z: d.z / s }, p = h.pos(); this.los(); const dood = h.kost(n, v.soort, { x: p.x, y: p.y, z: p.z }, w); h.valOm(w, hard, hoog); this.zag(wat, { kant, dood, pos: { ...p } }); }
  los() { const h = this.h; if (h.mee && h.wens) h.wens = null; h.mee = null; this.op = null; this.schep = null; this.uit = RIT.uit; this.zetDoor(true); }
  // aan het einde van de wijk hangen rubberen flappen boven het dak: die vegen hem eraf, op het rooster tussen de banen. Dat doet geen pijn
  flappen(p) { const q = POORTEN[1], x = (p.x - this.off.x - q.x) * q.dx + (p.z - this.off.z - q.z) * q.dz; if (x < -RIT.flap || x > 2) return; const h = this.h, d = { x: -q.dx * .38 - q.dz, z: -q.dz * .38 + q.dx }, l = Math.hypot(d.x, d.z); this.los(); h.valOm({ x: d.x / l, z: d.z / l }, ...RIT.veeg); this.zag('veeg', { pos: { ...p } }); }
  // op tijd gesprongen: de schuine neus schept hem op het dak
  opscheppen(v) { const h = this.h; this.schep = { v, t: 0 }; this.zetDoor(true); this.op = v; this.opT = 9; h.mee = this.vaart(v, h.pos(), 1 / 120); h.los(); h.boog = h.vastP = h.vl = h.klim = h.mantel = null; h.dashT = 0; h.zweeft = false; if (h.wens) h.wens = null; h.sprongT = 0; this.zag('schep', { pos: { ...h.pos() } }); }
  schepStap(dt, s) {
    const h = this.h, q = this.schep, v = q.v, p = h.pos(); q.t += dt; h.sprongT = 0; h.opGrond = false; h.wens = null; const l = naarLok(v.nu, p), over = RIT.dak + CFG.zweefhoogte + .06 - l.y; if (over < .05 && q.t > .1 || q.t > RIT.schepT) { this.schep = null; this.zetDoor(false); h.sprongT = .3; const w = richt(v.nu, 0, -2.2); return { x: w.x, y: over > .05 ? 3 : .4, z: w.z }; }
    const w = richt(v.nu, -klem(l.x, -1, 1) * 2.5, -TREIN.snel * Math.exp(-q.t / RIT.schep)); return { x: w.x, y: klem(over * 16, 1, 15), z: w.z };
  }
  // hoe lang tot de trein bij hem is, als hij op of vlak naast het spoor van de trein staat. null = hij staat veilig
  over(p) { const x = p.x - this.off.x, z = p.z - this.off.z, y = p.y - CFG.zweefhoogte - this.off.y; if (y < SPOOR.y - .5 || y > SPOOR.y + 3.2 || x < -104 || x > 96) return null; const l = baanBijX(x), q = opBaan(l, -SPOOR.baan); if (Math.abs((x - q.x) * -q.dz + (z - q.z) * q.dx) > 2.3) return null; const d = (l - this.st.kop) / TREIN.snel; return d > 0 ? d : d < -TREIN.lang * TREIN.n / TREIN.snel ? d + TREIN.elke : null; }
  waarschuw(p) { if (this.op) return; const t = this.over(p); if (t === null) return; if (t < RIT.nu[1] && t > RIT.nu[0] && this.h.opGrond && this.tk - this.riep > 8) { this.riep = this.tk; this.zag('nu', { t }); } if (t > RIT.gevaar || t < RIT.nu[1] || this.tk - this.gewaar < 8) return; this.gewaar = this.tk; this.zag('komt', { t }); }
}
