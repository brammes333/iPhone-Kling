// Gedeeld gereedschap voor het beeld van het riool: kleuren, een bak voor driehoeken, baksteen.
import * as T from 'three';
import { heel, loterij, moe } from './knip.js';
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, TAU = 2 * Math.PI, G = Math.PI / 180;
let zaad = 5; loterij(() => zaad, n => { zaad = n; }); export const zaai = n => { zaad = n; }, rnd = () => (zaad = zaad * 16807 % 2147483647) / 2147483647;
export const K = { steen: '#74827b', steen2: '#66756f', donker: '#4c5a55', mos: '#5a6b50', vuil: '#4f4a3c', vloer: '#8a918a', rib: '#5b6a68', ijzer: '#5c6a74', ijzer2: '#46535c', roest: '#9a5b3c', roest2: '#7d4a35', rand: '#d9a04a', beton: '#97a19b', licht: '#c3cbc0' };
export const MIST = { buis: [13, 74], baas: [30, 142] }, NACHT = new T.Color('#0a2027');

// de hoekpunten van een doos en van een buis, in dezelfde volgorde en met dezelfde getallen als in three, zonder alles eromheen: dat scheelt de helft van het bouwen
const kaal = (array, ix) => ({ attributes: { position: { array } }, index: { array: ix } });
const DOOSV = [], DOOS = []; { const g = new T.BoxGeometry(2, 2, 2); DOOSV.push(...g.attributes.position.array); DOOS.push(...g.index.array); } const doosvorm = (b, h, d) => { const x = Math.fround(b / 2), y = Math.fround(h / 2), z = Math.fround(d / 2), P = new Array(72); for (let i = 0; i < 72; i += 3) { P[i] = DOOSV[i] * x; P[i + 1] = DOOSV[i + 1] * y; P[i + 2] = DOOSV[i + 2] * z; } return kaal(P, DOOS); };
const RING = new Map(), HOEKEN = new Map(), ring = n => { let r = RING.get(n); if (!r) { r = []; for (let x = 0; x <= n; x++) { const a = x / n * (Math.PI * 2) + 0; r.push(Math.sin(a), Math.cos(a)); } RING.set(n, r); } return r; };
function buisvorm(boven, onder, h, n) { n = Math.floor(n); const R = ring(n), f = Math.fround, H = h / 2, p = [], r1 = 1 * (onder - boven) + boven, r0 = 0 * (onder - boven) + boven, laag = -1 * h + H, hoog = -0 * h + H, rij = (r, y) => { for (let i = 0; i <= n; i++) p.push(f(r * R[i * 2]), f(y), f(r * R[i * 2 + 1])); }; rij(r0, hoog); rij(r1, laag); for (const [r, s] of [[boven, 1], [onder, -1]]) if (r > 0) { for (let i = 0; i < n; i++) p.push(0, f(H * s), 0); rij(r, H * s); }
  const k = n + (boven > 0 ? 'b' : '') + (onder > 0 ? 'o' : ''); let ix = HOEKEN.get(k); if (!ix) HOEKEN.set(k, ix = [...new T.CylinderGeometry(boven > 0 ? 1 : 0, onder > 0 ? 1 : 0, 1, n).index.array]); return kaal(p, ix); }
