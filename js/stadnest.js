// De monsters in de stad: kleine groepjes ratten en vleermuizen op de NESTEN uit stadkaart.js. Hun cirkels staan in robotwaarden.js (plek: 'stad'), wat ze doen in muis.js en vleermuis.js.
// Hier staat wat er uit ze valt (geldbeeld.js) en wat Kling erover zegt. Versla je een nest, dan blijft het een tijd leeg. Pas als je ver weg bent komen ze terug, dus je kunt er steeds weer wat verdienen.
import { NESTEN, hoog } from './stadkaart.js';
import { OFF } from './stadspel.js';
import { CIRKELS } from './robotwaarden.js';
import { leeft } from './leven.js';
import { GeldBeeld } from './geldbeeld.js';

// wat er uit een monster valt: zoveel bouten, en zo vaak een stuk schroot erbij
export const VALT = { muis: { bout: [2, 3], schroot: .28 }, vleermuis: { bout: [3, 5], schroot: .75 } };
const LEEG = ['Nest empty. I would call you brave, but they were rats.', 'All gone. They will be back. Rats always come back, so bring a bag.', 'Clean. Somebody should pay you for this. Oh wait, they just did.'], LEEGV = ['Two bats, zero bats. Nice.', 'The sky is safe again. Well, that bit of it.'];

export class StadNest {
  constructor(stad) {
    this.stad = stad; const S = this.S = stad.S; stad.robots = true; S.geldbeeld ??= new GeldBeeld(S); this.C = S.robots.cirkels.filter(c => c.plek === 'stad'); for (const C of this.C) C.grond = (x, z) => Math.max(C.y - 2, hoog(x - OFF.x, z - OFF.z)); /* vlak na het bouwen kent de natuurkunde de grond nog niet: dan geldt de kaart */ this.leeg = {}; this.n = 0; this.nv = 0; this.had = {}; this.W = [];
    for (const n of NESTEN) { const c = CIRKELS.find(c => c.plek === 'stad' && c.nest === n.id); if (!c || Math.hypot(c.x - n.x - OFF.x, c.z - n.z - OFF.z) > 3.5 || Math.abs(c.y - n.y - OFF.y) > .3) console.warn('nest ' + n.id + ' klopt niet met robotwaarden.js'); }
  }
  // een zin die mag wachten tot Kling uitgesproken is. Duurt dat te lang, dan is hij niet leuk meer en vervalt hij
  straks(t, soort, id, max = 5) { if (id && (this.stad.gezien.has(id) || this.W.some(w => w.id === id))) return; this.W.push({ t, soort, id, max }); }
  begin() { this.W = []; this.S.geldbeeld.wis(); this.leeg = {}; for (const k in this.S.geld.b) this.had[k] = this.S.geld.b[k]; }
  uit() { this.S.geldbeeld.wis(); }
  leven(C) { let n = 0; for (const o of C.robots) if (leeft(o)) n++; return n; }

  wereld(e) {
    const { stad } = this; if (e.t === 'cirkel' && e.C.plek === 'stad' && e.binnen) {
      const vlieg = e.C.soort === 'vleermuis'; if (this.leven(e.C)) stad.zeg(vlieg ? 'Do not look up. Fine, look up. Bats.' : 'Rats. Metal ones. Of course they have teeth.', 'schrik', { een: vlieg ? 'nestv' : 'nest', voor: 2 }); else if (this.leeg[e.C.id]) this.straks('Nobody home. Give them a minute, they are rebuilding.', 'grap', 'nestleeg');
    } else if (e.t === 'kapot' && e.o?.robot?.C.plek === 'stad') {
      const C = e.o.robot.C, W = VALT[C.soort] || VALT.muis, [a, b] = W.bout; this.S.geldbeeld.strooi(e.p, { bout: a + Math.floor(Math.random() * (b - a + 1)), schroot: Math.random() < W.schroot ? 1 : 0 }, { richt: e.richt, hard: C.soort === 'vleermuis' ? 1.1 : .85 });
      if (!C.robots.some(o => o !== e.o && leeft(o))) { this.leeg[C.id] = true; const v = C.soort === 'vleermuis', L = v ? LEEGV : LEEG; this.straks(L[(v ? this.nv++ : this.n++) % L.length], 'grap', null, 7); }
    }
  }
  stap(dt, p) {
    const { S, stad } = this, W = this.W; if (W.length) { for (const w of W) w.max -= dt; if (W[0].max <= 0) W.shift(); else if (!S.praat.nu && !S.praten.bezig && !S.riool.film) { const w = W.shift(); stad.zeg(w.t, w.soort, { een: w.id }); } }
    const b = S.geld.b; if (b.bout > this.had.bout) this.straks('A bolt! That is money. Pick up everything that shines.', 'blij', 'bout', 5); else if (b.schroot > this.had.schroot) this.straks('Scrap! Somebody in this city will pay for that.', 'blij', 'schroot', 5); this.had.bout = b.bout; this.had.schroot = b.schroot;
  }
  na(dt, dtEcht) { this.S.geldbeeld.stap(dt, dtEcht); }

  // alleen als er monsters om je heen zijn, of geld vlak voor je voeten
  raad() {
    const { S, stad } = this, C = this.C.find(C => C.aan && C.binnen && this.leven(C)); if (C) { const p = S.held.pos(); let b = null, l = 99; for (const o of C.robots) if (leeft(o)) { const q = o.rb.translation(), d = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); if (d < l) { l = d; b = o; } } if (C.soort === 'vleermuis') stad.zeg('Too high for your sword. Hook the bat, and throw it at something hard.', 'gewoon', { voor: 3 }); else stad.zeg('They fall apart when you hit them. That is not cruel, that is income.', 'grap', { voor: 3 }); if (b) S.kling.wijs(b.rb.translation(), 1.8, .5, 'op', () => leeft(b) ? b.rb.translation() : null); return true; }
    const q = S.geldbeeld.dichtst(S.p, 9); if (q) { stad.zeg('There is money on the ground, and you ask me for advice?', 'grap', { voor: 3 }); S.kling.wijs({ x: q.p.x, y: q.p.y + .1, z: q.p.z }, 2, .5, 'plat'); return true; } return false;
  }
}
