// Evenwicht: waar is zijn zwaartepunt, waar is zijn steun, en wat doen romp, armen en voeten daaraan.
// Omgekeerde slinger met een steunvlak: het punt x + v / w0 moet boven de voeten blijven (Hof, 2008). Eerst de enkels, dan heup en armen, dan een stap.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), zacht = (r, dt) => 1 - Math.exp(-r * dt), _a = v3(), _b = v3();
// massa per lichaamsdeel (deel van 60 kg) en waar het zwaartepunt op dat stuk zit
const DEEL = [['Hips', 'Neck', .497, .44], ['Neck2', 'Head', .081, 1.6], ...['Left', 'Right'].flatMap(k => [[k + 'UpperArm', k + 'LowerArm', .028, .44], [k + 'LowerArm', k + 'Hand', .016, .43], [k + 'Hand', k + 'Palm', .006, 1], [k + 'UpperLeg', k + 'LowerLeg', .100, .43], [k + 'LowerLeg', k + 'Foot', .0465, .43], [k + 'Foot', k + 'Mid', .0145, .5]])];
export function zwaartepunt(L, uit = v3()) { uit.set(0, 0, 0); let m = 0; for (const [a, b, w, t] of DEEL) { L.plek(a, _a); L.plek(b, _b); uit.addScaledVector(_a.lerp(_b, t), w); m += w; } return uit.multiplyScalar(1 / m); }

const W2 = 10.3, W = Math.sqrt(W2); // w0^2 = g / hoogte van het zwaartepunt
export class Evenwicht {
  constructor() { this.zaad = 11; this.wis(); }
  wis() { this.x = this.z = this.vx = this.vz = 0; this.uit = { x: 0, z: 0 }; this.ruis = 0; this.ruisD = 0; this.rt = 0; this.gv = null; this.stap_ = null; }
  rnd() { this.zaad = this.zaad * 16807 % 2147483647; return this.zaad / 1073741823.5 - 1; }
  duw(x, z) { this.vx = klem(this.vx + x, -1.2, 1.2); this.vz = klem(this.vz + z, -1.2, 1.2); }
  // o: aan, as (richting waarlangs hij staat), hl (halve steun langs), hz (halve steun opzij), a (versnelling), g (grond), balk, vh
  stap(dt, o) {
    if (!o.aan) { const k = zacht(9, dt); this.x -= this.x * k; this.z -= this.z * k; this.vx -= this.vx * k; this.vz -= this.vz * k; this.uit.x -= this.uit.x * k; this.uit.z -= this.uit.z * k; this.gv = null; this.stap_ = null; return; }
    let dx = -o.a.x * .06, dz = -o.a.z * .06; const g = o.g; if (g?.lijf) { const v = g.v; if (this.gv) { dx += klem((v.x - this.gv.x) / dt * .12, -4, 4) + klem(v.y * g.n.x * 2, -2, 2); dz += klem((v.z - this.gv.z) / dt * .12, -4, 4) + klem(v.y * g.n.z * 2, -2, 2); } dx += g.n.x * 8 + v.x * .4; dz += g.n.z * 8 + v.z * .4; { this.rt -= dt; if (this.rt < 0) { this.rt = .22 + .12 * (this.rnd() + 1); this.kx = this.rnd() * 1.1; this.kz = this.rnd() * 1.1; } const l = 1 + Math.min(2.5, Math.abs(v.y) * 5); dx += (this.kx || 0) * l; dz += (this.kz || 0) * l; } this.gv = { ...v }; } else this.gv = null;
    const as = o.as, nx = as.z, nz = -as.x; if (o.balk) { this.rt -= dt; if (this.rt < 0) { this.rt = .16 + .10 * (this.rnd() + 1); this.ruisD = (this.rnd() > 0 ? 1 : -1) * (.5 + .5 * Math.abs(this.rnd())) * 3.4 * Math.sqrt(.12 / Math.max(.08, o.balk.b)) * (.55 + .13 * o.vh); } this.ruis += (this.ruisD - this.ruis) * zacht(9, dt); dx += nx * this.ruis; dz += nz * this.ruis; } else this.ruis = 0;
    const N = Math.ceil(dt * 120), h = dt / N; let al = 0, an = 0; for (let i = 0; i < N; i++) {
      const el = this.x * as.x + this.z * as.z, en = this.x * nx + this.z * nz, vl = this.vx * as.x + this.vz * as.z, vn = this.vx * nx + this.vz * nz, xl = el + vl / W, xn = en + vn / W, cl = klem(xl * 1.35, -o.hl, o.hl), cn = klem(xn * 1.35, -o.hz, o.hz);
      al = klem((xl - klem(xl, -o.hl, o.hl) * .85) * 11, -1, 1); an = klem((xn - klem(xn, -o.hz, o.hz) * .85) * 11, -1, 1); const fl = W2 * (el - cl) - al * 3.2, fn = W2 * (en - cn) - an * 3.2;
      this.vx += (as.x * fl + nx * fn + dx) * h; this.vz += (as.z * fl + nz * fn + dz) * h; this.vx *= 1 - 1.2 * h; this.vz *= 1 - 1.2 * h; this.x += this.vx * h; this.z += this.vz * h; const l = Math.hypot(this.x, this.z); if (l > .17) { this.x *= .17 / l; this.z *= .17 / l; const r = (this.vx * this.x + this.vz * this.z) / (.17 * .17); if (r > 0) { this.vx -= this.x * r; this.vz -= this.z * r; } } }
    const k = zacht(20, dt); this.uit.x += (as.x * al + nx * an - this.uit.x) * k; this.uit.z += (as.z * al + nz * an - this.uit.z) * k;
    const xx = this.x + this.vx / W, xz = this.z + this.vz / W, l = Math.hypot(xx, xz), el = Math.abs(xx * as.x + xz * as.z), en = Math.abs(xx * nx + xz * nz); this.stap_ = !o.balk && !o.rand && (el > o.hl + .05 || en > o.hz + .05) ? { x: xx * (1 + .06 / l), z: xz * (1 + .06 / l) } : null;
  }
}

