// Waar het schip vliegt: alleen getallen, zonder three.js. Alles in maten van de stad (x = oost, z = zuid, y = omhoog) en in tellen.
// Drie stukken die zonder sprong in elkaar overgaan: komt (uit de smog in het zuiden, over de daken van de overkant), rondje (hij hangt boven het kanaal en zwaait heen en weer, zijn kop blijft jouw kant op draaien) en neer (het laatste schot, tollen, over het dak van het kanon, boven de smog in het oosten draaien, en het kanaal in).
// Een stand is { p: [x, y, z], yaw, pitch, roll }: yaw 0 kijkt naar het zuiden (+z), pitch boven 0 = neus omlaag, roll boven 0 = zijn linkerkant omhoog.
const PI = Math.PI, G = PI / 180, TAU = PI * 2, klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { const u = klem((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// waar het kanon staat, en het midden van zijn rondje. e = de kant die hij heen en weer gaat, n = de kant van het kanon op
// Hij hangt boven het kanaal en hoger dan de daken aan de overkant (die zijn 31 m hoog, hij is 46 m lang en steekt er dus boven uit). Hij vloog er dwars doorheen (de eigenaar, 31 december 2026: "dat moet niet kunnen"). Schuif je hem lager of verder weg, meet dan alles opnieuw: tests/schipruimte.mjs
export const KANON = [46.4, 17.4, 25.2], MIDDEN = [23, 40, 69];
const E = [.925, .380], N = [.380, -.925];
// T = zo lang duurt een rondje. lang en diep = hoe ver heen en weer, en hoe ver naar je toe
export const RONDE = { T: 18, lang: 23, diep: 8.5, hoog: 2.6, draai: 70 * G };
// het rondje. ronde = 0, 1, 2: na hoeveel treffers. Er mag ook een getal tussenin (0,3): laat dat na een treffer in anderhalve tel oplopen, dan springt er niets. De maat van de tijd blijft gelijk; wil je hem ook sneller, laat t dan sneller lopen (SNEL)
export const SNEL = ronde => 1 + .06 * ronde;
export function rondje(t, ronde = 0) {
  const r = klem(ronde, 0, 2), w = TAU / RONDE.T, f = PI + w * t, s = Math.sin(f), c = Math.cos(f), a = RONDE.lang + 1.5 * r, b = RONDE.diep + 1.2 * r;
  const l = a * s + r * .9 * Math.sin(3 * f + .8), d = b * c + r * .7 * Math.sin(4 * f), x = MIDDEN[0] + E[0] * l + N[0] * d, z = MIDDEN[2] + E[1] * l + N[1] * d, y = MIDDEN[1] + 1.85 * r * r /* voor het laatste schot hangt hij scheef (kantel in kanonmik.js): dan zakt zijn achterkant een heel eind */ + (RONDE.hoog + .5 * r) * Math.sin(2 * f + .7) + r * .6 * Math.sin(5 * f + 1.1);
  /* hij kijkt naar het kanon, en draait mee met de kant die hij op gaat, net iets eerder dan hij gaat */ const naar = yawNaar(x, z), q = f + .42, yaw = naar - RONDE.draai * Math.cos(q) + r * .07 * Math.sin(4 * f + 1.3), snel = RONDE.draai * Math.sin(q) * w;
  return { p: [x, y, z], yaw, pitch: .055 + .045 * Math.sin(2 * f) + r * .035 * Math.sin(5 * f + .4), roll: -.62 * snel + r * .055 * Math.sin(3 * f + 2) + r * .03 * Math.sin(7 * f) };
}
/* de richting van een plek naar het kanon, zonder sprong bij 180 graden: hij hangt altijd ten zuiden ervan */ const yawNaar = (x, z) => PI - Math.atan2(KANON[0] - x, z - KANON[2]);
const rij = q => [...q.p, q.yaw, q.pitch, q.roll], stand = L => ({ p: [L[0], L[1], L[2]], yaw: L[3], pitch: L[4], roll: L[5] });
// hoe snel een baan op tel t gaat, uit twee standen vlak bij elkaar: [vx, vy, vz, yaw per tel, ...]
export const vaart = (f, t, h = 1e-3) => { const a = rij(f(t - h)), b = rij(f(t + h)); return b.map((v, i) => (v - a[i]) / (2 * h)); };

// ---- hij komt eraan ----
export const KOMT = { T: 8.5 };
/* tussen de torens door: links van hem staat er een van 97 m */ const VAN = [33, 60, 176, PI + .05, .10, .02], VAN_V = [0, -.6, -16, .01, .012, 0]; let eind = null;
// t van 0 tot KOMT.T. Op het eind is hij op rondje(0, 0), met dezelfde snelheid en dezelfde draai. van = { L, V }: hing hij al ergens boven de stad (wachtrand.js), dan komt hij daarvandaan, met de vaart die hij had
export function komt(t, van = null) {
  const A0 = van?.L || VAN, A1 = van?.V || VAN_V;
  const T = KOMT.T, u = klem(t / T); eind ??= [rij(rondje(0, 0)), vaart(q => rondje(q, 0), 0), vaart(q => { const v = vaart(w => rondje(w, 0), q); return stand(v); }, 0)]; const [P, V, A] = eind;
  /* een kromme van de vijfde graad: plaats, snelheid en versnelling kloppen aan het eind precies */ const u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u, h = [1 - 10 * u3 + 15 * u4 - 6 * u5, u - 6 * u3 + 8 * u4 - 3 * u5, 10 * u3 - 15 * u4 + 6 * u5, -4 * u3 + 7 * u4 - 3 * u5, .5 * u3 - u4 + .5 * u5];
  /* onderweg een boogje omhoog, over de daken heen: aan het begin en het eind is het nul, ook de vaart */ const op = 640 * u3 * (1 - u) ** 3;
  return stand(P.map((p, i) => (i === 1 ? op : 0) + h[0] * A0[i] + h[1] * A1[i] * T + h[2] * p + h[3] * V[i] * T + h[4] * A[i] * T * T));
}

// ---- hij stort neer ----
// de tijden in neer(t): dak = recht boven het kanon, val = zijn neus gaat omlaag, raak = zijn neus raakt de bodem van het kanaal, klap = zijn staart slaat neer, ligt = hij ligt stil
export const NEER = { T: 15.6, dak: 4.7, smog: 8.2, val: 9.9, raak: 11.35, klap: 12.15, ligt: 14.9 };
// zoals hij blijft liggen: zijn neus op x = 22, scheef tegen de zuidwand van het kanaal. Het wrak (schipwrak.js) ligt op precies deze plek
export const LIGT = { p: [45, -5.35, 76], yaw: -90 * G, pitch: 1.6 * G, roll: 5.5 * G };
// [tel, x, y, z, richting (graden), neus omlaag, scheef]
const WEG = [[1.5, 0, 0, 0, 0, 4, -16], [3.1, 35, 29.5, 58, 250, 10, 22], [4.7, 46.6, 26.9, 25, 160, -5, -9], [6.2, 72, 37, -14, 128, -10, 24], [7.5, 112, 50, -14, 72, -5, 34], [8.8, 141, 52, 22, 14, 6, 30], [9.9, 135, 43, 62, -48, 20, 20], [10.7, 106, 29, 76, -84, 36, 5], [11.35, 75, 9.6, 76.4, -92, 40, -5], [11.75, 65.2, 1.2, 76.2, -91, 24, -2], [12.15, 58.2, -4.55, 76, -90, 4, 4], [12.7, 52.2, -5.05, 76, -89, .5, 6], [13.6, 46.9, -5.28, 76, -89.6, 1.4, 5.2]];
const banen = new WeakMap();
// een gladde kromme door de rijen K (eerste getal = de tel) met de snelheid v0 aan het begin en stil aan het eind: een natuurlijke derdegraads kromme, dus ook in de versnelling geen sprong
function kromme(K, v0) {
  const n = K.length, m = K[0].length - 1, H = [], V = K.map(() => new Array(m).fill(0)); for (let i = 0; i + 1 < n; i++) H.push(K[i + 1][0] - K[i][0]); for (let j = 0; j < m; j++) V[0][j] = v0[j] || 0;
  for (let j = 0; j < m; j++) { const a = [], b = []; /* vegen: de snelheid in elk punt zo dat de versnelling links en rechts gelijk is */ for (let i = 1; i < n - 1; i++) { const p = 1 / H[i - 1], q = 1 / H[i], r = 3 * ((K[i][j + 1] - K[i - 1][j + 1]) * p * p + (K[i + 1][j + 1] - K[i][j + 1]) * q * q) - (i === 1 ? p * V[0][j] : 0), d = 2 * (p + q) - (i > 1 ? p * a[i - 1] : 0); a[i] = q / d; b[i] = (r - (i > 1 ? p * b[i - 1] : 0)) / d; } for (let i = n - 2; i > 0; i--) V[i][j] = b[i] - a[i] * V[i + 1][j]; }
  return t => { let i = 0; while (i < n - 2 && t >= K[i + 1][0]) i++; const h = H[i], u = klem((t - K[i][0]) / h), u2 = u * u, u3 = u2 * u; return V[i].map((v, j) => (2 * u3 - 3 * u2 + 1) * K[i][j + 1] + (u3 - 2 * u2 + u) * h * v + (3 * u2 - 2 * u3) * K[i + 1][j + 1] + (u3 - u2) * h * V[i + 1][j]); };
}
// van = de stand waarin hij geraakt wordt (wat rondje toen gaf), met v = zijn snelheid op dat moment (vaart(q => rondje(q, ronde), t)); zonder v begint hij stil. Geef steeds hetzelfde ding mee: de kromme wordt dan maar een keer uitgerekend
export function neer(t, van = null) {
  const q = van || (neer.los ??= { ...rondje(3, 2), v: vaart(w => rondje(w, 2), 3) }); let f = banen.get(q);
  if (!f) { const a = rij(q), v = q.v || [0, 0, 0, 0, 0, 0], K = WEG.map(([T, x, y, z, g, p, s]) => [T, x, y, z, g * G, p * G, s * G]); /* de eerste tel en een half zwiept hij door de klap opzij en omhoog, half een slag om. Hij draait rechtsom, een hele slag voor hij boven het dak is */ const k = Math.round((a[3] - 250 * G - 260 * G) / TAU); for (const r of K) r[4] += k * TAU; K[0] = [1.5, a[0] + .6 * v[0] + (24 - a[0]) * .35, Math.min(52, a[1] + 2.4), a[2] + .6 * v[2] + (74 - a[2]) * .35, (a[3] + K[1][4]) / 2 + .35, 9 * G, -20 * G]; const L = LIGT; f = kromme([[0, ...a], ...K, [NEER.ligt, ...L.p, L.yaw + k * TAU, L.pitch, L.roll]], v); f.k = k * TAU; banen.set(q, f); }
  const L = f(Math.min(t, NEER.ligt)), N = NEER; return { ...stand(L), fase: t < N.dak - 1.3 ? 'tolt' : t < N.dak + 1.2 ? 'dak' : t < N.val ? 'smog' : t < N.raak ? 'val' : t < N.klap ? 'raakt' : t < N.ligt ? 'ploegt' : 'ligt' };
}
// waar zijn neus is (de punten van zijn grijpers, 23 m voor zijn midden), en zijn staart: voor stof, vonken en wie ervoor wegrent
export const punt = (q, voor = 23, op = 0, links = 0) => { const [sy, cy, sp, cp, sr, cr] = [Math.sin(q.yaw), Math.cos(q.yaw), Math.sin(q.pitch), Math.cos(q.pitch), Math.sin(q.roll), Math.cos(q.roll)], x = links * cr - op * sr, y1 = links * sr + op * cr, y = y1 * cp - voor * sp, z = y1 * sp + voor * cp; return [q.p[0] + x * cy + z * sy, q.p[1] + y, q.p[2] - x * sy + z * cy]; };
