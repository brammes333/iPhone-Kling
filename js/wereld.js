// De testwereld als data. Dezelfde lijst gaat als wereld.json naar Unity. p = midden, s = afmetingen, r = [helling om x, draai om y] in graden
import { LEVEN, LevenRegels, geefLeven } from './leven.js';
import { CIRKELS, MUUR } from './robotwaarden.js';
const B = [], add = (p, s, r = [0, 0], k = 'blok') => B.push({ p, s, r, k });
add([0, -1, 0], [170, 2, 170], [0, 0], 'vloer');
// hellingen 20 en 35 graden naar een plateau van 4 m
add([-17, 4 - .3, 26], [14, .6, 8], [0, 0], 'plateau'); for (const x of [-22.5, -11.5]) for (const z of [23.5, 28.5]) add([x, 1.7, z], [.9, 3.4, .9], [0, 0], 'poot');
const helling = (x, z1, h, gr, b) => { const a = gr * Math.PI / 180, l = h / Math.sin(a), d = .6; add([x, h / 2 - Math.cos(a) * d / 2, z1 - h / Math.tan(a) / 2 + Math.sin(a) * d / 2], [b, d, l], [-gr, 0], 'helling'); };
helling(-20.5, 22, 4, 20, 5); helling(-13.5, 22, 4, 35, 5);
// trap: treden van 25 cm
for (let i = 0; i < 12; i++) add([12 + i * .0, (i + 1) * .125, 14 + i * .42], [5, (i + 1) * .25, .42], [0, 0], 'trede'); add([12, 1.5, 21.3], [5, 3, 5.0], [0, 0], 'blok');
// lage doorgang: alleen rollend
add([0, 1.65, 13], [6, 1.1, 5], [0, 0], 'laag'); for (const x of [-2.6, 2.6]) add([x, .55, 13], [.8, 1.1, 5], [0, 0], 'poot');
// sprongblokken, 1,8 m hoger per stap
[[20, 1.8, 0], [25.5, 3.6, 2.5], [31, 5.4, -1], [36.5, 7.2, 2]].forEach(([x, h, z]) => add([x, h / 2, z], [3.6, h, 3.6], [0, 0], 'blok'));
// luchtdash-gat
add([-24, 1.5, -6], [6, 3, 6]); add([-24, 1.5, -20.5], [6, 3, 6]); add([-24, 1.5, -35], [6, 3, 6]);
// toren om vanaf te zweven
add([0, 9, 62], [9, 18, 9], [0, 0], 'toren'); add([0, 4, 55.5], [6, 8, 4], [0, 0], 'blok');
// boog om tegenaan te haken
add([34, 6, -26], [1.6, 12, 1.6], [0, 0], 'poot'); add([34, 6, -40], [1.6, 12, 1.6], [0, 0], 'poot'); add([34, 12.6, -33], [1.8, 1.2, 17], [0, 0], 'plateau');
// --- bewegingshoek (stap 1): alles ten oosten van x = 44 ---
// valtoren: platforms van 0,8 2 4 7 en 10 m, aan de oostkant loop je eraf
[[.8, -34], [2, -29], [4, -24], [7, -19], [10, -14]].forEach(([h, z]) => add([50, h / 2, z], [8, h, 5], [0, 0], 'oefen'));
// sprongmuren van 1,6 2,2 en 3 m: volleybalsprong
[[48, 1.6], [54, 2.2], [60, 3]].forEach(([x, h]) => add([x, h / 2, 8], [4, h, 3], [0, 0], 'oefen'));
// laag blok en een gat van 5 m: sprong op een been
add([66, .45, 6], [4, .9, .5], [0, 0], 'oefen'); add([48, .75, 21], [5, 1.5, 6], [0, 0], 'oefen'); add([48, .75, 32], [5, 1.5, 6], [0, 0], 'oefen');
// katsprong: gat van 3,4 m naar een hogere muur
add([56, .75, 21], [5, 1.5, 6], [0, 0], 'oefen'); add([56, 2, 28.9], [5, 4, 3], [0, 0], 'oefen');
// precisie: drie smalle randen van 30 cm
add([64, .75, 21], [5, 1.5, 6], [0, 0], 'oefen'); [26.4, 29.0, 31.8].forEach(z => add([64, .75, z], [2.4, 1.5, .3], [0, 0], 'rand')); add([64, .75, 37], [5, 1.5, 6], [0, 0], 'oefen');
// zeven lage balken: looppassprongen
for (let i = 0; i < 7; i++) add([72, .175, 4 + i * 3.5], [4, .35, .3], [0, 0], 'rand');
// --- evenwichtshoek (deel 1): alles ten westen van x = -40. Trappen lopen omhoog naar +z
const trap = (x, z, n, h, d, b, plat = 5) => { for (let i = 0; i < n; i++) add([x, (i + 1) * h / 2, z + (i + .5) * d], [b, (i + 1) * h, d], [0, 0], 'trede'); add([x, n * h / 2, z + n * d + plat / 2], [b, n * h, plat], [0, 0], 'oefen'); };
trap(-45, 0, 12, .17, .29, 4); trap(-52, 0, 12, .25, .25, 4); trap(-62, 0, 40, .20, .34, 6, 8); // gewoon 17/29, steil 25/25, lang 20/34
const diep = (x, z, h, ds, b, plat) => { let q = z; ds.forEach((d, i) => { add([x, (i + 1) * h / 2, q + d / 2], [b, (i + 1) * h, d], [0, 0], 'trede'); q += d; }); add([x, ds.length * h / 2, q + plat / 2], [b, ds.length * h, plat], [0, 0], 'oefen'); };
diep(-70, 0, .20, Array(9).fill(.90), 5, 6); diep(-77, 0, .25, Array(7).fill(1.5), 5, 6); diep(-77, -26, .22, [.34, .9, .5, 1.4, .3, .7, 1.1, .3, 1.7, .6], 5, 5); // diep 20/90, heel diep 25/150, en een met wisselende dieptes: steensprong

