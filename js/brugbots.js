// Waar je tegenaan loopt in het kanaal en in het huis onder de brug (stadthuis.js). P = de plek zelf (plekspel.js: doos, paal, bol). Alles in maten van de plek, zie HUIS in brughuis.js en KANAAL in brugkanaal.js.
// Je kunt er nergens uit: links en rechts staat boven aan de schuine wand een wand die je niet ziet, achter de brug staat een hek, en achter je zit de pijp van het riool na drie meter dicht. De haak pakt alleen de groene ring (vlak in stadthuis.js).
import { HUIS as H } from './brughuis.js';
import { KANAAL as K } from './brugkanaal.js';
/* de balken onder het dak: hoe ver naar voren, en hoe hoog ze daar zitten */ export const BALK = [1.6, 2.9, 4.0], balkHoog = z => H.y + 2.62 - .11 * (z - .8);
const DICHT = { glad: true, doorkijk: true, klim: false };
export function brugBots(P, hindernis) {
  const van = -13, tot = K.eind + 8, m = (van + tot) / 2, l = tot - van, { x: px, y: py, r } = K.pijp;
  // ---- de vloer, het stroompje en de schuine wanden ----
  P.doos(-6.9, -.5, m, [14.3, 1, l]); P.doos(9.4, -.5, m, [9.1, 1, l]); P.doos(2.6, -.74, m, [5, 1, l]); for (const x of [.2, 5]) P.doos(x, -.05, m, [.30, .30, l]);
  { const a = Math.atan2(8.8, 9.2), s = Math.sin(a), c = Math.cos(a), d = 1.2; for (const k of [-1, 1]) { P.doos(k * (18.6 + s * d / 2), 4.4 - c * d / 2, m, [12.9, d, l], 0, { ez: k * a }); P.doos(k * 23.3, 22, m, [.4, 30, l], 0, DICHT); } }
  // ---- het begin: de wand met de pijp. Je kunt er drie meter in, dan is het donker en dicht ----
  P.doos((-24 + px - r) / 2, 8, K.eind + .3, [24 + px - r, 17, .6]); P.doos((24 + px + r) / 2, 8, K.eind + .3, [24 - px - r, 17, .6]); P.doos(px, (py + r + 17) / 2, K.eind + .3, [r * 2, 17 - py - r, .6]); P.doos(px, 26, K.eind + .3, [50, 20, .6], 0, DICHT); P.doos(px, 3, K.eind + 3.2, [r * 2 + 1, 8, .4]); for (const k of [-1, 1]) P.doos(px + k * (r + .1), 2, K.eind + 1.5, [.4, 6, 3.4]);
  for (const [soort, ...a] of hindernis) { if (soort === 'doos') P.doos(...a); else if (soort === 'paal') P.paal(...a); else if (soort === 'buis') { const [x, h, z, R, L] = a; P.bots(P.S.RAP.ColliderDesc.cylinder(L / 2, R).setTranslation(x, h, z).setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 }), { doorkijk: true }); } }
  // ---- achter de brug: het hek ----
  P.doos(0, 15, K.hek, [60, 36, .3], 0, DICHT);
  // ---- de brug: pijlers en dek, en erbovenop kom je niet ----
  for (const x of [H.pijler.x, 7.6, -19.5, 20.5]) { P.doos(x, 4.7, -1.4, [3.4, 9.4, 4.4]); P.doos(x, .14, -1.4, [4, .5, 5]); P.doos(x, 8.95, -1.4, [4.1, .5, 5.2]); } P.doos(0, 10.3, 0, [70, 1.9, 10.7]); P.doos(0, 26, 0, [70, 29.6, 10.7], 0, DICHT);
  huisBots(P);
}
// het huis zelf en wat er op de grond bij staat: dit deel gebruikt ook het huis in de stad (stadthuis.js). Geeft de wanden terug waar de camera soms doorheen mag (brugsnee.js)
export function huisBots(P) {
  const y = H.y;
  // ---- het huis: vloer, wanden, dak ----. Binnen klim je niet tegen de muren op
  const M = (x, y, z, m, yaw = 0, o = {}) => P.doos(x, y, z, m, yaw, { ...o, klim: false }), { x0, x1, z0, z1, h, balkon: x2 } = H; M((x0 - .2 + x2 + .05) / 2, y - .26, 2.67, [x2 + .05 - x0 + .2, .5, 4.2]); const open = [M(x0, y + 1.3, (z0 + z1) / 2, [.12, 2.7, z1 - z0]), M((x0 + x1) / 2, y + 1.3, z1 + .04, [x1 - x0, 2.7, .14])]; M((x0 + x1) / 2, y + 1.4, z0 - .06, [x1 - x0, 2.9, .13]);
  open.push(M(x1, y + 1.3, 1.16, [.10, 2.7, .72]), M(x1, y + 1.3, 3.70, [.10, 2.7, 1.40]), M(x1, y + 2.42, 2.25, [.10, .64, 1.5])); M((x0 + x1) / 2, y + h + .24, 2.85, [x1 - x0 + .6, .16, 4.3], 0, { ex: .109 }); /* de balken onder het dak: anders zit de camera er middenin */ for (const w of BALK) open.push(M((x0 + x1) / 2, balkHoog(w), w, [x1 - x0, .11, .11]));
  /* wat er staat */ M(-8.25, y + .22, 2.75, [1.05, .44, 2.3]); M(-8.62, y + 1.62, 2.9, [.36, .6, 1.7], 0, { doorkijk: true }); P.paal(-8.1, y + .32, 1.25, .30, .64); M(-3.98, y + .43, 1.32, [.8, .86, .95]); M(-4.02, y + 1.08, 1.06, [.76, .46, .26], 0, { doorkijk: true }); { const [sx, sz, a] = H.slijp; M(sx, y + .46, sz, [.76, .92, .36], a, { doorkijk: true }); } P.paal(-4.1, y + .2, 3.95, .28, .4, { doorkijk: true }); P.paal(-4.55, y + .2, 4.12, .22, .4, { doorkijk: true }); M(-7.45, y + .12, 3.55, [.45, .28, .9], .3, { doorkijk: true }); for (const u of [-7.55, -7.28, -7.05]) P.paal(u, y + .1, 1.1, .1, .2, { doorkijk: true });
  /* boven op de kast en de slijpsteen kun je niet staan: daar is het plafond te laag */ M(-3.98, y + 1.75, 1.32, [.84, 1.8, .98], 0, DICHT); M(H.slijp[0], y + 1.75, H.slijp[1], [.76, 1.66, .36], H.slijp[2], DICHT);
  /* het balkon: leuning en generator */ M((x1 + x2) / 2, y + .5, z1 + .16, [x2 - x1 + .1, 1, .08], 0, { doorkijk: true }); M(x2, y + .5, 1.47, [.08, 1, .82], 0, { doorkijk: true }); M(-2.72, y + .4, 3.74, [.94, .8, .58], 0, { doorkijk: true }); P.paal(-3.22, y + .2, 4.1, .2, .4, { doorkijk: true });
  // ---- wat er op de grond staat bij het huis ----
  P.paal(-9.4, .45, 5.2, .33, .9); P.doos(-11.2, .42, 6.1, [2.2, .84, 1], .25); P.doos(-9.6, .55, 8.6, [1, 1.05, .65], .43); for (const [x, z, a, b] of [[8.8, 9.2, .5, .3], [9.7, 8.6, .42, 1], [-12.4, 11, .45, .6], [10.6, 2.6, .6, .2]]) P.doos(x, a / 2, z, [a, a, a], b); P.paal(8.74, .38, 6.7, .47, .76); P.paal(-3.4, .13, 10.6, .47, .26); P.doos(-7.9, .28, 3.6, [.9, .55, .6], .3); P.doos(-7.2, .2, 3.1, [.6, .4, .5], -.4); for (const [x, z, q] of [[-8.3, 1.6, .46], [-8.9, 2.3, .38], [-8.2, 2.7, .34], [-7.6, 1.9, .4], [-3.9, 1.6, .36], [-4, 2.4, .3], [-10.3, 4.7, .34]]) P.bol(x, q * .72, z, q * .9); return open;
}
// het platform: de planken, het hek aan de rechterkant en de paal van het klokje, op een lijf dat zelf beweegt
export function liftBots(P) { const { x, z, b } = H.lift, r = b / 2, lijf = P.bewegend(x, H.lift.hoog, z), o = { lijf, glad: true, doorkijk: true }; P.doos(0, -.065, 0, [b + .06, .2, b + .06], 0, { lijf, glad: true }); P.doos(r - .05, .52, 0, [.06, 1, b], 0, o); P.doos(r + .32, 1.1, r - .1, [.24, 2.2, .16], 0, o); return lijf; }
