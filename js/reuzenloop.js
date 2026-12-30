// Hoe de reuzenspin (reuzenspin.js) door de smalle straat klimt, in de film over vroeger (valspel.js). Alles hangt alleen af van de tijd van de film: zet(t) geeft op hetzelfde moment altijd precies dezelfde stand, ook als je ergens middenin begint.
// Vooraf (bouwen) loopt hij de hele weg een keer in kleine stapjes: zijn lijf volgt een vaste baan (LIJF), en elke poot krijgt een lijst passen: [los, vast, waar]. Een poot die staat, staat: hij glijdt geen centimeter. Er zijn nooit meer dan vier poten tegelijk los, en nooit twee naast elkaar.
// Maten van de straat: x = -4,5 en 4,5 zijn de gevels, hij komt van -z en kijkt naar +z. passen = alle plekken waar een poot de muur in slaat, met het moment erbij: daar breekt het pleister (valinstort.js) en trilt de straat.
import { REUS, KLEM } from './reuzenspin.js';
import { v3, klem, glad, TAU } from './rioolbak.js';
import { spoor } from './kind.js';
import { grond, puinY, THUIS } from './valstraat.js';
const Y = v3(0, 1, 0), _a = v3(), _b = v3(), _c = v3(), _u = v3(), _w = v3(), mix = (a, b, t) => a + (b - a) * t, gok = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// de momenten die ook de regie nodig heeft: hij laat los, en hij ligt
export const SPIN = { dak: 19.0, in_: 21.0, opzij: 34.10, instort: 37.35, raak: 40.10, hangt: 41.40, valt: 42.32, ligt: 43.18 };
const S_ = SPIN;
// waar zijn borst is: [t, x, y, z, yaw, helling, rol]. Twee regels op bijna dezelfde tijd = een knip in de film
const LIJF = [[18.6, -11.5, 11.6, -43, .5, -.05, 0], [19.6, -11.2, 12.4, -42, .5, -.05, 0], [S_.in_ - .01, -9.6, 13.6, -40.5, .4, -.1, .1],
  [S_.in_, -.3, 12.4, -41, 0, -.10, .06], [22.0, .3, 13.2, -34.5, .04, -.16, -.05], [23.2, -.2, 13.5, -24, -.03, -.18, .05], [24.5, .3, 13.3, -9, .02, -.20, -.03], [25.6, .1, 13.2, 5, -.02, -.22, .03], [26.6, -.1, 13.2, 11.4, 0, -.24, .02], [27.4, 0, 13.3, 12.4, 0, -.20, 0], [28.5, .2, 13.4, 10.4, .02, -.16, -.03],
  /* het licht in de lucht: hij deinst terug */ [29.6, -.4, 13.7, 1.5, .05, -.20, .06], [30.8, -1.0, 13.9, -7.6, .03, -.24, .10], [33.2, -1.25, 14.5, -8.4, .02, -.25, .12], [S_.opzij, -1.35, 14.5, -8.4, .02, -.24, .13], /* en hij trekt zich opzij */ [S_.opzij + .30, 1.45, 12.6, -7.6, -.10, -.10, -.34], [S_.opzij + .75, 1.7, 12.3, -7.8, -.08, -.10, -.28], [36.2, 1.4, 12.7, -8.2, -.04, -.14, -.16],
  /* het huis zakt weg onder zijn poten: hij klautert erlangs, de straat weer in */ [37.35, 1.1, 12.8, -8.4, -.02, -.16, -.10], [38.4, .7, 13.1, -10.6, .03, -.2, .02], [S_.raak, .15, 13.2, -13.4, .02, -.22, .03], [S_.raak + .14, .05, 12.6, -12.1, .0, -.36, .02], [S_.raak + .5, .1, 12.5, -12.0, .02, -.30, -.04], [S_.hangt - .01, .1, 12.3, -12.1, .02, -.26, -.05]];
