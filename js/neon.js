// Buitenaardse bedrading in het riool: gloeiende kabels en kastjes die over het oude steen zijn gegroeid. Hoort bij rioolbeeld.js. De pulsen lopen mee met de stroming, naar de krokodil toe.
import * as T from 'three';
import { BUIS, KAMERS, BUIZEN, HAL, WATER } from './rioolkaart.js';
import { loterij } from './knip.js';
let z_ = 77; loterij(() => z_, n => { z_ = n; }); const rn = () => (z_ = z_ * 16807 % 2147483647) / 2147483647, tus = (a, b) => a + (b - a) * rn(), kies = L => L[Math.floor(rn() * L.length)], TAU = Math.PI * 2, G = Math.PI / 180;
const KL = { cy: new T.Color('#2ff3e0'), vi: new T.Color('#9a5cff'), gr: new T.Color('#8dff4a') }, DK = ['#1b2630', '#232c3c', '#15202a', '#2b2740'].map(k => new T.Color(k));
// een bak met punten en vlakken: glim = gloeiend (kleur, langs, soort), anders donker
class Vat {
  constructor(glim) { this.glim = glim; this.p = []; this.n = []; this.k = []; this.s = []; this.i = []; this.m = 0; }
  punt(p, n, k, s = 0, a = 0) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.k.push(k.r, k.g, k.b); if (this.glim) this.s.push(s, a); return this.m++; }
  mesh(mat) { if (!this.m) return null; const g = new T.BufferGeometry(), f = (n, a, d) => g.setAttribute(n, new T.Float32BufferAttribute(a, d)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.k, 3); if (this.glim) f('langs', this.s, 2); g.setIndex(this.i); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; return m; }
}
// een buisje langs punten (elk { p, n }: plek en de kant van de wand af)
function buisje(V, L, r, zij, kl, s0 = 0) {
  if (L.length < 2) return; const t = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3(), q = new T.Vector3(), o = new T.Vector3(); let s = s0; const m0 = V.m;
  L.forEach((P, j) => { const a = L[Math.max(0, j - 1)].p, c = L[Math.min(L.length - 1, j + 1)].p; if (j) s += P.p.distanceTo(a); t.subVectors(c, a).normalize(); b.crossVectors(t, P.n).normalize(); n.crossVectors(b, t); for (let i = 0; i < zij; i++) { const h = i / zij * TAU; o.copy(n).multiplyScalar(Math.cos(h)).addScaledVector(b, Math.sin(h)); V.punt(q.copy(P.p).addScaledVector(o, r), o, kl, s, 0); } });
  for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < zij; i++) { const a = m0 + j * zij + i, b2 = m0 + j * zij + (i + 1) % zij; V.i.push(a, a + zij, b2, b2, a + zij, b2 + zij); }
}
// een pad op de wand in meters (u langs, v omhoog): stukken rechtuit met rechte hoeken, schuine stukken en ronde slingers door elkaar
function pad(u, v, eind, lo, hi, stap = [1.2, 3.6]) {
  const k = Math.sign(eind - u) || 1, L = [[u, v]]; while ((eind - u) * k > .3) {
    u += k * Math.min(tus(...stap), Math.abs(eind - u)); L.push([u, v]); if ((eind - u) * k < 1.5) continue; let w = v + tus(.45, 1.7) * (rn() < .5 ? -1 : 1); if (w < lo || w > hi) w = Math.min(hi, Math.max(lo, 2 * v - w)); const d = Math.abs(w - v), x = rn(); if (d < .1) continue;
    if (x < .45) L.push([u, w]); else if (x < .7) L.push([u += k * d, w]); else { const l = 1.4 + d * .5; for (let i = 1; i <= 5; i++) { const f = i / 6; L.push([u + k * l * f, v + (w - v) * f * f * (3 - 2 * f)]); } L.push([u += k * l, w]); } v = w;
  } return L;
}
const afgerond = L => { const O = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const [a, b, c] = [L[i - 1], L[i], L[i + 1]], x = [b[0] - a[0], b[1] - a[1]], y = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(...x), m = Math.hypot(...y); if (l < 1e-4 || m < 1e-4) continue; const co = (x[0] * y[0] + x[1] * y[1]) / l / m; if (co > .93) { O.push(b); continue; } const d = Math.min(.17, l * .4, m * .4); O.push([b[0] - x[0] / l * d, b[1] - x[1] / l * d], [b[0] + y[0] / m * d, b[1] + y[1] / m * d]); } O.push(L[L.length - 1]); return O; };
// het hele weefsel van een stuk riool. vlak(u, v, d) = plek op de wand, d meter ervan af; kn = plekken langs u waar de kabel over een rib heen moet
class Weef {
  constructor(vlak, op = () => .13, kn = []) { this.vlak = vlak; this.op = op; this.kn = kn; this.stap = 2; this.dik = 1; this.dz = 4; this.G = new Vat(true); this.D = new Vat(false); }
  op3(u, v, d) { const p = this.vlak(u, v, d), n = this.vlak(u, v, d + .5).sub(p).normalize(); return { p, n }; }
  punten(L, zij = 0, extra = 0) { // tussenpunten, evenwijdig verschoven, op de wand gelegd
    const O = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], du = b[0] - a[0], F = [], n = Math.ceil(Math.hypot(du, (b[1] - a[1]) * 1.4) / this.stap); for (let j = 1; j < n; j++) F.push(j / n); if (Math.abs(du) > .05) for (const k of this.kn) { const f = (k - a[0]) / du; if (f > .01 && f < .99) F.push(f); } F.sort((p, q) => p - q).push(1); let v = 0; for (const f of F) { if (f - v < .02 && f < 1) continue; v = f; O.push([a[0] + du * f, a[1] + (b[1] - a[1]) * f]); } }
    return O.map((p, i) => { const a = O[Math.max(0, i - 1)], c = O[Math.min(O.length - 1, i + 1)], x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y) || 1, u = p[0] - y / l * zij, v = p[1] + x / l * zij; return this.op3(u, v, this.op(u) + extra); });
  }
  gloei(L, r, kl, zij = 0, extra = 0, s0 = tus(0, 9)) { buisje(this.G, this.punten(L, zij, extra), r * this.dik, 4, KL[kl], s0); }
  mantel(L, r, zij = 0, extra = 0) { buisje(this.D, this.punten(L, zij, extra), r * this.dik, this.dz, kies(DK)); }
  bundel(L, kl, kl2) { L = afgerond(L); const s = tus(0, 9); this.mantel(L, .085, 0, 0); this.gloei(L, .034, kl, .135, -.02, s); if (kl2) this.gloei(L, .026, kl2, -.13, -.03, s + 3); if (this.dz > 3) this.mantel(L, .04, -.205, -.05); }
  kast(u, v, r, kl) { // zeshoekig knooppunt met een gloeiend oog
    const { p, n } = this.op3(u, v, 0), d0 = this.op(u), a = new T.Vector3().subVectors(this.vlak(u + .1, v, 0), p).normalize(), b = new T.Vector3().crossVectors(n, a).normalize(), q = new T.Vector3(), o = new T.Vector3(), at = (h, l, d) => q.copy(p).addScaledVector(a, Math.cos(h) * l).addScaledVector(b, Math.sin(h) * l).addScaledVector(n, d), D = this.D, V = this.G, k = DK[1], k2 = DK[3], h0 = tus(0, 1), T_ = d0 + .17;
    const ring = [[r * 1.1, -.05], [r * 1.1, d0 + .02], [r * .86, T_], [r * .62, T_], [r * .55, T_ - .07], [0, T_ - .07]], m = D.m; ring.forEach(([l, d], j) => { for (let i = 0; i < 6; i++) { const h = h0 + i / 6 * TAU; D.punt(at(h, l, d), o.copy(a).multiplyScalar(Math.cos(h)).addScaledVector(b, Math.sin(h)).add(n).normalize(), j > 2 ? DK[2] : j % 2 ? k : k2); } }); for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < 6; i++) { const e = m + j * 6 + i, f = m + j * 6 + (i + 1) % 6; D.i.push(e, f, e + 6, f, f + 6, e + 6); }
    const s = tus(0, 30), c = V.punt(at(0, 0, T_ - .05), n, KL[kl], s, 1); for (let i = 0; i < 12; i++) V.punt(at(h0 + i / 12 * TAU, r * (i % 2 ? .50 : .56), T_ - .05), n, KL[kl], s, 2); for (let i = 0; i < 12; i++) V.i.push(c, c + 1 + i, c + 1 + (i + 1) % 12);
  }
  lint(A, br, kl, d, s0) { // een plat gloeiend lijntje
    const V = this.G; let s = s0; for (let i = 0; i < A.length - 1; i++) { const [a, b] = [A[i], A[i + 1]], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, ex = x / l * br, ey = y / l * br, c = [[a[0] - ex + ey, a[1] - ey - ex, s], [b[0] + ex + ey, b[1] + ey - ex, s + l], [b[0] + ex - ey, b[1] + ey + ex, s + l], [a[0] - ex - ey, a[1] - ey + ex, s]], m = V.m; for (const [u, v, q] of c) { const e = this.op3(u, v, d); V.punt(e.p, e.n, KL[kl], q, 0); } V.i.push(m, m + 1, m + 2, m, m + 2, m + 3); s += l; }
  }
  paneel(u, v, b, h, kl, kl2) { // donkere plaat met een printplaatpatroon van dunne lijntjes en een chip in het midden
    const D = this.D, d = .10, nx = Math.max(1, Math.round(b)), ny = Math.max(1, Math.round(h / .7)), m = D.m; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const e = this.op3(u - b / 2 + b * i / nx, v - h / 2 + h * j / ny, d); D.punt(e.p, e.n, DK[2]); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = m + j * (nx + 1) + i; D.i.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    const R = [[u - b / 2, v - h / 2], [u + b / 2, v - h / 2], [u + b / 2, v + h / 2], [u - b / 2, v + h / 2]]; for (let i = 0; i < 4; i++) buisje(D, this.punten([R[i], R[(i + 1) % 4]], 0, .1 - this.op(u)), .05, 4, DK[3]);
    const n = Math.floor(h / .17); for (const k of [-1, 1]) for (let i = 1; i < n; i++) { if (rn() < .2) continue; const y0 = v - h / 2 + h * i / n, x0 = u + k * b * .45, x1 = u + k * b * tus(.24, .36), y1 = v + (y0 - v) * .42, e = Math.abs(y1 - y0), x2 = x1 - k * Math.min(e, b * .12); this.lint([[x0, y0], [x1, y0], [x2, y1], [u + k * b * .10, y1]], .011, rn() < .75 ? kl : kl2, d + .02, tus(0, 9)); } this.kast(u, v, Math.min(.3, h * .24), kl2);
  }
}
/* doof: in de eerste buis is alles voor deze z uit (het water is er al geweest, paniek.js) */
const stof = (tijd, doof, rood) => new T.ShaderMaterial({ uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), tijd, doof, rood, puls: { value: 1 } /* hoe fel alles is: bij de Enraged klopt het mee (woestsfeer.js) */ }, fog: true, toneMapped: false, side: T.DoubleSide,
  vertexShader: `attribute vec3 color; attribute vec2 langs; varying vec3 vK0; varying vec2 vL; varying vec3 vN; varying vec3 vV; varying vec3 vW;
#include <fog_pars_vertex>
void main(){ vK0 = color; vW = (modelMatrix * vec4(position, 1.)).xyz; vL = langs; vN = normalMatrix * normal; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); vV = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
  fragmentShader: `uniform float tijd; uniform float doof; uniform float rood; uniform float puls; varying vec3 vW; varying vec3 vK0; varying vec2 vL; varying vec3 vN; varying vec3 vV;
