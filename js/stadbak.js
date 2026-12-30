// Het gereedschap van de stad: een korf waar alle vaste vormen in gaan (verdeeld over vakken van 44 meter, zodat three.js weglaat wat je niet ziet), het licht dat vooraf wordt uitgerekend, en de ene stof waar bijna de hele stad van gemaakt is.
// Een hoekpunt kost 20 bytes: plek, kleur met hoeveel lucht hij ziet, en gebakken lamplicht met de soort stof. Er zijn geen normalen: de stof is vlak, die rekent hij per beeldpunt uit.
import * as T from 'three';
import { neem, vervul_ } from './stadgevel.js';
import { BAAN, BODEM, HUIZEN, KADE, KRATER, OVER, RUINE, SPOOR, gooi, hoog, kanaalY } from './stadkaart.js';
import { heel, knip, moe, nieuw } from './knip.js';
export const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, glad = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
// soorten stof: hoe een vlak eruitziet van dichtbij. bord en lichtbord halen hun kleur uit het vel met borden, water beweegt, doek wappert, raam is overdag donker en brandt 's avonds, tegel en kei zijn stoep en steeg, waaier is een ventilator die de stof zelf laat draaien
export const STOF = { glad: 0, stuc: 1, steen: 2, grond: 3, beton: 4, plaat: 5, hout: 6, teer: 7, bord: 8, lichtbord: 9, water: 10, doek: 11, raam: 12, tegel: 13, kei: 14, waaier: 15 };
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, kast = new Map(); export function kleur(k) { if (typeof k !== 'string') return k; let c = kast.get(k); if (!c) { const n = parseInt(k.slice(1), 16); c = [lin((n >> 16 & 255) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)]; kast.set(k, c); } return c; }
export const meng = (a, b, u) => { const p = kleur(a), q = kleur(b); return [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)]; }, maal = (a, f) => kleur(a).map(v => v * f);
// een plek met draaiing: eerst schuin (om z), dan voorover (om x), dan draaien (om y)
export function plaats(x, y, z, yaw = 0, pitch = 0, rol = 0, s = 1) { const [a, b] = [Math.cos(yaw), Math.sin(yaw)], [c, d] = [Math.cos(pitch), Math.sin(pitch)], [e, f] = [Math.cos(rol), Math.sin(rol)]; return [(a * e + b * d * f) * s, c * f * s, (-b * e + a * d * f) * s, (-a * f + b * d * e) * s, c * e * s, (b * f + a * d * e) * s, b * c * s, -d * s, a * c * s, x, y, z]; }
const keer = (M, N) => { const R = new Array(12); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = M[j] * N[i * 3] + M[3 + j] * N[i * 3 + 1] + M[6 + j] * N[i * 3 + 2] + (i === 3 ? M[9 + j] : 0); return R; };
const VAK = 44, HX = [-1, 1, 1, -1], HZ = [1, 1, -1, -1];

class Vak { constructor() { this.n = 0; this.p = new Float32Array(9000); this.k = new Uint8Array(12000); this.g = new Uint8Array(12000); }
  ruim() { if (this.n * 3 + 9 < this.p.length) return; const g = (o, S) => { const q = new S(o.length * 2); q.set(o); return q; }; this.p = g(this.p, Float32Array); this.k = g(this.k, Uint8Array); this.g = g(this.g, Uint8Array); } }

