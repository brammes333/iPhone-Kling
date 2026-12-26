// De drie filmpjes van de Enraged Robo Croc: het begin (hij bouwt zichzelf weer op), de leidingen die knappen bij 50%, en de laatste klap met de tandvuisten erna.
// Alleen getallen, regels en houdingen, geen three.js. W1 = het begin, W2 = de leidingen, E = het einde: wanneer alles gebeurt. De camera, het geluid, het licht en de woorden staan in woestscene.js.
import { V } from './fysica.js';
import { KAMERS, KROKODIL, PIJPEN, PLATFORMS, PUNTEN, WATER } from './rioolkaart.js';
import { STUN } from './robotwaarden.js';
import { enkel, glad, kromme, kromme2 } from './ontsnapping.js';
import { PAK, stand } from './bomgreep.js';
import { KLEIN, krimp } from './krimp.js';
import { kopTop } from './kopklim.js';
import { RUST } from './lancering.js';
import { DIEP, K, M, NEK, baan, draaiQ } from './krokomaat.js';
import { hoogOp, opVlot, vanVlot } from './vlot.js';
import { bewaarBuit } from './woest.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, R = STUN.straal, MIDDEN = PLATFORMS[0], puls = (t, a, b, c, d) => glad(a, b, t) * (1 - glad(c, d, t));

// ---------------- het begin ----------------
// bouw = de stukken kruipen naar elkaar toe en hij groeit van snuit tot staart, op = hij komt overeind, ogen = groen aan, kijk = zijn kop gaat over je heen, stil = hij blijft hangen, rood = de ogen springen om, brul, zegt = de held, val = hij duikt
export const W1 = { bouw: [.9, 4.1], op: [2.1, 4.3], ogen: 4.35, kijk: 4.7, stil: 6.0, rood: 6.55, brul: 7.05, uit: 8.35, zegt: 8.55, val: 10.1, T: 11.2, na: .9 };
// waar zijn kop heen kijkt (graden): eerst ver opzij, langzaam over je heen, een eindje te ver, en dan terug naar jou
const ZOEK = kromme([[W1.ogen, 34], [W1.kijk, 34], [W1.stil - .40, -13], [W1.stil - .22, -14], [W1.stil, 0], [W1.val, 0]]);
export const zoek = t => ZOEK(t)[0];
// ---------------- de leidingen ----------------
// eerst drie aan de ene kant, dan een ander beeld (om) en de drie aan de andere kant
export const W2 = { knap: [.45, .80, 1.15, 1.80, 2.12, 2.46], om: 1.56, T: 3.3, na: .8 };

// ---------------- het einde ----------------
// zet = de held staat voor de snuit, zwaard = weg ermee, stap, grijp = zijn handen onder de bovenkaak, ruk = twee rukken, hoog = de bek is open, pak = de stunbom van zijn riem, op = hij houdt hem omhoog, laad = de schokken van Kling, worp en in = in de keel, los = hij laat de kaak los, spring en land = met beide voeten erbovenop, boem, af en neer = hij springt eraf, weg = de krokodil vergaat
export const E = { neer: .60, zet: 1.10, zin: 1.30, zwaard: 2.55, stap: 3.05, grijp: 3.75, ruk: [4.05, 4.55], hoog: 4.95, pak: 5.15, op: 6.20, laad: [6.70, 7.10, 7.45, 8.80, 9.05, 9.30], teveel: 7.60, nee: 8.25, zwaai: 9.45, worp: 9.72, in: 10.02, los: 10.05, spring: 10.24, land: 10.80, boem: 12.05, af: 14.62, neer2: 15.10, weg: 15.35, wegT: 2.0, vuist: 17.45, geef: 17.75, handen: 18.55, tand: 19.35, om: .16, klaar: 20.90, mooi: 21.35, tik: 23.05, T: 24.6, na: .9 };
export const GROOT = 1.65, VER = 4.25, ZF = -.38; // zo groot wordt de stunbom, zo ver van het scharnier van de kop begint zijn eigen maat (VER), en hier staat hij aan het eind
// hoe ver de bek open staat (vorm: 1 = 32 graden)
const BEK = kromme([[0, 0], [E.grijp + .1, .02], [E.ruk[0], .02], [E.ruk[0] + .16, .30], [E.ruk[1] - .05, .27], [E.ruk[1] + .06, .30], [E.hoog - .08, .66], [E.hoog + .08, .62], [E.pak + .6, .60], [E.zwaai, .61], [E.los, .60], [E.los + .22, .54], [E.land - .02, .34], [E.land + .03, 0], [E.boem, 0]]);
export const bek = t => t < E.zet ? 0 : t < E.boem ? klem(BEK(t)[0], 0, 1) : .55 * Math.exp(-9 * (t - E.boem)) * Math.abs(Math.sin((t - E.boem) * 21)) + .10 * glad(E.boem, E.boem + .4, t);
// de klap in zijn bek: zijn kop schokt omhoog, met de held erop
export const schok = t => t < E.boem ? 0 : .20 * puls(t, E.boem, E.boem + .05, E.boem + .06, E.boem + .42);
export const bomMaat = t => { const k = krimp(t, E.laad, 1, GROOT), g = krimp(t, [E.pak + .60, E.pak + .72], KLEIN, 1); return t < E.op ? g : k; };

