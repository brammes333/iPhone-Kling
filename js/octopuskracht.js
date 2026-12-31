// De kracht achter de klappen van de octopus-baas: een schokring over de grond, brokken die opspatten, een muur van stof, echte ontploffingen met scherven, en gerommel dat nog even naloopt in je beeld.
// En de metalen platen die hij met zijn geest uit de vloer trekt, krom buigt en naar je toe smijt (de regels daarvan staan in octopuspuin.js), en de golf waarmee hij je van zich af duwt. Alles zit in vaste voorraden, dus er wordt tijdens het vechten niets bijgemaakt.
import * as T from 'three';
import { glad, klem, samen, v3 } from './robotvorm.js';
import { kleur } from './voorwerpen.js';
const { Color } = T, N = { brok: 120, stof: 76, ring: 8, vuur: 44, scherf: 100, puin: 3, gat: 8 }, G_ = 26, TAU = Math.PI * 2, OP = v3(0, 1, 0), _p = v3(), _s = v3(), _q = new T.Quaternion(), _e = new T.Euler(), _m = new T.Matrix4(), _c = new T.Color(), WIT = new T.Color('#fff8ee'), AARDE = new T.Color('#5d4c55'), GRUIS = new T.Color('#7d86a0'), VUUR = ['#ffffff', '#c9f7ff', '#42d3f5', '#2a5fb8', '#1b2244'].map(k => new T.Color(k)), rnd = (a, b) => a + Math.random() * (b - a);
/* dezelfde plek schuift altijd dezelfde kant op, dan blijft een vorm dicht */ const hobbel = (g, k) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), h = Math.sin(Math.round(x * 97) * 12.9 + Math.round(y * 97) * 78.2 + Math.round(z * 97) * 37.7) * 43758.5, f = 1 + k * ((h - Math.floor(h)) * 2 - 1); a.setXYZ(i, x * f, y * f, z * f); } return g; };
const verloop = k => { for (let i = 1; i < VUUR.length; i++) if (k * (VUUR.length - 1) < i) return _c.copy(VUUR[i - 1]).lerp(VUUR[i], k * (VUUR.length - 1) - i + 1); return _c.copy(VUUR.at(-1)); };