// balken van 40, 20 en 10 cm breed, 1,2 m boven de grond
[[-44, .4], [-49, .2], [-54, .1]].forEach(([x, b]) => { add([x, .6, -8], [3, 1.2, 4], [0, 0], 'oefen'); add([x, 1.1, -15], [b, .2, 10], [0, 0], 'rand'); add([x, .6, -22], [3, 1.2, 4], [0, 0], 'oefen'); for (const z of [-12.5, -17.5]) add([x, .5, z], [Math.min(.3, b), 1, .3], [0, 0], 'poot'); });
add([-60, .25, -10.05], [1.2, .5, 1.6], [0, 0], 'oefen'); add([-60, .16, -13], [.6, .32, .24], [0, 0], 'poot');
// --- klimwand vlak bij het begin, 6 breed en 8 hoog, en twee gladde muren tegenover elkaar
add([-6.5, 4, 9.6], [6, 8, 1.2], [0, 0], 'klim'); for (const x of [20, 24]) add([x, 5, -26], [.8, 10, 5], [0, 0], 'oefen');
// borden om op te mikken, op 16 en 31 meter van het kleine spul
add([-6, 1.5, -19], [2.4, 3, .4], [0, 0], 'doel'); add([-6, 2.5, -34], [4, 5, .4], [0, 0], 'doel');
// de muur in de cirkel van de neushoorn: hier rent hij zich suf
add(MUUR.p, MUUR.s, [0, 0], 'blok');
export const BLOKKEN = B;
// Klimobjecten: alleen hier kan hij klimmen. p = midden onder op de wand, n = kant waar de wand heen kijkt, e = naar rechts als je ervoor staat.
// Een rots: u = opzij, y = hoogte, dy = van het midden tot de bovenkant, s = groot (hele hand), richel (vier vingers) of klein (vingertoppen)
export const WANDEN = []; {
  let z = 11; const rnd = () => (z = z * 16807 % 2147483647) / 1073741823.5 - 1, DY = { groot: .075, richel: .035, klein: .036 }, wand = (p, nx, nz, b, top) => { const W = { p, n: { x: nx, z: nz }, e: { x: nz, z: -nx }, b, top, g: [] }; WANDEN.push(W); return (u, y, s) => W.g.push({ u: u + rnd() * .045, y: y + rnd() * .035, dy: DY[s], s, d: rnd() * 3.1 }); };
  const om = ['groot', 'richel', 'groot', 'klein', 'richel'], kolom = (zet, u, van, tot, f = () => 0, soort = om) => { let i = 0; for (let y = van; y < tot; y += .24, i++) zet(u + (i % 2 ? .25 : -.25) + f(y), y, soort[i % soort.length]); };
  const k = wand([-6.5, 0, 9], 0, -1, 6, 8); kolom(k, -2.15, .34, 7.8, () => 0, ['groot', 'groot', 'richel', 'groot']); // links: makkelijk recht omhoog
  kolom(k, -.55, .34, 2.75); for (let i = 0; i < 4; i++) { k(-.05 + i * .44, 2.72 + (i % 2) * .16, i % 2 ? 'richel' : 'groot'); k(.10 + i * .46, 1.42 + (i % 2) * .2, i % 2 ? 'klein' : 'richel'); } kolom(k, .85, 3.12, 7.8); // midden: omhoog, opzij en weer omhoog
  kolom(k, 2.3, .34, 3.45); kolom(k, 2.3, 4.95, 7.8); // rechts: een gat van anderhalve meter
  const t = wand([-4.5, 0, 62], -1, 0, 9, 18); kolom(t, 0, .34, 17.8, y => Math.sin((y - 1.9) * .5) * 1.1); // rotsbaan langs een kant van de toren
}
// ankers: vast in de lucht
export const ANKERS = [[0, 10, -16], [0, 11, -28], [2, 12, -40], [-2, 13, -52], [12, 9, 40], [-10, 14, 46], [6, 22, 54], [-24, 11, -13], [34, 11.6, -33]];
// Materialen: dichtheid in kg/m3, wrijving, stuiter, rolweerstand. Massa = dichtheid x inhoud x vulling (een krat is vooral lucht).
export const STOFFEN = {
  hout: { naam: 'hout', dichtheid: 600, wrijving: .55, stuiter: .12, rol: .12 }, steen: { naam: 'steen', dichtheid: 2400, wrijving: .75, stuiter: .04, rol: .10 },
  metaal: { naam: 'metaal', dichtheid: 7800, wrijving: .35, stuiter: .18, rol: .06 }, rubber: { naam: 'rubber', dichtheid: 1100, wrijving: .90, stuiter: .72, rol: .22 }, stof: { naam: 'stof', dichtheid: 200, wrijving: .80, stuiter: 0, rol: 2.5 }, zand: { naam: 'zand', dichtheid: 1600, wrijving: .85, stuiter: 0, rol: 2.8 }
};
export const MAX_LOS = 80;
// losse voorwerpen: naam, vorm (doos s=[x,y,z] / bal s=[straal] / cil s=[straal, hoogte]), stof, vulling, plek, r = [om x, om y, om z] in graden
export const HOOP = [-2.2, -6.8]; // midden van de hoop kleine spullen
export const LOS = []; const zet = (k, vorm, s, stof, vul, p, r = [0, 0, 0]) => LOS.push({ k, vorm, s, stof, vul, p, r });
const krat = (p, s = 1, r) => zet('Krat', 'doos', [s, s, s], 'hout', .055, p, r), HE = .01;
// houthoek: kratten en een balspel ernaast
for (let y = 0; y < 3; y++) for (let x = 0; x < 3 - y; x++) krat([9 + x * 1.06 + y * .53, .5 + y * (1 + HE), 6]);
krat([-12.4, .7, 6.5], 1.4); krat([-17, 4.5, 26]);
zet('Bal', 'bal', [1], 'rubber', .006, [-12, 1, 1.5]); zet('Bal', 'bal', [.6], 'rubber', .024, [-14, 4.6, 27]);
// proefstrook: van elk materiaal een blok en een bal van dezelfde maat
[['hout', .12, .21], ['steen', 1, 1], ['metaal', .03, .03], ['rubber', .07, .11], ['stof', 1, 1]].forEach(([st, vb, vk], i) => { zet(st === 'stof' ? 'Zak' : 'Blok', 'doos', [.7, .7, .7], st, vb, [7 + i * 1.9, .35, -7]); zet('Bal', 'bal', [.35], st, vk, [7 + i * 1.9, .35, -9]); });
// steenhoek: toren van blokken
for (let y = 0; y < 4; y++) zet('Steenblok', 'doos', [.8, .6, .8], 'steen', .16, [-7.5, .3 + y * (.6 + HE * .3), 17], [0, y * 9, 0]);
// dominorij van planken
for (let i = 0; i < 14; i++) { const h = i / 13 * 1.5; zet('Plank', 'doos', [.9, 1.7, .16], 'hout', .30, [-15 + 6 * Math.sin(h) * .6, .85, -7 - i * .95], [0, i * 4, 0]); }
// metaalhoek: vaten als piramide
for (let y = 0; y < 3; y++) for (let x = 0; x < 3 - y; x++) zet('Vat', 'cil', [.36, 1], 'metaal', .009, [13 + x * .78 + y * .39, .5 + y * (1 + HE), -16]);
// rubberhoek: stapel banden
for (let y = 0; y < 5; y++) zet('Band', 'cil', [.55, .32], 'rubber', .13, [7, .16 + y * (.32 + HE * .3), -16]);
// stofhoek: zakken
for (let y = 0; y < 2; y++) for (let x = 0; x < 3 - y; x++) zet('Zak', 'doos', [.9, .42, .6], 'stof', 1, [16.6, .21 + y * .43, 6.5 + x * .68 + y * .34]);
// boomstammen op het plateau
zet('Stam', 'cil', [.32, 2.4], 'hout', .22, [-17, 4.33, 28.2], [0, 0, 90]); zet('Stam', 'cil', [.32, 2.4], 'hout', .22, [-17, 4.33, 29], [0, 0, 90]);
// wiebelplank: rust op een bol en veert terug. Staat hij erop, dan zakt hij aan die kant
zet('Wiebelplank', 'doos', [.9, .12, 4], 'hout', .62, [-60, .44, -13]); LOS.at(-1).wip = { veer: 9000, demp: 520 };
// klein spul vlak bij het begin: licht genoeg om met een hand boven zijn hoofd te slingeren. Verderop staan twee borden om op te mikken
{ /* Don Smolder (donplek.js) heeft ze van zijn plek gegooid: een slordige hoop. [soort, x, y, z vanaf HOOP, draaiing als quaternion], uitgerekend door ze te laten vallen */
  const D = { 'Houten bal': ['bal', [.15], 'hout', .95], Rubberbal: ['bal', [.125], 'rubber', .22], Kratje: ['doos', [.4, .4, .4], 'hout', .21], Zandzak: ['doos', [.35, .20, .25], 'zand', .43], Steen: ['bal', [.11], 'steen', .97], Tonnetje: ['cil', [.15, .4], 'hout', .59] };
  for (const [k, x, y, z, ...q] of [['Kratje', -.213, .204, -.086, 0, .198, 0, .98], ['Kratje', .252, .204, .066, 0, -.252, 0, .968], ['Tonnetje', -.475, .154, 1.785, -.324, -.52, -.628, .479], ['Tonnetje', .023, .553, -.038, .652, .203, -.273, .678], ['Zandzak', .352, .503, .111, .01, .374, -.007, .927], ['Zandzak', -.559, .179, .086, .143, .143, .692, .692], ['Houten bal', -.437, .551, -.094, 0, 0, 0, 1], ['Steen', .30, .114, -.36, 0, 0, 0, 1], ['Houten bal', .55, .154, .42, 0, 0, 0, 1], ['Rubberbal', -.42, .129, .55, 0, 0, 0, 1], ['Steen', -.72, .114, -.34, 0, 0, 0, 1], ['Rubberbal', .95, .129, -.10, 0, 0, 0, 1]]) { zet(k, ...D[k], [HOOP[0] + x, y, HOOP[1] + z]); LOS.at(-1).q4 = q; }
}
// oefenpop: staat met een veer op zijn voet. Na een klap veert hij terug, bij een kill valt hij om en staat hij even later weer op. Een staat er vlak bij het begin, drie bij elkaar op een open plek
for (const [x, z] of [[3, 4.5], [1, 26.2], [.25, 27.5], [1.75, 27.5]]) { zet('Pop', 'cil', [.22, 1.6], 'hout', .82, [x, .86, z]); LOS.at(-1).pop = { veer: 6200, demp: 300, voet: .80, stuw: 3.4 }; }
// in de cirkel van de muizen: klein spul om rond te slingeren, twee bij elkaar op drie plekken. Altijd achteraan in de lijst
{ const C = CIRKELS.find(c => c.id === 'muis'), naar = Math.atan2(-C.x, -C.z); [['Kratje', 'doos', [.4, .4, .4], .21], ['Tonnetje', 'cil', [.15, .4], .59], ['Houten bal', 'bal', [.15], .95]].forEach(([k, vorm, s, vul], i) => { const a = naar + [.5, 2.6, -1.6][i]; for (const j of [-1, 1]) { zet(k, vorm, s, 'hout', vul, [C.x + Math.sin(a) * 10 + Math.cos(a) * .4 * j, vorm === 'bal' ? s[0] : s[1] / 2, C.z + Math.cos(a) * 10 - Math.sin(a) * .4 * j], [0, j * 14, 0]); LOS.at(-1).bij = 'muis'; } }); }
export const START = { x: 0, y: 0, z: 0 };

