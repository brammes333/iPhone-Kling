// Het gevecht met de octopus-baas in zijn eigen zaal in het neergestorte ruimteschip (zaal.js = hoe het eruitziet, zaallicht.js = het licht en de stemmingen). Zijn kring ligt precies om het midden (robotwaarden.js, CIRKELS 'octopus'), dus zodra je hier bent is hij wakker.
// Je komt er in het verhaal door de deur in het wrak (schipdeur.js), of los uit Scenes > Fights. Ga je dood, dan begint het hele gevecht opnieuw. Win je, dan zie je je tijd. In het verhaal houdt het hier voor nu op.
// Voor het gevecht zelf (octopus*.js): S.hier.sfeer(n, snel), S.hier.alarmOp(x, z), S.hier.wandPlek(x, z), S.hier.losPanelen en S.hier.paneelWeg(i, weg), in maten van de wereld. De filmpjes ervoor en erna staan in zaalfilm.js (this.regie): begin(klaar) en einde(klaar) geven true als er een loopt, en roepen klaar() aan als het voorbij is.
import * as T from 'three';
import { PlekSpel } from './plekspel.js';
import { v3 } from './rioolbak.js';
import { nieuw } from './knip.js';
import { Zaal, ZAAL } from './zaal.js';
import { ACHTER, LAAG, PANEEL, PBREED, TAFEL, rand } from './zaalbrug.js';
import { LOS } from './zaalpuin.js';
import { BUIS } from './robotwaarden.js';
import { uitslag } from './woest.js';
import { ZaalFilm } from './zaalfilm.js';
const PI = Math.PI, HOOG = 14;

