// Voorover op zijn gezicht: iemand haalt op volle vaart zijn voeten onder hem weg (nu alleen Don Smolder, het grapje in smolder.js). Hij vliegt even plat, klapt neer, schuift op zijn buik door, ligt, en duwt zich weer op.
// Hier de regels (held.smak) en de hele houding (smakStand), alleen getallen, zonder three.js. vluchthouding.js zet de houding op zijn botten.
import { kromme } from './ontsnapping.js';
export const SMAK = { plat: .25, lig: 1.35, vrij: 2.42, T: 2.72, lucht: 10.5, schuif: 8, rem: 9.5, vloer: 1 }; // klap tegen de grond, hij ligt stil, hij mag weer lopen, alles voorbij (tellen). En hoe hard hij vliegt en schuift (m/s), hoe hard hij remt, en onder dit leven komt hij hier nooit
export const SmakRegels = {
  // d = kant waar hij heen valt, van = hoe hard hij ging
  smakOver(d, van, schade = 0, soort = 'smak') {
    this.los(); this.bomTerug?.(true); this.aanvalWeg?.(); this.slag = this.steek = this.klap = this.blok = this.prik = this.kwak = null; this.klim = this.vl = this.boog = this.duik = this.vastP = this.sliding = this.mantel = null; this.dashT = this.zijT = 0; this.zweeft = this.sprintAan = false; this.vaartN = 0; if (this.rolT > 0 || this.laag) this.stopRol();
    this.kijk = { x: d.x, z: d.z }; this.front = { ...this.kijk }; this.kijkSlot = this.omverT = SMAK.T; this.wankelT = 0; this.wens = this.wens3 = null; this.smak = { t: 0, d: { ...d }, van, schade, soort, plat: false }; const v = Math.min(van, SMAK.lucht); this.lijf.setLinvel({ x: d.x * v, y: 0, z: d.z * v }, true); this.ev.push({ t: 'smak', deel: 'in', d: { ...d }, van });
  },
  // elke stap, voor al het andere: zolang hij valt en ligt doen de knoppen niets
  smakInvoer(i, dt) {
    const s = this.smak; if (!s) return i; s.t += dt; const p = this.pos();
    if (!s.plat && s.t >= SMAK.plat) { s.plat = true; const v = Math.min(s.van, SMAK.schuif); this.lijf.setLinvel({ x: s.d.x * v, y: Math.min(0, this.lijf.linvel().y), z: s.d.z * v }, true); this.ev.push({ t: 'smak', deel: 'plat', d: { ...s.d }, van: s.van, pos: { x: p.x + s.d.x * .5, y: p.y - .85, z: p.z + s.d.z * .5 } }, ...(s.soort === 'spin' ? [] /* de film trilt zelf */ : [{ t: 'tegen', kracht: Math.max(14, s.van) }]));
      if (s.schade && !this.flauw) { const n = Math.min(s.schade, Math.max(0, this.leven - SMAK.vloer)); this.leven -= n; this.vrijT = Math.max(this.vrijT, SMAK.T); if (n > 0) this.ev.push({ t: 'au', soort: s.soort, schade: n, over: this.leven, pos: { x: p.x + s.d.x * .5, y: p.y - .8, z: p.z + s.d.z * .5 }, richt: { x: s.d.x, y: 0, z: s.d.z }, blok: false, dood: false }); } }
    if (s.t >= SMAK.T) { this.smak = null; this.ev.push({ t: 'smak', deel: 'uit' }); return i; } if (s.t >= SMAK.vrij) { this.omverT = Math.min(this.omverT, 0); return i; } this.omverT = Math.max(this.omverT, .9); this.kijkSlot = Math.max(this.kijkSlot, .1); return { x: 0, z: 0, doel: i.doel };
  }
};

