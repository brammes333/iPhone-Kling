// De ontsnapping uit de taxi in het openingsfilmpje: hoe de held de deur open trapt, vastzit aan de zak, hem losrukt, wild voor de drones uit rent, een keer goed struikelt, in dezelfde beweging naar rechts tegen de container valt, zich afduwt, doorrent en het putdeksel ziet. Alleen getallen, zonder three.js.
// Elke voetstap heeft een eigen plek op de grond (STAPPEN), daar blijft zijn voet staan. Zijn heupen, romp, hoofd en handen gaan over vloeiende krommes (de tabellen). stand(t) geeft de hele houding op filmtijd t; vluchthouding.js zet hem op zijn botten.
// Maten in de steeg: +x is zijn links als hij wegrent, +z is de steeg in. Hoeken in graden: yaw 0 = de steeg in, + = naar links. pit + = voorover, rol + = naar rechts hellen. Rug: [krom, opzij (+ links), draai (+ links)].
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, G = Math.PI / 180;
export const glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// de momenten, in filmtijd
export const V = { trap1: 6.15, trap2: 6.95, hand: 7.4, eruit: 7.9, land: 8.14, strak: 9.38, ruk: 9.54, klets: 12.74, om: 10.32, licht: 10.18, twee: 11.06, voet: 11.2, trek1: 11.56, laat1: 11.96, trek2: 12.3, scheur: 12.5, plof: 12.84, kijk: 13.48, shit: 13.62, weg: 13.74, ren: 14.54, om2: 15.22, haak: 16.18, schop: 16.44, zwalk: 16.62, tast: 17.46, botst: 17.74, duw: 18.3, zie: 19.56, zwaard: 19.68, over: 20.08, vrij: 20.28 };
export const PLEK = { bagger: [.52, -6.12], munten: [.40, -13.05], bak: [-1.94, -.40] }; // de vuilniszak waar hij achter blijft haken, waar de munten terechtkomen, en de voorkant van de container
// de taxi ligt na de klap stil: hier staan zijn plek en draaiing, om een punt op de taxi om te rekenen naar de steeg
export const TX = (() => { const [a, b, c] = [-.10, -.38, -.12], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); return { p: [-1.15, .50, -19.62], x: [cb * cc + sb * sa * sc, ca * sc, -sb * cc + cb * sa * sc], y: [-cb * sc + sb * sa * cc, ca * cc, sb * sc + cb * sa * cc], z: [sb * ca, -sa, cb * ca] }; })();
export const opTaxi = (x, y, z) => TX.p.map((p, i) => p + TX.x[i] * x + TX.y[i] * y + TX.z[i] * z);
const TAXIIN = TX.x.map(a => -a); // de kant op die de taxi in wijst

