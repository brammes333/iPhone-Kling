// De brokstukken in de eerste buis als je op de golf ligt: planken, buizen en vaten die voor je naar beneden komen, en stukken die uit het plafond zakken. Regels, dus zonder three.js.
// Waar ze komen staat in rioolkaart.js (BROKKEN), hoe ze eruitzien in brokbeeld.js. Ze komen pas los als je op de golf zit, en altijd zo ver voor je dat je er nog omheen kunt. Wie rent heeft er geen last van: wat er dan nog ligt schopt hij opzij.
import { BROKKEN, BUIS, BUIZEN, bodemY } from './rioolkaart.js';
const A = BUIZEN[0], klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const BROK = {
  los: [27, 14],                                // zoveel meter voor hem komt iets los, en dichterbij dan dit niet meer
  half: { vat: .50, plank: .85, buis: 1.0, hang: .80 }, dik: { vat: .40, plank: .08, buis: .17, hang: 0 }, // hoe breed (half), en hoe hoog het midden boven de vloer ligt
  lijf: .30, hang: [4.6, 1.84],                 // hoe breed hij zelf is (half), en hoe hoog de onderkant van een hangend stuk zit: eerst en daarna
  mee: .55                                      // het water neemt een drijvend stuk mee met zoveel van zijn vaart: hij haalt het in
};
export class Brokken {
  constructor(riool) { this.r = riool; this.L = BROKKEN.map(([l, zij, soort], i) => ({ i, l0: l, z0: zij, soort, half: BROK.half[soort], dik: BROK.dik[soort] })); this.heel(); }
  // alles weer op zijn plek
  heel() { for (const b of this.L) Object.assign(b, { st: b.soort === 'hang' ? 'hoog' : 'weg', l: b.l0, zij: b.z0, y: b.soort === 'hang' ? BROK.hang[0] : 0, vy: 0, vl: 0, vz: 0, t: 0, raakt: false, raakT: 9, geweest: false, w: 0 }); this.rustig = true; }
  plek(b) { return { x: A.p.x + Math.cos(A.yaw) * b.zij + Math.sin(A.yaw) * b.l, y: A.y + b.y, z: A.p.z + Math.cos(A.yaw) * b.l - Math.sin(A.yaw) * b.zij }; }
  // l en zij = waar hij is, g = de golf
  stap(held, l, zij, g, dt) {
    const S = held.sleur; if (S) this.rustig = false; if (this.rustig) return; const water = (S ? S.hg : 1.1) - .10;
    for (const b of this.L) {
      if (b.geweest) continue; b.t += dt; b.raakT += dt; const dl = b.l - l, dz = b.zij - zij;
      if (b.st === 'hoog' || b.st === 'weg') { if (S && dl < BROK.los[0] && dl > BROK.los[1]) { b.t = 0; b.vy = 0; if (b.st === 'hoog') b.st = 'zakt'; else { b.st = 'valt'; b.y = BUIS.cy + Math.sqrt(BUIS.R ** 2 - b.zij ** 2) - .5; } this.r.zeg('brokLos', { b, pos: this.plek(b) }); } continue; }
      if (b.st === 'zakt') { b.vy -= 20 * dt; b.y += b.vy * dt; if (b.y < BROK.hang[1]) { b.y = BROK.hang[1]; b.st = 'hangt'; b.raakT = 0; b.w = .35; this.r.zeg('brokHangt', { b, pos: this.plek(b) }); } }
      else if (b.st === 'valt') { b.vy -= 20 * dt; b.y += b.vy * dt; b.l += b.vl * dt; b.zij = klem(b.zij + b.vz * dt, -3, 3); const v = bodemY(b.zij) + b.dik; if (b.y < v) { b.y = v; const hard = -b.vy; b.vy = hard > 4 ? hard * .28 : 0; b.vl *= .4; b.vz *= .4; if (hard > 3) this.r.zeg('brokValt', { b, hard, pos: this.plek(b) }); if (!b.vy) b.st = 'ligt'; } }
      else if (b.st === 'drijft') { b.y += (water + .06 * Math.sin(b.t * 5 + b.i) - b.y) * (1 - Math.exp(-9 * dt)); b.vl += (BROK.mee * (S?.v ?? g?.v ?? 0) - b.vl) * (1 - Math.exp(-4 * dt)); b.vz *= Math.exp(-1.5 * dt); b.l += b.vl * dt; b.zij = klem(b.zij + b.vz * dt, -3.1, 3.1); }
      if (b.st !== 'drijft' && b.st !== 'hangt' && b.st !== 'zakt' && g && g.langs > b.l - .1) { b.st = 'drijft'; b.t = 0; b.vl = 0; } /* het water tilt het op */
      if (!b.raakt && Math.abs(dz) < b.half + BROK.lijf) {
        if (S && dl < .8 && dl > -.5 && (b.st !== 'hangt' || held.pos().y + .55 > A.y + b.y)) { b.raakt = true; b.raakT = 0; b.w = 1; const kant = dz >= 0 ? 1 : -1; b.vz = kant * 3; b.vl = S.v; held.golfBots(this.plek(b), kant); this.r.zeg('brokRaak', { b, pos: this.plek(b), soort: b.soort }); }
        else if (!S && b.st === 'ligt' && Math.abs(dl) < .6 && held.pos().y < A.y + 1.5) { b.raakt = true; b.st = 'valt'; b.w = .5; b.vy = 3.4; b.vz = (dz >= 0 ? 1 : -1) * 4; b.vl = Math.max(2, held.snel().z * .8); this.r.zeg('brokSchop', { b, pos: this.plek(b), soort: b.soort }); }
      }
      if (b.l < l - 12) { b.geweest = true; b.st = 'weg'; }
    }
  }
}
