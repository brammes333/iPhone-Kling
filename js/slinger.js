// Alles wat aan hem hangt en meebeweegt: haarplukken, sjaal, flappen, tasjes, riempunt. Elk bot is een punt met gewicht aan een veer:
// het punt wil naar zijn rustplek (veer), verliest snelheid (demping), voelt wind en zwaartekracht, en botst tegen hoofd, lijf en grond.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), G = Math.PI / 180;
const _p = v3(), _a = v3(), _b = v3(), _c = v3(), _q = Q(), _r = Q(), _w = Q(), _m = new T.Matrix4(), NEER = v3(0, -1, 0);
// hz = hoe stijf, d = demping (0,35 = een keer doorveren), max = hoogste hoek vanaf zijn kapsel, lucht = hoeveel wind hij vangt, g = 1 als hij vrij hangt
const SOORT = [
  [/^Haar(Pony|Slaap|Oor|Nek)/, { hz: 5.6, d: .36, max: 24, lucht: .055, g: .30, bots: 'haar' }], [/^Haar.*b$/, { hz: 5.0, d: .34, max: 26, lucht: .080, g: .28, bots: 'haar' }], [/^Haar(Kruin3|Kruin5|Zij.2|Achter[23])/, { hz: 5.4, d: .36, max: 21, lucht: .060, g: .28, bots: 'haar' }], [/^Haar/, { hz: 5.8, d: .38, max: 20, lucht: .050, g: .28, bots: 'haar' }],
  [/^SjaalV/, { hz: 3.0, d: .42, max: 40, lucht: .08, g: .7, bots: 'lijf' }], [/^SjaalK/, { hz: 3.0, d: .42, max: 34, lucht: .10, g: .7, bots: 'lijf' }], [/^Sjaal/, { hz: 3.6, d: .45, max: 22, lucht: .07, g: .4 }],
  [/^Tab(Left|Right)$/, { hz: .9, d: .30, max: 100, lucht: .10, g: 1, bots: 'been' }], [/^TabBack2/, { hz: 1.0, d: .30, max: 70, lucht: .16, g: 1, bots: 'been' }], [/^TabBack/, { hz: 1.0, d: .32, max: 80, lucht: .14, g: 1, bots: 'been' }],
  [/^Flap.*2$/, { hz: 1.5, d: .30, max: 60, lucht: .16, g: .9, bots: 'been' }], [/^Flap/, { hz: 1.6, d: .32, max: 75, lucht: .12, g: .9, bots: 'been' }], [/^(Heup)?[Tt]as/, { hz: 3.4, d: .34, max: 22, lucht: 0, g: .8 }], [/^Blad/, { hz: 1.6, d: .26, max: 55, lucht: .01, g: 1, bots: 'been' }], [/^Riem/, { hz: 1.4, d: .26, max: 65, lucht: .06, g: 1, bots: 'been' }],
];
export class Slingers {
  constructor(L, top, g) {
    this.L = L; this.g = g; this.top = top; this.l = []; const kind = {}; for (const n in L.b) { const s = SOORT.find(([r]) => r.test(n)); if (!s) continue; const o = L.b[n].parent.name, t = top[n]; if (!t) continue; const d0 = v3(...t).sub(L.plek0[n]), len = d0.length(), hz = s[1].hz * (n.startsWith('Haar') ? klem(Math.sqrt(.10 / len), .8, 1.25) : 1); (kind[o] ??= []).push(n);
      this.l.push({ n, o, bot: L.b[n], k: { ...s[1], w: 2 * Math.PI * hz }, len, d0, r0: d0.clone().normalize(), b0: L.plek0[n].clone().sub(L.plek0[o]), p: v3(), v: v3(), B: v3(), B0: v3(), R: v3(), R0: v3(), vR: v3(), W: Q(), haar: n.startsWith('Haar'), vers: true, hoek: 0 }); }
    this.l.sort((a, b) => (kind[a.o] ? 0 : 0) || (this.diep(a.n) - this.diep(b.n))); this.hoofd = v3(); this.wind = v3(); this.sjaalYaw = 0; this.eigen = new Set(this.l.map(s => s.bot)); this.aan_ = new Map(); for (const s of this.l) { const o = L.b[s.o]; if (this.eigen.has(o)) continue; if (!this.aan_.has(o)) this.aan_.set(o, []); this.aan_.get(o).push(s.bot); }
  }
  // Terwijl zijn houding uitgerekend wordt gaat three.js ruim twintig keer al zijn botten langs, ook die van zijn haar, sjaal en riem. Die krijgen hun plek pas op het eind: zolang hangen ze even los van hem (hun ouder weten ze nog wel), dan slaat hij ze over
  af() { if (this.er_) return; this.er_ = true; for (const o of this.aan_.keys()) { const K = o.children; let j = 0; for (const k of K) if (!this.eigen.has(k)) K[j++] = k; K.length = j; } }
  vast() { if (!this.er_) return; this.er_ = false; for (const [o, L] of this.aan_) o.children.push(...L); }
  // zijn stand als een rij getallen, en terug (zie cape.js)
  groot() { return 1 + this.l.length * 18; }
  bewaar(w) { const { a: A } = w; let i = w.i; A[i++] = this.sjaalYaw; for (const s of this.l) { for (const v of [s.p, s.v, s.B0, s.R0]) { A[i++] = v.x; A[i++] = v.y; A[i++] = v.z; } A[i++] = s.vers ? 1 : 0; A[i++] = s.hoek; const q = s.bot.quaternion; A[i++] = q.x; A[i++] = q.y; A[i++] = q.z; A[i++] = q.w; } w.i = i; }
  herstel(w) { const { a: A } = w; let i = w.i; this.sjaalYaw = A[i++]; this.stand = A; for (const s of this.l) { for (const v of [s.p, s.v, s.B0, s.R0]) { v.x = A[i++]; v.y = A[i++]; v.z = A[i++]; } s.vers = A[i++] > 0; s.hoek = A[i++]; s.qi = i; i += 4; } w.i = i; }
  // de botten zetten zoals de laatste stand ze heeft
  botten() { const A = this.stand; if (!A) return; for (const s of this.l) { const o = this.L.b[s.o], b = s.bot; b.quaternion.fromArray(A, s.qi); b.position.copy(this.L.lok0[s.n]); b.updateMatrix(); b.matrixWorld.multiplyMatrices(o.matrixWorld, b.matrix); } }
  // het midden van zijn hoofd (daar kijkt de camera naar)
  hoofdNu() { const L = this.L, H = L.b.Head; H.getWorldQuaternion(_q).multiply(L.inv.Head); return this.hoofd.set(0, .115, .004).applyQuaternion(_q).add(_p.setFromMatrixPosition(H.matrixWorld)); }
  diep(n) { let d = 0; for (let b = this.L.b[n]; b; b = b.parent) d++; return d; }
  wis() { for (const s of this.l) s.vers = true; }
  // caps = hoofd, romp en benen als capsules {a, b, r}; vloer = hoogte onder hem; v = zijn snelheid; yaw = hoe ver hij rondkijkt
  stap(dt, { caps, vloer: laag, kop = laag, hoogte = null, wind, yaw = 0 }) {
    if (dt <= 0) return; const L = this.L, n = Math.max(1, Math.min(6, Math.round(dt * 120))), h = dt / n, HC = this.hoofdNu(); this.sjaalYaw += (yaw - this.sjaalYaw) * (1 - Math.exp(-7 * dt)); this.grootste = 0;
    for (const s of this.l) {
      const o = L.b[s.o], k = s.k; let vloer = s.haar ? kop : laag; o.getWorldQuaternion(s.W).multiply(L.inv[s.o]); s.B.copy(s.b0).applyQuaternion(s.W).add(_p.setFromMatrixPosition(o.matrixWorld)); s.R.copy(s.d0); if (s.n.startsWith('Sjaal') && !s.n.startsWith('SjaalV')) s.R.applyQuaternion(_q.setFromAxisAngle(_a.set(0, 1, 0), this.sjaalYaw * .22)); const Rl = _c.copy(s.R).normalize().clone(); s.R.applyQuaternion(s.W); const zwaar = _a.copy(NEER).applyQuaternion(s.W); // waar zijn zwaartekracht in rust al in verwerkt zit
      if (s.vers || s.B.distanceToSquared(s.B0) > 4) { s.p.copy(s.B).add(s.R); s.v.set(0, 0, 0); s.B0.copy(s.B); s.R0.copy(s.R); s.vB = null; s.vers = false; }
      if (hoogte && s.haar) vloer = Math.max(vloer, hoogte(s.B.x + s.R.x, s.B.z + s.R.z), hoogte(s.p.x, s.p.z)); const vT = _b.copy(s.B).add(s.R).sub(s.B0).sub(s.R0).divideScalar(dt), w = k.w, gx = -zwaar.x * this.g * k.g, gy = (-1 - zwaar.y) * this.g * k.g, gz = -zwaar.z * this.g * k.g, plat = s.B.y + s.R.y < vloer + .012 || s.B0.y + s.R0.y < vloer + .012, mx = plat ? 82 : k.max, cos = Math.cos(mx * G), sinM = Math.sin(mx * G), tx = vT.x, ty = vT.y, tz = vT.z; let hoek = 0;
      for (let i = 1; i <= n; i++) {
        const u = i / n, bx = s.B0.x + (s.B.x - s.B0.x) * u, by = s.B0.y + (s.B.y - s.B0.y) * u, bz = s.B0.z + (s.B.z - s.B0.z) * u, rx = s.R0.x + (s.R.x - s.R0.x) * u, ry = s.R0.y + (s.R.y - s.R0.y) * u, rz = s.R0.z + (s.R.z - s.R0.z) * u, p = s.p, v = s.v;
        const uo = (i - 1) / n, ex_ = s.B0.x + s.R0.x + (s.B.x - s.B0.x + s.R.x - s.R0.x) * uo - p.x, ey_ = s.B0.y + s.R0.y + (s.B.y - s.B0.y + s.R.y - s.R0.y) * uo - p.y, ez_ = s.B0.z + s.R0.z + (s.B.z - s.B0.z + s.R.z - s.R0.z) * uo - p.z, w2 = w * w * (s.haar ? 1 + 22 * (ex_ * ex_ + ey_ * ey_ + ez_ * ez_) / (s.len * s.len) : 1), ax = wind.x - v.x, ay = wind.y - v.y, az = wind.z - v.z, al = k.lucht * Math.min(14, Math.sqrt(ax * ax + ay * ay + az * az)) / Math.max(.06, s.len) * (s.haar ? .78 : 1.15);
        // veer en demping samen opgelost (blijft ook bij 20 beelden per seconde rustig)
        const D = 1 + h * (2 * k.d * w + al) + h * h * w2, f = (P, T_, V, VT, A, g) => (V + h * (w2 * (T_ - P) + 2 * k.d * w * VT + al * A + g)) / D; v.x = f(p.x, bx + rx, v.x, tx, wind.x, gx); v.y = f(p.y, by + ry, v.y, ty, wind.y, gy); v.z = f(p.z, bz + rz, v.z, tz, wind.z, gz);
        const x0 = p.x, y0 = p.y, z0 = p.z; p.addScaledVector(v, h);
        for (let it = 0; it < 2; it++) {
          if (k.bots === 'haar') { // hoofd: niet dieper dan zijn kapsel; schouders en grond
            const dx = p.x - HC.x, dy = p.y - HC.y, dz = p.z - HC.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), wx = bx + rx - HC.x, wy = by + ry - HC.y, wz = bz + rz - HC.z, min = Math.sqrt(wx * wx + wy * wy + wz * wz) * .955; if (d < min && d > 1e-4) { const f = min / d; p.set(HC.x + dx * f, HC.y + dy * f, HC.z + dz * f); }
            this.uit(p, caps[1], .02);
          } else if (k.bots) { for (const c of caps) if (k.bots === 'been' ? c.been : !c.been && c.A !== 'Head') { this.uit(p, c, .012); _a.set(bx + (p.x - bx) * .6, by + (p.y - by) * .6, bz + (p.z - bz) * .6); const e = this.uit(_a, c, .010); if (e) { p.x = bx + (_a.x - bx) / .6; p.y = by + (_a.y - by) / .6; p.z = bz + (_a.z - bz) / .6; } } }
          if (p.y < vloer + .012) p.y = vloer + .012;
          // lengte ligt vast, en de hoek vanaf zijn rust heeft een grens
          let dx = p.x - bx, dy = p.y - by, dz = p.z - bz, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, rl = Math.sqrt(rx * rx + ry * ry + rz * rz); dx /= l; dy /= l; dz /= l; const c = (dx * rx + dy * ry + dz * rz) / rl;
          if (c < cos) { const qx = rx / rl, qy = ry / rl, qz = rz / rl; let nx = dx - qx * c, ny = dy - qy * c, nz = dz - qz * c; const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1e-6, sn = sinM / nl; dx = qx * cos + nx * sn; dy = qy * cos + ny * sn; dz = qz * cos + nz * sn; hoek = mx; } else hoek = Math.acos(Math.min(1, c)) / G;
          p.set(bx + dx * s.len, by + dy * s.len, bz + dz * s.len);
        }
        v.set((p.x - x0) / h, (p.y - y0) / h, (p.z - z0) / h); { const qx = v.x - tx, qy = v.y - ty, qz = v.z - tz, vl = Math.sqrt(qx * qx + qy * qy + qz * qz), m = s.len * 30; if (vl > m) { const f = m / vl; v.set(tx + qx * f, ty + qy * f, tz + qz * f); p.set(x0 + v.x * h, y0 + v.y * h, z0 + v.z * h); const ax_ = p.x - bx, ay_ = p.y - by, az_ = p.z - bz, l = s.len / (Math.sqrt(ax_ * ax_ + ay_ * ay_ + az_ * az_) || 1); p.set(bx + ax_ * l, by + ay_ * l, bz + az_ * l); if (p.y < vloer + .01) p.y = vloer + .01; } }
      }
      s.hoek = plat ? Math.min(hoek, k.max) : hoek; if (s.haar && hoek > this.grootste) this.grootste = hoek; s.B0.copy(s.B); s.R0.copy(s.R);
      _a.copy(s.p).sub(s.B).normalize(); _b.copy(s.r0).applyQuaternion(s.W); _r.setFromUnitVectors(_b, _a).multiply(s.W); // wereldstand van het bot
      o.getWorldQuaternion(_w).invert(); s.bot.quaternion.copy(_w).multiply(_r).multiply(L.rust[s.n]); s.bot.position.copy(L.lok0[s.n]); s.bot.updateMatrix(); s.bot.matrixWorld.multiplyMatrices(o.matrixWorld, s.bot.matrix); for (const c of s.bot.children) c.updateMatrixWorld(true);
    }
  }
  uit(p, c, extra) { _p.subVectors(c.b, c.a); const t = klem(_c.subVectors(p, c.a).dot(_p) / Math.max(1e-9, _p.lengthSq()), 0, 1); _c.copy(c.a).addScaledVector(_p, t); _p.subVectors(p, _c); const d = _p.length(), r = c.r + extra; if (d >= r || d < 1e-5) return 0; p.copy(_c).addScaledVector(_p, r / d); return r - d; }
}
