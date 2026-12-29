// De bliksem van de held zoekt de grond, precies zoals een echte teslaspoel: de eigenaar stuurde daar een filmpje van. Hoort bij Woedebeeld (woedebeeld.js).
// Drie dingen na elkaar. zoek: dunne, vertakte takken die elke twintigste tel een heel andere vorm hebben. vast: een tak raakt de grond, dan is het in een enkel beeld een dikke felle straal die blijft staan (hij kruipt en trilt alleen), de andere takken zijn weg en de grond licht wit op. los: hij knapt, je ziet hem nog heel even dun. Daarna slaat hij meteen ergens anders in of begint hij weer te zoeken.
// Altijd rechte stukjes met scherpe knikken, nooit een vloeiende boog.
import { v3, klem, glad, TAU } from './rioolbak.js';
export const ZOEK = { zoek: [.10, .26], vast: [.28, .62], los: .07, rust: [.02, .16], /* zo vaak slaat hij na het knappen meteen weer in, zonder eerst te zoeken */ meteen: .42, vorm: .05, tril: .045, n: 32 };
const los = (a, b) => a + (b - a) * Math.random(), _a = v3(), _b = v3(), _c = v3(), BLAUW = [0, .40, 2.0], WIT = [.30, 1.15, 2.0];
// n stukken met knikken op elke maat: eerst een paar grote, dan steeds kleinere. Begin en eind staan vast op nul, ruw is de grootste uitslag
const knikken = (n, ruw, fijn = .56) => { const P = Array.from({ length: n + 1 }, () => v3()); for (let s = n, k = ruw; s > 1; s >>= 1, k *= fijn) { let kant = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i += s) { P[i + s / 2].addVectors(P[i], P[i + s]).multiplyScalar(.5).add(_a.set(los(-1, 1), los(-1, 1), los(-1, 1)).normalize().multiplyScalar(k * los(.45, 1) * kant)); kant = -kant; } } return P; };
// een lijn met knikken van a naar b
export const lijn = (a, b, n, ruw) => knikken(n, ruw * a.distanceTo(b)).map((p, i) => p.add(_b.lerpVectors(a, b, i / n)));
// een hele tak met zijtakken, lengte 1. Geeft [punten, dikte] per stuk
const tak = d => { const L = [], M = lijn(v3(), d.clone(), 16, .17); L.push([M, 1]); const n = 3 + Math.floor(3 * Math.random()); for (let j = 0; j < n; j++) { const i = 3 + Math.floor((j + Math.random()) / n * 11), r = v3().subVectors(M[i + 1], M[i]).normalize().add(_c.set(los(-1, 1), los(-1, 1), los(-1, 1)).multiplyScalar(1.1)).normalize().multiplyScalar(los(.22, .50) * (1.15 - .6 * i / 16)).add(M[i]), Z = lijn(M[i], r, 8, .20); L.push([Z, .6]); if (Math.random() < .6) { const k = 3 + Math.floor(3 * Math.random()), q = v3(los(-1, 1), los(-1, 1), los(-1, 1)).normalize().multiplyScalar(los(.08, .20)).add(Z[k]); L.push([lijn(Z[k], q, 4, .22), .4]); } } return L; };

