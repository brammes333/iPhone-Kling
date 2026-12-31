// Zo zit hij nadat het glas van de octopus hem raakte (octopusglas.js): van achteren getroffen klapt hij door zijn knieën en valt op zijn handen, helemaal voorovergebogen, met al het glas in zijn rug. Hij hijgt. Dan gaat zijn litteken aan en komt zijn hoofd langzaam omhoog. Zijn rug spant zich, hij schreeuwt, en de bliksem breekt het glas terwijl hij nog op de grond zit. Pas daarna staat hij op.
// Alleen getallen, zonder three.js, in dezelfde maten als smak.js: +z is waar hij heen kijkt, +x zijn linkerkant. Het opstaan is dat van lighouding.js. octopusrazernij.js gebruikt het, vluchthouding.js zet het op zijn botten.
import { GLAS } from './octopusglas.js';
import { LIG, ligStand } from './lighouding.js';
import { kromme } from './ontsnapping.js';
import { draaiStand } from './woestfilm.js';
const glad = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, tus = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/* geteld vanaf de klap: L = zijn litteken gaat aan, B = het glas breekt, S = hij begint op te staan */ const L = GLAS.licht - GLAS.raak, B = GLAS.los - GLAS.raak, S = B + GLAS.sta, V = 1.72, RU = [.15, -.42, .06];
export const KNIE = { knie: .30, hand: .58, T: S + .92 };
// heupen, en [hoe ver zijn bekken voorover staat, hoe rond zijn rug is, hoe ver zijn hoofd omhoog wijst (0 = recht vooruit)]
const HEUP = kromme([[0, 0, .80, 0], [.07, 0, .78, .07], [.20, 0, .60, .06], [.32, 0, .44, -.02], [.44, 0, .46, -.05], [.58, 0, .435, -.13], [.72, 0, .455, -.12], [1.0, 0, .425, -.17], [L, 0, .42, -.18], [L + .7, 0, .43, -.17], [B - .50, 0, .43, -.17], [B - .25, 0, .405, -.20], [B, 0, .445, -.12], [B + .3, 0, .44, -.13], [S, 0, .42, -.15], [S + 1, 0, .42, -.15]]);
const BUIG = kromme([[0, 4, 4, 0], [.07, -10, -26, 34], [.20, 4, -20, 20], [.32, 14, 6, -20], [.44, 50, 24, -50], [.58, 86, 14, -78], [.72, 80, 22, -70], [1.0, 93, 27, -88], [L - .1, 94, 28, -86], [L + .35, 84, 8, -30], [L + .75, 78, -8, 10], [B - .50, 78, -8, 12], [B - .25, 92, 24, -26], [B, 76, -12, 28], [B + .3, 78, -6, 14], [S, 78, 6, -12], [S + 1, 78, 6, -12]]);
/* zijn armen vliegen eerst naar achteren, dan vangt hij zich op */ const ARM = kromme([[0, ...RU], [.08, .40, -.04, -.22], [.22, .36, -.02, -.10], [.40, .24, -.10, .36], [.58, .18, -.30, .30], [9, .18, -.30, .30]]);
const PIJN = kromme([[0, 0, .5, .2], [.07, 0, 1, 1], [.5, .8, .5, .3], [.8, 1, 0, 0], [L, .9, 0, .15], [B - .35, 1, 0, 0], [B - .12, .2, 0, 1], [B + .7, .2, 0, 1], [S + .3, .8, 0, 0], [S + 1, 0, 0, 0]]);
// t = de tijd sinds de klap, yaw = waar hij heen kijkt
export function knieStand(t, yaw = 0) {
  const op = Math.max(0, t - S), O = ligStand(V + op, 0, 0), e = 1 - glad(.10, .34, op) /* 1 = mijn houding, 0 = het opstaan */, H = HEUP(t), [pit, rug, kop] = BUIG(t), neer = glad(KNIE.knie, KNIE.knie + .35, t) * e, adem = Math.sin(t * 2 * Math.PI * .85) * neer * (1 - glad(B - .5, B - .2, t)), span = glad(L + .2, B, t) * (1 - glad(B + .3, B + .7, t)), beef = (.35 + span) * neer * Math.sin(t * 57) ;
  O.t = t; O.H = tus(O.H, [H[0] + .002 * beef, H[1] + .010 * adem, H[2]], e); O.pit = mix(O.pit, pit, e); O.rol = mix(O.rol, 2.5 * Math.sin(t * 1.9) * neer, e); O.rug = tus(O.rug, [rug - 3.5 * adem + 1.1 * beef, 0, 1.5 * Math.sin(t * 1.3) * neer], e); O.kop = tus(O.kop, [5 * Math.sin(t * 1.1) * neer * (1 - span), kop + 4 * adem + 1.6 * beef, 3 * Math.sin(t * 1.7) * neer], e);
  /* zijn knieën en scheenbenen liggen op de grond, waar zijn heupen ook zijn. Daarvoor staat hij nog */ const dy = Math.min(.39, Math.max(0, O.H[1] - LIG.knie)), ez = O.H[2] - .03 + (t < .6 ? .14 * (1 - glad(.3, .6, t)) : 0) - Math.sqrt(LIG.dij ** 2 - dy * dy) - Math.sqrt(LIG.scheen ** 2 - (LIG.enkel - LIG.knie) ** 2), sta = glad(.10, KNIE.knie + .04, t);
  for (const [n, s] of [['Left', 1], ['Right', -1]]) {
    const v = O.voet[n]; if (e > 0) { v.A = tus(v.A, [s * mix(.11, .15, sta), mix(.115, LIG.enkel, sta) + .05 * Math.sin(Math.PI * sta), mix(s * .08, ez, sta)], e); v.p = mix(v.p, 138 * sta, e); v.yaw = mix(v.yaw, s * mix(6, -9, sta), e); v.vast = false; }
    const q = O.hand[n], pak = glad(.34, KNIE.hand, t); if (op < .3) { q.p = ARM(t); q.w = q.w * pak; q.g = q.g && { ...q.g, p: [q.g.p[0] * 1.06, q.g.p[1], q.g.p[2] + .03] }; q.krom = mix(8, n === 'Right' ? 62 : mix(14, 44, span) /* zijn vingers klauwen in de vloer */, pak); }
  }
  O.gezicht = PIJN(t); O.zwaard = 1; O.rap = t < .7 ? 3 : 2.2; O.w = glad(0, .05, t) * (1 - glad(KNIE.T - .30, KNIE.T - .02, t)); draaiStand(O, yaw); { const c = Math.cos(yaw), s = Math.sin(yaw), d = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; O.kling = { ...O.kling, w: O.kling.w * glad(.34, KNIE.hand, t), p: d([O.kling.p[0] * 1.06, O.kling.p[1], O.kling.p[2] + .03]), d: d(O.kling.d) }; } return O;
}
