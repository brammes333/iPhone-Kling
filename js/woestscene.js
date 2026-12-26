// De drie filmpjes van de Enraged Robo Croc: de camera, het geluid, het licht, de woorden en alles wat er los rondvliegt. Wanneer iets gebeurt, wat de krokodil doet en hoe de held staat, staat in woestfilm.js (W1, W2 en E).
// woestin = hij bouwt zichzelf weer op, leiding = de leidingen in het plafond knappen, woesteind = de laatste klap, en daarna maakt Kling de tandvuisten.
import * as T from 'three';
import { DIEP, K, M, baan } from './krokomaat.js';
import { PLAFOND, WATER } from './rioolkaart.js';
import { CYAAN } from './stunbeeld.js';
import { STUN } from './robotwaarden.js';
import { VOEL } from './trillen.js';
import { KNOKKEL, TandVuist } from './tandvuist.js';
import { E, GROOT, VER, W1, W2, ZF, bek, bompad, kaakPunt, snuitTop, vuistP, zoek } from './woestfilm.js';
import { kromme2 } from './ontsnapping.js';
import { Tanden } from './tanden.js';
import { glad, klem, v3 } from './robotvorm.js';
const mix = (a, b, u) => a + (b - a) * u, los = k => (Math.random() * 2 - 1) * k, _a = v3(), _b = v3(), _c = v3(), _q = new T.Quaternion(), _r = new T.Quaternion(), X = v3(1, 0, 0), GROEN = new T.Color('#7dff4a'), ROOD = new T.Color('#ff2a14'), BLAUW = new T.Color(CYAAN), WIT = new T.Color('#eafffb'), ORANJE = new T.Color('#ffb27a'), G = Math.PI / 180;
// Kling in de laatste klap, in de maten van de held (woestfilm.js): hij komt naast hem hangen, laadt de bom, en gaat er dan vandoor. Daarna de tanden
const KLING = kromme2([[0, 1.5, 1.75, -1.5], [E.zin, 1.35, 1.65, -1.35], [E.pak, 1.1, 1.65, -1.5], [E.pak + .6, -.3, 1.95, -1.1], [E.op, -1.15, 1.45, -.05], [E.laad[0], -1.10, 1.30, .22], [E.teveel, -1.12, 1.36, .20], [E.nee + .4, -1.10, 1.30, .22], [E.laad[5], -1.10, 1.28, .22], [E.zwaai, -1.18, 1.40, .10], [E.worp + .2, -1.5, 1.9, -.9], [E.land, -2.1, 2.1, -2.2], [E.boem, -2.4, 2.2, -2.6], [E.boem + .3, -2.9, 2.5, -3.2], [E.af, -2.3, 2.0, -1.7], [E.neer2 + .5, -1.6, 1.7, -.9], [E.vuist - .1, -.95, 1.52, .55], [E.geef, -.80, 1.44, .72], [E.tand, -.66, 1.40, .70], [E.klaar, -.64, 1.40, .70], [E.mooi, -.84, 1.48, .55], [E.T, -.95, 1.55, .45]]);
// de acht tanden op de hoop: waar ze liggen, en in deze volgorde gaan ze naar links en rechts
const LIGT = [[-.42, .62], [.36, .70], [-.12, .95], [.52, 1.10], [-.56, 1.18], [.10, 1.28], [-.30, 1.42], [.34, 1.45]], WIE = i => [i % 2 ? 'Right' : 'Left', i >> 1];
const LEGGEN = E.vuist - .3, tilt = i => E.geef + .30 + i * .10, komt = i => E.tand + i * E.om;

