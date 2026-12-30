// De weg terug na de les van Don (plan staat aan): door de deur van de klas kom je boven aan de trap van de kroeg uit. Je loopt zelf de trap af, door de lege bar, en door de voordeur naar buiten, waar de missie begint (stadmissie.js). Geen laadscherm: de klas loopt zwart uit terwijl jij doorloopt, en hier loop je gewoon verder (naarBeneden, S.plekken.vanboven).
// Hoort bij kroegspel.js, naast kroegboven.js (met Vinnie naar boven): kroegspel vraagt aan allebei precies hetzelfde (in, klaar, stap, vrij, natuur, wat, raad, onthou, uit, hoofden, knal, sfeer), en welke() kiest. sp.omlaag = je bent op de weg terug. Don, Vinnie, Sledge en Pinch gingen al voor je uit de klas uit: er is niemand meer. Kling vliegt los met je mee.
// De deur boven valt achter je dicht, terug kan dus niet. Stop je in de bar, dan bewaart plekken.js 'kroeg', en begin je straks beneden aan de trap.
import * as T from 'three';
import { glad, klem, v3 } from './rioolbak.js';
import { verzakt, KROEG } from './kroeg.js';
import { OPGANG } from './kroegtrap.js';
import { kl, lu } from './deelgeluid.js';
const O = OPGANG, PI = Math.PI, TOP = O.x - O.n * O.d, EIND = TOP - O.bordes, HOOG = O.n * O.r, OP_TRAP = x => x < O.x + .05;
// waar je begint: boven, net door de deur, of beneden (als je in de bar gestopt was). UIT = tot hier loopt hij uit zichzelf door, met deze pas
const BOVEN = { x: EIND + 1.0, z: O.z, yaw: PI / 2 }, BENEDEN = { x: -7.35, y: 0, z: 5.10, yaw: PI / 2 + .25 }, UIT = TOP + .10, PAS = .16;
// de zesde trede van onderen is kapot (kroegtrap.js): Vinnie waarschuwde er op de heenweg voor. Hier begint Kling erover
const TREDE6 = O.x - 5.5 * O.d;
// wat Kling zegt. Alleen trede is nieuw, de rest is eerder al ingesproken
export const ZEGT = { trede: ['Careful. That is the step that eats shoes.', 'grap'], dicht: ['Well. We are not going back that way.', 'grap'], bar: ['The front door is right there. It has a handle and everything.', 'gewoon'], trap: ['Down. I hate that word.', 'ernst'] };

// uit de klas (planspel.js): je loopt de deur door, en het beeld gaat even dicht
export function naarBeneden(plan) { const { S } = plan; if (S.kijkje) { plan.verder(); return; } S.plekken.vanboven = true; S.plekken.naar('kroeg', { uit: .45, in_: .60 }); }
// zolang het zwart wordt loop je in de klas gewoon door, de gang in
export const doorDeur = (p, z) => ({ x: PAS, z: klem((z - p.z) * .25, -.05, .05), wacht: true, blokY: PI / 2, blik: PI / 2 });
// welke van de twee er nu speelt: naar boven met Vinnie, of terug naar beneden
export function welke(sp, van) { const { plekken, kijkje } = sp.S; sp.heen_ ??= sp.bv; sp.omlaag = !!(plekken.s.plan && !kijkje && van !== 'film'); if (!sp.omlaag) return sp.heen_; sp.boven = true; return sp.terug_ ??= new Omlaag(sp); }

// de deur bovenaan, dicht: dezelfde planken als het blad dat openstaat in kroegtrap.js. Aan deze kant zit geen ring meer, alleen de plaat waar hij zat. Hij staat er alleen op de weg terug
export function bovendeur(g) {
  const p = [], k = [], c = new T.Color(), z0 = O.z - .605, z1 = O.z + .60, b = (z1 - z0) / 5, H = verzakt(EIND, HOOG, z1), doos = (x, y, z, m, kl, ex = 0) => { const q = new T.BoxGeometry(...m).toNonIndexed(), a = q.attributes.position; if (ex) q.rotateX(ex); c.set(kl); for (let i = 0; i < a.count; i++) { const [X, Y, Z] = verzakt(a.getX(i) + x, a.getY(i) + y, a.getZ(i) + z); p.push(X - H[0], Y - H[1], Z - H[2]); const f = 1 - .10 * ((Math.floor(i / 6) * 37) % 5) / 5; k.push(c.r * f, c.g * f, c.b * f); } q.dispose(); };
  for (let i = 0; i < 5; i++) doos(EIND - .005 * (i % 2), HOOG + 1.305 - .012 * (i % 3), z0 + b * (i + .5), [.045, 2.555, b - .009], ['#4e4a38', '#46432f', '#54503c', '#444234', '#4b4836'][i]); for (const y of [.38, 2.16]) doos(EIND + .040, HOOG + y, O.z, [.036, .15, 1.14], '#3a3528', .006); doos(EIND + .038, HOOG + 1.27, O.z, [.030, .11, 2.02], '#3a3528', 1.02);
  /* de plaat zonder ring: roest, met een gat */ doos(EIND + .030, HOOG + 1.12, z0 + .13, [.016, .20, .10], '#5b4029'); doos(EIND + .039, HOOG + 1.13, z0 + .13, [.008, .030, .030], '#0d0a08');
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(k, 3)); q.computeVertexNormals(); const m = new T.Mesh(q, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true })); m.position.set(...H); m.receiveShadow = true; m.visible = false; g.add(m); return m;
}

