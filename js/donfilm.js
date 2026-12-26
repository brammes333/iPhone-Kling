// Het filmpje als je voor het eerst in de training ground komt: Don Smolder stelt zich voor, baalt dat de dev hem hier heeft neergezet, laat zien wat er allemaal is, en lacht je uit. Een keer, daarna alleen nog met de knop in de instellingen.
// Hier: de momenten (Z = wat hij zegt, D = wat zijn gezicht, handen en lijf doen), de camera (cam) en wat er om hem heen gebeurt. Hoe hij beweegt staat in smolder.js, de balken en Skip in film.js.
import * as T from 'three';
import { ANKERS } from './wereld.js';
import { PLEK } from './donplek.js';
import { DonStem } from './donstem.js';
import { klink } from './paniek.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a + (b - a) * u;
const NAAM = 'kling-don-1';
export const gezien = () => { try { return localStorage.getItem(NAAM) === '1'; } catch { return false; } }, vergeet = () => { try { localStorage.removeItem(NAAM); } catch {} }, onthoud = () => { try { localStorage.setItem(NAAM, '1'); } catch {} };
// ---------------- de momenten ----------------
// Elk shot is zo lang als zijn opgenomen zin (donstem.json, stem/maak.py). Een nieuwe opname: hier de momenten mee laten schuiven.
export const F = { rook: 0, schouder: 2.1, trots: 5.5, kwaad: 10.5, lucht: 13.0, sip: 14.5, zucht: 18.6, neushoorn: 23.1, rat: 24.4, domino: 25.8, krat: 27.45, ring: 28.9, balk: 31.5, stoer: 34.2, proest: 36.7, schater: 38.2, spelen: 42.75, T: 46.7 };
const VER = 3.3; // zo ver staat de held van hem af
export const Z = [
  [F.schouder + .15, 'Oh, great. A visitor.', 3.1], [F.trots + .15, 'Don Smolder. Biggest boss in the galaxy.', 4.75], [F.kwaad + .1, 'And then that stupid dev put me HERE!', 3.7], [F.sip + .5, 'I was promised... a casino.', 3.4],
  [F.zucht + .1, 'Fine. This is where you practice your moves.', 4.3], [F.neushoorn + .1, 'Robots. They hit back.', 2.5], [F.domino + .1, 'Stuff. Throw it. Break it.', 2.8], [F.ring + .1, 'Rings. Swing like a monkey.', 2.35], [F.balk + .1, 'Beams. Please fall off.', 2.55],
  [F.schater + .05, 'HA HA HA HA! Look at you!', 4.4], [F.spelen + .1, 'Have fun in your little playground!', 3.6]
];
const D = [
  [0, { gez: 'verveeld', kijk: 'opzij', kop: [.02, 0, .04] }], [.55, { kijk: 'camera' }], [F.schouder + .1, { gez: 'verveeld', kijk: null }], [F.schouder + .75, { oogop: 1, kop: [-.10, .12, .10], laag: .6 }], [F.schouder + 2.2, { oogop: 0, laag: 0, gez: 'vies' }],
  [F.trots, { gez: 'trots', kop: [-.14, 0, -.05], lijf: -.10, R: 'trots', kijk: 'camera' }], [F.trots + 2.2, { gez: 'trots', L: 'open', kop: [-.10, .05, .07] }], [F.trots + 4.45, { L: 'zak', gez: 'gemeen' }],
  [F.kwaad, { gez: 'woest', rood: .6, tril: .5, kop: [.10, 0, 0], lijf: .10, R: 'vuist', kijk: 'camera' }], [F.kwaad + .9, { rood: 1, tril: 1, lijf: .16 }], [F.lucht - .05, { kijk: 'lucht', R: 'hoog', kop: [-.10, 0, 0], lijf: -.06, gez: 'woest' }],
  [F.sip, { gez: 'huil', kijk: 'neer', rood: 0, tril: 0, laag: 1, lijf: .03, kop: [-.10, 0, .10], R: 'zak' }], [F.sip + .9, { doe: 'traan' }], [F.sip + 1.55, { R: 'veeg', kop: [-.08, 0, .06] }], [F.sip + 3.6, { kop: [-.05, 0, 0], kijk: null }],
  [F.zucht, { gez: 'verveeld', laag: .3, R: 'open', kijk: 'camera', lijf: 0, kop: [0, 0, -.08] }], [F.zucht + 1.6, { gez: 'verveeld', L: 'schouders', R: 'schouders', kop: [.02, 0, .12], laag: 0 }], [F.zucht + 3.9, { L: 'zak', R: 'zak', gez: 'gemeen' }],
  [F.stoer, { gez: 'verveeld', kijk: null, kop: [0, 0, 0], lijf: 0 }], [F.stoer + .6, { gez: 'verbaasd', kop: [-.05, 0, 0] }], [F.stoer + 1.95, { gez: 'wantrouwig', kop: [.04, 0, .12] }],
  [F.proest, { gez: 'proest', tril: .5, rood: .25, kop: [.06, 0, 0], kijk: 'opzij' }], [F.proest + .65, { tril: 1.6, rood: .75, laag: -.6, kop: [-.04, 0, .05], kijk: null }],
  [F.schater, { doe: 'schater', tril: 0, laag: 0, rood: .45, L: 'buik', R: 'wijs', lijf: -.10, kop: [-.20, 0, .06] }], [F.schater + 1.0, { lijf: .24, kop: [.05, 0, -.08], R: 'dij' }], [F.schater + 2.0, { lijf: -.08, kop: [-.18, 0, .06] }], [F.schater + 3.05, { lijf: .06, kop: [-.04, 0, .10], R: 'wijs' }],
  [F.spelen, { rood: .3, lijf: .05, kop: [0, 0, -.06], R: 'veeg' }], [F.spelen + 2.0, { R: 'wuif', lijf: .02, kop: [-.05, 0, .08] }], [F.spelen + 3.45, { R: 'zak', rood: 0 }]
];
const _p = v3(), _q = v3();
export class DonFilm {
  constructor(S) { this.S = S; this.f = null; this.zonP = null; this.naamAan = false; this.stem = new DonStem(S); }
  // de eerste keer vanzelf
  eerst() { if (this.S.don && !gezien()) this.begin(); }
  // een plek ten opzichte van Don: x = zijn linkerkant, z = naar de held toe
  A(uit, x, y, z) { const s = Math.sin(PLEK.yaw), c = Math.cos(PLEK.yaw); return uit.set(PLEK.x + x * c + z * s, y, PLEK.z - x * s + z * c); }
  begin() {
    const { S } = this, r = S.riool, h = S.held, d = S.don; if (!d || r.aan || r.film) return; S.wereld.reset(); S.lock.nu = null; S.praat.wis(); S.bericht.weg(); this.stem.stop(); this.stem.klaar(); this.praatT = null;
    const q = this.A(v3(), 0, 0, VER), yaw = PLEK.yaw + Math.PI; r.zetHeld(h, { x: q.x, y: 0, z: q.z, yaw }, h.leven); this.yaw = yaw; this.plek = q; this.ds = this.zs = 0; this.gedaan = new Set(); this.los_ = [];
    d.toon(true); d.film = true; d.zegt = null; d.yaw = PLEK.yaw; d.trek = { t: .2, kort: true }; d.wil = { gez: 'verveeld', kop: [0, 0, 0], lijf: 0, kijk: null }; d.x.lach = 0; d.naLach = 0; d.duwT = 9;
    this.f = r.film = { t: 0, soort: 'don', T: F.T, wat: () => this.wat(), klaar: (held, over) => this.klaar(over) }; const n = S.film.naam; this.naam_ ??= n.innerHTML; n.innerHTML = '<h2 class="don">Don Smolder</h2><p>Stuck in the training ground</p><hr>'; S.film.schud = 0;
  }
  // een keer, op dit moment
  op(t, id, f) { if (this.f.t >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  zoek(k, n = 99) { return this.S.los.filter(o => o.k === k && !o.robot).slice(0, n); }
  // wat de held doet: een stapje achteruit voor de rook, en straks stoer doen: springen, nog een keer in de lucht, en een slag
  wat() {
    const t = this.f?.t ?? 0, uit = { x: 0, z: 0, blokY: 0, wacht: true }, een = (m, id, k) => { if (t >= m && !this.gedaan.has(id)) { this.gedaan.add(id); uit[k] = true; } }; if (t < F.stoer) return uit;
    if (t < F.stoer + 1.0) uit.spring = true; een(F.stoer + .15, 'h1', 'spring1'); een(F.stoer + .62, 'h2', 'spring1'); een(F.stoer + 1.62, 'h3', 'slaan1'); return uit;
  }
  stap(dt) {
    const { S } = this, f = this.f; if (!f) return; if (S.riool.film !== f) { this.uit(); return; } f.t += dt; const d = S.don, A = S.geluid; this.spreek(); const t = f.t; this.naamAan = t > F.trots + .5 && t < F.kwaad - .25;
    while (this.ds < D.length && t >= D[this.ds][0]) d.doeStap(D[this.ds++][1]); while (this.zs < Z.length && t >= Z[this.zs][0]) { const [, tekst, T_] = Z[this.zs++], i = this.zs - 1, q = S.praat.zeg(tekst, 'smolder', { wie: 'smolder', voor: 5, T: T_ }); if (this.stem.zin(i)) { q.klok = s => this.stem.letters(i, tekst, s); this.praatT = { i, q }; } d.zegt = { z: { t: tekst, g: [] }, q, soort: 'film', i: 0, t: 0, plek: [] }; }
    /* waar de held naar kijkt: naar Don, en als hij uitgelachen wordt naar de grond */ S.cam.yaw = this.yaw + Math.PI; S.cam.pitch = mix(-.16, .62, glad(F.schater + .7, F.schater + 1.5, t)); S.cam.stil = 0;
    // de robots worden wakker als ze in beeld komen
    for (const [id, van, tot] of [['neushoorn', F.neushoorn, F.rat], ['muis', F.rat, F.domino]]) { const C = S.robots.cirkels.find(c => c.id === id); if (t > van - .6 && t < tot + .1 && C) for (const o of C.robots) { const r = o.robot; r.wakker = klem(glad(van + .15 + r.i * .12, van + .6 + r.i * .12, t), .02, .97); r.oog = t > van + .35 ? .9 * (.6 + .4 * Math.sin(t * 9)) : 0; } }
    this.op(.1, 'trek', () => klink(S, 'T22', .24, { van: .4 })); this.op(F.neushoorn + .15, 'snuif', () => klink(S, 'O01', .42)); this.op(F.rat + .15, 'piep', () => klink(S, 'Z15', .26)); this.op(F.rat + .6, 'piep2', () => klink(S, 'Z15', .20));
    // de spullen: de planken vallen om, en een bal knalt door de kratten
    this.op(F.domino - .40, 'plank', () => { const o = this.zoek('Plank', 1)[0]; if (o) { o.rb.setLinvel({ x: 0, y: 0, z: -1.8 }, true); o.rb.setAngvel({ x: -3.4, y: 0, z: 0 }, true); } });
    this.op(F.krat + .02, 'bal', () => { const o = this.zoek('Bal').sort((a, b) => b.half - a.half)[0]; if (!o) return; this.bal = o; o.rb.setTranslation({ x: 1.0, y: 1.25, z: 6 }, true); o.rb.setLinvel({ x: 19, y: 1.2, z: 0 }, true); o.rb.setAngvel({ x: 0, y: 0, z: -9 }, true); o.nieuw = false; o.vp = undefined; klink(S, 'H08', .34, { toon: .75 }, () => A.zoef(.7, .4)); });
    if (this.bal && t < F.ring) { const b = this.bal.rb.translation(); for (const o of this.zoek('Krat')) { if (o.stuk > 0 || Math.abs(o.p[2] - 6) > .6 || o.p[0] < 8) continue; const q = o.rb.translation(); if (Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z) < 1.55 && (this.nKrat = (this.nKrat || 0) + 1) <= 5) { this.bal.rb.setLinvel({ x: 14, y: 2.5, z: 0 }, true); S.wereld.breek(o, { x: 1, y: .4, z: (q.z - b.z) * .5 }, 17, { x: 9, y: 2, z: 0 }); this.op(0, 'klap', () => { klink(S, 'T06', .5, { toon: .8, na: .05 }, () => A.klap(.55)); S.film.schud = .16; for (const w of this.zoek('Krat')) if (!(w.stuk > 0) && w !== o && Math.abs(w.p[2] - 6) < .6 && w.p[0] > 8) { w.rb.setLinvel({ x: 3 + 4 * Math.random(), y: 2.5 + 2.5 * Math.random(), z: 5 * (Math.random() - .5) }, true); w.rb.setAngvel({ x: 7 * (Math.random() - .5), y: 6 * (Math.random() - .5), z: -5 * Math.random() }, true); } }); } } }
    this.op(F.ring, 'z1', () => klink(S, 'H08', .30, { toon: .8 }, () => A.zoef(.8, .9))); this.op(F.ring + 1.55, 'z2', () => klink(S, 'H08', .24, { toon: .9 }, () => A.zoef(.6, .7))); this.op(F.balk + 1.95, 'z3', () => klink(S, 'H08', .27, { toon: .85 }, () => A.zoef(.7, .6))); this.touw(t);
    // schateren schudt het beeld een beetje, en bij het proesten ontsnapt er rook uit zijn mondhoeken
    if (t > F.schater && t < F.spelen) S.film.schud = Math.max(S.film.schud, .022 * d.x.schud); if (t > F.proest + .55 && t < F.schater + .25 && (this.pufT = (this.pufT || 0) - dt) < 0) { this.pufT = t > F.schater - .05 ? .02 : .13; const s = Math.random() < .5 ? 1 : -1, G = d.rig, u = G.punt('Kop', v3(s * .15, 2.05, .30)).applyMatrix4(d.w.matrixWorld), ri = v3(s * .8, .25, .55).applyQuaternion(d.w.quaternion).multiplyScalar(t > F.schater - .05 ? 2.2 : 1.1); d.rook.wolk(u, ri, t > F.schater - .05 ? .8 : .45); }
    // op een ander stuk van de training ground: daar hoort de zon ook schaduw te geven
    this.zonP = t >= F.neushoorn && t < F.stoer ? (this.zon_ ??= v3()).copy(this.zonNu || this.plek) : null; if (t >= F.T) S.riool.filmUit(S.held, false);
  }
  // zijn stem loopt met het filmpje mee, en hapert het beeld, dan haalt het filmpje de stem in. d.stem = hoe hard hij nu praat, voor zijn mond en zijn lach (smolder.js)
  spreek() {
    const p = this.praatT, d = this.S.don, f = this.f; d.stem = null; if (!p) return; const z = this.stem.zin(p.i), van = Z[p.i][0]; let s = f.t - van; if (s > z.d + .25) { this.praatT = null; return; }
    const g = this.stem.hou(p.i, s); if (g !== null && g > s + .05) { f.t = van + g; s = g; } p.q.t = s; d.stem = this.stem.hard(p.i, g ?? s);
  }
  // het touw waar je zelf aan hangt, bij de ringen
  touw(t) {
    const aan = t >= F.ring && t < F.balk; if (!this.lijn) { if (!aan) return; this.lijn = new T.Mesh(new T.CylinderGeometry(.018, .018, 1, 5), new T.MeshStandardMaterial({ color: '#e8c08c', flatShading: true, roughness: .8, emissive: '#5a3a1c', emissiveIntensity: .5 })); this.lijn.frustumCulled = false; this.S.scene.add(this.lijn); } this.lijn.visible = false; if (!aan || !this.touwNaar) return;
    const a = this.touwVan, b = this.touwNaar, l = a.distanceTo(b); this.lijn.visible = true; this.lijn.position.lerpVectors(a, b, .5); this.lijn.scale.set(1, l, 1); this.lijn.quaternion.setFromUnitVectors(v3(0, 1, 0), v3().subVectors(b, a).divideScalar(l));
  }
  klaar(over) {
    onthoud(); const { S } = this, d = S.don; S.praat.wis(); if (over) { d.x.lach = 0; d.wil.gez = 'gemeen'; d.hand(0, 'zak'); d.hand(1, 'zak'); } this.uit(); S.cam.yaw = this.yaw + Math.PI; S.cam.pitch = .16; S.cam.stil = 9; d.naLach = over ? 0 : 3.4; if (!over) { d.x.lach = 1; d.wil.gez = 'lach'; } d.rust = 9; d.klapWacht = 1.5; /* sla je het over terwijl de held net neerkomt, dan moppert hij niet meteen */ d.beurt = 1; d.was = true;
  }
  uit() { const { S } = this, d = S.don; this.stem.stop(); this.praatT = null; d.stem = null; this.f = this.zonP = this.bal = null; this.nKrat = 0; this.naamAan = false; if (this.lijn) this.lijn.visible = false; if (this.naam_) S.film.naam.innerHTML = this.naam_; d.film = false; d.zegt = null; d.traanT = 9; Object.assign(d.wil, { kop: [0, 0, 0], lijf: 0, kijk: null, tril: 0, rood: 0, oogop: 0, laag: 0 }); d.trek = null; for (const k of ['Plank', 'Krat', 'Bal']) for (const o of this.zoek(k)) S.wereld.legTerug(o); }

  // ---------------- de camera ----------------
  // zet P (waar) en L (waarheen), en geeft de kijkhoek terug. f.rol = het beeld scheef
  cam(t, P, L) {
    const A = (o, x, y, z) => this.A(o, x, y, z), f = this.f, R = this.S.robots, u = (a, b) => glad(a, b, t), li = (a, b) => klem((t - a) / (b - a), 0, 1); f.rol = 0; f.geenHeld = false;
    if (t < F.schouder) { const k = li(0, F.schouder); A(P, .62 - .12 * k, 1.96 + .03 * k, 1.36 - .16 * k); A(L, .10, 2.05, .22); f.geenHeld = true; return 36; }
    if (t < F.trots) { const k = li(F.schouder, F.trots); A(P, -1.05 + .10 * k, 1.72, VER + 1.75 - .35 * k); A(L, .05, 1.62, 0); return 44; }
    if (t < F.kwaad) { const k = li(F.trots, F.kwaad); A(P, .95 - .55 * k, .62 + .10 * k, 2.55 - .35 * k); A(L, .02, 1.72, 0); f.geenHeld = true; return 50; }
    if (t < F.lucht) { const k = li(F.kwaad, F.lucht); A(P, -.42 + .10 * k, 1.92, 1.75 - .50 * k); A(L, .02, 2.05, .15); f.geenHeld = true; return 40; }
    if (t < F.sip) { const k = li(F.lucht, F.sip); A(P, .10, 4.35 + .45 * k, 2.0 + .1 * k); A(L, -.05, 1.80, .20); return 44; }
    if (t < F.zucht) { const k = li(F.sip, F.zucht); A(P, .42 - .10 * k, 1.70 + .03 * k, 1.90 - .35 * k); A(L, -.02, 1.97, .15); f.geenHeld = true; return 38; }
    if (t < F.neushoorn) { const k = li(F.zucht, F.neushoorn); A(P, -.75 + .25 * k, 1.62, 2.95 - .15 * k); A(L, .03, 1.74, 0); f.geenHeld = true; return 48; }
    f.geenHeld = t < F.stoer;
    if (t < F.rat) { const o = R.cirkels.find(c => c.id === 'neushoorn').robots[0], q = o.rb.translation(), y = o.robot.yaw, k = li(F.neushoorn, F.rat), a = y + .55 - .2 * k, l = 4.6 - .7 * k; P.set(q.x + Math.sin(a) * l, .75 + .15 * k, q.z + Math.cos(a) * l); L.set(q.x + Math.sin(y) * .6, 1.05, q.z + Math.cos(y) * .6); this.zonNu = L; return 46; }
    if (t < F.domino) { const C = R.cirkels.find(c => c.id === 'muis'), k = li(F.rat, F.domino); _p.set(0, 0, 0); for (const o of C.robots) _p.add(_q.copy(o.rb.translation())); _p.divideScalar(C.robots.length); const v = C.robots[0].rb.translation(), y = C.robots[0].robot.yaw, a = y + .5 - .25 * k; P.set(v.x + Math.sin(a) * (2.0 - .3 * k), .42, v.z + Math.cos(a) * (2.0 - .3 * k)); L.set(mix(v.x, _p.x, .3), .30, mix(v.z, _p.z, .3)); this.zonNu = L; return 42; }
    if (t < F.krat) { const k = li(F.domino, F.krat); P.set(-9.4 + .5 * k, 1.75, -5.2 - 7.5 * k); L.set(-13.6 + 1.2 * k, .75, -9.5 - 7.5 * k); this.zonNu = L; return 50; }
    if (t < F.ring) { const k = li(F.krat, F.ring); P.set(13.9 - .4 * k, 1.05, 10.2 - .3 * k); L.set(9.6 + .5 * k, 1.35, 6); this.zonNu = L; return 48; }
    if (t < F.balk) { /* je hangt zelf aan het touw: onder de eerste ring door, los, en de volgende */ const [a1, a2] = ANKERS, s = t - F.ring, LT = 6.2, w = Math.sqrt(20 / LT), t1 = 1.45, hoek = q => 1.05 * Math.cos(w * q), plek = q => P.set(a1[0], a1[1] - LT * Math.cos(hoek(q)), a1[2] + LT * Math.sin(hoek(q))); let k = 0; if (s < t1) plek(s); else { plek(t1); const y0 = P.y, z0 = P.z, h = hoek(t1), hv = -1.05 * w * Math.sin(w * t1), vy = LT * Math.sin(h) * hv, vz = LT * Math.cos(h) * hv, q = s - t1; P.set(0, y0 + vy * q - 7 * q * q, z0 + vz * q); k = glad(0, .35, q); }
      const naar = s < t1 + .22 ? a1 : a2; this.touwNaar = s > t1 - .02 && s < t1 + .22 ? null : (this.tn ??= v3()).set(naar[0], naar[1] - .3, naar[2]); L.set(0, mix(P.y - 1.2 + 3.6 * glad(.35, 1.4, s), 10.0, k), P.z - 7); (this.touwVan ??= v3()).set(P.x + .34, P.y - .42, P.z - .75); f.rol = .07 * Math.sin(s * 2.6); this.zonNu = P; return 62; }
    if (t < F.stoer) { /* zelf over de smalste balk, tot je eraf valt */ const s = t - F.balk, val = glad(1.75, 2.55, s), z = -10.2 - 3.9 * Math.min(s, 2.0), w = .05 + .13 * glad(.4, 1.7, s), zw = Math.sin(s * 5.2) * w; P.set(-54 + zw * .9 + 1.0 * val, 2.62 + .05 * Math.abs(Math.sin(s * 6.2)) - 1.7 * val * val, z); L.set(-54 + zw * .3 + 1.6 * val, 1.0 - .5 * val, z - 3.0); f.rol = -zw * 1.1 - 1.15 * val; this.zonNu = P; return 58; }
    if (t < F.proest) { const k = li(F.stoer, F.proest); const op = Math.max(0, this.S.p.y - .975); A(P, -6.2 + 1.2 * k, 1.35 + .15 * op, 1.75); A(L, 0, 1.45 + .62 * op, 1.75); return 53; }
    if (t < F.schater) { const k = li(F.proest, F.schater); A(P, -.20 + .10 * k, 1.98, 1.65 - .55 * k * k); A(L, 0, 2.06, .15); f.geenHeld = true; return 38; }
    if (t < F.spelen) { const k = li(F.schater, F.spelen); A(P, .75 - .35 * k, 1.05 + .15 * k, 2.55 + .35 * k); A(L, 0, 1.72, 0); f.geenHeld = true; return 50; }
    { const k = u(F.spelen, F.T); A(P, .95 - .35 * k, 1.55 + .25 * k, VER + 1.6 + 1.6 * k); A(L, 0, 1.55 - .1 * k, .4); return 48; }
  }
}
