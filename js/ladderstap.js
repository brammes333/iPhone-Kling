// Een ladder op en af: alleen de regels, zonder three.js (deel van fysica.js, naast klim.js). De houding die erbij hoort staat in ladderhouding.js.
// Zo klimmen mensen echt een rechte ladder: gekruist (linkerhand met rechtervoet, dan andersom), de voet gaat eerst los en is bijna twee keer zo lang onderweg als de hand, elke hand en voet slaat een sport over, en het lijf gaat zonder stilstaan omhoog omdat het staande been strekt. Omlaag is dezelfde beweging terug.
// De maten zijn van zijn lichaam: bij de hoogste hand op .56 boven zijn midden staan zijn voeten op .64 en .94 eronder, precies op sporten (die zitten .30 uit elkaar), met een been bijna gestrekt en een knie gebogen.
import { CFG } from './fysica.js';
import { KLIM } from './klim.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const GANG = { hang: .56 /* zijn midden onder de hoogste hand */, hoog: .64, laag: .94 /* de twee voeten onder zijn midden */, sport: .30, voetU: .115 /* zo ver uit het midden */, af: .40 /* zijn midden tot het vlak achter de sporten */, op: [.66, .46], neer: [.62, .44] /* tellen per stap, rustig en vol gas */, voet: [.02, .62], hand: [.20, .56], golf: .5 /* hoeveel hij binnen een stap versnelt en vertraagt */, zij: .030 /* zijn gewicht gaat boven het staande been */ };
// wanneer die voet of hand binnen de stap onderweg is. Omlaag loopt alles andersom
export const vak = (dy, wat) => dy < 0 ? [1 - GANG[wat][1], 1 - GANG[wat][0]] : GANG[wat];
// hoe ver het lijf is na deel u van de stap, en hoe hard het dan gaat. c = 1: uit stilstand, c = golf: middenin het klimmen
const golf = (u, c) => [u - c * Math.sin(2 * Math.PI * u) / (2 * Math.PI), 1 - c * Math.cos(2 * Math.PI * u)];
export const LadderRegels = {
  // de sport het dichtst bij hoogte y, aan kant z (-1 links, 1 rechts)
  sportBij(W, y, z, ruim = .17) { let b = null, l = ruim; for (let i = 0; i < W.g.length; i++) { const g = W.g[i], d = Math.abs(this.rotsY(g) - y); if (g.u * z > 0 && d < l) { l = d; b = i; } } return b; },
  // waar voet f staat als zijn midden op hoogte y hangt: op een sport, anders op de grond, anders nergens (dan hangt dat been los)
  ladderVoet(W, f, y, laag, grond) { const z = f ? 1 : -1, i = this.sportBij(W, y - laag, z); if (i !== null) return { u: z * GANG.voetU, y: this.rotsY(W.g[i]), i }; return grond !== null && y - laag < grond + .45 ? { u: z * (GANG.voetU + .02), y: Math.max(grond, y - 1.0), i: -2 } /* onder de laatste sport zoekt zijn voet de grond */ : null; },
  onderLadder(p) { const r = this.straalNeer(p.x, p.y, p.z, 1.6); return r === null ? null : p.y - r; },
  pakLadder(p, W) {
    const v = this.snel(), grond = this.onderLadder(p), staat = grond !== null && p.y - grond < 1.1, y = p.y + GANG.hang + (staat ? .10 : klem(v.y * .05, -.2, .2)); let a = this.sportBij(W, y, 1, .62); if (a === null) return false; const ya = this.rotsY(W.g[a]); let b = this.sportBij(W, ya - GANG.sport, -1) ?? this.sportBij(W, ya, -1); if (b === null) return false;
    this.klim = { rots: true, W, n: W.n, H: [b, a], F: [null, null], L: 1, stap: null, vu: 0, vy: klem(v.y, -5, 4), rust: 0, t: 0, u: this.uVan(W, p), y: p.y, af: Math.max(.3, (p.x - W.p[0]) * W.n.x + (p.z - W.p[2]) * W.n.z), zak: 0, kijkU: 0, kijkY: 0, as: 0, mid: 0, been: 0, afW: GANG.af }; this.muurAf = GANG.af; this.kijk = { x: -W.n.x, z: -W.n.z }; this.dubbel = this.luchtDash = true; this.muurY = null; this.knalTegen(-(v.x * W.n.x + v.z * W.n.z)); this.beginKlim(); this.ladderVoeten(p); this.ev.push({ t: 'klim' }); return true;
  },
  // allebei zijn voeten op hun plek: de voet tegenover de hoogste hand staat hoog
  ladderVoeten(p) { const k = this.klim, D = this.lijfDoel(k), g = this.onderLadder(p); for (const f of [0, 1]) if (!k.F[f] && !(k.stap && k.stap.f === f)) k.F[f] = this.ladderVoet(k.W, f, D.y, f === 1 - k.L ? GANG.hoog : GANG.laag, g); },
  ladderLijf(k, H) { return { u: klem((H[0].u + H[1].u) / 2, -.06, .06), y: Math.max(this.rotsY(H[0]), this.rotsY(H[1])) - GANG.hang }; },
  scheef(H) { const d = this.rotsY(H[1]) - this.rotsY(H[0]); return d > .08 ? 1 : d < -.08 ? -1 : 0; },
  stapLadder(dt, p, iy, wil, mag) {
    const k = this.klim, W = k.W, rand = () => typeof k.H[0] === 'object' && typeof k.H[1] === 'object'; if (!k.stap && wil && k.t > .22) { this.beginSport(k, Math.sign(iy), p, mag); if (!this.klim) return; } k.rust = k.stap || wil ? 0 : k.rust + dt;
    const s = k.stap, R = this.lijfDoel(k); let D = R, mid = 0, been = 0, vy = 0;
    if (s) {
      s.t = Math.min(1, s.t + dt / s.T); const u = s.t, [g, gv] = golf(u, u < .5 && !s.door ? 1 : GANG.golf), H = s.B1.y - s.B0.y; mid = Math.sin(Math.PI * u); been = s.f ? 1 : -1; /* boven het been dat blijft staan */ D = { u: s.B0.u + (s.B1.u - s.B0.u) * glad(0, 1, u) - been * GANG.zij * mid, y: s.B0.y + H * g }; vy = H * gv / s.T; k.as = s.as0 + (s.as1 - s.as0) * glad(.10, .92, u);
      const [v0, vN] = vak(s.dy, 'voet'); if (!s.fDoel && u >= v0) k.F[s.f] = null; const [, hN] = vak(s.dy, 'hand'); if (!s.fNeer && u >= vN - 1e-6) { s.fNeer = true; k.F[s.f] = s.fDoel; if (s.fDoel) this.ev.push({ t: 'voet', rots: s.fDoel.i >= 0 }); } if (!s.hNeer && u >= hN - 1e-6) { s.hNeer = true; k.H[s.h] = s.hDoel; this.ev.push({ t: 'greep', soort: this.H(k, s.h).s, kant: s.h ? -1 : 1 }); }
      if (u >= 1) { k.F[s.f] = s.fDoel; k.H[s.h] = s.hDoel; k.L = s.hoog; k.stap = null; k.eind = this.wacht_ = 0; if (rand() && iy > .2) return this.overRand(p, k); }
    } else { if (rand() && iy > .3) return this.overRand(p, k); this.ladderVoeten(p); if (k.rust > 2.5) D.y -= .02 * glad(2.5, 3.5, k.rust); }
    for (const f of [0, 1]) { const F = k.F[f], d = F && k.y - F.y; if (F && (d > 1.05 || d < .40) && !(s && s.f === f)) k.F[f] = null; } /* buiten bereik van dat been */
    k.mid = mid; k.been = been; k.duw = mid; k.D = D; k.afW = GANG.af + .015 * mid; D.vy = vy; this.naarPlek(dt, p, k, D);
  },
  beginSport(k, dy, p, mag) {
    const a = this.rotsY(this.H(k, 0)), b = this.rotsY(this.H(k, 1)); let h = Math.abs(a - b) < .06 ? 1 - k.L : dy > 0 ? (a < b ? 0 : 1) : (a > b ? 0 : 1), c = this.kiesRots(k, h, 0, dy); if (!c || c.s > .75) { const c2 = this.kiesRots(k, 1 - h, 0, dy); if (c2 && (!c || c2.s < c.s - .1)) { c = c2; h = 1 - h; } }
    if (!c) { if (dy < 0) { const g = this.straalNeer(p.x, p.y, p.z, 1.75); if (g !== null) return this.klimAf({ x: k.n.x * .8, y: -1, z: k.n.z * .8 }, 'neerzet', .5); } if (!k.vol) this.ev.push({ t: 'klimvol' }); k.vol = true; return; } k.vol = false;
    const H = [this.H(k, 0), this.H(k, 1)]; H[h] = typeof c.id === 'number' ? k.W.g[c.id] : c.id; const B1 = this.lijfDoel(k, H), g = this.onderLadder(p), door = !!k.D && Math.abs(k.D.y - k.y) < .14 && Math.abs(k.vy) > .15, f = 1 - h; if (dy < 0 && g !== null && B1.y - CFG.zweefhoogte < g + .04) return this.klimAf({ x: k.n.x * .9, y: -.8, z: k.n.z * .9 }, 'neerzet', .5);
    const as1 = this.scheef(H), hoog = as1 > 0 ? 1 : as1 < 0 ? 0 : dy > 0 ? h : 1 - h, T = dy > 0 ? GANG.op : GANG.neer; k.stap = { t: 0, T: T[0] + (T[1] - T[0]) * glad(.5, .95, mag), h, vh: h, hDoel: c.id, hVan: k.H[h], f, fDoel: this.ladderVoet(k.W, f, B1.y, dy > 0 ? GANG.hoog : GANG.laag, g), fVan: k.F[f], B0: door ? { ...k.D } : { u: k.u, y: k.y }, B1, du: 0, dy, door, as0: k.as, as1, hoog, fNeer: false, hNeer: false }; this.ev.push({ t: 'reik', kant: h ? -1 : 1 });
  }
};
