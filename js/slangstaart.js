// De staart van Vinnie Venom, overal waar je hem ziet: achter de toog, door de lege bar, op de trap, in de loge van de vechtkuil en bij het binnenlopen in de klas. Hij zit niet in zijn model uit Blender: hij komt onder zijn jas vandaan en sleept over de grond. Zit hij in de klas, dan ligt daar zijn andere staart om de stoel (planstaart.js), met precies hetzelfde vel (StaartVel).
// SlangStaart hangt zichzelf aan Vinnie: new SlangStaart(S, vinnie), een keer. Daarna gaat alles vanzelf: na elke stap van Vinnie (v.stap) stapt zijn staart mee, en het vel is een kind van v.w: is Vinnie weg, dan is zijn staart ook weg.
// Hoe hij beweegt: een ketting van punten zonder vaart, dus hij kan niet trillen of zwiepen. Zijn begin volgt een lijn uit zijn broek die rond op de grond uitkomt (doel). Wat daarna op de grond ligt schuift door zijn eigen spoor, zoals een echte slang: loopt Vinnie een bocht, dan ligt die bocht even later in zijn staart.
// Waar hij niet doorheen mag komt uit de botsvormen van de plek waar je bent (S.hier, zie plekspel.js), en uit EXTRA voor wat daar niet in staat. De vloer is hoog() uit kroegboven.js: zo ligt hij op de treden.
import * as T from 'three';
import { glad, klem, v3, TAU } from './rioolbak.js';
import { mix } from './plek.js';
import { heel, knip, moe } from './knip.js';
import { CFG } from './fysica.js';
import { hoog } from './kroegboven.js';
import { KOOI, PLAATS } from './kooi.js';
const PI = Math.PI, deel = (k, dt) => 1 - Math.exp(-k * dt), kort = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------- het vel ----------------
// Net als zijn nek: donker olijf in tinten die in elkaar overlopen, kleine zeskante bruine vlekken, en een buik van brede schubben. n = hoeveel ringen, dik(i) = hoe dik ring i is, ouder = waar het in hangt
const RAND = 9, VEL = { rug: ['#4e5149', '#666a5c'], zadel: '#41443a', vlek: ['#8c7850', '#8a764f'], buik: ['#a08c68', '#8f7c5a'] };
const ZES = [[0, 1], [.87, .5], [.87, -.5], [0, -1], [-.87, -.5], [-.87, .5]];
export class StaartVel {
  constructor(ouder, n, dik) { this.n = n; this.dik = Array.from({ length: n }, (_, i) => dik(i)); this.ouder = ouder; }
  *bouw_() {
    const { n } = this; let z = 4711; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, lijst = L => L.map(k => new T.Color(k)), [r0, r1] = lijst(VEL.rug), zadel = new T.Color(VEL.zadel), buik = lijst(VEL.buik), vlek = lijst(VEL.vlek), C = new T.Color(), ix = [], kl = [];
    /* tinten die in elkaar overlopen: elke hoek van elke ring heeft er een */ const tint = []; for (let i = 0; i < n; i++) for (let j = 0; j < RAND; j++) { const q = rnd(), b = .5 + .5 * Math.sin(i * .83 + 1.7 * Math.sin(j * 1.3)); tint.push([.55 * b + .45 * q, (j === 0 ? 1 : j === 1 || j === RAND - 1 ? .6 : .1) * glad(.45, .95, .5 + .5 * Math.sin(i * TAU / 5.2 + (j - 4) * .25))]); }
    for (let i = 0; i < n - 1; i++) { if (moe()) yield; for (let j = 0; j < RAND; j++) { /* j = 3, 4 en 5 is zijn buik, 0 is bovenop */ const e = (j + 1) % RAND, l = .91 + .16 * rnd(), a = kl.length / 3; for (const [h, g] of [[i, j], [i, e], [i + 1, j], [i + 1, e]]) { const [t, d] = tint[h * RAND + g]; if (j >= 3 && j <= 5) C.copy(buik[i % 2]); else C.copy(r0).lerp(r1, t).lerp(zadel, d); C.multiplyScalar(l); kl.push(C.r, C.g, C.b); } ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    /* de vlekken: plat op een vlakje, [ring, hoek, half zo breed, half zo lang] */ this.vlek = []; for (let i = 3; i < n - 6; i += 1 + Math.floor(rnd() * 3)) { const j = [0, 1, 2, 6, 7, 8][Math.floor(rnd() * 6)], a = kl.length / 3; C.copy(vlek[Math.floor(rnd() * 2)]).multiplyScalar(.95 + .12 * rnd()); this.vlek.push([i, j, .30 + .10 * rnd(), .22 + .14 * rnd()]); for (let k = 0; k < 6; k++) kl.push(C.r, C.g, C.b); ix.push(a, a + 2, a + 1, a, a + 3, a + 2, a, a + 4, a + 3, a, a + 5, a + 4); } const V = kl.length / 3; if (moe()) yield;
    /* geen StreamDraw: dan schuift de tweede kern (tekenaar.js) hem tussen twee beelden niet netjes mee */ const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(V * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(V * 3).fill(.577), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(kl), 3)); g.setIndex(ix); if (moe()) yield;
    const m = this.m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85, metalness: 0, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.R = new Float64Array(n * RAND * 3); this.ouder.add(m); return this;
  }
  // P(i) geeft punt i van zijn ruggengraat. op = welke kant bij het eerste punt boven is
  leg(P, op = [0, 0, 1]) {
    const { n, dik, R } = this, a = this.g.attributes.position, A = a.array; let nx = op[0], ny = op[1], nz = op[2];
    for (let i = 0; i < n; i++) {
      const p = P(Math.min(n - 1, i + 1)), x1 = p.x, y1 = p.y, z1 = p.z, q = P(Math.max(0, i - 1)); let tx = x1 - q.x, ty = y1 - q.y, tz = z1 - q.z, l = Math.hypot(tx, ty, tz) || 1e-6; tx /= l; ty /= l; tz /= l; let d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; l = Math.hypot(nx, ny, nz); if (l < 1e-4) { nx = ty; ny = tz; nz = tx; d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; l = Math.hypot(nx, ny, nz) || 1; } nx /= l; ny /= l; nz /= l;
      /* zijn buik blijft onder. Per ring draait hij hooguit een klein stukje bij, anders zit er een knijp in zijn vel */ const w = .35 * (1 - glad(.55, .9, Math.abs(ty))); if (w > 0) { const bx = -ty * tx, by = 1 - ty * ty, bz = -ty * tz, h = klem(Math.atan2(tx * (ny * bz - nz * by) + ty * (nz * bx - nx * bz) + tz * (nx * by - ny * bx), nx * bx + ny * by + nz * bz) * w, -.26, .26), c = Math.cos(h), s = Math.sin(h), ax = ty * nz - tz * ny, ay = tz * nx - tx * nz, az = tx * ny - ty * nx; nx = nx * c + ax * s; ny = ny * c + ay * s; nz = nz * c + az * s; }
      const sx = ty * nz - tz * ny, sy = tz * nx - tx * nz, sz = tx * ny - ty * nx, o = P(i), r = dik[i]; for (let j = 0; j < RAND; j++) { const h = j / RAND * TAU, c = Math.cos(h) * r, s = Math.sin(h) * r, k = (i * RAND + j) * 3; R[k] = o.x + nx * c + sx * s; R[k + 1] = o.y + ny * c + sy * s; R[k + 2] = o.z + nz * c + sz * s; }
    }
    for (let i = 0, k = 0; i < n - 1; i++) for (let j = 0; j < RAND; j++) { const e = (j + 1) % RAND; for (const v of [i * RAND + j, i * RAND + e, (i + 1) * RAND + j, (i + 1) * RAND + e]) { A[k++] = R[v * 3]; A[k++] = R[v * 3 + 1]; A[k++] = R[v * 3 + 2]; } }
    let k = (n - 1) * RAND * 12; for (const [i, j, br, la] of this.vlek) { const e = (j + 1) % RAND, a0 = (i * RAND + j) * 3, b0 = (i * RAND + e) * 3, c0 = a0 + RAND * 3, d0 = b0 + RAND * 3, o = P(i), uit = .0025 / dik[i]; for (let h = 0; h < 6; h++) { const u = .5 + br * ZES[h][0], w = .5 + la * ZES[h][1], f0 = (1 - u) * (1 - w), f1 = u * (1 - w), f2 = (1 - u) * w, f3 = u * w; for (let q = 0; q < 3; q++) { const x = R[a0 + q] * f0 + R[b0 + q] * f1 + R[c0 + q] * f2 + R[d0 + q] * f3, m = q === 0 ? o.x : q === 1 ? o.y : o.z; A[k++] = x + (x - m) * uit; } } } a.needsUpdate = true;
  }
}
/* hoe dik hij is: s = hoeveel meter van zijn begin, L = hoe lang hij is. In de klas en hier hetzelfde */ export const DIKTE = (u, i, n) => mix(.112, .021, u ** 1.1) * (i === n - 1 ? .35 : 1);

// ---------------- wat er niet in de botsvormen staat ----------------
/* [x, z, halve breedte, halve diepte, draai, onder, boven] of [x, z, straal, onder, boven], in maten van de plek */ const LY = KOOI.loge.y, EXTRA = { /* de twee muren langs de trap, en die bovenaan. Naar buiten toe heel dik: daar is niets, en zo komt hij er altijd aan de goede kant weer uit */ kroeg: [[-12.5, 3.52, 3.7, 1.20, 0, -1, 9], [-12.5, 7.87, 3.7, 1.25, 0, -1, 9], [-17.2, 5.7, 1.2, 2.0, 0, -1, 9], /* het flesje op de zestiende tree, tegen de muur: om de kamerkant heen */ [-13.525, 4.70, .125, 3.0, 3.5]], kooi: [[PLAATS.don.x, PLAATS.don.z - .10, 1.30, .78, 0, LY, LY + 1.5], [1.78, -12.35, .37, LY, LY + .8], [0, -11.0, 5, .22, 0, LY, LY + 1], [0, -16.0, 5, .30, 0, LY, LY + 3], [4.65, -13.4, .22, 3, 0, LY, LY + 3], [PLAATS.pinch.x, PLAATS.pinch.z, .36, .30, .12, LY, LY + .6]] };
/* de trap in de kroeg staat scheef: hoog() rekent elke tree uit, en dat is te veel werk voor zo vaak. Daarom een keer een tabel, elke centimeter in x, op vier plekken in z */ const TX = -8.5, TN = 800, TZ = [4.6, 5.3, 6.0, 6.8]; let TREE = null; export function* trapTabel_() {
  if (TREE) return;  const L = new Float32Array(TN * 4), H = L.slice(), B = L.slice(); for (let i = 0; i < TN; i++) { for (let j = 0; j < 4; j++) L[i * 4 + j] = hoog(TX - (i + .5) * .01, TZ[j]); if (moe()) yield; }
  /* een staart hangt schuin over de rand van een tree: SCHUIN = hoe schuin. H = de lijn vanaf de rand van de volgende tree naar beneden, B = hoe hoog die tree is */ for (let i = 0; i < TN; i++) { for (let j = 0; j < 4; j++) { const k = i * 4 + j; H[k] = -9; B[k] = L[k]; for (let d = 1; d <= 24 && i + d < TN; d++) { const h = L[k + d * 4]; if (h > L[k] + .03 && h - SCHUIN * d * .01 > H[k]) { H[k] = h - SCHUIN * d * .01; B[k] = h; } } } if (moe()) yield; } TREE = { L, H, B };
}
const SCHUIN = 1.5, opzoek = (L, x, z) => { const i = Math.min(TN - 1, Math.floor((TX - x) * 100)) * 4, j = z < 5.3 ? 0 : z < 6 ? 1 : 2, u = klem((z - TZ[j]) / (TZ[j + 1] - TZ[j]), 0, 1); return L[i + j] * (1 - u) + L[i + j + 1] * u; };
const VLOER = { kroeg: (x, z) => x >= TX ? 0 : opzoek(TREE.L, x, z), kooi: () => LY };

/* achter de toog en achter de leuning van de loge zie je de grond niet: daar komt zijn puntje naast hem omhoog, en wiegt daar rustig. x, z = waar hij dan staat, OMHOOG = de lijn van zijn staart in zijn eigen maten (+x is zijn linkerkant, +z naar voren) */ const TIL = { kroeg: { x: -2.75, z: -5.45, ver: .7 }, kooi: { x: PLAATS.vinnie.x, z: PLAATS.vinnie.z, ver: .7 } }, OMHOOG = [[0, 1.235, .07], [.03, .97, -.19], [.24, .76, -.48], [.58, .74, -.69], [.88, .98, -.76], [1.01, 1.36, -.74], [.95, 1.72, -.70], [.84, 1.97, -.68], [.90, 2.18, -.67], [1.07, 2.22, -.66], [1.13, 2.08, -.65]];

// ---------------- hoe hij beweegt ----------------
const N = 34, LANG = 3.05, SEG = LANG / (N - 1), VAST = 3 /* zoveel punten zitten in zijn broek */, LAND = .72 /* hoe rond hij op de grond uitkomt: straal in meters */, BOCHT = [.21, .10] /* de krapste bocht, bij zijn begin en bij zijn puntje */, KANS = [-.38, -.30, -.22, -.14, -.07, 0, .07, .14, .22, .30, .38], HEUP = v3(0, 1.235, .070);
export class SlangStaart {
  constructor(S, v) { this.S = S; this.v = v; v.staart = this; knip(this.bouw_()); }
  *bouw_() {
    const { v } = this, vel = this.vel = new StaartVel(v.w, N, i => DIKTE(i / (N - 1), i, N)); yield* vel.bouw_(); this.P = Array.from({ length: N }, () => v3()); this.Q = Array.from({ length: N }, () => v3()); this.G = Array.from({ length: N }, () => v3()); this.t = 0; this.lag = this.lagV = this.wieg = this.krul = this.til = 0; this.kant = 1; this.er = false; this.bij = []; this.bijT = 0; this.tikT = 4; this.o = v3(); this.wp = v3(); vel.m.visible = false;
    /* na elke stap van Vinnie */ const stap = v.stap; v.stap = (dt, cam) => { stap.call(v, dt, cam); if (v.aan && dt > 0) this.stap(Math.min(dt, .05)); };
    /* zijn jas ligt over zijn staart heen: het achterpand gaat een stukje omhoog, en zwaait er nooit doorheen */ const a = v.veer.find(q => q.n === 'JasA'); if (a) { const rust = a.rust; a.rust = (t, w) => { const r = rust ? rust(t, w) : [0, 0, 0]; return this.vel.m.visible ? [Math.max(r[0] + JAS, JAS * .85 - a.x), r[1], r[2]] : r; }; }
  }

