// Met zijn geest trekt de octopus-baas losse panelen uit de vloer van het ruimteschip, geeft ze een knik, en smijt ze een voor een naar je toe (wens van de eigenaar, 31 december 2026: geen rotsen of balken meer, en de panelen klein). Hier staan de regels, het beeld staat in octopuskracht.js.
// Het zijn er drie, en vijf als hij razend is (wens van de eigenaar, 1 januari 2027). Ze komen om en om van opzij met een boog: van jouw rechterkant, van links, en weer van rechts. Je dasht er dus van weg: links, rechts, links (wens van de eigenaar). Dash je de verkeerde kant op, dan vliegt hij gewoon met je mee. Ze komen op je hoofd af, dus eronderdoor rollen kan ook (wens van de eigenaar, 1 januari 2027).
// Ze hangen eerst donker achter hem. Alleen de plaat die aan de beurt is komt naar voren, aan zijn eigen kant, en vliegt dan met een wijde boog van die kant op je af. Zo zie je welke er komt en waar je heen moet.
import { CFG } from './fysica.js';
import { OCTOPUS as W } from './robotwaarden.js';
import { draai, glad, yawQ } from './robotgang.js';
const HY = 2.5, klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, buiten = (yaw, x, z) => ({ x: x * Math.cos(yaw) + z * Math.sin(yaw), z: -x * Math.sin(yaw) + z * Math.cos(yaw) });
// wanneer elke plaat wegvliegt, in de tijd van de clip Puin, en van Puin5 als het er vijf zijn (PT en PT5 in octopus_beweeg.py). Welke van de twee: tijden(r)
export const PUIN = [1.70, 2.36, 3.02], PUIN5 = [1.70, 2.30, 2.90, 3.50, 4.10], tijden = r => r.puinN === 5 ? PUIN5 : PUIN, LOS = .50 /* dan schiet de eerste los uit de vloer, de volgende telkens .07 later */;
// de laatste houdt hij langer voor zich, en die kun je vangen met je touw: van wanneer tot wanneer in de clip
export const hangt = r => { const T = tijden(r).at(-1), [a, b] = W.puin.hang; return [T - (r.puinN === 5 ? .44 : a), T - b]; };
/* waar ze in de vloer liggen en waar ze dan zweven, gezien vanuit hem: [x, z, x, z, hoogte] */ const PLEK = [[4.6, 1.4, 2.5, -2.0, 5.0], [-4.6, 1.3, -2.5, -2.0, 5.0], [4.9, -1.9, .9, -2.6, 6.4], [-4.9, -1.9, -1.0, -2.6, 6.4], [3.1, -3.9, 2.9, -2.9, 6.5]], kant = b => b.k % 2 ? -1 : 1 /* 1 = hij komt van rechts, voor wie naar hem kijkt */;

/* hoe snel de clip loopt: voor elke worp houdt hij de plaat even vast, en de laatste het langst. puinNog = over hoeveel tellen plaat k wegvliegt */ const TEMPO = (r, t) => { const P = W.puin, L = tijden(r), N = L.length - 1, [a, b] = hangt(r), vlug = N > 2 ? .6 : 1 /* met vijf gaat het door */; if (t >= a && t < b) return r.tempo * P.hang[2]; const rek = (van, tot, extra) => t >= van && t < tot ? (tot - van) / ((tot - van) / r.tempo + extra * vlug) : 0; for (const [i, T] of L.entries()) { const nu = (i < N && rek(T - P.klaar[1] - .02, T - .16, P.langer)) || (i && rek(L[i - 1] + .02, i < N ? T - P.klaar[0] : a - .06, P.wacht)) /* eerst moet de vorige voorbij zijn: pas dan licht de volgende op */; if (nu) return nu; } return r.tempo; };
export const puinNog = (r, k) => { const T = tijden(r)[k]; if (T === undefined) return 99; let n = 0; for (let t = r.kt; t < T; t += .01) n += Math.min(.01, T - t) / TEMPO(r, t); return n; };

