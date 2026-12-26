// Gedeeld gereedschap voor het beeld van het riool: kleuren, een bak voor driehoeken, baksteen.
import * as T from 'three';
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, TAU = 2 * Math.PI, G = Math.PI / 180;
let zaad = 5; export const zaai = n => { zaad = n; }, rnd = () => (zaad = zaad * 16807 % 2147483647) / 2147483647;
export const K = { steen: '#74827b', steen2: '#66756f', donker: '#4c5a55', mos: '#5a6b50', vuil: '#4f4a3c', vloer: '#8a918a', rib: '#5b6a68', ijzer: '#5c6a74', ijzer2: '#46535c', roest: '#9a5b3c', roest2: '#7d4a35', rand: '#d9a04a', beton: '#97a19b', licht: '#c3cbc0' };
export const MIST = { buis: [13, 74], baas: [30, 142] }, NACHT = new T.Color('#0a2027');

// een bak met losse driehoeken: plaats, kleur en patroon. Alles van een stuk riool gaat zo in een tekenopdracht
export class Bak {
  constructor() { this.p = []; this.k = []; this.u = []; this.c = new T.Color(); }
  // vier hoeken. naar = een punt waar de voorkant naartoe moet kijken
  vlak(a, b, c, d, kl, naar, uv, ruis = .10) {
    const n = v3().subVectors(b, a).cross(v3().subVectors(c, a)); if (n.lengthSq() < 1e-9) n.copy(v3().subVectors(c, a).cross(v3().subVectors(d, a))); const om = naar && n.dot(v3().subVectors(naar, a)) < 0, L = om ? [a, d, c, b] : [a, b, c, d], U = uv ? (om ? [uv[0], uv[3], uv[2], uv[1]] : uv) : [[0, 0], [0, 0], [0, 0], [0, 0]]; this.c.set(kl).multiplyScalar(1 - ruis + 2 * ruis * rnd()); for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(L[i].x, L[i].y, L[i].z); this.k.push(this.c.r, this.c.g, this.c.b); this.u.push(...U[i]); }
  }
  // een vorm van three erbij, op zijn plek gezet
  vorm(g, kl, m, ruis = .08) { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { this.c.set(kl).multiplyScalar(1 - ruis + 2 * ruis * rnd()); for (let j = 0; j < 3; j++) { this.p.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j)); this.k.push(this.c.r, this.c.g, this.c.b); this.u.push((p.getX(i + j) + p.getZ(i + j)) / 3, p.getY(i + j) / 3); } } }
  doos(p, s, yaw, kl, x = 0, z = 0) { this.vorm(new T.BoxGeometry(...s), kl, new T.Matrix4().compose(p, new T.Quaternion().setFromEuler(new T.Euler(x, yaw, z, 'YXZ')), v3(1, 1, 1))); }
  // een staaf of buis van a naar b
  staaf(a, b, r, kl, n = 7) { const d = v3().subVectors(b, a), l = d.length(); this.vorm(new T.CylinderGeometry(r, r, l, n), kl, new T.Matrix4().compose(v3().addVectors(a, b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.divideScalar(l)), v3(1, 1, 1))); }
  mesh(mat) { if (!this.p.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.k, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; return m; }
}

// baksteen: twee bij vier stenen per tegel, met smalle voegen. Wit, want de kleur komt uit de vorm
export function steenplaat() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8f8f8f'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) { const w = 128, a = i * w + (r % 2) * 64, t = 205 + Math.round(((r * 5 + ((i + 2) % 2) * 3) % 7) * 7); x.fillStyle = `rgb(${t},${t},${t})`; x.fillRect(a + 4, r * 64 + 4, w - 8, 56); x.fillStyle = 'rgba(255,255,255,.20)'; x.fillRect(a + 4, r * 64 + 4, w - 8, 5); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(a + 4, r * 64 + 53, w - 8, 7); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* kladblokken, zodat er per beeld niets nieuws gemaakt wordt */
export const _a = v3(), _b = v3(), _c = v3(), _q = new T.Quaternion(), _m = new T.Matrix4(), _e = new T.Euler(), _k = new T.Color(), _w = new T.Color('#fff2d8'), OP = v3(0, 1, 0);
