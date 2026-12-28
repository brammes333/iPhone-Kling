// Wat je hoort van de stad zelf (de opnames U01 tot U24, lijst in docs/delen/stad-en-spin.md): de verre stad, de wind boven op de daken, de rails die gaan zingen voor de trein komt, auto's, een hond ver weg, was aan de lijn, een lantaarn die knettert, stoom, stemmen achter glas, en de stilte in de kapotte flat.
// De stad is moe en bijna leeg: alles staat zacht, en hoe hoger je bent hoe meer wind en hoe minder stad. Wat vast op een plek staat hoor je alleen van dichtbij. Alles in maten van de stad; wat drones, mensen en geld doen staat in hun eigen bestand.
import { BRANDTRAPPEN, HUIZEN, KLIM, LANTAARNS, POORTEN, PUTTEN, RUINE, hoog, straat } from './stadkaart.js';
import { op as gevel, dakY } from './stadklim.js';
import { kl, lu } from './deelgeluid.js';
const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { const u = klem((x - a) / (b - a)); return u * u * (3 - 2 * u); }, tus = (a, b) => a + (b - a) * Math.random();
// hoe hard alles is
export const SG = { stad: .17, wind: .22, rail: .36, trein: .85, na: .30, op: .50, land: .50, klap: .85, flap: .55, depot: .24, auto: .34, toeter: .34, geraakt: .55, lantaarn: .16, koeler: .13, plaat: .20, was: .15, stoom: .16, glas: .17, hond: .13, flat: .24, ring: .30 };

// alles wat vast op een plek staat: { id, x, y, z, ver (tot hier hoor je het), hard }
function bronnen() {
  const L = [], zet = (id, x, y, z, ver, hard) => L.push({ id, x, y, z, ver, hard }); for (const l of LANTAARNS) if (l.hoe === 'knip') zet('U14', l.x, (l.y ?? hoog(l.x, l.z)) + 4.6, l.z, 15, SG.lantaarn);
  for (const h of HUIZEN) for (const d of h.dak) if (d.s === 'koeler' || d.s === 'was') { const [x, z] = gevel(h, d.u, d.v); zet(d.s === 'was' ? 'U17' : 'U15', x, dakY(h) + .9, z, 12, d.s === 'was' ? SG.was : SG.koeler); }
  /* de was boven Laundry Alley */ const p = straat('L1').p; for (let i = 0; i < p.length - 1; i++) for (let u = .08; u < 1; u += .16) { const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, z = p[i][1] + (p[i + 1][1] - p[i][1]) * u; zet('U17', x, hoog(x, z) + 5, z, 15, SG.was); }
  for (const [x, z, s] of PUTTEN) zet('U18', x, hoog(x, z) + .2, z, 9, SG.stoom * Math.min(1.2, s)); return L;
}

export class StadKlank {
  constructor(stad) { this.stad = stad; this.t = 0; this.wacht = 0; this.dr = 0; this.dicht = []; this.hondT = 14; this.glasT = 9; this.plaatT = 6; this.piek = 0; this.autoWas = 99; }
  get S() { return this.stad.S; }
  // zijn de opnames er al? Zo niet, dan klinkt het oude, gemaakte geluid (klank in stadspel.js)
  get kan() { return !!this.S.klank?.kan('U01'); }
  w(x, y, z) { return this.stad.wer({ x, y, z }); }

