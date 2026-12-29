// De webkamer (S.plek), tussen het donker en het gevecht met de robotspin. Je komt uit een nauwe gang in een hoge, lange grot vol web. De weg gaat er in een bocht doorheen, langs drie webben die je elk anders kapot maakt: in het eerste loop je vast en trekt het je terug, het tweede is een gordijn dat je openhakt, het derde zijn strakke draden, en daar hangt een winkelwagen aan.
// Er is hier niemand. Je hoort alleen heel ver weg iets lopen, en soms trilt al het web tegelijk. Achterin zakt de vloer onder je weg: dan glijd je door de spinnenbuis (glijspel.js) het donker in, verder naar 'spin'.
// De kamer zelf en de webben die kapot kunnen staan in donkerweb.js.
import { v3, glad, klem } from './rioolbak.js';
import { mix, GAT } from './plek.js';
import { PlekSpel } from './plekspel.js';
import { WebZaal, PUT, POORT, HAL, grond, midden, breed } from './donkerweb.js';
import { Baan, Glijbuis, BUIS } from './glijbuis.js';
import { Glij } from './glijspel.js';
import { Stof } from './tuinstof.js';
import { kl, lu } from './deelgeluid.js';
import { moe, nieuw } from './knip.js';
// zo ver komt je zwaard, zo traag loop je, zo ver trekt een web je mee voor het houdt, en zo hard trekt het je terug
export const WEB = { bereik: 2.5, loop: .74, rek: 1.15, terug: 5.2, door: 4.5 /* zo veel tellen duwen en het scheurt ook */, houdt: .85 /* zo lang houdt het web over het gat jou */ };
// wat Kling gilt in de buis, op volgorde. De spinnetjes rennen van het begin af mee, dus dat zegt hij vroeg. Wat niet meer past voor het einde slaat hij over: geen zin wordt afgekapt
const GIL = ['I KNEW it!', 'Aaaaaaaah!', 'They are RACING us! Why are they WINNING?', 'I am a ball! I am built for this! I HATE this!', 'Left! LEFT! The other left!', 'Faster is the WRONG direction!'];

export class WebSpel extends PlekSpel {
  constructor(S, id) { super(S, id, { off: v3(1500, 0, -500), ver: 140 }); this._h = v3(); this.binnen = true; }
  get start() { return { x: .35, y: .25, z: 38.2, yaw: Math.PI + .06 }; }

  // ---------------- bouwen ----------------
  *maak(g) {
    const G = this.zaal = yield* nieuw(WebZaal, g), rij = n => Array.from({ length: n }, (_, i) => i), plat = L => L.flatMap(q => [q.x, q.y, q.z]); if (moe()) yield; g.add(G.licht()); /* de lampen hangen niet aan de kamer zelf: die gaat uit beeld in de buis */ this.net(plat(G.bot), rij(G.bot.length), { glad: true }); this.stof = new Stof(g, 26); this.los_ = (G.los || []).map(l => ({ l, i: l.intensity, d: l.distance, p: l.position.clone(), kl: l.color.clone() })); if (moe()) yield; this.zonI = G.zon.intensity; this.hemelI = G.hemel.intensity;
    /* de weg terug is dicht: daar is het donker */ this.doos(3.4, 2, 42.6, [6, 6, .4], .5, { glad: true, doorkijk: true }); this.doos(G.kastP.x, G.kastP.y, G.kastP.z, [1.3, 2.3, .8], -1.1, { glad: true, doorkijk: true }); /* het web naast de poorten, van zuil tot wand */ if (moe()) yield; for (const [p, b, yaw] of G.dicht) { if (moe()) yield; this.doos(p.x, p.y, p.z, [b, 12, .9], yaw, { glad: true, doorkijk: true }); } for (const [p, t, r] of G.liggen) for (const k of [-.55, 0, .55]) /* de cocons op de grond */ this.bol(mix(p.x, t.x, k), mix(p.y, t.y, k), mix(p.z, t.z, k), r * (k ? .85 : .98), { glad: true, doorkijk: true }); for (const [x, z, r, h, hoog] of G.keien) { if (moe()) yield; if (hoog) /* een druipsteen, tot de punt */ this.bots(this.S.RAP.ColliderDesc.cone(hoog / 2, r * 1.15).setTranslation(x, grond(x, z) - .1 + hoog / 2, z), { glad: true, doorkijk: true }); else if (h) this.paal(x, h / 2 - .3, z, r * .8, h, { glad: true }); else this.bol(x, grond(x, z) + r * .1, z, r * .85, { glad: true, doorkijk: r < .8 }); }
    if (moe()) yield; this.B = {}; for (const n of ['gordijn', 'draden']) { if (moe()) yield; const P = G.P[n]; this.B[n] = this.doos(P.c.x, 3, P.c.z, [P.a * 2 + .5, 8, .5], Math.atan2(-P.r.z, P.r.x), { glad: true, doorkijk: true }); } if (moe()) yield; this.putB = this.bots(this.S.RAP.ColliderDesc.cylinder(.05, PUT.r + .3).setTranslation(PUT.x, .0, PUT.z), { glad: true, doorkijk: true }); /* de winkelwagen, als hij gevallen is */ if (moe()) yield; this.karB = this.doos(G.karEind.x - .5, G.karEind.y, G.karEind.z - .35, [.8, .8, 1.1], 1.7, { glad: true, doorkijk: true });
    if (moe()) yield; this.baan = new Baan(PUT.x, 1.0, PUT.z); this.buis = yield* nieuw(Glijbuis, g, this.baan); this.buis.w.visible = false; this.glij = new Glij(this, this.buis);
  }