// ---- zijn eigen maten: 0 = waar hij voor de snuit staat, +z = naar de krokodil toe, +x = zijn linkerkant, y vanaf de grond. c.ny = hoogte van het scharnier ----
// een punt op de bovenkaak, d meter van zijn scharnier, onder- of bovenkant (h)
export function kaakPunt(b, d, h, ny) { const a = RUST + .56 * b, y0 = ny + .06, z0 = VER - .57; return [y0 + d * Math.sin(a) + h * Math.cos(a), z0 - d * Math.cos(a) + h * Math.sin(a)]; }
// de bovenkant van de dichte snuit, zh meter van het scharnier van de kop
export const snuitTop = (zh, ny, t) => [ny + zh * Math.sin(RUST) + kopTop(zh) * Math.cos(RUST) + schok(t) * (.35 + zh * .35), VER - zh * Math.cos(RUST) + kopTop(zh) * Math.sin(RUST)];
const TOP0 = .775, HEUP = kromme2([[0, 0, .82, -.78], [E.stap, 0, .82, -.78], [E.stap + .32, 0, .79, -.36], [E.grijp - .14, 0, .56, -.24], [E.grijp + .05, 0, .47, -.22], [E.ruk[0] - .02, 0, .465, -.22], [E.ruk[0] + .16, 0, .60, -.17], [E.ruk[1] - .12, 0, .60, -.17], [E.ruk[1], 0, .575, -.16], [E.hoog - .08, 0, .81, .03], [E.hoog + .3, 0, .81, .04], [E.zwaai, 0, .81, .03], [E.zwaai + .15, 0, .785, -.05], [E.worp + .02, 0, .80, .05], [E.in, 0, .80, -.02], [E.spring - .10, 0, .50, -.14], [E.spring, 0, .86, -.10], [E.spring + .30, 0, 2.02, .78], [E.land, 0, TOP0 + .70, 1.74], [E.land + .09, 0, TOP0 + .46, 1.74], [E.land + .5, 0, TOP0 + .52, 1.74], [E.boem - .05, 0, TOP0 + .56, 1.74], [E.boem + .08, 0, TOP0 + .60, 1.74], [E.boem + .28, 0, TOP0 + .60, 1.74], [E.boem + .75, 0, TOP0 + .78, 1.74], [E.af - .20, 0, TOP0 + .81, 1.74], [E.af - .07, 0, TOP0 + .54, 1.70], [E.af, 0, TOP0 + .86, 1.60], [E.af + .22, 0, TOP0 + 1.02, .72], [E.neer2, 0, .80, ZF + .02], [E.neer2 + .10, 0, .54, ZF - .05], [E.neer2 + .5, 0, .82, ZF - .02], [E.T, 0, .82, ZF - .02]]);
const BEKKEN = kromme2([[0, 0, 0, 0], [E.stap, 0, 0, 0], [E.grijp - .14, 0, 26, 0], [E.grijp + .05, 0, 34, 0], [E.ruk[0], 0, 34, 0], [E.ruk[0] + .16, 0, 21, 0], [E.ruk[1], 0, 22, 0], [E.hoog - .08, 0, 0, 0], [E.hoog + .1, 0, -4, 0], [E.pak + .25, -10, -2, 0], [E.op, -8, -3, 0], [E.zwaai, -8, -3, 0], [E.zwaai + .15, -22, -4, 0], [E.worp, 16, 7, 0], [E.in, 8, 4, 0], [E.spring - .10, 0, 24, 0], [E.spring, 0, 3, 0], [E.spring + .30, 96, 8, 0], [E.land, 180, 12, 0], [E.land + .09, 180, 24, 0], [E.boem - .05, 180, 16, 0], [E.boem + .08, 180, 6, 0], [E.boem + .75, 180, 0, 0], [E.af - .20, 180, 0, 0], [E.af - .07, 180, 16, 0], [E.af, 184, 4, 0], [E.af + .22, 262, 4, 0], [E.neer2, 356, 8, 0], [E.neer2 + .10, 360, 18, 0], [E.neer2 + .5, 360, 0, 0], [E.T, 360, 0, 0]]);
const RUG = kromme2([[0, 4, 0, 0], [E.stap, 4, 0, 0], [E.grijp - .14, 30, 0, 0], [E.grijp + .05, 40, 0, 0], [E.ruk[0], 42, 0, 0], [E.ruk[0] + .16, 18, 0, 0], [E.ruk[1], 26, 0, 0], [E.hoog - .08, -6, 0, 0], [E.hoog + .1, -9, 0, 0], [E.pak + .25, -1, -12, 0], [E.op, -8, 0, 5], [E.zwaai, -8, 0, 5], [E.zwaai + .15, -9, -20, 0], [E.worp, 16, 18, 0], [E.in, 8, 6, 0], [E.spring - .10, 32, 0, 0], [E.spring, -5, 0, 0], [E.spring + .30, 14, 0, 0], [E.land, 18, 0, 0], [E.land + .09, 36, 0, 0], [E.boem - .05, 26, 0, 0], [E.boem + .08, -7, 0, 0], [E.boem + .75, -8, 0, 0], [E.af - .7, 0, 0, 0], [E.af - .07, 24, 0, 0], [E.af, 2, 0, 0], [E.af + .22, 12, 0, 0], [E.neer2, 14, 0, 0], [E.neer2 + .10, 34, 0, 0], [E.neer2 + .5, 4, 0, 0], [E.handen, 4, 0, 0], [E.tand, 9, 0, 0], [E.klaar, 9, 0, 0], [E.tik - .22, -5, 0, 0], [E.tik + .03, 12, 0, 0], [E.tik + .5, 5, 0, 0], [E.T, 3, 0, 0]]);
// links/rechts (+ = links van de krokodil af gezien vanuit hem), omhoog, scheef
const KOP = kromme2([[0, 0, -8, 0], [E.zet, 0, -14, 0], [E.zin + 1, 0, -12, 4], [E.stap, 0, -16, 0], [E.grijp, 0, -32, 0], [E.ruk[0], 0, -24, 0], [E.ruk[0] + .16, 0, -4, 0], [E.ruk[1], 0, -18, 0], [E.hoog, 0, 12, 0], [E.pak, 0, 2, 0], [E.pak + .25, -30, -20, 0], [E.pak + .6, -26, -30, 0], [E.op, -46, 10, 0], [E.laad[2], -46, 8, 0], [E.teveel + .1, -58, 6, 0], [E.nee, -58, 4, 0], [E.nee + .55, -44, 9, 0], [E.zwaai, -40, 8, 0], [E.zwaai + .15, 0, -6, 0], [E.worp, 0, -10, 0], [E.in, 0, -8, 0], [E.spring, 0, 10, 0], [E.spring + .30, 96, -12, 0], [E.land, 180, -36, 0], [E.land + .09, 180, -44, 0], [E.boem - .55, 180, -34, 0], [E.boem - .05, 180, -10, 0], [E.boem + .08, 180, 5, 0], [E.boem + .75, 180, 4, 0], [E.af - .20, 180, -6, 0], [E.af, 190, -18, 0], [E.af + .22, 262, -24, 0], [E.neer2, 356, -20, 0], [E.neer2 + .10, 360, -4, 0], [E.neer2 + .5, 360, -6, 0], [E.vuist - .1, 360, -6, 0], [E.vuist + .1, 324, -2, 0], [E.handen, 326, -4, 0], [E.tand - .1, 360, -30, 0], [E.klaar, 360, -32, 0], [E.mooi + .2, 352, -28, 5], [E.mooi + .9, 368, -28, -5], [E.tik - .22, 360, -18, 0], [E.tik + .03, 360, -26, 0], [E.tik + .5, 360, -2, 0], [E.T, 360, 0, 0]]);
// losse handen: [naar buiten, omhoog, naar voren] vanaf de schouder
const RU = [.15, -.42, .06], VRIJ = {
  Left: kromme2([[0, ...RU], [E.stap, ...RU], [E.grijp - .3, .16, -.38, .14], [E.los + .2, .20, .16, .24], [E.spring - .10, .30, -.30, -.18], [E.spring, .24, -.10, .10], [E.spring + .22, .42, .20, .04], [E.land, .46, .04, .02], [E.land + .12, .38, -.22, .12], [E.boem - .05, .34, -.24, .10], [E.boem + .10, .47, .10, -.06], [E.boem + .5, .46, .02, -.05], [E.boem + 1.3, .24, -.36, .04], [E.af - .2, .18, -.40, .05], [E.af, .30, -.20, .14], [E.af + .22, .44, .06, .02], [E.neer2 + .1, .32, -.26, .10], [E.neer2 + .5, ...RU], [E.T, ...RU]]),
  Right: kromme2([[0, ...RU], [E.stap, ...RU], [E.grijp - .3, .16, -.38, .14], [E.worp + .10, .10, .10, .40], [E.in, .16, -.20, .30], [E.spring - .10, .30, -.30, -.18], [E.spring, .24, -.10, .10], [E.spring + .22, .42, .24, .04], [E.land, .46, .06, .02], [E.land + .12, .38, -.22, .12], [E.boem - .05, .34, -.24, .10], [E.boem + .10, .47, .12, -.06], [E.boem + .5, .46, .02, -.05], [E.boem + 1.3, .24, -.36, .04], [E.af - .2, .18, -.40, .05], [E.af, .30, -.20, .14], [E.af + .22, .44, .06, .02], [E.neer2 + .1, .32, -.26, .10], [E.neer2 + .5, ...RU], [E.T, ...RU]])
};
const GEZICHT = kromme2([[0, .6, 0, 0], [E.zet, .5, 0, 0], [E.grijp, .8, 0, 0], [E.ruk[0], 1, 0, .1], [E.hoog, 1, 0, .1], [E.op, .5, 0, 0], [E.teveel, .3, .1, 0], [E.nee + .5, .6, 0, 0], [E.spring, .9, 0, 0], [E.land + .1, 1, 0, 0], [E.boem - .05, .8, 0, 0], [E.boem + .1, .7, .1, 0], [E.boem + 1.2, .1, 0, 0], [E.vuist, 0, .2, 0], [E.tand, 0, .7, .1], [E.klaar, 0, .5, .1], [E.mooi + .3, 0, .1, .1], [E.tik - .1, .6, 0, 0], [E.T, .1, 0, 0]]);

