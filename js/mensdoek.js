// Gereedschap voor de mensen met capuchons (mensvorm.js): rekenen met botten, armen en benen die buigen, en de stof van een cape als los doek: traag en zwaar, met plooien, wind, en nooit door benen, armen of de grond.
// Vrij van three.js. Een bot is twaalf getallen: de x-as, de y-as, de z-as en de plek. Alles telt in de maten van de groep waar de mens in staat (in de stad: de maten van de stad).
export const klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, u) => a + (b - a) * u, glad = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); }, kort = a => Math.atan2(Math.sin(a), Math.cos(a)), deel = (k, dt) => 1 - Math.exp(-k * dt), TAU = Math.PI * 2;
export function toeval(zaad) { let z = (Math.abs(Math.floor(zaad)) % 2147483646) + 1; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) rnd(); return { rnd, tus: (a, b) => a + (b - a) * rnd(), kies: L => L[Math.floor(rnd() * L.length)] }; }

// ---------------- botten ----------------
export const nieuwBot = () => new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]);
// een bot op plek (x, y, z): eerst schuin (rol om z), dan voorover (pitch om x), dan draaien (yaw om y)
export function zetBot(M, x, y, z, yaw = 0, pitch = 0, rol = 0) { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(rol), f = Math.sin(rol); M[0] = a * e + b * d * f; M[1] = c * f; M[2] = -b * e + a * d * f; M[3] = -a * f + b * d * e; M[4] = c * e; M[5] = b * f + a * d * e; M[6] = b * c; M[7] = -d; M[8] = a * c; M[9] = x; M[10] = y; M[11] = z; return M; }
// een punt van een bot naar de groep
export function uit(M, x, y, z, R) { R[0] = M[0] * x + M[3] * y + M[6] * z + M[9]; R[1] = M[1] * x + M[4] * y + M[7] * z + M[10]; R[2] = M[2] * x + M[5] * y + M[8] * z + M[11]; return R; }
// een bot van plek A met de y-as langs (dx, dy, dz) en de z-as zo veel mogelijk langs (px, py, pz)
export function richt(M, ax, ay, az, dx, dy, dz, px, py, pz) { let l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let q = px * dx + py * dy + pz * dz; px -= dx * q; py -= dy * q; pz -= dz * q; l = Math.hypot(px, py, pz); if (l < 1e-5) { px = -dy; py = dx; pz = 0; l = Math.hypot(px, py) || 1; } px /= l; py /= l; pz /= l; M[0] = dy * pz - dz * py; M[1] = dz * px - dx * pz; M[2] = dx * py - dy * px; M[3] = dx; M[4] = dy; M[5] = dz; M[6] = px; M[7] = py; M[8] = pz; M[9] = ax; M[10] = ay; M[11] = az; return M; }
// twee botten die samen van A naar B reiken (een arm of een been). De knik wijst naar p. Is B te ver, dan strekt hij zich helemaal uit. Geeft terug waar hij echt uitkomt: altijd hetzelfde rijtje (E_), zodat er per beeld niets nieuws gemaakt wordt. Gebruik het dus meteen
const E_ = [0, 0, 0];
export function knik(M1, M2, A, B, l1, l2, px, py, pz) { let dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = Math.hypot(dx, dy, dz) || 1e-5; const m = klem(l, Math.abs(l1 - l2) + .01, (l1 + l2) * .9995); dx /= l; dy /= l; dz /= l; let q = px * dx + py * dy + pz * dz; px -= dx * q; py -= dy * q; pz -= dz * q; let n = Math.hypot(px, py, pz); if (n < 1e-4) { px = 0; py = 0; pz = 1; q = dz; px -= dx * q; py -= dy * q; pz -= dz * q; n = Math.hypot(px, py, pz) || 1; } px /= n; py /= n; pz /= n;
  const c = klem((l1 * l1 + m * m - l2 * l2) / (2 * l1 * m), -1, 1), s = Math.sqrt(1 - c * c), kx = A[0] + dx * l1 * c + px * l1 * s, ky = A[1] + dy * l1 * c + py * l1 * s, kz = A[2] + dz * l1 * c + pz * l1 * s; E_[0] = A[0] + dx * m; E_[1] = A[1] + dy * m; E_[2] = A[2] + dz * m; richt(M1, A[0], A[1], A[2], kx - A[0], ky - A[1], kz - A[2], px, py, pz); richt(M2, kx, ky, kz, E_[0] - kx, E_[1] - ky, E_[2] - kz, px, py, pz); return E_; }