export const PuinRegels = {
  puinBegin(o, R) {
    const r = o.robot, n = this.boos(o) ? 5 : 3;
    r.puinN = n; r.puin = Array.from({ length: n }, (_, k) => ({ k, st: 'grond', x: 0, y: 0, z: 0, yaw: 0, t: 0 }));
    /* in zijn zaal liggen er al panelen los (zaalspel.js, losPanelen): die trekt hij eruit, steeds de dichtstbijzijnde. Is er geen meer in de buurt, dan scheurt hij er een uit de vloer om hem heen */ const P = this.losPanelen?.(), q = o.rb.translation(), weg = r.panWeg ??= {}; if (P) for (const b of r.puin) { const [x, z] = PLEK[b.k], w = buiten(r.yaw, x, z); let m = W.puin.ver, i = -1; P.forEach((p, j) => { const l = Math.hypot(p.x - q.x - w.x, p.z - q.z - w.z); if (!weg[j] && l < m) { m = l; i = j; } }); if (i >= 0) { weg[i] = true; b.vloer = { x: P[i].x, z: P[i].z, yaw: P[i].yaw, i }; } }
  },
  puinStap(o, dt, R, held, g, staan) {
    const r = o.robot, was = r.kt, L = tijden(r), eind = L[r.puinN - 1], laatste = r.puin.find(b => b.k === r.puinN - 1), heb = laatste?.st === 'touw' /* jij hebt zijn paneel: hij maakt zijn beweging af en valt gewoon weer aan */, t = r.kt = Math.min(was + dt * TEMPO(r, was), this.plaatHaak(r, held) && laatste?.st === 'op' ? eind - .04 : Infinity); staan(24); draai(o, g.yaw, 6, dt); o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, .6, t) * (1 - glad(eind, eind + .4, t)); r.over = t > eind + .2 || heb; for (const b of r.puin) { const T = LOS + .07 * b.k, B = L[b.k] - W.puin.buig[0]; if (was < T && t >= T && b.vloer) R.zeg(o, 'puinop', { k: b.k, los: b.vloer.i, yaw: b.vloer.yaw, pos: { x: b.vloer.x, y: r.y0 || 0, z: b.vloer.z } }); if (was < B && t >= B) R.zeg(o, 'puinbuig', { pos: { x: b.x, y: (r.y0 || 0) + b.y, z: b.z } }); }
    if (t >= eind + .45 && (!laatste || heb)) this.klaar(o, R, heb ? 0 : W.puin.kans);
  },
  // elk beeld, ook als hij intussen iets anders doet: wat eenmaal vliegt, vliegt door
  puinVlieg(o, dt, R, held) {
    const r = o.robot, P = W.puin; this.plaatStap(o, dt, R, held); { /* wanneer begon je te rollen, en hoe lang na de vorige keer? */ const u = Math.max(0, held.rolT); if (u > (r.rolW || 0) + 1e-6) { r.rolVers = R.tijd - (r.rolB ?? -9) > P.rol; r.rolB = R.tijd; } r.rolW = u; } if (!r.puin?.length) return; const q = o.rb.translation(), y0 = r.y0 || 0, p = held.pos(), voet = p.y - CFG.zweefhoogte - y0, t = r.kt, breed = klem((Math.hypot(p.x - q.x, p.z - q.z) - 1.4) * .5, 2.4, P.opzij) /* ver genoeg opzij om te zien van welke kant hij komt, en toch in beeld */; if ((held.rolT > 0 || held.laag) && r.rolVers) r.laagP = R.tijd; const onder = R.tijd - (r.laagP ?? -9) < P.net, L_ = tijden(r), vang = r.puinN - 1, [hang0] = hangt(r);
    for (const b of r.puin) {
      if (b.weg || b.st === 'touw') continue; /* die heb jij: octopuskans.js */ const T = L_[b.k];
      if (b.st !== 'los') {
        if (r.st !== 'puin') { /* gestoord: alles wat nog zweeft valt */ b.st = 'los'; b.val = true; b.v = 0; if (b.y < .1) b.weg = true; continue; }
        /* hij wrikt aan het paneel, dat schiet los en gaat omhoog. Dan geeft hij het een knik, en vlak voor de worp komt het naar voren en trekt hij het nog even terug */ const [gx, gz, px, pz, py] = PLEK[b.k], T0 = LOS + .07 * b.k, op = glad(T0, T0 + .46, t), klaar = b.k === vang ? glad(hang0 - .06, hang0 + .16, t) /* die houdt hij langer voor zich */ : glad(T - P.klaar[0], T - P.klaar[1], t), rug = .8 * glad(T - .24, T - .08, t) * (1 - glad(T - .05, T, t)), x = mix(mix(gx, px, op), kant(b) * (breed + .5 * rug), klaar), z = mix(mix(gz, pz, op), 1.3, klaar) - rug * klaar, w = buiten(r.yaw, x, z);
        b.wrik = glad(.10 + .07 * b.k, T0, t); b.st = b.wrik > 0 ? 'op' : 'grond'; b.op = op; b.klaar = klaar; b.buig = glad(T - P.buig[0], T - P.buig[1], t); if (op <= 0) { /* hij ligt nog vast: draait de octopus, dan blijft de plaat liggen waar hij lag */ b.vloer ??= { x: q.x + w.x, z: q.z + w.z, yaw: r.yaw }; b.x = b.vloer.x; b.z = b.vloer.z; b.y = 0; b.yaw = b.vloer.yaw; continue; } const e = glad(0, .5, op); b.x = mix(b.vloer?.x ?? q.x + w.x, q.x + w.x, e); b.z = mix(b.vloer?.z ?? q.z + w.z, q.z + w.z, e); b.y = mix(mix(0, py, op) + .10 * Math.sin(t * 5 + b.k * 2) * op, 3.0, klaar); b.yaw = r.yaw; /* dashte je vlak voor de worp al weg, dan telt dat ook */ if (klaar > .5 && held.dashT > 0 && this.puinMik(o, r, held, b, 0).weg) b.wegT = R.tijd;
        if (t < T) continue; /* los! */ const van = { x: b.x, y: b.y, z: b.z }, l0 = Math.max(1, Math.hypot(p.x - b.x, p.z - b.z)); b.st = 'los'; b.t = 0; b.van = van; b.fl = klem(l0 * 1.3 / P.snel, ...P.vlucht); { const m = this.puinMik(o, r, held, b, b.fl); b.naar = { x: m.x, z: m.z }; b.mis = R.tijd - (b.wegT ?? -9) < P.vroeg; } b.boog = kant(b) * Math.min(P.boog, l0 * .5);
        R.zeg(o, 'puinworp', { pos: van, naar: b.naar }); continue;
      }
      b.t += dt * (b.k === vang && this.plaatHaak(r, held) ? .35 : 1); if (b.val) { b.v += 24 * dt; b.y -= b.v * dt; if (b.y <= .3) { b.weg = true; R.zeg(o, 'puinklap', { klein: true, pos: { x: b.x, y: y0, z: b.z } }); } continue; }
      if (b.door) { /* hij miste je: hij zeilt door en klapt achter je op de grond */ const D = b.door, u = Math.min(1, (D.t += dt) / P.door); b.x += D.x * dt; b.z += D.z * dt; b.y = mix(P.kop, .2, u * u); if (u >= 1) { b.weg = true; R.zeg(o, 'puinklap', { pos: { x: b.x, y: y0, z: b.z }, yaw: Math.atan2(D.x, D.z) }); } continue; }
      /* dash je, dan stuurt hij nog bij tot vlak achter je. Dashte je van hem weg, dan is hij je kwijt */ const rest = Math.max(0, b.fl - b.t), m = this.puinMik(o, r, held, b, rest), dx = m.x - b.naar.x, dz = m.z - b.naar.z, l = Math.hypot(dx, dz); if (m.weg) b.mis = true; if (l > .01 && (!b.mis || m.weg)) { const w = Math.min(1, P.stuur * dt / l); b.naar.x += dx * w; b.naar.z += dz * w; }
      const u = klem(b.t / b.fl, 0, 1); { /* met een boog van opzij */ const lx = b.naar.x - b.van.x, lz = b.naar.z - b.van.z, l = Math.hypot(lx, lz) || 1, w = Math.sin(Math.PI * u) * b.boog; b.x = b.van.x + lx * u + lz / l * w; b.z = b.van.z + lz * u - lx / l * w; } b.y = mix(b.van.y, P.kop, u) + .7 * Math.sin(Math.PI * u); if (u < 1) continue;
      const x = p.x - b.x, z = p.z - b.z, L = Math.hypot(x, z), raak = L < P.straal && voet < P.hoog && !b.mis && !onder; if (!raak) { const lx = b.naar.x - b.van.x, lz = b.naar.z - b.van.z, l = Math.hypot(lx, lz) || 1, w = -Math.PI * b.boog, vx = lx + lz / l * w, vz = lz - lx / l * w, n = Math.min(1, 16 * b.fl / Math.hypot(vx, vz)) / b.fl; b.door = { t: 0, x: vx * n, z: vz * n }; if (onder && L < P.straal && !b.mis) R.zeg(o, 'mis', { onder: true, pos: { ...p } }); continue; }
      b.weg = true; R.zeg(o, 'puinklap', { pos: { x: b.x, y: y0, z: b.z }, yaw: Math.atan2(b.naar.x - b.van.x, b.naar.z - b.van.z) }); this.puinRaakt(o, R, held, b, L > .1 ? { x: x / L, z: z / L } : { x: Math.sin(r.yaw), z: Math.cos(r.yaw) });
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
