// De krokodil opnieuw spelen (Robo Croc in het hoofdmenu): de gewone met je stunbom erbij ('weer'), en de Enraged Robo Croc ('woest'). Alleen getallen en regels, geen three.js.
// riool.soort zegt welke het is: 'verhaal', 'weer' of 'woest'. stelIn zet de getallen van het gevecht om: krokodil.js, krokowond.js, vlot.js en bom.js lezen die gewoon uit KROKODIL, ZINK en BOM. In het verhaal is alles precies zoals het was.
import { BOM, KROKODIL, ZINK } from './rioolkaart.js';
const GEWOON = [[KROKODIL, { ...KROKODIL }], [ZINK, { ...ZINK }], [BOM, { ...BOM }]];
export const WOEST = {
  naam: 'Enraged Robo Croc',
  krokodil: { // hij zwemt altijd onder water en komt alleen boven om te happen. Alles per ronde
    woest: true, leven: 1000, rondes: 4, per: 250, zwem: [12.5, 13, 13.5, 14.5], onder: [15.5, 16.5, 17.5, 19], richt: [1, 1, 1, 1], hap: .16, blijf: .55, terug: .65, happen: [2, 2, 3, 3], rust: [1.2, .9, .7, .5],
    open: [8, 8, 8, 8], suf: [6, 6, 6, 6], jaag: [6.1, 6.4, 6.7, 7], jaagOnder: 16, schade: 30, tanden: 20 // open = zo lang drijft hij verlamd met zijn bek open. tanden = zoveel is hij er na vier bommen kwijt: de rest vliegt eruit bij de laatste klap
  },
  // een hoop: na [zoveel] tellen is hij onder, per ronde. Altijd even snel, ook als je rent. weg en op = samen 3 tellen tot hij terug is
  zink: { na: 5.6, lang: 4.4, loop: 1, open: 1, diep: 1.5, weg: 1.5, op: 1.5 }, staan: [10, 8, 6, 6], zak: .44, // zak = zo'n deel van die tijd zakt hij, daarvoor ligt hij stil
  bom: { zoek: [34, 34, 34, 34], pak: 14, rommel: .45, bij: 6.4 }, // bij = zo ver van jou plonst de grote bom in het water
  laad: 15, lam: .7, raak: { vlieg: 1.5, drijf: 3.0, klap: 3.6 }, // je stunbom: tellen opladen, zo lang komt hij omhoog, en hoe ver van zijn lijf (m) hij afgaat: in de lucht of rollend, drijvend als een mijn, en hoe ver de klap reikt
  verlies: 3.4 // zo lang onthoudt een hoop dat je er net nog op stond
};
// de vloedgolf: bij 75%, 50% en 25%. n = zoveel golven, tussen = tellen ertussen, snel = m/s, hoog = zo hoog boven de grond moeten je voeten zijn. Een gewone sprong komt 2,19 m hoog, een dubbele 3,1
export const VLOED = { n: [0, 1, 2, 3], tussen: 1.55, snel: 11.5, van: 1.6, hoog: 2.25, gul: .07, dik: 1.1, sleur: 10, rust: 1.2, sprong: { weg: 1.7, brul: .9, T: 1.35, hoog: 6.2, ver: 5 } };
// pak je je stunbom, dan gaat alles langzamer, maar zijn handen niet: die pakken en gooien op gewone snelheid. deel = zo snel gaat de tijd dan, duur = hooguit zoveel echte tellen, in en uit = zo snel gaat het over
export const TRAAG = { deel: 1 / 3, duur: 4, in: .12, uit: .25 };
export class BomTraag {
  constructor() { this.k = 0; this.op = 0; }
  // dt = echte tellen, aan = het gevecht met de Enraged loopt, wiel = het wapenwiel is (bijna) nog open. Geeft terug hoe snel de tijd gaat, en zet held.bomSnel: zoveel harder lopen zijn handen dan de rest (stunbom.js, bomhouding.js)
  stap(dt, held, aan, wiel) {
    const pakt = !!held.bomHand || held.bomWil > 0 && !!held.bomHeeft && !(held.bomLaad > 0) && held.bomVrij(), wil = aan && pakt && this.op < TRAAG.duur; if (wil) { if (!wiel) this.op += dt; } else if (!pakt) this.op = held.bomLaad > 0 ? 0 : Math.max(0, this.op - dt); /* stopt hij hem weg zonder te gooien, dan komt de tijd langzaam terug */
    this.k = wil && wiel ? 1 : Math.max(0, Math.min(1, this.k + (wil ? dt / TRAAG.in : -dt / TRAAG.uit))); const f = 1 - (1 - TRAAG.deel) * this.k * this.k * (3 - 2 * this.k); held.bomSnel = 1 / f; return f;
  }
}
let staat = 'verhaal';
export function stelIn(soort) { if (soort === staat) return; staat = soort; for (const [O, was] of GEWOON) { for (const k in O) if (!(k in was)) delete O[k]; Object.assign(O, was); } if (soort === 'woest') { Object.assign(KROKODIL, WOEST.krokodil); Object.assign(ZINK, WOEST.zink); Object.assign(BOM, WOEST.bom); } }
// hoe snel een hoop zinkt in deze ronde
export function zinkRonde(n) { const T = WOEST.staan[Math.min(3, n)]; ZINK.lang = T * WOEST.zak; ZINK.na = T - ZINK.lang; }

// ---- wat er bewaard blijft: mag je hem opnieuw spelen, je beste tijden, en de tandvuisten. Blijft staan na New story ----
const NAAM = 'kling-kroko-1', leeg = () => ({ open: false, vuisten: false, tijd: {} });
let nu = null;
export function buit() { if (nu) return nu; nu = leeg(); try { const p = JSON.parse(localStorage.getItem(NAAM)); if (p) nu = { open: !!p.open, vuisten: !!p.vuisten, tijd: { weer: +p.tijd?.weer || 0, woest: +p.tijd?.woest || 0, spin: +p.tijd?.spin || 0, spinwoest: +p.tijd?.spinwoest || 0, kooi: +p.tijd?.kooi || 0, zaal: +p.tijd?.zaal || 0 } }; } catch {} return nu; }
export function bewaarBuit(wat) { Object.assign(buit(), wat); try { localStorage.setItem(NAAM, JSON.stringify(nu)); } catch {} return nu; }
// een nieuwe tijd. Geeft terug wat er op het scherm moet: { tijd, best, nieuw }
export function klok(soort, tijd) { const b = buit(), oud = b.tijd[soort] || 0, nieuw = !oud || tijd < oud; if (nieuw) bewaarBuit({ tijd: { ...b.tijd, [soort]: tijd } }); return { tijd, best: nieuw ? tijd : oud, nieuw }; }
// na een gevecht dat je los speelde: wat er in het hoofdmenu komt te staan (lijst 3, met Play again)
export const tijdTekst = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export function uitslag(soort, kop, tijd) { const k = klok(soort, tijd); return { soort, kop, tekst: `Time ${tijdTekst(k.tijd)}<br>` + (k.nieuw ? '<b>New best time!</b>' : `Best ${tijdTekst(k.best)}`) }; }
export const TANDSTOOT = 28; // zoveel schade doet een stoot met de tandvuisten. Met gewone vuisten is het 20 (SCHADE in leven.js)
export const wisBuit = () => { nu = leeg(); };
