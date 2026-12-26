// Hoe het pakketje met leven eruitziet: een witte koffer met een groen kruis, en een zuil van groen licht zodat je hem van ver ziet liggen. Wanneer hij komt en waar hij ligt staat in pakket.js. Hoort bij rioolbeeld.js.
import * as T from 'three';
import { v3, glad, TAU, Bak } from './rioolbak.js';
const LICHT = new T.Color('#6dff3a').multiplyScalar(1.7);
export const pakketbeeld = {
  pakketMaak() {
    const g = this.pk = new T.Group(), B = new Bak(), w = .84, h = .56, d = .44, D = '#2f3a42', at = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z); B.vorm(new T.BoxGeometry(w, h, d), '#eef3ea', at(0, 0, 0), .03); for (const x of [-1, 1]) B.vorm(new T.BoxGeometry(.07, h + .03, d + .03), D, at(x * w * .38, 0, 0), .03); B.vorm(new T.BoxGeometry(w + .02, .035, d + .02), D, at(0, h * .20, 0), .03); for (const x of [-1, 1]) B.vorm(new T.BoxGeometry(.05, .10, .05), D, at(x * .15, h / 2 + .05, 0), .03); B.vorm(new T.BoxGeometry(.35, .05, .05), D, at(0, h / 2 + .11, 0), .03);
    const m = B.mesh(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .5, emissive: '#b9d6c0', emissiveIntensity: .30 })), C = new Bak(); for (const s of [-1, 1]) for (const [a, b] of [[.30, .10], [.10, .30]]) C.vorm(new T.BoxGeometry(a, b, .03), '#ffffff', at(0, -.02, s * (d / 2 + .012)), 0); const k = C.mesh(new T.MeshBasicMaterial({ color: LICHT, toneMapped: false })); g.add(m, k);
    const n = 16, v = [], c = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + TAU / n; for (const [q, y] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { const r = y ? .75 : .42, f = y ? 0 : .20; v.push(Math.sin(q) * r, y * 5.5, Math.cos(q) * r); c.push(f * .36, f, f * .20); } } const z = new T.BufferGeometry(); z.setAttribute('position', new T.Float32BufferAttribute(v, 3)); z.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    this.pkZuil = new T.Mesh(z, new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.BackSide, fog: false, toneMapped: false })); this.pkZuil.renderOrder = 5; for (const q of [m, k, this.pkZuil]) { q.frustumCulled = false; q.receiveShadow = false; } /* altijd in beeld, heel klein: dan is alles al een keer getekend als hij komt */ this.g.add(g, this.pkZuil); this.pkK = 0;
  },
  pakketStap(dt) {
    const q = this.riool.pakket, ja = !!(q?.P || q?.kade) && q.st !== 'weg', t = this.tijd.value; this.pkK += ((ja ? 1 : 0) - this.pkK) * (1 - Math.exp(-9 * dt)); if (ja) (this.pkP ??= v3()).set(q.p.x, q.p.y, q.p.z); const p = this.pkP, k = Math.max(.001, this.pkK); this.pk.scale.setScalar(k); this.pkZuil.scale.set(k, Math.max(.001, k * glad(0, .4, ja && q.st === 'ligt' ? q.t : ja ? .15 : .4)), k); if (!p) { this.pk.position.set(0, -60, 0); this.pkZuil.position.copy(this.pk.position); return; }
    this.pk.position.copy(p); this.pk.position.y += .07 * Math.sin(t * 2.4); this.pk.rotation.y = t * 1.1; this.pkZuil.position.set(p.x, p.y - .30, p.z);
  }
};
