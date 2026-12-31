// De geluiden van de training ground (T: de plek zelf, de oefenpop, losse spullen en Don), van de vleermuis (F, ook in het riool) en van de neushoorn (O). De ratten staan in ratgeluid.js, de held in heldgeluid.js. De lijst staat in docs/geluid-elevenlabs.md.
// zag(e) krijgt elke gebeurtenis van de wereld, held(e) die van de held, en stap(dt) loopt elk beeld. Hier staat alleen: wanneer, en hoe hard. Is een opname er nog niet, dan blijft het stil of klinkt het oude geluid op de plek zelf (klink in paniek.js).
import { leeft } from './leven.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * klem(u, 0, 1), punt = q => ({ x: q.x, y: q.y, z: q.z });
// per geluid: [hoe hard, op zoveel meter half zo hard, minstens zoveel tellen ertussen]
export const OG = {
  /* de training ground */ T01: [.15, 0, 0], T02: [.30, 60, 0], T03: [.42, 12, .08], T04: [.50, 14, .1], T05: [.36, 12, .1], T07: [.62, 16, .07], T12: [.62, 18, .1], T13: [.62, 17, .1], T14: [.50, 13, .1], T15: [.26, 12, 0], T16: [.50, 12, .15],
  /* de vleermuis */ F01: [.17, 11, 0], F02: [.46, 17, .25], F03: [.40, 17, .1], F04: [.40, 16, .05], F05: [.42, 14, .06], F06: [.44, 13, .07], F07: [.46, 14, .2], F08: [.56, 16, .1], F09: [.40, 12, .5], F10: [.50, 14, .08],
  /* de neushoorn */ O01: [.60, 22, .5], O02: [.56, 22, .3], O03: [.62, 22, 0], O04: [.72, 26, .5], O05: [.34, 15, .07], O06: [.90, 24, .3], O07: [.52, 20, .5], O08: [.56, 18, .3], O09: [.46, 18, .8], O10: [.50, 18, .5], O11: [.54, 20, .3], O12: [.62, 18, .3], O13: [.40, 14, .07], O14: [.44, 15, .3], O15: [.90, 28, 1], O16: [.52, 20, .6], O17: [.70, 24, .4], O18: [.98, 30, .4], O19: [.46, 9, 0], O20: [.42, 0, 1],
  /* de octopus: een tentakel op de grond, zijn afzet en zijn landing. Dan de harde dreunen: een klap van boven, een kristal dat ontploft, en zijn inslag */ O21: [1, 34, .07], O22: [.80, 28, .4], O23: [1, 40, .4], O24: [1.45, 46, .06], O25: [1.30, 42, .06], O26: [1.60, 60, .3]
};
// een los ding dat ergens tegenaan komt: [het geluid, hoe hard]. En het geluid als het stukgaat
const BONS = { hout: ['T06', .40], rubber: ['T08', .36], metaal: ['T09', .40], steen: ['T10', .44], zand: ['T11', .36], stof: ['T11', .26] }, STUK = { hout: 'T07', metaal: 'T12', steen: 'T13', zand: 'T14', stof: 'T14', rubber: 'T14' };
export const TIK = { van: 1.5 /* zoveel m/s moet zijn vaart ineens veranderen */, vol: 10 /* en vanaf hier is het de volle klap */, tegelijk: 3 /* hooguit zoveel klappen in een beeld */, tussen: .13 /* per ding */, ver: 45 };
const ZWAAR = { klein: .75, middel: .95, zwaar: 1.15 }, STEM = { O01: 1, O02: 1, O04: 1, O09: 1, O11: 1, O16: 1, O17: 1, F02: 1, F03: 1, F09: 1 }; // dit komt uit het beest zelf: stil zodra het stuk is
const soort = o => o?.robot?.S.W?.naam;