// ---------------- de houding ----------------
// alles vanaf de plek op de grond onder zijn lijf: +z is waar hij heen valt, +x zijn linkerkant. Hoeken in graden. Plat op zijn buik is zijn bekken 90 graden voorover
const glad = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, P = SMAK.plat, RU = [.15, -.42, .06];
const HEUP = kromme([[0, 0, .80, -.02], [.09, 0, .80, .05], [.17, 0, .60, .06], [P, 0, .150, 0], [P + .09, 0, .215, 0], [P + .20, 0, .140, 0], [SMAK.lig, 0, .135, 0], [1.52, 0, .150, 0], [1.76, 0, .36, -.12], [1.95, 0, .43, -.16], [2.20, 0, .62, -.06], [2.44, 0, .80, 0], [SMAK.T, 0, .82, 0]]);
const BEKKEN = kromme([[0, 0, 10, 0], [.09, 0, 40, 5], [.17, 0, 74, 4], [P, 0, 97, 0], [P + .09, 0, 84, -2], [P + .20, 0, 90, 0], [SMAK.lig, 0, 90, 0], [1.52, 0, 88, 0], [1.76, 0, 66, 0], [1.95, 0, 52, 0], [2.20, 0, 26, 0], [2.44, 0, 5, 0], [SMAK.T, 0, 0, 0]]);
const RUG = kromme([[0, 8, 0, 0], [.09, 14, 10, 0], [.17, -10, 6, 0], [P, -14, 0, 0], [P + .10, -30, 0, 0], [P + .32, -8, 0, 4], [.90, 0, 0, -3], [SMAK.lig, 0, 0, 0], [1.52, -18, 0, 0], [1.76, 4, 0, 0], [1.95, 24, 0, 0], [2.20, 20, 0, 0], [2.44, 6, 0, 0], [SMAK.T, 3, 0, 0]]);
// links en rechts, omhoog (+), scheef. Eerst op zijn neus, dan kijkt hij op en schudt hij zijn hoofd
const KOP = kromme([[0, 0, 0, 0], [.09, 0, 24, 0], [.17, 0, 6, 0], [P, 0, -74, 0], [P + .09, 0, -34, 0], [P + .22, 0, -78, 4], [.90, 0, -82, -4], [SMAK.lig, 0, -80, 0], [1.55, 0, -22, 0], [1.66, 26, -22, 0], [1.78, -28, -24, 0], [1.90, 24, -24, 0], [2.02, -14, -26, 0], [2.20, 0, -24, 0], [2.44, 0, -10, 0], [SMAK.T, 0, 0, 0]]);
const ARM = {
  Left: kromme([[0, ...RU], [.08, .42, .02, .14], [.17, .26, .40, .20], [P, .34, .36, .06], [P + .10, .38, .42, -.02], [P + .4, .28, .46, .04], [SMAK.lig, .30, .42, .05], [1.52, .26, .06, .22], [1.76, .20, .04, .40], [1.95, .18, -.08, .42], [2.20, .18, -.34, .24], [2.44, ...RU]]),
  Right: kromme([[0, ...RU], [.08, .38, -.06, .20], [.17, .24, .42, .16], [P, .36, .32, .06], [P + .10, .40, .38, -.02], [P + .4, .32, .42, .04], [SMAK.lig, .34, .36, .05], [1.52, .26, .04, .22], [1.76, .20, .02, .40], [1.95, .18, -.10, .42], [2.20, .18, -.34, .24], [2.44, ...RU]])
};
// enkels [x, y, z] en hoe ver de hiel omhoog staat. Zijn rechtervoet blijft hangen, daarna klappen zijn benen over hem heen
const BEEN = {
  Left: kromme([[0, .10, .22, .10, 10], [.09, .11, .30, -.28, 50], [.17, .13, .52, -.56, 110], [P, .14, .60, -.50, 150], [P + .11, .15, .80, -.34, 172], [P + .30, .15, .42, -.66, 125], [P + .46, .15, .095, -.735, 84], [SMAK.lig, .15, .095, -.735, 84], [1.55, .13, .10, -.60, 66], [1.76, .12, .17, -.42, 48], [1.95, .13, .125, .10, 4], [2.20, .13, .115, .10, 0], [SMAK.T, .115, .115, .03, 0]]),
  Right: kromme([[0, -.10, .16, .28, 0], [.09, -.10, .20, -.34, 46], [.17, -.13, .40, -.66, 100], [P, -.15, .50, -.58, 140], [P + .13, -.16, .74, -.42, 170], [P + .36, -.16, .38, -.68, 120], [P + .54, -.16, .095, -.735, 84], [SMAK.lig, -.16, .095, -.735, 84], [1.55, -.13, .10, -.58, 66], [1.76, -.12, .14, -.44, 52], [1.95, -.12, .14, -.42, 48], [2.20, -.12, .15, -.26, 30], [2.40, -.115, .115, -.02, 0], [SMAK.T, -.115, .115, -.03, 0]])
};
// bijten, schrik, mond open
const GEZICHT = kromme([[0, 0, .4, .1], [.07, 0, 1, .9], [P - .02, 0, 1, 1], [P + .04, 1, .4, 0], [.9, .8, 0, 0], [SMAK.lig, .5, 0, 0], [1.6, .2, .5, .2], [2.1, .5, .2, 0], [SMAK.T, 0, 0, 0]]);
export function smakStand(t) {
  const O = { t, H: HEUP(t), rug: RUG(t), kop: KOP(t), voet: {}, hand: {}, gezicht: GEZICHT(t), zwaard: 1, rap: 2.4, w: glad(0, .06, t) * (1 - glad(SMAK.vrij, SMAK.T - .02, t)) }; [O.yaw, O.pit, O.rol] = BEKKEN(t); const tril = t > P && t < P + .8 ? Math.sin(t * 70) * .006 * (1 - (t - P) / .8) : 0; O.H[1] += tril; // de grond ratelt onder hem door
  for (const k of ['Left', 'Right']) { const b = BEEN[k](t); O.voet[k] = { A: [b[0], b[1], b[2]], yaw: k === 'Left' ? 5 : -5, p: b[3], vast: t > 2.0 && k === 'Left' || t > 2.42 }; O.hand[k] = { p: ARM[k](t), krom: t < P ? 8 : t < 1.5 ? 16 : t < 2.1 ? 4 : 26, w: 0, g: null }; } return O;
}
