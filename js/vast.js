// Nooit vastzitten in het riool. Ligt hij zwemmend op iets vasts, dan staat hij op. En het vangnet: kan hij een tel lang niets doen, dan staat hij weer op de dichtstbijzijnde vaste plek.
// Alleen regels, dus zonder three.js. riool.js roept vastStap elke stap aan, na het water.
import { KAMERS, PLATFORMS, WATER } from './rioolkaart.js';
import { hoogOp, opStuk } from './vlot.js';
export const VAST = { T: 1, beweegt: .12, op: .45 }; // zoveel tellen niets kunnen doen, zoveel meter telt als bewegen, en zo lang duurt het opstaan uit het water
const K = KAMERS.baas, LIGT = { slik: 1, gewond: 1, suf: 1, schuif: 1, genade: 1, dood: 1 };

export const VastRegels = {
  // vaste grond of een hoop afval vlak onder hem: { y, P } of null. Losse dingen en monsters tellen niet
  vloerBij(held, p, op = .4, lang = 1.1) {
    const W = this.w, h = W.world.castRayAndGetNormal(new W.R.Ray({ x: p.x, y: p.y + op, z: p.z }, { x: 0, y: -1, z: 0 }), lang, true, undefined, undefined, undefined, held.lijf, c => !c.parent()?.isDynamic() && !W.van?.(c.parent())); if (!h || h.timeOfImpact < 1e-3 || h.normal.y < .55) return null;
    return { y: p.y + op - h.timeOfImpact, P: this.vlotten.van.get(h.collider.parent()?.handle) || null };
  },
  // opstaan waar hij ligt
  zwemOp(held, p, g) {
    const k = held.kijk; held.zwemKlim({ x: p.x, y: g.y, z: p.z, op: g.y, n: { x: -k.x, z: -k.z }, P: g.P }, p); const m = held.mantel; m.T = VAST.op; m.naar = { x: p.x, y: g.y + .985, z: p.z }; m.rand = { x: p.x + k.x * .4, y: g.y, z: p.z + k.z * .4, n: { x: -k.x, y: 0, z: -k.z } };
  },
  vastStap(held, p, dt) {
    const V = this.vastZit ??= { t: 0, x: 0, y: 0, z: 0 }, z = held.zwem, vrij = () => { V.t = 0; V.x = p.x; V.y = p.y; V.z = p.z; }; if (this.film || held.flauw || held.gepakt || held.mantel || held.sleur) return vrij();
    if (z && z.t > .15) { const g = this.vloerBij(held, p); if (g && g.y > z.w.y - .1 && !(g.P?.onder)) { this.zwemOp(held, p, g); return vrij(); } }
    /* onder of in een hoop geduwd, of ergens hangen zonder dat er iets beweegt */
    const in_ = z && PLATFORMS.some(P => !P.onder && Math.abs(p.y - P.y) < 2.2 && opStuk(P, p.x, p.z, -.3)), st = z?.stroom || { x: 0, z: 0 }, klem_ = z && !z.rand && Math.hypot(z.vx + st.x, z.vz + st.z) > .8, /* hij zwemt ergens tegenaan en komt niet weg */ hangt = !z && !held.opGrond && !held.klim && !held.haak && !held.aanval && !held.klap && !held.steek && !held.prik && !held.vlucht;
    if (!in_ && (!hangt && !klem_ || Math.hypot(p.x - V.x, p.y - V.y, p.z - V.z) > VAST.beweegt)) return vrij(); V.t += dt; if (V.t < VAST.T) return;
    vrij(); const q = this.vastePlek(p); this.zetHeld(held, q, held.leven);
  },
  // de dichtstbijzijnde plek waar hij zeker kan staan: bij de krokodil een hoop afval, verderop de laatste goede plek
  vastePlek(p) {
    if (Math.hypot(p.x - K.x, p.z - K.z) < K.r + .5) { const st = this.w.vijanden?.cirkels.find(C => C.id === 'krokodil')?.robots[0]?.robot.st; let b = null, d = 1e9; for (const P of PLATFORMS) { if (P.onder || P.y < WATER.y + .1 || P.id === 'midden' && LIGT[st]) continue; const a = Math.hypot(p.x - P.x, p.z - P.z); if (a < d) { d = a; b = P; } } if (b) return { x: b.x, y: hoogOp(b, b.x, b.z) + .03, z: b.z, yaw: Math.atan2(K.x - b.x, K.z - b.z) }; }
    const v = this.veilig || this.terugPlek(); return { x: v.x, y: v.y || 0, z: v.z, yaw: v.yaw || 0 };
  }
};
