// Knop "Dit klopt niet": onthoudt de laatste 5 seconden (beginstand plus elke knop en stickstand) en maakt daar een korte tekst van.
// Met dezelfde tekst speelt Naspeler het moment opnieuw: zelfde plek, zelfde invoer, zelfde beelden.
import { WANDEN } from './wereld.js';
import { WAPENS } from './wapens.js';
const NIET = new Set(['losB', 'telt', 'naLos', 'gooide', 'muurHand', 'klim', 'R', 'wereld', 'world', 'start', 'start0', 'lijf', 'vorm', 'tast', 'ev', 'grond', 'trap', 'trapS', 'wens3', 'wens', 'klapV', 'haak', 'aanloop', 'aanval', 'klap', 'naAanval', 'zitDruk', 'zitNa_', 'blok', 'schuif', 'flauw', 'leven']), wapNr = w => w === 'vorig' ? 15 : WAPENS.findIndex(q => q.id === w) + 1, r3 = x => Math.round(x * 1000) / 1000, HAL = 60, LANG = 600;
const plat = (x, d = 0) => typeof x === 'number' ? Number.isFinite(x) ? r3(x) : null : x === null || typeof x !== 'object' ? x : d > 3 ? null : Array.isArray(x) ? x.map(q => plat(q, d + 1)) : Object.fromEntries(Object.entries(x).filter(([, q]) => typeof q !== 'function' && q !== undefined).map(([k, q]) => [k, plat(q, d + 1)]));
const xyz = v => [r3(v.x), r3(v.y), r3(v.z)], wzyx = q => [r3(q.x), r3(q.y), r3(q.z), r3(q.w)], v3 = a => ({ x: a[0], y: a[1], z: a[2] }), q4 = a => ({ x: a[0], y: a[1], z: a[2], w: a[3] });
const TAU = 2 * Math.PI; export const blikNr = y => (Math.round(((y % TAU) + TAU) % TAU / TAU * 62) % 62) + 1, vanNr = n => (n - 1) / 62 * TAU, mikNr = y => (Math.round(((y % TAU) + TAU) % TAU / TAU * 1000) % 1000) + 1, vanMik = n => (n - 1) / 1000 * TAU; // kijkrichting in 62 stappen, mikrichting in 1000
const RAND = 120 | 127 << 24; // stappen waarin een knop net is ingedrukt of losgelaten
export class Opname {
  constructor(held, wereld, fig) { this.h = held; this.w = wereld; this.f = fig; this.wis(); }
  wis() { this.n = 0; this.in = []; this.st = []; this.bl = []; this.cm = []; }
  // stand van alles wat meedoet: de held, zijn voeten en losse dingen in de buurt die niet op hun plek liggen
  stand() {
    const h = this.h, u = {}, los = this.w.los; for (const k of Object.keys(h)) if (!NIET.has(k) && typeof h[k] !== 'function') u[k] = plat(h[k]); const p = h.pos(), hk = h.haak;
    if (h.klim) { const { W, wand, ...rest } = h.klim; u.klim_ = { ...plat(rest), W: W ? WANDEN.indexOf(W) : -1, wand: wand ? WANDEN.indexOf(wand) : -1 }; }
    if (hk && !los.find(o => o.robot && o.rb.handle === hk.lijf?.handle)) { const { lijf, ...rest } = hk; u.haak_ = { ...plat(rest), l: lijf ? los.findIndex(o => o.rb.handle === lijf.handle) : -1 }; }
    const o = []; los.forEach((b, i) => { if (b.robot) return; /* robots staan uit bij het naspelen */ const q = b.rb.translation(), v = b.rb.linvel(); if (Math.hypot(q.x - p.x, q.z - p.z) > 22) return; if (Math.hypot(q.x - b.p[0], q.y - b.p[1], q.z - b.p[2]) < .02 && Math.hypot(v.x, v.y, v.z) < .05) return; o.push([i, ...xyz(q), ...wzyx(b.rb.rotation()), ...xyz(v), ...xyz(b.rb.angvel())]); });
    const f = this.f, t = f.voeten; return { p: xyz(p), v: xyz(h.snel()), u, o, f: { y: r3(f.yh), fa: r3(t.fase % 1), z: [t.zaad, f.evenwicht.zaad], v: ['Left', 'Right'].map(k => { const q = t.f[k]; return [q.st === 'staat' ? 1 : 0, ...xyz(q.p), r3(q.yaw), r3(q.pitch)]; }) } };
  }
  stap(i) { // voor elke natuurkundestap
    if (this.n % HAL === 0) { this.st.push({ n: this.n, s: this.stand() }); if (this.st.length > LANG / HAL + 2) this.st.shift(); }
    const e = [Math.round((i.x || 0) * 50) / 50, Math.round((i.z || 0) * 50) / 50, (i.achter ? 1 : 0) | (i.spring ? 2 : 0) | (i.haak ? 4 : 0) | (i.spring1 ? 8 : 0) | (i.dash1 ? 16 : 0) | (i.rol1 ? 32 : 0) | (i.haak1 ? 64 : 0) | (i.blik === undefined ? 0 : blikNr(i.blik) << 7) | (i.mik === undefined ? 0 : mikNr(i.mik) << 13) | (i.haak0 ? 1 << 24 : 0) | (i.sprint1 ? 1 << 25 : 0) | (i.slaan1 ? 1 << 26 : 0) | (i.wapen1 ? wapNr(i.wapen1) << 27 : 0) | (i.wek ? 1 << 31 : 0)]; if ((i.haak1 || i.haak0) && i.doel) { const d = i.doel; e.push({ p: xyz(d.punt), l: d.lijf ? this.w.los.findIndex(o => !o.robot && o.rb.handle === d.lijf.handle) : -1, h: d.half, n: d.n ? xyz(d.n) : 0, v: d.vlak ? 1 : 0, b: d.nabij ? 1 : 0, m: d.mis ? 1 : 0 }); } if (i.slaan1 && i.mikt) { if (e.length < 4) e.push(0); e.push({ p: xyz(i.mikt.punt), l: i.mikt.lijf ? this.w.los.findIndex(o => !o.robot && o.rb.handle === i.mikt.lijf.handle) : -1 }); }
    if (i.blok || i.blok1) { while (e.length < 5) e.push(0); e.push((i.blok1 ? 1 : 0) | mikNr(i.blokY ?? 0) << 1); }
    this.in.push(e); if (this.in.length > LANG + 2 * HAL) this.in.splice(0, HAL); this.n++;
  }
  // stand van de camera en van beide joysticks, tien keer per seconde
  kamer(yaw, pitch, l, r) { const o = this.cm.at(-1); if (o && this.n - o[0] < 12) return; const h = x => Math.round(x * 100) / 100; this.cm.push([this.n, r3(yaw), r3(pitch), h(l[0]), h(l[1]), h(r[0]), h(r[1])]); if (this.cm.length > 90) this.cm.shift(); }
  beeld(stappen) { this.bl.push([this.n, stappen]); if (this.bl.length > 1400) this.bl.splice(0, 400); }
  maak(extra = {}) {
    const van = this.st.find(s => s.n >= this.n - LANG) || this.st[0]; if (!van) return null; const eerste = this.n - this.in.length, rij = this.in.slice(van.n - eerste), I = []; for (const e of rij) { const l = I.at(-1); if (l && l.length === 4 && e.length === 3 && !(e[2] & RAND) && !(l[3] & RAND) && l[1] === e[0] && l[2] === e[1] && l[3] === e[2]) l[0]++; else I.push([1, ...e]); }
    const B = []; for (const [n, s] of this.bl) if (n > van.n) { const l = B.at(-1); if (l && l[1] === s) l[0]++; else B.push([1, s]); }
    const C = this.st.filter(s => s.n > van.n).map(s => [s.n - van.n, ...s.s.p, ...s.s.v]), k = this.cm.filter((q, i, a) => q[0] >= van.n || a[i + 1]?.[0] > van.n).map(q => [q[0] - van.n, ...q.slice(1)]); return { versie: 2, ...plat(extra), s: van.s, i: I, b: B, c: C, k };
  }
}
const bin = u => { let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, uit = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const door = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
export async function naarTekst(o) { const u = new TextEncoder().encode(JSON.stringify(o)); try { return 'HELD1.' + bin(await door(u, new CompressionStream('deflate-raw'))); } catch { return 'HELD0.' + bin(u); } }
export async function vanTekst(t) { const m = t.replace(/\s+/g, '').match(/HELD([01])\.([\w-]+)/); if (!m) return null; const u = uit(m[2]); return JSON.parse(new TextDecoder().decode(m[1] === '1' ? await door(u, new DecompressionStream('deflate-raw')) : u)); }
export class Naspeler {
  constructor(o, held, wereld, fig, V3) {
    Object.assign(this, { o, h: held, w: wereld, n: 0, k: 0, r: 0, kk: 0 }); const s = o.s, los = wereld.los; wereld.reset(); held.los?.(); held.reset(v3([s.p[0], s.p[1] - .975, s.p[2]])); for (const k in s.u) if (k !== 'haak_' && k !== 'klim_' && s.u[k] !== null) held[k] = s.u[k]; for (const k of ['klim', 'mantel', 'vl', 'dash', 'rol', 'boog', 'duik', 'vastP', 'vang', 'balk', 'rand']) if (!s.u[k]) held[k] = null; held.aanval = held.klap = held.naAanval = null; if (held.steek?.aanval) held.steek = null;
    if (s.u.klim_) { const q = s.u.klim_; held.klim = { ...q, W: WANDEN[q.W], wand: WANDEN[q.wand] || null }; if (!q.rots) delete held.klim.W; }
    if (s.u.haak_) { const { l, ...r } = s.u.haak_; held.haak = { ...r, lijf: l >= 0 ? los[l].rb : null }; } held.zetLaag(!!s.u.laag); held.lijf.setTranslation(v3(s.p), true); held.lijf.setLinvel(v3(s.v), true); held.ev.length = 0;
    for (const b of s.o) { const r = los[b[0]].rb; r.setTranslation(v3(b.slice(1, 4)), true); r.setRotation(q4(b.slice(4, 8)), true); r.setLinvel(v3(b.slice(8, 11)), true); r.setAngvel(v3(b.slice(11, 14)), true); }
    if (fig) { fig.herstart(new V3(s.p[0], s.p[1] - .975, s.p[2]), s.f.y); const t = fig.voeten; t.zaad = s.f.z[0]; fig.evenwicht.zaad = s.f.z[1]; t.fase = s.f.fa + 1; ['Left', 'Right'].forEach((k, i) => { const q = t.f[k], a = s.f.v[i]; q.p.set(a[1], a[2], a[3]); q.yaw = a[4]; q.pitch = a[5]; }); }
  }
  get klaar() { return this.k >= this.o.i.length; }
  stap() { // geeft de invoer van deze natuurkundestap; elke halve seconde terug op de opgenomen plek
    const c = this.o.c.find(c => c[0] === this.n); if (c) { const p = this.h.pos(); this.af = Math.max(this.af || 0, Math.hypot(p.x - c[1], p.y - c[2], p.z - c[3])); this.h.lijf.setTranslation({ x: c[1], y: c[2], z: c[3] }, true); this.h.lijf.setLinvel({ x: c[4], y: c[5], z: c[6] }, true); }
    const K = this.o.k; if (K?.length) { while (this.kk < K.length - 2 && K[this.kk + 1][0] <= this.n) this.kk++; const a = K[this.kk], b = K[this.kk + 1] || a, u = b === a ? 0 : Math.max(0, Math.min(1, (this.n - a[0]) / (b[0] - a[0]))); let d = (b[1] - a[1]) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; this.kam = { yaw: a[1] + d * u, pitch: a[2] + (b[2] - a[2]) * u, l: a.slice(3, 5), r: a.slice(5, 7) }; }
    const e = this.o.i[this.k]; if (!e) return { x: 0, z: 0 }; if (++this.r >= e[0]) { this.r = 0; this.k++; } this.n++; const b = e[3], d = e[4], sm = e[5], bl = e[6], bk = b >> 7 & 63, mk = b >> 13 & 2047; this.blik = this.kam ? { yaw: this.kam.yaw + Math.PI, pitch: -this.kam.pitch } : bk ? { yaw: vanNr(bk), pitch: -.157 } : null; return { x: e[1], z: e[2], blik: bk ? vanNr(bk) : undefined, mik: mk ? vanMik(mk) : undefined, achter: !!(b & 1), spring: !!(b & 2), haak: !!(b & 4), spring1: !!(b & 8), dash1: !!(b & 16), rol1: !!(b & 32), haak1: !!(b & 64), haak0: !!(b & 1 << 24), sprint1: !!(b & 1 << 25), slaan1: !!(b & 1 << 26), ...(bl ? { blok: true, blok1: !!(bl & 1), blokY: vanMik(bl >> 1) } : {}), wek: !!(b & 1 << 31), wapen1: (b >> 27 & 15) === 15 ? 'vorig' : WAPENS[(b >> 27 & 15) - 1]?.id, mikt: sm ? { punt: v3(sm.p), lijf: sm.l >= 0 ? this.w.los[sm.l].rb : null } : undefined, doel: d ? { punt: v3(d.p), lijf: d.l >= 0 ? this.w.los[d.l].rb : null, half: d.h, n: d.n ? v3(d.n) : null, vlak: !!d.v, nabij: !!d.b, mis: !!d.m } : null };
  }
}