  // ---------------- de plek ----------------
  // alle botsvormen van deze plek die op de hoogte van zijn staart staan. Een keer per plek
  vormen(plek) {
    const uit = (EXTRA[plek?.id] || []).map(q => q.length === 5 ? { x: q[0], z: q[1], r: q[2], y0: q[3], y1: q[4], ver: q[2] } : { x: q[0], z: q[1], b: q[2], d: q[3], c: Math.cos(q[4]), s: Math.sin(q[4]), y0: q[5], y1: q[6], ver: Math.hypot(q[2], q[3]) }), L = plek?.lijf, R = this.S.RAP?.ShapeType, O = plek?.OFF; if (!L?.numColliders || !R) return uit; const q = new T.Quaternion(), e = v3();
    for (let i = 0; i < L.numColliders(); i++) {
      const c = L.collider(i), soort = c.shape?.type, p = c.translation(), x = p.x - O.x, y = p.y - O.y, z = p.z - O.z; /* op de trap alleen EXTRA: het schuine plafond zou hier een doos over de hele breedte zijn, tot vlak boven zijn heupen */ if (plek.id === 'kroeg' && x < -8.8) continue; let h, V, top = 1e9; if (soort === R.Cuboid) { const m = c.shape.halfExtents, r = c.rotation(); q.set(r.x, r.y, r.z, r.w); top = Math.abs(e.set(0, m.y, 0).applyQuaternion(q).y); h = Math.abs(e.set(m.x, 0, 0).applyQuaternion(q).y) + top + Math.abs(e.set(0, 0, m.z).applyQuaternion(q).y); e.set(0, 0, 1).applyQuaternion(q); const w = Math.atan2(e.x, e.z); V = { b: m.x, d: m.z, c: Math.cos(w), s: Math.sin(w), ver: Math.hypot(m.x, m.z) }; } else if (soort === R.Cylinder) { h = c.shape.halfHeight; V = { r: c.shape.radius, ver: c.shape.radius }; } else if (soort === R.Ball) { h = c.shape.radius; V = { r: h, ver: h }; } else continue;
      const g = this.vloer(x, z); if (y - h > g + .9 || y + h < g + .06 || y + top < g + .10 /* de vloer of een tree zelf */) continue; uit.push({ x, z, y0: y - h, y1: y + h, ...V, c_: c });
    }
    return uit;
  }
  // alleen wat dichtbij is telt mee, en niet de paal waar hij zelf in staat
  dichtbij(plek) { const { v } = this, O = this.O, x = v.p.x - O.x, z = v.p.z - O.z; this.bijT = .25; this.L = (this.alle ??= new Map()).get(plek) || (this.alle.set(plek, this.vormen(plek)), this.alle.get(plek)); this.bij = this.L.filter(q => Math.hypot(q.x - x, q.z - z) < q.ver + LANG + .4 && (!q.c_ || q.c_.isEnabled()) && !(q.r && Math.hypot(q.x - x, q.z - z) < .25)); }
  vloer(x, z) { return this.grond ? this.grond(x, z) : this.vlak; }
  // hoe hoog het midden van een stuk staart van dikte r minstens ligt: op de trap rond over de rand van een tree heen
  rust(x, z, r) { if (!this.grond) return this.vlak + r; const h = this.grond(x, z) + r; return x >= TX || this.plek.id !== 'kroeg' ? h : Math.max(h, Math.min(opzoek(TREE.B, x, z) + r, opzoek(TREE.H, x, z) + 1.8 * r)); }
  // uit alles waar hij niet doorheen mag. Geeft terug hoe diep hij erin zat
  eruit(p, r, dt) {
    let diep = 0; for (const q of this.bij) {
      if (p.y - r * .7 > q.y1 || p.y + r < q.y0) continue; const dx = p.x - q.x, dz = p.z - q.z; if (q.r !== undefined) { const R = q.r + r, l = Math.hypot(dx, dz); if (l < R) { const k = l > 1e-4 ? (R - l) / l : 0; p.x += dx * k; p.z += dz * k; diep += R - l; } continue; }
      const a = dx * q.c - dz * q.s, b = dx * q.s + dz * q.c, X = q.b + r - Math.abs(a), Z = q.d + r - Math.abs(b); if (X <= 0 || Z <= 0) continue; if (X < Z) { const m = Math.sign(a) * X; p.x += m * q.c; p.z -= m * q.s; diep += X; } else { const m = Math.sign(b) * Z; p.x += m * q.s; p.z += m * q.c; diep += Z; }
    }
    /* zijn eigen benen en schoenen */ for (const q of this.been) { let u = klem(((p.x - q.ax) * q.dx + (p.y - q.ay) * q.dy + (p.z - q.az) * q.dz) / q.l2, 0, 1); const ex = p.x - q.ax - q.dx * u, ey = p.y - q.ay - q.dy * u, ez = p.z - q.az - q.dz * u, R = q.r + r, l = Math.hypot(ex, ey, ez); if (l >= R || l < 1e-5) continue; const m = Math.hypot(ex, ez) || 1e-5, k = Math.sqrt(Math.max(0, R * R - ey * ey)) - m; if (k > 0) { p.x += ex / m * k; p.z += ez / m * k; } }
    /* de speler: hij trekt hem voor je voeten weg, en je staat er nooit middenin */ const h = this.held; if (h && p.y - r < h.y + 1.7 && p.y + r > h.y - .05) { const ex = p.x - h.x, ez = p.z - h.z, l = Math.hypot(ex, ez) || 1e-4, R = .22 + r, Z = R + .20; if (l < Z) { const k = Math.max(R - l, Math.min(Z - l, 1.1 * dt * (Z - l) / .20)); p.x += ex / l * k; p.z += ez / l * k; } }
    return diep;
  }