  // ---------------- beginnen en weggaan ----------------
  erin() { const G = this.zaal; this.glij.uit(); this.leeftT = -1; G.heel(); this.stof.leeg(); for (const n in this.B) this.B[n].setEnabled(true); this.karB.setEnabled(false); this.putB.setEnabled(true); G.w.visible = true; Object.assign(this, { traag: 1, hakT: 0, opGat: 0, camNa: 4, klaar_: false, slipT: 0, stilT: 0, scherfK: 0, drupT: 4, raadN: 0, vast: 0, plakT: 0, duwT: 0, tikT: 9, tikN: 0, trilT: 16, gil: [], gilT: 0, donkerT: 0, zagS: false, nu: null }); this.lampTerug(); this.S.geluid.zoem?.(0); }
  lampTerug() { for (const q of this.los_) { q.l.intensity = q.i; q.l.distance = q.d; q.l.position.copy(q.p); q.l.color.copy(q.kl); } this.zaal.zon.intensity = this.zonI; this.zaal.hemel.intensity = this.hemelI; if (this.g.fog) { this.g.fog.near = 10; this.g.fog.far = 58; } }
  eruit() { const K = this.S.kling, A = this.S.geluid; this.glij.uit(); K.baan = K.vast = K.kijkt = K.gevaar = null; this.lampTerug(); this.zaal.w.visible = true; GAT.aan.value = 0; A.zoem?.(0); }
  /* na doodgaan: hij staat weer waar hij het laatst stevig stond, en wat open was blijft open */ opnieuw(held) { held.vrijT = 1.5; if (this.glij.aan) { this.glij.uit(); this.zaal.w.visible = true; this.lampTerug(); this.zaal.webC.heel(); this.putB.setEnabled(true); } this.opGat = 0; this.vast = this.plakT = this.duwT = 0; this.traag = 1; }
  een(id, tekst, soort = 'gewoon', o = {}) { if (this.S.praten.bezig || this.S.praat.nu || this.glij.aan) return null; return this.zeg(tekst, soort, { een: id, ...o }); }
  // een gesprekje, een keer, als er niemand praat. Geeft true terug als het begint
  praat(id, L) { const { S } = this; if (this.gezien.has(id) || S.praten.bezig || S.praat.nu || this.glij.aan) return false; this.gezien.add(id); S.praten.begin(L, { over: false }); return true; }