  // elk beeld. p = de held in maten van de stad, dr = hoe hard hij de trein voelt (0 tot 1), op = hij staat op de trein
  stap(p, dt, dr, op, auto) {
    const { S, stad } = this, avond = stad.moment === 'avond' ? 1 : 0, film = !!stad.f && !stad.gidsStil, binnen = stad.elk('dicht') ? 1 : 0; this.t += dt; this.binnen = (this.binnen ?? binnen) + (binnen - (this.binnen ?? binnen)) * klem(dt * 3); const uit = 1 - .7 * this.binnen;
    /* de kapotte flat: daar is het stil */ const R = RUINE, fl = glad(9, 5, Math.hypot(Math.max(0, Math.abs(p.x - R.x - 8) - 9), Math.max(0, Math.abs(p.z - R.z + 5) - 6))), hoogte = glad(6, 17, p.y); lu(S, 'U21', SG.flat * fl, {});
    lu(S, 'U01', SG.stad * uit * (1 - .55 * fl) * (1 - .35 * hoogte) * (1 - .25 * avond), {}); lu(S, 'U02', SG.wind * uit * hoogte * (op ? .4 : 1), {});
    /* de trein: eerst zingt de rail, dan is hij er, en daarna rammelen de ramen nog na */ if (dr > .012 && this.dr <= .012 && !op) kl(S, 'U03', SG.rail, { pos: this.w(p.x, 12, p.z + (p.z > -27 ? -8 : 8)), ver: 22, wissel: .03 }, null, 16); lu(S, 'U04', SG.trein * dr * (op ? .35 : 1), { dof: 700 + 9000 * dr * dr, toon: .94 + .06 * dr, vlug: .12 }); this.piek = Math.max(this.piek * Math.exp(-dt / 5), dr); if (this.piek > .45 && dr < .16 && dr < this.dr && !op) { this.piek = 0; kl(S, 'U05', SG.na, {}); } this.dr = dr; lu(S, 'U06', op ? SG.op : 0, {}); const dep = Math.min(...POORTEN.map(q => Math.hypot(p.x - q.x, p.z - q.z, (p.y - q.y0) * .7))); lu(S, 'U10', SG.depot * glad(26, 9, dep), {});
    this.autoStap(auto, p, dt); if (film) return; this.los(p, dt, avond, uit); if ((this.wacht -= dt) <= 0) { this.wacht = .35; this.L ??= bronnen(); this.dicht = []; for (const id of ['U14', 'U15', 'U17', 'U18']) { let b = null, m = 1e9; for (const q of this.L) if (q.id === id) { const d = Math.hypot(q.x - p.x, q.y - p.y - 1, q.z - p.z); if (d < q.ver * 1.3 && d < m) { m = d; b = q; } } if (b) this.dicht.push(b); } }
    for (const q of this.dicht) lu(S, q.id, q.hard * uit * glad(q.ver, q.ver * .3, Math.hypot(q.x - p.x, q.y - p.y - 1, q.z - p.z)), { pos: this.w(q.x, q.y, q.z), ver: 40, vlug: .2 });
  }
  // de auto: je hoort hem zoeven op het moment dat hij langs je komt. De opname is op ,7 tel op zijn hardst
  autoStap(a, p) { if (!a) return; const dx = p.x - a.x, dz = p.z - a.z, l = Math.hypot(dx, p.y - a.y, dz), v2 = a.vx * a.vx + a.vz * a.vz; if (l < 26 && v2 > 9) { const tot = (dx * a.vx + dz * a.vz) / v2, zij = Math.hypot(dx - a.vx * tot, dz - a.vz * tot); if (tot > .1 && tot < .75 && zij < 15) kl(this.S, 'U11', SG.auto * klem(1.25 - zij / 16, .3, 1), { pos: this.w(a.x, a.y + .8, a.z), ver: 20, wissel: .12 }, null, 5); } }
  // wat er af en toe is: een hond, iemand achter een raam, een losse plaat in de wind
  los(p, dt, avond, uit) {
    const { S } = this; if (S.praten?.bezig || S.stem?.zegt) return; if ((this.hondT -= dt) <= 0) { this.hondT = avond ? tus(22, 45) : tus(40, 80); const a = Math.random() * 6.283; kl(S, 'U20', SG.hond * uit, { pos: this.w(p.x + 45 * Math.sin(a), p.y + 4, p.z + 45 * Math.cos(a)), ver: 90 }); }
    if ((this.glasT -= dt) <= 0) { this.glasT = tus(13, 30); const h = this.huis(p, 11, h => 'bfc'.includes(h.soort)); if (h && p.y < h.h.y + 7) kl(S, 'U19', SG.glas * uit * (avond ? 1.2 : 1), { pos: this.w(h.x, h.h.y + 4.5, h.z), ver: 12, van: tus(0, 5), lang: 5.5 }); else this.glasT = 3; }
    if ((this.plaatT -= dt) <= 0) { this.plaatT = tus(8, 20); const h = this.huis(p, 16, h => h.soort === 'g'); if (h) kl(S, 'U16', SG.plaat * uit, { pos: this.w(h.x, h.h.y + 5, h.z), ver: 12, van: tus(0, 3), lang: 3.5 }); else this.plaatT = 3; }
  }
  // het dichtstbijzijnde huis van een soort: { h, x, z } (de plek op de voorgevel het dichtst bij hem)
  huis(p, ver, f) { let b = null, m = ver; for (const h of HUIZEN) { if (!f(h)) continue; const u = klem((p.x - h.q[0][0]) * h.dx + (p.z - h.q[0][1]) * h.dz, .5, h.w - .5), [x, z] = gevel(h, u, .2), d = Math.hypot(x - p.x, z - p.z); if (d < m) { m = d; b = { h, x, z }; } } return b; }