export const Zoeker = {
  // een kant op, maar nooit recht naar de camera: anders hangt er een bliksem voor zijn gezicht
  kant(ruim = .75) { const p = this.S.p, c = Math.atan2(this.oogM.x - (p.x - this.af.x), this.oogM.z - (p.z - this.af.z)); if (this.dicht_()) ruim = Math.max(ruim, 1.75); return c + los(ruim, TAU - ruim); },
  // hangt de camera vlak voor zijn gezicht
  dicht_() { const p = this.S.p; return Math.hypot(this.oogM.x - p.x + this.af.x, this.oogM.z - p.z + this.af.z) < 1.9; },
  // loopt deze straal van A naar p dan voor zijn gezicht langs
  ervoor(A, p) { if (!this.dicht_()) return false; const x = this.oogM.x - A.x, z = this.oogM.z - A.z, a = p.x - A.x, b = p.z - A.z; return (x * a + z * b) / (Math.hypot(x, z) * Math.hypot(a, b) || 1) > .05; },
  // hij pakt de grond op deze plek en houdt hem even vast. van = waar hij uit hem komt, k = hoe groot, T = hoe lang
  pak(van, x, z, k = 1, T = los(...ZOEK.vast)) { const q = { eis: true, st: 'rust', t: 0, T: 0 }; (this.zk ??= []).push(q); this.pakt(q, van, x, z, k, T); return q; },
  pakt(q, van, x, z, k, T) {
    const p = v3(x, this.hg(x, z) + .02, z), a = van(), l = a.distanceTo(p); Object.assign(q, { st: 'vast', t: 0, T, van, p, k, l0: l, vt: 9, kt: 0, V: knikken(ZOEK.n, l * .15), V2: knikken(ZOEK.n, l * .15), J: null, bocht: los(.55, .85), hoog: los(.16, .42), pluim: null }); const { bl } = this, W = this.wild;
    this.gloed(p.clone().setY(p.y + .12), .65 * k, .12, WIT, 1.5); if (W > .25 || q.eis) { this.schroei(x, z, .30 + .34 * k); if (bl) { bl.vonken(p, Math.round(15 * k), .8); bl.brokjes(p, Math.round(8 * k), 1.1 * k); bl.stof(p, 2, .6 * k, .25); } } else if (bl) bl.vonken(p, 5, .5);
  },
  zoekStap(dt) {
    const Z = this.zk ??= [], W = this.wild, K = this.kracht, wil = W > .04 ? 1 + Math.round(3.4 * W) : K > .5 ? 1 : 0, af = this.S.p; while (Z.filter(q => !q.eis).length < wil) Z.push({ st: 'rust', t: 0, T: los(0, .3), vt: 9 });
    for (let i = Z.length - 1; i >= 0; i--) {
      const q = Z[i]; q.t += dt; q.vt += dt; if (q.st === 'vast') { const l = q.van().distanceTo(q.p); if (l > q.l0 * 1.5 + .4) q.t = q.T; /* hij rent weg: dan knapt hij */ this.licht = Math.max(this.licht, (.45 + 1.0 * q.k) * los(.85, 1.1)); if ((q.kt -= dt) < 0) { /* over de grond kruipt het alle kanten op */ q.kt = los(.05, .12); const h = Math.random() * TAU, r = los(.3, .95) * (.35 + .75 * q.k); this.slag(q.p, v3(q.p.x + Math.sin(h) * r, 0, q.p.z + Math.cos(h) * r), { dik: .008 + .009 * q.k, ruw: .20, n: 8, T: los(.09, .2), grond: true, takken: 1 }); } } else if (q.st === 'zoek') this.licht = Math.max(this.licht, .25 + .5 * q.k);
      if (q.t < q.T) continue; if (q.st === 'vast') { q.st = 'los'; q.t = 0; q.T = ZOEK.los; continue; } if (q.eis || Z.filter(z => !z.eis).length > wil) { Z.splice(i, 1); continue; }
      const k = W > .04 ? .34 + .66 * W : .26; if (q.st === 'zoek' || q.st === 'los' && Math.random() < ZOEK.meteen) { const h = this.kant(.85), r = (.45 + 2.5 * k) * los(.65, 1.25), van = q.st === 'zoek' ? q.van : this.opHem(); this.pakt(q, van, af.x - this.af.x + Math.sin(h) * r, af.z - this.af.z + Math.cos(h) * r, k, los(...ZOEK.vast) * (W > .04 ? 1 : .6)); } else if (q.st === 'los') Object.assign(q, { st: 'rust', t: 0, T: los(...ZOEK.rust) * (W > .04 ? 1 : 3) }); else Object.assign(q, { st: 'zoek', t: 0, T: los(...ZOEK.zoek), van: this.opHem(), k, vt: 9 });
    }
  },
  // de losse takken van een boom tekenen vanaf plek A, l meter lang
  boom(B, A, l, dik, f) { const P = this.zp ??= Array.from({ length: ZOEK.n + 1 }, () => v3()); for (const [V, d] of B) { for (let i = 0; i < V.length; i++) { P[i].copy(V[i]).multiplyScalar(l).add(A); const g = this.hg(P[i].x, P[i].z) + .04; if (P[i].y < g) P[i].y = g; } this.lint(P.slice(0, V.length), s => dik * d * (1 - .75 * s), s => f * (.55 + .45 * d) * (1 - .45 * s), BLAUW); } },
  zoekTeken() {
    for (const q of this.zk ?? []) {
      if (q.st === 'rust') continue; const A = (q.A ??= v3()).copy(q.van()), ver = Math.max(1, this.oogM.distanceTo(A) / 7), k = q.k;
      if (q.st === 'zoek') { if (q.vt > ZOEK.vorm || !q.B) { q.vt = 0; q.B = []; const n = 1 + Math.round(1.6 * Math.random() + .6 * k), h0 = this.kant(.9); for (let j = 0; j < n; j++) { const h = j ? this.kant(.9) : h0, y = los(-.55, .95), w = Math.sqrt(1 - Math.min(.92, y * y)); q.B.push(...tak(v3(Math.sin(h) * w, y, Math.cos(h) * w).multiplyScalar(los(.6, 1.1)))); } q.fl = los(.8, 1.15); } this.boom(q.B, A, .35 + 2.3 * k, (.014 + .030 * k) * ver, 1.0 * q.fl); this.bol(A, .10 + .28 * k, .7, BLAUW); continue; }
      /* de straal die de grond vasthoudt: van hem af naar buiten, een knik, en dan omlaag */ if (q.vt > ZOEK.tril || !q.J) { q.vt = 0; q.J = knikken(ZOEK.n, q.l0 * .030, .82); q.fl = los(.82, 1.12); if (!q.pluim || Math.random() < .5) q.pluim = tak(v3(los(-1, 1), los(-.1, 1), los(-1, 1)).normalize()); }
      const P = this.zq ??= Array.from({ length: ZOEK.n + 1 }, () => v3()), p = q.p, M = (q.M ??= v3()).set(A.x + (p.x - A.x) * q.bocht, A.y + (p.y - A.y) * q.hoog, A.z + (p.z - A.z) * q.bocht), n = ZOEK.n; if (this.ervoor(A, p)) { q.t = q.T; continue; } const lo = q.st === 'los', u = lo ? 1 : .55 * glad(0, q.T, q.t), kn = .42, f = lo ? .40 * (1 - q.t / q.T) : 1.75 * q.fl * (q.t < .05 ? 1.35 : 1), dik = (lo ? .014 : .034 + .072 * k * (q.t < .05 ? 1.3 : 1)) * ver;
      for (let i = 0; i <= n; i++) { const s = i / n; if (s < kn) P[i].lerpVectors(A, M, s / kn); else P[i].lerpVectors(M, p, (s - kn) / (1 - kn)); P[i].add(_a.lerpVectors(q.V[i], q.V2[i], u)).add(q.J[i]); const g = this.hg(P[i].x, P[i].z) + .03; if (P[i].y < g) P[i].y = g; }
      this.lint(P, s => dik * (.70 + .30 * glad(0, .2, s)), () => f, BLAUW); if (lo) continue; this.boom(q.pluim, A, .16 + .55 * k, (.010 + .016 * k) * ver, .85 * q.fl);
      /* de grond licht op waar hij hem raakt */ this.plas(p, (.55 + 1.25 * k) * q.fl, .85, BLAUW); this.plas(p, (.20 + .42 * k) * q.fl, 1.5, WIT); this.bol(_c.copy(p).setY(p.y + .05), (.10 + .26 * k) * q.fl, 1.5, WIT); this.bol(A, (.10 + .20 * k) * q.fl, 1.0, BLAUW);
    }
  },
  // een ronde lichtvlek plat op de vloer
  plas(p, r, f, kl) { if (this.k >= this.N) return; const o = this.k++, { P, K, R } = this; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b], i) => { const j = o * 12 + i * 3, q = o * 8 + i * 2, x = p.x + a * r, z = p.z + b * r; P[j] = x; P[j + 1] = klem(this.hg(x, z), p.y - .25, p.y + .25) + .07; P[j + 2] = z; K[j] = kl[0] * f; K[j + 1] = kl[1] * f; K[j + 2] = kl[2] * f; R[q] = a; R[q + 1] = b; }); }
};
