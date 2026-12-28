// Hoe het hagedismonster beweegt in de film (valspel.js): hij komt achter de huizen vandaan, richt zich op en brult, haalt ver uit en slaat dan in een keer dwars door de hele flat. Het beest zelf staat in hagedis.js.
// Alles hangt alleen af van de tijd van de film (t), dus elk moment ziet er altijd hetzelfde uit. En alles is geteld vanaf de klap (DM): schuift de klap, dan schuift hij mee.
// Zo zwaar beweegt hij: eerst zijn heupen, dan zijn romp (wring), dan zijn schouder, dan zijn arm, en zijn klauwen als laatste. Zijn heupen volgen zijn poten: het gewicht gaat al over de poot die blijft staan voor de andere loskomt.
// Zijn armen: LINKS en RECHTS zijn standen op een moment. Bij het maken worden die een keer omgerekend naar hoeken van schouder, elleboog en pols (hagedis.js, arm), en alleen die hoeken lopen in elkaar over. Dus een arm kan nooit uitrekken, omklappen of verspringen.
import { v3, glad, klem } from './rioolbak.js';
import { mix } from './plek.js';
import { spoor } from './kind.js';
import { Hagedis } from './hagedis.js';
import { heel, knip, moe, nieuw } from './knip.js';
const G = Math.PI / 180;
// hoeveel groter dan op het plaatje (stadval.js): rechtop is hij ongeveer 30 meter
export const MAAT = 1.45;
// de momenten, in tellen vanaf de klap
export const DM = { schaduw: -9.2, rug: -6.9, op: -5.7, brul: -4.9, loopt: -3.4, aanloop: -2.3, stil: -1.15, zwaai: -.70, in: 0, thuis: .72, uit: .95, klaar: 2.4 };
// waar hij vandaan komt: precies tegen de zon in, zodat zijn schaduw over het kind valt. d = hoe ver weg
const ZONLIJN = d => [-1.2 + .638 * d, 3 - .77 * d];
// zijn stappen: [wanneer de poot neerkomt, welke, waar zijn heupen dan heen gaan, welke kant op, hoe lang in de lucht, en waar de poot staat ten opzichte van zijn heupen [opzij, vooruit]]
const PASSEN = [[-20, 'R', ...ZONLIJN(80), -.69, .1], [-19, 'L', ...ZONLIJN(80), -.69, .1], [-11.2, 'L', ...ZONLIJN(72), -.69, 1.0], [-10.1, 'R', ...ZONLIJN(65), -.69, 1.0], [-8.8, 'L', ...ZONLIJN(57), -.69, 1.0], [-7.6, 'R', 32.4, -33.6, -.74, .95], [-6.4, 'L', 26.6, -29.4, -.95, .9], [-5.2, 'R', 19.2, -25.8, -1.0, .9], [-4.0, 'L', 14.6, -21.6, -1.0, .9], [-2.75, 'R', 11.8, -19.0, -1.12, .95], [.46, 'L', 4.0, -14.4, -1.40, .94, [3.4, 2.2]], [3.6, 'R', 4.0, -14.6, -1.36, .9]];
// de standen in de tijd, elk getal een eigen spoor. buig = graden voorover, draai = welke kant hij op buigt, wring = zijn romp om zijn eigen as (+ is zijn linkerschouder naar achteren), nek = zijn nek erbij, vooruit = zijn heupen erbij (meters), k = waar zijn neus heen wijst
const S1 = {
  heup: [[-12, 8.7], [-8.1, 8.7], [-6.95, 7.9], [-6.1, 7.6], [-5, 8.9], [-3.8, 8.6], [-2.8, 8.4], [-2.2, 7.3], [-1.55, 8.2], [-1.1, 8.6], [-0.5, 8.6], [.18, 8.0], [0.6, 7.2], [1.0, 6.7], [1.6, 6.8], [2.6, 7.2], [4.5, 7.6]],
  buig: [[-12, 5], [-8.1, 12], [-6.95, 66], [-6.15, 62], [-5.15, -8], [-4.75, -15], [-4.25, 6], [-3.6, 4], [-2.8, 4], [-2.2, 12], [-1.6, 2], [-1.1, -13], [-0.58, -16], [.02, -7], [0.38, 9], [0.64, 19], [1.0, 25], [1.5, 27], [2.6, 23], [4.5, 18]],
  nek: [[-8.1, 0], [-6.95, 20], [-6.15, 14], [-5.15, 0], [-2.8, 0], [-2.2, -6], [-1.1, 12], [-0.4, 14], [0.22, -8], [0.68, -32], [1.0, -36], [2.6, -22], [4.5, -12]],
  draai: [[-6.95, 0], [-2.2, -10], [-1.1, 14], [-0.4, 14], [0.3, 6], [1.0, 0], [2.6, 0]],
  wring: [[-4.9, 0], [-2.8, 0], [-2.2, -14], [-1.6, 20], [-1.1, 43], [-0.56, 48], [-0.08, 32], [0.26, 6], [0.50, -18], [0.80, -36], [1.05, -42], [1.6, -42], [2.6, -26], [4.5, -10]],
  vooruit: [[-2.8, 0], [-2.2, 0.5], [-1.5, -1.2], [-1, -2], [-0.64, -1.8], [0, -0.3], [0.35, 0.8], [0.66, 1.6], [1.0, 1.9], [1.6, 1.9], [2.8, 1.2], [4.5, 0.6]],
  kx: [[-12, 0], [-6.95, 0.1], [-5, 0], [-4, 0.3], [-3.2, 0.22], [-2.2, 0.18], [-1.1, -0.25], [-0.6, -0.3], [0, -0.1], [0.95, 0.06], [2.6, 0.22], [4.5, 0.3]],
  ky: [[-12, 0.05], [-8.1, -0.1], [-6.95, -0.85], [-6.15, -0.75], [-5.3, 0.3], [-4.75, 0.74], [-4.25, -0.02], [-3.5, 0.04], [-2.2, -0.2], [-1.1, 0.06], [-0.6, 0.08], [0, -0.1], [0.35, -0.26], [0.95, -0.42], [1.8, -0.46], [3, -0.3], [4.5, -0.2]],
  scheef: [[-5.2, 0], [-4.4, 0.14], [-3.6, -0.05], [-2.2, 0], [-1.1, 0.14], [-0.6, 0.16], [0.35, -0.16], [1.4, -0.12], [3, 0.06], [5, 0]],
  bek: [[-12, 0.22], [-5.4, 0.22], [-4.8, 1], [-3.9, 0.95], [-3.3, 0.35], [-2.2, 0.2], [-1.1, 0.6], [-0.55, 0.5], [-0.05, 1], [0.95, 0.95], [1.8, 0.6], [3, 0.5]],
  kraag: [[-12, 0.35], [-8.1, 0.3], [-6.95, 0.02], [-5.5, 0.05], [-4.75, 1], [-3.6, 0.85], [-2.4, 0.6], [-1.1, 0.85], [-0.2, 1], [1.6, 0.95], [4.5, 0.55]],
  staartzij: [[-12, 0], [-8.8, 10], [-6.4, -12], [-5, 8], [-3.4, -10], [-2.2, 12], [-1, -28], [-0.4, -26], [0.5, 26], [1.4, 38], [3.4, 6], [6, -8]],
  staarthoog: [[-8.1, 0], [-6.95, 10], [-5, 0], [-2.2, 0], [-1, 9], [0.2, 16], [1.2, 6], [3, 0]]
};
// de armen: [wanneer, plek, waar de elleboog heen wijst, waar zijn vingers heen wijzen, zijn handpalm, hoe krom zijn klauwen]. Een plek is geteld vanaf zijn schouder ('s', in zijn eigen maten en richting), of is waar zijn klauwen echt zijn in de stad ('w', in meters)
const LINKS = [
  [-7.0, 's', [1.3, -4.4, 2.6], [.9, .2, -.8], [-.1, -.55, 1], [0, -1, -.4], .15], [-6.4, 's', [1.4, -4.7, 1.4], [.9, .2, -.8], [-.1, -.7, 1], [0, -1, -.5], .25], [-5.75, 's', [1.5, -4.2, 2.6], [.9, 0, -.8], [.0, -.4, 1], [0, -1, -.2], .1],
  [-4.95, 's', [3.3, -.7, 3.2], [.9, -.75, -.4], [.30, .85, .45], [-.1, -.4, .9], -.35], [-4.0, 's', [3.5, -1.0, 2.9], [.9, -.75, -.4], [.35, .75, .55], [-.1, -.5, .9], -.45], [-3.3, 's', [3.3, -3.4, 2.5], [.9, -.4, -.6], [.15, -.15, 1], [-.1, -1, .1], .0],
  [-2.75, 's', [1.7, -4.2, 3.0], [.9, -.2, -.7], [-.1, -.5, 1], [-.1, -1, -.3], .15], [-2.2, 's', [2.2, -5.1, .9], [.8, .1, -.8], [.0, -.9, .6], [-.1, -.6, -.9], .35], [-1.68, 's', [4.6, -2.2, -2.0], [.4, .25, -1], [.75, -.25, -.35], [-.2, -.9, .3], .1],
  [-1.15, 's', [3.5, 2.3, -2.7], [.8, -.25, -.65], [.15, 1, -.15], [.62, .05, .78], -.35], [-.70, 's', [3.2, 2.8, -2.9], [.8, -.2, -.65], [.1, 1, -.30], [.62, .15, .78], -.5], [-.48, 's', [3.7, 3.2, -1.7], [.85, .0, -.5], [.0, 1, .0], [.35, .05, .95], -.5], [-.24, 's', [4.0, 2.7, 2.2], [.80, .35, -.4], [-.45, .85, .30], [.10, -.25, .95], -.45],
  [0, 'w', [1.6, 18.6, -14.9], [.25, .60, .75], [-.18, -.02, -.98], [-.92, -.35, .15], -.30], [.35, 'w', [-6.2, 14.8, -14.6], [.20, .60, .78], [-.12, -.32, -.94], [-.90, -.38, .22], -.35], [.72, 'w', [-12.8, 11.0, -13.2], [.15, .60, .78], [-.55, -.42, -.72], [-.72, -.36, .60], -.1], [.95, 'w', [-14.8, 9.0, -11.6], [.10, .65, .75], [-.86, -.50, .05], [-.20, -.42, .88], .2],
  [1.4, 'w', [-10.8, 6.2, -9.6], [.25, .65, .70], [-.62, -.77, .15], [.45, -.20, .85], .5], [2.0, 'w', [-6.4, 5.0, -9.2], [.35, .5, .7], [-.35, -.93, .1], [.72, -.35, .40], .5], [2.9, 's', [1.7, -5.0, 2.1], [.9, .1, -.6], [-.05, -.85, .55], [-.1, -.5, -.8], .3], [4.5, 's', [1.7, -4.9, 2.2], [.9, 0, -.6], [-.05, -.8, .6], [-.1, -.6, -.8], .2]
];
const RECHTS = [
  [-7.0, 's', [-1.4, -4.7, 1.4], [-.9, .2, -.8], [.1, -.7, 1], [0, -1, -.5], .25], [-6.4, 's', [-1.3, -4.4, 2.6], [-.9, .2, -.8], [.1, -.55, 1], [0, -1, -.4], .15], [-5.75, 's', [-1.5, -4.4, 1.8], [-.9, 0, -.8], [.0, -.5, 1], [0, -1, -.2], .1],
  [-4.95, 's', [-3.3, -.8, 3.0], [-.9, -.75, -.4], [-.30, .85, .45], [.1, -.4, .9], -.35], [-4.0, 's', [-3.5, -1.2, 2.8], [-.9, -.75, -.4], [-.35, .75, .55], [.1, -.5, .9], -.45], [-3.3, 's', [-2.0, -3.6, 3.0], [-.9, -.4, -.6], [.05, -.3, 1], [.1, -1, 0], .05],
  [-2.75, 's', [-1.7, -3.8, 3.7], [-.9, -.2, -.7], [.1, -.4, 1], [.1, -1, -.2], .1], [-2.2, 's', [-1.7, -4.0, 3.2], [-.9, -.2, -.7], [.1, -.6, 1], [.1, -1, -.3], .2], [-1.4, 's', [-1.3, -2.4, 4.4], [-.9, -.45, -.3], [.1, -.05, 1], [.2, -1, 0], -.1], [-.55, 's', [-1.2, -2.0, 4.6], [-.9, -.5, -.3], [.1, .05, 1], [.2, -1, 0], -.25],
  [0, 's', [-2.4, -4.0, 2.6], [-.9, -.1, -.6], [-.1, -.6, .8], [.2, -1, -.2], .3], [.72, 's', [-3.4, -3.9, -.9], [-.7, .2, -.9], [-.4, -.8, .2], [.4, -.4, -.6], .45], [1.5, 's', [-3.0, -4.4, .2], [-.8, .1, -.8], [-.2, -.9, .3], [.3, -.4, -.8], .4], [2.9, 's', [-1.9, -4.9, 1.9], [-.9, .1, -.6], [.05, -.85, .55], [.1, -.5, -.8], .3], [4.5, 's', [-1.8, -4.8, 2.1], [-.9, 0, -.6], [.05, -.8, .6], [.1, -.6, -.8], .2]
];
// daarna: een donkere vorm in het stof. Achter wat er van de flat over is komt hij tevoorschijn, zet een stap (tijd 0) en loopt weg, de andere straat in. Hij heeft het kind niet eens gezien
const PASSEN2 = [[-20, 'L', -14.6, -45.2, 1.78, .1], [-19, 'R', -14.6, -45.2, 1.78, .1], [0, 'L', -9.2, -46.2, 1.78, 1.2], [1.5, 'R', -3.6, -47.4, 1.80, 1.1], [2.95, 'L', 2.0, -49.0, 1.86, 1.1], [4.4, 'R', 7.2, -51.2, 1.98, 1.1], [5.8, 'L', 12.0, -54.0, 2.1, 1.05]];
const S2 = {
  heup: [[-9, 8.0], [-1.2, 8.1], [0, 8.0], [3, 8.3]], buig: [[-9, 14], [-1.4, 11], [.2, 16], [1.5, 10], [3, 13]], nek: [[-9, -14]], draai: [[-9, 0]], wring: [[-9, 6], [-1.2, 10], [0, -6], [1.5, 6], [2.9, -6], [4.3, 6]], vooruit: [[-9, 0]],
  kx: [[-9, .25], [-1.2, .2], [.6, .05], [3, 0]], ky: [[-9, -.12], [-2, -.1], [0, 0], [3, .02]], scheef: [[-9, .08], [0, -.06], [3, 0]], bek: [[-9, .4], [-2, .5], [0, .3]], kraag: [[-9, .5], [0, .45], [3, .4]], staartzij: [[-9, 14], [-1.2, 22], [.4, -14], [2, 18], [3.4, -16], [4.8, 16]], staarthoog: [[-9, 0]]
};
const slinger = (T0, T1, K, z0) => { const L = [], R = []; for (const [t, k] of K) if (t > T0 && t < T1) for (const [A, s, n] of [[L, 1, 'L'], [R, -1, 'R']]) { const v = n === k ? -1 : 1; A.push([t, 's', [s * 1.5, -4.6 + .15 * v, z0 + 1.5 * v], [s * .9, -.1, -.7], [-s * .05, -.75, .65], [-s * .15, -.7, -.6], .22]); } return { L, R }; };
const RUG = [[53, .2], [38.5, .55], [25.5, .9], [32.7, 1.05], [56.8, 1.0]], WRING = [.22, .6, 1, .62, .3];
const zacht = u => { u = klem(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); };

