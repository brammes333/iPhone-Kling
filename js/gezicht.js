// De camera vlak voor een gezicht: hij hangt aan het hoofd zelf, dus wie zijn kop buigt of naar voren komt blijft groot in beeld. De eigenaar wil in elk gesprek de gezichten goed kunnen zien.
// Een beeld is { gz: wie er in beeld is, naar: naar wie hij kijkt, hoek: hoe ver van zijn kijklijn af (in rad, + is zijn linkerkant), hoog, ver, f, kant }. Alles behalve gz en naar mag weg.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, Y = v3(0, 1, 0);
// per persoon: het midden van zijn gezicht boven zijn hoofdbot, en hoe ver de camera staat bij een beeldhoek van 34 graden
export const HOOFD = { held: { op: .15, ver: 1.12 }, vinnie: { op: .03, ver: 1.45 }, pinch: { op: .16, ver: 1.15 }, sledge: { op: .20, ver: 1.75 }, don: { op: .22, ver: 1.95 }, cam: { op: .10, ver: 1.35 }, kind: { op: .13, ver: 1.0 }, gier: { op: .06, ver: 1.4 }, kling: { op: 0, ver: .78 } };
export class Gezicht {
  constructor(S, wie) { this.S = S; this.wie = wie; this.k = v3(); this.d = v3(0, 0, 1); this.naarK = v3(); this.nu = null; }
  // het midden van een gezicht, in de wereld. wie(n) geeft het personage (met rig en w); de held is altijd de held
  kop(n, uit = v3()) {
    const h = HOOFD[n] || HOOFD.held; if (n === 'held') { const L = this.S.fig?.L; if (L?.b?.Head) L.plek('Head', uit); else { const p = this.S.held.pos(); uit.set(p.x, p.y + .5, p.z); } uit.y += h.op; return uit; } if (n === 'kling') return uit.copy(this.S.kling.p);
    const q = this.wie(n), G = q?.rig; if (!G?.b?.Kop) return null; G.punt('Kop', G.b.Kop.p0, uit); uit.y += h.op; return uit.applyMatrix4(q.w.matrixWorld);
  }
  // zet de camera. t = hoe lang dit beeld al staat. Geeft de beeldhoek, of null als hij er (nog) niet is
  zet(b, t, dt, P, L) {
    const h = HOOFD[b.gz] || HOOFD.held, K = this.kop(b.gz, this._k ??= v3()), N = this.kop(b.naar || 'held', this._n ??= v3()); if (!K || !N) return null;
    const nieuw = this.nu !== b || t < .001; this.nu = b; const u = nieuw ? 1 : 1 - Math.exp(-3.4 * dt), ud = nieuw ? 1 : 1 - Math.exp(-.8 * dt); this.k.lerp(K, u); const dx = N.x - this.k.x, dz = N.z - this.k.z, D = Math.hypot(dx, dz) || 1, w = (this._d ??= v3()).set(dx / D, 0, dz / D); this.d.lerp(w, ud); if (this.d.lengthSq() < .01) this.d.copy(w); this.d.normalize();
    const f = b.f || 34, in_ = 1 - .10 * (1 - Math.exp(-t / 5)), d = (b.ver || 1) * h.ver * in_ * Math.tan(17 * Math.PI / 180) / Math.tan(f * Math.PI / 360); let a = b.hoek ?? .42; /* staan ze met de neuzen tegen elkaar, dan gaat hij opzij: nooit door het hoofd van de ander */ const c = (d * d + D * D - .36) / (2 * d * D), min = D < d + .6 ? Math.acos(klem(c, -.2, 1)) : 0; a = Math.sign(a || 1) * Math.max(Math.abs(a), min); this.a = nieuw ? a : mix(this.a, a, ud * 1.6 > 1 ? 1 : ud * 1.6);
    const r = this._r ??= v3(); r.copy(this.d).applyAxisAngle(Y, this.a); P.copy(this.k).addScaledVector(r, d); P.y += (b.hoog ?? .02) * d; /* hij kijkt net naast het gezicht: er blijft lucht aan de kant waar hij heen praat */ const z = this._z ??= v3(); z.set(r.z, 0, -r.x); L.copy(this.k).addScaledVector(z, -Math.sign(this.a) * (b.kant ?? .10) * d); L.y -= (.05 + (b.laag || 0)) * d; /* laag: het beeld zakt, voor wie zijn hoofd buigt terwijl hij praat */ return f;
  }
}
