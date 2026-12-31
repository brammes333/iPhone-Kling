// Pinch in de klas van Don: hoe hij wakker schrikt van "Pinch! Lights!" en salueert, hoe hij aan het eind in volle vaart tegen de deurpost loopt, en wat Don nog zegt voor hij weggaat. Stukken voor de film in planspel.js (Les.begin): elke functie geeft rijen terug, met dezelfde velden als daar.
// In een gesprek blijft zijn schaar aan de kant van de camera laag, anders zit die voor zijn gezicht: hij salueert en wrijft dus met de andere.
import { glad, klem, v3 } from './rioolbak.js';
import { mix } from './plek.js';
import { kl } from './deelgeluid.js';
import { sta } from './zetel.js';
import { nog } from './gezichtja.js';
import { KLAS } from './plankamer.js';
const PI = Math.PI;
// de voorkant van de deurpost. NEUS = van het midden van zijn hoofd tot de punt van zijn gezicht, PLAT = hetzelfde als het platgedrukt is
const POST = { x: KLAS.x - .14, z: KLAS.deur.z - KLAS.deur.b / 2 - .055 }, NEUS = .195, PLAT = .105, SLAAP = { gez: 'slaap', L: 'blad', R: 'blad', kop: [.26, 0, .16], lijf: [.14, 0], kijk: null, stoer: 0 };
// u = tellen in dit shot, les.pinV = waar de camera hem volgt
export const PINCHSHOT = {
  pinchwakker: { gz: 'pinch', naar: 'don', hoek: .40, hoog: .02, ver: 1.16, kant: .06 },
  /* van opzij: hij komt van links aangerend, en rechts staat de post */ post: (u, les) => { const P = les.S.pinch, x = P ? P.p.x - les.sp.OFF.x : 3.5, w = klem(x + .55, 2.6, 3.86); les.pinX = u < .05 || les.pinX === undefined ? w : mix(les.pinX, w, .10); return [[3.80, .78, 3.66], [les.pinX, .58, 1.90], 43]; },
  postau: u => [[3.30 + .02 * u, .92, 3.02 - .03 * u], [3.70, .80, 1.93], 36], postuit: u => [[5.72, .98, 3.28], [3.75, .74, 2.12], 46],
  /* tussen jou en de kaart in: hij kijkt eerst naar jou en dan naar de kaart */ dondeur: u => [[.66 + .03 * u, 1.72, 2.02], [2.20, 1.88, 1.58], 43]
};
/* hier hangt het peertje van achterin even bij de deur (planlicht.js), net als bij het knopje: anders zie je zijn gezicht niet */ PINCHSHOT.post.bijDeur = PINCHSHOT.postau.bijDeur = v3(3.05, 1.95, 3.05); PINCHSHOT.postuit.bijDeur = v3(4.75, 2.05, 2.95);
// ---- "Pinch! Lights!": hij zat te slapen, vliegt een stukje omhoog, en salueert veel te gretig ----
export const slaapt = klas => { delete klas.terug.pinch; klas.doe('pinch', SLAAP); };
export function wakker(les, { doe }) {
  const P = les.S.pinch; let y = 0; return [
    { s: 'pinchwakker', T: .56, na: 0, doe: () => { if (P) y = P.p.y; }, bij: t => { if (!P) return; les.op(.12, 'schrik', () => { P.x.plet = -.42; doe('pinch', { gez: 'schrik', L: 'bots', R: 'bots', kop: [-.14, 0, 0], lijf: [-.12, 0], kijk: 'don', snel: 2.2 }); }); const u = klem((t - .12) / .30, 0, 1); P.p.y = y + .10 * 4 * u * (1 - u); les.op(.42, 'neer', () => { P.x.plet = .16; }); } },
    /* zijn schaar schiet weer omlaag, en hij zet zich al af */ { s: 'pinchwakker', z: 'PM240', na: 0, doe: () => { if (P) P.p.y = y; }, bij: t => { if (P) les.op(.74, 'los', () => { P.x.plet = .22; doe('pinch', { gez: 'stoer', L: 'loop', R: 'loop', kop: [-.02, 0, 0], lijf: [.26, 0], kijk: 'deur' }); }); } }
  ];
}
// ---- "On it, boss!": in volle vaart tegen de deurpost, plat, terugveren, duizelig, "Ow!", en dan met een boog eromheen ----
export function tegenPost(les, { klas, doe, z }) {
  const { S, sp } = les, P = S.pinch, O = sp.OFF, K = v3(); let k = null, x1 = 0;
  const kopX = () => klas.punt('pinch', K).x - O.x, poten = sp_ => { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); for (const f of P.voet) { const l = f.s * .10, v = sp_ + .05 * f.s; f.p.set(P.p.x + l * c + v * s, P.p.y, P.p.z - l * s + v * c); f.yaw = P.yaw; f.u = 1; f.zw = false; } };
  const raak = () => {
    k = { t: 0, land: false }; delete klas.loop.pinch; klas.pinEigen = true; P.yaw = PI / 2; sp.schud(.045); doe('pinch', { gez: 'au', L: 'plat', R: 'plat', lijf: [-.02, 0], kop: [-.06, 0, 0], kijk: null, snel: 2.4 });
    /* een kleine harde bons, en zijn schild dat er hol overheen tikt. M32 = klein lijf valt plat, M22 = een stok op hout, een stuk lager */ kl(S, 'M32', .95, { toon: 1.18, wissel: 0 }, () => { S.geluid.klap(.4); S.geluid.tok?.(.6); }); kl(S, 'M22', .75, { toon: .52, wissel: 0 });
  };
  const stap = dt => {
    if (!k || !P) return; k.t += dt; const t = k.t, p = P.p; let v = 0;
    /* platgedrukt: zijn gezicht blijft precies tegen het hout */ if (t < .15) { P.x.plat = glad(0, .04, t); p.x += POST.x - mix(NEUS, PLAT, P.x.plat) - kopX(); x1 = p.x; poten(.02); }
    else { const w = t - .15, u = klem(w / .30, 0, 1); /* zijn hoofd veert na */ P.x.plat = Math.exp(-7.5 * w) * Math.cos(27 * w); if (u < 1) { if (!k.los) { k.los = true; doe('pinch', { L: 'bots', R: 'bots', lijf: [-.42, 0], kop: [-.24, 0, 0] }); } p.x = x1 - .30 * (1 - (1 - u) ** 2); p.y = O.y + .11 * 4 * u * (1 - u); poten(.10 * u); }
      else { if (!k.land) { k.land = true; p.y = O.y; P.x.plet = .30; doe('pinch', { L: 'loop', R: 'loop', snel: 1 }); } /* nog twee pasjes achteruit, en hij draait duizelig naar het licht */ const q = w - .30, e = 1 - glad(0, .45, q); v = -.62 * e; p.x += v * dt; p.z += .10 * e * dt; P.yaw = PI / 2 - 1.48 * glad(.10, .85, q); const a = Math.exp(-1.15 * q); P.doe({ lijf: [-.30 * a + .06, .20 * a * Math.sin(6.4 * q)], kop: [-.10 * a, 0, .30 * a * Math.sin(6.4 * q - .9)] }); } }
    P.zet(p, P.yaw, v);
  };
  return [
    { s: 'post', T: .1, na: 0, tot: () => !P || !!k, doe: () => { if (!P) return; k = null; P.x.plat = 0; P.w.visible = true; klas.pinchOp(sp.wer(v3(.90, 0, 1.78)), PI / 2); doe('pinch', { gez: 'trots', L: 'loop', R: 'loop', kop: [-.10, 0, 0], lijf: [.18, 0], kijk: null, stoer: 0, snel: 1 }); klas.gaat('pinch', [[POST.x + .9, POST.z]], 4.1); klas.loop.pinch.s = 3.6; z.kijk = 'pinch'; }, bij: () => { if (P && !k && kopX() >= POST.x - NEUS - .03) raak(); } },
    { s: 'post', T: .85, na: 0, bij: (t, dt) => stap(dt) },
    { s: 'postau', z: 'PM241', T: 1.5, na: .30, bij: (t, dt) => stap(dt) },
    /* hij kijkt de post nog eens vuil aan, en gaat er met een boogje omheen */ { s: 'postuit', T: 1.2, na: 0, tot: () => !P || P.p.x - O.x > 5.35, doe: () => { if (!P) return; klas.pinEigen = false; klas.pinWil = P.yaw; P.x.plat = 0; const kijk = v3(POST.x + O.x, O.y + .95, POST.z + O.z); klas.mee.pinch = null; doe('pinch', { gez: nog('pinch', 'boos', 'stoer'), L: 'loop', R: 'loop', lijf: [.04, 0], kop: [0, 0, 0] }); P.doe({ kijk: () => kijk }); klas.gaat('pinch', [[3.66, 2.62], [4.5, 2.84], [6.6, 2.62]], 2.1); }, bij: () => { if (P && P.p.x - O.x > 4.45) les.op(0, 'door', () => doe('pinch', { gez: 'trots', L: 'loop', kijk: 'deur', lijf: [.12, 0] })); } }
  ];
}
// ---- Don draait zich bij de deur nog een keer om: jij moet de kaart nog bekijken. Zeg nooit waar ze zijn ----
export const donDeur = (les, { klas, don, z }) => ({ s: 'dondeur', z: 'DM242', na: .45, snij: [['My gun', 'kaartver'], ['Somewhere', 'dondeur']], doe: () => { const d = les.S.don, { sp } = les; klas.stilK = true; z.kijk = 'don'; if (les.S.pinch) les.S.pinch.w.visible = false; if (!d) return; klas.vlug = 1.9; sta(d, sp.wer(v3(2.35, 0, 1.55)), -1.62); d.regie.yaw = d.yaw; klas.da = -1.62; klas.dl = 3; klas.dy = sp.OFF.y + 1.6; } });
