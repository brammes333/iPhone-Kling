// Met zijn geest tilt de octopus-baas rotsen en metaal uit de grond en smijt ze een voor een naar je toe. Hier staan de regels, het beeld staat in octopuskracht.js.
// Drie soorten, en elk vraagt iets anders: een rots komt recht op je af (dashen), een stalen balk vliegt dwars op hoofdhoogte (eronderdoor rollen), en een stuk van zijn schip schuift breed over de grond (dubbel eroverheen springen).
import { CFG } from './fysica.js';
import { OCTOPUS as W } from './robotwaarden.js';
import { draai, glad, yawQ } from './robotgang.js';
const HY = 2.5, klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, buiten = (yaw, x, z) => ({ x: x * Math.cos(yaw) + z * Math.sin(yaw), z: -x * Math.sin(yaw) + z * Math.cos(yaw) });
// wanneer elk brok wegvliegt, in de tijd van de clip Puin (PT in octopus_beweeg.py). Het laatste gooit hij alleen als hij boos is
export const PUIN = [1.20, 1.75, 2.30, 2.85, 3.40];
/* waar ze uit de grond komen en waar ze dan zweven, gezien vanuit hem: [x, z, hoogte] */ const PLEK = [[-2.7, .5, 3.9], [2.7, .4, 4.2], [-3.7, -1.0, 4.9], [3.7, -1.1, 4.7], [0, -1.9, 6.1]];