// wat voor iets een bord is, voor de regel dat er niets voor langs loopt (stadgevel.js). Vlekken en linten tellen niet mee
const bordsoort = n => /^(g_veeg|g_krab|druip|roet|barst|lint|gaas|streep|klauw|n_|sluis|cijfer)/.test(n) ? null : /^(g_|spuit|pijl)/.test(n) ? 'pijl' : /^(evac|vermist|werk|boks|sirene|papier)/.test(n) ? 'poster' : 'bord';
export class Korf {
  constructor(zaad = 5) { this.vak = new Map(); this.blokken = []; this.bezet = []; this.spul = []; this.wensen = []; this.M = plaats(0, 0, 0); this.laag = 'grof'; this.d = gooi(zaad); this.stof = 0; this.borden = null; this.ruis = .05; }
  // alles in f staat op de plek M (en die weer in de plek waar we al waren)
  op(M, f) { const oud = this.M; this.M = keer(oud, M); f(this); this.M = oud; return this; }
  /* dezelfde vier, maar dan voor een f die in hapjes gaat (knip.js) */ *op_(M, f) { const oud = this.M; this.M = keer(oud, M); yield* f(this); this.M = oud; } *fijn_(f) { const oud = this.laag; this.laag = 'fijn'; yield* f(this); this.laag = oud; } *plak_(f) { const oud = this.laag; this.laag = 'plak'; yield* f(this); this.laag = oud; } *met_(stof, f) { const oud = this.stof; this.stof = stof; yield* f(this); this.stof = oud; }
  // f gaat in de laag met kleine dingen, die van ver weg niet getekend wordt
  fijn(f) { if (this.laag === 'gat') { f(this); return this; } const oud = this.laag; this.laag = 'fijn'; f(this); this.laag = oud; return this; }
  // f komt in een eigen laag die in stipjes oplost waar hij tussen de camera en de held zit (GAT in stadstof): de brandtrappen. Ook de kleine dingen erin blijven dan in die laag
  gat(f) { const oud = this.laag; this.laag = 'gat'; f(this); this.laag = oud; return this; }
  // f krijgt geen schaduw: spijlen die dunner zijn dan een hokje van de schaduwkaart geven alleen strepen
  dun(f) { const oud = this.laag; this.laag = 'dun'; f(this); this.laag = oud; return this; }
  // f gaat in de laag die op een muur of op de grond geplakt zit: graffiti, posters, krassen, vlekken
  plak(f) { const oud = this.laag; this.laag = 'plak'; f(this); this.laag = oud; return this; }
  // een los ding dat later kan wegschuiven (stadlos.js): alles wat f tekent komt achter elkaar in een eigen laag, en o onthoudt waar
  ding(o, f) { const [x, , z] = this.punt([0, 0, 0]), oud = this.laag, id = this.thuis = Math.floor((x + 1100) / VAK) * 1000 + Math.floor((z + 1100) / VAK) + .125; let v = this.vak.get(id); if (!v) this.vak.set(id, v = new Vak()); this.laag = 'los'; o.vak = v; o.van = v.n; f(this); o.tot = v.n; this.laag = oud; return this; }
  // wat f tekent houdt hem ook tegen: elke doos en kist geeft zijn acht hoeken door, en botsing() maakt er vormen van. Alleen voor dingen waarvan de plek pas bij het tekenen vaststaat, de rest hoort in BOTS
  hard(f) { const oud = this.isHard; this.isHard = true; f(this); this.isHard = oud; return this; }
  /* net zo, maar dan een vorm met hoekpunten naar keuze (bol) */ vorm(P) { this.blokken.push(P.map(p => this.punt(p))); }
  hoeken(x0, y0, z0, x1, y1, z1) { this.blokken.push([x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => this.punt([x, y, z]))))); }
  botsing(...a) { return heel(this.botsing_(...a)); }
  *botsing_(R, lijf, w) { const M = R.CoefficientCombineRule; for (const P of this.blokken) { if (moe()) yield; const vorm = R.ColliderDesc.convexHull(new Float32Array(P.flat())); if (vorm) w.createCollider(vorm.setFriction(.9).setFrictionCombineRule(M.Min).setRestitution(0).setRestitutionCombineRule(M.Max), lijf); } }
  // deze rechthoek op een gevel moet vrij blijven (wat = deur, raam, luik, bord, poster, pijl, neon, of balkon en luifel)
  neem(wat, x0, y0, x1, y1, z = 0) { return neem(this, this.bezet, wat, x0, y0, x1, y1, z); }
  // hier zit iets dat ergens voor langs zou kunnen lopen (een pijp, een kast, een brandtrap, een lantaarn)
  voor(wat, x0, y0, x1, y1, z = 0) { return neem(this, this.spul, wat, x0, y0, x1, y1, z); }
  // een bord dat ook zelf voor iets kan hangen: dit is de hele plaat, f tekent hem
  plaat(wat, x0, y0, x1, y1, f) { const n = this.bezet.length; this.neem('bord', x0, y0, x1, y1); f?.(this); this.voor(wat, x0, y0, x1, y1).eigen = this.bezet.slice(n); }
  // iets dat er alleen komt als de plek vrij is. r = [links, onder, rechts, boven], teken(du, dv) tekent het du meter opzij en dv hoger, L = welke du (of [du, dv]) hij mag proberen, de beste eerst. Met stuk is het een lange leiding: teken(van, tot) per vrij stuk
  wens(wat, r, teken, L = [0], rang = 1, stuk = 0) { this.wensen.push({ wat, r, teken, L, rang, stuk, M: this.M, laag: this.laag }); }
  met(stof, f) { const oud = this.stof; this.stof = stof; f(this); this.stof = oud; return this; }
  punt(p) { const M = this.M, [x, y, z] = p; return [M[0] * x + M[3] * y + M[6] * z + M[9], M[1] * x + M[4] * y + M[7] * z + M[10], M[2] * x + M[5] * y + M[8] * z + M[11]]; }
  drie(a, b, c, kl, o) { this.vlak([a, b, c], kl, o); }
  vier(a, b, c, d, kl, o) { this.vlak([a, b, c, d], kl, o); }
  // een plat vlak met 3 of meer hoeken, linksom gezien van buiten. o: stof, gloed (0 tot 4: geeft zelf licht), kan (0 = vast, 1 = een lamp die hapert, 2 = vuur, 3 = aan en uit) met fase (0 tot 1: ieder zijn eigen ritme), avond (kleur die pas 's avonds gaat branden, bij stof raam), ruis, uv (voor borden), kls (een kleur per hoek)
  vlak(P, kl, o = {}) {
    const W = P.map(p => this.punt(p)), x = W[0][0], z = W[0][2], id = this.laag === 'los' ? this.thuis : Math.floor((x + 1100) / VAK) * 1000 + Math.floor((z + 1100) / VAK) + (this.laag === 'fijn' ? .5 : this.laag === 'plak' ? .25 : this.laag === 'dun' ? .75 : this.laag === 'gat' ? .625 : 0); let v = this.vak.get(id); if (!v) this.vak.set(id, v = new Vak()); const stof = o.stof ?? this.stof, f = o.uv ? 1 : 1 + (this.d.rnd() * 2 - 1) * (o.ruis ?? this.ruis), g = o.gloed ? 16 + (o.kan || 0) * 60 + Math.max(1, Math.min(59, Math.round(o.gloed / 4 * 59))) : stof;
    const zet = i => { const n = v.n++, q = W[i]; v.p[n * 3] = q[0]; v.p[n * 3 + 1] = q[1]; v.p[n * 3 + 2] = q[2]; if (o.uv) { v.k[n * 4] = Math.min(255, Math.round(o.uv[i][0] * 256)); v.k[n * 4 + 1] = Math.min(255, Math.round(o.uv[i][1] * 256)); v.k[n * 4 + 2] = Math.round(Math.sqrt(klem(o.licht ?? 1, 0, 1)) * 255); } else { const c = kleur(o.kls ? o.kls[i] : kl); for (let j = 0; j < 3; j++) v.k[n * 4 + j] = Math.round(Math.sqrt(klem(c[j] * f)) * 255); } v.k[n * 4 + 3] = o.gloed ? Math.round(klem(o.fase ?? .5) * 255) : 255; if (o.avond) for (let j = 0; j < 3; j++) v.g[n * 4 + j] = Math.round(255 * Math.sqrt(klem(o.avond[j]))); v.g[n * 4 + 3] = g; };
    for (let i = 1; i < P.length - 1; i++) { v.ruim(); zet(0); zet(i); zet(i + 1); }
  }
  // STOF.doek waait: stadstof schuift elk hoekpunt in de wind heen en weer en duwt het opzij als de held ertegenaan komt. Dat klopt voor een losse lap (vlak, vier, drie: was, vlaggen, luifels), maar een kussen, een zandzak of een deken ging er rond van zweven, los van waar hij op ligt. Alles met een dikte (doos, kist, staaf, cil, bol) ligt dus stil
  stevig(o) { return (o.stof ?? this.stof) === STOF.doek ? { ...o, stof: STOF.glad } : o; }
  // een blok van hoek tot hoek. niet = de kanten die je overslaat: l r o b(oven) v(oor, +z) a(chter)
  doos(x0, y0, z0, x1, y1, z1, kl, o = {}) { o = this.stevig(o); if (this.isHard) this.hoeken(x0, y0, z0, x1, y1, z1); const n = o.niet || '', top = o.top || kl; if (!n.includes('v')) this.vier([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], kl, o); if (!n.includes('a')) this.vier([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], kl, o); if (!n.includes('l')) this.vier([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], kl, o); if (!n.includes('r')) this.vier([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], kl, o); if (!n.includes('b')) this.vier([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top, o); if (!n.includes('o')) this.vier([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], kl, o); }
  // een blok om zijn midden, met een afgeschuinde bovenkant als t < 1
  kist(x, y, z, b, h, d, kl, o = {}) { o = this.stevig(o); const t = o.t ?? 1, u = o.u ?? t; if (t === 1 && u === 1) return this.doos(x - b / 2, y, z - d / 2, x + b / 2, y + h, z + d / 2, kl, o); if (this.isHard) this.hoeken(x - b / 2, y, z - d / 2, x + b / 2, y + h, z + d / 2); const A = HX.map((s, i) => [x + s * b / 2, y, z + HZ[i] * d / 2]), B = HX.map((s, i) => [x + s * b / 2 * t, y + h, z + HZ[i] * d / 2 * u]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.vier(A[i], A[j], B[j], B[i], kl, o); } this.vier(...B, o.top || kl, o); }
  // een staaf van a naar b met n kanten
  staaf(a, b, r, kl, n = 4, o = {}) { o = this.stevig(o); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, e = d.map(v => v / l), h = Math.abs(e[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]], m = Math.hypot(...u), U = u.map(v => v / m), V = [U[1] * e[2] - U[2] * e[1], U[2] * e[0] - U[0] * e[2], U[0] * e[1] - U[1] * e[0]], r2 = o.r2 ?? r, R = (p, q, i) => { const t = (i + .5) / n * TAU, c = Math.cos(t) * q, s = -Math.sin(t) * q; return [p[0] + U[0] * c + V[0] * s, p[1] + U[1] * c + V[1] * s, p[2] + U[2] * c + V[2] * s]; }; for (let i = 0; i < n; i++) this.vier(R(a, r, i), R(a, r, i + 1), R(b, r2, i + 1), R(b, r2, i), kl, o); if (o.dicht) { const A = [], B = []; for (let i = 0; i < n; i++) { A.push(R(a, r, n - i)); B.push(R(b, r2, i)); } this.vlak(A, kl, o); this.vlak(B, kl, o); } }
  // een staande cilinder of kegel, met deksel
  cil(x, y, z, r, h, kl, n = 10, o = {}) { o = this.stevig(o); const r2 = o.r2 ?? r, P = (q, t, i) => [x + Math.sin(i / n * TAU) * q, y + t, z + Math.cos(i / n * TAU) * q]; for (let i = 0; i < n; i++) this.vier(P(r, 0, i), P(r, 0, i + 1), P(r2, h, i + 1), P(r2, h, i), o.strepen ? o.strepen[i % o.strepen.length] : kl, o); if (r2 > .01 && !o.open) { const D = []; for (let i = 0; i < n; i++) D.push(P(r2, h, i)); this.vlak(D, o.top || kl, o); } }
  bol(x, y, z, r, kl, n = 6, o = {}) { o = this.stevig(o); const p = o.plat ?? 1, P = (i, j) => { const a = i / n * TAU, b = -Math.PI / 2 + j / (n >> 1) * Math.PI; return [x + Math.sin(a) * Math.cos(b) * r, y + Math.sin(b) * r * p, z + Math.cos(a) * Math.cos(b) * r]; }; for (let j = 0; j < n >> 1; j++) for (let i = 0; i < n; i++) { const Q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; if (j === 0) Q.splice(1, 1); else if (j === (n >> 1) - 1) Q.splice(2, 1); this.vlak(Q, kl, o); } }
  // een draad die doorhangt. Geeft de punten terug
  lijn(a, b, zak, kl = '#241d1b', r = .018, n = 10) { const L = []; for (let i = 0; i <= n; i++) { const t = i / n; L.push([mix(a[0], b[0], t), mix(a[1], b[1], t) - zak * 4 * t * (1 - t), mix(a[2], b[2], t)]); if (i) this.staaf(L[i - 1], L[i], r, kl, 3); } return L; }
  // golfplaat tussen vier hoeken, de ribbels lopen van onder (ab) naar boven (dc)
  golf(a, b, c, d, kl, n = 12, diep = .05, o = {}) { const U = b.map((v, i) => v - a[i]), V = d.map((v, i) => v - a[i]), N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], m = Math.hypot(...N) || 1, L = (p, q, i) => p.map((v, j) => mix(v, q[j], i / n) + (i % 2 ? N[j] / m * diep : 0)), per = Array.isArray(kl) && typeof kl[0] !== 'number' ? kl : [kl]; for (let i = 0; i < n; i++) this.vier(L(a, b, i), L(a, b, i + 1), L(d, c, i + 1), L(d, c, i), per[Math.floor(i / 4) % per.length], { stof: STOF.plaat, ruis: .07, ...o }); }
  // een geverfd bord op een vlak in het lokale xy, midden x, onderkant y, op diepte z
  bord(naam, x, y, z, b, h, o = {}) { const r = this.borden[naam]; if (!r) throw Error('geen bord ' + naam); const [u0, v0, u1, v1] = r, wat = bordsoort(naam); if (wat) this.neem(wat + ':' + naam, x - b / 2, y, x + b / 2, y + h, z); this.vlak([[x - b / 2, y, z], [x + b / 2, y, z], [x + b / 2, y + h, z], [x - b / 2, y + h, z]], '#ffffff', { stof: o.aan ? STOF.lichtbord : STOF.bord, ...o, gloed: 0, uv: [[u0, v1], [u1, v1], [u1, v0], [u0, v0]] }); }
  // een ventilator in het lokale xy. soort: 0 = stuk, 1 = traag, 2 = gewoon, 3 = snel, 4 = schokkerig
  waaier(x, y, z, r, soort = 2, fase = this.d.rnd()) { const b = (soort + .05 + fase * .85) / 8; this.vlak([[x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z]], '#fff', { stof: STOF.waaier, licht: b * b, uv: [[0, 1], [.996, 1], [.996, 0], [0, 0]] }); }
  // alles samen in een vorm, zonder gebakken licht: voor dingen die bewegen (de trein, drones) en voor de stad in de verte
  los(...a) { return heel(this.los_(...a)); }
  *los_() { if (this.wensen.length) yield* vervul_(this); let n = 0; for (const v of this.vak.values()) { if (moe()) yield; n += v.n; } const P = new Float32Array(n * 3), K = new Uint8Array(n * 4), G = new Uint8Array(n * 4); if (moe()) yield; let o = 0; for (const v of this.vak.values()) { if (moe()) yield; P.set(v.p.subarray(0, v.n * 3), o * 3); K.set(v.k.subarray(0, v.n * 4), o * 4); G.set(v.g.subarray(0, v.n * 4), o * 4); o += v.n; } if (moe()) yield; for (let i = 0; i < n; i += 3) { if (moe()) yield; if (G[i * 4 + 3] >= 16) continue; const a = i * 3, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], ny = (uz * vx - ux * vz) / (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) || 1); for (let j = 0; j < 3; j++) { if (!(j & 63) && moe()) yield; K[(i + j) * 4 + 3] = ny < -.5 ? 90 : ny > .5 ? 235 : 185; } } if (moe()) yield; const e = new T.BufferGeometry(); e.setAttribute('position', new T.BufferAttribute(P, 3)); e.setAttribute('kl', new T.BufferAttribute(K, 4, true)); if (moe()) yield; e.setAttribute('gd', new T.BufferAttribute(G, 4, true)); e.computeBoundingSphere(); this.vak = null; return e; }
  // reken het licht uit en maak er tekenopdrachten van. lampen = [{ x, y, z, k: [r, g, b], r: bereik }]
  klaar(...a) { return heel(this.klaar_(...a)); }
  *klaar_(lampen, stof, plakstof, groep, gatstof = stof) {
    if (this.wensen.length) yield* vervul_(this);
    const dak = yield* nieuw(Dak), rooster = new Map(), sl = (x, z) => Math.floor((x + 1000) / 8) * 1000 + Math.floor((z + 1000) / 8); if (moe()) yield; for (const l of lampen) { if (moe()) yield; if (!l.kan) for (let a = Math.floor((l.x - l.r + 1000) / 8); a <= Math.floor((l.x + l.r + 1000) / 8); a++) { if (moe()) yield; for (let b = Math.floor((l.z - l.r + 1000) / 8); b <= Math.floor((l.z + l.r + 1000) / 8); b++) { const k = a * 1000 + b; rooster.has(k) ? rooster.get(k).push(l) : rooster.set(k, [l]); } } }
    if (moe()) yield; let som = 0; this.lods = []; this.meshes = []; this.losse = []; for (const [id, v] of this.vak) { if (moe()) yield;
      const { p, k, g, n } = v; som += n / 3; for (let i = 0; i < n; i += 3) { if (moe()) yield; const s = g[i * 4 + 3]; if (s >= 16) continue; const a = i * 3, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m; const doek = s === STOF.doek;
        for (let j = 0; j < 3; j++) { const b = a + j * 3, x = p[b], y = p[b + 1], z = p[b + 2], q = (i + j) * 4; k[q + 3] = Math.round(255 * (doek ? Math.max(dak.lucht(x, y, z, nx, ny, nz), dak.lucht(x, y, z, -nx, -ny, -nz)) : dak.lucht(x, y, z, nx, ny, nz))); if (s === STOF.raam) continue; let r0 = 0, g0 = 0, b0 = 0; const L = rooster.get(sl(x, z)); if (L) for (const l of L) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; const d = Math.sqrt(d2) || .01, c = (dx * nx + dy * ny + dz * nz) / d, h = doek ? .5 + .5 * Math.abs(c) : klem(c * .86 + .14), w = 1 - d2 / (l.r * l.r), e = h * w * w / (1 + d2 * .10) * (l.neer ? klem(dy / d * 1.3 + .25) : 1); r0 += l.k[0] * e; g0 += l.k[1] * e; b0 += l.k[2] * e; } g[q] = Math.round(255 * Math.sqrt(klem(r0 / 4))); g[q + 1] = Math.round(255 * Math.sqrt(klem(g0 / 4))); g[q + 2] = Math.round(255 * Math.sqrt(klem(b0 / 4))); }
      }
      const e = new T.BufferGeometry(), P = p.slice(0, n * 3); let mid = [0, 0, 0]; { const L = [1e9, 1e9, 1e9], H = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { if (!(i & 63) && moe()) yield; const j = i % 3; if (P[i] < L[j]) L[j] = P[i]; if (P[i] > H[j]) H[j] = P[i]; } mid = L.map((l, j) => (l + H[j]) / 2); for (let i = 0; i < n * 3; i++) { if (!(i & 63) && moe()) yield; P[i] -= mid[i % 3]; } } e.setAttribute('position', new T.BufferAttribute(P, 3)); e.setAttribute('kl', new T.BufferAttribute(k.slice(0, n * 4), 4, true)); e.setAttribute('gd', new T.BufferAttribute(g.slice(0, n * 4), 4, true)); e.computeBoundingSphere();
      const plak = id % 1 === .25, los = id % 1 === .125, q = new T.Mesh(e, plak ? plakstof : id % 1 === .625 ? gatstof : stof); q.userData.dun = id % 1 === .75; q.castShadow = !plak && !q.userData.dun; if (plak) q.renderOrder = 1; q.receiveShadow = true; q.matrixAutoUpdate = false; if (los) { /* losse dingen staan niet in de vaste schaduw, anders blijft die liggen als ze wegrollen */ v.mesh = q; v.mid = mid; e.boundingSphere.radius += 6; e.attributes.position.setUsage(T.DynamicDrawUsage); this.losse.push(q); } else { q.layers.enable(5); this.meshes.push(q); } if (id % 1) { const l = new T.LOD(); l.addLevel(q, 0); l.addLevel(new T.Object3D(), 600); /* verder dan je kunt kijken: was 84, en dan zag je gaas en borden in de verte opduiken als je erheen rende. Het kost bijna niets */ l.autoUpdate = false; l.position.set(...mid); l.updateMatrix(); l.matrixAutoUpdate = false; groep.add(l); this.lods.push(l); } else { q.position.set(...mid); q.updateMatrix(); groep.add(q); }
    }
    if (moe()) yield; this.som = som; this.vak = null; return this;
  }
}

