// Het geluid van het openingsfilmpje tot de film onder de grond gaat: de straat (S), de steeg (A) en de put (P), met de held (H, kreten C) en Kling (K) erin. Onderdeel van opening.js: hier staat alleen geluid, wat je ziet staat daar. Het stuk onder de grond hoort bij openriool.js.
// Elk geluid hangt aan een naam uit jacht.js (J), ontsnapping.js (V, PUT) of opening.js (T, DEKSEL, TREK), nooit aan een los getal: wordt een stuk langer, dan schuift het geluid mee.
// De boog: de straat is vol en vies, klap op klap. De klap in het vuilnis is het hardst en slaat alles weg: STIL 1. Vanaf het zwaailicht wordt het steeds drukker, tot zijn slam op het deksel. Daarna zakt alles weg tot alleen de bal nog rolt, met af en toe een druppel: STIL 2. Dan valt het deksel dicht als een kluis.
// Is een opname nog niet geladen, dan klinkt op die plek het oude gemaakte geluid (geluid.js). Nooit allebei.
import { V, PUT, PLEK, STAPPEN, KLINGSTRAAL, kling, kromme } from './ontsnapping.js';
import { STEEG as H } from './steeg.js';
import { J, KRAAM, WAGENS, camJacht, drone, taxi, wagen, wanneer } from './jacht.js';
import { T, DEKSEL, TREK, VLUCHT } from './opening.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, u) => a + (b - a) * u, plek = (x, y, z) => ({ x: H.x + x, y, z: H.z + z }), db = d => 10 ** (d / 20);
// de geluiden die hier doorlopen: gaat het beeld onder de grond, dan zijn ze in een keer weg
const LUSSEN = ['S01', 'S02', 'S03', 'S04', 'S07', 'S08', 'S15', 'A04', 'A07', 'A08', 'P04', 'K02'];
// zijn voetstappen op straat, op volgorde: dezelfde die ook spetteren
const PASSEN = [...STAPPEN.Left, ...STAPPEN.Right].filter(p => !p[5]?.los && !p[5]?.taxi).sort((a, b) => a[0] - b[0]);
// P07 is andersom opgenomen dan het beeld (de fluittoon van het vallende deksel wordt steeds zachter); P02 is al omgedraaid (geluid/bewerk.mjs) en sterft vanzelf weg. VORM = hoe hard de opname op elke tel is, in dB. Daarmee zet volg() hem recht. eind = tot hier is hij te gebruiken. Komt er een nieuwe opname, dan moet dit opnieuw gemeten worden
const VORM = { P02: { eind: 1.62, v: kromme([[0, -12], [.1, -15], [.4, -17], [.7, -18.5], [.9, -24], [1.2, -25], [1.4, -33], [1.6, -46]]) }, P07: { eind: 1.85, v: kromme([[0, -20], [.2, -14], [.5, -12], [1, -15], [1.4, -15], [1.6, -18], [1.8, -20], [1.95, -27]]) } };
// ---- wat er wanneer langs de camera schiet, in tellen van de jacht. x(j) = waar het is. Een sprong door een knip telt niet ----
let LANGS_ = null; const langs = () => LANGS_ ??= (() => {
  const s = .02, C = []; for (let j = 0; j < J.duur; j += s) C.push(camJacht(j).P[0]); const bij = x => { for (let i = 1; i < C.length; i++) if (Math.abs(C[i] - C[i - 1]) < 2 && (x((i - 1) * s) - C[i - 1]) * (x(i * s) - C[i]) <= 0) return i * s; return null; };
  /* gaat een wagen niet langs de camera, dan telt het moment dat de taxi langs hem schiet: dat hoor je verderop */ const W = WAGENS.map(W => { const j = bij(j => wagen(W, j).x), q = (J.eind + J.duur * J.vaart - W[0]) / (J.vaart + W[1]); return { W, j: j ?? q, dicht: j !== null }; }).filter(o => o.dicht || o.j > .3 && o.j < 10).sort((a, b) => a.j - b.j); W.filter(o => o.dicht).forEach((o, i) => { o.toeter = i % 2 === 0; });
  return { taxi: bij(j => taxi(j).x), drones: [0, 1, 2].map(i => bij(j => drone(i, j)[0])), wagens: W };
})();