export class ZaalSpel extends PlekSpel {
  constructor(S, id) { super(S, id, { off: v3(2050, 0, -500), ver: 190 }); this.robots = true; /* hier is een eigen cirkel: die van de octopus */ this.binnen = true; this.stofKleur = new T.Color('#59645f'); this.fase = 'uit'; this.klokT = 0; this.keerDood = 0; this.regie = new ZaalFilm(this); this.sf = 0; /* de losse vloerplaten (2,1 bij 1,45 m; yaw 0 = de lange kant van links naar rechts): die trekt hij eruit en gooit hij */ this.losPanelen = LOS.map(q => ({ x: q.x + this.OFF.x, z: q.z + this.OFF.z, yaw: q.yaw })); }
  // de achtergrond zet alles hier ook klaar voor een beeld zonder gloed (achtergrond.js), voor de glasaanval
  get ookScherm() { return true; }
  // vlak bij de deur, met je gezicht naar hem toe
  get start() { return { x: 0, y: .02, z: 18, yaw: PI }; }
  lokBaas() { const q = this.baas?.rb.translation(); return q && { x: q.x - this.OFF.x, z: q.z - this.OFF.z }; }
  get baas() { return this.S.robots.cirkels.find(c => c.id === 'octopus')?.robots[0]; }
  *maak(g) { /* de baas hoort hier: zijn model wordt nu al gehaald, en dan staat hij met al zijn aanvallen klaar voor deze lampen voor je er komt (achtergrond.js vindt ze via baasSpul) */ const b = this.S.rob?.octo; this.halen = b?.haal?.().then(() => { if (b.model) this.baasSpul = [b.M?.w, ...b.regen.dingen, b.spits, b.bol, b.landM, b.schildM, b.zweepS?.[0]?.m, b.buit?.m3, ...b.kracht.dingen, ...b.wind.dingen, ...b.glas.dingen, ...(b.buizen?.dingen || []), ...b.woede.dingen, ...(b.arm?.dingen || []), ...this.regie.spul_().dingen].filter(Boolean); this.buisZicht(this.S.hier === this); }).catch(() => {}); this.zaal = yield* nieuw(Zaal, g); yield; this.botsen(); }
  // een platte vloer, vier wanden, de brug met de tafel, de bogen, de buizen, zijn spullen langs de muren en een onzichtbaar deksel. De haak pakt hier nergens: er hangt niets waar je aan kunt slingeren. Door de buizen, de bogen, de panelen en de tafel kijkt de camera heen
  botsen() {
    const o = { glad: true }, los = { glad: true, doorkijk: true }, { bx, bz } = ZAAL; this.doos(0, -.55, -6.5, [2 * bx + 4, 1.1, 2 * bz + 17], 0, { glad: true, wrijving: .9 }); this.doos(0, HOOG + 1.2, 0, [2 * bx, .4, 2 * bz], 0, los);
    for (const k of [-1, 1]) { this.doos(k * (bx + .6), 12, 0, [1.2, 26, 2 * bz + 4], 0, o); if (k > 0) this.doos(0, 12, bz + .6, [2 * bx + 4, 26, 1.2], 0, o); else for (const s of [-1, 1]) { const b = ZAAL.kop[0]; this.doos(s * (b + bx + 2) / 2, 12, -bz - .6, [bx + 2 - b, 26, 1.2], 0, o); this.doos(s * (b + .6), 12, (ACHTER - bz) / 2, [1.2, 26, -ACHTER - bz], 0, o); if (s > 0) this.doos(0, 12, ACHTER - .6, [2 * b + 3, 26, 1.2], 0, o); } for (const z of ZAAL.boog) this.doos(k * (bx - .1), HOOG / 2, z, [2, HOOG, 1.5], 0, los); }
    for (const [x, z] of BUIS.plek) { this.paal(x, HOOG / 2, z, .8, HOOG, los); const d = bx - Math.abs(x); this.doos(x + Math.sign(x) * d / 2, HOOG / 2, z, [d, HOOG, 1.6], 0, los); } for (const p of this.zaal.panelen) this.doos(p.x, HOOG / 2, p.z, [2.5, HOOG, 1.25], p.yaw, los);
    for (const p of this.zaal.spullen) this.paal(p.x, HOOG / 2, p.z, p.r, HOOG, los);
    /* de brug: drie lagen waar je op kunt lopen (alleen in een filmpje, zie brugOpen), met de tafel en de losse panelen erop */ const R = LAAG.map((_, i) => rand(i)), p = [], ix = [], punt = (x, y, z) => p.push(x, y, z) / 3 - 1, vier = (A, B, C, E) => { const q = [A, B, C, E].map(u => punt(...u)); ix.push(q[0], q[1], q[2], q[0], q[2], q[3]); }; for (const [i, { y }] of LAAG.entries()) for (let j = 0; j < R[i].length - 1; j++) { const [x0, z0] = R[i][j], [x1, z1] = R[i][j + 1], y0 = i ? LAAG[i - 1].y : 0, [u, v] = i < 2 ? [R[i + 1][j], R[i + 1][j + 1]] : [[0, TAFEL.z], [0, TAFEL.z]]; vier([x0, y0, z0], [x1, y0, z1], [x1, y, z1], [x0, y, z0]); vier([x0, y, z0], [x1, y, z1], [v[0], y, v[1]], [u[0], y, u[1]]); } { /* het achterste stuk van de bovenste laag, tussen de tafel en het beeld */ const A = R[2].at(-1), B = R[2][0], y = LAAG[2].y, M = [0, y, TAFEL.z]; vier([A[0], y, A[1]], [B[0], y, B[1]], M, M); } this.net(p, ix, { glad: true }); for (const [i, { b: d, y }] of LAAG.entries()) this.doos(0, y - .345, TAFEL.z + d + .22, [5.6 - .6 * i, .2, .62], 0, { glad: true });
    const { z: tz, r: [r0, r1], open, los: stuk, soort } = TAFEL, n = soort.length, dh = (2 * PI - 2 * open) / n, blok = (h, breed, uit, ver) => { const r = (r0 + r1 + uit) / 2 + ver; this.doos(Math.sin(h) * r, HOOG / 2, tz + Math.cos(h) * r, [2 * r1 * Math.tan(breed / 2), HOOG, r1 - r0 + uit], h, los); }; for (let i = 0; i < n; i++) blok(open + (i + .5) * dh, dh, i === stuk ? 1.2 : 0, 0); for (const [h] of PANEEL) blok(h, PBREED, 0, 5.6);
    /* tijdens het gevecht kom je de brug niet op: een onzichtbare wand achter de kapotte leuning en het puin, van muur tot muur */ const L = rand(0, .12).filter(q => q[1] > -bz - .2), W = [[-ZAAL.kop[0] - .3, -bz - .1], ...L, [ZAAL.kop[0] + .3, -bz - .1]]; this.brugMuur = []; for (let i = 0; i < W.length - 1; i++) { const [x0, z0] = W[i], [x1, z1] = W[i + 1], l = Math.hypot(x1 - x0, z1 - z0), h = Math.atan2(-(z1 - z0), x1 - x0); this.brugMuur.push(this.doos((x0 + x1) / 2 - Math.sin(h) * .3, HOOG / 2, (z0 + z1) / 2 - Math.cos(h) * .3, [l + .15, HOOG, .6], h, los)); }
  }
  // mag je de brug op? Alleen voor een filmpje: aan het begin van het gevecht gaat hij vanzelf weer dicht
  brugOpen(ja = true) { for (const c of this.brugMuur) c.setEnabled(!ja); }

