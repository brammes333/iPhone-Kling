// Een gesprek (S.praten): een rij zinnen die netjes op elkaar wachten, ook als er later echte stemmen bij komen. Alleen de volgorde: hoe een gezicht en armen meedoen regelt de plek zelf, in doe.
// S.praten.begin([{ wie: 'kameleon', t: 'Ding!', soort: 'gewoon', doe: () => cam.speel(..), na: .3 }, ...], { klaar }) . wie: kling (standaard), held, kameleon, slang, ... (praat.js). doe = op het moment dat de zin begint, na = stilte erna, wacht = eerst zo lang stil. naar = tegen wie Kling het zegt, als dat niet de held is (klingblik.js).
// Overslaan: springen of slaan (of tikken) gaat naar de volgende zin.
import { invoer } from './besturing.js';
const LUCHT = .28;
export class Gesprek {
  constructor(S) { this.S = S; this.L = null; }
  get bezig() { return !!this.L; }
  get zin() { return this.L?.[this.i] || null; }
  begin(L, { klaar = null, over = true } = {}) { this.L = L; this.i = -1; this.klaar = klaar; this.over = over; this.rust = 0; this.q = null; this.volgende(); }
  volgende() { const z = this.L?.[++this.i]; this.q = null; if (!z) { const k = this.klaar; this.L = this.klaar = null; k?.(); return; } this.rust = z.wacht || 0; this.t = 0; }
  stop() { if (!this.L) return; this.L = this.klaar = null; if (this.q) this.S.praat.weg(this.q); this.q = null; }
  stap(dt) {
    if (!this.L) return; const z = this.zin, { S } = this; this.t += dt; if (!this.q) { if ((this.rust -= dt) > 0) return; z.doe?.(); if (!z.t) { this.volgende(); return; } this.q = S.praat.zeg(z.t, z.soort || (z.wie && z.wie !== 'kling' && z.wie !== 'held' ? z.wie : 'gewoon'), { voor: 6, wie: z.wie || 'kling', T: z.T, naar: z.naar }); this.t = 0; return; }
    const r = invoer.rand, door = this.over && this.t > .25 && (r.spring || r.slaan); if (door) { delete r.spring; delete r.slaan; S.praat.weg(this.q); } if (door || !S.praat.heeft(this.q)) { if (this.uit_ === undefined) this.uit_ = door ? 0 : z.na ?? LUCHT; if ((this.uit_ -= dt) <= 0) { this.uit_ = undefined; this.volgende(); } }
  }
}
