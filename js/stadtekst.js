// Welke woorden er in de stad staan, en waar. De eigenaar wil in de grote straten bijna geen grappige teksten: daar zijn winkelborden droog en veel panden zeggen niets. De grappen zitten in de stegen en op dichte deuren, elke grap precies een keer.
// Alles wat de stad met k.bord(naam, ...) of posters() op een muur zet gaat hier doorheen (zeefTeksten, in stad.js). Tekenen blijft dus overal hetzelfde: hier wordt alleen gekozen of het er mag staan, of dat er iets zonder woorden komt. Er wordt niet geloot, zodat de rest van de stad niet verandert.
import { HUIZEN, PIJLERS, STRATEN, baanBijX, hoog, opBaan } from './stadkaart.js';
import { PIJLEN } from './stadpijl.js';
import { plaats } from './stadbak.js';
// de grote straten. Al het andere is een steeg, een trap of de bodem van het kanaal
export const GROOT = new Set(['U', 'M', 'Q', 'B', 'C', 'D', 'S']);
// ---- de grappen, elk precies een keer ----
// op een muur: hij neemt de plek over van de graffiti die daar toch al zat (het dichtst bij x, z). Zo staat hij nooit in een raam
export const MUURGRAP = [
  { n: 'g_dak', x: -81, z: -65.5 }, { n: 'g_trap', x: -81, z: 13.3 }, /* Stair Street */ { n: 'g_kat', x: -15.8, z: 19.9 }, /* Cat Stairs */
  { n: 'g_licht', x: -19.3, z: -58.5 }, { n: 'g_grot', x: -66.5, z: -54.1 }, /* Laundry Alley */ { n: 'g_hier', x: -50.9, z: 2 }, /* Pipe Alley */ { n: 'g_niemand', x: 26.2, z: 7.9 }, /* Nobody Lane */ { n: 'g_duik', x: 5.7, z: 62.4 } /* de bodem van het kanaal */
];
// een briefje op een deur die toch dicht is (het dichtst bij x, z)
export const BRIEFJES = [{ n: 'n_beroofd', x: -1.3, z: -82.5 }, /* Upper Row */ { n: 'n_minuten', x: 26.7, z: 27.8 }, /* Canal Street */ { n: 'n_verhuisd', x: -.6, z: -57.8 }, /* Laundry Alley */ { n: 'n_mat', x: 15.1, z: -47 }, /* Bridge Street */ { n: 'n_hond', x: -87.2, z: 6.1 } /* Stair Street */];
// het bord van de trein, aan een pijler in Track Street
export const LIJNBORD = { n: 'spoor', x: -28 };

