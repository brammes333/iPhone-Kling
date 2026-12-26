// De paniek in de eerste buis, terwijl je wegrent voor het water: leidingen knappen vlak voor je, kabels breken los, de lampen achter je vallen uit, er valt steen en ijzer uit het plafond, en alles trilt harder als de golf dichterbij is.
// Alleen beeld, geluid en trillen: niets hiervan doet schade of houdt je tegen. Hoe de leidingen en kabels eruitzien staat in leiding.js, het water in riool.js. Het gerommel stopt pas als je de buis uit bent.
import * as T from 'three';
import { BUIS, BUIZEN, LAAG, REN, bodemY } from './rioolkaart.js';
import { langsBuis } from './riool.js';
import { KNAP, KABEL } from './leiding.js';
import { v3, klem, glad, Bak } from './rioolbak.js';
const A = BUIZEN[0], CY = A.y + BUIS.cy, vloer = x => A.y + bodemY(x), STUK = 30, los = k => (Math.random() - .5) * 2 * k, NUL = new T.Matrix4().makeScale(0, 0, 0), _m = new T.Matrix4(), _q = new T.Quaternion(), _a = v3(), _b = v3();
export const PANIEK = {
  voor: [5.5, 4], kabel: 9,       // zoveel meter voor hem knapt een leiding (en willekeurig zoveel erbij), en breekt een kabel
  steen: [.5, 5.5],               // zoveel stukken per tel vallen er in het begin en op het laatst
  lamp: 2.0, uit: .5,             // zoveel meter voor het water uit begint een lamp te knipperen, en zo lang duurt het tot hij uit is
  schud: [.004, .019, .007],      // hoe erg het beeld trilt: altijd, met het water vlak achter je, en op het laatst
  geluid: [.34, .80, 130, 520]    // het gerommel: hoe hard en hoe hoog, zonder water in de buurt, en wat erbij komt als het vlak achter je zit
};
// hier valt niets en spuit niets hard: daar moet je de weg zien
const VRIJ = [...A.gaten.map(([a, b]) => [a - 5, b + .5]), [LAAG.langs - 5, LAAG.langs + 1], [REN.krat - 5, REN.krat + 2.6]], vrij = l => VRIJ.some(([a, b]) => l > a && l < b);

