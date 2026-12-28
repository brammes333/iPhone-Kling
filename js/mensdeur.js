// De deuren waar de mensen in de stad door naar binnen en naar buiten gaan (gebruikt door stadmens.js). De echte deur wordt een keer uit de stad gehaald en komt hier terug als een blad dat naar binnen kan draaien, met een donker gangetje erachter. Dicht ziet het er precies hetzelfde uit als eerst.
// Alles zit in een net en dus in een tekenopdracht. zet(deur, open, snel): open = 0 tot 1, snel = hoe snel hij draait. st(deur) = hoe ver hij nu open is.
import * as T from 'three';
import { STOF } from './stadbak.js';
import { klem } from './mensdoek.js';
import { heel, knip, moe } from './knip.js';
const B = .556, H = 2.245, DIEP = 2.0, HOEK = 1.50, Z0 = -.17; // halve breedte en hoogte van het gat, hoe diep de gang is, hoe ver hij opendraait, en waar het punt p van een deur in de muur zit
export class MensDeuren {
  // L = de deuren (uit DEUREN in stadhuis.js) die open moeten kunnen
  constructor(stad, L) {
    knip(this.bouw_MensDeuren(...arguments));
  }
  *bouw_MensDeuren(stad, L) {
    this.D = L.map(q => ({ q, st: 0, doel: 0, v: 2, wx: q.n[2], wz: -q.n[0], T: [] })); this.bij = new Map(this.D.map(d => [d.q, d])); if (moe()) yield; for (const w of stad.k.meshes) { if (moe()) yield; if (w.material === stad.stof) yield* this.haal_(w); } yield* this.maak_(stad.stof);
  }
  // de driehoeken van de deuren uit een stuk van de stad halen. In het net van de stad zelf blijven ze plat achter: daar zie je ze niet meer
  haal(...a) { return heel(this.haal_(...a)); }
  *haal_(w) {
    const a = w.geometry.attributes, P = a.position.array, K = a.kl.array, G = a.gd.array, o = w.parent?.isLOD ? w.parent.position : w.position, n = a.position.count; let raak = false; const D = this.D.filter(d => { const s = w.geometry.boundingSphere, c = s.center; return Math.hypot(d.q.p[0] - c.x - o.x, d.q.p[1] + 1 - c.y - o.y, d.q.p[2] - c.z - o.z) < s.radius + 2; }); if (moe()) yield; if (!D.length) return;
    for (let i = 0; i < n; i += 3) { if (moe()) yield; const x = P[i * 3] + o.x, y = P[i * 3 + 1] + o.y, z = P[i * 3 + 2] + o.z; for (const d of D) { const { p, n: N } = d.q; if (Math.abs(x - p[0]) > .7 || Math.abs(z - p[2]) > .7 || y < p[1] - .05 || y > p[1] + H + .05) continue; const L = []; let goed = true; for (let j = 0; j < 3; j++) { const b = (i + j) * 3, dx = P[b] + o.x - p[0], dz = P[b + 2] + o.z - p[2], u = dx * d.wx + dz * d.wz, v = P[b + 1] + o.y - p[1], t = dx * N[0] + dz * N[2] + Z0; if (Math.abs(u) > B || v < -.02 || v > H || t < -.215 || t > -.09) { goed = false; break; } L.push(u, v, t); } if (!goed) continue; d.T.push({ L, K: K.slice(i * 4, i * 4 + 12), G: G.slice(i * 4, i * 4 + 12) }); for (let j = 1; j < 3; j++) for (let c = 0; c < 3; c++) P[(i + j) * 3 + c] = P[i * 3 + c]; raak = true; break; } }
    if (moe()) yield; if (raak) a.position.needsUpdate = true;
  }
  maak(...a) { return heel(this.maak_(...a)); }
  *maak_(stof) {
    const P = [], K = [], G = [], w = v => Math.round(255 * Math.sqrt(klem(v))), vier = (d, A, kl, li) => { for (const i of [0, 1, 2, 0, 2, 3]) { const [u, v, t] = A[i], l = li(t, v); P.push(d.q.p[0] + u * d.wx + (t - Z0) * d.q.n[0], d.q.p[1] + v, d.q.p[2] + u * d.wz + (t - Z0) * d.q.n[2]); K.push(...kl.map(w), 12); G.push(w(l * .20), w(l * .11), w(l * .05), STOF.stuc); } };
    /* het gangetje: aan het eind een flauw peertje dat je zelf niet ziet */ if (moe()) yield; for (const d of this.D) { if (moe()) yield; if (!d.T.length) continue; const b = .60, h = 2.34, z = -.20, e = z - DIEP, li = (t, v) => t > z - .1 ? .02 : .35 + .65 * klem(v / h), m = [.30, .20, .14], v0 = [.14, .09, .07]; for (const s of [1, -1]) { if (moe()) yield; vier(d, [[s * b, 0, z], [s * b, 0, e], [s * b, h, e], [s * b, h, z]], m, li); } vier(d, [[-b, 0, e], [b, 0, e], [b, h, e], [-b, h, e]], m, li); vier(d, [[-b, 0, z], [b, 0, z], [b, 0, e], [-b, 0, e]], v0, li); vier(d, [[-b, h, z], [b, h, z], [b, h, e], [-b, h, e]], v0, li); /* de rand om het gat */ for (const s of [1, -1]) { if (moe()) yield; vier(d, [[s * .55, 0, z], [s * b, 0, z], [s * b, h, z], [s * .55, h, z]], [.10, .07, .05], () => .02); } vier(d, [[-b, 2.235, z], [b, 2.235, z], [b, h, z], [-b, h, z]], [.10, .07, .05], () => .02); }
    if (moe()) yield; for (const d of this.D) { if (moe()) yield; d.van = P.length / 3; for (const q of d.T) { if (moe()) yield; P.push(...q.L); K.push(...q.K); G.push(...q.G); } d.tot = P.length / 3; }
    if (moe()) yield; const g = new T.BufferGeometry(); this.pos = new T.BufferAttribute(new Float32Array(P), 3); g.setAttribute('position', this.pos); if (moe()) yield; g.setAttribute('kl', new T.BufferAttribute(new Uint8Array(K), 4, true)); g.setAttribute('gd', new T.BufferAttribute(new Uint8Array(G), 4, true)); if (moe()) yield; this.w = new T.Mesh(g, stof); this.w.frustumCulled = false; this.w.receiveShadow = true; for (const d of this.D) { if (moe()) yield; this.leg(d); }
  }
  // het blad op zijn plek: scharnier aan de linkerkant, naar binnen open
  leg(d) { const A = this.pos.array, a = d.st * d.st * (3 - 2 * d.st) * HOEK, c = Math.cos(a), s = Math.sin(a), { p, n } = d.q; let o = d.van * 3; for (const q of d.T) for (let j = 0; j < 9; j += 3) { const du = q.L[j] + .55, dt = q.L[j + 2] + .2, u = -.55 + du * c + dt * s, t = -.2 - du * s + dt * c - Z0; A[o++] = p[0] + u * d.wx + t * n[0]; A[o++] = p[1] + q.L[j + 1]; A[o++] = p[2] + u * d.wz + t * n[2]; } this.pos.needsUpdate = true; }
  kan(q) { return !!this.bij.get(q)?.T.length; }
  st(q) { return this.bij.get(q)?.st ?? 1; }
  zet(q, open, snel = 1.7) { const d = this.bij.get(q); if (d) { d.doel = open; d.v = snel; } }
  // zag('open' | 'dicht', deur, snel) als hij opengaat of in het slot valt
  stap(dt, zag) { for (const d of this.D) { if (d.st === d.doel) continue; const was = d.st; d.st = d.doel > d.st ? Math.min(d.doel, d.st + d.v * dt) : Math.max(d.doel, d.st - d.v * dt); this.leg(d); if (was === 0) zag?.('open', d.q, d.v); else if (d.st === 0) zag?.('dicht', d.q, d.v); } }
  alles(dicht = 0) { for (const d of this.D) { d.doel = dicht; if (d.st !== dicht) { d.st = dicht; this.leg(d); } } }
}
