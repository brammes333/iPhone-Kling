// De bommen in de ruimte van de krokodil. De eerste valt uit een rioolbuis in de muur aan de overkant van waar jij bent, daarna is er altijd ook een in de buurt. Ze drijven met de stroming mee, naar de hoop toe waar jij op staat. L2 pakt er een uit het water en nog eens L2 gooit hem.
// Staat zijn bek open en gooi je ongeveer die kant op, dan stuurt de bom zichzelf erin. Anders vliegt hij met een boog: tegen iets hards ontploft hij, in het water drijft hij weer.
import { CFG, V } from './fysica.js';
import { leeft } from './leven.js';
import { BOM, FILM, KAMERS, PIJPEN, PLATFORMS, RANDEN, WATER } from './rioolkaart.js';
import { hoogOp, opStuk, opVlot, vaartOp, vanVlot } from './vlot.js';
import { WOEST } from './woest.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), WEG = 3, /* zo ver duwt een knal dingen weg */ K = KAMERS.baas, IN_SPEL = { pijp: 1, valt: 1, drijft: 1, ligt: 1, los: 1, vast: 1 }, STIL0 = { x: 0, y: 0, z: 0 };

export class Bommen {
  constructor(wereld) {
    this.w = wereld; this.aan = false; const vul = BOM.gewicht / (7800 * 4.18879 * BOM.straal ** 3); this.wacht = 0; this.laatst = null;
    this.lijst = [0, 1, 2, 3].map(i => { const o = wereld.maak({ k: 'Bom', vorm: 'bal', s: [BOM.straal], stof: 'metaal', vul, p: [K.x + i, -20, K.z], r: [0, 0, 0] }); o.bom = true; o.riool = true; o.soort = 'klein'; o.rb.setAngularDamping(3); wereld.los.push(o); return { o, i, st: 'weg', t: 0, v: { ...STIL0 }, pijp: null }; }); this.zet(false);
  }
  zet(aan) { this.aan = aan; this.reset(); }
  // alles weg. eerst = na zoveel tellen valt de eerste
  reset(eerst = BOM.eerst) { for (const b of this.lijst) this.verstop(b); this.wacht = eerst; this.laatst = null; }
  verstop(b) { const o = b.o; o.stuk = Infinity; o.rb.setLinvel(STIL0, true); o.rb.setAngvel(STIL0, true); o.rb.setTranslation({ x: K.x + b.i, y: -20, z: K.z }, true); o.rb.setEnabled(false); b.st = 'weg'; b.t = 0; b.pijp = null; }
  zeg(deel, p, meer) { this.w.ev.push({ t: 'bom', deel, pos: { x: p.x, y: p.y, z: p.z }, ...meer }); }
  // hoe hoog een bom hier minstens moet zijn om boven een hoop of een kade te blijven, m = zo ver buiten de rand telt nog mee. Is daar niets: -99
  nodig(q, m = 0) {
    let y = -99; for (const P of PLATFORMS) if (!P.onder && opStuk(P, q.x, q.z, m)) y = Math.max(y, hoogOp(P, q.x, q.z) + BOM.straal + .02); for (const k of RANDEN) { const s = Math.sin(k.h), c = Math.cos(k.h), x = q.x - K.x, z = q.z - K.z, lang = x * s + z * c, zij = x * c - z * s; if (lang > k.r0 - m && lang < k.r1 + 3 && Math.abs(zij) < k.b / 2 + m) y = Math.max(y, BOM.straal + .02); } return y;
  }
  // op weg naar je hand: eerst omhoog uit het water, tot boven alles wat er tussen zit. Geeft de vaart die daarbij hoort, of null als hij hoog genoeg is
  erover(q, p) {
    const x = p.x - q.x, z = p.z - q.z, l = Math.hypot(x, z) || 1, n = Math.ceil(l / .3); let y = -99; for (let i = 0; i <= n; i++) y = Math.max(y, this.nodig({ x: q.x + x * i / n, z: q.z + z * i / n }, .15)); y += .16; if (q.y >= y) return null;
    const P = q.y < this.nodig(q, .12) - .06 && PLATFORMS.find(P => !P.onder && opStuk(P, q.x, q.z, .3)); if (P) { const a = q.x - P.x, b = q.z - P.z, d = Math.hypot(a, b) || 1; return { x: a / d * 6, y: klem((WATER.y - .1 - q.y) * 8, -2, 4) + CFG.g / 120, z: b / d * 6 }; } /* hij ligt eronder of tegen de rand: eerst eronder vandaan */
    return { x: x / l * .8, y: klem((y + .05 - q.y) * 16, 2.5, 10) + CFG.g / 120, z: z / l * .8 };
  }
  // blijft hij toch onder de rand steken, dan gaat hij meteen omhoog
  boven(b, q) { const y = this.nodig(q); if (q.y >= y - .03) return; const v = b.o.rb.linvel(); if (y - q.y > BOM.straal) b.o.rb.setTranslation({ x: q.x, y, z: q.z }, true); b.o.rb.setLinvel({ x: v.x, y: Math.max(v.y, Math.min(6, (y - q.y) * 25)), z: v.z }, true); }

