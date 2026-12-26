// Het lichaam: per bot een as en een menselijke grens, de 132 bewegingen, en hoe je ze nameet.
// Hoeken zijn (buig, zij, draai) in graden vanaf de rusthouding. Zelfde regels als grens.py (Blender) en lichaam.gd (Godot).
import * as T from 'three';
const G = Math.PI / 180, klem = (x, a, b) => Math.max(a, Math.min(b, x)), v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), NEER = v3(0, -1, 0), ARM0 = 48 * G;
const _s = v3(), _v = v3(), _q = Q(), _t = Q(), _w = Q(), _u = v3(), _p = v3();
export const spiegel = n => n.startsWith('Left') ? 'Right' + n.slice(4) : n.startsWith('Right') ? 'Left' + n.slice(5) : n;
export const ritme = f => f < 150 ? Math.max(0, f - 15) / 3 : Math.min(60, 45 + (f - 150) / 2);   // 1 graad schouderblad per 2 graden schouder
const ASSEN = { x: v3(1, 0, 0), y: v3(0, 1, 0), z: v3(0, 0, 1) };

export class Lichaam {
  constructor(model, data) {
    this.data = data; this.b = {}; this.rust = {}; this.inv = {}; this.plek0 = {}; this.t = {}; let sk; model.traverse(o => { if (o.isBone) this.b[o.name] = o; if (o.isSkinnedMesh) sk ??= o.skeleton; });
    const m = new T.Matrix4(), s = v3(), p = v3(); sk.bones.forEach((b, i) => { const q = Q(); m.copy(sk.boneInverses[i]).invert().decompose(p, q, s); this.rust[b.name] = q; this.inv[b.name] = q.clone().invert(); this.plek0[b.name] = p.clone(); });
    this.lok0 = {}; this.lokq = {}; for (const n in this.b) { const o = this.b[n].parent?.name; this.lok0[n] = this.plek0[o] ? this.plek0[n].clone().sub(this.plek0[o]).applyQuaternion(this.inv[o]) : this.b[n].position.clone(); this.lokq[n] = this.plek0[o] ? this.inv[o].clone().multiply(this.rust[n]) : this.b[n].quaternion.clone(); }
    for (const n in data.botten) { const a = data.botten[n], d = v3(...a.d), f = v3(...a.f); this.t[n] = { d, f, s: v3().crossVectors(d, f), g: a.g }; }
    this.lijst = Object.keys(this.t).filter(n => this.b[n]); this.stand = {}; this.top = data.toppen;
  }
  // draaiing van een bot t.o.v. zijn ouder, in lichaamsassen
  D(n, uit = Q()) { const o = this.b[n].parent.name; return uit.copy(this.rust[o]).multiply(this.b[n].quaternion).multiply(this.inv[n]); }
  zetD(n, q) { const b = this.b[n], o = b.parent.name; b.quaternion.copy(this.inv[o]).multiply(q).multiply(this.rust[n]); }
  schuif(n, x, y, z) { const b = this.b[n], o = b.parent.name; b.position.set(x, y, z).applyQuaternion(this.inv[o]).add(this.lok0[n]); }
  maak(n, x, uit = Q()) { const a = this.t[n]; _v.copy(a.f).multiplyScalar(x[0] * G).addScaledVector(a.s, x[1] * G); const h = _v.length(); if (h > 1e-9) uit.setFromAxisAngle(_v.divideScalar(h), h); else uit.identity(); return uit.multiply(_t.setFromAxisAngle(a.d, x[2] * G)); }
  ontleed(q, n, uit = [0, 0, 0]) {
    const a = this.t[n], k = q.w < 0 ? -1 : 1, w = q.w * k, p = (q.x * a.d.x + q.y * a.d.y + q.z * a.d.z) * k; let t = 2 * Math.atan2(p, w); t -= 2 * Math.PI * Math.round(t / (2 * Math.PI));
    _w.copy(q).multiply(_t.setFromAxisAngle(a.d, -t)); if (_w.w < 0) _w.set(-_w.x, -_w.y, -_w.z, -_w.w); const L = Math.hypot(_w.x, _w.y, _w.z), h = L > 1e-9 ? 2 * Math.atan2(L, _w.w) / L / G : 0;
    uit[0] = (_w.x * a.f.x + _w.y * a.f.y + _w.z * a.f.z) * h; uit[1] = (_w.x * a.s.x + _w.y * a.s.y + _w.z * a.s.z) * h; uit[2] = t / G; return uit;
  }
  richting(x, f, u) {                                 // x = naar buiten, f = naar voren, u = omhoog. Heffen tot 126 graden t.o.v. het schouderblad, naar achteren en voorlangs veel minder
    const top = -Math.cos(this.data.armhoog * G); if (u > top) { const L = Math.hypot(x, f), k = Math.sqrt(1 - top * top); if (L > 1e-6) { x *= k / L; f *= k / L; } else { x = k; f = 0; } u = top; }
    if (f < 0) { const b = u < -.47 ? .88 : u < 0 ? .88 - .16 * (u + .47) / .47 : .72 - .22 * u / top; if (-f > b) { const k = Math.sqrt((1 - b * b) / Math.max(1e-9, 1 - f * f)); x *= k; f = -b; u *= k; } }
    if (x < 0) { const b = f >= 0 ? .5 + .25 * klem((u + .9) / .9, 0, 1) : .35; if (-x > b) { const k = Math.sqrt((1 - b * b) / Math.max(1e-9, 1 - x * x)); x = -b; f *= k; u *= k; } } return [x, f, u];
  }
  veilig(x, f, u) { let r = this.richting(x, f, u); for (let i = 0; i < 9; i++) { const n = this.richting(...r); if (Math.abs(n[0] - r[0]) + Math.abs(n[1] - r[1]) + Math.abs(n[2] - r[2]) < 1e-4) return n; r = n; if (i > 2) { r = [r[0] + (.3 - r[0]) * .15, r[1] + (.5 - r[1]) * .15, r[2] + (-.81 - r[2]) * .15]; const l = Math.hypot(...r); r = r.map(a => a / l); } } return r; }   // grenzen in een hoek kunnen elkaar tegenspreken: dan een stukje terug naar een gewone armstand
  hang(s, uit = Q()) { return uit.setFromAxisAngle(ASSEN.z, -s * ARM0); }
  klemArm(q, s) {                                     // geeft hoeveel graden hij buiten de grens was
    const N = this.hang(s, this.n1 ??= Q()), R = (this.n2 ??= Q()).copy(q).multiply((this.n3 ??= Q()).copy(N).invert()), u = _u.copy(NEER).applyQuaternion(R), S = (this.n4 ??= Q()).setFromUnitVectors(NEER, u), t0 = _q.copy(S).invert().multiply(R); let t = 2 * Math.atan2(-t0.y * Math.sign(t0.w || 1), Math.abs(t0.w)) / G;
    const [lo, hi] = this.data.armdraai, t2 = klem(t, lo, hi), [x, f, z] = this.veilig(u.x * s, u.z, u.y), w = _v.set(x * s, z, f).normalize(), fout = Math.max(Math.abs(t - t2), Math.acos(klem(u.dot(w), -1, 1)) / G); if (fout < .05) return 0;
    q.setFromUnitVectors(NEER, w).multiply(_t.setFromAxisAngle(NEER, t2 * G)).multiply(N); return fout;
  }
  klem(n, knie) {
    const q = this.D(n, this.k1 ??= Q()), g = this.t[n].g; if (n.endsWith('UpperArm')) { const o = this.klemArm(q, n[0] === 'L' ? 1 : -1); if (o) this.zetD(n, q); return o; }
    const x = this.ontleed(q, n, this.kx ??= [0, 0, 0]); let o = 0; for (let i = 0; i < 3; i++) { let hi = g[i][1]; if (i === 0 && knie !== undefined) hi = Math.min(120, 85 + .7 * knie); const y = klem(x[i], g[i][0], hi); o = Math.max(o, Math.abs(y - x[i])); x[i] = y; } if (o > .05) this.zetD(n, this.maak(n, x, q)); return o > .05 ? o : 0;
  }
  knie(k) { return this.ontleed(this.D(k + 'LowerLeg', _q), k + 'LowerLeg', this.kk ??= [0, 0, 0])[0]; }
  klemAlles(sla) { let o = 0; for (const n of this.lijst) { if (sla?.(n)) continue; const x = this.klem(n, n.endsWith('UpperLeg') ? this.knie(n.slice(0, -8)) : undefined); if (x > o) { o = x; this.ergst = n; } } return o; }
  naarRust() { for (const n in this.lokq) { if (n.startsWith('Cape_')) continue; const b = this.b[n]; b.quaternion.copy(this.lokq[n]); if (!/^(Hips|Boost|Grapple|Weapon)/.test(n)) b.position.copy(this.lok0[n]); b.scale.set(1, 1, 1); } this.b.Hips.position.copy(this.lok0.Hips); }

