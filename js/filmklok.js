// Een film laten wachten tot iemand uitgepraat is, zonder iets aan de beweging te veranderen. Geen three.js.
// De tabellen van een film (houding, weg van Kling, camera) blijven in de goedgekeurde tijd staan. klok([[van, tot, erbij], ...]) rekt alleen de stukjes tussen van en tot op, elk met zoveel tellen erbij. Kies daarvoor een stukje waarin hij al bijna stilstaat.
// oud(t) = waar je in de tabellen bent op filmtijd t. Buiten die stukjes loopt dat precies even hard, dus daar is alles zoals het was. nieuw(o) = wanneer iets uit de tabellen nu gebeurt. rust(t) = hoe ver hij in zo'n wachtstuk zit (0 tot 1).
const glad = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function klok(stukken) {
  /* a = begin in filmtijd, d = hoe lang het was, D = hoe lang het nu is. Hij remt in r tellen af naar vaart m, en trekt in r tellen weer op: nergens een schok */ let erbij = 0; const S = stukken.map(([van, tot, e]) => { const d = tot - van, D = d + e, r = Math.min(.25, d * .5), q = { van, d, D, r, m: (d - r) / (D - r), a: van + erbij, na: erbij + e }; erbij += e; return q; });
  const in_ = (q, x) => { const { r, m, D, d } = q; return x < r ? x + (m - 1) * x * x / (2 * r) : x > D - r ? d - in_(q, D - x) : r * (1 + m) / 2 + m * (x - r); };
  const oud = t => { let af = 0; for (const q of S) { if (t <= q.a) break; if (t < q.a + q.D) return q.van + in_(q, t - q.a); af = q.na; } return t - af; };
  const nieuw = o => { let af = 0; for (const q of S) { if (o <= q.van) break; if (o < q.van + q.d) { let a = 0, b = q.D; for (let i = 0; i < 40; i++) { const x = (a + b) / 2; if (in_(q, x) < o - q.van) a = x; else b = x; } return q.a + (a + b) / 2; } af = q.na; } return o + af; };
  const rust = t => { let k = 0; for (const q of S) { const z = Math.min(.4, q.D * .4); k = Math.max(k, glad(q.a, q.a + z, t) * (1 - glad(q.a + q.D - z, q.a + q.D, t))); } return k; };
  /* alle tijden uit een lijst naar filmtijd: getallen en rijtjes getallen */ const lijst = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(nieuw) : nieuw(v)]));
  return { oud, nieuw, rust, lijst, erbij };
}
// staan wachten is nooit helemaal stil: hij verplaatst zijn gewicht een beetje en zijn hoofd beweegt mee. Zijn voeten blijven staan. k = hoe veel (rust)
export function wieg(O, t, k) { if (!(k > 0)) return O; O.H[0] += .011 * k * Math.sin(t * 1.7); O.H[1] -= .003 * k * (1 + Math.sin(t * 3.4)); O.H[2] += .005 * k * Math.sin(t * 1.15 + 1); O.yaw += 1.1 * k * Math.sin(t * 1.1 + .5); O.rug[1] += .9 * k * Math.sin(t * 1.7 + .4); O.kop[0] += 2.2 * k * Math.sin(t * .95 + .6); O.kop[1] += 1.5 * k * Math.sin(t * 1.6 + 2); O.kop[2] += 1.2 * k * Math.sin(t * 1.25); return O; }