  // wat de trein en de auto's met hem doen (zag in stadspel.js). Geeft true als het geluid er was
  zag(w, pos) {
    if (!this.kan) return false; const { S } = this, o = { pos: pos && this.stad.wer(pos), ver: 14 }; if (w === 'op') kl(S, 'U07', SG.land, {}, null, 1); else if (w === 'klap') { kl(S, 'U08', SG.klap, {}); } else if (w === 'tik') kl(S, 'U08', SG.klap * .5, { toon: 1.2 }); else if (w === 'schep') kl(S, 'U07', SG.land * 1.2, { toon: .9 }); else if (w === 'auto') kl(S, 'U13', SG.geraakt, {}); else if (w === 'veeg') kl(S, 'U09', SG.flap, {}); else if (w === 'toeter') kl(S, 'U12', SG.toeter, { ...o, ver: 22, wissel: .12 }); return true;
  }
  // zijn haak klikt om een ring
  held(e) { if (e.t === 'vast' && e.soort === 'punt') kl(this.S, 'U22', SG.ring, { pos: e.punt, ver: 14 }, null, 1); }
  // waar hij op loopt (v = zijn voet in de wereld): ijzer op de trein en de brandtrappen, dakleer en grind op een dak
  looptOp(v) {
    if (this.stad.rit.op?.soort === 'trein') return { id: 'U24', k: 1.1 }; const p = this.stad.lok(v); for (const t of BRANDTRAPPEN) { const h = HUIZEN[t.h], x = p.x - h.q[0][0], z = p.z - h.q[0][1], u = x * h.dx + z * h.dz, a = x * h.n[0] + z * h.n[1]; if (a > -.1 && a < 1.8 && u > t.u0 - 1 && u < t.u1 + 1 && p.y > h.y + 1.2) return { id: 'U24', k: 1 }; }
    for (const l of KLIM.LADDERS) if (Math.hypot(p.x - l.x, p.z - l.z) < .8 && p.y > l.y + .6 && p.y < l.y + l.h - .3) return { id: 'U24', k: .8 }; const h = p.y > 4 ? HUIZEN.find(h => { const x = p.x - h.q[0][0], z = p.z - h.q[0][1], u = x * h.dx + z * h.dz, a = -(x * h.n[0] + z * h.n[1]); return u > -.2 && u < h.w + .2 && a > -.2 && a < h.D + .2 && Math.abs(p.y - dakY(h)) < .35; }) : null; return h ? { id: 'U23', k: 1 } : null;
  }
}