  // arm vanaf recht omlaag hangend: R = draaiing van de bovenarm t.o.v. de borst. Schouderblad en sleutelbeen bewegen mee
  zetArm(k, R, extra) {
    const s = k === 'Left' ? 1 : -1, u = _u.copy(NEER).applyQuaternion(R), fi = Math.acos(klem(-u.y, -1, 1)) / G, achter = klem(-u.z - Math.abs(u.x), 0, 1), up = ritme(fi) * (1 - achter), e = extra || {}, a = e.Shoulder || [0, 0, 0], b = e.Scapula || [0, 0, 0];
    const S = this.maak(k + 'Shoulder', [a[0], a[1] + s * Math.max(0, fi - 60) * .12 * (1 - achter), a[2] + s * up * .5], Q()), C = this.maak(k + 'Scapula', [Math.min(60, b[0] + up), b[1] + s * klem(up * .3 - achter * 14, -15, 25), b[2]], Q()); this.zetD(k + 'Shoulder', S); this.zetD(k + 'Scapula', C); this.zetD(k + 'UpperArm', S.multiply(C).invert().multiply(R).multiply(this.hang(s)));
  }

  // --- een van de 132 punten in stand t zetten ---
  basis(naam) { const r = { LeftLowerArm: [10, 0, 0], RightLowerArm: [10, 0, 0] }; for (const k of ['Left', 'Right']) for (let q = 1; q < 5; q++) { r[`${k}F${q}_1`] = [8 + q * 2, 0, 0]; r[`${k}F${q}_2`] = [16 + q * 2, 0, 0]; r[`${k}F${q}_3`] = [8 + q, 0, 0]; } const armen = [['z', 14]];
    if (naam === 'hand') { r.LeftLowerArm = r.RightLowerArm = [78, 0, 0]; for (const k of ['Left', 'Right']) for (let q = 1; q < 5; q++) r[`${k}F${q}_1`] = r[`${k}F${q}_2`] = r[`${k}F${q}_3`] = [0, 0, 0]; } return { r, armen }; }
  houding(pt, t, kant = 'Left', vinger = 0) {
    const B = this.basis(pt.basis), re = kant === 'Right', mir = n => re ? spiegel(n) : n, X = [pt.van, pt.naar], nul = [0, 0, 0], namen = n => { n = n.replace('*', 'Left'); return n.includes('#') ? (vinger ? [vinger] : [1, 2, 3, 4]).map(q => n.replace('#', q)) : [n]; };
    const lees = (o, soort) => { const u = {}; for (const n in o[soort] || {}) for (const m of namen(n)) { const v = o[soort][n].map(x => x === 'sp' ? (this.data.rad * (vinger ? 20 : [20, 4, -12, -22][m[5] - 1]) * (vinger > 2 ? -1 : 1)) : x); u[m] = v; } return u; };
    this.naarRust(); const R = X.map(o => ({ ...B.r, ...lees(o, 'r') })), opp = X.map(o => o.oppositie ? this.data.oppositie[(vinger || 1) - 1] : null); opp.forEach((o, i) => { if (o) for (const n in o) R[i][n.replace('*', 'Left')] = o[n]; });
    const alles = new Set([...Object.keys(R[0]), ...Object.keys(R[1])]), st = {}, tt = Math.max(0, t), zet = (n, x) => { st[n] = x; };
    for (const n of alles) { const a = R[0][n] || nul, b = R[1][n] || nul; zet(n, a.map((x, i) => t < 0 ? x - (b[i] - x) * -t * -1 * -1 : x + (b[i] - x) * t)); if (t < 0) st[n] = a.map((x, i) => x + (b[i] - x) * t); }
    const N = pt.naar, rond = klem(tt / .08, 0, 1) * klem((1 - tt) / .08, 0, 1), h = tt * 2 * Math.PI; if (N.cirkel) for (const n in N.cirkel) for (const m of namen(n)) { const [a, b, a0 = 0, b0 = 0] = N.cirkel[n]; st[m] = [(a0 + a * Math.cos(h)) * rond, (b0 + b * Math.sin(h)) * rond, 0]; }
    if (N.tenodese) for (let q = 1; q < 5; q++) { const c = klem(-(st.LeftHand?.[0] || 0) * .34, 0, 30); st[`LeftF${q}_1`] = [c, 0, 0]; st[`LeftF${q}_2`] = [c * 1.3, 0, 0]; st[`LeftF${q}_3`] = [c * .8, 0, 0]; }
    if (N.rek) { const H = this.data.punten[120].van.r, dip = t < .55 ? Math.sin(t / .55 * Math.PI) * .5 : 0, tip = klem((t - .55) / .3, 0, 1); for (const n in H) st[n] = H[n].map(x => x * dip); for (const k of ['Left', 'Right']) { st[k + 'Foot'] = [-17 * dip * 2 + 42 * tip, 0, 0]; st[k + 'BigToe'] = [-42 * tip, 0, 0]; st[k + 'Toes'] = [-40 * tip, 0, 0]; } this.rekArm = -60 * dip * 2 - 150 * tip; }
    if (N.blikvast) { st.Neck = [0, 0, 7 * t]; st.Neck2 = [0, 0, 7 * t]; st.Head = [0, 0, 16 * t]; }
    if (N.tril) { const j = Math.sin((this.trilT = (this.trilT || 0) + 1) * 1.9) * .7 * tt; for (const k of ['Left', 'Right']) { st[k + 'LowerArm'] = [st[k + 'LowerArm'][0] + j, 0, 0]; } st.Chest = [(st.Chest?.[0] || 0) + j * .4, 0, 0]; }
    // armen
    const armlijst = (o, k) => k === 'Left' && o.arm ? o.arm : o.armen || (B.armen), hoe = (k) => { if (N.rek) return [['x', this.rekArm], ['z', 14]]; if (pt.basis === 'hand' && k === 'Left') return [['x', -38], ['z', 12]]; if (N.armcirkel && k === 'Left') return [['x', (-N.armcirkel[0] - N.armcirkel[1] * Math.cos(h)) * rond], ['z', 14 + (N.armcirkel[1] * Math.sin(h) + 16) * rond]]; const a = armlijst(pt.van, k), b = armlijst(pt.naar, k); return b.map((x, i) => { const y = a.find((z, j) => z[0] === x[0] && (a.length === b.length ? j === i : true)); return [x[0], (y?.[1] ?? 0) + (x[1] - (y?.[1] ?? 0)) * tt]; }); };
    const zetAlles = n => { const x = st[n], m = mir(n); if (!this.t[m] || !this.b[m]) return; this.zetD(m, this.maak(m, re ? [x[0], -x[1], -x[2]] : x, _q)); };
    for (const n in st) if (!/Shoulder|Scapula|UpperArm/.test(n) && n !== 'Hips') zetAlles(n); if (st.Hips) { const x = st.Hips, e = new T.Euler(x[0] * G, x[2] * G * (re ? -1 : 1), -x[1] * G * (re ? -1 : 1), 'YXZ'); this.zetD('Hips', Q().setFromEuler(e)); }
    const los = pt.nr >= 44 && pt.nr <= 52; for (const k of ['Left', 'Right']) { const m = mir(k), s = re ? -1 : 1, R0 = Q(); for (const [as, d] of hoe(k)) { const g2 = (k === 'Right' && as !== 'x' ? -d : d) * (as === 'x' ? 1 : s); R0.premultiply(_q.setFromAxisAngle(ASSEN[as], g2 * G)); }
      const ex = {}; for (const w of ['Shoulder', 'Scapula']) { const x = st[k + w]; if (x) ex[w] = re ? [x[0], -x[1], -x[2]] : x; } if (los && k === 'Left') { for (const w of ['Shoulder', 'Scapula']) this.zetD(m + w, ex[w] ? this.maak(m + w, ex[w], Q()) : Q()); this.zetD(m + 'UpperArm', this.hang(m === 'Left' ? 1 : -1, Q()).premultiply(_q.setFromAxisAngle(ASSEN.z, (m === 'Left' ? 14 : -14) * G))); } else this.zetArm(m, R0, ex); }
    // verschuivingen en schalen
    const P0 = lees(pt.van, 'p'), P1 = lees(pt.naar, 'p'), S0 = lees(pt.van, 's'), S1 = lees(pt.naar, 's'), een = [1, 1, 1]; for (const n of new Set([...Object.keys(P0), ...Object.keys(P1)])) { const a = P0[n] || nul, b = P1[n] || nul, x = a.map((y, i) => y + (b[i] - y) * t); this.schuif(mir(n), x[0] * (re ? -1 : 1), x[1], x[2]); }
    for (const n of new Set([...Object.keys(S0), ...Object.keys(S1)])) { const a = S0[n] || een, b = S1[n] || een; this.schaal(mir(n), a.map((y, i) => y + (b[i] - y) * t)); }
    if (N.blikvast) this.blik(-30 * t, 0); if (this.b.Jaw) this.mondVolgt(); this.meebewegen(); if (pt.nr !== 129 || true) this.klemAlles(n => /Shoulder|Scapula/.test(n) && los && false); this.st = st; return st;
  }
  schaal(n, x) { this.b[n].scale.set(...(n.endsWith('Lid') ? [1, x[1], 1] : n === 'Ribs' ? [x[0], x[2], x[1]] : x)); }
  // ogen als verschuiving op het platte gezicht: 40 graden kijken = de rand van het oogwit
  blik(yaw, pitch, rol = 0) { const uit = .0075 / 40, inn = .005 / 40, y = klem(yaw, -42, 42), p = klem(pitch, -40, 40); for (const [k, s] of [['Left', 1], ['Right', -1]]) { const x = y * s > 0 ? y * uit : y * inn; this.schuif(k + 'Eye', x, p * .0055 / 40, 0); this.zetD(k + 'Eye', this.maak(k + 'Eye', [0, 0, klem(rol, -10, 10)], _q)); } }
  mondVolgt(x = 0, y = 0) { const o = this.ontleed(this.D('Jaw', _q), 'Jaw')[0]; if (!this.mondVrij && o > .2) for (const [k, s] of [['Left', 1], ['Right', -1]]) this.schuif(k + 'Mouth', s * (x - .0006 * o / 13), y - o / 13 * .009, -.0005 * o / 13); }
  // wat vanzelf meegaat: knieschijf en slotrotatie
  meebewegen() { for (const k of ['Left', 'Right']) { const f = this.knie(k); this.zetD(k + 'Patella', this.maak(k + 'Patella', [klem(f * .62, 0, 100), 0, 0], _q)); } }

