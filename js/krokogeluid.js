// Wat je hoort in de krokodilkamer (D), van de stunbom (N) en in het Enraged gevecht (E). De opnames speelt klank.js af, de lijst staat in docs/geluid-elevenlabs.md. Hier staat: wanneer, hoe hard, en waar het vandaan komt.
// kroko(e), bom(e), riool(e) en zwem(e) krijgen de gebeurtenissen uit spel.js, stap() loopt elk beeld voor alles wat doorloopt. De filmpjes (genade.js, bomscene.js, woestscene.js), de stunbom (stunbeeld.js) en de vloed en de leidingen (woestbeeld.js) roepen kl() zelf aan.
// Regels: hij heeft een keel, dus een grom stopt zodra hij brult (keel). Is een opname er nog niet, dan klinkt het oude gemaakte geluid, nooit allebei.
import { KAMERS, KROKODIL, WATER } from './rioolkaart.js';
import { klink } from './paniek.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), C = KAMERS.baas;
// hoe hard alles is, bij elkaar
export const KG = {
  grom: .74, wakker: .60, brul: .92, woede: 1, hap: .80, smak: .84, duik: .46, spring: .60, plof: .90, boven: .90, staart: .30, schud: .72, bek: 1, pijn: .74, tanden: .46, hijs: .58, glijdt: .46,
  zwem: .46, hijg: .60, stroom: .50, kamer: .30, kreun: [.14, .42] /* rustig, en als alles rood is */, lek: [.10, .36] /* een leiding, alle zes */, vloed: [.24, .92] /* ver weg, vlak voor je */,
  pijp: .72, valt: .84, plons: .50, zinkt: .22, knal: .95, kraakt: [.22, .66] /* een andere hoop, die van jou */, weg: .50, hek: .80, water: .56, slag: .18, uit: .34, pakket: .40, ver: 26 /* op zoveel meter is hij half zo hard */
};
// een los geluid, met het oude erachter als de opname er nog niet is. o: zie speel in klank.js
export const kl = (S, id, hard, pos, oud, o) => klink(S, id, hard, { pos, ver: KG.ver, ...o }, oud);
// is de opname er (nog) niet?
export const mist = (S, id) => !S.klank?.kan(id);