// ---- de stunbom en zijn rechterhand. n = van de bom naar zijn hand ----
const HOOG = [-.45, 1.27, .16], ACHTER = [-.46, 1.32, -.30], LOS = [-.13, 1.16, .48], KEEL = [0, .92, 3.05];
export function bomhand(t) {
  const k = bomMaat(t).k; if (t < E.op) { const u = mix(.02, .52, klem((t - E.pak) / .88, 0, 1)), s = stand(PAK, u), l = Math.hypot(...s.n), n = [-s.n[0] / l, s.n[1] / l, s.n[2] / l], w = glad(E.pak + .74, E.op, t), hz = .04, h0 = [-s.b[0] + n[0] * R, s.b[1] + n[1] * R - .02, hz + s.b[2] + n[2] * R], n1 = [.05, -.99, -.10], h1 = [HOOG[0], HOOG[1] - R, HOOG[2]], nn = n.map((x, i) => mix(x, n1[i], w)), h = h0.map((x, i) => mix(x, h1[i], w) + (i === 1 ? .10 * Math.sin(Math.PI * w) : 0)); return { h, n: nn, v: [-s.v[0], s.v[1], s.v[2]].map((x, i) => mix(x, [-.25, .10, .96][i], w)), pool: s.p.map((x, i) => mix(x, [.8, -.7, -.3][i], w)), k, in_: t > E.pak + .32 }; }
  const n = [.05, -.99, -.10], sc = bomMaat(t).schok, zw = glad(E.zwaai, E.zwaai + .17, t), wo = klem((t - E.zwaai - .17) / (E.worp - E.zwaai - .17), 0, 1), w2 = wo * wo; const h = [0, 1, 2].map(i => mix(mix(HOOG[i], ACHTER[i], zw), LOS[i], w2) + (i === 1 ? -R : 0) + .010 * sc * Math.sin(t * (83 + 9 * i))); h[1] -= .035 * E.laad.reduce((a, b) => { const x = t - b; return x > 0 ? a + Math.exp(-8 * x) * Math.sin(Math.min(x * 26, 9.42)) : a; }, 0);
  return { h, n: n.map((x, i) => mix(x, [0, -.45, -.89][i], glad(E.zwaai + .05, E.worp, t))), v: [-.25, .10, .96].map((x, i) => mix(x, [0, .75, .55][i], glad(E.zwaai + .1, E.worp, t))), pool: [.8, -.7, -.3], k, in_: true };
}
// waar de bom is: null = hij hangt nog (klein) aan zijn riem, of hij is weg
export function bompad(t) {
  if (t < E.pak + .32 || t > E.boem) return null; const H = bomhand(Math.min(t, E.worp)), k = bomMaat(t).k; let p = H.h.map((x, i) => x - H.n[i] * R * k * .98); if (t > E.worp) { const u = klem((t - E.worp) / (E.in - E.worp), 0, 1), q = t > E.in ? .10 * Math.exp(-5 * (t - E.in)) * Math.abs(Math.sin(12 * (t - E.in))) : 0; p = p.map((x, i) => mix(x, KEEL[i], u) + (i === 1 ? .28 * Math.sin(Math.PI * u) * (1 - .3 * u) + q : 0)); } return { p, k, schok: bomMaat(t).schok, om: t > E.worp ? Math.min(t, E.in) * 9 : 0 };
}
// ---- zijn vuisten: hij steekt ze naar voren, en slaat ze op het eind tegen elkaar ----
const VUIST = { Left: kromme2([[E.handen - .3, .17, .90, ZF + .20], [E.handen, .165, 1.09, ZF + .36], [E.klaar, .165, 1.09, ZF + .36], [E.mooi + .2, .20, 1.13, ZF + .30], [E.mooi + .9, .14, 1.16, ZF + .31], [E.tik - .55, .20, 1.12, ZF + .30], [E.tik - .14, .33, 1.15, ZF + .24], [E.tik, .062, 1.12, ZF + .30], [E.tik + .10, .085, 1.12, ZF + .30], [E.tik + .5, .16, 1.10, ZF + .28], [E.T, .20, .96, ZF + .20]]), Right: kromme2([[E.handen - .3, -.17, .90, ZF + .20], [E.handen, -.165, 1.09, ZF + .36], [E.klaar, -.165, 1.09, ZF + .36], [E.mooi + .2, -.14, 1.16, ZF + .31], [E.mooi + .9, -.20, 1.13, ZF + .30], [E.tik - .55, -.20, 1.12, ZF + .30], [E.tik - .14, -.33, 1.15, ZF + .24], [E.tik, -.062, 1.12, ZF + .30], [E.tik + .10, -.085, 1.12, ZF + .30], [E.tik + .5, -.16, 1.10, ZF + .28], [E.T, -.20, .96, ZF + .20]]) };
// hoe zijn vuist staat: v = waar zijn knokkels heen wijzen, h = waar zijn handpalm heen wijst
const vuistStand = (k, t) => { const s = k === 'Left' ? 1 : -1, d = glad(E.tik - .55, E.tik - .16, t) * (1 - glad(E.tik + .12, E.tik + .5, t)), w = glad(E.mooi, E.mooi + .3, t) * (1 - glad(E.mooi + 1, E.mooi + 1.3, t)) * .8 * Math.sin((t - E.mooi) * 5); return { p: VUIST[k](t), v: [-s * d, .12 * (1 - d), 1 - d], h: [s * .25 * w, -1, .12], pool: [.75, -.62, -.35], krom: 88 }; };
export const vuistP = (k, t) => VUIST[k](t);
const laadtVuist = t => glad(E.handen - .35, E.handen, t) * (1 - glad(E.T - .45, E.T - .05, t));

