// Afremmen in de sprint: laat hij de stick los of trekt hij hem naar achteren, dan glijdt hij als een voetballer over de grond en remt hij met zijn hand.
// Hier staan alleen de regels: wanneer het begint, hoe hard hij remt en wanneer hij weer staat. De houding staat in slidinghouding.js.
import { CFG } from './fysica.js';
export const SLIDING = { vanaf: 10, wacht: .05, rem: 23, op: .25, weer: .20, om: -.5, voet: .80, knie: .56, muurRem: 200, zwaar: 60, los: .3 }; // vanaf = m/s. wacht = zo lang mag de stick even door het midden. rem = m/s2. op = zo lang voor het einde duwt hij zich omhoog. weer = zo snel staat hij als de stick weer naar voren gaat. voet = hoe ver zijn voorste voet voor hem uit is, knie = hoe ver hij daar tegen een muur op inveert
const klem = (x, a, b) => Math.max(a, Math.min(b, x));

export const SlidingRegels = {
  slidingKan() { return this.opGrond && !this.laag && !this.hurk && !this.haak && !this.slag && !this.klap && !this.aanval && !this.steek && !this.klim && !this.duik && this.rolT <= 0 && this.dashT <= 0 && !this.trapS?.op && !this.balk && this.omverT <= 0 && this.wankelT <= 0 && this.struikelT <= 0 && !this.vastP; },
  // elke stap, nog voor dash, rol en sprong. mag = hoe ver de stick echt geduwd is
  stapSliding(dt, i, p, v, inp, mag) {
    const c = SLIDING, g = this.grond, s = g ? Math.hypot(v.x - g.v.x, v.z - g.v.z) : Math.hypot(v.x, v.z); let q = this.sliding; this.slidingHoud = false;
    if (this.sprintAan && this.sprintK > .5) this.sprintNa = c.los; else if (i.sprint1 || i.mik !== undefined || this.haak || this.klim || this.rolT > 0) this.sprintNa = 0; else if (this.opGrond) this.sprintNa = (this.sprintNa || 0) - dt; /* in de lucht onthoudt hij dat hij rende: dan komt hij glijdend neer */
    if (!q) {
      if (!(this.sprintNa > 0) || s <= c.vanaf || !this.slidingKan()) { this.slidingW = 0; return; }
      const mee = inp && mag >= .15 ? (inp.x * v.x + inp.z * v.z) / s : null; if (mee !== null && mee > c.om) { this.slidingW = 0; return; }
      this.slidingW = (this.slidingW || 0) + dt; if (mee === null && this.slidingW < c.wacht) { this.slidingHoud = true; return; }
      q = this.sliding = { t: 0, d: { x: (v.x - g.v.x) / s, z: (v.z - g.v.z) / s }, s0: s, s, a: c.rem, op: null, los: 0, muur: 9 }; this.vang = this.vl = null; this.zijT = this.achterT = this.naT = 0; this.zetLaag(true); this.slidingN = (this.slidingN || 0) + 1; this.ev.push({ t: 'sliding', deel: 'in', s });
    }
    q.t += dt; q.s = s; this.kijkSlot = Math.max(this.kijkSlot, dt * 2); this.kijk = { ...q.d }; if (q.t > .25 && !q.op?.weer) this.vaartN = 0;
    const vrij = this.hoofdVrij(), weg = (this.springBuf > 0 && vrij) || i.rol1 || i.haak1 || i.dash1 && this.dashWacht <= 0; if (weg || this.klim || this.omverT > 0 || this.wankelT > 0) return this.slidingUit(); // springen, dash, rol en haak gaan altijd voor
    if (!this.opGrond) { if ((q.los += dt) > .06) this.slidingUit(); return; } q.los = 0; if (this.trapS?.op) return this.slidingUit(); if (s > 1) { const x = (v.x - g.v.x) / s, z = (v.z - g.v.z) / s; if (x * q.d.x + z * q.d.z > .3) { const k = 1 - Math.exp(-14 * dt), l = Math.hypot(q.d.x + (x - q.d.x) * k, q.d.z + (z - q.d.z) * k); q.d = { x: (q.d.x + (x - q.d.x) * k) / l, z: (q.d.z + (z - q.d.z) * k) / l }; } }
    const mee = inp && mag > .3 ? inp.x * q.d.x + inp.z * q.d.z : null; q.om = mee !== null && mee <= c.om;
    if (mee !== null && !q.om && vrij && !(q.op?.weer)) { q.op = { t: q.op ? q.op.t / q.op.T * c.weer : 0, T: c.weer, weer: true }; this.zetLaag(false); this.ev.push({ t: 'sliding', deel: 'op', weer: true, s }); }
    else if (!q.op && s <= q.a * c.op) { if (vrij) { q.op = { t: 0, T: c.op, weer: false }; this.zetLaag(false); this.ev.push({ t: 'sliding', deel: 'op', weer: false, om: q.om, s }); } else if (s < 2.4) return this.slidingUit(); } // te laag om op te staan: gehurkt verder, net als na een rol
    if (q.op && (q.op.t += dt) >= q.op.T) { const om = q.om; this.slidingUit(); if (om) this.keerW = 0; }
  },
  slidingUit() { if (!this.sliding) return; const s = this.sliding.s; this.sliding = null; this.slidingW = 0; this.sprintNa = 0; this.kijkSlot = 0; if (this.laag) { if (this.hoofdVrij()) this.zetLaag(false); else this.hurk = true; } this.ev.push({ t: 'sliding', deel: 'uit', s }); },
  // zijn snelheid over de grond: gelijkmatig minder. Bergaf komt er vaart bij, bergop gaat er extra af. Een muur vangt hij op met zijn voorste voet
  slidingV(rx, rz, dt) {
    const c = SLIDING, q = this.sliding, g = this.grond, hn = g.helling || g.n; rx += CFG.g * hn.x * hn.y * dt; rz += CFG.g * hn.z * hn.y * dt; const s = Math.hypot(rx, rz); if (s < 1e-4) return [0, 0]; q.a = Math.max(6, c.rem - CFG.g * hn.y * (hn.x * q.d.x + hn.z * q.d.z)); let a = q.op?.weer ? 0 : c.rem;
    const m = this.slidingMuur(c.voet + .1 + s * s / (2 * c.muurRem) + s * dt); q.muur = m; if (m < 9) { const nodig = s * s / (2 * Math.max(.02, m - c.knie)); if (nodig > c.muurRem) { a = Math.max(a, nodig); if (!q.raak) { q.raak = true; this.ev.push({ t: 'sliding', deel: 'muur', s }); } } }
    if (q.raak && m < c.knie + .05) return [0, 0]; const n = Math.max(0, s - a * dt) / s * this.slidingTik(s); return [rx * n, rz * n];
  },
  // kleine losse dingen schopt hij met zijn voorste voet opzij: hoe zwaarder, hoe meer vaart het hem kost
  slidingTik(s) {
    const q = this.sliding, p = this.pos(), y = p.y - this.grond.afst, z = { x: q.d.z, z: -q.d.x }; let rest = 1; if (s < 2) return 1;
    for (const o of this.wereld.los || []) { if (!(o.m < SLIDING.zwaar) || o.pop || o.stuk > 0 || q.getikt?.includes(o)) continue; const t = o.rb.translation(), dx = t.x - p.x, dz = t.z - p.z, voor = dx * q.d.x + dz * q.d.z, opzij = dx * z.x + dz * z.z; if (t.y - y > .9 + o.half || t.y < y - .5 || voor < 0 || voor > SLIDING.voet + o.half + s * .02 || Math.abs(opzij) > o.half + .28) continue;
      (q.getikt ??= []).push(o); const k = (Math.sign(opzij) || (q.getikt.length % 2 ? 1 : -1)) * (.55 + .35 * Math.min(1, Math.abs(opzij) / .3)), l = Math.hypot(1, k), n = s * (1.25 - .008 * o.m) + 1; o.rb.setLinvel({ x: (q.d.x + z.x * k) / l * n, y: 1.6 + 40 / (o.m + 10), z: (q.d.z + z.z * k) / l * n }, true); o.rb.setAngvel({ x: q.d.z * 4, y: k * 5, z: -q.d.x * 4 }, true); if (!this.naLos) { this.geenBots(o.rb, true); this.naLos = { b: o.rb, t: .35 }; } rest *= 60 / (60 + o.m * .5); this.ev.push({ t: 'sliding', deel: 'tik', s, m: o.m }); }
    return rest;
  },
  // hoe ver is het tot iets waar hij niet doorheen kan? Een helling en kleine losse dingen tellen niet
  slidingMuur(l) {
    const p = this.pos(), q = this.sliding, g = this.grond, y = p.y - g.afst + .26, h = this.world.castRayAndGetNormal(new this.R.Ray({ x: p.x, y, z: p.z }, { x: q.d.x, y: 0, z: q.d.z }), l, true, undefined, undefined, undefined, this.lijf, k => { const b = k.parent(); return !b?.isDynamic() || (this.wereld.van?.(b)?.m ?? 0) > SLIDING.zwaar; });
    return h && h.timeOfImpact > 1e-3 && Math.abs(h.normal.y) < .5 ? klem(h.timeOfImpact, .1, 9) : 9;
  }
};
