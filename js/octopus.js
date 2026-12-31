// De octopus-baas: vijf meter hoog, uit Blender (blender/octopus.py en octopus_beweeg.py). Hier staan alleen zijn regels: wat hij doet, waar hij je raakt, zijn kristalbommen en zijn greep.
// Getallen in robotwaarden.js (OCTOPUS), alles wat je ziet in octopusbeeld.js. r.kt = hoe ver hij in de clip van zijn aanval is: wat je ziet en waar het raakt lopen daardoor altijd gelijk.
import { CFG, V } from './fysica.js';
import { OCTOPUS as W } from './robotwaarden.js';
import { draai, gezien, glad, kort, loop, yawQ, zetV } from './robotgang.js';
import { kegel } from './robotvorm.js';
import { BuitRegels } from './kristalbuit.js';
import { PuinRegels } from './octopuspuin.js';
import { GlasRegels } from './octopusglas.js';
import { SCHADE } from './leven.js';
/* hierin duwt hij je met zijn geest van zich af, en gaat hij gewoon door met wat hij deed */ const GEEST = { gooi: 1, puin: 1, glas: 1, razend: 1, praat: 1, rust: 1, terug: 1, schok: 1 };
const HY = 2.5, TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
// van zijn eigen assen (x = zijn linkerkant, z = vooruit) naar de wereld
const buiten = (yaw, x, z) => ({ x: x * Math.cos(yaw) + z * Math.sin(yaw), z: -x * Math.sin(yaw) + z * Math.cos(yaw) });

// ---------------- zijn klappen ----------------
// Hij glibbert eerst snel naar je toe (storm) tot je dichterbij bent dan aan, en begint dan op tijd in van de clip. Zijn tentakels rekken alleen het laatste stukje: basis = zo ver komt hij zonder rekken, rek = zoveel meter kan erbij, mik = op die tijd weet hij hoe ver.
// T = zo lang duurt het, stuur = tot dan draait hij nog mee (keer = hoe snel) en glijdt hij met je mee tot op bij meter, over = daarna gloeit de rand van het beeld niet meer. van, tot, hoek = wanneer hij hem kiest. raak(g, voet, t, was, r) = het nummer van de klap die nu raak is. Op de tijden in dreun trilt de grond ([tijd, wat, x, z, of het uitrekken erbij komt])
const ROFFEL = [[.70, 1.4, 'Tent2L'], [.98, -1.4, 'Tent2R'], [1.24, .32, 'Tent1L'], [1.48, -.32, 'Tent1R'], [1.72, 1.4, 'Tent2L'], [1.94, -1.4, 'Tent2R'], [2.16, .32, 'Tent1L'], [2.38, -.32, 'Tent1R']];
// de drie steken: [tijd, welke tentakel, en waar zijn punt dan is zonder rekken]. En de hoek van de punt bij het zwiepen, vanaf 1,06 elke 0,06 tellen. Allemaal gemeten uit de clips
export const STEEK = [[.93, 'Tent1L', .35, 1.28, 3.98], [1.41, 'Tent1R', -.35, 1.28, 3.98], [2.09, 'Tent2L', .43, 1.37, 3.86]], VEEG = [2.17, 2.17, 2.17, 2.03, 1.47, .61, -.16, -.68, -1.14, -1.46], VEEG0 = 1.06, VEEG1 = VEEG0 + .06 * (VEEG.length - 1);
export const veegBij = t => { const f = klem((t - VEEG0) / .06, 0, VEEG.length - 1.001), i = Math.floor(f); return mix(VEEG[i], VEEG[i + 1], f - i); };
const ROFFELR = (t, T) => glad(T - .16, T, t) * (1 - glad(T + .08, T + .24, t)), KLAPR = (t, T) => glad(T - .20, T, t) * (1 - glad(T + .18, T + .42, t)), VEEGR = t => glad(.98, 1.14, t) * (1 - glad(1.60, 1.95, t)), STEEKR = (t, T) => glad(T - .15, T, t) * (1 - glad(T + .10, T + .36, t));
// hoe ver zijn tentakels nu uitgerekt zijn: per tentakel een verschuiving van zijn punt, in zijn eigen assen. Beeld en raken gebruiken allebei deze
export function slagRek(r) {
  const t = r.kt, v = r.reik || 0; if (r.st === 'zwiep') { const a = veegBij(t), l = v * VEEGR(t); return { Tent2L: { x: Math.sin(a) * l, y: 0, z: Math.cos(a) * l } }; }
  if (r.st === 'zweep' || r.st === 'klap') { const uit = {}, [L, F] = r.st === 'klap' ? [KLAP, KLAPR] : [ZWEEP, ZWEEPR]; L.forEach(([T, keten], i) => { const p = r.prik?.[i], e = p ? F(t, T) : 0; if (e > 0) uit[keten] = { x: p.x * e, y: p.y * e, z: p.z * e }; }); return uit; }
  if (r.st === 'roffel') { const uit = {}; ROFFEL.forEach(([T, , keten], i) => { const e = r.prik?.[i] ? ROFFELR(t, T) : 0; if (e > 0) uit[keten] = { x: 0, y: 0, z: r.prik[i].z * e }; }); return uit; }
  if (r.st === 'steek') { const uit = {}; STEEK.forEach(([T, keten], i) => { const p = r.prik?.[i], e = p ? STEEKR(t, T) : 0; if (e > 0) uit[keten] = { x: p.x * e, y: p.y * e, z: p.z * e }; }); return uit; } return null;
}
// ZWEEP: hij rent achter je aan met een tentakel hoog in de lucht en slaat dan, links en rechts. [tijd, welke tentakel, en waar zijn punt dan is zonder rekken]
export const ZWEEP = [[1.05, 'Tent2L', .02, 5.35], [1.80, 'Tent2R', -.02, 5.35], [2.55, 'Tent2L', .02, 5.35]], ZWEEPR = (t, T) => glad(T - .18, T, t) * (1 - glad(T + .07, T + .24, t));
// KLAP: allebei hoog in de lucht, en dan om en om met zijn hele gewicht naar beneden. Elke klap mikt opnieuw op jou
export const KLAP = [[1.16, 'Tent2L', .61, 5.60], [1.80, 'Tent2R', -.61, 5.60]];
export const SLAGEN = {
  zweep: { clip: 'Zweep', van: 0, tot: 8, aan: 9, in: .34, hoek: 1.3, kans: 6 },
  // twee tentakels hoog de lucht in, en dan om en om languit op jou neer: dashen, en nog een keer. Loopt net als de zweep in zweepStap
  klap: { clip: 'Klap', van: 0, tot: 9, aan: 10, in: .30, hoek: 1.3, kans: 5 },
  // laag over de grond, van zijn linkerkant naar zijn rechterkant: springen. traag = [van, tot, hoe snel]: daar houdt hij zijn tentakel even gespannen, dan zie je het aankomen, en intussen komt hij vlak bij je
  zwiep: { clip: 'Zwiep', T: 2.15, traag: [.60, .98, .48], stuur: .98, keer: 8, bij: 2.2, volg: 18, klap: 1.2, over: 1.6, van: 0, tot: 4.9, aan: 8, in: .30, hoek: .7, kans: 3, basis: 3.5, rek: .7, mik: .98, dreun: [[1.10, 'zwiep', 1.5, 2]], zij: true, raak: (g, y, t, was, r) => { if (t < VEEG0 || was > VEEG1 || g.l > 4.4 + r.reik * VEEGR(t) || y > .62) return -1; const a = kort(g.yaw_); return a < veegBij(was) + .08 && a > veegBij(t) - .08 ? 0 : -1; } },
  // drie steken, een voor een en steeds opnieuw gemikt: blijf bewegen, of blok
  steek: { clip: 'Steek', T: 2.6, stuur: 1.95, keer: 4, bij: 3.6, klap: .93, over: 2.25, van: 1.5, tot: 5.3, aan: 8, in: .25, hoek: .5, kans: 2, dreun: STEEK.map(([T]) => [T - .06, 'prik', 0, 3]), raak: (g, y, t, was, r) => {
    const i = STEEK.findIndex(([T]) => t > T - .015 && t < T + .10), p = r.prik?.[i]; if (!p) return -1; const S = STEEK[i], x = S[2] + p.x, z = S[4] + p.z, l = Math.hypot(x, z), u = klem((g.x * x + g.z * z) / (l * l), .1, 1.06); return Math.hypot(g.x - x * u, g.z - z * u) < .62 && Math.abs(y + CFG.zweefhoogte - (S[3] + p.y)) < 1.1 ? i : -1; } },
  roffel: { clip: 'Roffel', T: 2.85, stuur: 2.3, keer: 1.3, bij: 3.8, klap: .7, volg: 4, over: 2.5, van: 0, tot: 7, aan: 6.5, in: .25, hoek: .6, kans: .8, basis: 4.6, rek: 1.2, dreun: ROFFEL.map(([t, x], i) => [t, 'roffel', x, 4.0, 1, i]), raak: (g, y, t, was, r) => { const i = ROFFEL.findIndex(([q]) => t > q - .03 && t < q + .10); return i >= 0 && !(r.dashNa > 0) /* net op tijd weggedasht */ && Math.abs(g.x - ROFFEL[i][1] * klem(g.z / 3, .3, 1)) < .52 && g.z > .4 && g.z < 5.3 + (r.prik?.[i]?.z || 0) && y < 1 ? i : -1; } },
  // hij springt naar je toe en slaat bij het neerkomen al zijn tentakels rondom op de grond. Daar rolt een golf vandaan (stamp.js), veel groter, hoger en sneller dan die van de neushoorn: weg van waar hij landt, en dan over de golf springen
  schok: { clip: 'Schokgolf', T: 2.35, over: 1.7, van: 0, tot: 24, hoek: 9, kans: 2.5, dreun: [], raak: () => -1 }
};
// zijn sprong: van wanneer tot wanneer hij in de lucht is, en hoe hoog (AF7, NEER7 en SPH in octopus_beweeg.py)
const DREUN = { kristalklap: W.buit.schade, kristalworp: W.buit.worp }, WOEST = { ...Object.fromEntries(['slag', 'doorboor', 'rugsteek', 'touwsteek', 'touwstoot', 'midden', 'rand', 'stoot', 'vliegstoot'].map(n => [n, Math.round(SCHADE[n] * W.glas.woest)])), ...DREUN };
export const SPRONG = { af: .52, neer: 1.47, hoog: 3.4 };
// de baan van de speler in zijn hand, gemeten uit de clip Omhels: vanaf GREEP0 elke GREEPS tellen [x, y, z en hoe hij gedraaid is]. y = zijn midden boven de grond
const VAST0 = 1.04 /* raakt een zwaai je, dan gaat hij hier verder in de clip Omhels: zijn tentakels sluiten zich om je heen */, GREEP0 = 1.02, GREEPS = .06, LOS = 3.40, BAAN = [[0,0.95,2.45,0,1,0,0],[0,0.95,2.45,0,1,0,0],[0,0.95,2.45,0,1,0,0],[0,0.95,2.45,0,1,0,0],[0,0.95,2.45,0,1,0,0],[0,0.952,2.449,0,1,0,0],[0,1.01,2.415,0,1,0,0],[0,1.16,2.329,0,1,0,0],[0,1.378,2.204,0,1,0,0],[0,1.638,2.054,0,1,0,0],[0,1.911,1.896,0,1,0,0],[0,2.171,1.747,0,1,0,0],[0,2.39,1.621,0,1,0,0],[0,2.543,1.533,0,1,0,0],[0,2.598,1.501,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.6,1.5,0,1,0,0],[0,2.604,1.498,0,1,0.001,0],[0,2.701,1.449,0,1,0.025,0],[0,2.92,1.34,0,0.997,0.08,0],[0,3.122,1.239,0,0.991,0.13,0],[0,3.2,1.2,0,0.989,0.149,0],[0,3.193,1.208,0,0.989,0.148,0],[0,3.025,1.399,0,0.995,0.097,0],[0,2.624,1.854,0,0.999,-0.034,0],[0,2.15,2.415,0,0.993,-0.116,0],[0,1.908,2.828,0,0.992,-0.125,0]];
export function greepBij(t) { const f = klem((t - GREEP0) / GREEPS, 0, BAAN.length - 1.001), i = Math.floor(f), u = f - i, a = BAAN[i], b = BAAN[i + 1], s = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -1 : 1, q = [3, 4, 5, 6].map(k => mix(a[k], b[k] * s, u)), l = Math.hypot(...q); return { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), z: mix(a[2], b[2], u), q: { x: q[0] / l, y: q[1] / l, z: q[2] / l, w: q[3] / l } }; }
// de kristallen: eerst zweven ze alle acht boven zijn hoofd. Op welke tijd in de clip Kristal elk kristal wegschiet, en waar het dan hangt (octopus_beweeg.py schrijft deze tabel). Vijf achter elkaar, even niets, en dan nog drie
export const WERP = [[2.00, .42, 5.85, -.60], [2.30, -.42, 5.96, -.59], [2.60, 1.12, 5.61, -.53], [2.90, -1.12, 5.55, -.56], [3.20, 1.66, 5.11, -.61], [3.95, -1.66, 5.01, -.54], [4.25, 1.96, 4.36, -.54], [4.55, -1.96, 4.41, -.60]];