const GRAP = new Set(['g_hier', 'g_grot', 'g_licht', 'g_dak', 'g_tag3']), NAAM = new Set(['g_tag1', 'g_tag2']), POSTER = new Set(['evac', 'vermist', 'werk', 'boks', 'sirene']), DICHT = new Set(['toegang1', 'toegang2', 'toegang3']);
const WINKEL = new Set(['noodles', 'wasserij', 'lommerd', 'brood', 'thee', 'kapper', 'onderdelen', 'radio', 'vis', 'ijzer', 'kleding', 'apotheek', 'fiets']);
// in welke straat hangt iets? Gemeten anderhalve meter voor de muur
export function inStraat(x, y, z) {
  if (y < -3) return 'W'; let b = 1e9, w = 'U'; for (const s of STRATEN) { if (s.id === 'W') continue; for (let i = 1; i < s.p.length; i++) { const [a, c] = [s.p[i - 1], s.p[i]], X = c[0] - a[0], Z = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z))), d = Math.hypot(a[0] + X * t - x, a[1] + Z * t - z) - s.b / 2; if (d < b) { b = d; w = s.id; } } } return w;
}
const pijlplek = PIJLEN.filter(q => q.h !== undefined).map(q => { const H = HUIZEN[q.h], A = H.q[q.kant], B = H.q[(q.kant + 1) % 4], w = Math.hypot(B[0] - A[0], B[1] - A[1]); return [A[0] + (B[0] - A[0]) / w * q.u, H.y + q.y, A[1] + (B[1] - A[1]) / w * q.u]; });
export function zeefTeksten(k) {
  const bord = k.bord, n = {}, tel = s => n[s] = (n[s] || 0) + 1, hoeveel = s => n[s] || 0, op = new Set();
  // geeft de naam terug die er echt komt, of null: niets
  const kies = (naam, p, r) => {
    const graf = naam.startsWith('g_'), po = POSTER.has(naam); if (!graf && !po && !DICHT.has(naam) && !WINKEL.has(naam)) return naam;
    const s = inStraat(p[0] + r[0] * 1.5, p[1], p[2] + r[1] * 1.5), groot = GROOT.has(s), vak = m => s + Math.round(p[0] / m) + ',' + Math.round(p[1] / 9) + ',' + Math.round(p[2] / m);
    if (graf) { let b = null, d = 1.4; for (const q of MUURGRAP) { const e = Math.hypot(q.x - p[0], q.z - p[2]); if (e < d && !op.has(q.n)) { d = e; b = q; } } if (b) { op.add(b.n); return b.n; } }
    const bijpijl = pijlplek.some(q => Math.hypot(q[0] - p[0], q[2] - p[2]) < 1.25 && Math.abs(q[1] - p[1]) < 1.6);
    if (graf) { if (bijpijl) return null; if (naam === 'g_hag' || naam === 'g_oog' && !groot) return naam; const i = tel('g' + s); if (!groot && NAAM.has(naam) && hoeveel(naam + s) < 1) { tel(naam + s); return naam; } return [groot ? null : 'g_veeg', 'g_krab1', 'g_veeg', null, 'g_krab2', groot ? 'g_oog' : 'g_krab1'][i % 6]; }
    /* voor een grap of een pijl hangt geen papier */ if (po && [...MUURGRAP, ...pijlplek.map(q => ({ x: q[0], z: q[2], r: 1.9 }))].some(q => Math.hypot(q.x - p[0], q.z - p[2]) < (q.r || 2.6) && Math.abs(r[0] * (q.x - p[0]) + r[1] * (q.z - p[2])) < .6)) return null;
    if (po) { /* per stuk straat een poster die je kunt lezen, daarnaast oud papier waar niets meer op staat. Wie vecht hangt alleen bij de kroeg in de buurt */ const v = vak(groot ? 13 : 9), w = vak(4.5); if (tel('p' + w) > 3) return null; if (!bijpijl && !(naam === 'boks' && s !== 'D' && s !== 'L3') && hoeveel('l' + v) < 1 && hoeveel(naam + s) < 2) { tel('l' + v); tel(naam + s); return naam; } return hoeveel('p' + w) % 2 ? 'papier1' : 'papier2'; }
    if (DICHT.has(naam)) return naam === 'toegang3' && tel('d' + vak(12)) > 1 ? 'streep' : naam; /* waar het ophoudt: om de paar meter woorden, ertussen alleen strepen */
    /* winkels: in een straat nooit twee keer dezelfde, en in een grote straat is een op de drie borden kaal */ const i = tel('w' + s); if (tel(naam + s) > 1 || groot && i % 3 === 0) return i % 2 ? 'leeg1' : 'leeg2'; return naam;
  };
  const plek = (p, r) => [p, [r[0] - p[0], r[2] - p[2]]];
  k.bord = function (naam, x, y, z, b, h, o) { const p = this.punt([x, y + h / 2, z]), r = this.punt([x, y + h / 2, z + 1]), m = kies(naam, ...plek(p, r)); if (!m) return; if (op.has(m)) { /* een grap: de letters niet uitrekken, in het midden van dezelfde plek */ const [u0, v0, u1, v1] = this.borden[m], H = Math.min(h, b * (v1 - v0) / (u1 - u0)); y += (h - H) / 2; h = H; } bord.call(this, m, x, y, z, b, h, o); };
  /* voor losse vellen papier (posters() in stadhuis.js) */ k.papier = naam => kies(naam, ...plek(k.punt([0, .4, 0]), k.punt([0, .4, 1])));
}
// de briefjes op de deuren en het bord van de trein. DEUREN komt uit stadhuis.js
export function briefjes(k, DEUREN) {
  k.plak(() => { for (const q of BRIEFJES) { let b = null, d = 2; for (const e of DEUREN) { const l = Math.hypot(e.p[0] - q.x, e.p[2] - q.z); if (e.dicht && l < d) { d = l; b = e; } } if (!b) throw Error('geen dichte deur voor ' + q.n); const uit = b.plank ? .262 : .03; k.op(plaats(b.p[0] + b.n[0] * uit, b.p[1] + 1.12, b.p[2] + b.n[2] * uit, Math.atan2(b.n[0], b.n[2]), 0, .05), () => k.bord(q.n, 0, 0, 0, .84, .59, { licht: .92 })); } });
  { const x = PIJLERS.reduce((a, b) => Math.abs(b - LIJNBORD.x) < Math.abs(a - LIJNBORD.x) ? b : a), q = opBaan(baanBijX(x)), y = hoog(q.x, q.z); k.op(plaats(q.x, y + 2.35, q.z, q.yaw), () => { k.doos(-.94, -.04, .82, .94, .58, .875, '#3c2d27'); k.bord(LIJNBORD.n, 0, 0, .88, 1.8, .54, { licht: .86 }); }); }
}
