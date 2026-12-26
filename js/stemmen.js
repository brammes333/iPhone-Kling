// De echte stemmen: Kling, de held, Don Smolder en Pinch. In stem/lijst.json (gemaakt met stem/knip.mjs) staat per zin in welke opname hij zit (b), waar hij begint (a), hoe lang hij is (d), wanneer elk woord valt (w) en hoe hard het is (h, 50 keer per seconde). Een zin die er niet in staat blijft tekst met piepjes.
// praat.js zegt elk beeld welke zin er in beeld staat (stap). Het geluid loopt dan met de tekst mee, en andersom: q.t is altijd wat je op dat moment HOORT. Komt er geen beeld meer, dan staat het spel stil en zwijgt hij; daarna gaat hij verder waar hij was.
// Andere bestanden gebruiken: zin, duur, hard, letter en wie (voor de monden), en rest(q) (voor een filmpje dat op een zin wacht; q is wat praat.zeg teruggeeft).
import { I } from './instellingen.js';
import { plek } from './bewaard.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), TEL = '0123456789', KLINK = 'ooueoiieei' /* hoe je mond staat bij een cijfer */;
// hoe sterk het robotrandje over Klings stem is: 0 = uit, 1 = heel duidelijk een robot. De eigenaar heeft .5 gekozen, met de keten hieronder precies zo: niet veranderen zonder het te vragen
export const ROBOT = .5;
// rust = zoveel tellen blijft de tekst nog staan na het laatste woord. wacht = zo lang wacht een zin in een filmpje op een opname die nog niet klaar is. scheef = zoveel mogen geluid en spel uit elkaar lopen voor hij opnieuw begint. stil = na zoveel tikken (van 60 ms) zonder beeld staat het spel stil. max = zoveel tellen gesproken zinnen tegelijk in het geheugen (een minuut is 12 MB)
export const STEM_ = { rust: .45, wacht: .6, scheef: .35, stil: 7, max: globalThis.matchMedia?.('(pointer: coarse)').matches ? 200 : 600 };
// welke opnames bijna nodig zijn: per stuk van het spel een zin uit elk blok dat daar hoort. De opname waar die zin in staat wordt klaargezet, en die van het stuk erna ook
export const BLOK = {
  opening: ['held|Shit!', 'held|Tell me that was your stomach.', 'kling|Find who?'], ren: ['kling|The water is coming. RUN!', 'kling|Good. Keep dashing.', 'kling|You like this, do you?'], muis: ['kling|Metal ones. Clear them out.'], gang: ['kling|Old lock hall. Nobody has been here for years.', 'kling|Bullseye!', 'kling|Return to sender.'], vleermuis: ['kling|Bat on a stick. Classy.'], baasgang: ['kling|It is quiet. I hate quiet.'], baas: ['kling|You know the drill by now. Next time you fall in, just get out again.', 'kling|You smell terrible.', 'kling|He is down! Hit him!'],
  genade: ['kling|Oh. Okay. That was... really brutal.', 'kling|Wait. I can use that.', 'held|Is that safe?'], klaar: ['kling|More rats. Perfect timing!', 'kling|Still charging.', 'kling|Smell that? Fresh air!', 'held|You lived up there?'], buis: ['kling|Daylight! Come on, come on!', 'held|What? Who is that?', "smolder|Watch it, kid. I'm busy.", 'pinch|Oof!'], woest: ['kling|He stays under water now. Maybe you should test your new stun bomb on him. He might come up with his mouth open!', 'kling|Got him! Wait for the big bomb!', 'held|Oh shit. He remembers me.', 'kling|You smell terrible.', 'kling|He is down! Hit him!'], eind: ['kling|Too much?', 'held|No. More.'],
  training: ['smolder|You walk loud for a little guy.', 'smolder|Hey! Watch the coat.', 'smolder|Personal space, kid.', 'smolder|Stop breaking my stuff!'], altijd: ['kling|No no no. Get up!'], vast: ['kling|Stuck? Tap me. I will tell you what to do.']
};
const NA = { opening: 'ren', ren: 'muis', muis: 'gang', gang: 'vleermuis', vleermuis: 'baasgang', baasgang: 'baas', baas: 'genade', genade: 'klaar', klaar: 'buis', woest: 'eind' }, FILMS = { opening: 'opening', genade: 'genade', bom: 'genade', buis: 'buis', don: 'training', woestin: 'woest', leiding: 'woest', woesteind: 'eind' };
// het robotrandje: iets minder laag, een klein beetje schuring, een korte buis eromheen, en een brommetje erdoorheen. k = hoe sterk. Geeft terug waar de stem in moet
export function robotKeten(a, k, uit) {
  const G = v => { const g = a.createGain(); g.gain.value = v; return g; }, F = (type, f, q, g = 0) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; }, in_ = G(1), som = G(1 / (1 + .10 * k)), hp = F('highpass', 80 + 170 * k, .7), hel = F('peaking', 2300, .9, 4 * k), lp = F('lowpass', 13000 - 5000 * k, .7), ruw = a.createWaveShaper(), n = 1025, d = 1 + 2.2 * k, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(d * x) / d; } /* zacht blijft precies even hard, alleen de toppen worden plat */ ruw.curve = c; in_.connect(hp); hp.connect(ruw); ruw.connect(hel); hel.connect(lp);
  const droog = G(1 - .30 * k), ring = G(0), rw = G(.55 * k), o = a.createOscillator(), del = a.createDelay(.05), terug = G(.52 * k), kw = G(.50 * k); lp.connect(droog); droog.connect(som); o.frequency.value = 58; o.connect(ring.gain); o.start(); lp.connect(ring); ring.connect(rw); rw.connect(som); del.delayTime.value = .0068; lp.connect(del); del.connect(terug); terug.connect(del); del.connect(kw); kw.connect(som); som.connect(uit);
  return { in: in_, weg: () => { try { o.stop(); som.disconnect(); } catch {} } };
}
export class Stemmen {
  constructor(S) { this.S = S; this.L = null; this.r = {}; this.rij = []; this.nu = null; this.robot = ROBOT; this.deel = ''; this.stilN = 0; this.dood = false; S.praat.stem = this; this.haal(); setInterval(() => { if (!document.hidden) this.voorraad(); }, 1000); }
  async haal() {
    let L = null; try { const r = await fetch('stem/lijst.json'); if (r.ok) L = await r.json(); } catch {} if (!L?.z || !L.b) return; const per = {}; for (const z of Object.values(L.z)) (per[z.b] ??= []).push(z);
    /* voor en na = een randje stilte uit de opname erbij, nooit iets van de buren: de ene browser telt een mp3 een paar honderdste later dan de andere */ for (const n in per) { const R = per[n].sort((p, q) => p.a - q.a); R.forEach((z, i) => { z.voor = klem((z.a - (i ? R[i - 1].a + R[i - 1].d : 0)) / 2, 0, .03); z.na = klem(((R[i + 1]?.a ?? L.b[n]?.T ?? z.a + z.d) - z.a - z.d) / 2, 0, .08); }); } this.L = L; this.r = {}; this.voorraad();
  }
  // ---------------- wat er is ----------------
  zin(wie, tekst) { const z = this.L?.z[wie + '|' + tekst]; return z && this.L.b[z.b] ? z : null; }
  duur(wie, tekst) { return this.zin(wie, tekst)?.d || 0; }
  // hoeveel tellen deze zin nog duurt: 0 als hij klaar, weggehaald of zonder stem is. Staat hij nog in de rij, dan zijn hele lengte
  rest(q) { const z = q && (q.stem || this.zin(q.wie, q.tekst)), P = this.S.praat; return !z ? 0 : P.nu === q ? q.stem ? Math.max(0, z.d - q.t) : 0 : P.rij.includes(q) ? z.d : 0; }
  // ---------------- wat je nu hoort ----------------
  get zegt() { const q = this.S.praat.nu; return q?.stem && this.tijd(q) < q.stem.d ? q : null; }
  tijd(q) { return this.nu?.q === q ? Math.max(q.t, this.hoor()) : q.t; }
  hoor() { const s = this.nu, a = s.a; return a.currentTime - s.t0 - (a.outputLatency || 0); }
  get don() { return this.S.donfilm?.f ? this.S.don?.stem ?? null : null; } /* zijn intro heeft zijn eigen stem (donstem.js) */
  get wie() { return this.zegt?.wie || (this.don !== null ? 'smolder' : null); }
  hard(wie) { const q = this.zegt; if (!q || q.wie !== wie) return wie === 'smolder' ? this.don : null; const t = this.tijd(q); if (t <= 0) return 0; const h = q.stem.h || '', k = t * 50, n = Math.floor(k), v = m => +(h[m] || 0) / 9; return v(n) + (v(n + 1) - v(n)) * (k - n); }
  letter(wie) {
    const q = this.zegt; if (!q || q.wie !== wie) { const d = wie === 'smolder' && this.don !== null ? this.S.praat.nu : null, c = d?.n > 0 && d.n < d.tekst.length ? d.tekst[d.n - 1].toLowerCase() : ''; return /[a-z]/.test(c) ? c : ''; }
    const t = this.tijd(q), w = q.stem.w || [], i = w.findIndex(p => t >= p[0] && t < p[1]); if (i < 0) return ''; const s = (q.tekst.match(/\S+/g)?.[i] || '').toLowerCase().replace(/[^a-z0-9]/g, ''), c = s[Math.min(s.length - 1, Math.floor(s.length * (t - w[i][0]) / (w[i][1] - w[i][0])))] || '', k = TEL.indexOf(c); return c && k >= 0 ? KLINK[k] : c;
  }
  // hoeveel letters hij dan gezegd heeft: elk woord op zijn eigen moment
  letters(z, tekst, t) { if (t >= z.d) return tekst.length; const w = z.w; if (!w) return Math.floor(tekst.length * klem(t / z.d, 0, 1)); let k = 0, n = 0; for (const m of tekst.matchAll(/\S+/g)) { const p = w[k++]; if (!p || t < p[0]) break; n = m.index + Math.ceil(m[0].length * klem((t - p[0]) / Math.max(.01, p[1] - p[0]), 0, 1)); } return Math.min(n, tekst.length); }
  // ---------------- meelopen met praat.js ----------------
  // een nieuwe zin komt in beeld. Zet iemand anders er zijn eigen klok op (Dons intro), dan blijft hij hier stil: zie stap
  begin(q) { this.stop(); const z = this.zin(q.wie, q.tekst); if (!z || this.r[z.b]?.fout) return; q.stem = z; q.c = 0; q.wachtT = 0; q.klok = q.eigen = t => this.letters(z, q.tekst, t); this.pak(z.b, true); }
  // elk beeld, ook als niemand iets zegt
  beeld() { this.stilN = 0; const { S } = this, d = !!S.held?.flauw, q = S.praat.nu; if (d && !this.dood && q?.stem && q.t > .1) S.praat.weg(q); /* hij gaat dood: midden in zijn zin stil */ this.dood = d; if (this.waar() !== this.deel) this.voorraad(); for (const r of S.praat.rij) { const z = this.zin(r.wie, r.tekst); if (z) this.pak(z.b); } }
  // q.c = de klok van het spel, q.t = wat je hoort. Is het geluid verder dan het spel (het beeld haperde), dan haalt de tekst hem in. Is het spel veel verder, dan begint het geluid opnieuw op de goede plek
  stap(q, dt) {
    if (q.klok !== q.eigen) { this.stop(); q.stem = null; q.t += dt; return; } const { S } = this, z = q.stem, a = S.praat.ac; q.c += dt; if (this.nu && this.nu.q !== q) this.stop(); if (!I.geluid || a?.state !== 'running' || S.pauze) { this.stop(); q.t = Math.max(q.t, q.c); return; }
    if (this.nu) { const h = this.hoor(); if (q.c - h <= STEM_.scheef) { q.c = Math.max(q.c, h); q.t = Math.max(q.t, h); return; } this.stop(); }
    if (q.c >= z.d - .03) { q.t = Math.max(q.t, q.c); return; } const buf = this.pak(z.b, true)?.get(z); if (!buf) { q.laat = true; if (S.riool?.film && q.t <= 0 && q.wachtT < STEM_.wacht && !this.r[z.b]?.fout) { q.wachtT += dt; q.c = 0; return; } q.t = Math.max(q.t, q.c); return; }
    if (!q.begon && q.c <= .12) q.c = 0; /* te laat klaar: dan valt hij in bij het volgende woord */ if (q.laat && q.c > .12 && z.w?.some(([b, e]) => q.c > b + .05 && q.c < e)) { q.t = Math.max(q.t, q.c); return; } this.start(q, buf, Math.max(0, q.c), q.laat && q.c > .12);
  }
  // op = waar in de zin. in_ = hij valt in terwijl de tekst al loopt; anders wacht de tekst tot je het echt hoort
  start(q, buf, op, in_) {
    const { S } = this, a = S.praat.ac, z = q.stem, lat = a.outputLatency || 0, b = a.createBufferSource(), g = a.createGain(), robot = q.wie === 'kling' && this.robot > 0, V = this.L.b[z.b].v ?? 1, v = robot ? 1 : Math.min(V, .98 / Math.max(.01, buf.top || 0)) /* nooit zo hard dat het kraakt */, t = a.currentTime, voor = op > 0 ? 0 : z.voor; if (in_) op = Math.min(op + lat, z.d - .03); q.laat = false; q.begon = true; const eind = t + voor + z.d - op + z.na, in2 = Math.max(.004, op > 0 ? .012 : voor); b.buffer = buf; b.connect(g); g.connect(robot ? this.rand(V) : S.praat.uit);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + in2); g.gain.setValueAtTime(v, Math.max(t + in2, eind - .03)); g.gain.linearRampToValueAtTime(0, eind); b.start(0, op > 0 ? z.voor + op : 0); const s = this.nu = { q, b, g, a, t0: t + voor - op }; q.c = op - voor - lat; b.onended = () => { try { g.disconnect(); } catch {} if (this.nu === s) s.uit = true; };
    this.stilN = 0; clearInterval(this.waak); this.waak = setInterval(() => { if (!this.nu) { clearInterval(this.waak); return; } if (S.pauze || S.tv?.aan || S.menubeeld?.aan || ++this.stilN > STEM_.stil) { const w = this.nu.q; this.stop(); w.c = w.t; } }, 60);
  }
  // meteen stil, zonder tik
  stop() { const s = this.nu; if (!s) return; this.nu = null; clearInterval(this.waak); if (s.uit) return; try { const t = s.a.currentTime, g = s.g.gain; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .012); s.b.stop(t + .07); } catch {} }
  // een filmpje is overgeslagen: wat er nog gezegd werd of ging worden hoort daarbij
  over() { const P = this.S.praat; P.rij = P.rij.filter(r => !this.zin(r.wie, r.tekst)); if (P.nu?.stem) P.weg(); }
  // Klings randje. v = de versterking van die opname: pas erna, want ervoor zou hij meer gaan schuren dan de eigenaar heeft goedgekeurd
  rand(v) { const P = this.S.praat, a = P.ac; let r = this.rob; if (!r || r.a !== a || r.k !== this.robot) { r?.weg(); const na = a.createGain(); na.connect(P.uit); r = this.rob = { ...robotKeten(a, this.robot, na), na, a, k: this.robot }; } r.na.gain.setValueAtTime(v, a.currentTime); return r.in; }
  // ---------------- laden ----------------
  // waar in het spel je bent
  waar() { const { S } = this, r = S.riool; if (S.menu?.aan && !r?.aan) return 'menu'; if (r?.film?.soort in FILMS) return FILMS[r.film.soort]; if (!r?.aan) return 'training'; return r.fase === 'baas' && r.soort !== 'verhaal' ? 'woest' : r.fase; }
  voorraad() { if (!this.L) return; const w = this.deel = this.waar(), D = w === 'menu' ? [plek()?.fase || 'opening', 'opening'] : [w, NA[w]]; for (const d of [...D, 'altijd', this.S.verhaal?.stilT > 12 ? 'vast' : '']) for (const k of BLOK[d] || []) { const z = this.L.z[k]; if (z) this.pak(z.b); } }
  // de zinnen uit een opname (per zin een stukje geluid), of null als ze er nog niet zijn: dan worden ze nu gehaald. nu = hij praat al, dus deze eerst
  pak(n, nu) { const b = this.L?.b[n]; if (!b) return null; const r = this.r[n] ??= { buf: null, fout: 0, weer: 0 }, t = performance.now(); r.t = t; if (!r.buf && !r.bezig && t >= r.weer) { r.bezig = true; this.rij[nu ? 'unshift' : 'push']([n, b, r]); this.haalRij(); } else if (nu && r.bezig) { const i = this.rij.findIndex(q => q[2] === r); if (i > 0) this.rij.unshift(...this.rij.splice(i, 1)); } return r.buf; }
  // een voor een: een lange opname is even heel groot als hij wordt uitgepakt
  async haalRij() { if (this.haalt) return; this.haalt = true; while (this.rij.length) await this.laad(...this.rij.shift()); this.haalt = false; }
  async laad(n, b, r) {
    try {
      const x = await fetch('stem/' + b.f); if (!x.ok) throw 0; const d = await x.arrayBuffer(), a = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, Math.min(matchMedia('(pointer: coarse)').matches ? 32000 : 48000, this.S.praat.ac?.sampleRate || 48000)); /* zo kan uitpakken ook al voor de eerste tik, en kost het nooit meer geheugen dan nodig */ const u = await a.decodeAudioData(d), R = u.sampleRate, D = u.getChannelData(0), M = new Map(); r.duur = 0;
      /* alleen de zinnen bewaren: de stiltes ertussen zijn bijna de helft */ for (const z of Object.values(this.L.z)) { if (z.b !== n) continue; const i = Math.round((z.a - z.voor) * R), N = Math.max(1, Math.min(D.length - i, Math.round((z.voor + z.d + z.na) * R))), k = a.createBuffer(1, N, R); k.copyToChannel(D.subarray(i, i + N), 0); let top = 0; for (let j = i; j < i + N; j++) if (D[j] > top) top = D[j]; else if (-D[j] > top) top = -D[j]; k.top = top; M.set(z, k); r.duur += N / R; } r.buf = M; r.fout = 0;
    } catch { r.fout++; r.weer = performance.now() + 8000; /* dan gewoon piepjes, en later nog eens proberen */ }
    r.bezig = false; const L = Object.values(this.r).filter(q => q.buf).sort((p, q) => p.t - q.t); let som = L.reduce((s, q) => s + q.duur, 0); for (const q of L) { if (som <= STEM_.max || q === r || performance.now() - q.t < 2500) continue; som -= q.duur; q.buf = null; } /* wat nu speelt houdt zijn eigen stukje vast */
  }
}