const rad = Math.PI / 180;
export function quat([a, b, c = 0]) { const [sx, cx, sy, cy, sz, cz] = [a, b, c].flatMap(g => [Math.sin(g * rad / 2), Math.cos(g * rad / 2)]); return { x: sx * cy * cz + cx * sy * sz, y: cx * sy * cz - sx * cy * sz, z: cx * cy * sz - sx * sy * cz, w: cx * cy * cz + sx * sy * sz }; } // volgorde Y, X, Z
// klein: een hand, boven zijn hoofd. Middel: twee handen, kogelslingeren. Zwaar: hij wordt erheen getrokken
export const soortVan = (m, mx) => m <= 20 && mx <= .46 ? 'klein' : m <= 110 ? 'middel' : 'zwaar';
export function reken(o) {                          // alles wat uit vorm en stof volgt, dus nergens een uitzondering per voorwerp
  const m = STOFFEN[o.stof], [a, b, c] = o.s; o.inhoud = o.vorm === 'doos' ? a * b * c : o.vorm === 'bal' ? 4.18879 * a ** 3 : Math.PI * a * a * b; o.m = Math.round(m.dichtheid * o.inhoud * o.vul * 10) / 10;
  o.half = o.vorm === 'doos' ? Math.max(a, c) / 2 : a; o.hy = o.vorm === 'doos' ? b / 2 : o.vorm === 'bal' ? a : b / 2; o.vlak = o.vorm === 'doos' ? Math.max(a, c) * b : o.vorm === 'bal' ? Math.PI * a * a : 2 * a * b; { const q = o.q4, l = q && Math.hypot(...q); o.q = q ? { x: q[0] / l, y: q[1] / l, z: q[2] / l, w: q[3] / l } : quat(o.r); } o.mx = o.vorm === 'doos' ? Math.max(a, b, c) : o.vorm === 'bal' ? 2 * a : Math.max(2 * a, b); o.soort = soortVan(o.m, o.mx); return o;
}

