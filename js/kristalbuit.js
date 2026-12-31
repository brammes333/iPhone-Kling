// Het kristal dat je van de octopus-baas kunt stelen. Na het gooien is zijn geest leeg: hij staat moe en rechtop met een hand tegen zijn hoofd en laadt op, en dan zweeft er een kristal los bij zijn hoofd.
// Het is een echt los ding (wereld.maak), dus de haak, het touw en het gooien werken er vanzelf mee. De zware grondklap staat in kwak.js (KWAK.zwaar), de getallen in robotwaarden.js (OCTOPUS.laad en .buit), wat je ziet in octopusbeeld.js.
import { CFG, V } from './fysica.js';
import { OCTOPUS as W } from './robotwaarden.js';
import { leeft } from './leven.js';
const HY = 2.5, DICHT = 0, LOS = 0xffffffff, VAST = 0xfffbfffd;
export const BuitRegels = {
  // een keer gemaakt, en daarna steeds hetzelfde kristal. st: weg, hangt (bij zijn hoofd), touw (jij hebt het), vrij (losgelaten of gegooid)
  buitMaak(o, R) {
    const w = R.w, b = w.maak({ k: 'Crystal', vorm: 'doos', s: [.20, .42, .20], stof: 'steen', vul: W.buit.gewicht / (2400 * .20 * .42 * .20), p: [o.p[0], -20, o.p[2]], r: [0, 0, 0] }); b.soort = 'klein'; b.kristal = { st: 'weg', t: 0, baas: o, v: { x: 0, y: 0, z: 0 }, knal: (pos, zwaar) => this.buitKnal(o, R, pos, zwaar) }; w.los.push(b); o.robot.buit = b; this.buitWeg(b, R); return b;
  },
  buitWeg(b, R) { const K = b.kristal, h = R.w.held; K.st = 'weg'; if (h?.haak?.lijf?.handle === b.rb.handle) h.los(); b.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); b.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); b.rb.setTranslation({ x: b.p[0], y: -20, z: b.p[2] }, true); b.rb.setEnabled(false); b.stuk = Infinity; },
  // waar het zweeft: naast zijn hoofd, aan de kant waar jij staat, en het deint een beetje
  buitPlek(o, K) { const r = o.robot, q = o.rb.translation(), [x, y, z] = W.buit.plek, a = x * K.kant, b = K.achter ? -.2 : z; return { x: q.x + a * Math.cos(r.yaw) + b * Math.sin(r.yaw), y: q.y - HY + y + .10 * Math.sin(K.t * 3.1), z: q.z - a * Math.sin(r.yaw) + b * Math.cos(r.yaw) }; },
  buitOp(o, R, g) {
    const b = o.robot.buit, K = b.kristal; Object.assign(K, { st: 'hangt', t: 0, kant: g.x < 0 ? -1 : 1, achter: g.z < -.5, v: { x: 0, y: 0, z: 0 } }); b.stuk = 0; b.nieuw = true; b.rb.setEnabled(true); b.rb.setGravityScale(0, true); b.rb.collider(0).setCollisionGroups(DICHT); b.rb.setTranslation(this.buitPlek(o, K), true); b.rb.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); b.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); R.zeg(o, 'buit', { pos: { ...b.rb.translation() } });
  },
  buitStap(o, dt, R, held) {
    const r = o.robot, b = r.buit, K = b?.kristal; if (!K || K.st === 'weg') return; K.t += dt; const h = held.haak, vast = !!h && h.lijf?.handle === b.rb.handle && (h.st === 'vast' || h.st === 'sling'), x = b.rb.translation(), v = b.rb.linvel(), dicht = b.rb.collider(0).collisionGroups() === DICHT;
    if (K.st === 'hangt') {
      if (vast) { K.st = 'touw'; K.t = 0; b.rb.setGravityScale(1, true); r.leeg = r.t; r.ruk = 1; R.zeg(o, 'gestolen', { pos: { ...x } }); return; }
      if (h?.lijf?.handle !== b.rb.handle && (r.st !== 'laad' || r.t > W.laad.open[1])) { R.zeg(o, 'buitTerug', { pos: { ...x } }); this.buitWeg(b, R); return; }
      const d = V.sub(this.buitPlek(o, K), x), l = V.len(d), s = Math.min(18, l / dt); b.rb.setLinvel(l > 1e-4 ? V.mul(d, s / l) : { x: 0, y: 0, z: 0 }, true); b.rb.setAngvel({ x: 0, y: 1.6, z: 0 }, true); return;
    }
    if (K.st === 'touw') { if (vast || held.kwak?.o === b) { if (dicht && !held.kwak) b.rb.collider(0).setCollisionGroups(VAST); /* de klap ging niet door */ return; } K.st = 'vrij'; K.t = 0; if (dicht) b.rb.collider(0).setCollisionGroups(held.naLos ? VAST : LOS); K.v = { ...v }; return; }
    /* vrij: hard ergens tegenaan en het knalt, en laat je het liggen, dan dooft het uit */ if (vast) { K.st = 'touw'; K.t = 0; return; } const dv = Math.hypot(v.x - K.v.x, v.y - K.v.y + CFG.g * dt, v.z - K.v.z); K.v = { ...v }; if (dv > W.buit.breekt && K.t > .04) { this.buitKnal(o, R, { x: x.x, y: Math.max(0, x.y - .3), z: x.z }, false); return; } if (K.t > W.buit.ligt) { R.zeg(o, 'buitTerug', { pos: { ...x } }); this.buitWeg(b, R); }
  },
  // het kristal slaat stuk: alles wat hij erin had zitten komt er in een keer uit, en dat krijgt hij zelf
  buitKnal(o, R, pos, zwaar) {
    const r = o.robot, B = W.buit, q = o.rb.translation(), x = q.x - pos.x, z = q.z - pos.z, l = Math.hypot(x, z) || 1, straal = zwaar ? B.straal : B.worpStraal, raak = leeft(o) && l < straal + o.half && Math.abs(pos.y - (r.y0 || 0)) < 5; this.buitWeg(r.buit, R); R.zeg(o, 'kristalklap', { pos: { ...pos }, zwaar, straal, raak }); if (!raak) return; const d = { x: x / l, y: 0, z: z / l }; if (!R.w.tref(o, zwaar ? 'kristalklap' : 'kristalworp', d, 1) && leeft(o)) this.vanSlag(o, R, zwaar ? B.suf : B.worpSuf);
  },
  // ---------------- opladen ----------------
  laadStap(o, dt, R, g, staan) {
    const r = o.robot, L = W.laad, K = r.buit.kristal; staan(); r.oog = 0; r.over = true; r.ruk = Math.max(0, (r.ruk || 0) - dt * 2.2); if (!r.gaf && r.t >= L.open[0]) { r.gaf = true; this.buitOp(o, R, g); }
    /* heb jij er een, dan komt hij niet op gang zolang je het vasthebt (maar niet eeuwig) */ const tot = r.leeg === null ? L.duur : r.leeg + (K.st === 'weg' ? .5 : L.na); if (r.t > tot || r.t > .8 && (K.st === 'hangt' || K.st === 'weg') && this.opVloer(o) /* je hebt hem genoeg geslagen: hij komt weer op gang */) { r.over = false; this.klaar(o, R); }
  }
};
