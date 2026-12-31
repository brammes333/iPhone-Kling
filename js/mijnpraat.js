// Twee korte films in de oude mijn (schachtspel.js), over te slaan: de halsband van Betty Two, en "Were you scared?". De eigenaar zei op 31 december 2026 ja op alle goede ideeën; het hoofd zei: begin pas als hij stilstaat op vaste grond, en zet hem daarna precies terug.
// Hij staat in de film altijd op dezelfde plek van de richel, dan kloppen de beelden. Hij wordt daar neergezet als het beeld wisselt, en teruggezet als hij niet in beeld is. Overslaan geeft dezelfde stand: alles loopt door klaar().
// De tijden staan in docs/regie/grot.md. Geen muziek: alleen de wind en het water van de mijn.
import { v3, glad, klem } from './rioolbak.js';
import { Regie } from './regie.js';
import { nog } from './gezichtja.js';
import { CZ, DEK } from './schachtgang.js';
/* waar hij in de film staat: x, y, z en welke kant hij op kijkt. De halsband: op de richel van Don, met zijn gezicht naar de halsband. Het andere gesprek op de eerste richel waar je na hoogte 23.5 stilstaat, met zijn gezicht naar de open schacht */
const STA = { band: { x: -.95, y: DEK.E[2], z: CZ + 3.72, yaw: -Math.PI / 2 }, G: { x: -.2, y: DEK.G[2], z: CZ - 3.45, yaw: 0 }, H: { x: 3.7, y: DEK.H[2], z: CZ - .2, yaw: -Math.PI / 2 }, I: { x: -3.7, y: DEK.I[2], z: CZ, yaw: Math.PI / 2 } };
export const OGEN = 1.44 /* zo hoog zitten zijn ogen */, STILSTAAN = { v: .3, t: .12, max: 1.6 };
// een zin met zijn eigen stilte ervoor
const z = (o, wacht, regie) => ({ ...o, na: 0, wacht, tempo: 'eigen', regie });
/* bij welke zin wat gebeurt */
const BAND = { 'Look at this': [.55, []], 'There is a name': [.6, [['There', { shot: 'naam' }], [.25, { shot: 'don', held: 'voor', lijf: { stand: 'twijfel', k: .6 } }]]],
  'Don. That is': [1.0, [['The spider', { held: 'kling', lijf: { stand: null, beweeg: 'haal' } }], [.12, { shot: 'samen', held: 'kling' }]]],
  'As a pet!': [.3, [['As a pet!', { doe: k => k.rondje() }], [.22, { shot: 'dicht', held: 'zij' }]]],
  'He will not': [.7, [['what we did', { lijf: { stand: 'twijfel', k: .8, L: 'nek' } }], [.18, { shot: 'samen', held: 'kling' }]]],
  'So we do not': [.5, [['We walk', { lijf: { stand: null, L: null } }]]],
  'And if he asks': [.4, [['And if', { held: 'kling' }]]],
  'What spider?': [.2, [['What', { doe: k => k.onschuld() }], [.45, { lijf: { beweeg: 'lach' } }], [.85, { shot: 'oog' }]]] };
const HART = { 'Can I ask': [.5, [['Were you', { held: 'neer' }], [.35, { shot: 'hem', held: 'weg', lijf: { stand: 'verdriet', k: .3 } }]]],
  'Yes.': [1.3, [['Yes', { held: 'kling' }]]],
  'You did not look': [.4, [[.55, { shot: 'vader', held: 'weg', gezicht: nog('held', 'teder', null) }]]],
  'My father': [1.3, [['singing', { lijf: { stand: 'vertedering', k: .6, L: 'borst' } }], [.35, { shot: 'kling', held: 'kling', doe: k => k.scheef(.32) }]]],
  'You did not sing.': [.8, [[.12, { shot: 'vader', gezicht: null, lijf: { stand: null, L: null }, held: 'weg' }]]],
  'Nobody needs': [.25, [['I sing like', { held: 'neer', lijf: { stand: 'verdriet', k: .45 } }], [.75, { shot: 'wijd', doe: k => k.scheef(0) }]]],
  'One day': [1.1, [['One day', { held: 'voor' }], ['The whole', { lijf: { stand: 'opluchting', k: .8 }, gezicht: nog('held', 'teder', null) }], [.9, { shot: 'licht' }]]] };
/* zo lang blijft het laatste beeld na de laatste zin staan */ const NA = { band: 1.95, hart: 2.3 };