// De levende wereld: vaste blokken, losse voorwerpen, luchtstoten, klappen en terugzetten
export class Wereld {
  constructor(R, g) {
    this.R = R; const w = this.world = new R.World({ x: 0, y: -g, z: 0 }), M = R.CoefficientCombineRule; /* na elke stap loopt Rapier alle vormen van de hele stad na, voor het geval een zacht lichaam gescheurd is. Die zijn hier niet: dat scheelt bijna een kwart van de rekentijd */ w.mapNewSoftBodies = () => {}; this.opHandle = new Map(); this.ev = [];
    const vast = w.createRigidBody(R.RigidBodyDesc.fixed()); for (const b of B) { b.q = quat(b.r); w.createCollider(R.ColliderDesc.cuboid(b.s[0] / 2, b.s[1] / 2, b.s[2] / 2).setTranslation(...b.p).setRotation(b.q).setFriction(.9).setFrictionCombineRule(M.Min).setRestitution(0).setRestitutionCombineRule(M.Max), vast); }
    this.los = LOS.slice(0, MAX_LOS).map(o => this.maak({ ...o }));
  }
  maak(o) {
    const R = this.R, M = R.CoefficientCombineRule, m = STOFFEN[o.stof]; reken(o); const [a, b, c] = o.s;
    o.rb = this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...o.p).setRotation(o.q).setCcdEnabled(true).setLinearDamping(.02).setAngularDamping(m.rol)); const d = o.pop ? R.ColliderDesc.capsule(.40, .19).setTranslation(0, .12, 0) : o.vorm === 'doos' ? R.ColliderDesc.cuboid(a / 2, b / 2, c / 2) : o.vorm === 'bal' ? R.ColliderDesc.ball(a) : R.ColliderDesc.cylinder(b / 2, a);
    o.col = this.world.createCollider(d.setMass(o.m).setFriction(m.wrijving).setFrictionCombineRule(M.Min).setRestitution(m.stuiter).setRestitutionCombineRule(M.Max), o.rb); if (o.pop) { const q = this.world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(o.p[0], o.p[1] - o.pop.voet, o.p[2])); this.world.createImpulseJoint(R.JointData.spherical({ x: 0, y: 0, z: 0 }, { x: 0, y: -o.pop.voet, z: 0 }), q, o.rb, true); o.arm = this.world.createCollider(R.ColliderDesc.cuboid(.40, .05, .05).setTranslation(0, .34, 0).setMass(0).setFriction(.5), o.rb); o.pop = { ...o.pop, om: 0, k: 1 }; geefLeven(o); } if (o.wip) { const p = this.world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(...o.p)); this.world.createImpulseJoint(R.JointData.spherical({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }), p, o.rb, true); o.rb.setCanSleep?.(false); } o.v0 = { x: 0, y: 0, z: 0 }; this.opHandle.set(o.rb.handle, o); return o;
  }
  // terugverende plank: het moment hoort bij hoe scheef hij staat
  wip(o) { const q = o.rb.rotation(), w = o.rb.angvel(), s = q.w < 0 ? -2 : 2, dt = this.world.timestep, k = o.wip; o.rb.applyTorqueImpulse({ x: (-k.veer * q.x * s - k.demp * w.x) * dt, y: (-k.veer * 2 * q.y * s - k.demp * 2 * w.y) * dt, z: (-k.veer * .5 * q.z * s - k.demp * .5 * w.z) * dt }, true); }
  // oefenpop: een veer in zijn voet zet hem rechtop. Is hij omgevallen, dan ligt hij even en komt de veer rustig terug
  popStap(o) {
    const P = o.pop, dt = this.world.timestep, q = o.rb.rotation(), w = o.rb.angvel(), s = q.w < 0 ? -2 : 2; this.levenStap(o, dt); if (P.om > 0) { P.om -= dt; if (P.om <= 0) { P.om = 0; o.leven.nu = o.leven.vol; } P.k = 0; const op = 1 - 2 * (q.x * q.x + q.z * q.z); if (op < .32) P.neer = true; if (P.neer && op > (P.op ?? 1)) { const v = o.rb.linvel(), h = a => ({ x: a.x * .5, y: a.y * .5, z: a.z * .5 }); o.rb.setAngvel(h(w), true); o.rb.setLinvel(h(v), true); } P.op = op; /* ligt hij, dan stuitert hij niet weer overeind */ } else P.k = Math.min(1, P.k + dt / .9); if (o.rb.isSleeping() && P.k >= 1) return;
    const scheef = Math.hypot(q.x, q.z), k = P.veer * P.k * (1 + .5 * scheef), d = P.om ? 60 : P.demp * (1 + 5 * (1 - P.k) + (scheef > .4 ? 1.6 : 0)); o.rb.applyTorqueImpulse({ x: (-k * q.x * s - d * w.x) * dt, y: (-900 * q.y * s - 90 * w.y) * dt, z: (-k * q.z * s - d * w.z) * dt }, true);
  }
  popKlap(o, d, kracht = 1, om = false) { const P = o.pop; if (P.om) return; const s = P.stuw * Math.min(1.5, kracht) * (om ? 1.25 : 1), l = Math.hypot(d.x, d.z) || 1, w = o.rb.angvel(), n = { x: w.x * .3 + d.z / l * s, y: w.y - .8, z: w.z * .3 - d.x / l * s }, r = o.rb.rotation(), u = { x: 2 * (r.x * r.y - r.w * r.z) * P.voet, y: (1 - 2 * (r.x * r.x + r.z * r.z)) * P.voet, z: 2 * (r.y * r.z + r.w * r.x) * P.voet }; o.rb.setAngvel(n, true); o.rb.setLinvel({ x: n.y * u.z - n.z * u.y, y: n.z * u.x - n.x * u.z, z: n.x * u.y - n.y * u.x }, true); /* hij draait om zijn voet */ if (om) { P.om = LEVEN.ligt; P.neer = false; P.op = 1; this.ev.push({ t: 'popOm', o }); } }
  stuiter(o) { return STOFFEN[o.stof].stuiter; }
  // kapot: het ding is 10 s weg en staat dan weer op zijn plek. De stukken zelf zijn alleen beeld (effecten.js)
  breek(o, richt, klap, v, vaart) { if (vaart && o.broos) this.sleep(o, vaart); const q = o.rb.translation(), r = o.rb.rotation(); this.ev.push({ t: 'kapot', o, p: { x: q.x, y: q.y, z: q.z }, q: { x: r.x, y: r.y, z: r.z, w: r.w }, richt, klap, v: { ...v }, vaart }); o.stuk = 10; o.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); o.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); o.rb.setTranslation({ x: o.p[0], y: -200, z: o.p[2] }, true); o.rb.setEnabled(false); }
  // rent hij in volle vaart door een broze kist, dan slaan de brokken ook de broze kisten vlak daarachter stuk, op het moment dat ze er zijn
  sleep(o, w) { const q = o.rb.translation(), l = Math.hypot(w.x, w.z), x = w.x / l, z = w.z / l; for (const a of this.los) if (a !== o && a.broos && !(a.stuk > 0) && !a.val) { const b = a.rb.translation(), ver = (b.x - q.x) * x + (b.z - q.z) * z, zij = Math.abs((b.x - w.px) * z - (b.z - w.pz) * x); if (ver > .6 && ver < 2.8 && zij < a.half + .5) a.val = { t: (ver - .5) / (l + 3), w }; } }
  heel(o) { o.stuk = 0; o.val = null; o.rb.setEnabled(true); this.zetTerug(o); o.nieuw = true; }
  stukken(held) { for (const o of this.los) if (o.val) { if (o.stuk > 0) o.val = null; else if ((o.val.t -= this.world.timestep) <= 0) { const w = o.val.w, l = Math.hypot(w.x, w.z), p = held?.pos(); o.val = null; this.breek(o, { x: w.x / l, y: .25, z: w.z / l }, 14, { x: 0, y: 0, z: 0 }, { ...w, px: p?.x ?? w.px, pz: p?.z ?? w.pz }); } } else if (o.stuk > 0) { o.stuk -= this.world.timestep; if (o.stuk <= 0) { const p = held?.pos(); if (p && Math.hypot(p.x - o.p[0], p.z - o.p[2]) < o.half + .7 && Math.abs(p.y - o.p[1]) < o.hy + 1.4) o.stuk = .3; else this.heel(o); } } } // staat hij er zelf, dan wacht het nog even
  grip(o) { return Math.min(.9, STOFFEN[o.stof].wrijving); }
  van(rb) { return rb ? this.opHandle.get(rb.handle) : undefined; }
  stap(held) {                                       // snelheden van voor de botsing bewaren, dan weten we na afloop wie wie raakte
    for (const o of this.los) if (!o.rb.isSleeping()) o.v0 = o.rb.linvel(); else o.v0.x = o.v0.y = o.v0.z = 0;
    for (const o of this.los) if (o.wip) this.wip(o); else if (o.pop) this.popStap(o); this.stukken(held); this.vijanden?.stap(held); if (this.riool?.aan) this.riool.stap(held, this.world.timestep); this.stun?.stap(held, this.world.timestep); this.world.step(); held?.naStap(this); this.vijanden?.naStap(held); this.tik = (this.tik || 0) + 1;
    if (this.tik % 6 === 0) for (const o of this.los) { if (o.stuk > 0 || o.rb.isSleeping()) continue; const q = o.rb.translation(); if (q.y > -.03 || q.y < -2 || Math.abs(q.x) > 84 || Math.abs(q.z) > 84) continue; const v = o.rb.linvel(); o.rb.setTranslation({ x: q.x, y: Math.min(o.hy, o.half) + .03, z: q.z }, true); o.rb.setLinvel({ x: v.x * .3, y: 0, z: v.z * .3 }, true); } // hard in de vloer geslagen: meteen weer erbovenop
    if (this.tik % 60 === 0 && held) { const p = held.pos(); for (const o of this.los) { const q = o.rb.translation(), v = o.rb.linvel(); if (q.y < -30 && !(o.stuk > 0)) this.zetTerug(o); } }
  }
  // luchtstoot: druk x oppervlak = impuls. Lichte dingen vliegen, zware verroeren niet. richt = null: alle kanten op
  stoot(p, richt, druk, bereik) {
    for (const o of this.los) { if (o.stuk > 0 || o.robot) continue; const q = o.rb.translation(); let d = { x: q.x - p.x, y: q.y - p.y, z: q.z - p.z }; const l = Math.hypot(d.x, d.y, d.z) || 1e-3, vrij = Math.max(0, l - o.half); if (vrij > bereik) continue; d = { x: d.x / l, y: d.y / l, z: d.z / l }; let k = (1 - vrij / bereik) ** 1.3; if (richt) { const c = d.x * richt.x + d.y * richt.y + d.z * richt.z; if (c < .35) continue; k *= c; }
      const J = druk * o.vlak * k, op = richt ? .1 : .45; o.rb.applyImpulseAtPoint({ x: d.x * J, y: (d.y + op) * J, z: d.z * J }, { x: q.x - d.x * o.half * .6, y: q.y + o.hy * .25, z: q.z - d.z * o.half * .6 }, true); }
  }
  zetTerug(o) { if (o.robot) return; if (o.stuk > 0) { o.stuk = 0; o.rb.setEnabled(true); } if (o.pop?.k !== undefined) Object.assign(o.pop, { om: 0, k: 1 }); if (o.leven) geefLeven(o); o.rb.setTranslation({ x: o.p[0], y: o.p[1], z: o.p[2] }, true); o.rb.setRotation(o.q, true); o.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); o.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); }
  legTerug(o) { const q = o.rb.translation(); if (o.stuk > 0 || Math.hypot(q.x - o.p[0], q.y - o.p[1], q.z - o.p[2]) > .1) { this.zetTerug(o); o.nieuw = true; } }
  reset() { for (const o of this.los) this.zetTerug(o); this.vijanden?.reset(); }
}
Object.assign(Wereld.prototype, LevenRegels);