// waar een poot graag staat, gezien vanaf zijn borst: [z, y]. Poot 0 tot 3 op +x, van voor naar achter, 4 tot 7 op -x
const THUISP = [[10.6, 8.0], [15.2, 3.2], [-13.6, 7.6], [-16.4, 13.6], [11.4, 10.4], [15.0, 5.4], [-14.6, 3.0], [-16.0, 15.2]], DREMPEL = [3.4, 3.7, 3.6, 3.3, 3.5, 3.6, 5.6 /* deze trekt na */, 3.4], WIJS = KLEM.poten.map(([, w]) => v3(...w).normalize()), BUIG = KLEM.poten.map(([, , b]) => v3(...b).normalize());
// zo diep staat een punt in de muur
const DIEP = .16, MUUR = 4.5 + DIEP;
// hij blijft hangen, laat een voor een los, en valt. DOOD = zijn stand op de grond, dwars in de straat tegen het puin: [lijf], en per poot waar de punt ligt
const LOS = [S_.hangt + 1.02, S_.hangt + .62, S_.hangt + .86, S_.hangt + .95, S_.hangt + .28, S_.hangt + .74, S_.hangt + .50, S_.hangt + 1.10], DOOD = { p: [-.35, 4.05, -6.2], yaw: -.34, helling: .10, rol: .42, voeten: [[4.35, 1.2, 8.6], [4.55, 7.6, 2.6], [4.55, 6.4, -14.5], [3.6, .1, -24.5], [-8.6, 0, 8.4], [-13.2, 0, 1.4], [-4.55, 4.6, -15.0], [-3.7, .1, -22.0]] };