// hoeveel lucht een plek ziet: een kaart met de hoogte van alles wat er staat (elke meter), en tien kanten op kijken hoe hoog de rand is
class Dak {
  constructor() { knip(this.bouw_Dak());
  }
  *bouw_Dak() {
    const N = this.N = 250; this.H = new Float32Array(N * N); this.kast = new Map(); for (let j = 0; j < N; j++) { if (moe()) yield; for (let i = 0; i < N; i++) { if (moe()) yield; const x = i - 125, z = j - 120; this.H[j * N + i] = z > KADE && z < OVER ? kanaalY(x, z) : hoog(x, z); } }
    if (moe()) yield; for (const h of HUIZEN) { if (moe()) yield; if (h.soort === 'x') continue; const X = h.q.map(p => p[0]), Z = h.q.map(p => p[1]); for (let x = Math.ceil(Math.min(...X)); x <= Math.max(...X); x++) { if (moe()) yield; for (let z = Math.ceil(Math.min(...Z)); z <= Math.max(...Z); z++) if (h.q.every((a, i) => { const b = h.q[(i + 1) % 4]; return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) <= 0; })) this.zet(x, z, h.y + h.h); } }
    if (moe()) yield; { const R = RUINE; for (let v = 0; v < R.lagen; v++) { if (moe()) yield; for (let x = Math.ceil(R.x); x < R.x + R.rest[v] * R.B; x++) { if (moe()) yield; for (let z = Math.ceil(R.z - R.D); z < R.z; z++) this.zet(x, z, R.y + (v + 1) * R.V); } } }
    if (moe()) yield; this.R = []; for (let i = 0; i < 10; i++) { if (!(i & 63) && moe()) yield; const a = i / 10 * TAU + .1; this.R.push([Math.sin(a), Math.cos(a)]); } this.D = [1, 2, 3.4, 5.2, 7.6, 11, 16, 24]; this.baan = new Set(); if (moe()) yield; for (const q of BAAN) { if (moe()) yield; if (Math.abs(q.x) < 122) for (let d = -4; d <= 4; d++) { if (moe()) yield; for (let e = -2; e <= 2; e++) this.baan.add(Math.round(q.x + e) * 1000 + Math.round(q.z + d)); } } }
  zet(x, z, y) { const i = x + 125, j = z + 120; if (i >= 0 && j >= 0 && i < this.N && j < this.N) this.H[j * this.N + i] = y; }
  bij(x, z) { const i = Math.round(x + 125), j = Math.round(z + 120); return i < 0 || j < 0 || i >= this.N || j >= this.N ? 0 : this.H[j * this.N + i]; }
  lucht(x, y, z, nx, ny, nz) {
    const op = ny > .5, neer = ny < -.5, h = op ? 8 : neer ? 9 : Math.floor((Math.atan2(nx, nz) / TAU + 1.0625) * 8) % 8, id = ((Math.round((x + 200) * 1.4) * 700 + Math.round((z + 200) * 1.4)) * 64 + Math.round((y + 12) * 1.25)) * 10 + h; let v = this.kast.get(id); if (v !== undefined) return v;
    const X = x + nx * .5, Z = z + nz * .5, Y = y + .15; let s = 0, w = 0; for (const [a, b] of this.R) { const c = op ? 1 : neer ? 1 : a * nx + b * nz; if (c < .05) continue; let t = 0; for (const d of this.D) { const q = (this.bij(X + a * d, Z + b * d) - Y) / d; if (q > t) t = q; } const cos2 = 1 / (1 + t * t); s += c * (op ? cos2 : (1 - t / Math.sqrt(1 + t * t))); w += c; } v = w ? s / w : 1; if (neer) v = .10 + .22 * v; else if (!op) v = .14 + .86 * v; else v = .10 + .90 * v;
    if (y < SPOOR.y - 1.2 && this.baan.has(Math.round(x) * 1000 + Math.round(z))) v *= .62; const g = Y - this.bij(X + nx * .4, Z + nz * .4); if (!op && g < 1.6) v *= .70 + .30 * klem(g / 1.6); if (Math.hypot(x - KRATER.x, z - KRATER.z) < KRATER.r && y < 3) v *= .8; if (y < BODEM + 3) v *= .9; v = klem(v, .05); this.kast.set(id, v); return v;
  }
}

