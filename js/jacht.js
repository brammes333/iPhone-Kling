// De achtervolging aan het begin van het openingsfilmpje: waar de taxi, de drones, de andere wagens en de camera zijn. Alleen getallen, geen three.js.
// j = de eigen klok van de jacht: 0 is het eerste beeld, J.duur is het moment dat de taxi de bocht in slipt (T.slip in opening.js). Maten zoals in de steeg: de straat loopt langs x, de taxi rijdt naar -x, en +z is de kant van de steeg (zijn linkerkant).
import { glad, kromme } from './ontsnapping.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
export const J = { duur: 14, vaart: 24.5, eind: 10, straat: -27.6, langs: 3.20, knip1: 4.45, wijk: 7.05, kraam: 7.35, paal: 9.15, knip2: 10.25, haal: 11.75, donker: 118, /* vanaf hier staat er niemand meer */ dichtst: 8 };
// waar de taxi is op moment j, en wanneer hij op plek x is
export const opX = j => J.eind + (J.duur - j) * J.vaart, wanneer = x => J.duur - (x - J.eind) / J.vaart;
export const KRAAM = { x: opX(J.kraam), z: -23.45 }, PAAL = { x: opX(J.paal), z: -33.35 };
// hoe hij slingert: tussen het verkeer door, opzij voor een langzame wagen en door een kraampje, te ver terug tegen een lantaarnpaal, en dan is hij hem bijna kwijt. Vlak voor de bocht gaat hij wijd
const ZIJ = kromme([[0, -27.7], [1.1, -27.2], [2.2, -28.0], [3.2, -27.35], [4.4, -27.9], [5.3, -28.3], [6.35, -27.5], [6.85, -26.0], [7.35, -24.15], [7.7, -24.5], [8.3, -27.6], [9.15, -32.55], [9.6, -30.2], [10.1, -26.6], [10.9, -30.3], [11.7, -25.9], [12.6, -29.9], [13.35, -28.6], [14, -27.6]]);
export const zij = j => ZIJ(j)[0];
export function taxi(j) {
  const d = .06, z = zij(j), v = (zij(j + d) - zij(j - d)) / (2 * d), a = (zij(j + d) + zij(j - d) - 2 * z) / (d * d), los = glad(J.paal, J.paal + .4, j) * (1 - glad(J.duur - .7, J.duur, j)), eind = glad(J.duur - .55, J.duur, j), w = 1 - eind; /* na de paal slingert zijn kont uit */
  return { x: opX(j), y: .74 + w * (.05 * Math.sin(j * 9) + .10 * Math.exp(-5 * Math.max(0, j - J.kraam)) * (j > J.kraam ? Math.sin((j - J.kraam) * 26) : 0)), z, yaw: -Math.PI / 2 + w * (klem(v / J.vaart * 1.35, -.5, .5) + los * .16 * Math.sin(j * 6.1)), pit: .03 * w, rol: mix(klem(-a * .011, -.30, .30) + (j > J.paal ? .20 * Math.exp(-3 * (j - J.paal)) * Math.sin((j - J.paal) * 19) : 0), -.28, eind) };
}
// hoe ver de voorste drone achter de taxi hangt
const AFSTAND = kromme([[0, 19], [3.4, 17], [4.6, 17], [6.3, J.dichtst], [7.4, 10], [8.6, 8.4], [9.6, 10], [10.4, 8.6], [11.4, 8.2], [14, 8.4]]);
export const afstand = j => AFSTAND(j)[0];
export function drone(i, j) { // na de bocht schieten ze rechtdoor en remmen ze pas veel verder
  const q = Math.min(j, J.duur), x = opX(q), z = zij(q - .22), n = glad(J.knip2 - .5, J.haal - .5, q) * (1 - glad(J.duur - .5, J.duur, q)), /* eentje komt naast hem hangen */ u = Math.max(0, j - J.duur), ver = J.vaart * (Math.min(u, 1.15) + (1 - Math.exp(-1.1 * Math.max(0, u - 1.15))) / 1.1);
  const D = [[x + mix(afstand(q), 1.0, n), mix(2.9, 2.35, n), z * .7 + J.straat * .3 + mix(-.3, -3.3, n)], [x + afstand(q) + 3.0, 3.5, J.straat + 3.5], [x + afstand(q) + 6.2, 4.5, J.straat - 3.2]][i]; return [D[0] - ver, D[1] + (u ? .8 * glad(0, 1.2, u) : 0), D[2] - 1.5 * glad(0, 1, u)];
}
// de andere wagens: [plek op j = 0, vaart, z, soort, kleur]. Een vaart met - gaat dezelfde kant op als de taxi
export const WAGENS = [
  [281, 6.5, -24.5, 1, 0], [303, -7, -30.6, 0, 1], [334, -6, -30.9, 2, 2], [352, 5, -24.4, 0, 5],
  [175, 9, -24.35, 0, 3], [244, -6, -31.0, 1, 4], [242.6, -9, -28.55, 2, 0], [262, -3.5, -30.8, 0, 2], [66, 8.5, -24.4, 1, 5], [150, 7, -24.3, 0, 1], [228, 5.5, -24.5, 2, 3]
];
export const wagen = (W, j) => ({ x: W[0] + W[1] * j, z: W[2] + (W[3] === 2 && W[1] === -9 ? .7 * glad(J.wijk - .15, J.wijk + .3, j) * -1 : 0), y: .62 + .05 * Math.sin(j * 2.3 + W[0]), yaw: W[1] < 0 ? -Math.PI / 2 : Math.PI / 2 });
// ---- de camera: plek, waar hij heen kijkt, beeldhoek. Drie beelden: laag op straat, voor de taxi uit, en van achter de drones. Het laatste haalt de taxi in en gaat zonder knip de steeg in ----
const LAAG = [271.8, .62, -25.35];
export function camJacht(j) {
  const X = taxi(j); if (j < J.knip1) { const k = glad(1.4, 2.6, j), om = glad(J.langs - .28, J.langs + .34, j), d = 16, a = mix(0, Math.PI, om), z = LAAG[2] + mix(mix(-1.1, X.z - LAAG[2], k * .6), -1.6, om); return { P: [LAAG[0] - .5 * glad(0, 3, j), LAAG[1], LAAG[2]], L: [LAAG[0] + Math.cos(a) * d, mix(mix(2.15, 1.5, k), 1.9, om), om > 0 && om < 1 ? mix(z, LAAG[2] - 14, Math.sin(Math.PI * om)) : z], f: mix(50, 54, om) }; }
  if (j < J.knip2) { /* hij rijdt voor hem uit, van opzij naar de andere kant */ const s = glad(6.0, 7.1, j), p = glad(8.15, 9.0, j), z = mix(mix(-26.7, -26.55, s), -28.3, p), q = 1 - .30 * glad(J.knip1, 6.4, j) * (1 - s) + .06 * s; return { P: [X.x - mix(8.4 * q, 7.6, p), mix(mix(.85, 1.25, s), 1.0, p), z], L: [X.x + mix(1.6, .3, p), mix(1.65, 1.1, Math.max(s * .6, p)), mix(X.z, z, .30) - .1], f: 46 }; }
  const u = glad(J.haal, J.duur - .12, j), v = glad(J.knip2, J.haal, j); /* achter de drones, en dan langs hem heen naar voren */ const x = X.x + mix(mix(15.5, 13.5, v), -5.4, u), bui = Math.sin(Math.PI * klem((j - J.haal) / (J.duur - J.haal), 0, 1)); return { P: [x, mix(mix(4.1, 3.7, v), .95, glad(.15, .95, u)), mix(-27.2, J.straat + 2.9, glad(0, .45, u)) + 1.0 * bui], L: [X.x + mix(mix(-7, -5, v), .5, glad(.05, .7, u)), mix(1.6, .85, u), mix(mix(-27.6, X.z, .45), X.z, u)], f: mix(48, 42, glad(.5, 1, u)) };
}
