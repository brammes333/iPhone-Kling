// Wat je ziet en hoort van de zwerm: het rooster dat opbolt en eraf vliegt, de ogen erachter, de tweede waterval, het piepen, wat Kling zegt en de teller in beeld. De regels staan in zwerm.js, de ratten zelf in rattenbeeld.js.
import * as T from 'three';
import { HEKKEN, ONDIEP } from './rioolkaart.js';
import { MOND, RICHT, VAL2, ZWERM } from './zwerm.js';
import { Waterval } from './waterval.js';
import { RattenBeeld } from './rattenbeeld.js';
import { RatGeluid } from './ratgeluid.js';
import { Teller } from './baasbalk.js';
import { leeft } from './leven.js';
import { I } from './instellingen.js';
import { v3, klem, glad, Bak } from './rioolbak.js';
const Z = ZWERM.buis, H = Math.atan2(RICHT.x, RICHT.z), los = k => (Math.random() - .5) * 2 * k, mix = (a, b, u) => a + (b - a) * u, _a = v3(), _b = v3(), _q = new T.Quaternion(), _m = new T.Matrix4(), _s = v3(), KIJK = v3(MOND.x, MOND.y - .3, MOND.z), LIGT = .10;
const BONK = [[-1.02, .26, .42], [-.62, .30, .55], [-.26, .44, .80]]; // het rooster krijgt drie stoten van binnenuit: [tellen voor het barst, hoeveel verder het dan bol staat, hoe hard je het hoort]
// het geluid. Z03 is het gerommel (lang = zo lang is de opname, hij eindigt op het barst), Z10 de aanloop van golf 2 en 3 (top = zo ver in elke opname is hij op zijn hardst: dat valt op het barst). zo ver = op zoveel meter half zo hard
const KL = { ver: 24, rommel: [.10, .42], lang: 2.95, krab: .55, bol: .5, bolT: .80, barst: .92, land: .7, val: .13, vecht: .75, aan: .55, top: [1.05, .72, .95, .52], golf: .42 };
// de laatste rat: [het tandwieltje, de wereld is stil tot, en weer gewoon vanaf, de poort]
const STIL6 = { wiel: .40, tot: 2.3, weer: 3.3, poort: 2.45, k: .16 }, POORT = (() => { const h = HEKKEN.find(h => h.id === 'uit1'); return v3(h.p.x, 1.6, h.p.z); })();