export class KrokoGeluid {
  constructor(S) { this.S = S; this.q = null; this.oud = null; this.v = 0; this.laatst = {}; }
  // niet twee keer hetzelfde vlak na elkaar
  rust(id, d) { const t = performance.now() / 1000; if (t - (this.laatst[id] ?? -9) < d) return true; this.laatst[id] = t; return false; }
  // iets uit zijn keel: het vorige houdt op
  keel(id, hard, pos, oud, o) { if (this.q && !mist(this.S, id)) this.q.stop(.12); return this.q = kl(this.S, id, hard, pos, oud, o) || this.q; }
  zwijg(d = .12) { this.q?.stop(d); this.q = null; }
  // ---------------- wat hij doet (krokoZag in spel.js). k = hoe dichtbij, voor de oude geluiden ----------------
  kroko(e, q, k) {
    const { S } = this, G = S.geluid, f = S.riool.film, woest = S.riool.soort === 'woest', h = f ? 1 : k; switch (e.deel) {
      case 'richt': this.keel('D01', KG.grom, q, () => G.grom(h)); break;
      case 'grom': this.keel('D01', KG.wakker, q, () => G.grom(h)); if (e.o?.robot.st === 'schuif') kl(S, 'D15', KG.glijdt, q, null, { na: .45 }); break; case 'herken': this.keel('D01', KG.wakker, q, null, { toon: .9 }); break;
      case 'open': this.keel('D02', KG.brul * .9, q, () => G.brul(h)); break;
      case 'brul': if (woest) this.keel('E03', KG.woede, q, () => G.brul(h)); else this.keel('D02', KG.brul, q, () => G.brul(h)); break;
      case 'hap': case 'snap': if (!this.rust('hap', .15)) kl(S, 'D03', KG.hap, q, () => G.snap(h)); break;
      case 'grijp': kl(S, 'D03', KG.hap, q, () => G.snap(h)); this.keel('D10', KG.schud, q, null, { na: .08 }); break; case 'gooi': this.zwijg(.2); break;
      case 'smak': kl(S, 'D04', KG.smak * (f ? .9 : 1), q); break;
      case 'gewond': kl(S, 'D28', KG.tanden, q, null, { na: .18 }); this.keel('D12', KG.pijn, q, () => G.grom(k), { na: .55 }); break;
      case 'duik': kl(S, 'D05', KG.duik, q, () => G.stem(58, 40, .7, .10 * h, { toon: 300 })); break;
      case 'hijs': kl(S, 'D13', KG.hijs, q, () => G.kraak(.7 * k)); break;
      case 'sprong': kl(S, 'D06', KG.spring, q); break; case 'boven': case 'gewicht': kl(S, 'D08', KG.boven, q); break; case 'plof': kl(S, 'D07', KG.plof, q); break;
      case 'staart': if (!this.rust('staart', .32)) kl(S, 'D07', KG.staart * (e.pos?.k ?? .8), q, null, { toon: 1.35, lang: 1.1 }); break;
      case 'stun': this.keel('D12', KG.pijn, q, () => { G.grom(1); G.knetter(1); }, { toon: 1.1 }); kl(S, 'N11', .7, q); break;
    }
  }
  // ---------------- de bommen, het pakketje en de hopen (rioolZag in spel.js) ----------------
  bom(e, ver) {
    const { S } = this, G = S.geluid, p = e.pos; switch (e.deel) {
      case 'pijp': kl(S, 'D16', KG.pijp, p, () => G.rommel(.5 * ver, 160), { ver: 34 }); break; case 'valt': kl(S, 'D17', KG.valt, p, () => G.snap(.35 * ver), { ver: 34 }); break;
      case 'plons': kl(S, 'D18', KG.plons, p); break; case 'zinkt': kl(S, 'D18', KG.zinkt, p, null, { toon: .8 }); break;
      case 'raak': this.zwijg(.03); kl(S, 'D11', KG.bek, p, () => G.klap(ver)); break; case 'knal': kl(S, 'D19', KG.knal, p, () => G.klap(.7 * ver)); break;
    }
  }
  riool(e) {
    const { S } = this, G = S.geluid, mijn = S.held.grond?.vlot === e.P; if (e.deel === 'hoopKraakt') kl(S, 'D20', KG.kraakt[+mijn], e.pos, () => G.kraak(mijn ? 1 : .3), { ver: 12 }); else if (e.deel === 'hoopOnder') kl(S, 'D21', KG.weg, e.pos, null, { ver: 14 }); else if (e.deel === 'hekDicht' && e.id === 'achterB') kl(S, 'D23', KG.hek);
  }
  zwem(e) { const { S } = this, i = { in: ['D24', KG.water], gegooid: ['D24', KG.water], slag: ['D25', KG.slag], uit: ['D26', KG.uit] }[e.deel]; if (i) kl(S, i[0], i[1], null, null, { wissel: .06 }); }
  // ---------------- elk beeld: alles wat doorloopt ----------------
  stap(dt) {
    const { S } = this, K = S.klank, r = S.riool, p = S.p; if (!K || !r.aan || Math.hypot(p.x - C.x, p.z - C.z) > C.r + 6) { if (this.q) this.zwijg(); this.oud = null; return; }
    const woest = r.soort === 'woest', film = r.film?.soort, plat = !!S.held.flauw; K.lus('D22', KG.kamer * (woest ? .7 : 1), { vlug: .4 }); if (plat) { if (this.q) this.zwijg(.3); return; }
    const o = S.robots.cirkels.find(c => c.id === 'krokodil')?.robots[0], R = o?.robot, leeft = o && !(o.stuk > 0) && o.leven.nu > 0; if (woest) { const n = leeft ? klem((R.ronde || 0) / 3, 0, 1) : 0; K.lus('E08', KG.kreun[0] + (KG.kreun[1] - KG.kreun[0]) * (film === 'leiding' ? 1 : n), { vlug: .5, toon: .96 + .08 * n }); }
    if (!leeft) { this.oud = null; return; } const q = o.rb.translation(), w = this.oud; if (w && dt > 0) { const v = Math.min(30, Math.hypot(q.x - w.x, q.z - w.z) / dt); this.v += (v - this.v) * (1 - Math.exp(-6 * dt)); } this.oud = { x: q.x, z: q.z };
    const st = R.st, diep = q.y < WATER.y + .8; if (st !== 'suf' && st !== 'genade' && st !== 'film' && diep) K.lus('D09', KG.zwem * klem((this.v - 1) / 8, 0, 1), { pos: { x: q.x, y: WATER.y, z: q.z }, ver: 11, toon: .85 + .025 * klem(this.v, 0, 14), vlug: .2 });
    if (st === 'suf') K.lus('D14', KG.hijg, { pos: { x: q.x, y: q.y + 1, z: q.z }, ver: 13, toon: R.genade ? .9 : 1.04, vlug: .25 }); if (R.lam > 0 && (st === 'open' || st === 'blijf')) K.lus('N06', KG.stroom, { pos: q, ver: 16, vlug: .1 });
  }
}
