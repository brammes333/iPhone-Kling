// De spinnenbuis: een lange kronkelende buis van rots en web, van het gat achterin de webkamer naar beneden, tot in het donker boven de robotspin. Hier staat waar hij loopt (Baan) en hoe hij eruitziet (Glijbuis). Hoe je erdoorheen glijdt staat in glijspel.js.
// De baan is een lijn van L meter. Op elke meter s is er een kant vooruit (d), links (l) en omhoog (o). hoek a = waar je in de ronding zit: 0 = onderin, + = tegen de linkerwand.
import * as T from 'three';
import { v3, glad, klem, TAU } from './rioolbak.js';
import { mix } from './plek.js';
import { Hol, kans, vanaf } from './grot.js';
import { Kleintjes } from './spinklein.js';
import { heel, knip, moe } from './knip.js';
const { rnd, tus, kies } = kans, G = Math.PI / 180, STAP = .5, ROTS = ['#4c475a', '#565064', '#454153', '#605a70'], TOP = ['#373e4e', '#323847', '#3c4454'], WEB = ['#8e9ca2', '#7d8b93', '#a0adb0', '#76848c'], KLEUR = '#c9e8e2';
export const BUIS = { L: 172, r: 2.35 };
// [meter, richting, helling], in graden. 180 = van de webkamer af. Eerst recht naar beneden, dan bochten, een steile val, en een hele ronde om zichzelf heen
const LOOP = [[0, 180, -89], [6, 180, -86], [16, 180, -36], [30, 238, -25], [44, 152, -27], [55, 128, -20], [63, 168, -56], [73, 172, -58], [82, 182, -26], [90, 196, -22], [126, 575, -27], [138, 548, -21], [150, 498, -36], [163, 522, -16], [172, 524, 7]];
// draden over de baan: [meter, soort, kant]. zij = een web tegen een wand (+1 = links), laag = een draad over de bodem: springen, of hoog langs de wand
export const DRADEN = [[25, 'zij', 1], [35, 'zij', -1], [46, 'laag', 0], [55, 'zij', 1], [78, 'zij', -1], [87, 'laag', 0], [97, 'zij', 1], [107, 'zij', -1], [117, 'laag', 0], [129, 'zij', -1], [139, 'zij', 1], [148, 'laag', 0], [156, 'zij', -1]];

export class Baan {
  constructor(x, y, z) { const n = Math.ceil(BUIS.L / STAP); this.n = n; this.P = []; const p = v3(x, y, z); let j = 0; for (let i = 0; i <= n; i++) { const s = i * STAP; while (j < LOOP.length - 2 && s >= LOOP[j + 1][0]) j++; const [a, y0, h0] = LOOP[j], [b, y1, h1] = LOOP[j + 1], u = glad(a, b, s), w = mix(y0, y1, u) * G, h = mix(h0, h1, u) * G; this.P.push({ p: p.clone(), w, h }); p.addScaledVector(v3(Math.sin(w) * Math.cos(h), Math.sin(h), Math.cos(w) * Math.cos(h)), STAP); } }
  // alles op meter s: p = het midden, d = vooruit, l = links, o = omhoog, w = richting, h = helling, k = hoe scherp de bocht is
  op(s, q = {}) { const t = klem(s / STAP, 0, this.n - 1e-4), i = Math.floor(t), u = t - i, A = this.P[i], B = this.P[i + 1] || A, w = q.w = mix(A.w, B.w, u), h = q.h = mix(A.h, B.h, u); q.k = (B.w - A.w) / STAP; q.d = (q.d || v3()).set(Math.sin(w) * Math.cos(h), Math.sin(h), Math.cos(w) * Math.cos(h)); q.l = (q.l || v3()).set(Math.cos(w), 0, -Math.sin(w)); q.o = (q.o || v3()).crossVectors(q.d, q.l); q.p = (q.p || v3()).lerpVectors(A.p, B.p, u); const over = s - klem(s, 0, BUIS.L); if (over) q.p.addScaledVector(q.d, over); return q; }
  // een plek in de ronding: hoek a, r meter van het midden
  plek(q, a, r, uit = v3()) { return uit.copy(q.p).addScaledVector(q.o, -Math.cos(a) * r).addScaledVector(q.l, Math.sin(a) * r); }
}