export class WoestScene {
  constructor(S) {
    this.S = S; this.f = null; this.tempo = 1; this.gedaan = new Set(); this.lamp = null; this.vuist = new TandVuist(S); const g = this.stukG = new T.Group(); g.visible = false; S.scene.add(g); const L = this.kroko?.robot.S.stukken() || []; this.stuk = L.map(([geo, p], i) => { const m = new T.Mesh(geo, S.rbeeld.M.ijzer), a = i / L.length * 6.283 + (i * 7 % 5) * .35, r = 4.4 + (i * 13 % 9) * .75; m.castShadow = false; m.frustumCulled = false; g.add(m); return { m, p, van: [Math.sin(a) * r, Math.cos(a) * r], n: i, draai: a }; });
    { /* de losse tanden voor zijn vuisten */ this.tanden = new Tanden(S.rbeeld, true); const t = this.tanden.m; this.gl = new T.Sprite(new T.SpriteMaterial({ map: S.stunb.gl, color: CYAAN, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false })); this.gl.visible = false; S.scene.add(this.gl); this.tand = new T.InstancedMesh(t.geometry, t.material, 8); this.tand.frustumCulled = false; this.tand.visible = false; S.scene.add(this.tand); this.tp = [...Array(8)].map(() => ({ p: v3(), q: new T.Quaternion(), s: 0 })); }
  }
  get kroko() { return this.S.robots.cirkels.find(c => c.id === 'krokodil')?.robots[0]; }
  op(t, id, f) { if (this.f.t >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  zeg(id, t, wat, soort, T_, wie) { this.op(t, id, () => this.S.praat.zeg(wat, soort, { voor: 4, T: T_, wie })); }
  // elk beeld, voor de natuurkunde
  stap(dt) {
    const { S } = this, f = S.riool.film, mijn = f?.soort === 'woestin' || f?.soort === 'leiding' || f?.soort === 'woesteind'; if (!mijn) { if (this.f) this.uit(); return; } if (this.f !== f) { if (this.f) this.uit(); this.f = f; this.gedaan.clear(); S.verhaal.stop?.(); S.praat.wis(); this.tempo = 1; this.zap = 0; } this[f.soort](f.t, dt, f);
  }
  uit() { const { S } = this, K = S.kling, A = S.geluid; const s = this.f.soort; this.f = null; this.tempo = 1; this.lamp = null; this.stukG.visible = false; this.tand.visible = this.gl.visible = false; this.vuist.film = null; S.woest.extra = null; S.rbeeld.extraL = null; S.praat.wis(); if (s === 'woesteind') { K.baan = null; K.kijkt = null; K.gas = 0; S.stunb.eigen = S.stunb.extra = null; S.fig.bomFilm = false; S.fig.capeOp = 0; const m = S.stunb.m.bom; m.band.basis.copy(BLAUW); m.licht.basis.set('#d6fff8'); } else K.kijkt = null; A.rommel(0, 200); A.zoem(0); A.sis(0); }

  // ---------------- het begin ----------------
  woestin(t, dt, f) {
    const { S } = this, A = S.geluid, B = baan(Math.PI, 0), o = this.kroko, r = o?.robot, q = o.rb.translation(), w = o.rb.rotation(), Q = _q.set(w.x, w.y, w.z, w.w).clone(), kop = this.kopP = r.S.kopPunt(o, { x: 0, y: .25 * M, z: 1.1 * M }), K_ = S.kling; K_.kijkt = v3(kop.x, kop.y, kop.z); if (t < .05) { S.cam.yaw = Math.PI; S.cam.pitch = .16; }
    // de losse stukken kruipen door het water naar hem toe, van snuit tot staart
    this.stukG.visible = t < W1.bouw[1] + .3; const W = this.stukG.visible ? this.stuk : [], bogen = []; for (const s of W) {
      const u0 = klem((s.p[2] / M + 4.1) / 7.7, 0, 1), aan = W1.bouw[0] + .9 + (1 - u0) * (W1.bouw[1] - W1.bouw[0] - 1.1) + (s.n % 3) * .06, u = klem((t - .15 - (s.n % 5) * .10) / (aan - .15 - (s.n % 5) * .10), 0, 1), e = u * u * (3 - 2 * u) * .75 + u * u * .25, ruk = .05 * Math.sin(t * 13 + s.n * 2) * Math.sin(Math.PI * u), doel = _a.set(...s.p).applyQuaternion(Q).add(_b.set(q.x, q.y, q.z)), k = klem(e + ruk, 0, 1), op = glad(.72, 1, u), x = mix(B.x + s.van[0], doel.x, k) + .18 * Math.sin(t * 7 + s.n) * (1 - u), z = mix(B.z + s.van[1] * .75, doel.z, k) + .18 * Math.cos(t * 6 + s.n) * (1 - u), y = mix(S.rbeeld.hoog(x, z) + .02 + .05 * Math.sin(t * 9 + s.n), Math.max(doel.y, WATER.y + .1), op);
      const m = s.m; m.visible = u < 1; if (u >= 1) { this.op(aan, 'vast' + s.n, () => { A.blik(.10 + .10 * Math.random()); A.tik(.3, 700 + 500 * Math.random()); S.vonk.spat(v3(x, y, z), { x: 0, y: .6, z: -.2 }, 7, .8); }); continue; } m.position.set(x, y, z); m.quaternion.setFromEuler(new T.Euler(.5 * Math.sin(t * 5 + s.n) * (1 - op), s.draai + t * .6 * (1 - op), .4 * Math.sin(t * 4.3 + s.n * 2) * (1 - op))).slerp(Q, op); if (Math.random() < dt * 5) S.rbeeld.spet(_c.set(x, y + .1, z), _b.set(los(1), 1 + Math.random() * 1.6, los(1)), .8); if (u > .25 && (s.n + Math.floor(t * 9)) % 6 === 0) bogen.push([v3(x, y, z), v3(doel.x, Math.max(doel.y, WATER.y), doel.z), .05]);
    }
    // aan de rand waar hij groeit springen er vonken en bliksem overheen
    if (t > W1.bouw[0] + .4 && t < W1.bouw[1]) { const l = (3.6 - 8.2 * (1 - r.weg)) * M, p = _a.set(0, .1 * M, l).applyQuaternion(Q).add(_b.set(q.x, q.y, q.z)).clone(), ring = h => v3(Math.sin(h) * .9 * M, .1 * M + Math.cos(h) * .6 * M, l + los(.5)).applyQuaternion(Q).add(_b.set(q.x, q.y, q.z)); for (let i = 0; i < 3; i++) { const h = Math.random() * 6.283; bogen.push([ring(h), ring(h + .8 + Math.random()), .03]); } if (Math.random() < dt * 14) { S.vonk.spat(p, { x: los(1), y: .8, z: los(1) }, 6, 1); A.knetter(.35); } A.rommel(.16, 240); } else if (t < W1.val) A.rommel(.05, 160);
    S.woest.extra = bogen.length ? bl => { bl.kl.copy(GROEN); for (const [a, b, u] of bogen) bl.boog(a, b, 5, u + .10, .022, .9); bl.kl.copy(BLAUW); } : null;
    this.op(.25, 'stil', () => { A.drup(.5); K_.voel('ernst', 3); }); this.op(W1.bouw[0], 'gaat', () => { A.kraak(.5); A.plons(.35); }); this.op(W1.op[0] + .3, 'op', () => { A.kraak(.9); A.grom(.6); A.stem(46, 90, 2.0, .16, { hz: 19, diep: .6, toon: 300, ruis: .3, op: .4 }); }); this.op(W1.op[1] - .7, 'gew', () => { S.film.schud = .20; A.plons(1); A.klap(.5); S.rbeeld.gebeurtenis({ t: 'robot', deel: 'boven', o, pos: { x: B.x, y: WATER.y, z: B.z - 1.5 } }); });
    this.op(W1.ogen, 'ogen', () => { A.tik(.8, 1900); A.stem(320, 640, .22, .09, { diep: 0, toon: 2600, ruis: 0, op: .02 }); }); A.zoem(t > W1.kijk - .3 && t < W1.stil ? .030 : 0, 120 + 60 * Math.abs(Math.cos(zoek(t) * G * 3))); this.op(W1.stil - .02, 'hangt', () => A.tik(.4, 900));
    this.op(W1.rood, 'rood', () => { A.tik(1, 420); A.stem(190, 60, .5, .22, { hz: 36, diep: .7, toon: 900, ruis: .5, op: .003 }); S.film.schud = .10; K_.voel('bang', 6); }); this.op(W1.brul, 'brul', () => { A.brul(1); A.brul(.8); S.film.schud = .40; S.rbeeld.stootGolf(B.x, B.z, .6); }); if (t > W1.brul && t < W1.uit - .4) S.film.schud = Math.max(S.film.schud, .16);
    this.zeg('h1', W1.zegt, 'Oh shit. He remembers me.', 'schrik', 1.6, 'held'); this.op(W1.val + .34, 'val', () => { S.film.schud = .3; A.plons(1); });
    { /* zijn blik over je heen: groen licht dat langsgaat, en dan rood */ const a = Math.abs(zoek(t)), g = t < W1.ogen ? 0 : t < W1.rood ? Math.exp(-((a / 9) ** 2)) * .9 : t < W1.val ? 1.5 : 0; S.rbeeld.extraL = g > .01 ? [{ p: v3(S.p.x - Math.sin(zoek(t) * G) * 1.5, S.p.y + .9, S.p.z + 2.4), kl: t < W1.rood ? GROEN : ROOD, sterk: g * .5, ver: 9 }] : null; }
  }
  // ---------------- de leidingen ----------------
  leiding(t, dt) { const { S } = this; S.kling.kijkt = v3(K.x, PLAFOND.y, K.z); this.op(.05, 'kr', () => { S.geluid.kraak(1); S.kling.voel('bang', 3); }); S.film.schud = Math.max(S.film.schud, .025); S.geluid.rommel(.20 * (1 - glad(W2.T - .6, W2.T, t)), 130); { const n = W2.knap.filter(k => t >= k).length - 1, k = n < 0 ? 0 : Math.exp(-3.5 * (t - W2.knap[n])), q = n < 0 ? null : S.woest.plek[n].p; S.rbeeld.extraL = q ? [{ p: _c.set(q.x, q.y - 1.2, q.z), kl: ORANJE, sterk: .35 + 1.8 * k, ver: 30 }] : null; } }

  // ---------------- de laatste klap ----------------
  // een plek in de maten van de held: 0 = waar hij voor de snuit staat, +z = naar de krokodil toe
  w(uit, x, y, z) { const f = this.f, s = Math.sin(f.yaw), c = Math.cos(f.yaw); return uit.set(f.O.x + x * c + z * s, f.O.y + y, f.O.z - x * s + z * c); }
  woesteind(t, dt, f) {
    const { S } = this, A = S.geluid, P = S.praat, K_ = S.kling, o = f.o, r = o.robot; if (!f.O) return; const w = (x, y, z) => this.w(v3(), x, y, z), kop = r.S.mikPunt(o), F = S.film, sl = (a, b, c, d) => glad(a, b, t) * (1 - glad(c, d, t));
    this.tempo = 1 - .62 * sl(.02, .08, .20, .34) - .62 * sl(E.land - .22, E.land - .14, E.land - .02, E.land + .04) - .885 * sl(E.boem + .03, E.boem + .07, E.boem + .50, E.boem + .72);
    this.op(0, 'klap', () => { F.schud = .16; A.klap(.8); A.snap(.8); S.vonk.spat(v3(kop.x, kop.y + .3, kop.z), { x: 0, y: .8, z: 0 }, 34, 1.4); K_.voel('bang', 2); }); this.op(E.neer, 'neer', () => { F.schud = .24; A.klap(.7); this.stof(w(0, .1, .8), 10, 1.5); });
    // ---- Kling ----
    if (t > E.zet) { const k = KLING(t); k[1] += .03 * Math.sin(t * 2.7); const p = w(...k); if (t < E.zet + .05) K_.p.copy(p); K_.baan = { p }; const b = bompad(t); K_.kijkt = t < E.op ? w(0, 1.25, -.3) : t > E.teveel - .05 && t < E.nee + .5 ? w(0, 1.42, -.08) : t < E.worp ? w(...(b?.p || [0, 1, 0])) : t < E.weg ? w(0, 1.2, 2.2) : t < E.geef ? w(0, 1.3, ZF) : t < E.klaar ? w(0, 1.0, .3) : w(0, 1.35, ZF); }
    this.zeg('z1', E.zin, "That's it. I am done with you.", 'gewoon', 1.7, 'held'); if (t > E.zwaard) this.op(E.zwaard + .04, 'zw', () => { if (S.held.wapen === 'zwaard') A.slip(.2, .3); });
    this.op(E.grijp, 'grijp', () => { A.klap(.12); A.tik(.4, 500); }); E.ruk.forEach((s, i) => this.op(s, 'ruk' + i, () => { F.schud = .06 + .05 * i; A.kraak(.8 + .3 * i); A.stem(120, 210 + 40 * i, .45, .16, { hz: 46, diep: .6, toon: 900, ruis: .4, op: .02 }); S.vonk.spat(w(los(.3), .75, 3.6), { x: 0, y: .8, z: 0 }, 12, .9); })); this.op(E.hoog, 'open', () => { A.snap(.4); A.klap(.3); });
    // ---- de stunbom ----
    const b = bompad(t), R = STUN.straal, SB = S.stunb; S.fig.bomFilm = t > E.pak + .32; if (b) {
      const p = w(...b.p), EG = SB.eigen ??= { p: v3(), q: new T.Quaternion() }, laad = E.laad.filter(s => t > s).length, vol = laad / 6; EG.p.copy(p); EG.q.setFromAxisAngle(X, b.om); EG.s = R * b.k; EG.schok = Math.max(b.schok || 0, t > E.nee + .5 ? .35 * vol : 0); EG.band = .7 + 1.1 * vol + .25 * vol * Math.sin(t * 38); EG.licht = 1 + 1.6 * vol; EG.aan = t < E.in + .5; { const m = SB.m.bom; m.band.basis.copy(BLAUW).lerp(WIT, .45 * vol); m.licht.basis.set('#d6fff8'); } { const g = this.gl, k = t > E.laad[0] && t < E.in + .1 ? vol : 0; g.visible = k > 0; g.position.copy(p); g.scale.setScalar(.6 + 1.0 * k * (.92 + .08 * Math.sin(t * 47))); g.material.opacity = .22 + .40 * k + this.zap; if (k > 0) S.rbeeld.extraL = [{ p: _b.copy(p).add(_a.set(0, .12, 0)).clone(), kl: BLAUW, sterk: .06 + .34 * k + 1.2 * this.zap, ver: 7 }]; else if (t < E.in) S.rbeeld.extraL = null; }
      const kl = K_.p.clone(); this.zap = Math.max(0, this.zap - dt); E.laad.forEach((s, i) => this.op(s, 'laad' + i, () => { this.zap = i > 2 ? .26 : .20; A.knetter(.6 + .1 * i); A.stem(220 + 90 * i, 420 + 130 * i, .16, .09 + .015 * i, { hz: 60, diep: .5, toon: 2600, ruis: .35, op: .003 }); K_.schud = .45; F.schud = Math.max(F.schud, .02 + .008 * i); S.vonk.spat(p, { x: 0, y: .5, z: 0 }, 6 + 2 * i, .6); }));
      const zap = this.zap; SB.extra = zap > 0 || vol > .4 && t < E.in ? bl => { if (zap > 0) for (let i = 0; i < 3; i++) bl.boog(kl, p, 6, .10, .006 + .004 * vol, 1); if (vol > .4) for (let i = 0; i < 2 + 2 * vol; i++) { const h = Math.random() * 6.283, y = los(.9), c = Math.sqrt(1 - y * y), q = v3(p.x + Math.sin(h) * c * EG.s, p.y + y * EG.s, p.z + Math.cos(h) * c * EG.s); bl.boog(q, _a.copy(q).sub(p).multiplyScalar(1.5 + Math.random()).add(p).clone(), 3, .05, .005, .8); } } : null; A.zoem(t > E.laad[0] ? .02 + .035 * vol : 0, 130 + 150 * vol);
    } else { SB.extra = null; this.gl.visible = false; if (SB.eigen) SB.eigen.aan = false; }
    this.zeg('k1', E.teveel, 'Too much?', 'grap', .8); this.op(E.teveel, 'k1s', () => K_.voel('stiekem', 1)); this.zeg('h2', E.nee, 'No. More.', 'gewoon', .8, 'held');
    this.op(E.worp, 'worp', () => { A.zoef(.6, .4); }); this.op(E.in, 'in', () => { A.tok(.8); A.blik(.4); }); this.op(E.spring, 'spr', () => { A.zoef(.5, .5); A.slip(.2, .3); K_.voel('bang', 5); }); this.op(E.land, 'land', () => { A.snap(1); A.klap(.8); A.kraak(.6); F.schud = .26; S.scherf.burst(w(0, .9, 1.7), null, .9); this.stof(w(0, .1, .6), 8, 1.4); });
    // ---- tussen de klap van zijn kaken en de knal: licht tussen zijn tanden, steeds feller ----
    if (t > E.in && t < E.boem) { const k = glad(E.in, E.boem, t), dicht = t > E.land; A.zoem(.03 + .05 * k, 150 + 330 * k * k); A.rommel(.10 * k, 200 + 300 * k); F.schud = Math.max(F.schud, .012 + .03 * k * k); const n = 1 + Math.floor(5 * k); S.woest.extra = bl => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = 1.1 + 2.3 * Math.random(), x = s * mix(.33, .56, (z - 1) / 2.4), [y] = kaakPunt(bek(t), VER - z - .57, -.13, f.ny); bl.boog(w(dicht ? x : x * .4, y, z), w(x * (1.25 + .5 * k * Math.random()), y + los(.2 + .3 * k), z + los(.4)), 4, .07, .008 + .010 * k, .6 + .4 * k); } }; S.rbeeld.extraL = [{ p: w(0, .55, 2.6), kl: BLAUW, sterk: .10 + .7 * k * k * (.8 + .2 * Math.sin(t * 40)), ver: 9 }]; } else if (t >= E.boem) S.woest.extra = null;
    // ---- BOEM ----
    this.op(E.boem, 'boem', () => this.boem(t, f, w)); S.fig.capeOp = 260 * sl(E.boem, E.boem + .04, E.boem + .7, E.boem + 1.6); if (t > E.boem) { const k = 1 - glad(E.boem, E.boem + 1.2, t); S.rbeeld.extraL = k > .01 ? [{ p: w(0, .8, 1.2), kl: t < E.boem + .15 ? WIT : BLAUW, sterk: 3 * k * k, ver: 26 }] : null; A.zoem(0); if (t < E.weg) A.rommel(.22 * k, 160); }
    if (t > E.boem + .9 && t < E.af + .4 && Math.random() < dt * 5) A.drup(.3); this.op(E.af, 'af', () => A.zoef(.3, .4)); this.op(E.neer2, 'n2', () => { A.klap(.22); this.stof(w(0, .05, ZF), 5, 1); });
    if (t > E.weg && r.weg < 1) { A.rommel(.34 * Math.sin(Math.PI * klem((t - E.weg) / E.wegT, .05, .95)), 900); S.genade.asT ??= 0; S.genade.snippers(dt, o, r); } else if (t > E.weg) A.rommel(0, 200);
    { /* de flits van de klap: wit en blauw, laag achter hem */ const g = this.gl; if (t >= E.boem && t < E.boem + .5) { const q = t - E.boem; g.visible = true; g.position.copy(w(0, .75, 2.1)); g.scale.setScalar(5 + 16 * q); g.material.opacity = 1 - glad(.02, .42, q); } else if (t >= E.boem + .5) g.visible = false; }
    this.vuisten(t, dt, w); this.lamp = t < E.zet ? this.w(_c, 1.6, 2.4, .8) : t < E.worp ? this.w(_c, -1.2, 2.6, -.2) : t < E.vuist ? this.w(_c, -.6, 3.0, -.6) : this.w(_c, -.4, 2.4, .6);
  }
  // alle tanden vliegen eruit: een paar rakelings langs de camera, de rest in het water
  boem(t, f, w) {
    const { S } = this, A = S.geluid, TA = this.tanden, p = w(0, .75, 1.2), cam = w(.35, .85, -3.7); A.klap(1); A.knal(1); A.whomp(1.2); A.snap(1); A.blik(1); A.stem(110, 24, 2.2, .42, { hz: 9, diep: .3, toon: 260, ruis: .5, op: .004 }); A.stem(900, 60, .8, .2, { hz: 80, diep: .8, toon: 3000, ruis: .8, op: .003 }); S.voel(VOEL.tanden()); S.film.schud = .75;
    S.bomknal.knal(w(0, .55, 3.4), .75); this.flits = 1; S.vonk.spat(p, { x: 0, y: .8, z: 0 }, 48, 2.2); { const k = S.stunb.K[S.stunb.kn++ % 2]; Object.assign(k, { t: 0, p: w(0, .55, 1.6), lucht: true, ver: 4.2, wie: [], hoek: [...Array(7)].map(() => Math.random() * 6.28) }); } S.knal.klap(w(0, .1, .6), { x: 0, y: 1, z: 0 }, 3.4, .8, this.kl ??= new T.Color('#4b5a4a'), false); S.rbeeld.stootGolf(K.x, K.z, .9); this.stof(w(0, .1, .8), 14, 2);
    for (let i = 0; i < 9; i++) { const h = i / 9 * 6.283 + .35, l = .62 + .50 * ((i * 5 % 7) / 7), T_ = .32 + .040 * i, van = w((i % 2 ? 1 : -1) * (.10 + .03 * (i % 4)), .62 + .05 * (i % 3), .45 + .14 * (i % 5)), d = w(.35 + Math.cos(h) * l * 1.5, .85 + Math.sin(h) * l * .8, -3.75); TA.naar(van, d, T_, .85 + .3 * ((i * 3) % 4) / 4); } /* deze gaan langs je heen */
    for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, z = .3 + 2.6 * (i / 34), v = w(0, 0, 0).negate().add(w(s * (3.5 + Math.random() * 5.5), 0, -2.5 + Math.random() * 6)); TA.erbij(w(s * (.25 + .3 * (z / 3)), .6, z), { x: v.x, y: 5 + 9 * (i / 34) + Math.random() * 2, z: v.z }, .8 + Math.random() * .5, 6); }
    for (let i = 0; i < 60; i++) { const h = Math.random() * 6.283, s = 2 + Math.random() * 7; S.rbeeld.spet(w(los(1.2), .1, .5 + Math.random() * 3), _b.set(Math.sin(h) * s, 3 + Math.random() * 6, Math.cos(h) * s), 1.2 + Math.random()); }
  }
  stof(p, n, k) { const kl = this.kl ??= new T.Color('#4b5a4a'); for (let i = 0; i < n; i++) this.S.scherf.wolkje(v3(p.x + los(1), p.y, p.z + los(1)), { x: 0, y: 0, z: 0 }, k, kl); }
  // ---------------- de tandvuisten ----------------
  vuisten(t, dt, w) {
    const { S } = this, A = S.geluid, K_ = S.kling, V_ = this.vuist, aan = t > LEGGEN; this.tand.visible = aan && t < komt(8); if (!aan) { V_.film = null; return; } const k = glad(E.handen + .25, E.tand + .1, t); V_.film = { Left: { k: k > .99 ? 1 : k, n: 0 }, Right: { k: k > .99 ? 1 : k, n: 0 } };
    this.zeg('v1', E.geef, 'Give me your hands.', 'grap', 1.2); this.op(E.geef, 'v1s', () => K_.voel('stiekem', 1.5)); this.zeg('v2', E.tand + .15, 'Trust me.', 'blij', 1.0); this.zeg('v3', E.mooi + .15, 'Oh. I like these.', 'blij', 1.5, 'held'); this.op(E.handen + .30, 'staal', () => { A.knetter(.7); A.stem(180, 520, .7, .10, { hz: 40, diep: .5, toon: 2200, ruis: .4, op: .05 }); K_.schud = .3; }); this.op(E.tand + .1, 'dicht', () => { A.tik(.6, 900); A.tok(.5); });
    const kl = K_.p, bogen = []; if (k > .02 && k < .99) for (const n of ['Left', 'Right']) for (let i = 0; i < 2; i++) { const q = V_.plek(n, Math.floor(Math.random() * 4), v3()); bogen.push([kl.clone(), q, .05]); }
    for (let i = 0; i < 8; i++) { const T_ = this.tp[i], [x, z] = LIGT[i], [n, j] = WIE(i), t0 = tilt(i), t1 = komt(i), ligt = this.w(v3(), x, .06, z), zw = this.w(v3(), -.30 + .16 * Math.cos(i * .785 + t * 2.1), 1.16 + .10 * Math.sin(i * 1.3 + t * 2.6), .46 + .20 * Math.sin(i * .785 + t * 2.1)), u = glad(t0, t0 + .5, t), v = klem((t - t1 + .22) / .22, 0, 1); T_.p.copy(ligt).lerp(zw, u); T_.s = mix(.60, .40, u); T_.q.setFromEuler(new T.Euler(1.45 + u * t * 2.2, i * 1.9 + u * t * 3, .1)); if (v > 0) { const d = V_.plek(n, j, v3()); T_.p.lerp(d, v * v); T_.s = mix(.40, .24, v); } if (t >= t1) { T_.s = 0; V_.film[n].n = Math.max(V_.film[n].n, j + 1); }
      if (t > t0 && t < t0 + .28) bogen.push([kl.clone(), T_.p.clone(), .06]); if (t > t1 - .08 && t < t1 + .10) bogen.push([kl.clone(), V_.plek(n, j, v3()), .05]); this.op(t0, 'til' + i, () => A.knetter(.3)); this.op(t1, 'las' + i, () => { const q = V_.plek(n, j, v3()); S.vonk.spat(q, { x: 0, y: .6, z: 0 }, 9, .7); A.tik(.7, 1500 + 110 * i); A.knetter(.45); S.film.schud = Math.max(S.film.schud, .012); }); this.tand.setMatrixAt(i, new T.Matrix4().compose(T_.p, T_.q, _a.setScalar(Math.max(1e-3, T_.s)))); } this.tand.instanceMatrix.needsUpdate = true;
    S.woest.extra = bogen.length ? bl => { for (const [a, b, uit] of bogen) bl.boog(a, b, 6, uit, .007, 1); } : null; S.rbeeld.extraL = bogen.length ? [{ p: w(-.2, 1.2, .3), kl: BLAUW, sterk: .09, ver: 5 }] : null;
    this.op(E.tik, 'tik', () => { const q = w(0, 1.12, ZF + .42); S.vonk.spat(q, { x: 0, y: .7, z: .2 }, 40, 1.3); A.klap(.7); A.blik(.8); A.snap(.6); S.film.schud = .14; });
  }

  // ---------------- de camera. Geeft terug hoe wijd het beeld is ----------------
  cam(t, P, L) {
    if (this.f !== this.S.riool.film) this.stap(0); const s = this.f.soort, H = this.S.film.H || this.S.p, u = (a, b) => glad(a, b, t); if (s === 'leiding') {
      const B = t > W2.om, h = PLAFOND.gaten[B ? 5 : 2], v = B ? u(W2.om, W2.T) : u(0, W2.om), a = h + Math.PI + (B ? -.22 : .22) + .16 * v; P.set(K.x + Math.sin(a) * (17 - v), 3.6 + .4 * v, K.z + Math.cos(a) * (17 - v)); L.set(K.x + Math.sin(h) * 4, 7.6 - .8 * v, K.z + Math.cos(h) * 4); return 47; }
    if (s === 'woestin') {
      const Z = K.z - 14.4, k = this.kopP || L; if (t < W1.bouw[0] + .2) { const v = u(0, 1.2); P.set(H.x - 1.35 + .2 * v, 1.95 - .2 * v, H.z - 1.95 + .3 * v); L.set(K.x, -.1 - .5 * v, Z + 2); return 54; }
      if (t < W1.op[0] + .35) { const v = u(W1.bouw[0] + .2, W1.op[0] + .4); P.set(K.x - 6.4 + 1.2 * v, WATER.y + 1.55 - .25 * v, Z - 6.0 + .6 * v); L.set(K.x + .6, WATER.y - .1 + .5 * v, Z + .4); return 50; } /* laag over het water: de stukken kruipen naar elkaar toe */
      if (t < W1.ogen + .05) { const v = u(W1.op[0] + .3, W1.ogen); P.set(K.x + 5.7 - .8 * v, .7 + 1.2 * v, Z - 6.0 - .3 * v); L.set(K.x, mix(-.5, 2.35, v), Z - .7); return 54; } /* hij komt overeind */
      if (t < W1.stil - .02) { const v = u(W1.ogen, W1.stil); P.set(H.x - 1.05 + .2 * v, 2.05 - .10 * v, H.z - 1.95 + .2 * v); L.set(K.x + .15, 1.95, Z - 1.6); return 58 - 5 * v; } /* achter de held: zijn ogen gaan over je heen */
      if (t < W1.brul - .06) { const v = u(W1.stil, W1.brul); P.set(k.x + 1.5 - .2 * v, k.y + 1.25 - .15 * v, k.z - 5.6 + .7 * v); L.set(k.x, k.y - .10, k.z - .2); return 36 - 6 * v; } /* recht in zijn ogen */
      if (t < W1.uit) { const v = u(W1.brul - .1, W1.uit); P.set(K.x - 2.8 + .5 * v, 2.3 + .4 * v, Z - 9.0 + .8 * v); L.set(k.x, k.y - .25, k.z); return 56 - 5 * v; }
      if (t < W1.val - .08) { const v = u(W1.uit, W1.val); P.set(H.x + .62 - .10 * v, H.y + .42, H.z + 1.75 - .20 * v); L.set(H.x, H.y + .36, H.z); return 36 - 2 * v; } /* de held */
      const v = u(W1.val - .1, W1.T); P.set(H.x - 2.3 + .7 * v, 2.7 - .6 * v, H.z - 1.9); L.set(K.x, 2.6 - 2.6 * v, Z - 1.5); return 58;
    }
    const f = this.f, w = (v, ...a) => this.w(v, ...a); if (!f.O) return 50;
    if (t < E.zet + .02) { const k = u(0, E.zet); w(P, -2.9 + .3 * k, 1.35 - .15 * k, -.9 + .2 * k); w(L, 0, .60 - .1 * k, 3.0); return 50 - 3 * k; } /* de klap, en zijn kop valt neer */
    if (t < E.stap - .02) { const k = u(E.zet, E.stap); w(P, .42 - .10 * k, .92 + .06 * k, 1.35 - .30 * k); w(L, 0, 1.22, -.78); return 37 - 4 * k; } /* over de snuit heen naar de held */
    if (t < E.pak - .05) { const k = u(E.stap, E.hoog); w(P, 2.75 - .35 * k, .80 + .10 * k, -.35 + .25 * k); w(L, 0, mix(.72, .98, k), .85); return 46; } /* van opzij: hij trekt de bek open */
    if (t < E.laad[0] - .22) { const k = u(E.pak, E.laad[0]); w(P, -2.15 + .15 * k, 1.35, -1.35 + .15 * k); w(L, -.12, 1.16, .42); return 46 - 3 * k; } /* de stunbom van zijn riem */
    if (t < E.zwaai - .02) { const k = u(E.laad[0] - .2, E.zwaai); w(P, .16 - .12 * k, .90 + .04 * k, 2.10 - .32 * k); w(L, -.40, 1.32, .15); return 47 - 5 * k; } /* vanuit zijn bek, tussen de tanden door: de held, de bom en Kling */
    if (t < E.spring - .06) { const k = u(E.zwaai, E.in); w(P, 2.55, .95, 1.30 + .5 * k); w(L, 0, .92, mix(.8, 1.9, k)); return 55; } /* de worp */
    if (t < E.land + .30) { const k = u(E.spring - .1, E.land); w(P, 3.4 - .3 * k, 1.35, -.9 + .5 * k); w(L, 0, mix(1.1, 1.45, k), mix(.6, 1.6, k)); return 50; } /* met beide voeten erbovenop */
    if (t < E.boem - .04) { const k = u(E.land + .3, E.boem); w(P, .70 - .2 * k, .80, -2.35 + .35 * k); w(L, 0, 1.36 - .08 * k, 1.5); return 47 - 5 * k; } /* stil. Licht tussen de tanden */
    if (t < E.boem + .66) { const k = u(E.boem, E.boem + .8); w(P, .35, .85 + .05 * k, -3.7 - .35 * k); w(L, 0, 1.45, 1.4); return 46; } /* de tanden komen op je af */
    if (t < E.af - .10) { const k = u(E.boem + .6, E.af); w(P, -6.2 + .5 * k, 3.1 - .3 * k, -5.0 + .3 * k); w(L, 0, 1.0, 1.9); return 44; } /* ze regenen in het water */
    if (t < E.weg + .15) { const k = u(E.af - .1, E.weg); w(P, 2.35, 1.0 + .1 * k, -2.5); w(L, 0, mix(1.35, 1.0, k), mix(1.0, .2, k)); return 48; } /* hij springt eraf */
    if (t < E.vuist - .05) { const k = u(E.weg, E.vuist); w(P, -1.15 + .15 * k, 1.62, -2.3 + .1 * k); w(L, .25, .85, 2.6); return 50 - 2 * k; } /* over zijn schouder: hij vergaat */
    if (t < E.handen - .15) { const k = u(E.vuist, E.handen); w(P, 1.15 - .10 * k, 1.55 - .15 * k, 2.55 - .15 * k); w(L, -.20, .66 + .22 * k, .35); return 47 - 3 * k; } /* de tanden op de grond, Kling en de held */
    if (t < E.klaar - .05) { const k = u(E.handen, E.klaar); w(P, .72 - .25 * k, 1.36 + .06 * k, 1.35 - .25 * k); w(L, -.04, 1.12, .02); return 40 - 4 * k; } /* zijn vuisten */
    if (t < E.tik - .62) { const k = u(E.klaar, E.tik - .6); w(P, -.42 + .15 * k, 1.42, .98 - .05 * k); w(L, .02, 1.22, -.12); return 38; }
    const k = u(E.tik - .6, E.tik + .1); w(P, .05, .98 - .06 * k, 1.75 - .25 * k); w(L, 0, 1.20, -.3); return 42 - 3 * k; /* en hij slaat ze tegen elkaar */
  }
}
