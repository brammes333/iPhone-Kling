// Het water haalt hem in en neemt hem mee op de golf: de regels. Hij glijdt tot aan het einde van de eerste buis, en houdt het nooit vanzelf op. Met de stick stuurt hij naar links en rechts, met springen gaat hij eraf.
// riool.js zegt wanneer, hoe hoog de golf daar is en waar hij veilig neerkomt, brokken.js waar hij tegenaan knalt. Hoe het eruitziet staat in sleurhouding.js.
import { CFG } from './fysica.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const SLEUR = {
  snel: 9.4, trek: 4.5,                         // zo hard gaat de golf met hem, en hoe vlug hij op die vaart is
  hoog: 1.62, laag: .58, bij: [6.4, 2.2],       // zo hoog ligt hij boven de buis, en onder de lage pijp. Zoveel meter ervoor (en erna) begint hij te zakken, en is hij beneden
  opzij: 4.6, stuur: 7, rand: 2.5, drijf: .5, terug: .75, // hoe hard hij opzij kan, hoe vlug dat gaat, hoe ver van het midden hooguit, hoe hard het water hem zelf heen en weer trekt, en hoe graag het hem naar het midden brengt
  deint: [.10, .05],                            // op en neer met de golf
  bots: { rem: .60, weg: 3.4, T: .6 },          // na een botsing: zoveel vaart houdt hij, zo hard gaat hij opzij, en zo lang ligt hij scheef
  druk: 1.4, vroeg: .30,                        // zo lang blijft een druk op springen staan als het daar even niet kan, en zo lang na het grijpen kan het nog niet
  vloer: 10, schade: 5                          // zijn leven zakt op de golf nooit onder dit, en wat een botsing kost
};

export const SleurRegels = {
  // B = de buis, langs = waar hij is, hoog(l) = hoe hoog de golf daar is, land(l, zij) = waar hij neerkomt als hij er nu af springt (null = hier even niet)
  sleurIn(B, langs, { hoog, land }) {
    const v = this.snel(); this.los(); this.aanvalWeg?.(); this.slag = this.steek = this.klap = this.blok = this.prik = null; this.zwem = this.klim = this.vl = this.boog = this.duik = this.vastP = this.sliding = this.mantel = this.trap = this.trapS = this.balk = this.rand = this.gang = null; this.dashT = this.zijT = this.superT = this.dashAf = this.uitloopT = this.rolT = 0; this.zweeft = false; this.sprintAan = false; this.vaartN = 0; this.omverT = this.wankelT = 0; this.hurk = false; this.wens = this.wens3 = null; this.sprongDoel = null; this.zetLaag(true);
    const d = { x: Math.sin(B.yaw), z: Math.cos(B.yaw) }; this.sleur = { t: 0, B, d, v: Math.max(0, v.x * d.x + v.z * d.z), zv: v.x * d.z - v.z * d.x, hoog, land, hg: hoog(langs), l: langs, zij: 0, wil: 0, bots: 9, kant: 1, midden: false }; this.kijk = { ...d }; this.front = { ...d }; this.stuw = null; this.ev.push({ t: 'sleur', deel: 'in' });
  },
  stapSleur(dt, i, p) {
    const s = this.sleur, { d, B } = s, C = SLEUR; s.t += dt; s.bots += dt; this.opGrond = false; this.grond = null; this.luchtT = .2; this.gesprongen = false; this.springBuf = this.rolBuf = 0; this.klok++; this.sprongT += dt; this.hadInp = false;
    const x = p.x - B.p.x, z = p.z - B.p.z, l = s.l = x * d.x + z * d.z, zij = s.zij = x * d.z - z * d.x, diep = p.y < B.y + .42; s.hg = s.hoog(l);
    /* vooruit: naar de vaart van het water. Haalt het hem uit een gat, dan eerst omhoog */
    s.v += ((diep ? 1 : C.snel) - s.v) * (1 - Math.exp(-(diep ? 14 : C.trek) * dt)); let stuur = s.midden ? klem(-zij * 4, -3.4, 3.4) : klem(i.x * d.z - i.z * d.x, -1, 1) * C.opzij + C.drijf * Math.sin(s.t * 1.15) - C.terug * zij; if (stuur * zij > 0) stuur *= glad(C.rand, C.rand - .7, Math.abs(zij)); if (Math.abs(zij) > C.rand) stuur -= Math.sign(zij) * 2; s.zv += (stuur - s.zv) * (1 - Math.exp(-(s.bots < .25 ? 3 : C.stuur) * dt));
    const k = glad(C.laag + .2, C.hoog, s.hg), y = B.y + s.hg + k * (C.deint[0] * Math.sin(s.t * 3.3) + C.deint[1] * Math.sin(s.t * 6.1 + 1)), vy = klem((y - p.y) * (s.t < .5 && !diep ? 6 : 14), -6, diep ? 8 : 5); this.lijf.setLinvel({ x: d.x * s.v + d.z * s.zv, y: vy, z: d.z * s.v - d.x * s.zv }, true);
  },
  // eraf springen. Kan het hier even niet (onder de lage pijp, tussen de kisten), dan gebeurt het zodra het wel kan. Geeft terug of hij eraf is: dan loopt de gewone stap door, en die maakt er de sprong van
  sleurAf(dt, i, p) {
    const s = this.sleur; s.wil = i.spring1 && !s.midden ? SLEUR.druk : s.wil - dt; if (s.wil <= 0 || s.t < SLEUR.vroeg || s.midden) return false; const q = s.land(s.l, s.zij); if (!q || !this.hoofdVrij()) return false;
    this.sleurUit(); this.sprongDoel = { ...q, y: q.y + CFG.zweefhoogte, t: .1 }; this.springBuf = CFG.buffer; this.luchtT = 0; return true;
  },
  sleurUit() { const s = this.sleur; if (!s) return; this.sleur = null; this.zetLaag(false); this.luchtDash = this.dubbel = true; this.sleurNa = 0; this.ev.push({ t: 'sleur', deel: 'uit', l: s.l }); },
  // de buis uit: het water gooit hem de lucht in
  lanceer(op, snel) { const { d } = this.sleur; this.sleurUit(); this.lijf.setLinvel({ x: d.x * snel, y: op, z: d.z * snel }, true); this.gesprongen = true; this.kort = false; this.sprongT = 0; this.luchtT = .3; this.sprong = 'ver'; this.been = -this.been; this.ev.push({ t: 'sprong', soort: 'ver', been: this.been, golf: true }); },
  // wat het water kost. Op de golf ga je nooit dood
  golfKost(n, soort, pos, richt) { if (this.flauw) return; const v = this.leven; this.leven = Math.max(Math.min(v, SLEUR.vloer), v - n); this.ev.push({ t: 'au', soort, schade: n, over: this.leven, pos, richt: { ...richt }, blok: false, dood: false }); },
  // hij knalt ergens tegenaan. kant = aan welke kant van hem het ding zit (1 = links)
  golfBots(pos, kant) { const s = this.sleur; if (!s) return; s.bots = 0; s.kant = kant; s.v *= SLEUR.bots.rem; s.zv = -kant * SLEUR.bots.weg; this.golfKost(SLEUR.schade, 'brok', pos, { x: -s.d.x, y: .3, z: -s.d.z }); },
  // vlak voor de golf duwt het water hem vooruit: zoveel harder kan hij rennen in de richting die hij op wil. stuw = { k, x, z }
  stuwTop(inp) { const q = this.stuw; return q ? q.k * Math.max(0, inp.x * q.x + inp.z * q.z) : 0; }
};