#include <common>
#include <fog_pars_fragment>
void main(){ vec3 vK = mix(vK0, vec3(1., .07, .03) * (.7 + .3 * vK0.g), max(rood, step(vK0.b * 1.6, vK0.g) * smoothstep(0., .12, rood))); vec3 c; float e = abs(dot(normalize(vN), normalize(vV)));
 if (vL.y > .5) { float r = vL.y - 1., b = .72 + .28 * sin(tijd * 2.1 + vL.x), w = fwidth(r) + .01, pit = 1. - smoothstep(.34 - w, .34 + w, r), ring = smoothstep(.66 - w, .66 + w, r) * (1. - smoothstep(.90 - w, .90 + w, r)); c = vK * .10 + mix(vK, vec3(1.), .55) * pit * 2.1 * b + vK * ring * 1.35; }
 else { float kern = smoothstep(.50, .88, e), f = fract((vL.x - tijd * 5.2) / 9.), g = fract((vL.x - tijd * 3.1) / 5.3 + .4), puls = smoothstep(.70, .985, f) * (1. - smoothstep(.985, 1., f)), klein = smoothstep(.90, .985, g) * (1. - smoothstep(.985, 1., g)); float p = max(puls, klein * .6); c = vK * mix(.16, .62, kern); c += mix(vK * .5, mix(vK, vec3(1.), .62) * 1.9, kern) * p; }
 if (abs(vW.x - ${BUIZEN[0].p.x.toFixed(1)}) < 5.) c *= mix(.05, 1., smoothstep(doof - .5, doof + 2.5, vW.z));
 gl_FragColor = vec4(c * puls, 1.);
#include <colorspace_fragment>
#include <fog_fragment>
}` });
export const bedrading = {
  neon() {                   // een keer, als alle zones klaar zijn (this.zones, elk met x, z, r en groep Z.g)
    z_ = 77; const mG = this.neonM = stof(this.tijd, this.doof = { value: -1e6 }, this.neonRood = { value: 0 } /* bij de Enraged wordt groen rood, en de rest steeds meer (woestbeeld.js) */), mD = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .38, metalness: .55, side: T.DoubleSide }), hang = (Z, W) => { for (const m of [W.D.mesh(mD), W.G.mesh(mG)]) if (m) Z.g.add(m); };
    BUIZEN.forEach((B, i) => { if (this.zones[i]) hang(this.zones[i], this.neonBuis(B)); }); const n = BUIZEN.length; hang(this.zones[n], this.neonKamer(KAMERS.muis, 180, 45, 'cy', 'vi', 18)); hang(this.zones[n + 1], this.neonKamer(KAMERS.vleermuis, 225, 360, 'vi', 'cy')); hang(this.zones[n + 2], this.neonBaas(KAMERS.baas)); for (const s of [1, -1]) hang(this.zones[n + 3], this.neonHal(s));
  },
  neonHal(s) { // een lange wand van de sluishal. Boven de dam hangt alles hoger
    const H = HAL, sy = Math.sin(H.yaw), c = Math.cos(H.yaw), vlak = (l, v, d) => { const x = s * (H.half - d); return new T.Vector3(H.p.x + sy * l + c * x, v, H.p.z + c * l - sy * x); }, rib = l => { const m = ((l - 2.4) % 4.8 + 4.8) % 4.8, d = Math.min(m, 4.8 - m); return .12 + .36 * Math.min(1, Math.max(0, (.6 - d) / .16)); }, kn = []; for (let l = 2.4; l < H.l; l += 4.8) kn.push(l - .62, l - .42, l + .42, l + .62); const W = new Weef(vlak, rib, kn), k1 = s > 0 ? 'cy' : 'gr', k2 = s > 0 ? 'gr' : 'vi', D = H.dam;
    W.bundel(pad(.5, 14.2, H.l - .5, 13.2, 15.2), k1, k2); for (const [a, b, lo, hi] of [[.5, D.van - .3, 6.4, 10.6], [D.van + .4, H.poort.l - 1, D.y + 1.2, D.y + 3], [H.poort.l + 1, D.tot - .4, D.y + 1.2, D.y + 3], [D.tot + .5, H.l - .5, 6, 10.4]]) { W.bundel(pad(a, (lo + hi) / 2, b, lo, hi), k2, k1); for (let l = a + 2.6, i = 0; l < b - 1; l += 5.4, i++) { W.kast(l, hi + .3, tus(.26, .4), i % 2 ? k1 : k2); if (i % 2 === (s > 0 ? 0 : 1)) W.paneel(l + 1.9, lo + .3, 2.4, 1.6, k1, k2); const e = lo > D.y ? D.y + .5 : tus(1.2, 2), t = l + tus(-1.4, 1.4); W.gloei(afgerond([[l, hi], [l, lo], [t, lo - 1.2 > e ? lo - 1.2 : (lo + e) / 2], [t, e]]), .028, i % 2 ? k1 : k2); W.kast(t, e, .18, k2); } } return W;
  },
  neonBuis(B) {
    const s = Math.sin(B.yaw), c = Math.cos(B.yaw), R = BUIS.R, vlak = (l, v, d) => { const a = v / R, x = Math.cos(a) * (R - d); return new T.Vector3(B.p.x + s * l + c * x, B.y + BUIS.cy + Math.sin(a) * (R - d), B.p.z + c * l - s * x); }, rib = l => { const m = ((l - 1.2) % 4.8 + 4.8) % 4.8, d = Math.min(m, 4.8 - m); return .12 + .22 * Math.min(1, Math.max(0, (.52 - d) / .16)); }, kn = []; for (let l = 1.2; l < B.l; l += 4.8) kn.push(l - .53, l - .35, l + .35, l + .53); const W = new Weef(vlak, rib, kn), V = g => g * G * R, van = B.id === 'A' ? 5 : .3, tot = B.l - .3, [u0, u1] = B.id === 'D' ? [tot, van] : [van, tot], dicht = B.id === 'C' || B.id === 'D';
    const L1 = pad(u0, V(74), u1, V(64), V(116)), L2 = pad(u0, V(104), u1, V(66), V(118)), L3 = pad(u0, V(46), u1, V(39), V(56)), L4 = pad(u0, V(136), u1, V(126), V(142)); W.bundel(L1, 'cy', 'vi'); W.bundel(L2, 'vi', dicht ? 'gr' : 'cy'); W.gloei(afgerond(L3), .03, 'cy'); W.gloei(afgerond(L4), .03, 'vi'); W.mantel(afgerond(pad(u0, V(90), u1, V(70), V(110), [2, 5])), .06, 0, .05); W.gloei(afgerond(pad(u0, V(15), u1, V(8), V(26), [2, 5])), .024, dicht ? 'gr' : 'vi');
    for (let l = van + 2.6, i = 0; l < tot - 1; l += 4.8, i++) { const k = i % 2, m = 3.6 + Math.floor((l - 3.6) / 4.8 + .5) * 4.8; if (m < van + 1 || m > tot - 1) continue; const g = k ? 132 : 48; W.kast(m + tus(-.8, .8), V(k ? tus(100, 116) : tus(64, 80)), tus(.24, .36), kies(['cy', 'vi', dicht ? 'gr' : 'cy'])); if (i % 2 === 0) W.paneel(m, V(kies([90, 84, 96])), 2.4, 1.5, 'cy', 'vi'); /* takken naar beneden, met een klein kastje aan het eind */ const e = V(k ? tus(164, 172) : tus(8, 24)), b = m + tus(-1.2, 1.2), t = b + tus(-.9, .9); W.gloei(afgerond([[b, V(g)], [b, V(g) + (e - V(g)) * .45], [t, V(g) + (e - V(g)) * .62], [t, e]]), .026, k ? 'vi' : 'cy'); W.kast(t, e, .17, k ? 'vi' : 'cy'); }
    return W;
  },
  neonWand(C, r, y1, dak, nA) { // plek op een ronde wand met dak: u = meters rondom, v = hoogte en daarna verder over het dak
    const P = [[r, y1], ...dak], k = Math.cos(TAU / nA / 2); return (u, v, d) => { const h = u / r; let R = r * k - d, y = v; if (v > y1) { let q = v - y1; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [e, f] = P[i + 1], l = Math.hypot(e - a, f - b); if (q <= l || i === P.length - 2) { const t = Math.min(1, q / l), nx = -(f - b) / l, ny = (e - a) / l; R = (a + (e - a) * t) * k + nx * d; y = b + (f - b) * t + ny * d; break; } q -= l; } } return new T.Vector3(C.x + Math.sin(h) * R, y, C.z + Math.cos(h) * R); };
  },
  neonKamer(C, van, naar, k1, k2, y1 = 10) {
    const r = C.r, W = new Weef(this.neonWand(C, r, y1, [[r * .55, y1 + .6], [0, y1 + .8]], 36), () => .16), U = g => g * G * r, m = 25; for (const kant of [1, -1]) { let a = van + kant * m, b = naar - kant * m; while ((b - a) * kant < 0) b += 360 * kant; const lang = Math.abs(b - a) > 60; for (const [v, x, y] of [[y1 - .8, k1, k2], [y1 - 2.6, k2, k1]]) W.bundel(pad(U(a), v, U(b), y1 - 3.4, y1 - .3), x, y); W.gloei(afgerond(pad(U(a), 2.6, U(b), 1.6, 4.4)), .032, k1); for (let g = a + kant * 9, i = 0; (b - g) * kant > 4; g += kant * 17, i++) { W.kast(U(g), y1 - tus(.8, 3), tus(.3, .46), i % 2 ? k1 : k2); if (lang && i % 2) W.paneel(U(g + kant * 7), tus(3.6, 4.6), 2.6, 1.9, k1, k2); const e = tus(.7, 1.5), t = g + tus(-5, 5); W.gloei(afgerond([[U(g), y1 - 2], [U(g), y1 - 3.4], [U(t), y1 - 4.2], [U(t), e]]), .03, i % 2 ? k2 : k1); W.kast(U(t), e, .2, i % 2 ? k2 : k1); } }
    for (let i = 0; i < 10; i++) { const h = i * 36 + tus(-8, 8), t = h + tus(-16, 16), v = y1 + .3, e = y1 + tus(3.5, 7); W.bundel([[U(h), v], [U(h), v + 1.4], [U(t), v + 2.2], [U(t), e]].reverse(), i % 2 ? k1 : k2, i % 3 ? null : k1); W.kast(U(t), e, .3, i % 2 ? k1 : k2); } return W;
  },
  neonBaas(C) { // alles loopt hier van de monden af naar het water, en wordt giftig groen
    const r = C.r, y1 = C.hoog - 3.5, W = new Weef(this.neonWand(C, r, y1, [[r - 3, C.hoog - 1.2], [r * .5, C.hoog + .3], [0, C.hoog + 1.2]], 96), () => .16), U = g => g * G * r; W.stap = 4; W.dik = 1.35; W.dz = 3;
    for (const [a, k] of [[180, 1], [180, -1], [0, 1], [0, -1]]) { const b = a + k * 88, s = a + k * 14; W.bundel(pad(U(s), 8.6, U(b), 7, 11), 'cy', 'vi'); W.bundel(pad(U(s), 5.2, U(b), 3.4, 6.4), 'vi', 'gr'); W.gloei(afgerond(pad(U(s), 2.4, U(b), 1.5, 3)), .04, 'gr'); for (let g = 20, i = 0; g < 86; g += 11, i++) { const h = a + k * g, t = h + tus(-4, 4), x = ['gr', 'cy', 'vi'][i % 3]; W.bundel([[U(h), 7.8], [U(h), 5], [U(t), 3.6], [U(t), WATER.y - .4]], x, i % 2 ? 'gr' : null); W.kast(U(h), tus(7.4, 9.6), tus(.45, .7), x); W.kast(U(t), 1.9, .3, 'gr'); if (i % 2) W.paneel(U(h + 5.5), tus(5.2, 8.6), 3.6, 2.6, 'cy', i % 4 === 1 ? 'gr' : 'vi'); } }
    for (let i = 0; i < 12; i++) { const h = i * 30 + 15, t = h + tus(-9, 9), v = y1 - 1; W.bundel([[U(t), y1 + tus(8, 13)], [U(t), y1 + 4], [U(h), y1 + 2.6], [U(h), v]], i % 2 ? 'cy' : 'vi', i % 3 ? null : 'gr'); W.kast(U(h), v, .5, i % 2 ? 'cy' : 'vi'); } return W;
  },
  neonStap(dt, camera) {},   // de pulsen lopen vanzelf mee met this.tijd
};
