// Alles wat er in de smalle straat (valstraat.js) kapot gaat, in de film over vroeger (valspel.js): het huis van zijn ouders zakt verdieping voor verdieping in, balkons breken af waar de spin zijn poten zet, waslijnen knappen, en de straal van het schip brandt gaten met een gloeiende rand.
// Er wordt niets nagerekend met natuurkunde: vooraf krijgt elk stuk (een handvol driehoeken) mee wanneer het losraakt, hoe hard het wegvliegt en wanneer het ligt. De videokaart zet het neer waar het op dat moment hoort. Daarom kost het bijna niets, en klopt elk moment, ook als je ergens middenin begint.
// zet(t) = de tijd van de film. Het huis: het bovenste blok zakt als een geheel (zak), en breekt van onderen af tegen het puin.
import * as T from 'three';
import { v3, klem, glad, TAU } from './rioolbak.js';
import { STRAAT, THUIS, grond, puinY, straatstof } from './valstraat.js';
import { SPIN } from './reuzenloop.js';
import { knip, moe } from './knip.js';
const G = 9.8, HART = [-7.4, 0], /* daar slaat de straal in: het blok erboven verliest zijn steun */ BREUK = 14.0, ONDER = 2.0, TOP = 23.5, mix = (a, b, u) => a + (b - a) * u, gok = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); }, gok3 = (a, b, c) => gok(a * 1.31 + b * 17.7 + c * 113.3);
// hoe ver het blok gezakt is, u tellen na het begin. Op elke vloer houdt het even in
const ZAK = (() => { const L = [], st = 1 / 120; let d = 0, v = 0, w = 3; for (let i = 0; i < 700; i++) { L.push(d); v += 8.4 * st; d += v * st; if (d > w) { w += 3; v *= .56; } } return u => { if (u <= 0) return 0; const x = u / st, i = Math.min(L.length - 2, Math.floor(x)); return Math.min(TOP, mix(L[i], L[i + 1], Math.min(1, x - i))); }; })();
const ZAKT = d => { let a = 0, b = 5; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (ZAK(m) < d) a = m; else b = m; } return b; };
export { ZAK };
// de momenten dat er een vloer op de volgende slaat: [tijd, hoogte]
export const VLOEREN = [3, 6, 9, 12, 15, 18].map(d => [SPIN.instort + ZAKT(d), Math.max(ONDER, BREUK - d)]);

