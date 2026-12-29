// Het rode lint om de VIP-hoek van Don in de kroeg: palen van oude leiding met een smoezelig rood lint ertussen. Je mag er pas door als je iedereen gesproken hebt, en dan knipt Pinch het per ongeluk door in plaats van het haakje los te maken.
// lintVast() bouwt wat altijd blijft staan (in de vaste vormen van kroeg.js), Lint is het ene stuk dat door kan: twee helften aan elkaar, die na knip() echt naar beneden vallen en uitslingeren. Alle maten in de kroeg zelf.
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { moe } from './knip.js';

const mix = (a, b, u) => a + (b - a) * u, klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { const u = klem((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const ROOD = '#a32420', DONKER = '#6d1614', KOPER = '#b07c36', LEIDING = ['#6f6a60', '#7a5238', '#66655f', '#80583a'];
// z = de voorkant, x = de linkerkant: hier loopt het lint. POORT = het stuk dat open kan, KNIP = waar Pinch staat als hij knipt
export const LINT = { z: -2.20, x: 3.46, hoog: .90, zak: .19, breed: .088 };
const POST = { a: [3.42, -2.20], b: [4.95, -2.22], c: [6.55, -2.16], d: [8.16, -2.24], e: [3.47, -3.85], f: [3.50, -5.45] }, MUUR = [3.52, .92, -6.93];
export const POORT = { a: POST.a, b: POST.b, mid: [(POST.a[0] + POST.b[0]) / 2, (POST.a[1] + POST.b[1]) / 2] }, KNIP = { x: POORT.mid[0], y: 0, z: POORT.mid[1] + .40 };
const SCHEEF = { a: [.02, -.03], b: [-.03, .02], c: [.045, .05], d: [-.02, -.04], e: [.03, .03], f: [-.05, .02] };
// het punt waar het lint aan een paal hangt (de palen staan scheef)
const top = n => v3(POST[n][0] - SCHEEF[n][1] * LINT.hoog, LINT.hoog, POST[n][1] + SCHEEF[n][0] * LINT.hoog);
// een hangend lint als strook: P = de punten, w = de halve breedte
const boog = (a, b, zak, n) => [...Array(n + 1)].map((_, i) => { const u = i / n; return v3(mix(a.x, b.x, u), mix(a.y, b.y, u) - zak * 4 * u * (1 - u), mix(a.z, b.z, u)); });

export function* lintVast(K) {
  const M = K.B.mat, strook = (a, b, zak) => { const P = boog(a, b, zak, 12), n = v3(-(b.z - a.z), 0, b.x - a.x).normalize(), ver = v3(); for (let i = 0; i < 12; i++) { const h = LINT.breed / 2, l = (j, s, e = 0) => v3(P[j].x, P[j].y + s * h * (1 + .10 * Math.sin(j * 2.3)), P[j].z).addScaledVector(n, .012 * Math.sin(j * 1.7) + e), p = i, q = i + 1; for (const s of [-1, 1]) { const naar = ver.copy(P[i]).addScaledVector(n, s * 9), e = .002 * s; M.vlak(l(p, -.62, e), l(q, -.62, e), l(q, .62, e), l(p, .62, e), ROOD, naar, null, .13); for (const r of [-1, 1]) M.vlak(l(p, r * .62, e), l(q, r * .62, e), l(q, r, e), l(p, r, e), DONKER, naar, null, .12); } } };
  let i = 0; for (const n in POST) { if (moe()) yield; const [x, z] = POST[n], [ex, ez] = SCHEEF[n], kl = LEIDING[i++ % 4], h = LINT.hoog, C = (y, r0, r1, hh, k, m = 9) => K.c(x, y, z, r0, r1, hh, k, m); K.schuin(() => { C(.03, .17, .155, .06, '#4a4640', 11); C(.075, .10, .05, .05, '#3f3b36'); C(h / 2 + .06, .026, .026, h, kl, 8); C(.34 + .11 * (i % 3), .036, .036, .05, '#4f4b44', 8); C(h + .06, .040, .040, .07, KOPER, 9); C(h + .115, .030, .012, .05, KOPER, 8); }, [x, 0, z], i, ex, ez); }
  /* de vaste stukken: twee langs de voorkant, drie langs de linkerkant tot aan een spijker in de muur */ if (moe()) yield; strook(top('b'), top('c'), LINT.zak * .9); if (moe()) yield; strook(top('c'), top('d'), LINT.zak * 1.25); if (moe()) yield; strook(top('a'), top('e'), LINT.zak); if (moe()) yield; strook(top('e'), top('f'), LINT.zak * 1.1); if (moe()) yield; strook(top('f'), v3(...MUUR), LINT.zak * .8); K.s([MUUR[0], MUUR[1], MUUR[2] - .06], [MUUR[0], MUUR[1] + .02, MUUR[2] + .05], .010, '#8a8478', 5);
  /* het haakje waar het om gaat: groot, van koper, en iedereen ziet het behalve Pinch */ const b = top('b'); if (moe()) yield; K.vorm('mat', new T.TorusGeometry(.036, .009, 5, 12), KOPER, b.clone().add(v3(-.062, 0, .004)), [0, 0, 0]); K.vorm('mat', new T.TorusGeometry(.024, .008, 5, 10, 4.6), '#d2a050', b.clone().add(v3(-.112, -.004, .004)), [0, 0, .8]);
  /* het bordje, aan twee touwtjes aan het lint naast de poort */ const m = boog(top('b'), top('c'), LINT.zak * .9, 12)[6], by = m.y - .25; if (moe()) yield; for (const s of [-1, 1]) K.s([m.x + s * .19, m.y + .03, m.z + .02], [m.x + s * .20, by + .13, m.z + .035], .006, '#8a7a58', 4); return { x: m.x, y: by, z: m.z + .035 };
}

export class Lint {
  constructor(g, krom) {
    /* krom = het gebouw is verzakt: dezelfde verschuiving als de vaste vormen */ const punt = p => v3(...krom(p.x, p.y, p.z)); this.a = punt(top('a')); this.b = punt(top('b')).add(v3(-.13, 0, 0)); this.n = 9; const { n } = this, P = boog(this.a, this.b, LINT.zak + .05, n * 2), as = this.as = v3().subVectors(this.b, this.a).setY(0).normalize(); this.dwars = v3(-as.z, 0, as.x);
    this.H = [P.slice(0, n + 1), P.slice(n).reverse()].map((L, k) => ({ s: k ? -1 : 1, p: L.map(q => q.clone()), o: L.map(q => q.clone()), thuis: L, l: L.slice(1).map((q, i) => q.distanceTo(L[i])) })); this.t = 0; this.los = false; this.rust = 0;
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide, flatShading: true }), A = new T.Color(ROOD), B = new T.Color(DONKER); for (const h of this.H) { const q = h.g = new T.BufferGeometry(), k = [], ix = []; h.a = new Float32Array((n + 1) * 12); for (let i = 0; i <= n; i++) { const f = 1 - .12 * ((i * 37 + (h.s + 1) * 5) % 7) / 7, vuil = i > n - 2 ? .82 : 1; for (const c of [B, A, A, B]) k.push(c.r * f * vuil, c.g * f * vuil, c.b * f * vuil); if (i < n) for (let j = 0; j < 3; j++) { const v = i * 4 + j; ix.push(v, v + 4, v + 1, v + 1, v + 4, v + 5); } } q.setAttribute('position', new T.BufferAttribute(h.a, 3)); q.setAttribute('color', new T.Float32BufferAttribute(k, 3)); q.setIndex(ix); const w = h.m = new T.Mesh(q, m); w.castShadow = w.receiveShadow = true; w.frustumCulled = false; g.add(w); } this.teken();
  }
  heel() { this.los = false; this.rust = this.bolX = this.bolV = 0; for (const h of this.H) h.p.forEach((p, i) => { p.copy(h.thuis[i]); h.o[i].copy(p); }); this.teken(); }
  // er loopt iemand tegenaan: het bolt naar Dons kant uit, en zwiept na
  bol(hard = 2) { if (!this.los) this.bolV = (this.bolV || 0) - Math.min(2.2, .7 + .35 * hard); }
  // Pinch knipt: de spanning is eraf, de uiteinden zwiepen weg en naar hem toe
  knip() { if (this.los) return; this.los = true; this.rust = 0; for (const h of this.H) h.o.forEach((o, i) => { const u = (i / this.n) ** 2; o.copy(h.p[i]).addScaledVector(this.as, h.s * .022 * u).addScaledVector(this.dwars, -.010 * u * (h.s > 0 ? 1 : .6)); o.y -= .010 * u; }); }
  // al open, zonder dat je het zag (na overslaan)
  open() { if (this.los) return; this.knip(); for (let i = 0; i < 90; i++) this.stap(1 / 30); }
  stap(dt) {
    this.t += dt; if (!this.los) { /* het hangt stil, met een heel klein beetje leven */ const beweegt = Math.abs(this.bolX || 0) + Math.abs(this.bolV || 0) > .002; if (beweegt) { const e = Math.min(dt, .05); this.bolV += (-190 * this.bolX - 9 * this.bolV) * e; this.bolX += this.bolV * e; } else this.bolX = this.bolV = 0; if ((this.beurt = (this.beurt || 0) + 1) % 2 && !beweegt) return; for (const h of this.H) h.p.forEach((p, i) => { const u = h.s > 0 ? i / this.n / 2 : 1 - i / this.n / 2; p.copy(h.thuis[i]).addScaledVector(this.dwars, (.010 * Math.sin(this.t * 1.3 + u * 3) + (this.bolX || 0)) * Math.sin(Math.PI * u)); }); this.teken(); return; }
    if (this.rust > 5) return; this.rust += dt; const k = Math.min(8, Math.ceil(dt * 120)), e = Math.min(dt, .05) / k; for (let q = 0; q < k; q++) for (const h of this.H) { for (let i = 1; i <= this.n; i++) { const p = h.p[i], o = h.o[i], d = .987, x = p.x, y = p.y, z = p.z; p.x += (p.x - o.x) * d; p.y += (p.y - o.y) * d - 9.5 * e * e; p.z += (p.z - o.z) * d; o.set(x, y, z); } for (let r = 0; r < 6; r++) for (let i = 1; i <= this.n; i++) { const a = h.p[i - 1], b = h.p[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1, f = (l - h.l[i - 1]) / l; if (i === 1) { b.x -= dx * f; b.y -= dy * f; b.z -= dz * f; } else { a.x += dx * f / 2; a.y += dy * f / 2; a.z += dz * f / 2; b.x -= dx * f / 2; b.y -= dy * f / 2; b.z -= dz * f / 2; } if (b.y < .03) { b.y = .03; const o = h.o[i]; o.x += (b.x - o.x) * .4; o.z += (b.z - o.z) * .4; } } } this.teken();
  }
  // de strook om de punten heen: de breedte staat haaks op het lint, en na de knip draait hij naar het losse eind toe een beetje om zijn as
  teken() {
    const t = this._t ??= v3(), w = this._w ??= v3(), z = this._z ??= v3(), n = this.n, om = this.los ? glad(0, 1.2, this.rust) : 0; for (const h of this.H) { for (let i = 0; i <= n; i++) { t.subVectors(h.p[Math.min(n, i + 1)], h.p[Math.max(0, i - 1)]).multiplyScalar(h.s).normalize(); w.crossVectors(this.dwars, t).negate(); if (w.lengthSq() < 1e-6) w.set(0, 1, 0); w.normalize(); if (w.y < 0 && !this.los) w.negate(); z.crossVectors(t, w); const a = om * h.s * 1.1 * (i / n) + .05 * Math.sin(i * 1.7), c = Math.cos(a), s = Math.sin(a); w.set(w.x * c + z.x * s, w.y * c + z.y * s, w.z * c + z.z * s); const b = LINT.breed / 2 * (1 + .10 * Math.sin(i * 2.3)); [-1, -.62, .62, 1].forEach((f, j) => { const o = (i * 4 + j) * 3, p = h.p[i], /* een schuine, rafelige knip */ e = i === n ? .012 * h.s * f : 0; h.a[o] = p.x + w.x * b * f + t.x * e; h.a[o + 1] = p.y + w.y * b * f + t.y * e; h.a[o + 2] = p.z + w.z * b * f + t.z * e; }); } h.g.attributes.position.needsUpdate = true; h.g.computeVertexNormals(); }
  }
}
