// Pijlen van graffiti in de stad: stille hints voor de weg. Geen licht, geen bordjes: verf op muren, stoepen, schoorstenen en dakranden, ook op de plekken waar je twijfelt.
// Drie wegen: dak = van de trap uit het kanaal naar de lift op het dak van de winkel, tuin = van de winkel naar de tuin in Laundry Alley, kroeg = van het luik van de mijn (en vanaf de brug) naar de kroeg in Claw Street.
// Ze zitten in de laag 'plak' van de stad (stadbak.js), in hetzelfde vel als de borden (spuit0 tot spuit5 in stadbord.js): dus geen enkele tekenopdracht erbij en overal het goede licht. stadklimbeeld.js roept pijlen(k) aan als de stad gebouwd wordt.
import { HUIZEN, SPOOR, baanBijX, hoog, opBaan } from './stadkaart.js';
import { dakY } from './stadklim.js';
import { plaats } from './stadbak.js';
const spoorZ = x => opBaan(baanBijX(x), SPOOR.baan).z, D = i => dakY(HUIZEN[i]);
// op een muur: h = het huis, kant = welke gevel (0 = de voorkant), u = meters vanaf de hoek, y = hoogte van het midden boven de vloer van het huis, naar = waar hij heen wijst (een plek in de stad), schuin = hoeveel hij omhoog wijst
// op de grond of een dak: x, z, y (leeg = de straat), naar
export const PIJLEN = [
  /* ---- van het kanaal naar de lift op het dak ---- */
  { w: 'dak', x: -25.2, z: 42.6, naar: [-33, 32], n: 5, b: 1.9 }, { w: 'dak', h: 60, kant: 0, u: 1.2, y: 1.55, v: -.055, naar: [-36, 28], n: 0 }, { w: 'dak', h: 57, kant: 1, u: 2.7, y: 1.5, naar: [-39, 10], n: 2 }, { w: 'dak', h: 53, kant: 3, u: 7.3, y: 1.6, naar: [-40, 4], n: 1, dy: 0 },
  { w: 'dak', h: 48, kant: 1, u: 2.75, y: 1.75, naar: [-41, 4], n: 4, b: 1.3 }, { w: 'dak', x: -41.6, z: 4.0, naar: [-60, 4.2], n: 5, b: 1.9 }, { w: 'dak', h: 48, kant: 0, u: 2.87, y: 1.55, naar: [-60, 4], n: 0 },
  { w: 'dak', h: 47, kant: 0, u: 1.40, y: 2.0, v: -.055, naar: [-60, 4], n: 1, schuin: .55, b: 1.15 }, { w: 'dak', h: 46, kant: 0, u: 3.58, y: 5.35, naar: [-70, 4], n: 3, schuin: .62, b: 1.35 },
  { w: 'dak', x: -63.4, z: .4, y: D(46), naar: [-59.4, -2.2], n: 5, b: 1.6 }, { w: 'dak', x: -54.6, z: -3.6, y: D(47), naar: [-46, -5.2], n: 5, b: 1.7 }, { w: 'dak', x: -46.5, z: -6.2, y: D(48), naar: [-46.4, -12], n: 5, b: 1.5 }, { w: 'dak', x: -46.4, z: -14.2, y: D(43), naar: [-46.4, -20], n: 5, b: 1.6 },
  { w: 'dak', x: -41, z: spoorZ(-41), y: SPOOR.y, naar: [-39.4, spoorZ(-39.4)], n: 5, rail: true }, { w: 'dak', x: -12, z: spoorZ(-12), y: SPOOR.y, naar: [-10.4, spoorZ(-10.4)], n: 5, rail: true }, { w: 'dak', x: 1.2, z: spoorZ(1.2), y: SPOOR.y, naar: [2.8, spoorZ(2.8)], n: 5, rail: true }, { w: 'dak', x: 16.6, z: -12.7, y: D(66), naar: [19.9, -13.6], n: 5, b: 1.4 },
  /* ---- van de winkel naar de tuin ---- */
  { w: 'tuin', x: 17.6, z: -21.4, naar: [10, -27], n: 5, b: 1.7 }, { w: 'tuin', h: 39, kant: 1, u: 3.37, y: 1.55, naar: [5.4, -60], n: 2 }, { w: 'tuin', h: 34, kant: 3, u: 7.55, y: 1.6, naar: [6, -56], n: 0 }, { w: 'tuin', h: 34, kant: 0, u: 2.57, y: 1.55, naar: [-30, -54], n: 3 },
  { w: 'tuin', h: 17, kant: 0, u: 2.63, y: 1.5, naar: [-40, -57], n: 1 }, { w: 'tuin', h: 15, kant: 0, u: 2.57, y: 1.6, naar: [-40, -57], n: 4 }, { w: 'tuin', h: 9, kant: 0, u: 5.86, y: 1.5, naar: [-61, -57], n: 2 }, { w: 'tuin', h: 8, kant: 0, u: 2.67, y: 1.55, naar: [-61, -57], n: 0 },
  /* ---- naar de kroeg: vanaf het luik door Claw Street, en vanaf de brug door Nobody Lane ---- */
  { w: 'kroeg', x: 50.6, z: -53.3, naar: [45, -45], n: 5, b: 1.7 }, { w: 'kroeg', x: 34.2, z: -36.2, naar: [33.9, -31], n: 5, b: 1.6 }, { w: 'kroeg', x: 38.4, z: -30.9, naar: [58, -31], n: 5, b: 1.9 }, { w: 'kroeg', x: 58.6, z: -28.4, naar: [62, -12], n: 5, b: 1.9 }, { w: 'kroeg', x: 60.6, z: -20.5, naar: [62, -4], n: 5, b: 1.7 }, { w: 'kroeg', h: 69, kant: 3, u: 3.2, y: 1.6, naar: [58, 4], n: 3 }, { w: 'kroeg', h: 110, kant: 0, u: 6.69, y: 1.6, v: -.055, naar: [66, 3], n: 4 }, { w: 'kroeg', h: 74, kant: 1, u: 10.2, y: 1.6, naar: [58, 3], n: 2 },
  { w: 'kroeg', h: 75, kant: 1, u: 2.55, y: 1.6, naar: [10, 5], n: 1 }, { w: 'kroeg', h: 75, kant: 0, u: 7.02, y: 1.55, naar: [40, 5], n: 0 }, { w: 'kroeg', h: 72, kant: 0, u: 6.0, y: 1.55, naar: [60, 5], n: 4 }, { w: 'kroeg', h: 79, kant: 0, u: 2.65, y: 1.55, naar: [66, 3], n: 3 }
];
const VERH = 112 / 176;
export function pijlen(k) {
  k.plak(() => { for (const q of PIJLEN) { const b = q.b || 1.18, h = b * VERH, r = k.borden['spuit' + q.n]; if (!r) throw Error('geen pijl ' + q.n); const [u0, v0, u1, v1] = r, o = { stof: 8 /* bord */, gloed: 0, licht: .94 };
    if (q.rail) { /* op de balk van de trein: links van de rail, over de rail en rechts ervan. Hele stapjes van het vel (8 px = 8 cm) */ const L = 1.76, X = q.naar[0] - q.x, Z = q.naar[1] - q.z, l = Math.hypot(X, Z), a = X / l, c = Z / l; for (const [t0, t1, y] of [[-.56, -.24, 0], [-.24, .24, .16], [.24, .56, 0]]) { const w = t => v1 + (v0 - v1) * (t / 1.12 + .5); k.vlak([[-1, t0], [1, t0], [1, t1], [-1, t1]].map(([s, t]) => [q.x + a * s * L / 2 + c * t, q.y + y + .016, q.z + c * s * L / 2 - a * t]), '#ffffff', { ...o, uv: [[u0, w(t0)], [u1, w(t0)], [u1, w(t1)], [u0, w(t1)]] }); } continue; }
    if (q.h === undefined) { /* plat op de grond: elke hoek op zijn eigen hoogte */ const X = q.naar[0] - q.x, Z = q.naar[1] - q.z, l = Math.hypot(X, Z), a = X / l, c = Z / l, P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => { const x = q.x + a * s * b / 2 + c * t * h / 2, z = q.z + c * s * b / 2 - a * t * h / 2; return [x, (q.y ?? hoog(x, z)) + .018, z]; }); k.vlak(P, '#ffffff', { ...o, uv: [[u0, v1], [u1, v1], [u1, v0], [u0, v0]] }); continue; }
    const H = HUIZEN[q.h], A = H.q[q.kant], B = H.q[(q.kant + 1) % 4], w = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / w, dz = (B[1] - A[1]) / w, rechts = (q.naar[0] - A[0] - dx * q.u) * dx + (q.naar[1] - A[1] - dz * q.u) * dz > 0, s = rechts ? 1 : -1;
    k.op(plaats(A[0], H.y, A[1], Math.atan2(-dz, dx)), () => k.op(plaats(q.u, q.y, q.v ?? .016, 0, 0, s * (q.schuin || 0)), () => { /* hier loopt niets voor langs (stadgevel.js) */ for (let i = 0; i < 4; i++) k.neem('pijl', b * (i / 4 - .5), -h / 2, b * ((i + 1) / 4 - .5), h / 2); k.vlak([[-b / 2, -h / 2, 0], [b / 2, -h / 2, 0], [b / 2, h / 2, 0], [-b / 2, h / 2, 0]], '#ffffff', { ...o, uv: rechts ? [[u0, v1], [u1, v1], [u1, v0], [u0, v0]] : [[u1, v1], [u0, v1], [u0, v0], [u1, v0]] }); })); } });
}
export class StadPijl {
  constructor(stad) { this.stad = stad; this.S = stad.S; }
}
