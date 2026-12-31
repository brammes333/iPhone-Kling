// Een gesprek (S.praten): een rij zinnen die netjes op elkaar wachten, ook als er later echte stemmen bij komen. Alleen de volgorde: hoe een gezicht en armen meedoen regelt de plek zelf, in doe.
// S.praten.begin([{ wie: 'kameleon', t: 'Ding!', soort: 'gewoon', doe: () => cam.speel(..), na: .3 }, ...], { klaar }) . wie: kling (standaard), held, kameleon, slang, ... (praat.js). doe = op het moment dat de zin begint. Hoeveel stilte er tussen twee zinnen zit zegt reactie.js (.3 tel, sneller bij boos, langer bij twijfel); na (stilte erna) en wacht (stilte ervoor) tellen alleen nog als er samen minstens een tel staat, of als er een regel zonder tekst tussen zit: dan is het een gebaar. naar = tegen wie Kling het zegt, als dat niet de held is (klingblik.js).
// Overslaan: springen of slaan (of tikken) gaat naar de volgende zin.
import { invoer } from './besturing.js';
import { pauze, TEMPO } from './reactie.js';
/* zonder opname: zo lang nadat je hem hebt kunnen lezen */ const LUCHT = .28, /* na de laatste zin blijft de tekst nog even staan */ LAATST = .2;
export class Gesprek {
  constructor(S) { this.S = S; this.L = null; }
  get bezig() { return !!this.L; }
  get zin() { return this.L?.[this.i] || null; }
  /* zwaard: true = hij voelt gevaar en houdt zijn zwaard tijdens dit gesprek in zijn hand (heldlijf.js, bergop) */ begin(L, { klaar = null, over = true, zwaard = false } = {}) { this.zwaard = zwaard; this.L = L; this.i = -1; this.klaar = klaar; this.over = over; this.rust = 0; this.q = null; this.volgende(); }
  // vlot = de stilte is al geweest, dus hij hoeft zelf niet meer te wachten
  volgende(vlot = false) { const z = this.L?.[++this.i]; this.q = null; this.stil_ = 0; this.uit_ = undefined; if (!z) { const k = this.klaar; this.L = this.klaar = null; k?.(); return; } this.rust = vlot ? 0 : z.wacht || 0; this.vlot = vlot && !z.t; this.t = 0; }
  // hoeveel stilte er na deze zin komt voor de volgende begint. Zit er een gebaar tussen (een regel zonder tekst die tijd kost), dan begint dat na de gewone stilte en houdt het zijn eigen tijd
  lucht() { const { L, i } = this, z = L[i]; let j = i + 1, w = 0; while (L[j] && !L[j].t) w += L[j++].wacht || 0; const n = L[j]; /* een blik of gebaar zonder eigen tijd (de boze blik op de dakrand) duurt zo lang als de zin erna wacht: dan mag die wacht niet opgaan in de gewone stilte, anders zie je hem nooit */ const gebaar = j > i + 1 && w + (n?.wacht || 0) >= .5; this.direct = !!n && w < .1 && !gebaar; if (!n) return (z.na ?? LUCHT) + LAATST; if (!this.direct) return z.na ?? TEMPO.gewoon; return Math.max(0, pauze(n.t, z.t, (z.na ?? TEMPO.gewoon) + w + (n.wacht || 0), n.tempo) - (this.S.stem?.aanloop(n.wie || 'kling', n.t) ?? 0)); }
  stop() { if (!this.L) return; this.L = this.klaar = null; if (this.q) this.S.praat.weg(this.q); this.q = null; }
  // nogNiet = een gebaar is nog niet af (stadmissie.js zet hem elk beeld): de volgende zin wacht
  stap(dt) {
    const hou = this.nogNiet; this.nogNiet = false; if (!this.L) return; const z = this.zin, { S } = this; this.t += dt; if (!this.q) { if ((this.rust -= dt) > 0) return; z.doe?.(); if (!z.t) { this.volgende(this.vlot); return; } this.q = S.praat.zeg(z.t, z.soort || (z.wie && z.wie !== 'kling' && z.wie !== 'held' ? z.wie : 'gewoon'), { voor: 6, wie: z.wie || 'kling', T: z.T, naar: z.naar }); this.t = 0; return; }
    const r = invoer.rand, door = this.over && this.t > .25 && (r.spring || r.slaan); if (door) { delete r.spring; delete r.slaan; S.praat.weg(this.q); this.volgende(); return; } const er = S.praat.heeft(this.q);
    /* met een opname telt wat je hoort, ook als zijn tekst nog in beeld staat */ if (this.q.stem) { this.stil_ = er ? S.stem.stilNa(this.q) : Math.max(0, this.stil_) + dt; if (this.stil_ >= (this.uit_ ??= this.lucht()) && !hou) this.volgende(this.direct); return; }
    if (er) return; if (this.uit_ === undefined) this.uit_ = z.na ?? LUCHT; if ((this.uit_ -= dt) <= 0 && !hou) this.volgende();
  }
}