export class Mijnpraat {
  constructor(spel) { this.s = spel; this.f = null; this.halt = null; this.haltT = this.stilT = 0; }
  get aan() { return !!this.f; }
  /* welk van de richels, of null. Hij staat er echt op, en hangt nergens aan */ richel(namen) { const h = this.s.S.held, p = this.s.p; if (!h.opGrond || h.klim || h.mantel || h.haak || h.flauw || h.klap || h.omverT > 0) return null; return namen.find(n => { const [x, zz, y, b, d] = DEK[n]; return Math.abs(p.x - x) < b / 2 - .1 && Math.abs(p.z - zz) < d / 2 - .1 && Math.abs(p.y - y) < .3; }) || null; }
  // elk beeld: mag dit gesprek beginnen? Dan laat hij de stok los, en pas als hij echt stilstaat begint de film
  kan(wat, namen, L, dt) {
    this.vraag = true; const s = this.s, op = this.richel(namen); if (!op) { this.halt = null; return false; } if (this.halt !== wat) { this.halt = wat; this.haltT = this.stilT = 0; } this.haltT += dt; const v = s.S.held.snel(); this.stilT = Math.hypot(v.x, v.y, v.z) < STILSTAAN.v ? this.stilT + dt : 0; if (this.stilT < STILSTAAN.t && this.haltT < STILSTAAN.max) return false; this.halt = null; this.begin(wat, wat === 'band' ? 'band' : op, L); return true;
  }
  begin(wat, sta, L) {
    const s = this.s, { S } = s, h = S.held, K = S.kling, p = s.p; this.oud = { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(h.kijk.x, h.kijk.z), cam: [S.cam.yaw, S.cam.pitch] }; const q = this.q = STA[sta], T = wat === 'band' ? BAND : HART; this.wat = wat; this.fx = Math.sin(q.yaw); this.fz = Math.cos(q.yaw);
    S.held.los(); s.zetHeld(q); this.lamp = []; this.t = this.rondT = 0; this.rond = false; this.oogK = false; this.kan_ = this.kanW = 0; this.shot(wat === 'band' ? 'band' : 'samen'); this.kp = this.plekK(v3()); K.baan = { p: s.wer(this.kp) }; K.licht?.(wat === 'band' ? 5 : 0); K.voel('ernst', 3); S.fig.filmKijk = this.punt(wat === 'band' ? 'band' : 'licht');
    this.rg = new Regie(S, { shot: n => this.shot(n), punt: n => this.punt(n) }); const rij = L.map(o => { const k = Object.keys(T).find(k => o.t.startsWith(k)); if (!k) return { ...o }; const [w, r] = T[k]; return z(o, w, r.map(([a, d]) => [a, d.doe ? { ...d, doe: () => d.doe(this) } : d])); }); if (wat === 'band') { this.rg.h.punt = n => this.punt(n); S.fig.toneel?.zet({ stand: 'vertedering', k: 1.3 }); }
    this.f = s.film('mijn-' + wat, 600, { na: wat === 'band' ? .05 /* van Klings oog meteen terug: een gewone wissel */ : 1.0, wat: () => ({ x: 0, z: 0, wacht: true, blokY: q.yaw, blik: q.yaw }), klaar: over => this.klaar(over) });
    rij[rij.length - 1].na = NA[wat]; S.praten.begin(rij, { over: false, klaar: () => { if (this.f && S.riool.film === this.f) S.riool.filmUit(S.held, false); } });
  }
  klaar(over) {
    const s = this.s, { S } = s, K = S.kling, o = this.oud; this.f = null; if (S.praten.bezig) S.praten.stop(); if (over) S.praat.wis?.(); this.rg.uit(); s.zetHeld(o); [S.cam.yaw, S.cam.pitch] = o.cam; K.baan = null; K.kijkt = null; K.kantel = 0; S.fig.filmKijk = null;
  }
  /* de film is van buiten gestopt (een andere film, of je gaat weg): niets laten hangen */ weg() { this.halt = null; if (!this.f) return; this.f = null; this.rg.uit(); const { S } = this.s, K = S.kling; if (S.praten.bezig) S.praten.stop(); K.baan = null; K.kijkt = null; K.kantel = 0; }
  // ---- wie waar is ----
  /* vanaf de held: f = voor hem, l = naar zijn linkerkant, y = omhoog vanaf de grond */ bij(f, l, y, uit = v3()) { const { q, fx, fz } = this; return uit.set(q.x + fx * f + fz * l, q.y + y, q.z + fz * f - fx * l); }
  punt(n) {
    const s = this.s, B = s.beeld_.band; if (n === 'kling') return (this.kw ??= v3()).copy(s.S.kling.p); const p = n === 'band' ? v3(B.x, B.y, B.z) : n === 'voor' ? this.bij(2.2, -.10, .78) : n === 'zij' ? this.bij(1.8, -1.0, .95) : n === 'licht' ? this.bij(3.0, .3, 3.3) : n === 'weg' ? this.bij(1.7, -1.5, .95) : n === 'neer' ? this.bij(1.3, -.25, .35) : null; return p && s.wer(p);
  }
  /* Kling: waar hij hangt bij elk beeld */ plekK(uit) {
    const B = this.s.beeld_.band, n = this.n; if (n === 'band') return uit.set(B.x + .62, B.y + .66, B.z - .28); if (n === 'naam') return uit.set(B.x + .56, B.y + .40, B.z - .42); if (this.wat === 'band') { if (this.rond) { const u = klem(this.rondT / 1.5, 0, 1), a = u * u * (3 - 2 * u) * Math.PI * 2; return this.bij(.82 + .34 * Math.sin(a), .10 + .42 * (1 - Math.cos(a)) * -.6, 1.50 + .16 * Math.sin(a * 2), uit); } return n === 'don' || n === 'dicht' ? this.bij(.70, .66, 1.52, uit) : this.bij(.82, .10, 1.50, uit); }
    return n === 'wijd' || n === 'licht' ? this.bij(.10, .50, 1.55, uit) : this.bij(.34, .66, 1.27, uit);
  }
  rondje() { this.rond = true; this.rondT = 0; this.s.S.kling.voel('boos', 1.6); } onschuld() { this.oogK = true; } scheef(k) { this.kanW = k; }
  shot(n) { this.n = n; this.st = 0; }
  stap(dt) {
    /* vraagt niemand er meer om, dan mag hij weer lopen */ if (!this.vraag) this.halt = null; this.vraag = false; if (!this.f) return; if (this.s.S.riool.film !== this.f) { this.weg(); return; } const { S } = this.s, K = S.kling; this.t += dt; this.st += dt; if (this.rond && (this.rondT += dt) > 1.5) this.rond = false; this.rg.volg(dt); if (!this.f) return; const w = 1 - Math.exp(-(this.rond ? 14 : 4.2) * dt); this.kp.lerp(this.plekK(this._k ??= v3()), w); this.s.wer(this.kp, K.baan.p); K.baan.p.y += .022 * Math.sin(this.t * 2.3); this.kw?.copy(K.p);
    /* de oude lampen flakkeren, maar niet precies als je zijn gezicht moet zien */ this.s.beeld_.los.forEach((l, i) => { l.intensity = this.lamp[i] = Math.max(l.intensity, (this.lamp[i] || 0) * Math.exp(-.12 * dt)); });
    /* waar hij naar kijkt: eerst naar de halsband, dan naar de held, en bij "What spider?" recht in de camera */ const H = (this._h ??= v3()); this.s.wer(this.bij(0, 0, OGEN, H), H); K.kijkt = this.oogK ? S.camera.position : this.n === 'band' || this.n === 'naam' ? this.punt('band') : H; this.kan_ += (this.kanW - this.kan_) * (1 - Math.exp(-5 * dt)); K.kantel = this.kan_;
  }
  camera(t, P, L) {
    const B = this.s.beeld_.band, u = this.st, W = this.s.OFF, a = this._a ??= v3(), b = this._b ??= v3(); let fov = 40; const zet = (P1, L1, f) => { a.set(...P1); b.set(...L1); fov = f; }, bij = (P1, L1, f) => { this.bij(...P1, a); this.bij(...L1, b); fov = f; };
    if (this.n === 'band') zet([B.x + .50 - .03 * u, B.y + .92 - .02 * u, B.z - 1.75 + .03 * u], [B.x + .16, B.y + .20, B.z - .10], 44); else if (this.n === 'naam') zet([B.x + .20, B.y + .60 - .02 * u, B.z - 1.45 + .03 * u], [B.x + .10, B.y + .06, B.z - .45], 34);
    else if (this.n === 'don') bij([1.46 - .03 * u, -.50, 1.22], [0, .03, 1.36], 36); else if (this.n === 'dicht') bij([1.20 - .02 * u, -.52, 1.20], [0, .02, 1.36], 36);
    else if (this.wat === 'band') { /* allebei, van opzij */ bij([.62, -2.45 + .02 * u, 1.45], [.36, 0, 1.22], 42); if (this.n === 'oog') { /* heel dicht op Kling: dan is de held weg */ const k = glad(0, .75, u); a.lerp(this.bij(.80, -.98, 1.53), k); b.lerp((this._k2 ??= v3()).copy(this.kp), k); fov = 42 - 8 * k; } }
    else if (this.n === 'samen') bij([2.45 - .04 * u, .55, 1.34], [.10, .26, 1.28], 40); else if (this.n === 'hem') /* aan de kant van Kling: kijkt hij hem aan, dan zie je zijn gezicht */ bij([1.34 - .02 * u, .30, 1.24], [0, .02, 1.36], 36); else if (this.n === 'vader') bij([1.24 - .015 * u, -.40, 1.24], [0, .03, 1.33], 37);
    else if (this.n === 'kling') bij([.62, -.92, 1.46], [.30, .60, 1.30], 34); else { /* wijd, van onderen, en aan het eind omhoog naar het licht */ const k = this.n === 'licht' ? glad(0, 1.25, u) : 0; bij([2.30 - (this.n === 'licht' ? 0 : .03 * u), -.60, .86], [0, .22, 1.46], 46); b.lerp(this.bij(1.2, .3, 7.5), k); }
    P.copy(a).add(W); L.copy(b).add(W); return fov;
  }
}