// ---------------- een plaat uit de vloer ----------------
// Een los paneel van BX bij BZ meter. Met zijn geest geeft hij het een knik: krom() zegt waar een punt (x opzij, y = dikte, z) dan heen gaat. Het metaal zelf buigt zo mee, met zijn ribben, lichtstreep en klinknagels erop
const BX = 2.1, BZ = 1.45, ruis = (x, z, n) => { const h = Math.sin(Math.round(x * 5) * 12.9 + Math.round(z * 5) * 78.2 + n * 37.7) * 43758.5; return (h - Math.floor(h)) * 2 - 1; };
const krom = (x, y, z) => { const a = x * .72, R = 1 / .72 - y; return [Math.sin(a) * R, 1 / .72 - Math.cos(a) * R - .16 + .13 * x * z + .025 * ruis(x * 2, z * 2, 1), z * (1 - .05 * x * x)]; };
function vloerplaat() {
  const blok = (bx, by, bz, k, [x, y, z] = [0, 0, 0], nx = 1, nz = 1) => kleur(new T.BoxGeometry(bx, by, bz, nx, 1, nz).translate(x, y, z), k, .09), staal = '#6f7893', licht = '#949eb8', donker = '#474e66', L = [blok(BX, .10, BZ, staal, [0, 0, 0], 10, 4)];
  /* de randen, het reliëf van een loopplaat, een lichtstreep, klinknagels, en een balk aan de onderkant */ for (const z of [-1, 1]) L.push(blok(BX, .16, .13, donker, [0, .02, z * (BZ / 2 - .07)], 10, 1)); for (const x of [-1, 1]) L.push(blok(.13, .15, BZ, donker, [x * (BX / 2 - .07), .02, 0], 1, 4));
  for (let i = 0; i < 6; i++) for (const z of [-.42, .42]) L.push(kleur(new T.BoxGeometry(.24, .05, .07).rotateY((i + (z > 0)) % 2 ? .78 : -.78).translate(-.75 + i * .30, .065, z), licht, .1)); L.push(blok(1.35, .07, .15, '#8ff0ff', [0, .065, 0], 8, 1)); L.push(blok(BX * .84, .11, .16, donker, [0, -.10, 0], 10, 1)); for (const x of [-1, 1]) for (const z of [-1, 0, 1]) L.push(blok(.10, .08, .10, '#9aa4bd', [x * (BX / 2 - .07), .12, z * (BZ / 2 - .10)]));
  const g = samen(L), a = g.attributes.position; /* zijn rand is afgescheurd, geen rechte lijn */ for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), rx = Math.abs(x) > BX / 2 - .02, rz = Math.abs(z) > BZ / 2 - .03; if (rx) a.setX(i, x + Math.sign(x) * .05 * ruis(x * 2, z * 2, 4)); if (rz) a.setZ(i, z + Math.sign(z) * .05 * ruis(x * 2, z * 2, 5)); }
  { const q = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) q.set(krom(a.getX(i), a.getY(i), a.getZ(i)), i * 3); g.morphAttributes.position = [new T.BufferAttribute(q, 3)]; } g.computeVertexNormals(); g.boundingSphere = new T.Sphere(v3(), 1.6); return g;
}
/* het gat dat hij in de vloer achterlaat: donker, met een rafelige rand */ const gatvorm = () => { const P = [], n = 26, I = []; P.push(0, 0, 0); for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s_ = Math.sin(a), k = 1 / Math.max(Math.abs(c) / (BX / 2), Math.abs(s_) / (BZ / 2)) * (.93 + .06 * ruis(i, 3, 6)); P.push(c * k, 0, s_ * k); I.push(0, 1 + (i + 1) % n, 1 + i); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
/* metaal buigt met rukken: vast, en dan geeft het ineens mee */ const rukken = (u, n = 2) => { const x = klem(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return (i + glad(.1, .62, x - i)) / n; };

export class Kracht {
  constructor(S, rb, vlek) {
    Object.assign(this, { S, rb, rom: 0, L: { brok: [], stof: [], ring: [], vuur: [], scherf: [], gat: [] }, T_: 0, kruipT: 0, valT: 0 }); const { scene } = S, zet = (naam, g, m, n, schaduw = false) => { const q = this[naam] = new T.InstancedMesh(g, m, n); q.setColorAt(0, WIT); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.frustumCulled = false; q.castShadow = schaduw; q.count = 0; q.visible = false; scene.add(q); return q; };
    zet('brok', hobbel(new T.IcosahedronGeometry(.5, 0), .28), new T.MeshStandardMaterial({ flatShading: true, roughness: .92 }), N.brok, true); zet('stof', hobbel(new T.IcosahedronGeometry(.5, 1), .16).scale(1.15, .8, 1.15), new T.MeshStandardMaterial({ flatShading: true, roughness: 1, transparent: true, opacity: .62, depthWrite: false }), N.stof);
    { const g = new T.RingGeometry(.62, 1, 44, 2).rotateX(-Math.PI / 2), p = g.attributes.position, k = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = (Math.hypot(p.getX(i), p.getZ(i)) - .62) / .38, f = Math.sin(Math.PI * klem(u, 0, 1) ** 1.6); k.set([f, f, f], i * 3); } g.setAttribute('color', new T.BufferAttribute(k, 3)); zet('ring', g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), N.ring); }
    zet('vuur', hobbel(new T.IcosahedronGeometry(1, 1), .30), new T.MeshBasicMaterial({ toneMapped: false }), N.vuur); zet('scherf', new T.OctahedronGeometry(.5, 0).scale(.42, 1.3, .42), new T.MeshStandardMaterial({ flatShading: true, roughness: .2, emissive: '#2fd0f0', emissiveIntensity: .75 }), N.scherf, true);
    { const g = vloerplaat(), m = this.plaatM = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .5, metalness: .35, emissive: '#2fd0f0', emissiveIntensity: 0, side: T.DoubleSide }); this.platen = [...Array(N.puin)].map(() => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.visible = false; q.rotation.order = 'YXZ'; scene.add(q); return q; }); }
    zet('gat', gatvorm(), new T.MeshBasicMaterial({ color: '#2b2140', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), N.gat);
    this.licht = [...Array(N.puin)].map(() => { const s = vlek(); scene.add(s); return s; });
  }
  /* alles wat de videokaart vast klaar moet zetten */ get dingen() { return [this.brok, this.stof, this.ring, this.vuur, this.scherf, this.platen[0], this.gat]; }
  duw(naam, q) { const L = this.L[naam]; L.push(q); if (L.length > N[naam]) L.shift(); }
  rommel(k) { this.rom = Math.max(this.rom, k); }

  // n brokken spatten op: u = hoe hard opzij, h = hoe hard omhoog, m = hoe groot, d = een kant op
  brokken(p, n, u, h, m, kl, R = .4, d = null) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = Math.sin(a), c = Math.cos(a), f = rnd(.35, 1); this.duw('brok', { p: v3(p.x + s * R * rnd(.3, 1), p.y + .1, p.z + c * R * rnd(.3, 1)), v: v3(s * u * f + (d ? d.x * rnd(2, 7) : 0), h * rnd(.45, 1), c * u * f + (d ? d.z * rnd(2, 7) : 0)), y: p.y, s: m * rnd(.35, 1) ** 1.5, r: Math.random() * 9, w: rnd(5, 15), t: 0, T: rnd(.8, 1.5), kl: _c.copy(kl || AARDE).multiplyScalar(rnd(.65, 1.05)).clone() }); } }
  // een kring van stof die laag over de grond wegrolt
  stofmuur(p, R, n, k, kl) { for (let i = 0; i < n; i++) { const a = (i + Math.random() * .7) / n * TAU, s = Math.sin(a), c = Math.cos(a), u = R * rnd(2.4, 3.6); this.duw('stof', { p: v3(p.x + s * R * .25, p.y + .25 * k, p.z + c * R * .25), v: v3(s * u, rnd(.4, 1.6), c * u), rem: 4.2, s: k * rnd(.45, .95), t: 0, T: rnd(.40, .72), kl: _c.copy(kl || AARDE).lerp(AARDE, .42).clone() }); } }
  // een zuil van stof die recht omhoog schiet
  zuil(p, n, k, kl) { for (let i = 0; i < n; i++) this.duw('stof', { p: v3(p.x + rnd(-.5, .5) * k, p.y + .2, p.z + rnd(-.5, .5) * k), v: v3(rnd(-1.2, 1.2), rnd(3, 11) * Math.sqrt(k), rnd(-1.2, 1.2)), rem: 3.4, s: k * rnd(.35, .75), t: 0, T: rnd(.45, .80), kl: _c.copy(kl || AARDE).lerp(AARDE, .5).clone() }); }
  schokring(p, R, duur, k = 1, kl = WIT) { this.duw('ring', { p: v3(p.x, p.y + .05, p.z), R, T: duur, t: 0, k, kl: new Color(kl) }); }
  // hij duwt je met zijn geest weg: ringen in de lucht, van hem naar jou toe, steeds groter
  duwgolf(van, naar) { const d = _p.subVectors(naar, van), l = Math.max(.5, d.length()); d.divideScalar(l); const q = new T.Quaternion().setFromUnitVectors(OP, d); for (let i = 0; i < 4; i++) this.duw('ring', { p: v3(van.x, van.y, van.z), v: d.clone().multiplyScalar((l + 2.5) / .30), q, R: 2.3 - .25 * i, T: .30, t: -.045 * i, k: 1.5 - .25 * i, kl: new Color('#c9f3ff') }); }

  // een zware klap op de grond. k = 1 is een tentakel die neerdreunt
  dreun(p, k = 1, d = null, van = null /* de kleur van het gruis, anders die van de grond */) { const { S } = this, kl = van || this.rb.kleurOnder(v3(p.x, p.y + .05, p.z)), l = Math.hypot(p.x - S.p.x, p.z - S.p.z), dicht = klem(1.35 - l / 20, 0, 1); this.schokring(p, 5.2 * k, .34, .9); this.schokring(p, 3.0 * k, .22, .6); this.brokken(p, Math.round(14 * k), 6.5, 11 * Math.sqrt(k), .52 * Math.sqrt(k), kl, .7 * k, d); this.stofmuur(p, 2.6 * k, Math.round(11 * k), .95 * k, kl); this.zuil(p, Math.round(5 * k), .85 * k, kl); S.cam.schud = Math.max(S.cam.schud, .55 * k * dicht); this.rommel(.075 * k * dicht); return dicht; }
  // een kristal ontploft echt: een felle kern die openklapt en donker uitdooft, scherven alle kanten op, en een schokring
  knal(p, R, k = 1, na = false) {
    const { S } = this, l = Math.hypot(p.x - S.p.x, p.z - S.p.z), dicht = klem(1.35 - l / 17, 0, 1); for (let i = 0, n = na ? 3 : 9; i < n; i++) { const a = i / n * TAU + Math.random(), m = i ? 1 : 0; this.duw('vuur', { p: v3(p.x + Math.sin(a) * R * .22 * m, p.y + rnd(.2, .5) * R, p.z + Math.cos(a) * R * .22 * m), v: v3(Math.sin(a) * R * 3.2 * m, rnd(1.5, 4) * (1 + m), Math.cos(a) * R * 3.2 * m), rem: 5, s: R * (i ? rnd(.13, .25) : .40), r: Math.random() * 6, t: -.014 * i, T: i ? rnd(.20, .34) : .15 }); }
    for (let i = 0, n = Math.round((na ? 5 : 15) * k); i < n; i++) { const a = Math.random() * TAU, u = rnd(5, 15); this.duw('scherf', { p: v3(p.x, p.y + .4, p.z), v: v3(Math.sin(a) * u, rnd(4, 14), Math.cos(a) * u), y: p.y, s: rnd(.16, .55) * Math.sqrt(k), r: Math.random() * 9, w: rnd(9, 22), t: 0, T: rnd(.6, 1.1) }); }
    this.schokring(p, R * 2.1, .30, 1.1, '#9deeff'); if (na) { S.cam.schud = Math.max(S.cam.schud, .10 * dicht); return dicht; } const kl = this.rb.kleurOnder(v3(p.x, p.y + .05, p.z)); this.brokken(p, 7, 6, 10, .40, kl, .5); this.stofmuur(p, R * .95, 7, .8, kl); S.cam.schud = Math.max(S.cam.schud, .34 * k * dicht); this.rommel(.06 * k * dicht); return dicht;
  }

  // ---------------- hij komt op je af ----------------
  // zijn tentakels krioelen over de grond: steentjes en stof spatten eronder weg, en hoe dichterbij hij komt, hoe meer de grond om jou heen al meetrilt
  kruip(dt, o) {
    const { S } = this, r = o.robot, q = o.rb.translation(), v = o.rb.linvel(), s = Math.hypot(v.x, v.z), y = (r.y0 || 0) + .02, l = Math.hypot(q.x - S.p.x, q.z - S.p.z), dicht = klem(1.2 - l / 18, 0, 1), vol = klem(s / 14, 0, 1); this.rommel(.034 * dicht * vol); this.kruipT -= dt; if (this.kruipT > 0) return; this.kruipT = .045; const kl = this.rb.kleurOnder(v3(q.x, y, q.z));
    for (let i = 0; i < 2; i++) { const a = r.yaw + rnd(-2.2, 2.2), R = rnd(1.0, 2.3), p = v3(q.x + Math.sin(a) * R, y, q.z + Math.cos(a) * R); this.brokken(p, 1, 2.4, 5.5 * vol, .20, kl, .1, { x: -Math.sin(r.yaw) * .3, z: -Math.cos(r.yaw) * .3 }); this.duw('stof', { p: v3(p.x, y + .15, p.z), v: v3(Math.sin(a) * 2.2, rnd(.5, 1.6), Math.cos(a) * 2.2), rem: 4, s: rnd(.28, .60), t: 0, T: rnd(.28, .48), kl: _c.copy(kl).lerp(AARDE, .55).clone() }); }
    /* de steentjes bij jouw voeten springen op */ if (Math.random() < dicht) { const a = Math.random() * TAU, R = rnd(.5, 2.4); this.duw('brok', { p: v3(S.p.x + Math.sin(a) * R, y + .03, S.p.z + Math.cos(a) * R), v: v3(rnd(-.4, .4), rnd(1.4, 3.4) * dicht, rnd(-.4, .4)), y, s: rnd(.05, .11), r: Math.random() * 9, w: 8, t: 0, T: .45, kl: kl.clone() }); }
  }

  // een klauw die in de grond slaat terwijl hij razend op je af rent
  klauw(p, yaw) { const kl = this.rb.kleurOnder(p), l = Math.hypot(p.x - this.S.p.x, p.z - this.S.p.z); this.rommel(.10 * klem(1.3 - l / 16, 0, 1)); this.brokken(p, 5, 3.6, 5.5, .24, kl, .25, { x: -Math.sin(yaw) * .5, z: -Math.cos(yaw) * .5 }); for (let i = 0; i < 4; i++) { const a = Math.random() * TAU; this.duw('stof', { p: v3(p.x, p.y + .12, p.z), v: v3(Math.sin(a) * 3, rnd(.6, 1.8), Math.cos(a) * 3), rem: 4, s: rnd(.35, .7), t: 0, T: rnd(.3, .5), kl: _c.copy(kl).lerp(AARDE, .55).clone() }); } }

  // ---------------- wat hij naar je toe smijt ----------------
  puin(dt, r, y0, aan) {
    const L = aan ? r.puin || [] : [], T_ = this.T_; this.valT -= dt; const val = this.valT < 0; if (val) this.valT = .05; this.plaatM.emissiveIntensity = .015; this.licht.forEach((s, i) => {
      const b = L[i], m = this.platen[i]; m.visible = !!b && (b.st === 'los' || b.wrik > 0); s.visible = m.visible && (b.st === 'los' || b.op > 0); if (!m.visible) return; const los = b.st === 'los', w = b.wrik ?? 1, op = los ? 1 : b.op || 0, k = los ? 0 : b.klaar || 0, u = los ? b.u_ ?? 1 : b.u_ = rukken(b.buig || 0), buigt = los ? 0 : Math.sin(Math.PI * klem(b.buig || 0, 0, 1)), tril = los ? 0 : op > 0 ? (.02 + .05 * k + .07 * buigt) * op : .035 * w; _p.set(b.x + Math.sin(T_ * 43 + i) * tril, b.y + Math.sin(T_ * 51 + i * 2) * tril, b.z + Math.cos(T_ * 47 + i) * tril);
      m.morphTargetInfluences[0] = u; const R = m.rotation, plat = 1 - u, kant = b.k % 2 ? -1 : 1;
      /* in de vloer: een kant komt al omhoog, met schokken. In de lucht hangt hij schuin naar je toe, zodat je ziet wat hij ermee doet */ if (op <= 0) { R.set(-.10 * w * (1 + .5 * Math.sin(T_ * 37 + i)), b.yaw, kant * -.12 * w * (1 + .4 * Math.sin(T_ * 29))); _p.y = y0 + .05 + .14 * w; }
      else if (!los) R.set(1.05 * glad(0, .6, op) + .10 * Math.sin(T_ * .9 + i) * plat - .5 * k, b.yaw + kant * -.35 * op * (1 - k), kant * (.16 * Math.sin(T_ * .8 + i) + .35 * k));
      else if (b.val) R.set(b.t * 3 + 1, b.yaw, b.t * 2); else /* over de kop, zo snel dat je hem nog net ziet */ R.set(.6 + b.t * 26, Math.atan2(b.naar.x - b.van.x, b.naar.z - b.van.z), kant * .35);
      m.position.copy(_p); s.position.copy(_p); s.scale.setScalar(2.4); s.material.opacity = (los ? b.val ? 0 : .10 : .05 + .12 * buigt + .08 * k) * op;
      /* er valt gruis af zolang hij het paneel optilt, en in de vlucht laat het een spoor van vonken achter */ if (los && !b.val) this.S.vonk.spat(_p, { x: 0, y: .1, z: 0 }, 2, .45); if (!val) return; if (!los && op < .999) this.duw('brok', { p: v3(_p.x + rnd(-.7, .7), Math.max(y0 + .1, _p.y - .2), _p.z + rnd(-.5, .5)), v: v3(0, op > 0 ? -1 : rnd(1, 3), 0), y: y0, s: rnd(.05, .14), r: Math.random() * 9, w: 6, t: 0, T: 1.1, kl: _c.copy(GRUIS).multiplyScalar(rnd(.7, 1.1)).clone() });
    });
  }
  /* een plaat schiet los: er blijft een gat achter */ gatOp(p, yaw) { this.duw('gat', { p: v3(p.x, p.y + .02, p.z), yaw, t: 0, T: 7 }); }

  // ---------------- elk beeld ----------------
  stap(dt) {
    this.T_ += dt; const { S } = this, oog = S.camera.position, dichtbij = m => _s.multiplyScalar(.08 + .92 * glad(.8, m, _p.distanceTo(oog))) /* vlak voor de camera klein, anders zie je niets meer */, zet = (naam, f) => { const L = this.L[naam], m = this[naam]; let n = 0; for (let i = L.length - 1; i >= 0; i--) if ((L[i].t += dt) > L[i].T) L.splice(i, 1); for (const q of L) { if (q.t < 0) continue; f(q, q.t / q.T, n); m.setMatrixAt(n++, _m.compose(_p, _q, _s)); } m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
    const val = q => { q.v.y -= G_ * dt; q.p.addScaledVector(q.v, dt); const h = q.y + q.s * .3; if (q.p.y < h && q.v.y < 0) { q.p.y = h; q.v.y = q.v.y < -3 ? q.v.y * -.34 : 0; q.v.x *= .55; q.v.z *= .55; q.w *= .5; } q.r += q.w * dt; _p.copy(q.p); _q.setFromEuler(_e.set(q.r, q.r * .7, 0)); };
    zet('brok', (q, u, i) => { val(q); _s.setScalar(q.s * (1 - glad(.72, 1, u))); dichtbij(3); this.brok.setColorAt(i, q.kl); }); zet('scherf', (q, u, i) => { val(q); _s.setScalar(q.s * (1 - glad(.65, 1, u))); this.scherf.setColorAt(i, _c.set('#bff5ff')); });
    zet('stof', (q, u, i) => { q.v.multiplyScalar(Math.exp(-q.rem * dt)); q.p.addScaledVector(q.v, dt); _p.copy(q.p); _q.setFromEuler(_e.set(i, i * 2, 0)); _s.setScalar(Math.max(.001, q.s * (.45 + 1.0 * Math.sqrt(u)) * (1 - u * u))); dichtbij(4.5); this.stof.setColorAt(i, q.kl); });
    zet('ring', (q, u, i) => { if (q.v) q.p.addScaledVector(q.v, dt); _p.copy(q.p); if (q.q) _q.copy(q.q); else _q.identity(); const R = q.R * (.12 + .88 * (1 - (1 - u) ** 2.6)); _s.set(R, 1, R); this.ring.setColorAt(i, _c.copy(q.kl).multiplyScalar(.62 * q.k * (1 - u) ** 1.5)); });
    zet('vuur', (q, u, i) => { q.v.multiplyScalar(Math.exp(-q.rem * dt)); q.p.addScaledVector(q.v, dt); _p.copy(q.p); _q.setFromEuler(_e.set(q.r, q.r * 2, 0)); _s.setScalar(Math.max(.001, q.s * (.35 + .9 * (1 - (1 - u) ** 3)) * (1 - glad(.45, 1, u)))); dichtbij(6); this.vuur.setColorAt(i, verloop(u * 1.05)); });
    zet('gat', (q, u) => { _p.copy(q.p); _q.setFromAxisAngle(OP, q.yaw); _s.setScalar(Math.max(.001, glad(0, .012, u) * (1 - glad(.93, 1, u)))); });
    if (this.rom > .001) { S.cam.schud = Math.max(S.cam.schud, this.rom); this.rom *= Math.exp(-2.6 * dt); }
  }
  wis() { for (const n in this.L) this.L[n].length = 0; this.rom = 0; }
}

