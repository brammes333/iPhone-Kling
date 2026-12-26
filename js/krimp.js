// De stunbom krimpt en groeit met schokjes: achter op zijn riem is hij klein, in zijn hand en onderweg vol. Alleen rekenwerk, geen three.js: het spel (stunbom.js, bomhouding.js, stunbeeld.js) en het filmpje (bomfilm.js, bomscene.js) gebruiken dezelfde sommen.
import { STUN } from './robotwaarden.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const KLEIN = STUN.klein;
// hoe groot hij is op tijd t, als hij op de momenten in L een schokje krijgt. Bij elk schokje springt hij even hard (in verhouding) een maat verder, en trilt hij na. van en naar = de maat ervoor en erna
// geeft terug: k = zijn maat (1 = vol), schok = hoe hard hij nu schokt (0 tot 1), n = zoveel schokjes heeft hij gehad
export function krimp(t, L, van = 1, naar = KLEIN) {
  let u = 0, schok = 0, tril = 0, n = 0; for (const s of L) { const w = t - s; if (w <= 0) continue; n++; u += glad(0, .055, w) / L.length; schok = Math.max(schok, Math.exp(-9 * w)); tril = Math.exp(-13 * w) * Math.sin(w * 75); } return { k: van * (naar / van) ** u * (1 + .09 * tril), schok, n };
}
// de maat van de bom die hij vast heeft: net gepakt klein, dan groot, en bij het wegstoppen weer klein
export const GROEI = STUN.pak.groei, WEGSCHOK = [.13, .23, .33]; // GROEI in tellen na het kiezen, WEGSCHOK als deel van het wegstoppen
export function bomMaat(held) { const W = held.bomWeg, na = held.bomNa || 0; /* bomNa: zie bomhouding.js */ if (W) return krimp(W.t - na, WEGSCHOK.map(u => u * W.T), W.van); return held.bomHand ? krimp(held.bomT - na, GROEI, KLEIN, 1) : { k: 1, schok: 0, n: 0 }; }
// onderweg terug naar zijn riem. u = deel van de weg, T = hoe lang die duurt, van = zo groot was hij
export function terugMaat(u, T, van = 1) { return krimp(u * T, [.26, .40, .54].map(x => x * T), van); }