// ---------------- de smog ----------------
// ZON = de kant waar de zon staat. Hij staat laag in het westen, zodat hij de hoofdstraat in schijnt
export const ZON = new T.Vector3(-Math.cos(.21) * Math.cos(.44), Math.sin(.44), -Math.sin(.21) * Math.cos(.44)), C = k => new T.Color(k);
export const LUCHT = { zonR: { value: ZON }, warm: { value: C('#ffc284') }, laag: { value: C('#d29468') }, roze: { value: C('#b27c69') }, hoogL: { value: C('#87604f') }, gloed: { value: C('#000000') }, dicht: { value: .0078 } };
export const SMOG = `uniform vec3 zonR, warm, laag, roze, hoogL, gloed; uniform float dicht;
vec3 smogKleur(vec3 d) { float s = dot(d, zonR), z = s * .5 + .5; vec3 c = mix(roze, laag, smoothstep(.15, .75, z)); c = mix(c, warm, pow(z, 5.) * .85); c = mix(c, hoogL, smoothstep(.06, .85, d.y) * (1. - .55 * pow(z, 4.))); return c * (.80 + .42 * pow(z, 3.)) + warm * vec3(1., .82, .58) * (pow(max(s, 0.), 26.) * .55 + pow(max(s, 0.), 420.) * 1.6) + gloed * pow(1. - clamp(d.y * 1.7 + .03, 0., 1.), 4.); }
float smogVeel(float d, float y0, float y1) { float h = clamp(1.18 - (y0 + y1) * .5 * .016, .55, 1.45), q = d * dicht * h; return 1. - exp(-q - q * q * .55); }`;