// ---------------- de stof ----------------
// een doek van K kolommen (van zijn linker voorrand achterom naar de rechter voorrand) en R rijen (van zijn hals naar de zoom). vorm(c, r) = [x, y, z] hoe hij hangt als je recht staat, met y = 0 de grond en z vooruit. De bovenste twee rijen zitten vast aan zijn schouders
export class Doek {
  constructor({ K, R, vorm, stijf = 15, zwaar = 9.8, rem = 2.1, vast = 2 }) {
    this.K = K; this.R = R; this.n = K * R; this.vast = vast; this.stijf = stijf; this.zwaar = zwaar; this.rem = rem; const n = this.n, F = this.vormP = new Float64Array(n * 3); for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) F.set(vorm(c, r), (r * K + c) * 3);
    this.P = new Float64Array(n * 3); this.V = new Float64Array(n * 3); this.O = new Float64Array(n * 3); this.G = new Float64Array(n * 3); this.S0 = new Float64Array(n * 3); this.t = 0; this.los = true;
    /* wat even lang blijft: langs de draad, dwars, en schuin. trek = hoe hard hij terugtrekt als hij te lang is, druk = hoe hard hij duwt als hij te kort is */ const L = [], af = (a, b) => Math.hypot(F[a * 3] - F[b * 3], F[a * 3 + 1] - F[b * 3 + 1], F[a * 3 + 2] - F[b * 3 + 2]), bij = (a, b, trek, druk) => { const wa = a < K * vast ? 0 : 1, wb = b < K * vast ? 0 : 1; if (wa + wb) L.push([a, b, af(a, b), trek, druk, wa / (wa + wb), wb / (wa + wb)]); };
    for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) { const i = r * K + c; if (r < R - 1) bij(i, i + K, 1, .5); if (c < K - 1 && r >= vast) bij(i, i + 1, .9, .22); if (r < R - 1 && c < K - 1) { bij(i, i + K + 1, .35, .05); bij(i + 1, i + K, .35, .05); } if (r < R - 2) bij(i, i + 2 * K, .1, .22); }
    this.nL = L.length; this.lI = new Int16Array(L.flatMap(q => [q[0] * 3, q[1] * 3])); this.lG = new Float64Array(L.flatMap(q => q.slice(2)));
  }
  // zet hem meteen goed: zonder beweging op de plek waar hij hoort
  neer() { this.P.set(this.G); this.S0.set(this.G); this.V.fill(0); this.los = false; }
  // G = waar elk punt het liefst hangt (gezet door de mens). caps = [ax, ay, az, bx, by, bz, r, vanRij, totRij]: benen, armen, een zak. grond = hoe hoog de grond is, wind = [x, z]
  stap(dt, caps, grond, wind, sub, ronde = 3) {
    if (dt <= 0) return; if (this.los) { this.neer(); return; } const { P, V, O, G, S0, K, n, vast, lI, lG, nL } = this, nv = K * vast * 3, h = dt / sub, dem = Math.exp(-this.rem * h), k = this.stijf * h, z = this.zwaar * h; { const dx = P[0] - G[0], dy = P[1] - G[1], dz = P[2] - G[2]; if (dx * dx + dy * dy + dz * dz > 1.2) { this.neer(); return; } } this.t += dt; const t = this.t;
    for (let s = 1; s <= sub; s++) {
      const u = s / sub; for (let i = 0; i < nv; i++) P[i] = S0[i] + (G[i] - S0[i]) * u;
      for (let i = vast * K, j = nv; i < n; i++, j += 3) { const c = i % K, r = (i / K | 0) / (this.R - 1), w = r * (.55 + .45 * Math.sin(t * 2.1 - r * 2.6 + c * .55) + .25 * Math.sin(t * 4.7 + c * 1.3 - r * 3.4)) * h; V[j] = (V[j] + (G[j] - P[j]) * k + wind[0] * w) * dem; V[j + 1] = (V[j + 1] + (G[j + 1] - P[j + 1]) * k - z * .35) * dem; V[j + 2] = (V[j + 2] + (G[j + 2] - P[j + 2]) * k + wind[1] * w) * dem; O[j] = P[j]; O[j + 1] = P[j + 1]; O[j + 2] = P[j + 2]; P[j] += V[j] * h; P[j + 1] += V[j + 1] * h; P[j + 2] += V[j + 2] * h; }
      for (let it = 0; it < ronde; it++) for (let q = 0, a = 0, b = 0; q < nL; q++, a += 2, b += 5) { const i = lI[a], j = lI[a + 1], dx = P[j] - P[i], dy = P[j + 1] - P[i + 1], dz = P[j + 2] - P[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = l - lG[b], f = e / l * (e > 0 ? lG[b + 1] : lG[b + 2]), fa = f * lG[b + 3], fb = f * lG[b + 4]; P[i] += dx * fa; P[i + 1] += dy * fa; P[i + 2] += dz * fa; P[j] -= dx * fb; P[j + 1] -= dy * fb; P[j + 2] -= dz * fb; }
      for (const q of caps) { const dx = q[3] - q[0], dy = q[4] - q[1], dz = q[5] - q[2], l2 = 1 / (dx * dx + dy * dy + dz * dz + 1e-9), r = q[6], r2 = r * r, j1 = Math.min(n, q[8] * K) * 3; for (let j = Math.max(vast, q[7]) * K * 3; j < j1; j += 3) { const px = P[j] - q[0], py = P[j + 1] - q[1], pz = P[j + 2] - q[2]; let e = (px * dx + py * dy + pz * dz) * l2; e = e < 0 ? 0 : e > 1 ? 1 : e; const x = px - dx * e, y = py - dy * e, w = pz - dz * e, d2 = x * x + y * y + w * w; if (d2 >= r2 || d2 < 1e-9) continue; const f = r / Math.sqrt(d2) - 1; P[j] += x * f; P[j + 1] += y * f; P[j + 2] += w * f; } }
      const g = grond + .012; for (let j = nv; j < n * 3; j += 3) { if (P[j + 1] < g) P[j + 1] = g; let x = (P[j] - O[j]) / h, y = (P[j + 1] - O[j + 1]) / h, w = (P[j + 2] - O[j + 2]) / h; const m = x * x + y * y + w * w; if (m > 64) { const f = 8 / Math.sqrt(m); x *= f; y *= f; w *= f; } V[j] = x; V[j + 1] = y; V[j + 2] = w; }
    }
    S0.set(G);
  }
}
