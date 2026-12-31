// Wat je hoort van de held zelf (H..), zijn kreten (C..), Kling (K..) en het spel (I..). De opnames speelt klank.js af, de lijst staat in docs/geluid-elevenlabs.md. Hier staat alleen: wanneer, en hoe hard.
// zag(e) krijgt elke gebeurtenis van de held, wereld(e) die van de wereld, en stap(dt) loopt elk beeld, na de houding van de held. In het openingsfilmpje en in de sprong zwijgt hij: die maken hun eigen geluid (straatgeluid.js, openriool.js, sprong.js). In alle andere filmpjes hoor je hem gewoon.
import { INSTEEK } from './schedehand.js';
import { KAMERS, HAL, langsHal } from './rioolkaart.js';
import { GALM2 } from './klank.js';
import { ondiep } from './voetwater.js';
import { vloer } from './deelgeluid.js';
const EIGEN = { Muis: 'Z19', Vleermuis: 'F06', Neushoorn: 'O13' }; /* staal op deze beesten maakt hun eigen geluid */
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * klem(u, 0, 1), VOET = ['Left', 'Right'], zwijgt = f => f === 'opening' || f === 'sprong';
// hoe hard alles is, bij elkaar. Stappen het zachtst, de slam het hardst
export const HG = {
  stap: [.05, .10, .17, .20] /* schuifelen, wandelen, rennen, sprinten */, sprong: .26, dubbel: .30, zacht: [.10, .20], hard: [.28, .60], rol: [.18, .28] /* droog, in het water */, dash: .30, wind: [.04, .22], cape: .07,
  pak: .32, weg: .36, slag: .28, ren: .42, kets: .42, vuist: .46, steek: .50, blok: .26, vang: .50, optijd: .58, hang: .30, neer: .30, slam: .92, zwaai: .42,
  haak: .52, vast: .40, mis: .28, haal: .15, sling: .26, los: .16, gooi: .40, au: .52, dood: .62, terug: .40, kreet: .42,
  zoem: .065, noot: .20, wijst: .24, tip: .26, traag: [.16, .30], knop: .24, goed: .26, tik: .20, kies: .28, wiel: .30, punt: .30, rat: .24, over: .28, hart: [.16, .34], slok: .26
};
export const KREET = { kans: .33, rust: 2.2 /* zoveel tellen na een kreet is het weer aan een sprong of een slag */ };
const VLUG = .004; /* komen er beelden sneller dan dit, dan wordt er vooruit gespoeld: dan blijft het stil */

export class HeldGeluid {
  constructor(S) { this.S = S; this.laatst = {}; this.moe = {}; this.st = {}; this.kr = null; this.krT = -9; this.t0 = 0; this.reel = 0; this.wn = -1; this.traagT = 1; this.wilLos = 0; }
  get nu() { return performance.now() / 1000; }
  // een geluid van hier. gat = zoveel tellen klinkt hetzelfde niet nog eens. Hoor je iets vaak achter elkaar, dan wordt het vanzelf zachter
  s(id, hard, o = {}, gat = .14) { const t = this.nu; if (this.spoelt || t - (this.laatst[id] ?? -9) < gat) return null; const m = this.moe[id] ??= { n: 0, t }; m.n *= Math.exp(-(t - m.t) / 1.6); m.t = t; const q = this.S.klank.speel(id, hard / (1 + .15 * m.n), o); if (q) { this.laatst[id] = t; m.n++; } return q; }
  // zijn eigen geluiden zitten aan hem vast
  h(id, hard, o = {}, gat) { return this.s(id, hard, { pos: this.S.p, ver: 10, ...o }, gat); }
  // zijn zwaard erin of eruit, precies op het schuiven (schedehand.js)
  wisselKlank() { const w = this.wissel, z = this.S.fig?.zs; if (!w) return; if (z && !z.stop && z.in === w.in && z.t < (w.in ? INSTEEK.IN.schuif[0] + .02 : INSTEEK.UIT.pak + .04)) return; this.wissel = null; w.in ? this.h('H13', HG.weg) : this.h('H12', HG.pak); }
  // een kreet: nooit twee door elkaar, en nooit terwijl hij zelf iets zegt. zwaar 0 = een sprong of een slag, 1 = geraakt, 2 = dood. Een zwaardere gaat voor
  kreet(id, zwaar = 0, kans = KREET.kans, hard = HG.kreet) {
    const { S } = this, t = this.nu, q = S.stem?.zegt, bezig = this.kr && S.klank.los.has(this.kr.q); if (this.spoelt || q?.wie === 'held' && zwaar < 2) return; if (!zwaar && (bezig || t - this.krT < KREET.rust || Math.random() > (q ? kans / 2 : kans))) return; if (bezig) { if (this.kr.zwaar >= zwaar) return; this.kr.q.stop(.05); }
    const k = S.klank.speel(id, hard, { pos: S.p, ver: 10 }); if (k) { this.kr = { q: k, zwaar }; this.krT = t; }
  }
  // in welke ruimte hij is, voor de galm. De opening, de eerste buis en de rattenkamer regelen dat zelf
  plek() {
    const { S } = this, r = S.riool; if (!r.aan) { S.klank.plek = GALM2[S.stem?.deel2?.()] || 'droog'; return; } if (r.film?.soort === 'opening' || r.fase === 'ren' || r.fase === 'muis') return; const p = S.p, a = langsHal(p);
    S.klank.plek = Object.values(KAMERS).some(k => Math.hypot(p.x - k.x, p.z - k.z) < k.r + .5) || r.fase === 'gang' && a.l > 0 && a.l < HAL.l && Math.abs(a.zij) < HAL.half + 1 ? 'zaal' : 'buis';
  }