  // ---------------- elk beeld ----------------
  looptOp() { return { id: 'X05', k: .9 }; }
  // een kathedraal van steen, webben als oude touwen, en verderop de scherf van de ring
  sfeerKlank(p) {
    const { S, zaal: G } = this, nauw = glad(31, 36, p.z), pos = (n, q, y = 1) => this.wer((this['_p' + n] ??= v3()).set(q.x, (q.y || 0) + y, q.z)); lu(S, 'X03', .22 * nauw, {}); lu(S, 'X23', .26 * (1 - nauw), {}); lu(S, 'X18', .20 * (1 - nauw), { pos: pos('s', G.scherf), ver: 9 }); const n = this.volgende(), P = n && G.P[n]; if (P) lu(S, 'X13', .24, { pos: pos('w', P.c), ver: 7 }); else lu(S, 'X13', .26, { pos: pos('w', PUT), ver: 7 });
  }
  beeld(dt) {
    const { S, zaal: G } = this, p = this.p, A = S.geluid; { /* de kast, de cocons en de stenen lossen op als ze tussen de camera en de held staan */ const h = S.held.pos(); GAT.held.value.set(h.x, h.y + .15, h.z); GAT.aan.value += ((S.riool.film || S.film.aan || this.glij.aan ? 0 : 1) - GAT.aan.value) * Math.min(1, dt * 8); } if (!this.glij.aan) this.sfeerKlank(p); if (this.glij.aan) { this.glijden(dt); this.stof.stap(dt); return; }
    this.webben(dt, p); this.verhaal(dt, p); this.verweg(dt, p); this.gat(dt, p); G.stap(dt); { const k = G.karStap(dt); if (k) { if (k === 1 || !S.klank?.kan('X26')) kl(S, 'X26', .74, { pos: this.wer(v3().copy(G.karG.position)), ver: 16, wissel: 0 }, () => { A.klap(.5 * k); A.blik(.7 * k); }); this.schud(.16 * k); this.stof.pof(G.karG.position, { n: 6, maat: .4, v: 1.6, op: .3, T: 1.6, kleur: '#8d95a0', sterk: .4 * k, wijd: .8 }); if (k === 1) { this.karB.setEnabled(true); G.tril(1); S.kling.voel('schrik', 1.5); } } } this.stof.stap(dt); this.lampjes(dt, p);
    if (p.y < -9 || p.y > 16) this.zetHeld(this.start); if ((this.drupT -= dt) < 0) { this.drupT = 5 + Math.random() * 8; kl(S, 'X04', .10 + .08 * Math.random(), { wissel: .14, pos: this.wer((this._xd ??= v3()).set(p.x + 12 * (Math.random() - .5), 1, p.z + 12 * (Math.random() - .5))), ver: 10 }, () => A.drup(.06 + .10 * Math.random())); }
  }
  erna() { if (this.camNa > 0) { this.camNa--; this.S.cam.yaw = .06; this.S.cam.pitch = .06; } }
  // de scherf in de wand gloeit op als Kling erbij komt. Kling geeft zelf ook licht: anders zie je in de gang je voeten niet
  lampjes(dt, p) { const G = this.zaal, d = Math.hypot(p.x - G.scherf.x, p.z - G.scherf.z); this.scherfK += ((d < 7.5 ? 1 : 0) - this.scherfK) * (1 - Math.exp(-1.8 * dt)); const pols = .85 + .15 * Math.sin(this.t * 5.2); G.scherfM.color.setScalar(.6 + this.scherfK * 1.6 * pols); const q = this.los_[1]; q.l.position.set(G.scherf.x + 1.1, G.scherf.y + .6, G.scherf.z + .4); q.l.intensity = 4 + 30 * this.scherfK * pols; q.l.distance = 11;
    /* achter het web verderop gloeit iets, groen: daar moet je heen */ const D = this.doel(p), a = G.achter.position; a.lerp(this._h.set(D.x, 3.6, D.z).add(D.v), a.lengthSq() < .1 ? 1 : 1 - Math.exp(-1.2 * dt)); G.achter2.position.copy(a); { const ver = Math.hypot(p.x - a.x, p.z - a.z); G.achter.material.opacity = (.42 + .08 * Math.sin(this.t * 1.3)) * glad(3, 13, ver); G.achter2.material.opacity = .4 * glad(3, 13, ver); } const g = this.los_[2]; g.l.position.set(a.x, a.y - .3, a.z);
    const l = this.los_[0], K = this.S.kling; if (K.aan) { this.lok(K.p, this._kl ??= v3()); this._kl.y += .35; l.l.position.lerp(this._kl, l.l.position.distanceTo(this._kl) > 4 ? 1 : 1 - Math.exp(-9 * dt)); l.l.intensity = 12; l.l.distance = 8; } }
  // de volgende poort die nog dicht is, of het gat
  volgende() { const G = this.zaal; return ['plak', 'gordijn', 'draden'].find(n => !G.P[n].w.open) || null; }
  doel(p) { const n = this.volgende(), P = n && this.zaal.P[n]; return P ? { x: P.c.x, z: P.c.z, v: this._dv ??= v3(), ...(this._dv.copy(P.d).multiplyScalar(5), {}) } : { x: PUT.x, z: PUT.z, v: (this._dw ??= v3(0, -1.4, -5)) }; }