// een klein vel met ruis dat aan alle kanten doorloopt: r = vlekken, g = korrels, b = scheuren, a = strepen
let vel = null; export function* korrel_() { if (vel) return vel; const N = 256, { rnd } = gooi(77), D = new Uint8Array(N * N * 4), laag = n => { const G = Array.from({ length: n * n }, rnd); return (x, y) => { const u = x / N * n, v = y / N * n, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = t => t * t * (3 - 2 * t), P = (p, q) => G[(q % n) * n + p % n]; return mix(mix(P(i, j), P(i + 1, j), s(a)), mix(P(i, j + 1), P(i + 1, j + 1), s(a)), s(b)); }; }, F = [4, 8, 16, 32, 64].map(laag), S = [5, 10, 20, 40].map(laag), W = [6, 13, 29].map(laag), K = [32, 64, 128].map(laag); if (moe()) yield; for (let y = 0; y < N; y++) { if (moe()) yield; for (let x = 0; x < N; x++) { if (moe()) yield; let a = 0, b = 0, c = 0, d = 0, w = .5; for (const f of F) { a += f(x, y) * w; w *= .52; } w = .5; for (const f of S) { b += Math.abs(f(x, y) * 2 - 1) * w; w *= .5; } for (const f of W) c += f(x, (y >> 3) << 3) / 3; for (const f of K) d += f(x, y) / 3; const i = (y * N + x) * 4; D[i] = klem((a - .28) * 1.9) * 255; D[i + 1] = klem((d - .5) * 1.7 + .5) * 255; D[i + 2] = klem(1 - b * 5.5) * 255; D[i + 3] = klem((c - .25) * 2) * 255; } } if (moe()) yield; vel = new T.DataTexture(D, N, N); vel.wrapS = vel.wrapT = T.RepeatWrapping; vel.magFilter = T.LinearFilter; vel.minFilter = T.LinearMipmapLinearFilter; vel.generateMipmaps = true; vel.anisotropy = 4; vel.needsUpdate = true; return vel; }
export function korrel(...a) { return heel(korrel_(...a)); }

