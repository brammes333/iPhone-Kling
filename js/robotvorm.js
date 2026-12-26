// Waar alle robots uit gebouwd zijn: hoekige platen van donker metaal, gloeiende naden, en poten die op hun plek blijven staan.
// Alleen beeld. Een deel is een samengevoegde vorm, dus een tekenopdracht.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kleur } from './voorwerpen.js';
export const STAAL = { diep: '#232734', donker: '#343b4e', mid: '#4a5369', licht: '#6b7690', rand: '#8f9ab2', tand: '#dfe5ee' };
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// een blok dat aan een kant smaller is. top = hoeveel de bovenkant over heeft [x, z], voor = hoeveel de voorkant over heeft [x, y]
export function plaat(x, y, z, k, p = [0, 0, 0], { top = [1, 1], voor = [1, 1], r = [0, 0, 0], schuif = 0 } = {}) { const g = new T.BoxGeometry(x, y, z), a = g.attributes.position; for (let i = 0; i < a.count; i++) { let X = a.getX(i), Y = a.getY(i), Z = a.getZ(i); const h = Y / y + .5, f = Z / z + .5; X *= (1 + (top[0] - 1) * h) * (1 + (voor[0] - 1) * f); Z *= 1 + (top[1] - 1) * h; Y *= 1 + (voor[1] - 1) * f; Z += schuif * h; a.setXYZ(i, X, Y, Z); } g.rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p); return kleur(g, k, .05); }
export const bol = (r, k, p = [0, 0, 0], s = [1, 1, 1], n = 1) => kleur(new T.IcosahedronGeometry(r, n).scale(...s).translate(...p), k, .05);
export const kegel = (r0, r1, h, k, p = [0, 0, 0], r = [0, 0, 0], n = 6) => kleur(new T.CylinderGeometry(r1, r0, h, n).rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p), k, .05);
// een dunne plaat langs punten [x, y], met de dikte langs z
export function vlies(punten, dik, k, p = [0, 0, 0]) { const g = new T.ExtrudeGeometry(new T.Shape(punten.map(a => new T.Vector2(...a))), { depth: dik, bevelEnabled: false }); g.translate(p[0], p[1], p[2] - dik / 2); return kleur(g, k, .05); }
export const samen = L => { const g = mergeGeometries(L.map(g => { g = g.index ? g.toNonIndexed() : g; for (const n in g.attributes) if (n !== 'position' && n !== 'normal' && n !== 'color') g.deleteAttribute(n); return g; })); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
// elke robot heeft een eigen huid (die licht op bij een klap) en eigen licht (ogen en naden)
export function huid(k) { const m = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .46, metalness: .22, emissive: '#ffffff', emissiveIntensity: 0 }), g = new T.MeshBasicMaterial({ color: k, toneMapped: false }); g.basis = new T.Color(k); return { m, g }; }
// gloei = 0 (uit) tot 1 (gewoon) en verder: hoe hoger, hoe witter
export const gloei = (g, w) => { g.color.copy(g.basis).multiplyScalar(Math.min(1, .12 + .88 * w)); if (w > 1) g.color.lerp(WIT, Math.min(.75, (w - 1) * .5)); }; const WIT = new T.Color('#fff6e6');
export const deel = (g, m, ouder, p, schaduw = true) => { const q = new T.Mesh(g, m); q.castShadow = schaduw; q.receiveShadow = schaduw; if (p) q.position.set(...p); ouder.add(q); return q; };
export const groep = (ouder, p = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); ouder.add(g); return g; };
// een staaf van a naar b. De vorm loopt van y 0 tot 1, met zijn voorkant naar +z
const _x = v3(), _y = v3(), _z = v3(), _m = new T.Matrix4();
export function strek(q, a, b, voor) { _y.subVectors(b, a); const l = _y.length() || 1e-4; _y.divideScalar(l); _z.copy(voor).addScaledVector(_y, -_y.dot(voor)); if (_z.lengthSq() < 1e-6) _z.set(1, 0, 0); _z.normalize(); _x.crossVectors(_y, _z); q.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); q.position.copy(a); q.scale.set(1, l, 1); }
// knie van een poot: h = heup, f = voet, buig = kant waar de knie heen gaat
export function knie(h, f, l1, l2, buig, uit = v3()) { const d = _x.subVectors(f, h), l = klem(d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); d.normalize(); const a = (l1 * l1 + l * l - l2 * l2) / (2 * l), b = Math.sqrt(Math.max(0, l1 * l1 - a * a)); _z.copy(buig).addScaledVector(d, -d.dot(buig)).normalize(); return uit.copy(h).addScaledVector(d, a).addScaledVector(_z, b); }

// Poten die niet schuiven: een voet staat stil in de wereld en zwaait dan in een keer naar de volgende plek.
// thuis = plek van elke voet onder zijn lijf [x, z], op = wanneer elke voet aan de beurt is (0 tot 1), pas(v) = lengte van een hele cyclus, zwaai(v) = welk deel daarvan los van de grond, til = hoe hoog
export class Poten {
  constructor(c) { Object.assign(this, c); this.f = c.thuis.map(() => ({ p: v3(), van: v3(), nu: v3(), los: false, u: 0 })); this.fase = 0; this.vers = true; this.tik = null; }
  plek(i, P, yaw, uit) { const [x, z] = this.thuis[i], s = Math.sin(yaw), c = Math.cos(yaw); return uit.set(P.x + x * c + z * s, this.y, P.z - x * s + z * c); }
  // P = zijn plek, v = zijn snelheid, y = de grond
  stap(dt, P, yaw, v, y = 0) {
    this.y = y; const s = Math.hypot(v.x, v.z), d = this.yaw === undefined ? 0 : Math.abs(yaw - this.yaw) % 6.283 / Math.max(dt, 1e-3) * this.straal, ga = Math.max(s, Math.min(d, 3)); this.yaw = yaw; if (this.vers) { this.vers = false; this.f.forEach((f, i) => { this.plek(i, P, yaw, f.p); f.nu.copy(f.p); f.los = false; }); }
    const W = this.zwaai(s), L = this.pas(ga), f0 = ga > .08 ? ga / L : 0; let ver = 0; this.f.forEach((f, i) => { ver = Math.max(ver, f.los ? 1 : this.plek(i, P, yaw, _x).distanceTo(f.p) / this.mag); }); const f1 = Math.max(f0, ver > .35 || this.f.some(f => f.los) ? .9 / this.rust : 0); this.fase += f1 * dt; const T = f1 > 0 ? (1 - W) / f1 : 0; this.slag = f1;
    this.f.forEach((f, i) => { const u = (this.fase + this.op[i]) % 1, z = u >= 1 - W, h = this.plek(i, P, yaw, _y); if (z && !f.los) { f.los = true; f.van.copy(f.nu); } if (f.los) { const k = z ? (u - 1 + W) / W : 1; h.x += v.x * T * .5; h.z += v.z * T * .5; if (k >= 1 || !z) { f.p.copy(f1 > 0 ? h : f.nu); f.p.y = y; f.los = false; f.nu.copy(f.p); this.tik?.(i, f.p, s); } else { const e = glad(0, 1, k); f.nu.copy(f.van).lerp(h, e); f.nu.y += Math.sin(Math.PI * k) * this.til(s); } f.u = k; } else { if (h.distanceTo(f.p) > this.mag * 2.2) f.p.copy(h); f.nu.copy(f.p); f.u = 0; } });
  }
}