  // hoe ver hij voor (+) of voorbij (-) een poort is, en hoe ver opzij
  bij(P, p) { const x = p.x - P.c.x, z = p.z - P.c.z; return { d: -(x * P.d.x + z * P.d.z), r: x * P.r.x + z * P.r.z }; }
  webben(dt, p) {
    const { S, zaal: G } = this, A = S.geluid, v = S.held.snel(); let k = WEB.loop; this.vast = 0;
    { /* het eerste: je loopt erin en blijft plakken. Het rekt mee en trekt je terug, tot je je loshakt */ const P = G.P.plak, w = P.w; if (!w.open) { const { d, r } = this.bij(P, p), pen = klem(.55 - d, 0, 3); if (pen > 0 && d > -3 && Math.abs(r) < P.a + .4) { const u = klem(pen / WEB.rek, 0, 1.3); this.vast = klem(u * 1.4, 0, 1); k = Math.min(k, mix(WEB.loop, .16, klem(u * 1.2, 0, 1))); w.duw(this._d1 ??= v3(), (this._d2 ??= v3()).copy(P.d).multiplyScalar(Math.min(1.5, pen)).setY(-.05)); this._d1.set(p.x, p.y + 1.0, p.z); w.P.set(P.c.x + P.r.x * r, p.y + 1.0, P.c.z + P.r.z * r); w.D.copy(this._d2); this.plakT += dt; const wil = v.x * P.d.x + v.z * P.d.z; if (pen > .5) this.duwT += dt; if (this.plakT > .15 && !this.gezien.has('plak')) { /* op het moment zelf, dus wat ze net zeiden houdt op */ S.praten.stop(); this.zeg('Do not touch the... you touched it.', 'grap', { een: 'plak', voor: 3 }); } if (this.plakT > 2.4 && this.een('los', 'It wants to keep you. Cut it! CUT IT!', 'schrik')) { S.kling.voel('schrik', 2); }
        if (this.duwT > WEB.door) { w.n = w.slagen - 1; this.raak(P, w, r, p); } else if (Math.abs(wil) > .2 && (this.slipT -= dt) < 0) { this.slipT = .5; kl(S, 'X14', .36, {}, () => { A.slip?.(.18); A.kraak?.(.10); }, 1.9); } } else { this.plakT = Math.max(0, this.plakT - dt); this.duwT = Math.max(0, this.duwT - dt); } } }
    for (const n of ['gordijn', 'draden']) { const P = G.P[n], w = P.w; if (w.open) continue; const { d, r } = this.bij(P, p); if (d < 1.4 && d > 0 && Math.abs(r) < P.a + .3) { w.duw(this['_e' + n] ??= v3(), (this._e2 ??= v3()).copy(P.d).multiplyScalar(.4 * klem((1.4 - d) / .6, 0, 1))); w.P.set(P.c.x + P.r.x * r, p.y + 1.1, P.c.z + P.r.z * r); k = Math.min(k, .5); } }
    /* in de nauwe gang loop je voorzichtig */ if (p.z > 33.4) k = Math.min(k, .58); /* langs de wanden hangt ook van alles */ if (Math.abs(p.x - midden(p.z)) > breed(p.z) * .8) k = Math.min(k, .5); if (this.opGat > 0) k = Math.min(k, .30); this.traag += (k - this.traag) * (1 - Math.exp(-(k < this.traag ? 14 : 5) * dt)); if (this.hakT > 0 && (this.hakT -= dt) <= 0) this.hak(p);
  }
  /* het web trekt hem terug, elke stap van de natuurkunde een beetje: geen schok */ natuur(DT) { if (this.glij.aan || !this.aan) return; const P = this.zaal.P.plak; if (P.w.open) return; const h = this.S.held, p = this.p, { d, r } = this.bij(P, p), pen = klem(.55 - d, 0, 3); if (pen <= .15 || d < -3 || Math.abs(r) > P.a + .4) return; const v = h.snel(), k = WEB.terug * (pen - .15) * (pen > WEB.rek ? 3 : 1) * DT, wil = v.x * P.d.x + v.z * P.d.z, rem = Math.max(0, wil - 1.2) * Math.min(1, 9 * DT); h.zetSnel({ x: v.x - P.d.x * (k + rem), y: v.y, z: v.z - P.d.z * (k + rem) }); }
  // een web is geraakt: vlokken, geluid, en als het open is wat er dan gebeurt
  raak(P, w, r, p) {
    const { S, zaal: G } = this, A = S.geluid, H = this._h, n = w.n, k = S.held.kijk, naam = w === G.P.plak.w ? 'plak' : w === G.P.gordijn.w ? 'gordijn' : 'draden', zij = klem(r + (n % 2 ? .6 : -.5), -P.a + .3, P.a - .3); H.set(P.c.x + P.r.x * zij, p.y + 1.35 + (n === 1 ? .8 : n === 2 ? -.2 : 0), P.c.z + P.r.z * zij); const open = w.slag(H, naam === 'draden' ? 1.9 : 1.6);
    kl(S, 'X15', open ? .56 : .42, { wissel: .12, toon: naam === 'draden' ? 1.15 : 1 }, () => { A.snap?.(naam === 'draden' ? .9 : .5); if (naam !== 'draden') A.scheur(open ? .9 : .55); else A.fluit?.(0); }); if (open && naam === 'gordijn') kl(S, 'X16', .6, { na: .1, wissel: 0 }); this.stof.pof(H, { n: open ? 9 : 4, maat: .3, v: .9, op: .1, T: 1.6, kleur: '#b9dcd6', sterk: .24, wijd: open ? 1.4 : .5 }); this.schud(open ? .16 : .07); G.tril(open ? .7 : .35);
    if (naam === 'draden') { if (!open) { /* de eerste slag: de wagen zakt een stuk */ G.karG.rotation.z = -.35; G.karG.position.y = G.karP.y - .35; if (!S.klank?.kan('X15')) { A.blik(.25); A.kraak?.(.4); } } else { G.karT = 0; G.karG.position.copy(G.karP); G.karD.visible = false; } } if (open) { this.B[naam]?.setEnabled(false); this.openT = 0; this.nu = naam; this.trilT = Math.min(this.trilT, 7); }
  }
  // het zwaard komt aan: welk web hangt er voor hem?
  hak(p) {
    const { S, zaal: G } = this, k = S.held.kijk; for (const n of ['plak', 'gordijn', 'draden']) { const P = G.P[n], w = P.w; if (w.open) continue; const { d, r } = this.bij(P, p), voor = k.x * P.d.x + k.z * P.d.z; if (Math.abs(r) > P.a + .6 || d > WEB.bereik) continue; if (n === 'plak' ? d < -2.6 : d < -.4 || voor < .1) continue; this.duwT = 0; this.raak(P, w, r + (k.x * P.r.x + k.z * P.r.z) * klem(d, 0, 2), p); return; }
    /* de cocon: daar blijf je vanaf */ const c = G.cocoP; if (Math.hypot(p.x - c.x, p.z - c.z) < 2.4 && G.coco.trek <= 0) { G.coco.trek = .9; kl(S, 'X17', .30, { pos: this.wer(v3().copy(c)), ver: 8 }, () => S.geluid.tok(.3), 2); this.een('prik', 'Do not poke it! It is wrapped for a reason!', 'schrik'); }
  }
  held(e) { if (this.glij.aan) return; if (e.t === 'slag' || e.t === 'stoot') this.hakT = .13; else if (e.t === 'steek' && e.deel === 'vast') this.hakT = .01; else if (e.t === 'land' && this.opGat > .1) this.opGat = 99; }

