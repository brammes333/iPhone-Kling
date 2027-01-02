// Het tweede deel van het verhaal (S.plekken): welke plekken er zijn, in welke volgorde ze komen, hoe je van de ene naar de andere gaat, en wat er onderweg is gebeurd (S.plekken.s, bewaard in de browser).
// Elke plek is een PlekSpel (plekspel.js) in een eigen bestand. De stad en de kuil van de robotspin bestonden al en hebben hun eigen begin. Stukjes die in de stad zelf leven (mensen, drones, monsters, deuren) staan in STADSDELEN en hangen aan stadspel.js.
import { ValSpel } from './valspel.js';
import { LiftSpel } from './liftspel.js';
import { WinkelSpel } from './winkelspel.js';
import { DonkerSpel } from './donkerspel.js';
import { WebSpel } from './webspel.js';
import { KroegSpel } from './kroegspel.js';
import { KooiSpel } from './kooispel.js';
import { ZaalSpel } from './zaalspel.js';
import { StadMens } from './stadmens.js';
import { StadDrone } from './staddrone.js';
import { StadNest } from './stadnest.js';
import { StadDeur } from './staddeur.js';
import { StadPoort } from './stadpoort.js';
import { BUITEN, StadKroeg } from './stadkroeg.js';
import { StadThuis } from './stadthuis.js';
import { StadTuin } from './stadtuin.js';
import { StadLuik } from './stadluik.js';
import { StadPijl } from './stadpijl.js';
import { SchachtSpel } from './schachtspel.js';
import { PlanSpel } from './planspel.js';
import { StadMissie } from './stadmissie.js';
import * as MISSIE from './stadmissie.js';
import * as THUIS from './stadthuis.js';
import * as TUIN from './stadtuin.js';
import * as LUIK from './stadluik.js';
import { StadGang } from './stadgang.js';
import * as GANG from './stadgang.js';
import { START } from './stadkaart.js';
/* begin in de stad: [moment, plek, van]. Een stuk dat er nog niet is begint gewoon bij START */ export const STAD = { uitkooi: () => ['middag', GANG.BEGIN, 'uitkooi'] /* de tunnel van de neushoorn uit, bij het kanaal (stadgang.js) */, kanaal: () => ['middag', THUIS.BEGIN?.kanaal, 'kanaal'], huis: () => ['middag', THUIS.BEGIN?.na, 'na'], stad: () => ['middag', START, 'stad'], tuinweg: S => ['middag', S.stad.bijWinkel(), 'winkel'], stadavond: S => { /* uit het luik. Ben je daarna al bij Cam geweest, dan sta je voor zijn winkel, of voor de bar als je daar al binnen was */ const P = S.plekken, bar = (P.s.geweest || []).includes('kroeg'); return !P.reeks || !P.s.cam ? ['avond', LUIK.LUIK, 'luik'] : bar ? ['avond', BUITEN, 'kroeg'] : ['avond', S.stad.bijWinkel(), 'cam']; }, tuinfilm: () => ['middag', TUIN.BEGIN, 'film'], nestfilm: () => ['middag', TUIN.BEGIN, 'nest'], camfilm: () => ['middag', TUIN.BEGIN, 'speaker'], /* de missie van Don (stadmissie.js): voor de bar, op het dak bij het kanon, en op datzelfde dak als het schip al ligt */ missie: () => ['middag', MISSIE.BEGIN.missie, 'missie'], kanon: () => ['middag', MISSIE.OPDAK(), 'kanon'], wrak: () => ['middag', MISSIE.OPDAK(), 'wrak'], missiefilm: S => ['middag', MISSIE.OPDAK(), S.plekken.filmId] };
const KLAS = { val: ValSpel, lift: LiftSpel, winkel: WinkelSpel, donker: DonkerSpel, web: WebSpel, schacht: SchachtSpel, kroeg: KroegSpel, kooi: KooiSpel, plan: PlanSpel, zaal: ZaalSpel /* de octopus-baas in zijn eigen zaal */ };
export const STADSDELEN = [StadMens, StadDrone, StadNest, StadDeur, StadPoort, StadKroeg, StadThuis, StadTuin, StadLuik, StadPijl, StadGang, StadMissie];
// de volgorde. kanaal = uit het riool, rennen naar huis (de stad), val = de film uit de muurschildering, huis = weer in het huis, stad = over de daken naar de lift, tuinweg = van de winkel naar de tuin, schacht = door de oude mijn omhoog, stadavond = uit het luik in de straat
// uitkooi = na de neushoorn door zijn tunnel naar buiten, bij het kanaal, en terug naar de bar. plan = de kamer met het whiteboard, missie = samen het goede dak zoeken, kanon = op het dak, wrak = het schip ligt in het kanaal, zaal = door de deur in het wrak (schipdeur.js): het gevecht met de octopus-baas
// In de stad loopt alles door: kanaal, huis, stad, tuinweg en stadavond zijn dezelfde stad, alleen begin je ergens anders
export const REEKS = ['kanaal', 'val', 'huis', 'stad', 'lift', 'winkel', 'tuinweg', 'donker', 'web', 'spin', 'schacht', 'stadavond', 'kroeg', 'kooi', 'uitkooi', 'plan', 'missie', 'kanon', 'wrak', 'zaal'];
// de stukken van het verhaal in Scenes (lijst 8). Wat met 'r-' begint is een punt in het riool: r-fase-punt (bewaard.js)
export const HOOFDSTUK = [['opening', 'The chase'], ['r-ren-begin', 'First tunnel'], ['r-muis-muis', 'Rat room'], ['r-gang-gang', 'Lock hall'], ['r-vleermuis-vleermuis', 'Bat room'], ['r-baas-baas', 'Robo Croc'], ['bom', 'The way out'], ['kanaal', 'Running home'], ['stad', 'Over the rooftops'], ['winkel', 'Cells & Blades'], ['tuinweg', 'The garden'], ['donker', 'The dark'], ['web', 'The web room'], ['spin', 'Robo Spider'], ['schacht', 'The old mine'], ['stadavond', 'Evening in the city'], ['kroeg', 'The bar'], ['kooi', 'The pit'], ['uitkooi', 'The back door'], ['plan', 'The plan'], ['missie', 'Which roof?'], ['kanon', 'The cannon'], ['wrak', 'The crash'], ['zaal', 'The Alien']];
// de naam onder Start
export const WAAR = { bom: 'The way out', uitgang: 'The way out', kanaal: 'Running home', val: 'Home', huis: 'Home', stad: 'The city', lift: 'The lift', winkel: 'Cells & Blades', tuinweg: 'The garden', donker: 'The dark', web: 'The web room', spin: 'Robo Spider', schacht: 'The old mine', stadavond: 'The city, evening', kroeg: 'The bar', kooi: 'The pit', uitkooi: 'The back door', plan: 'The plan', missie: 'Which roof?', kanon: 'The cannon', wrak: 'The crash', zaal: 'The Alien' };
// films van deze plekken voor Scenes: [naam in Scenes, plek, knop]
export const FILMS = [['p-val', 'val', 'The day it fell'], ['p-lift', 'lift', 'Going down'], ['p-speaker', 'tuin', 'The speaker'], ['p-nest', 'tuin', 'The nest'], ['p-tuin', 'tuin', 'The ground gives way'], ['p-luik', 'schacht', 'Out of the mine'], ['p-cam', 'winkel', 'Paid in full'], ['p-kroeg', 'kroeg', 'Just pipes'], ['p-kooi', 'kooi', 'The pit'], ['p-kooieind', 'kooi', 'You start tomorrow'], ['p-plan', 'plan', 'The plan'], ['m-hond', 'missie', 'The first roof'], ['m-kip', 'missie', 'The second roof'], ['m-dak', 'missie', 'His roof, his cannon'], ['m-wacht', 'missie', 'Waiting for Pinch'], ['m-schot', 'missie', 'Three shots'], ['m-neer', 'missie', 'The ship comes down']];
const NAAM = 'kling-deel2-1', NIEUW = { lift: false /* de lift is al neergestort */, klus: false /* Cam gaf je het klusje */, oog: false /* je hebt Cams luidspreker en zijn cameraatje in de tuin ontdekt (tuincam.js) */, spin: false /* de robotspin is verslagen */, cam: false /* je hebt Cam verteld dat zijn tuin veilig is, en je geld gehad (verslag in winkelspel.js) */, brug: false /* je hebt het verhaal van de muurschildering gezien */, kroeg: false /* je bent bij de mobsters geweest */, kooi: false /* de neushoorn is verslagen */, plan: false /* je kent het plan van Don */, zoek: 0 /* zoveel foute daken heb je al gehad */, dak: false /* je bent bij het kanon geweest */, betaald: false /* Scraps heeft zijn geld */, schot: false /* het schip ligt in het kanaal */, waar: null /* waar je bent in het tweede deel (WAAR). null = nog in het riool (bewaard.js) */, wil: null /* aangevinkt op de kaart (stadgids.js) */, geweest: [] /* plekken op de kaart waar je echt geweest bent */ };
const $ = i => document.getElementById(i);
// de verhaallijn is verplicht (de eigenaar wil dat): elke stap [wat er dan gebeurd is, na welke plek van REEKS, waar je heen moet als het nog niet gebeurd is]. Is een stap nog niet gedaan, dan is alles erna ook nog niet gedaan
const STAPPEN = [['brug', 'huis', 'kanaal'], ['lift', 'lift', 'stad'], ['klus', 'winkel', 'winkel'], ['spin', 'spin', 'tuinweg'], /* uit het luik eerst terug naar Cam, en dan pas naar de bar */ ['cam', 'stadavond', 'stadavond'], ['kroeg', 'kroeg', 'stadavond'], ['kooi', 'kooi', 'kooi'], ['plan', 'plan', 'plan'], ['dak', 'missie', 'missie'], ['schot', 'kanon', 'kanon']];
export class Plekken {
  constructor(S, { speel, menu }) { this.S = S; this.speel = speel; this.menu = menu; this.L = {}; for (const id in KLAS) if (KLAS[id]) { try { this.L[id] = new KLAS[id](S, id); } catch (e) { console.error('plek ' + id, e); } } this.reeks = false; this.s = { ...NIEUW }; try { Object.assign(this.s, JSON.parse(localStorage.getItem(NAAM) || '{}')); } catch {} this.recht(); }
  // mag je hier al zijn? Zo niet, dan de plek waar je eerst heen moet
  mag(w) { const i = REEKS.indexOf(w), q = STAPPEN.find(([f, na]) => i > REEKS.indexOf(na) && !this.s[f]); return i < 0 || !q ? w : q[2]; }
  // wat er bewaard is moet kloppen met de volgorde van het verhaal: nooit de spin verslagen zonder de lift. Zo sla je nooit iets over, ook niet door een oude stand
  recht() { /* een stand van voor er een gesprek met Cam was: wie al in de bar was hoeft niet terug */ if (this.s.kroeg || this.s.waar === 'kroeg') this.s.cam = true; let ok = true; for (const [f] of STAPPEN) { if (!ok) this.s[f] = false; ok = ok && !!this.s[f]; } if (!this.s.plan) this.s.zoek = 0; if (!this.s.dak) this.s.betaald = false; /* stop je na de neushoorn, in de kuil of in zijn tunnel, dan ga je verder waar de tunnel uitkomt */ if (this.s.kooi && this.s.waar === 'kooi') this.s.waar = 'uitkooi'; if (this.s.waar) this.s.waar = this.mag(this.s.waar); }
  bewaar(q) { if (this.S.kijkje) return; Object.assign(this.s, q); /* je huis uit, en je bent in de stad */ if (q.brug && this.s.waar && /^(kanaal|val|huis)$/.test(this.s.waar)) this.s.waar = 'stad'; if (q.brug) this.S.stad.gids?.erin('thuis'); try { localStorage.setItem(NAAM, JSON.stringify(this.s)); } catch {} }
  vergeet() { this.s = { ...NIEUW, geweest: [] }; try { localStorage.removeItem(NAAM); } catch {} }
  heeft(w) { return w in this.L || w in STAD || w === 'bom' || w === 'uitgang'; }
  // moet deze plek de eerste keer nog gebouwd worden? Dan duurt het even
  nieuw(w) { const p = this.L[w] || (w === 'spin' ? this.S.spin : w in STAD ? this.S.stad : null); return !!p && !p.gebouwd; }
  // begin een plek. De rest is al uit (speel in spel.js)
  begin(w, van) { if (this.reeks && !this.S.kijkje && w in WAAR) this.bewaar({ waar: w === 'kroeg' && this.s.kooi && !this.s.plan ? 'uitkooi' /* na de neushoorn, op weg naar boven (kroegboven.js): stop je hier, dan begin je weer bij de tunnel */ : w, /* net uit het riool, of net je huis uit: alles van deel twee moet nog gebeuren, ook als je het al eens speelde. Anders is de lift al kapot en heeft Kling geen doel */ ...(w === 'kanaal' || w === 'stad' ? { lift: false, klus: false, oog: false, spin: false, cam: false, kroeg: false, kooi: false, plan: false, zoek: 0, dak: false, betaald: false, schot: false, wil: null, brug: w === 'stad', geweest: w === 'stad' ? (this.s.geweest || []).filter(q => !['winkel', 'tuin', 'kroeg'].includes(q)) : [] } : {}) }); const q = STAD[w]; if (q) { this.S.stad.bouw(); const [m, p, v] = q(this.S); this.S.stad.begin(m, p || START, v); return; } if (w === 'spin') { this.S.spin.begin('normaal'); return; } this.L[w].begin(van); const k = { winkel: 'winkel', kroeg: 'kroeg' }[w]; if (k && van !== 'film') this.S.stad.gids.erin(k); }
  // uit het hoofdmenu: vanaf hier spelen. Wat daarvoor gebeurde is dan gebeurd, wat erna komt nog niet
  hoofdstuk(w) { this.S.kijkje = null; const i = REEKS.indexOf(w), na = q => i > REEKS.indexOf(q); this.bewaar({ brug: na('val'), lift: na('lift'), klus: na('winkel'), oog: na('tuinweg'), spin: na('spin'), cam: na('stadavond'), kroeg: na('kroeg'), kooi: na('kooi'), plan: na('plan'), zoek: na('missie') ? 2 : 0, dak: na('missie'), betaald: na('kanon'), schot: na('kanon'), waar: null, wil: null }); this.reeks = i >= 0; this.speel(w); }
  // uit Scenes: alleen de film. De plek krijgt 'film' mee in erin()
  toon(id) { const f = FILMS.find(q => q[0] === id); if (!f) return; if (f[1] === 'kooi' && this.L.kooi) this.L.kooi.filmpje = id; /* welke van de twee */ if (id === 'p-luik') { this.begin('stadavond'); return; } if (f[1] === 'missie') { this.filmId = id; this.begin('missiefilm'); return; } if (f[1] === 'tuin' && TUIN.BEGIN) this.begin({ 'p-nest': 'nestfilm', 'p-speaker': 'camfilm' }[id] || 'tuinfilm'); else if (this.L[f[1]]) this.begin(f[1], 'film'); }
  // van de ene plek naar de volgende, via zwart
  verder(id) { if (this.S.kijkje) { this.menu(); return; } /* de film kwam uit Scenes: terug naar het hoofdmenu */ const w = REEKS[REEKS.indexOf({ brug: 'kanaal', brug2: 'huis', tuin: 'tuinweg' }[id] || id) + 1]; if (w) this.naar(w); }
  // hier houdt het verhaal voor nu op: het hoofdmenu met wat er hierna komt
  einde(uit) { if (this.S.kijkje) { this.menu(); return; } this.menu({ naar: 'test', knop: 'Training ground', ...uit }); }
  naar(w, meer) { if (this.gaat) return; this.reeks = true; /* je komt er in het verhaal zelf: dan is alles daarvoor gebeurd */ const i = REEKS.indexOf(w), q = {}; for (const [f, na] of STAPPEN) if (i > REEKS.indexOf(na) && !this.s[f]) q[f] = true; if (Object.keys(q).length) this.bewaar(q); this.over(() => this.speel(w), '', { nodig: w, ...meer }); }
  // beeld naar zwart (of wit), fn, en weer terug. Intussen staat het spel stil. nodig = waar je heen gaat. Bijna altijd is dat al lang klaar (achtergrond.js). Zo niet, dan blijft het zwart tot het er is, zonder tekst
  // wacht tot het beeld gelijkmatig loopt (de eerste beelden van een nieuwe plek haperen), hooguit 1,5 tel
  loopt(klaar) { const t0 = performance.now(), L = []; let o = 0; const k = t => { if (o) L.push(t - o); o = t; const q = L.slice(-4), m = Math.max(...q); if (q.length > 3 && (m < 40 || m < 1.35 * Math.min(...q)) || performance.now() - t0 > 1500) klaar(); else requestAnimationFrame(k); }; requestAnimationFrame(k); }
  over(fn, tekst = '', { uit = .45, in_ = .7, kleur = '', nodig = 'stad', wacht = 0 /* zo lang blijft het nog dicht: dan hoor je de plek eerst */ } = {}) { const { S } = this, z = $('zwart'); if (this.gaat) return; this.gaat = true; z.style.background = kleur; z.style.transition = `opacity ${uit}s ease`; z.style.opacity = 1; setTimeout(async () => { S.pauze = true; if (S.achter && !S.achter.heeft(nodig)) await S.achter.haalVoor(nodig); z.dataset.tekst = tekst; setTimeout(() => { this.rust = nodig === 'spin'; /* de film bij de spin begint pas als het beeld weer loopt */ try { fn(); } finally { S.pauze = false; this.gaat = false; z.dataset.tekst = ''; const licht = () => { this.rust = false; z.style.transition = `opacity ${in_}s ease`; z.style.opacity = 0; }; if (this.rust) this.loopt(licht); else if (wacht) setTimeout(licht, wacht * 1000); else requestAnimationFrame(() => requestAnimationFrame(licht)); } }, tekst ? 70 : 20); }, uit * 1000 + 30); }
}