export class ZwermBeeld {
  constructor(S, ouder) {
    S.rat = new RatGeluid(S); Object.assign(this, { S, t: -99, vol: 0, stil6: 99, zacht: 0, loop: null, rom: null, voet: v3(MOND.x + RICHT.x * 2.4, ONDIEP + .5, MOND.z + RICHT.z * 2.4), piepT: 0, ro: null, na: 99 }); this.ratten = new RattenBeeld(S); this.teller = new Teller(ouder, 'Rats', ZWERM.gulp);
    this.val = new Waterval(S, { x: MOND.x, z: MOND.z, h: H, W: VAL2, br: 1.16, dik: .42, mid: Z.y, laag: x => Z.y - Math.sqrt(Math.max(0, (Z.r - .06) ** 2 - x * x)), n: [34, 18, 110, 80, 16] });
    const g = this.g = new T.Group(); g.position.set(MOND.x, MOND.y, MOND.z); g.rotation.y = H; S.rbeeld.g.add(g);
    { /* het rooster: roestige spijlen in een ring. Genoeg punten om bol te kunnen gaan staan */ const b = new Bak(), R = Z.r - .04; b.vorm(new T.TorusGeometry(R, .085, 5, 22), '#7d4a35'); for (let i = -3; i <= 3; i++) { const x = i * .355, l = 2 * Math.sqrt(R * R - x * x); b.vorm(new T.BoxGeometry(.095, l, .07, 1, 8, 1), i % 2 ? '#8a5238' : '#5c6a74', new T.Matrix4().setPosition(x, 0, 0)); } for (const y of [-.5, .5]) { const l = 2 * Math.sqrt(R * R - y * y); b.vorm(new T.BoxGeometry(l, .13, .05, 8, 1, 1), '#46535c', new T.Matrix4().setPosition(0, y, .05)); } const m = this.rooster = b.mesh(S.rbeeld.M.ijzer); m.matrixAutoUpdate = true; m.position.z = .10; m.rotation.order = 'YXZ'; m.frustumCulled = false; g.add(m); this.p0 = m.geometry.attributes.position.array.slice(); this.bol(0); }
    this.ogen = new T.InstancedMesh(new T.SphereGeometry(.045, 6, 5), new T.MeshBasicMaterial({ color: '#ffa03c', toneMapped: false }), 14); this.ogen.frustumCulled = false; this.ogen.visible = false; g.add(this.ogen); this.oog = [[-.62, .1, .5], [.35, -.42, .35], [-.15, .62, .8], [.72, .30, .7], [-.45, -.62, .45], [.12, .02, .6], [.05, -.85, .3]];
    this.fel = [0, 1].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: S.rob.gl, color: '#ff3a1e', blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.visible = false; S.scene.add(s); return s; });
  }
  // hoe bol het rooster staat: 0 = plat
  bol(k) { if (k === this.k_) return; this.k_ = k; const p = this.rooster.geometry.attributes.position, a = this.p0; for (let i = 0; i < p.count; i++) p.setZ(i, a[i * 3 + 2] + .62 * k * Math.max(0, 1 - (a[i * 3] ** 2 + a[i * 3 + 1] ** 2) / (Z.r * Z.r))); p.needsUpdate = true; }
  spuit(n, hard, breed = .8) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * breed; _a.set(MOND.x + Math.cos(a) * q * RICHT.z, MOND.y - .25 + Math.sin(a) * q * .9, MOND.z - Math.cos(a) * q * RICHT.x); const v = hard * (.5 + Math.random()); this.S.rbeeld.spet(_a, _b.set(RICHT.x * v + los(.28 * hard), los(.22 * hard) + .15 * hard, RICHT.z * v + los(.28 * hard)), .7 + Math.random() * .9); } }
  zeg(t, stem, o) { this.S.praat.zeg(t, stem, { voor: 3, T: 1.4, ...o }); }

  // ---------------- gebeurtenissen ----------------
  zag(e) {
    const { S } = this, G = S.geluid, P = S.p, ver = p => klem(1.2 - Math.hypot(p.x - P.x, p.z - P.z) / 24, .15, 1);
    if (e.t === 'robot') {
      const q = e.pos || e.o.rb.translation(), k = ver(q); if (e.deel === 'plets') { S.rbeeld.plons(_a.set(q.x, ONDIEP, q.z), .30, .12); S.rbeeld.voet.erbij({ soort: 2, x: q.x, y: ONDIEP + .03, z: q.z, T: 1.1, s: 2.4, k: .9 }); if (!S.klank.kan('Z12')) { G.tik(.5 * k, 240); G.plons(.22 * k); } } else if (e.deel === 'duik') { if (!S.klank.kan('Z16')) G.stem(1300, 2700, .22, .055 * k, { hz: 38, diep: .5, toon: 4600, ruis: .2, op: .01 }); } else if (e.deel === 'kill' && !S.klank.kan('Z20')) G.stem(2300, 700, .20, .05 * k, { hz: 50, diep: .7, toon: 3800, ruis: .3, op: .005 }); return;
    }
    const L = S.klank; if (e.deel === 'zwermRommel') { this.rom = L.speel('Z03', KL.rommel[0], { pos: MOND, ver: KL.ver, van: Math.max(0, KL.lang - S.riool.zwerm.T0) }); this.na = 0; S.kling.kijkt = KIJK; S.kling.traag = true; S.kling.voel('ernst', 3); }
    else if (e.deel === 'zwermBarst') { this.ro = { p: v3(0, 0, .10), v: v3(2.9, 2.2, 5.0), w: v3(5.5, 1.2, 3.5), n: 0 }; this.rom?.stop(.08); this.rom = null; if (!L.speel('Z07', KL.barst, { pos: MOND, ver: KL.ver })) { G.klap(.6); G.blik(.8); G.snap(.5); } this.spuit(110, 6.5, 1.1); S.film.schud = 0; S.cam.schud = Math.max(S.cam.schud, .17); }
    else if (e.deel === 'zwermZwelt') { this.zwelt = ZWERM.aan; { const i = Math.random() * KL.top.length | 0, w = ZWERM.aan - KL.top[i]; this.loop = L.speel('Z10', KL.aan, { pos: MOND, ver: KL.ver, deel: i, wissel: 0, van: Math.max(0, -w), na: Math.max(0, w) }); } /* de volgende golf hoor je aankomen, met de top op het moment dat ze eruit vliegen */ S.kling.kijkt = KIJK; S.kling.traag = false; this.na = 0; }
    else if (e.deel === 'zwermGulp') { if (e.n === 0) { this.zeg('Rats.', 'ernst', { wacht: .45 }); if (S.verhaal.geleerd.has('dreun') || !I.uitleg) S.praat.zeg('Metal ones. Clear them out.', 'gewoon', { wacht: 2.0 }); } else { this.zeg(e.n === 1 ? 'More rats.' : 'That is a LOT of rats.', e.n === 1 ? 'ernst' : 'bang', { wacht: .35 }); if (!L.speel('W05', KL.golf, { pos: this.voet, ver: KL.ver, na: .45, toon: 1.12 })) { G.klap(.35); G.plons(.8, .05); } this.spuit(70, 5.5, 1.0); S.cam.schud = Math.max(S.cam.schud, .08); } }
  }

  // ---------------- elk beeld, na robotbeeld.js ----------------
  stap(dt, dtEcht, camera) {
    this.ratten.stap(); const { S } = this, r = S.riool, z = r.zwerm, G = S.geluid, P = S.p, t = z.t, bezig = r.aan && z.loopt && !z.klaar && !r.film, was = this.t; if (!r.aan) { if (this.val.m.visible || this.val.eerst) this.val.stap(0, camera, null); this.teller.stap(false); this.fel.forEach(s => { s.visible = false; }); if (this.binnen) { this.binnen = false; this.stilte(); S.klank.plek = 'droog'; } S.rat.stap(dtEcht); return; } this.binnen = true;
    const L = S.klank, plat = !!S.held.flauw; if (plat && !this.plat || !bezig && (this.rom || this.loop)) this.stilte(); this.plat = plat; /* hij is dood: alles van de ratten houdt op */ const langs = x => bezig && was < x && t >= x && was > -20; this.t = z.loopt ? t : -99; if (t < 0) this.ro = null; const dicht = Math.hypot(P.x - MOND.x, P.z - MOND.z), ver = klem(1.15 - dicht / 32, 0, 1);
    this.val.stap(dt, camera, z.loopt || z.klaar ? t : null, z.gulp > 1 && !z.klaar ? z.gulpT : 99);
    // ---- voor het barst: gerommel, ogen achter de spijlen, en het rooster dat steeds boller staat ----
    if (bezig && t < 0 && t > -z.T0) {
      const u = 1 + t / z.T0; if (this.rom) this.rom.hard(mix(...KL.rommel, u * u)); else if (!plat && !L.kan('Z03')) { G.rommel((.16 + .55 * u * u) * ver, 130 + 420 * u * u); this.gerommel = true; } if (langs(-KL.bolT)) L.speel('Z06', KL.bol, { pos: MOND, ver: KL.ver }); S.cam.schud = Math.max(S.cam.schud, .004 + .028 * u * u); this.drT = (this.drT || 0) + dt * (4 + 40 * u * u); while (this.drT > 1) { this.drT--; this.spuit(1, .6 + 2.4 * u); }
      let k = 0; for (const [a, d, h] of BONK) { const q = klem((t - a) / .13, 0, 1); k += d * (q <= 0 ? 0 : 1 - (1 - q) ** 3 + .35 * Math.sin(Math.PI * q)); if (langs(a)) { if (!L.speel('Z05', h, { pos: MOND, ver: KL.ver, toon: 1.12 - .35 * d })) { G.klap(.16 + .5 * d); G.blik(.25 + .7 * d); } S.cam.schud = Math.max(S.cam.schud, .05 + .12 * d); this.spuit(16, 3.2); } } this.bol(k + .02 * Math.sin(t * 70) * u); this.rooster.position.set(.012 * Math.sin(t * 61) * u, .012 * Math.sin(t * 53) * u, .10); this.rooster.rotation.set(0, 0, 0);
    } else if (this.gerommel && !this.zwelt) { this.gerommel = false; G.rommel(0); }
    if (this.zwelt > 0) { this.zwelt = Math.max(0, this.zwelt - dt); const u = 1 - this.zwelt / ZWERM.aan; if (bezig && this.zwelt) { if (!this.loop) { G.rommel((.12 + .40 * u) * ver, 130 + 380 * u); this.gerommel = true; } S.cam.schud = Math.max(S.cam.schud, .012 * u); } else this.zwelt = 0; } /* de volgende gulp hoor je aankomen */
    { const n = bezig && t < .1 ? Math.floor(klem((t + z.T0 - .3) / (z.T0 - .6), 0, 1) * this.oog.length) : 0; this.ogen.visible = n > 0; this.ogen.count = n * 2; if (n && t < 0 && !plat) L.lus('Z04', KL.krab * (.25 + .75 * n / this.oog.length), { pos: MOND, ver: KL.ver, vlug: .12 }); /* nagels op het ijzer */ for (let i = 0; i < n; i++) { const [x, y, s] = this.oog[i], dicht_ = Math.sin(t * (2.1 + i * .37) + i * 5) > .93 ? .08 : 1; for (const k of [-1, 1]) this.ogen.setMatrixAt(i * 2 + (k > 0 ? 1 : 0), _m.compose(_a.set(x + k * .085 + .03 * Math.sin(t * 3 + i), y + .02 * Math.sin(t * 4 + i * 2), -.30 - s * .4), _q.identity(), _s.set(1, dicht_, 1))); } if (n) this.ogen.instanceMatrix.needsUpdate = true; }
    this.roosterStap(dt, t < 0 || !z.loopt && !z.klaar, G);
    if (langs(.88)) { L.speel('W05', KL.golf + .08, { pos: this.voet, ver: KL.ver, toon: 1.12 }) || G.plons(1.0); S.rbeeld.plons(_a.set(MOND.x + RICHT.x * this.val.ver(ONDIEP), ONDIEP, MOND.z + RICHT.z * this.val.ver(ONDIEP)), 1.4, .8); S.cam.schud = Math.max(S.cam.schud, .07); }
    // ---- Kling kijkt langzaam omhoog, en daarna weer mee ----
    if (this.na < 9) { this.na += dt; const Q = S.kling; if (!bezig || S.held.flauw || z.gulp > 0 && t > (z.gulp > 1 ? 0 : 1.6) && this.na > 1.5) { this.na = 99; if (Q.kijkt === KIJK) { Q.kijkt = null; Q.traag = false; } } }
    // ---- het geluid: de tweede waterval klinkt zacht mee, en ze piepen ----
    const vecht = bezig && z.levend() > 0, wil = t > .2 && r.fase !== 'ren' ? .15 * ver * ver * (vecht ? .55 : 1) : 0; this.vol += (wil - this.vol) * (1 - Math.exp(-2.4 * dtEcht)); const val2 = t > .2 && r.fase !== 'ren' && !r.film && dicht < 48; this.zacht += ((vecht ? KL.vecht : 1) * glad(.1, 1.2, t) - this.zacht) * (1 - Math.exp(-2 * dtEcht)); const nieuw = val2 && L.lus('Z09', KL.val * this.zacht, { pos: this.voet, ver: 13, vlug: .2 }); if (!nieuw && this.vol > .002) { this.klinkt = true; G.waterval(this.vol, 900 + 1700 * ver * (vecht ? .7 : 1), 'waterval2'); } else if (this.klinkt) { this.klinkt = false; G.waterval(0, 900, 'waterval2'); }
    if (vecht && !L.kan('Z15') && (this.piepT -= dt) < 0) { const L = this.ratten.C.robots.filter(leeft), o = L[Math.floor(Math.random() * L.length)], q = o.rb.translation(), k = klem(1.2 - Math.hypot(q.x - P.x, q.z - P.z) / 16, .1, 1), f = 1700 + 240 * (o.robot.i % 5) + Math.random() * 300; this.piepT = (.16 + Math.random() * .5) * (1 + 4 / L.length); for (let i = 0; i < 1 + Math.random() * 2.2; i++) G.stem(f, f * (1.15 + Math.random() * .4), .05 + Math.random() * .05, .020 * k, { hz: 70, diep: .4, toon: 5200, ruis: .12, op: .006, na: i * .09 }); }
    // ---- de laatste rat: ineens is alles stil. Alleen water, en een tandwieltje dat uitrolt. Dan pas de poort ----
    if (bezig && r.fase === 'muis') this.stil6 = -1; else if (this.stil6 === -1) this.stil6 = bezig && r.fase === 'gang' && !plat ? 0 : 99;
    if (this.stil6 >= 0 && this.stil6 < 9) { const v6 = this.stil6, n6 = this.stil6 += dtEcht, op = x => v6 < x && n6 >= x, k = 1 - (1 - STIL6.k) * glad(0, .25, n6) * (1 - glad(STIL6.tot, STIL6.weer, n6)); if (k < .99) L.demp(k); if (op(STIL6.wiel)) L.speel('Z23', .42, { pos: S.rat.laatste || S.p, ver: 16 }); if (op(STIL6.poort)) L.speel('Z24', .62, { pos: POORT, ver: 20 }); }
    S.rat.stap(dtEcht);
    // ---- wie gaat springen heeft een rode gloed ----
    this.fel.forEach((s, i) => { const o = this.ratten.C.beurten?.[i], ja = bezig && o && leeft(o) && (o.robot.st === 'duik' || o.robot.st === 'sprong' && !o.robot.raak); s.visible = !!ja; if (!ja) return; const q = o.m3.position, y = o.robot.yaw; s.position.set(q.x + Math.sin(y) * .22, q.y + .06, q.z + Math.cos(y) * .22); s.scale.setScalar(.30 + .75 * o.robot.oog + .06 * Math.sin(S.tijd * 40)); });
    this.teller.stap(z.telt(dtEcht), z.over());
  }
  stilte() { const G = this.S.geluid; this.rom?.stop(.12); this.loop?.stop(.12); this.rom = this.loop = null; this.S.rat.stil(); this.stil6 = 99; this.zacht = 0; if (this.klinkt) { this.klinkt = false; this.vol = 0; G.waterval(0, 900, 'waterval2'); } if (this.gerommel) { this.gerommel = false; G.rommel(0); } this.zwelt = 0; this.na = 99; }
  // het rooster: op zijn plek, door de lucht, of plat op de vloer
  roosterStap(dt, vast, G) {
    const m = this.rooster, o = this.ro; if (vast) { m.visible = true; if (this.t <= -20 || this.t < -this.S.riool.zwerm.T0) { this.bol(0); m.position.set(0, 0, .10); m.rotation.set(0, 0, 0); } return; } m.visible = !!o; if (!o) return; if (o.stil) return;
    o.v.y -= 20 * dt; o.p.addScaledVector(o.v, dt); m.rotation.x += o.w.x * dt; m.rotation.y += o.w.y * dt; m.rotation.z += o.w.z * dt; const vloer = LIGT - MOND.y; if (o.p.y < vloer) { o.p.y = vloer; if (o.v.y < -2) { const k = klem(-o.v.y / 14, .2, 1); _a.set(MOND.x + o.p.x * RICHT.z + o.p.z * RICHT.x, ONDIEP, MOND.z - o.p.x * RICHT.x + o.p.z * RICHT.z); if (!this.S.klank.kan('Z08')) { G.blik(.7 * k); G.plons(.5 * k); } else if (!o.n) this.S.klank.speel('Z08', KL.land * (.6 + .4 * k), { pos: _a, ver: KL.ver }); /* de stuiter zit al in de opname */ this.S.rbeeld.plons(_a, 1.1 * k, .9); } o.v.y *= -.28; o.v.x *= .55; o.v.z *= .55; o.w.multiplyScalar(.4); o.n++; }
    if (o.n) { /* na de eerste klap valt het plat */ const k = 1 - Math.exp(-9 * dt), plat = -Math.PI / 2; let d = plat - m.rotation.x; d -= Math.PI * Math.round(d / Math.PI); m.rotation.x += d * k; m.rotation.y *= 1 - k; if (o.n > 2 || Math.abs(o.v.y) < .6 && o.p.y <= vloer + .01) { o.v.multiplyScalar(Math.exp(-6 * dt)); o.w.multiplyScalar(Math.exp(-8 * dt)); if (o.v.length() < .25 && Math.abs(d) < .02) o.stil = true; } } m.position.copy(o.p);
  }
}