  // ---------------- wat hij doet ----------------
  zag(e) {
    const { S } = this, h = S.held; if (e.t === 'herstart') { this.st = {}; this.reel = 0; this.haakD = null; if (this.dood) { this.dood = false; this.h('H34', HG.terug); } return; } if (zwijgt(S.riool.film?.soort)) return;
    switch (e.t) {
      case 'sprong': if (!e.golf) this.h('H04', HG.sprong, { deel: Math.random() < .5 ? 0 : 2 /* de andere twee beginnen te laat */ }); this.kreet('C01'); break;
      case 'super': this.h('H04', HG.sprong * 1.3, { deel: 0, toon: .9 }); this.kreet('C01'); break;
      case 'losSprong': case 'afzet': this.h('H04', HG.sprong, { deel: 2 }); this.kreet('C01'); break;
      case 'greep': if (h.klim?.W?.ladder) this.h('X58', .15, { lang: .55, toon: .96 + .1 * Math.random() }, .16); break;
      case 'dyno': case 'optrekken': this.h('H11', HG.cape); this.kreet('C01'); break;
      case 'dubbel': this.h('H35', HG.dubbel, { toon: 1.08, wissel: .04 }); break; case 'flip': this.h('H11', HG.cape * 1.4); break;
      case 'dash': case 'luchtdash': this.h('H35' /* zijn raketlaarzen: de eigenaar koos deze mix zelf (geluid/boosters, nummer 13) */, HG.dash, { toon: 1 + .04 * (h.vaartN || 0), wissel: .04 }); break;
      case 'rol': this.h('H10', HG.rol[+this.nat(S.p)]); break;
      case 'land': this.land(e); break;
      case 'smak': if (e.deel === 'plat') { this.h('H07', HG.hard[1]); this.kreet('C04', 1, 1); } break;
      case 'tegen': case 'muur': if (e.kracht > 11) this.kreet('C04', 1, .6); break;
      case 'zit': if (e.deel === 'plof') this.h('H11', HG.cape); break;
      /* het zwaard en de vuisten. Zijn slag door de lucht staat in stap: die hoort bij het moment dat de kling gaat */
      case 'wapen': this.wissel = { in: e.naar !== 'zwaard' }; break; /* gaat het rustig, dan klinkt het pas als het staal echt schuift (wisselKlank) */
      case 'raak': this.raak(e); break;
      case 'steek': if (e.deel === 'punt') this.s('H16', HG.kets, { pos: e.pos, ver: 10, deel: 1 + (Math.random() * 3 | 0) }); break;
      case 'prik': if (e.deel === 'stoot' && !e.vuist) this.h('H26', HG.steek, { na: .05 }, .35); break;
      case 'kwak': if (e.deel === 'op') this.kreet('C02'); break;
      case 'klap': this.klap(e); break;
      case 'blok': if (e.deel === 'in') this.h('H29', HG.blok, {}, .3); else if (e.deel === 'raak') e.tijd ? this.h('H31', HG.optijd) : this.h('H30', HG.vang); break;
      /* de haak */
      case 'haakWeg': this.h('H20', HG.haak); break; case 'vast': this.s('H21', HG.vast, { pos: e.punt, ver: 14 }); break;
      case 'los': if (e.soort === 'krat') this.wilLos = Math.max(this.wilLos, HG.los); break; case 'gooi': this.wilLos = HG.gooi; break;
      /* zijn leven */
      case 'au': if (!h.sleur) this.h('H32', HG.au); if (e.dood) { this.dood = true; this.h('H33', HG.dood); this.kreet('C08', 2, 1, .52); } else this.kreet('C03', 1, 1); this.auT = this.nu; break;
      case 'omver': if (this.nu - (this.auT ?? -9) > .3) this.kreet('C04', 1, .6); break;
      case 'genees': if (e.n > .5 && e.n <= 25 && !S.riool.film) this.s('I12', HG.slok); break;
    }
  }
  nat(p) { const w = this.S.riool.aan ? ondiep(p.x, p.z) : null; return w !== null && p.y < w + 1.4; }
  land(e) {
    const k = e.kracht, s = e.soort; this.landT = this.nu; if (s === 'klap' || k < 2.5) return; const hard = s === 'diep' || s === 'zwaar' || s === 'omver';
    if (hard) this.h('H07', mix(...HG.hard, (k - 10) / 8)); else this.h('H06', mix(...HG.zacht, (k - 3) / 9), { toon: s === 'half' ? .92 : 1 }); if (hard || s === 'half') this.h('H11', HG.cape, { na: .05 }); if (s === 'zwaar') this.kreet('C04', 1, .5);
  }
  klap(e) {
    const v = this.vlucht ??= []; if (e.deel === 'op') v.push(this.h('H17', HG.hang, { van: .50 })); else if (e.deel === 'neer') { v.push(this.h('H18', HG.neer, { van: .12, toon: 1.2 })); this.kreet('C02', 0, .5); }
    else { for (const q of v) q?.stop(.05); v.length = 0; this.s('H19', HG.slam * (e.vuist ? .8 : 1) * mix(.86, 1, e.hoog / 8), { pos: e.pos, ver: 14, toon: e.vuist ? 1.1 : 1 }); }
  }
  // zijn zwaard of zijn vuist raakt iets. Staal op een rat maakt ratgeluid.js zelf (Z19)
  raak(e) {
    const o = { pos: e.pos, ver: 12 }; if (e.soort === 'doorboor') { e.vuist ? this.s('H28', HG.vuist * 1.2, o) : this.s('H26', HG.steek, o, .35); return; } if (e.vuist || this.S.held.wapen === 'vuisten') { this.s('H28', HG.vuist, o); return; }
    if (e.soort === 'muur' || e.vonk || e.stof === 'metaal' && !this.S.klank.kan(EIGEN[e.k])) this.s('H16', HG.kets * (e.soort === 'kapot' ? .8 : 1), { ...o, deel: 1 + (Math.random() * 3 | 0) /* de eerste opname is te zacht en ruist */ });
  }