export class Omlaag {
  constructor(sp) { this.sp = sp; this.fase = 'uit'; this.rust = {}; }
  get S() { return this.sp.S; }
  // ---------------- erin en eruit ----------------
  in() {
    const { sp, S } = this, kr = sp.kr, L = kr.los?.[7], v = !!S.plekken.vanboven; S.plekken.vanboven = false; this.t = 0; this.fase = v ? 'door' : 'los'; this.dichtT = v ? -1 : 9; this.laag = !v; this.zeiDicht = -99; this.gezegd = !v; sp.gezien.add('binnen');
    if (L) { /* de lamp van de kelderdeur hangt boven de trap. Er komt er nooit een bij */ sp.l7 ??= L.position.clone(); this.lamp ??= { k: L.color.clone(), d: L.distance }; L.color.set('#ffb870'); }
    this.bots(true); kr.deur2(1.50); sp.poort(true); sp.klingLos = true; const y = verzakt(BOVEN.x, HOOG, BOVEN.z)[1]; sp.zetHeld(v ? { ...BOVEN, y: y + .02 } : BENEDEN); sp.camNa = 3;
  }
  // niemand is er: wie er anders zit houdt je niet tegen. De deur onderaan staat nog open tegen de muur
  bots(aan) { const { sp } = this; for (const c of [sp.vinB, sp.donB, sp.sledB, sp.pinB]) c?.setEnabled(!aan); sp.boenB?.setEnabled(false); sp.deur2Bots?.setEnabled(!aan); sp.deur2Open?.setEnabled(aan); if (sp.bovendeur) sp.bovendeur.visible = aan && this.dichtT > 0; }
  klaar() {}
  onthou() {}
  hoofden() { return []; }
  knal() {}
  natuur() {}
  uit() { const { sp } = this, kr = sp.kr, L = kr?.los?.[7]; if (this.fase === 'uit') return; this.fase = 'uit'; if (L && this.lamp) { L.color.copy(this.lamp.k); L.distance = this.lamp.d; if (sp.l7) L.position.copy(sp.l7); } this.dichtT = -1; this.bots(false); kr?.deur2(0); sp.klingLos = false; sp.omlaag = false; }