  // ---------------- wat er gebeurt ----------------
  verhaal(dt, p) {
    const { S, zaal: G } = this, K = S.kling, A = S.geluid, z = p.z, bij = (q, r) => Math.hypot(p.x - q.x, p.z - q.z) < r, v = S.held.snel(), n = this.volgende(), stil = !S.praat.nu && !S.praten.bezig; this.stilT = Math.hypot(v.x, v.z) < .5 ? this.stilT + dt : 0; this.openT = (this.openT ?? 9) + dt;
    if (this.t > .5 && z > 34) this.een('begin', 'Walls again. Why are they fluffy?', 'ernst'); if (z > 40.6) this.een('terug', 'Not back there. Back there has legs.', 'ernst'); if (z < 32 && z > 17.4) this.praat('groot', [{ t: '...Oh. Oh, this is BIG.', soort: 'schrik', doe: () => K.voel('bang', 4), na: .5 }, { wie: 'held', soort: 'held', t: 'What made all this?' }, { t: 'Something with a lot of free time.', soort: 'grap' }]);
    /* de cocon die nog leeft hangt vlak achter het eerste web */ if (n !== 'plak') { if (bij(G.cocoP, 4.6) && !this.gezien.has('leeft')) { this.gezien.add('leeft'); G.coco.trek = 1.6; if (stil) this.wijs(G.cocoP, 2.4, .7); this.leeftT = 0; } if (this.leeftT >= 0) { const o = this.leeftT; this.leeftT += dt; const op = a => o < a && this.leeftT >= a; { const nu = S.klank?.kan('X17'); if (op(.05) && nu) kl(S, 'X17', .42, { pos: this.wer(v3().copy(G.cocoP)), ver: 8 }); if (!nu && (op(.05) || op(.5) || op(.85))) { A.tok(.35); A.slip?.(.2); } } if (o > .6 && o < 8) this.praat('beweegt', [{ t: 'It moved. It MOVED!', soort: 'schrik', na: .7 }, { t: '...It stopped.', soort: 'ernst' }]); if (op(8)) this.leeftT = -1; }
      if (this.scherfK > .3) this.zagS = true; /* hij zegt het ook nog als hij er net langs is */ if (this.zagS && this.gezien.has('beweegt') && z > -7) this.praat('scherf', [{ t: 'That light. I know that light.', soort: 'ernst', doe: () => { this.wijs(G.scherf, 5, .5); K.voel('ernst', 6); if (!S.klank?.kan('X18')) A.zoem?.(.10); }, na: .1 }, { wie: 'held', soort: 'held', t: 'From where?', na: .5 }, { t: '...Nowhere. Keep walking.', soort: 'ernst', doe: () => A.zoem?.(0) }]); if (n === 'gordijn' && z < 7.5 && (this.gezien.has('scherf') || this.stilT > 4)) this.praat('kast', [{ t: 'A taxi. A wardrobe. The little ones did not carry those down here.', soort: 'ernst', doe: () => this.wijs(G.kastP, 2.6, .8) }]); }
    if (n === 'gordijn' && z < 4.4 && this.stilT > 2.5) this.een('hak', 'It is only string. Old, thick, angry string. Cut it.', 'ernst'); if (n === 'draden' && z < -3) this.een('strak', 'Those are tight. What are they holding UP?', 'ernst'); if (this.nu === 'draden' && this.openT > 1.5 && this.openT < 8) this.praat('wagen', [{ t: 'It was a shopping cart. It was holding up a SHOPPING CART.', soort: 'schrik', na: .2 }, { wie: 'held', soort: 'held', t: 'Better than the taxi.' }]);
    if (!n && z < -17) { this.praat('moeder', [{ t: 'The little ones in the garden. Those were the children.', soort: 'ernst', na: .1 }, { wie: 'held', soort: 'held', t: 'Then where is the mother?', T: 1.8, na: .3 }, { t: 'Do not. Ask. That.', soort: 'ernst' }]); if (bij(PUT, 5.6) && this.gezien.has('moeder')) this.een('neer', 'That floor is not a floor. Do not walk on the not-a-floor.', 'schrik'); else if (bij(PUT, 7) && this.stilT > 7 && stil) { this.stilT = 0; this.zeg(['There is no other way. I looked. I looked TWICE.', 'You go first. I will be right behind you. Far behind you.'][this.keer.wacht = ((this.keer.wacht ?? 1) + 1) % 2], 'ernst'); } }
  }
  // heel ver weg loopt er iets: een paar tikken van een poot op steen, dan weer niets. En soms trilt al het web tegelijk, zonder dat er iets is
  verweg(dt, p) {
    const { S, zaal: G } = this, A = S.geluid; if ((this.tikT -= dt) < 0) { const nu = S.klank?.kan('X24'); if (this.tikN <= 0) this.tikN = nu ? 1 : 3 + Math.floor(Math.random() * 4); this.tikN--; if (nu) kl(S, 'X24', .20, { wissel: .12, pos: this.wer((this._x4 ??= v3()).set(p.x + 14 * (Math.random() - .5), 3, p.z - 22)), ver: 22 }); else A.tik(.05 + .05 * Math.random(), 520 + 160 * (this.tikN % 3)); this.tikT = this.tikN > 0 ? .24 + .16 * Math.random() : 11 + 12 * Math.random(); if (this.tikN === 0 && !S.praat.nu && this.keer.tik !== 1 && p.z < 26) { this.keer.tik = 1; this.naTik = nu ? 2.6 : .01; } } if (this.naTik > 0 && (this.naTik -= dt) <= 0) this.een('tik', '...That was not me.', 'ernst');
    if ((this.trilT -= dt) < 0 && p.z < 30) { this.trilT = 18 + 14 * Math.random(); G.tril(1); kl(S, 'X25', .36, {}, () => { A.zoem?.(0); A.kraak?.(.22); A.rommel?.(0); }); S.kling.voel('bang', 2.5); if (!S.praat.nu) this.een('tril', 'Did you do that? Please say you did that.', 'schrik'); }
  }