// ---- voeten: [van, tot, x, z, draaiing, hiel bij het afzetten], op de grond of (snuit) op de kop: dan is z = hoe ver van het scharnier ----
const STAP = { Left: [[0, E.stap + .02, .12, -.72, 8, 24], [E.stap + .34, E.spring - .02, .15, .08, 10, 40], [E.land - .02, E.af - .02, -.13, 2.36, 172, 40, true], [E.neer2, 99, .13, ZF + .06, 368, 0]], Right: [[0, E.stap + .28, -.14, -.86, -12, 26], [E.stap + .58, E.spring - .02, -.17, -.24, -14, 40], [E.land, E.af - .02, .14, 2.62, 190, 40, true], [E.neer2 + .02, 99, -.14, ZF - .12, 348, 0]] };
// in de lucht: zijn enkels vanaf zijn heupen
function voet(n, t, c) {
  const L = STAP[n]; let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const plek = (r, hiel) => { const [, , x, z, y, , sn] = r; if (!sn) return enkel(x, c.hoog(x, z), z, y, hiel); const q = snuitTop(z, c.ny, t); return enkel(x, q[0], q[1], y, hiel); }, a = L[i]; if (t <= a[1] || i === L.length - 1) { const h = (a[5] || 0) * (i < L.length - 1 ? glad(a[1] - .10, a[1], t) : 0) + (i === 1 && n === 'Right' ? 30 * puls(t, E.grijp - .3, E.grijp, E.ruk[1], E.hoog) : 0); return { A: plek(a, h), yaw: a[4], p: h, vast: true }; }
  const b = L[i + 1], u = (t - a[1]) / (b[0] - a[1]), w = glad(0, 1, u), P = plek(a, a[5] || 0), Q = plek(b, 0); if (b[6] || a[6]) { /* de twee sprongen: zijn benen trekt hij op onder zijn heupen, vlak voor de landing strekt hij ze */ const H = HEUP(t), y = BEKKEN(t)[0] * G, s = n === 'Left' ? 1 : -1, o = [s * .13, -.42 - .18 * glad(.55, 1, u), n === 'Left' ? .10 : -.06], V_ = [H[0] + o[0] * Math.cos(y) + o[2] * Math.sin(y), H[1] + o[1], H[2] - o[0] * Math.sin(y) + o[2] * Math.cos(y)], in_ = glad(0, .28, u), uit = glad(.72, 1, u); return { A: [0, 1, 2].map(j => mix(mix(P[j], V_[j], in_), Q[j], uit)), yaw: mix(mix(a[4], BEKKEN(t)[0], in_), b[4], uit), p: mix(mix(a[5] || 0, 26, in_), 6, uit), vast: false }; }
  return { A: [mix(P[0], Q[0], w), mix(P[1], Q[1], w) + .09 * Math.sin(Math.PI * u), mix(P[2], Q[2], w)], yaw: mix(a[4], b[4], w), p: (a[5] || 0) * (1 - w), vast: false };
}
// ---- zijn handen ----
function greep(n, t, c) {
  const s = n === 'Left' ? 1 : -1, tot = n === 'Left' ? E.los : E.pak - .06, kaak = Math.min(glad(E.grijp - .26, E.grijp, t), 1 - glad(tot, tot + .16, t)); if (kaak > 0) { const [y, z] = kaakPunt(bek(t), 3.26, -.155, c.ny); return { w: kaak, g: { p: [s * .20, Math.max(.10, y - .015), z], v: [-s * .10, .22, .97], h: [0, 1, -.10], pool: [.75, -.5, -.45], krom: 40 } }; }
  if (n === 'Right') { if (t < E.stap && c.zwaard) { const w = Math.min(glad(E.zwaard - .32, E.zwaard, t), 1 - glad(E.zwaard + .10, E.zwaard + .40, t)); if (w > 0) return { w, g: { riemH: 1, pool: [.7, -.35, -.5], krom: 60 } }; } const w = Math.min(glad(E.pak - .02, E.pak + .20, t), 1 - glad(E.worp, E.worp + .14, t)); if (w > 0) { const H = bomhand(Math.min(t, E.worp)); return { w, g: { p: H.h, v: H.v, h: H.n.map(x => -x), pool: H.pool, krom: mix(66, 24, glad(KLEIN, 1.4, H.k)) } }; } }
  const w = laadtVuist(t); return w > 0 ? { w, g: vuistStand(n, t) } : { w: 0, g: null };
}
// de hele houding in zijn eigen maten. c = { ny, hoog(x, z), zwaard }
export function eigenStand(t, c) {
  const O = { t, H: HEUP(t), rug: RUG(t), kop: KOP(t), voet: { Left: voet('Left', t, c), Right: voet('Right', t, c) }, hand: {}, gezicht: GEZICHT(t), w: 1 - glad(E.T - .40, E.T - .05, t), rap: t > E.zwaai && t < E.worp + .1 || t > E.boem - .02 && t < E.boem + .2 || t > E.tik - .2 && t < E.tik + .1 ? 2.2 : 1.2 }; [O.yaw, O.pit, O.rol] = BEKKEN(t); if (t > E.land && t < E.af) O.H = [O.H[0], O.H[1] + schok(t) * 1.2, O.H[2]]; const a = Math.sin(t * 3.2); O.rug = [O.rug[0] + .9 * a, O.rug[1], O.rug[2]]; O.H = [O.H[0], O.H[1] + .003 * a, O.H[2]]; if (t > E.ruk[0] - .05 && t < E.hoog) { const k = Math.sin(t * 61) * .006; O.H[1] += k; } /* hij trilt van het trekken */ for (const n of ['Left', 'Right']) { const { w, g } = greep(n, t, c); O.hand[n] = { p: VRIJ[n](t), w, g, krom: mix(t > E.klaar ? 80 : 30, g?.krom ?? 30, w) }; } O.zwaard = c.zwaard ? 1 - glad(E.zwaard - .02, E.zwaard + .10, t) : 0; return O;
}
// van zijn eigen maten naar de wereld: yaw = waar hij heen kijkt als hij naar de krokodil toe staat
export function draaiStand(O, yaw) {
  const s = Math.sin(yaw), c = Math.cos(yaw), d = p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c], g = yaw / G; O.H = d(O.H); O.yaw += g; O.kop = [O.kop[0] + g, O.kop[1], O.kop[2]]; for (const n of ['Left', 'Right']) { const v = O.voet[n], h = O.hand[n]; v.A = d(v.A); v.yaw += g; if (h.g?.p) h.g = { ...h.g, p: d(h.g.p), v: d(h.g.v), h: d(h.g.h) }; } return O;
}

