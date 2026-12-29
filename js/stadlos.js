// De lichte spullen op straat (LOS in stadkaart.js): een zak, een doos, een stoel, een schoen, een blikje. Loopt hij ertegenaan, dan schuiven ze weg. Sprint hij, dan vliegen, tollen en rollen ze, met een klein tikje.
// Goedkoop: alles ligt samen in een paar grote vormen (Korf.ding in stadbak.js). Alleen wat binnen een paar meter ligt of nog beweegt wordt uitgerekend, en alleen die paar hoekpunten gaan opnieuw naar de grafische kaart. Ze zitten niet in de wereld van Rapier: de haak, de camera en de grond merken er dus niets van.
import { hoog, opWeg } from './stadkaart.js';
import { LOSMAAT } from './stadspul.js';
import { LICHT } from './stadbak.js';
import { knip, moe } from './knip.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), VAKJE = 5, HELD = .27, VOET = .98; // hoe dik de held is, en hoe hoog zijn midden boven zijn voeten zit
const keer = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], om = (x, y, z, h) => { const l = Math.hypot(x, y, z) || 1, s = Math.sin(h / 2) / l; return [x * s, y * s, z * s, Math.cos(h / 2)]; };
const matrix = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];

export class Los {
  // lijst = de dingen zoals achtergelaten() ze getekend heeft, met hun plek in de grote vorm
  constructor(lijst) {
    knip(this.bouw_Los(...arguments));
  }
  *bouw_Los(lijst) {
    this.L = lijst.filter(o => o.vak?.mesh); this.bakje = new Map(); this.wakker = new Set(); this.was = null; this.zag = null; // zag(soort, hard, plek) is voor het geluid
    for (const o of this.L) { if (moe()) yield; const P = o.P = o.vak.mesh.geometry.attributes.position.array.slice(o.van * 3, o.tot * 3), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < P.length; i++) { if (!(i & 63) && moe()) yield; lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); } const m = lo.map((v, i) => (v + hi[i]) / 2); for (let i = 0; i < P.length; i++) { if (!(i & 63) && moe()) yield; P[i] -= m[i % 3]; } const mid = o.vak.mid; o.p = m.map((v, i) => v + mid[i]); o.thuis = [...o.p]; o.e = lo.map((v, i) => (hi[i] - v) / 2); o.r = Math.min(.42, (o.e[0] + o.e[2]) / 2); o.op = o.p[1] - o.e[1] - hoog(o.p[0], o.p[2]); o.v = [0, 0, 0]; o.q = [0, 0, 0, 1]; o.stil = true; Object.assign(o, { M: LOSMAAT[o.s] }); this.leg(o); }
  }
  sleutel(x, z) { return Math.floor((x + 200) / VAKJE) * 1000 + Math.floor((z + 200) / VAKJE); }
  leg(o) { const k = this.sleutel(o.p[0], o.p[2]); if (k === o.k) return; this.bakje.get(o.k)?.delete(o); let b = this.bakje.get(k); if (!b) this.bakje.set(k, b = new Set()); b.add(o); o.k = k; }
  // de botswereld, om te weten waar een muur staat. weg = waar de stad in de wereld ligt
  wereld(R, w, weg) { this.w = w; this.weg = weg; this.straal = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }); this.vlag = R.QueryFilterFlags.ONLY_FIXED | R.QueryFilterFlags.EXCLUDE_SENSORS; }
  muur(o, dx, dz, l) { if (!this.w) return null; const r = this.straal; r.origin.x = o.p[0] + this.weg[0]; r.origin.y = o.p[1] + this.weg[1] + Math.max(0, .20 - o.e[1]); r.origin.z = o.p[2] + this.weg[2]; r.dir.x = dx; r.dir.y = 0; r.dir.z = dz; const h = this.w.castRayAndGetNormal(r, l + o.r, false, this.vlag); return h && Math.abs(h.normal.y) < .7 ? { t: h.timeOfImpact, x: h.normal.x, z: h.normal.z } : null; }
  // alles weer waar het lag
  terug() { for (const o of this.L) if (o.p.some((v, i) => Math.abs(v - o.thuis[i]) > .001)) { o.p = [...o.thuis]; o.q = [0, 0, 0, 1]; o.v = [0, 0, 0]; o.stil = true; this.leg(o); this.teken(o); } this.wakker.clear(); }
  // held = zijn midden in maten van de stad, auto = waar de auto is (stad.verkeer.stand())
  stap(dt, held, auto) {
    if (held) { if (!this.waarHeld) this.waarHeld = LICHT.wie.value; this.waarHeld.set(held.x, held.y, held.z); /* in maten van de stad, net als w in de shader: met weg erbij week er nooit een doek */ } if (dt <= 0 || dt > .1) { this.was = held ? { x: held.x, z: held.z } : null; return; }
    if (held) { const vx = this.was ? (held.x - this.was.x) / dt : 0, vz = this.was ? (held.z - this.was.z) / dt : 0, snel = Math.hypot(vx, vz), voet = held.y - VOET; if (snel < 40 && this.was) { const i = Math.floor((held.x + 200) / VAKJE), j = Math.floor((held.z + 200) / VAKJE); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const B = this.bakje.get((i + a) * 1000 + j + b); if (B) for (const o of B) this.duw(o, held.x, held.z, vx, vz, snel, voet); } } this.was = { x: held.x, z: held.z }; }
    if (!this.wakker.size) return; const W = [...this.wakker]; for (const o of W) { if (auto) this.rijdt(o, auto); this.beweeg(o, Math.min(dt, 1 / 30), W); } }
  duw(o, x, z, vx, vz, snel, voet) {
    const dx = o.p[0] - x, dz = o.p[2] - z, D = HELD + o.r * .92, d = Math.hypot(dx, dz); if (d >= D || voet > o.p[1] + o.e[1] * .7 || voet + 1.8 < o.p[1] - o.e[1]) return; let nx = dx / (d || 1), nz = dz / (d || 1); if (d < .02) { nx = snel > .1 ? vx / snel : 1; nz = snel > .1 ? vz / snel : 0; }
    const tegen = vx * nx + vz * nz - o.v[0] * nx - o.v[2] * nz; if (tegen > 0) { const k = o.M.doet === 'rol' ? 1.25 : 1.05; o.v[0] += nx * tegen * k + vx * .10; o.v[2] += nz * tegen * k + vz * .10; { const v = Math.hypot(o.v[0], o.v[2]), top = Math.min(o.M.top, snel * 1.3 + .6); if (v > top) { o.v[0] *= top / v; o.v[2] *= top / v; } } const hard = klem((snel - 2.2) / 5, 0, 1); if (snel > 3.2 && o.v[1] < .4) o.v[1] = (o.M.doet === 'rol' ? 1.1 + 1.5 * hard : .5 + .8 * hard); if ((o.tik || 0) <= 0) { o.tik = .22; this.zag?.(o.s, .25 + .75 * hard, o.p); } }
    /* nooit door hem heen: hij schuift tot naast zijn been, en als daar een muur is langs de muur weg */ const e = D - d, m = this.muur(o, nx, nz, e); if (!m) { o.p[0] += nx * e; o.p[2] += nz * e; } else { const kant = Math.sign(-m.z * dx + m.x * dz) || 1, tx = -m.z * kant, tz = m.x * kant, n = this.muur(o, tx, tz, e + .1); const s = n ? -1 : 1; o.p[0] += tx * e * 1.1 * s; o.p[2] += tz * e * 1.1 * s; o.v[0] += tx * s * (1.2 + snel * .5); o.v[2] += tz * s * (1.2 + snel * .5); }
    o.stil = false; this.wakker.add(o);
  }
  // de auto veegt opzij wat op de weg terechtkwam
  rijdt(o, a) { const X = o.p[0] - a.x, Z = o.p[2] - a.z; if (X * X + Z * Z > 16 || Math.abs(o.p[1] - a.y - .5) > 1.4) return; const c = Math.cos(a.yaw), s = Math.sin(a.yaw), u = X * c - Z * s, v = X * s + Z * c; if (Math.abs(u) > .95 + o.r || Math.abs(v) > 2.3 + o.r) return; const k = Math.sign(u) || 1; o.v[0] = (a.vx || 0) * .7 + c * k * 2.4; o.v[2] = (a.vz || 0) * .7 - s * k * 2.4; if (o.v[1] < .4) o.v[1] = 1.8; o.stil = false; if ((o.tik || 0) <= 0) { o.tik = .3; this.zag?.(o.s, .8, o.p); } }
  // hoe hoog zijn midden boven de grond zit, zoals hij nu gedraaid is
  half(o, R) { return Math.abs(R[3]) * o.e[0] + Math.abs(R[4]) * o.e[1] + Math.abs(R[5]) * o.e[2]; }
  beweeg(o, dt, W) {
    o.tik = Math.max(0, (o.tik || 0) - dt); if (o.stil) { if (o.tik <= 0 && !(o.opWeg = opWeg(o.p[0], o.p[2]) > 0)) this.wakker.delete(o); return; }
    const { M } = o; let R = matrix(o.q), h = this.half(o, R), grond = hoog(o.p[0], o.p[2]) + h, los = o.p[1] > grond + .015; const v = Math.hypot(o.v[0], o.v[2]);
    /* de muur: afketsen, en langs de muur door */ if (v > .02) { const l = v * dt, m = this.muur(o, o.v[0] / v, o.v[2] / v, l); let f = 1; if (m) { f = klem((m.t - o.r) / Math.max(l, 1e-4), 0, 1); const n = o.v[0] * m.x + o.v[2] * m.z; if (n < 0) { if (n < -1.2 && o.tik <= 0) { o.tik = .2; this.zag?.(o.s, klem(-n / 8, .1, .6), o.p); } o.v[0] -= m.x * n * 1.3; o.v[2] -= m.z * n * 1.3; } } o.p[0] += o.v[0] * dt * f; o.p[2] += o.v[2] * dt * f; }
    /* niet in elkaar */ for (const q of W) if (q !== o && Math.abs(q.p[0] - o.p[0]) < 1 && Math.abs(q.p[1] - o.p[1]) < .5) { const X = o.p[0] - q.p[0], Z = o.p[2] - q.p[2], d = Math.hypot(X, Z), e = (o.r + q.r) * .85 - d; if (e > 0 && d > .001) { o.v[0] += X / d * e * 14 * dt * 8; o.v[2] += Z / d * e * 14 * dt * 8; } }
    grond = hoog(o.p[0], o.p[2]) + h; if (los || o.v[1] > 0) { o.v[1] -= 9.8 * dt; o.p[1] += o.v[1] * dt; if (o.p[1] <= grond) { o.p[1] = grond; if (o.v[1] < -1.1) { if (o.tik <= 0) { o.tik = .12; this.zag?.(o.s, klem(-o.v[1] / 6, .1, .7), o.p); } o.v[1] *= -.28; } else o.v[1] = 0; } } else { const rem = Math.max(0, 1 - M.rem * dt / Math.max(v, .001)); o.v[0] *= rem; o.v[2] *= rem; o.p[1] += klem(grond - o.p[1], -2 * dt, 6 * dt); }
    const nu = Math.hypot(o.v[0], o.v[2]); if (M.doet === 'rol' && (nu > 1.0 || los && nu > .3)) { /* rollen: om de as dwars op zijn richting */ o.q = keer(om(o.v[2], 0, -o.v[0], nu * dt / Math.max(.09, (o.e[0] + o.e[1] + o.e[2]) / 3) * .8), o.q); if (o.s !== 'blik') o.q = keer(om(0, 1, 0, dt * nu * .35 * (o.zaad % 2 ? 1 : -1)), o.q); }
    else { /* op een platte kant gaan liggen. Een zak zakt altijd terug op zijn bodem en leunt in de vaart */ R = matrix(o.q); let i = 1; if (M.doet === 'rol') for (const j of [0, 2]) if (Math.abs(R[3 + j]) > Math.abs(R[3 + i])) i = j; const s = R[3 + i] < 0 && M.doet === 'rol' ? -1 : 1, a = [R[i] * s, R[3 + i] * s, R[6 + i] * s], doel = M.doet === 'glij' ? [-o.v[0] * .07, 1, -o.v[2] * .07] : [0, 1, 0], l = Math.hypot(...doel), b = doel.map(q => q / l), c = Math.acos(klem(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)); if (c > .004) o.q = keer(om(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], Math.min(c, dt * (M.doet === 'glij' ? 5 : 9))), o.q); else if (nu < .05 && !los && Math.abs(o.p[1] - grond) < .02) { o.v = [0, 0, 0]; o.stil = true; } if (M.doet === 'glij' && nu > .4) o.q = keer(om(0, 1, 0, dt * nu * .5 * (o.zaad % 2 ? 1 : -1)), o.q); }
    { const l = Math.hypot(...o.q); o.q = o.q.map(q => q / l); } R = matrix(o.q); if (!los) { const g = hoog(o.p[0], o.p[2]) + this.half(o, R); if (o.p[1] < g) o.p[1] = g; } this.leg(o); this.teken(o);
  }
  // zijn hoekpunten op de nieuwe plek zetten, en alleen die opsturen
  teken(o) { const a = o.vak.mesh.geometry.attributes.position, A = a.array, P = o.P, R = matrix(o.q), m = o.vak.mid, x = o.p[0] - m[0], y = o.p[1] - m[1], z = o.p[2] - m[2]; for (let i = 0, j = o.van * 3; i < P.length; i += 3, j += 3) { const p = P[i], q = P[i + 1], r = P[i + 2]; A[j] = x + R[0] * p + R[1] * q + R[2] * r; A[j + 1] = y + R[3] * p + R[4] * q + R[5] * r; A[j + 2] = z + R[6] * p + R[7] * q + R[8] * r; } a.addUpdateRange(o.van * 3, P.length); a.needsUpdate = true; }
}