  // ---------------- het gat ----------------
  gat(dt, p) {
    const { S, zaal: G } = this, w = G.webC, A = S.geluid, d = Math.hypot(p.x - PUT.x, p.z - PUT.z), op = d < PUT.r - .2 && p.y < .7 && p.y > -1; if (!w.open && d < PUT.r + .1 && p.y < .8) { w.duw(this._d5 ??= v3(), this._d6 ??= v3()); w.P.set(p.x, .06, p.z); w.D.set(0, -.14 - .5 * klem(this.opGat / WEB.houdt, 0, 1), 0); }
    if (op && !w.open) { if (!this.opGat) { kl(S, 'X21', .5, {}, () => { A.kraak(.35); A.slip?.(.4); }, 1.6); if (S.praten.bezig) S.praten.stop(); } const was = this.opGat; this.opGat += dt; if (was < .4 && this.opGat >= .4) { if (!S.klank?.kan('X21')) A.kraak(.6); w.tril = .8; w.bezig = 2; this.schud(.06); } if (this.opGat > WEB.houdt) this.val(p); } else if (!w.open) this.opGat = Math.max(0, this.opGat - dt); if (w.open && p.y < -.9 && !this.glij.aan) this.val(p);
  }
  // het web scheurt, en daar gaat hij
  val(p) {
    if (this.klaar_ || this.glij.aan) return; const { S, zaal: G } = this, A = S.geluid; S.praten.stop(); S.praat.wis(); G.webC.slag(v3(p.x, .06, p.z), 1.2); this.putB.setEnabled(false); kl(S, 'X22', .78, { wissel: 0 }, () => { A.scheur(1); A.snap?.(.8); A.zoef(.9, 1.2); }); this.glijG = null; this.stof.pof(v3(p.x, .1, p.z), { n: 8, maat: .4, v: 1.4, op: .8, T: 1.4, kleur: '#b9dcd6', sterk: .3, wijd: .9 }); this.gilT = .45; this.gil = [...GIL]; S.kling.wijs(null); this.glij.begin(p); S.kling.voel('schrik', 12);
  }
  glijden(dt) {
    const { S, glij: G, zaal: Z } = this, s = G.s, k = glad(4, 11, s); G.beeld(dt); if (!G.aan) { this.lampTerug(); return; } Z.webC.stap(dt); { const kamer = s < 9 || G.camW < 1; /* zit de camera in de buis, dan is de kamer niet meer te zien */ if (kamer) Z.stap(dt); Z.w.visible = kamer; } Z.zon.intensity = this.zonI * (1 - k); Z.hemel.intensity = mix(this.hemelI, .42, k); G.B.w.visible = true; Z.achter.material.opacity *= 1 - k; Z.achter2.material.opacity *= 1 - k; this.g.fog.near = mix(10, 5, k); this.g.fog.far = mix(58, 34, k);
    /* de lampen van de kamer gaan met hem mee: eentje achter hem, eentje ver vooruit in de bocht, en de gloed van Kling */ const uit = 1 - glad(.05, .75, G.uitT), q = this._bq ??= {}, L = this.los_, H = this._h, zet = (i, ds, r, a, kl, sterk, ver) => { G.baan.op(s + ds, q); G.baan.plek(q, a, r, H); L[i].l.position.lerp(H, k > .5 ? 1 : .2); L[i].l.color.lerp(this['_c' + i] ??= L[i].kl.clone().set(kl), k); L[i].l.intensity = mix(L[i].i, sterk, k) * uit; L[i].l.distance = ver; }; zet(3, -2.2, .9, Math.PI, '#e6efe6', 9, 11); zet(2, 8.5, .7, Math.PI, '#54e6cc', 30, 16); zet(1, 17, .7, Math.PI, '#7fc4e8', 30, 15); { const K = S.kling; this.lok(K.p, L[0].l.position); L[0].l.intensity = 12 * uit; L[0].l.distance = 7; }
    /* de opname van het glijden is 10,5 s en de buis ongeveer 12: hij begint als hij het web echt raakt */ if (!this.glijG && s > 9 && G.fase === 'buis') this.glijG = kl(S, 'X27', .50, { wissel: 0 }) || {}; if (G.fase === 'buis') lu(S, 'X29', .16 * glad(16, 34, s) * (1 - glad(150, 168, s)), { toon: 1.08 }); else this.glijG?.stop?.(.12);
    if (this.klaar_) return; if ((this.gilT -= dt) < 0 && G.fase === 'buis' && S.praat.nog(S.praat.nu) < -.2) { const over = .9 * (BUIS.L - s) / G.v, i = this.gil.findIndex(t => (S.praat.stem?.duur('kling', t) || t.length / 14) + .15 < over); if (i >= 0) this.zeg(this.gil.splice(i, 1)[0], 'schrik', { voor: 4 }); }
    if (G.fase === 'lucht') { this.donkerT += dt; if (this.donkerT > .55) this.weg(); }
  }
  draadRaak(d) { const { S } = this, A = S.geluid; kl(S, 'X28', .56, { wissel: .1 }, () => { A.snap?.(.7); A.scheur(.4); }); this.schud(.10); S.kling.voel('schrik', 1.5); }
  draadMis() { if (!this.S.klank?.kan('X28')) this.S.geluid.zoef?.(.25, .3); }
  uitBuis() { const { S } = this; S.praat.wis(); this.zeg('Where is the FLOOR?!', 'schrik', { voor: 6 }); S.geluid.zoef(1, 1.4); }
  weg() { if (this.klaar_) return; this.klaar_ = true; this.verder(); }

  // ---------------- raad ----------------
  raad() {
    const { S, zaal: G } = this; if (this.glij.aan || S.praten.bezig) return; const n = this.volgende(), i = this.raadN++; if (n) { const P = G.P[n]; this.wijs(v3(P.c.x, 2.0, P.c.z), 2.4, .9); this.zeg({ plak: this.vast > .3 ? 'It wants to keep you. Cut it! CUT IT!' : 'It is a web. You have a sword. Think about it.', gordijn: 'It is only string. Old, thick, angry string. Cut it.', draden: 'Cut those. And then take one step back. Trust me.' }[n], 'ernst'); return; }
    this.wijs(v3(PUT.x, .5, PUT.z), 2.4, .9); this.zeg(i % 2 ? 'Down. I hate that word.' : 'There is no other way. I looked. I looked TWICE.', 'ernst');
  }
  wat(w) { const i = super.wat(w), k = this.traag; return this.glij.aan || k > .97 || !i ? i : { ...i, x: (i.x || 0) * k, z: (i.z || 0) * k, sprint1: false, ...(k < .6 ? { dash1: false } : {}) }; }
}