// de stof van de stad. Eigen licht: een zon met schaduw, de lucht (hoeveel een plek ervan ziet staat in het hoekpunt), de gebakken lampen, en het licht van de trein dat over de straat strijkt
export const RITME = `float ruisje(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
float ritme(float c, float f, float t) { if (c < .5) return 1.; if (c < 1.5) { float T = mix(4.2, 10.5, fract(f * 7.31)), q = fract(t / T + f * 5.7), u = floor(t * mix(9., 17., fract(f * 3.1)) + f * 50.), h = ruisje(u + f * 91.), a = mix(.34, .72, fract(f * 11.3)); return q < a ? (h > .07 ? 1. : .45) : q < a + .13 ? step(.5, h) * (.35 + .65 * h) : q < .90 ? .012 : step(.62, h); } if (c < 2.5) return .76 + .15 * sin(t * (8.5 + f * 5.) + f * 40.) + .09 * sin(t * 17.3 + f * 23.); return smoothstep(-.1, .12, sin(t * (2.2 + f * 1.6) + f * 6.283)); }`;
const pas = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); }, deel = x => x - Math.floor(x); export function ritme(c, f, t) { if (c < .5) return 1; if (c < 1.5) { const T = mix(4.2, 10.5, deel(f * 7.31)), q = deel(t / T + f * 5.7), h = deel(Math.sin((Math.floor(t * mix(9, 17, deel(f * 3.1)) + f * 50) + f * 91) * 12.9898) * 43758.5453), a = mix(.34, .72, deel(f * 11.3)); return q < a ? (h > .07 ? 1 : .45) : q < a + .13 ? (h > .5 ? .35 + .65 * h : 0) : q < .9 ? .012 : h > .62 ? 1 : 0; } if (c < 2.5) return .76 + .15 * Math.sin(t * (8.5 + f * 5) + f * 40) + .09 * Math.sin(t * 17.3 + f * 23); return pas(-.1, .12, Math.sin(t * (2.2 + f * 1.6) + f * 6.283)); }
export const LICHT = { avond: { value: 0 }, /* wie = het midden van de held in maten van de stad, gat = 1 als de brandtrap tussen de camera en hem mag oplossen (0 in een film) */ wie: { value: new T.Vector3(0, -999, 0) }, gat: { value: 0 },  zonK: { value: C('#ffad63').multiplyScalar(3.1) }, boven: { value: C('#dfb09c').multiplyScalar(1.02) }, onder: { value: C('#9a6c5e').multiplyScalar(.62) }, tegen: { value: C('#d08a80').multiplyScalar(.30) }, tijd: { value: 0 }, treinA: { value: new T.Vector3(0, 99, 0) }, treinB: { value: new T.Vector3(1, 99, 0) }, treinK: { value: 0 }, zoekP: { value: [0, 1, 2].map(i => new T.Vector3(i, 99, 0)) }, zoekD: { value: [0, 1, 2].map(() => new T.Vector3(0, -1, 0)) } };
export function stadstof({ grond, vel, plak = false, gat = false }) {
  return new T.ShaderMaterial({ lights: true, side: T.DoubleSide, defines: plak ? { PLAK: 1 } : gat ? { GAT: 1 } : {}, ...(plak ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } : {}), uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...LUCHT, ...LICHT, korrel: { value: korrel() }, grond: { value: grond }, vel: { value: vel } },
    vertexShader: `attribute vec4 kl, gd; uniform float tijd; uniform vec3 wie; varying vec3 vW; varying vec4 vK, vG; void main() {
#ifdef USE_INSTANCING
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
#else
  vec4 w = modelMatrix * vec4(position, 1.);
#endif
  /* het lint om de krater (kl.b is daar 254): opzij waar hij erdoorheen loopt */ if (abs(gd.a * 255. - 8.) < .5 && abs(kl.b * 255. - 254.) < .5) { vec2 e = w.xz - wie.xz; float l = length(e), h = w.y - wie.y; if (l < .95 && h > -1.1 && h < .9) { w.xz += e / max(l, .02) * (.95 - l) * .62; w.y -= (.95 - l) * .30; } }
  if (abs(gd.a * 255. - 11.) < .5) { float a = tijd * 1.9 + w.x * .9 + w.z * 1.1; w.xz += vec2(sin(a + w.y * 1.6) + .5 * sin(a * 2.3 + w.y * 3.1), cos(a * .83 + w.y * 1.3)) * .032; /* doek, lint en gras wijken voor de held (wie = zijn midden) */ vec2 e = w.xz - wie.xz; float l = length(e), h = w.y - wie.y; if (l < .70 && h > -1.2 && h < 1.05) w.xz += e / max(l, .02) * (.70 - l) * .74 * smoothstep(1.05, .75, h); }
  vW = w.xyz; vK = kl; vG = gd; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
#endif
uniform vec3 zonK, boven, onder, tegen, treinA, treinB, zoekP[3], zoekD[3]; uniform float treinK, tijd, avond; uniform sampler2D korrel, grond, vel; varying vec3 vW; varying vec4 vK, vG;
#ifdef GAT
uniform vec3 wie; uniform float gat;
#endif
${SMOG}
${RITME}
float gok(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
#ifdef GAT
  if (gat > .01) { vec3 a = vW - cameraPosition, h = wie + vec3(0., .25, 0.) - cameraPosition; float t = dot(a, h) / max(dot(h, h), .01), d = length(a - h * t), r = mix(.50, .95, clamp(t, 0., 1.)), k = t > 0. ? max(smoothstep(r * .55, r, d), smoothstep(.78, .92, t)) : 1.; k = min(k, smoothstep(.45, 1.3, length(a))); k = mix(1., k, gat); if (k < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) * .98 + .01) discard; }
#endif
  vec3 zicht = cameraPosition - vW, n = normalize(cross(dFdx(vW), dFdy(vW))); float ver = length(zicht); zicht /= ver; if (dot(n, zicht) < 0.) n = -n;
  float s = floor(vG.a * 255. + .5), glans = 0., dek = 1.; vec3 k = vK.rgb * vK.rgb, eigen = vec3(0.); float dichtbij = 1. - smoothstep(25., 70., ver);
  if (s > 15.5) { float e = s - 16., c = floor(e / 60. + .001); eigen = k * mod(e, 60.) / 59. * 4. * ritme(c, vK.a, tijd); k *= .25; }
  else {
    vec2 u = abs(n.y) > .6 ? vW.xz : vec2(abs(n.x) > abs(n.z) ? vW.z : vW.x, vW.y); if ((s > 2.5 && s < 3.5 || s > 12.5 && s < 14.5) && n.y > .8) n = normalize(mix(n, vec3(0., 1., 0.), .62)); vec4 r = texture2D(korrel, u * .031 + .17), g = texture2D(korrel, u * .37);
    if (s < .5) k *= .88 + .24 * r.r;
    else if (s < 1.5) { float t = texture2D(korrel, vec2(u.x * .11, u.y * .012)).r; k *= .74 + .40 * t + .10 * (g.g - .5); k = mix(k, k * vec3(.70, .58, .52), smoothstep(.66, .72, r.r) * .75); }
    else if (s < 2.5) { float h = .15, rij = floor(u.y / h), x = u.x / .36 + .5 * mod(rij, 2.), w = max(fwidth(u.x), fwidth(u.y)), fijn = 1. - smoothstep(.014, .06, w); vec2 q = vec2(fract(x) * .36, fract(u.y / h) * h); float v = min(min(q.x, .36 - q.x), min(q.y, h - q.y)), t = gok(vec2(floor(x), rij) + 3.); k *= mix(.95, (.78 + .40 * t) * mix(.60, 1., smoothstep(.003, .014, v)), fijn) * (.74 + .42 * r.r); k = mix(k, k * vec3(1.22, 1.12, 1.02), smoothstep(.60, .66, texture2D(korrel, u * .055 + .4).r) * .8); }
    else if (s < 3.5) { vec2 p = vec2((vW.x + 112.) / 224., (vW.z + 106.) / 224.); vec3 m = texture2D(grond, p).rgb; k = m * (.82 + .24 * g.g + .16 * (r.r - .5)); k *= 1. - .30 * smoothstep(.35, .8, texture2D(korrel, u * .09).b) * dichtbij; float plas = texture2D(korrel, vW.xz * .021 + .4).r * .45 + texture2D(korrel, vW.zx * .063 + .1).r * .55; glans = n.y > .985 ? smoothstep(.255, .225, plas + (g.r - .5) * .07) * .62 : 0.; k *= 1. - .40 * smoothstep(.33, .24, plas); }
    else if (s < 4.5) { k *= .80 + .30 * r.r + .14 * (g.g - .5); k *= 1. - .22 * smoothstep(.45, .9, texture2D(korrel, u * .12).b) * dichtbij; }
    else if (s < 5.5) { float t = texture2D(korrel, vec2(u.x * .23, u.y * .045)).r; k = mix(k, vec3(.20, .072, .030) * (.7 + g.g * .6), smoothstep(.56, .80, t) * .72); k *= .86 + .22 * r.r; }
    else if (s < 6.5) k *= .74 + .5 * texture2D(korrel, vec2(u.x * .05 + u.y * .9, u.y * .04 + u.x * .02)).g;
    else if (s < 7.5) { /* dakleer in banen, met een natte plek en een geplakte naad */ float t = texture2D(korrel, u * .055 + .6).r, w = max(fwidth(u.x), fwidth(u.y)), e = abs(fract(u.x * .52 + .012 * sin(u.y * 2.3)) - .5) * 2.; k *= .64 + .46 * r.r + .24 * (g.g - .5); k *= 1. - .30 * smoothstep(.955 - w, .985, e) * (1. - smoothstep(.03, .14, w)); k = mix(k, k * vec3(.50, .47, .46), smoothstep(.60, .66, t) * .7); k = mix(k, k * vec3(1.30, 1.22, 1.14), smoothstep(.36, .30, t) * .55); }
    else if (s < 9.5) { float l = vK.b * vK.b; vec4 b = texture2D(vel, vK.rg * 255. / 256.); k = b.rgb; dek = b.a; float vuil = (.80 + .28 * r.r) * l; k *= vuil; if (s > 8.5) { eigen = k * 1.55; k *= .4; } }
    else if (s < 10.5) { vec2 q = vW.xz * vec2(.05, .16) + vec2(-tijd * .035, 0.); float a = texture2D(korrel, q).r, b = texture2D(korrel, q * 2.3 + vec2(-tijd * .02, .3)).r; k *= .75 + .5 * a; n = normalize(vec3((a - .5) * .28, 1., (b - .5) * .28)); glans = .55; }
    else if (s < 11.5) k *= .82 + .30 * r.r;
    else if (s < 12.5) { eigen = vG.rgb * vG.rgb * avond * 1.75; vec2 q = u * vec2(1., 1.15); float baan = fract((q.x - q.y) * .21 + gok(floor(u * .3)) * .3); k += vec3(.030, .024, .020) * smoothstep(.42, .46, baan) * smoothstep(.70, .62, baan) * (1. - avond); }
    else if (s < 13.5) { vec2 p = vec2((vW.x + 112.) / 224., (vW.z + 106.) / 224.); k = texture2D(grond, p).rgb; const float M = .64; vec2 t = vW.xz / M; t.x += .5 * mod(floor(t.y), 2.); vec2 c = floor(t), f = fract(t) * M; float v = min(min(f.x, M - f.x), min(f.y, M - f.y)), h = gok(c + 7.), w = max(fwidth(vW.x), fwidth(vW.z)), fijn = 1. - smoothstep(.02, .11, w), nat = texture2D(korrel, vW.xz * .043 + .2).r; k *= mix(.93, (.80 + .32 * h) * mix(.38, 1., smoothstep(.005, .021, v + (g.g - .5) * .010)), fijn) * (.84 + .16 * g.g + .20 * (r.r - .5)); k = mix(k, vec3(.115, .125, .040) * (.5 + g.g), smoothstep(.030, .008, v) * smoothstep(.50, .64, nat) * fijn); if (h > .84) k *= 1. - .55 * smoothstep(.30, .62, texture2D(korrel, vW.xz * .19 + h * 5.).b) * fijn; n = normalize(n + vec3(gok(c + 1.3) - .5, 0., gok(c + 2.9) - .5) * .16 * fijn); }
    else if (s < 14.5) { vec2 p = vec2((vW.x + 112.) / 224., (vW.z + 106.) / 224.); k = texture2D(grond, p).rgb; const vec2 M = vec2(.30, .20); vec2 t = vW.xz / M; t.x += .5 * mod(floor(t.y), 2.); vec2 c = floor(t), f = fract(t) - .5; float h = gok(c + 3.), e = max(abs(f.x) * 1.0, abs(f.y)), w = max(fwidth(vW.x), fwidth(vW.z)), fijn = 1. - smoothstep(.010, .055, w); k *= mix(.86, (.74 + .44 * h) * mix(.36, 1., smoothstep(.49, .40, e)), fijn) * (.86 + .28 * r.r); n = normalize(n + vec3(f.x * f.x * f.x * 5. + (h - .5) * .16, 0., f.y * f.y * f.y * 5. + (gok(c + 9.) - .5) * .16) * fijn); }
    else { vec2 q = vK.rg - .5; float b = vK.b * 8., m = floor(b), f = fract(b), d = length(q) * 2., a = atan(q.y, q.x), sn = m < .5 ? 0. : m < 1.5 ? 1.1 + f : m < 2.5 ? 4.5 + f * 2. : m < 3.5 ? 13. + f * 3. : 0., rot = tijd * sn + f * 6.283; if (m > 3.5) { float j = tijd * .55 + f * 7.; rot = (floor(j) + smoothstep(0., .35, fract(j)) + .06 * sin(fract(j) * 26.) * (1. - fract(j))) * 1.9; } float w = fwidth(d) * 1.5, blad = smoothstep(.10, .45, cos((a + rot + d * .55) * 4.)) * smoothstep(.95, .90, d) * smoothstep(.16, .22, d), waas = smoothstep(9., 14., sn); blad = mix(blad, .42 * smoothstep(.95, .88, d), waas); vec3 huis = vec3(.36, .30, .245); k = d > .97 ? huis * .55 : mix(vec3(.018, .014, .013), huis * .72 * (1. - .35 * d), blad); if (d < .20) k = huis * .8; float rk = min(abs(fract(d * 5.) - .5) / 5., 1.); k = mix(k, huis * .62, smoothstep(.030 + w * .3, .012, rk) * step(.2, d) * step(d, .97) * .75 * (1. - smoothstep(.03, .12, w))); k *= .8 + .3 * r.r; }
  }
  if (s < 15.5 && !(s > 7.5 && s < 9.5)) k = mix(k, vec3(dot(k, vec3(.30, .59, .11))) * vec3(1.10, .985, .85), .20);
  vec3 vlak = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(vlak, zicht) < 0.) vlak = -vlak; float recht = dot(vlak, zonR), zon = max(dot(n, zonR), 0.) * smoothstep(.015, .11, recht); if (s > 10.5 && s < 11.5) zon = max(zon, .55 * max(-recht, 0.));
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  if (zon > 0.) { vec4 q = vec4(vW + vlak * (recht < 0. ? -.10 : .10 + .24 * clamp(1. - recht * 1.6, 0., 1.)), 1.); DirectionalLightShadow d = directionalLightShadows[0]; zon *= getShadow(directionalShadowMap[0], d.shadowMapSize, d.shadowIntensity, d.shadowBias, d.shadowRadius, directionalShadowMatrix[0] * q);
#if NUM_DIR_LIGHT_SHADOWS > 1
    if (ver < 40.) { q = vec4(vW + vlak * .03, 1.); d = directionalLightShadows[1]; zon *= getShadow(directionalShadowMap[1], d.shadowMapSize, d.shadowIntensity, d.shadowBias, d.shadowRadius, directionalShadowMatrix[1] * q); }
#endif
  }
#endif
  float ao = vK.a; if (s > 7.5 && s < 9.5) ao = max(ao, .3);
  vec3 licht = zonK * zon * .3183 * 1.9 + mix(onder, boven, n.y * .5 + .5) * (ao * .92 + .08) + tegen * max(dot(n, vec3(.86, .12, .50)), 0.) * ao + (s > 11.5 && s < 12.5 ? vec3(0.) : vG.rgb * vG.rgb * (4. + 3.2 * avond));
  if (avond > .02) for (int i = 0; i < 3; i++) { vec3 l = vW - zoekP[i]; float d = length(l); if (d < 60.) { l /= d; float c = dot(l, zoekD[i]); licht += vec3(1., .88, .66) * avond * 5. * smoothstep(.9885, .9925, c) * (.35 + .65 * smoothstep(1., .9925, c)) * max(-dot(n, l), 0.) * ao * smoothstep(60., 20., d); } }
  if (treinK > 0.) { vec3 a = treinB - treinA; float t = dot(vW - treinA, a) / dot(a, a), c = clamp(t, 0., 1.); vec3 l = treinA + a * c - vW; float d = length(l), z = (t - c) * length(a); licht += vec3(1.5, .92, .46) * treinK * max(dot(n, l / d) * .8 + .2, 0.) * exp(-d * .17 - z * z * .004) * (.62 + .38 * smoothstep(-.35, .35, sin(t * 125.))); }
  vec3 uit = k * licht + eigen; if (glans > 0.) { vec3 w = reflect(-zicht, n); float f = glans * (.10 + .90 * pow(1. - max(dot(n, zicht), 0.), 3.)); uit = mix(uit, smogKleur(w) * (.25 + .60 * ao), f); }
  float m = smogVeel(ver, vW.y, cameraPosition.y); uit = mix(uit, smogKleur(-zicht * vec3(1., .55, 1.)), s > 15.5 || (s > 8.5 && s < 9.5) ? m * .82 : m);
  #ifdef PLAK
  if (dek < .02) discard;
#else
  dek = 1.;
#endif
  gl_FragColor = vec4(uit, dek);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
// de lucht zelf: een koepel in precies dezelfde smog, met zachte vegen erin
export function hemel() { const m = new T.Mesh(new T.SphereGeometry(520, 32, 18), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...LUCHT, korrel: { value: korrel() }, tijd: LICHT.tijd }, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }', fragmentShader: `varying vec3 d; uniform sampler2D korrel; uniform float tijd; ${SMOG}
void main() { vec3 e = normalize(d); vec3 c = smogKleur(vec3(e.x, max(e.y, 0.), e.z)); vec2 q = e.xz / (e.y + .28); float a = texture2D(korrel, q * .055 + tijd * .0006).r, b = texture2D(korrel, q * .13 - tijd * .0009).r; c *= 1. + (a * .6 + b * .4 - .5) * .34 * smoothstep(.02, .35, e.y); gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = -10; return m; }