  // ---------------- elk beeld ----------------
  stap(dt) { if (this.fase === 'uit') return; this.t += dt; if (this.fase === 'door' && (this.sp.p.x > UIT || this.t > 2.4)) this.fase = 'los'; this.lampStap(); this.deurStap(dt); this.camStap(dt); }
  // de lamp boven de trap, net als in kroegboven.js: loop je er vlak onderdoor, dan brandt hij zachter
  lampStap() { const { kr, p } = this.sp, L = kr.los?.[7]; if (!L) return; L.position.set(kr.trapLicht.x, kr.trapLicht.y + .05, kr.trapLicht.z); L.distance = 10; const d = (p.x - L.position.x) ** 2 + (p.y + 1.3 - L.position.y) ** 2 + (p.z - L.position.z) ** 2; L.intensity *= Math.min(1.7, .42 + .27 * d); }
  // de deur boven valt achter je dicht: je hoort hem, en draai je je om, dan is hij dicht
  deurStap(dt) { const { sp, S } = this, D = sp.bovendeur; if (this.dichtT >= 9 || !D) return; if (this.dichtT < 0) { if (this.fase === 'door' && this.t < .85) return; this.dichtT = 0; kl(S, 'U31', .55, { toon: .86, pos: sp.wer(v3(EIND, HOOG + 1.2, O.z)), ver: 6 }, () => S.geluid.tok?.(.5)); } const t = this.dichtT += dt; D.visible = true; D.rotation.y = -.20 * (1 - glad(0, .42, t)); if (t > .45) this.dichtT = 9; }
  // laat je de camera met rust, dan kijkt die op de trap langs de treden naar beneden. Ben je weer naar boven gelopen en sta je daar stil voor de deur, dan komt hij achter je staan, zodat je ziet dat die dicht is
  camStap(dt) {
    const { S, sp } = this, c = S.cam, p = sp.p, f = S.held.kijk, q = this.vorig ??= { x: p.x, z: p.z, t: 0 }; q.t = Math.hypot(p.x - q.x, p.z - q.z) < .4 * dt ? q.t + dt : 0; q.x = p.x; q.z = p.z; if (sp.f || !(c.stil > .8) || !OP_TRAP(p.x)) return;
    const af = f.x > .3, op = !af && f.x < -.3 && p.x < TOP + .3 && q.t > .35; if (!af && !op) return; const y = af ? -PI / 2 : PI / 2, d = Math.atan2(Math.sin(y - c.yaw), Math.cos(y - c.yaw)), k = glad(.8, 1.6, c.stil); c.yaw += d * (1 - Math.exp(-2.4 * dt)) * k; c.pitch += ((af ? .24 : .10) - c.pitch) * (1 - Math.exp(-1.6 * dt)) * k;
  }
  // als je zelf loopt
  vrij(dt, p) {
    const { sp, S } = this; if (this.fase !== 'los') return; if (p.x > -12.6) this.laag = true; const stil = !S.praten.bezig && !S.praat.nu;
    if (!this.gezegd && p.x > TREDE6 - 1.9 && p.x < TREDE6 + 1.2 && stil) { this.gezegd = true; this.zeg('trede'); }
    if (this.laag && p.x < TOP + .3) { this.bied('kroegklas', 'Open door', EIND + .2, HOOG + 1.2, O.z, 1.5, () => this.dicht()); if (p.x < EIND + .75 && stil && this.t - this.zeiDicht > 14) this.dicht(true); }
    this.bied('kroegweg', 'Go outside', 0, 1.3, 6.0, 1.7, () => this.naarBuiten());
  }
  bied(id, tekst, x, y, z, r, doe) { const { sp, S } = this; S.doen.bied({ id, tekst, p: sp.wer(v3(x, y, z), (sp.bp ??= {})[id] ??= v3()), r, praat: true, doe }); }
  zeg(n) { return this.sp.zeg(...ZEGT[n], { voor: 3 }); }
  // terug naar de klas kan niet meer: hij rammelt aan de deur
  dicht(zacht) { const { S } = this; if (!zacht) kl(S, 'J17', .30, { van: .9, wissel: .04 }, () => { S.geluid.tok?.(.6); }); if (this.t - this.zeiDicht < 5) return; this.zeiDicht = this.t; this.zeg('dicht'); }
  // de voordeur: nu pas ben je buiten, en begint de missie
  naarBuiten() { const { S } = this; if (this.fase === 'weg') return; this.fase = 'weg'; S.praat.wis?.(); /* door de plastic flappen, en dan de deur zelf */ kl(S, 'J09', .32, { wissel: .03 }); kl(S, 'J16', .36, { na: .15, wissel: .04 }, () => { S.geluid.tok?.(.6); S.geluid.blik?.(.2); }); S.plekken.naar('missie'); }

  // ---------------- jij ----------------
  // eerst loop je vanzelf de deur uit, en bij de voordeur loop je door terwijl het zwart wordt. Daartussen loop je zelf (op een trap houdt fysica.js hem al in: 4,3 m per tel, en altijd met een voet op een tree)
  wat(w) {
    const { sp } = this, p = sp.p; if (this.fase === 'door') return { x: PAS, z: 0, wacht: true, blokY: PI / 2, blik: PI / 2 }; if (this.fase === 'weg') { const dx = -p.x, dz = 6.4 - p.z, l = Math.hypot(dx, dz) || 1, k = Math.min(PAS, l * .3) / l; return { x: dx * k, z: dz * k, wacht: true, blokY: 0 }; }
    return w;
  }
  // je vraagt Kling om raad: hij wijst de voordeur aan, of eerst de trap af
  raad() { const { sp, S } = this; if (S.praten.bezig || this.fase !== 'los') return; const trap = OP_TRAP(sp.p.x); this.zeg(trap ? 'trap' : 'bar'); sp.wijs(trap ? v3(-8.1, 1.3, 5.5) : v3(0, 1.5, 6.3), 4, .7, 'op'); }
  // een lege zaal: alleen het aquarium
  sfeer() { const { sp, S } = this, B = KROEG.bak, A = sp.visP ??= sp.wer(v3((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, B.z)); lu(S, 'J02', .20, { pos: A, ver: 4 }); }
}
