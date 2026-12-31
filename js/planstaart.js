// De luxaflex voor het raam van de klas, en de staart van Vinnie. "Vinnie, do the blinds": hij blijft zitten, zijn staart kruipt over de vloer naar het raam, pakt het koordje en trekt. De lamellen vallen scheef naar beneden, en een paar zijn er al jaren krom.
// De staart zit niet in zijn model uit Blender: hij komt onder zijn jas vandaan, tussen de zitting en de leuning door, en ligt anders opgerold om zijn stoel. Alles in maten van de plek (plankamer.js).
import * as T from 'three';
import { Bak, v3, glad, klem, TAU } from './rioolbak.js';
import { mix, toeval } from './plek.js';
import { knip } from './knip.js';
import { DIKTE, StaartVel } from './slangstaart.js';
const PI = Math.PI, deel = (k, dt) => 1 - Math.exp(-k * dt), RUG = [0, 1, 0];
// ---- de luxaflex. x = hoe ver voor de muur, z0 tot z1 = van links naar rechts, boven en onder = waar hij hangt als hij dicht is ----
export const LUX = { x: -4.15, z0: -1.84, z1: .80, boven: 2.88, onder: 1.00, n: 27, koord: v3(-4.03, 1.00, .92), trek: .46 };
const STAP = (LUX.boven - LUX.onder) / LUX.n, STAPEL = .0105, KROM = { 4: .5, 11: -.62, 12: .38, 19: .7, 22: -.35 }, WEG = 15;
export class Luxaflex {
  constructor(w) {
    const l = LUX.z1 - LUX.z0, g = new T.BoxGeometry(.058, .0035, l), n = LUX.n, m = this.m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, metalness: 0 }), n + 3), R = toeval(606), kl = new T.Color(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; w.add(m);
    for (let i = 0; i < n + 3; i++) m.setColorAt(i, i >= n ? kl.set('#4a4236') : kl.set(R.rnd() < .5 ? '#a89a76' : '#9c8e6b').multiplyScalar(R.tus(.82, 1.05))); this.los = Array.from({ length: n }, (_, i) => ({ d: R.tus(-.10, .10), y: R.tus(-.006, .006), k: KROM[i] || 0 }));
    /* het koordje met een houten knop, en de bak waar hij in hangt */ const b = new Bak(), h = LUX.boven - LUX.koord.y; /* dik en licht genoeg om te zien, gedraaid, met een rood houten handvat (de eigenaar zag geen touwtje, 31 december 2026) */ for (let i = 0, s = .075; i * s < h; i++) b.staaf(v3(0, -i * s, 0), v3(0, -Math.min(h, (i + 1) * s), 0), i % 2 ? .0125 : .0140, i % 2 ? '#c9b98c' : '#f2e8cc', 6); b.bol?.(v3(0, -h + .01, 0), .024, '#f2e8cc'); b.staaf(v3(0, -h, 0), v3(0, -h - .045, 0), .020, '#e8b04a', 7); b.staaf(v3(0, -h - .040, 0), v3(0, -h - .145, 0), .034, '#c23a28', 7); b.staaf(v3(0, -h - .140, 0), v3(0, -h - .170, 0), .024, '#8f2a1e', 7); const k = this.koord = b.mesh(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 })); /* Bak.mesh zet hem vast: zonder dit bleef hij in het midden onder de vloer liggen */ k.matrixAutoUpdate = true; k.position.set(LUX.koord.x, LUX.boven, LUX.koord.z); k.castShadow = true; k.frustumCulled = false; w.add(k); /* het bovenste stuk blijft hangen: anders zakt het losse eind uit de bak als hij trekt */ { const c = new Bak(), s = .075; for (let i = 0; i < 8; i++) c.staaf(v3(LUX.koord.x, LUX.boven + .02 - i * s, LUX.koord.z), v3(LUX.koord.x, LUX.boven + .02 - (i + 1) * s, LUX.koord.z), .0148, i % 2 ? '#c9b98c' : '#f2e8cc', 6); const v = c.mesh(k.material); w.add(v); }
    this.u = [0, 0]; this.v = [0, 0]; this.dicht = 0; this.doel = 0; this.trek = 0; this.trilT = 9; this.zet();
  }
  // hoeveel van het raam er dicht is, 0 tot 1
  get k() { return klem((this.u[0] + this.u[1]) / 2, 0, 1) * (.55 + .45 * this.dicht); }
  // doel 1 = dicht (hij valt), 0 = open (hij schiet omhoog)
  naar(doel, meteen = false) { this.doel = doel; this.trilT = 0; if (meteen) { this.u = [doel, doel * .985]; this.v = [0, 0]; this.dicht = doel; this.trilT = 9; this.zet(); } }
  // losgelaten: het touwtje schiet omhoog en slingert na
  slinger() { this.slT = 0; }
  stap(dt) {
    if (this.slT !== undefined) { const t = this.slT += dt, a = t < 3.2 ? Math.exp(-1.3 * t) : 0; this.koord.rotation.set(.085 * a * Math.sin(5.6 * t), 0, .035 * a * Math.sin(6.3 * t)); if (!a) this.slT = undefined; }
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

// ---- de staart, zolang hij op zijn stoel zit. Staat of loopt hij, dan heeft hij die uit slangstaart.js, met hetzelfde vel ----
const N = 46, LANG = 4.7, SEG = LANG / (N - 1), VOLG = 30;
export class Staart {
  // stoel = BANK.vinnie
  constructor(w, stoel) {
    const s = Math.sin(stoel.yaw), c = Math.cos(stoel.yaw), W = (x, y, z) => v3(stoel.x + x * c + z * s, y, stoel.z - x * s + z * c);
    /* opgerold: door het gat onder de leuning, naar de grond, en dan anderhalve keer om de stoel */ const rol = [W(0, .545, -.10), W(0, .55, -.27), W(.03, .42, -.41), W(.10, .20, -.47), W(.22, .075, -.45)]; for (let a = .45; a < 9.6; a += .16) { const u = (a - .45) / 9.15, r = 1 + .20 * u; rol.push(W(Math.sin(a) * .50 * r, .072 - .035 * u + .055 * glad(.55, .8, u), -.02 - Math.cos(a) * .40 * r)); } rol.push(W(-.62, .16, .10), W(-.66, .26, .16));
    /* uitgestrekt: over de vloer naar het raam, langs de muur omhoog, en twee slagen om het koordje */ const K = LUX.koord, heen = [W(0, .545, -.10), W(0, .55, -.27), W(-.02, .40, -.42), v3(-1.86, .16, 2.42), v3(-2.25, .055, 2.44), v3(-2.75, .05, 2.05), v3(-3.15, .05, 1.62), v3(-3.62, .06, 1.50), v3(-3.92, .16, 1.24), v3(-4.00, .50, 1.03), v3(-4.00, .85, .98)]; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU * 2.1 + .6; heen.push(v3(K.x + Math.cos(a) * .036, K.y + .02 + i * .016, K.z + Math.sin(a) * .036)); }
    const deelOp = L => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + L[i].distanceTo(L[i - 1])); const t = D.at(-1); return Array.from({ length: N }, (_, i) => { const d = Math.min(t - 1e-4, i / (N - 1) * t); let j = 1; while (D[j] < d) j++; return L[j - 1].clone().lerp(L[j], (d - D[j - 1]) / (D[j] - D[j - 1] || 1)); }); }; this.A = deelOp(rol); this.Z = deelOp(heen); this.P = this.A.map(p => p.clone()); this.wil = 0; this.k = 0; this.trek = 0; this.t = 0; this.stilT = 0;
    knip(this.bouw_(w));
  }
  *bouw_(w) { const vel = this.vel = new StaartVel(w, N, i => DIKTE(i / (N - 1), i, N)); yield* vel.bouw_(); this.m = vel.m; this.dik = vel.dik; this.leg(); this.m.visible = false; }
  zie(aan) { if (aan && !this.m.visible) { this.wil = this.k = this.trek = 0; this.stilT = 0; this.P.forEach((p, i) => p.copy(this.A[i])); this.leg(); } this.m.visible = aan; }
  // wil = 1: naar het koordje. trek = hoe hard hij eraan trekt
  stap(dt) {
    if (!this.m.visible || dt <= 0) return; this.t += dt; const v = this.wil ? .62 : .80; this.k = klem(this.k + Math.sign(this.wil - this.k) * Math.min(Math.abs(this.wil - this.k), v * dt), 0, 1); const { k, P, A, Z, t } = this, onder = Math.sin(PI * k); if (k <= 0) { /* opgerold: alleen zijn puntje tikt af en toe op de grond */ if ((this.stilT += dt) > 1.2 && Math.sin(t * .8) < .5) return; } else this.stilT = 0;
    /* het puntje gaat voorop, de rest glijdt erachteraan */ for (let i = 0; i < N; i++) { const s = i / (N - 1), e = this.wil ? glad(0, 1, klem(k * 1.55 - .55 * (1 - s), 0, 1)) : glad(0, 1, klem(k * 1.35 - .35 * s, 0, 1)), a = A[i], z = Z[i], p = P[i]; p.set(mix(a.x, z.x, e), mix(a.y, z.y, e), mix(a.z, z.z, e)); if (i > 4) { const w = onder * .11 * Math.sin(s * 17 - t * 7.5) * glad(.08, .3, s) * (1 - .8 * glad(.9, 1, s) * k); p.x += w * .6; p.z += w; } if (k > .5) p.y -= LUX.trek * this.trek * glad(.70, .84, s) * (k > .97 ? 1 : 0); if (k <= 0 && s > .88) p.y += .055 * glad(.88, 1, s) * Math.max(0, Math.sin(t * 6.3)) * glad(.5, .7, Math.sin(t * .8)); }
    const glads = glad(.22, .42, k) * (1 - glad(.88, .98, k)); if (glads > 0) this.strijk(dt); else this.B = null;
    /* hij rekt niet: elk stukje houdt zijn lengte. Van het puntje terug (dat zit om het koordje) en dan vanaf zijn rug */ const d = this.d_ ??= v3(), rechts = (a, b, l) => { d.copy(P[b]).sub(P[a]); const q = d.length() || 1e-4; P[b].copy(P[a]).addScaledVector(d, l / q); }; for (let r = 0; r < 2; r++) { if (k > .9) for (let i = N - 14; i > 2; i--) rechts(i, i - 1, SEG); P[0].copy(A[0]); P[1].copy(A[0]).addScaledVector(d.copy(A[1]).sub(A[0]).normalize(), SEG); for (let i = 2; i < (k > .9 ? N - 14 : N); i++) rechts(i - 1, i, SEG); } for (let i = 3; i < N; i++) P[i].y = Math.max(P[i].y, this.dik[i] + .004); if (glads > 0) P.forEach((p, i) => p.lerp(this.B[i], glads)); this.leg();
  }
  // onderweg van opgerold naar uitgestrekt past hij niet precies op de lijn, en vouwde hij dubbel. Hier wordt dat een ruime bocht: glad gestreken, en dan weer op lengte
  strijk(dt) {
    const { P } = this, vers = !this.B, B = this.B ??= P.map(p => p.clone()), g = 1 - Math.exp(-VOLG * dt); if (!vers) for (let i = 2; i < N; i++) B[i].lerp(P[i], g); B[0].copy(P[0]); B[1].copy(P[1]); for (let r = 0; r < 2; r++) for (let i = 2; i < N - 1; i++) { const a = B[i - 1], b = B[i], c = B[i + 1]; b.set((a.x + 2 * b.x + c.x) / 4, (a.y + 2 * b.y + c.y) / 4, (a.z + 2 * b.z + c.z) / 4); }
    const trek = (a, b, d, los, min) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z) || 1e-6; if (min && l >= d) return; const q = (d - l) / l * (los ? .5 : 1); b.x += x * q; b.y += y * q; b.z += z * q; if (los) { a.x -= x * q; a.y -= y * q; a.z -= z * q; } };
    for (let r = 0; r < 12; r++) { for (let i = 2; i < N; i++) { trek(B[i - 1], B[i], SEG, i > 2, 0); if (i > 3) trek(B[i - 2], B[i], SEG * 1.80, i > 4, 1); if (i > 5) trek(B[i - 4], B[i], SEG * 2.9, i > 6, 1); } for (let i = 3; i < N; i++) B[i].y = Math.max(B[i].y, this.dik[i] + .004); }
  }
  leg() { this.vel.leg(this.pi ??= i => this.P[i], RUG); }
}
