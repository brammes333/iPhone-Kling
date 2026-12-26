// Een klein ding dat je rondslingert houdt de muizen op afstand: het draait dan wijd en laag, en wie erdoorheen wil springen krijgt een klap.
// Hier staat wanneer de ring er is en wat hij met een muis doet. De baan zelf staat in haak.js, de getallen in robotwaarden.js.
import { RING } from './robotwaarden.js';
import { zetV } from './robotgang.js';
const TAU = 2 * Math.PI, WAKKER = { loop: 1, nader: 1, duik: 1, sprong: 1, mis: 1, stil: 1 }, KAN = { loop: 1, nader: 1, duik: 1, sprong: 1, mis: 1 }, MUIS = .2;
export const RingRegels = {
  // is er een wakkere muis dichtbij? Eenmaal wijd blijft het nog een meter langer wijd
  ringNodig(held, b, nu) { if (!this.aan) return false; const p = held.pos(), l = RING.bij + (nu > 0 ? 1 : 0); return this.cirkels.some(C => C.aan && C.binnen && C.S.soort === 'klein' && C.robots.some(o => { if (!WAKKER[o.robot.st] || o.stuk > 0 || o.rb.handle === b.handle) return false; const q = o.rb.translation(); return Math.hypot(q.x - p.x, q.z - p.z) < l; })); },
  ring(held) { const h = held.haak; return h?.st === 'sling' && !h.tw && !h.rust && !h.werp?.vrij && h.wijd > .55 && Math.abs(h.w) > 3 ? { r: h.r, phi: h.phi, w: h.w, b: h.lijf, half: h.half } : null; }
};
export const MuisRing = {
  // komt het ding precies langs als hij eroverheen springt? v = hoe hard hij springt
  raakMoment(o, R, held, ring, v) { const q = o.rb.translation(), p = held.pos(), h = held.snel(), x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z), tijd = (l - ring.r - .12) / Math.max(3, v + (h.x * x + h.z * z) / l), s = Math.sign(ring.w), rest = (((Math.atan2(x, z) - ring.phi) * s) % TAU + TAU) % TAU, d = rest / Math.abs(ring.w) - tijd; return Math.abs(d) < .009; },
  // het ding raakt hem: hij vliegt weg en is even duizelig. Het kost hem geen leven
  mep(o, R, held, ring) {
    const r = o.robot; if (!KAN[r.st]) return false; const q = o.rb.translation(), b = ring.b.translation(), p = held.pos(); if (Math.hypot(b.x - q.x, b.z - q.z) > MUIS + ring.half + .16 || Math.abs(b.y - q.y) > .62) return false;
    const x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z) || 1, k = Math.sign(ring.w), dx = x / l * .8 + z / l * k * .6, dz = z / l * .8 - x / l * k * .6, s = RING.weg / (.32 + 1 / 9); zetV(o, dx * s, dz * s, 3.2); r.oog = 0; r.stilD = RING.duizelig + .4; r.raak = true; r.mep = .3; /* zolang botst hij niet met het ding zelf, anders vliegt hij veel te ver */ for (let i = 0; i < o.rb.numColliders(); i++) o.rb.collider(i).setCollisionGroups(0xffff0004); R.geef(o, RING.rust); R.naar(o, 'stil'); R.zeg(o, 'mep', { pos: { x: (q.x + b.x) / 2, y: (q.y + b.y) / 2, z: (q.z + b.z) / 2 }, d: { x: dx, y: .4, z: dz } }); return true;
  }
};