export class OefenGeluid {
  constructor(S) { this.S = S; this.laatst = {}; this.st = new Map(); this.stem = new Map(); this.ding = new Map(); this.pop = new Map(); this.t = 0; this.rust = 0; this.golfN = -1; }
  s(id, pos, k = 1, o = {}) { const [hard, ver, tussen] = OG[id], t = this.nu; if (this.S.heldgeluid.spoelt || t - (this.laatst[id] ?? -9) < tussen) return null; const q = this.S.klank.speel(id, hard * k, { pos, ver: ver || undefined, ...o }); if (q) this.laatst[id] = t; return q; }
  get nu() { return performance.now() / 1000; }
  // iets wat een beest zelf laat horen: het begin van het een breekt het ander af
  roep(o, id, k = 1, opt = {}) { const q = this.s(id, punt(o.m3?.position || o.rb.translation()), k, opt); if (!q) return; if (STEM[id]) { this.zwijg(o, .12); this.stem.set(o, q); } }
  zwijg(o, d = .06) { this.stem.get(o)?.stop(d); this.stem.delete(o); }
  stil() { for (const q of this.stem.values()) q.stop(.1); this.stem.clear(); this.st.clear(); this.ding.clear(); this.pop.clear(); this.rust = 1; }

  // ---------------- wat er in de wereld gebeurt ----------------
  zag(e) {
    const o = e.o, n = soort(o); if (e.t === 'herstart') { this.stil(); return; }
    if (e.t === 'kapot') { if (n === 'Neushoorn') { this.zwijg(o); this.s('T12', e.p, .9, { toon: .85 }); } else if (n === 'Vleermuis') { this.zwijg(o); this.s('F08', e.p); } else if (n === 'Kastje') this.s('T12', e.p, .8, { toon: 1.15 }); else if (!n && !this.S.riool.aan && STUK[o.stof]) this.s(STUK[o.stof], e.p, ZWAAR[o.soort] || 1, { toon: o.soort === 'klein' ? 1.12 : o.soort === 'zwaar' ? .9 : 1 }); return; }
    if (e.t === 'popOm') { this.pop.set(o, 1); return; }
    if (e.t === 'bol') { this.s('F05', e.pos, e.deel === 'uit' ? .35 : 1); return; }
    if (e.t === 'geraakt') { if (n === 'Neushoorn') this.pantser(o, e); else if (n === 'Vleermuis' && !e.kill && e.soort !== 'stun') this.roep(o, 'F06', e.soort === 'worp' ? .8 : 1); return; }
    if (e.t !== 'robot') return; if (n === 'Neushoorn') this.neushoorn(o, e); else if (n === 'Vleermuis') this.vleermuis(o, e); else if (n === 'Octopus') this.octopus(e); else if (n === 'Kastje' && e.deel === 'schot') this.s('F04', e.pos, .8, { toon: .9 });
  }
  vleermuis(o, e) {
    switch (e.deel) {
      case 'op': this.roep(o, 'F02', o.robot.C.plafond ? .8 : 1); break; case 'laad': this.roep(o, 'F03'); break; case 'schot': this.s('F04', e.pos); break;
      case 'smak': this.s('T09', e.pos, .55, { toon: 1.1 }); break; case 'verdoofd': this.s('F07', punt(o.rb.translation())); break;
    }
  }
  neushoorn(o, e) {
    const p = e.pos || punt(o.rb.translation()); switch (e.deel) {
      case 'wakker': this.roep(o, 'O01'); break; case 'schraap': this.roep(o, 'O02'); break; case 'storm': this.roep(o, 'O04'); break;
      case 'botst': this.s('O06', p, .55, { toon: 1.15 }); break; case 'knal': this.zwijg(o); this.s('O06', p); this.roep(o, 'O09', 1, { na: .55 }); break;
      case 'rem': this.zwijg(o, .3); this.s('O07', p); break; case 'stoot': this.zwijg(o, .1); this.s('O08', p); break;
      case 'wankel': case 'stun': this.roep(o, 'O09', 1, { na: .15 }); break; case 'schud': this.zwijg(o, .1); this.s('O10', p); break;
      case 'hef': this.roep(o, 'O11'); break; case 'hoef': this.zwijg(o, .1); this.s('O12', p); break;
      case 'steiger': this.roep(o, 'O17'); break; case 'stamp': this.zwijg(o, .1); this.s('O18', p); break;
      case 'kill': this.zwijg(o); this.s('O15', p); break;
    }
  }
  // De octopus-baas. Eigen geluiden: zijn tentakels (O21), zijn sprong (O22 en O23), de zware dreun (O24), een kristal dat ontploft (O25) en zijn inslag (O26). Harde klappen bestaan uit lagen: de klap zelf en iets laags eronder. De rest is geleend, op een andere toon
  octopus(e) {
    if (e.deel === 'kruip') { /* zijn tentakels tikken zacht en snel over de grond als hij op je af komt */ if (!this.S.heldgeluid.spoelt) this.S.klank.speel('O21', .17 * e.k, { pos: e.pos, ver: 26, toon: 1.7 + Math.random() * .8 }); return; }
    if (e.deel === 'klauw') { /* razend rent hij ook op zijn handen: elke klauw bonkt */ if (!this.S.heldgeluid.spoelt) { this.S.klank.speel('O24', .42, { pos: e.pos, ver: 34, toon: 1.25 + Math.random() * .2 }); this.S.klank.speel('O21', .35, { pos: e.pos, ver: 30, toon: .95 }); } return; }
    if (e.deel === 'ontplof') this.laatst.O25 = -9; /* een naknal houdt de volgende grote knal niet tegen */ const L = { dreun: [['O24', 1, .95], ['O18', .7, .72]], zweep: e.hoog ? [['O21', .5, 1]] : [['O21', .95, 1], ['O24', .8, 1.1], ['O18', .4, .8]], mep: [['O21', .9, .95], ['O24', .7, 1.05]], roffel: [['O21', .6, 1.18], ['O24', .5, 1.25]], spring: [['O22', 1, 1], ['O24', .85, .78]], stamp: [['O26', 1, 1], ['O23', .8, .9], ['O24', .9, .7]], ontplof: [['O25', 1, .92 + Math.random() * .2]], napof: [['O25', .28, 1.6]],
      kristalklap: [['O25', 1, .78], ['O26', .9, .9]], puinop: [['O24', .7, .68], ['O18', .6, .7]], puinworp: [['O08', 1.1, .72], ['O22', .5, 1.3]], puinklap: e.klein ? [['T13', .5, 1]] : e.soort === 'rots' ? [['O24', 1, .85], ['T13', .9, .8]] : [['T12', 1, .62], ['O24', .7, 1]], puinraak: [['O24', .9, 1.12]], puinmis: [['O08', 1, 1.25]], glasop: [['O25', 1, .70], ['O24', 1, .7]], glasmik: [['O08', 1, .55]], glasbarst: [['O25', e.i ? .7 : .45, e.i ? 1.35 : 1.7], ['T14', 1, .85]], glaslos: [['O26', 1, .82], ['O25', .9, 1.15], ['O24', 1, .7]], buis: [['O25', .55, 1.3], ['T14', .6, 1.05]], glasraak: [['O25', 1.2, .85], ['O26', 1, 1.05]],
      afweer: e.geest ? [['O06', .6, 1.5]] : [], zwiep: [['O08', .8, .8]], prik: [['O08', .6, 1.3]], haal: [['O08', .9, 1.05]], pak: [['O06', .4, 1.4]], half: [['T14', 1, 1.2]], los: [['T12', .8, 1.3]], smijt: [['O12', 1, .85]], werp: [['O08', .6, 1.7]], razend: [['O06', .9, .8]], gestolen: [['T14', 1, 1.5]], kill: [['O06', .8, .7]] }[e.deel] || []; for (const [id, k, toon] of L) this.s(id, e.pos || punt(e.o.rb.translation()), k, { toon });
  }
  // zijn pantser. Een gewone slag ketst erop, een steek in zijn rug gaat erin, en alleen wat echt pijn doet hoor je aan hem
  pantser(o, e) {
    const p = punt(o.rb.translation()), diep = e.soort === 'doorboor' || e.soort === 'rugsteek'; if (diep) this.s('O14', p, 1, { na: .03 }); else if (e.soort !== 'stun') this.s('O13', p, e.soort === 'dingKlein' ? .6 : e.soort === 'stoot' ? .5 : 1);
    if (!e.kill && (diep || e.schade >= 40)) this.roep(o, 'O16', 1, { na: .16 });
  }
  // een poot van de neushoorn komt neer (robotbeeld.js). In galop is er een geluid voor alle vier samen
  poot(o, p, s) { if (soort(o) !== 'Neushoorn' || o.robot.st === 'storm' && this.S.klank.kan('O03')) return; this.s('O05', punt(p), mix(.55, 1, (s - 1) / 6)); }

