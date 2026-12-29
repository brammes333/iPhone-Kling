// De opgenomen geluiden van het gevecht met de robotspin: letter Q, en X51 tot X53 voor het afhakken van zijn poten. Wat elk geluid is staat in docs/delen/stad-en-spin.md.
// sg = een los geluid op een plek in de kuil (p in maten van de kuil, zonder p klinkt het bij jou). spinLus = wat doorloopt, elk beeld. Het oude, gemaakte geluid klinkt alleen als de opname er nog niet is.
import { v3, klem, glad } from './rioolbak.js';
import { kl, lu } from './deelgeluid.js';
import { LOOP } from './spinloop.js';
const _p = v3(), VER = 17; /* hij is groot: je hoort hem de hele kuil door */
const bij = (P, p) => p ? { pos: _p.copy(p).add(P.g.position) } : {};
export const sg = (P, id, hard, p, o, oud, rust) => kl(P.S, id, hard, { ver: VER, ...bij(P, p), ...o }, oud, rust);
export const sl = (P, id, hard, p, o) => lu(P.S, id, hard, { ver: VER, ...bij(P, p), ...o });
// ---- zijn stem in het gevecht ----
// Een keel: nooit twee kreten door elkaar. Een nieuwe breekt de oude zacht af, behalve als die belangrijker was (r). Van elke soort zijn er een paar, en nooit twee keer dezelfde na elkaar. Praat er iemand, dan gaat hij zachter; een waarschuwing (w) blijft goed te horen.
// L = de kreten. Elke kreet is een stapel van [opname, hoe hard, vanaf waar, hoe lang (allebei in tellen van de opname), toon, na zoveel tellen]. L12 = een brul met een gil van metaal erbovenop, Q26 = een gil van staal, Q04 = kwaad sissen, Q03 = zijn kaken, Q16 = tjirpen, Q05 en Q40 = staal dat steeds strakker gaat staan
export const STEM = {
  /* kort, voor een gewone steek */ steek: { r: 2, L: [[['L12', .62, .04, .55, 1.50], ['Q03', .50, .72, .40, 1.10]], [['Q26', .58, .52, .55, 1.25], ['Q16', .35, 1.05, .40, .55]], [['Q04', .66, 1.10, .60, 1.05], ['Q26', .35, 1.40, .45, .92]], [['L12', .60, 1.15, .70, 1.75], ['Q03', .50, 1.98, .45, 1.20]]] },
  /* een lange sis: hij laadt zijn web */ web: { r: 2, L: [[['Q04', .62, .50, 1.05, 1.35]], [['Q04', .55, .85, .95, 1.12], ['Q16', .40, .20, .45, .60]], [['Q04', .60, .30, 1.25, 1.55], ['Q26', .28, 2.1, .7, .8]]] },
  /* grommen, terwijl hij de muur op loopt */ klim: { r: 2, L: [[['L12', .60, .45, 1.40, .90]], [['Q26', .55, 1.75, 1.20, .64], ['Q03', .45, .72, .9, .8]]] }, muur: { r: 2, L: [[['Q04', .60, 1.05, .95, .90]], [['L12', .56, .04, .80, 1.28]]] },
  /* krijsend van het plafond */ val: { r: 4, w: true, L: [[['Q26', .85, .02, 1.45, 1.16]], [['L12', .80, .04, 1.55, 1.42], ['Q26', .40, .90, 1.10, .98]]] },
  /* recht op je af uit het donker: alles tegelijk, zo hard als hij kan */ sprong: { r: 6, w: true, L: [[['L12', 1, .04, 1.70, 1.02], ['Q26', .85, .02, 1.45, 1.30]], [['L12', 1, .04, 1.60, 1.20], ['Q26', .80, .70, 1.30, .85]], [['Q55', 1, 0, 1.90, 1.05], ['Q26', .55, .02, 1.45, 1.40]]] },
  /* de diepe steek: aanzwellen tot hij toeslaat. Hier is het derde getal waar in de opname het hardste stuk zit: dat valt precies op de klap */ diep: { r: 4, w: true, zwelt: true, L: [[['Q04', .90, 1.34], ['Q05', .50, 1.10]], [['Q04', .80, 1.34], ['Q40', .42, 3.05]], [['Q04', .85, 1.34], ['Q37', .45, 2.05]]] }, klap: { r: 4, w: true, L: [[['L12', .92, .04, .95, .92]], [['L12', .85, .04, .95, 1.10], ['Q26', .50, .30, .80, .74]]] },
  /* de lange schreeuw: hij roept de kleintjes */ roep: { r: 4, w: true, L: [[['L12', .86, .04, 2.60, 1.18], ['Q26', .50, .02, 1.80, .78]], [['Q26', .82, .02, 1.75, .70], ['L12', .55, .04, 2.60, 1.42, .22]], [['L12', .92, .04, 2.35, .98], ['Q04', .60, .50, 1.55, .74, .10]]] },
  /* pijn, schrik (hij struikelt, of de haak pakt hem), omvallen, zich losrukken en weer opstaan */ pijn: { r: 5, L: [[['Q26', .80, .02, 1.25, 1.05]], [['Q26', .78, .70, 1.10, 1.28]], [['L12', .72, .04, 1.20, 1.62], ['Q26', .38, 1.35, .90, 1.10]], [['Q26', .78, 1.55, 1.35, .90]]] }, schrik: { r: 3, L: [[['Q26', .60, .08, .55, 1.45]], [['L12', .56, .04, .65, 1.85]], [['Q26', .60, 1.10, .55, 1.32], ['Q03', .40, .72, .40, 1.3]]] },
  omval: { r: 5, L: [[['Q26', .90, .85, 1.85, .88]], [['L12', .92, .04, 2.10, 1.08], ['Q26', .35, .02, 1.40, 1.35]]] }, losruk: { r: 5, L: [[['L12', .95, .04, 1.80, 1.05], ['Q04', .50, 1.00, .90, .85]], [['Q26', .85, .02, 1.45, .80], ['L12', .55, .04, 1.40, 1.40]]] }, boos: { r: 3, L: [[['Q04', .74, .95, 1.15, .72]], [['L12', .70, .70, 1.50, .95]]] } };