export class ReuzenLoop {
  constructor(spin) { this.spin = spin; this.P = REUS.heup.map(() => 0); this.plan(); }
  lijf(t, uit) { const L = spoor(LIJF, t); uit.p.set(L[0], L[1], L[2]); uit.yaw = L[3]; uit.helling = L[4]; uit.rol = L[5]; return uit; }
  // mag daar een poot staan? Links is er een gat (het pleintje), en na de instorting is het huis weg
  goed(s, y, z, t) { if (s > 0) return true; if (z > 5.6 && z < 17.5) return false; if (t > S_.instort && z > -6.4 && z < 17.5) return false; if (t > S_.instort && z > -11.4 && z < 0) return y < 8.6; return true; }
  // de plek voor poot i als zijn lijf op L staat. n = een vast getal voor deze pas
  plek(i, L, t, n) {
    const s = i < 4 ? 1 : -1, [dz, dy] = THUISP[i]; let z = L.p.z + dz + (gok(n) - .5) * 2.2, y = klem(L.p.y - 13.2 + dy + (gok(n + .37) - .5) * 2.6, 0, 18.4); if (s < 0) { if (t > S_.instort && z > -11.4 && z < 17.5) { z = Math.min(z, -6.6 - gok(n + .7) * 1.4); y = Math.min(y, 5 + 3 * gok(n + .2)); } else if (z > 5.6 && z < 17.5) { if (z > 13.4 && L.p.z > 0) z = 17.7 + gok(n) * .8; else z = 5.2 - gok(n) * 1.3; } } y = Math.max(y, grond(0, z) + 1.4);
    /* nooit verder dan hij kan reiken */ const h = REUS.heup[i % 4]; _a.set(L.p.x + s * h[0], L.p.y + h[1], L.p.z + h[2]); const V = v3(s * MUUR, y, z), d = V.distanceTo(_a); if (d > 23) { const k = Math.sqrt(Math.max(0, 23 * 23 - (V.x - _a.x) ** 2)) / Math.hypot(V.y - _a.y, V.z - _a.z); V.y = _a.y + (V.y - _a.y) * k; V.z = _a.z + (V.z - _a.z) * k; } return { voet: V, wijs: WIJS[i], buig: BUIG[i] };
  }
  // de hele weg een keer lopen: per poot een lijst passen
  plan() {
    const L = { p: v3() }, N = { p: v3() }, st = this.st = Array.from({ length: 8 }, () => []); this.passen = []; let n = 1; const dt = 1 / 60; for (const [van, tot] of [[S_.in_, S_.hangt]]) {
      this.lijf(van, L); const nu = Array.from({ length: 8 }, (_, i) => { const e = { t0: van - 1, t1: van - .5, van: null, naar: this.plek(i, L, van, n++) }; st[i].push(e); return e; }); let laatst = van, rust = van; for (let t = van; t < tot; t += dt) {
        this.lijf(t, L); const inLucht = nu.filter(e => e.t1 > t).length; if (inLucht >= 4 || t - laatst < .045) continue; let best = -1, erg = 1; for (let i = 0; i < 8; i++) { const e = nu[i]; if (e.t1 > t - .10) continue; const j = i % 4, k = i < 4 ? 0 : 4; if (j > 0 && nu[k + j - 1].t1 > t || j < 3 && nu[k + j + 1].t1 > t) continue; const s = i < 4 ? 1 : -1, [dz, dy] = THUISP[i], V = e.naar.voet, h = REUS.heup[j]; let q = Math.hypot(V.z - L.p.z - dz, .7 * (V.y - (L.p.y - 13.2 + dy))) / DREMPEL[i]; if (s < 0 && V.z > 5 && V.z < 5.6 || s < 0 && V.z > 17.4 && V.z < 18.6) q *= .62; _a.set(L.p.x + s * h[0], L.p.y + h[1], L.p.z + h[2]); if (_a.distanceTo(V) > 23.6) q += 2; if (!this.goed(s, V.y, V.z, t)) q += 3; if (t > S_.opzij && t < S_.opzij + .12 && s < 0 && j !== 2) q += 2; if (q > erg) { erg = q; best = i; } }
        /* staat hij stil, dan verzet hij toch steeds een poot: hij is onrustig */ let klein = false; if (best < 0 && t - rust > .62 + .5 * gok(n)) { const i = Math.floor(gok(n * 1.7) * 8) % 8; if (nu[i].t1 < t - .4 && !(nu[i % 4 ? i - 1 : i].t1 > t) && !(nu[i % 4 < 3 ? i + 1 : i].t1 > t)) { best = i; klein = true; } }
        if (best < 0) continue; const e = nu[best], d0 = klem(.30 + .012 * erg * 3, .28, .40) * (best === 6 ? 1.25 : 1); this.lijf(Math.min(tot, t + d0 + (klein ? 0 : .24)), N); const naar = this.plek(best, N, t + d0, n++), ver = naar.voet.distanceTo(e.naar.voet), d = klein ? .34 : klem(.20 + ver * .022, .26, .46) * (best === 6 ? 1.25 : 1); if (klein) { naar.voet.lerp(e.naar.voet, .55); naar.voet.x = e.naar.voet.x; if (!this.goed(best < 4 ? 1 : -1, naar.voet.y, naar.voet.z, t)) continue; } const q = { t0: t, t1: t + d, van: e.naar, naar, sleept: best === 6 }; nu[best] = q; st[best].push(q); this.passen.push({ t: q.t1, p: naar.voet.clone(), i: best, k: klein ? .4 : klem(.5 + ver * .05, .5, 1) }); laatst = rust = t;
      } } this.passen.sort((a, b) => a.t - b.t);
  }
  // waar poot i is op tijd t: hij staat, of hij is onderweg
  poot(i, t, uit) {
    const L = this.st[i]; let k = L.length - 1; while (k > 0 && L[k].t0 > t) k--; const e = L[k]; uit.los = e.t1 > t; if (!uit.los || !e.van) { uit.voet.copy(e.naar.voet); uit.wijs.copy(e.naar.wijs); uit.buig.copy(e.naar.buig); return uit; }
    const s = i < 4 ? 1 : -1, u = klem((t - e.t0) / (e.t1 - e.t0), 0, 1), w = mix(glad(0, 1, u), u * u * (2 - u), .35), ver = e.van.voet.distanceTo(e.naar.voet), h = (e.sleept ? .55 : 1) * klem(.7 + ver * .16, .7, 2.6), b = Math.sin(Math.PI * Math.pow(u, .85)); uit.voet.lerpVectors(e.van.voet, e.naar.voet, w); uit.voet.x -= s * h * b; uit.voet.y += h * .45 * b; uit.wijs.copy(e.naar.wijs); /* de speer sleept na en slaat dan de muur in */ uit.wijs.z -= .35 * b * Math.sign(e.naar.voet.z - e.van.voet.z); uit.wijs.normalize(); uit.buig.copy(e.naar.buig); return uit;
  }
  // de knie mag niet door een gevel: draai hem om de lijn van heup naar enkel, net ver genoeg
  knie(q, i, stand, N, grens = 3.55) {
    const { H, K, E } = q; if (Math.abs(K.x) <= grens || K.y > 21) return; const as = _a.subVectors(E, H), l = as.length(); as.divideScalar(l); const x = klem(_b.subVectors(K, H).dot(as), 0, l); _c.copy(H).addScaledVector(as, x); const op = _u.subVectors(K, _c), y = op.length(); if (y < .2) return; op.divideScalar(y); _w.crossVectors(as, op); const s = Math.sign(K.x), doel = (s * grens - _c.x) / y, A = op.x, B = _w.x, R = Math.hypot(A, B); if (R < 1e-4) return; const f = Math.atan2(B, A), a = Math.acos(klem(doel / R, -1, 1)), kies = [f + a, f - a].map(h => Math.atan2(Math.sin(h), Math.cos(h))).sort((p, r) => Math.abs(p) - Math.abs(r))[0]; stand.buig.copy(op).multiplyScalar(Math.cos(kies)).addScaledVector(_w, Math.sin(kies)); this.spin.zetPoot(q, stand, N);
  }
  // zijn lijf veert na elke pas
  veer(t) { let y = 0, x = 0, h = 0; for (const p of this.passen) { const u = t - p.t; if (u < 0 || u > 1.1) continue; const a = Math.exp(-5.2 * u) * p.k; y -= .13 * a * Math.sin(u * 12); x += .09 * a * Math.sin(u * 10) * (p.i < 4 ? 1 : -1); h += .012 * a * Math.sin(u * 11) * (p.i % 4 < 2 ? 1 : -1); } return [x, y, h]; }

