// De loge boven het hek van de vechtkuil: Don op zijn stoel, Pinch op een kist, Vinnie en Sledge aan de reling. Het zijn dezelfde personages als in de bar (kroegspel.js), hier alleen neergezet en geregisseerd: wie iets zegt beweegt woord voor woord mee.
// Ook het zeggen zelf staat hier: zeg(id, voor) zegt een zin uit kooitekst.js, en pas als er niets belangrijkers bezig is.
import { v3, klem } from './rioolbak.js';
import { mix } from './plek.js';
import { meepraten } from './winkelcam.js';
import { sta, zit } from './zetel.js';
import { KOOI as K, PLAATS } from './kooi.js';
import { BOE, HOE, JUICH, RUST, Z } from './kooitekst.js';
const STEM = { vinnie: 'slang', sledge: 'hamerhaai', don: 'smolder', pinch: 'pinch', kling: 'kling', held: 'held' }, IEDER = ['don', 'pinch', 'sledge', 'vinnie'];
export const STAAT = { don: { x: .15, z: -11.98, yaw: 0 } }; // waar Don staat als hij de menigte toespreekt: vooraan, bij de reling
export class Loge {
  constructor(spel) { this.spel = spel; this.S = spel.S; this.mee = {}; this.hoofd = v3(); this.terug = {}; this.boos = 0; }
  get wie() { return this.S.plekken?.L.kroeg?.wie || {}; }
  haal() { return this.S.plekken?.L.kroeg?.haal?.() || Promise.resolve(); }
  wer(p) { return this.spel.wer(v3(p.x, p.y, p.z)); }
  // ---------------- op hun plek en weer weg ----------------
  in(staat = false) {
    const { S } = this, d = S.don, P = S.pinch; this.mee = {}; this.terug = {}; this.trekT = 5; this.boos = 0; this.aan = true; if (d) { if (!this.dt_) this.dt_ = { p: d.p.clone(), yaw: d.yaw, thuis: d.thuis }; d.regie = { yaw: 0, v: 0, wind: 0, na() {}, stap() {} }; d.film = true; d.zegt = null; d.trek = null; d.x.lach = 0; d.donker = 0; d.toon(true); for (const c of d.vast) c.setEnabled(false); this.donStaat(staat); d.hand(0, 'sigrust'); d.hand(1, 'laag'); }
    if (P) { P.w.visible = true; P.zegt = null; P.donker = 0; P.neer(this.wer(PLAATS.pinch), PLAATS.pinch.yaw); P.pas = () => {}; } this.zetWie(); for (const n of IEDER) this.doe(n, RUST[n]);
  }
  zetWie() { const { vinnie: v, sledge: h } = this.wie; if (v && !v.aan_) { v.aan_ = true; v.toon(true); v.kalm(); v.glas?.(false); v.neer(this.wer(PLAATS.vinnie), PLAATS.vinnie.yaw); this.doe('vinnie', RUST.vinnie); } if (h && !h.aan_) { h.aan_ = true; h.toon(true); h.kalm(); h.grijp?.(null); if (h.zetel) sta(h, this.wer(PLAATS.sledge), PLAATS.sledge.yaw); h.neer(this.wer(PLAATS.sledge), PLAATS.sledge.yaw); this.doe('sledge', RUST.sledge); } }
  donStaat(ja) { const d = this.S.don; if (!d) return; this.staat = ja; if (ja) { const q = STAAT.don; sta(d, this.wer({ x: q.x, y: K.loge.y, z: q.z }), q.yaw); } else { const q = PLAATS.don, p = this.wer(q); zit(d, { ...q, x: p.x, y: p.y, z: p.z, vloer: q.vloer + this.spel.OFF.y }); } d.regie.yaw = d.yaw; }
  uit() {
    const { S } = this, d = S.don, P = S.pinch, o = this.dt_; this.aan = false; if (d && o) { d.regie = null; d.film = false; d.zegt = null; delete d.thuis; d.zetel = null; if (d.jas) d.jas.steun = null; d.stap(0, false, S.camera); d.p.copy(o.p); d.yaw = o.yaw; d.wil = { gez: 'verveeld', kop: [0, 0, 0], lijf: 0, kijk: null }; d.hand(0, 'zak'); d.hand(1, 'zak'); for (const v of d.voet) { v.p.copy(d.thuis(v.s)); v.yaw = d.yaw; v.u = 1; v.zw = false; } this.dt_ = null; } if (P) P.w.visible = false; for (const n of ['vinnie', 'sledge']) { const q = this.wie[n]; if (q) { q.aan_ = false; q.grijp?.(null); q.toon(false); } }
  }
  // ---------------- wie wat doet ----------------
  doe(n, g) { const q = { ...g }; if (n === 'don') { this.S.don?.doeStap(q); return; } if (q.kijk === 'held') q.kijk = n === 'pinch' ? this.hoofd : () => this.hoofd; if (n === 'pinch') { this.S.pinch?.doe(q); return; } this.wie[n]?.doe(q); }
  // allemaal tegelijk iets doen, en na T tellen weer gewoon
  allen(L, T = 2.4) { for (const [n, g] of L) { if (this.mee[n]) continue; this.doe(n, g); this.terug[n] = T * (.8 + Math.random() * .5); } }
  juich() { this.allen(JUICH); } boe() { this.allen(BOE); }
  begint(id, q) {
    const [n, t, g = []] = Z[id]; delete this.terug[n]; if (n === 'held') { this.gezicht = { q, g, i: 0, plek: this.plekken(t, g) }; return; } if (n === 'vinnie' || n === 'sledge') { const p = this.wie[n]; if (p) meepraten(p, { t, g: g.map(([w, a]) => [w, a.kijk === 'held' ? { ...a, kijk: () => this.hoofd } : a]) }, q); this.mee[n] = { q, g: [], i: 0, plek: [] }; return; }
    if (n !== 'don' && n !== 'pinch') return; this.mee[n] = { q, i: 0, g, plek: this.plekken(t, g) }; if (n === 'don') { if (this.S.don) this.S.don.zegt = { z: { t, g: [] }, q, soort: 'film', i: 0, t: 0, plek: [] }; } else if (this.S.pinch) this.S.pinch.zegt = q;
  }
  plekken(t, g) { let van = 0; return g.map(([w]) => { const i = t.indexOf(w, van); van = i < 0 ? van : i + 1; return Math.max(0, i); }); }
  stap(dt) {
    this.beurt(dt); const { S } = this, h = S.held.pos(); this.hoofd.set(h.x, h.y + .62, h.z); this.zetWie(); for (const n in this.mee) { const m = this.mee[n]; if (!m) continue; const nu = S.praat.nu === m.q || S.praat.bij === m.q, k = nu ? m.q.n : S.praat.rij.includes(m.q) ? -1 : 1e9; while (m.i < m.g.length && k >= m.plek[m.i]) this.doe(n, m.g[m.i++][1]); if (k === 1e9) { this.mee[n] = null; this.terug[n] = 1.4; } }
    for (const n in this.terug) if ((this.terug[n] -= dt) <= 0) { delete this.terug[n]; this.doe(n, RUST[n]); if (n === 'don' && S.don) { S.don.wil.kijk = null; S.don.x.lach = 0; S.don.hand(1, 'laag'); S.don.hand(0, 'sigrust'); } }
    if (S.pinch) S.pinch.zet(this.wer(PLAATS.pinch), PLAATS.pinch.yaw, 0); if (S.don && !S.don.zegt && !S.don.trek && !this.mee.don && (this.trekT -= dt) <= 0) { S.don.trek = { t: 0 }; this.trekT = 9 + Math.random() * 7; }
    /* zijn eigen gezicht: hoe kwaad hij het zegt, en even daarna nog */ const G = this.gezicht; let w = 0; if (G) { const nu = S.praat.nu === G.q || S.praat.bij === G.q; if (nu) { while (G.i < G.g.length && G.q.n >= G.plek[G.i]) this.boosW = G.g[G.i++][1].boos; w = this.boosW ?? .3; } else if (!S.praat.rij.includes(G.q)) this.gezicht = null; } this.boos += (w - this.boos) * (1 - Math.exp(-(w > this.boos ? 14 : 1.6) * dt)); if (this.boos > .02 && S.fig) { S.fig.fr = Math.max(S.fig.fr || 0, 1.55 * this.boos); S.fig.la = 0; S.fig.bijt = Math.max(S.fig.bijt || 0, .55 * this.boos); }
  }
  // hoog in de loge hoeft niet elk beeld: in een film wel, kijk je naar ze dan om het beeld, en met je rug naar ze toe een enkele keer. nuT = hoeveel tijd ze dit beeld verder gaan (0 = ze slaan over)
  beurt(dt) { const { S } = this, c = S.camera, m = this.midP ??= this.wer({ x: 0, y: K.loge.y + 1.3, z: (STAAT.don.z + PLAATS.pinch.z) / 2 }).clone(), e = c.matrixWorld.elements, x = m.x - c.position.x, y = m.y - c.position.y, z = m.z - c.position.z, zie = -(x * e[8] + y * e[9] + z * e[10]) > .5 * Math.hypot(x, y, z), n = S.riool.film ? 1 : zie ? 2 : 8; this.tel = (this.tel || 0) + 1; this.spaar = (this.spaar || 0) + dt; if (this.tel % n) this.nuT = 0; else { this.nuT = n > 1 ? Math.min(.05, this.spaar) : dt; this.spaar = 0; } }
  erna(dt) { const { S } = this; dt = this.nuT ?? dt; if (dt <= 0 && !S.riool.film) return; for (const n of ['vinnie', 'sledge']) if (this.wie[n]?.aan_) this.wie[n].stap(dt, S.camera); if (S.pinch) S.pinch.stap(dt, S.camera); }
  // ---------------- praten ----------------
  // voor: 5 = nu meteen nodig, 4 = belangrijk, 3 = zijn eigen kwaadheid en de rest van Kling, 2 = de mobsters. Is er iets bezig dat minstens zo belangrijk is, dan komt deze niet (null), en de aanroeper probeert het straks nog eens. Kling en de held kappen de mobsters nooit af: ze wachten tot die klaar zijn, en met dring praten ze erdoorheen (praat.js: mag)
  zeg(id, voor = 3, hoe = 0, meer = {}) { const { praat } = this.S, [n, t] = Z[id], wie = STEM[n], o = { wie, voor, dring: false, ...meer }; if (hoe !== 'zeker') { const e = praat.van(wie); if (e && e.voor >= voor && !this.klaar(e)) return null; for (const a of [praat.nu, praat.bij]) if (a && this.klaar(a)) a.uit = true; if (!praat.mag({ ...o, hard: o.dring })) return null; } const q = praat.zeg(t, HOE[id] || (n === 'held' || n === 'kling' ? 'gewoon' : STEM[n]), o); if (hoe === 'zeker' && praat.nu !== q) { praat.rij = praat.rij.filter(a => a !== q); if (praat.bij) praat.weg(praat.bij); praat.begin(q); } q.id = id; this.begint(id, q); this.laatst = id; (this.gezegd ??= []).push(id); return q; }
  // is een zin echt klaar? Met een opname als hij uitgesproken is, zonder als je hem hebt kunnen lezen
  klaar(q) { const { praat, stem } = this.S; if (!q) return true; if (praat.rij.includes(q)) return false; if (praat.nu !== q && praat.bij !== q) return true; return q.stem ? (stem?.rest(q) ?? 0) <= .03 : q.t > .55 + q.tekst.length / 16; }
  // hoe lang een zin ongeveer duurt
  duur(id) { const [n, t] = Z[id]; return this.S.stem?.duur?.(STEM[n], t) || .55 + t.length / 16; }
}
export { klem, mix, IEDER };
