// De jas van Don Smolder als stof: een raster van knopen (kolommen van zijn linkerrand achterom naar de rechter, rijen van zijn schouders naar de zoom) dat in de wereld hangt.
// Zijn schouders dragen hem. Lager trekt elke knoop met steeds minder kracht naar zijn plek, dus hij zwaait na, waait mee en ligt om zijn benen. Het laken (gemaakt in blender/smolder.py) hangt met u, v en h aan die knopen.
import * as T from 'three';
const H = 1 / 120, KRACHT = [0, 0, 0, 900, 300, 165, 100, 66, 46, 36], klem = (x, a, b) => x < a ? a : x > b ? b : x; // hoe hard een rij naar zijn plek trekt (0 = zit vast)
const LIG = .6, STIL = new T.Vector3();
export class Jas {
  constructor(d, mat) {
    const { nr, nc, knoop, uvh, kleur } = d, n = nr * nc, V = uvh.length / 3; Object.assign(this, { nr, nc, n, V, rest: 0, t: 0, eerst: true }); this.r0 = knoop.map(p => new T.Vector3(...p)); this.P = new Float64Array(n * 3); this.O = new Float64Array(n * 3); this.D = new Float64Array(n * 3); this.N = new Float64Array(n * 3);
    const L = this.L = [], add = (a, b, k) => L.push([a, b, this.r0[a].distanceTo(this.r0[b]), k]); for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const i = r * nc + c; if (c < nc - 1) add(i, i + 1, .5); if (r < nr - 1) add(i, i + nc, 1); if (c < nc - 1 && r < nr - 1) { add(i, i + nc + 1, .25); add(i + 1, i + nc, .25); } if (r < nr - 2) add(i, i + 2 * nc, .12); if (c < nc - 2) add(i, i + 2, .08); }
    this.ij = new Uint16Array(V * 4); /* drie keer zo groot: waar het punt in P begint */ this.g4 = new Float32Array(V * 4); this.h = new Float32Array(V); for (let i = 0; i < V; i++) { const u = klem(uvh[3 * i], 0, nc - 1), v = klem(uvh[3 * i + 1], 0, nr - 1), c = Math.min(nc - 2, Math.floor(u)), r = Math.min(nr - 2, Math.floor(v)), a = u - c, b = v - r; this.ij.set([3 * (r * nc + c), 3 * (r * nc + c + 1), 3 * ((r + 1) * nc + c), 3 * ((r + 1) * nc + c + 1)], i * 4); this.g4.set([(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b], i * 4); this.h[i] = uvh[3 * i + 2]; }
    const g = this.geo = new T.BufferGeometry(); this.pos = new Float32Array(V * 3); this.nor = new Float32Array(V * 3); g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(this.nor, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(kleur), 3)); this.mesh = new T.Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  // doel(i, uit) = waar knoop i zou hangen als de jas van plank was. bol = [{ a, b, r }]: benen en handen waar hij omheen valt. wind = v3
  stap(dt, doel, bol, wind) {
    const { P, O, D, n, nc, nr } = this, q = new T.Vector3(); for (let i = 0; i < n; i++) { doel(i, q); D[3 * i] = q.x; D[3 * i + 1] = q.y; D[3 * i + 2] = q.z; }
    if (this.eerst) { P.set(D); O.set(D); this.eerst = false; this.zitT = 0; this.ligt = null; } this.t += dt;
    /* Zit hij, dan ligt zijn jas: hij zakt even op zijn plek, en daarna verschuift hij alleen nog mee met zijn lijf. Niets wappert of trilt dan nog (de eigenaar vroeg dat). Boven gaat hij helemaal mee, de zoom op de zitting bijna niet */
    if (this.steun) { if ((this.zitT += dt) > LIG && !this.ligt) { const som = new Float64Array(3 * n), van = Float64Array.from(P); for (let k = 0; k < 300; k++) { this.rest = H; this.tik(bol, STIL); if (k >= 180) for (let i = 0; i < 3 * n; i++) som[i] += P[i] / 120; } this.ligt = { som, van, D: Float64Array.from(D) }; }
      if (this.ligt) { const L = this.ligt, u = klem((this.zitT - LIG) / .5, 0, 1), z = u * u * (3 - 2 * u); for (let r = 0; r < nr; r++) { const w = r < 4 ? 1 : 1 - .8 * (r - 3) / (nr - 4); for (let i = 3 * r * nc; i < 3 * (r + 1) * nc; i++) { const d = (D[i] - L.D[i]) * w; O[i] = P[i] = L.van[i] + d + (L.som[i] - L.van[i]) * z; } } this.rest = 0; return; } wind = STIL; }
    this.rest = Math.min(this.rest + dt, 6 * H); this.tik(bol, wind);
  }
  // de stof zelf, in vaste stapjes van H
  tik(bol, wind) {
    const { P, O, D, n, nc, nr } = this; while (this.rest >= H) {
      this.rest -= H; const rem = Math.exp(-(this.steun ? 13 : 3.2) * H) /* zit hij, dan ligt zijn jas op de zitting: die zwaait niet na */; for (let r = 0; r < nr; r++) { const k = KRACHT[r]; for (let c = 0; c < nc; c++) {
        const i = 3 * (r * nc + c); if (!k) { for (let x = 0; x < 3; x++) { O[i + x] = P[i + x]; P[i + x] = D[i + x]; } continue; }
        const rand = Math.min(c, nc - 1 - c), los = rand === 0 ? .62 : rand === 1 ? .8 : 1, w = 2.7 * (r / (nr - 1)) ** 2, fl = .85 + .65 * Math.sin(this.t * 2.6 + c * .7 - r * .35) + .45 * Math.sin(this.t * 5.1 + c * 1.9 + r), a = [wind.x * w * fl, .25 * w * Math.abs(wind.x) * Math.sin(this.t * 3 + c), wind.z * w * fl]; // de rand waait het meest, met vlagen
        for (let x = 0; x < 3; x++) { const p = P[i + x], v = (p - O[i + x]) * rem; O[i + x] = p; P[i + x] = p + klem(v, -.09, .09) + (k * los * (D[i + x] - p) + a[x]) * H * H; }
      } }
      for (let it = 0; it < 2; it++) for (const [a, b, l, s] of this.L) { const i = 3 * a, j = 3 * b, x = P[j] - P[i], y = P[j + 1] - P[i + 1], z = P[j + 2] - P[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, e = d > l ? (d - l) / d * .5 * s : (d - l) / d * .5 * s * .35, va = a < 3 * nc, vb = b < 3 * nc; if (va && vb) continue; const ka = va ? 0 : vb ? 2 : 1, kb = vb ? 0 : va ? 2 : 1; P[i] += x * e * ka; P[i + 1] += y * e * ka; P[i + 2] += z * e * ka; P[j] -= x * e * kb; P[j + 1] -= y * e * kb; P[j + 2] -= z * e * kb; }
      for (let i = 3 * nc * 3; i < 3 * n; i += 3) { for (const B of bol) { const bx = B.b.x - B.a.x, by = B.b.y - B.a.y, bz = B.b.z - B.a.z, u = klem(((P[i] - B.a.x) * bx + (P[i + 1] - B.a.y) * by + (P[i + 2] - B.a.z) * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1), x = P[i] - B.a.x - bx * u, y = P[i + 1] - B.a.y - by * u, z = P[i + 2] - B.a.z - bz * u, d = Math.sqrt(x * x + y * y + z * z); if (d < B.r && d > 1e-5) { const f = (B.r - d) / d * .5; P[i] += x * f; P[i + 1] += y * f * .3; P[i + 2] += z * f; } } if (this.steun) this.steun(P, i); /* hij zit: zie zetel.js */ else if (P[i + 1] < (this.grond ?? .04)) P[i + 1] = this.grond ?? .04; }
    }
  }
  beeld() {
    const { P, N, n, nc, nr, ij, g4, h, pos, nor, V } = this; for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) { const i = r * nc + c, a = 3 * (r ? i - nc : i), b = 3 * (r < nr - 1 ? i + nc : i), d = 3 * (c ? i - 1 : i), e = 3 * (c < nc - 1 ? i + 1 : i), vx = P[b] - P[a], vy = P[b + 1] - P[a + 1], vz = P[b + 2] - P[a + 2], ux = P[e] - P[d], uy = P[e + 1] - P[d + 1], uz = P[e + 2] - P[d + 2], x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux, l = Math.sqrt(x * x + y * y + z * z) || 1; N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l; }
    for (let i = 0, k = 0, o = 0; i < V; i++, k += 4, o += 3) { const w = g4[k], w1 = g4[k + 1], w2 = g4[k + 2], w3 = g4[k + 3], j = ij[k], j1 = ij[k + 1], j2 = ij[k + 2], j3 = ij[k + 3], H_ = h[i], a = w * N[j] + w1 * N[j1] + w2 * N[j2] + w3 * N[j3], b = w * N[j + 1] + w1 * N[j1 + 1] + w2 * N[j2 + 1] + w3 * N[j3 + 1], c = w * N[j + 2] + w1 * N[j1 + 2] + w2 * N[j2 + 2] + w3 * N[j3 + 2], l = Math.sqrt(a * a + b * b + c * c) || 1, x = a / l, y = b / l, z = c / l; pos[o] = w * P[j] + w1 * P[j1] + w2 * P[j2] + w3 * P[j3] + x * H_; pos[o + 1] = w * P[j + 1] + w1 * P[j1 + 1] + w2 * P[j2 + 1] + w3 * P[j3 + 1] + y * H_; pos[o + 2] = w * P[j + 2] + w1 * P[j1 + 2] + w2 * P[j2 + 2] + w3 * P[j3 + 2] + z * H_; nor[o] = x; nor[o + 1] = y; nor[o + 2] = z; }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
