// De muziek: lange stukken die meelopen met waar je bent, nooit losse muziekjes. Er zijn er drie: m (de achtervolging tot en met de ratten), b (Robo Croc) en w (de Enraged). Elk stuk heeft standen, allemaal in hetzelfde tempo en dezelfde toon, en ze staan alle drie in D klein. In muziek/lijst.json (gemaakt met geluid/maakmuziek.mjs) staat per stuk waar elke stand begint en eindigt, hoe lang een maat is en waar de eerste begint.
// Een stand heet naar zijn stuk: m1 hartslag, m2 opbouw, m3 vol, m4 uitloop | b1 er loert iets, b2 het gevecht, b3 jouw kans, b4 razend, b5 uitloop | w1 dreiging, w2 het gevecht, w3 alles stroomt over, w4 jouw kans, w5 uitloop.
// Het vierde stuk, o, is van de octopus-baas in zijn zaal (versie 1 van Suno, gekozen door de eigenaar op 1 januari 2027): o1 rustig, o2 het beest, o4 vol. Wanneer wat klinkt staat in zaal(), het plan in het document Muziekplan voor het gevecht met de octopus. Niet voor een game die geld oplevert: gemaakt met gratis Suno.
// wil() zegt per plek in het spel welke stand het moet zijn (0 = geen muziek: dat is vaak zo, met opzet). De rest gaat vanzelf: wisselen op de maat met een lange overvloei, rondlopen binnen een stand, na een stilte verder waar hij was, dof als hij doodgaat, zachter als er iemand praat, en stil als het spel stil staat.
// De eigenaar koos stuk m (versie 1) en keurde de overgangen goed. b en w zijn 's nachts gemaakt met zijn vooraf gegeven ja, en nog niet door hem gehoord. Een nieuw stuk eerst met proef: true in de lijst: dan zwijgt hij in het spel (S.muziek.proef = true laat hem toch horen). Hoe hard: de schuif Music (I.muziek, 60 = zoals goedgekeurd, 0 = uit).
import { I } from './instellingen.js';
import { T } from './opening.js';
import { W } from './rioolfilm.js';
import { FILM, GENADE as G } from './rioolkaart.js';
import { E, W1 } from './woestfilm.js';
import { GLAS } from './octopusglas.js';
/* de octopus: op deze tijd slaat zijn eerste tentakel op de grond nadat zijn kristal weg is (octopusregen.js, MIST) */ const MIST_ = 2.69, glad = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const MZ = { hard: .62, praat: .5, praatO: .75 /* de octopus zegt bij bijna elke aanval iets: dan maar een beetje zachter, anders gaat de muziek pompen */, over: 6 /* zoveel tellen lopen twee standen in elkaar over */, in: 3, uit: 5, knip: .06 /* de harde wissel onder een klap */, vlot: 2.6 /* in een gevecht gaat het overvloeien sneller */, wacht: 2 /* wisselen op elke zoveelste maat */ };
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), OP = new Float32Array(33), AF = new Float32Array(33); for (let i = 0; i < 33; i++) { OP[i] = Math.sin(i / 32 * Math.PI / 2); AF[i] = Math.cos(i / 32 * Math.PI / 2); }
export class Muziek {
  constructor(S) { this.S = S; this.L = null; this.B_ = {}; this.st = 0; this.nu = null; this.plek = {}; this.proef = false; this.beeldT = 0; this.vast = null; this.snel = 1; this.duik_ = 0; this.haal(); setInterval(() => { if (this.nu && performance.now() - this.beeldT > 260) this.bevries(); this.laad(); }, 80); }
  async haal() { try { const r = await fetch('muziek/lijst.json'); if (r.ok) this.L = await r.json(); } catch {} }
  // het stuk van een stand (m3 is stand 3 van stuk m), en of de opname ervan klaar staat
  stuk(st) { return st ? this.L?.stukken[st[0]] : null; }
  stand(st) { return this.stuk(st)?.standen[st[1]] || [0, 0]; }
  mag(n) { const q = this.L?.stukken[n]; return !!q && (!q.proef || this.proef); }
  uit(st) { return !!st && this.stuk(st).uit === +st[1]; }
  get b() { return this.B_[this.nodig()]; }
  // het gevecht begint helemaal opnieuw: de muziek ook, vanaf het eerste begin (wens van de eigenaar, 2 januari 2027)
  opnieuw() { if (this.nu) this.af(this.nu, 0, .25); this.nu = null; this.st = 0; this.vast = null; this.plek = {}; this.klaar4 = false; }
  get inZaal() { return this.S.plek?.id === 'zaal'; }
  // welk stuk hier hoort: er staat er altijd maar een klaar, want uitgepakt is zo'n stuk groot
  nodig() { const r = this.S.riool; if (this.inZaal) return 'o'; if (!r?.aan) return 'm'; if (r.fase === 'baas' || r.fase === 'genade') return r.soort === 'woest' ? 'w' : 'b'; return r.fase === 'vleermuis' || r.fase === 'baasgang' ? 'b' : 'm'; }
  // klein in het geheugen: 44.100 hertz op de computer, 24.000 op een telefoon
  async laad() {
    /* al in het hoofdmenu, dan is hij er bij het eerste beeld van de opening. Niet op het oefenterrein: daar is geen muziek */ const n = this.nodig(); /* op een telefoon ook niet in deel twee: daar is nog geen muziek, en uitgepakt is dit 55 MB */ const hier = this.S.menu?.aan || this.S.riool?.aan || this.inZaal || !this.S.kernen?.telefoon; for (const k in this.B_) if ((k !== n || !hier) && this.nu?.st?.[0] !== k) delete this.B_[k];
    if (this.B_[n] || this.bezig || !this.mag(n) || !I.geluid || !I.muziek || !(this.S.menu?.aan || this.S.riool?.aan || this.inZaal)) return; this.bezig = true; try { const o = new OfflineAudioContext(2, 1, globalThis.matchMedia?.('(pointer: coarse)').matches ? 24000 : 44100); this.B_[n] = await o.decodeAudioData(await (await fetch('muziek/' + this.L.stukken[n].f)).arrayBuffer()); } catch { await new Promise(r => setTimeout(r, 10000)); } this.bezig = false;
  }
  // ---------------- wat het moet zijn ----------------
  // [stand, hoe]: hoe = 'vlot' (op de eerstvolgende maat, sneller overvloeien), 'knip' (meteen, onder een klap), 'klap' (net zo, en vanaf het begin van die stand), 'in' (het eind van deze stand valt precies op de tel naar) of niets (op de maat overvloeien)
  wil() {
    const { S } = this, r = S.riool, f = r?.film; this.zacht = 1; this.doof = 0; this.rem = 1; if (this.inZaal && !S.menu?.aan) return this.zaal(f); if (!r?.aan || S.menu?.aan) return [0]; if (r.fase === 'baas' || r.fase === 'genade' || f?.soort === 'genade' || f?.soort === 'woesteind') return this.baas(r, f); if (f?.soort === 'opening') { const t = f.t; if (t < T.klap) return ['m3', 'knip']; if (t < W.voor) return [0, 'knip']; if (t < W.golf) return ['m2', 'in', W.golf - t]; return ['m3', 'klap']; /* precies op de klap van de muur begint het volle stuk. Ervoor bouwt hij door, zonder stilte */ }
    if (f?.soort === 'sprong') return f.tj === null || f.tj === undefined ? ['m3', 'door'] : [0, 'knip']; if (f) return [0]; if (r.fase === 'ren') return ['m3', 'door'];
    if (r.fase === 'muis') { const z = r.zwerm; if (!z || z.klaar) return this.loopUit(); if (!z.loopt) return [0]; return z.gulp < 2 ? ['m1'] : z.gulp < 3 ? ['m2'] : ['m3']; /* de eerste drie ratten nog op de hartslag */ } return this.loopUit(); /* overal verder: rustig laten uitlopen, en dan stil */
  }
  loopUit() { return this.st && !this.klaar4 ? [this.st[0] + this.stuk(this.st).uit] : [0]; }
  // de krokodil. Harde wissels vallen alleen onder een grote klap: zijn brul, een bom in zijn bek, de laatste klap. In de lucht en na de laatste klap is het stil
  baas(r, f) {
    const { S } = this, woest = r.soort === 'woest', x = woest ? 'w' : 'b', o = S.robots.cirkels.find(c => c.id === 'krokodil')?.robots[0], R = o?.robot, t = f?.t;
    if (f) switch (f.soort) {
      case 'woestin': return t < W1.bouw[0] ? [0] : t < W1.brul ? ['w1'] : ['w2', 'klap']; case 'leiding': return ['w3', 'vlot'];
      case 'genade': return t < G.oog ? ['b1', 'knip'] : t < G.los ? ['b4', 'klap'] : t < G.steek ? [0, 'knip'] /* hij hangt in de lucht: alleen de wind */ : t < G.stil ? ['b4', 'knip'] : [0, 'knip'];
      case 'woesteind': return t < E.laad[0] ? ['w1', 'knip'] : t < E.boem ? ['w3', 'vlot'] : [0, 'knip'];
      case undefined: return [t < FILM.wakker ? 'b1' : 'b2']; default: return [0];
    }
    if (r.fase !== 'baas' || !o || o.stuk > 0 || !(o.leven.nu > 0)) return this.loopUit(); if (R.genade) return [x + 1]; /* hij ligt, en wacht op je laatste klap */
    if (R.st === 'gewond' || R.st === 'suf') return [woest ? 'w4' : 'b3', 'knip']; if (woest) return [R.ronde > 1 || r.vloed?.bezig ? 'w3' : 'w2', 'vlot']; return [R.razend ? 'b4' : 'b2', 'vlot'];
  }
  // de octopus-baas. Hard afkappen en hard invallen alleen onder een klap of een schreeuw. this.zacht = hoe hard, hier en nu
  zaal(f) {
    const sp = this.S.plek, R = sp.baas?.robot, st = R?.st; if (f || sp.fase !== 'vecht' || !R) { /* de films zijn stil, ook als je aan het eind wegloopt (wens van de eigenaar, 2 januari 2027) */ return [0, 'knip']; }
    const vol = R.ronde > 1 && R.woest, na = R.ronde > 1 ? 'o4' : 'o2';
    if (st === 'glas') { /* nooit afkappen (wens van de eigenaar, 2 januari 2027): bij elke lading glas zakt de muziek verder weg, alsof je het bewustzijn verliest. Gaat je litteken aan, dan begint de maat voor de grote klap van o4, en die gaat steeds verder open. De klap valt precies op je schreeuw */ const t = R.kt, M = this.L?.stukken.o?.maat || 1.7, weg = glad(GLAS.groep[0][0], GLAS.mik + .2, t); if (t < GLAS.los - M) { this.doof = weg; this.zacht = 1 - .30 * weg; /* en hij zakt in, als een plaat die stilvalt */ this.rem = 1 - .38 * glad(2.93, 3.5, t) * (1 - glad(3.95, 4.4, t)) /* kort, rond de grote klap: langer leidt te veel af (wens van de eigenaar, 2 januari 2027) */; return ['o2', 'vlot']; } const u = Math.min(1, (t - GLAS.los + M) / M); this.doof = 1 - .62 * u * u; this.zacht = .70 + .30 * u; this.loopt = true; return ['o4', 'aanloop', GLAS.los - t]; }
    if (this.loopt) { /* je schreeuw: loopt de klap niet gelijk (het spel stond even stil), dan alsnog precies nu */ this.loopt = false; if (vol && this.nu?.st === 'o4' && Math.abs(this.waar() - (this.stuk('o4').klap?.[4] ?? 0)) > .09) this.st = 0; }
    if (st === 'razend') return ['o4', 'vlot']; /* vanaf dat jij razend bent stopt de muziek niet meer (wens van de eigenaar, 2 januari 2027) */ const door = R.woest || R.razend; if (st === 'mist') return door ? ['o4', 'vlot'] : R.kt < MIST_ ? [0, 'knip'] : [na, 'klap']; /* zijn tentakels slaan op de grond: daar valt de volgende stand in */
    if (st === 'wankel' && R.suf === 'kristal') return door ? ['o4', 'vlot'] : [0, 'knip']; /* het kristal tegen zijn hoofd */ if (st === 'laad') { /* hij hangt leeg */ if (door) { this.zacht = .7; return ['o4', 'vlot']; } this.zacht = .35; return ['o1', 'vlot']; } if (st === 'regen' || R.tussen === 1) return [R.ronde > 2 ? 'o2' : 'o1', 'vlot'];
    return R.ronde < 1 ? ['o1', 'vlot'] : vol ? ['o4', R.razend ? 'vlot' : 'klap' /* je litteken gaat aan */] : ['o2', 'vlot'];
  }
  // ---------------- spelen ----------------
  get bak() { const a = this.S.praat.ac; if (this.B?.a === a) return this.B; const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 18000; g.gain.value = 0; f.connect(g); g.connect(this.S.praat.uit); return this.B = { a, g, f }; }
  /* ook als hij trager draait: o = waar hij was op tijd t, v = hoe snel hij sindsdien draait */ waar(q = this.nu) { return q ? q.o + Math.max(0, this.S.praat.ac.currentTime - q.t) * q.v : 0; }
  // de tijd vertraagt, en de muziek zakt mee, als een plaat die je afremt (wens van de eigenaar, 2 januari 2027). Een gewone rake klap (een paar beelden bijna stil) hoor je niet, een lange wel. In de opening en de sprong naar de stad niet: die zijn op de muziek geknipt
  draai(tempo, dt) {
    const q = this.nu, n = this.S.praat.ac.currentTime, f = this.S.riool?.film?.soort; if (this.S.hap > .15) this.lang = true; else if (!(this.S.hap > 0) && tempo > .9) this.lang = false; const vast = f === 'opening' || f === 'sprong' || tempo < .08 && !this.lang; const doel = (vast || tempo > .95 ? 1 : klem(tempo ** .45, .42, 1)) * (this.rem ?? 1); this.snel += (doel - this.snel) * (1 - Math.exp(-dt / (doel < this.snel ? .07 : .22))); if (Math.abs(this.snel - 1) < .004 && doel === 1) this.snel = 1;
    if (!q || Math.abs(q.v - this.snel) < .002) return; if (n > q.t) { q.o = this.waar(q); q.t = n; } q.v = this.snel; try { q.s.playbackRate.setValueAtTime(q.v, n); } catch {} }
  // een ontploffing duwt de muziek heel even weg: dan hoor je pas hoe zwaar hij is. k = hoe ver
  duik(k = .6) { this.duik_ = Math.max(this.duik_, Math.min(.8, k)); }
  maat(st, p, n = 1) { const { t0, maat } = this.stuk(st); return t0 + Math.max(0, Math.round((p - t0) / (maat * n))) * maat * n; }
  start(st, o, t, d) { const a = this.S.praat.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = this.B_[st[0]]; g.gain.value = 0; g.gain.setValueCurveAtTime(OP, t, d); s.connect(g); g.connect(this.bak.f); s.playbackRate.value = this.snel; s.start(t, o); this.nu = { st, s, g, o, t, d, t1: t, v: this.snel }; this.st = st; }
  af(q, t, d) { if (!q) return; const n = this.S.praat.ac.currentTime; try { if (n < q.t1 + q.d + .02) /* hij kwam nog op */ { const v = q.g.gain.value; q.g.gain.cancelScheduledValues(0); q.g.gain.setValueAtTime(v, n); q.g.gain.setTargetAtTime(0, Math.max(n, t), d / 3); } else q.g.gain.setValueCurveAtTime(AF, Math.max(n, t), d); q.s.stop(Math.max(n, t) + d * 1.7); q.s.onended = () => q.g.disconnect(); } catch { try { q.s.stop(); } catch {} } }
  // naar stand st: op de eerstvolgende maat, en daar verder waar die stand gebleven was
  naar(st, hoe, op) {
    const a = this.S.praat.ac, n = a.currentTime + .03, q = this.nu, L = q && this.stuk(q.st), [b0, b1] = this.stand(st); if (q) this.plek[q.st] = this.waar(); if (!st) { this.af(q, n, hoe === 'knip' ? MZ.knip : MZ.uit); this.nu = null; this.st = 0; return; }
    if (hoe === 'aanloop') { this.rem = 1; this.snel = 1; /* zo lang voor de klap van deze stand beginnen dat die er over op tellen is */ const o = Math.max(0, (this.stuk(st).klap?.[st[1]] ?? b0) - op + .03); this.af(q, n, .5); this.start(st, o, n, .5); return; }
    let o = hoe === 'in' ? Math.max(b0, b1 - op) : hoe === 'klap' ? this.stuk(st).klap?.[st[1]] ?? b0 : this.plek[st] ?? b0; if (hoe === 'klap') hoe = 'knip'; if (hoe !== 'in') { if (o < b0 - .1 || o > b1 - MZ.over - 4) o = b0; o = this.maat(st, o, 4); } if (!q || hoe === 'knip' || hoe === 'in') { this.af(q, n, MZ.knip); this.start(st, o, n, hoe === 'knip' ? MZ.knip : hoe === 'door' ? .8 : Math.min(MZ.in, op || 9)); return; }
    const vlot = hoe === 'vlot', over = vlot ? MZ.vlot : MZ.over, M = L.maat * (vlot ? 1 : MZ.wacht), p = this.waar() + .12, t = n - .03 + (L.t0 + Math.ceil((p - L.t0) / M) * M - this.waar()) / q.v; /* daar valt de maat van wat je nu hoort */ this.af(q, t, over); this.start(st, o, t, over);
  }
  bevries() { const q = this.nu; this.vast = { st: q.st, o: this.waar() }; this.plek[q.st] = this.vast.o; this.af(q, 0, .12); this.nu = null; }
  // elk beeld (spel.js)
  beeld(tempo = 1) {
    const dt = Math.min(.1, (performance.now() - this.beeldT) / 1000); this.beeldT = performance.now(); this.duik_ *= Math.exp(-dt / .28); const a = this.S.praat.ac, aan = this.L && I.geluid && a?.state === 'running' && (I.muziek ?? 60) > 0; if (!aan) { if (this.nu) this.naar(0, 'knip'); return; } const { S } = this, B = this.bak, t = a.currentTime; let [w, hoe, op] = this.wil(); this.draai(tempo, dt); if (w && !(this.mag(w[0]) && this.B_[w[0]])) w = 0; /* de opname is er nog niet */
    if (this.vast) { const v = this.vast; this.vast = null; if (v.st === w || this.uit(w) && this.B_[v.st[0]]) { this.start(v.st, v.o, t + .03, .35); return; } this.st = 0; }
    if (w !== this.st || !this.nu && w) { if (w === 'm3' && (hoe === 'door' || hoe === 'klap') && this.st === 'm2' && this.nu && Math.abs(this.waar() - this.stand('m3')[0]) < (hoe === 'klap' ? .07 : 1.2)) /* het stuk loopt daar zelf over */ { this.st = this.nu.st = 'm3'; } else if (!(this.uit(w) && this.klaar4)) this.naar(w, hoe, op); }
    if (!this.uit(w)) this.klaar4 = false; const q = this.nu; if (q && t > q.t1) { const [b0, b1] = this.stand(q.st), p = this.waar(); if (this.uit(q.st)) { if (p > b1 - 1) { this.klaar4 = true; this.naar(0); } } else if (p > b1 - MZ.over - .3 && !(q.st === 'm2' && hoe === 'in')) { this.plek[q.st] = b0; const st = q.st; this.st = 0; this.nu = q; this.rond(st, b0); } }
    const dood = !!S.held?.flauw, traag = tempo < .6, oct = this.nu?.st?.[0] === 'o', dof = oct && !!S.held?.gepakt && !dood; /* hij heeft je vast: alsof je onder water zit */ B.g.gain.setTargetAtTime(MZ.hard * (this.stuk(this.nu?.st)?.k ?? 1) * (I.muziek ?? 60) / 60 * (S.stem?.zegt ? oct ? MZ.praatO : MZ.praat : 1) * (dood ? .45 : 1) * (this.zacht ?? 1) * (1 - this.duik_), t, this.duik_ > .2 ? .02 : S.riool?.film ? .06 : .18); B.f.frequency.setTargetAtTime(dood ? 420 : dof ? 520 : traag && !this.doof ? 1600 : 18000 * (380 / 18000) ** (this.doof || 0), t, this.doof ? .12 : dood || traag || dof ? .15 : .4);
  }
  // aan het eind van een stand terug naar het begin ervan, op de maat, met dezelfde overvloei
  rond(st, b0) { const q = this.nu, L = this.stuk(st), a = this.S.praat.ac, M = L.maat, p = this.waar() + .1, t = Math.max(a.currentTime + .02, a.currentTime + (L.t0 + Math.ceil((p - L.t0) / M) * M - this.waar()) / q.v); this.af(q, t, MZ.over); this.start(st, this.maat(st, b0, 4), t, MZ.over); }
}
