import { Mond } from './mond.js'; import { Spel, aanloop } from './octopusspel.js';
// Wat de alien (de octopus-baas) zegt. Zinnen met een ster heeft de eigenaar zelf gezegd of goedgekeurd (31 december 2026), de rest is een voorstel. Zijn stem is "Alien" uit ElevenLabs, door de eigenaar zelf gemaakt. Een zin veranderen of erbij? Dan ook in stem/alien.mjs: daar staat hoe hij hem zegt, en dat script knipt de opname.
// Wie hij is: oud, trots en neerbuigend. Mensen zijn voor hem vuil dat een mooie planeet heeft verpest, en jij hebt zijn schip neergehaald (de missie van Don).
// Hoe hij praat (wens van de eigenaar): eerst deftig, met moeilijke woorden. Hoe bozer hij wordt, hoe eenvoudiger, korter en feller. Daarom staan zijn zinnen per humeur: 0 = kalm, 1 = geergerd (vanaf zijn tweede ronde), 2 = razend (zijn laatste).
export const ZINNEN = {
  /* de eerste keer dat hij je ziet, [zin, stilte erna]. Sla je hem, dan houdt hij op */ ontmoet: [['Ten thousand stars, my ship has crossed. And you broke it.' /* ster */, .55], ['This world was magnificent. Your species made it a sewer.', .35], ['You are insignificant, human.' /* ster */, 1.15 /* de stilte voor de zin waar het om gaat */], ['Your debt is not.', .5]],
  /* daarna nog maar een zin */ weer: [['You return. Filth is remarkably persistent.', 'Still alive? How untidy.', 'My ship remains in ruins. Your debt remains unpaid.']],
  kristal: [
    ['Observe. This is how one sterilizes a planet.', 'I have extinguished civilizations with less effort.', 'Even gravity obeys me. So will you.', 'Do hold still. Precision deserves respect.'],
    ['Run, then. It changes nothing.', 'You cannot outrun a mind.', 'You dodge like an insect.'],
    ['Stop MOVING!', 'BREAK!', 'Hold STILL!', 'DIE!']],
  /* hij springt op je af, en als hij al het glas optilt */ schok: [['You are beneath me.' /* ster */]], glas: [['Every shard shows the same vermin.' /* ster */]],
  greep: [['You squeezed this planet dry. Now you feel it.' /* ster */, 'Remarkable. So fragile, and yet so arrogant.'], ['You squeezed this planet dry. Now you feel it.', 'So small. So breakable.'], ['I will CRUSH you!', 'Got you!']],
  /* op volgorde: eerst het dreigement, en dan houdt hij zich eraan */ gestolen: [['Dare to take another one, and you will die.' /* ster */, 'I warned you.', 'MINE!']],
  /* je slaat zijn kristal kapot op de grond */ gesmasht: [["No, you fool! You don't know what you did!" /* ster */, 'Not AGAIN! You fool!']],
  /* hier breekt zijn deftigheid, midden in de zin */ razend: [['Your impertinence is... ENOUGH!']],
  gewonnen: [['One human less. The planet can breathe.', 'That settles the cost of one window.'], ['Insignificant.' /* ster */, 'As expected.'], ['Finally!', 'Stay DOWN!']],
  dood: [['This is not over. The others will come. You will pay for this.' /* ster */]],
};
/* zoveel tellen zit er minstens tussen twee zinnen in het gevecht. Wat hieronder in DRING staat komt er altijd meteen uit */ const RUST = 7, SOMS = { schok: 24 } /* er is maar een zin voor: die hoor je hooguit eens in de zoveel tellen, en niet als hij razend is */, DRING = { ontmoet: 1, glas: 1, weer: 1, gestolen: 1, gesmasht: 1, razend: 1, gewonnen: 1, dood: 1 };
/* wat Kling roept (wens van de eigenaar, 31 december 2026): zijn kristallen zijn op, nu kun je hem grijpen. En grijp je hem op een ander moment, dan krijg je een klap en zegt hij dat je moet wachten */ export const KLING = { leeg: ['He is out of crystals! Grab him, now!', 'That was his last one! Get him!', 'He is empty! Go, go, go!'], niet: ['Not now! Wait until his crystals are gone!'] };
/* wat Kling zegt aan het begin van een ronde waar je al eens in doodging (wens van de eigenaar, 31 december 2026: "Oh, I remember this! He's gonna ... and ..."). Ronde 1 tot en met 3, het glas, en als hij razend is. Nog een voorstel, en nog niet ingesproken */ export const WEET = [
  ["Oh, I remember this! He's gonna whip at you and jump on top of you!", "This again! He's gonna whip, and he's gonna jump!"],
  ["Oh, I remember this part! He's gonna sweep low and high, and slam you twice!", "Low, high, and a double slam! I remember this!"],
  ["Oh no, I remember this! He's gonna rip up the floor and try to grab you!", "The floor again! He's gonna throw it, and he's gonna grab you!"],
  ["Oh no, the glass! I remember this! We can't dodge it!"],
  ["He's gonna go crazy now! Low, high, jumping and slamming!"]];
