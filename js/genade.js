// De laatste klap op de krokodil: het driehoekje op zijn kop en de camera die op hem richt, en daarna het filmpje (camera, geluid, vonken, as en Kling).
// De regels staan in krokowond.js (krokodil), doodsteek.js (held) en riool.js (genadeIn), alle tijden in GENADE in rioolkaart.js.
import * as T from 'three';
import { CFG } from './fysica.js';
import { leeft } from './leven.js';
import { GENADE as G, PLATFORMS, WATER } from './rioolkaart.js';
import { KLIM } from './kopklim.js';
import { LANCEER } from './lancering.js';
import { LANG, TOP, VLAGEN, spartel, voel } from './spartel.js';
import { VOEL } from './trillen.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), MIDDEN = PLATFORMS[0], N = 90, _m = new T.Matrix4(), _q = new T.Quaternion(), _p = v3(), _s = v3();
const STIJL = `#genade{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3}#genade svg{position:absolute;left:-31px;top:-58px;width:62px;height:58px;overflow:visible;filter:drop-shadow(0 0 10px #ff5a1ecc);animation:gnhup .62s infinite alternate ease-in-out}@keyframes gnhup{from{transform:translateY(-9px)}to{transform:translateY(3px)}}#genade.nieuw svg{animation:gnin .34s cubic-bezier(.2,1.5,.4,1),gnhup .62s .34s infinite alternate ease-in-out}@keyframes gnin{from{transform:translateY(-70px) scale(2.4);opacity:0}}.film #genade,.meldt #genade,.instelt #genade{display:none!important}.genade #locktek{display:none!important}`;

