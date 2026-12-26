// De vloedgolf van de Enraged Robo Croc: hij duikt boos onder, en een hoge ring van water rolt de hele kamer door. Eerst 1, dan 2, dan 3. Je komt er alleen met een dubbele sprong op tijd overheen. Raakt hij je, dan spoel je het water in: geen schade, maar de krokodil komt achter je aan.
// Alleen regels, geen three.js. De getallen staan in VLOED in woest.js, hoe hij eruitziet in vloedbeeld.js, de sprong van de krokodil in krokodil.js (golfStap).
import { CFG } from './fysica.js';
import { KAMERS, PLATFORMS, RANDEN, WATER } from './rioolkaart.js';
import { VLOED as V } from './woest.js';
import { hoogOp, opStuk } from './vlot.js';
const K = KAMERS.baas, klem = (x, a, b) => Math.max(a, Math.min(b, x)), opKade = (x, z, m = 0) => RANDEN.some(k => { const s = Math.sin(k.h), c = Math.cos(k.h), a = x - K.x, b = z - K.z; return a * s + b * c > k.r0 - m && Math.abs(a * c - b * s) < k.b / 2 + m; });
// waar de golf overheen rolt: het water, een hoop of de kade
export const grond = (x, z) => { if (opKade(x, z)) return 0; const P = PLATFORMS.find(P => !P.onder && opStuk(P, x, z)); return P ? Math.max(WATER.y, hoogOp(P, x, z)) : WATER.y; };
export class Vloed {
  constructor(riool) { this.R = riool; this.reset(); }
  reset() { this.L = []; this.rij = []; this.top = -99; this.topT = 0; }
  get bezig() { return this.L.length > 0 || this.rij.length > 0; }
  zeg(deel, p, meer) { this.R.w.ev.push({ t: 'riool', deel, pos: { x: p.x, y: p.y ?? WATER.y, z: p.z }, ...meer }); }
  // n golven na elkaar, vanaf waar hij neerplonst
  begin(p, n) { for (let i = 0; i < n; i++) this.rij.push({ t: i * V.tussen, x: p.x, z: p.z, n: i + 1, van: n }); }
  stap(held, dt) {
    for (const r of this.rij) r.t -= dt; while (this.rij[0]?.t <= 0) { const r = this.rij.shift(), w = { x: r.x, z: r.z, r: V.van, t: 0, n: r.n, van: r.van }; const p = held?.pos(); w.af = p ? Math.hypot(p.x - w.x, p.z - w.z) - w.r : 0; this.L.push(w); this.R.vlotten.stoot?.({ x: r.x, z: r.z }, 1.7); this.zeg('vloed', r, { n: r.n, van: r.van }); }
    const p = held?.pos(); if (p) { this.topT -= dt; if (p.y > this.top || this.topT <= 0) { this.top = p.y; this.topT = V.gul; } } for (const w of this.L) { if (w.wacht > 0 && p) { w.wacht -= dt; if (this.voet(p) >= w.nodig) { w.wacht = 0; this.zeg('vloedOver', p, { ruim: 0 }); } else if (w.wacht <= 0) this.pak(held, p, w); } w.t += dt; w.r += V.snel * dt; if (!p) continue; const af = Math.hypot(p.x - w.x, p.z - w.z) - w.r, was = w.af; w.af = af; if (was > 0 && af <= 0 && !w.gehad) { w.gehad = true; this.raakt(held, p, w); } }
    const einde = w => Math.hypot(w.x - K.x, w.z - K.z) + K.r; this.L = this.L.filter(w => w.r < einde(w) + 1);
  }
  // de voorkant komt langs. Zijn zijn voeten hoog genoeg?
  raakt(held, p, w) {
    if (held.flauw || held.gepakt || Math.hypot(p.x - K.x, p.z - K.z) > K.r + 1.5) return; const l = Math.hypot(p.x - w.x, p.z - w.z) || 1, d = { x: (p.x - w.x) / l, z: (p.z - w.z) / l };
    if (held.zwem) { held.zwem.duw = { x: d.x * V.sleur, z: d.z * V.sleur }; held.zwem.vy = 3.2; this.zeg('vloedRaak', p, { zwem: true }); return; }
    const nodig = grond(p.x, p.z) + V.hoog; if (this.voet(p) >= nodig) { this.zeg('vloedOver', p, { ruim: this.voet(p) - nodig }); return; } if (!held.opGrond) { w.wacht = V.gul; w.nodig = nodig; return; } this.pak(held, p, w);
  }
  // een klein beetje te vroeg of te laat telt ook: de hoogste plek van zijn voeten vlak ervoor (of vlak erna) geldt. Met een gewone sprong haal je het toch nooit
  voet(p) { return Math.max(p.y, this.top) - CFG.zweefhoogte; }
  pak(held, p, w) { const l = Math.hypot(p.x - w.x, p.z - w.z) || 1; if (held.zwem || held.gepakt || held.flauw) return; this.zeg('vloedRaak', p, {}); this.spoel(held, p, { x: (p.x - w.x) / l, z: (p.z - w.z) / l }); }
  // hij spoelt eraf: met een boog naar open water, zo veel mogelijk met de golf mee, maar nooit op een andere hoop, op de kade of tegen de muur
  spoel(held, p, d) {
    let b = null; const a0 = Math.atan2(d.x, d.z); for (let i = 0; i < 24; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12; for (let l = 3; l < 14; l += .5) { const x = p.x + Math.sin(a) * l, z = p.z + Math.cos(a) * l; if (Math.hypot(x - K.x, z - K.z) > K.r - 2.5) break; if (opKade(x, z, 1) || PLATFORMS.some(P => opStuk(P, x, z, 1.2))) continue; const s = l + Math.ceil(i / 2) * 1.1; if (!b || s < b.s) b = { s, x, z, l }; break; } }
    held.los(); held.aanvalWeg?.(); held.klapWeg?.(); if (held.rolT > 0 || held.laag) { held.stopRol?.(); held.zetLaag?.(false); } Object.assign(held, { slag: null, blok: null, prik: null, kwak: null, steek: null, mantel: null, dashT: 0, zweeft: false, boog: null, duik: null, klim: null, sliding: null, vastP: null });
    if (!b) b = { x: K.x + (p.x - K.x) * .8, z: K.z + (p.z - K.z) * .8, l: 3 }; const T = klem(.55 + b.l * .035, .6, 1.05), e = WATER.y - .2 - p.y, vy = e / T + CFG.g * T / 2; held.vrijT = Math.max(held.vrijT || 0, .2); held.spoelT = T + .12; held.spoelV = { x: (b.x - p.x) / T, z: (b.z - p.z) / T }; const v = { ...held.spoelV, y: vy }; Object.assign(held, { opGrond: false, grond: null, luchtT: .2, gesprongen: true, sprongT: 0, luchtDash: true, dubbel: true, stilDood: false }); held.lijf.setLinvel(v, true); held.kijk = { x: -d.x, z: -d.z }; held.front = { ...held.kijk }; held.ev.push({ t: 'zwem', deel: 'gegooid' });
  }
}
