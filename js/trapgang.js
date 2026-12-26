// Trap op en af: hij kiest per pas op welke trede zijn voet komt. Lichaam, snelheid en benen volgen die plekken.
// Alles in q = voortgang langs de trap in zijn looprichting (loopt altijd op). Een voetplek F = { k, q, y, j, a, b }: hij landt als zijn heup op q - a is en laat los op q + b.
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const lijnt = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return mix(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t.at(-1)[1]; };
export const GANG = {
  ritme: [[0, 2.4], [1, 2.8], [2.2, 3.6], [3.2, 4.1], [4.2, 5.0], [5.2, 4.9], [6, 4.0], [7.4, 3.9]], // passen per seconde bij elke snelheid
  lang: [[1.6, .70], [3.0, 1.10], [4.0, 1.90], [8, 1.90], [14, 3.2]],   // langste pas in m bij elke snelheid
  hoog: [[1.2, .36], [1.65, .62], [8, .62], [14, 1.7]],                 // grootste hoogte per pas in m
  teen: .232, hiel: .095, zij: .06,               // van enkel tot teen, tot hiel, en halve breedte van zijn voet
  wens: [2.0, 4.0, 6.6]                           // vlakke snelheid waarbij hij loopt, jogt en rent
};
const g0 = 20;
export const TrapGang = {
  // hoe hard past bij deze trap? lopen, middensnel en rennen, elk uit paslengte keer ritme
  trapTempo(T, dir) {
    const C = T.tempo ??= {}; if (C[dir]) return C[dir]; const t = T.t, h = T.h, n = (L, H, m) => { let b = 0; for (let i = 1; i <= m; i++) if (i * t <= L + .01 && i * h <= H + .005) b = i; return b; };
    const n1 = n(.70, .36, 1), n2 = n(1.10, .52, 2), n3 = n(1.90, .62, 3), D3 = n3 * t, f3 = klem(5 - (D3 - 1.05) * 2.4, 3.9, 5), v1 = n1 ? Math.min(2, t * 2.8) : 2, v2 = Math.max(v1, n2 ? Math.min(4, n2 * t * 3.7) : 4); let v3 = Math.max(v2, n3 ? Math.min(7.4, D3 * f3) : 7.4);
    if (dir > 0 && n3) v3 = Math.max(v2, Math.min(7.4, D3 * f3 * 1.08, (5.2 + 3.5 * glad(.45, .2, h / t)) / Math.hypot(1, h / t))); return C[dir] = { v1, v2, v3, n: [n1, n2, n3] };
  },
  // langs de trap bij deze stickstand, en schuin of dwars vloeiend ertussenin
  trapSnel(T, dir, W, co) { const q = this.trapTempo(T, dir), [a, b, c] = GANG.wens, vs = Math.max(.25, lijnt([[0, 0], [a, q.v1], [b, q.v2], [c, q.v3], [7.4, q.v3]], W)), dw = Math.max(.25, Math.min(W, 2 + 4 * T.t)); return 1 / Math.sqrt((co / vs) ** 2 + (1 - co * co) / (dw * dw)); },
  // hoe hard kan hij hier? Voor de trap remt hij over twee of drie passen af
  steunTopTrap(inp, mag) {
    const T = this.trap, S = this.trapS.S, W = 7.4 * mag, c0 = inp.x * T.d.x + inp.z * T.d.z, dir = c0 < 0 ? -1 : 1, co = Math.abs(c0), v = this.trapSnel(T, dir, W, co), onder = T.r[0].s - S, boven = S - T.r[T.n - 1].s, voor = dir < 0 ? boven : onder, na = dir < 0 ? onder : boven; this.trapV = 99;
    if (na > -.10) return 99; if (voor > .05) { if (co < .3) return 99; const x = (voor - .05) / co, a = klem((54.8 - v * v) / 2.9, 9, 19); return Math.sqrt(v * v + a * x); } this.trapV = v; return v;
  },
  // --- voetplekken ---
  qTrede(T, dir, j) { // j telt de treden in zijn looprichting: 0 = grond waar hij vandaan komt. Geeft begin, eind en hoogte
    const n = T.n, i = dir > 0 ? j - 1 : n - 1 - j, y = i < 0 ? T.y0 : T.r[i].y, R = m => dir * T.r[m].s; return dir > 0 ? { b: j === 0 ? -1e9 : R(j - 1), e: j === n ? 1e9 : R(j), y, i } : { b: j === 0 ? -1e9 : R(n - j), e: j === n ? 1e9 : R(n - 1 - j), y, i };
  },
  jBij(T, dir, q) { let j = 0; while (j < T.n && q >= this.qTrede(T, dir, j).e) j++; return j; },
  zone(T, dir, j, co) { const t = this.qTrede(T, dir, j), w = Math.sqrt(Math.max(0, 1 - co * co)) * GANG.zij, lo = t.b + GANG.hiel * co + w + .01, hi = t.e - GANG.teen * co - w - .01; if (lo <= hi) return { lo, hi, y: t.y, past: true }; const p = dir > 0 ? hi : lo; return { lo: p, hi: p, y: t.y, past: lo - hi < .16 }; }, // te ondiep voor zijn hele voet: omhoog tenen tegen de volgende trede, omlaag hiel vrij van de vorige
  // de volgende plek na F bij snelheid v (langs zijn pad)
  kiesPlekNa(F, G) {
    const { T, dir, co } = G, v = G.v, W = G.W, L = lijnt(GANG.lang, v) * 1.06, D = Math.min(v / lijnt(GANG.ritme, v), L), H = lijnt(GANG.hoog, v), nm = Math.max(W < 2.7 ? 1 : W < 5.2 ? 2 : 3, v > 8.5 ? Math.ceil(v / 2) : v > 3.6 ? 3 : v > 1.9 ? 2 : 1) /* na een dash gaat hij harder dan rennen: dan de grootste pas die past */; let best = null;
    for (let j = F.j; j <= Math.min(T.n, F.j + nm); j++) { const z = this.zone(T, dir, j, co), q = klem(F.q + D * co, z.lo, z.hi), pas = (q - F.q) / co, h = Math.abs(z.y - F.y), n = j - F.j; if (pas < Math.max(.16, .42 * D) && !(n === 1 && pas > .12)) continue; const te = Math.max(0, pas - L) * 6 + Math.max(0, h - H) * 9; let k = Math.abs(Math.log(pas / D)) + te - (n && n === F.n ? .10 : 0) + (z.past ? 0 : .5); if (n > 1 && j < T.n && z.hi - z.lo > .9) k += .1; if (!best || k < best.k) best = { k, j, q, y: z.y, n, pas }; }
    if (!best) { const j = Math.min(T.n, F.j + 1), z = this.zone(T, dir, j, co), q = Math.max(F.q + .2, klem(F.q + D * co, z.lo, z.hi)); best = { j, q, y: z.y, n: 1, pas: (q - F.q) / co }; }
    const w = glad(1.6, 2.7, v), kl = best.j > 0 || F.j > 0 ? klem(Math.abs(best.y - F.y) / best.pas / .5, 0, 1) : 0, a = mix(.18, dir < 0 ? mix(.06, .09, w) : mix(.20, .26, w), kl), c = Math.min(mix(1.16, .62, w) * best.pas, a + mix(.62, .42, w)); return { k: F.k + 1, q: best.q, y: best.y, j: best.j, n: best.n, pas: best.pas, vy: F.y, a: a * co, b: Math.max(.05, c - a) * co, v, op: best.j > 0 && best.j < T.n, D: best.q - F.q };
  },
  // hoogte van het lijf boven voetplek F, midden in het contact
  mid(F, dir) { return { q: F.q + (F.bY - F.aY) / 2, y: F.y - (F.za || 0) }; },
  zetY(F, N) { if (N) { const D = N.q - F.q, vrij = N.q - N.a - F.q, r = glad(1.7, 2.4, N.v); F.b = klem(F.b, mix(vrij + .06 * D, .30 * vrij, r), mix(vrij + .16 * D, .84 * vrij, r)); const af = (F.y - N.y) / Math.max(.1, D); F.b = Math.max(.04, Math.min(F.b, .52, af > .1 ? .10 + .30 / af : 9)); } /* lopend blijft deze voet staan tot de andere staat, rennend is hij dan al los */ const D = N ? N.q - F.q : F.D || .6, c = Math.min(F.a + F.b, .92 * Math.min(D, F.D || D)), m = Math.min((c - 2 * F.a) / 2, .13, .34 * D); F.aY = F.a; F.bY = Math.max(.04, F.a + 2 * m); F.st = F.op || N?.op || false; F.hel = N ? (N.y - F.y) / Math.max(.1, N.q - F.q) : F.hel ?? 0; const af = F.y < (F.vy ?? F.y) ? (F.vy - F.y) / Math.max(.1, F.D || 1) * (F.a + m) : 0, om = F.hel > 0 ? F.hel * (F.b - m) : 0; F.za = F.st ? Math.max(.045, af - .055, om - .075) : 0; }, // za = zoveel zakt zijn lijf boven deze voet, zodat het been er omlaag bij kan en omhoog niet overstrekt
  // verticale baan: tussen twee contacten een echte worp met g = 20, tijdens het contact vangt zijn been hem op en duwt weer af
  baanY(G, q) {
    const { Z, A, B, dir } = G, mZ = this.mid(Z, dir), mA = this.mid(A, dir), mB = this.mid(B, dir), v = Math.max(1, B.v * G.co), lijn = (m, n, x) => m.y + (n.y - m.y) * (x - m.q) / Math.max(.05, n.q - m.q), tf = (M, N) => Math.min(.27, Math.max(0, (N.q - N.aY - M.q - M.bY) / Math.max(1, N.v * G.co))) * (M.st || N.st ? glad(1.5, 2.4, N.v) : 0), /* de snelheid van toen hij koos: remt hij onderweg, dan wordt de boog niet hoger */ q0 = A.q - A.aY, q2 = A.q + A.bY; let y, k;
    if (q <= q2) { const S = A.yk || { q: q0, y: lijn(mZ, mA, q0), k: (mA.y - mZ.y) / Math.max(.05, mA.q - mZ.q) }, l = Math.max(.03, q2 - S.q), u = klem((q - S.q) / l, 0, 1), Y2 = lijn(mA, mB, q2), k2 = (mB.y - mA.y) / Math.max(.05, mB.q - mA.q) + .5 * g0 * tf(A, B) / v, a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, c = -2 * u ** 3 + 3 * u * u, d = u ** 3 - u * u; // van de landing naar de afzet: hoogte en vaart sluiten aan beide kanten aan
      y = a * S.y + b * l * S.k + c * Y2 + d * l * k2; k = ((6 * u * u - 6 * u) * S.y + (3 * u * u - 4 * u + 1) * l * S.k + (6 * u - 6 * u * u) * Y2 + (3 * u * u - 2 * u) * l * k2) / l; }
    else { const T = tf(A, B), t = (q - q2) / v; y = lijn(mA, mB, q); k = (mB.y - mA.y) / Math.max(.05, mB.q - mA.q); if (T > 0) { y += .5 * g0 * t * Math.max(0, T - t); if (t < T) k += .5 * g0 * (T - 2 * t) / v; } }
    return { y, k };
  },
  stopGang() { this.gang = null; },
  // elke stap: is hij op of vlak voor een trap, loop dan de voetplekken af
  stapGang(p, v, inp, mag, dt, vrij) {
    const T = this.trap, sp = Math.hypot(v.x, v.z); let G = this.gang; if (!T || !vrij || !this.trapS || sp < (G ? .30 : .55)) { this.gang = null; return; }
    const c0 = (v.x * T.d.x + v.z * T.d.z) / sp, dir = c0 < 0 ? -1 : 1, co = Math.abs(c0), q = dir * this.trapS.S; if (co < (G ? .30 : .38) || G && (G.T !== T || G.dir !== dir)) { this.gang = null; return; }
    const eerste = this.qTrede(T, dir, 0).e, laatste = this.qTrede(T, dir, T.n).b, W = inp ? 7.4 * mag : sp; if (!G) { const j = this.jBij(T, dir, q); if (j === T.n && q > laatste + .02 || q < eerste - klem(sp * .30, dir < 0 ? .65 : .85, 1.9) * co) return; }
    if (!G) { const nr = this.gangNr = (this.gangNr || 0) + 1; G = this.gang = { nr, T, dir, co, v: sp, W, q, u: { x: v.x / sp, z: v.z / sp } }; const j = this.jBij(T, dir, q - .06), y = this.qTrede(T, dir, j).y, D = sp / lijnt(GANG.ritme, sp); G.A = { k: 0, q: q - .06, y, j, n: 0, pas: D, a: .10 * co, b: Math.min(.3, D * .45) * co, D: D * co, v: sp, op: j > 0 && j < T.n }; G.Z = { ...G.A, k: -1, q: G.A.q - D * co }; G.B = this.kiesPlekNa(G.A, G); G.C = null; this.zetY(G.Z, G.A); this.zetY(G.A, G.B); this.zetY(G.B, null); G.af = 0; { const y0 = this.gangY ?? (p.y - .975); G.A.yk = { q, y: Math.abs(y0 - y) < .5 ? y0 : y, k: 0 }; } }
    G.q = q; G.co += (co - G.co) * Math.min(1, dt * 14); G.v += (sp - G.v) * Math.min(1, dt * 20); G.W = W; G.u = { x: v.x / sp, z: v.z / sp }; let n = 0;
    while (q >= G.B.q - G.B.a && n++ < 4) { const oud = this.baanY(G, q); G.Z = G.A; G.A = G.B; G.B = G.C || this.kiesPlekNa(G.A, G); G.C = null; this.zetY(G.A, G.B); this.zetY(G.B, null); G.A.yk = { q, ...oud }; G.af += oud.y - this.baanY(G, q).y; this.gangStap = (this.gangStap || 0) + 1; }
    if (!G.C && q >= G.A.q + G.A.b) { G.C = this.kiesPlekNa(G.B, G); this.zetY(G.B, G.C); this.zetY(G.C, null); }
    if (G.A.j === T.n && G.B.j === T.n && q > G.A.q || q > laatste + 2.4) this.gang = null;
  },
  // de hoogte van zijn lijf op de trap, met een vloeiende overgang als het plan begint of stopt
  gangHoogte(p, oud, dt) {
    const G = this.gang, T = this.trap; if (T && (G || this.gangAf) && !oud?.n?.x && !oud?.n?.z) { const S = this.trapS?.S ?? 0, a = T.r[0].s, b = T.r[T.n - 1].s, y = S < a ? T.y0 : S > b ? T.r[T.n - 1].y : null; if (y !== null && S > a - 1.5 && S < b + 1.5 && Math.abs(p.y - .975 - y) < .45) oud = { y, n: { x: 0, y: 1, z: 0 } }; } /* vlak voor en achter de trap telt de vloer zelf, niet de trede die zijn hiel nog raakt */ if (!G) { if (this.gangAf && oud) { this.gangAf *= Math.exp(-9 * dt); if (Math.abs(this.gangAf) < .002) this.gangAf = 0; this.gangY = oud.y + this.gangAf; return { ...oud, y: this.gangY }; } this.gangY = oud?.y ?? null; return oud; }
    const { y, k } = this.baanY(G, G.q); G.af *= Math.exp(-9 * dt); let Y = y + G.af, kn = k * G.dir; { const S = this.trapS.S, i = this.trapS.i; for (let m = Math.max(0, i - 1); m <= Math.min(T.n - 1, i + 2); m++) { const dx = T.r[m].s - S; if (Math.abs(dx) >= .285) continue; const w = Math.sqrt(.0812 - dx * dx), mn = T.r[m].y - .63 + w; if (mn > Y) { Y = mn; kn = dx / w; } } } /* zijn lijf blijft vrij van de randen */ const l = Math.hypot(1, kn), hl = (G.B.y - G.A.y) / Math.max(.15, G.B.q - G.A.q) * G.dir, m = Math.hypot(1, hl); this.gangY = Y; this.gangAf = oud ? Y - oud.y : 0;
    return { y: Y, n: { x: -hl * T.d.x / m, y: 1 / m, z: -hl * T.d.z / m }, vorm: { x: -kn * T.d.x / l, y: 1 / l, z: -kn * T.d.z / l } };
  }
};
