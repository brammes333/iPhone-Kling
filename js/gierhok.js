// Scraps en zijn hokje: hoe hij eruit stormt ('komt') en er weer in gaat ('gaat'). Een deel van stadmissie.js (scStap), M.sc is zijn stand.
// Hij stond bij het dichtslaan nog in de deuropening, met zijn rugzak buiten en zijn snavel in de muur. Nu loopt hij echt naar binnen (HOK.in), bukt onder de balk door, draait zich om, kijkt nog een keer hebberig naar Kling, en pas dan klapt het luik dicht. Bij het naar buiten komen staat hij al binnen klaar, met zijn snavel vlak achter het luik.
// Gemeten over alle punten van zijn lijf: draaien past alleen als het midden tussen 0 en .25 van het midden van het hok ligt (achterin hangt een plank), en het luik mag pas vallen als hij stilstaat en zijn kop weer heeft ingetrokken. Na een andere maat hier opnieuw meten
import { v3 } from './rioolbak.js';
import { HOK } from './dakspul.js';
import { glad, klem, mix } from './stadbak.js';
import { kl } from './deelgeluid.js';
const kort = a => Math.atan2(Math.sin(a), Math.cos(a)), zacht = (k, dt) => 1 - Math.exp(-k * dt);
// UIT_, IN_: v = hoe hard hij loopt, w = hoe lang hij eerst nog staat, draai = hoe snel hij draait (rad/s). KIJK = zo lang kijkt hij nog naar buiten. DREMPEL = tussen deze meters (van binnen naar buiten) bukt hij, VLOER = zo hoog ligt de vloer binnen
export const UIT_ = { v: 1.9, w: .20, draai: 9 }, IN_ = { v: 1.0, w: .30, draai: 4.8 }, KIJK = .60, KLAP = .26, DREMPEL = [.30, 1.35], VLOER = .07;
const A = HOK.in, B = HOK.sta, L = Math.hypot(B.x - A.x, B.z - A.z), UITYAW = Math.atan2(B.x - A.x, B.z - A.z);
// elk beeld, zolang hij onderweg is. Aan het eind zet hij zelf de volgende stand: 'buiten' of 'hok'
export function gierHok(M, dt) {
  const q = M.sc, c = M.scraps, uit = q.st === 'komt', W = uit ? UIT_ : IN_; if (!q.t) { /* net begonnen */ q.m = uit ? 0 : L; q.v = 0; q.dy = 0; q.om = 0; q.klap = 0; q.bons = false; q.yaw = uit ? UITYAW : q.yaw ?? M.scYaw(); if (c && (uit || !c.w.visible)) c.neer(M.wer(uit ? v3(A.x, A.y + VLOER, A.z) : v3(B.x, B.y, B.z)), q.yaw); if (c && !uit) c.doe({ gez: M.fase === 'wrak' ? 'moe' : 'sluw', L: 'geld', R: 'rust', nek: 0, lijf: [0, 0, 0], kijk: 'voor' }); }
  q.t += dt; const rest = uit ? L - q.m : q.m, klaar = rest < .004;
  /* waar kijkt hij heen: naar binnen, en daar draait hij zich om. Naar buiten: eerst recht door de deur, dan naar jou */ const wil = uit ? (q.m < L * .7 ? UITYAW : M.scYaw()) : klaar ? UITYAW + .6 * klem(kort(M.scYaw() - UITYAW), -.6, .6) : UITYAW + Math.PI, d = kort(wil - q.yaw), hoek = klem(d * (uit ? 9 : 5.5), -W.draai, W.draai); q.dy = mix(q.dy, hoek, zacht(uit ? 24 : 11, dt)); q.yaw += q.dy * dt;
  /* hij loopt pas als hij er bijna naartoe kijkt, en remt aan het eind af */ const mag = q.t > W.w && !klaar && (uit || Math.abs(d) < .75), v = mag ? Math.min(W.v, .16 + rest * (uit ? 5 : 3.4)) : 0; q.v += (v - q.v) * zacht(uit ? 12 : 7, dt); if (klaar) q.v = 0; const stap = Math.min(rest, q.v * dt); q.m += uit ? stap : -stap; if (rest - stap < .004) q.m = uit ? L : 0;
  const u = q.u = q.m / L, drempel = glad(DREMPEL[0] - .30, DREMPEL[0] + .05, q.m) * (1 - glad(DREMPEL[1] - .15, DREMPEL[1] + .25, q.m)), binnen = 1 - glad(.55, .85, q.m); q.p = { x: mix(A.x, B.x, u), z: mix(A.z, B.z, u) };
  if (!uit && klaar && Math.abs(d) < 1.3 && !q.om) { /* nog even kijken */ q.om = 1e-4; c?.doe({ gez: M.fase === 'wrak' ? 'moe' : 'gretig', L: 'graai', R: 'rust', nek: .5, lijf: [.26, 0, 0], kijk: M.kijkPunt('kling') }); } if (q.om && Math.abs(d) < .35) q.om += dt; if (q.om > KIJK) { if (!q.klap) c?.doe({ nek: -1, lijf: [-.06, 0, 0], kijk: 'voor' }); /* hij trekt zijn kop in, en dan klapt het dicht */ q.klap += dt; }
  q.deur = uit ? glad(0, .16, q.t) : 1 - Math.pow(klem((q.klap - .10) / KLAP), 1.7) /* hij valt steeds harder */; if (!uit && q.deur < .12 && !q.bons) { q.bons = true; kl(M.S, 'M41', .5, { toon: .88, pos: M.kijkPunt('hok')().clone(), ver: 12 }, () => M.S.geluid.blik?.(.4)); }
  if (c) { c.toon(uit || q.deur > .01); c.wil.zak = .30 * drempel + (q.om && !q.klap ? .30 : 0) /* zo zie je zijn kop onder het luik */; c.zet(M.wer(v3(q.p.x, A.y + VLOER * binnen, q.p.z)), q.yaw, q.v > .06 ? q.v : 0); } M.dak.hokDeur(q.deur);
  if (uit && q.m >= L) { q.st = 'buiten'; q.t = 0; if (c) c.wil.zak = 0; } if (!uit && q.deur <= 0) M.scNaar('hok');
}