  // drijvend of onderweg naar zijn hand botst hij niet met de hopen en de muren: anders blijft hij aan de rand hangen
  groep(b, g) { for (let i = 0; i < b.o.rb.numColliders(); i++) b.o.rb.collider(i).setCollisionGroups(g); }
  door(b, ja) { if (b.door === ja) return; b.door = ja; this.groep(b, ja ? 0xfffbfff5 : 0xffffffff); }
  zetNeer(b, p, v) { const o = b.o; o.p = [p.x, p.y, p.z]; if (!(o.stuk > 0)) o.stuk = 1; this.w.zetTerug(o); o.rb.setLinvel(v, true); o.nieuw = true; b.v = { ...v }; }

  // de buis aan de overkant: zo ver mogelijk van de held, en niet twee keer achter elkaar dezelfde
  overkant(p) { const L = PIJPEN.map(P => ({ P, l: Math.hypot(P.x - p.x, P.z - p.z) - (P === this.laatst ? 5 : 0) - 9 * this.lijst.filter(b => b.pijp === P && b.st !== 'weg').length })).sort((a, b) => b.l - a.l); return L[0].P; }
  // ligt er geen een in de buurt, dan komt de volgende uit de dichtste buis. Zo is er na de eerste altijd een te pakken
  dichtbij(p) { return PIJPEN.map(P => ({ P, l: Math.hypot(P.x - p.x, P.z - p.z) })).filter(a => a.l > 5).sort((a, b) => a.l - b.l)[0].P; }
  begin(b, held) { const p = held.pos(), er = this.lijst.filter(b => IN_SPEL[b.st]), bij = er.some(b => { const q = b.pijp && (b.st === 'pijp' || b.st === 'valt') ? b.pijp : b.o.rb.translation(); return Math.hypot(q.x - p.x, q.z - p.z) < BOM.pak + 4; }); b.pijp = this.laatst = er.length && !bij ? this.dichtbij(p) : this.overkant(p); b.st = 'pijp'; b.t = 0; this.zeg('pijp', b.pijp, { pijp: b.pijp }); }
  // bij de Enraged liggen er geen bommen. Pas als je hem raakt met je stunbom spuugt een buis er een uit, tot vlak bij jouw eiland
  eis(held) { if (this.lijst.some(b => IN_SPEL[b.st])) return; const b = this.lijst.find(b => b.st === 'weg') || this.lijst[0]; if (b.st !== 'weg') this.verstop(b); const p = held.pos(); b.pijp = this.laatst = this.dichtbij(p); b.eis = true; b.st = 'pijp'; b.t = 0; this.zeg('pijp', b.pijp, { pijp: b.pijp }); }
  // waar hij neerkomt: in open water, zo dicht mogelijk bij je, liefst aan de kant van de buis
  plekBij(p, P) { const h0 = Math.atan2(P.x - p.x, P.z - p.z); let best = null; for (let i = 0; i < 16; i++) { const a = h0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; for (let l = 4.4; l < 13; l += .6) { const q = { x: p.x + Math.sin(a) * l, z: p.z + Math.cos(a) * l }; if (Math.hypot(q.x - K.x, q.z - K.z) > K.r - 3) break; if (this.nodig(q, .9) > -50) continue; const s = Math.abs(l - WOEST.bom.bij) + Math.ceil(i / 2) * .7; if (!best || s < best.s) best = { ...q, s }; break; } } return best || { x: (p.x + P.x) / 2, z: (p.z + P.z) / 2 }; }
  // te laat: wat er nog drijft zinkt, en wat aan je touw hangt laat los
  zinkWeg(held) { for (const b of this.lijst) { if (!IN_SPEL[b.st]) continue; const q = b.o.rb.translation(); if (b.st === 'vast' || held?.haak?.lijf?.handle === b.o.rb.handle) held?.los(); if (b.st === 'pijp') { this.verstop(b); continue; } if (q.y > WATER.y + .4) { this.zeg('plons', { x: q.x, y: WATER.y, z: q.z }); this.verstop(b); continue; } b.st = 'zinkt'; b.t = 0; this.door(b, true); this.zeg('zinkt', q); } }
  val(b) { const P = b.pijp, s = Math.sin(P.h), c = Math.cos(P.h); this.zetNeer(b, { x: P.x - s * .3, y: P.y - .55, z: P.z - c * .3 }, { x: -s * 2.1, y: .4, z: -c * 2.1 }); if (b.eis) { b.eis = false; const p = this.w.held?.pos(), q = b.o.rb.translation(); if (p) { const d = this.plekBij(p, P), l = Math.hypot(d.x - q.x, d.z - q.z), T = klem(l / 13, .7, 1.5); b.o.rb.setLinvel({ x: (d.x - q.x) / T, y: (WATER.y - q.y) / T + CFG.g * T / 2, z: (d.z - q.z) / T }, true); } } b.st = 'valt'; b.t = 0; this.door(b, true); b.o.rb.setAngvel({ x: 5, y: 1, z: 3 }, true); this.zeg('valt', b.pijp); }