export class Paniek {
  constructor(S) {
    this.S = S; this.near = this.steenT = this.kraakT = this.drupT = this.voetT = 0; this.vuil = true; const R = S.rbeeld, k = new Bak(); k.vorm(new T.DodecahedronGeometry(1, 0), '#ffffff', new T.Matrix4().makeScale(1.1, .78, 1), .16);
    this.m = new T.InstancedMesh(k.mesh(R.M.ijzer).geometry, R.M.steen, STUK); this.m.frustumCulled = false; this.m.castShadow = false; this.m.count = STUK; this.kl = ['#4c5349', '#5a4d40', '#3d474a', '#6b3f2b'].map(c => new T.Color(c)); this.stof = new T.Color('#7f8a80'); this.P = []; for (let i = 0; i < STUK; i++) { this.P.push({ weg: true, p: v3(), v: v3(), q: new T.Quaternion(), as: v3(0, 1, 0), s: v3(1, 1, 1), w: 0 }); this.m.setMatrixAt(i, NUL); this.m.setColorAt(i, this.kl[0]); } R.g.add(this.m);
    this.lampen = R.brand.filter(b => Math.abs(b.p.x - A.p.x) < 5 && b.p.z > A.p.z && b.p.z < A.p.z + A.l).map(b => ({ ...b, l: b.p.z - A.p.z, t: -1, k: 1 }));
  }
  // alles weer heel en aan: je begint opnieuw
  heel() { if (!this.vuil) return; this.vuil = false; const R = this.S.rbeeld; R.vluchtHeel(); for (const b of this.lampen) { b.t = -1; this.brand(b, 1); } R.doof.value = -1e6; for (const q of this.P) q.weg = true; this.P.forEach((_, i) => this.m.setMatrixAt(i, NUL)); this.m.instanceMatrix.needsUpdate = true; this.steenT = 0; this.kraakT = 1.5; }
  // een lamp of een rooster met licht erachter: k = hoe fel
  brand(b, k) {
    if (b.k === k) return; b.k = k; if (b.lamp) { b.lamp.aan = k; const g = this.S.rbeeld.gloor.geometry.attributes.color, i = this.S.rbeeld.lampen.indexOf(b.lamp), c = b.lamp.kl; g.setXYZ(i, c.r * .30 * k, c.g * .30 * k, c.b * .30 * k); g.needsUpdate = true; }
    const m = b.Z.lichtM, a = m?.geometry.attributes.color; if (!a) return; b.oud ??= a.array.slice(b.van, b.tot); const f = .05 + .95 * k; for (let i = 0; i < b.oud.length; i++) a.array[b.van + i] = b.oud[i] * f; a.needsUpdate = true;
  }
  stap(dt, dtEcht) {
    const { S } = this, r = S.riool, R = S.rbeeld, G = S.geluid, film = r.film?.soort === 'opening'; if (!r.aan || film || r.film || r.fase !== 'ren') { if (film) this.heel(); this.near = film ? .95 : 0; /* na het filmpje gaat het gerommel zonder sprong door */ this.stukStap(dt, -1e6); return; }
    const h = S.held, P = S.p, l = langsBuis(A, P).langs, g = r.golf, v = h.snel(), vl = Math.max(0, v.z); if (!g && l < 16) this.heel(); else if (g) this.vuil = true; const af = g ? l - g.langs : 99, erg = .2 + .8 * glad(8, 142, l), wil = g ? glad(10, 2.2, af) : 0; this.near += (wil - this.near) * (1 - Math.exp(-3 * dtEcht)); const n = this.near; this.knT = (this.knT || 0) - dt; R.knetter = this.kn ??= e => { if (this.knT > 0) return; this.knT = .16; G.knetter(.45 * klem(1.2 - e.distanceTo(S.p) / 20, .1, 1)); };

    // ---- spetters langs de camera als het water vlak achter hem zit ----
    if (n > .35 && !h.sleur) { this.spetT = (this.spetT || 0) + dtEcht * 46 * glad(.35, 1, n); const c = S.camera; while (this.spetT > 1) { this.spetT--; const k = Math.random() < .5 ? -1 : 1, onder = Math.random() < .5; _a.set(onder ? (Math.random() * 2 - 1) * 2.1 : k * (1.5 + Math.random() * .8), onder ? -1.15 + Math.random() * .3 : -1 + Math.random() * 1.9, -.9 - Math.random() * 1.6).applyQuaternion(c.quaternion).add(c.position); R.spet(_a, _b.set((Math.random() - .5) * 2, .8 + Math.random() * 2.2, vl + 4 + Math.random() * 5), (.35 + Math.random() * .55) * (.5 + .5 * n)); } }
    // ---- het gerommel: loopt altijd door, ook als de tijd vertraagt, en wordt harder en hoger als het water dichterbij komt ----
    const [g0, g1, h0, h1] = PANIEK.geluid; G.rommel(g0 + g1 * n + (h.sleur ? .15 : 0), h.sleur ? 420 : h0 + h1 * n * n); G.straal(Math.min(.30, .11 * R.straalHard(P)), h.sleur ? 900 : 3800);
    S.cam.schud = Math.max(S.cam.schud, PANIEK.schud[0] + PANIEK.schud[1] * n * n + PANIEK.schud[2] * erg * (.5 + .5 * Math.sin(S.tijd * 3.1) ** 2) + (h.sleur ? .02 : 0));
    if ((this.kraakT -= dt * (.5 + erg)) <= 0) { this.kraakT = 1.4 + Math.random() * 2.2; G.kraak(.25 + .45 * erg); }

    if (g) {
      // ---- leidingen knappen vlak voor hem en naast hem, kabels breken los ----
      KNAP.forEach((s, i) => { if (!s.vlucht || R.stukken_[i].t >= 0 || s.l - l > PANIEK.voor[0] + PANIEK.voor[1] * ((i * .37) % 1) + vl * .1) return; const zwak = s.v < 5, dicht = klem(1.15 - Math.abs(s.l - l) / 26, .2, 1), p = R.knap(i, v3(s.d.x * (zwak ? 3 : 6.5 + Math.random() * 3), 1.5 + Math.random() * 2, los(2) + 2)); G.knal((zwak ? .35 : .62) * dicht); S.cam.schud = Math.max(S.cam.schud, (zwak ? .02 : .05) * dicht); if (!zwak) { R.flits.p.copy(p.p).addScaledVector(p.d, .8); R.flits.sterk = .9; S.vonk.spat(p.p, { x: p.d.x, y: .4, z: 0 }, 16, 1.1); } for (let k = 0; k < (zwak ? 8 : 24); k++) R.spet(p.p, v3(p.d.x * (2 + Math.random() * 7), Math.random() * 4 - 1, los(3)), .6 + Math.random()); S.scherf?.wolkje?.(p.p, { x: p.d.x * 3, y: 1, z: 0 }, 1.1, this.stof); });
      KABEL.forEach((s, i) => { if (!s.vlucht || R.kabels[i].los || Math.min(s.a[0], s.b[0]) - l > PANIEK.kabel + vl * .1) return; const k = R.kabelLos(i), e = k.P[k.P.length - 1].p; G.snap(.35); G.knetter(.6); S.vonk.spat(e, { x: 0, y: -.3, z: 0 }, 16, 1); R.flits.p.copy(e); R.flits.sterk = .8; });
      // ---- het donker komt met het water mee ----
      R.doof.value = A.p.z + g.langs - 1; for (const b of this.lampen) { if (b.t < 0 && b.l < g.langs + PANIEK.lamp) { b.t = 0; if (b.lamp && l - b.l < 16) { G.snap(.18); S.vonk.spat(b.p, { x: 0, y: -.5, z: 0 }, 8, .7); } } if (b.t >= 0 && b.k > 0) { b.t += dt; this.brand(b, b.t > PANIEK.uit ? 0 : Math.random() < .5 ? .15 : .9); } else if (b.t < 0 && b.lamp && b.l - l < 26) this.brand(b, Math.random() < dt * 5 * erg ? .25 + .3 * Math.random() : Math.min(1, b.k + dt * 5)); /* verderop knipperen ze al */ }
      // ---- steen en ijzer uit het plafond: naast het pad, nooit bij een gat, de lage buis of de kisten ----
      this.steenT -= dt * (PANIEK.steen[0] + (PANIEK.steen[1] - PANIEK.steen[0]) * erg * erg); if (this.steenT <= 0) { this.steenT += .6 + Math.random() * .8; const z = l + 4 + Math.random() * 13 + vl * .3; if (z < A.l - 1 && !vrij(z)) this.valt(z); }
      this.drupT += dt * 14 * erg; while (this.drupT > 1) { this.drupT--; const x = los(3), z = l + 2 + Math.random() * 14; R.spet(_a.set(A.p.x + x, CY + Math.sqrt(BUIS.R ** 2 - x * x) - .4, A.p.z + z), _b.set(los(.4), -1, los(.4)), .5 + Math.random() * .4); }
      // ---- het water langs zijn benen, en de stralen waar hij doorheen rent ----
      const f = h.sleur ? 80 : h.stuw && h.opGrond ? 10 + 34 * h.stuw.k : 0; this.voetT += dt * f; while (this.voetT > 1) { this.voetT--; if (h.sleur) { const k = Math.random() < .5 ? -1 : 1, b = h.sleur.zv; if (Math.random() < .35 + .1 * Math.abs(b)) R.spet(_a.set(P.x + Math.sign(b || k) * .3, P.y - .1, P.z + los(.5)), _b.set(Math.sign(b || k) * (1 + Math.random() * 2) + b, 1.5 + Math.random() * 2.5, vl * .8), .5 + Math.random() * .6); /* de bocht in: water van zijn arm en zij */ else R.spet(_a.set(P.x + los(1.4), P.y - .1, P.z + .7 + Math.random() * .8), _b.set(los(2.4), 1.2 + Math.random() * 2.6, vl + 1 + Math.random() * 4), .5 + Math.random() * .7); } else R.spet(_a.set(P.x + los(.55), vloer(0) + .24, P.z - .5 + Math.random()), _b.set(los(1.2), .6 + Math.random() * 1.6, vl * .7 + 2 + Math.random() * 3), .35 + Math.random() * .4); }
      KNAP.forEach((s, i) => { const q = R.stukken_[i]; if (s.puin || q.t < .1 || Math.abs(P.z - s.p.z) > .45 || (P.x - s.p.x) * s.d.x > s.v * .62) return; if (this.nat === i) return; this.nat = i; for (let k = 0; k < 12; k++) R.spet(_a.set(P.x + los(.25), P.y + .2 + Math.random() * .5, P.z), _b.set(s.d.x * 2 + los(2.4), 1 + Math.random() * 2.4, vl * .5 + los(2)), .5 + Math.random() * .5); });
    }
    this.stukStap(dt, g ? A.p.z + g.langs : -1e6);
  }
  valt(l) {
    const i = this.P.findIndex(q => q.weg); if (i < 0) return; const q = this.P[i], k = Math.random() < .5 ? -1 : 1, x = k * (1.15 + Math.random() * 1.9), ijzer = Math.random() < .3, r = .08 + .20 * Math.random() ** 1.7; q.weg = false; q.r = ijzer ? .07 : r; q.ijzer = ijzer; q.p.set(A.p.x + x, CY + Math.sqrt(BUIS.R ** 2 - x * x) - .4, A.p.z + l); q.v.set(los(.6), -1.5, los(1)); q.s.set(...(ijzer ? [.05, .05, .35 + Math.random() * .4] : [r, r, r])); q.as.set(los(1), los(1), los(1)).normalize(); q.w = 3 + Math.random() * 8; q.ligt = false; this.m.setColorAt(i, this.kl[ijzer ? 3 : Math.floor(Math.random() * 3)]); this.m.instanceColor.needsUpdate = true; this.S.scherf?.wolkje?.(q.p, { x: 0, y: 0, z: 0 }, 1.2, this.stof);
  }
  stukStap(dt, golf) {
    let iets = false; this.P.forEach((q, i) => { if (q.weg) return; iets = true; if (q.p.z < golf - .4 || q.p.z < this.S.p.z - 30) { q.weg = true; this.m.setMatrixAt(i, NUL); return; } if (!q.ligt) { q.v.y -= 20 * dt; q.p.addScaledVector(q.v, dt); q.q.premultiply(_q.setFromAxisAngle(q.as, q.w * dt)); const x = klem(q.p.x - A.p.x, -3.9, 3.9), y = vloer(x) + q.r * .7; if (q.p.y < y) { q.p.y = y; const hard = -q.v.y; if (hard > 3) { this.S.rbeeld.plons(_a.set(q.p.x, Math.max(A.y + .1, y), q.p.z), .12 + q.r); const d = klem(1.1 - q.p.distanceTo(this.S.p) / 18, 0, 1); this.S.geluid.tik((q.ijzer ? .9 : .7) * d, q.ijzer ? 820 + Math.random() * 500 : 190 + Math.random() * 120); } q.v.y = hard > 2 ? hard * .32 : 0; q.v.x = q.v.x * .6 - x * .15; q.v.z *= .6; q.w *= .5; if (hard < 1) q.ligt = true; } } this.m.setMatrixAt(i, _m.compose(q.p, q.q, q.s)); }); if (iets) this.m.instanceMatrix.needsUpdate = true;
  }
}
