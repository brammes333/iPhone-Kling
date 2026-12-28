// Dingen die in stukken breken: de grond van de tuin die inzakt, en het nest dat uit elkaar spat (tuin.js). Zolang er niets gebeurt staat alles precies waar het stond, in een paar tekenopdrachten.
// Elk stuk (brok) heeft een eigen midden, plaats, draai en maat. Pas als er iets beweegt worden de hoeken opnieuw uitgerekend. Er wordt per beeld niets nieuws gemaakt.
import * as T from 'three';
import { Bak, v3, glad, klem } from './rioolbak.js';
import { heel, moe } from './knip.js';
const _q = new T.Quaternion(), _as = v3(), _m = new T.Matrix4(), _s = v3(), _p = v3();

// haal driehoeken uit een bak. welk(x, y, z, i) = bij welk brok hoort de driehoek met dit midden (-1 = laten staan). Geeft { p, k, n } terug, n = het brok van elke hoek
export function* haalUit_(bak, welk) {
  const P = [], K = [], U = [], uit = { p: [], k: [], n: [] }, p = bak.p; for (let i = 0; i < p.length; i += 9) { if (moe()) yield; const n = welk((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3, i), u = i / 3 * 2; if (n < 0) { for (let j = 0; j < 9; j++) { if (!(j & 63) && moe()) yield; P.push(p[i + j]); K.push(bak.k[i + j]); } for (let j = 0; j < 6; j++) { if (!(j & 63) && moe()) yield; U.push(bak.u[u + j]); } } else { for (let j = 0; j < 9; j++) { if (!(j & 63) && moe()) yield; uit.p.push(p[i + j]); uit.k.push(bak.k[i + j]); } uit.n.push(n, n, n); } }
  if (moe()) yield; bak.p = P; bak.k = K; bak.u = U; return uit;
}
export function haalUit(...a) { return heel(haalUit_(...a)); }
// hetzelfde voor losse draden: L = [a, b, a, b, ...]. Geeft wat blijft terug
export function* haalDraad_(L, welk, uit) { const over = []; for (let i = 0; i < L.length; i += 2) { if (moe()) yield; const a = L[i], b = L[i + 1], n = welk((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, i); if (n < 0) over.push(a, b); else { uit.p.push(a.x, a.y, a.z, b.x, b.y, b.z); uit.n.push(n, n); } } return over; }
export function haalDraad(...a) { return heel(haalDraad_(...a)); }

export class Brokken {
  constructor(ouder) { this.w = ouder; this.L = []; this.huiden = []; this.druk = false; }
  // een brok erbij, met zijn midden op c. Geeft zijn nummer
  brok(c, meer = {}) { this.L.push({ c: c.clone(), p: v3(), v: v3(), q: new T.Quaternion(), as: v3(0, 1, 0), w: 0, s: 1, st: 'stil', t: 0, wacht: 0, ...meer }); return this.L.length - 1; }
  // wat je ervan ziet: q = { p, n, k } uit haalUit, soort 'vlak' of 'draad'
  huid(q, mat, { draad = false, kleuren = null, schaduw = false } = {}) {
    if (!q.n.length) return null; const g = new T.BufferGeometry(), p = new Float32Array(q.p); g.setAttribute('position', new T.BufferAttribute(p, 3)); if (kleuren) g.setAttribute('color', kleuren); else if (q.k?.length) g.setAttribute('color', new T.Float32BufferAttribute(q.k, 3)); if (!draad) g.computeVertexNormals(); const m = draad ? new T.LineSegments(g, mat) : new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = schaduw; m.receiveShadow = !draad; this.w.add(m); this.huiden.push({ m, basis: new Float32Array(q.p), n: new Uint8Array(q.n), pos: g.attributes.position }); return m;
  }
  // alles terug op zijn plek
  heel() { for (const b of this.L) { b.p.set(0, 0, 0); b.v.set(0, 0, 0); b.q.identity(); b.w = 0; b.s = 1; b.sWil = b.kan = null; b.st = 'stil'; b.t = b.wacht = 0; } this.reken(); this.druk = false; }
  // stil = blijft liggen, zweef = zakt een klein stukje (doel), val = weg ermee, vlieg = de lucht in
  stap(dt, grond) {
    let iets = false; for (const b of this.L) {
      if (b.st === 'stil') continue; iets = true; if (b.wacht > 0) { b.wacht -= dt; continue; } b.t += dt;
      if (b.st === 'zweef') { const f = 1 - Math.exp(-(b.vlug || 7) * dt); b.p.y += ((b.doel || 0) - b.p.y) * f; if (b.sWil) b.s += (b.sWil - b.s) * f; b.kan ??= new T.Quaternion(); b.q.slerp(b.kan, f); continue; }
      b.v.y -= (b.g ?? 17) * dt; b.p.addScaledVector(b.v, dt); if (b.w) { _q.setFromAxisAngle(b.as, b.w * dt); b.q.premultiply(_q); }
      if (b.st === 'vlieg') { const y = grond(b.c.x + b.p.x, b.c.z + b.p.z) + .04 - b.c.y; if (b.p.y < y && b.v.y < 0) { b.p.y = y; b.v.y *= -.32; b.v.x *= .55; b.v.z *= .55; b.w *= .5; if (Math.abs(b.v.y) < .7) { b.v.set(0, 0, 0); b.w = 0; } } b.s = b.s0 * (1 - glad(b.weg - .5, b.weg, b.t)); if (b.t > b.weg) { b.s = 0; b.st = 'stil'; } }
      else if (b.p.y < -16) { b.s = 0; b.st = 'stil'; }
    }
    if (iets || this.druk) this.reken(); this.druk = iets;
  }
  reken() {
    const M = this.M ??= new Float32Array(this.L.length * 12); this.L.forEach((b, i) => { _m.compose(_p.set(0, 0, 0), b.q, _s.setScalar(b.s)); const e = _m.elements, o = i * 12, { c, p } = b; M[o] = e[0]; M[o + 1] = e[4]; M[o + 2] = e[8]; M[o + 3] = c.x + p.x - (e[0] * c.x + e[4] * c.y + e[8] * c.z); M[o + 4] = e[1]; M[o + 5] = e[5]; M[o + 6] = e[9]; M[o + 7] = c.y + p.y - (e[1] * c.x + e[5] * c.y + e[9] * c.z); M[o + 8] = e[2]; M[o + 9] = e[6]; M[o + 10] = e[10]; M[o + 11] = c.z + p.z - (e[2] * c.x + e[6] * c.y + e[10] * c.z); });
    for (const h of this.huiden) { const a = h.pos.array, q = h.basis; for (let i = 0, j = 0; i < h.n.length; i++, j += 3) { const o = h.n[i] * 12, x = q[j], y = q[j + 1], z = q[j + 2]; a[j] = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]; a[j + 1] = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]; a[j + 2] = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]; } h.pos.needsUpdate = true; }
  }
}
export { Bak, klem };