// een stuk van de film: zijn stappen, zijn standen en zijn armen. nul = de filmtijd waarop zijn eigen tijd 0 is
class Rol {
  constructor(h, S, passen, nul) { knip(this.bouw_Rol(...arguments));
  }
  *bouw_Rol(h, S, passen, nul) {
    this.h = h; this.S = S; this.nul = nul; this.P = { L: [], R: [] }; this.klap = []; for (const [t, k, x, z, y, d, plek] of passen) { if (moe()) yield; const [zij, voor] = plek || [2.05 * MAAT, .4], s = k === 'L' ? 1 : -1, q = { t: t - d, d, naar: { x: x + Math.cos(y) * s * zij + Math.sin(y) * voor, z: z - Math.sin(y) * s * zij + Math.cos(y) * voor, y: y + s * .16 }, h: 0 }; const v = this.P[k].at(-1); q.h = v ? .9 + .17 * Math.hypot(q.naar.x - v.naar.x, q.naar.z - v.naar.z) : 0; this.P[k].push(q); if (t > -15) this.klap.push({ u: t, t: t + nul, p: v3(q.naar.x, 0, q.naar.z), k }); } if (moe()) yield; this.klap.sort((a, b) => a.t - b.t); }
  nu(n, t) { return spoor(this.S[n], t)[0]; }
  // waar een poot nu is. Eerst komt zijn hiel los, dan gaat hij traag omhoog, en op het eind valt hij
  voet(k, t, uit) {
    const L = this.P[k]; let i = L.length - 1; while (i > 0 && t < L[i].t) i--; const q = L[i], van = i ? L[i - 1].naar : q.naar, u = i ? klem((t - q.t) / q.d, 0, 1) : 1, e = zacht((u - .04) / .90), n = q.naar; uit.x = mix(van.x, n.x, e); uit.z = mix(van.z, n.z, e); uit.yaw = mix(van.y, n.y, e); uit.u = u; uit.op = u < 1 ? q.h * (u < .52 ? Math.sin(Math.PI / 2 * u / .52) : 1 - ((u - .52) / .48) ** 2.1) : 0;
    const straks = L[i + 1], los = straks ? glad(straks.t - .42, straks.t, t) : 0, lucht = u < 1 ? 1 - glad(.30, .80, u) : 0, na = u < 1 ? 1 : 0; uit.rol = .52 * (u < 1 ? lucht : los); uit.teen = na * (.55 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - .16 * glad(.75, 1, u) * (1 - glad(.97, 1, u))); return uit;
  }
  // zijn heupen boven zijn poten: het midden, meer boven de poot die staat, en uitgesmeerd over driekwart tel. Zo gaat zijn gewicht er eerst overheen
  heupen(t) { let x = 0, z = 0, y = 0, W = 0; const l = this.vl ??= {}, r = this.vr ??= {}; for (let i = -4; i <= 4; i++) { const T = t + i * .10, w = 1 + Math.cos(i / 5 * Math.PI); this.voet('L', T, l); this.voet('R', T, r); const g = .5 + .14 * ((r.u < 1 ? Math.sin(Math.PI * r.u) : 0) - (l.u < 1 ? Math.sin(Math.PI * l.u) : 0)); x += w * mix(r.x, l.x, g); z += w * mix(r.z, l.z, g); y += w * (l.yaw + r.yaw) / 2; W += w; } return [x / W, z / W, y / W]; }
  // alles behalve zijn armen
  lijf(t, uit) {
    const F = uit, T = t + this.nul, v = this.nu('vooruit', t); let [x, z, yaw] = this.heupen(t); x += Math.sin(yaw) * v; z += Math.cos(yaw) * v; F.x = x; F.z = z; F.yaw = yaw; const C = Math.cos(yaw), Si = Math.sin(yaw), lok = q => { const dx = (q.x - x) / MAAT, dz = (q.z - z) / MAAT; return [dx * C - dz * Si, .55 + q.op / MAAT, dx * Si + dz * C, q.yaw - yaw, q.rol, q.teen]; };
    const l = this.voet('L', t, this.vl), r = this.voet('R', t, this.vr); F.voet = { L: lok(l), R: lok(r) }; F.u = [l.u, r.u];
    /* bij elke stap zakt hij door zijn poten en veert hij traag terug */ let zak = 0; for (const q of this.klap) { const u = (t - q.u) / .24; if (u > 0 && u < 9) zak += (q.u === .2 ? .55 : .42) * u * Math.exp(1 - u); } const lucht = (l.u < 1 ? Math.sin(Math.PI * l.u) : 0) - (r.u < 1 ? Math.sin(Math.PI * r.u) : 0), moe = this.S === S1 ? glad(1.8, 3.4, t) : .5, adem = Math.sin(T * mix(1.7, 2.15, moe)) * (.7 + 1.5 * moe); F.adem = adem;
    const buig = this.nu('buig', t) + 1.0 * adem + zak * 5, nek = this.nu('nek', t) - .8 * adem, draai = this.nu('draai', t), zij = -lucht * 4.2, wr = this.nu('wring', t); F.heup = [0, this.nu('heup', t) - zak + .05 * adem, 0]; F.rug = RUG.map(([h, k], i) => { const a = klem(h + buig * k + (i > 2 ? nek * (i - 2) * .5 + nek * .5 : 0), -40, 118) * G, b = draai * k * G, c = Math.sin(a), sx = Math.sin(zij * k * G); return [Math.sin(b) * c + sx, Math.cos(a), Math.cos(b) * c]; }); F.wring = WRING.map(k => wr * k);
    F.kop = [this.nu('kx', t) + .03 * Math.sin(T * .7), this.nu('ky', t) + .02 * Math.sin(T * 1.1) + .02 * adem, 1]; F.scheef = this.nu('scheef', t); const br = this.S === S1 ? glad(-4.95, -4.7, t) * (1 - glad(-3.95, -3.5, t)) : 0; F.kop[0] += br * .022 * Math.sin(T * 41); F.kop[1] += br * .018 * Math.sin(T * 34 + 1); F.bek = this.nu('bek', t) + .05 * adem * (.4 + moe) + br * .04 * Math.sin(T * 37); F.kraag = klem(this.nu('kraag', t) + .04 * adem + br * .05 * Math.sin(T * 31), 0, 1.06);
    /* zijn staart sleept achter hem aan: het eind weet pas later dat hij gedraaid is */ const sz = this.nu('staartzij', t), sh = this.nu('staarthoog', t), g = i => 4 * Math.sin(T * 1.05 - i * .9), laat = this.heupen(t - .55)[2] - yaw; F.staartom = -laat; F.staart = [[-30 + sh * .4, sz * .25 + g(0)], [-30 + sh * .8, 5 + sz * .55 + g(1)], [-8 + sh, -3 + sz * .9 + g(2) * 1.3], [5 + sh * .5, -18 + sz * 1.15 + g(3) * 1.6], [20 + 5 * Math.sin(T * .8), -34 + sz * 1.3 + g(4) * 2]]; return F;
  }
  zetLijf(t, arm) { const F = this.lijf(t, this.F ??= {}), w = this.h.w; w.scale.setScalar(MAAT); w.position.set(F.x, 0, F.z); w.rotation.y = F.yaw; F.arm = arm; this.h.houding(F); return F; }
  // de standen van een arm omrekenen naar hoeken
  armen(...a) { return heel(this.armen_(...a)); }
  *armen_(LR) { this.A = {}; for (const k of ['L', 'R']) { if (moe()) yield; const uit = this.A[k] = []; for (const [t, soort, p, om, wijs, palm, krom] of LR[k].slice().sort((a, b) => a[0] - b[0])) { if (moe()) yield; this.zetLijf(t, 'later'); const h = this.h, q = h.w.quaternion.clone().invert(), V = a => v3(...a), n = a => soort === 'w' ? V(a).applyQuaternion(q) : V(a), P = V(p), d = n(wijs).normalize(), pl = n(palm); pl.addScaledVector(d, -pl.dot(d)).normalize(); if (soort === 's') P.add(h.schouder(k)); else { P.sub(h.w.position).applyQuaternion(q).divideScalar(MAAT); P.addScaledVector(d, -2.6).addScaledVector(pl, -.3); this.reik = Math.max(this.reik || 0, P.distanceTo(h.schouder(k))); } uit.push([t, ...h.arm(k, P, n(om).normalize(), d, pl), krom, 1 - .25 * krom]); } } }
  arm(k, t) { const a = spoor(this.A[k], t), F = this.F; a[0] += .012 * F.adem; a[2] += (k === 'L' ? -.012 : .012) * F.adem; a[3] += .02 * F.adem; return a; }
}

