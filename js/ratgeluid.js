// De geluiden van de ratten (Z11 tot en met Z22, zie docs/geluid-elevenlabs.md): wie er mag piepen, en wanneer. Vijftien ratten mogen nooit een brij worden: er klinken hooguit RAT.samen rattengeluiden tegelijk.
// Alles wat er in een beeld gebeurt komt eerst in een rij (zag). Daarna (stap) gaat het belangrijkste voor, en dan de rat die het dichtst bij je is. De waarschuwing voor een sprong (Z16) gaat altijd voor alles, komt van de goede kant, en maakt de rest even zachter.
// Zijn de opnames er nog niet, dan gebeurt hier niets en klinkt het oude geluid (zag in zwermbeeld.js).
import { leeft } from './leven.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const RAT = { samen: 3, zacht: .35 /* zoveel blijft er van kleine geluiden over als er een gaat springen */, geren: .7 /* en zoveel van de pootjes */ };
// per geluid: [voorrang, zo lang telt hij mee, hoe hard, op zoveel meter half zo hard, hooguit zoveel tegelijk, minstens zoveel tellen ertussen]
const LIJST = {
  Z11: [3, .75, .40, 18, 2, .30], Z12: [2, .15, .42, 13, 2, .09], Z13: [1, .40, .20, 9, 1, .35], Z15: [0, .30, .20, 9, 1, .30],
  Z16: [9, .60, .62, 16, 9, 0], Z17: [4, .10, .50, 10, 1, .15], Z18: [8, .45, .60, 14, 1, .10], Z19: [5, .10, .42, 12, 2, .06], Z20: [6, .55, .48, 12, 2, .10], Z21: [7, .35, .75, 12, 1, .10], Z22: [6, 1.10, .36, 12, 1, .40]
};
const SLAGEN = { slag: 1, doorboor: 1, dingKlein: .8, dingMiddel: 1, worp: .8 }; // deze klappen klinken als staal op blik. De slam, het touw en de vuisten hebben hun eigen geluid bij de held
const STEM = { Z11: 1, Z13: 1, Z15: 1, Z16: 1, Z22: 1 }; // dit komt uit zijn bek: stil zodra hij stuk is
const isRat = o => o?.robot?.S.W?.naam === 'Muis';