export class Glijbuis extends Hol {
  constructor(ouder, baan) {
    super(ouder, 47); knip(this.bouw_Glijbuis(...arguments));
  }
  *bouw_Glijbuis(ouder, baan) {
    vanaf(4747); this.baan = baan; const { r: R0, L } = BUIS, n = 14, q = {}, van = 3.4, st = .95, m = Math.round((L - van) / st), wijd = (s, a) => R0 * (1 + .05 * Math.sin(a * 3 + s * .5) + .03 * Math.sin(a * 5 - s * .8) + .07 * Math.max(0, -Math.cos(a)) * Math.sin(s * .33)) * mix(1.22, 1, glad(3, 7, s)); if (moe()) yield; this.wijd = wijd;
    const R = Array.from({ length: m + 1 }, (_, j) => { const s = van + j * st; baan.op(s, q); return Array.from({ length: n }, (_, i) => { const a = i / n * TAU, laag = Math.cos(a) > .25; return baan.plek(q, a, wijd(s, a) + (laag ? 0 : tus(-.10, .22))); }); });
    if (moe()) yield; yield* this.wand_(R, (p, i) => { const c = Math.cos(((i + .5) % n) / n * TAU); return c > .55 ? kies(WEB) : c > .05 ? rnd() < .55 ? kies(WEB) : kies(ROTS) : c > -.5 ? kies(ROTS) : kies(TOP); }, undefined, true, .06);
    /* bij de uitgang een ruwe rand van rots */ if (moe()) yield; baan.op(L - .1, q); for (let i = 0; i < 26; i++) { if (moe()) yield; const a = rnd() * TAU; this.steen(baan.plek(q, a, R0 + tus(.1, .7)).addScaledVector(q.d, tus(-.5, .2)), tus(.2, .6)); }
    if (moe()) yield; yield* this.rommel_(); yield* this.draden_(); /* een kraag tot achter de rand van het gat: anders zie je van boven langs de buis heen */ { baan.op(van - .75, q); const kraag = Array.from({ length: n }, (_, i) => baan.plek(q, i / n * TAU, wijd(van, i / n * TAU) + .32)); yield* this.wand_([kraag, R[0]], () => kies(ROTS), undefined, true, 0); } yield* this.klaar_({ draad: .40, vlies: .55, kleur: KLEUR }); yield* this.hindernis_(); this.K = new Kleintjes(this.w, () => 0, 7, '#ff5a3a'); if (moe()) yield; this.R = this.K.r; for (let i = 0; i < 7; i++) { if (moe()) yield; this.R.push({ p: v3(), v: v3(), yaw: 0, t: 1, f: rnd() * TAU, m: tus(.62, .95), s: 1, op: true, Q: new T.Quaternion(), f2: rnd() * 6, g: 1, ds: [2.6, 4.4, 6.4, 3.4, 8.2, 5.4, -1.4][i], a: [1.5, -1.7, 2.6, -2.4, 1.2, -1.1, 2.0][i], snel: tus(.8, 1.3) }); }
  }
  // stukken van de alien-ring door de rots, cocons, stenen en scheuren waar groen licht uit komt
  rommel(...a) { return heel(this.rommel_(...a)); }
  *rommel_() {
    const { baan } = this, q = {}, R = BUIS.r; for (const [s, a0, a1] of [[19, .1, 2.6], [41, .7, 3.2], [60, -.1, 2.2], [76, .3, 2.9], [101, .9, 3.3], [113, -.1, 2.4], [133, .4, 2.8], [153, .1, 3.0]]) { if (moe()) yield; baan.op(s, q); this.ringstuk(new T.Matrix4().makeBasis(q.l, q.o, q.d).setPosition(q.p), R + .20, a0, a1, 11); }
    if (moe()) yield; for (let i = 0; i < 26; i++) { if (moe()) yield; const s = mix(20, 166, (i + rnd()) / 26), a = Math.PI + tus(-1.1, 1.1), h = tus(.5, 1.25), r = h * .25; baan.op(s, q); if (i % 3 === 1) { /* een mens, languit tegen de wand geplakt */ const c = baan.plek(q, a, R - .16), n = q.p.clone().sub(c).normalize(), y = q.d.clone().multiplyScalar(i % 2 ? 1 : -1), x = v3().crossVectors(y, n).normalize(); this.mens(new T.Matrix4().makeBasis(x, y, v3().crossVectors(x, y)).setPosition(c.addScaledVector(y, -.9)), { zaad: 700 + i, soort: i % 2 ? 'web' : 'strak', nek: .3 }); continue; } this.cocon(baan.plek(q, a, R - h * .42), h, r, tus(-.3, .3)); }
    if (moe()) yield; for (let i = 0; i < 90; i++) { if (moe()) yield; const s = tus(8, 168), a = Math.PI + tus(-2.0, 2.0); baan.op(s, q); this.steen(baan.plek(q, a, R + tus(-.05, .15)), tus(.10, .34), kies([...ROTS, ...TOP])); }
    if (moe()) yield; for (let i = 0; i < 34; i++) { if (moe()) yield; const s = mix(12, 169, (i + rnd()) / 34), a = (i % 2 ? 1 : -1) * tus(1.15, 2.7), l = tus(.5, 1.5); baan.op(s, q); const A = baan.plek(q, a, R - .02), n = q.p.clone().sub(A).normalize(), k = q.d.clone(), z = v3().crossVectors(n, k); const p = (u, v) => A.clone().addScaledVector(k, u * l).addScaledVector(z, v).addScaledVector(n, .05); this.B.fel.vlak(p(-.5, 0), p(0, -.045), p(.5, .02), p(.05, .05), i % 3 ? '#2fc9b2' : '#59f7dc', q.p, null, 0); }
  }
  // het web: lange draden met de baan mee (daaraan zie je hoe hard het gaat), draden dwars rond, en slierten boven je hoofd
  *draden_() {
    const { baan, wijd } = this, q = {}, R = BUIS.r, op = (s, a, in_) => baan.plek(baan.op(s, q), a, wijd(s, a) - in_);
    if (moe()) yield; for (let i = 0; i < 190; i++) { if (moe()) yield; const a = tus(-1.45, 1.45), s0 = tus(5, 160), l = tus(6, 16), f = rnd() * 6; let o = null; for (let s = s0; s < Math.min(BUIS.L, s0 + l); s += 1.0) { if (moe()) yield; const p = op(s, a + .10 * Math.sin(s * .5 + f), .05); if (o) this.draad.push(o, p); o = p; } }
    if (moe()) yield; for (let i = 0; i < 150; i++) { if (moe()) yield; const s0 = 5 + (i + rnd()) / 150 * 164, a0 = tus(-1.7, -.6), a1 = tus(.6, 1.7), d = tus(-1.4, 1.4); let o = null; for (let j = 0; j <= 9; j++) { if (moe()) yield; const u = j / 9, p = op(s0 + d * u + .5 * Math.sin(u * 3), mix(a0, a1, u), .05); if (o) this.draad.push(o, p); o = p; } }
    if (moe()) yield; for (let i = 0; i < 120; i++) { if (moe()) yield; const s = tus(12, 168), a = Math.PI + tus(-1.3, 1.3), b = Math.PI + tus(-1.5, 1.5); this.lijnDraad(op(s, a, 0), op(s + tus(-1.5, 1.5), b, 0), tus(.05, .5)); }
    /* slappe vellen in de hoeken, waar de wand in het plafond overgaat */ if (moe()) yield; for (let i = 0; i < 60; i++) { if (moe()) yield; const s = tus(10, 166), k = i % 2 ? 1 : -1, l = tus(1.4, 3), A = op(s, k * tus(1.2, 1.5), 0), B = op(s + l, k * tus(1.2, 1.5), 0), C = op(s + l * .8, k * tus(2.1, 2.5), 0), D = op(s + l * .2, k * tus(2.1, 2.5), 0); this.vel(A, B, C, .17, .17, .03); this.vel(A, C, D, .17, .03, .03); for (let j = 0; j <= 5; j++) { if (moe()) yield; this.lijnDraad(A.clone().lerp(B, j / 5), D.clone().lerp(C, j / 5), .05); } }
  }
  // de draden waar je langs of overheen moet: een vorm, en van elk een stukje van de rij. Geraakt = hij springt los en krimpt naar de wand
  *hindernis_() {
    const { baan } = this, q = {}, p = [], A = [], R = BUIS.r; this.H = DRADEN.map(([s, soort, kant]) => { const van = p.length / 3; baan.op(s, q); const lijn = (a, b, zak = .05, dik = .02) => { for (let k = 0; k < 3; k++) { let o = null; for (let j = 0; j <= 6; j++) { const u = j / 6, m = a.clone().lerp(b, u).addScaledVector(q.o, -zak * 4 * u * (1 - u)).add(v3(Math.sin(k * 2.1 + u * 9) * dik, Math.cos(k * 2.1 + u * 9) * dik, 0)); if (o) { for (const [w, uu] of [[o, (j - 1) / 6], [m, u]]) { p.push(w.x, w.y, w.z); const e = uu < .5 ? a : b; A.push(e.x, e.y, e.z); } } o = m; } } }, op = (a, r = R, ds = 0) => baan.plek(q, a, r).addScaledVector(q.d, ds);
      if (soort === 'zij') { const P = [[.22, R], [.62, R], [1.05, R], [1.5, R], [1.95, R], [2.35, R]].map(([a, r]) => op(kant * a, r)), M = op(kant * .95, 1.35); for (const e of P) lijn(e, M, .03); for (let r = 1; r < 5; r++) for (let j = 0; j < P.length - 1; j++) lijn(M.clone().lerp(P[j], r / 5), M.clone().lerp(P[j + 1], r / 5), .03, .008); lijn(P[0], P[5], -.02); }
      else for (const [a, r, ds, zak] of [[1.0, R, 0, .05], [.92, R, .16, .08], [1.12, R, -.12, .02], [1.05, R, .3, .12]]) lijn(op(-a, r, ds), op(a, r, -ds), zak);
      return { s, soort, kant, van, tot: p.length / 3, los: -1 }; });
    if (moe()) yield; const g = new T.BufferGeometry(); this.hB = new Float32Array(p); this.hA = new Float32Array(A); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); if (moe()) yield; this.hM = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#eafffa', transparent: true, opacity: .9, depthWrite: false })); if (moe()) yield; this.hM.frustumCulled = false; this.hM.renderOrder = 4; this.w.add(this.hM);
  }
  heel() { this.hM.geometry.attributes.position.array.set(this.hB); this.hM.geometry.attributes.position.needsUpdate = true; for (const h of this.H) h.los = -1; }
  // s = waar de held is: daar rennen de kleintjes mee, langs de wanden en over het plafond
  stap(dt, s = 0) {
    super.stap(dt); const a = this.hM.geometry.attributes.position; for (const h of this.H) { if (h.los < 0 || h.los > 1) continue; h.los += dt * 2.4; const e = 1 - Math.exp(-7 * h.los), tr = .12 * Math.exp(-4 * h.los) * Math.sin(h.los * 40); for (let i = h.van; i < h.tot; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k; a.array[j] = mix(this.hB[j], this.hA[j], e * .94) + (k === 1 ? tr : 0); } a.needsUpdate = true; }
    const { baan, wijd } = this, q = this._q ??= {}, X = this._x ??= v3(), Y = this._y ??= v3(), M = this._m ??= new T.Matrix4(); this.R.forEach((r, i) => { const S = Math.min(BUIS.L - .4, Math.max(3.5, s + r.ds + 1.1 * Math.sin(this.t * r.snel + r.f))), A = r.a + .35 * Math.sin(this.t * 1.3 * r.snel + r.f * 2); r.m = r.m0 ??= r.m; if (s < 1) r.m = .001; baan.op(S, q); baan.plek(q, A, wijd(S, A) - .20 * r.m, r.p); Y.copy(q.p).sub(r.p).normalize(); X.crossVectors(Y, q.d).normalize(); M.makeBasis(X, Y, q.d); r.Q.setFromRotationMatrix(M); r.f2 += dt * (15 + 3 * Math.sin(r.f)); r.g = 1; }); this.K.teken();
  }
}
