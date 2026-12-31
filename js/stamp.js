// De neushoorn stampt: hij gaat op zijn achterpoten staan en slaat dan met zijn hele gewicht zijn voorhoeven op de grond. Daar rolt een golf vandaan waar je overheen moet springen.
// Hier staan de regels: wanneer hij stampt, waar de golf is, wie hij raakt en wat de neushoorn daarna doet. Getallen in robotwaarden.js (NEUSHOORN.stamp en MIJ), het beeld in stampbeeld.js, het verdoofd zijn in heldleven.js.
import { NEUSHOORN } from './robotwaarden.js';
import { CFG } from './fysica.js';
import { draai, gezien, glad, kort, yawQ, zetV } from './robotgang.js';
const W = NEUSHOORN.stamp, HOEF = NEUSHOORN.hoef, G = Math.PI / 180, klem = (x, a, b) => Math.max(a, Math.min(b, x));

export const StampRegels = {
  // tussen zijn hoorn en het stormen in is dit zijn vaste aanval. Dichterbij en verder weg wisselt hij af. Nooit twee keer achter elkaar
  stampWil(o, g, R) {
    const r = o.robot; if (g.l < W.van || g.l > W.tot || Math.abs(kort(g.yaw - r.yaw)) > W.hoek * G || r.vorig === 'stamp' || R.tijd - (r.stampT ?? -99) < W.tussen) return false;
    return !!r.vorig || g.l >= NEUSHOORN.stootVer && g.l <= NEUSHOORN.stormVer;
  },
  stampBegin(o, R) { const r = o.robot; R.neem(o); r.vorig = 'stamp'; r.stampT = R.tijd; r.stampK = false; R.naar(o, 'steiger'); R.zeg(o, 'steiger'); },
  stampStap(o, dt, R, held, g, staan) {
    const r = o.robot, t = r.t, q = o.rb.translation(); staan(40);
    if (r.st === 'steiger') { if (t < W.op * .7) draai(o, g.yaw, NEUSHOORN.draai, dt); o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, W.op * .6, t); if (t >= W.op) R.naar(o, 'stamp'); return; }
    if (r.st === 'stamp') {
      r.oog = 1 - glad(W.val, W.val + .4, t); if (!r.stampK && t >= W.val) { r.stampK = true; const p = { x: q.x + Math.sin(r.yaw) * W.voor, y: q.y - o.hy, z: q.z + Math.cos(r.yaw) * W.voor }; R.golven.push({ o, C: r.C, p, r: 0, t: 0, raak: false, n: R.golfN = (R.golfN || 0) + 1 }); R.zeg(o, 'stamp', { pos: p }); }
      if (t >= W.val + W.open) { r.oog = 0; R.geef(o, NEUSHOORN.pauze); R.naar(o, 'loop'); } return;
    }
    // de golf heeft je geraakt en je staat dichtbij: hij pakt je. Achter of naast hem met zijn poot, anders draait hij zich naar je toe, stapt naar voren en stoot
    if (held.flauw) { r.oog = 0; R.geef(o, NEUSHOORN.pauze); R.naar(o, 'loop'); return; } r.oog = glad(0, .4, t); r.pakH ??= this.achter(o, held.pos()) && this.hoefBij(o, held.pos());
    if (r.pakH) { if (t >= W.raak - HOEF.op - HOEF.voor) this.hoefBegin(o, R); return; }
    const recht = draai(o, g.yaw, W.keer, dt), k = recht < .7 ? klem((g.l - W.bij) * 7, 0, W.stap) : 0, [x, z] = R.binnen(o, Math.sin(r.yaw) * k, Math.cos(r.yaw) * k, 2.6); zetV(o, x, z); o.rb.setRotation(yawQ(r.yaw), true); if (t >= W.raak - .07) { r.raak = false; R.naar(o, 'stoot'); R.zeg(o, 'stoot'); }
  },
  // de golf heeft je geraakt
  stampRaak(o, R, held) { const r = o.robot; if (r.st !== 'stamp' && r.st !== 'loop') return; if (gezien(o, held.pos()).l < W.pak) { R.geef(o); R.neem(o); r.pakH = null; R.naar(o, 'pak'); R.zeg(o, 'pak'); } else r.naT = Math.max(r.naT, held.verdoofT + W.adem); }
};

// de golven die nu over de grond rollen. Hij raakt je pas als hij echt bij je voeten is, stopt bij een muur en gaat niet over de lijn van zijn cirkel
/* hoe hoog hij is op r meter van het midden: die van de octopus begint laag en wordt steeds hoger */ export const golfHoog = (D, r) => D.groei ? D.laag + (D.hoog - D.laag) * Math.min(1, r / D.groei) : D.hoog;
export function golvenStap(R, held, dt) {
  const p = held.pos(), voet = p.y - CFG.zweefhoogte; for (const g of R.golven) {
    const D = g.D || W.golf; /* de octopus heeft een eigen, veel grotere golf */ g.t += dt; const was = g.r; g.r += D.snel * dt; if (g.r > D.ver) { g.weg = true; continue; } if (g.raak) continue; const l = Math.hypot(p.x - g.p.x, p.z - g.p.z); if (l > g.r + D.dik / 2 || l < was - D.dik / 2 || Math.hypot(p.x - g.C.x, p.z - g.C.z) > g.C.r) continue;
    const h = R.w.world.castRay(new R.w.R.Ray({ x: p.x, y: voet + .6, z: p.z }, { x: 0, y: -1, z: 0 }), 4, true, undefined, undefined, undefined, undefined, k => !k.parent()?.isDynamic()), y = h ? voet + .6 - h.timeOfImpact : -99; if (Math.abs(y - g.p.y) > 1.2 || voet - y > golfHoog(D, l)) continue; if (l > .3 && R.muurTussen({ x: g.p.x, y: g.p.y + .3, z: g.p.z }, { x: p.x, y: y + .3, z: p.z })) continue;
    const d = l > .05 ? { x: (p.x - g.p.x) / l, z: (p.z - g.p.z) / l } : { x: 0, z: 1 }, hoe = held.krijgGolf({ pos: { x: p.x - d.x * .2, y: y + .1, z: p.z - d.z * .2 }, richt: d }); if (hoe === 'niets') continue; g.raak = true; if (hoe === 'verdoofd') g.o.robot.S.stampRaak(g.o, R, held);
  }
  if (R.golven.some(g => g.weg)) R.golven = R.golven.filter(g => !g.weg);
}