const OPNAMES = ['d2-alien-1', 'd2-alien-2', 'd2-alien-3', 'd2-alien-4', 'd2-kling-alien'], ZACHT = .12; /* valt hij zichzelf in de rede, dan valt de oude zin in zoveel tellen weg */
export class AlienStem {
  constructor(S) { Object.assign(this, { S, rij: [], t: 0, rust: 0, over: {}, kent: false, humeur: 0, spel: new Spel() }); }
  // hoe lang hij over een zin doet: zo lang als de opname. Is die er niet, dan de leestijd uit praat.js
  duur(t) { return this.S.stem?.duur('octopus', t) || 1.3 + t.length / 17; }
  // zijn opnames klaarzetten en klaar houden. Geeft true als ze er zijn (of er niet komen)
  klaar() { const s = this.S.stem; if (!s?.L) return !s; return OPNAMES.map(n => !s.L.b[n] || !!s.pak(n) || s.r[n]?.fout > 0).every(Boolean); }
  // hoeveel tellen hij nog praat
  get rest() { const q = this.q, P = this.S.praat; return this.rij.length ? 9 : q && P.heeft(q) ? Math.max(0, q.stem ? P.nog(q) : q.T - q.t) : 0; }
  // de mondstand die nu bij zijn stem hoort (mond.js)
  mond(dt) { return (this.mnd ??= Object.assign(new Mond(this.S, 'octopus'), { voor: .045 })).stap(dt); }
  // de volgende versie die nog niet geweest is, bij hoe boos hij nu is
  pak(n) { const h = Math.min(this.humeur, ZINNEN[n].length - 1), L = ZINNEN[n][h], k = n + h; if (!this.over[k]?.length) this.over[k] = L.map((_, i) => i); return L[this.over[k].shift()]; }
  uit(tekst, speelt) { const T = this.duur(tekst); if (!speelt) this.speel(tekst, 0); this.q = this.sq = this.S.praat.zeg(tekst, 'mens' /* geen piepjes, rustig tempo */, { wie: 'octopus', T, voor: 1 }); this.rust = Math.max(RUST, T + 3); }
  zeg(n) { if (this.S.riool.film || !DRING[n] && (this.rust > 0 || this.rij.length) || SOMS[n] && (this.humeur > 1 || this.somsT?.[n] > 0)) return; if (SOMS[n]) (this.somsT ??= {})[n] = SOMS[n]; this.stop(); const t = this.pak(n); if (n === 'gewonnen' || n === 'dood') this.straks([[t, 0]]); else this.uit(t); }
  // Kling roept iets. niet = hooguit eens in de zoveel tellen
  kling(n) { const { S } = this; if (S.riool.film || S.held.flauw || n === 'niet' && this.nietT > 0) return; if (n === 'niet') this.nietT = 14; const i = this['k_' + n] = ((this['k_' + n] ?? -1) + 1) % KLING[n].length; S.praat.zeg(KLING[n][i], 'schrik', { voor: 3, dring: true, tot: 1 }); }
  // Kling weet nog wat er in deze ronde komt. Hij wacht tot de alien is uitgepraat, en die houdt dan zelf ook even zijn mond
  weet(nr) { if (WEET[nr]) this.wil = { nr, t: 0 }; }
  weetStap(dt) { const w = this.wil, { S } = this; if (!w) return; if (S.held.flauw || S.riool.film || (w.t += dt) > 4) { this.wil = null; return; } if (this.rest > 0) return; this.wil = null; const L = WEET[w.nr], i = (this.geweten ??= {})[w.nr] = ((this.geweten[w.nr] ?? -1) + 1) % L.length; S.praat.zeg(L[i], 'schrik', { voor: 3, dring: true, tot: 1 }); this.rust = Math.max(this.rust, (S.stem?.duur('kling', L[i]) || 1.3 + L[i].length / 17) + .4); }
  // zijn blik, gezicht en houding bij deze zin (octopusspel.js). Hij praat pas over zoveel tellen
  speel(tekst, voor) { this.sq = null; this.spel.begin(tekst, { w: this.S.stem?.zin('octopus', tekst)?.w, d: this.duur(tekst), voor, humeur: this.humeur }); }
  // zinnen na elkaar, [zin, stilte erna], met de aanloop van de eerste ervoor. Geeft terug hoe lang het samen duurt
  straks(L) { this.t = 0; let t = aanloop(L[0][0]) + .05; this.rij = L.map(([tekst, na]) => { const b = t; t += this.duur(tekst) + na; return { tekst, b }; }); return t; }
  // hij ziet je. Geeft terug hoeveel tellen hij staat te praten
  ontmoet() { this.over = {}; /* een nieuw gevecht: ook zijn dreigementen beginnen opnieuw */ if (this.kent) { this.weer = (this.weer ?? -1) + 1; const L = ZINNEN.weer[0]; this.stop(); return this.straks([[L[this.weer % L.length], .45]]); } this.kent = true; this.stop(); return this.straks(ZINNEN.ontmoet); }
  // hij houdt zijn mond, ook midden in een zin
  stop() { this.rij = []; this.spel.uit(); if (this.q && this.S.praat.heeft(this.q)) this.S.praat.weg(this.q, ZACHT); this.q = null; }
  stap(dt) { this.weetStap(dt); if ((this.kijkT = (this.kijkT || 0) - dt) <= 0) { this.kijkT = 1; this.klaar(); } this.rust = Math.max(0, this.rust - dt); this.nietT = Math.max(0, (this.nietT || 0) - dt); for (const n in this.somsT) this.somsT[n] -= dt; this.t += dt; const R = this.rij[0]; if (R && !R.speelt && this.t >= R.b - aanloop(R.tekst)) { R.speelt = true; this.speel(R.tekst, R.b - this.t); } if (R && this.t >= R.b) { this.rij.shift(); this.uit(R.tekst, true); }
    /* zijn stem is de klok. Moet hij op een ander wachten, dan wacht zijn lijf mee */ const q = this.sq, P = this.S.praat, er = q && P.heeft(q); this.spel.stap(dt, er ? q.t > 0 ? q.t : Math.min(0, this.spel.t + dt) : null); }
}