  // --- nameten ---
  W(n, uit = Q()) { uit.copy(this.lokW(n)).multiply(this.inv[n]); return uit; }
  lokW(n) { const q = Q(), r = []; for (let b = this.b[n]; b && this.rust[b.name]; b = b.parent) r.push(b); for (let i = r.length - 1; i >= 0; i--) q.multiply(r[i].quaternion); if (r.length) { const o = r.at(-1).parent; if (o && !this.rust[o.name]) q.premultiply(this.wortelQ(r.at(-1))); } return q; }
  wortelQ(b) { return this.wq ??= this.rust[b.name].clone().multiply(this.lokq[b.name].clone().invert()); }
  plek(n, uit = v3()) { return uit.setFromMatrixPosition(this.b[n].matrixWorld); }
  meet(pt, kant = 'Left', vinger = 1, m = pt.meet) {
    const s = kant === 'Left' ? 1 : -1, nm = n => n === 'h' ? kant + (vinger > 2 ? 'Palm' : 'Hand') : n.startsWith('*') ? n.replace('*', kant).replace('#', vinger) : s < 0 ? spiegel(n) : n, W = n => this.W(nm(n));
    const rel = (b, r) => W(r).invert().multiply(W(b)), as = (a, n, ax) => { const t = this.t[nm(n)]; if (Array.isArray(a)) return v3(...a).multiply(ax ? v3(1, s, s) : v3(s, 1, 1)); return ({ d: () => t.d.clone().multiplyScalar(ax ? s : 1), '-d': () => t.d.clone().multiplyScalar(-s), f: () => t.f.clone(), '-f': () => t.f.clone().negate(), '-s': () => t.s.clone().multiplyScalar(-s), n: () => t.f.clone(), rad: () => t.s.clone().multiplyScalar(this.data.rad * s), uln: () => t.s.clone().multiplyScalar(-this.data.rad * s) })[a](); };
    const richt = (b, r) => this.t[nm(b)].d.clone().applyQuaternion(rel(b, r)); this.b.Root.updateWorldMatrix(true, true);
    switch (m.t) {
      case 'hoek': { const a = as(m.as, m.bot, true), v = as(m.v, m.bot, false), w = v.clone().applyQuaternion(rel(m.bot, m.ref)); for (const x of [v, w]) x.addScaledVector(a, -x.dot(a)); return Math.atan2(v3().crossVectors(v, w).dot(a), v.dot(w)) / G; }
      case 'weg': { const b = nm(m.bot), r = nm(m.ref), a = v3(...m.as).multiply(v3(s, 1, 1)), q = this.W(r), mw = this.schaalModel(), p = this.plek(b).sub(this.plek(r)).divideScalar(mw).applyQuaternion(this.wereldQ().invert()).applyQuaternion(q.invert()), p0 = this.plek0[b].clone().sub(this.plek0[r]); return p.sub(p0).dot(a) * 1000; }
      case 'schaal': return this.b[nm(m.bot)].scale.getComponent(m.bot === 'Ribs' && m.i ? 3 - m.i : m.i);
      case 'arm': return Math.acos(klem(richt(m.bot, 'Chest').dot(NEER), -1, 1)) / G;
      case 'armzij': return Math.asin(klem(-richt('*UpperArm', 'Chest').x * s, -1, 1)) / G;
      case 'draai': { const f = richt('*LowerArm', 'Chest'); return Math.atan2(f.y, f.z) / G; }
      case 'vlak': { const f = richt('*UpperArm', 'Chest'); return Math.atan2(f.z, f.x * s) / G; }
      case 'spreid': return Math.abs(this.ontleed(this.D(nm('*F#_1')), nm('*F#_1'))[1]);
      case 'cirkel': case 'armcirkel': { const b = m.bot || '*UpperArm', r = m.ref || 'Chest', d = m.v === 'd' || !m.v ? this.t[nm(b)].d.clone() : as(m.v, b), w = d.clone().applyQuaternion(rel(b, r)); return w.angleTo(m.t === 'armcirkel' ? NEER : d) / G; }
      case 'top': { const p = n => v3(0, this.top[n], 0).applyMatrix4(this.b[n].matrixWorld); return p(kant + 'Thumb3').distanceTo(p(nm('*F#_3'))) / this.schaalModel() * 1000; }
      case 'terug': return Math.max(...['Thumb1', 'Thumb2', 'Thumb3', `F${vinger}_1`, `F${vinger}_2`].map(n => Math.max(...this.ontleed(this.D(kant + n), kant + n).map(Math.abs))));
      case 'beenzij': return (Math.asin(klem(-richt('*UpperLeg', 'Hips').x * s, -1, 1)) + Math.asin(this.t[nm('*UpperLeg')].d.x * s)) / G;
      case 'heupdraai': { const f = richt('*LowerLeg', 'Hips'); const u = this.ontleed(this.D(nm('*UpperLeg')), nm('*UpperLeg')).slice(); u[2] = 0; const g = this.t[nm('*LowerLeg')].d.clone().applyQuaternion(this.maak(nm('*UpperLeg'), u, Q()).multiply(this.D(nm('*LowerLeg')))); return (Math.atan2(f.x * s, -f.y) - Math.atan2(g.x * s, -g.y)) / G; }
      case 'kniedraai': return this.ontleed(this.D(nm('*LowerLeg')), nm('*LowerLeg'))[2] * s;
      case 'samen': return Math.min(...m.delen.map(d => this.meet(pt, kant, vinger, d) / d.doel)) * 100;
      case 'ritme': { const fi = Math.acos(klem(richt('*UpperArm', 'Chest').dot(NEER), -1, 1)) / G, up = this.ontleed(this.D(nm('*Scapula')), nm('*Scapula'))[0]; return up > 1 ? (fi - up) / up : 2; }
      case 'lumbo': return this.meet(pt, kant, vinger, { t: 'hoek', bot: 'Spine2', ref: 'Sacrum', v: [0, 1, 0], as: [1, 0, 0] }) / Math.max(1, this.meet(pt, kant, vinger, { t: 'hoek', bot: 'Hips', ref: 'Root', v: [0, 1, 0], as: [1, 0, 0] }));
      case 'tenodese': return this.ontleed(this.D(nm('*F#_1')), nm('*F#_1'))[0];
      case 'blik': { const y = this.ontleed(this.D('Head'), 'Head')[2] + 2 * this.ontleed(this.D('Neck'), 'Neck')[2], x = this.b.LeftEye.position.clone().sub(this.lok0.LeftEye).applyQuaternion(this.rust.LeftLid).x; return y + x / (x > 0 ? .0075 : .005) * 40; }
      case 'pose': return this.knie('Left');
    } return 0;
  }
  // klopt een punt? Loopt links en rechts na, en waar nodig elke vinger
  keur(p) {
    const R = [], m = p.meet; let ok = true; for (const k of p.kant ? ['Left', 'Right'] : ['Left']) for (const v of p.vinger ? [1, 2, 3, 4] : [1]) {
      const lees = t => { this.houding(p, t, k, p.vinger ? v : 0); return this.meet(p, k, v); }; let x, goed;
      if (m.t === 'cirkel' || m.t === 'armcirkel') { const a = []; for (let i = 1; i < 24; i++) a.push(lees(i / 24)); x = Math.max(...a); goed = m.t === 'cirkel' ? x > m.doel - 1.5 : x - Math.min(...a.slice(3, 20)) > m.doel; }
      else if (m.t === 'pose') { const a = lees(0), b = lees(1), c = lees(.3); x = b; goed = p.nr === 123 ? Math.abs(a - b) < 3 : p.nr === 132 ? c > 30 && b < 5 : p.nr === 121 ? a > 95 && b < 2 : b > 50 && a < 2; }
      else if (m.t === 'tenodese') { const a = lees(0); x = lees(1); goed = x > m.doel && a < 2; } else if (m.t === 'blik') { x = Math.max(...[-1, -.5, .5, 1].map(t => Math.abs(lees(t)))); goed = x < m.doel; }
      else { x = lees(1); goed = m.t === 'samen' ? x > 96 && x < 104 : m.t === 'top' ? x < m.doel : m.t === 'terug' ? x < 20 : m.t === 'lumbo' ? x > .7 && x < 1.4 : m.t === 'ritme' ? Math.abs(x - 2) < .15 : Math.abs(x - m.doel) <= (m.t === 'weg' ? Math.max(1, Math.abs(m.doel) * .2) : m.t === 'schaal' ? .01 : 1.5); }
      if (!goed) ok = false; R.push([x, goed]); } return { ok, R, uit: !ok ? 'niet gelukt' : p.klein ? 'klein ingebouwd' : 'goed' };
  }
  schaalModel() { return 1; } wereldQ() { const o = this.b.Root.parent; const q = Q(); o.updateWorldMatrix(true, false); o.getWorldQuaternion(q); return q.multiply(this.wortelQ(this.b.Root).clone().invert()); }
}