export class Dier {
  // klap = wanneer hij de flat raakt, weg = wanneer hij die stap zet achter de puinhoop (allebei in filmtijd)
  constructor(ouder, { klap = 27.3, weg = 40.6 } = {}) {
    knip(this.bouw_Dier(...arguments));
  }
  *bouw_Dier(ouder, { klap = 27.3, weg = 40.6 } = {}) {
    const h = this.h = yield* nieuw(Hagedis, ouder); this.w = h.w; this.kopP = v3(); this.T = { klap, weg }; const a = this.een = yield* nieuw(Rol, h, S1, PASSEN, klap), b = this.twee = yield* nieuw(Rol, h, S2, PASSEN2, weg), s1 = slinger(-13, -7.4, PASSEN, 1.2), s2 = slinger(-1, 9, PASSEN2, 1.0), rust = s => [-6, 's', [s * 1.5, -4.7, 1.4], [s * .9, -.1, -.7], [-s * .05, -.8, .6], [-s * .15, -.7, -.6], .22];
    if (moe()) yield; yield* a.armen_({ L: [...s1.L, ...LINKS], R: [...s1.R, ...RECHTS] }); yield* b.armen_({ L: [rust(1), ...s2.L], R: [rust(-1), ...s2.R] }); if (moe()) yield; this.klap = [...a.klap, ...b.klap]; this.stap(klap - 6);
  }
  stap(t) { const R = this.rol = t > this.T.klap + 8 && t > this.T.weg - 6 ? this.twee : this.een, u = this.u = t - R.nul; R.lijf(u, R.F ??= {}); R.zetLijf(u, { L: R.arm('L', u), R: R.arm('R', u) }); this.kopP.copy(this.h.kopP).applyMatrix4(this.w.matrixWorld); }
  // hetzelfde: hij weet zelf dat hij later een vorm in het stof is
  ver(t) { this.stap(t); }
  // waar zijn klauwen nu zijn (het midden van zijn vingers), in de maten van de stad
  klauwP(k, uit) { const b = this.h.bot[this.h.nr['hand' + k]]; return uit.set(0, -.3, 2.6).applyQuaternion(b.quaternion).add(b.position).multiplyScalar(MAAT).applyQuaternion(this.w.quaternion).add(this.w.position); }
  // de punten van zijn drie klauwen
  puntP(k, i, uit) { const b = this.h.bot[this.h.nr['vb' + i + k]]; return uit.set(0, -.7, 2.3).applyQuaternion(b.quaternion).add(b.position).multiplyScalar(MAAT).applyQuaternion(this.w.quaternion).add(this.w.position); }
}
// voor wie nog op de oude tijden rekent
export const KLAUW = [27.3, 99, 99, 99], BRUL = [27.3 + DM.brul, 99];