  // ---------------- begin en opnieuw ----------------
  // de testbuizen hangen los in de wereld en worden altijd getekend, ook als de camera een andere kant op kijkt: ben je ergens anders, dan gaan ze uit. De scherven regelen dat zelf (octopusbuizen.js)
  buisZicht(aan) { const b = this.S.rob?.octo?.buizen; for (const m of [b?.vast, b?.water, b?.glas, b?.rand, b?.plas, ...(b?.dieren || [])]) if (m) m.visible = aan; }
  erin(van) { this.S.muziek?.opnieuw?.(); this.fase = 'uit'; this.klokT = 0; this.keerDood = 0; this.eindT = 0; this.S.rob?.octo?.haal?.(); this.buisZicht(true); this.opzet(); const los = () => this.vecht(); if (van === 'film' || !this.regie.begin(los)) los(); }
  eruit() { this.buisZicht(false); this.regie.uit(); this.fase = 'uit'; this.S.baas.wis(); }
  // alles weer zoals het was: hij heel en in het midden, zijn buizen heel, het licht rustig
  opzet() { const { S } = this, R = S.robots, C = this.baas?.robot.C; if (C) { if (!C.aan) R.zet(true); else R.cirkelTerug(C); } const b = S.rob?.octo?.buizen; if (b?.m) b.heel(); this.zaal.platen.heelAl(); this.zaal.licht.film = null; this.brugOpen(false); this.sfeer(0, true); this.klaarT = 0; }
  vecht() { this.fase = 'vecht'; this.camNa = 3; }
  opnieuw(held) { this.S.muziek?.opnieuw?.(); held.vrijT = 1.6; this.keerDood++; this.opzet(); this.vecht(); }
  terugPlek() { const s = this.start, w = this.wer(s); return { x: w.x, y: w.y, z: w.z, yaw: s.yaw }; }
  veiligStap() {} /* je komt altijd terug bij de deur */
  get netMag() { const h = this.S.held; return this.fase === 'vecht' && !h.gepakt && !h.flauw; }

  // ---------------- voor het gevecht zelf, in maten van de wereld ----------------
  // 0 = rustig en trots, 1 = al wat kapotter, 2 = na de glasaanval: donker met rood alarm en vonken, 3 = het slot. Gaat vanzelf vloeiend, snel = meteen
  sfeer(n, snel = false) { this.sf = n; this.zaal.sfeer(n, snel); }
  // hoe sterk de rode bundel nu op deze plek ligt, 0..1
  alarmOp(x, z, y) { return this.zaal.alarmOp(x - this.OFF.x, z - this.OFF.z, y); }
  // een losse vloerplaat eruit (dan zie je een donker gat), of weer terug. i = welke van losPanelen. Aan het begin van het gevecht ligt alles weer op zijn plek
  paneelWeg(i, weg = true) { this.zaal.platen.zet(i, weg); }
  // het punt op de wand het dichtst bij (x, z), met de kant waar de wand heen kijkt (nx, nz: de zaal in). Standaard een leeg stuk wand, dus niet midden in een buis, een paneel of een boog. vrij = false: echt het dichtste punt
  wandPlek(x, z, vrij = true) { const q = this.zaal.wandPlek(x - this.OFF.x, z - this.OFF.z, vrij); return { x: q.x + this.OFF.x, y: this.OFF.y, z: q.z + this.OFF.z, nx: q.nx, nz: q.nz }; }

  // ---------------- elk beeld ----------------
  wereld(e) { const o = this.baas; if (!o || e.o !== o) return; if (e.t === 'robot' && e.deel === 'kill' && this.fase === 'vecht') { this.fase = 'eind'; this.eindT = 0; /* muziek en alarm vallen in een keer weg */ this.zaal.licht.film = { alarm: 0 }; } }
  // in een filmpje kijkt de camera zoals de regie het wil
  camera(t, P, L) { return this.regie.camera(t, P, L); }
  beeld(dt) {
    const { S } = this, h = S.held; this.zaal.stap(dt, this.p, S.rob?.octo?.buizen?.L, this.lokBaas()); { /* als de stroom uitvalt gaat ook het water in de testbuizen uit */ const b = S.rob?.octo?.buizen; for (const n of ['water', 'plas']) { const m = b?.[n]?.material; if (m) m.emissiveIntensity = (m.userData.vol ??= m.emissiveIntensity) * this.zaal.licht.water; } } this.regie.stap(dt); this.regie.nazien(); if (this.fase === 'vecht' && !h.flauw) this.klokT += dt;
    /* hij is verslagen maar leeft nog: als je slag klaar is komt het filmpje, en daarna je tijd */ if (this.fase === 'eind' && !h.flauw) { this.eindT += dt; if (this.eindT > .24) { const klaar = () => { const u = uitslag('zaal', 'The Alien beaten', this.klokT); if (S.plekken.reeks) S.plekken.einde({ kop: 'To be continued', tekst: `The Alien beaten<br>${u.tekst}` }); else S.plekken.menu(u); }; this.fase = 'klaar'; if (!this.regie.einde(klaar)) klaar(); } }
  }
  erna() { const { S } = this; if (this.camNa > 0) { this.camNa--; const q = S.held.kijk; S.cam.yaw = Math.atan2(q.x, q.z) + PI; S.cam.pitch = .10; } this.regie.erna(); }
}
