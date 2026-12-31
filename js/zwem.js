// Zwemmen: de regels. Hij valt in het water, gaat kopje onder, komt boven en zwemt. Eruit kan alleen bij een rand: daar trekt hij zich op met springen.
// riool.js zegt waar er water is, hoe het stroomt en waar de randen zijn: water = { y, soort, stroom(x, z) -> { x, z }, rand(x, z) -> { x, y, z, n, af, P } of null }.
// Hoe het eruitziet staat in zwemhouding.js. Ook hier: hoe de krokodil hem vast heeft (gepakt).
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const ZWEM = {
  snel: 2.6, optrek: 7, slag: 6.2, slagT: .55, slagPauze: 1.15,                // m/s, hoe vlug hij op gang komt, de krachtslag (Dash): snelheid, hoe lang en hoe vaak
  hoog: { stil: -.36, zwemt: -.08 }, veer: 34, demp: 7.5,                       // waar zijn heupen hangen ten opzichte van het water, en hoe hij opdrijft
  bereik: 1.25, buffer: .35, optrekT: .74                                       // hoe dicht bij een rand hij moet zijn om hem te pakken, hoe lang een druk op springen telt, en hoe lang het optrekken duurt
};

export const ZwemRegels = {
  zwemIn(water) {
    const v = this.snel(), p = this.pos(); this.los(); this.aanvalWeg?.(); this.slag = this.steek = this.klap = this.blok = this.prik = null; this.klim = this.vl = this.boog = this.duik = this.vastP = this.sliding = this.mantel = this.trap = this.trapS = this.balk = this.rand = this.gang = null; this.dashT = this.zijT = this.superT = this.dashAf = this.uitloopT = 0; this.zweeft = false; this.sprintAan = false; this.vaartN = 0; if (this.rolT > 0 || this.laag) { this.stopRol(); this.zetLaag(false); } this.omverT = this.wankelT = 0; this.wens = this.wens3 = null;
    this.zwem = { t: 0, w: water, vx: v.x * .35, vz: v.z * .35, vy: Math.max(-7, v.y * .55), lig: 0, slagT: 9, spring: 0, rand: null, inp: 0 }; this.ev.push({ t: 'zwem', deel: 'in', pos: { x: p.x, y: water.y, z: p.z }, kracht: Math.abs(v.y) });
  },
  zwemUit() { this.zwem = null; },
  stapZwem(dt, i, p) {
    const z = this.zwem, W = z.w, C = ZWEM; z.t += dt; z.slagT += dt; z.spring -= dt; this.opGrond = false; this.grond = null; this.luchtT = .2; this.gesprongen = false; this.springBuf = this.rolBuf = 0; this.klok++; this.sprongT += dt; this.hadInp = false; const dood = !!this.flauw, mag = dood ? 0 : Math.min(1, Math.hypot(i.x, i.z)), inp = mag > .05 ? { x: i.x / Math.hypot(i.x, i.z), z: i.z / Math.hypot(i.x, i.z) } : null; z.inp = mag;
    // eruit: alleen bij een rand
    z.rand = !dood && z.t > .45 ? W.rand(p.x, p.z) : null; if (z.rand && z.rand.af > C.bereik) z.rand = null; if (i.spring1) z.spring = C.buffer; if (z.rand && z.spring > 0) return this.zwemKlim(z.rand, p); if (i.spring1) this.ev.push({ t: 'zwem', deel: 'nee' });
    // zwemmen: rustig op gang, en de stroom neemt hem mee. Dash is een krachtslag
    if (i.dash1 && z.slagT > C.slagPauze && !dood && z.t > .3) { z.slagT = 0; z.d = inp || { ...this.kijk }; this.ev.push({ t: 'zwem', deel: 'slag', pos: { x: p.x, y: W.y, z: p.z } }); }
    const kracht = z.slagT < C.slagT ? 1 - (z.slagT / C.slagT) ** 2 : 0, d = kracht > .4 ? z.d : inp, s = Math.max(C.snel * mag, C.slag * kracht), wx = d ? d.x * s : 0, wz = d ? d.z * s : 0, k = 1 - Math.exp(-(kracht > 0 ? 14 : C.optrek * .45) * dt); z.vx += (wx - z.vx) * k; z.vz += (wz - z.vz) * k; if (z.duw) { z.vx += z.duw.x; z.vz += z.duw.z; z.duw = null; }
    if (d) { const a = Math.atan2(this.kijk.x, this.kijk.z), b = Math.atan2(d.x, d.z), e = Math.atan2(Math.sin(b - a), Math.cos(b - a)), n = a + klem(e, -5.5 * dt, 5.5 * dt); this.kijk = { x: Math.sin(n), z: Math.cos(n) }; this.front = { ...this.kijk }; }
    z.lig += (glad(.25, 1.6, Math.hypot(z.vx, z.vz)) - z.lig) * (1 - Math.exp(-4 * dt)); const st = W.stroom?.(p.x, p.z) || { x: 0, z: 0 }, doel = W.y + (dood ? -1.5 : C.hoog.stil + (C.hoog.zwemt - C.hoog.stil) * z.lig + .03 * Math.sin(z.t * 2.2)); z.stroom = st;
    z.vy += ((doel - p.y) * C.veer - z.vy * C.demp) * dt; z.vy = klem(z.vy, -7, 4.2); this.lijf.setLinvel({ x: z.vx + st.x, y: z.vy, z: z.vz + st.z }, true);
  },
  // zich optrekken aan een rand. P = het stuk afval waar die rand aan zit: dan drijft het optrekken mee
  zwemKlim(r, p) {
    this.zwem = null; this.kijk = { x: -r.n.x, z: -r.n.z }; this.front = { ...this.kijk }; this.luchtDash = this.dubbel = true; this.mantel = { t: 0, T: ZWEM.optrekT, van: { ...p }, naar: { x: r.x - r.n.x * .62, y: (r.op ?? r.y) + .985, z: r.z - r.n.z * .62 }, rand: { x: r.x, y: r.y, z: r.z, n: { x: r.n.x, y: 0, z: r.n.z } }, vlot: r.P || null, zwem: true }; this.ev.push({ t: 'zwem', deel: 'uit', pos: { x: p.x, y: p.y + .4, z: p.z } });
  },
  // de krokodil heeft hem in zijn bek: hij hangt eraan vast tot hij gegooid wordt
  stapGepakt(dt, p, i) { const g = this.gepakt; g.t += dt; if (g.max && g.t > g.max) { this.gepakt = null; return; } /* niemand houdt hem nog vast */ if (g.max && i && (i.slaan1 || i.spring1 || i.dash1 || i.rol1)) g.druk = (g.druk || 0) + 1; /* losrukken uit de hand van de octopus */ this.opGrond = false; this.grond = null; this.luchtT = .2; this.gesprongen = false; this.sprongT += dt; this.klok++; const e = { x: g.pos.x - p.x, y: g.pos.y - p.y, z: g.pos.z - p.z }, l = Math.hypot(e.x, e.y, e.z), s = Math.min(45, l / dt) / (l || 1); this.lijf.setLinvel({ x: e.x * s, y: e.y * s, z: e.z * s }, true); },
  gooiWeg(v) { this.gepakt = null; this.zwem = null; this.sprongT = 0; this.luchtT = .1; this.luchtDash = this.dubbel = true; this.gesprongen = false; this.vrijT = Math.max(this.vrijT || 0, 1.6); const l = Math.hypot(v.x, v.z) || 1; this.kijk = { x: v.x / l, z: v.z / l }; this.front = { ...this.kijk }; this.lijf.setLinvel(v, true); this.ev.push({ t: 'zwem', deel: 'gegooid' }); }
};
