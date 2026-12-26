// Hoe de krokodil spartelt met het zwaard door zijn snuit, en hoe je dat in je controller voelt. Alleen getallen. a = tellen sinds de tweede steek. Het wordt steeds heviger, tot het na LANG tellen in een keer ophoudt.
import { GENADE } from './rioolkaart.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const LANG = GENADE.lang;
export const VLAGEN = [[0, .95, .50], [1.35, 2.20, .60], [2.55, 3.35, .70], [3.65, 4.40, .81], [4.65, 5.35, .92], [5.55, 6.20, 1.04], [6.36, 6.95, 1.17], [7.08, LANG, 1.32]]; // [van, tot, hoe hard]: elke vlaag is harder dan de vorige, en de rust ertussen steeds korter. De laatste houdt niet op
export const TOP = VLAGEN[VLAGEN.length - 1][2], ZWAAI = 9.5; // zo snel slaat zijn lijf heen en weer (krokodilvorm.js)
// de klok van zijn lijf: die loopt steeds sneller, en staat stil als hij het opgeeft
export const klok = a => { a = klem(a, 0, LANG); return .80 * a + .375 * a * a / LANG; };
export const spartel = a => { if (a <= 0 || a >= LANG) return 0; let s = (.16 + .56 * (a / LANG) ** 1.6) * glad(0, .1, a); for (const [b, e, k] of VLAGEN) s = Math.max(s, k * glad(b, b + .08, a) * (e >= LANG ? 1 : 1 - glad(e, e + .20, a))); return s; };
// hoe ver zijn lijf uitslaat. Geeft hij het op, dan valt het gewoon neer
export const lijf = a => a < LANG ? spartel(a) : TOP * Math.max(0, 1 - ((a - LANG) / .26) ** 2);
// [zware motor, lichte motor]. Slaat zijn lijf of staart uit, dan is er op dat moment een ruk in de zware. Daartussen een zwaar gebrom, en trilt vooral zijn snuit tegen het zwaard (de lichte)
export const voel = a => { const s = spartel(a) / TOP; if (s < .03) return [0, 0]; const t = klok(a), ruk = Math.abs(Math.sin(t * ZWAAI)) ** 5, fijn = .5 + .5 * Math.sin(t * 43); return [klem(s * (.30 + .70 * ruk), 0, 1), klem(s * (.18 + .62 * (1 - ruk) * (.45 + .55 * fijn)), 0, 1)]; };