export const straatGeluid = {
  // een los geluid, en anders het oude. Spoelt een proef de film vooruit (S.pauze), dan blijft het stil
  klink(id, hard, o, oud) { const { S } = this; if (S.pauze) return null; const q = S.klank.speel(id, hard, o); if (!q && !S.klank.kan(id)) oud?.(this.geluid); return q; },
  // een geluid dat doorloopt: elk beeld
  loopt(id, hard, o, oud) { const { S } = this; if (!S.pauze && !S.klank.lus(id, hard, o)) oud?.(this.geluid); },
  // de klap in een opname komt pas na top tellen. Zo valt hij precies op filmtijd t: hij begint eerder, ook als de tijd langzamer loopt. f krijgt hoeveel tellen hij nog moet wachten
  tref(t, id, top, f) { if (this.gedaan.has(id)) return; const e = (t - this.t) / Math.max(.05, this.tempo) - top / this.S.klank.snel; if (e < .02) { this.gedaan.add(id); f(Math.max(0, e)); } },
  // een tel lang gaan alle doorlopende geluiden omlaag, zodat een klap ruimte krijgt
  duik(k, d) { this.gk.duik = { k, tot: performance.now() + d * 1000 }; },
  // hoeveel hoger of lager iets klinkt omdat het op de camera af komt of wegvliegt
  langsToon(naam, p, dt) { const c = this.S.camera.position, D = this.gk.af, d = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z), q = D[naam] ??= { d, v: 0 }, v = (d - q.d) / Math.max(dt, .004); if (Math.abs(d - q.d) < 3) q.v += (klem(v, -45, 45) - q.v) * .25; q.d = d; return 1 / (1 + q.v / 210); },
  // een opname (VORM) de goede kant op laten lopen: wil = hoe hard hij nu hoort te zijn, in dB
  volg(id, wil) { const q = this.gk[id], a = this.S.praat.ac; if (!q?.s || !a) return; const p = (a.currentTime - q.t) * q.snel, V_ = VORM[id]; q.s.hard(p > V_.eind ? 0 : klem(db(wil - V_.v(p)[0]), 0, 4.5)); },
  vorm(id, toon, hard = .02) { const { S } = this, s = this.klink(id, hard, { toon }); this.gk[id] = { s, t: S.praat.ac?.currentTime || 0, snel: toon * S.klank.snel }; return s; },

  // ---------------- elk beeld ----------------
  klankStap(dt, t) {
    const { S } = this, K = S.klank; if (this.gk?.van !== this.gedaan) this.gk = { van: this.gedaan, af: {}, pas: 0, tikT: .7, drupT: .5 }; const g = this.gk;
    if (!this.steeg || t >= T.onder && !(t >= T.boven && t < T.riool)) { if (!g.onder) { g.onder = true; for (const n of LUSSEN) K.weg(n); } return; } g.onder = false;
    K.plek = t < T.klap + .35 ? 'straat' : 'steeg'; const e = dt / Math.max(.05, this.tempo); /* e = echte tijd */ if (g.duik && performance.now() < g.duik.tot) K.demp(g.duik.k); if (t < T.klap) this.straatKlank(dt, t); else this.steegKlank(dt, t, e, t >= T.boven);
  },
  // ---- deel 1: de achtervolging ----
  straatKlank(dt, t) {
    const { S } = this, K = S.klank, j = t - T.begin, st = this.steeg, c = S.camera.position, X = st.taxi.position, tx = plek(X.x, X.y, X.z), L = langs(), op = (q, id, f) => this.op(T.begin + q, id, f), tref = (q, id, top, f) => this.tref(T.begin + q, id, top, f), naast = z => ({ x: c.x, y: .9, z: H.z + z }), u = glad(T.slip, T.klap, t);
    const dorp = 1 - glad(wanneer(J.donker) - .3, wanneer(J.donker) + 1.8, j), stuk = glad(J.paal, J.paal + .14, j), toon = this.langsToon('taxi', tx, dt);
    // de vloer: regen, en de wijk zolang daar mensen staan. Daaronder de motor van de taxi, na de lantaarnpaal is hij stuk en sleept er ijzer over straat
    this.loopt('S01', .20); this.loopt('S02', .30 * dorp, {}, G => G.stad(.085 * glad(0, .5, j) * (1 - .75 * glad(9.5, 13, j)), 1100)); this.loopt('S03', .42 * (1 - stuk), { pos: tx, ver: 20, toon: toon * (1 + .10 * glad(J.wijk - .4, J.wijk + .2, j)) }, G => G.motor(.020 + .012 * glad(4.4, 5, j), 700 + 500 * stuk)); this.loopt('S04', .55 * stuk, { pos: tx, ver: 20, toon: toon * (1 + .22 * u) });
    this.loopt('S15', .36 * glad(J.paal + .05, J.paal + .25, j) * (1 - .6 * u) * (.62 + .38 * Math.sin(j * 6.1)), { pos: tx, ver: 14 });
    // de drones en de sirene erachteraan
    { let d = null, m = 1e9; for (const q of st.drones) { const p = plek(q.p.x, q.p.y, q.p.z), a = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z); if (a < m) { m = a; d = p; } } this.loopt('S07', .42, { pos: d, ver: 8, toon: this.langsToon('drone', d, dt) }); } this.loopt('S08', 5 * (t < T.slip ? this.sireneJacht(t) : .046 * (1 - .4 * u)), { dof: 3600 }, G => G.sirene(this.sireneJacht(t), 2100));
    // wat langs je oren schiet: de taxi, drie drones als wespen, en de andere wagens. Een paar toeteren, en dat is meteen weer achter je
    tref(L.taxi, 'g_langs', .36, na => this.klink('S05', .80, { na }, G => G.zoef(1, .8))); L.drones.forEach((q, i) => tref(q, 'g_drone' + i, [.32, .62, .60][i], na => this.klink('S06', [.50, .44, .40][i], { na, deel: [1, 0, 3][i], pos: naast(drone(i, q)[2]), ver: 9 }, G => G.zoef(.5, .55))));
    L.wagens.forEach((o, i) => { tref(o.j, 'g_wagen' + i, .24, na => this.klink('S09', .36, { na, pos: o.dicht ? naast(o.W[2]) : plek(wagen(o.W, o.j).x, .8, o.W[2]), ver: o.dicht ? 8 : 13 }, G => G.zoef(.45, .45))); if (o.toeter) tref(o.j + .10, 'g_toeter' + i, .36, na => this.klink('S10', .34, { na, pos: naast(o.W[2]), ver: 9 })); });
    // slippen, dwars door het kraampje, de lantaarnpaal, en dan de bocht die hij niet haalt
    op(J.wijk - .55, 'g_slip0', () => this.klink('S11', .50, {}, G => G.slip(.8, .7))); op(J.haal - .15, 'g_slip1', () => this.klink('S11', .52, {}, G => G.slip(.45, .6)));
    op(J.kraam - .16, 'g_gil', () => this.klink('S13', .46, { pos: naast(KRAAM.z), ver: 9 }, G => { G.stem(420, 330, .4, .05, { hz: 9, diep: .3, toon: 1500, ruis: .3, na: .13 }); G.stem(560, 380, .5, .04, { hz: 11, diep: .3, toon: 1700, ruis: .3, na: .25 }); })); op(J.kraam - .03, 'g_kraam', () => { this.duik(.55, .55); this.klink('S12', 1.05, {}, G => { G.klap(.8); G.kraak(.9); }); });
    tref(J.paal, 'g_paal', .03, na => { this.duik(.5, .30); this.klink('S14', 1.25, { na }, G => { G.klap(.9); G.blik(1); G.knetter(1); G.slip(.7, .9); }); }); this.op(T.slip - .05, 'g_bocht', () => this.klink('S16', .68, {}, G => G.slip()));
  },
  // ---- deel 2 en 3: de steeg en de put ----
  steegKlank(dt, t, e, straks) {
    const { S } = this, g = this.gk, K = S.klank, st = this.steeg, na = t - T.klap, c = S.camera.position, spring = this.springT || 1e9, raak = this.raak ? t - this.raakT : -1, klok = (id, f) => this.op(-1e9, id, f), tref = (q, id, top, f) => this.tref(q, id, top, f), wrak = plek(H.crash.x + .3, .7, H.crash.z + 1.8);
    // STIL 2: vanaf dat hij in het gat springt zakt alles weg, tot het deksel dichtvalt
    const stil = straks ? 0 : glad(T.gat - .9, T.gat + .5, t) * (1 - glad(T.dicht + .25, T.dicht + .9, t)), over = 1 - stil, jaagt = glad(V.licht - .15, V.licht + .5, t) * .6 + .4 * glad(V.om, V.kijk, t), los = straks ? .8 : 1 - .45 * glad(.3, 1.6, raak);
    // de klap in het vuilnis: alsof iemand daarna de stekker eruit trekt. Alles van de straat is in een keer weg
    klok('g_klap', () => { if (!S.pauze) K.stil(.03); this.klink('A01', 1.35, {}, G => G.klap()); this.klink('A02', .55, { na: .06 }); });
    // STIL 1: de wereld komt van heel ver en dof terug. Regen op vuilniszakken, een deksel dat uitrolt, heet ijzer dat tikt, en ver weg de sirene die voorbijschiet
    this.loopt('A07', (.15 * glad(.25, 1.9, na) + .05 * glad(V.licht, V.ren, t)) * (1 - .86 * stil) * los, { dof: mix(mix(430, 9500, glad(T.klap + .7, V.trap1 - .2, t) ** 2), 1500, stil) }); this.loopt('A08', .07 * glad(.6, 1.6, na) * over * (st.knipM.color.r > .5 ? 1 : .12), { pos: st.lampen[1].p, ver: 6, vlug: .02 });
    if (t < V.weg + .5) this.loopt('A04', .10 * glad(.4, 1.3, na) * (1 - .6 * glad(V.trap2, V.licht, t)) * (1 - glad(V.ruk, V.weg, t)), { pos: wrak, ver: 5, dof: mix(1800, 9000, glad(T.klap + .7, V.trap1 - .4, t)) }, G => G.sis((.030 + .018 * (1 - glad(V.trap1 - .8, V.trap1, t))) * glad(.4, .9, na) * (1 - .6 * glad(V.trap2, V.licht, t))));
    this.op(T.klap + .10, 'g_kat', () => this.klink('A06', .36, { pos: plek(2.45, 1.27, -9.4), ver: 9 })); this.op(T.klap + .14, 'g_mis', () => { g.mis = this.klink('A09', .22); }); if (g.mis) { g.mis.hard(.22 * (1 - glad(.8, 1.9, na))); if (na > 1.95) g.mis = null; }
    /* het deksel stuitert, rolt en valt om: st.rolStap in steeg.js */ this.op(T.klap + .52, 'g_dekseltje', () => this.klink('A03', .34, { toon: 1.08, pos: plek(1.2, .1, -17.6), ver: 9 }, G => G.tik(.35, 1700))); if (na > .9 && t < V.trap2 + 2 && (g.tikT -= e) < 0) { g.tikT = .55 + .7 * Math.random(); this.klink('A05', .06 + .07 * Math.random(), { pos: wrak, ver: 6 }); }
    // de sirenes en de drones. Ze zijn ver weg, komen terug als het zwaailicht de steeg in schijnt, en zitten tijdens het rennen in zijn nek
    const sir = .02 * glad(1.6, 2.6, na) + .05 * glad(V.trap1 - 1.8, V.trap1, t) + .15 * jaagt + .13 * glad(V.weg, V.ren + .5, t); this.loopt('S08', sir * los * (1 - .97 * stil), { dof: (mix(900, 700, glad(T.klap, V.trap1, t)) + 2400 * jaagt) * (1 - .6 * stil) }, G => G.sirene((.003 + .007 * glad(V.trap1 - 1.8, V.trap1, t) + .018 * jaagt) * (1 - .97 * stil), 700 + 1100 * jaagt));
    const trek = straks ? TREK.ruk.reduce((m, q) => Math.max(m, glad(q, q + .05, t - T.boven) * (1 - glad(q + .16, q + .30, t - T.boven))), 0) : 0, vrij = straks ? glad(TREK.los, TREK.los + .16, t - T.boven) : 0; { let d = null, m = 1e9; for (const q of st.drones) { const p = plek(q.p.x, q.p.y, q.p.z), a = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z); if (a < m) { m = a; d = p; } } this.loopt('S07', (.62 + .34 * glad(V.kijk, V.ren, t)) * (1 - .97 * stil) * los * (1 + .35 * trek), { pos: d, ver: 7.5, toon: this.langsToon('drone', d, dt) * (1 + .22 * trek + .40 * vrij) }, G => { if (straks) G.motor(.020 * glad(0, .3, t - T.boven) + .035 * trek, 420 + 1500 * trek); }); }
    if (straks) { /* boven: ze zijn te laat. De magneet klikt vast, twee rukken, en hij schiet los */ this.op(T.boven + TREK.vast, 'g_magneet', () => this.klink('P09', .60, {}, G => G.blik(.35))); TREK.ruk.forEach((q, i) => this.op(T.boven + q, 'g_rukdeksel' + i, () => this.klink('P10', .56 + .08 * i, {}, G => { G.blik(.28); G.klap(.10); }))); this.op(T.boven + TREK.los, 'g_losdeksel', () => this.klink('P11', .62, {}, G => G.blik(.6))); return; }
    // ---- hij trapt de deur eruit, springt, en zit vast aan het touw ----
    tref(V.trap1, 'g_trap1', .03, na => this.klink('A10', .66, { na }, G => { G.klap(.42); G.blik(.22); })); tref(V.trap2, 'g_trap2', .04, na => this.klink('A11', .80, { na }, G => { G.klap(.85); G.blik(.7); })); tref(V.land, 'g_land', .05, na => this.klink('A12', .46, { na }, G => G.klap(.14)));
    tref(V.strak, 'g_strak', .34, na => this.klink('A13', .48, { na }, G => { G.snap(.5); G.kraak(.2); })); tref(V.ruk, 'g_ruk', .16, na => { this.klink('A14', .66, { na }, G => { G.klap(.50); G.blik(.35); }); this.klink('C05', .56, { na: na + .18 }); }); this.op(V.licht, 'g_licht', () => this.klink('A15', .55, { pos: plek(1.5, 3, -24), ver: 14 }));
    this.op(V.trek1 - .28, 'g_trek1', () => { g.trek = this.klink('A16', .46, {}, G => G.kraak(.35)); }); this.op(V.laat1 + .06, 'g_laat1', () => { g.trek?.stop(.14); g.trek = null; }); this.op(V.trek2 - .30, 'g_trek2', () => { g.trek = this.klink('A16', .56, { toon: 1.12 }, G => G.kraak(.5)); }); this.op(V.scheur, 'g_trekuit', () => { g.trek?.stop(.03); g.trek = null; });
    tref(V.scheur, 'g_scheur', .21, na => this.klink('A17', .84, { na }, G => { G.snap(1.1); G.tik(1, 2600); G.zoef(.35, .3); G.scheur(1); })); tref(V.klets, 'g_munten', .12, na => this.klink('A18', .72, { na }, G => { G.klap(.45); G.munten(1); })); tref(V.plof, 'g_plof', .06, na => { this.klink('A19', .60, { na }, G => G.klap(.26)); this.klink('C04', .50, { na: na + .10 }); });
    // ---- rennen: stappen, munten, de vuilniszak, de schop, en met twee handen tegen de container ----
    while (g.pas < PASSEN.length && PASSEN[g.pas][0] <= t) { const p = PASSEN[g.pas++]; if (t - p[0] < .12 && !this.springT && Math.abs(p[0] - V.land) > .06) this.klink('H01', (p[0] > V.ren ? .17 : .11) * (.85 + .3 * Math.random()), { pos: plek(p[2], .05, p[3]), ver: 9 }); }
    for (const [q, k] of [[V.om, .06], [V.weg + .06, .09], [V.om2, .06], [V.duw + .12, .08]]) this.op(q, 'g_cape' + q, () => this.klink('H11', k)); if (this.gedaan.has('munten')) klok('g_doormunten', () => this.klink('A20', .46, {}, G => G.munten(.3)));
    tref(V.haak, 'g_haak', .03, na => this.klink('A21', .62, { na }, G => G.klap(.24))); tref(V.botst, 'g_botst', .05, na => { this.duik(.60, .4); this.klink('A22', .92, { na }, G => { G.klap(.75); G.blik(.45); }); this.klink('C04', .52, { na: na + .07 }); }); this.op(V.duw, 'g_duw', () => this.klink('A23', .34)); tref(V.zwaard, 'g_zwaard', .12, na => this.klink('H12', .36, { na }));
    // ---- de sprong en de slam: even inhouden bovenaan, en dan de voorhamer op het aambeeld ----
    if (this.springT) klok('g_sprong', () => { this.klink('H04', .30, { deel: Math.random() < .5 ? 0 : 2 /* de andere twee beginnen te laat */ }); this.klink('C01', .34); }); if (this.gedaan.has('nog eens')) klok('g_dubbel', () => { this.klink('H35', .36, { toon: 1.08 }); this.klink('H11', .10); }); const fase = S.held.klap?.fase; if (this.springT && fase === 'op') klok('g_hang', () => { this.duik(.45, .75); this.klink('H17', .34, { toon: 1.3, van: .40 }); }); if (this.springT && fase === 'neer') klok('g_neer', () => { this.klink('C02', .46); this.klink('H18', .30, { toon: 1.3, van: .12 }); });
    if (this.raak) klok('g_slam', () => { this.duik(.22, .55); this.klink('P01', 1.08, {}, G => { G.klap(1.05); G.blik(1); }); this.vorm('P02', 1.1); }); if (g.P02?.s) { const u = raak / (DEKSEL.erin + .1); if (u > 1.1) g.P02 = null; else this.volg('P02', mix(-17, -38, klem(u, 0, 1))); } if (this.val) klok('g_erin', () => this.klink('P03', .50));
    // ---- de bal bij het gat: hoe dichterbij, hoe stiller. Het gat ademt, een druppel, en Kling ----
    if (this.raak && !this.ligt) this.loopt('P04', .13 * glad(.2, 1.4, raak) * (1 - .55 * stil), { pos: plek(0, -.4, H.put), ver: 5 }); if (stil > .5 && t < T.dicht - 1.1 && (g.drupT -= e) < 0) { g.drupT = 1.5 + 1.1 * Math.random(); this.klink('R16', .13 + .06 * Math.random(), {}, G => G.drup(.4)); } this.balKlank(dt, t, e, stil);
    // ---- het deksel komt terug: je hoort hem eerder dan je hem ziet, steeds harder en lager, en dan het luik van een kluis ----
    if (this.raak && t < T.dicht) { tref(T.dicht, 'g_fluit', VORM.P07.eind / .72, () => { this.vorm('P07', .72); g.fluitT = t; }); if (g.P07?.s) this.volg('P07', mix(-42, -14, klem((t - g.fluitT) / (T.dicht - g.fluitT), 0, 1) ** .85)); if (!S.pauze && !K.kan('P07')) { const w = klem(1 - (T.dicht - t) / VLUCHT.hoor, 0, 1); this.geluid.fluit(.030 * w * w * w, mix(2300, 1050, w)); } }
    if (this.ligt) klok('g_dicht', () => { g.P07 = null; if (!S.pauze) { K.stil(.02); this.geluid.fluit(0); } this.klink('P08', 1.38, {}, G => { G.klap(1.35); G.blik(1); }); });
  },
  // Kling als dode bal: zijn noot hoor je voor het eerst als hij geschopt wordt, daarna bij elke stuiter. Hij rolt steeds langzamer uit, kruipt over de ijzeren rand, zijn lichtjes gaan aan, klik klik, en dan valt hij
  balKlank(dt, t, e, stil) {
    const g = this.gk, q = kling(t), o = g.bal; g.bal = q; if (!q || !o || t < V.schop) return; const p = plek(q.x, q.y, q.z), v = Math.hypot(q.x - o.x, q.z - o.z) / Math.max(e, .002), laag = q.y - KLINGSTRAAL < .03, was = o.y - KLINGSTRAAL < .03, P = PUT, am = (P.ant[0] + P.ant[1]) / 2;
    this.op(V.schop, 'g_schop', () => this.klink('K01', .60, { deel: 0 }, G => G.tik(1, 900))); g.top = laag ? 0 : Math.max(g.top || 0, q.y - KLINGSTRAAL); if (laag && !was && t < P.om) { g.stuit = (g.stuit || 0) + 1; this.klink('K01', [.30, .17][g.stuit - 1] ?? .12, { deel: 1 + g.stuit % 3, pos: p, ver: 9 }, G => G.tik(.45, 1500)); }
    g.v = (g.v ?? v) + (v - (g.v ?? v)) * (1 - Math.exp(-12 * e)); if (laag && t < P.stil) this.loopt('K02', mix(.30, .68, stil) * klem(g.v / 1.1, 0, 1) ** .6 * (1 - glad(P.om, P.stil, t)), { pos: p, ver: 4.5, toon: mix(.84, 1.12, klem(g.v / 2.4, 0, 1)) });
    this.op(P.om - .04, 'g_rand', () => { this.klink('K01', .12, { deel: 3 }); g.schraap = this.klink('P05', .30, {}, G => G.tik(1, 900)); }); this.op(P.stil + .08, 'g_randuit', () => { g.schraap?.stop(.25); g.schraap = null; });
    const lamp = P.lamp; this.op(lamp[0], 'g_lamp', () => this.klink('K03', .34)); if (t > lamp[0] && !this.S.pauze && !this.S.klank.kan('K03')) this.geluid.zoem(.012 * glad(lamp[0], lamp[1], t) * (1 - glad(P.los, P.weg + .1, t)), mix(170, 420, glad(lamp[0], lamp[1], t))); this.tref(P.ant[0] + .07, 'g_ant1', .32, na => this.klink('K04', .30, { na, deel: 1 }, G => G.tik(.8, 2500))); this.tref(am + .09, 'g_ant2', .42, na => this.klink('K04', .36, { na, deel: 3, toon: 1.10 }, G => G.tik(1, 3150)));
    this.op(P.kiep + .16, 'g_kiep', () => { g.schraap = this.klink('P05', .20, { toon: 1.6 }, G => G.tik(.5, 800)); }); this.op(P.los, 'g_los', () => { g.schraap?.stop(.03); g.schraap = null; this.klink('P06', .36); });
  }
};