// Veren met demping: romp, schouders, hoofd en armen lopen achter op het bekken, en de klap van een voet komt in 0,1 s boven aan.
const V = { rug: [230, 11], borst: [190, 9.5], schouder: [260, 11], hoofd: [210, 13], arm: [120, 7.5], rugZ: [230, 11], hoofdZ: [210, 13], armZ: [120, 7.5], heup: [420, 21] };
export class Veren {
  constructor() { this.s = {}; for (const n in V) this.s[n] = { x: 0, v: 0 }; this.rij = []; this.ax = this.al = 0; }
  wis() { for (const n in this.s) this.s[n].x = this.s[n].v = 0; this.rij.length = 0; }
  // enkel, knie, heup, rug, borst, schouders, hoofd: elk een paar honderdste later en iets zachter
  klap(k) { this.rij.push([.018, 'heup', -.55 * k], [.038, 'rug', 38 * k], [.055, 'borst', 40 * k], [.075, 'schouder', -52 * k], [.092, 'arm', 46 * k], [.1, 'hoofd', 26 * k]); if (this.rij.length > 48) this.rij.splice(0, 12); }
  stap(dt, voor, links) {
    for (const r of this.rij) if ((r[0] -= dt) <= 0) { this.s[r[1]].v += r[2]; r[3] = true; } this.rij = this.rij.filter(r => !r[3]);
    // alleen veranderingen in versnelling tellen: het gewone leunen zit al in de houding
    const k = zacht(5, dt); this.ax += (voor - this.ax) * k; this.al += (links - this.al) * k; const f = klem(voor - this.ax, -40, 40), l = klem(links - this.al, -40, 40), F = { rug: -14 * f, borst: -13 * f, hoofd: -9 * f, arm: -24 * f, rugZ: 13 * l, hoofdZ: 9 * l, armZ: 22 * l };
    const N = Math.ceil(dt * 120), h = dt / N; for (const n in this.s) { const s = this.s[n], [kk, c] = V[n]; for (let i = 0; i < N; i++) { s.v += (-kk * s.x - c * s.v + (F[n] || 0)) * h; s.x += s.v * h; } const m = n === 'heup' ? .05 : 14; s.x = klem(s.x, -m, m); }
  }
  get(n) { return this.s[n].x; }
}
