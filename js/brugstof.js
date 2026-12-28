// Het huis van de held en het nieuwe stuk kanaal in de stof van de stad: zelfde zon, zelfde schaduw, zelfde smog, dus nergens een naad. Vormen uit de bakken van een Plek (plek.js) gaan in een Korf (stadbak.js), en het licht wordt een keer uitgerekend.
// Hier staan ook de lampen van het huis: kanaal() in stadstraat.js bakt ze in de pijler en in de grond, en de stad leent ze uit aan alles wat beweegt.
import * as T from 'three';
import { Bak, v3 } from './rioolbak.js';
import { glad, klem } from './stadbak.js';
import { inStad } from './bruglijn.js';
import { heel, moe } from './knip.js';
const _a = v3(), _b = v3(), _c = v3(), HUISJE = { x0: -8.9, x1: -3.5, z0: .8, z1: 4.4, y: 4.5, h: 2.95 };
// ---- een bak die zelf kijkt waar iets van gemaakt is: hout, roestig plaat, of iets anders ----
const HOUT = new Set(['#8a6a48', '#7a5c3e', '#6b4f35', '#94775c', '#5a432d', '#9a7f5c', '#8a7050']), PLAAT = new Set(['#9a5b3c', '#7d4a35', '#8a5136', '#a86a42', '#6e4532', '#4a4340', '#7f8a7c', '#74806f', '#8d9786', '#8a8d80', '#7c8074', '#969a8c', '#e0a82e', '#c7bca6', '#d9a02e', '#8f8a80', '#59524c', '#5a463c']);
export class Soorten { constructor() { this.L = { hout: new Bak(), plaat: new Bak(), glad: new Bak() }; } bij(kl) { return this.L[HOUT.has(kl) ? 'hout' : PLAAT.has(kl) ? 'plaat' : 'glad']; } vlak(a, b, c, d, kl, ...m) { this.bij(kl).vlak(a, b, c, d, kl, ...m); } vorm(g, kl, ...m) { this.bij(kl).vorm(g, kl, ...m); } doos(p, s, yaw, kl, ...m) { this.bij(kl).doos(p, s, yaw, kl, ...m); } staaf(a, b, r, kl, ...m) { this.bij(kl).staaf(a, b, r, kl, ...m); } }
// ---- de lampen van het huis, in maten van de plek. in = hangt binnen ----
export const HUISLICHT = [{ p: [-6.2, 6.42, 2.5], k: [3.1, 1.75, .80], r: 6.5, in: true }, { p: [-7.9, 4.95, 1.95], k: [1.5, .58, .2], r: 3.2, in: true }, { p: [-2.7, 6.75, 5.2], k: [2.3, 1.25, .55], r: 9 }, { p: [-7.2, 6.3, 5.7], k: [1.9, 1.0, .42], r: 8 }, { p: [-2.3, 3.5, 5.15], k: [.18, .85, .22], r: 3.4 }];
export const huisLampen = binnen => HUISLICHT.filter(q => !!q.in === binnen).map(q => { const [x, y, z] = inStad(q.p); return { x, y, z, k: q.k, r: q.r }; });
const binnen = (x, y, z) => x > HUISJE.x0 && x < HUISJE.x1 && y > HUISJE.y - .06 && y < HUISJE.y + HUISJE.h && z > HUISJE.z0 && z < HUISJE.z1;
// hoeveel lucht een punt van het huis ziet: binnen weinig, bij de deur meer, onder de brug half, en vooraan bijna alles
export function huisLucht(x, y, z, nx, ny, nz) { if (binnen(x + nx * .04, y + ny * .04, z + nz * .04)) { const d = Math.hypot(x - HUISJE.x1, y - 5.6, z - 2.25); return .20 + .34 * Math.exp(-d / 1.5) + .05 * ny; } const v = .40 + .42 * glad(-1, 6.5, z); return klem(v * (ny < -.4 ? .50 : 1) + .16 * nz + .05 * ny, .08, .95); }
// het lamplicht op een punt van het huis
export function huisLamp(x, y, z, nx, ny, nz) { const in_ = binnen(x + nx * .04, y + ny * .04, z + nz * .04); let r = 0, g = 0, b = 0; for (const l of HUISLICHT) { if (!!l.in !== in_) continue; const dx = l.p[0] - x, dy = l.p[1] - y, dz = l.p[2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; const d = Math.sqrt(d2) || .01, w = 1 - d2 / (l.r * l.r), e = klem((dx * nx + dy * ny + dz * nz) / d * .86 + .14) * w * w / (1 + d2 * .10); r += l.k[0] * e; g += l.k[1] * e; b += l.k[2] * e; } return r + g + b > .002 ? [r, g, b] : null; }
// ---- van een Bak naar een vorm in de stof van de stad ----
// de driehoeken van een Bak in een korf. plek(p) zet een punt op zijn plaats. o: stof of gloed
export function* inKorf_(k, bak, plek, o = {}) { const { p, k: K } = bak, h = i => plek([p[i], p[i + 1], p[i + 2]]), q = { ruis: 0, ...o }; for (let i = 0; i < p.length; i += 9) { if (moe()) yield; k.drie(h(i), h(i + 3), h(i + 6), [klem(K[i]), klem(K[i + 1]), klem(K[i + 2])], q); } }
export function inKorf(...a) { return heel(inKorf_(...a)); }
// maak van een korf een vorm. ao(x, y, z, nx, ny, nz) = hoeveel lucht een punt ziet (0 tot 1), lampen(x, y, z, nx, ny, nz) = het lamplicht daar [r, g, b] of niets
export function* vorm_(k, { ao, lampen } = {}) {
  const e = yield* k.los_(), P = e.attributes.position.array, K = e.attributes.kl.array, L = e.attributes.gd.array; for (let i = 0; i < P.length / 3; i += 3) { if (moe()) yield; if (L[i * 4 + 3] >= 16) continue; const a = i * 3; _a.set(P[a], P[a + 1], P[a + 2]); _b.set(P[a + 3], P[a + 4], P[a + 5]).sub(_a); _c.set(P[a + 6], P[a + 7], P[a + 8]).sub(_a); _b.cross(_c); const l = _b.length() || 1, nx = _b.x / l, ny = _b.y / l, nz = _b.z / l; for (let j = 0; j < 3; j++) { if (moe()) yield; const b = a + j * 3, q = (i + j) * 4, A = [P[b], P[b + 1], P[b + 2], nx, ny, nz]; if (ao) K[q + 3] = Math.round(255 * klem(ao(...A), .03)); const w = lampen?.(...A); if (w) for (let c = 0; c < 3; c++) L[q + c] = Math.round(255 * Math.sqrt(klem(w[c] / 4))); } }
  return e;
}
export function vorm(...a) { return heel(vorm_(...a)); }
// zet een vorm vast in de stad: hij komt in de zonneschaduw van de stad (die wordt maar een keer getekend) en wordt niet getekend als hij buiten beeld is
export function vast(st, e, groep, { plak = false, schaduw = true } = {}) { const m = new T.Mesh(e, plak ? st.plakstof : st.stof); m.matrixAutoUpdate = false; m.receiveShadow = true; if (plak) m.renderOrder = 1; else if (schaduw) { m.castShadow = true; m.layers.enable(5); st.k.meshes.push(m); } groep.add(m); return m; }