  // ---------------- wat er in de wereld gebeurt ----------------
  wereld(e) { const { S } = this, r = S.riool; if (e.t === 'herstart') { this.st = {}; this.haakD = null; } else if (e.t === 'riool' && r.aan && !S.kijkje && r.soort === 'verhaal' && !S.test?.aan && !S.les?.aan && (e.deel === 'punt' && e.id === r.punt || e.deel === 'hekOpen' && e.id === 'uit2')) this.bewaard = true; } /* hetzelfde als bewaarPlek in spel.js */

  // ---------------- elk beeld ----------------
  stap(dt) { this.wisselKlank();
    const { S } = this, t = this.nu, h = S.held, f = S.riool.film?.soort, stil = zwijgt(f); this.spoelt = t - this.t0 < VLUG; this.t0 = t; if (this.spoelt) return; this.plek(); this.spel(t, f);
    const v = h.snel(), vh = Math.hypot(v.x, v.z); this.stappen(h, vh, stil, t); if (stil) { this.wilLos = 0; this.slagN = h.slag; return; } this.kling(f);
    // slaan: op het moment dat de kling gaat. In volle vaart is het een andere, bredere haal
    const s = h.slag; if (s !== this.slagN && (!s || s.vuist || s.u >= (s.ren ? .3 : .9))) { this.slagN = s; if (s && !s.vuist) { s.ren ? this.h('H15', HG.ren) : this.h('H14', HG.slag); this.kreet('C02', 0, s.ren ? KREET.kans : .2); } }
    if (this.wilLos) { this.h('H25', this.wilLos, {}, .25); this.wilLos = 0; }
    if (h.flauw) return; const K = S.klank, op = h.sleur ? 0 : klem((vh - 8.5) / 10, 0, 1); if (op > 0) K.lus('H09', mix(...HG.wind, op), { toon: .92 + .28 * op, vlug: .2 });
    this.haak(h, dt, t); /* een scherpe bocht: zijn cape en zijn spullen */ const y = Math.atan2(h.kijk.x, h.kijk.z), d = Math.abs(Math.atan2(Math.sin(y - this.yw), Math.cos(y - this.yw))); this.yw = y; this.bocht = (this.bocht || 0) * Math.exp(-dt / .12) + (d || 0); if (this.bocht > 1.3 && vh > 3 && h.opGrond) { this.bocht = 0; this.h('H11', HG.cape, {}, 1.6); }
  }
  // zijn voeten: het echte moment dat een voet neerkomt (voeten.js), met de ondergrond die daar ligt
  stappen(h, vh, stil, t) {
    for (const k of VOET) {
      const f = this.S.fig.voeten.f[k], was = this.st[k]; if (f.stap === was || f.st !== 'staat') continue; this.st[k] = f.stap; if (was === undefined || stil || !h.opGrond || h.zwem || h.sleur || h.flauw || h.rolT > 0 || h.sliding || t - (this.landT ?? -9) < .13) continue;
      const w = this.S.riool.aan ? ondiep(f.p.x, f.p.z) : null, nat = w !== null && f.p.y < w + .02, kamer = nat && ['muis', 'vleermuis'].some(n => Math.hypot(f.p.x - KAMERS[n].x, f.p.z - KAMERS[n].z) < KAMERS[n].r), P = HG.stap;
      const wat = nat || this.S.riool.aan ? null : vloer(this.S, f.p), id = wat ? wat.id : !nat ? 'H01' : kamer ? 'H03' : 'H02', hard = (wat?.k ?? 1) * vh < .6 ? P[0] : vh < 7.4 ? mix(P[1], P[2], (vh - 1.5) / 5.9) : mix(P[2], P[3], (vh - 7.4) / 6); if (t - (this.stapT ?? -9) < .10) continue; if (id === null) { this.stapT = t; continue; } const q = S_(this, id, hard * (.88 + .24 * Math.random()), f.p); if (q) this.stapT = t;
    }
  }
  haak(h, dt, t) {
    const q = h.haak, K = this.S.klank; if (!q) { this.haakD = null; this.reel = 0; return; }
    if (q.st === 'mis') { if (q.t - q.wacht > .18 && this.misH !== q) { this.misH = q; this.s('H22', HG.mis, { pos: q.vastPunt, ver: 16 }); } return; } if (q.st === 'sling') { const k = klem(Math.abs(q.w) / (q.max || 12), 0, 1); if (k > .06) K.lus('H24', HG.sling * (.35 + .65 * k), { toon: .65 + .65 * k, pos: this.S.p, ver: 10 }); return; }
    if (q.st !== 'vast') return; const p = this.S.p, l = Math.hypot(q.pos.x - p.x, q.pos.y - p.y, q.pos.z - p.z), wil = this.haakD !== null && dt > .001 ? (this.haakD - l) / dt : 0; this.haakD = l; this.reel += (klem(wil, 0, 20) - this.reel) * (1 - Math.exp(-dt / .06)); if (this.reel > 1.5) K.lus('H23', HG.haal * klem(this.reel / 9, .35, 1), { toon: .85 + .025 * this.reel, dof: 6500, pos: p, ver: 10 }); /* de lier hoor je alleen als het touw korter wordt */
  }
  // Kling: zijn zachte zoem, en zijn noot als hij schrikt, blij is of ergens heen vliegt. Praat hij zelf, dan is de noot heel zacht
  kling(f) {
    const { S } = this, k = S.kling; if (!k?.aan || k.dood) { this.kst = null; this.kw = null; return; } S.klank.lus('K07', HG.zoem, { pos: k.p, ver: 4, dof: 1500 /* daarboven is het vooral ruis */, toon: 1 + .02 * Math.min(6, k.v.length()), vlug: .2 });
    if (k.stem !== this.kst) { this.kst = k.stem; const id = k.stem === 'bang' ? 'K09' : k.stem === 'blij' ? 'K10' : null; if (id) { const zegt = S.stem?.zegt?.wie === 'kling'; this.s(id, HG.noot * (zegt ? .4 : 1), { pos: k.p, ver: 9, ...(id === 'K09' ? { deel: Math.random() < .5 ? 1 : 2 } : {}) }, zegt ? 9 : 3); } }
    const w = k.wijst; if (w !== this.kw && (!w || w.t > .28)) { this.kw = w; if (w && !f) this.s('K08', HG.wijst, { pos: k.p, ver: 9 }, 2); }
  }

