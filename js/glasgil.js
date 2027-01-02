// de ene lange schreeuw van de speler terwijl hij al het glas in zijn rug krijgt: kreunen, "You bastard!", de grote schreeuw, en de brul als hij opstaat (wens van de eigenaar, 2 januari 2027).
// Het is een geluid van begin tot eind. Hapert het beeld, dan loopt het onhoorbaar iets sneller of langzamer, zodat elke klap op zijn plek blijft. Het geluid maken: stem/glasgil.mjs
import { I } from './instellingen.js';
export const GIL_ZIN = 'You bastard!';
/* [de klok van de aanval, waar het geluid dan is] */ const KLOK = [[1.84, 0], [2.06, .5], [2.28, 1.1], [2.50, 1.7], [2.71, 2.3], [2.93, 2.92], [3.15, 3.54], [3.41, 4.02], [3.61, 4.65], [3.855, 5.29], [4.013, 5.80], [6.855, 8.64]];
const plek = t => { let i = 1; while (i < KLOK.length - 1 && t > KLOK[i][0]) i++; const [a, b] = [KLOK[i - 1], KLOK[i]]; return b[1] + (t - b[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
export class GlasGil {
  constructor(S) { this.S = S; this.s = null; this.aan = false; this.stil = 0; }
  get zin() { return this.S.stem?.zin('held', GIL_ZIN); }
  // vast klaarzetten. Geeft het geluid, of null als het er nog niet is
  buf() { const z = this.zin; return z ? this.S.stem.pak(z.b, true)?.get(z) || null : null; }
  begin() { this.aan = !!this.buf() && I.geluid && this.S.praat.ac?.state === 'running'; this.na = 0; return this.aan; }
  speel(op) { const { S } = this, a = S.praat.ac, z = this.zin, buf = this.buf(); if (!buf || a?.state !== 'running' || op >= z.d - .05) return; this.weg(.03); const b = a.createBufferSource(), g = a.createGain(), t = a.currentTime, v = Math.min((S.stem.L.b[z.b].v ?? 1) * (z.k ?? 1), .98 / Math.max(.01, buf.top || 0)); b.buffer = buf; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); b.connect(g); g.connect(S.praat.uit); b.start(t, z.voor + Math.max(0, op)); this.s = { b, g, a, t, op: Math.max(0, op), r: 1 }; b.onended = () => { try { g.disconnect(); } catch {} }; clearInterval(this.waak); this.waak = setInterval(() => { if (!this.s) clearInterval(this.waak); else if (S.pauze || ++this.stil > 7) this.weg(.03); }, 60); }
  weg(z = .03) { const s = this.s; this.s = null; if (!s) return; try { const t = s.a.currentTime, g = s.g.gain; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else g.cancelScheduledValues(t); g.setTargetAtTime(0, t, z / 2); s.b.stop(t + z * 3); } catch {} }
  stop() { this.aan = false; this.weg(.08); }
  // elk beeld. kt = de klok van de glasaanval, los = je bent al opgestaan: dan loopt hij gewoon uit
  stap(dt, kt, los) {
    this.stil = 0; if (!this.aan) return; const { S } = this, z = this.zin; if (!z || S.held.flauw || !I.geluid) { this.stop(); return; } this.na = los ? this.na + dt : 0; const wil = los ? KLOK[KLOK.length - 1][1] + this.na : plek(kt); this.op = wil; if (wil >= z.d) { this.aan = false; this.s = null; return; } const s = this.s; if (!s) { this.speel(wil); return; }
    const n = s.a.currentTime; s.op += (n - s.t) * s.r; s.t = n; const e = wil - s.op; if (Math.abs(e) > .45) { this.speel(wil); return; } const r = 1 + Math.max(-.07, Math.min(.07, Math.abs(e) < .03 ? 0 : e * .5)); if (Math.abs(r - s.r) > .004) { s.r = r; s.b.playbackRate.setTargetAtTime(r, n, .05); }
  }
  // voor zijn mond: hoe hard hij nu schreeuwt, 0 tot 1
  hard(voor = 0) { const h = this.zin?.h || '', k = Math.max(0, (this.s ? this.s.op : 0) + voor) * 50, n = Math.floor(k), v = m => +(h[m] || 0) / 9; return v(n) + (v(n + 1) - v(n)) * (k - n); }
}
