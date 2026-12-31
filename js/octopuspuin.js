// Met zijn geest trekt de octopus-baas losse panelen uit de vloer van het ruimteschip, geeft ze een knik, en smijt ze razendsnel een voor een naar je toe (wens van de eigenaar, 31 december 2026: geen rotsen of balken meer, en de panelen klein). Hier staan de regels, het beeld staat in octopuskracht.js.
// Het zijn er altijd drie, en ze komen om en om van opzij met een boog: van jouw rechterkant, van links, en weer van rechts. Je dasht er dus van weg: links, rechts, links (wens van de eigenaar). Dash je de verkeerde kant op, dan vliegt hij gewoon met je mee.
import { CFG } from './fysica.js';
import { OCTOPUS as W } from './robotwaarden.js';
import { draai, glad, yawQ } from './robotgang.js';
const HY = 2.5, klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, buiten = (yaw, x, z) => ({ x: x * Math.cos(yaw) + z * Math.sin(yaw), z: -x * Math.sin(yaw) + z * Math.cos(yaw) });
// wanneer elke plaat wegvliegt, in de tijd van de clip Puin (PT in octopus_beweeg.py)
export const PUIN = [1.70, 2.36, 3.02], LOS = .50 /* dan schiet de eerste los uit de vloer, de volgende telkens .07 later */;
/* waar ze in de vloer liggen en waar ze dan zweven, gezien vanuit hem: [x, z, x, z, hoogte] */ const PLEK = [[4.6, 1.4, 3.7, .4, 4.0], [-4.6, 1.3, -3.7, .3, 4.2], [4.9, -1.9, 4.4, -1.0, 5.9]], kant = b => b.k % 2 ? -1 : 1 /* 1 = hij komt van rechts, voor wie naar hem kijkt */;

