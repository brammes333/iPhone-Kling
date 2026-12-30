// De luxaflex voor het raam van de klas, en de staart van Vinnie. "Vinnie, do the blinds": hij blijft zitten, zijn staart kruipt over de vloer naar het raam, pakt het koordje en trekt. De lamellen vallen scheef naar beneden, en een paar zijn er al jaren krom.
// De staart zit niet in zijn model uit Blender: hij komt onder zijn jas vandaan, tussen de zitting en de leuning door, en ligt anders opgerold om zijn stoel. Alles in maten van de plek (plankamer.js).
import * as T from 'three';
import { Bak, v3, glad, klem, TAU } from './rioolbak.js';
import { mix, toeval } from './plek.js';
const PI = Math.PI, deel = (k, dt) => 1 - Math.exp(-k * dt);
// ---- de luxaflex. x = hoe ver voor de muur, z0 tot z1 = van links naar rechts, boven en onder = waar hij hangt als hij dicht is ----
export const LUX = { x: -4.15, z0: -1.84, z1: .80, boven: 2.88, onder: 1.00, n: 27, koord: v3(-4.06, 1.20, .92), trek: .44 };
const STAP = (LUX.boven - LUX.onder) / LUX.n, STAPEL = .0105, KROM = { 4: .5, 11: -.62, 12: .38, 19: .7, 22: -.35 }, WEG = 15;
export class Luxaflex {
  constructor(w) {
    const l = LUX.z1 - LUX.z0, g = new T.BoxGeometry(.058, .0035, l), n = LUX.n, m = this.m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, metalness: 0 }), n + 3), R = toeval(606), kl = new T.Color(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; w.add(m);
    for (let i = 0; i < n + 3; i++) m.setColorAt(i, i >= n ? kl.set('#4a4236') : kl.set(R.rnd() < .5 ? '#a89a76' : '#9c8e6b').multiplyScalar(R.tus(.82, 1.05))); this.los = Array.from({ length: n }, (_, i) => ({ d: R.tus(-.10, .10), y: R.tus(-.006, .006), k: KROM[i] || 0 }));
    /* het koordje met een houten knop, en de bak waar hij in hangt */ const b = new Bak(), h = LUX.boven - LUX.koord.y; b.staaf(v3(0, 0, 0), v3(0, -h, 0), .006, '#b5a67e', 4); b.staaf(v3(.012, 0, .02), v3(0, -h, 0), .005, '#a39570', 4); b.doos(v3(0, -h - .03, 0), [.030, .070, .030], .4, '#6a4c34'); const k = this.koord = b.mesh(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 })); k.position.set(LUX.koord.x, LUX.boven, LUX.koord.z); k.castShadow = true; k.frustumCulled = false; w.add(k);
    this.u = [0, 0]; this.v = [0, 0]; this.dicht = 0; this.doel = 0; this.trek = 0; this.trilT = 9; this.zet();
  }
  // hoeveel van het raam er dicht is, 0 tot 1
  get k() { return klem((this.u[0] + this.u[1]) / 2, 0, 1) * (.55 + .45 * this.dicht); }
  // doel 1 = dicht (hij valt), 0 = open (hij schiet omhoog)
  naar(doel, meteen = false) { this.doel = doel; this.trilT = 0; if (meteen) { this.u = [doel, doel * .985]; this.v = [0, 0]; this.dicht = doel; this.trilT = 9; this.zet(); } }
  stap(dt) {
    if (this.trilT > 3) return false; this.trilT += dt; const { u, v, doel } = this;
    /* de kant bij het koordje valt eerst, de andere hangt erachteraan en komt nooit helemaal beneden */ for (const i of [0, 1]) { const D = doel ? (i ? 1 : .955) : 0; if (doel) { if (i === 0 && u[1] < .22) continue; v[i] += 9.5 * dt; } else v[i] -= (i ? 26 : 21) * dt; u[i] += v[i] * dt; if (doel ? u[i] > D : u[i] < D) { u[i] = D; v[i] *= -.24; if (Math.abs(v[i]) < .12) v[i] = 0; } }
    this.dicht += ((doel && u[0] > .9 ? 1 : 0) - this.dicht) * deel(doel ? 7 : 16, dt); this.zet(); return true;
  }
  zet() {
    const { m, u, los } = this, n = LUX.n, M = this.mm ??= new T.Matrix4(), E = this.me ??= new T.Euler(), Q = this.mq ??= new T.Quaternion(), P = this.mp ??= v3(), Z = this.ms ??= v3(1, 1, 1), l = LUX.z1 - LUX.z0, zm = (LUX.z0 + LUX.z1) / 2, tril = this.trilT < 1.6 ? Math.exp(-3 * this.trilT) : 0, laag = i => mix(LUX.boven - n * STAPEL, LUX.onder, u[i]);
    for (let i = 0; i < n; i++) { const y = [0, 1].map(e => Math.max(LUX.boven - (i + 1) * STAP, laag(e) + (n - 1 - i) * STAPEL)), L = los[i], open = klem(u[1] * 2, 0, 1); P.set(LUX.x + .004 * Math.sin(i * 2.1) * open, (y[0] + y[1]) / 2 + L.y * open, zm); E.set(-Math.atan2(y[1] - y[0], l) + L.k * .035 * open, 0, -(1.12 * this.dicht + (L.d + L.k * .6) * open) + .30 * tril * Math.sin(this.trilT * 46 + i * .9), 'XYZ'); Z.set(1, 1, 1); if (i === WEG) Z.set(open > .1 ? .001 : 1, 1, open > .1 ? .001 : 1); m.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), Z)); }
    /* de zware lat onderaan, en twee touwtjes */ const y0 = laag(0), y1 = laag(1); P.set(LUX.x, (y0 + y1) / 2 - .012, zm); E.set(-Math.atan2(y1 - y0, l), 0, 0); Z.set(.7, 7, 1.004); m.setMatrixAt(n, M.compose(P, Q.setFromEuler(E), Z)); for (const e of [0, 1]) { const z = mix(LUX.z0, LUX.z1, e ? .84 : .16), y = mix(y0, y1, e ? .84 : .16), h = LUX.boven - y; P.set(LUX.x + .031, LUX.boven - h / 2, z); E.set(0, 0, 0); Z.set(.07, h / .0035, .006 / l); m.setMatrixAt(n + 1 + e, M.compose(P, Q.setFromEuler(E), Z)); }
    m.instanceMatrix.needsUpdate = true;
  }
  // hoe ver het koordje naar beneden is getrokken (0 tot 1)
  trekZet(k) { if (k === this.trek) return; this.trek = k; this.koord.position.y = LUX.boven - LUX.trek * k; }
}