  // ---------------- wat de held doet ----------------
  held(e) {
    if (e.t === 'raak' && e.soort === 'pop') { this.s('T03', e.pos, this.S.held.wapen === 'vuisten' ? .75 : 1); return; } if (e.t === 'verdoofd') { this.s('O20', null); return; }
    if (e.t === 'blok' && e.deel === 'raak' && e.soort === 'bol') this.s('F10', e.pos);
  }

  // ---------------- elk beeld ----------------
  stap(dt, dtEcht) {
    const { S } = this, K = S.klank; if (!K.ac || S.heldgeluid.spoelt) return; const thuis = !S.riool.aan && !S.spin?.aan && !S.stad?.aan && !S.plek, film = S.riool.film?.soort; this.t += dt; this.rust = Math.max(0, this.rust - dtEcht);
    if (thuis !== this.thuis) { this.thuis = thuis; this.stil(); } if (thuis) K.lus('T01', OG.T01[0] * (film ? .5 : 1), { vlug: .8 });
    if (!film || film === 'don') this.beesten(K); if (S.held.verdoofT > 0) K.demp(.4); /* je oren suizen: de rest is even ver weg */
    if (!thuis) return; this.golf(K); if (dt > 0) this.spullen(K, dt); this.poppen();
  }
  beesten(K) {
    const { S } = this, P = S.p, lucht = []; for (const C of S.robots.cirkels) { if (!C.aan) continue; for (const o of C.robots) {
      const n = soort(o); if (n !== 'Vleermuis' && n !== 'Neushoorn') break; const r = o.robot, was = this.st.get(o); if (!leeft(o)) { this.st.delete(o); continue; } if (r.st !== was) { this.st.set(o, r.st); if (n === 'Vleermuis') { if (r.st === 'touw') this.roep(o, 'F09'); else if (was === 'touw') this.zwijg(o, .15); } else if (was === 'steiger' && r.st !== 'stamp' || was === 'schraap' && r.st !== 'storm') this.zwijg(o, .15); }
      const q = o.m3.position; if (n === 'Vleermuis') { if (r.vliegt && o.m3.visible) lucht.push([Math.hypot(q.x - P.x, q.y - P.y, q.z - P.z), o]); } else if (r.st === 'storm') { const v = o.rb.linvel(), k = klem(Math.hypot(v.x, v.z) / 12, 0, 1); if (k > .15) K.lus('O03', OG.O03[0] * k, { pos: q, ver: OG.O03[1], toon: .82 + .22 * k, vlug: .05 }); }
    } }
    lucht.sort((a, b) => a[0] - b[0]); lucht.slice(0, 2).forEach(([, o], i) => K.lus('F01', OG.F01[0] * (i ? .7 : 1), { pos: o.m3.position, ver: OG.F01[1], naam: 'vleugels' + i, toon: i ? 1.08 : .96, vlug: .15 }));
  }
  // de schokgolf rolt over de grond: je hoort het stuk dat het dichtst bij je is
  golf(K) {
    const { S } = this, P = S.p; let best = null, m = 1e9; for (const g of S.robots.golven || []) { const l = Math.hypot(P.x - g.p.x, P.z - g.p.z), af = Math.abs(l - g.r); if (af < m) { m = af; best = [g, l]; } } if (!best) return; const [g, l] = best, k = l > .1 ? g.r / l : 1;
    K.lus('O19', OG.O19[0] * klem(1.2 - g.r / 10, 0, 1), { pos: { x: g.p.x + (P.x - g.p.x) * k, y: g.p.y + .2, z: g.p.z + (P.z - g.p.z) * k }, ver: OG.O19[1], toon: 1.1, vlug: .04 });
  }
  // losse spullen: verandert hun vaart ineens, dan kwamen ze ergens tegenaan. Wat aan het touw hangt telt niet mee
  spullen(K, dt) {
    const { S } = this, P = S.p, T = this.nu, vast = S.held.haak?.lijf?.handle, W = []; let rol = null; if (vast !== undefined) { this.vast = vast; this.vastT = T; } else if (T - (this.vastT ?? -9) > .15) this.vast = undefined;
    for (const o of S.wereld.los) {
      if (o.robot || o.pop || o.wip || o.stuk > 0) { if (o.stuk > 0) this.ding.delete(o); continue; } let d = this.ding.get(o); if (o.rb.isSleeping()) { if (d) this.ding.delete(o); continue; } const v = o.rb.linvel(); if (!d) { this.ding.set(o, { v: punt(v), t: -9 }); continue; }
      const x = v.x - d.v.x, y = v.y - d.v.y, z = v.z - d.v.z, dv = Math.min(Math.hypot(x, y, z), Math.hypot(x, y + 20 * dt, z)); d.v.x = v.x; d.v.y = v.y; d.v.z = v.z; if (o.rb.handle === this.vast || this.rust > 0) continue; const q = o.m3 ? o.m3.position : o.rb.translation(), l = Math.hypot(q.x - P.x, q.z - P.z); if (l > TIK.ver) continue;
      if (dv > TIK.van && dv < 45 && T - d.t > TIK.tussen && BONS[o.stof]) W.push([dv * (ZWAAR[o.soort] || 1) / (1 + l / 12), o, dv, d, punt(q)]);
      if (o.stof === 'metaal' && o.vorm !== 'doos' && Math.abs(v.y) < 1.2) { const s = Math.hypot(v.x, v.z), w = o.rb.angvel(), om = Math.hypot(w.x, w.y, w.z) * o.s[0]; if (s > .8 && om > s * .5 && l < (rol?.l ?? 30)) rol = { l, q: punt(q), s, o }; }
    }
    W.sort((a, b) => b[0] - a[0]); for (const [, o, dv, d, q] of W.slice(0, TIK.tegelijk)) { const [id, h] = BONS[o.stof], k = klem((dv - TIK.van) / (TIK.vol - TIK.van), 0, 1), was = this.laatst[id] ?? -9; if (T - was < .045 || S.heldgeluid.spoelt) continue; d.t = T; if (K.speel(id, h * mix(.22, 1, k) * (ZWAAR[o.soort] || 1), { pos: q, ver: 13, toon: klem(1.12 - .14 * Math.log10(o.m / 15), .8, 1.25), wissel: .07 })) this.laatst[id] = T; }
    if (rol) K.lus('T15', OG.T15[0] * klem(rol.s / 6, .15, 1), { pos: rol.q, ver: OG.T15[1], toon: .75 + .06 * Math.min(6, rol.s), vlug: .1 });
  }
  // de oefenpop: hij valt om (te horen als hij de grond raakt) en veert na een tijdje weer overeind
  poppen() { for (const [o, st] of this.pop) { const P = o.pop, p = punt(o.rb.translation()); if (st === 1 && P.neer) { this.s('T04', p); this.pop.set(o, 2); } if (!(P.om > 0)) { this.s('T05', p); this.pop.delete(o); } } }
}