  // ---------------- neerleggen ----------------
  // net ergens anders neergezet: hij kiest de kant waar plaats is en legt zich daar in een bocht neer, om alles heen
  neer() {
    const { P } = this; this.lag = this.lagV = 0; this.wieg = this.pas(); this.til = this.tilWil(); let best = null; for (const kant of [this.kant, -this.kant]) { this.kant = kant; const k = this.lay(); if (!best || k < best.k - .02) best = { k, kant, L: P.map(p => p.clone()) }; } this.kant = best.kant; best.L.forEach((p, i) => P[i].copy(p)); for (let i = 0; i < 40; i++) this.sub(1 / 120, null, 0);
  }
  lay() {
    const { P, G, vel } = this; this.doel(); let kosten = 0, th = this.terug; const q = this.q1 ??= v3(); for (let i = 0; i < N; i++) {
      const r = vel.dik[i]; if (i < VAST || i * SEG < this.raak) { P[i].copy(G[i]); if (i >= VAST) this.eruit(P[i], r, 0); if (i) th = Math.atan2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); continue; }
      let b = 1e9, bd = 0; const wil = this.rustbocht(i / (N - 1)) * SEG; for (const d of KANS) { let c = (d - wil) ** 2 * 3 + d * d * .4; for (const l of [.10, .26, .46]) { const a = th + d * (1 + l * 5); q.set(P[i - 1].x + Math.sin(a) * l, 0, P[i - 1].z + Math.cos(a) * l); q.y = this.rust(q.x, q.z, r); c += this.eruit(q, r + .03, 0) * (l < .2 ? 14 : 5); } if (c < b) { b = c; bd = d; } } kosten += b; th += bd; const s = Math.sin(th), c = Math.cos(th); P[i].set(P[i - 1].x + s * SEG, 0, P[i - 1].z + c * SEG); P[i].y = this.rust(P[i].x, P[i].z, r); this.eruit(P[i], r, 0);
    }
    return kosten;
  }
  // hoe hij ligt als er niets gebeurt: eerst rechtuit, en dan steeds verder opzij, met een krul in zijn puntje. Per meter
  rustbocht(u) { return this.kant * (.35 * glad(.30, .45, u) + .75 * glad(.45, .75, u) + 1.25 * glad(.78, 1, u)); }