export class RatGeluid {
  constructor(S) { this.S = S; this.wil = []; this.nu = []; this.laatst = {}; this.piepT = 1; this.laatste = null; }
  // ---------------- wat er gebeurt (elke gebeurtenis van de wereld, vanuit spel.js) ----------------
  zag(e) {
    const o = e.o; if (!isRat(o) || e.t !== 'robot' && e.t !== 'geraakt' && e.t !== 'kapot') return; const p = e.pos || e.p || (o.stuk > 0 ? o.m3.position : o.rb.translation()) /* is hij al uit elkaar, dan telt waar je hem het laatst zag */, wil = (id, hard = 1, na = 0) => this.wil.push({ id, o, hard, na, pos: { x: p.x, y: p.y, z: p.z } });
    if (e.t === 'geraakt') { if (SLAGEN[e.soort]) wil('Z19', SLAGEN[e.soort]); else if (e.soort === 'kwak') wil('Z21'); if (e.kill) this.zwijg(o); return; }
    if (e.t === 'kapot') { this.zwijg(o); this.laatste = { x: p.x, y: p.y, z: p.z }; wil('Z20', 1, .04); return; }
    switch (e.deel) {
      case 'spuit': wil('Z11', 1, .05); break; case 'plets': wil('Z12'); wil('Z13', 1, .16); break;
      case 'duik': wil('Z16'); break; case 'langs': wil('Z17'); break; case 'bijt': wil('Z18'); break;
      case 'touw': wil('Z22'); break; case 'mep': wil('Z19', .6); break; case 'smak': wil('Z19', .9); break; case 'wakker': if (!this.S.riool.aan) wil('Z15', 1, .12 * (o.robot.i || 0)); break;
    }
  }
  // wordt er in dit beeld een rat platgeslagen, en is het nieuwe geluid er? Dan hoeft het oude niet (kwakBeeld in spel.js)
  plat() { return this.S.klank.kan('Z21') && this.S.wereld.ev.some(e => e.t === 'geraakt' && e.soort === 'kwak' && isRat(e.o)); }
  // hij is stuk: dan houdt zijn gegil op
  zwijg(o) { for (const q of this.nu) if (q.o === o && STEM[q.id]) { q.q.stop(.05); q.tot = 0; } this.wil = this.wil.filter(w => w.o !== o || !STEM[w.id]); }
  // alles stil: hij is dood, of je bent weg
  stil(d = .15) { for (const q of this.nu) q.q.stop(d); this.nu.length = this.wil.length = 0; this.piepT = 1; }
  // ---------------- elk beeld, na de gebeurtenissen ----------------
  stap(dtEcht) {
    const { S } = this, K = S.klank, a = K?.ac; if (!a || S.held.flauw || S.riool.aan && S.riool.film) { if (this.nu.length || this.wil.length) this.stil(); return; }
    const t = a.currentTime, P = S.p, ver = p => Math.hypot(p.x - P.x, p.z - P.z); this.nu = this.nu.filter(q => q.tot > t); this.lopen(dtEcht, ver);
    if (!this.wil.length) return; const W = this.wil; this.wil = []; for (const w of W) w.l = ver(w.pos); W.sort((x, y) => LIJST[y.id][0] - LIJST[x.id][0] || x.l - y.l); for (const w of W) this.klink(w, t);
  }
  klink({ id, o, hard, na, pos }, t) {
    const [gaat, lang, h, ver, zelfde, tussen] = LIJST[id], nu = this.nu, uit = (this.laatst[id] ?? -9) + tussen - (t + na); if (uit > 0) { if (uit > .12) return; na += uit; } /* net te dicht op de vorige: een tikje later */
    if (nu.filter(q => q.id === id).length >= zelfde) return; if (nu.length >= RAT.samen) { const m = nu.reduce((x, y) => y.gaat < x.gaat ? y : x); if (m.gaat < gaat) { m.q.stop(.06); nu.splice(nu.indexOf(m), 1); } else if (id !== 'Z16') return; }
    const q = this.S.klank.speel(id, h * hard, { pos, ver, na, wissel: id === 'Z16' ? .03 : .08 }); if (!q) return; this.laatst[id] = t + na; nu.push({ id, q, o, gaat, tot: t + na + lang });
    if (id === 'Z16') { this.bangT = t + .55; for (const x of nu) if (x.gaat < 5) x.q.hard(LIJST[x.id][2] * RAT.zacht); }
  }
  // de pootjes in het water (Z14), voller bij meer ratten en vanaf de kant waar de meeste zijn, en af en toe een piepje (Z15) van een van de drie dichtstbijzijnde
  lopen(dtEcht, ver) {
    const { S } = this, K = S.klank, L = []; let som = 0, x = 0, y = 0, z = 0; for (const C of S.robots.cirkels) if (C.aan && C.S.W?.naam === 'Muis') for (const o of C.robots) { if (!leeft(o)) continue; const r = o.robot; if (r.st === 'rust' || r.st === 'spoel' || r.st === 'wacht') continue; const q = o.m3.position, l = ver(q); L.push({ o, l }); if (r.st !== 'loop' && r.st !== 'nader' && r.st !== 'aanloop' && r.st !== 'mis') continue; const w = 1 / (1 + (l / 7) ** 2); som += w; x += q.x * w; y += q.y * w; z += q.z * w; }
    const droog = !S.riool.aan; if (som > .05) K.lus(droog ? 'T02' : 'Z14', klem((droog ? .15 : .19) * Math.sqrt(som), 0, droog ? .32 : .42) * (K.ac.currentTime < (this.bangT || 0) ? RAT.geren : 1), { pos: { x: x / som, y: y / som, z: z / som }, ver: 60, vlug: .15 });
    if (!L.length) { this.piepT = .8; return; } if ((this.piepT -= dtEcht) > 0) return; this.piepT = (.55 + Math.random() * .9) * (1 + 3.5 / L.length); if (this.nu.length >= RAT.samen - 1 || this.nu.some(q => q.id === 'Z16')) return; L.sort((a, b) => a.l - b.l); const { o } = L[Math.random() * Math.min(3, L.length) | 0], q = o.m3.position; this.wil.push({ id: 'Z15', o, hard: .7 + Math.random() * .3, na: 0, pos: { x: q.x, y: q.y, z: q.z } });
  }
}