export class Instort {
  // V = de straat, passen = waar en wanneer de spin zijn poten in de muur slaat (reuzenloop.js)
  constructor(V, passen, lijfZ) { this.V = V; this.passen = passen; this.lijfZ = lijfZ; this.eigen = { filmT: { value: 0 }, zakD: { value: 0 }, boorA: { value: [v3(), v3()] }, boorB: { value: [v3(0, 0, 1), v3(0, 0, 1)] }, boorT: { value: new T.Vector2(-1, -1) } }; knip(this.bouw_()); }
  // dezelfde stof als de straat (valstraat.js), met drie dingen erbij: stukken die bewegen, gaten die gloeien, en een patroon dat aan de steen vastzit en niet aan de wereld
  stof(o = {}) {
    const { V } = this, m = straatstof(V.U, { kaart: V.kaart }), ruil = (s, a, b) => { if (!s.includes(a)) console.warn('valinstort: niet gevonden', a.slice(0, 50)); return s.replace(a, b); }; Object.assign(m.uniforms, this.eigen); Object.assign(m.defines, o); let v = m.vertexShader, f = m.fragmentShader;
    v = ruil(v, 'attribute vec4 kl, gd;', `attribute vec4 kl, gd;
#ifdef STUK
attribute vec4 st1, st2, st3; uniform float filmT, zakD; vec3 om(vec3 p, vec3 a, float h) { float c = cos(h), s = sin(h); return p * c + cross(a, p) * s + a * dot(a, p) * (1. - c); }
#endif
varying vec3 vR;`);
    v = ruil(v, '  vec4 w = modelMatrix * vec4(position, 1.);', `  vec3 pp = position; vR = (modelMatrix * vec4(position, 1.)).xyz;
#ifdef STUK
  { float u = filmT - st1.w; if (u < 0.) { pp.y -= zakD * step(${BREUK.toFixed(2)}, st1.y) * step(.5, st3.w + 1.) * HUISK; pp.x += HUISK * step(${BREUK.toFixed(2)}, st1.y) * zakD * .035 * smoothstep(0., 20., st1.y); } else { u = min(u, st2.w); float h = length(st3.xyz); pp = st1.xyz + om(pp - st1.xyz, st3.xyz / max(h, 1e-4), h * u) + st2.xyz * u; pp.y -= st3.w + VALK * u * u; } }
#endif
  vec4 w = modelMatrix * vec4(pp, 1.);`);
    f = ruil(f, 'varying vec3 vW;', `varying vec3 vW, vR; uniform vec3 boorA[2], boorB[2]; uniform vec2 boorT;`);
    f = ruil(f, 'vec3 vlak = n;', `/* gaten van de straal */ vec3 heet = vec3(0.); for (int i = 0; i < 2; i++) { float bt = i == 0 ? boorT.x : boorT.y; if (bt < 0.) continue; vec3 ab = boorB[i] - boorA[i]; float q = clamp(dot(vR - boorA[i], ab) / dot(ab, ab), 0., 1.); vec3 e = vR - boorA[i] - ab * q; float d = length(e); if (d > 5.) continue; vec3 cel = floor(vR * 1.7); float r = d + (fract(sin(dot(cel, vec3(12.9, 78.2, 37.7))) * 43758.5) - .5) * .75 + (fract(sin(dot(floor(vR * 5.), vec3(39.3, 11.1, 83.1))) * 24634.6) - .5) * .22; if (r < 1.38) discard; float k = smoothstep(3.1, 1.40, r), na_ = exp(-bt * .85), w2 = smoothstep(1.95, 1.40, r); heet += (mix(vec3(1.7, .16, .02), vec3(3.4, 1.5, .34), clamp(w2 * 1.3 - bt * .16, 0., 1.)) * k * k * na_ + vec3(5., 5.6, 4.2) * w2 * exp(-bt * 5.)); }
  vec3 vlak = n, nR = normalize(cross(dFdx(vR), dFdy(vR)));`);
    f = ruil(f, 'vec2 u = abs(n.y) > .6 ? vW.xz : vec2(abs(n.x) > abs(n.z) ? vW.z : vW.x, vW.y);', 'vec2 u = abs(nR.y) > .6 ? vR.xz : vec2(abs(nR.x) > abs(nR.z) ? vR.z : vR.x, vR.y);'); f = ruil(f, 'float f = fract(vW.y / .085)', 'float f = fract(vR.y / .085)');
    f = ruil(f, 'gl_FragColor = vec4(uit, 1.);', 'uit += heet; gl_FragColor = vec4(uit, 1.);'); if (o.STUK) { v = v.replaceAll('HUISK', o.HUISK || '0.').replaceAll('VALK', o.VALK || '4.9'); } m.vertexShader = v; m.fragmentShader = f; return m;
  }
  // verdeel een vorm (losse driehoeken) in stukken. cel(x, y, z) = een naam per stuk, doe(stuk) = wat het gaat doen: { t, v: [x, y, z], w: [x, y, z], uL, D }
  *stukken_(g, cel, doe) {
    const P = g.attributes.position.array, n = P.length / 9, M = new Map(), wie = new Array(n); for (let i = 0; i < n; i++) { if (!(i & 255) && moe()) yield; const a = i * 9, x = (P[a] + P[a + 3] + P[a + 6]) / 3, y = (P[a + 1] + P[a + 4] + P[a + 7]) / 3, z = (P[a + 2] + P[a + 5] + P[a + 8]) / 3, id = cel(x, y, z, i); let q = M.get(id); if (!q) M.set(id, q = { id, x: 0, y: 0, z: 0, n: 0, laag: 1e9 }); q.x += x; q.y += y; q.z += z; q.n++; q.laag = Math.min(q.laag, P[a + 1], P[a + 4], P[a + 7]); wie[i] = q; }
    let k = 0; for (const q of M.values()) { if (moe()) yield; q.x /= q.n; q.y /= q.n; q.z /= q.n; Object.assign(q, { v: [0, 0, 0], w: [0, 0, 0], uL: 0, D: 0, t: 1e6 }, doe(q, k++)); }
    const A = new Float32Array(n * 12), B = new Float32Array(n * 12), C = new Float32Array(n * 12); for (let i = 0; i < n; i++) { if (!(i & 255) && moe()) yield; const q = wie[i]; for (let j = 0; j < 3; j++) { const o = i * 12 + j * 4; A[o] = q.x; A[o + 1] = q.y; A[o + 2] = q.z; A[o + 3] = q.t; B[o] = q.v[0]; B[o + 1] = q.v[1]; B[o + 2] = q.v[2]; B[o + 3] = q.uL; C[o] = q.w[0]; C[o + 1] = q.w[1]; C[o + 2] = q.w[2]; C[o + 3] = q.D; } }
    g.setAttribute('st1', new T.BufferAttribute(A, 4)); g.setAttribute('st2', new T.BufferAttribute(B, 4)); g.setAttribute('st3', new T.BufferAttribute(C, 4)); return M;
  }
  // hoe lang valt iets van hoogte h naar y, met snelheid v omhoog
  static val(h, y, v, k = 4.9) { return h <= y ? .02 : (v + Math.sqrt(v * v + 4 * k * (h - y))) / (2 * k); }
  *bouw_() {
    const { V } = this, S = Instort;
    /* het huis van zijn ouders */ this.stofH = this.stof({ STUK: 1, HUISK: '1.' }); const cel = (x, y, z) => { const r = .45; return `${Math.floor((x + r * Math.sin(y * 3.1 + z * 1.7)) / 1.75)},${Math.floor((y + r * Math.sin(x * 2.3 + z * 2.9)) / 1.5)},${Math.floor((z + r * Math.sin(y * 2.7 + x * 1.9)) / 1.75)}`; };
    for (const m of V.g.thuis.children) { yield* this.stukken_(m.geometry, cel, (q, i) => {
      const a = gok(i + .1), b = gok(i + .3), c = gok(i + .7), nodig = q.y < BREUK ? Math.max(.1, BREUK - q.y) : Math.max(BREUK - ONDER, q.y - ONDER) + .02, u0 = Math.max(0, ZAKT(Math.min(TOP - .1, nodig)) - .10 * a), D = q.y < BREUK ? 0 : ZAK(u0), h0 = q.y - D, dx = q.x - HART[0], dz = q.z - HART[1], l = Math.hypot(dx, dz) || 1, rand = glad(1.2, 4.5, l), kr = mix(.6, 4.6, a * a) * rand + .3; let vx = dx / l * kr + (b - .5) * 1.2, vz = dz / l * kr + (c - .5) * 1.4; const vy = mix(-2.6, 2.4, b) * (q.y < BREUK ? .6 : 1); let y1 = .3, uL = S.val(h0, y1, vy); /* niet door de huizen aan de overkant */ for (let k = 0; k < 3; k++) { const X = q.x + vx * uL; if (X > 3.5) vx = (3.5 - q.x) / uL; if (q.z + vz * uL < -11) vz = (-11 - q.z) / uL; const Z = q.z + vz * uL; y1 = grond(X, Z) + puinY(Math.min(X, 3.5), Z) * mix(.45, 1, c) + .15; uL = S.val(h0, y1, vy); }
      return { t: SPIN.instort + u0, v: [vx, vy, vz], w: [(a - .5) * 5, (b - .5) * 3, (c - .5) * 5], uL, D }; }); m.material = this.stofH; m.geometry.boundingSphere.radius += 14; m.userData.schaduw = m.castShadow; }
    /* zijn schaduw: een doos die meezakt, want de schaduw van de losse stukken rekent niemand uit */ const D = this.schim = new T.Mesh(new T.BoxGeometry(5.4, 1, 12).translate(-7.25, .5, 0), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); D.castShadow = true; D.frustumCulled = false; D.visible = false; V.w.add(D); if (moe()) yield;
    /* de waslijnen waar hij doorheen komt: elke lijn knapt als zijn poten er zijn */ this.stofW = this.stof({ STUK: 1, VALK: '2.1' }); const komt = z => { let t = SPIN.in_; while (t < 27 && this.lijfZ(t) + 9 < z) t += .02; return t; };
    for (const m of V.g.was2.children) { yield* this.stukken_(m.geometry, (x, y, z) => `${Math.round(z / 6)},${Math.floor((x + 5) / .9)}`, (q, i) => { const a = gok(i + .2), b = gok(i + .6), midden = Math.abs(q.x) / 4.5, t = komt(q.z) + .10 * a + .12 * (1 - midden), y1 = grond(q.x, q.z + 2) + .08, vz = mix(.5, 2.6, b), vy = mix(-.5, 1.4, a); return { t, v: [-q.x * .12 + (b - .5) * .8, vy, vz], w: [mix(-2.4, 2.4, a), mix(-1.5, 1.5, b), mix(-2, 2, gok(i + .9))], uL: S.val(q.y, y1, vy, 2.1) }; }); m.material = this.stofW; m.geometry.boundingSphere.radius += 10; }
    /* de rest van de straat: dezelfde stof met gaten, en alles wat uitsteekt waar een poot neerkomt wordt een los stuk */ this.stofV = this.stof(); this.stofL = this.stof({ STUK: 1 }); const L = []; for (const m of [...V.g.vast.children]) { const q = yield* this.los_(m); m.material = this.stofV; if (q) L.push(q); } for (const m of V.g.na.children) m.material = this.stofV; for (const m of L) V.g.vast.add(m); this.los = L; if (moe()) yield;
    /* de barsten: alle passen in een vorm, op volgorde, zodat er steeds meer bij komen */ yield* this.barsten_();
  }
  // haal uit een stuk straat alles los wat voor de gevel uitsteekt (balkons, bakken, draden) en dicht bij een pas staat
  *los_(m) {
    const g = m.geometry, P = g.attributes.position.array, n = P.length / 9, r = .34, naam = (x, y, z) => Math.floor(x / r) * 1e6 + Math.floor(y / r) * 1e3 + Math.floor(z / r), OU = new Map(), vind = a => { while (OU.get(a) !== a) { OU.set(a, OU.get(OU.get(a))); a = OU.get(a); } return a; }, kies = []; for (let i = 0; i < n; i++) { if (!(i & 255) && moe()) yield; const a = i * 9, x = (P[a] + P[a + 3] + P[a + 6]) / 3, y = (P[a + 1] + P[a + 4] + P[a + 7]) / 3, z = (P[a + 2] + P[a + 5] + P[a + 8]) / 3; if (Math.abs(x) > 4.40 || z < -62 || z > 24 || y < grond(0, z) + 2.6) continue; let was = null; for (const [px, py, pz] of [[x, y, z], [P[a], P[a + 1], P[a + 2]], [P[a + 3], P[a + 4], P[a + 5]], [P[a + 6], P[a + 7], P[a + 8]]]) { const k = naam(px, py, pz); if (!OU.has(k)) OU.set(k, k); if (was !== null) { const p = vind(was), q = vind(k); if (p !== q) OU.set(p, q); } was = k; } kies.push([i, was, x, y, z]); }
    if (!kies.length) return null; const K = new Map(); for (const [i, k, x, y, z] of kies) { const id = vind(k); let q = K.get(id); if (!q) K.set(id, q = { L: [], a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }); q.L.push(i); [x, y, z].forEach((v, j) => { q.a[j] = Math.min(q.a[j], v); q.b[j] = Math.max(q.b[j], v); }); } if (moe()) yield;
    const mee = new Map(); for (const q of K.values()) { if (moe()) yield; const draad = q.a[0] < -1 && q.b[0] > 1; if (draad) { let t = SPIN.in_; const z = (q.a[2] + q.b[2]) / 2; if (z > 14) continue; while (t < 27 && this.lijfZ(t) + 8 < z) t += .02; for (const i of q.L) mee.set(i, { t, draad: 1, z: 0 }); continue; } const s = q.a[0] > 0 ? 1 : -1; let best = null; for (const p of this.passen) { if (Math.sign(p.p.x) !== s) continue; const dy = Math.max(q.a[1] - p.p.y, 0, p.p.y - q.b[1]), dz = Math.max(q.a[2] - p.p.z, 0, p.p.z - q.b[2]); if (Math.hypot(dy, dz) > 1.0) continue; if (!best || p.t < best.t) best = p; } if (!best) continue; for (const i of q.L) { const a = i * 9, y = P[a + 1], z = P[a + 2]; if (Math.hypot(y - best.p.y, z - best.p.z) < 3.4) mee.set(i, { t: best.t, draad: 0, z: best.p.z }); } }
    if (!mee.size) return null; const e = new T.BufferGeometry(), I = [...mee.keys()]; for (const [k, A] of Object.entries(g.attributes)) { const s = A.itemSize * 3, B = new A.array.constructor(I.length * s); I.forEach((i, j) => B.set(A.array.subarray(i * s, i * s + s), j * s)); e.setAttribute(k, new T.BufferAttribute(B, A.itemSize, A.normalized)); } if (moe()) yield; for (const i of I) for (let j = 0; j < 9; j++) P[i * 9 + j] = 0;
    /* de weggehaalde driehoeken staan nu op een punt: onzichtbaar */ g.attributes.position.needsUpdate = true; const W = I.map(i => mee.get(i)); yield* this.stukken_(e, (x, y, z, i) => `${W[i].t.toFixed(2)},${W[i].draad ? Math.floor(x / 1.5) : Math.floor(y / .8) + ':' + Math.floor(z / .9)}`, q => { const [t] = q.id.split(',').map(Number), a = gok3(q.x, q.y, q.z), b = gok3(q.z, q.x, q.y), s = Math.sign(q.x) || 1, vy = mix(-.5, 1.8, a), y1 = grond(q.x, q.z) + .08, uL = Instort.val(q.y, y1, vy); let vx = -s * mix(.2, 1.9, b); const vz = (a - .5) * 2.4; /* niets komt vlak bij de jongen terecht (die staat op -1.2, 18), en een plaat eindigt plat op straat in plaats van rechtop */ if (Math.abs(q.z + vz * uL - 18) < 2.4) { const X = q.x + vx * uL; if (s < 0 && X > -3.1) vx = (-3.1 - q.x) / uL; if (s > 0 && X < 1.4) vx = (1.4 - q.x) / uL; } const om = (a < .5 ? -1 : 1) * Math.PI / uL; return { t: t - .04 + .16 * a, v: [vx, vy, vz], w: [om * (1 + .05 * (b - .5)), om * .05 * (a + b - 1), om * .06 * (b - .5)], uL }; });
    e.computeBoundingSphere(); e.boundingSphere.radius += 8; const q = new T.Mesh(e, this.stofL); q.castShadow = m.castShadow; q.receiveShadow = true; q.matrixAutoUpdate = false; q.name = 'valstraat los'; return q;
  }
  *barsten_() {
    const { V } = this, P = this.passen.filter(p => p.t < SPIN.hangt && p.p.y > 1.2); V.barsten(P.map(p => v3(Math.sign(p.p.x) * STRAAT.half, p.p.y, p.p.z))); const m = V.bw, g = m.geometry, A = g.attributes.position.array, n = A.length / 9, orde = []; if (moe()) yield; for (let i = 0; i < n; i++) { if (!(i & 127) && moe()) yield; const a = i * 9, x = A[a], y = (A[a + 1] + A[a + 4] + A[a + 7]) / 3, z = (A[a + 2] + A[a + 5] + A[a + 8]) / 3; let b = 0, d = 1e9; P.forEach((p, k) => { if (Math.sign(p.p.x) !== Math.sign(x)) return; const e = Math.hypot(p.p.y - y, p.p.z - z); if (e < d) { d = e; b = k; } }); orde.push([b, i]); } orde.sort((p, q) => p[0] - q[0]);
    for (const [k, at] of Object.entries(g.attributes)) { const s = at.itemSize * 3, B = new at.array.constructor(at.array.length); orde.forEach(([, i], j) => B.set(at.array.subarray(i * s, i * s + s), j * s)); g.setAttribute(k, new T.BufferAttribute(B, at.itemSize, at.normalized)); } this.barstT = P.map((p, k) => [p.t, 3 * orde.filter(([b]) => b <= k).length]); m.name = 'valstraat barsten'; m.castShadow = false;
    /* barsten die op het huis zitten gaan weg als het instort */ this.barst = m;
  }

  // ---------------- elk beeld ----------------
  // een schot: van a naar b (in maten van de straat), n = 0 of 1
  schot(n, a, b) { const m = this.V.w.matrixWorld; this.eigen.boorA.value[n].copy(a).applyMatrix4(m); this.eigen.boorB.value[n].copy(b).applyMatrix4(m); }
  zet(t, t1, t2) {
    const E = this.eigen; E.filmT.value = t; const d = E.zakD.value = ZAK(t - SPIN.instort); E.boorT.value.set(t - t1, t - t2); const L = this.barstT; let k = 0; for (const [q, n] of L) if (q <= t) k = n; this.barst.geometry.setDrawRange(0, k); this.barst.visible = k > 0 && t < SPIN.instort + .4; const zakt = t >= SPIN.instort - .06 && t < SPIN.hangt; if (zakt !== this.zakt) { this.zakt = zakt; for (const m of this.V.g.thuis.children) m.castShadow = !zakt && m.userData.schaduw; this.schim.visible = zakt; } if (zakt) this.schim.scale.y = Math.max(.4, 21.4 - d);
  }
}
void TAU; void klem; void THUIS;
