// Sta je in het web van de robotspin, dan trekken er kleverige draden mee aan je voeten: ze zitten vast aan de vloer, rekken uit bij elke stap en knappen dan af. Alleen beeld, de regels (hoe traag je wordt) staan in spinvecht.js (webStap).
// Hoort bij SpinSpel (spinspel.js). Alles telt vanaf het midden van de kuil.
import * as T from 'three';
import { v3, klem } from './rioolbak.js';
const N = 26, P = 5, LANG = .78, _d = v3(), _k = v3(), _p = v3(), tus = (a, b) => a + (b - a) * Math.random();
export class Kleefdraad {
  constructor(ouder, hoog) {
    this.hoog = hoog; this.d = Array.from({ length: N }, (_, i) => ({ aan: false, v: i % 2, a: v3(), o: v3(), u: 0, wacht: i * .02, dik: tus(.007, .016) })); this.pos = new Float32Array(N * P * 6); const ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < P - 1; j++) { const a = (i * P + j) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.StreamDrawUsage)); this.g.setIndex(ix); this.m = new T.Mesh(this.g, new T.MeshBasicMaterial({ color: '#dff5ee', transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 4; ouder.add(this.m);
  }
  proef(aan) { this.m.visible = aan; }
  leeg() { for (const q of this.d) q.aan = false; this.m.visible = false; }
  // in_ = hij staat in het web, V = waar zijn twee voeten zijn, oog = de camera. Geeft terug hoeveel draden er afknapten
  stap(dt, in_, V, oog) {
    if (!in_ && !this.m.visible) return 0; let n = 0, knap = 0;
    this.d.forEach((q, i) => {
      const f = V[q.v]; if (!q.aan) { q.wacht -= dt; const h = this.hoog(f.x, f.z); if (in_ && q.wacht <= 0 && f.y - h < .22) { q.aan = true; q.los = 0; q.o.set(tus(-.06, .06), tus(-.03, .07), tus(-.09, .09)); const a = Math.random() * 6.28, r = tus(.10, .42); q.a.set(f.x + Math.cos(a) * r, 0, f.z + Math.sin(a) * r); q.a.y = this.hoog(q.a.x, q.a.z) + .02; } }
      const b = i * P * 6; if (!q.aan) { this.pos.fill(0, b, b + P * 6); return; } n++; _p.copy(f).add(q.o); const l = _p.distanceTo(q.a); /* te lang, of je bent eruit: hij knapt en trekt terug naar de vloer */ if (!q.los && (l > LANG * (.8 + .4 * ((i * 7) % 5) / 4) || !in_)) { q.los = .001; knap++; } if (q.los) { q.los += dt; const u = q.los / .16; if (u >= 1) { q.aan = false; q.wacht = tus(.02, .16); this.pos.fill(0, b, b + P * 6); return; } _p.lerp(q.a, u); }
      const hang = Math.max(0, .30 - l) * .35, dik = q.dik * (1 - .55 * klem(l / LANG, 0, 1)); _d.subVectors(_p, q.a); _k.subVectors(oog, q.a).cross(_d).normalize().multiplyScalar(dik); if (!isFinite(_k.x)) _k.set(dik, 0, 0);
      for (let j = 0; j < P; j++) { const u = j / (P - 1), x = q.a.x + _d.x * u, y = q.a.y + _d.y * u - hang * 4 * u * (1 - u), z = q.a.z + _d.z * u, w = 1.7 - 2.8 * u * (1 - u), c = b + j * 6; this.pos[c] = x + _k.x * w; this.pos[c + 1] = y + _k.y * w; this.pos[c + 2] = z + _k.z * w; this.pos[c + 3] = x - _k.x * w; this.pos[c + 4] = y - _k.y * w; this.pos[c + 5] = z - _k.z * w; }
    });
    this.m.visible = n > 0 || in_; this.g.attributes.position.needsUpdate = true; return knap;
  }
}