export const PuinRegels = {
  puinBegin(o, R) {
    const r = o.robot, n = this.boos(o) ? 5 : 4, L = ['rots']; /* hij begint altijd met een rots, en nooit twee keer hetzelfde metaal achter elkaar */ while (L.length < n) { const kan = ['rots', 'balk', 'plaat'].filter(s => s !== L.at(-1) && (s === 'rots' || L.filter(q => q === s).length < 2)); L.push(kan[Math.floor(R.rnd() * .999 * kan.length)]); }
    r.puinN = n; r.puin = L.map((soort, k) => ({ k, soort, st: 'grond', x: 0, y: 0, z: 0, yaw: 0, t: 0 }));
  },
  puinStap(o, dt, R, held, g, staan) {
    const r = o.robot, was = r.kt, t = r.kt = was + dt * r.tempo, eind = PUIN[r.puinN - 1]; staan(24); draai(o, g.yaw, 6, dt); o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, .6, t) * (1 - glad(eind, eind + .4, t)); r.over = t > eind + .2; if (was < .18 && t >= .18) R.zeg(o, 'puinop', { pos: { x: o.rb.translation().x, y: r.y0 || 0, z: o.rb.translation().z } });
    if (t >= eind + .45) this.klaar(o, R, W.puin.kans);
  },
  // elk beeld, ook als hij intussen iets anders doet: wat eenmaal vliegt, vliegt door
  puinVlieg(o, dt, R, held) {
    const r = o.robot, P = W.puin; if (!r.puin?.length) return; const q = o.rb.translation(), y0 = r.y0 || 0, p = held.pos(), voet = p.y - CFG.zweefhoogte - y0, t = r.kt;
    for (const b of r.puin) {
      const M = P[b.soort], T = PUIN[b.k];
      if (b.st !== 'los') {
        if (r.st !== 'puin') { /* gestoord: alles wat nog zweeft valt */ b.st = 'los'; b.val = true; b.v = 0; if (b.y < .1) b.weg = true; continue; }
        /* omhoog uit de grond, en vlak voor de worp naar voren op de hoogte waar hij gaat vliegen: balk en plaat dwars voor hem, zo zie je wat er komt */ const [px, pz, py] = PLEK[b.k], op = glad(.18 + .07 * b.k, .80 + .07 * b.k, t), klaar = glad(T - P.klaar, T - .10, t), rug = .55 * glad(T - .22, T - .08, t) * (1 - glad(T - .05, T, t)), rots = b.soort === 'rots', x = mix(px, rots ? px * .5 : 0, klaar), z = mix(pz, rots ? 1.1 : 2.0, klaar) - rug, w = buiten(r.yaw, x, z);
        b.st = op > 0 ? 'op' : 'grond'; b.op = op; b.klaar = klaar; b.x = q.x + w.x; b.z = q.z + w.z; b.y = mix(mix(-M.dik, py, op) + .10 * Math.sin(t * 5 + b.k * 2) * op, rots ? 3.6 : M.y, klaar); b.yaw = r.yaw;
        if (t < T) continue; /* los! */ const van = { x: b.x, y: b.y, z: b.z }, l0 = Math.max(1, Math.hypot(p.x - b.x, p.z - b.z)); b.st = 'los'; b.t = 0; b.van = van; b.s = 0; b.v = M.snel;
        if (rots) { b.fl = klem(l0 / M.snel, .20, .75); const m = this.mikpunt(r, held, b.fl, M.straal + .75); b.naar = { x: m.x, z: m.z }; } else { const a = Math.atan2(p.x - b.x, p.z - b.z); b.yaw = a; b.dx = Math.sin(a); b.dz = Math.cos(a); /* door tot de rand van zijn cirkel, of tot een muur */ const C = r.C, cx = b.x - C.x, cz = b.z - C.z, h = cx * b.dx + cz * b.dz, c = cx * cx + cz * cz - C.r ** 2, rand = c > 0 ? 0 : -h + Math.sqrt(h * h - c), m = R.muurVer({ x: b.x, y: y0 + 1.2, z: b.z }, { x: b.dx, y: 0, z: b.dz }, rand); b.ver = Math.max(.5, Math.min(rand, m ?? rand) - .5); }
        R.zeg(o, 'puinworp', { soort: b.soort, pos: van }); continue;
      }
      b.t += dt; if (b.val) { b.v += 24 * dt; b.y -= b.v * dt; if (b.y <= M.dik * .5) { b.weg = true; R.zeg(o, 'puinklap', { soort: b.soort, klein: true, pos: { x: b.x, y: y0, z: b.z } }); } continue; }
      if (b.soort === 'rots') {
        /* dash je, dan stuurt hij nog bij tot vlak achter je */ const rest = Math.max(0, b.fl - b.t), m = this.mikpunt(r, held, rest, M.straal + .75), dx = m.x - b.naar.x, dz = m.z - b.naar.z, l = Math.hypot(dx, dz); if (l > .01) { const w = Math.min(1, M.stuur * dt / l); b.naar.x += dx * w; b.naar.z += dz * w; }
        const u = klem(b.t / b.fl, 0, 1); b.x = mix(b.van.x, b.naar.x, u); b.z = mix(b.van.z, b.naar.z, u); b.y = mix(b.van.y, .5, u * u * .5 + u * .5); if (u < 1) continue; b.weg = true; R.zeg(o, 'puinklap', { soort: 'rots', pos: { x: b.x, y: y0, z: b.z } });
        const x = p.x - b.x, z = p.z - b.z, L = Math.hypot(x, z); if (L < M.straal && voet < M.hoog && !(r.dashNa > 0)) this.puinRaakt(o, R, held, b, L > .1 ? { x: x / L, z: z / L } : { x: Math.sin(r.yaw), z: Math.cos(r.yaw) }); continue;
      }
      const s0 = b.s; b.s += b.v * dt; b.x = b.van.x + b.dx * b.s; b.z = b.van.z + b.dz * b.s; if (!b.raakt) {
        const x = p.x - b.van.x, z = p.z - b.van.z, langs = x * b.dx + z * b.dz, zij = Math.abs(x * b.dz - z * b.dx), eronder = b.soort === 'balk' && (held.rolT > 0 || held.laag), erover = voet > M.hoog; if (langs > s0 - .45 && langs < b.s + .45 && zij < M.breed / 2) { if (eronder || erover) { if (!b.mis) { b.mis = true; R.zeg(o, 'puinmis', { soort: b.soort, onder: eronder, pos: { ...p } }); } } else if (!b.mis) this.puinRaakt(o, R, held, b, { x: b.dx, z: b.dz }); }
      }
      if (b.s >= b.ver) { b.weg = true; R.zeg(o, 'puinklap', { soort: b.soort, yaw: b.yaw, pos: { x: b.x, y: y0, z: b.z } }); }
    }
    if (r.puin.some(b => b.weg)) r.puin = r.puin.filter(b => !b.weg);
  },
  puinRaakt(o, R, held, b, d) {
    const r = o.robot, p = held.pos(), hoe = held.krijg('poot', { o, pos: { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }, van: { x: -d.x, z: -d.z }, richt: d, schade: W.schade.puin, weg: W.weg.puin }); if (hoe === 'niets') return; b.raakt = true; R.zeg(o, 'puinraak', { soort: b.soort, pos: { ...p } });
    /* precies op tijd geblokt: het vliegt terug, en hij krijgt het zelf op zijn kop */ if (hoe === 'tijd') { b.weg = true; this.vanSlag(o, R, W.wankel); }
  }
};
