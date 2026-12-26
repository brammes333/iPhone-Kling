// Drijvend afval in de ruimte van de krokodil: de platforms drijven mee met de stroming. Alleen regels, dus zonder three.js.
// Elke ring heeft een vaste hoeksnelheid, dus stukken in dezelfde ring halen elkaar nooit in. Zet elke stap x, y, z, h en yaw in PLATFORMS zelf, en v (m/s) en om (draaien, rad/s).
import { KAMERS, PLATFORMS, WATER, ZINK } from './rioolkaart.js';
const K = KAMERS.baas, BEGIN = PLATFORMS.map(P => ({ ...P })), DIK = 2.2, /* zo diep steekt een stuk in het water: een zwemmer kan er niet onderdoor */ GROEP = 0x0008ffff, TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x)), qy = y => ({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) });
const WILD = { op: 2.6, tik: 1.5, zee: .16 }; // als het water wild is (riool.wild, 0 tot 1): zoveel keer hoger gaan ze op en neer, zoveel sneller, en zo ver deinen ze samen mee (m)
export const STROOM = { in: .080, uit: .045, wiebel: .10, op: .09, zak: .06, stil: .25, ver: 60 }; // rad/s van de ringen (.8 en .85 m/s, dus de weg ertussen verandert steeds), wiebel in m, op en neer in m, hoe diep hij zakt onder de held, en wat er van de stroom overblijft als de krokodil open of verdoofd is
const STIL = { open: 1, slik: 1, gewond: 1, suf: 1, genade: 1 }, LIGT = { slik: 1, gewond: 1, suf: 1, schuif: 1, genade: 1, dood: 1 }; // LIGT: hij is gewond of ligt in het midden, dan zakt er niets
// een plek op een stuk afval, vast aan dat stuk, en terug
export const opVlot = (P, l) => { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); return { x: P.x + l.x * c + l.z * s, y: P.y + (l.y || 0), z: P.z - l.x * s + l.z * c }; };
export const vanVlot = (P, p) => { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), x = p.x - P.x, z = p.z - P.z; return { x: x * c - z * s, y: p.y - P.y, z: x * s + z * c }; };
export const vaartOp = (P, p) => ({ x: P.v.x + P.om * (p.z - P.z), y: P.v.y, z: P.v.z - P.om * (p.x - P.x) });
// de rand bij een hoek: tussen welke twee punten zit hij, en hoe ver is het tot de rand (r, y) en tot de ring halverwege (r1, y1)
const langs = (A, B, a, r, y) => { const x0 = Math.sin(A.a) * A[r], z0 = Math.cos(A.a) * A[r], x1 = Math.sin(B.a) * B[r], z1 = Math.cos(B.a) * B[r], s = Math.sin(a), c = Math.cos(a), ex = x1 - x0, ez = z1 - z0, u = klem((s * z0 - c * x0) / (c * ex - s * ez || 1e-9), 0, 1); return [Math.hypot(x0 + ex * u, z0 + ez * u), A[y] + (B[y] - A[y]) * u]; };
const vak = (P, a) => { const L = P.rand, n = L.length; let i = n - 1; while (i >= 0 && L[i].a > a) i--; return [L[(i + n) % n], L[(i + 1) % n]]; };
export const randBij = (P, a) => { const [A, B] = vak(P, a); return langs(A, B, a, 'r', 'y')[0]; };
export const opStuk = (P, x, z, rand = 0) => { const l = vanVlot(P, { x, y: 0, z }), d = Math.hypot(l.x, l.z); return d < P.s + rand || d < P.s * 1.27 + rand && d < randBij(P, Math.atan2(l.x, l.z)) + rand; };
// hoe hoog de hoop daar is (in de wereld). Buiten de rand: de hoogte van de rand
export const hoogOp = (P, x, z) => { const l = vanVlot(P, { x, y: 0, z }), d = Math.hypot(l.x, l.z); if (d < 1e-4) return P.y; const a = Math.atan2(l.x, l.z), [A, B] = vak(P, a), [r1, y1] = langs(A, B, a, 'r1', 'y1'); if (d < r1) return P.y + y1 * d / r1; const [r, y] = langs(A, B, a, 'r', 'y'); return P.y + y1 + (y - y1) * klem((d - r1) / (r - r1), 0, 1); };
// de driehoeken van een hoop, voor het lopen en voor het beeld: midden, halverwege, rand, en een schuine zijkant onder water. Zelfde hoeken voor allebei, dus zijn voeten staan altijd precies op wat je ziet
export const hoopVorm = (P, diep) => { const n = P.rand.length, v = [0, 0, 0], ix = []; for (const [r, y, k] of [['r1', 'y1', 1], ['r', 'y', 1], ['r', null, .72]]) for (const q of P.rand) v.push(Math.sin(q.a) * q[r] * k, y ? q[y] : -diep, Math.cos(q.a) * q[r] * k); v.push(0, -diep, 0); for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = 1 + i, b = 1 + j; ix.push(0, a, b); for (const m of [0, n]) ix.push(a + m, a + n + m, b + m, b + m, a + n + m, b + n + m); ix.push(a + 2 * n, 1 + 3 * n, b + 2 * n); } return { v, ix, n }; };

