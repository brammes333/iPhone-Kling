// De sluishal tussen kamer 1 en 2, alleen de regels: het gat met de haakring, de schacht in de dam, het hek met de schakelaar, en de dingen om mee te gooien. Maten staan in rioolkaart.js (HAL), het beeld in rioolhal.js.
import { CFG, V } from './fysica.js';
import { BUIS, GAT, HAL as H, inHal, langsHal } from './rioolkaart.js';
import { Schakelaar } from './schakelaar.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), VOL = ['gang', 'gat', 'dam', 'kast'];
export class Hal {
  constructor(riool) {
    this.r = riool; this.w = riool.w; this.open = false; this.k = 1; this.raakT = 9; this.leegT = 0; this.bouw(); const { w } = this;
    this.spul = H.spul.map(([l, zij], i) => { const v = i % 2 ? ['Tonnetje', 'cil', [.15, .4], .59] : ['Kratje', 'doos', [.4, .4, .4], .21], p = inHal(l, H.dam.y + (i % 2 ? .2 : .2) + .01, zij), o = w.maak({ k: v[0], vorm: v[1], s: v[2], stof: 'hout', vul: v[3], p: [p.x, p.y, p.z], r: [0, 40 * i, 0] }); o.riool = o.gooiding = true; o.wegT = 0; w.los.push(o); return o; });
    this.schakel = new Schakelaar(w, { p: this.knop, n: { x: -Math.sin(H.yaw), y: 0, z: -Math.cos(H.yaw) }, r: H.knop.r, dingen: this.spul });
  }
  bouw() {
    const r = this.r, q = { x: 0, y: Math.sin(H.yaw / 2), z: 0, w: Math.cos(H.yaw / 2) }, D = H.dam, b = H.half, doos = (l0, l1, y0, y1, z0, z1) => r.doos(inHal((l0 + l1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), z1 - z0, y1 - y0, l1 - l0, q), diep = -GAT.diep - .5;
    doos(-.7, H.gat[0], diep, 0, -b, b); doos(H.gat[0], H.gat[1], diep, -GAT.diep, -b, b); doos(H.gat[1], D.van, diep, 0, -b, b); /* de lage vloer, en het gat */
    doos(D.van, D.sleuf, 0, D.y, D.half, b); doos(D.van, D.sleuf, 0, D.y, -b, -D.half); doos(D.van, D.sleuf, diep, 0, -b, b); doos(D.sleuf, D.tot, 0, D.y, -b, b); doos(D.tot, H.l + .7, diep, 0, -b, b); /* de dam met de schacht, en de vloer erachter */
    for (const s of [1, -1]) doos(-1, H.l + 1, diep, H.hoog + 1, s > 0 ? b : -b - 1, s > 0 ? b + 1 : -b); doos(-1, H.l + 1, H.hoog, H.hoog + 1, -b, b); /* wanden en plafond */
    const o = 4.75, top = BUIS.cy + BUIS.R - .05; for (const [l0, l1] of [[-.8, 0], [H.l, H.l + .8]]) { doos(l0, l1, top, H.hoog, -b, b); for (const s of [1, -1]) doos(l0, l1, 0, top, s > 0 ? o : -b, s > 0 ? b : -o); } /* de wanden met de mond van de buis erin */
    const P = H.poort, p0 = P.l - .4, p1 = P.l + .4; doos(p0, p1, D.y + P.hoog, H.hoog, -b, b); for (const s of [1, -1]) doos(p0, p1, D.y, D.y + P.hoog, s > 0 ? P.half : -b, s > 0 ? b : -P.half); this.hek = doos(P.l - .15, P.l + .15, D.y, D.y + P.hoog, -P.half, P.half);
    { const K = H.kast, p = inHal(K.l, 0, K.zij); r.ton(p, .13, D.y, D.y + 1.06); r.ton(p, .34, D.y, D.y + .16); } /* de paal van het kastje */
    this.knop = inHal(H.knop.l, H.knop.y, H.knop.zij);
  }
  // opnieuw beginnen. n = tot waar was hij al (0 = nergens)
  zet() { this.open = false; this.k = 1; this.raakT = 9; this.hek.setEnabled(true); this.schakel.zet(); this.leegT = 0; for (const o of this.spul) { this.w.zetTerug(o); o.nieuw = true; o.wegT = 0; } }
  // hij was al voorbij het hek
  alOpen() { this.open = true; this.k = 0; this.raakT = 9; this.hek.setEnabled(false); }
  zeg(deel, meer) { this.r.zeg(deel, meer); }
  binnen(p) { const { l, zij } = langsHal(p); return l > -1 && l < H.l + 1 && Math.abs(zij) < H.half + 1; }
  // de wand van het water waar hij uit kan klimmen: de kant die het dichtst bij is
  water() { return this.meer ??= { y: GAT.water, soort: 'gat', rand: (x, z) => { const q = langsHal({ x, z }), zij = klem(q.zij, -H.half + .7, H.half - .7), voor = q.l - H.gat[0] < H.gat[1] - q.l, l = voor ? H.gat[0] : H.gat[1], P = inHal(l, 0, zij), k = voor ? 1 : -1; return { ...P, n: { x: Math.sin(H.yaw) * k, z: Math.cos(H.yaw) * k }, af: Math.hypot(P.x - x, P.z - z), P: null }; } }; }
  waterBij(p) { const { l, zij } = langsHal(p); return l > H.gat[0] - .6 && l < H.gat[1] + .6 && Math.abs(zij) < H.half + .5 && p.y < 4 ? this.water() : null; }
  stap(held, dt) {
    this.k = klem(this.k + (this.open ? -dt : dt) / .7, 0, 1); this.raakT += dt; const p = held.pos(), { l } = langsHal(p), hier = this.r.fase === 'gang' && this.binnen(p) && !held.flauw;
    if (hier && held.opGrond) { let n = 0; H.punten.forEach(([a, y], i) => { if (l > a - .4 && p.y - CFG.zweefhoogte > y - .3) n = i + 1; }); if (n > VOL.indexOf(this.r.punt)) this.r.naarFase('gang', VOL[n], held); }
    for (const o of this.spul) { /* een ding dat van de dam gevallen is of ergens blijft hangen, ligt even later weer klaar */ if (o.stuk > 0 || held.haak?.lijf?.handle === o.rb.handle) { o.wegT = 0; continue; } const q = o.rb.translation(), m = langsHal(q), weg = q.y < H.dam.y - .5 || m.l > H.poort.l + .4 || m.l < H.dam.sleuf || Math.abs(m.zij) > H.half; o.wegT = weg ? o.wegT + dt : 0; if (o.wegT > 1.5) { o.wegT = 0; this.w.legTerug(o); } }
    if (this.open) return; const u = this.schakel.stap(held, dt); if (u === 'raak') { this.knopRaak(); return; } if (u) this.zeg('mis', { waarom: u, pos: { ...this.knop } }); this.klaarStap(held, dt);
  }
  // er ligt altijd iets klaar om mee te gooien: is alles op of ver weggerold, dan komt er een terug op zijn plek
  klaarStap(held, dt) {
    const vast = held.haak?.lijf?.handle, thuis = o => { const q = o.rb.translation(); return Math.hypot(q.x - o.p[0], q.y - o.p[1], q.z - o.p[2]); }, klaar = this.spul.some(o => !(o.stuk > 0) && (o.rb.handle === vast || thuis(o) < 1.6)); this.leegT = klaar ? 0 : this.leegT + dt; if (this.leegT < 1) return;
    this.leegT = 0; const p = held.pos(), o = this.spul.reduce((a, b) => (b.stuk > 0 ? 99 : V.len(V.sub(b.rb.translation(), p))) > (a.stuk > 0 ? 99 : V.len(V.sub(a.rb.translation(), p))) ? b : a); this.w.zetTerug(o); o.nieuw = true; o.wegT = 0;
  }
  knopRaak() { this.open = true; this.raakT = 0; this.hek.setEnabled(false); const p = inHal(H.poort.l, H.dam.y, 0); this.zeg('knop', { pos: { ...this.knop } }); this.zeg('hekOpen', { id: 'schuif', pos: p }); }
}