export class Genade {
  constructor(S, app, { trilUit }) {
    this.S = S; this.trilUit = trilUit; S.held.restT = () => S.rest; this.tempo = 1; this.gedaan = new Set(); this.L = []; this.was = false; const s = document.createElement('style'); s.textContent = STIJL; document.head.append(s); const e = this.el = document.createElement('div'); e.id = 'genade'; e.hidden = true; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 62 58"><path d="M5 5H57L31 53Z" fill="#ff5a1e" stroke="#1a0d08" stroke-width="7" stroke-linejoin="round"/><path d="M5 5H57L31 53Z" fill="#ff5a1e" stroke="#ffe2b8" stroke-width="2.500" stroke-linejoin="round"/><path d="M17 12.500H45L31 38Z" fill="#ffd27a"/></svg>'; app.append(e);
    /* gloeiende snippers als hij vergaat */ const m = this.m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#ff8a2c', blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false }), N); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.visible = false; m.setMatrixAt(0, _m.makeScale(0, 0, 0)); S.scene.add(m);
  }
  get kroko() { return this.S.robots.cirkels.find(C => C.id === 'krokodil')?.robots[0]; }
  // ---------------- het driehoekje ----------------
  // een keer als het kan, en opnieuw als je de camera even met rust laat
  richt(o) { const { S } = this, p = S.held.pos(), q = o.rb.translation(); if (Math.hypot(q.x - p.x, q.z - p.z) > CFG.haakBereik) return; S.lock.zet({ lijf: o.rb, half: o.half, vijand: true }); this.wacht = 0; }
  kans(dt, camera, scherm) {
    const { S } = this, o = this.kroko, r = o?.robot, aan = !!(S.riool.aan && !S.riool.film && r?.genade && r.st === 'suf' && leeft(o) && !S.held.flauw); if (aan !== this.was) { this.was = aan; document.body.classList.toggle('genade', aan); this.el.classList.toggle('nieuw', aan); if (aan) { this.zegT = 0; this.wacht = 0; this.richt(o); S.cam.schud = Math.max(S.cam.schud, .05); } } if (!aan) { this.el.hidden = true; return; }
    if ((this.zegT += dt) > 9) { this.zegT = 0; S.verhaal.zeg('genade', ['One last hit! Get close and finish him!', 'Go on. Walk up to him and hit him.'], 'schrik', 6); } this.wacht = S.lock.nu ? 0 : this.wacht + dt; if (this.wacht > 1.2 && S.cam.stil > 1) this.richt(o);
    const a = r.S.kopPunt(o, { x: 0, y: 1.0, z: 1.3 }), p = _p.set(a.x, a.y, a.z).project(camera), uit = p.z > 1; this.el.hidden = uit; if (uit) return; const x = klem(p.x * .5 + .5, .05, .95), y = klem(-p.y * .5 + .5, .14, .92), ver = Math.hypot(a.x - camera.position.x, a.y - camera.position.y, a.z - camera.position.z); this.el.style.transform = `translate(${x * scherm.w}px,${y * scherm.h}px) scale(${klem(7 / ver, .72, 1.15)})`;
  }
  // ---------------- het filmpje ----------------
  // een plek vanaf het midden van de hoop: x = naar de kant waar de held straks staat, z = de kant op waar de krokodil heen kijkt
  w(uit, x, y, z) { const f = this.f, k = f.kant, s = Math.sin(f.o.robot.yaw), c = Math.cos(f.o.robot.yaw); return uit.set(MIDDEN.x + c * x * k + s * z, MIDDEN.y + y, MIDDEN.z - s * x * k + c * z); }
  /* en andersom: een plek in de wereld in die maten */ maat(p) { const f = this.f, s = Math.sin(f.o.robot.yaw), c = Math.cos(f.o.robot.yaw), x = p.x - MIDDEN.x, z = p.z - MIDDEN.z; return [(c * x - s * z) * f.kant, p.y - MIDDEN.y, s * x + c * z]; }
  op(t, id, f) { if (this.f.t >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  // elk beeld, voor de natuurkunde
  stap(dt) {
    const { S } = this, f = S.riool.film; if (f?.soort !== 'genade') { if (this.f) this.uit(); return; } if (this.f !== f) { this.f = f; this.gedaan.clear(); this.L.length = 0; this.asT = this.trilT = 0; S.verhaal.stop(); S.praat.wis(); }
    const t = f.t, K = S.kling, P = S.praat, A = S.geluid, o = f.o, r = o.robot, kop = r.S.mikPunt(o); /* wanneer de tijd langzamer gaat: jouw klap, de ogen die aanspringen, het gewicht op zijn knie, bovenin de lucht, en vlak voor hij neerkomt */ const traag = (k, a, b, c, d) => k * glad(a, b, t) * (1 - glad(c, d, t)); this.tempo = 1 - traag(.62, .02, .08, .20, .34) - traag(.62, G.oog - .02, G.oog + .02, G.zwiep + .02, G.zwiep + .10) - traag(.50, G.zwiep + .12, G.zwiep + .18, G.los - .13, G.los - .05) - traag(.52, G.top - .28, G.top - .08, G.top + .08, G.top + .28) - traag(.55, G.steek - .15, G.steek - .10, G.steek, G.steek + .06); const held = this.waar(t), vrij = t > G.los && t < G.steek;
    this.op(0, 'klap', () => { S.film.schud = .16; A.klap(.8); A.snap(.8); S.vonk.spat(v3(kop.x, kop.y + .3, kop.z), { x: 0, y: .8, z: 0 }, 34, 1.4); S.voel(VOEL.eindKlap()); K.voel('bang', 5); });
    if (t < G.weg + .3) { K.vast = this.w(v3(), 3.5, 2.5 + .06 * Math.sin(t * 3), -2.4); K.kijkt = vrij ? held.clone() : v3(kop.x, kop.y, kop.z); }
    this.op(G.neer, 'neer', () => { S.film.schud = .24; A.klap(.7); S.voel(VOEL.eindNeer()); this.stof(kop, 10, 1.5); }); /* eerst stil: het gerommel zakt weg terwijl zijn armen omhooggaan */ if (t < G.prik) A.rommel(.10 * glad(0, .6, t) * (1 - glad(G.hef - .3, G.hef + .9, t)), 150);
    this.op(KLIM.hand, 'hand', () => { A.klap(.10); }); this.op(KLIM.dicht - .06, 'bek', () => { A.snap(.22); A.kraak(.18); }); this.op(KLIM.op, 'op', () => { S.film.schud = .06; A.klap(.22); A.kraak(.25); this.stof(kop, 5, 1); }); for (const [i, s] of [1.32, 1.66, 1.98, 2.14].entries()) this.op(G.klim + s, 'stap' + i, () => { A.klap(.07); });
    this.op(G.hef + .8, 'drup', () => A.drup(.5)); this.op(G.hoog - .45, 'drup2', () => A.drup(.35));
    /* net voor de punt raakt: ogen aan en een brul. Dan zwiept de kop omhoog, en vliegt hij. In de lucht voel je niets */
    this.op(G.oog, 'oog', () => { S.film.schud = .10; A.brul(1); K.voel('bang', 14); }); this.op(G.zwiep + .05, 'zwiep', () => { S.film.schud = .34; A.kraak(.8); A.klap(.55); this.stof(kop, 9, 1.6); S.voel(VOEL.eindZwiep()); }); this.op(G.los, 'los', () => { A.slip(.35, .5); A.plons(.9, .05); S.scherf.burst(held, null, .6); });
    for (const [i, h] of LANCEER.hap.entries()) this.op(h, 'hap' + i, () => { A.snap(.55 + .25 * i); A.grom(.5); S.film.schud = Math.max(S.film.schud, .05); });
    { /* de wind om hem heen: weg op het hoogste punt, en steeds harder in de val */ const v = vrij ? Math.abs(t - G.top) / (G.steek - G.top) : 0; A.sis(vrij ? .02 + .20 * v * v : 0, 900 + 3200 * v); }
    /* de tweede steek: het hardste van het hele spel */ this.op(G.steek, 'steek', () => { const q = r.S.kopPunt(o, r.S.snuitPlek); S.film.schud = .72; S.hap = Math.max(S.hap, .15); A.klap(1); A.knal(1); A.snap(1); A.kraak(1); A.stem(190, 48, 1.1, .26, { hz: 27, diep: .7, toon: 620, ruis: .8, op: .03, na: .14 }); for (const [n, k] of [[60, 2.1], [40, 1.2]]) S.vonk.spat(v3(q.x, q.y, q.z), { x: 0, y: 1, z: 0 }, n, k); this.stof(q, 12, 1.8); { const p = v3(q.x, MIDDEN.y + .06, q.z); S.knal.klap(p, { x: 0, y: 1, z: 0 }, 2.6, .7, this.kl, false); S.rbeeld.stootGolf(MIDDEN.x, MIDDEN.z, .5); } S.scherf.burst(v3(q.x, q.y - .2, q.z), null, 1.3); S.voel(VOEL.eindSteek()); S.voel(VOEL.eindNa()); });
    for (const [i, [b, , k]] of VLAGEN.entries()) if (i) this.op(G.steek + b, 'vlaag' + i, () => { const h = k / TOP, d = Math.min(.45 + .6 * h, LANG - b - .10); /* elke vlaag klinkt harder en hoger */ S.film.schud = Math.max(S.film.schud, .10 + .22 * h); A.kraak(h); A.stem(140 + 90 * h, 52 + 30 * h, d, .26 * h, { hz: 22 + 12 * h, diep: .7, toon: 520 + 700 * h, ruis: .5 + .4 * h, op: .03 }); A.plons(.5 * h); this.stof(kop, 3 + Math.round(6 * h), 1.2 + .6 * h); });
    /* zijn spartelen in je handen: elke uithaal van zijn lijf is een ruk (spartel.js) */ if (t > G.steek + .20 && t < G.stil - .02 && (this.trilT -= dt) <= 0) { this.trilT = .045; const [z, l] = voel(t - G.steek); if (z > .02) S.voel([z, l, 85]); }
    const sp = spartel(t - G.steek); if (sp > .1) { S.film.schud = Math.max(S.film.schud, .02 + .15 * (sp / TOP) ** 1.4); if (Math.random() < dt * 18 * sp) { const q = r.S.kopPunt(o, r.S.snuitPlek); S.vonk.spat(v3(q.x, q.y, q.z), { x: (Math.random() - .5) * 1.5, y: 1, z: (Math.random() - .5) * 1.5 }, 7, 1.1); } }
    /* ineens stil: de controller stopt meteen, zijn staart plonst nog in het water, en dan een tel lang bijna niets */ this.op(G.stil, 'uit', () => { this.trilUit(); S.film.schud = Math.min(S.film.schud, .06); A.klap(.18); A.plons(.55, .14); }); this.op(G.stil + .72, 'drup3', () => A.drup(.4)); this.op(G.trek + .06, 'eruit', () => { const q = r.S.kopPunt(o, r.S.snuitPlek); S.vonk.spat(v3(q.x, q.y + .1, q.z), { x: 0, y: 1, z: 0 }, 14, .9); A.slip(.25, .3); });
    if (t > G.weg && r.weg < 1) { A.rommel(.34 * Math.sin(Math.PI * klem((t - G.weg) / G.wegT, .05, .95)), 900); this.snippers(dt, o, r); }
    if (t > G.weg + .3) { K.vast = this.w(v3(), 2.95, 1.52 + .05 * Math.sin(t * 2.6), 1.75); K.kijkt = t < G.zegt + .9 ? this.w(v3(), 0, .5, -3) : null; } this.op(G.zegt, 'zegt', () => { K.voel('ernst', 4); if (S.riool.soort === 'weer') { K.voel('blij', 4); P.zeg('That was a lot easier this time.', 'blij', { voor: 4, T: 3.4 }); return; } P.zeg('Oh. Okay. That was... really brutal.', 'ernst', { voor: 4, T: 4 }); });
  }
  uit() { this.trilUit(); this.S.geluid.sis(0); this.lamp = null; const K = this.S.kling; this.f = null; this.tempo = 1; K.vast = K.kijkt = null; }
  stof(p, n, k) { const kl = this.kl ??= new T.Color('#4b5a4a'); for (let i = 0; i < n; i++) this.S.scherf.wolkje(v3(p.x + (Math.random() - .5) * 2, MIDDEN.y + .05, p.z + (Math.random() - .5) * 2), { x: 0, y: 0, z: 0 }, k, kl); }
  // waar zijn heupen zijn, in de wereld
  waar(t) { const S = this.S, V = S.held.vlucht, H = V && t > G.klim && t < G.af ? V.stand(V.tijd()).H : null, p = S.held.pos(); return H ? v3(H[0], H[1], H[2]) : v3(p.x, p.y, p.z); }
  // waar de rand van het vergaan nu is, vliegen gloeiende snippers en as omhoog
  snippers(dt, o, r) {
    const { S } = this, B = o.rb.translation(), s = Math.sin(r.yaw), c = Math.cos(r.yaw); this.asT += dt * 75; while (this.asT > 1) { this.asT--; const z = -7.6 + 14.4 * klem(r.weg * 1.12 - .06 + (Math.random() - .5) * .10, 0, 1), b = 1.15 * (z < -2.4 ? klem((z + 8) / 5.6, .1, 1) : z > 2.6 ? .5 : 1), x = (Math.random() * 2 - 1) * b, y = Math.max(WATER.y, B.y + (Math.random() - .35) * 1.0); if (this.L.length >= N) this.L.shift(); this.L.push({ p: v3(B.x + s * z + c * x, y, B.z + c * z - s * x), v: v3((Math.random() - .5) * 1.4, 1.1 + Math.random() * 2.2, (Math.random() - .5) * 1.4), t: 0, T: .9 + Math.random() * 1.4, s: .025 + Math.random() * .05, d: Math.random() * 6 }); if (Math.random() < .12) S.scherf.wolkje(v3(B.x + s * z + c * x, y, B.z + c * z - s * x), { x: 0, y: 0, z: 0 }, 1.6, this.as ??= new T.Color('#2b302d')); }
  }
  na(dt) {
    const L = this.L, m = this.m; if (!L.length && !m.visible) return; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.t += dt) > q.T) { L.splice(i, 1); continue; } q.v.x += Math.sin(q.t * 5 + q.d) * 2.4 * dt; q.v.z += Math.cos(q.t * 4 + q.d) * 2.4 * dt; q.p.addScaledVector(q.v, dt); }
    L.forEach((q, i) => m.setMatrixAt(i, _m.compose(q.p, _q.set(Math.sin(q.d), Math.cos(q.t * 3), Math.sin(q.t * 4), 1).normalize(), _s.setScalar(q.s * (1 - (q.t / q.T) ** 2))))); m.count = L.length; m.visible = L.length > 0; m.instanceMatrix.needsUpdate = true;
  }
  // de camera. Geeft terug hoe wijd het beeld is. k0 = hij begint te klimmen, st = de steek
  cam(t, P, L) {
    if (this.f !== this.S.riool.film) this.stap(0); /* het begint midden in een beeld: jouw klap */
    this.lamp = null; const w = (v, ...a) => this.w(v, ...a), k0 = G.klim, st = G.steek, u = (a, b) => glad(a, b, t), mix = (a, b, k) => a + (b - a) * k;
    if (t < k0) { const k = u(0, k0); w(P, 3.7 - .5 * k, 1.35 - .25 * k, 4.1 - .3 * k); w(L, .5, .65 - .15 * k, .9); return 50 - 3 * k; } /* de klap en zijn kop die neerkomt */
    if (t < k0 + 1.20) { const k = u(k0, k0 + 1.2); w(P, 2.75 - .30 * k, 1.05 + .45 * k, 3.05 - .10 * k); w(L, .55 - .30 * k, mix(.75, 1.45, u(k0 + .3, k0 + 1.1)), .35 + .25 * k); return 48; } /* zijn hand op de kop, en eroverheen */
    if (t < G.hef - .05) { const k = u(k0 + 1.2, G.hef); w(P, .95 - .10 * k, 1.05 - .05 * k, 4.9 + .15 * k); w(L, .05, 1.62 - .05 * k, .9 + .5 * k); return 42; } /* laag voor de snuit: hij loopt rustig naar je toe */
    if (t < G.prik - .06) { const k = (t - G.hef) / (G.prik - .06 - G.hef); w(P, 2.45 - .95 * k, 1.35 - .20 * k, 4.25 - .85 * k); w(L, .05, mix(1.55, 1.80, k), 1.55); return 44 - 2 * k; } /* langzaam dichterbij: zijn armen gaan omhoog */
    if (t < G.zwiep + .02) { const k = u(G.prik - .06, G.zwiep); w(P, 2.30 - .16 * k, 1.12, 1.05 - .05 * k); w(L, .08, 1.50, .98); return 60 - 3 * k; } /* het oog en de held samen in beeld */
    const H = this.waar(t), h = this.maat(H); if (t > G.los && t < st - .25) this.lamp = H; /* het licht vliegt met hem mee */
    if (t < G.los + .36) { const k = u(G.zwiep, G.los + .3), v = u(G.los - .10, G.los + .16); w(P, 2.75 + .45 * k, .42, 3.75 + .35 * k); w(L, .05, mix(1.55, h[1] - .7, v), 1.35); return 60 + 5 * k - 17 * u(G.los + .06, G.los + .36); } /* laag bij de grond: hij gaat omhoog */
    if (t < G.top + .32) { const k = (t - G.los - .36) / (G.top - G.los - .04), a = .75 - .55 * k; w(P, h[0] + 2.05 * Math.sin(a + .35), h[1] + 1.50 + .10 * k, h[2] + 2.05 * Math.cos(a + .35)); w(L, h[0], h[1] - 1.05, h[2] - .1); return 64; } /* bij hem, met de krokodil klein onder hem */
    if (t < st + .60) { const k = u(G.top + .3, st), n = u(st, st + .6); w(P, 5.5 - .9 * k - .3 * n, 5.4 - 4.0 * k - .1 * n, 3.7 - .2 * k); w(L, .05, mix(.55 + .52 * h[1], 1.05, u(st - .12, st + .05)), 1.0 + .3 * k); return mix(74, 50, u(st - .55, st)); } /* de val van opzij: je ziet de klap aankomen */
    if (t < G.stil + .42) { const k = u(st + 1.9, G.stil - .5); w(P, 4.9 - 3.0 * k, 2.55 - .95 * k, 4.9 - 1.1 * k); w(L, .1 - .07 * k, mix(.72, 1.14, k), mix(-1.2, 1.42, k)); return 57 - 13 * k; } /* eerst zijn hele lijf, dan steeds dichter bij de held */
    if (t < G.trek - .06) { const k = u(G.stil + .4, G.trek); w(P, 2.55 - .12 * k, 1.20 - .04 * k, 2.05 - .10 * k); w(L, .30, 1.10, .75); return 46 - 3 * k; } /* het oog is uit */
    if (t < G.af) { const k = u(G.trek, G.af); w(P, 3.0 - .30 * k, 1.25 - .05 * k, 3.9 - .1 * k); w(L, .10, 1.10 + .30 * u(G.trek, G.af), 1.35); return 44 - 3 * k; } /* het zwaard eruit */
    const k = u(G.af, G.T); w(P, 2.75 - .55 * k, 1.42 + .10 * k, 5.6 - .25 * k); w(L, 1.15 - .25 * k, .82, .3); return 50 - 3 * k; /* de held vooraan, en achter hem vergaat hij */
  }
}