export class Vlotten {
  constructor(wereld, riool) {
    this.w = wereld; this.riool = riool; this.held = null; const R = wereld.R, M = R.CoefficientCombineRule; this.van = new Map();
    this.lijst = PLATFORMS.map((P, i) => { const B = BEGIN[i], rb = wereld.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(B.x, B.y, B.z).setRotation(qy(B.yaw || 0))), V = hoopVorm(P, DIK), d = R.ColliderDesc.trimesh(new Float32Array(V.v), new Uint32Array(V.ix));
      wereld.world.createCollider(d.setFriction(.9).setFrictionCombineRule(M.Min).setRestitution(0).setRestitutionCombineRule(M.Max).setCollisionGroups(GROEP), rb); this.van.set(rb.handle, P); return { P, B, rb, i, z: 0, zv: 0 }; }); this.reset();
  }
  /* een ring golven tilt elk stuk even op als hij langskomt */
  stoot(p, kracht) { this.stoten.push({ x: p.x, z: p.z, t: 0, k: kracht }); if (this.stoten.length > 6) this.stoten.shift(); }
  reset() { this.stoten = []; this.t = 0; this.k = 1; this.hoek = { in: 0, uit: 0 }; for (const f of this.lijst) { Object.assign(f.P, { x: f.B.x, y: f.B.y, z: f.B.z, h: f.B.h, yaw: f.B.yaw || 0, v: { x: 0, y: 0, z: 0 }, om: 0 }); f.z = f.zv = 0; f.yaw = f.P.yaw; Object.assign(f.P, { last: 0, zak: 0, onder: 0, kraakt: false }); const p = { x: f.P.x, y: f.P.y, z: f.P.z }; f.rb.setTranslation(p, true); f.rb.setRotation(qy(f.P.yaw), true); f.rb.setNextKinematicTranslation(p); f.rb.setNextKinematicRotation(qy(f.P.yaw)); } }
  /* de held kent alleen de vaart van losse lichamen (voelGrond in fysica.js). Hier krijgt hij ook die van het stuk waar hij op staat, met het stuk erbij in grond.vlot */
  neemMee(held) {
    if (held.vlotten === this) return; const eerst = held.vlotten, voel = eerst ? held.voelZonder : held.voelGrond; held.vlotten = this; held.voelZonder = voel; const R = this.w.R, w = this.w.world;
    held.voelGrond = p => { const g = voel.call(held, p); if (!g || g.lijf || !this.riool.aan || Math.hypot(p.x - K.x, p.z - K.z) > K.r) return g; const h = w.castRay(new R.Ray({ x: g.punt.x, y: g.punt.y + .15, z: g.punt.z }, { x: 0, y: -1, z: 0 }), .4, true, undefined, undefined, undefined, held.lijf, c => this.van.has(c.parent()?.handle)); const P = h && this.van.get(h.collider.parent().handle); if (P) { g.vlot = P; g.v = vaartOp(P, g.punt); } return g; };
  }
  /* voor zijn voeten: een voet die op een stuk staat, blijft daarop staan */
  beeld(lijf) { const P = lijf && this.van.get(lijf.handle); return P ? P.voet ??= { beeld: { get p() { return P; }, get q() { return qy(P.yaw); } } } : null; }
  // te lang op dezelfde hoop: hij kraakt, zakt weg en komt een tijdje later weer boven. Ligt de krokodil verdoofd, dan houdt alles het
  zinkStap(held, op, o, dt) {
    /* bij de Enraged telt ook wat je erboven doet: springen op dezelfde hoop helpt niet */ if (!op && this.riool.soort === 'woest' && held && !held.zwem && !held.gepakt) { const q = held.pos(); op = this.lijst.find(f => !f.P.onder && q.y < f.P.y + 6 && opStuk(f.P, q.x, q.z))?.P || null; } const p = held?.pos(), st = o?.robot.st, vast = this.riool.film || LIGT[st] || this.riool.fase !== 'baas' || this.riool.vloed?.bezig /* tijdens de vloedgolf zakt er niets: dan moet je goed kunnen springen */, v = op ? held.snel() : null; for (const { P, B } of this.lijst) {
      const zeg = deel => this.w.ev.push({ t: 'riool', deel, P, pos: { x: P.x, y: WATER.y, z: P.z } }), hoog = B.y - WATER.y, nodig = P.id === 'midden' && LIGT[st]; if (nodig) P.last = 0; /* daar komt hij op liggen */ if (P.onder > 0) { P.onder += dt; const boven = nodig || P.onder > ZINK.weg && (P.stijgt || !p || p.y > WATER.y + 2 || Math.hypot(p.x - P.x, p.z - P.z) > P.s * 1.27 + 1.1); if (!boven) { P.zak += klem(hoog + ZINK.diep - P.zak, 0, 1.7 * dt); continue; } if (!P.stijgt) { P.stijgt = true; zeg('hoopOp'); } P.zak = Math.max(0, P.zak - (hoog + ZINK.diep) / ZINK.op * dt * (.45 + 1.1 * klem(P.zak / hoog, 0, 1))); if (P.zak <= 0) { P.onder = P.last = 0; P.stijgt = false; } continue; }
      if (op === P && !vast) { const s = Math.hypot(v.x - P.v.x, v.z - P.v.z); P.last += dt * (s > 1.2 ? ZINK.loop : 1) * (st === 'open' ? ZINK.open : 1); } else if (op !== P) P.last = Math.max(0, Math.min(P.last, ZINK.na + ZINK.lang) - 1.3 * dt); if (!P.kraakt && P.last > ZINK.na - .5) { P.kraakt = true; zeg('hoopKraakt'); } else if (P.last < ZINK.na - 1.2) P.kraakt = false;
      const u = klem((P.last - ZINK.na) / ZINK.lang, 0, 1); P.zak += klem((hoog + .12) * u ** 1.5 - P.zak, -1.2 * dt, 1.2 * dt); if (u >= 1) { P.onder = dt; P.stijgt = false; zeg('hoopOnder'); }
    }
  }
  stap(dt) {
    const held = this.held, p = held?.pos(); if (p && Math.hypot(p.x - K.x, p.z - K.z) > STROOM.ver) return; const o = this.w.vijanden?.cirkels.find(C => C.id === 'krokodil')?.robots[0], film = this.riool?.film?.soort === 'bom' || this.riool?.film?.soort === 'woesteind', wil = STIL[o?.robot.st] ? STROOM.stil : 1; this.k = film ? 0 : this.k + klem(wil - this.k, -.9 * dt, .5 * dt); /* in het filmpje met de bom liggen de hopen stil: daar staan zijn voeten vast */
    const wild = this.riool?.wild || 0; this.zee = (this.zee || 0) + dt * (1 + WILD.tik * wild); const Z = this.zee; const k = this.k, t = this.t += dt * k; this.hoek.in += STROOM.in * k * dt; this.hoek.uit += STROOM.uit * k * dt; const op = held?.opGrond ? held.grond?.vlot : null;
    for (const s of this.stoten) { const a = s.t; s.t += dt; for (const f of this.lijst) { const d = Math.hypot(f.P.x - s.x, f.P.z - s.z) / 7.5; if (d >= a && d < s.t) f.zv += s.k * Math.exp(-d * .55) * (f.P.id === 'midden' ? .5 : 1); } } while (this.stoten[0]?.t > 5) this.stoten.shift();
    this.zinkStap(held, op, o, dt); for (const f of this.lijst) {
      const { P, B, i } = f, oud = { x: P.x, y: P.y, z: P.z }; f.zv += ((op === P ? -STROOM.zak : 0) - f.z) * 40 * dt - f.zv * 7 * dt; f.z += f.zv * dt;
      if (P.id === 'midden') P.om = .05 * k; else { const ring = P.id.startsWith('in') ? 'in' : 'uit', r = B.r + STROOM.wiebel * Math.sin(t * .37 + i * 1.9), h = B.h + this.hoek[ring] + STROOM.wiebel / B.r * (Math.sin(t * .29 + i * 2.7) - Math.sin(i * 2.7)); P.h = h - TAU * Math.round(h / TAU); P.x = K.x + Math.sin(h) * r; P.z = K.z + Math.cos(h) * r; P.om = (i % 2 ? 1 : -1) * (.035 + .012 * (i % 3)) * k; }
      f.yaw += P.om * dt; P.yaw = f.yaw; P.y = B.y - P.zak + f.z + STROOM.op * (P.id === 'midden' ? .4 : 1) * (Math.sin(t * .9 + i * 2.3) - Math.sin(i * 2.3)) * .5 * (1 + (WILD.op - 1) * wild) + WILD.zee * wild * Math.sin(Z * 1.1 + P.x * .16 + P.z * .11); P.v = { x: (P.x - oud.x) / dt, y: (P.y - oud.y) / dt, z: (P.z - oud.z) / dt };
      if (Math.hypot(P.v.x, P.v.z) > 3) P.v = { x: 0, y: 0, z: 0 }; /* de eerste stap na een reset */ f.rb.setNextKinematicTranslation({ x: P.x, y: P.y, z: P.z }); f.rb.setNextKinematicRotation(qy(P.yaw));
    }
  }
}
