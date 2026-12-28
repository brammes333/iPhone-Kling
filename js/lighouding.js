// Zo ligt hij in het zand van de vechtkuil nadat Sledge hem van de trap duwde: echt plat op zijn buik, wang en handen op de grond, zijn zwaard naast hem. Daarna duwt hij zich met zijn handen op en komt hij overeind.
// Alleen getallen, zonder three.js, in dezelfde maten als smak.js: +z is waar zijn hoofd ligt, +x zijn linkerkant. Het opstaan (na LIG.op) is dat van smak.js. vluchthouding.js zet het op zijn botten.
import { smakStand } from './smak.js';
import { kromme } from './ontsnapping.js';
import { draaiStand } from './woestfilm.js';
const glad = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
export const LIG = { van: 1.34, op: 1.60, over: [1.94, 2.12], kop: [60, -15, 0], knie: .11, dij: .40, scheen: .355, enkel: .15 };
/* zijn bekken: plat, dan duwt hij zijn borst omhoog, dan op handen en knieën, en daarna het opstaan van smak.js */
const HEUP = kromme([[0, 0, .128, 0], [1.34, 0, .128, 0], [1.50, 0, .165, -.02], [1.64, 0, .28, -.10], [1.78, 0, .39, -.15], [1.94, 0, .43, -.16], [2.3, 0, .43, -.16]]);
const BUIG = kromme([[0, 97, 4, 0], [1.34, 97, 4, 0], [1.50, 88, -20, 0], [1.64, 84, -8, 0], [1.78, 78, 8, 0], [1.94, 56, 22, 0], [2.3, 56, 22, 0]]); // hoe ver zijn bekken voorover staat, en zijn rug
/* waar zijn handpalmen op het zand liggen: eerst naast zijn hoofd, dan schuift hij ze onder zijn schouders en duwt */ const HAND = {
  Left: kromme([[0, .33, .022, .60], [1.34, .33, .022, .60], [1.48, .27, .034, .44], [1.60, .22, .022, .33], [2.3, .20, .022, .32]]),
  Right: kromme([[0, -.36, .040, .56], [1.34, -.36, .040, .56], [1.48, -.29, .046, .43], [1.60, -.24, .040, .33], [2.3, -.22, .040, .32]])
}, LOS = { Left: [1.80, 1.93], Right: [1.80, 1.96] }, VOET = { Left: [1.72, 1.92], Right: [1.96, 2.16] }, KLING = [-.42, .012, .905];
// t = de tijd van smak.js (1 = hij ligt), a = zijn adem (-1 tot 1), yaw = welke kant hij op ligt
export function ligStand(t, a = 0, yaw = 0) {
  const O = smakStand(t), eigen = 1 - glad(LIG.over[0], LIG.over[1], t), k = 1 - glad(LIG.van, LIG.op, t), stil = 1 - glad(2.0, 2.4, t), H = HEUP(t), B = BUIG(t);
  O.H = O.H.map((v, i) => mix(v, H[i], eigen)); O.pit = mix(O.pit, B[0], eigen); O.rol = mix(O.rol, 0, eigen); O.rug = [mix(O.rug[0], B[1], eigen), mix(O.rug[1], 0, eigen), mix(O.rug[2], 0, eigen)]; O.kop = O.kop.map((v, i) => mix(v, LIG.kop[i], k));
  /* hij ademt, zwaar: alleen zijn rug gaat op en neer, zijn buik blijft op de grond */ O.rug[0] -= 1.6 * a * stil; O.H[1] += .004 * (1 + a) * stil;
  /* zijn knieën en scheenbenen liggen op het zand, waar zijn bekken ook is */ const dy = Math.min(.39, Math.max(0, O.H[1] - LIG.knie)), kz = O.H[2] - .03 - Math.sqrt(LIG.dij ** 2 - dy * dy), ez = kz - Math.sqrt(LIG.scheen ** 2 - (LIG.enkel - LIG.knie) ** 2);
  for (const [n, s] of [['Left', 1], ['Right', -1]]) {
    const v = O.voet[n], g = glad(VOET[n][0], VOET[n][1], t), til = .13 * Math.sin(Math.PI * g) * (n === 'Left' ? 1 : 0); v.A = [mix(s * mix(.12, .15, k), v.A[0], g), mix(LIG.enkel, v.A[1], g) + til, mix(ez, v.A[2], g)]; v.p = mix(138, v.p, g); v.yaw = mix(s * -9, v.yaw, g); if (g < 1) v.vast = false;
    const w = 1 - glad(LOS[n][0], LOS[n][1], t), pak = n === 'Right' ? 1 : 0; O.hand[n].w = w; O.hand[n].g = { p: HAND[n](t), v: [mix(s * .10, s * .30, k), -.02, 1], h: [0, -1, 0], pool: [1, -.35, mix(-.25, -.5, k)] }; O.hand[n].krom = mix(O.hand[n].krom, pak ? 62 : 10, w);
  }
  draaiStand(O, yaw); { const c = Math.cos(yaw), s = Math.sin(yaw), d = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c], g = HAND.Right(t); O.recht = 1; O.om = 0; O.kling = { w: 1 - glad(LOS.Right[0], LOS.Right[1], t), p: d([g[0], g[1] - .006, g[2]]), d: d(KLING), plat: 1 }; } return O;
}
