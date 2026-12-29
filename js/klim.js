// Klimmen van rots naar rots op de klimobjecten, en opvangen, glijden en afspringen op gewone muren.
// Bij het klimmen kiest het spel per greep eerst een voet, dan duwt dat been, en dan pas gaat de hand. Er staan altijd drie punten vast.
import { LADDER } from './ladder.js';
import { GANG } from './ladderstap.js';
import { CFG, V, sprongSnelheid } from './fysica.js';
import { WANDEN } from './wereld.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, OMLAAG = { x: 0, y: -1, z: 0 };
export const KLIM = {
  hang: .73,                                         // lichaamsmidden onder de hoogste hand als die arm bijna gestrekt is
  af: .365, duur: .60, snel: .45, voet: [0, .40], duw: [.20, .88], hand: [.44, .92], ver: 2.45,
  glij: 1.5, glijSnel: 4, glijAf: .50, wacht: .20, afsprong: 1.9, zijw: 60, inveer: .075
};
export const KlimRegels = {
  // ---------------- muur en rand zoeken ----------------
  /* wat rijdt of glad is (rijdt) houdt de straal tegen maar is geen muur: vroeger ging de straal erdoorheen en pakte hij de muur erachter. los = geen muur maar een ding (een kraam, een paal, een auto): de rand mag hij pakken, eraan plakken niet */
  muurStraal(p, y, d, afst) { const straal = f => this.world.castRayAndGetNormal(new this.R.Ray({ x: p.x, y: p.y + y, z: p.z }, { x: d.x, y: 0, z: d.z }), afst, true, undefined, undefined, undefined, this.lijf, f); let h = straal(k => !k.parent()?.isDynamic()); if (h?.collider.rijdt) { if (h.timeOfImpact > 1e-3) return null; h = straal(k => !k.parent()?.isDynamic() && !k.rijdt); } return h && Math.abs(h.normal.y) < 0.35 && h.normal.x * d.x + h.normal.z * d.z < -0.55 ? { d: h.timeOfImpact, n: h.normal, los: !!h.collider.geenWand, dun: h.collider.doorkijk === 'dun' } : null; },
  // hoogte van de rand boven deze plek van de muur, of null
  randBoven(p, n, d, laag, hoog) { const x = p.x - n.x * (d + .12), z = p.z - n.z * (d + .12), t = this.straalNeer(x, p.y + hoog, z, hoog - laag); return t !== null && t > 1e-4 ? p.y + hoog - t : null; },
  mantelNaar(p, d, af, laag = -.35, hoog = 1.45) { const n = { x: -d.x, z: -d.z }, y = this.randBoven(p, n, af, laag, hoog); if (y === null) return false; const o = { x: p.x + d.x * (af + .34), z: p.z + d.z * (af + .34) }, r = this.straalNeer(o.x, y + .5, o.z, .9); if (r === null || r < .05) return false; this.zetMantel(p, { x: o.x, y: y + .5 - r + CFG.zweefhoogte + .01, z: o.z }, { x: p.x + d.x * af, y: y + .5 - r, z: p.z + d.z * af, n }); return true; },
  zetMantel(p, naar, rand, T = CFG.mantelDuur) { this.mantel = { t: 0, T, van: { ...p }, naar, rand }; this.klim = null; this.kijk = { x: -rand.n.x, z: -rand.n.z }; this.ev.push({ t: 'optrekken' }); },
  zoekKlim(dt, i, p, v, inp, dasht) {
    if (this.klimWacht > 0 || dasht || this.rolT > 0 || this.zweeft || this.saltoT > 0 || this.omverT > 0 || this.wankelT > 0) return; const vh = Math.hypot(v.x, v.z), d = inp || (vh > 1.5 ? { x: v.x / vh, z: v.z / vh } : this.gesprongen && !this.opGrond && v.y < -.5 ? this.kijk : null); if (this.vanBoven(p, v, vh)) return; if (!d) { return; }
    if (this.opGrond) { if (inp && !this.haak) { const W = this.wandBij(p, inp, .66); if (W && !this.hurk) this.pakRots(p, W); } return; } // op de grond alleen bij een klimobject
    if (this.sprong === 'kat' && v.y < 5 && this.luchtT > .1) { this.pakWand(p, this.kijk, .6); return; }
    if (this.luchtT > .08 && v.y < 6.5 && this.straalNeer(p.x, p.y, p.z, CFG.zweefhoogte + .30) === null) this.pakWand(p, d, inp ? .74 : .52);
  },
  // hij stapt rustig over de rand waar een ladder hangt: dan draait hij zich om en pakt hem
  vanBoven(p, v, vh) { if (this.opGrond || this.gesprongen || this.haak || vh > 8.2 /* gewoon rennen mag, alleen in de sprint vliegt hij eroverheen */ || v.y > .5 || this.luchtT > .5) return false; for (const W of WANDEN) { if (!W.ladder) continue; const x = p.x - W.p[0], z = p.z - W.p[2], af = x * W.n.x + z * W.n.z, u = x * W.e.x + z * W.e.z; if (af < .12 || af > .95 || Math.abs(u) > .55 || p.y > W.top + CFG.zweefhoogte + .1 || p.y < W.top - .9) continue; if (this.pakRots({ x: p.x, y: Math.min(p.y, W.top - .24 - GANG.hang), z: p.z }, W)) return true; } return false; },
  // eerst een rots, dan een rand, dan gewoon de muur
  pakWand(p, d, bereik = .74) {
    const W = this.wandBij(p, d, bereik + .12); if (W && this.pakRots(p, W)) return true; const w = this.muurStraal(p, 0, d, bereik) || this.muurStraal(p, -.35, d, bereik); if (!w) return false; const l = Math.hypot(w.n.x, w.n.z), n = { x: w.n.x / l, z: w.n.z / l }, v = this.snel();
    /* haalt de sprong de bovenkant zelf, dan pakt hij de muur niet; zit de rand op heuphoogte, dan stapt hij erop */
    const b0 = this.randBoven(p, n, w.d, -1.05, .15); if (b0 !== null) { if (v.y > 0 && p.y + v.y * v.y / 2 / CFG.g - CFG.zweefhoogte > b0 + .02) return false; if (b0 - p.y > -.75 && this.mantelNaar(p, { x: -n.x, z: -n.z }, w.d, -.75, .15)) return true; }
    const hoog = w.los ? this.randBoven(p, n, w.d, .15, 1.2) : null; if (w.los && hoog === null) return false;
    this.klim = { glij: true, n, t: 0, vy: klem(v.y, -9, 3.5), vz: 0, vy0: v.y, wand: W || null }; this.muurAf = w.d; this.kijk = { x: -n.x, z: -n.z }; this.beginKlim();
    if (this.sprong === 'kat' || this.sprong === 'hoog') { const y = this.randBoven(p, n, w.d, .15, 1.45); if (y !== null) this.klim.hang = { y, t: 0 }; } if (hoog !== null) this.klim.hang ??= { y: hoog, t: 0 };
    if (this.steekWil && this.klim.hang) this.steekWil = false; const m = this.muurY; this.klim.zelfde = !!(m && m.n.x * n.x + m.n.z * n.z > .95 && Math.abs((p.x - m.p.x) * n.x + (p.z - m.p.z) * n.z) < .8 && Math.hypot(p.x - m.p.x, p.z - m.p.z) < 5); if (!this.klim.zelfde) this.dubbel = this.luchtDash = true;
    this.ev.push({ t: this.klim.hang ? 'hang' : 'muur', sprong: this.sprong, kracht: Math.abs(v.x * n.x + v.z * n.z) }); if (this.springBuf > 0 && !this.klim.hang) this.klim.af = { t: .03 }; return true;
  },
  beginKlim() { this.opGrond = false; this.grond = null; this.zweeft = false; this.gesprongen = false; this.wens = null; this.saltoT = this.kijkSlot = 0; if (this.laag) this.stopRol(); this.boog = this.duik = this.vl = null; if (this.haak) this.los(); },
  // komt de muur er zo aan, dan hoort de sprongknop bij de afsprong van de muur
  bijnaMuur(p, v, inp) { const vh = Math.hypot(v.x, v.z), d = vh > 2 ? { x: v.x / vh, z: v.z / vh } : inp; return !!d && this.klimWacht <= 0 && !!this.muurStraal(p, 0, d, .30 + Math.max(.18, vh * .13)); },

  // ---------------- een klimstap ----------------
  stapKlim(dt, i, p, inp) {
    const c = CFG, k = this.klim; this.klimWacht -= dt; this.dashWacht -= dt; this.bank = 0; this.trek = 0; this.G = 1; this.luchtT = 0.2; this.rolBuf = 0; const mag = Math.min(1, Math.hypot(i.x, i.z));
    if (i.haak1) { if (!this.haak || this.haak.st === 'mis') this.schiet(i.doel, p); else this.los(); if (k.steek) { this.steekUit(); k.steek = null; k.t = KLIM.wacht; k.vy = 0; } } if (i.haak0 && this.haak && this.haak.st !== 'mis') this.los(); if (this.haak && (this.haak.st === 'vlucht' || this.haak.st === 'mis')) { this.vlieg(dt, p); if (!this.klim) return; }
    if (i.dash1 && !k.vlieg) { this.klim = null; const v = this.flip({ x: 0, y: 0, z: 0 }, k.n, dt); this.lijf.setLinvel(v, true); return; }
    if (i.rol1 && !k.steek) return this.klimAf({ x: k.n.x * 1.5, y: 0, z: k.n.z * 1.5 }, 'los');
    if (k.rots) return this.stapRots(dt, i, p, inp, mag);
    if (k.hang) return this.stapHang(dt, i, p, inp);
    return this.stapGlij(dt, i, p, inp);
  },
  klimAf(v, t, w = .35) { this.klim = null; this.klimWacht = w; this.springBuf = 0; this.lijf.setLinvel(v, true); if (t) this.ev.push({ t }); },
  // afzetten: weg van de muur, tot 60 graden opzij met de stick
  afzetVan(dt, inp, h = KLIM.afsprong) {
    const k = this.klim, n = k.n; let a = 0; if (inp) { a = Math.atan2(n.z * inp.x - n.x * inp.z, n.x * inp.x + n.z * inp.z) * 180 / Math.PI; a = Math.abs(a) > 125 ? 0 : klem(a, -KLIM.zijw, KLIM.zijw); } const q = a * Math.PI / 180, d = { x: n.x * Math.cos(q) + n.z * Math.sin(q), z: n.z * Math.cos(q) - n.x * Math.sin(q) };
    const p = this.pos(); if (k.zelfde) h = .55; this.muurY = { n: { ...n }, p: { x: p.x, z: p.z }, y: p.y }; this.kijk = { ...d }; this.gesprongen = true; this.kort = false; this.sprongT = 0; this.sprong = 'afzet'; this.klimAf({ x: d.x * CFG.afzet, y: sprongSnelheid(h, dt), z: d.z * CFG.afzet }, 'afzet', k.zelfde ? .5 : .22);
  },

  // ---------------- gewone muur ----------------
  stapGlij(dt, i, p, inp) {
    if (this.klim.steek) return this.hangSteek(dt, i, p, inp); if ((i.slaan1 || this.steekWil) && this.wapen !== 'vuisten' && !this.klim.af && this.klim.t > .02) { this.steekWil = false; if (this.steekGlij(p)) return this.hangSteek(dt, i, p, inp); }
    const k = this.klim, naar = { x: -k.n.x, z: -k.n.z }; k.t += dt; const w = this.muurStraal(p, 0, naar, 1.1) || this.muurStraal(p, -.45, naar, 1.1); if (!w || w.los || this.straalNeer(p.x, p.y, p.z, .5) !== null) return this.klimAf({ x: 0, y: k.vy, z: 0 }, null, .1);
    { const l = Math.hypot(w.n.x, w.n.z); k.n = { x: w.n.x / l, z: w.n.z / l }; } this.muurAf = w.d; this.kijk = { x: -k.n.x, z: -k.n.z };
    if (i.spring1 && !k.af) k.af = { t: 0 }; if (k.af) { k.af.t += dt; if (k.af.t >= KLIM.inveer) return this.afzetVan(dt, inp); }
    const op = inp ? inp.x * naar.x + inp.z * naar.z : 0; if (k.wand && k.t > .12) { if (this.pakRots(p, k.wand)) return; } // langs een klimobject: de eerste rots binnen bereik
    if (k.t > .06 && op > -.3) { const y = this.randBoven(p, k.n, w.d, .2, 1.12); if (y !== null && y - p.y < 1.1) { k.hang = { y, t: 0 }; this.ev.push({ t: 'hang' }); return; } }
    const g = this.straalNeer(p.x, p.y, p.z, CFG.zweefhoogte + .12); if (g !== null && k.vy <= 0) { this.klimAf({ x: 0, y: -Math.min(1, Math.max(0, (g - CFG.zweefhoogte) * 8)), z: 0 }, 'neerzet', .25); return; }
    const wil = k.t < KLIM.wacht ? 0 : op < -.4 ? -KLIM.glijSnel : -KLIM.glij, r = k.t < KLIM.wacht ? 16 : op < -.4 ? 5 : k.vy < wil ? 7 : 2.6; k.vy += (wil - k.vy) * (1 - Math.exp(-r * dt)); const diep = k.af ? .10 : -.07 * Math.exp(-k.t / .10) * Math.sin(k.t * 14) * -1, druk = klem((w.d - (KLIM.glijAf - diep)) * 11, -4, 4); this.lijf.setLinvel({ x: naar.x * druk, y: k.vy, z: naar.z * druk }, true);
  },
  // handen op de rand: armen en knieen vangen de klap op, daarna hangen of optrekken
  stapHang(dt, i, p, inp) {
    const c = CFG, k = this.klim, naarMuur = { x: -k.n.x, z: -k.n.z }, h = k.hang, w = this.muurStraal(p, -0.2, naarMuur, 1.6); if (i.spring1) return this.afzetVan(dt, inp); h.t += dt; if (!w) return this.klimAf({ x: 0, y: 0, z: 0 }); const y = h.y - c.hangHoogte; k.vy += (-380 * (p.y - y) - 36 * k.vy) * dt; this.muurAf = w.d; const druk = klem((w.d - c.hangAfstand) * 14, -3, 3); this.kijk = { ...naarMuur }; this.lijf.setLinvel({ x: naarMuur.x * druk, y: k.vy, z: naarMuur.z * druk }, true);
    const op = inp ? inp.x * naarMuur.x + inp.z * naarMuur.z : 0; if (h.t > 0.30 && op > 0.2) { const o = { x: p.x + naarMuur.x * (w.d + 0.32), z: p.z + naarMuur.z * (w.d + 0.32) }, r = this.straalNeer(o.x, h.y + 0.5, o.z, 0.9); if (r !== null && r > 0.05) { this.zetMantel(p, { x: o.x, y: h.y + 0.5 - r + c.zweefhoogte + 0.01, z: o.z }, { x: p.x + naarMuur.x * w.d, y: h.y + 0.5 - r, z: p.z + naarMuur.z * w.d, n: { ...k.n } }); return; } k.hang = null; k.t = .1; } else if (h.t > 0.2 && op < -0.4) return this.klimAf({ x: k.n.x * 1.5, y: 0, z: k.n.z * 1.5 }, 'los');
  },
  stapMantel(dt, p) {
    const m = this.mantel, T = m.T || CFG.mantelDuur; m.t += dt; if (m.vlot?.v) for (const q of [m.van, m.naar, m.rand]) { q.x += m.vlot.v.x * dt; q.y += m.vlot.v.y * dt; q.z += m.vlot.v.z * dt; } /* aan een drijvend stuk: alles drijft mee */ this.luchtT = 0.2; const u = Math.min(1, m.t / T), a = glad(0, .62, u), b = glad(.42, 1, u), q = { x: m.van.x + (m.naar.x - m.van.x) * b, y: m.van.y + (m.naar.y - m.van.y) * a, z: m.van.z + (m.naar.z - m.van.z) * b };
    if (u >= 1 || m.t > T + .35) { this.mantel = null; this.klimWacht = 0.25; this.lijf.setLinvel({ x: this.kijk.x * 1.5, y: 0, z: this.kijk.z * 1.5 }, true); return; } this.lijf.setLinvel(V.mul(V.sub(q, p), 1 / dt), true);
  },

  // ---------------- klimmen van rots naar rots ----------------
  // u = opzij langs de wand (naar rechts als je ernaar kijkt), y = hoogte
  wandBij(p, d, bereik) { for (const W of WANDEN) { const n = W.n; if (d && d.x * n.x + d.z * n.z > -.35) continue; const x = p.x - W.p[0], z = p.z - W.p[2], af = x * n.x + z * n.z, u = x * W.e.x + z * W.e.z; if (af > .1 && af < bereik && Math.abs(u) < W.b / 2 + .15 && p.y < W.top + .9 && p.y > W.p[1]) return W; } return null; },
  opWand(W, u, y, af) { return { x: W.p[0] + W.e.x * u + W.n.x * af, y, z: W.p[2] + W.e.z * u + W.n.z * af }; },
  uVan(W, p) { return (p.x - W.p[0]) * W.e.x + (p.z - W.p[2]) * W.e.z; },
  rotsY(g) { return g.y + g.dy; },                   // bovenkant, waar vingers en tenen op rusten
  pakRots(p, W) {
    if (W.ladder) return this.pakLadder(p, W);
    const u = this.uVan(W, p), y = p.y + KLIM.hang - .04, v = this.snel(); let best = null; for (let a = 0; a < W.g.length; a++) { const A = W.g[a]; if (Math.abs(A.u - (u - .22)) > .62 || Math.abs(A.y - y) > .62) continue; for (let b = 0; b < W.g.length; b++) { const B = W.g[b]; if (Math.abs(B.u - (u + .22)) > .62 || Math.abs(B.y - y) > .62 || a === b && A.s !== 'groot' || B.u - A.u < (a === b ? 0 : .12) || B.u - A.u > .95 || Math.abs(A.y - B.y) > .7) continue; const s = Math.hypot(A.u - u + .22, A.y - y) + Math.hypot(B.u - u - .22, B.y - y) + (a === b ? .3 : 0) + Math.abs(A.y - B.y) * .3; if (!best || s < best.s) best = { s, a, b }; } }
    if (!best) return false; this.klim = { rots: true, W, n: W.n, H: [best.a, best.b], F: [null, null], L: best.a === best.b ? 1 : W.g[best.a].y > W.g[best.b].y ? 0 : 1, stap: null, vu: 0, vy: klem(v.y, -5, 4), rust: 0, t: 0, u, y: p.y, af: Math.max(.3, (p.x - W.p[0]) * W.n.x + (p.z - W.p[2]) * W.n.z), zak: 0, kijkU: 0, kijkY: 0 }; this.muurAf = KLIM.af; this.kijk = { x: -W.n.x, z: -W.n.z }; this.dubbel = this.luchtDash = true; this.muurY = null; this.knalTegen(-(v.x * W.n.x + v.z * W.n.z)); this.beginKlim(); const B = this.lijfDoel(this.klim); this.klim.F = [this.voetPlek(0, B.u, B.y, .64), this.voetPlek(1, B.u, B.y, .76)]; this.ev.push({ t: 'klim' }); return true;
  },
  H(k, i) { const q = k.H[i]; return typeof q === 'number' ? k.W.g[q] : q; },
  // waar zijn lichaam hoort te hangen bij deze handen: onder de hoogste hand, bijna gestrekt
  lijfDoel(k, H = [this.H(k, 0), this.H(k, 1)]) { if (k.W.ladder) return this.ladderLijf(k, H); const a = H[0], b = H[1], h = Math.max(this.rotsY(a), this.rotsY(b)), l = Math.min(this.rotsY(a), this.rotsY(b)); return { u: (a.u + b.u) / 2, y: h - KLIM.hang + klem((l - h) * .10, -.05, 0) }; },
  // een rots voor de voet, en anders de zool plat tegen de wand
  voetPlek(f, u, y, laag, zij = .19) {
    const W = this.klim.W, wu = u + (f ? zij : -zij), wy = y - .08 - laag, z = f ? 1 : -1; let best = null; for (let i = 0; i < W.g.length; i++) { const g = W.g[i], du = (g.u - u) * z, gy = this.rotsY(g); if (du < -.02 || du > .50) continue; const s = Math.abs(g.u - wu) * 1.1 + Math.abs(gy - wy) * 1.25; if (Math.abs(gy - wy) < .27 && (!best || s < best.s)) best = { s, i }; } if (best && best.s < .42) { const g = W.g[best.i]; return { u: g.u, y: this.rotsY(g), i: best.i }; } return { u: wu, y: Math.max(W.p[1] + .06, wy), i: -1 };
  },
  // de beste volgende rots voor hand h in richting (du, dy)
  kiesRots(k, h, du, dy) {
    const W = k.W, A = this.H(k, h), O = this.H(k, 1 - h), z = h ? 1 : -1, ay = this.rotsY(A), oy = this.rotsY(O), mu = (A.u + O.u) / 2; let best = null; const kan = W.g.map((g, i) => i); const proef = (g, id) => {
      const gy = this.rotsY(g), pu = g.u - A.u, py = gy - ay, pr = pu * du + py * dy, sep = (g.u - O.u) * z, zelf = id === k.H[1 - h]; if (pr < .13 || pr > 1.02 || Math.abs(gy - oy) > .80 || sep > .98 || sep < (Math.abs(du) > .5 ? -.42 : -.12)) return; if (zelf && !(g.s === 'groot' || g.s === 'rand' || Math.abs(du) > .5)) return; const lijn = Math.abs(du) > Math.abs(dy) ? Math.abs(gy - Math.max(ay, oy)) * .8 : Math.abs(g.u - (mu + z * .23)) * 1.1, s = Math.abs(pr - (Math.abs(du) > .5 ? .55 : .62)) + lijn + (sep < .06 ? .35 : 0) + (zelf ? .25 : 0) - (g.s === 'groot' ? .05 : g.s === 'klein' ? -.04 : 0); if (!best || s < best.s) best = { s, id }; };
    /* op een ladder echt hand voor hand: deze hand gaat de andere voorbij, tot een sport erboven (of eronder), en blijft aan zijn eigen kant */ if (W.ladder && Math.abs(dy) > .5) { const wil = oy + Math.sign(dy) * LADDER.sport; for (const i of kan) if (Math.abs(this.rotsY(W.g[i]) - wil) < .1 && W.g[i].u * z > 0) return { s: 0, id: i }; }
    for (const i of kan) proef(W.g[i], i); if (dy > .5 && W.top - ay < 1.02 && W.top - ay > .05) { const g = { u: klem(mu + z * .20, -W.b / 2 + .1, W.b / 2 - .1), y: W.top, dy: 0, s: 'rand' }, r = best; best = null; if (Math.abs(W.top - oy) <= .95) best = { s: 0, id: g }; best = best && (!r || W.top - ay < .72) ? best : r || best; } return best;
  },
  stapRots(dt, i, p, inp, mag) {
    const k = this.klim, W = k.W, n = W.n, naar = { x: -n.x, z: -n.z }; k.t += dt; this.kijk = { ...naar }; const iu = inp ? inp.x * W.e.x + inp.z * W.e.z : 0, iy = inp ? inp.x * naar.x + inp.z * naar.z : 0;
    if (k.vlieg) return this.stapDyno(dt, p);
    if (i.spring1 && !k.dyno) { if (inp && mag > .3) { const c = this.kiesVer(k, iu, iy); if (c) { k.dyno = { t: 0, ...c }; k.stap = null; this.ev.push({ t: 'dyno' }); } } if (!k.dyno) return this.afzetVan(dt, inp && iy < .3 ? inp : null); }
    if (k.dyno && this.zakDyno(dt, p, k)) return; if (W.ladder && !k.dyno) return this.stapLadder(dt, p, iy, !!inp && mag > .2 && Math.abs(iu) <= Math.abs(iy) * 2.1, mag);
    // --- een nieuwe greep ---
    if (!k.stap && !k.dyno && inp && mag > .2 && k.t > .22 && !(W.ladder && Math.abs(iu) > Math.abs(iy) * 2.1)) { let du = 0, dy = 0; if (W.ladder) dy = Math.sign(iy); /* een ladder gaat alleen op en neer */ else if (Math.abs(iu) > Math.abs(iy) * 2.1) du = Math.sign(iu); else { dy = Math.sign(iy); du = Math.abs(iu) > .42 ? Math.sign(iu) * .55 : 0; const l = Math.hypot(du, dy); du /= l; dy /= l; } this.beginGreep(k, du, dy, p, mag); }
    k.rust = k.stap || k.dyno || inp ? 0 : k.rust + dt; const s = k.stap; let D = this.lijfDoel(k), duw = 0;
    if (s) {
      s.t += dt / s.T; const u = s.t, b = glad(...KLIM.duw, u); D = { u: s.B0.u + (s.B1.u - s.B0.u) * glad(.05, .75, u) + (s.vh - .5) * .05 * Math.sin(Math.PI * klem(u / .6, 0, 1)), y: s.B0.y + (s.B1.y - s.B0.y) * b + .035 * Math.sin(Math.PI * klem((u - .45) / .55, 0, 1)) }; duw = b;
      if (!s.fNeer && u >= KLIM.voet[1]) { s.fNeer = true; k.F[s.f] = s.fDoel; this.ev.push({ t: 'voet', rots: s.fDoel.i >= 0 }); } if (!s.f2Neer && s.f2 && u >= 1) { k.F[1 - s.f] = s.f2; s.f2Neer = true; }
      if (!s.hNeer && u >= KLIM.hand[1]) { s.hNeer = true; k.H[s.h] = s.hDoel; k.L = s.h; k.vy -= .35; this.ev.push({ t: 'greep', soort: this.H(k, s.h).s, kant: s.h ? -1 : 1 }); } if (u >= 1) { k.stap = null; if (typeof k.H[0] === 'object' && typeof k.H[1] === 'object' && iy > .2) return this.overRand(p, k); }
    } else if (typeof k.H[0] === 'object' && typeof k.H[1] === 'object' && iy > .3) return this.overRand(p, k); else { if (k.wachtF > 0) k.wachtF -= dt; else for (const f of [0, 1]) if (!k.F[f]) k.F[f] = this.voetPlek(f, D.u, D.y, f ? .76 : .64); }
    if (k.dyno) D.y -= .15 * glad(0, .8, k.dyno.t / .2); if (k.rust > 3) D.y -= .03;
    for (const f of [0, 1]) { const F = k.F[f]; if (F && (Math.hypot(F.u - k.u, F.y - (k.y - .105)) > .89 || k.y - .105 - F.y < .30)) { k.F[f] = null; k.wachtF = .12; } } // buiten bereik van dat been: los, en straks een nieuwe steun
    k.duw = duw; this.naarPlek(dt, p, k, D);
  },
  // lichaam met een veer naar zijn plek: na elke greep zakt hij licht in
  naarPlek(dt, p, k, D, stijf = 1) { const W = k.W, u = this.uVan(W, p), af = (p.x - W.p[0]) * W.n.x + (p.z - W.p[2]) * W.n.z, w = (k.t < .3 ? 210 : 330) * stijf, d = (k.t < .3 ? 24 : 32); k.vu += (w * (D.u - u) - d * k.vu) * dt; k.vy += (w * (D.y - p.y) - d * (k.vy - (D.vy || 0))) * dt; const va = klem(((k.afW ?? KLIM.af) - af) * 12, -4, 4); this.muurAf = af; k.u = u; k.y = p.y; this.lijf.setLinvel({ x: W.e.x * k.vu + W.n.x * va, y: k.vy, z: W.e.z * k.vu + W.n.z * va }, true); },
  beginGreep(k, du, dy, p, mag) {
    const A = this.H(k, 0), B = this.H(k, 1), a = this.rotsY(A), b = this.rotsY(B); let h = Math.abs(du) > .8 ? ((B.u - A.u) > .52 ? (du > 0 ? 0 : 1) : (du > 0 ? 1 : 0)) : Math.abs(a - b) < .06 ? 1 - k.L : dy > 0 ? (a < b ? 0 : 1) : (a > b ? 0 : 1);
    let c = this.kiesRots(k, h, du, dy); if (!c || c.s > .75) { const c2 = this.kiesRots(k, 1 - h, du, dy); if (c2 && (!c || c2.s < c.s - .1)) { c = c2; h = 1 - h; } } 
    if (!c) { if (dy < -.5) { const g = this.straalNeer(p.x, p.y, p.z, 1.75); if (g !== null) return this.klimAf({ x: k.n.x * .8, y: -1, z: k.n.z * .8 }, 'neerzet', .5); } if (!k.vol) this.ev.push({ t: 'klimvol' }); k.vol = true; return; } k.vol = false;
    const H = [this.H(k, 0), this.H(k, 1)]; H[h] = typeof c.id === 'number' ? k.W.g[c.id] : c.id; const B1 = this.lijfDoel(k, H), B0 = { u: k.u, y: k.y }, lg = f => dy < -.3 ? .80 : Math.abs(du) > .8 ? .72 : .66, mis = [0, 1].map(f => { const F = k.F[f]; if (!F) return 9; const q = this.voetPlek(f, B1.u, B1.y, lg(f)); return Math.hypot(F.u - q.u, (F.y - q.y) * 1.2) + (f !== h ? .08 : 0); }), f = k.W.ladder && Math.abs(dy) > .5 ? 1 - h /* op een ladder: linkerhand met rechtervoet, en andersom */ : mis[0] > mis[1] ? 0 : 1; /* de voet die het verst achterblijft gaat eerst */
    if (dy < -.3 && B1.y - CFG.zweefhoogte < k.W.p[1] + .06) return this.klimAf({ x: k.n.x * .9, y: -.8, z: k.n.z * .9 }, 'neerzet', .5);
    const fd = this.voetPlek(f, B1.u, B1.y, lg(f)); { const o = k.F[1 - f]; if (o && Math.hypot(o.u - B1.u, o.y - (B1.y - .105)) > .86) k.F[1 - f] = null; } // te ver weg: dat been komt los en hangt opzij als tegengewicht
     k.stap = { t: 0, T: (KLIM.duur - (KLIM.duur - KLIM.snel) * glad(.55, .95, mag)) * (k.W.tempo || 1), h, vh: h, hDoel: c.id, hVan: k.H[h], f, fDoel: fd, fVan: k.F[f], B0, B1, du, dy, fNeer: false, hNeer: false }; this.ev.push({ t: 'reik', kant: h ? -1 : 1 });
  },
  overRand(p, k) { const W = k.W, u = klem(this.uVan(W, p), -W.b / 2 + .3, W.b / 2 - .3), r = this.opWand(W, u, W.top, 0), o = this.opWand(W, u, W.top, -.36), t = this.straalNeer(o.x, W.top + .5, o.z, .9); this.zetMantel(p, { x: o.x, y: W.top + .5 - (t ?? .5) + CFG.zweefhoogte + .01, z: o.z }, { x: r.x, y: W.top, z: r.z, n: { ...W.n } }, .72); },
  // ---------------- sprong naar een verre rots ----------------
  kiesVer(k, iu, iy) { const l = Math.hypot(iu, iy) || 1, du = iu / l, dy = iy / l, W = k.W, A = this.H(k, 0), B = this.H(k, 1), mu = (A.u + B.u) / 2, my = Math.max(this.rotsY(A), this.rotsY(B)); let best = null; for (let i = 0; i < W.g.length; i++) { const g = W.g[i], pu = g.u - mu, py = this.rotsY(g) - my, d = Math.hypot(pu, py), co = (pu * du + py * dy) / Math.max(.01, d); if (d < .75 || d > KLIM.ver || co < .80 || py > 2.2) continue; const s = Math.abs(d - 1.55) * .5 + (1 - co) * 3; if (!best || s < best.s) best = { s, i }; } if (!best) return null; const g = W.g[best.i]; let tw = null; for (let i = 0; i < W.g.length; i++) { const q = W.g[i]; if (i !== best.i && Math.abs(q.u - g.u) > .2 && Math.abs(q.u - g.u) < .7 && Math.abs(q.y - g.y) < .22 && (!tw || Math.abs(q.u - g.u) < tw.d)) tw = { i, d: Math.abs(q.u - g.u) }; } const a = best.i, b = tw ? tw.i : g.s === 'groot' ? a : null, H = b === null ? [a, null] : W.g[a].u <= W.g[b].u ? [a, b] : [b, a]; return { doel: H, een: b === null ? (g.u >= mu ? 1 : 0) : -1, a }; },
  zakDyno(dt, p, k) {
    const q = k.dyno; q.t += dt; if (q.t < .20) return false; const W = k.W, H = q.doel.map(x => x === null ? W.g[q.a] : W.g[x]), D = this.lijfDoel(k, H), u = this.uVan(W, p), dy = D.y - p.y, h = Math.max(.22, dy + .06), vy = sprongSnelheid(h, dt), T = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * CFG.g * dy))) / CFG.g; k.vlieg = { t: 0, T, vu: (D.u - u) / T, H: q.doel, een: q.een, a: q.a }; k.dyno = null; k.F = [null, null]; k.vy = vy; k.vu = k.vlieg.vu; this.ev.push({ t: 'dynoaf' }); this.lijf.setLinvel({ x: W.e.x * k.vu, y: vy, z: W.e.z * k.vu }, true); return true;
  },
  stapDyno(dt, p) {
    const k = this.klim, W = k.W, q = k.vlieg; q.t += dt; k.vy -= CFG.g * dt; const af = (p.x - W.p[0]) * W.n.x + (p.z - W.p[2]) * W.n.z, va = klem((KLIM.af + .06 - af) * 9, -3, 3); this.muurAf = af; k.u = this.uVan(W, p); k.y = p.y; this.lijf.setLinvel({ x: W.e.x * q.vu + W.n.x * va, y: k.vy, z: W.e.z * q.vu + W.n.z * va }, true);
    if (q.t < q.T - dt) return; k.vlieg = null; k.vol = false; const a = q.a; k.H = [q.H[0] ?? a, q.H[1] ?? a]; k.een = q.een; k.zwaai = { t: 0, v: q.vu }; k.L = q.een >= 0 ? q.een : 1; k.t = 0; k.vy = Math.min(k.vy, -1.4); k.F = [null, null]; k.wachtF = .32; this.ev.push({ t: 'greep', soort: W.g[a].s, ver: true });
  }
};
