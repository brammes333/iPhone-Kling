// De echte stem van Don Smolder in zijn intro. Het geluid staat in donstem.json (gemaakt met stem/maak.py): alle zinnen achter elkaar, met per zin waar hij begint (a), hoe lang hij is (d), wanneer elk woord valt (w) en hoe hard hij praat (h, 50 keer per seconde).
// donfilm.js zegt elk beeld waar in de zin het filmpje is (hou). Komt er een poosje niets, dan staat het spel stil en zwijgt hij ook; daarna gaat hij verder waar hij was. Zonder geluid lopen tekst en mond gewoon door.
import { I } from './instellingen.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export class DonStem {
  constructor(S) { this.S = S; this.d = this.buf = this.bron = null; this.i = -1; this.haal(); }
  async haal() { if (this.haalt || this.d) return; this.haalt = true; try { const r = await fetch('donstem.json'); if (r.ok) this.d = await r.json(); } catch {} this.haalt = false; }
  // het geluid klaarzetten: kan pas als de browser geluid toestaat (na een tik of een toets)
  async klaar() { const a = this.S.praat.ac; this.haal(); if (!this.d || !a || this.buf || this.bezig) return; this.bezig = true; try { const s = atob(this.d.mp3), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); this.buf = await a.decodeAudioData(b.buffer); this.d.mp3 = ''; } catch {} this.bezig = false; }
  zin(i) { return this.d?.z[i] || null; }
  // speel zin i, het filmpje is t seconden in die zin. Geeft terug waar het geluid echt is, of null als je niets hoort
  hou(i, t) {
    const a = this.S.praat.ac, z = this.zin(i); this.laatst = performance.now(); if (!z) { this.klaar(); return null; } if (!I.geluid || !a || a.state !== 'running' || t >= z.d - .03) { if (this.i !== i || !I.geluid) this.stop(); return null; } if (!this.buf) { this.klaar(); return null; }
    if (this.bron && this.i === i) return a.currentTime - this.t0 - (a.outputLatency || 0); this.stop(); const b = a.createBufferSource(), g = a.createGain(); b.buffer = this.buf; g.gain.value = 1; b.connect(g); g.connect(this.S.praat.uit); this.t0 = a.currentTime - t; this.i = i; this.bron = b; this.g = g; b.onended = () => { if (this.bron === b) this.bron = null; }; b.start(0, z.a + t, z.d - t);
    clearInterval(this.waak); this.waak = setInterval(() => { if (!this.bron) clearInterval(this.waak); else if (performance.now() - this.laatst > 350) this.stop(); }, 120); return t - (a.outputLatency || 0);
  }
  stop() { const b = this.bron, a = this.S.praat.ac; if (!b) return; this.bron = null; clearInterval(this.waak); try { this.g.gain.setTargetAtTime(0, a.currentTime, .015); b.stop(a.currentTime + .08); } catch {} }
  // hoe hard hij nu praat, 0 tot 1
  hard(i, t) { const h = this.zin(i)?.h; if (!h || t < 0) return 0; const k = t * 50, n = Math.floor(k), q = m => +(h[m] || 0) / 9; return q(n) + (q(n + 1) - q(n)) * (k - n); }
  // hoeveel letters hij dan gezegd heeft: elk woord op zijn eigen moment
  letters(i, tekst, t) { const w = this.zin(i)?.w; if (!w) return Math.floor(t * 17); let k = 0, n = 0; for (const m of tekst.matchAll(/\S+/g)) { const p = w[k++]; if (!p || t < p[0]) break; n = m.index + Math.ceil(m[0].length * klem((t - p[0]) / (p[1] - p[0]), 0, 1)); } return Math.min(n, tekst.length); }
}
