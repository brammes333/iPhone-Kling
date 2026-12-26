// Het pakketje met leven bij de krokodil. Heb je nog minder dan de helft over, dan valt er een keer per gevecht een op een drijvende hoop waar je heen kunt springen. Loop je ertegenaan, dan krijg je leven terug.
// Alleen regels, dus zonder three.js. De getallen staan in PAKKET in rioolkaart.js, hoe hij eruitziet in pakketvorm.js.
import { MIJ } from './robotwaarden.js';
import { PAKKET as Q, PLATFORMS } from './rioolkaart.js';
import { hoogOp, opStuk, opVlot } from './vlot.js';
import { KAMERS } from './rioolkaart.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x));

export class Pakket {
  constructor(wereld) { this.w = wereld; this.reset(); }
  // een nieuw gevecht: dan mag er weer een komen
  // kade: bij de Enraged ligt hij er vanaf het begin, op de kade waar je binnenkomt. Je bepaalt zelf wanneer je hem haalt
  opKade() { this.reset(); this.was = true; this.st = 'ligt'; this.t = 1; this.kade = { x: KAMERS.baas.x + 2.9, y: Q.boven, z: KAMERS.baas.z - 25.3 }; this.p = { ...this.kade }; }
  reset() { this.kade = null; this.st = 'weg'; this.t = this.wacht = 0; this.was = false; this.P = this.p = null; }
  zeg(deel) { this.w.ev.push({ t: 'pakket', deel, pos: { ...this.p } }); }
  // de hoop die het makkelijkst te springen is. Nooit die waar je al op staat, en nooit het midden: daar komt de krokodil liggen. nood = ook als het een verre sprong is
  kies(p, hier, nood) { let best = null, m = nood ? 1e9 : Q.gat; for (const P of PLATFORMS) { if (P === hier || P.id === 'midden' || P.onder || P.zak > .2) continue; const l = Math.hypot(P.x - p.x, P.z - p.z) - (hier ? Math.hypot(hier.x - p.x, hier.z - p.z) : 0) - P.s - (hier ? hier.s : 0); if (l < m) { m = l; best = P; } } return best; }
  plek(op = 0) { if (this.kade) return { ...this.kade }; const P = this.P, q = opVlot(P, { x: 0, y: 0, z: 0 }); return { x: q.x, y: hoogOp(P, q.x, q.z) + Q.boven + op, z: q.z }; }
  stap(held, dt, aan) {
    if (!aan || !held) { if (this.st !== 'weg' && !this.kade) { this.st = 'weg'; this.P = null; } return; } const p = held.pos(); this.t += dt;
    if (this.st === 'weg') {
      if (this.was || held.flauw || !(held.leven > 0) || held.leven >= MIJ.leven * Q.onder) { this.wacht = 0; return; } this.wacht += dt; if (this.wacht < .6) return;
      const hier = held.grond?.vlot || PLATFORMS.find(P => opStuk(P, p.x, p.z)) || null, P = this.kies(p, hier, this.wacht > Q.geduld); if (!P) return; this.was = true; this.P = P; this.st = 'valt'; this.t = 0; this.p = this.plek(Q.hoog); this.zeg('komt'); return;
    }
    if (this.P?.onder) { const P = this.kies(p, held.grond?.vlot, true); if (P) { this.P = P; this.st = 'valt'; this.t = 0; } } /* zijn hoop is gezonken: dan naar een andere */
    if (this.st === 'valt') { const u = klem(this.t / Q.val, 0, 1); this.p = this.plek(Q.hoog * (1 - u * u)); if (u >= 1) { this.st = 'ligt'; this.t = 0; this.zeg('land'); } return; }
    this.p = this.plek(); if (held.flauw || held.leven >= MIJ.leven || Math.hypot(p.x - this.p.x, p.z - this.p.z) > Q.pak || Math.abs(p.y - this.p.y) > 1.7) return; this.zeg('pak'); held.genees(Q.leven, { ...this.p }); this.st = 'weg'; this.P = this.kade = null;
  }
}