  stap(held, dt) {
    if (!this.aan) { for (const b of this.lijst) if (b.o.stuk !== Infinity) this.verstop(b); return; } if (!held) return; const R = this.w.riool; if (R?.film) { this.film(R.film.soort ? -1 : R.film.t, dt); return; } if (this.gefilmd) { this.gefilmd = false; this.reset(BOM.eerst); }
    // er zijn er altijd een paar in het spel. Is er een op, dan komt er even later een nieuwe
    if (R?.fase === 'baas' && !(R.soort === 'woest') && !held.flauw && Math.hypot(held.pos().x - K.x, held.pos().z - K.z) < K.r) { const n = this.lijst.filter(b => IN_SPEL[b.st]).length; if (n >= BOM.n) this.wacht = Math.max(this.wacht, BOM.terug); else if ((this.wacht -= dt) <= 0) { const b = this.lijst.find(b => b.st === 'weg'); if (b) { this.begin(b, held); this.wacht = BOM.tussen; } } }
    for (const b of this.lijst) {
      const o = b.o, h = held.haak; b.t += dt; if (b.st === 'weg') continue; if (b.st === 'zinkt') { if (h?.lijf?.handle === o.rb.handle) held.los(); const v = o.rb.linvel(); o.rb.setLinvel({ x: v.x * .97, y: -1.5 + CFG.g * dt, z: v.z * .97 }, true); if (b.t > 1.2) this.verstop(b); continue; } if (b.st === 'pijp') { if (b.t > BOM.rommel) this.val(b); continue; } const q = o.rb.translation(), v = o.rb.linvel(), vast = !!h && h.lijf?.handle === o.rb.handle && (h.st === 'vast' || h.st === 'sling');
      if (vast) { b.st = 'vast'; b.t = 0; b.neer = !!h.neer; const bij = b.bij || V.len(V.sub(q, held.pos())) < 1.9 && q.y >= this.nodig(q, .1) - .02; /* de haak regelt zelf met wie hij botst (geenBots in haak.js), alleen onderweg zetten wij dat om: tot hij echt bij je is, gaat hij door de hopen en de krokodil heen. Anders bleef hij achter de rand hangen */ if (!bij) this.groep(b, 0xfffbffe5); else if (!b.bij) this.groep(b, 0xfffbfffd); b.door = undefined; b.bij = bij; b.v = v; if (bij) this.boven(b, q); continue; }
      if (b.st === 'vast') { b.t = 0; b.st = 'los'; if (!b.bij) this.door(b, false); if (b.bij && !b.neer && !held.flauw && !(held.omverT > 0)) this.gooi(b, held); b.bij = false; b.v = o.rb.linvel(); continue; }
      if (b.st === 'heen') { this.heen(b, dt); continue; }
      if (b.st === 'drijft') { if (V.len(V.sub(v, b.v)) > 6 && b.t > .2) { this.door(b, false); b.st = 'vlieg'; b.t = 0; b.v = v; this.naarBek(b, held); continue; } this.drijft(b, q, dt, held); continue; }
      if (q.y < WATER.y - .05 && Math.hypot(q.x - K.x, q.z - K.z) < K.r + 1) { this.zeg('plons', { x: q.x, y: WATER.y, z: q.z }); b.st = 'drijft'; b.t = 0; this.door(b, true); this.drijft(b, q, dt, held); continue; }
      if (b.st === 'valt') { b.v = v; continue; }
      if (b.st === 'vlieg' && q.y < this.nodig(q) - BOM.straal - .05) { o.rb.setTranslation({ x: q.x, y: this.nodig(q), z: q.z }, true); this.knal(b); continue; } /* nooit door een hoop heen */ if (b.st === 'vlieg') { const dv = V.len(V.sub(v, { x: b.v.x, y: b.v.y - CFG.g * dt, z: b.v.z })); b.v = v; if (b.t > .10 && dv > 2.5 || b.t > BOM.lont) this.knal(b); continue; }
      // hij ligt gewoon. Slaat iemand hem weg, dan is het ook een worp
      b.v = v; if (V.len(v) > 11 && b.t > .3) { b.st = 'vlieg'; b.t = 0; this.naarBek(b, held); continue; }
      if (b.st === 'ligt') { const w = vaartOp(b.op, q); if (b.op.onder) { b.st = 'los'; b.t = 0; } else if (b.t < .1 || Math.hypot(v.x - w.x, v.y - w.y, v.z - w.z) < 1) this.ligt(b, dt); else { b.st = 'los'; b.t = 0; } } else if (b.st === 'los' && b.t > .6) { const P = PLATFORMS.find(P => opStuk(P, q.x, q.z)), w = P && vaartOp(P, q); if (P && !P.onder && q.y - hoogOp(P, q.x, q.z) < BOM.straal + .08 && Math.hypot(v.x - w.x, v.y - w.y, v.z - w.z) < .6) { b.op = P; b.plek = vanVlot(P, q); b.st = 'ligt'; b.t = 0; } }
      if (q.y < -12) this.verstop(b);
    }
  }
  // hij ligt vast op een hoop en drijft mee, tot iemand hem pakt of raakt
  ligt(b, dt) { const o = b.o, q = opVlot(b.op, b.plek), v = vaartOp(b.op, q); o.rb.setTranslation({ x: q.x - v.x * dt, y: q.y - v.y * dt, z: q.z - v.z * dt }, true); o.rb.setLinvel({ x: v.x, y: v.y + CFG.g * dt, z: v.z }, true); o.rb.setAngvel(STIL0, true); b.v = v; }
  // drijven: mee met de stroming, langzaam naar buiten tot net voorbij de buitenste hopen, om de hopen en de kades heen. Ligt hij achter je, dan haalt hij je in, ligt hij voor je, dan wacht hij
  drijft(b, q, dt, held) {
    const x = q.x - K.x, z = q.z - K.z, l = Math.hypot(x, z) || 1, ux = x / l, uz = z / l, p = held?.pos(), hr = p ? Math.hypot(p.x - K.x, p.z - K.z) : 0, e = hr > 5 ? kort(Math.atan2(p.x - K.x, p.z - K.z) - Math.atan2(x, z)) : 0, bij = Math.sign(e) * klem((Math.abs(e) - .22) * 2, 0, 1), k = (this.w.riool?.vlotten?.k ?? 1) * (1 + BOM.bij * bij); let r = klem((BOM.baan - l) * .5, -1.2, .30), vx = uz * BOM.stroom * k + ux * r, vz = -ux * BOM.stroom * k + uz * r;
    for (const P of PLATFORMS) { const dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz) || 1, over = P.s * 1.27 + .45 - d; if (over > 0 && !P.onder && opStuk(P, q.x, q.z, .4)) { vx += dx / d * Math.min(3, 1.2 + over * 2); vz += dz / d * Math.min(3, 1.2 + over * 2); } }
    for (const k of RANDEN) { const s = Math.sin(k.h), c = Math.cos(k.h), lang = x * s + z * c, zij = x * c - z * s; if (lang > k.r0 - .45 && Math.abs(zij) < k.b / 2 + .4) { vx -= s * 2.4; vz -= c * 2.4; } }
    const y = WATER.y + .02 + .06 * Math.sin(b.t * 2.1 + b.i * 2), g = Math.exp(-3 * dt), wx = b.v.x * g + vx * (1 - g), wz = b.v.z * g + vz * (1 - g), vy = klem((y - q.y) * 7, -4, 3); b.v = { x: wx, y: vy, z: wz }; b.o.rb.setLinvel({ x: wx, y: vy + CFG.g * dt, z: wz }, true); if (b.t < .1) b.o.rb.setAngvel({ x: .3, y: .5, z: 0 }, true);
  }
  // het filmpje: een buis spuugt er een uit, recht in zijn bek (filmStap in krokodil.js zegt waar die is)
  film(t, dt) {
    const F = FILM, b = this.lijst[0]; this.gefilmd = true; if (t < 0) { if (b.st !== 'weg') this.verstop(b); return; } const P = PIJPEN[F.pijp]; if (t < F.spuug - .8) { for (const c of this.lijst) if (c.st !== 'weg') this.verstop(c); this.filmN = 0; return; } if (this.filmN === 0) { this.filmN = 1; b.pijp = P; b.st = 'pijp'; b.t = 0; this.zeg('pijp', P, { pijp: P }); } if (b.st === 'pijp' && t < F.spuug) { b.t += dt; return; }
    if (this.filmN === 1) { this.filmN = 2; this.val(b); b.st = 'film'; } if (b.st !== 'film') return; const m = this.w.riool.filmBek, q = b.o.rb.translation(), tau = F.hap - t; if (!m || tau <= dt * 1.5) { this.verstop(b); this.filmN = 3; return; } b.o.rb.setLinvel({ x: (m.x - q.x) / tau, y: (m.y - q.y) / tau + CFG.g * tau / 2, z: (m.z - q.z) / tau }, true);
  }
  // de krokodil met zijn bek open, als je ongeveer die kant op gooit
  bek(q, held, v) {
    const R = this.w.vijanden, o = R?.lijst.find(o => o.robot.S.slik && leeft(o)); if (!o || o.robot.st !== 'open' || o.robot.bek < .4) return null; const p = held.pos(), m = o.robot.S.bekPunt(o), x = m.x - p.x, z = m.z - p.z, l = Math.hypot(x, z); if (l > BOM.ver) return null;
    const a = Math.atan2(x, z), kan = [Math.atan2(held.kijk.x, held.kijk.z)]; if (Math.hypot(v.x, v.z) > 2) kan.push(Math.atan2(v.x, v.z)); if (R.kijkYaw !== undefined && R.kijker) { if (o.robot.razend > .5 && !o.robot.lam) kan.length = 0; /* razend: alleen waar je echt naar mikt telt */ kan.push(R.kijkYaw); } else if (R.kijkYaw !== undefined) kan.push(R.kijkYaw); const af = Math.min(...kan.map(k => Math.abs(kort(k - a)))); return af < BOM.zoek[o.robot.ronde || 0] * Math.PI / 180 || l < 4 ? o : null;
  }
  naarBek(b, held) { const q = b.o.rb.translation(), o = this.bek(q, held, b.o.rb.linvel()); if (!o) return false; const m = o.robot.S.bekPunt(o), l = V.len(V.sub(m, q)); let T = klem(l / 20, .35, BOM.vlucht); /* zit er een hoop tussen, dan met een hogere boog eroverheen */ for (let k = 0; k < 7; k++) { let vrij = true; for (let i = 1; i < 12 && vrij; i++) { const u = i / 12, t = u * T, x = q.x + (m.x - q.x) * u, z = q.z + (m.z - q.z) * u, y = q.y + (m.y - q.y) * u + CFG.g * t * (T - t) / 2; vrij = y > this.nodig({ x, z }, .1); } if (vrij) break; T += .08; } Object.assign(b, { st: 'heen', t: 0, k: o, T }); this.groep(b, 0xfffbffe5); b.door = undefined; /* onderweg naar zijn bek houdt niets hem tegen */ b.o.rb.setAngvel({ x: 9, y: 0, z: 4 }, true); return true; }
  gooi(b, held) {
    const o = b.o, v = o.rb.linvel(); b.t = 0; { const q = o.rb.translation(), y = this.nodig(q) + .10; if (q.y < y) o.rb.setTranslation({ x: q.x, y, z: q.z }, true); } /* altijd boven de grond beginnen */ if (this.naarBek(b, held)) return; b.st = 'vlieg'; if (Math.hypot(v.x, v.z) > 9) return; /* met rondjes gegooid: dan houdt hij zijn eigen vaart */
    const R = this.w.vijanden, a = R?.kijkYaw !== undefined && R.kijker ? R.kijkYaw : Math.atan2(held.kijk.x, held.kijk.z), s = 14; o.rb.setLinvel({ x: Math.sin(a) * s * .84, y: s * .54, z: Math.cos(a) * s * .84 }, true);
  }
  // onderweg naar zijn bek: elke stap precies de boog die daar uitkomt
  heen(b, dt) {
    const o = b.o, k = b.k, R = this.w.vijanden, S = k.robot.S, q = o.rb.translation(); if (!leeft(k) || k.robot.st !== 'open' && b.t < b.T) { this.knal(b); return; } const m = S.bekPunt(k), e = V.sub(m, q), tau = b.T - b.t;
    if (tau <= dt * 1.5 || V.len(e) < .45) { if (S.slik(k, R)) { this.zeg('raak', m); this.verstop(b); } else this.knal(b); return; } o.rb.setLinvel({ x: e.x / tau, y: e.y / tau + CFG.g * tau / 2, z: e.z / tau }, true);
  }
  knal(b) {
    const o = b.o, p = { ...o.rb.translation() }, R = this.w.vijanden; this.verstop(b); this.zeg('knal', p); this.w.stoot(p, null, 900, WEG + 1); if (R?.aan) for (const r of R.lijst) { if (!leeft(r) || r.robot.S.slik) continue; const q = r.rb.translation(), d = V.sub(q, p), l = V.len(d); if (l < WEG + r.half) this.w.tref(r, 'worp', l > .1 ? { x: d.x / l, y: 0, z: d.z / l } : { x: 0, y: 0, z: 1 }, 1.2); }
  }
}
