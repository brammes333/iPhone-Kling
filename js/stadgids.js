// Kling als gids in de stad (S.stad.gids): hij vliegt voor je uit naar het volgende punt van de weg, wacht daar op je, en schuift vanzelf door zodra je in de buurt komt. Hij zegt alleen iets als er iets nieuws komt. Met pijltje omhoog vraag je het hem alsnog.
// Waarheen: de plek die je op de kaart hebt aangevinkt (S.plekken.s.wil), en anders het doel van het verhaal (S.stad.taak). Hier staan ook de plekken op de kaart, en of je er al geweest bent (S.plekken.s.geweest).
import { CFG } from './fysica.js';
import { KLINGROUTE, PLEKKEN, WINKEL } from './stadkaart.js';
import { Route } from './stadroute.js';
import { Klus, nieuw } from './knip.js';
import * as THUIS from './stadthuis.js';
import * as KROEG from './stadkroeg.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), P_ = id => PLEKKEN.find(q => q.id === id), W = WINKEL.deur, n = WINKEL.n;
// dicht = wanneer je er nog niet in kunt (dan brengt Kling je er wel heen). zelf = je bent er pas echt geweest als het spel dat zegt (erin()), anders telt er langslopen. r = zo dichtbij ben je er
export const OPKAART = [
  { id: 'thuis', naam: 'Home', x: 11, z: 70.5, y: -10.3, r: 9, zelf: true },
  { id: 'winkel', naam: 'Cells & Blades', x: W.x + n[0] * 1.6, z: W.z + n[1] * 1.6, y: W.y, r: 5, zelf: true, dicht: s => !s.lift },
  { id: 'tuin', naam: 'The garden', x: P_('tuin').x, z: -57, y: 5, r: 7, zelf: true, dicht: s => !s.klus || s.spin },
  { id: 'kroeg', naam: 'Definitely Not Here', x: 64.6, z: P_('kroeg').z, y: .5, r: 6, zelf: true, dicht: s => !s.spin || !s.cam && !s.kroeg },
  { id: 'plein', naam: 'Market Square', x: P_('plein').x, z: P_('plein').z, y: 3.2, r: 9 },
  { id: 'ruine', naam: 'The Old Flat', x: P_('ruine').x, z: P_('ruine').z, y: 5, r: 10 },
  { id: 'krater', naam: 'The Crater', x: 60.5, z: -27, y: 1.8, r: 8 },
  { id: 'station', naam: 'Broken Track', x: 78, z: -24, y: 1.8, r: 9 }
];
// waarom jullie daarheen gaan: dat zegt Kling de eerste keer dat je om raad vraagt, en als je ergens te vroeg voor een dichte deur staat
export const DAKPRAAT = [
  ['dak1', 9, [{ t: 'What was it like here? Before?', soort: 'ernst' }, { wie: 'held', t: 'Loud. Everybody was always shouting about something. Soup. Football. Love.', wacht: .3 }, { t: 'And now?', soort: 'gewoon' }, { wie: 'held', t: 'Now I miss the shouting.', wacht: .4, na: .5 }, { t: 'I can shout for you. I am very good at it.', soort: 'blij' }, { wie: 'held', t: 'I noticed.', wacht: .2 }]],
  ['dak2', 4, [{ t: 'Why do you live under the city, and not up here?', soort: 'gewoon' }, { wie: 'held', t: 'Up here, they look down. Nobody ever looks under a bridge.', wacht: .3 }, { t: 'I did not look either. I just fell on your head.', soort: 'grap' }, { wie: 'held', t: 'Best thing that hit me all year.', wacht: .3 }]]
];
export const WAAROM = { thuis: 'First we go home. Under the bridge. Follow me!', lift: 'First we need money. And I know a lizard who needs a hand. Over the roofs, follow me!', winkel: 'Maybe we should talk to Cam Leon first. He has a job for us!', tuin: 'We have a job to do. The garden, remember? Tomatoes. Spiders. Follow me!', cam: 'The mobsters can wait. First we go back to Cam Leon. He owes us money!', boven: 'Don is waiting for us upstairs. Back to the bar, follow me!' };
export const GIDS = { bij: 5.2, dak: 3.4, hoog: 1.75, snel: 15, weg: 15, kijk: 7 }; // bij: zo dicht bij het punt schuift hij door (op een dak: dak), snel: hoe hard hij vliegt, weg: zo ver van de weg af zoekt hij een nieuwe
export class Gids {
  constructor(stad) { this.stad = stad; this.S = stad.S; this.wis(); }
  wis() { this.verteld = this.gevraagd = null; this.R = null; this.i = 0; this.voor = undefined; this.af = 0; this.stilT = 0; this.k = null; if (this.S.kling) this.S.kling.leid = null; }
  get s() { return this.S.plekken?.s || {}; }
  // een plek van de kaart, of een plek van de missie van Don: die staat niet op de kaart
  plek(id) { return OPKAART.find(q => q.id === id) || this.stad.missie?.plek_(id); }
  was(id) { return (this.s.geweest || []).includes(id); }
  // ben je er al eens geweest? De eigenaar wil dat: naar een plek die je kent vliegt hij niet meer uit zichzelf vooruit, dan zoek je het zelf uit. Vraag je het hem, of vink je hem aan op de kaart, dan gaat hij wel voor, tot je er bent
  kent(id) { const s = this.s; return this.was(id) || !!{ thuis: s.brug, winkel: s.lift, tuin: s.spin, kroeg: s.kroeg }[id]; }
  leidt(id) { return !this.kent(id) || this.s.wil === id || this.gevraagd === id; }
  // je bent er nu echt geweest
  erin(id) { if (!OPKAART.some(q => q.id === id)) return; const g = this.s.geweest || [], q = {}; if (!g.includes(id)) q.geweest = [...g, id]; if (this.s.wil === id) q.wil = null; if (Object.keys(q).length) this.S.plekken.bewaar(q); }
  // aan- of uitvinken op de kaart
  vink(id) { this.S.plekken.bewaar({ wil: this.s.wil === id ? null : id }); this.R = null; this.voor = this.er = undefined; this.zoekT = 0; }
  // waar het verhaal heen wil: een plek van de kaart, of null
  get verhaal() { const m = this.stad.missie?.doel; if (m) return m.id; /* de missie van Don (stadmissie.js) */ const t = this.stad.taak; return t === 'lift' || t === 'cam' ? 'winkel' : t === 'vrij' ? (this.boven ? 'kroeg' : this.s.kroeg || this.stad.moment !== 'avond' ? null : 'kroeg') : t; }
  // de neushoorn is verslagen: Don wacht boven de bar
  get boven() { return !!this.s.kooi && !this.s.plan; }
  // waar hij nu heen gaat
  get doel() { return this.s.wil || (this.S.plekken?.reeks || this.stad.moment === 'avond' || this.s.brug ? this.verhaal : null); }
  // het net waar de weg op gezocht wordt: een keer meten, als de stad er staat
  get net() { const { S, stad } = this, O = stad.OFF; if (this.net_?.goed) return this.net_; if (this.netK) { this.netK.alles(); this.netK = null; if (this.net_?.goed) return this.net_; } return this.net_ = new Route(...this.meters(O)); }
  meters(O) { const { S } = this; return [(x, y, z) => { const r = S.world.castRay(new S.RAP.Ray({ x: x + O.x, y: y + 2.2 + O.y, z: z + O.z }, { x: 0, y: -1, z: 0 }), 3.4, true, undefined, undefined, undefined, S.held.lijf); return r && r.timeOfImpact > .6 ? y + 2.2 - r.timeOfImpact : null; }, (a, b) => { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, L = Math.hypot(X, Y, Z); return !!S.world.castRay(new S.RAP.Ray({ x: a.x + O.x, y: a.y + 1.05 + O.y, z: a.z + O.z }, { x: X / L, y: Y / L, z: Z / L }), L, true, undefined, undefined, undefined, S.held.lijf); }]; }
  // zolang het net er nog niet is, elk beeld een hapje: dan staat het beeld niet stil als Kling voor het eerst de weg wijst. haast = hij wacht erop
  netHap(haast) { if (this.net_?.goed || (this.netT = (this.netT ?? .5) - 1 / 60) > 0) return; const O = this.stad.OFF, G = this; this.netK ??= new Klus((function* () { G.net_ = yield* nieuw(Route, ...G.meters(O)); })()); this.netK.stap(haast ? 5 : 1.5); if (this.netK.klaar) { this.netK = null; this.netT = 1; } }
  // de punten van hier naar een plek van de kaart: { x, y, z, doe, dak }
  weg(id, p = this.voet) {
    const q = this.plek(id); if (!q) return null; if (q.weg) return q.weg(this, p); const D = KLINGROUTE; if (id === 'winkel' && !this.s.lift) { /* de eerste keer over de daken */ let b = 1e9, i = 0; D.forEach((r, j) => { const d = Math.hypot(r.x - p.x, (r.y - p.y) * 1.8, r.z - p.z); if (d < b) { b = d; i = j; } }); const dak = D.map((r, j) => ({ ...r, dak: j > 5 })); if (b < 4 || p.y > hoogste(p) + 3) return dak.slice(i); const S_ = Math.max(0, D.findIndex(r => /Pipe Alley/.test(r.wat || ''))), R = this.net.zoek(p, D[S_]); return R ? [...this.net.punten(R), ...dak.slice(S_)] : dak; }
    if (id === 'thuis' && this.stad.taak === 'thuis' && THUIS.WEG) return THUIS.WEG.map(([x, z, y]) => ({ x, z, y: y ?? -10.3 })); const e = id === 'kroeg' && KROEG.DEUR ? { ...q, z: KROEG.DEUR.z ?? q.z } : q, R = this.net.zoek(p, e); return R && this.net.punten(R);
  }
  get voet() { const p = this.stad.p; return { x: p.x, y: p.y, z: p.z }; }
  // elk beeld
  stap(dt) {
    const { S, stad } = this, K = S.kling, h = S.held, p = this.voet; this.t = (this.t || 0) + dt; this.netHap(false); if ((this.kijkT = (this.kijkT || 0) - dt) < 0) { this.kijkT = .4; for (const q of OPKAART) if (!q.zelf && Math.hypot(q.x - p.x, q.z - p.z) < q.r && Math.abs(q.y - p.y) < 5 && !S.riool.film) this.erin(q.id); }
    const id = this.doel, vrij = id && this.leidt(id) && !S.riool.film && !stad.rit.op && !h.flauw && !S.kijkje && !stad.gidsStil && !K.baan && !K.vast && !K.dood; if (!vrij) { K.leid = null; this.k = null; if (!id || !this.leidt(id)) this.R = null; return; }
    if (this.voor !== id) { this.voor = id; this.R = null; this.nieuw = true; } if (!this.R) { if ((this.zoekT = (this.zoekT || 0) - dt) > 0) return; if (!this.net_?.goed && this.netK) { this.netHap(true); return; } this.zoekT = 1.2; this.R = this.weg(id, p); this.i = 0; this.af = 0; if (!this.R?.length) { this.R = null; K.leid = null; return; } while (this.i < this.R.length - 1 && this.dicht(this.R[this.i], p)) this.i++; }
    const R = this.R, d = q => Math.hypot(q.x - p.x, q.z - p.z); /* ben je bij een punt, ook als je er al een paar voorbij bent, dan schuift hij door */ for (let j = Math.min(R.length - 1, this.i + 4); j >= this.i; j--) if (this.dicht(R[j], p)) { this.i = j + 1; this.af = 0; break; }
    if (this.i >= R.length) { this.klaar(id); return; } const a = R[this.i], v = R[this.i - 1]; /* op het dak, onderweg naar de lift, praten ze over hoe het hier vroeger was */ if (a.dak && !this.s.lift && h.opGrond && !S.praat.nu && !S.praten.bezig) for (const [k, n, L] of DAKPRAAT) if (this.i >= R.length - n && !this.gezien_?.has(k)) { (this.gezien_ ??= new Set()).add(k); S.praten.begin(L.map(q => ({ ...q })), { over: false }); break; } /* te ver van de weg: opnieuw zoeken vanaf hier */ { let l = d(a); if (v) { const X = a.x - v.x, Z = a.z - v.z, L = X * X + Z * Z || 1, u = klem(((p.x - v.x) * X + (p.z - v.z) * Z) / L, 0, 1); l = Math.min(l, Math.hypot(p.x - v.x - X * u, p.z - v.z - Z * u)); } const laag = a.dak && p.y < a.y - 4.5 && h.opGrond; this.af = l > GIDS.weg || laag ? this.af + dt : 0; if (this.af > 1.6) { this.R = null; this.zoekT = 0; return; } }
    /* zijn plek: boven het punt, maar nooit verder weg dan je hem ziet */ const doe = R[this.i].doe === 'haak' || v?.doe === 'haak', T_ = { x: a.x, y: a.y + GIDS.hoog + (a.dak ? .15 : 0), z: a.z }, l = d(a), ver = 17; if (l > ver) { const u = ver / l; T_.x = p.x + (a.x - p.x) * u; T_.z = p.z + (a.z - p.z) * u; T_.y = p.y + (a.y - p.y) * u + GIDS.hoog; }
    const O = stad.OFF; this.k ??= { x: K.p.x - O.x, y: K.p.y - O.y, z: K.p.z - O.z }; const k = this.k, X = T_.x - k.x, Y = T_.y - k.y, Z = T_.z - k.z, L = Math.hypot(X, Y, Z), s = Math.min(L, (GIDS.snel + Math.hypot(h.snel().x, h.snel().z) * .6) * dt * klem(L / 1.6, .12, 1)); if (L > 1e-4) { k.x += X / L * s; k.y += Y / L * s; k.z += Z / L * s; } const wacht = L < 1.2; this.stilT = wacht ? this.stilT + dt : 0;
    const e = K.leid ??= { p: { x: 0, y: 0, z: 0 } }, q = this.t; e.p.x = k.x + O.x + (wacht ? .16 * Math.sin(q * 1.3) : 0); e.p.y = k.y + O.y + .12 * Math.sin(q * 2.3); e.p.z = k.z + O.z + (wacht ? .16 * Math.cos(q * 1.1) : 0); e.wacht = this.stilT > .35; /* hij wacht: dan kijkt hij naar je om */ e.doe = doe;
  }
  dicht(q, p) { return Math.hypot(q.x - p.x, q.z - p.z) < (q.dak ? GIDS.dak : GIDS.bij) && Math.abs(q.y - p.y) < (q.dak ? 1.6 : 3.2); }
  // aangekomen
  klaar(id) {
    const { S, stad, s } = this, q = this.plek(id), wil = s.wil === id; S.kling.leid = null; this.k = null; if (this.gevraagd === id) this.gevraagd = null; if (this.er === id) return; if (wil) { S.plekken.bewaar({ wil: null }); this.voor = undefined; this.R = null; if (id === this.verhaal) return; const dicht = q.dicht?.(s); if (!q.zelf) this.erin(id); stad.zeg(dicht ? 'Here it is! But it is closed. Something else comes first.' : id === 'thuis' ? 'Home. It still smells like home, too.' : `Here we are! ${q.naam}.`, dicht ? 'gewoon' : 'blij', { voor: 2 }); } else { this.er = id; }
  }
  // waarom jullie daarheen gaan: een keer per doel, of als je te vroeg ergens aanklopt (steeds). Ben je er al bijna, dan zegt de plek zelf iets beters
  reden(steeds = false) { const { stad } = this, t = this.boven && stad.taak === 'vrij' ? 'boven' : stad.taak, id = this.verhaal, q = this.plek(id), p = this.voet; if (!WAAROM[t] || !q || !steeds && (this.verteld === t || this.doel !== id || Math.hypot(q.x - p.x, q.z - p.z) < 14)) return false; this.verteld = t; this.gevraagd = id; stad.zeg(WAAROM[t], 'gewoon', { voor: 3 }); if (!this.R) { this.zoekT = 0; this.stap(1e-3); } const a = this.R?.[Math.min(this.i, this.R.length - 1)], O = stad.OFF; if (a) this.S.kling.wijs({ x: a.x + O.x, y: a.y + O.y + 1.3, z: a.z + O.z }, 3.4, .9, 'plat'); else this.S.kling.licht(1.8); return true; }
  // pijltje omhoog: hij zegt waar je heen gaat en licht op
  raad() {
    const { S, stad } = this, id = this.doel, K = S.kling, q = this.plek(id); this.er = null; if (!q) { stad.zeg('We can go anywhere! Pick a place on the map, and I show you the way.', 'blij', { voor: 3 }); K.licht(1.6); return true; } this.gevraagd = id; if (!this.R) { this.zoekT = 0; this.stap(1e-3); } const a = this.R?.[Math.min(this.i, this.R.length - 1)]; if (!a) return false;
    const naam = this.was(id) ? q.naam : null, doe = this.R[this.i - 1]?.doe || a.doe, dakweg = id === 'winkel' && !this.s.lift; stad.zeg(a.hek ? 'Over the fence! Jump, and jump again in the air.' : doe === 'haak' ? 'See the green ring? Hook it, and swing across the street!' : doe === 'spring' && a.dak ? 'Up there! Jump, and jump again in the air if you need it.' : dakweg && !a.dak ? 'We go over the roofs. The way up is in an alley, follow me!' : dakweg ? 'This way! Follow me over the roofs.' : naam ? `${naam} is this way. Follow me!` : 'This way! Follow me.', 'gewoon', { voor: 3 });
    const O = stad.OFF, ring = doe === 'haak' && stad.ringen[0]; K.wijs(ring ? ring.p : { x: a.x + O.x, y: a.y + O.y + 1.3, z: a.z + O.z }, 3, ring ? .6 : .9, ring ? 'op' : 'plat'); return true;
  }
}
const hoogste = p => p.z > 46 && p.z < 93 && !(p.x > -1.3 && p.x < 9.3) ? -10.3 : p.z < -76 ? 7 : p.z < -45 ? 5 : p.z < -10 ? 3 : 1;