const keel = P => P.keel ??= { G: [], t: 0, T: 0, r: 0, z: 1, was: {}, pijn: -9 }, stop = (K, d) => { for (const q of K.G) q[0].stop(d); K.G.length = 0; }, dof = (P, w) => { const n = P.S.praat?.nu; return n && !n.uit ? w ? .8 : .5 : 1; };
// T = alleen bij de diepe steek: over zoveel tellen slaat hij toe
export function stem(P, soort, T = 0) {
  const W = STEM[soort], K = keel(P), was = K.was[soort]; if (K.G.length && K.t < K.T - .3 && K.r > W.r) return null; let i = Math.random() * (W.L.length - (was === undefined ? 0 : 1)) | 0; if (i >= was) i++; stop(K, .16); K.was[soort] = i; K.t = K.T = 0; K.r = W.r; K.w = !!W.w; K.z = dof(P, K.w); K.soort = soort; const k = (P.soort === 'woest' ? .9 : 1) * (.94 + .12 * Math.random());
  for (let [id, hard, van, lang, toon, na = 0] of W.L[i]) { if (W.zwelt) { toon = klem(van / T, .35, 1.4); lang = van + .1; van = 0; } else toon *= k; const q = sg(P, id, hard * K.z, P.o.P, { van, lang: lang + .15 * toon, toon, na, wissel: 0 }); if (q) { K.G.push([q, hard]); K.T = Math.max(K.T, na + lang / toon); } } return K.G.length ? K : null;
}
// elk beeld: wat hij doet bepaalt wat hij roept
function roepLus(P, dt) {
  const { V, o } = P, K = keel(P), a = o.actie, n = a?.naam, nu = V.nu?.naam; K.t += dt; if (K.G.length) { if (K.t > K.T) stop(K, .2); else { const z = dof(P, K.w); if (z !== K.z) { K.z = z; for (const [q, h] of K.G) q.hard(h * z); } } }
  const nieuw = a !== K.a, ander = V.nu !== K.nu || nu !== K.naam; K.a = a; K.nu = V.nu; K.naam = nu; if (V.sp && !P.f) { /* hij ligt vast en steekt om zich heen */ const st = a?.st || null; if (st && st !== K.st) stem(P, 'steek'); K.st = st; } if (P.f || V.fase !== 'vecht') return; if (nieuw) K.b = 0;
  if (ander && (nu === 'web' || nu === 'muur')) stem(P, nu); else if (ander && nu === 'val') stem(P, 'klim'); else if (ander && nu === 'sprong') stem(P, 'muur'); if (!a) return;
  if (nieuw) { if (n === 'steek') a.zwaar ? stem(P, 'diep', LOOP.steek.haal + (a.extra || 0)) : stem(P, 'steek'); else if (n === 'hapert' || n === 'gebonden') stem(P, 'schrik'); }
  if (!K.b) { if (n === 'steek' && a.zwaar && a.tt >= LOOP.steek.haal) { K.b = 1; stem(P, 'klap'); } else if ((n === 'losruk' || n === 'val') && a.los) { K.b = 1; stem(P, a.spring ? 'sprong' : n); } else if (n === 'omval' && a.t > (a.B ?? 9) - .1) { K.b = 1; stem(P, 'omval'); } } else if (n === 'omval' && K.b === 1 && a.D !== undefined) { K.b = 2; stem(P, 'boos'); }
}
// pijn. In het gevecht uit zijn eigen keel, in een film een gil van staal: niet vaker dan eens per zoveel tellen en elke keer op een andere hoogte
export const gil = (P, hard, p, rust = 2.4) => { if (!P.f && (P.V?.fase === 'vecht' || P.V?.sp)) { const K = keel(P), t = P.S.tijd; if (t > K.pijn && t - K.pijn < 1.1) return null; K.pijn = t; return stem(P, 'pijn'); } return gilt(P, hard, p, rust); };
// bij het zagen van zijn laatste poot: de hele kreet, van het begin tot het eind. Kling praat er gewoon doorheen, en niets maakt hem zachter of breekt hem af (de eigenaar wil dat)
export const langeKreet = (P, hard, p, toon = 1, diep = .5) => { sg(P, 'L12', hard * diep, p, { van: .04, toon: toon * .88, wissel: 0, vrij: true }); return sg(P, 'Q26', hard, p, { van: .02, toon, wissel: 0, vrij: true }, null, .01); };
const gilt = (P, hard, p, rust) => sg(P, 'Q26', hard, p, { van: [.02, .70, 1.35][Math.random() * 3 | 0], wissel: .13 }, null, rust);
// zijn stem als hij roept. In het beginfilmpje is het zijn brul, in het gevecht gaan de eieren open
export function roept(P) { const { S, o, soort } = P, k = soort === 'woest' ? .9 : 1; if (P.f) { /* in het begin komt de brul met open muil erachteraan (Q55 in woederegie.js) */ sg(P, 'L12', P.f.soort === 'spinin' && S.klank?.kan('Q55') ? .55 : .85, o.P, { van: .04, toon: .92 * k, wissel: 0 }); sg(P, 'Q04', .8, o.P, { van: .55, toon: .74 * k }); } else stem(P, 'roep'); sg(P, 'Q16', P.f ? .45 : .6, o.P, { van: .1, toon: k }); if (!P.f) sg(P, 'Q17', .7, o.P, { na: .8 }); return S.klank?.kan('Q04'); }
export function spinLus(P, dt) {
  const { S, V, o, kj, f } = P, eind = f?.soort === 'spineind' || V.fase === 'uit' || V.fase === 'eind', H = P.hp, D = P.ql ??= { p: v3().copy(o.P), v: 0, kaak: 4, rug: false }; if (!(dt > 0)) return;
  /* de bliksem om de held: zo hard als je hem ziet, en in het gevecht blijft hij zacht knetteren */ sl(P, 'Q53', P.wb ? P.wb.kracht * (f ? .20 + .55 * P.wb.wild : .17) : 0, null, { naam: 'bliksem' });
  /* de grot zelf: onder alles, en iets harder als het stil is */ sl(P, 'Q45', eind || V.fase === 'uit' ? .55 : .36);
  if (eind) { D.p.copy(o.P); D.v = 0; return; } roepLus(P, dt);
  const v = Math.min(14, D.p.distanceTo(o.P) / dt); D.p.copy(o.P); D.v += (v - D.v) * (1 - Math.exp(-7 * dt)); const n = P.kn.T.length;
  /* rent hij, dan hoor je acht poten door elkaar */ sl(P, 'Q02', V.valt ? 0 : .62 * glad(2.6, 7.5, D.v), o.P, { toon: .84 + .022 * D.v });
  /* de touwen slepen mee, met elk touw een maat zwaarder */ sl(P, 'Q35', n ? (.25 + .12 * Math.min(4, n)) * glad(.6, 5, D.v) : 0, o.P, { toon: .9 + .02 * D.v });
  /* zijn poot zit vast: rukken en schrapen. Heb je hem aan het touw, dan kraakt dat */ const w = V.fase === 'vecht' && !V.bind ? V.mikpunt() : null; if (w) sl(P, 'Q07', .72, w.p); if (V.bind) sl(P, 'Q11', .62, V.bind.f.nu);
  /* zolang dit klinkt kun je hem raken */ if (V.open) sl(P, 'Q38', .62, o.P, { toon: .92 + .16 * (1 - klem(V.openT ?? 1, 0, 1)) });
  /* de kleintjes: hoe meer, hoe harder, en vlakbij als ze op je zitten */ let k = 0, b = null, l = 1e9; for (const r of kj.r) { if (r.dood || r.weg || !r.p) continue; k++; const d = r.op ? 0 : r.p.distanceTo(H); if (d < l) { l = d; b = r.p; } } if (k) sl(P, 'Q18', Math.min(.8, .28 + .07 * k), b, { ver: 7 });
  /* zijn kaken, als hij niets anders doet */ if (!f && V.fase === 'vecht' && !V.valt && !w && !V.bind && !P.keel.G.length && (D.kaak -= dt) < 0) { D.kaak = 5.5 + 5 * Math.random(); sg(P, 'Q03', .5, o.P, { van: Math.random() < .5 ? .2 : 1.75, lang: 1.5, wissel: .1 }); }
  /* je landt op zijn rug */ const rug = !!P.sl.op?.rug; if (rug && !D.rug) sg(P, 'Q30', .6, null, { lang: .5 }); D.rug = rug;
}