// een kleur in tekst ('#5a6b50') maar een keer omrekenen. Geeft een vaste kleur terug: niet veranderen
const kast = new Map(), kleur = kl => { if (typeof kl !== 'string') return kl; let c = kast.get(kl); if (!c) kast.set(kl, c = new T.Color(kl)); return c; };
// een bak met losse driehoeken: plaats, kleur en patroon. Alles van een stuk riool gaat zo in een tekenopdracht
/* precies computeVertexNormals en computeBoundingSphere van three (met of zonder index), maar vijf keer zo snel: zonder een object per hoekpunt */
export function* normalen_(g) { const P = g.attributes.position.array, n = P.length, N = new Float32Array(n), I = g.index?.array; if (I) for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c] - bx, cy = P[c + 1] - by, cz = P[c + 2] - bz, ax = P[a] - bx, ay = P[a + 1] - by, az = P[a + 2] - bz, x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } } else for (let i = 0; i < n; i += 9) { const bx = P[i + 3], by = P[i + 4], bz = P[i + 5], cx = P[i + 6] - bx, cy = P[i + 7] - by, cz = P[i + 8] - bz, ax = P[i] - bx, ay = P[i + 1] - by, az = P[i + 2] - bz; N[i] = N[i + 3] = N[i + 6] = cy * az - cz * ay; N[i + 1] = N[i + 4] = N[i + 7] = cz * ax - cx * az; N[i + 2] = N[i + 5] = N[i + 8] = cx * ay - cy * ax; } if (moe()) yield; for (let i = 0; i < n; i += 3) { const x = N[i], y = N[i + 1], z = N[i + 2], s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); N[i] = x * s; N[i + 1] = y * s; N[i + 2] = z * s; } if (moe()) yield; g.setAttribute('normal', new T.BufferAttribute(N, 3)); }
export function normalen(...a) { return heel(normalen_(...a)); }
export function* bol_(g) { const P = g.attributes.position.array, n = P.length; let a = Infinity, b = a, c = a, d = -a, e = d, f = d, r = 0; for (let i = 0; i < n; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z; } if (moe()) yield; a = (a + d) * .5; b = (b + e) * .5; c = (c + f) * .5; for (let i = 0; i < n; i += 3) { const x = a - P[i], y = b - P[i + 1], z = c - P[i + 2], q = x * x + y * y + z * z; if (q > r) r = q; } if (moe()) yield; g.boundingSphere = new T.Sphere(new T.Vector3(a, b, c), Math.sqrt(r)); }
export function bol(...a) { return heel(bol_(...a)); }
export class Bak {
  constructor() { this.p = []; this.k = []; this.u = []; this.c = new T.Color(); }
  // de kleur van het volgende vlak, met wat ruis
  tint(kl, ruis) { return this.c.set(kleur(kl)).multiplyScalar(1 - ruis + 2 * ruis * rnd()); }
  // vier hoeken. naar = een punt waar de voorkant naartoe moet kijken
  vlak(a, b, c, d, kl, naar, uv, ruis = .10) {
    const n = v3().subVectors(b, a).cross(v3().subVectors(c, a)); if (n.lengthSq() < 1e-9) n.copy(v3().subVectors(c, a).cross(v3().subVectors(d, a))); const om = naar && n.dot(v3().subVectors(naar, a)) < 0, L = om ? [a, d, c, b] : [a, b, c, d], U = uv ? (om ? [uv[0], uv[3], uv[2], uv[1]] : uv) : [[0, 0], [0, 0], [0, 0], [0, 0]]; this.tint(kl, ruis); for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(L[i].x, L[i].y, L[i].z); this.k.push(this.c.r, this.c.g, this.c.b); this.u.push(...U[i]); }
  }
  // een vorm van three erbij, op zijn plek gezet
  vorm(g, kl, m, ruis = .08) { const A = g.attributes.position.array, ix = g.index?.array, n = ix ? ix.length : A.length / 3, e = m?.elements, { p, k, u, c } = this, f = Math.fround; for (let i = 0; i < n; i++) { if (i % 3 === 0) this.tint(kl, ruis); const q = (ix ? ix[i] : i) * 3; let x = A[q], y = A[q + 1], z = A[q + 2]; if (e) { const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]), X = f((e[0] * x + e[4] * y + e[8] * z + e[12]) * w), Y = f((e[1] * x + e[5] * y + e[9] * z + e[13]) * w); z = f((e[2] * x + e[6] * y + e[10] * z + e[14]) * w); x = X; y = Y; } p.push(x, y, z); k.push(c.r, c.g, c.b); u.push((x + z) / 3, y / 3); } }
  doos(p, s, yaw, kl, x = 0, z = 0) { this.vorm(doosvorm(...s), kl, new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(new T.Euler(x, yaw, z, 'YXZ')), v3(1, 1, 1))); }
  // een staaf of buis van a naar b
  staaf(a, b, r, kl, n = 7) { const d = v3().subVectors(b, a), l = d.length(); this.buis(r, r, l, n, kl, new T.Matrix4().compose(v3().addVectors(a, b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.divideScalar(l)), v3(1, 1, 1))); }
  // een rechte buis of kegel met deksels: precies T.CylinderGeometry(boven, onder, h, n), maar dan alleen de plekken
  buis(boven, onder, h, n, kl, m, ruis) { this.vorm(buisvorm(boven, onder, h, n), kl, m, ruis); }
  mesh(...a) { return heel(this.mesh_(...a)); }
  *mesh_(mat) { if (!this.p.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.k, 3)); if (moe()) yield; g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); yield* normalen_(g); yield* bol_(g); const m = new T.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; return m; }
}

// baksteen: twee bij vier stenen per tegel, met smalle voegen. Wit, want de kleur komt uit de vorm
export function steenplaat() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8f8f8f'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) { const w = 128, a = i * w + (r % 2) * 64, t = 205 + Math.round(((r * 5 + ((i + 2) % 2) * 3) % 7) * 7); x.fillStyle = `rgb(${t},${t},${t})`; x.fillRect(a + 4, r * 64 + 4, w - 8, 56); x.fillStyle = 'rgba(255,255,255,.20)'; x.fillRect(a + 4, r * 64 + 4, w - 8, 5); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(a + 4, r * 64 + 53, w - 8, 7); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* kladblokken, zodat er per beeld niets nieuws gemaakt wordt */
export const _a = v3(), _b = v3(), _c = v3(), _q = new T.Quaternion(), _m = new T.Matrix4(), _e = new T.Euler(), _k = new T.Color(), _w = new T.Color('#fff2d8'), OP = v3(0, 1, 0);
