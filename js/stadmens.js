// De mensen in de stad: bijna niemand is op straat. Dit bestand regelt wie er wanneer buiten is en langs welk pad (PADEN in stadkaart.js), waar ze van schrikken, en wat ze zeggen als je rustig bij ze gaat staan. Hoe ze eruitzien staat in mensvorm.js, hoe ze zich gedragen in mensloop.js, wat ze zeggen in menszin.js, hun deuren in mensdeur.js.
// Voor later, klusjes: zet S.stad.mens.klus = loper => null of { tekst: 'Help', regels: [zinnen voor S.praten.begin], klaar: () => {} }. Dan biedt die mens dat aan in plaats van een gewone zin. loper.soort, loper.pad.id en loper.m (plek x, z) zeggen wie het is; S.stad.mens.roep(soort, padId) laat iemand naar buiten komen.
import { PADEN, DINGEN } from './stadkaart.js';
import { DEUREN } from './stadhuis.js';
import { LICHT } from './stadbak.js';
import { isWeg } from './leven.js';
import * as T from 'three';
import { glad, klem, mix, toeval } from './mensdoek.js';
import { BANG, Loper, Pad, Vlekken } from './mensloop.js';
import { MensDeuren } from './mensdeur.js';
import { GIL, KLING, ZIN } from './menszin.js';
import { kl, lu } from './deelgeluid.js';
import { heel, knip, moe, nieuw } from './knip.js';
// hoeveel er buiten zijn (nooit meer dan samen), en hoeveel tellen er tussen twee mensen zitten
export const DRUKTE = { middag: { samen: 3, wacht: [10, 32], begin: 2 }, avond: { samen: 2, wacht: [20, 55], begin: 1 }, bij: [22, 85], rust: [60, 95] };
const SOORTEN = ['lang', 'rond', 'zak', 'stok', 'ouder'], _v = new T.Vector3();
export class StadMens {
  constructor(stad) {
    knip(this.bouw_StadMens(...arguments));
  }
  *bouw_StadMens(stad) {
    this.stad = stad; this.S = stad.S; stad.mens = this; this.klus = null; this.gezegd = new Set(); this.d = toeval(4021); const kier = new Set(stad.stad.leven?.D || []), kan = DEUREN.filter(q => !q.dicht && !kier.has(q)); if (moe()) yield; this.paden = PADEN.map(p => new Pad(p, kan)); const nodig = [...new Set(this.paden.flatMap(p => p.gat.map(q => q.deur).filter(Boolean)))]; if (moe()) yield; this.deuren = yield* nieuw(MensDeuren, stad.stad, nodig); stad.g.add(this.deuren.w); for (const p of this.paden) { if (moe()) yield; p.gat = p.gat.filter(q => q.hoek || this.deuren.kan(q.deur)); } if (moe()) yield; this.paden = this.paden.filter(p => p.gat.some(q => q.deur));
    this.vuur = DINGEN.filter(q => q.s === 'ton' && q.vuur); if (moe()) yield; this.vlekken = new Vlekken(stad.g); this.L = []; this.alle = {}; this.w = { x: 0, y: 0, z: 0, vx: 0, vz: 0, eng: [], blik: null, deuren: this.deuren, straal: (...a) => this.straal(...a), vloer: (x, y, z) => this.stad.vloer({ x, y, z }), ziet: (...a) => this.ziet(...a), vlaag: (x, z) => this.vlaag(x, z) }; if (moe()) yield; this.vl = [0, 0]; this.t = 0; yield* this.maak_(false);
  }
  // de figuren: een van elke soort. 's Avonds dragen ze allemaal een lampje
  maak(...a) { return heel(this.maak_(...a)); }
  *maak_(avond) { const k = avond ? 'avond' : 'middag'; if (!this.alle[k]) { const R = []; for (const [i, s] of SOORTEN.entries()) { if (moe()) yield; if (avond && (s === 'rond' || s === 'stok')) { R.push(this.alle.middag[i]); continue; } const l = yield* nieuw(Loper, s, this.stad.g, { zaad: i + 1, licht: avond }); l.OFF = this.stad.OFF; R.push(l); } this.alle[k] = R; } return this.alle[k]; }
  get moment() { return this.stad.moment === 'avond' ? 'avond' : 'middag'; }
  get druk() { return DRUKTE[this.moment]; }
  get buiten() { return this.L.filter(q => q.aan); }