// een vloeiende kromme door punten [t, a, b, c...]. Hij schiet nergens door: een top of een dal blijft precies op het punt dat er staat. null = dit getal wordt hier niet vastgezet
export function kromme(L) {
  const n = Math.max(...L.map(r => r.length)) - 1, K = []; for (let c = 1; c <= n; c++) { const P = L.filter(r => r[c] !== null && r[c] !== undefined).map(r => [r[0], r[c]]), m = P.map((p, i) => { if (!i || i === P.length - 1) return 0; const h0 = p[0] - P[i - 1][0], h1 = P[i + 1][0] - p[0], d0 = (p[1] - P[i - 1][1]) / h0, d1 = (P[i + 1][1] - p[1]) / h1; if (d0 * d1 <= 0) return 0; const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; return (w0 + w1) / (w0 / d0 + w1 / d1); }); K.push({ P, m }); }
  const een = ({ P, m }, t) => { if (t <= P[0][0]) return P[0][1]; const l = P.length - 1; if (t >= P[l][0]) return P[l][1]; let i = 0, j = l; while (j - i > 1) { const k = (i + j) >> 1; if (P[k][0] <= t) i = k; else j = k; } const h = P[j][0] - P[i][0], u = (t - P[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * P[j][1] + (u3 - u2) * h * m[j]; };
  return t => K.map(k => een(k, t));
}

// ---- de voetstappen ----
// [van, tot, x, z, yaw, { l = hoek bij het neerzetten (- is op de hiel), o = hoek bij het afzetten (hiel omhoog), y = hoogte, glij = [dx, dz] zoveel glijdt hij weg, taxi = zool tegen dit punt van de taxi, via = eigen weg ernaartoe: [t, x, y, z, hoek] (de enkel), hoog = hoe hoog hij zwaait }]
export const STAPPEN = {
  Right: [
    [6.86, 6.88, 0, 0, 67, { los: opTaxi(.62, .52, -.16), p: -62 }], [7.05, 7.15, 0, 0, 67, { los: opTaxi(1.45, .47, -.20), p: -84, via: [[6.945, ...opTaxi(.84, .45, -.18), -80], [6.985, ...opTaxi(1.12, .46, -.19), -84]] }], [7.3, 7.34, 0, 0, 67, { los: opTaxi(.86, .38, -.10), p: -50, via: [] }],
    [7.56, 7.98, 0, 0, 62, { taxi: [.93, .005, .06], p: 0, o: 46, via: [[7.42, ...opTaxi(.84, .34, .02), -12]] }],
    [8.36, 8.72, .42, -18.62, 18, { l: 12, o: 36, via: [[8.10, .14, .52, -19.02, 26], [8.24, .36, .20, -18.74, 14]] }], [8.98, 9.26, .32, -18.06, 6, { l: 0, o: 44, hoog: .45 }], [9.42, 9.56, .30, -17.30, 4, { l: -8, o: -6, glij: [0, .22] }],
    [9.88, 9.98, .22, -16.60, -6, { l: -30, o: -34, via: [[9.66, .26, .34, -16.62, -36], [9.77, .22, .36, -16.40, -44]] }], [10.15, 10.58, .20, -17.14, -4, { l: 6, o: 34, hoog: .5 }],
    [10.79, 10.89, .44, -18.36, 182, { l: 8, o: 30, hoog: .45 }], [11.04, 12.62, .56, -18.42, 236, { l: 10, o: 20, hoog: .4 }],
    [13.22, 13.8, .83, -18.47, 214, { l: -16, o: 20, via: [[12.76, .70, .46, -18.40, -34], [12.92, .70, .62, -18.28, -46], [13.08, .60, .40, -18.36, -30]] }],
    [14.13, 14.29, .82, -16.76, 348, { l: 26, o: 54, glij: [.01, -.34], hoog: .36 }], [14.42, 14.55, .76, -15.86, 355, { l: 26, o: 58, glij: [0, -.08], hoog: .4 }],
    // het rennen: grote passen, tussen twee passen is hij los van de grond
    [14.81, 14.94, .50, -14.20, 0, { l: 8, o: 58, hoog: .9 }], [15.32, 15.44, .28, -11.42, 2, { l: -8, o: 62, ren: 1 }], [15.82, 15.94, .12, -8.20, 0, { l: -8, o: 64, ren: 1 }],
    // zijn voet blijft achter de zak haken, schiet los, schopt Kling weg en komt te laat neer
    [16.60, 16.74, .0, -4.68, 4, { l: 6, o: 52, eigen: 1, via: [[16.04, .13, .44, -7.62, 62], [16.13, .16, .34, -6.86, 46], [16.20, .19, .30, -6.52, 40], [16.28, .20, .29, -6.24, 46], [16.36, .12, .31, -5.72, 34], [16.45, .03, .21, -5.26, 18], [16.53, .04, .15, -4.90, 8]] }],
    // bijna onderuit: korte haastige passen die steeds net te laat komen, en een keer glijdt zijn voet weg op de natte stenen. Dan staat hij schrap tegen de container
    [16.96, 17.12, -.24, -3.22, -10, { l: -4, o: 40, eigen: 1, glij: [.05, -.30], hoog: .42 }], [17.47, 18.40, -1.34, -.68, -16, { l: -6, o: 46, eigen: 1, hoog: .5 }],
    // hij duwt zich af en rent door
    [18.64, 18.78, -.98, 1.04, 8, { l: 4, o: 58, hoog: .7 }], [19.18, 19.3, -.44, 4.02, 4, { l: -8, o: 62, ren: 1 }], [19.68, 19.8, -.12, 7.20, 1, { l: -8, o: 64, ren: 1 }], [20.18, 20.3, -.07, 10.42, 0, { l: -4, o: 60, ren: 1 }]
  ],
  Left: [
    [6.8, 6.86, 0, 0, 67, { los: opTaxi(.55, .26, -.42), p: -40 }], [7.02, 7.62, 0, 0, 67, { los: opTaxi(.80, .16, -.44), p: -20, via: [] }], [8.13, 8.46, .64, -18.88, 34, { l: 18, o: 42, via: [[7.8, ...opTaxi(.86, .30, -.30), 10], [7.98, .22, .60, -19.40, 30]] }], [8.68, 9.02, .56, -18.40, 8, { l: 4, o: 44, hoog: .45 }],
    [9.22, 9.42, .52, -17.74, 6, { l: 0, o: 48, hoog: .45 }], [9.81, 10.06, .48, -16.56, 6, { l: -34, o: -30, glij: [0, .06], via: [[9.58, .50, .30, -17.46, 26], [9.7, .48, .34, -16.80, -26]] }], [10.24, 10.46, .46, -17.22, 14, { l: 4, o: 36, hoog: .5 }],
    [10.62, 10.76, .46, -17.88, 128, { l: 8, o: 32, hoog: .45 }], [10.91, 11.03, .18, -18.58, 214, { l: 6, o: 26, hoog: .4 }],
    [11.2, 12.49, 0, 0, 226, { taxi: [.995, -.01, .16], vlak: true, via: [[11.11, .06, .36, -18.78, -26]] }],
    [13.28, 13.66, .61, -18.13, 236, { l: -20, o: 0, via: [[12.66, .36, .58, -18.70, -58], [12.82, .56, .78, -18.42, -66], [12.98, .60, .86, -18.18, -72], [13.14, .44, .48, -18.10, -44]] }],
    [14.02, 14.2, .95, -17.00, 334, { l: 20, o: 54, glij: [0, -.12], via: [[13.76, .66, .26, -17.95, 0], [13.88, .76, .22, -17.55, 10]] }], [14.28, 14.43, .98, -16.26, 350, { l: 28, o: 58, glij: [0, -.30], hoog: .35 }], [14.56, 14.69, .74, -15.28, 356, { l: 20, o: 56, glij: [0, -.04], hoog: .5 }],
    [15.06, 15.19, .56, -12.90, 2, { l: -6, o: 60, ren: 1 }], [15.57, 15.69, .40, -9.85, 0, { l: -8, o: 64, ren: 1 }], [16.07, 16.24, .28, -6.55, 2, { l: -4, o: 62, ren: 1 }],
    [16.77, 16.92, .02, -4.04, -4, { l: 4, o: 48, eigen: 1, via: [[16.38, .26, .34, -5.92, 76], [16.54, .27, .28, -5.42, 82], [16.63, .20, .25, -4.80, 68], [16.71, .10, .19, -4.36, 32]] }], [17.15, 17.31, -.36, -2.46, -12, { l: 2, o: 46, eigen: 1, hoog: .42 }], [17.67, 18.50, -1.04, .10, -6, { l: -4, o: 54, eigen: 1, hoog: .4 }],
    [18.92, 19.05, -.54, 2.50, 8, { l: -6, o: 60, ren: 1 }], [19.43, 19.55, -.12, 5.60, 2, { l: -8, o: 64, ren: 1 }], [19.93, 20.05, .07, 8.80, 0, { l: -8, o: 62, ren: 1 }], [20.43, 20.62, .1, 12.0, 0, {}]
  ]
};

// ---- zijn heupen: [t, x, hoogte, z] ----
const HEUP = [
  [6.8, ...opTaxi(.24, .28, -.30)], [6.88, ...opTaxi(.22, .28, -.30)], [6.96, ...opTaxi(.46, .34, -.28)], [7.05, ...opTaxi(.74, .39, -.27)], [7.14, ...opTaxi(.72, .38, -.27)], [7.3, ...opTaxi(.56, .37, -.25)], [7.46, ...opTaxi(.62, .42, -.22)], [7.64, ...opTaxi(.84, .45, -.16)], [7.8, ...opTaxi(1.0, .38, -.10)],
  [7.93, .14, .92, -19.20], [8.04, .36, .93, -19.02], [8.15, .52, .74, -18.86], [8.27, .60, .50, -18.76], [8.44, .54, .61, -18.64], [8.64, .49, .72, -18.47], [8.84, .49, .70, -18.29], [9.00, .47, .735, -18.06], [9.22, .45, .72, -17.78], [9.38, .43, .74, -17.55], [9.46, .42, .74, -17.42],
  [9.58, .38, .62, -17.12], [9.72, .35, .44, -17.04], [9.84, .34, .37, -17.12], [10, .33, .46, -17.22], [10.18, .32, .64, -17.25], [10.38, .33, .73, -17.26], [10.52, .36, .72, -17.42], [10.7, .42, .70, -17.96], [10.86, .40, .70, -18.40], [11.04, .38, .66, -18.62],
  [11.22, .34, .62, -18.70], [11.42, .29, .55, -18.75], [11.54, .28, .54, -18.76], [11.72, .42, .62, -18.60], [11.84, .44, .63, -18.58], [11.96, .43, .62, -18.59], [12.1, .30, .57, -18.73], [12.24, .24, .52, -18.79], [12.32, .24, .53, -18.79], [12.48, .47, .62, -18.55],
  [12.62, .72, .54, -18.30], [12.74, .96, .34, -18.06], [12.85, 1.12, .155, -17.92], [12.96, 1.20, .19, -17.85], [13.12, 1.18, .15, -17.86], [13.26, 1.12, .125, -17.90], [13.48, 1.12, .125, -17.90], [13.62, 1.14, .15, -17.88], [13.74, 1.15, .16, -17.84],
  [13.88, 1.10, .25, -17.66], [14.02, 1.02, .38, -17.36], [14.12, .98, .455, -17.09], [14.22, .93, .47, -16.80], [14.38, .86, .50, -16.24], [14.54, .76, .60, -15.60], [14.64, .70, .66, -15.18],
  // de struikeling: hij valt over zijn eigen voet, vangt zich laag op en komt al zwalkend weer omhoog
  [16.24, .25, .715, -5.98], [16.34, .26, .65, -5.52], [16.44, .27, .54, -5.14], [16.54, .29, .445, -4.86],
  // hij valt bijna echt: zijn lijf schiet vooruit en blijft laag, zijn voeten rennen erachteraan, schuin naar rechts, tot hij tegen de container klapt en zich daar afduwt
  [16.66, .20, .43, -4.52], [16.80, .03, .475, -4.06], [16.94, -.17, .54, -3.50], [17.07, -.36, .535, -2.95], [17.20, -.58, .49, -2.38], [17.34, -.80, .56, -1.70], [17.48, -1.06, .625, -1.16], [17.62, -1.27, .64, -.72], [17.74, -1.39, .635, -.45], [17.86, -1.49, .585, -.27], [18.04, -1.51, .59, -.18], [18.24, -1.46, .60, -.11],
  [18.38, -1.34, .585, .08], [18.5, -1.17, .62, .43]
];
// hoe hoog zijn heupen bij het rennen zijn, midden op een pas
const DIEP = kromme([[14.62, .66], [14.87, .70], [15.12, .72], [16.16, .725], [18.5, .64], [18.75, .68], [19, .72], [19.4, .73], [20.6, .75]]);
const plant = s => { const o = s[5] || {}; return { t0: s[0], t1: s[1], x: s[2], z: s[3], yaw: s[4], ...o }; }, SP = { Left: STAPPEN.Left.map(plant), Right: STAPPEN.Right.map(plant) };
// vanaf hier volgen zijn heupen vanzelf uit de passen: midden boven elke voet, laag als hij staat en hoog als hij zweeft
{ const R = [...SP.Left.map(p => ({ ...p, s: 1 })), ...SP.Right.map(p => ({ ...p, s: -1 }))].filter(p => p.t0 > 14.72 && p.t0 < 20.5).sort((a, b) => a.t0 - b.t0); R.forEach((p, i) => { if (p.eigen) return; const m = (p.t0 + p.t1) / 2, y = DIEP(m)[0], g = p.glij || [0, 0], q = R[i + 1]; HEUP.push([m, p.x - p.s * .06 + g[0] * .3, y - .030, p.z + .06 + g[1] * .3]); if (q && !q.eigen) { const a = (p.t1 + q.t0) / 2; if (q.t0 - p.t1 > -.03) HEUP.push([a, null, DIEP(a)[0] + .080, null]); } }); }
HEUP.sort((a, b) => a[0] - b[0]);
const heup = kromme(HEUP);

// ---- zijn bekken: [t, yaw, voorover, opzij] ----
const BEKKEN = kromme([
  [6.8, 67, -52, 0], [6.88, 67, -40, 0], [6.97, 67, -64, 4], [7.1, 67, -56, 2], [7.28, 67, -34, 0], [7.46, 66, 14, 4], [7.62, 64, 44, 4], [7.8, 60, 38, 2], [7.92, 52, 24, 0], [8.04, 40, 16, 0], [8.15, 32, 22, 0], [8.25, 26, 46, 0], [8.42, 18, 40, 0], [8.62, 10, 24, 0], [8.90, 4, 14, 0], [9.20, 4, 16, 0], [9.44, 4, 22, 0],
  [9.58, 10, -8, 0], [9.72, 16, -40, -4], [9.84, 16, -47, -6], [10, 12, -30, -4], [10.18, 10, 2, 0], [10.36, 22, 14, 0], [10.5, 60, 14, 0], [10.68, 140, 16, 6], [10.86, 200, 16, 4], [11.04, 225, 8, 0], [11.22, 226, -2, 0], [11.42, 226, -4, 0], [11.54, 226, -4, 0], [11.72, 225, -26, 0], [11.84, 225, -29, 0], [11.96, 225, -27, 0], [12.1, 226, -4, 0], [12.24, 227, 0, 0], [12.32, 227, 0, 0], [12.48, 224, -34, 0],
  [12.62, 224, -48, 3], [12.74, 224, -56, 4], [12.85, 224, -62, 2], [12.98, 224, -84, 0], [13.12, 224, -66, 0], [13.28, 224, -42, 0], [13.48, 224, -41, 0], [13.62, 222, -44, 0], [13.74, 236, -34, -10], [13.88, 286, 26, -28], [14.02, 330, 78, -8], [14.12, 344, 96, 0], [14.24, 353, 94, 0], [14.38, 358, 64, 0], [14.56, 360, 42, 0],
  [14.82, 360, 42, 0], [15.1, 361, 39, 0], [15.37, 365, 36, 0], [15.67, 360, 43, 0], [16.02, 360, 45, 0], [16.18, 359, 45, 0], [16.28, 356, 58, 0], [16.4, 354, 74, -3], [16.54, 354, 82, -6], [16.66, 352, 80, -4], [16.80, 350, 70, 3], [16.94, 347, 62, 6], [17.08, 344, 66, 8], [17.20, 342, 68, 4], [17.34, 338, 54, 6], [17.48, 332, 42, 4], [17.62, 318, 26, 2], [17.74, 308, 16, 0], [17.86, 305, 25, 2], [18.02, 308, 24, 2], [18.16, 316, 24, 2], [18.30, 344, 31, 1], [18.42, 350, 38, -2], [18.6, 360, 43, -4], [18.85, 366, 43, -1], [19.2, 362, 42, 0], [19.55, 360, 41, 0], [19.8, 360, 37, 0], [20.1, 360, 32, 0], [20.5, 360, 27, 0]
]);
// ---- zijn rug: [t, krom, opzij, draai] ----
const RUG = kromme([
  [6.8, 40, 0, 0], [6.9, 46, 0, 0], [6.98, 22, 0, -8], [7.14, 32, 0, -4], [7.3, 40, 0, 0], [7.48, 52, 0, -10], [7.64, 58, 0, -14], [7.8, 46, 0, -8], [7.94, 10, 0, 4], [8.06, 6, 0, 6], [8.18, 22, 0, 4], [8.29, 44, 0, 0], [8.42, 34, 0, -4], [8.64, 16, 0, 8], [8.92, 10, 0, -8], [9.18, 12, 0, 8], [9.38, 14, 0, -2], [9.48, 6, 0, 16],
  [9.62, -16, 8, 34], [9.76, -20, 10, 36], [9.9, 6, 8, 30], [10.06, 24, 6, 24], [10.24, 16, 4, 22], [10.4, 6, 2, 36], [10.56, 12, 0, 34], [10.74, 18, 0, 22], [10.92, 20, 0, 8], [11.1, 26, 0, 0], [11.26, 30, 0, 0], [11.44, 46, 0, 0], [11.56, 50, 0, 0], [11.74, 4, 0, 0], [11.86, -4, 0, 4], [11.96, 0, 0, -4], [12.12, 32, 0, 0], [12.26, 62, 0, 0], [12.34, 62, 0, 0], [12.49, -6, 0, 0],
  [12.62, -22, 0, 8], [12.76, 8, 0, 6], [12.87, 34, 0, 0], [13, 44, 0, 0], [13.14, 40, 0, 0], [13.3, 20, 0, 0], [13.48, 14, 0, -6], [13.62, 4, 0, -12], [13.76, 20, 8, 10], [13.9, 24, 12, 22], [14.06, 14, 4, 12], [14.22, 12, 0, 8], [14.4, 12, 0, -6], [14.6, 12, 0, 0],
  [14.87, 18, 0, 0], [15.04, 16, 0, 6], [15.2, 12, 2, 34], [15.44, 11, 2, 37], [15.62, 17, 0, 12], [15.76, 20, 0, 0], [16.16, 19, 0, 0], [16.26, 6, 0, 0], [16.37, -12, 0, -6], [16.5, -6, 0, -8], [16.66, 4, 0, -4], [16.80, 10, -3, 8], [16.94, 6, 0, -9], [17.08, 14, 2, 8], [17.22, 12, -2, -9], [17.36, 8, 1, 5], [17.50, 4, 0, 0], [17.62, 0, 0, 0], [17.74, 4, 3, 2], [17.86, 26, 7, -4], [18.02, 20, 4, -4], [18.16, 8, 0, 0], [18.28, 16, 0, 4], [18.45, 16, 0, 6], [18.7, 18, 0, 0], [19.5, 18, 0, 0], [19.8, 14, 0, 0], [20.4, 10, 0, 0]
]);
// ---- waar zijn hoofd heen wijst: [t, yaw, omhoog, scheef] ----
const KOP = kromme([
  [6.8, 67, 14, 0], [6.96, 67, 6, 0], [7.28, 67, 0, 0], [7.46, 60, -22, 0], [7.62, 58, -26, 0], [7.8, 46, -8, 0], [7.96, 26, 0, 0], [8.14, 14, -10, 0], [8.28, 6, -4, 0], [8.60, 8, 6, 0], [8.78, 96, 8, 0], [8.98, 98, 8, 0], [9.14, 6, 4, 0], [9.44, 0, 4, 0], [9.56, 4, -14, 0], [9.68, 14, 26, 6], [9.82, 24, 14, 6], [9.98, 30, -6, 0], [10.14, 64, 0, 0], [10.26, 112, 2, 0], [10.36, 124, 4, 0], [10.44, 118, 22, 0], [10.56, 140, 22, 0], [10.66, 176, -4, 0], [10.86, 210, -10, 0], [11.06, 218, -20, 0], [11.26, 218, -20, 0], [11.52, 219, -26, 0], [11.72, 222, 8, 5], [11.86, 224, 16, -6], [11.96, 222, 12, 5], [12.12, 206, 14, 0], [12.24, 214, -26, 0], [12.34, 218, -28, 0], [12.48, 223, 18, 0],
  [12.62, 224, -8, 0], [12.76, 224, 10, 0], [12.9, 222, 4, 0], [13, 222, 36, 0], [13.16, 218, 0, 0], [13.3, 222, -24, 0], [13.4, 226, -26, 0], [13.5, 196, 24, 0], [13.66, 194, 30, 0], [13.78, 214, 16, 0], [13.92, 270, -4, 0], [14.06, 330, 0, 0], [14.24, 356, 8, 0], [14.42, 360, 6, 0], [14.9, 360, 4, 0], [15.04, 368, 4, 0], [15.16, 412, 8, 0], [15.26, 446, 10, 0], [15.48, 450, 12, 0], [15.6, 420, 4, 0], [15.72, 364, 0, 0], [15.87, 360, 5, 0], [16.14, 360, 3, 0], [16.26, 360, -16, 0], [16.38, 360, -28, 0], [16.52, 360, -8, 0], [16.66, 358, 14, 0], [16.84, 352, 16, -4], [17.02, 346, 8, 4], [17.20, 342, 14, -3], [17.40, 334, 4, 0], [17.56, 320, -4, 0], [17.70, 316, -10, -4], [17.82, 346, -16, -10], [17.98, 356, -12, -6], [18.14, 352, -6, -2], [18.32, 362, 2, 0], [18.55, 360, 5, 0], [19.44, 360, 5, 0], [19.6, 360, -20, 0], [19.95, 360, -24, 0], [20.2, 360, -14, 0], [20.6, 360, -10, 0]
]);
// ---- zijn handen als ze niets vasthouden, vanaf zijn schouder in de maat van zijn borst: [t, naar buiten, omhoog, naar voren] ----
const VRIJ = {
  Right: kromme([[6.8, .10, -.22, .20], [6.94, .20, -.30, -.05], [7.1, .16, -.28, .06], [7.26, .08, -.16, .26], [7.98, .14, -.10, .20], [8.08, .30, .04, .06], [8.2, .26, -.18, .10], [8.32, .14, -.32, .16], [8.44, .15, -.32, .00], [8.68, .11, -.20, .24], [8.98, .15, -.30, -.12], [9.24, .10, -.16, .28], [9.42, .16, -.26, -.18], [9.54, .24, -.16, .12], [9.66, .30, .10, .26], [9.78, .38, .08, .14], [9.92, .34, -.14, .10], [10.1, .20, -.32, .10], [10.32, .16, -.36, .08], [10.52, .18, -.30, .14], [10.82, .12, -.20, .26], [11.02, .02, -.20, .34], [12.5, .06, -.04, .40], [12.62, .30, .26, .20], [12.74, .36, .10, -.06], [13.32, .20, -.30, .06], [13.52, .22, -.20, .16], [13.68, .26, -.04, .24], [13.84, .10, -.26, .26], [14.42, .10, -.30, .20], [14.62, .1, -.2, .1], [18, .1, -.2, .1]]),
  Left: kromme([[6.8, .10, -.22, .20], [6.94, .16, -.26, .12], [7.4, .08, -.18, .20], [7.80, .16, -.14, .20], [8.02, .30, .04, .10], [8.18, .26, -.20, .06], [8.40, .12, -.22, .22], [8.70, .15, -.30, -.12], [8.98, .11, -.20, .24], [9.24, .15, -.28, -.08], [9.42, .16, -.24, -.16], [10.72, .10, -.20, .30], [11.02, .02, -.14, .36], [12.5, .04, -.02, .42], [12.62, .26, .30, .22], [12.74, .36, .18, -.02], [13.32, .20, -.30, .06], [13.62, .24, -.24, .10], [14.42, .10, -.30, .20], [14.62, .1, -.2, .1], [18, .1, -.2, .1]])
};
// waar zijn armen meer doen dan zwaaien: naar voren bij het vallen. Daarna blijven ze dicht bij zijn lijf: de ene naar voren, de andere naar achteren, steeds net te laat. [t, hoeveel, naar buiten, omhoog, naar voren]
const WILD = {
  Right: kromme([[16.18, 0, .20, -.10, .10], [16.32, 1, .20, .12, .32], [16.46, 1, .28, .16, .28], [16.60, 1, .14, -.10, .28], [16.80, 1, .12, -.32, -.02], [17.00, 1, .13, -.14, .26], [17.16, 1, .15, -.08, .30], [17.34, 1, .12, -.30, .02], [17.46, 1, .12, -.18, .22], [18.2, 1, .12, -.10, .26], [18.42, 0, .2, -.2, 0]]),
  Left: kromme([[16.18, 0, .16, .0, .28], [16.32, 1, .16, .06, .34], [16.48, 1, .12, .0, .36], [16.66, 1, .12, -.26, .08], [16.86, 1, .13, -.12, .28], [17.04, 1, .12, -.31, .00], [17.24, 1, .15, -.08, .29], [17.38, 1, .13, -.22, .16], [18.2, 1, .12, -.10, .26], [18.42, 0, .2, -.2, 0]])
};
// ---- waar zijn handen iets echt vasthouden of raken: van, tot, p = plek (of een tabel over de tijd), v = waar zijn vingers heen wijzen, h = waar zijn handpalm heen wijst, in/uit = hoe snel ze erheen en eraf gaan ----
const N = l => { const d = Math.hypot(...l); return l.map(a => a / d); };
export const GREEP = {
  Right: [
    { van: 7.46, tot: 7.84, p: opTaxi(.93, .52, .33), v: N([-.25, .95, -.12]), h: N(TX.z.map((a, i) => -a * .75 - TX.x[i] * .5)), in: .12, uit: .12, krom: 46, pool: [.5, -.5, -.4] },
    { van: 11.06, tot: 12.5, riem: .62, in: .20, uit: .06, krom: 74 },
    { van: 12.88, tot: 13.44, p: [1.42, .032, -17.78], v: N([.5, 0, .85]), h: [0, -1, 0], in: .10, uit: .14, krom: 8, pool: [.5, .2, -.9] },
    { van: 13.98, tot: 14.13, p: [.74, .032, -16.88], v: N([-.2, 0, 1]), h: [0, -1, 0], in: .12, uit: .12, krom: 8, pool: [.8, .1, -.4] },
    { van: 17.70, tot: 18.28, p: [-1.905, .87, -.24], v: N([0, .92, -.38]), h: [-1, 0, 0], in: .24, uit: .10, krom: 8, pool: [.5, -.8, -.2] },
    { van: V.zwaard + .02, tot: V.zwaard + .12, riemH: 1, in: .10, uit: .12, krom: 60, pool: [.7, -.35, -.5] }
  ],
  Left: [
    { van: 6.8, tot: 7.34, borst: [-.075, -.10, .115], in: .01, uit: .26, krom: 74 }, // zijn vuist voor zijn borst
    { van: 9.54, tot: 10.72, p: [[9.44, .62, 1.04, -17.54], [9.54, .70, 1.05, -17.58], [9.66, .66, .87, -17.71], [9.78, .61, .71, -17.80], [9.92, .64, .76, -17.75], [10.06, .63, .87, -17.62], [10.22, .65, .94, -17.53], [10.4, .50, .93, -17.68], [10.56, .28, .92, -18.07], [10.72, .27, .88, -18.48], [10.88, .22, .86, -18.77]], in: .10, uit: .18, krom: 74 },
    { van: 10.94, tot: 12.5, riem: .76, in: .20, uit: .06, krom: 74 },
    { van: 12.88, tot: 13.54, p: [1.17, .032, -17.56], v: N([.4, 0, .9]), h: [0, -1, 0], in: .10, uit: .12, krom: 8, pool: [.5, .2, -.9] },
    { van: 13.87, tot: 13.99, p: [1.00, .032, -17.22], v: N([.3, 0, 1]), h: [0, -1, 0], in: .12, uit: .12, krom: 8, pool: [.8, .1, -.4] },
    { van: 14.18, tot: 14.27, p: [1.00, .032, -16.40], v: N([.1, 0, 1]), h: [0, -1, 0], in: .12, uit: .14, krom: 8, pool: [.8, .1, -.4] },
    { van: 17.73, tot: 18.26, p: [-1.905, .90, .24], v: N([0, .92, .38]), h: [-1, 0, 0], in: .32, uit: .10, krom: 8, pool: [.5, -.8, -.2] } // met twee handen plat tegen de container
  ]
};
// ---- zijn gezicht: [t, tanden op elkaar, grote ogen, mond open] ----
const GEZICHT = kromme([[6.86, .6, 0, 0], [6.95, 1, 0, 0], [7.2, .3, 0, 0], [7.5, .2, 0, .1], [8.1, .4, 0, 0], [9.32, .1, 0, .2], [9.52, .2, 0, .1], [9.6, 0, 1, .7], [9.92, 0, .8, .4], [10.22, .1, .2, .2], [10.42, 0, .3, .1], [10.5, 0, 1, .5], [10.82, .1, .5, .3], [11.12, .5, 0, .1], [11.56, 1, 0, 0], [11.94, 1, 0, 0], [12.1, .1, .2, .6], [12.24, .6, 0, .2], [12.34, 1, 0, 0], [12.5, 1, 0, 0], [12.58, 0, 1, .8], [12.82, .8, .4, 0], [13.22, 0, .4, .3], [13.46, 0, .4, .3], [13.54, 0, 1, .4], [13.77, 0, 1, .5], [14.02, .7, .3, .1], [14.72, .3, .4, .5], [15.12, .1, .5, .5], [15.26, 0, 1, .7], [15.52, 0, 1, .8], [15.7, .8, .5, .2], [16.12, .9, .4, .1], [16.26, 0, 1, .9], [16.5, .2, 1, .6], [16.70, 1, .8, .3], [16.95, .2, 1, .8], [17.20, .8, .9, .4], [17.55, .1, 1, .9], [17.75, 1, 0, 0], [18, .9, 0, .1], [18.3, .6, .2, .3], [18.8, .5, .3, .4], [19.46, .4, .3, .4], [19.6, 0, 1, .6], [19.95, 0, 1, .5], [20.2, .6, .2, .2], [20.6, .3, 0, .3]]);

// ---- de voeten uitrekenen ----
const ENKEL = .115, BAL = [.035, .127], HAK = [0, -.07], MID = .05, BEEN = .7475, HEUPX = .085, HEUPY = -.03;
// enkel van een voet die staat: hij kantelt om zijn hak (hoek < 0) of om zijn bal (hoek > 0)
export const enkel = (x, y, z, yaw, p) => { const [ay, az] = p >= 0 ? BAL : HAK, c = Math.cos(p * G), s = Math.sin(p * G), dy = ENKEL - ay, dz = -az, h = ay + dy * c - dz * s, v = az + dy * s + dz * c; return [x + Math.sin(yaw * G) * v, y + h, z + Math.cos(yaw * G) * v]; };
const tegen = (P, yaw, p) => { const c = Math.cos(p * G), s = Math.sin(p * G), h = ENKEL * c + MID * s, v = ENKEL * s - MID * c; return [P[0] + Math.sin(yaw * G) * v, P[1] + h, P[2] + Math.cos(yaw * G) * v]; };
const VLAKYAW = Math.atan2(TAXIIN[0], TAXIIN[2]) / G + 360; // tegen de taxi: zijn zool plat tegen de zijkant
function staand(p, t, H) {
  const D = p.t1 - p.t0, u = klem((t - p.t0) / D, 0, 1), g = p.glij ? (x => x * (2 - x))(u) : 0, x = p.x + (p.glij ? p.glij[0] * g : 0), z = p.z + (p.glij ? p.glij[1] * g : 0); if (p.los) return { A: p.los, yaw: p.yaw, p: p.p, vast: false };
  if (p.taxi) { const P = opTaxi(...p.taxi); if (p.vlak) return { A: tegen(P, VLAKYAW, -83), yaw: VLAKYAW, p: -83, vast: true, taxi: true }; const o = p.o * glad(p.t1 - .16, p.t1, t); return { A: tegen(P, p.yaw, o), yaw: p.yaw, p: o, vast: true, taxi: true }; }
  const a = Math.min(.07, D * .4), b = Math.min(.12, D * .5); let k = t < p.t0 + a ? (p.l || 0) * (1 - glad(p.t0, p.t0 + a, t)) + (p.glij && Math.abs(p.l) > 20 ? p.l * glad(p.t0, p.t0 + a, t) : 0) : p.glij && Math.abs(p.l) > 20 ? mix(p.l, p.o, glad(p.t0 + a, p.t1, t)) : (p.o || 0) * glad(p.t1 - b, p.t1, t);
  let A = enkel(x, p.y || 0, z, p.yaw, k); if (H) for (let i = 0; i < 40 && Math.hypot(A[0] - H[0], A[1] - H[1], A[2] - H[2]) > BEEN && k > -30 && k < 66; i++) { const st = k < -4 ? -2 : 2; k += st; A = enkel(x, p.y || 0, z, p.yaw, k); } return { A, yaw: p.yaw, p: k, vast: true, x, z };
}
export const heupgewricht = (H, B, s) => { const y = B[0] * G, q = B[1] * G, r = B[2] * G, X = s * HEUPX, x = X * Math.cos(r) - HEUPY * Math.sin(r), y1 = X * Math.sin(r) + HEUPY * Math.cos(r), y2 = y1 * Math.cos(q), z2 = y1 * Math.sin(q); return [H[0] + x * Math.cos(y) + z2 * Math.sin(y), H[1] + y2, H[2] - x * Math.sin(y) + z2 * Math.cos(y)]; };
/* ver voorover buigt hij met zijn rug mee: alleen vanuit zijn heupen kan een been niet meer naar voren. Behalve in de val, daar hangen zijn benen achter hem */
const rugMee = (b, r, t) => Math.max(0, Math.min(b - 34 - 40 * glad(16.22, 16.36, t) * (1 - glad(17.36, 17.56, t)), 68 - r)), bekken0 = t => { const B = BEKKEN(t); B[1] -= rugMee(B[1], RUG(t)[0], t); return B; };
const zwaaien = {};
function zwaai(k, i) { // de weg van stap i naar stap i + 1
  const c = (zwaaien[k] ??= []); if (c[i]) return c[i]; const a = SP[k][i], b = SP[k][i + 1], s = k === 'Left' ? 1 : -1, Ha = heupgewricht(heup(a.t1), bekken0(a.t1), s), Hb = heupgewricht(heup(b.t0), bekken0(b.t0), s), A = staand(a, a.t1, Ha), E = staand(b, b.t0, Hb), T = b.t0 - a.t1, h = b.hoog ?? 1; let dy = E.yaw - A.yaw; dy -= 360 * Math.round(dy / 360); let L;
  if (b.via) L = b.via; else if (b.ren) { /* wild rennen: achter zijn hiel omhoog tegen zijn billen, voor zijn knie hoog, en dan ver naar voren reiken */ const m = (u, dz, y, p) => { const q = a.t1 + T * u; return [q, mix(A.A[0], E.A[0], glad(0, 1, u)), y, heup(q)[2] + dz, p]; }; L = [m(.27, -.44, .46, 84), m(.54, .20, .46, 44), m(.78, .50, .31, 4)]; } else { const m = (u, w, y, p) => [a.t1 + T * u, mix(A.A[0], E.A[0], w), y, mix(A.A[2], E.A[2], w), p], g = Math.min(A.A[1], E.A[1], .115); L = [m(.36, .27, g + .33 * h, 74 * (.35 + .65 * h)), m(.70, .80, g + .20 * h, 14)]; }
  return c[i] = { t0: a.t1, t1: b.t0, k: kromme2([[a.t1, ...A.A, A.p], ...L, [b.t0, ...E.A, E.p]]), y0: A.yaw, dy };
}
// voor een zwaaiende voet: een kromme die door alle punten gaat zonder daar stil te vallen
export function kromme2(L) { const n = L[0].length - 1, m = L.map((r, i) => { const o = []; for (let c = 1; c <= n; c++) { if (!i || i === L.length - 1) { o.push(0); continue; } const a = L[i - 1], b = L[i + 1]; o.push((b[c] - a[c]) / (b[0] - a[0])); } return o; }); return t => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], h = b[0] - a[0], u = klem((t - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u, o = []; for (let c = 0; c < n; c++) o.push((2 * u3 - 3 * u2 + 1) * a[c + 1] + (u3 - 2 * u2 + u) * h * m[i][c] + (3 * u2 - 2 * u3) * b[c + 1] + (u3 - u2) * h * m[i + 1][c]); return o; }; }
function voet(k, t, H) { const S = SP[k]; let i = 0; while (i < S.length - 1 && t >= S[i + 1].t0) i++; const p = S[i]; if (t <= p.t1 || i === S.length - 1) return staand(p, t, H); const z = zwaai(k, i), q = z.k(t), u = glad(z.t0, z.t1, t); return { A: q.slice(0, 3), p: q[3], yaw: z.y0 + z.dy * u, vast: false }; }

// ---- de hele houding op tijd t ----
const ren = t => glad(14.44, 14.77, t);
export function stand(t) {
  const H = heup(t), B = BEKKEN(t), R = RUG(t); { const o = rugMee(B[1], R[0], t); B[1] -= o; R[0] += o; } const K = KOP(t), g = GEZICHT(t), w = ren(t), fx = Math.sin(B[0] * G), fz = Math.cos(B[0] * G);
  const HL = heupgewricht(H, B, 1), HR = heupgewricht(H, B, -1), vL = voet('Left', t, HL), vR = voet('Right', t, HR), voor = q => (q.A[0] - H[0]) * fx + (q.A[2] - H[2]) * fz;
  /* welk been voor is stuurt zijn heupen, zijn romp en zijn armen: de armen altijd tegengesteld, en een tel later */ const d = klem((voor(vL) - voor(vR)) / .85, -1.1, 1.1) * w; let da = 0; if (w > 0) { const t2 = t - .035, H2 = heup(t2), a = voet('Left', t2), b = voet('Right', t2); da = klem(((a.A[0] - b.A[0]) * fx + (a.A[2] - b.A[2]) * fz) / .85, -1.1, 1.1) * w; }
  const O = { t, H, yaw: B[0] - 13 * d, pit: B[1], rol: B[2], rug: [R[0], R[1], R[2] + 27 * da], kop: K, voet: { Left: vL, Right: vR }, hand: {}, gezicht: g };
  for (const [k, s] of [['Left', 1], ['Right', -1]]) {
    let f = VRIJ[k](t); if (w > 0) { const a = klem(-s * da * 1.05, -1, 1), on = .06 * Math.sin((t - .82 * (1 - glad(16.6, 17.6, t))) * 9.7 + s), r = a >= 0 ? [mix(.15, .03, a), mix(-.29, .05, a) + on, mix(.08, .35, a)] : [mix(.15, .27, -a), mix(-.29, -.08, -a) + on, mix(.08, -.33, -a)], W = WILD[k](t), ww = klem(W[0], 0, 1); for (let i = 0; i < 3; i++) f[i] = mix(f[i], mix(r[i], W[i + 1], ww), w); }
    const q = O.hand[k] = { p: f, krom: 26, w: 0, g: null }; for (const c of GREEP[k]) { const v = Math.min(glad(c.van - c.in, c.van, t), 1 - glad(c.tot, c.tot + c.uit, t)); if (v > q.w) { q.w = v; q.g = c; } } if (q.g) q.krom = mix(26, q.g.krom, q.w);
  }
  O.zwaard = glad(V.zwaard + .12, V.zwaard + .22, t); O.w = 1 - glad(V.over, V.vrij, t); return O;
}
export const greepPlek = (() => { const c = new Map(); return (g, t) => { if (Array.isArray(g.p?.[0])) { let k = c.get(g); if (!k) c.set(g, k = kromme(g.p)); return k(t); } return g.p; }; })();
export { heup };

// ---- de zak: hoe ver hij uit de deur getrokken is (meter) en hoe ver hij al scheurt ----
export const REK = kromme([[11.54, 0, 0], [11.72, .10, .2], [11.84, .13, .3], [11.96, .11, .3], [12.08, .02, .3], [12.3, .02, .3], [12.46, .17, .8], [12.5, .20, 1], [12.62, 0, 1]]);

// ---- Kling: een dood balletje dat meerolt. [t, x, hoogte boven de grond, z]. Tussen de punten rolt hij, en waar hij hoogte heeft stuitert hij ----
export const KLINGSTRAAL = .126; // zo groot is hij echt (kling.js, met zijn maat van .90)
const ROL = [
  [12.58, .0, .04, -20.05], [12.74, .05, .04, -19.04], [12.90, .10, .12, -18.06], [13.05, .11, 0, -17.18], [13.15, .10, .05, -16.62],
  [13.24, .09, 0, -16.1], [13.62, .07, 0, -14.54], [14.02, .04, 0, -12.97], [14.52, 0, 0, -11.13], [15.02, -.05, 0, -9.41], [15.52, -.1, 0, -7.81], [16.02, -.15, 0, -6.34], [16.24, -.16, 0, -5.73], [16.44, -.17, 0, -5.20], [16.54, -.22, .11, -4.36]
];
// na de schop rolt hij uit: vanaf dan wordt hij alleen maar langzamer, heel gelijkmatig, tot hij de ijzeren rand raakt. LIJN zegt hoe ver hij opzij ligt op elke plek van de straat: [z, x]. Vlak na de schop stuitert hij nog twee keer: [t, hoogte]
const LIJN = [[-5.2, -.17], [-4.5, .12], [-3.9, .32], [-3.1, .47], [-1.5, .60], [1, .67], [4, .67], [7, .61], [10, .42], [12.5, .245], [13.7, .14], [14.40, .075]], STUIT = [[16.44, 0], [16.52, .10], [16.62, 0], [16.70, .045], [16.78, 0]];
// op de rand: hij kruipt over het ijzer, helt over het gat, terug, nog een keer, en ligt stil: [t, x, z]
const PUTT = [[25.20, .11, 14.10], [25.40, .09, 14.27], [25.58, .075, 14.40], [25.70, .065, 14.475], [25.87, .055, 14.549], [26.02, .05, 14.519], [26.14, .05, 14.545], [26.24, .05, 14.537]];
// de put: waar hij ligt, hoe groot hij is, wanneer de bal de ijzeren rand raakt (om) en stilligt (stil), wanneer zijn lampjes aangaan, zijn antenne uitschuift, hij omkiept, loslaat en weg is
export const PUT = { z: 15, r: .46, rand: .022, om: 25.58, stil: 26.24, lamp: [26.84, 27.64], ant: [27.70, 27.98], kiep: 28.20, los: 28.68, weg: 28.80 };
const rolX = kromme(ROL.map(r => [r[0], r[1]])), rolZ = kromme2(ROL.map(r => [r[0], r[3]])), putt = kromme(PUTT), lijn = kromme(LIJN);
// hoe snel de tijd gaat (1 = gewoon) vanaf het moment dat hij het deksel ziet: bij de sprong en de tweede sprong, bovenaan met zijn zwaard omhoog, op het moment van de klap, terwijl het deksel omhoog gaat, als de bal aan komt rollen, op de rand, en bij zijn lampjes. GAT = wanneer de bal in beeld komt
export const GAT = 23.06, TRAAG = { zie: .66, sprong: .72, dubbel: .55, top: .24, raak: .30, deksel: .84, bal: .50, rand: .68, lamp: .56, van: GAT - .10 };
// de struikeling gaat even wat langzamer, dan zie je hem goed
export const tempoVal = t => 1 - .45 * glad(V.haak + .02, V.haak + .14, t) * (1 - glad(V.schop + .05, V.schop + .36, t));
// zo snel zou de tijd nu moeten gaan. m = wanneer hij sprong (spring), wanneer de klap raakte (raak), en in welk deel van de klap hij zit (fase)
export function wilTempo(t, m) { const K = TRAAG; if (t > K.van) return t > PUT.lamp[0] && t < PUT.lamp[1] ? K.lamp : t < PUT.om - .10 ? K.bal : t < 28.98 ? K.rand : 1; if (m.raak) { const a = t - m.raak; return a < .05 ? K.raak : a < .95 ? K.deksel : 1; } if (m.spring) { const u = t - m.spring; return m.fase === 'op' ? K.top : m.fase ? 1 : u > .20 ? K.dubbel : K.sprong; } return t > V.zie ? K.zie : 1; }
// de tijd volgt dat vloeiend. dt = gewone tijd
export const volgTempo = (nu, wil, dt) => nu + (wil - nu) * (1 - Math.exp(-(wil < nu ? 26 : 14) * dt));
/* de bal moet er ook gelijkmatig uitzien als de film langzamer loopt. Daarom rolt hij op de tijd zoals je die ziet: hier staat voor elke filmtijd hoeveel echte tellen er sinds de schop voorbij zijn. SPR = wanneer de sprong, het hoogste punt en de klap komen (gemeten in het spel) */
export const SPR = { spring: 20.25, op: [20.683, 20.825], raak: 20.917 };
const ZICHT = (() => { const L = [], e = 1 / 480; let t = V.schop, q = 0, tm = 1, n = 0; while (t < PUT.om) { if (n++ % 4 === 0) L.push([t, q]); const tempo = t < V.zwalk ? tempoVal(t) : t > V.duw ? tm : 1; if (t > V.duw) tm = volgTempo(tm, wilTempo(t, { spring: t > SPR.spring ? SPR.spring : 0, raak: t > SPR.raak ? SPR.raak : 0, fase: t < SPR.op[0] ? null : t < SPR.op[1] ? 'op' : 'neer' }), e); t += e * tempo; q += e; } L.push([PUT.om, q]); return L; })();
export const zicht = t => { let i = 0, j = ZICHT.length - 1; if (t <= ZICHT[0][0]) return 0; if (t >= ZICHT[j][0]) return ZICHT[j][1]; while (j - i > 1) { const k = (i + j) >> 1; if (ZICHT[k][0] <= t) i = k; else j = k; } const [a, qa] = ZICHT[i], [b, qb] = ZICHT[j]; return mix(qa, qb, (t - a) / (b - a)); };
export const UITROL = (() => { const T = ZICHT.at(-1)[1], S = 14.40 + 5.20, eind = .46; return { T, eind, begin: 2 * S / T - eind }; })(); // hoe lang hij rolt en hoe hard aan het begin en het eind, in de tijd die je ziet
const uitrol = t => { const q = zicht(t), { T, begin, eind } = UITROL; return -5.20 + begin * q - (begin - eind) / 2 * q * q / T; };
// tussen twee keer de grond raken gaat hij in een boog
const HOOG = ROL.map(r => [r[0], r[2]]), hup = (L, t) => { for (let i = 1; i < L.length; i++) { const [ta, ya] = L[i - 1], [tb, yb] = L[i]; if (t > tb) continue; const u = (t - ta) / (tb - ta); return ya > yb ? mix(ya, yb, u * u) : ya < yb ? mix(ya, yb, 1 - (1 - u) ** 2) : ya; } return 0; };
// over de rand: de bal draait om de binnenkant van het ijzer. phi = hoe ver (0 = precies in evenwicht). Eerst heel traag, dan steeds sneller, zoals een potlood dat omvalt. Bij PUT.los laat hij los en valt hij
const KIEP = (() => { const T = PUT.los - PUT.kiep, L = 10.6, a = 1 / Math.cosh(L * T); return { phi: v => a * Math.cosh(L * v), snel: L * a * Math.sinh(L * T), a }; })();
export function kling(t) {
  if (t < ROL[0][0]) return null; const r = KLINGSTRAAL, a = PUT, E = [a.z - a.r, a.rand];
  if (t < V.schop) return { x: rolX(t)[0], y: r + hup(HOOG, t), z: rolZ(t)[0], fase: 'rol' };
  if (t < a.om) { const z = uitrol(t); return { x: lijn(z)[0], y: r + hup(STUIT, t) + a.rand * glad(a.z - .625, a.z - .56, z), z, fase: 'rol' }; }
  if (t < a.ant[0]) { const [x, z] = putt(t); return { x, y: r + a.rand * glad(a.z - .625, a.z - .56, z), z, fase: t < a.om ? 'rol' : t < a.stil ? 'rand' : 'stil', u: klem((t - a.om) / (a.stil - a.om), 0, 1) }; }
  const phi0 = Math.asin((putt(a.stil)[1] - E[0]) / r), x = putt(a.stil)[0]; if (t < a.los) { const phi = t < a.kiep ? mix(phi0, KIEP.a, glad(a.ant[0], a.ant[1] + .10, t)) : KIEP.phi(t - a.kiep); return { x, y: E[1] + r * Math.cos(phi), z: E[0] + r * Math.sin(phi), fase: 'kiep', phi }; }
  const v = t - a.los, w = KIEP.snel * r; return { x, y: E[1] + r * Math.cos(1) - w * Math.sin(1) * v - 10 * v * v, z: E[0] + r * Math.sin(1) + w * Math.cos(1) * v, fase: 'val', phi: 1 + KIEP.snel * v };
}

// ---- na de klap, naast het open gat: hij kijkt het deksel na, kijkt over zijn schouder naar de drones, en zakt dan door zijn knieen voor de sprong. u = tellen na de klap ----
const BIJ = {
  H: kromme([[.30, 0, .70, 13.42], [.60, 0, .83, 13.44], [1.22, 0, .835, 13.44], [1.40, 0, .82, 13.43], [1.60, 0, .82, 13.44], [1.74, 0, .66, 13.42], [1.86, 0, .70, 13.46]]), B: kromme([[.30, 4, 16, 0], [.60, 4, -3, 0], [1.22, 4, -3, 0], [1.40, 16, 4, 0], [1.60, 14, 5, 0], [1.74, 2, 26, 0], [1.86, 0, 22, 0]]), R: kromme([[.30, 18, 0, 0], [.60, -9, 0, 0], [1.22, -9, 0, 0], [1.40, 6, 0, 34], [1.60, 8, 0, 34], [1.74, 24, 0, 0], [1.86, 18, 0, 0]]),
  K: kromme([[.30, 0, 30, 0], [.50, 0, 56, 0], [1.20, 0, 54, 0], [1.39, 104, 14, 0], [1.58, 106, 12, 0], [1.72, 0, -34, 0], [1.86, 0, -30, 0]]), G: kromme([[.30, 0, 1, .6], [1.20, 0, 1, .5], [1.39, 0, .9, .4], [1.58, .4, .6, .2], [1.72, .8, .3, 0], [1.86, .8, .3, 0]]), L: kromme([[.30, .24, -.26, .12], [.60, .18, -.40, .04], [1.38, .20, -.38, .06], [1.60, .20, -.38, .06], [1.74, .28, -.20, -.10], [1.86, .3, -.1, .1]]), Rh: kromme([[.30, .16, -.22, .26], [.60, .22, -.36, .10], [1.60, .22, -.36, .10], [1.74, .28, -.24, -.06], [1.86, .3, -.1, .1]])
};
export function bijPut(u) { const B = BIJ.B(u), hand = p => ({ p, krom: 26, w: 0, g: null }), voet = (x, z, yaw) => ({ A: enkel(x, 0, z, yaw, 0), yaw, p: 0, vast: true }); return { t: u, H: BIJ.H(u), yaw: B[0], pit: B[1], rol: B[2], rug: BIJ.R(u), kop: BIJ.K(u), voet: { Left: voet(.13, 13.54, 10), Right: voet(-.14, 13.28, -14) }, hand: { Left: hand(BIJ.L(u)), Right: hand(BIJ.Rh(u)) }, gezicht: BIJ.G(u), zwaard: 1, w: glad(.30, .44, u) * (1 - glad(1.74, 1.86, u)) }; }