export const Octopus = {
  ...BuitRegels, ...PuinRegels, ...GlasRegels, /* wat een klap hem kost. Ben je razend (octopusglas.js), dan komt je zwaard harder aan */ woest: false, get dreun() { return this.woest ? WOEST : DREUN; },
  W, soort: 'zwaar', maat: [1.9, 5, 1.9], half: .95, hy: HY, plek: 0, actief: 'loop', blijft: { greep: 1, wankel: 1, glas: 1 }, ster: [1.75, 1.0], zichtbaar: true /* octopusbeeld.js zet dit uit tot zijn model er is */,
  botsvorm: R => [R.ColliderDesc.cuboid(.55, .45, .48), R.ColliderDesc.cylinder(.80, .92).setTranslation(0, -1.70, 0), R.ColliderDesc.cuboid(.58, .72, .44).setTranslation(0, .60, 0), R.ColliderDesc.ball(.52).setTranslation(0, 1.80, 0)],
  begin(o, R) { this.woest = false; this.laatHeld(o, R?.w?.held); if (o.robot.buit) this.buitWeg(o.robot.buit, R); else this.buitMaak(o, R); Object.assign(o.robot, { kt: 0, raakt: {}, over: false, vorige: null, greepT: -99, gooiT: -99, puinT: -99, bom: [], puin: [], reeks: 0, hijg: false, glasT: false, glasRaak: false, woest: false, knieT: 0, fase: null, wankelD: 0, weer: false, land: null, na: [], om: 1, los: 0, half_: false, klappen: 0, klapT: -99, zak: 0, doodY: HY, d: { x: 0, z: 1 }, gepraat: false, razend: false }); for (let i = 0; i < o.rb.numColliders(); i++) { const c = o.rb.collider(i); c.setEnabled(true); c.setFriction(0); /* hij glijdt, en remt zelf */ } },
  // waar het zwaard hem raakt: van zijn heupen tot zijn borst, aan de kant waar je vandaan komt. En waar je op landt na de laatste klap
  raakpunt(o, p) { const q = V.rot(V.inv(o.rb.rotation()), V.sub(p, o.rb.translation())); return { x: klem(q.x, -.30, .30), y: klem(q.y, -1.3, .75), z: klem(q.z, -.28, .36) }; },
  rug: { x: 0, y: .80, z: .30 },
  laatHeld(o, held) { if (held?.gepakt?.o === o) held.gepakt = null; },

  stap(o, dt, R, held) {
    this.bomStap(o, dt, R, held); this.puinVlieg(o, dt, R, held); this.buitStap(o, dt, R, held); this.knieStap(o, dt, held); const r = o.robot, p = held.pos(), g = gezien(o, p), t = r.t, prikt = held.aanval?.o === o ? held.aanval.fase : null, q = o.rb.translation(), v = o.rb.linvel(), s = Math.hypot(v.x, v.z), voet = p.y - CFG.zweefhoogte - (r.y0 || 0); g.yaw_ = g.yaw - r.yaw;
    const staan = (k = 16) => { const n = Math.max(0, s - k * dt), [x, z] = s > 1e-3 ? [v.x / s * n, v.z / s * n] : [0, 0]; zetV(o, x, z); o.rb.setRotation(yawQ(r.yaw), true); }, ga = (doel, snel, M = W) => { let [x, z] = loop(o, dt, R.omheen(o, doel), snel, M); [x, z] = R.binnen(o, x, z, 2.4); zetV(o, x, z); o.rb.setRotation(yawQ(r.yaw), true); };
    const open = this.open(o), waakt = !open; if (r.st === 'greep' && (held.gepakt?.o === o || !prikt || prikt === 'vlucht' && !waakt)) { this.greepStap(o, dt, R, held, g, staan); return; }
    /* aan je touw op hem af kan alleen als hij leeg of versuft is. Anders kost het je leven: met zijn geest duwt hij je weg (als hij zijn handen vol heeft), of hij slaat je uit de lucht */ if (prikt && waakt && (prikt === 'vlucht' || prikt === 'stap') && GEEST[r.st]) { if (g.l < W.weer.geest) this.duwWeg(o, R, held, g); if (held.aanval?.o !== o) return; }
    /* je hangt met je zwaard in hem: heel even staat alles stil. Is hij versuft of leeg, dan loopt die tijd gewoon door. Was je net te vlug, dan slaat hij je alsnog van zich af */ if (prikt && prikt !== 'vlucht' && !(waakt && prikt === 'stap')) { staan(40); if (waakt) { if (!r.weer) this.slaWeg(o, R); r.kt = Math.min(ZWEEP[0][0] - W.weer.los * r.tempo, r.kt + dt * r.tempo); /* zijn tentakel hangt al boven je: zodra je loslaat komt hij neer */ return; } return; }
    /* vlieg je aan je touw op hem af, dan slaat hij je uit de lucht */ if (prikt && waakt && !r.weer && g.l < W.weer.bij && !GEEST[r.st]) this.slaWeg(o, R);
    if (r.st === 'wankel') { r.oog = 0; r.over = true; staan(20); if (t > (r.wankelD || W.wankel)) { r.naT = Math.max(r.naT, .4); r.over = false; R.naar(o, 'loop'); } return; }
    if (r.st === 'rust') { staan(); r.oog = 0; if (r.wakker >= 1 && this.zichtbaar /* zijn model laadt nog: hij begint pas als je hem ziet */) { if (!r.gepraat) { r.gepraat = true; R.naar(o, 'praat'); R.zeg(o, 'praat'); return; } r.naT = .8; R.naar(o, 'loop'); } return; }
    if (r.st === 'praat') { staan(); r.oog = 0; draai(o, g.yaw, 1.6, dt); o.rb.setRotation(yawQ(r.yaw), true); if (t > (r.praatT || W.praat) /* zo lang als hij praat (octopustekst.js) */ || held.aanval?.o === o) { r.naT = .2; R.naar(o, 'loop'); } return; } // trots en lang: hij kijkt op je neer
    if (r.st === 'razend') { const [van, tot] = W.razend; staan(); r.oog = glad(van - .4, van, t); r.over = true; draai(o, g.yaw, 2, dt); o.rb.setRotation(yawQ(r.yaw), true); for (const [T, x] of [[van + .92, .95], [van + 2.12, -.95]]) if (t >= T && t - dt < T) { const d = buiten(r.yaw, x, 3); R.zeg(o, 'mep', { pos: { x: q.x + d.x, y: q.y - HY, z: q.z + d.z } }); } if (t > tot) { r.over = false; /* en dan komt hij: op zijn handen en al zijn tentakels tegelijk */ this.storm(o, R, 'klap', true); } return; } // boos: eerst ijzig ("Your impertinence is..."), en op "ENOUGH!" zijn tentakels de lucht in en op de grond
    if (r.st === 'terug') { const h = R.thuis(o); ga(h, W.snel * 1.5); r.oog = 0; if (Math.hypot(h.x - q.x, h.z - q.z) < .6) R.naar(o, 'rust'); return; }
    if (r.st === 'rem') { r.oog = 0; staan(); draai(o, g.yaw, W.draai * .6, dt); o.rb.setRotation(yawQ(r.yaw), true); if (t > r.remT) { r.over = false; R.naar(o, 'loop'); } return; }
    if (r.st === 'loop') {
      r.oog = 0; /* eerst zijn grote aanval met het glas, daarvan word jij razend (octopusglas.js), en pas daarna wordt hij het ook (wens van de eigenaar) */ if (this.zichtbaar && (r.glasT ? r.woest && !r.razend : o.leven.nu < o.leven.vol * W.glas.deel)) { const nog = this.praatNog?.() || 0; if (nog > 0 && nog < 1.5) { staan(); return; } /* eerst zijn zin af ("You don't know what you did!") */ if (!r.glasT) { r.glasT = true; this.begint(o, R, 'glas'); return; } r.razend = true; R.neem(o); if (g.l < W.weer.geest) this.wegVan(o, R, held, g); /* eerst ruimte */ R.naar(o, 'razend'); R.zeg(o, 'razend'); return; } const vrij = this.zichtbaar && !R.muurTussen({ x: q.x, y: 1.6, z: q.z }, p); if (vrij && R.mag(o, held)) { const wat = this.kies(o, g, R); if (wat) return g.l > (this.aanval(wat).aan ?? 99) ? this.storm(o, R, wat) : this.begint(o, R, wat); }
      /* hij glijdt in lange halen, zoals een echte octopus zich afzet */ r.glij = (r.glij || 0) + dt * TAU / 1.5; if (g.l > W.bij + 1.5 || !vrij) ga(p, W.snel * (1 + .32 * Math.sin(r.glij))); else { /* dichtbij blijft hij om je heen glijden, en hij houdt je in de gaten */ draai(o, g.yaw, W.draai, dt); this.jaag(o, dt, R, held, g, W.bij, W.snel * 1.3, this.speeltNog?.() ? 0 /* hij zegt iets met zijn hele lijf */ : W.om * (1 + .25 * Math.sin(r.glij))); o.rb.setRotation(yawQ(r.yaw), true); } return;
    }
    if (r.st === 'glij') { // laag en snel op je af. Is hij er, dan haalt hij in dezelfde vaart uit
      const S = W.storm; if (r.aanloop) { /* razend: eerst een aanloop */ r.oog = 1; if (t < S.aanloop.max && Math.hypot(r.aanloop.x - q.x, r.aanloop.z - q.z) > 3) { ga(r.aanloop, S.snel, S); return; } r.aanloop = null; r.los_ = t; } const A = this.aanval(r.plan), recht = Math.abs(kort(g.yaw_)) < .7; r.oog = glad(0, .4, t); if (g.l < A.aan && recht) return this.begint(o, R, r.plan, true); if (t > S.duur + (r.los_ || 0) || !r.C.binnen) { if (g.l < A.tot && recht) return this.begint(o, R, r.plan, true); R.geef(o, W.pauze[0]); this.rust(o, R, .6); return; }
      /* hij slingert als een slang op je af, en mikt op waar je straks bent */ const u = held.snel(), k = Math.min(.45, g.l / S.snel * .8), dx = p.x + u.x * k - q.x, dz = p.z + u.z * k - q.z, l = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + S.slinger * Math.sin(t * 7.5 + (r.kant || 0)) * klem((g.l - 6) / 6, 0, 1); ga({ x: q.x + Math.sin(a) * l, z: q.z + Math.cos(a) * l }, S.snel * (this.boos(o) ? W.boos.tempo : 1), S); return;
    }
    if (r.st === 'gooi') { this.gooiStap(o, dt, R, held, g, staan); return; } if (r.st === 'puin') { this.puinStap(o, dt, R, held, g, staan); return; } if (r.st === 'glas') { this.glasStap(o, dt, R, held, g, staan); return; } if (r.st === 'laad') { this.laadStap(o, dt, R, g, staan); return; }
    if (r.st === 'zweep' || r.st === 'klap') { this.zweepStap(o, dt, R, held, g); return; } if (r.st === 'schok') { this.sprongStap(o, dt, R, held, g, staan); return; } const A = SLAGEN[r.st]; if (!A) { R.naar(o, 'loop'); return; } this.slagStap(o, dt, R, held, g, voet, A, staan);
  },
  boos: o => !!o.robot.razend, maxSchade(o) { const r = o.robot; return Math.max(0, o.leven.nu - (r.razend && r.st !== 'razend' ? 0 : o.leven.vol * W.glas.vloer)); },
  // alleen als zijn kristallen op zijn, of als hij versuft is, kun je hem grijpen
  open: o => o.robot.st === 'laad' || o.robot.st === 'wankel',
  // je van zich af slaan: een korte harde slag van een tentakel die al omhoog is
  slaWeg(o, R) { const r = o.robot; this.begint(o, R, 'zweep'); Object.assign(r, { slagen: 1, weer: true, kt: W.weer.van, tempo: W.weer.tempo }); },
  // hij heeft zijn handen vol, maar zijn geest niet: je touw schiet los en je vliegt achteruit
  duwWeg(o, R, held, g) { const p = held.pos(), d = { x: Math.sin(g.yaw), z: Math.cos(g.yaw) }; held.los(); held.aanvalWeg?.(); R.zeg(o, 'afweer', { geest: true, pos: { ...p } }); if (held.flauw || held.vrijT > 0 || held.omverT > 0) return; if (!held.kost(W.weer.schade, 'kristal', { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }, d)) held.valOm(d, ...W.weer.weg); },
  // hij blaast je met zijn geest van zich af, zonder dat het pijn doet
  wegVan(o, R, held, g) { const p = held.pos(); held.los(); held.aanvalWeg?.(); R.zeg(o, 'afweer', { geest: true, pos: { ...p } }); if (!held.flauw && !(held.omverT > 0)) held.valOm({ x: Math.sin(g.yaw), z: Math.cos(g.yaw) }, ...W.weer.weg); },
  // even niets doen, met een vaste duur
  rust(o, R, T) { const r = o.robot; r.remT = T; r.hijg = T >= .75; /* dan zie je dat hij buiten adem is: nu kun je hem raken */ if (r.hijg) { r.reeks = 0; R.zeg(o, 'hijg'); } r.over = true; r.oog = 0; R.naar(o, 'rem'); },
  // een aanval is klaar. Na een paar achter elkaar (reeks) is hij even buiten adem: dat zijn jouw kansen. kans = zo lang, ook als de reeks nog niet vol is
  klaar(o, R, kans = 0) { const r = o.robot, [a, b] = W.pauze, K = W.reeks, boos = this.boos(o); r.reeks++; r.weer = false; if (kans || r.reeks >= (r.reeksN ||= K.n[0])) { r.reeksN = (boos ? K.boos : K.n)[R.rnd() < .5 ? 0 : 1]; R.geef(o, a); this.rust(o, R, (kans || K.kans) * (boos ? K.korter : 1)); return; } r.over = false; r.oog = 0; R.geef(o, mix(a, b, R.rnd()) * (boos ? W.boos.pauze : 1)); R.naar(o, 'loop'); },

  // ---------------- welke aanval? ----------------
  // op afstand gooit hij, of hij stormt op je af en slaat of omhelst je dan. Nooit twee keer hetzelfde achter elkaar, en sla je hem vaak achter elkaar, dan maakt hij ruimte
  kies(o, g, R) {
    const r = o.robot, naast = Math.abs(kort(g.yaw_)), L = [], K = W.kristal, H = W.greep, druk = R.tijd - r.klapT < 4 && r.klappen >= 4; const erbij = (n, k) => { if (n !== r.vorige) L.push([n, k]); };
    for (const n in SLAGEN) { const A = SLAGEN[n]; if (g.l >= A.van && g.l <= (A.aan ? W.storm.tot : A.tot) && naast < A.hoek) erbij(n, A.kans * (n === 'schok' && druk ? 9 : 1)); }
    if (g.l > K.van && R.tijd - r.gooiT > K.tussen) erbij('gooi', g.l > 5 ? 5 : 2); if (g.l > W.puin.van && R.tijd - r.puinT > W.puin.tussen * (this.boos(o) ? .7 : 1)) erbij('puin', g.l > 5 ? 6 : 3); if (g.l < W.storm.tot && naast < .6 && R.tijd - r.greepT > H.tussen) erbij('greep', 5);
    let som = L.reduce((a, q) => a + q[1], 0); if (!som) return null; som *= R.rnd(); for (const [n, k] of L) if ((som -= k) <= 0) return n; return L.at(-1)[0];
  },
  aanval: wat => wat === 'greep' ? W.greep : SLAGEN[wat] || {},
  storm(o, R, wat, aanloop = o.robot.razend && R.rnd() < W.storm.aanloop.soms) {
    const r = o.robot; R.neem(o); r.los_ = 0; r.aanloop = null; if (aanloop) { /* de plek waar hij omdraait: schuin achter hem, en in de cirkel */ const Q = W.storm.aanloop, q = o.rb.translation(), p = R.w.held.pos(), a = Math.atan2(q.x - p.x, q.z - p.z), z = R.rnd() < .5 ? -1 : 1, plek = h => ({ x: p.x + Math.sin(a + h * z) * Q.ver, z: p.z + Math.cos(a + h * z) * Q.ver }); r.aanloop = [1, -1, 1.7, -1.7, 2.4, -2.4].map(k => plek(k * Q.opzij)).find(P => Math.hypot(P.x - r.C.x, P.z - r.C.z) < r.C.r - 4) || null; }
    r.plan = wat; r.kant = R.rnd() < .5 ? 0 : Math.PI; r.over = false; R.naar(o, 'glij'); R.zeg(o, 'begin', { wat: 'glij' }); },
  begint(o, R, wat, vaart = false) { const r = o.robot; R.neem(o); Object.assign(r, { vorige: wat, vaart, weer: false, slagen: this.boos(o) ? 3 : 2, om: R.rnd() < .5 ? -1 : 1, kt: vaart ? this.aanval(wat).in || 0 : 0, raakt: {}, over: false, fase: null, reik: 0, prik: null, priem: null, tempo: W.tempo * (this.boos(o) ? W.boos.tempo : 1) }); if (wat === 'greep') { r.greepT = R.tijd; r.fase = 'haal'; r.zw = 0; /* de hoeveelste zwaai */ r.onder = 0; /* onder hoeveel zwaaien je door bent gerold */ r.los = 0; r.half_ = false; r.leg = 0; } if (wat === 'gooi') { r.gooiT = R.tijd; r.nr = 0; r.mk = 0; r.mikt = r.jaag = null; r.klappen = 0; } if (wat === 'puin') { r.puinT = R.tijd; r.klappen = 0; this.puinBegin(o, R); } if (wat === 'glas') r.glasRaak = false; if (wat === 'schok') r.klappen = 0; R.naar(o, wat); R.zeg(o, 'begin', { wat }); },

  slagStap(o, dt, R, held, g, voet, A, staan) {
    const r = o.robot, was = r.kt, t = r.kt = was + dt * r.tempo * (A.traag && was > A.traag[0] && was < A.traag[1] ? A.traag[2] : 1), q = o.rb.translation(); r.over = t > A.over; r.oog = glad(0, .7, t) * (1 - glad(A.over, A.over + .5, t));
    /* tot vlak voor de klap draait en glijdt hij met je mee. Tijdens een steek ligt zijn richting vast */ if (t < A.stuur && !(r.st === 'steek' && STEEK.some(([T]) => t > T - .22 && t < T + .15))) { draai(o, g.yaw, A.keer, dt); if (A.bij) this.jaag(o, dt, R, held, g, Math.min(Math.max(g.l, A.bij), A.bij + W.door * Math.max(0, A.klap - t) / r.tempo * (1 - glad(3, 8, held.snel().x * Math.sin(g.yaw) + held.snel().z * Math.cos(g.yaw)))) /* zo komt hij rennend aan, precies als hij slaat */, r.vaart ? W.storm.snel : A.volg || W.volg, A.volg ? 0 : W.om * (1 - glad(A.stuur - .25, A.stuur, t))); else staan(34); o.rb.setRotation(yawQ(r.yaw), true); } else if (A.bij && t < A.over) this.recht(o, dt, R, g, held); /* zijn richting ligt vast, maar hij glijdt door */ else if (A.bij) { draai(o, g.yaw, W.naslag, dt); this.jaag(o, dt, R, held, g, W.bij, W.snel * 1.3, W.om * glad(A.over, A.over + .4, t)); o.rb.setRotation(yawQ(r.yaw), true); } else staan(34);
    if (A.mik && was < A.mik && t >= A.mik) r.reik = klem(g.l - A.basis, 0, A.rek); if (r.st === 'roffel') ROFFEL.forEach(([T], i) => { if (was < T - .16 && t >= T - .16) (r.prik ??= [])[i] = { z: klem(g.l - A.basis, 0, A.rek) }; }); /* elke klap van de roffel reikt opnieuw naar je toe */
    if (r.st === 'steek') STEEK.forEach(([T, , x, y, z], i) => { if (was < T - .22 && t >= T - .22) (r.priem ??= [])[i] = { ...held.pos() }; /* die plek ligt vast, ook al glijdt hij zelf door */ if (r.priem?.[i] && t >= T - .22 && t < T + .1) { const p = r.priem[i], G_ = gezien(o, p), l = klem(G_.l, z - .6, 5.2), a = klem(kort(G_.yaw - r.yaw), -.6, .6); (r.prik ??= [])[i] = { x: Math.sin(a) * l - x, y: klem(p.y - (q.y - HY), .5, 3) - y, z: Math.cos(a) * l - z }; } }); /* hij mikt net voor elke steek opnieuw */
    for (const [T, deel, x, z, mee, i] of A.dreun) if (was < T && t >= T) { const d = buiten(r.yaw, x, z + (mee ? r.prik?.[i]?.z ?? r.reik : 0)); R.zeg(o, deel, { yaw: r.yaw, pos: { x: q.x + d.x, y: q.y - HY, z: q.z + d.z } }); }
    const i = A.raak(g, voet, t, was, r); if (i >= 0 && !r.raakt[i]) {
      const p = held.pos(), a = g.yaw_, w = A.zij ? buiten(r.yaw, -Math.cos(a), Math.sin(a)) : { x: Math.sin(r.yaw), z: Math.cos(r.yaw) };
      const hoe = held.krijg('poot', { o, pos: { x: p.x - w.x * .3, y: p.y - (A.zij ? .6 : 0), z: p.z - w.z * .3 }, van: { x: -w.x, z: -w.z }, richt: w, schade: W.schade[r.st], weg: W.weg[r.st] }); if (hoe !== 'niets') r.raakt[i] = true; if (hoe === 'tijd') return this.vanSlag(o, R, W.wankel);
    }
    if (t >= A.T) this.klaar(o, R);
  },
  // zijn sprong. Hij zet zich af, vliegt in een boog naar waar jij straks bent, en tot vlak voor hij neerkomt (vast) stuurt hij nog bij. Dan slaat hij alles op de grond: wie eronder staat krijgt hem op zich, en daarna rolt de golf uit
  sprongStap(o, dt, R, held, g, staan) {
    const r = o.robot, S = W.sprong, was = r.kt, t = r.kt = was + dt * r.tempo, q = o.rb.translation(), y0 = r.y0 || 0, p = held.pos(), C = r.C; r.over = t > SLAGEN.schok.over; r.oog = glad(0, .4, t) * (1 - glad(1.6, 2.1, t));
    if (t < SPRONG.af) { staan(40); draai(o, g.yaw, S.keer, dt); }
    else if (t < SPRONG.neer) {
      if (was < SPRONG.af) { r.land = { x: q.x, z: q.z }; R.zeg(o, 'spring', { pos: { x: q.x, y: y0, z: q.z } }); } const T = Math.max(dt, (SPRONG.neer - t) / r.tempo + dt);
      if (T > S.vast) { const u = held.snel(), s = Math.hypot(u.x, u.z), k = s > .5 ? Math.min(s, W.kristal.voor) / s * T : 0, mx = p.x + u.x * k, mz = p.z + u.z * k, dx = mx - q.x, dz = mz - q.z, l = Math.hypot(dx, dz) || 1, e = Math.max(0, l - S.voor) / l; let x = q.x + dx * e, z = q.z + dz * e; { const a = x - C.x, c = z - C.z, m = C.r - 2.6, n = Math.hypot(a, c); if (n > m) { x = C.x + a * m / n; z = C.z + c * m / n; } } if (!R.muurTussen({ x: q.x, y: 1.6, z: q.z }, { x, y: 1.6, z })) r.land = { x, z }; }
      const X = klem((t + dt * r.tempo - SPRONG.af) / (SPRONG.neer - SPRONG.af), 0, 1), x = (r.land.x - q.x) / T, z = (r.land.z - q.z) / T, l = Math.hypot(x, z), n = l > S.snel ? S.snel / l : 1; zetV(o, x * n, z * n, klem((y0 + HY + 4 * SPRONG.hoog * X * (1 - X) - q.y) / dt, -30, 30)); draai(o, g.yaw, S.keer * .5, dt);
    } else { staan(60); if (t > 2.1) draai(o, g.yaw, W.naslag, dt); }
    o.rb.setRotation(yawQ(r.yaw), true); if (was < SPRONG.neer && t >= SPRONG.neer) {
      const pos = { x: q.x, y: y0, z: q.z }; zetV(o, 0, 0, -4); R.golven.push({ o, C, D: W.golf, p: pos, r: .8, t: 0, raak: false, n: R.golfN = (R.golfN || 0) + 1 }); R.zeg(o, 'stamp', { pos });
      const x = p.x - q.x, z = p.z - q.z, l = Math.hypot(x, z); if (l < S.raak && p.y - CFG.zweefhoogte - y0 < 1.8 && !(held.gepakt || held.omverT > 0 || held.vrijT > 0 || held.flauw || r.dashNa > 0 || held.aanval && held.aanval.fase !== 'vlucht')) { const d = l > .1 ? { x: x / l, z: z / l } : { x: -held.kijk.x, z: -held.kijk.z }; if (!held.kost(W.schade.schok, 'smijt', { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }, d)) held.valOm(d, ...W.weg.schok); }
    }
    if (t >= SLAGEN.schok.T) this.klaar(o, R);
  },
  // achter je aan rennen en slaan. Tot vlak voor de knal volgt hij je: wie alleen rent wordt geraakt, na een dash slaat het net achter je in (mikpunt). Alleen het laatste stuk van zijn tentakel raakt
  zweepStap(o, dt, R, held, g) {
    const r = o.robot, plof = r.st === 'klap' /* de zware klap van boven */, L_ = plof ? KLAP : ZWEEP, N_ = Math.min(r.slagen, L_.length), Z = plof ? W.klap : W.zweep, was = r.kt, t = r.kt = was + dt * r.tempo, q = o.rb.translation(), y0 = q.y - HY, p = held.pos(), i = L_.findIndex(([T], k) => k < N_ && t < T + .08), S = L_[i], eind = L_[N_ - 1][0]; r.over = t > eind + .08; r.oog = glad(0, .5, t) * (1 - glad(eind, eind + .4, t));
    if (S && t < S[0] - Z.vast * r.tempo) { /* mikken */ const T = (S[0] - t) / r.tempo, m = this.mikpunt(r, held, T, Z.marge), v = o.rb.linvel(), e = Math.min(T, .16) /* zover schuift hij zelf nog door: daarna remt hij af tot vlak achter je */, x = m.x - q.x - v.x * e, z = m.z - q.z - v.z * e, l = klem(Math.hypot(x, z), Z.min, Z.max); draai(o, Math.atan2(x, z), Z.keer, dt); (r.prik ??= [])[i] = { x: -S[2], y: r.weer ? klem(p.y - y0 - .3, 0, 2.4) : 0, z: l - S[3], l }; }
    else if (!S) draai(o, g.yaw, W.naslag, dt); this.jaag(o, dt, R, held, g, Z.bij, W.storm.snel, Z.om * (S && t > S[0] - .30 ? .25 : 1)); o.rb.setRotation(yawQ(r.yaw), true);
    if (S && r.prik?.[i]) { const [T] = S, L = r.prik[i].l, sx = Math.sin(r.yaw), sz = Math.cos(r.yaw); if (was < T && t >= T) R.zeg(o, plof ? 'dreun' : 'zweep', { yaw: r.yaw, ver: L, hoog: r.prik[i].y > .3, pos: { x: q.x + sx * L, y: y0 + r.prik[i].y, z: q.z + sz * L } });
      if (t > T - .03 && !r.raakt[i] && !(r.dashNa > 0) /* wie net gedasht heeft is op tijd weg */ && Math.abs(g.x) < Z.breed && g.z > (r.weer ? .4 : Math.min(L - Z.diep, 2.2)) && g.z < L + .4 && (r.weer || p.y - CFG.zweefhoogte - y0 < 1.7)) { const w = { x: sx, z: sz }, hoe = held.krijg('poot', { o, pos: { x: p.x - w.x * .3, y: p.y, z: p.z - w.z * .3 }, van: { x: -w.x, z: -w.z }, richt: w, schade: r.weer ? W.weer.schade : W.schade[r.st], weg: r.weer ? W.weer.weg : W.weg[r.st], om: r.weer }); if (hoe !== 'niets') r.raakt[i] = true; if (r.weer && hoe !== 'niets') R.zeg(o, 'afweer', { pos: { ...p } }); if (hoe === 'tijd') return this.vanSlag(o, R, W.wankel); } }
    if (t >= eind + Z.na) this.klaar(o, R);
  },
  // om je heen en achter je aan: tot op zoveel meter komt hij recht op je af, net zo snel als jij van hem af gaat, en verder glijdt hij opzij (om, m/s). Hij staat dus nooit stil
  jaag(o, dt, R, held, g, bij, max, om) {
    const r = o.robot, v = o.rb.linvel(), u = held.snel(), sx = Math.sin(g.yaw), sz = Math.cos(g.yaw), heen = (g.l - bij) * 4.5 + (u.x * sx + u.z * sz) * glad(bij - 1, bij + .2, g.l), a = klem(heen, -om, max), b = om * r.om * (1 - glad(bij + 1, bij + 5, g.l)); let [x, z] = R.binnen(o, sx * a + sz * b, sz * a - sx * b, 2.4); if (Math.hypot(x, z) < om * .5 && om > 1 && Math.abs(b) > 1) r.om *= -1; /* hij komt niet verder: dan de andere kant om */
    const dx = x - v.x, dz = z - v.z, l = Math.hypot(dx, dz), k = l > 1e-4 ? Math.min(1, W.grijp * dt / l) : 0; zetV(o, v.x + dx * k, v.z + dz * k);
  },
  // de laatste tel voor en tijdens een klap: rechtuit door, zonder over je heen te lopen
  recht(o, dt, R, g, held) { const r = o.robot, v = o.rb.linvel(), u = held.snel(), sx = Math.sin(r.yaw), sz = Math.cos(r.yaw), wil = g.z > 2.5 || g.z < -.5 || Math.abs(g.x) > 1.6 ? klem(u.x * sx + u.z * sz, W.door, W.volg) : .6, s = v.x * sx + v.z * sz, n = s + klem(wil - s, -30 * dt, 20 * dt), zij = (v.x * sz - v.z * sx) * Math.exp(-14 * dt), [x, z] = R.binnen(o, sx * n + sz * zij, sz * n - sx * zij, 2.4); zetV(o, x, z); },
  // met je mee glijden tot op zoveel meter: hij loopt in wat hij te ver weg is, en is net zo snel als jij van hem af gaat (tot max)
  mee(o, dt, R, held, g, bij, max) { const v = o.rb.linvel(), s = Math.hypot(v.x, v.z), u = held.snel(), wil = klem((g.l - bij) * 4.5 + Math.max(0, u.x * Math.sin(g.yaw) + u.z * Math.cos(g.yaw)) * glad(bij - .6, bij + .2, g.l), 0, max), n = s + klem(wil - s, -60 * dt, 80 * dt), [x, z] = R.binnen(o, Math.sin(g.yaw) * n, Math.cos(g.yaw) * n, 2.4); zetV(o, x, z); },
  // van slag: hij hangt voorover en doet even niets
  vanSlag(o, R, T) { const r = o.robot; r.wankelD = T; r.oog = 0; R.geef(o, W.pauze[0]); R.naar(o, 'wankel'); R.zeg(o, 'wankel'); },
  stampRaak(o) { o.robot.naT = Math.max(o.robot.naT, .3); },

  // ---------------- de kristalbommen ----------------
  // zijn arm gaat omhoog en alle kristallen zweven boven zijn hoofd, dan wijst hij naar je (1,72), en vanaf 2,0 schieten ze achter elkaar weg. Een schaduw jaagt achter je aan: waar die is als het raam begint, daar slaat het in
  gooiStap(o, dt, R, held, g, staan) {
    const r = o.robot, t = r.kt += dt * r.tempo, K = W.kristal, n = WERP.length, eind = WERP[n - 1][0], p = held.pos(), q = o.rb.translation(), y0 = r.y0 || 0, C = r.C; staan(24); draai(o, g.yaw, t > 1.4 ? 7 : 4, dt); /* hij blijft naar je wijzen */ o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, 1, t) * (1 - glad(eind, eind + .4, t)); r.over = t > eind + .1;
    const hand = k => { const [, ax, ay, az] = WERP[k], h = buiten(r.yaw, ax, az); return { x: q.x + h.x, y: q.y - HY + ay, z: q.z + h.z }; };
    if (r.mk < n && !r.mikt && t >= WERP[r.mk][0] - K.mik) { r.jaag ??= { x: p.x, z: p.z }; r.bom.push(r.mikt = { k: r.mk++, ...r.jaag, y: y0, mik: 0, t: 0, vast: false, los: false }); }
    if (r.jaag) { const m = this.mikpunt(r, held, K.raam), x = m.x - r.jaag.x, z = m.z - r.jaag.z, l = Math.hypot(x, z), w = Math.min(1, K.jaag * dt / (l || 1)); r.jaag.x += x * w; r.jaag.z += z * w; }
    const b = r.mikt; if (b) {
      const van = hand(b.k), T = WERP[b.k][0]; let { x, z } = r.jaag; { const a = x - C.x, c = z - C.z, l = Math.hypot(a, c), m = C.r - .6; if (l > m) { x = C.x + a * m / l; z = C.z + c * m / l; } } b.mik += dt; b.x = x; b.z = z; b.fl = klem(V.len(V.sub({ x, y: y0 + .3, z }, van)) / K.snel, ...K.vlucht); if ((T - t) / r.tempo + b.fl <= K.raam) { b.vast = true; r.mikt = null; }
    }
    for (const b of r.bom) if (b.vast && !b.los && t >= WERP[b.k][0]) { /* los! Staat er iets tussen, dan knalt het daarop */ const van = hand(b.k), d = V.sub({ x: b.x, y: y0 + .3, z: b.z }, van), l = V.len(d), m = R.muurVer(van, V.mul(d, 1 / l), l); if (m !== null && m < l - .8) { b.x = van.x + d.x * m / l; b.y = Math.max(y0, van.y + d.y * m / l - .3); b.z = van.z + d.z * m / l; b.fl *= m / l; } b.van = van; b.los = true; r.nr = b.k + 1; R.zeg(o, 'werp', { pos: { ...van } }); }
    if (t >= eind + .6) { Object.assign(r, { leeg: null, gaf: false, ruk: 0 }); R.naar(o, 'laad'); R.zeg(o, 'laad'); } /* en nu is hij leeg: opladen (kristalbuit.js) */
  },
  // waar ben je over T tellen, en waar mikt hij dan? Ren je, dan is het raak. Dash of sprint je, dan slaat het vlak achter je hielen in (marge): je ontsnapt op een haar
  mikpunt(r, held, T, net = 0) {
    const K = W.kristal, p = held.pos(), u = held.snel(), s = Math.hypot(u.x, u.z), D = Math.max(0, held.dashT), los = s > 3 && (r.dashNa > 0 || s > K.vlug), hard = Math.min(D || (s > K.vlug ? T : 0), T) /* zoveel tellen gaat hij nog zo hard */, ver = los ? s * hard + Math.min(s, held.renTop()) * (T - hard) : Math.min(s, K.voor) * T, x = s > .5 ? u.x / s : 0, z = s > .5 ? u.z / s : 0, marge = los ? net || K.straal + .2 + K.net : 0;
    return { los, marge, nx: p.x + x * ver, nz: p.z + z * ver, x: p.x + x * (ver - marge), z: p.z + z * (ver - marge) };
  },
  bomStap(o, dt, R, held) {
    const r = o.robot, K = W.kristal; r.dashNa = held.dashT > 0 ? K.na : Math.max(0, (r.dashNa || 0) - dt); /* waar een kristal insloeg knalt het nog een paar keer na. Dat doet geen pijn: het ligt altijd binnen de plek die net ontplofte */ if (r.na?.length) { for (const n of r.na) if ((n.t -= dt) <= 0) R.zeg(o, 'napof', { pos: n.pos, m: n.m }); r.na = r.na.filter(n => n.t > 0); } if (!r.bom?.length) return; const p = held.pos(), voet = p.y - CFG.zweefhoogte;
    /* dash je nadat hij gemikt heeft, dan buigt het kristal nog mee, tot vlak achter je */ for (const b of r.bom) if (b.vast) { const T = b.los ? b.fl - b.t : (WERP[b.k][0] - r.kt) / r.tempo + b.fl, m = this.mikpunt(r, held, Math.max(0, T)), snel = K.buig * (Math.hypot(b.x - p.x, b.z - p.z) < K.straal + .3 ? 4 : 1); let x = m.x - b.x, z = m.z - b.z, l = Math.hypot(x, z); if (l > snel * T) { /* geen tijd meer om achter je te komen: dan naar de dichtstbijzijnde rand */ const dx = b.x - m.nx, dz = b.z - m.nz, d = Math.hypot(dx, dz) || 1; x = m.nx + dx / d * m.marge - b.x; z = m.nz + dz / d * m.marge - b.z; l = Math.hypot(x, z); } if (m.los && l > .01) { const w = Math.min(1, snel * dt / l); b.x += x * w; b.z += z * w; } }
    for (const b of r.bom) {
      if (!b.los) { if (r.st !== 'gooi') { b.weg = true; r.mikt = null; } continue; } /* hij is gestoord voor hij kon schieten */ if ((b.t += dt) < b.fl) continue; b.weg = true; const slot = b.k === 4 || b.k === WERP.length - 1; R.zeg(o, 'ontplof', { slot, pos: { x: b.x, y: b.y, z: b.z } }); { const h0 = Math.atan2(b.x - p.x, b.z - p.z); [.09, .18, .28, ...(slot ? [.36, .45] : [])].forEach((T, i) => { const h = h0 + [.9, -1.0, .1, 1.7, -1.8][i], l = K.straal * [.75, .85, .95, .9, .9][i]; r.na.push({ t: T, m: .5 + .12 * i, pos: { x: b.x + Math.sin(h) * l, y: b.y, z: b.z + Math.cos(h) * l } }); }); } /* de laatste van een reeks knalt het hardst */
      const x = p.x - b.x, z = p.z - b.z, l = Math.hypot(x, z); if (l > K.straal + .2 || voet - b.y > K.hoog || held.gepakt || held.omverT > 0 || held.vrijT > 0 || held.flauw || held.aanval && held.aanval.fase !== 'vlucht') continue; const d = l > .1 ? { x: x / l, z: z / l } : { x: -held.kijk.x, z: -held.kijk.z }; if (!held.kost(W.schade.kristal, 'kristal', { x: p.x - d.x * .3, y: p.y - .4, z: p.z - d.z * .3 }, d)) held.valOm(d, ...W.weg.kristal);
    } if (r.bom.some(b => b.weg)) r.bom = r.bom.filter(b => !b.weg);
  },

  // ---------------- de greep ----------------
  greepStap(o, dt, R, held, g, staan) {
    const r = o.robot, H = W.greep, was = r.kt, q = o.rb.translation(), p = held.pos(), vast = held.gepakt?.o === o, wereld = a => { const b = buiten(r.yaw, a.x, a.z); return { x: q.x + b.x, y: q.y - HY + a.y, z: q.z + b.z }; }; if (r.fase !== 'haal') staan(34); r.over = r.fase !== 'haal';
    if (r.fase === 'haal') { // clip Veeg: allebei zijn armen omhoog, en dan een voor een opzij over je heen, eerst zijn linker en dan zijn rechter. Pas als hij je raakt pakt hij je vast
      const t = r.kt += dt * (was < H.mik ? H.tempo : H.sluit), laag = held.rolT > 0 || held.laag, T = H.zwaai[r.zw]; r.oog = glad(0, .5, t);
      /* zolang hij zwaait glijdt hij met je mee: wegrennen of dashen helpt niet. Rol je, dan is hij je even kwijt */ if (laag || t < .30) staan(r.vaart ? 22 : 34); else { draai(o, g.yaw, H.keer, dt); this.mee(o, dt, R, held, g, H.bij, H.volg); } o.rb.setRotation(yawQ(r.yaw), true);
      if (was < H.mik && t >= H.mik) R.zeg(o, 'haal');
      if (t >= T) { if (laag) { r.zw++; if (g.l < H.diep + 1.5) { r.onder++; R.zeg(o, 'mis', { onder: true, pos: { ...p } }); } } /* eronderdoor gerold */ else if (Math.abs(g.x) < H.breed && g.z > .5 && g.z < H.diep && p.y - CFG.zweefhoogte - (q.y - HY) < H.hoog && this.pakt(o, R, held)) return; else if (t >= T + .10) { r.zw++; R.zeg(o, 'mis'); } if (r.zw >= H.zwaai.length) r.fase = 'mis'; }
      return;
    }
    if (r.fase === 'mis') { r.oog = 0; r.kt += dt; if (r.kt >= H.T) { R.geef(o, W.pauze[0]); this.rust(o, R, r.onder >= H.zwaai.length ? H.onder : H.mis); } return; } // allebei ernaast: hij zwaait uit
    if (r.fase === 'uit') { r.kt += dt; r.oog = 0; if (r.kt > 4.35) this.klaar(o, R); return; }
    if (!vast) { this.vanSlag(o, R, .6); return; }
    // vast: tegen zich aan trekken, en steeds weer samenknijpen tot je los bent of hij je wegsmijt
    r.oog = 1; const G_ = held.gepakt; if (r.fase === 'trek') { r.kt += dt; if (r.kt >= 2.0) r.fase = 'houd'; } else if (r.fase === 'houd') { const op = r.leg % 2 === 0; r.kt += dt * (op ? 1 : -1); if (op ? r.kt >= 2.94 : r.kt <= 2.0) { r.leg++; r.kt = klem(r.kt, 2.0, 2.94); if (r.leg >= H.rondes) { r.fase = 'smijt'; r.kt = 2.94; } } for (const k of [2.19, 2.64]) if ((was - k) * (r.kt - k) < 0) { if (this.knijpt(o, R, held)) return; } } else r.kt += dt;
    const n = G_.druk || 0; if (n && r.kt > 1.3 && r.fase !== 'smijt') { r.los += n; r.ruk = 1; R.zeg(o, 'ruk', { pos: { ...p } }); } G_.druk = 0; r.los = Math.max(0, r.los - H.zak * dt); if (r.half_) r.los = Math.max(r.los, H.druk * .5); r.ruk = Math.max(0, (r.ruk || 0) - dt * 7);
    if (r.fase === 'trek') r.los = Math.min(r.los, H.druk * .45); /* terwijl hij je naar zich toe trekt kom je nog niet los */ if (!r.half_ && r.los >= H.druk * .5) { r.half_ = true; R.zeg(o, 'half', { pos: { ...p } }); } if (r.los >= H.druk) return this.losgerukt(o, R, held);
    if (r.fase === 'smijt' && r.kt >= LOS) { const d = { x: Math.sin(r.yaw), z: Math.cos(r.yaw) }; held.gepakt = null; held.vrijT = 0; r.fase = 'uit'; R.zeg(o, 'smijt', { pos: { ...p } }); if (!held.kost(W.schade.smijt, 'smijt', { x: p.x, y: p.y, z: p.z }, d)) held.valOm(d, ...W.weg.smijt); return; }
    const b = greepBij(r.kt), a = wereld(b), k = 1 - glad(0, .24, G_.sinds += dt), S = r.mis0, Y = yawQ(r.yaw); G_.t = 0; { const w = .07 * r.ruk; a.x += Math.sin(R.tijd * 75) * w; a.y += Math.sin(R.tijd * 58) * w; } /* hij rukt */ G_.pos = { x: a.x + S.x * k, y: Math.max(a.y, q.y - HY + .55) + S.y * k, z: a.z + S.z * k }; G_.q = maal(Y, b.q); { const f = V.rot(G_.q, { x: 0, y: 0, z: 1 }), l = Math.hypot(f.x, f.z); if (l > .2) held.kijk = { x: f.x / l, z: f.z / l }; }
  },
  pakt(o, R, held) {
    const r = o.robot; if (held.flauw || held.gepakt || held.omverT > 0 || held.vrijT > .3 || held.aanval && held.aanval.fase !== 'vlucht') return false; const p = held.pos(), q = o.rb.translation(), b = greepBij(VAST0), w = buiten(r.yaw, b.x, b.z); held.los(); held.aanvalWeg?.(); held.slag = held.steek = held.klap = held.blok = held.sliding = held.klim = held.vl = held.boog = held.duik = held.vastP = held.mantel = null; held.dashT = held.zijT = 0; held.verdoofT = 0; held.zweeft = false; if (held.rolT > 0 || held.laag) held.stopRol();
    r.mis0 = { x: p.x - q.x - w.x, y: p.y - (q.y - HY) - b.y, z: p.z - q.z - w.z }; held.gepakt = { o, t: 0, max: .3, sinds: 0, druk: 0, pos: { ...p }, q: yawQ(Math.atan2(held.kijk.x, held.kijk.z)) }; r.fase = 'trek'; r.kt = VAST0; R.zeg(o, 'pak', { pos: { ...p } }); return true;
  },
  // hij knijpt. Geeft terug of het je dood werd
  knijpt(o, R, held) { const p = held.pos(), d = { x: Math.sin(o.robot.yaw), z: Math.cos(o.robot.yaw) }, G_ = held.gepakt; held.vrijT = 0; R.zeg(o, 'knijp', { pos: { ...p } }); if (held.leven <= W.schade.knijp) held.gepakt = null; if (!held.kost(W.schade.knijp, 'knijp', { ...p }, d)) { held.gepakt = G_; return false; } this.rust(o, R, 1.2); R.geef(o, 1); return true; },
  // losgerukt: je snijdt je los uit zijn tentakels en springt eraf. Hij is versuft
  losgerukt(o, R, held) {
    const r = o.robot, p = held.pos(), q = o.rb.translation(), l = Math.hypot(p.x - q.x, p.z - q.z) || 1, d = { x: (p.x - q.x) / l, z: (p.z - q.z) / l }; held.gepakt = null; held.vrijT = 1; this.vanSlag(o, R, W.greep.suf); R.zeg(o, 'los', { pos: { ...p } }); R.w.tref(o, 'slag', { x: -d.x, y: 0, z: -d.z }, .5);
    held.kijk = { x: -d.x, z: -d.z }; held.front = { ...held.kijk }; Object.assign(held, { opGrond: false, grond: null, luchtT: CFG.coyote, gesprongen: true, kort: false, zweeft: false, sprongT: 0, saltoT: .75, sprong: 'salto', kijkSlot: .5, dubbel: true, luchtDash: true }); held.lijf.setLinvel({ x: d.x * 4.6, y: 3.6, z: d.z * 4.6 }, true); held.ev.push({ t: 'flip' });
  },

  // ---------------- geraakt en dood ----------------
  geraakt(o, soort, d, R) { const r = o.robot; if (R.tijd - r.klapT > 4) r.klappen = 0; r.klappen++; r.klapT = R.tijd; if (r.st === 'praat') { r.naT = .2; R.naar(o, 'loop'); return; } /* sla je hem midden in zijn verhaal, dan is hij uitgepraat */ },
  verdoof(o, T, R) { this.laatHeld(o, R.w.held); this.vanSlag(o, R, T); },
  valt(o, soort, d, R) { const r = o.robot; this.laatHeld(o, R.w.held); if (r.buit.kristal.st !== 'weg') { R.zeg(o, 'buitTerug', { pos: { ...r.buit.rb.translation() } }); this.buitWeg(r.buit, R); } r.oog = 0; r.bom = []; r.puin = []; r.na = []; r.d = { x: d.x, z: d.z }; for (let i = 1; i < o.rb.numColliders(); i++) o.rb.collider(i).setEnabled(false); },
  sterf(o, dt, R, held) { const r = o.robot, y = mix(HY, .85, glad(.70, 1.75, r.t)) + (r.y0 || 0), q = o.rb.translation(); zetV(o, 0, 0, klem((y - q.y) / dt * .5, -4, 1)); o.rb.setRotation(yawQ(r.yaw), true); if (held.aanval?.o === o) { r.losT = r.t; return; } if (r.t > Math.max(2.55, (r.losT ?? -9) + .45) && !(r.t < 14 && this.sterfNog?.()) /* eerst zegt hij nog wat */) { r.losT = undefined; R.breek(o, r.d, 9); } },
  // wat er van hem overblijft: een regen van kristallen
  stukken() { return [...Array(18)].map((_, i) => { const h = i * 2.4, l = .25 + (i * 7 % 11) * .12, s = .5 + (i * 5 % 7) * .11; return [kegel(.10 * s, .02, .62 * s, ['#3fd6f2', '#8df3ff', '#6a3fa0', '#c9a14a'][i % 7 > 4 ? 2 + i % 2 : i % 2], [0, 0, 0], [0, 0, 0], 5), [Math.sin(h) * l, -.3 + (i % 5) * .16, .2 + Math.cos(h) * l], .08 * s, h, i * .8]; }); },

  // ---------------- wat je ziet: octopusbeeld.js ----------------
  bouw() { return this.maakBeeld ? this.maakBeeld() : null; },
  beeld(o, M, dt, tijd) { M.beeld(o, dt, tijd); }
};
const maal = (a, b) => ({ x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z });