// ---------------- wat de krokodil doet ----------------
export const WoestFilmRegels = {
  // hij bouwt zichzelf op, kijkt om zich heen, herkent je en brult. t = tijd (W1)
  woestStap(o, t, dt, R, zeg) {
    const r = o.robot, B = baan(Math.PI, 0), f = W1; if (r.st !== 'film') { R.naar(o, 'film'); Object.assign(r, { filmN: 0, belT: 0, pitch: 0, tandN: 0, rood: 0, roodOog: 0, weg: 1, nek: 0, rol: 0, kwaad: 0, propt: 0, duizel: 0, lokt: 0 }); o.rb.setTranslation({ x: B.x, y: DIEP, z: B.z }, true); o.nieuw = true; }
    const eens = (n, T, g) => { if (r.filmN === n && t >= T) { r.filmN++; g(); } }, op = glad(f.op[0], f.op[1], t), neer = glad(f.val, f.val + .55, t), b = puls(t, f.brul - .10, f.brul + .22, f.uit - .35, f.uit), ril = puls(t, f.bouw[0], f.bouw[0] + .6, f.bouw[1] - .3, f.bouw[1]); r.yaw = Math.PI; r.weg = 1 - glad(0, 1, klem((t - f.bouw[0] - .3) / (f.bouw[1] - f.bouw[0] - .3), 0, 1)); r.roodOog = t >= f.rood ? 1 : 0; r.rood = glad(f.brul - .05, f.brul + .5, t); r.oog = t < f.ogen ? 0 : t < f.rood ? .35 : 1; r.uit = 1 - .55 * glad(f.ogen - .5, f.ogen, t) - .45 * glad(f.ogen, f.ogen + .1, t); r.kwaad = r.roodOog; r.brul = b; r.kijkt = 0; r.kopY = zoek(t) * G * (1 - glad(f.brul - .1, f.brul + .2, t));
    r.bek = Math.max(.12 * op * (1 - neer), b); r.nek = (.98 + .22 * glad(f.ogen, f.kijk + .3, t) + .10 * glad(f.rood, f.rood + .1, t) - .25 * b) * op * (1 - glad(f.val - .2, f.val + .2, t)); r.pitch = 1.02 * op - .08 * b + .03 * Math.sin(t * 2.2) * op - 1.52 * neer + .02 * ril * Math.sin(t * 47); r.rol = .05 * ril * Math.sin(t * 31);
    const y = DIEP + 1.35 * glad(f.bouw[0], f.bouw[0] + 1.0, t) * (1 - op) + (4.4 + .25 * Math.sin(op * Math.PI)) * op - .45 * glad(f.stil, f.rood, t) * (1 - neer) - 4.9 * neer * neer; this.naarPlek(o, { x: B.x, y: Math.max(DIEP - .6, y), z: B.z + .9 * op * (1 - neer) }, dt, 40);
    eens(0, f.op[1] - .7, () => zeg('gewicht', { x: B.x, y: WATER.y, z: B.z - 1.5 })); eens(1, f.ogen, () => zeg('ogen')); eens(2, f.rood, () => zeg('herken')); eens(3, f.brul, () => zeg('brul')); eens(4, f.val + .34, () => zeg('plof', { x: B.x, y: WATER.y, z: B.z - 3 }));
  },
  // de laatste klap. Zijn kop blijft liggen waar hij viel, met zijn kin op de hoop
  woestEindStap(o, F, dt, R, zeg) {
    const r = o.robot, t = F.t, held = R.w.held; if (r.st !== 'genade') { R.naar(o, 'genade'); Object.assign(r, { genN: 0, h0: r.pitch - r.nek, kwaad: 0, hijg: 0, rookT: 0, rol: 0, nek: 0, kijkt: 0, uit: 0, kaak: 0, weg: 0, spartel: 0, spK: 0, brul: 0 }); }
    if (!F.gezet && t >= E.zet) { F.gezet = true; const s = Math.sin(r.yaw), c = Math.cos(r.yaw), q = opVlot(MIDDEN, r.lig); r.lig = vanVlot(MIDDEN, { x: q.x - s * .9, y: q.y, z: q.z - c * .9 }); const B = opVlot(MIDDEN, r.lig); o.rb.setTranslation(B, true); o.nieuw = true; } /* het beeld springt hier naar een andere camera: dan ligt hij iets verder terug, zodat de held ervoor past */
    const B = opVlot(MIDDEN, r.lig), Q = KROKODIL.wond, s = F.kant || 1; r.yaw = MIDDEN.yaw + r.yB; r.pitch = Q.neus; this.naarPlek(o, B, dt, 8); const N = r.kopN = V.add(B, V.rot(draaiQ(r.yaw, Q.neus), NEK)); F.yaw = r.yaw + Math.PI; { const d = VER; F.O = { x: N.x + Math.sin(r.yaw) * d, z: N.z + Math.cos(r.yaw) * d }; F.O.y = hoogOp(MIDDEN, MIDDEN.x + (F.O.x - MIDDEN.x) * .93, MIDDEN.z + (F.O.z - MIDDEN.z) * .93); F.ny = N.y - F.O.y; }
    const op = glad(0, .15, t) * (1 - glad(.20, E.neer, t) ** 1.6), na = t > E.neer ? Math.exp(-7 * (t - E.neer)) * Math.abs(Math.sin((t - E.neer) * 15)) : 0, S = schok(t), ruk = t > E.ruk[0] && t < E.hoog + .1 ? .012 * Math.sin(t * 57) : 0, druk = .03 * glad(E.land - .02, E.land + .04, t) * (1 - glad(E.af - .05, E.af + .2, t)); r.kopV = { p: V.add(N, { x: 0, y: .16 * op + S * .35 - druk, z: 0 }), q: this.kopStand(r.yaw - s * .34 * op, RUST + (r.h0 - RUST) * (1 - glad(0, .15, t)) + .44 * op + .05 * na + S * .45, s * .42 * op + ruk) };
    const b = r.bek = t < E.zet ? .75 * op + .05 * na : bek(t); r.kaak = t < E.zet ? 0 : -.2 * b + (t > E.boem ? .25 * Math.exp(-5 * (t - E.boem)) : 0); r.oog = r.kwaad = 0; r.uit = t < E.boem ? .82 * glad(.05, .5, t) : 1; r.spartel = .08 * na + .9 * puls(t, E.boem, E.boem + .04, E.boem + .25, E.boem + 1.1); r.spK = t; r.tandN = t >= E.boem ? 44 : r.tandN; o.leven.nu = t < E.boem ? Math.max(1e-3, KROKODIL.genade) * (1 - .0 * t) : 1e-3; r.weg = glad(E.weg, E.weg + E.wegT, t) * .5 + klem((t - E.weg) / E.wegT, 0, 1) * .5; F.leeg = glad(E.boem, E.boem + .5, t);
    const eens = (n, T, g) => { if (r.genN === n && t >= T) { r.genN++; g(); } }; eens(0, E.neer, () => zeg('smak', this.kopPunt(o, { x: 0, y: -.1 * M, z: 1.6 * M }))); eens(1, E.land, () => R.w.riool?.vlotten?.stoot?.({ ...o.rb.translation() }, .7)); eens(2, E.boem, () => { zeg('staart', { x: B.x - Math.sin(r.yaw) * 6, y: WATER.y, z: B.z - Math.cos(r.yaw) * 6, k: 1 }); R.w.riool?.vlotten?.stoot?.({ ...o.rb.translation() }, 1.6); });
  }
};

