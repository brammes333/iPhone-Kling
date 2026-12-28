// Groot bouwwerk in kleine hapjes. Een plek bouwen duurt al gauw een seconde: in een keer staat het beeld dan stil. Daarom zijn de bouwers van de stad en de plekken opgeknipt (functies met een ster: na elk stukje een yield). Een naam met een streepje erachter (vloer_) is dezelfde functie als die zonder (vloer), maar dan in hapjes: yield* vloer_().
// Tijdens het laden op de achtergrond (achtergrond.js) gaat er elk beeld maar een hapje door. Roept iemand gewoon bouw() aan, dan gaat alles in een keer: het resultaat is altijd precies hetzelfde.
// Alles wat met een vast begingetal gemaakt wordt moet ook in hapjes hetzelfde worden. Een bestand met zijn eigen loterij (zaad) meldt die daarom hier: het spel dat tussen de hapjes doorloopt trekt dan nooit aan dezelfde loterij.
const LOTERIJ = [];
export const loterij = (nu, zet) => { LOTERIJ.push([nu, zet]); };
const stand = () => LOTERIJ.map(([nu]) => nu()), zetStand = L => LOTERIJ.forEach(([, zet], i) => { if (L[i] !== undefined) zet(L[i]); });

// een klus die in hapjes gaat. stap() doet het volgende hapje, alles() de rest in een keer
export class Klus {
  constructor(gen) { this.gen = gen; this.klaar = false; this.z = null; this.n = 0; }
  // ms = zo lang mag dit hapje ongeveer duren: moe() zegt daarna ja
  stap(ms = 2) { if (this.klaar) return; const oud = stand(), was = tot; tot = performance.now() + ms; if (this.z) zetStand(this.z); try { const r = this.gen.next(); this.n++; if (r.done) this.klaar = true; return r.value; } catch (e) { this.klaar = true; throw e; } finally { tot = was; this.z = stand(); zetStand(oud); } }
  alles() { while (!this.klaar) this.stap(Infinity); }
}
// in een bouwer: if (moe()) yield; op elke plek waar hij even mag stoppen. Alles in een keer (bouw()) stopt nooit
let tot = Infinity; export const moe = () => tot !== Infinity && performance.now() > tot;
// L.forEach(f), maar dan in hapjes: yield* stuks(L, f)
export function* stuks(L, f) { let i = 0; for (const q of L) { f(q, i++, L); if (moe()) yield; } }
// alles in een keer
export const heel = gen => { if (!gen?.next) return gen; for (;;) { const r = gen.next(); if (r.done) return r.value; } };
/* Een klas die in zijn constructor bouwt: zet daar knip(this.bouwen_(...)) in plaats van het werk zelf, met het werk in *bouwen_(). new X() bouwt dan nog steeds alles meteen. yield* nieuw(X, ...) maakt hem ook, maar dan in hapjes */
let uitstel = null;
export function knip(gen) { if (uitstel) uitstel.push(gen); else heel(gen); }
export function* nieuw(K, ...a) { const was = uitstel, L = uitstel = []; let o; try { o = new K(...a); } finally { uitstel = was; } for (const g of L) yield* g; return o; }
