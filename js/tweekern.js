// Rekenen en tekenen op twee kernen, in het hele spel (de eigenaar wil dat, met de tussenbeelden erbij). Dit bestand zegt wanneer: welke plek er een tweede kern heeft, en welke er alvast een krijgt. Wat er heen gaat staat in kernlijn.js, het tekenen zelf in tekenaar.js.
// Elke plek (de stad, de spin, de kroeg, ...) heeft zijn eigen tweede kern met alleen de spullen van die plek. De volgende plek van het verhaal wordt alvast klaargezet terwijl je speelt, in kleine hapjes: kom je er, dan tekent hij meteen. Ga je ergens anders heen, dan tekent het spel zelf tot hij klaar is.
// Hij tekent op een eigen doek (.beeld2) dat precies op het gewone ligt. Gaat er iets mis, dan tekent het spel gewoon weer zelf, zoals altijd. Het hoofdmenu en de televisie van de pauze tekent het spel ook altijd zelf.
// ?kernen=1 = uit, ?kernen=2 = twee kernen zonder tussenbeelden, ?kernen=3 = met. Met ?snel (de tests) staat hij uit, tenzij je hem aanzet.
import { Kern } from './kernlijn.js';
import { Doeklijn } from './doeklijn.js';
import * as T from 'three';
import { gloedAan } from './gloed.js';
import { opTelefoon } from './scherm.js';
import { I } from './instellingen.js';
/* hap = zoveel milliseconden per beeld gaan er naar een tweede kern: nu = je bent er al en het spel tekent nog zelf, menu, spel = voor de volgende plek. */
const HAP = { nu: 8, menu: 6, spel: 2 }, NAAM = 'kling-kern', WEEK = 7 * 864e5;
const lees = () => { try { return JSON.parse(localStorage.getItem(NAAM)) || {}; } catch { return {}; } }, bewaar = q => { try { localStorage.setItem(NAAM, JSON.stringify(q)); } catch { /* dan niet */ } };
export class Tweekern {
  static kan() { return typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype && (!!window.KLINGKERN || !!import.meta.resolve); }
  /* de tekst van de tweede kern, een keer opgehaald. In een artifact staat alles al in een gewoon bestand (web/artifact.mjs), anders plakken we de losse bestanden hier aan elkaar, three.js ook: in een tweede kern werkt de lijst met adressen uit index.html niet, en zo hoeft hij zelf niets op te halen */
  static bron() {
    return this.bron_ ??= (async () => { const haal = async u => { const r = await fetch(u); if (!r.ok) throw Error('second core: ' + r.status); return r.text(); }, blob = (...t) => URL.createObjectURL(new Blob(t, { type: 'text/javascript' })); if (window.KLINGKERN) return [blob(await haal(window.KLINGKERN)), undefined];
      const drie = import.meta.resolve('three'); let t = await haal(drie); for (const [heel, naam] of [...t.matchAll(/from\s*['"](\.\/[^'"]+)['"]/g)]) if (t.includes(heel)) t = t.replaceAll(heel, `from '${blob(await haal(new URL(naam, drie)))}'`); const ruil = { three: blob(t) }; for (const n of ['gloed', 'spaar', 'kaartklok', 'cape', 'slinger', 'doekkern', 'tekenaar']) { let s = await haal(new URL(n + '.js', import.meta.url)); for (const k in ruil) s = s.replaceAll(`from '${k}'`, `from '${ruil[k]}'`); ruil[`./${n}.js`] = blob(s); } return [ruil['./tekenaar.js'], { type: 'module' }]; })();
  }
  static async werker() { return new Worker(...await this.bron()); }
  /* start de tweede kern hier echt, met three.js en een eigen doek? Op een klein doek, voor de meetknop in het menu: null = ja, anders wat er misging */
  static async proef() { if (!Tweekern.kan()) return 'not in this browser'; let w; try { w = await Tweekern.werker(); const off = document.createElement('canvas').transferControlToOffscreen(); return await new Promise(r => { w.onmessage = ({ data: q }) => { if (q.s !== 'tempo') r(q.s === 'er' ? null : String(q.t)); }; w.onerror = e => r(e.message || 'it did not start'); setTimeout(() => r('no answer'), 15000); w.postMessage({ s: 'begin', doek: off, toon: T.NoToneMapping, ruimte: T.SRGBColorSpace, schaduw: T.PCFShadowMap, licht: 1 }, [off]); w.postMessage({ s: 'er' }); }); } catch (e) { return String(e.message || e); } finally { w?.terminate(); } }
  constructor(S) {
    this.S = S; this.wil = false; /* mag de tweede kern er zelf beelden tussen tekenen? */ this.glad = true; this.fout = null; this.k = this.s = null; /* k tekent (of gaat dat doen), s staat klaar voor de volgende plek */ this.fps = 60; this.nr = 0; this.telefoon = opTelefoon(); this.tel = { ms: 0, over: 0, beelden: 0, getekend: 0, laat: 0 };
    const n = /[?&]kernen=(\d)/.exec(location.search)?.[1]; this.glad = n !== '2'; this.derde = n !== '2' && n !== '3'; /* ?kernen=3 = zoals het was: twee kernen, zonder de derde voor zijn cape */ this.wacht(); this.zet(n ? n > 1 : !/[?&]snel\b/.test(location.search) && !this.stuk);
  }
  /* hooguit 60 beelden per tel? Op een telefoon, tenzij je in Settings voor meer kiest */ get grens() { return this.telefoon && I.snel60 !== false; }
  get aan() { return this.k?.stand === 'aan'; }
  get toont() { return !!this.k?.toont; }
  get stand() { return this.k?.stand || 'uit'; }
  get onderweg() { return this.k?.onderweg || 0; }
  get doek() { return this.k?.doek; }
  get laadT() { return this.k?.laadT; }
  foto(u) { return this.k.foto(u); }
  zet(aan) { this.wil = !!aan && Tweekern.kan() && !this.fout; if (!this.wil) this.stop(); }
  stop() { for (const n of ['k', 's']) { this[n]?.stop(); this[n] = null; } this.merk(); }
  /* ging er iets mis, dan op deze plek niet nog eens. Twee keer mis = helemaal niet meer */
  mis(k, t) { if ((t === 'the video card stopped' || this.S.ren.getContext().isContextLost()) && this.leegGelopen()) { if (this.k === k) this.k = null; if (this.s === k) this.s = null; this.merk(); return; } this.fout = String(t); this.fouten = (this.fouten || 0) + 1; this.misPlek = k.plek; console.warn('tweekern ' + k.plek, t); if (this.k === k) this.k = null; if (this.s === k) this.s = null; if (this.fouten > 1) { this.wil = false; this.stop(); } this.merk(); }
  /* de videochip liep leeg (Android doet dat als je even weg bent): niet de schuld van de tweede kern. Even wachten, en dan een nieuwe. false = het gebeurt te vaak (drie keer in drie minuten), dan is er te weinig geheugen */
  leegGelopen() { const nu = performance.now(), L = this.leeg ??= []; if (!L.length || nu - L[L.length - 1] > 5000) L.push(nu); this.leegT = nu + 2500; return L.filter(t => nu - t < 18e4).length < 3; }
  get chipWeg() { if (this.leegT && performance.now() > this.leegT && !this.S.ren.getContext().isContextLost()) this.leegT = 0; return !!this.leegT; }
  // een telefoon met te weinig geheugen gooit de hele bladzijde weg. Gebeurt dat twee keer terwijl er een tweede kern was, dan een week lang zonder. Netjes weggaan telt niet
  wacht() { const q = lees(); if (q.open) bewaar({ n: (q.n || 0) + 1, t: Date.now() }); const p = lees(); this.stuk = p.n >= 2 && Date.now() - p.t < WEEK; if (p.n >= 2 && !this.stuk) bewaar({}); addEventListener('pagehide', () => this.merk(false)); document.addEventListener('visibilitychange', () => this.merk(!document.hidden)); }
  merk(mag = true) { const open = !!(mag && this.k); if (open === this.open) return; this.open = open; const q = lees(); bewaar({ n: q.n || 0, t: q.t || 0, open }); }
  // ---------------- waar, en wat daarna ----------------
  waar() { const { S } = this; return S.spin.aan ? 'spin' : S.stad.aan ? 'stad' : S.plek ? S.plek.id : S.riool.aan ? 'riool' : 'oefen'; }
  gloed() { return gloedAan(this.S); }
  /* twee tegelijk alleen op een computer: elke tweede kern heeft zijn eigen beelden op de videokaart, en een telefoon loopt daarmee vol */ twee() { return !this.telefoon; }
  // alles wat er op een plek te zien kan zijn (achtergrond.js weet dat), de lampen die daar branden en de mist
  wortels(id, vooruit) {
    const { S } = this, { scene } = S, A = S.achter, W = new Set(), s = A?.K.get(id); if (s) { for (const w of id === 'riool' ? [s, A.K.get('opening')] : [s]) for (const r of [...w.wortels(), ...w.eigen]) if (r) W.add(r); for (const r of A.gedeeld) W.add(r); if (id === 'riool') for (const r of A.inBeeld([...W])) W.add(r); } if (!vooruit || !s) for (const r of scene.children) { if (r.visible) { W.add(r); continue; } let n = 0; r.traverse(o => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) n++; }); if (n && n <= 3) W.add(r); }
    if (vooruit && s) return { W, lampen: () => A.lampen(s, [...s.wortels(), ...s.eigen].filter(Boolean)), mist: () => s.mist?.() || null, gl: s.gloed() }; return { W, lampen: () => { const L = []; scene.traverseVisible(l => { if (l.isLight) L.push(l); }); return L; }, mist: () => scene.fog, gl: this.gloed() };
  }
  /* de volgende plek een eigen tweede kern geven, als alles daar gebouwd is */
  vooruit() {
    const { S, k, s } = this, A = S.achter; if (!A?.aan || this.fout || this.chipWeg) return; const wil = k && k.stand !== 'aan' || k && !this.twee() ? null : A.volgende(k?.plek); /* in het menu maakt hij na elke start een nieuwe steeg */ if (s && (wil && wil !== s.plek && s.plek !== this.waar() /* zijn we daar net aangekomen, dan neemt wissel hem in dit beeld over: niet weggooien */ && s.stand === 'klaar' || s.steeg !== undefined && s.steeg !== S.opening.nieuw_ && s.steeg !== S.opening.steeg)) { s.stop(); this.s = null; }
    if (this.s || !wil || wil === k?.plek) return; if (!(wil === 'riool' ? ['riool', 'opening'] : [wil]).every(id => A.klaar(id))) return; this.s = new Kern(this, wil, true); if (wil === 'riool') this.s.steeg = S.opening.nieuw_;
  }
  wissel(id) {
    const oud = this.k, s = this.s; this.k = null; oud?.verberg(); if (s?.plek === id) { this.k = s; this.s = null; } else if (s && !(this.twee() && this.S.achter?.volgende(id) === s.plek)) { s.stop(); this.s = null; }
    /* waar hij vandaan komt is soms ook waar hij straks weer heen gaat (de stad, zijn droom, de stad): dan blijft die staan */ if (oud) { if (!this.s && this.twee() && oud.stand === 'aan' && this.S.achter?.volgende(id) === oud.plek) { oud.stand = 'klaar'; this.s = oud; } else oud.stop(); }
    if (!this.k && !(this.fout && this.misPlek === id)) { this.fout = null; this.k = new Kern(this, id, false); } this.merk();
  }
  // ---------------- elk beeld ----------------
  // aan het begin van elk beeld, ook in het menu: een hapje werk voor een tweede kern die nog niet klaar is
  na() { if (!this.wil) return; const menu = this.S.menubeeld.aan, { k, s } = this; if (k?.stand === 'laadt') k.stap(menu ? HAP.menu : HAP.nu); else if (s?.stand === 'laadt') s.stap(menu ? HAP.menu : HAP.spel); if (++this.nr % 30 === 0) this.vooruit(); }
  // in plaats van tekenen. false = het spel moet zelf tekenen
  beeld() {
    if (!this.wil) { this.S.fig?.doek?.hier(); return false; } const id = this.waar(); if (!this.k && this.chipWeg) { this.S.fig?.doek?.hier(); return false; } if (this.k?.plek !== id && (this.k || !(this.fout && this.misPlek === id))) this.wissel(id); const { k } = this; if (!k || k.stand === 'uit' || k.stand === 'laadt') { this.S.fig.doek?.hier(); return false; } if (k.stand === 'klaar') k.wek(); else k.beeld(); const zicht = this.k === k && k.toont; if (!zicht) this.S.fig.doek?.hier(); else if (!this.S.fig.doek && this.derde && Doeklijn.kan()) this.S.fig.doek = new Doeklijn(this.S, () => Tweekern.werker()); /* de derde kern: zijn cape en zijn haar */ /* tekent hij rustig door, dan heeft het spel zijn eigen grote beelden (gloed.js) niet nodig. Moet het toch weer zelf tekenen, dan maakt het ze opnieuw */ if (!zicht) this.rustig = 0; else if (this.telefoon && (this.rustig = (this.rustig || 0) + 1) === 90) this.S.gloed.weg(); return zicht;
  }
  verberg() { this.S.fig?.doek?.hier(); this.k?.verberg(); }
  // wat de tweede kern terugzegt over een beeld
  getekend(q) { const t = this.tel, nu = performance.now(); t.ms += (q.ms - t.ms) * .1; t.nu = q.ms; t.beelden++; t.getekend += q.n; t.glad = q.glad; t.kaart = q.kaart; t.calls = q.calls; if (q.nieuw) { t.laat += q.nieuw; (t.wat ??= []).push(q.wat); } this.fn = (this.fn || 0) + q.n; if (!(nu - this.ft < 1e4)) { this.ft = nu; this.fn = 0; } else if (nu - this.ft > 500) { this.fps = this.fn * 1000 / (nu - this.ft); this.ft = nu; this.fn = 0; } }
}