  // ---------------- elk beeld ----------------
  /* de lijn die zijn begin wil volgen: uit zijn broek schuin naar beneden, en dan rond uitkomen op de grond. raak = na hoeveel meter hij daar is */ doel() {
    const { v, G, O, vel } = this, g = v.rig, c = Math.cos(v.yaw), s = Math.sin(v.yaw), w = g.punt('Bekken', HEUP, this.a_ ??= v3()), x = v.p.x - O.x + w.x * c + w.z * s, y = v.p.y - O.y + w.y, z = v.p.z - O.z - w.x * s + w.z * c, vo = (this.b_ ??= v3()).set(0, 0, -1).applyQuaternion(g.b.Bekken.D), zw = Math.atan2(vo.x, -vo.z) /* hoe ver zijn heupen draaien */;
    this.terug = v.yaw + PI; const wieg = this.wieg + .03 * Math.sin(this.t * .47) * (1 - v.x.loop); let a = STEIL; this.raak = 0; G[0].set(x, y, z);
    for (let i = 1; i < N; i++) { const l = i * SEG, th = this.terug - zw * .4 + (this.lag + wieg) * glad(.10, .95, l), p = G[i - 1], h = Math.max(0, p.y - this.glooi(p.x, p.z, th) - vel.dik[i]), wil = this.hel + (h < LAND * .9 ? Math.acos(1 - h / LAND) : 1.6); a = klem(Math.min(i <= VAST ? STEIL : a + .10, wil), a - .22, 1.42); if (!this.raak && h < .02) this.raak = l; const b = Math.cos(a) * SEG; G[i].set(p.x + Math.sin(th) * b, p.y - Math.sin(a) * SEG, p.z + Math.cos(th) * b); } this.raak ||= LANG; if (this.til > 0) this.tilStap(glad(0, 1, this.til));
  }
  // de lijn met zijn puntje omhoog, op gelijke stukjes, in zijn eigen maten
  tilLijn(weg) { const K = new T.CatmullRomCurve3(weg.map(q => v3(...q))), l = K.getLength(); return Array.from({ length: N }, (_, i) => K.getPointAt(Math.min(1, i * SEG / l))); }
  tilStap(k) {
    const { v, G, O, t } = this, L = this.tilL ??= this.tilLijn(OMHOOG), c = Math.cos(v.yaw), s = Math.sin(v.yaw), bx = v.p.x - O.x, by = v.p.y - O.y, bz = v.p.z - O.z, rx = G[0].x - bx - L[0].x * c - L[0].z * s, ry = G[0].y - by - L[0].y, rz = G[0].z - bz + L[0].x * s - L[0].z * c, g = this.g_ ??= v3();
    for (let i = 1; i < N; i++) { const l = i / (N - 1), los = 1 - glad(.05, .35, l), w = glad(.35, 1, l), a = t * .62 - l * 3.4, x = L[i].x + w * (.115 * Math.sin(a) + .05 * Math.sin(t * 1.13 - l * 5)), z = L[i].z + w * .05 * Math.sin(t * .47 + 1 - l * 2.6), y = L[i].y + w * .045 * Math.sin(t * .39 - l * 2); g.set(bx + x * c + z * s + rx * los, by + y + ry * los, bz - x * s + z * c + rz * los); G[i].lerp(g, k); } this.raak = mix(this.raak, LANG + .6, k);
  }
  // de grond als een gladde helling (een trap is dan een schuin vlak), en hel = hoe steil die is in de richting th
  glooi(x, z, th) { if (!this.grond) { this.hel = 0; return this.vlak; } const s = Math.sin(th) * .155, c = Math.cos(th) * .155, a = this.grond(x - s, z - c), b = this.grond(x + s, z + c), m = this.grond(x, z); this.hel = klem((a - b) / .31, -.6, .6); return Math.max(m, (a + b) / 2); }
  stap(dt) {
    const { S, v, vel } = this, plek = S.hier || null, m = vel.m; /* zittend ligt zijn andere staart om de stoel */ if (v.zetel) { m.visible = false; this.er = false; return; }
    /* op een andere plek, of ineens ergens anders neergezet (een film die wisselt van beeld) */ const nieuw = !this.er || plek !== this.plek || Math.hypot(v.p.x - this.wp.x, v.p.y - this.wp.y, v.p.z - this.wp.z) > .45 || Math.abs(kort(v.yaw - this.wyaw)) > .7; if (plek !== this.plek || !this.O) { this.plek = plek; this.O = plek?.OFF || this.o; this.grond = VLOER[plek?.id] || null; if (plek?.id === 'kroeg') heel(trapTabel_()); /* is er al: kroegspel.js maakt hem tijdens het laden, in stukjes */ } this.vlak = v.p.y - this.O.y;
    const draait = nieuw ? 0 : kort(v.yaw - this.wyaw), dp = (this.dp_ ??= v3()).copy(v.p).sub(this.wp); this.wp.copy(v.p); this.wyaw = v.yaw; m.visible = true; this.t += dt; if (nieuw || (this.bijT -= dt) < 0) this.dichtbij(plek); this.lijf(); const k = 1 - .985 * v.donker; if (k !== this.donker_) m.material.color.setScalar(this.donker_ = k);
    if (nieuw) { this.er = true; this.neer(); this.teken(); return; }
    /* draait hij zich om, dan blijft zijn staart even achter */ this.lag = klem(this.lag - draait, -1.0, 1.0); const n = Math.ceil(dt / .0171), h = dt / n; for (let i = 0; i < n; i++) { this.lagV += (-22 * this.lag - 8.5 * this.lagV) * h; this.lag += this.lagV * h; } this.wieg += (this.pas() - this.wieg) * deel(9, dt);
    this.til = klem(this.til + (this.tilWil() ? dt : -dt) / 1.6, 0, 1);
    /* af en toe rolt hij rustig zijn puntje een stukje op, en weer terug */ if ((this.tikT -= dt) < 0) { this.tikT = 6 + v.kans() * 6; this.tikD = 2.6 + v.kans() * 1.6; this.tikS = (v.kans() < .5 ? -1 : 1) * (.7 + .5 * v.kans()); this.tikB = 0; } let krul = 0; if (this.tikB !== undefined) { this.tikB += dt / this.tikD; if (this.tikB >= 1) this.tikB = undefined; else krul = this.tikS * Math.sin(PI * this.tikB) ** 2; } const dk = krul - this.krul; this.krul = krul;
    const W = this.W ??= this.P.map(() => v3()); this.P.forEach((p, i) => W[i].copy(p)); this.doel(); dp.multiplyScalar(1 / n); for (let i = 0; i < n; i++) this.sub(h, dp, dk / n); this.rem(W, dp.length() * n + VLUG * dt); this.teken();
  }
  tilWil() { const q = TIL[this.plek?.id], { v, O } = this; return q && Math.hypot(v.p.x - O.x - q.x, v.p.z - O.z - q.z) < q.ver ? 1 : 0; }
  // waar zijn benen zijn: het been dat achter is duwt zijn staart naar de andere kant
  pas() { const { v } = this, c = Math.cos(v.yaw), s = Math.sin(v.yaw), z = q => (q.p.x - v.p.x) * s + (q.p.z - v.p.z) * c, [L, R] = v.voet; return klem(-.36 * (z(L) - z(R)), -.28, .28); }
  // zijn benen en schoenen, en waar jij staat
  lijf() {
    const { v, O, S } = this, g = v.rig, c = Math.cos(v.yaw), s = Math.sin(v.yaw), L = this.been ??= [0, 1, 2, 3].map(() => ({})), w = this.c_ ??= v3(), zet = (q, ax, ay, az, bx, by, bz, r) => { q.ax = ax; q.ay = ay; q.az = az; q.dx = bx - ax; q.dy = by - ay; q.dz = bz - az; q.l2 = q.dx ** 2 + q.dy ** 2 + q.dz ** 2 || 1; q.r = r; }, naar = p => w.set(v.p.x - O.x + p.x * c + p.z * s, v.p.y - O.y + p.y, v.p.z - O.z - p.x * s + p.z * c);
    ['L', 'R'].forEach((n, i) => { const k = naar(g.b['Scheen' + n].p), kx = k.x, ky = k.y, kz = k.z, e = naar(g.b['Voet' + n].p), f = v.voet[i], a = Math.sin(f.yaw), b = Math.cos(f.yaw); zet(L[i], kx, ky, kz, e.x, e.y, e.z, .058); zet(L[2 + i], e.x - a * .07, e.y - .04, e.z - b * .07, e.x + a * .34, Math.max(e.y - .06, f.p.y - O.y + .04), e.z + b * .34, .085); });
    const h = S.held?.pos?.(); this.held = null; if (h) { const x = h.x - O.x, y = h.y - O.y - CFG.zweefhoogte, z = h.z - O.z; if (Math.hypot(x - (v.p.x - O.x), z - (v.p.z - O.z)) < LANG + 1 && Math.abs(y - (v.p.y - O.y)) < 3) this.held = Object.assign(this.h_ ??= {}, { x, y, z }); }
  }
  // geen enkel stukje schiet ineens weg, ook niet als het klem zat tussen zijn benen: verder dan max in een beeld komt het niet
  rem(W, max) { const { P, vel } = this; for (let i = VAST; i < N; i++) { const p = P[i], w = W[i], l = p.distanceTo(w); if (l > max) { p.sub(w).multiplyScalar(max / l).add(w); p.y = Math.max(p.y, this.rust(p.x, p.z, vel.dik[i])); } } }
  // dp = hoeveel zijn lijf dit stukje tijd opschoof, dk = hoeveel zijn puntje verder oprolt
  sub(h, dp, dk) {
    const { P, G, vel, Q, raak } = this, e = this.e_ ??= v3(), dik = vel.dik;
    if (dp) {
      /* wat hangt gaat met zijn lijf mee, wat ligt schuift door zijn eigen spoor */ const k = klem(Math.round(raak / SEG), VAST, N - 5); e.copy(P[k]).sub(P[k + 4]); const l = e.length() || 1, ds = klem(dp.dot(e) / l, 0, SEG); for (let i = 0; i < N; i++) Q[i].copy(P[i]);
      for (let i = 0; i < N; i++) { const w = 1 - glad(raak - .55, raak + .15, i * SEG), p = P[i]; if (i && w < 1) { e.copy(Q[i - 1]).sub(Q[i]); const m = e.length() || 1; p.addScaledVector(e, ds / m * (1 - w)); } p.addScaledVector(dp, w); }
    }
    if (dk && !this.til) { /* zijn puntje rolt op: elk stukje draait een beetje verder dan het vorige */ const van = N - 13; let a = 0; for (let i = 0; i < N; i++) Q[i].copy(P[i]); for (let i = van; i < N; i++) { a += dk * .16; const c = Math.cos(a), s = Math.sin(a), x = Q[i].x - Q[i - 1].x, z = Q[i].z - Q[i - 1].z; P[i].set(P[i - 1].x + x * c + z * s, P[i - 1].y + Q[i].y - Q[i - 1].y, P[i - 1].z + z * c - x * s); } }
    for (let i = 0; i < N; i++) { const p = P[i]; if (i < VAST) { p.copy(G[i]); continue; } const l = i * SEG, w = 1 - glad(.45, raak + .15, l); if (w > 0) p.lerp(G[i], deel(5 + 60 * w * w, h)); const y = this.rust(p.x, p.z, dik[i]); if (l > raak - .05 && p.y > y) p.y -= Math.min(p.y - y, 1.1 * h); }
    for (let q = 0; q < 4; q++) {
      for (let i = VAST; i < N; i++) this.trek(P[i - 1], P[i], SEG, i > VAST, 0); for (let i = VAST; i < N; i++) { const r = mix(BOCHT[0], BOCHT[1], i / (N - 1)); if (i >= VAST + 1) this.trek(P[i - 2], P[i], 2 * r * Math.sin(SEG / r), i > VAST + 1, 1); if (i >= VAST + 3) this.trek(P[i - 4], P[i], 2 * r * Math.sin(Math.min(1.45, 2 * SEG / r)), i > VAST + 3, 1); }
      for (let i = VAST; i < N; i++) { const p = P[i]; if (q % 3 === 0) this.eruit(p, dik[i], h / 2); if (q === 1) continue; const y = this.rust(p.x, p.z, dik[i]); if (p.y < y) p.y = y; }
    }
    /* nooit langer dan hij is */ for (let i = VAST; i < N; i++) { e.copy(P[i]).sub(P[i - 1]); const l = e.length(); if (l > SEG) { P[i].copy(P[i - 1]).addScaledVector(e, SEG / l); P[i].y = Math.max(P[i].y, this.rust(P[i].x, P[i].z, dik[i])); } }
  }
  // twee punten op afstand d van elkaar, allebei de helft. los = het eerste mag ook bewegen, min = alleen als ze te dicht bij elkaar zijn
  trek(a, b, d, los, min) { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z) || 1e-6; if (min && l >= d) return; const k = (d - l) / l * (los ? .5 : 1); b.x += x * k; b.y += y * k; b.z += z * k; if (los) { a.x -= x * k; a.y -= y * k; a.z -= z * k; } }
  // het vel eroverheen, in de maten van Vinnie. Een beetje rond gemaakt: dan zie je nergens een knikje
  teken() {
    const { P, Q, v, O, vel } = this, c = Math.cos(v.yaw), s = Math.sin(v.yaw), ox = v.p.x - O.x, oy = v.p.y - O.y, oz = v.p.z - O.z; for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[i], e = P[Math.min(N - 1, i + 1)], w = i < 1 || i > N - 2 ? 0 : .25, x = b.x * (1 - 2 * w) + (a.x + e.x) * w - ox, y = b.y * (1 - 2 * w) + (a.y + e.y) * w - oy, z = b.z * (1 - 2 * w) + (a.z + e.z) * w - oz; Q[i].set(x * c - z * s, y, x * s + z * c); }
    vel.leg(this.pq ??= i => Q[i], ACHTER);
  }
}
/* welke kant van zijn staart bij zijn rug boven is, en hoe ver (radialen) het achterpand van zijn jas omhoog gaat */ const ACHTER = [0, .4, -.9], JAS = .20, STEIL = 1.0, VLUG = 2.4;