  // ---------------- elk beeld ----------------
  zet(t) {
    const sp = this.spin, L = this.L ??= { p: v3() }, V = this.V ??= Array.from({ length: 8 }, () => ({ voet: v3(), wijs: v3(), buig: v3(), los: false })); if (t >= S_.hangt) return this.val(t); this.lijf(t, L); const dak = t < S_.in_;
    if (dak) this.dak(t, V); else { for (let i = 0; i < 8; i++) this.poot(i, t, V[i]); const [x, y, h] = this.veer(t); L.p.x += x + .10 * Math.sin(t * 2.1); L.p.y += y + .08 * Math.sin(t * 2.7 + 1); L.helling += h + .012 * Math.sin(t * 1.9); L.rol += .02 * Math.sin(t * 1.7 + 2); }
    /* zijn kop zoekt, en schudt alsof hij een stem hoort. Als het schip er is kijkt hij om, naar de lucht achter hem */ const ruk = Math.max(glad(23.0, 23.15, t) * (1 - glad(23.6, 23.8, t)), glad(26.3, 26.45, t) * (1 - glad(27.1, 27.3, t)), glad(29.9, 30.05, t) * (1 - glad(30.8, 31.0, t)), glad(33.0, 33.15, t) * (1 - glad(33.7, 33.9, t))), bang = glad(28.9, 30.2, t), k = [.36 - .30 * bang + .07 * Math.sin(t * 2.3) + .05 * ruk * Math.sin(t * 23), .16 * Math.sin(t * 1.1) + .30 * ruk * Math.sin(t * 19), .10 * Math.sin(t * .9 + 1) + .22 * ruk * Math.sin(t * 16 + 1)], bek = .30 + .16 * Math.sin(t * 3.1) + .35 * ruk + .3 * glad(S_.raak, S_.raak + .1, t);
    sp.zet({ p: L.p, yaw: L.yaw, helling: L.helling, rol: L.rol, kop: k, achter: [-.10 + .05 * Math.sin(t * 2.2 + .6), -.5 * L.yaw + .05 * Math.sin(t * 1.3), .04 * Math.sin(t * 1.8)], kaak: [klem(bek + .12 * Math.sin(t * 5.3), 0, 1), klem(bek - .12 * Math.sin(t * 4.7 + 1), 0, 1)], tol: t * .7, voeten: V }); const N = _N.set(0, 1, 0).applyQuaternion(sp.lijf.quaternion); if (!dak) sp.poten.forEach((q, i) => this.knie(q, i, V[i], N)); sp.w.updateMatrixWorld(true); return this;
  }
  // aan het eind van de straat, achter de huizen: eerst voelt een poot over het dak links, dan slaat een tweede over de straat heen de gevel rechts in. De andere poten zie je niet
  dak(t, V) {
    const L = this.L; for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, [dz] = THUISP[i]; V[i].voet.set(L.p.x + s * 4.2, Math.max(1, L.p.y - 9), L.p.z + dz * .8 - 4); V[i].wijs.set(-s * .2, 1, 0); V[i].buig.set(-s * .3, 1, 0); }
    const A = spoor([[18.6, -7.6, 24.8, -33, 0], [19.05, -5.0, 27.0, -30.5, 0], [19.40, -1.6, 21.5, -29.5, 0], [19.62, -.6, 18.8, -29.2, 0], [19.82, -2.2, 17.4, -29.6, 0], [20.02, -3.4, 19.2, -28.8, 0], [20.16, -4.5, 15.6, -28.0, 0], [20.22, -4.62, 14.6, -28.0, 0], [21, -4.62, 14.6, -28.0, 0]], t); V[1].voet.set(A[0], A[1], A[2]); V[1].wijs.set(-.35, 1, -.25); V[1].buig.set(-.1, 1, .2);
    const B = spoor([[18.6, -6, 17, -39], [20.05, -5, 21, -38], [20.38, 0, 25.5, -34], [20.66, 4.2, 18.4, -31.5], [20.74, 4.62, 16.4, -31], [21, 4.62, 16.4, -31]], t); V[0].voet.set(B[0], B[1], B[2]); V[0].wijs.set(-.55, 1, -.2); V[0].buig.set(0, 1, .15);
  }
  // hij hangt nog even. Dan laten zijn poten een voor een los, en hij valt dwars in de straat
  val(t) {
    const sp = this.spin, L = this.L ??= { p: v3() }, V = this.V ??= Array.from({ length: 8 }, () => ({ voet: v3(), wijs: v3(), buig: v3(), los: false })), D = DOOD; this.lijf(S_.hangt - .01, L); const x0 = L.p.x, y0 = L.p.y, z0 = L.p.z, zak = glad(S_.hangt + .2, S_.valt, t) * 1.5, v = Math.max(0, t - S_.valt), dal = S_.ligt - S_.valt, n = Math.max(0, t - S_.ligt), k = klem(v / dal, 0, 1), g = (y0 - 1.5 - D.p[1]) / (dal * dal), tik = Math.exp(-6 * n) * Math.sin(n * 15) * (n > 0 ? 1 : 0), e = glad(0, 1, k);
    L.p.set(mix(x0 - .5 * zak, D.p[0], e), v < dal ? y0 - zak - g * v * v : D.p[1] + .30 * tik, mix(z0, D.p[2], k ** 1.3)); L.yaw = mix(.02, D.yaw, e); L.helling = mix(-.26 + .10 * zak, D.helling, e) + .04 * tik; L.rol = mix(-.05 + .16 * zak, D.rol, e) + .05 * tik;
    for (let i = 0; i < 8; i++) {
      const q = V[i], s = i < 4 ? 1 : -1, h = REUS.heup[i % 4]; this.poot(i, S_.hangt - .01, q); const f = D.voeten[i], yF = f[1] || grond(f[0], f[2]) + puinY(f[0], f[2]) + .1, los = t - LOS[i]; if (los <= 0) continue; /* slap: hij hangt onder zijn heup en slingert na, tot hij de straat raakt */ const u = glad(0, .62, los), zw = Math.exp(-1.6 * los) * Math.sin(los * 5.2 + i), hx = L.p.x + s * h[0] * .9, hz = L.p.z + h[2] * 1.4; _a.set(hx + s * .6 + .9 * zw * s, Math.max(grond(0, hz) + .3 + (i * .37) % 1, L.p.y - 21.5), hz + 1.6 * zw + (i % 4 < 2 ? 1.2 : -1.2)); q.voet.lerp(_a, u); q.voet.lerp(_b.set(f[0], yF, f[2]), glad(S_.valt + dal * .45, S_.ligt + .10 + .05 * (i % 3), t)); q.wijs.lerp(_c.set(-s * .25, 1, i % 4 < 2 ? -.25 : .25), u).normalize(); q.buig.lerp(_c.set(s * .1, 1, i % 4 < 2 ? .35 : -.35), u).normalize();
    }
    const slap = glad(S_.hangt, S_.valt, t); sp.zet({ p: L.p, yaw: L.yaw, helling: L.helling, rol: L.rol, kop: [mix(.36, .30, slap) + .10 * tik, .30 * slap, -.22 * slap], achter: [mix(-.10, .02, e) - .05 * tik, .10 * e, .10 * e], kaak: [.55, .8], tol: S_.hangt * .7, voeten: V }); const N = _N.set(0, 1, 0).applyQuaternion(sp.lijf.quaternion); sp.poten.forEach((q, i) => { if (q.K.x > 3.7 || q.K.x < -3.7 && q.K.z < -6) this.knie(q, i, V[i], N, 3.7); }); sp.w.updateMatrixWorld(true); return this;
  }

  // ---------------- zijn licht: de klop wordt steeds sneller, tot het schot hem raakt ----------------
  licht(t) {
    if (!this.slagen) { this.slagen = []; for (let q = 18; q < 48;) { this.slagen.push(q); q += q < S_.raak ? mix(1.15, .46, glad(21, 34, q)) : 1.25; } } let i = 0; while (i < this.slagen.length - 1 && this.slagen[i + 1] <= t) i++; const nu = this.slagen[i], T_ = (this.slagen[i + 1] ?? nu + 1) - nu, n = t - S_.raak; let klop = klem((t - nu) / Math.max(.55, Math.min(.95, T_ * 1.1)), 0, .999), flik = gok(Math.floor(t * 13)) < .16 ? .35 + .4 * gok(Math.floor(t * 13) + .5) : .92 + .08 * Math.sin(t * 9), lek = .75 + .45 * gok(Math.floor(t * 21) + .3), ogen = 1, hart = 1.15;
    if (n >= 0) { /* alles springt aan, en valt dan uit */ const f = n < .16 ? 1 : 0, na = n < 1.15 ? (gok(Math.floor(n * 24)) < .55 - .45 * n ? .5 : .04) : 0; flik = f ? 1.2 : na; lek = f ? 3.4 : na * .8; ogen = f ? 3 : na * 1.2; hart = f ? 2.2 : mix(1.1, .55, glad(.2, 1.4, n)); if (n > .5 && n < .55) klop = 0; if (n > 1.2) { klop = 0; } } this.spin.licht({ klop, flik, lek, ogen, hart }); return this;
  }
  // zijn hart is eruit gerold: de kern en de scherven weg
  leeg() { this.spin.hart.scale.setScalar(.0001); this.spin.scherf.scale.setScalar(.0001); }
}
const _N = v3(); void Y; void TAU; void THUIS;
export { LIJF };