// ---- de staart ----
const N = 46, RAND = 7, LANG = 4.7, SEG = LANG / (N - 1);
export class Staart {
  // stoel = BANK.vinnie
  constructor(w, stoel) {
    const s = Math.sin(stoel.yaw), c = Math.cos(stoel.yaw), W = (x, y, z) => v3(stoel.x + x * c + z * s, y, stoel.z - x * s + z * c), dik = i => { const u = i / (N - 1); return mix(.112, .021, u ** 1.1) * (i === N - 1 ? .35 : 1); }; this.dik = Array.from({ length: N }, (_, i) => dik(i));
    /* opgerold: door het gat onder de leuning, naar de grond, en dan anderhalve keer om de stoel */ const rol = [W(0, .545, -.10), W(0, .55, -.27), W(.03, .42, -.41), W(.10, .20, -.47), W(.22, .075, -.45)]; for (let a = .45; a < 9.6; a += .16) { const u = (a - .45) / 9.15, r = 1 + .20 * u; rol.push(W(Math.sin(a) * .50 * r, .072 - .035 * u + .055 * glad(.55, .8, u), -.02 - Math.cos(a) * .40 * r)); } rol.push(W(-.62, .16, .10), W(-.66, .26, .16));
    /* uitgestrekt: over de vloer naar het raam, langs de muur omhoog, en twee slagen om het koordje */ const K = LUX.koord, heen = [W(0, .545, -.10), W(0, .55, -.27), W(-.02, .40, -.42), v3(-1.86, .16, 2.42), v3(-2.25, .055, 2.44), v3(-2.75, .05, 2.05), v3(-3.15, .05, 1.62), v3(-3.62, .06, 1.50), v3(-3.92, .16, 1.24), v3(-4.00, .50, 1.03), v3(-4.00, .85, .98)]; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU * 2.1 + .6; heen.push(v3(K.x + Math.cos(a) * .030, K.y - .20 + i * .016, K.z + Math.sin(a) * .030)); }
    const deelOp = L => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + L[i].distanceTo(L[i - 1])); const t = D.at(-1); return Array.from({ length: N }, (_, i) => { const d = Math.min(t - 1e-4, i / (N - 1) * t); let j = 1; while (D[j] < d) j++; return L[j - 1].clone().lerp(L[j], (d - D[j - 1]) / (D[j] - D[j - 1] || 1)); }); }; this.A = deelOp(rol); this.Z = deelOp(heen); this.P = this.A.map(p => p.clone()); this.wil = 0; this.k = 0; this.trek = 0; this.t = 0; this.stilT = 0;
    const V = N * RAND, g = this.g = new T.BufferGeometry(), kl = new Float32Array(V * 3), ix = [], C = new T.Color(); for (let i = 0; i < N; i++) for (let j = 0; j < RAND; j++) { const onder = j === 3 || j === 4, band = i % 5 < 2; C.set(onder ? '#d6c795' : band ? '#39433a' : '#8b9478').multiplyScalar(.92 + .08 * Math.sin(i * 7 + j * 3)); kl.set([C.r, C.g, C.b], (i * RAND + j) * 3); if (i < N - 1) { const a = i * RAND + j, b = i * RAND + (j + 1) % RAND; ix.push(a, b, a + RAND, b, b + RAND, a + RAND); } }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(V * 3), 3).setUsage(T.StreamDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(V * 3).fill(.577), 3)); g.setAttribute('color', new T.BufferAttribute(kl, 3)); g.setIndex(ix); const m = this.m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85, metalness: 0, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; w.add(m); this.leg(); m.visible = false;
  }
  zie(aan) { if (aan && !this.m.visible) { this.wil = this.k = this.trek = 0; this.stilT = 0; this.P.forEach((p, i) => p.copy(this.A[i])); this.leg(); } this.m.visible = aan; }
  // wil = 1: naar het koordje. trek = hoe hard hij eraan trekt
  stap(dt) {
    if (!this.m.visible || dt <= 0) return; this.t += dt; const v = this.wil ? .62 : .80; this.k = klem(this.k + Math.sign(this.wil - this.k) * Math.min(Math.abs(this.wil - this.k), v * dt), 0, 1); const { k, P, A, Z, t } = this, onder = Math.sin(PI * k); if (k <= 0) { /* opgerold: alleen zijn puntje tikt af en toe op de grond */ if ((this.stilT += dt) > 1.2 && Math.sin(t * .8) < .5) return; } else this.stilT = 0;
    /* het puntje gaat voorop, de rest glijdt erachteraan */ for (let i = 0; i < N; i++) { const s = i / (N - 1), e = this.wil ? glad(0, 1, klem(k * 1.55 - .55 * (1 - s), 0, 1)) : glad(0, 1, klem(k * 1.35 - .35 * s, 0, 1)), a = A[i], z = Z[i], p = P[i]; p.set(mix(a.x, z.x, e), mix(a.y, z.y, e), mix(a.z, z.z, e)); if (i > 4) { const w = onder * .11 * Math.sin(s * 17 - t * 7.5) * glad(.08, .3, s) * (1 - .8 * glad(.9, 1, s) * k); p.x += w * .6; p.z += w; } if (k > .5) p.y -= LUX.trek * this.trek * glad(.70, .84, s) * (k > .97 ? 1 : 0); if (k <= 0 && s > .88) p.y += .055 * glad(.88, 1, s) * Math.max(0, Math.sin(t * 6.3)) * glad(.5, .7, Math.sin(t * .8)); }
    /* hij rekt niet: elk stukje houdt zijn lengte. Van het puntje terug (dat zit om het koordje) en dan vanaf zijn rug */ const d = this.d_ ??= v3(), rechts = (a, b, l) => { d.copy(P[b]).sub(P[a]); const q = d.length() || 1e-4; P[b].copy(P[a]).addScaledVector(d, l / q); }; for (let r = 0; r < 2; r++) { if (k > .9) for (let i = N - 14; i > 2; i--) rechts(i, i - 1, SEG); P[0].copy(A[0]); P[1].copy(A[0]).addScaledVector(d.copy(A[1]).sub(A[0]).normalize(), SEG); for (let i = 2; i < (k > .9 ? N - 14 : N); i++) rechts(i - 1, i, SEG); } for (let i = 3; i < N; i++) P[i].y = Math.max(P[i].y, this.dik[i] + .004); this.leg();
  }
  leg() { const { P, g, dik } = this, a = g.attributes.position, T_ = this.t_ ??= v3(), n = this.n_ ??= v3(), b = this.b_ ??= v3(); n.set(0, 1, 0); for (let i = 0; i < N; i++) { T_.copy(P[Math.min(N - 1, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); if (i === 0) n.set(1, 0, 0); n.addScaledVector(T_, -n.dot(T_)); if (n.lengthSq() < 1e-6) n.set(T_.y, T_.z, T_.x).addScaledVector(T_, -T_.y * T_.x); n.normalize(); /* zijn buik blijft een beetje onder */ if (Math.abs(T_.y) < .7) { b.set(0, 1, 0).addScaledVector(T_, -T_.y).normalize(); n.lerp(b, .35).normalize(); } b.crossVectors(T_, n); const r = dik[i]; for (let j = 0; j < RAND; j++) { const h = j / RAND * TAU, c = Math.cos(h) * r, s = Math.sin(h) * r; a.setXYZ(i * RAND + j, P[i].x + n.x * c + b.x * s, P[i].y + n.y * c + b.y * s, P[i].z + n.z * c + b.z * s); } } a.needsUpdate = true; }
}
