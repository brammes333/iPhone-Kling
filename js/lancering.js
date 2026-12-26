// De laatste klap op de krokodil, als de eerste steek mislukt: hoe hij zijn kop omhoog zwiept, naar boven hapt en weer wordt neergeslagen, en de baan van de held door de lucht. Alleen getallen, zonder three.js.
// krokowond.js zet de kop zo neer, kopklim.js de held: allebei rekenen ze met dezelfde som, dus hij staat er precies op en komt er precies op terug. Tijden in GENADE (rioolkaart.js).
import { kromme } from './ontsnapping.js';
import { GENADE as G, KROKODIL } from './rioolkaart.js';
const Q = KROKODIL.wond, Z = G.zwiep, L = G.los, P = G.top, S = G.steek, klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const RUST = Q.neus - Q.nek, DRUK = .042, SCHEEF = .05; // zo ligt zijn kop: hoe schuin, hoe ver hij onder de held gezakt is, en hoe ver hij opzij wijst
export const LANCEER = { op: .72, voor: .34, hoek: .90, hoog: 7, deel: .78, hap: [P - .08, P + .50], raak: S - .08 }; // hoe ver zijn nek omhoog en naar voren gaat, hoe ver zijn snuit omhoog wijst (rad), hoe hoog de held komt (m), hoe ver de kop is als hij loslaat, wanneer hij naar boven hapt, en wanneer de punt van het zwaard zijn snuit raakt
const D = LANCEER, [H1, H2] = D.hap, M = 2.2, TZ = L - Z, V = D.deel * M / TZ, UIT = .15, NA = kromme([[L + UIT, 1], [L + .52, .60], [H1 - .20, .58], [H1 + .01, .92], [H1 + .28, .56], [H2 - .18, .52], [H2 + .01, .86], [S - .22, .58], [D.raak, .50]]);
// 0 = hij ligt, 1 = helemaal omhoog. Eerst steeds sneller (de zwiep), dan schiet hij nog iets door
export const lift = t => { if (t <= Z || t >= S) return 0; if (t < L) return D.deel * ((t - Z) / TZ) ** M; if (t < L + UIT) { const u = (t - L) / UIT, a = D.deel, m = V * UIT; return (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m + (3 * u * u - 2 * u ** 3); } if (t < D.raak) return NA(t)[0]; return .50 * (1 - ((t - D.raak) / (S - D.raak)) ** 1.1); /* hij wordt mee naar beneden geslagen */ };
export const hoek = t => D.hoek * lift(t); // hoeveel zijn kop extra omhoog wijst
// hoe open zijn bek is. Zolang de held op zijn snuit staat blijft zijn bovenkaak dicht: dan gaat alleen de onderkaak open (kaak), en brult hij
const BEK = kromme([[L + .02, 0], [L + .24, .9], [H1 - .07, 1], [H1, 0], [H1 + .08, 0], [H1 + .32, .9], [H2 - .07, 1], [H2, 0], [H2 + .08, 0], [H2 + .24, .85], [D.raak - .10, .85], [D.raak - .045, 0]]) /* de laatste hap komt net te laat: hij staat er al op */, KAAK = kromme([[Z + .02, 0], [Z + .22, 1], [L, .95], [L + .24, .8]]);
export const bek = t => BEK(t)[0]; export const kaak = t => t < L + .24 ? KAAK(t)[0] : .8 * bek(t);
// een punt boven op zijn kop, vanaf het scharnier zoals hij ligt: [opzij, omhoog, naar voren]
export const opKop = (z, top, t) => { const l = lift(t), p = RUST + D.hoek * l, v = D.voor * l + z * Math.cos(p) - top * Math.sin(p); return [-SCHEEF * v, D.op * l - DRUK + z * Math.sin(p) + top * Math.cos(p), v]; };
// de baan van zijn heupen: a = waar hij loslaat, b = waar hij neerkomt. Naar boven steeds langzamer, naar beneden steeds sneller
export const VAART = 2 * D.hoog / (P - L); // zo snel gaat hij omhoog als hij loslaat (m/s)
export const baan = (a, b, t) => { const u = klem((t - L) / (S - L), 0, 1), top = a[1] + D.hoog, y = t < P ? top - D.hoog * ((P - t) / (P - L)) ** 2 : top - (top - b[1]) * ((t - P) / (S - P)) ** 2; return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u]; };