// ---------------- hoe ze beginnen en eindigen (riool.js) ----------------
const stilZetten = held => { held.stopRol?.(); held.los(); const v = held.snel(); held.lijf.setLinvel({ x: 0, y: Math.min(0, v.y), z: 0 }, true); };
export const WoestRegels = {
  // het begin: hij staat op de kade bij de ingang
  woestIn(held) { if (!this.filmMag) return; this.filmZag = true; this.film = { t: 0, soort: 'woestin', T: W1.T, klaar: () => { const o = this.cirkel('krokodil')?.robots[0]; if (o) Object.assign(o.robot, { rood: 1, roodOog: 0, weg: 0, uit: 0, kopY: 0, rol: 0 }); } }; stilZetten(held); held.kijk = { x: 0, z: 1 }; held.front = { x: 0, z: 1 }; this.zeg('film', { aan: true, soort: 'woestin' }); },
  // bij 50%: de leidingen in het plafond knappen een voor een. lek = hoeveel er stuk zijn (0 tot 1)
  leidingIn(held) { if (this.film) { this.lek = 1; return; } this.film = { t: 0, soort: 'leiding', T: W2.T, klaar: () => { this.lek = 1; } }; if (held && !held.zwem && !held.gepakt) stilZetten(held); this.zeg('film', { aan: true, soort: 'leiding' }); },
  // de laatste klap: het filmpje begint in dezelfde stap als jouw slag
  eindIn(o, held) {
    if (this.film) return; const q = V.sub(held.pos(), o.rb.translation()), y = o.robot.yaw, kant = q.x * Math.cos(y) - q.z * Math.sin(y) < 0 ? -1 : 1, F = this.film = { t: 0, soort: 'woesteind', T: E.T, o, kant, klaar: (h, over) => this.eindUit(o, F, h, over) }; this.zeg('film', { aan: true, soort: 'woesteind' });
  },
  // de held staat klaar voor de snuit. Vanaf hier zegt eigenStand waar alles aan hem hoort te zijn
  eindZet(F, held) {
    if (F.held || !F.gezet || !F.O) return; F.held = true; const s = Math.sin(F.yaw), c = Math.cos(F.yaw), x = F.O.x + s * ZF, z = F.O.z + c * ZF; for (const n of ['klap', 'slag', 'steek', 'aanval', 'prik', 'kwak', 'blok']) held[n] = null; held.bomHand = false; held.bomWorp = held.bomWeg = held.bomGooi = null; if (held.bomWapen) { held.wapen = held.bomWapen; held.bomWapen = null; } const zwaard = held.wapen === 'zwaard'; held.geenBots?.(F.o.rb, true); this.zetHeld(held, { x, y: hoogOp(MIDDEN, x, z) + .02, z, yaw: F.yaw }, held.leven); const hoog = (a, b) => hoogOp(MIDDEN, F.O.x + a * c + b * s, F.O.z - a * s + b * c) - F.O.y;
    held.vlucht = { af: { get x() { return F.O.x; }, get y() { return F.O.y; }, get z() { return F.O.z; } }, stand: t => draaiStand(eigenStand(t, { ny: F.ny, hoog, zwaard }), F.yaw), tijd: () => F.t + (held.restT?.() || 0) };
  },
  eindUit(o, F, held, over) {
    const R = this.w.vijanden, r = o.robot, pos = r.S.mikPunt(o); if (held) { held.vlucht = null; held.geenBots?.(o.rb, false); if (over || !F.held) { const yaw = F.yaw ?? r.yaw + Math.PI, P = MIDDEN; this.zetHeld(held, { x: P.x - Math.sin(yaw) * 1.6, y: hoogOp(P, P.x - Math.sin(yaw) * 1.6, P.z - Math.cos(yaw) * 1.6) + .02, z: P.z - Math.cos(yaw) * 1.6, yaw }, held.leven); } else { held.kijk = { x: Math.sin(F.yaw), z: Math.cos(F.yaw) }; held.front = { ...held.kijk }; } held.genees?.(KROKODIL.herstel, pos); }
    o.leven.nu = 0; o.stuk = Infinity; o.rb.setEnabled(false); Object.assign(r, { st: 'weg', kopV: null, spartel: 0, weg: 0 }); R.zeg(o, 'kill', { herstel: KROKODIL.herstel, film: true }); if (!this.kijkje) bewaarBuit({ vuisten: true }); /* ook als je het filmpje overslaat */
  }
};