  // ---- erin en eruit ----
  begin(moment) { this.uit(); this.L = this.maak(moment === 'avond'); this.eerst = true; this.wacht = 3; this.eersteKeer = {}; for (const p of this.paden) p.rust = 0; this.engT = 0; }
  uit() { for (const L of Object.values(this.alle)) for (const q of L) if (q.aan || q.m.w.visible) q.klaar(); this.deuren.alles(0); this.vlekken.begin(); this.vlekken.klaar(); this.praat_ = null; }

  // ---- wat er om hen heen is ----
  straal(x, y, z, dx, dz, ver) { const { S } = this, O = this.stad.OFF, r = this.ray ??= new S.RAP.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }); r.origin.x = x + O.x; r.origin.y = y + O.y; r.origin.z = z + O.z; r.dir.x = dx; r.dir.y = 0; r.dir.z = dz; const h = S.world.castRayAndGetNormal(r, ver, true, undefined, undefined, undefined, S.held.lijf); return h ? { t: h.timeOfImpact, nx: h.normal.x, ny: h.normal.y, nz: h.normal.z, los: !!h.collider.rijdt || h.collider.parent()?.isDynamic() } : null; }
  // staat dit punt in beeld? echt = ook kijken of er geen muur voor zit
  ziet(x, y, z, echt = false) { const { S } = this, O = this.stad.OFF, c = S.camera; _v.set(x + O.x, y + O.y, z + O.z); const l = _v.distanceTo(c.position); _v.project(c); if (_v.z > 1 || Math.abs(_v.x) > 1.12 + 1.2 / l || Math.abs(_v.y) > 1.15 + 2 / l) return false; if (!echt) return true; const p = c.position, dx = x + O.x - p.x, dy = y + O.y - p.y, dz = z + O.z - p.z, r = new S.RAP.Ray({ x: p.x, y: p.y, z: p.z }, { x: dx / l, y: dy / l, z: dz / l }), h = S.world.castRay(r, Math.max(.1, l - .5), true, undefined, undefined, undefined, S.held.lijf); return !h; }
  // de wind: vlagen die door de straat trekken
  vlaag(x, z) { const t = this.t, g = .35 + .65 * glad(.1, .9, .5 + .5 * Math.sin(t * .43 + x * .05 - z * .03)) + .3 * Math.sin(t * 1.7 + x * .21); this.vl[0] = 1.5 * g; this.vl[1] = -.7 * g + .4 * Math.sin(t * .9 + z * .1); return this.vl; }
  omgeving(dt, p) {
    const { S, w, stad } = this, h = S.held, v = h.snel(), O = stad.OFF, q = h.pos(); w.x = p.x; w.y = q.y - O.y - .975; w.z = p.z; w.vx = v.x; w.vz = v.z; if ((this.engT -= dt) > 0) return; this.engT = .2; w.eng.length = 0; for (const o of S.robots?.lijst || []) { if (!(o.robot.wakker > .3) || isWeg(o)) continue; const e = o.rb.translation(), x = e.x - O.x, z = e.z - O.z; if (Math.abs(x) < 130 && Math.abs(z) < 130) w.eng.push({ x, y: e.y - O.y, z }); }
    /* iets groots om naar te kijken: de trein, of een drone met een zoeklicht */ let b = null, l0 = 1e9; for (const m of stad.stad.trein?.w || []) if (m.visible) { const l = Math.hypot(m.position.x - p.x, m.position.z - p.z); if (l < l0) { l0 = l; b = m.position; } } const B = w.blik_ ??= { x: 0, y: 0, z: 0, ver: 34 }; if (b && l0 < 90) { B.x = b.x; B.y = b.y + 2; B.z = b.z; B.ver = 34; w.blik = B; } else { let D = null; l0 = 60; for (const d of LICHT.zoekP.value) if (d.y < 60) { const l = Math.hypot(d.x - p.x, d.z - p.z); if (l < l0) { l0 = l; D = d; } } if (D) { B.x = D.x; B.y = D.y; B.z = D.z; B.ver = 27; w.blik = B; } else w.blik = null; }
  }

  // ---- wie er naar buiten komt ----
  regels(soort) { const s = this.S.plekken?.s?.spin, a = this.moment === 'avond'; return ZIN.filter(z => z.wie === soort && (!z.m || z.m === 'na' && s || z.m === 'avond' && a || z.m === 'middag' && !a && !s)); }
  nieuweRegels(soort) { return this.regels(soort).filter(z => !this.gezegd.has(z.id)); }
  // iemand wiens zinnen nog niet op zijn. Is alles gezegd, dan begint de lijst opnieuw
  kiesSoort() { let L = this.L.filter(q => !q.aan); if (SOORTEN.every(s => !this.nieuweRegels(s).length)) this.gezegd.clear(); const M = L.filter(q => this.nieuweRegels(q.soort).length && q !== this.laatst); L = M.length ? M : L; return L.length ? this.d.kies(L) : null; }
  ver(pad, p) { return pad.bij(p.x, p.z).l; }
  kiesPad(p, midden) { const L = this.paden.filter(q => q.rust <= 0 && !this.L.some(l => l.aan && l.pad === q) && !this.w.eng.some(e => q.bij(e.x, e.z).l < BANG.monster + 4)).map(q => { const l = this.ver(q, p), [a, b] = DRUKTE.bij; return { q, n: (l < a ? (midden ? 0 : .25) : l < b ? 1 : .12) * (q === this.vorig ? .3 : 1) * (.4 + this.d.rnd()) }; }).filter(o => o.n > 0).sort((a, b) => b.n - a.n); return L[0]?.q || null; }
  // een route: uit welke deur, waarheen, en waar hij onderweg stilstaat
  stuur(l, pad, { p = this.stad.p, midden = false, s0 = null } = {}) {
    const { d } = this, G = pad.gat.filter(q => q.deur && Math.hypot(q.voor[0] - p.x, q.voor[1] - p.z) > 7), A = G.length ? d.kies(G) : midden ? pad.gat.find(q => q.deur) : null; if (!A) return false; const M = pad.gat.filter(q => q !== A && Math.abs(q.s - A.s) > 6), B = M.length ? d.kies(M) : A; let keer = null; if (A === B || Math.abs(A.s - B.s) < 9) { const v = this.vuur.map(q => pad.bij(q.x, q.z)).find(b => b.l < 3 && Math.abs(b.s - A.s) > 6); keer = v ? v.s : A.s > pad.L / 2 ? Math.max(.5, A.s - 26) : Math.min(pad.L - .5, A.s + 26); }
    const stops = [], a = Math.min(A.s, B.s, keer ?? A.s), b = Math.max(A.s, B.s, keer ?? A.s); for (const q of this.vuur) { const r = pad.bij(q.x, q.z); if (r.l > 3 || r.s < a - 1 || r.s > b + 1) continue; const P = pad.op(r.s), l_ = Math.hypot(P[0] - q.x, P[1] - q.z) || 1, u = Math.min(1.12, l_), om = [q.x + (P[0] - q.x) / l_ * u, q.z + (P[1] - q.z) / l_ * u]; stops.push({ p: om, om: l_ > 1.2 ? om : null, bij: [q.x, q.z], wat: 'vuur', duur: d.tus(8, 15) }); }
    for (let i = 0, n = Math.floor(d.tus(0, 2.6)); i < n; i++) { const s = d.tus(a + 3, b - 3); if (s > a && s < b && !stops.some(q => Math.hypot(q.p[0] - pad.op(s)[0], q.p[1] - pad.op(s)[1]) < 6)) stops.push({ p: pad.op(s), wat: d.kies(l.soort === 'rond' || l.soort === 'ouder' ? ['om', 'roep', 'lucht', 'zucht'] : ['om', 'lucht', 'zucht', 'om']), duur: d.tus(2.4, 5) }); } if (keer !== null && !stops.length) stops.push({ p: pad.op(keer), wat: d.kies(['lucht', 'zucht']), duur: d.tus(5, 9) });
    l.begin(pad, A, B, { stops, keer, s0, avond: this.moment === 'avond' }); this.laatst = l; this.vorig = pad; return true;
  }
  roep(soort, id) { const l = this.L.find(q => q.soort === soort && !q.aan), p = this.paden.find(q => q.id === id); return l && p && this.stuur(l, p, { p: { x: 999, z: 999 } }) ? l : null; }
  regie(dt, p) {
    for (const q of this.paden) q.rust -= dt; if (this.eerst) { this.eerst = false; const n = this.druk.begin; for (let i = 0; i < n; i++) { const l = this.kiesSoort(), start = this.moment === 'middag' && !i && Math.hypot(p.x - 4, p.z - 37.5) < 12, pad = start ? this.paden.find(q => q.id === 'canal2') : this.kiesPad(p, true); if (!l || !pad) continue; this.stuur(l, pad, { p, midden: true, s0: start ? .22 : null }); if (!start) { /* halverwege, maar nooit waar je het ziet gebeuren */ const u0 = this.d.tus(.25, .7), a = l.route.op(u0 * l.route.L); if (Math.hypot(a[0] - p.x, a[1] - p.z) > 20 && !this.ziet(a[0], l.m.gy + 1.2, a[1], true)) l.begin(l.pad, l.A, l.B, { stops: [], s0: u0, avond: this.moment === 'avond', keer: l.A === l.B ? l.pad.L / 2 : null }); } } return; }
    if ((this.wacht -= dt) > 0) return; const [a, b] = this.druk.wacht; this.wacht = this.d.tus(a, b); if (this.buiten.length >= this.druk.samen || this.S.riool.film) return; const pad = this.kiesPad(p), l = pad && this.kiesSoort(); if (l) this.stuur(l, pad, { p });
  }

  // ---- elk beeld ----
  stap(dt, p) {
    if (dt <= 0) return; this.t += dt; const { S, w } = this; this.omgeving(dt, p); this.regie(dt, w); this.deuren.stap(dt, (wat, q, v) => this.deurKlank(wat, q, v)); this.vlekken.begin(); const avond = this.moment === 'avond' ? 1 : .35; let best = null, b = 1e9; for (const l of this.L) { if (!l.aan) continue; const was = l.st; l.stap(dt, w); if (l.aan) this.klinkt(l, was); if (!l.aan) { if (was === 'binnen' && l.bangIn) l.pad.rust = this.d.tus(...DRUKTE.rust); continue; } if (l.st !== was && (l.st === 'vlucht' || l.st === 'duik') && was !== 'vlucht' && was !== 'duik') this.geschrokken(l); if (l.m.w.visible) { const k = l.m.u.dek.value * (l.st === 'binnen' || l.st === 'uit' ? 0 : 1); this.vlekken.mens(l.m, k, avond); if (l.k) this.vlekken.mens(l.k, k, 0); } if (this.kanPraten(l) && l.bijH < b) { b = l.bijH; best = l; } }
    this.vlekken.klaar(); if (best) this.bied(best); this.praatStap(dt); this.klingZiet();
  }
  geschrokken(l) { const { S } = this, k = klem(1.2 - l.l / 24); if (this.praat_?.l === l) { S.praten.stop(); this.praat_ = null; } { const vr = l.soort === 'ouder' || l.soort === 'rond', o = { pos: this.stad.wer({ x: l.m.x, y: l.m.gy + 1.4, z: l.m.z }), ver: 10, wissel: .1 }; if (k > 0) kl(S, vr ? 'U34' : 'U33', .30, o, () => S.geluid?.stem?.(vr ? 420 : 250, vr ? 660 : 380, .16, .10 * k, { ruis: .8, toon: 1500, op: .01, diep: .1 })); if (k > 0 && l.k) kl(S, 'U35', .24, { ...o, na: .3 }); } if (l.l < 12 && !S.praten.bezig && !S.praat.nu && this.t - (this.gilT ?? -99) > 22) { this.gilT = this.t; const vrouw = l.soort === 'rond' || l.soort === 'ouder', G = GIL.filter(g => !!g.v === vrouw), n = (this.gilN ??= {}); n[vrouw] = ((n[vrouw] ?? -1) + 1) % G.length; S.praat.zeg(G[n[vrouw]].t, 'mens', { wie: 'mens', voor: 1 }); } if (this.uitgelokt === 'zwaard') { this.uitgelokt = null; this.kling('slaan'); } else if (l.l < 14 && this.d.rnd() < .7) this.kling('weg', 2.2); }
  kling(id, na = 0) { if (this.eersteKeer[id]) return; this.eersteKeer[id] = true; this.klingT = na; this.klingZ = KLING[id]; }
  klingZiet() { const { S } = this; if (this.klingZ) { this.klingT -= 1 / 60; if (this.klingT <= 0 && !S.praat.nu && !S.praten.bezig && !S.riool.film) { const [t, s] = this.klingZ; this.klingZ = null; this.stad.zeg(t, s); } return; } const id = this.moment === 'avond' ? 'avond' : 'zien'; if (this.eersteKeer[id] || (this.t * 60 | 0) % 12 || S.praat.nu || S.praten.bezig) return; if (this.L.some(l => l.aan && l.m.w.visible && l.l < 24 && l.l > 7 && l.st === 'loop' && this.ziet(l.m.x, l.m.gy + 1.3, l.m.z, true))) this.kling(id); }
  deurKlank(wat, q, v) { const { w, S } = this, k = klem(1.1 - Math.hypot(q.p[0] - w.x, q.p[2] - w.z) / 26); if (k <= 0) return; const o = { pos: this.stad.wer({ x: q.p[0], y: (q.p[1] ?? 0) + 1, z: q.p[2] }), ver: 11 }; if (wat === 'open') kl(S, 'U30', .24, o, () => S.geluid?.kraak?.(.22 * k)); else kl(S, v > 4 ? 'U32' : 'U31', v > 4 ? .46 : .22, o, () => S.geluid?.klap?.((v > 4 ? .45 : .16) * k)); }
  // hun stappen, hun cape, de stok, de zak op zijn rug en het lampje: alleen van dichtbij, en heel zacht (lijst in docs/delen/mensen.md)
  klinkt(l, was) {
    const { S } = this, m = l.m; if (!m.w.visible || l.l > 24 || !S.klank?.kan('U36')) return; const pos = this.stad.wer({ x: m.x, y: m.gy + .2, z: m.z }), v = Math.hypot(m.vx, m.vz), ren = v > 2.3, o = { pos, ver: 6 };
    if (l.st !== was) { if (l.st === 'vlucht') kl(S, 'U40', .26, { ...o, ver: 9 }); else if (l.st === 'duik') kl(S, 'U41', .24, { ...o, ver: 9 }); } if (v > .3) lu(S, 'U39', .10 * klem(v / 2), { ...o, naam: 'cape' + this.L.indexOf(l), vlug: .2 });
    if (l.st === 'staat' && l.stop?.wat === 'vuur' && l.t > 1) kl(S, 'U44', .16, o, null, 9);
    for (const q of [m, l.k]) for (const V of q?.voet || []) { const los = V.los; if (V.klonk && !los) { kl(S, ren ? 'U37' : 'U36', (ren ? .20 : .13) * (q === m ? 1 : .6), { ...o, wissel: .14, toon: q === m ? 1 : 1.25 }); if (q === m && V.s > 0) { if (l.soort === 'zak') kl(S, 'U42', .15, { ...o, wissel: .12 }, null, .7); if (this.moment === 'avond' && m.heeftLamp) kl(S, 'U43', .09, { ...o, wissel: .12 }, null, .8); } } V.klonk = los; }
    if (l.soort === 'stok' && m.st) { const op = m.st.los || m.st.mee; if (m.st.klonk && !op) kl(S, 'U38', .17, { ...o, wissel: .1 }); m.st.klonk = op; }
  }

  // ---- praten ----
  kanPraten(l) { const { w, S } = this; if (l.bijH > BANG.praat || Math.abs(w.y - l.m.gy) > 1.4 || l.sprak > 0 || l.A_ > .97 || S.riool.film || S.praten.bezig || !['loop', 'staat', 'muur', 'stil'].includes(l.st) || Math.hypot(w.vx, w.vz) > 2.6) return false; return !!this.klus?.(l) || this.nieuweRegels(l.soort).length > 0; }
  bied(l) { const h = l.m.hoofd(this.hd ??= [0, 0, 0]), O = this.stad.OFF, k = this.klus?.(l) || null; this.S.doen.bied({ id: 'mens-' + l.soort, tekst: k?.tekst || 'Talk', p: { x: h[0] + O.x, y: h[1] + O.y + .22, z: h[2] + O.z }, r: BANG.praat + .5, doe: () => this.praat(l, k) }); }
  praat(l, klus = null) {
    const { S } = this, L = this.nieuweRegels(l.soort); let regels, z = null; if (klus) regels = klus.regels; else { if (!L.length) return; const eigen = L.filter(q => q.m); z = this.d.kies(eigen.length && this.d.rnd() < .5 ? eigen : L); this.gezegd.add(z.id); regels = [{ wie: 'mens', soort: 'mens', t: z.t, wacht: .35 }]; if (z.t2) regels.push({ wie: 'mens', soort: 'mens', t: z.t2, na: .3 }); if (z.k) regels.push({ wie: 'kling', soort: z.ks, t: z.k, na: .2, /* een grap komt gewoon, bij verdriet wacht hij even */ tempo: z.ks === 'grap' ? null : 'denkt', naar: z.kn || 'mens' }); } const O_ = this.stad.OFF, kop = this.kopR ??= [0, 0, 0]; S.kling.blik.wie.mens = uit => { if (this.praat_?.l !== l && l.st !== 'praat') return null; l.m.hoofd(kop); return uit.set(kop[0] + O_.x, kop[1] + O_.y, kop[2] + O_.z); }; /* daar kijkt Kling naar (klingblik.js) */
    l.yaw0 = l.m.yaw; l.praatG = z || {}; l.zetSt('praat'); l.A_ = Math.min(l.A_, .5); this.praat_ = { l, L: regels }; const eind = () => { if (this.praat_?.l !== l) return; this.praat_ = null; if (l.st === 'praat') { l.sprak = 7; l.durf = 11; l.zag = {}; l.zetSt('loop'); } klus?.klaar?.(l); }; S.praten.begin(regels, { klaar: eind }); this.eind = eind;
  }
  // loop je weg, dan houdt hij zijn mond
  praatStap() { const q = this.praat_; if (!q) return; const { S } = this; if (q.l.bijH > 7.5 || !S.praten.bezig || S.praten.L !== q.L) { if (S.praten.L === q.L) S.praten.stop(); const e = this.eind; this.eind = null; e?.(); } }

  // ---- waar ze van schrikken ----
  // plek in de stad, hoe ver je het merkt, en of hij in elkaar duikt als het vlakbij is
  iedereen(x, z, r, duik = 2.6) { let n = 0; for (const l of this.L) { if (!l.aan) continue; const d = Math.hypot(l.m.x - x, l.m.z - z); if (d < r && l.schrik({ x, z }, d < duik)) n++; } return n; }
  held(e) { const { w } = this; if (e.t === 'slag' || e.t === 'stoot') { this.uitgelokt = 'zwaard'; if (!this.iedereen(w.x, w.z, BANG.zwaard, 3.2)) this.uitgelokt = null; } else if (e.t === 'klap' && e.deel === 'raak') this.iedereen(w.x, w.z, BANG.klap, 5); else if (e.t === 'haakWeg') this.iedereen(w.x, w.z, BANG.haak, 1.8); else if (e.t === 'sprint' || e.t === 'vaart') this.iedereen(w.x, w.z, BANG.haak * .8, 1.8); }
  wereld(e) { if (e.t !== 'kapot' && !(e.t === 'stun' && e.deel === 'af') && !(e.t === 'bom' && e.deel === 'knal')) return; const q = e.pos || e.p || e.o?.rb?.translation?.(); if (!q) return; const O = this.stad.OFF; this.iedereen(q.x - O.x, q.z - O.z, e.t === 'kapot' ? 8 : BANG.knal, 0); }
}
