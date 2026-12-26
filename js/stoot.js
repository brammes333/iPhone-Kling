// Slaan zonder zwaard: een rechtse stoot, bij de volgende druk een linkse. Hier staan de tijden en de baan van zijn vuist.
// De regels (doel zoeken, wat er kapot gaat, wachten op iets dat aankomt) zijn die van de slag in slag.js. Zijn houding staat in stoothouding.js.
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const STOOT = {
  op: .09, houw: .075, uit: .17, buffer: .15,           // uithalen, stoten en terug: samen een derde seconde
  snel: 9, gewicht: 14, nog: 2.35,                      // m/s waarmee hij stoot, en vanaf welk moment de volgende stoot mag
  bereik: .70, laag: .62, zoek: .8, hoek: 55,           // hoe ver zijn knokkels komen, en hoe ver en hoe schuin hij nog naar een doel zoekt
  zet: .18, zetMax: .45, stuit: .24, wacht: 1.6,        // stap naar voren, en terugveren van iets hards
  uH: 1.66, bol: .11, knok: .075                        // het moment dat hij raakt, hoe dik zijn vuist telt, en hoe ver zijn knokkels voor zijn handpalm zitten
};
// de handpalm vanaf zijn voeten: opzij (naar de kant van die hand), omhoog, naar voren. hoog = op borsthoogte, laag = naar iets op de grond
const B = { u: [1, 1.3, 1.5, 1.7, 2, 2.35, 3],
  hoog: [[.24, 1.02, -.06], [.19, 1.10, .22], [.09, 1.19, .47], [.02, 1.22, .62], [.02, 1.21, .60], [.10, 1.16, .40], [.15, 1.12, .30]],
  laag: [[.24, .92, -.02], [.19, .78, .26], [.09, .56, .46], [.02, .40, .57], [.02, .41, .55], [.11, .70, .40], [.16, .96, .28]] };
const punt = (L, u) => { let i = 0; while (i < B.u.length - 2 && u > B.u[i + 1]) i++; const k = klem((u - B.u[i]) / (B.u[i + 1] - B.u[i]), 0, 1); return L[i].map((x, j) => x + (L[i + 1][j] - x) * k); };
// kant: 1 = links, -1 = rechts
export function stootBaan(u, laag, kant) { const a = punt(B.hoog, u), b = punt(B.laag, u); return [(a[0] + (b[0] - a[0]) * laag) * kant, a[1] + (b[1] - a[1]) * laag, a[2] + (b[2] - a[2]) * laag]; }
export function stootMik(y, kant) { const h = stootBaan(STOOT.uH, 0, kant), l = stootBaan(STOOT.uH, 1, kant), laag = klem((h[1] - y) / (h[1] - l[1]), 0, 1); return { laag, u: STOOT.uH, zij: Math.atan2(h[0], h[2] + STOOT.knok) }; }
export const stootDuur = u => STOOT.houw * Math.max(0, u - 1);