  // ---------------- het spel zelf ----------------
  spel(t, f) {
    const { S } = this, K = S.klank, w = S.wiel, z = S.verhaal?.tijd ?? 1, h = S.held;
    // het wapenwiel: open, een tikje per vak, een klik als je kiest
    if (w.open !== !!this.wo) { this.wo = w.open; if (w.open) { this.wq = this.s('I06', HG.wiel, {}, 0); this.wn = w.nu; } else { this.wq?.stop(.08); if (this.wn >= 0) this.klik(); } } else if (w.open && w.nu !== this.wn) { this.wn = w.nu; if (w.nu >= 0) this.tik(); }
    // bij uitleg wordt de tijd traag, en loopt hij weer
    if (!this.traag && z < .9 && z < this.traagT) { this.traag = true; this.s('I01', HG.traag[+!S.verhaal.nu?.L.half], {}, 1.5); } else if (this.traag && z > this.traagT + .02) { this.traag = false; this.s('I02', HG.traag[0] * 1.4, {}, 1); } this.traagT = z;
    // een vijand vastzetten en loslaten
    const l = S.lock?.nu, v = l?.vijand && !S.lock.isDood() ? l : null; if (v !== this.lk) { const was = this.lk; this.lk = v; if (v || was && !l && !h.flauw && !f) this.s('I05', HG.tik * (v ? 1.2 : .8), { van: .40, lang: .30, toon: v ? 1 : .8 }, .1); }
    // de teller van de ratten, het bewaarde punt, en Skip: een veer die opspant en los schiet op het moment dat hij vol is
    const n = S.zwerm?.teller; if (n) { if (n.aan && this.tn !== null && n.nu !== null && n.nu < this.tn) this.s('I09', HG.rat); this.tn = n.aan ? n.nu : null; } if (this.bewaard && !zwijgt(f)) { this.bewaard = false; this.s('I08', HG.punt); }
    const o = S.film?.over || 0; if (o > .10 && o > this.ov && !this.sq) this.sq = this.s('I10', HG.over, { toon: .66 }, 0); else if (this.sq && o < this.ov) { if (this.ov < .95) this.sq.stop(.06); this.sq = null; } this.ov = o;
    // bijna geen leven meer: een hartslag. Na een tijdje zakt hij wat weg
    const laag = !f && !h.flauw && h.leven > 0 && h.leven <= 25 && !w.open; this.laagT = laag ? (this.laagT || 0) + Math.min(.1, t - (this.lt ?? t)) : 0; this.lt = t; if (laag) K.lus('I11', mix(HG.hart[1], HG.hart[0], h.leven / 25) * mix(1, .55, (this.laagT - 8) / 10), { toon: mix(1.15, 1, h.leven / 25), vlug: .3 });
  }
  // de kluis: in elke opname zit eerst een tikje en daarna een klik (tellen vanaf het begin)
  tik(hard = 1) { return tik(this.S, hard); }
  klik(hard = 1) { return klik(this.S, hard); }
}
const S_ = (g, id, hard, p) => g.spoelt ? null : g.S.klank.speel(id, hard, { pos: p, ver: 11 });
// voor de menu's, waar het spel stil staat (hoofdmenu.js): over een knop gaan, en kiezen
const KLIK = [.29, .64, .23, .23]; let klikT = -9;
export function tik(S, hard = 1) { const t = performance.now() / 1000; if (t - klikT < .07) return null; klikT = t; return S.klank?.speel('I07', HG.tik * hard, { lang: .16 }); }
export function klik(S, hard = 1) { klikT = performance.now() / 1000; const d = Math.random() * 4 | 0; return S.klank?.speel('I07', HG.kies * hard, { deel: d, van: KLIK[d], lang: .20 }); }
