// Wat je ziet van de schokgolf van de neushoorn (regels in stamp.js): een opstaande rand die over de grond rolt, rood van binnen en fel van boven, met stof erachteraan. Waar je hem ziet is ook waar hij raakt.
import * as T from 'three';
import { NEUSHOORN } from './robotwaarden.js';
import { golfHoog } from './stamp.js';
const D0 = NEUSHOORN.stamp.golf /* de octopus geeft zijn eigen maten mee (g.D) */, N = 48, TUS = 2, M = N * TUS, klem = (x, a, b) => Math.max(a, Math.min(b, x));
/* de doorsnede, van achteren naar voren: [hoeveel dikten naast het midden, hoeveel van de hoogte, hoe dicht, hoe licht] */
const VORM = [[-2.0, .02, 0, .55], [-.62, .42, .50, .60], [-.16, .92, .92, 1], [.10, 1, .96, 1.25], [.36, .55, .85, .80], [.52, .02, .0, .6]], K = VORM.length;
export class StampBeeld {
  constructor(S) {
    this.S = S; this.L = [0, 1].map(() => { const g = new T.BufferGeometry(), ix = []; for (let i = 0; i < M; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = (i + 1) % M * K + k; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(new Float32Array(M * K * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(M * K * 4), 4)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; S.scene.add(m); return { m, g: null, r: null }; });
  }
  // de klap zelf: barsten, brokken en een flits, van dezelfde makelij als de klap van de held. Daarna voelen hoe ver de golf kan komen en hoe hoog de grond daar ligt
  klap(golf, kleur) {
    const { S } = this, p = golf.p, D = golf.D || D0, groot = !!golf.D; S.knal.klap(p, { x: 0, y: 1, z: 0 }, groot ? 5.2 : 2.6, groot ? 1.25 : .9, kleur); const q = this.L.find(q => !q.g) || this.L[0]; q.g = golf; q.k = kleur.clone(); q.r = S.knal.meet(p, { x: 0, y: 1, z: 0 }, D.ver); q.stof = 0; q.ruw = [...Array(M)].map(() => Math.random());
    for (const s of q.r) { /* niet over de lijn van zijn cirkel */ const x = p.x - golf.C.x, z = p.z - golf.C.z, b = x * s.x + z * s.z, c = x * x + z * z - golf.C.r ** 2; s.ver = Math.min(s.ver, c > 0 ? 0 : -b + Math.sqrt(b * b - c)); }
  }
  hoog(s, r, D = D0) { const u = klem(r / D.ver, 0, 1) * (s.y.length - 1), i = Math.min(s.y.length - 2, Math.floor(u)); return s.y[i] + (s.y[i + 1] - s.y[i]) * (u - i); }
  stap(dt, rest, golven) {
    for (const q of this.L) {
      const g = q.g; if (!g) continue; if (!golven.includes(g)) { q.g = null; q.m.visible = false; continue; } q.m.visible = true; const D = g.D || D0, groot = !!g.D, R = g.r + D.snel * rest, op = klem(g.t / .06, 0, 1), eind = klem((D.ver - R) / 1.4, 0, 1), P = q.m.geometry.attributes.position, C = q.m.geometry.attributes.color, dik = D.dik * (1 + .25 * (1 - op));
      for (let i = 0; i < M; i++) {
        const a = q.r[Math.floor(i / TUS)], b = q.r[(Math.floor(i / TUS) + 1) % N], f = i % TUS / TUS, h = i / M * 6.28319, dx = Math.sin(h), dz = Math.cos(h), ver = f ? Math.min(a.ver, b.ver) : a.ver, w = klem((ver - R) * 3 + 1, 0, 1), ruw = .86 + .22 * q.ruw[(i + Math.floor(g.t * 24) * 7) % M], hg = golfHoog(D, R) * op * (.35 + .65 * eind) * ruw * w;
        for (let k = 0; k < K; k++) { const [u, y, dicht, fel] = VORM[k], r = klem(R + u * dik, .02, ver), n = i * K + k; P.setXYZ(n, g.p.x + dx * r, this.hoog(a, r, D) * (1 - f) + this.hoog(b, r, D) * f + .02 + y * hg, g.p.z + dz * r); C.setXYZW(n, 1.0 * fel, (.10 + .42 * Math.max(0, fel - .75)) * fel, (.12 + .25 * Math.max(0, fel - .75)) * fel, dicht * op * eind ** .6 * w); }
      } P.needsUpdate = C.needsUpdate = true;
      q.stof += dt * (groot ? 110 : 70) * eind; while (q.stof > 1) { q.stof--; const i = Math.floor(Math.random() * N), s = q.r[i]; if (s.ver < R) continue; const r = Math.max(.1, R - .25); this.S.scherf.wolkje(new T.Vector3(g.p.x + s.x * r, this.hoog(s, r, D), g.p.z + s.z * r), { x: -s.x * 1.4, y: 0, z: -s.z * 1.4 }, groot ? 2.8 : 1.5, q.k); }
    }
  }
}