export const PuinRegels = {
  puinBegin(o, R) {
    const r = o.robot, n = PUIN.length;
    r.puinN = n; r.puin = Array.from({ length: n }, (_, k) => ({ k, st: 'grond', x: 0, y: 0, z: 0, yaw: 0, t: 0 }));
  },
  puinStap(o, dt, R, held, g, staan) {
    const r = o.robot, was = r.kt, t = r.kt = was + dt * r.tempo, eind = PUIN[r.puinN - 1]; staan(24); draai(o, g.yaw, 6, dt); o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, .6, t) * (1 - glad(eind, eind + .4, t)); r.over = t > eind + .2; for (const b of r.puin) { const T = LOS + .07 * b.k, B = PUIN[b.k] - W.puin.buig[0]; if (was < T && t >= T && b.vloer) R.zeg(o, 'puinop', { k: b.k, yaw: b.vloer.yaw, pos: { x: b.vloer.x, y: r.y0 || 0, z: b.vloer.z } }); if (was < B && t >= B) R.zeg(o, 'puinbuig', { pos: { x: b.x, y: (r.y0 || 0) + b.y, z: b.z } }); }
    if (t >= eind + .45) this.klaar(o, R, W.puin.kans);
  },
  // elk beeld, ook als hij intussen iets anders doet: wat eenmaal vliegt, vliegt door
  puinVlieg(o, dt, R, held) {
    const r = o.robot, P = W.puin; if (!r.puin?.length) return; const q = o.rb.translation(), y0 = r.y0 || 0, p = held.pos(), voet = p.y - CFG.zweefhoogte - y0, t = r.kt;
    for (const b of r.puin) {
      const T = PUIN[b.k];
      if (b.st !== 'los') {
        if (r.st !== 'puin') { /* gestoord: alles wat nog zweeft valt */ b.st = 'los'; b.val = true; b.v = 0; if (b.y < .1) b.weg = true; continue; }
        /* hij wrikt aan het paneel, dat schiet los en gaat omhoog. Dan geeft hij het een knik, en vlak voor de worp komt het naar voren en trekt hij het nog even terug */ const [gx, gz, px, pz, py] = PLEK[b.k], T0 = LOS + .07 * b.k, op = glad(T0, T0 + .46, t), klaar = glad(T - P.klaar, T - .10, t), rug = .55 * glad(T - .22, T - .08, t) * (1 - glad(T - .05, T, t)), x = mix(mix(gx, px, op), kant(b) * 3.5, klaar), z = mix(mix(gz, pz, op), 1.1, klaar) - rug * klaar, w = buiten(r.yaw, x, z);
        b.wrik = glad(.10 + .07 * b.k, T0, t); b.st = b.wrik > 0 ? 'op' : 'grond'; b.op = op; b.klaar = klaar; b.buig = glad(T - P.buig[0], T - P.buig[1], t); if (op <= 0) { /* hij ligt nog vast: draait de octopus, dan blijft de plaat liggen waar hij lag */ b.vloer ??= { x: q.x + w.x, z: q.z + w.z, yaw: r.yaw }; b.x = b.vloer.x; b.z = b.vloer.z; b.y = 0; b.yaw = b.vloer.yaw; continue; } const e = glad(0, .5, op); b.x = mix(b.vloer?.x ?? q.x + w.x, q.x + w.x, e); b.z = mix(b.vloer?.z ?? q.z + w.z, q.z + w.z, e); b.y = mix(mix(0, py, op) + .10 * Math.sin(t * 5 + b.k * 2) * op, 3.6, klaar); b.yaw = r.yaw;
        if (t < T) continue; /* los! */ const van = { x: b.x, y: b.y, z: b.z }, l0 = Math.max(1, Math.hypot(p.x - b.x, p.z - b.z)); b.st = 'los'; b.t = 0; b.van = van; b.fl = klem(l0 / P.snel, .18, .60); { const m = this.puinMik(o, r, held, b, b.fl); b.naar = { x: m.x, z: m.z }; } b.boog = kant(b) * Math.min(P.boog, l0 * .35);
        R.zeg(o, 'puinworp', { pos: van, naar: b.naar }); continue;
      }
      b.t += dt; if (b.val) { b.v += 24 * dt; b.y -= b.v * dt; if (b.y <= .3) { b.weg = true; R.zeg(o, 'puinklap', { klein: true, pos: { x: b.x, y: y0, z: b.z } }); } continue; }
      /* dash je, dan stuurt hij nog bij tot vlak achter je */ const rest = Math.max(0, b.fl - b.t), m = this.puinMik(o, r, held, b, rest), dx = m.x - b.naar.x, dz = m.z - b.naar.z, l = Math.hypot(dx, dz); if (l > .01) { const w = Math.min(1, P.stuur * dt / l); b.naar.x += dx * w; b.naar.z += dz * w; }
      const u = klem(b.t / b.fl, 0, 1); { /* met een boog van opzij */ const lx = b.naar.x - b.van.x, lz = b.naar.z - b.van.z, l = Math.hypot(lx, lz) || 1, w = Math.sin(Math.PI * u) * b.boog; b.x = b.van.x + lx * u + lz / l * w; b.z = b.van.z + lz * u - lx / l * w; } b.y = mix(b.van.y, .5, u * u * .5 + u * .5); if (u < 1) continue; b.weg = true; R.zeg(o, 'puinklap', { pos: { x: b.x, y: y0, z: b.z }, yaw: Math.atan2(b.naar.x - b.van.x, b.naar.z - b.van.z) });
      const x = p.x - b.x, z = p.z - b.z, L = Math.hypot(x, z); if (L < P.straal && voet < P.hoog && !m.weg) this.puinRaakt(o, R, held, b, L > .1 ? { x: x / L, z: z / L } : { x: Math.sin(r.yaw), z: Math.cos(r.yaw) });
    }
    if (r.puin.some(b => b.weg)) r.puin = r.puin.filter(b => !b.weg);
  },
  // waar mikt hij? Dash je van het paneel weg, dan slaat het vlak achter je in. Ren je, of dash je ernaartoe, naar voren of naar achteren, dan is het raak
  puinMik(o, r, held, b, T) {
    const m = this.mikpunt(r, held, T, W.puin.straal + .75), q = o.rb.translation(), p = held.pos(), x = p.x - q.x, z = p.z - q.z, l = Math.hypot(x, z) || 1, d = held.dashRicht || { x: 0, z: 0 }, weg = r.dashNa > 0 && -kant(b) * (d.x * z - d.z * x) / l > W.puin.weg; return weg ? { x: m.x, z: m.z, weg } : { x: m.nx, z: m.nz, weg };
  },
  puinRaakt(o, R, held, b, d) {
    const r = o.robot, p = held.pos(), hoe = held.krijg('poot', { o, pos: { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }, van: { x: -d.x, z: -d.z }, richt: d, schade: W.schade.puin, weg: W.weg.puin }); if (hoe === 'niets') return; b.raakt = true; R.zeg(o, 'puinraak', { pos: { ...p } });
    /* precies op tijd geblokt: het vliegt terug, en hij krijgt het zelf op zijn kop */ if (hoe === 'tijd') { b.weg = true; this.vanSlag(o, R, W.wankel); }
  }
};
