// Het filmpje aan het eind van de eerste buis: hij springt uit de buis, het water barst achter hem naar buiten, en hij landt bij de ratten. Regels en getallen, dus zonder three.js.
// Het is zijn echte lijf met vaste invoer (wat): rennen, springen, vallen en de gewone rol van een hoge val. sprong.js doet de camera, het geluid en Kling, waterval.js het water.
import { BUIZEN, ONDIEP, PUNTEN } from './rioolkaart.js';
import { glad } from './ontsnapping.js';
const A = BUIZEN[0], mix = (a, b, u) => a + (b - a) * u;
export const SPRONG = {
  van: 150.6, golf: 146.8,        // zoveel meter in de buis begint het filmpje, en als hij op de golf ligt
  gooi: [6.2, 4.9],               // zo hard gooit het water hem dan omhoog en naar voren
  ren: .56, snel: 5.6, lucht: 4.9, // zolang kijk je naar de donkere opening, daarna komt hij aanrennen, met deze vaart, en zo hard gaat hij door de lucht
  rand: 153.0, stap: .72,         // hier zet hij af, en zo ver staat de stick naar voren
  water: .36,                     // een tel later barst het water naar buiten
  traag: [.34, .46, .60, .72], tempo: .13, // tellen na de sprong: hier wordt het langzaam, en hier weer gewoon
  eind: 150.3,                    // hier komt hij na de rol tot stilstand (z)
  na: 1.30, hooguit: 6            // zoveel tellen na het landen speel je weer
};
// het water: straal uit de buis. v = hoe hard het naar buiten komt (dus hoe ver van de wand het neerkomt), bij het barsten en daarna
export const WATERVAL = { mond: A.p.z + A.l - .45, y: A.y + .62, voet: ONDIEP, v: [4.9, 2.7], barst: 1.35, zakt: 1.7, binnen: .8 };
// hoe ver van de wand het water is op hoogte y
export const straalZ = (y, v) => WATERVAL.mond + v * Math.sqrt(Math.max(0, WATERVAL.y - y) / 10);

export const SprongRegels = {
  // tijdens het filmpje en tot het rooster eraf vliegt is er nog geen rat (zwerm.js)
  dut() { return this.film?.soort === 'sprong' || this.fase === 'muis' && this.zwerm.t < 0; },
  sprongKan(held, l) { return this.filmMag && !this.film && this.fase === 'ren' && l > (held.sleur ? SPRONG.golf : SPRONG.van) && l < A.l + 1 && !held.zwem && (held.opGrond || !!held.sleur || l > SPRONG.rand); },
  sprongIn(held) {
    const p = { x: A.p.x, y: A.y, z: A.p.z + SPRONG.van, yaw: 0 }, f = { t: 0, soort: 'sprong', T: SPRONG.hooguit, geenHeld: true, los: false, tj: null, tl: null, klaar: (h, over) => this.sprongUit(h, over) }; if (held.sleur) Object.assign(f, { opGolf: true, geenHeld: false, los: true }), held.sleur.midden = true; /* op de golf glijdt hij gewoon door, het filmpje in */ else this.zetHeld(held, p, held.leven);
    /* wat hij doet in plaats van jouw knoppen */
    f.wat = () => { const q = held.pos(), l = q.z - A.p.z; if (!f.los || held.sleur) return { x: 0, z: 0 }; if (f.tj === null) { const af = l >= SPRONG.rand; if (af) f.tj = f.t; return { x: 0, z: SPRONG.stap, spring: af, spring1: af }; } if (f.tl === null) return { x: 0, z: SPRONG.stap, spring: f.t - f.tj < .3 }; return { x: 0, z: q.z < SPRONG.eind - .8 ? .55 : 0 }; };
    this.film = f; this.zeg('film', { aan: true, soort: 'sprong' });
  },
  sprongStap(f, held) {
    if (held.sleur) { const l = held.pos().z - A.p.z, g = this.golf; if (g) { g.st = 'sleur'; g.v = held.sleur.v; g.langs = Math.min(A.l + .2, Math.max(g.langs, l + .6)); } if (l < SPRONG.rand) return; f.tj = f.t; held.lanceer(...SPRONG.gooi); }
    if (!f.los && f.t >= SPRONG.ren) { f.los = true; f.geenHeld = false; held.lijf.setLinvel({ x: 0, y: 0, z: SPRONG.snel }, true); } if (f.los && f.tl === null) { const v = held.snel(); held.lijf.setLinvel({ x: (A.p.x - held.pos().x) * 5, y: v.y, z: f.tj === null ? SPRONG.snel : SPRONG.lucht }, true); } else if (f.tl !== null) { const v = held.snel(), p = held.pos(); held.lijf.setLinvel({ x: v.x, y: v.y, z: Math.min(v.z, Math.max(0, SPRONG.eind - p.z) * 3.4) }, true); } /* na de rol komt hij rustig tot stilstand */
    if (f.tj !== null && f.tl === null && f.t > f.tj + .5 && held.opGrond) { f.tl = f.t; f.T = f.t + SPRONG.na; this.zeg('sprongLand', { pos: { ...held.pos() } }); }
    const g = this.golf ??= { langs: 0, v: 0, rust: 0, st: 'komt', los: true, af: 9 }, t = f.t - (f.tj ?? 1.05), water = f.opGolf ? 0 : SPRONG.water; g.st = 'komt'; g.v = 0; g.langs = f.opGolf ? A.l + .2 : mix(139.5, A.l + .2, glad(-1.0, SPRONG.water, t) ** 1.4); /* de golf komt eraan, en is precies bij de mond als het water naar buiten barst */
    f.barst = f.tj === null ? null : t - water; /* van de golf af komt het water tegelijk met hem naar buiten */
  },
  sprongUit(held, over) {
    this.golf = null; if (!held) return; if (this.fase === 'ren') this.bijDeRatten(held, over); if (over) this.zetHeld(held, this.terugPlek(), held.leven);
  },
  // hij is in de eerste kamer: het water sluit de buis af, en hier begint hij voortaan opnieuw
  bijDeRatten(held, kort) { this.zwerm.begin(kort); this.hek('achter1', true); this.naarFase('muis', 'muis', held); this.veilig = this.terugPlek(); this.zeg('kamer', { id: 'muis' }); }
};
