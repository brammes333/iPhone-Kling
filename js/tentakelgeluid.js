// Geluiden van de octopus-baas die het spel zelf uitrekent, zonder opname (wens van de eigenaar, 1 januari 2027): zuignappen die een voor een van de grond ploppen als zijn tentakel vastzit.
// Los van de rest: MAAK geeft per versie een kale golf (-1 tot 1). zetKlaar legt ze in de speler (klank.js) alsof het opnames zijn. Wanneer ze klinken staat in oefengeluid.js.
const TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x));
// steeds dezelfde worp: zo klinkt het elke keer dat je het spel start hetzelfde
const worp = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// een klankkast: hij galmt kort na op zijn eigen toon. q = hoe lang
const kast = (sr, hz, q) => { const r = Math.exp(-Math.PI * hz / q / sr), a = 2 * r * Math.cos(TAU * hz / sr), b = -r * r, g = 1 - r; let y1 = 0, y2 = 0, x1 = 0, x2 = 0; return x => { const y = g * (x - x2) + a * y1 + b * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; }; /* min x2: niets onder zijn eigen toon, want dat hoor je op een telefoon toch niet */
const netjes = (d, top = .9) => { let p = 1e-6; for (const x of d) p = Math.max(p, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= top / p; const n = Math.min(d.length, 400); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; return d; };

// een zuignap die loslaat: eerst zuigt hij nat, dan schiet de toon omhoog en is hij los. groot = hoe groot de zuignap is
function plop(d, sr, t0, hard, groot, R) {
  const i0 = t0 * sr | 0, f0 = 300 / groot * (.9 + .2 * R()), f1 = f0 * (3.4 + R()), T = .050 * groot, nat = kast(sr, 1250 / groot, 3.5), na = kast(sr, f1 * .9, 7); let h = 0;
  for (let i = 0; i < .22 * sr && i0 + i < d.length; i++) {
    const t = i / sr, z = .020, u = klem((t - z) / T, 0, 1), los = t >= z ? 1 : 0; h += TAU * (f0 + (f1 - f0) * u ** 1.7) / sr;
    const toon = los * Math.sin(h) * Math.min(1, (t - z) * 900) * Math.exp(-Math.max(0, t - z - T * .55) * 62), lucht = (R() * 2 - 1) * (t < z ? (t / z) ** 2 * .55 : Math.exp(-(t - z) * 95)), druppel = nat((R() * 2 - 1) * (los * Math.exp(-(t - z) * 34) * .9 + .25 * (1 - los)));
    d[i0 + i] += hard * (toon + .30 * lucht + 2.2 * druppel + .8 * na(lucht));
  }
}
// een hele rij: ze laten steeds sneller los, van klein naar groot, en de laatste is de hardste
function rij(sr, n, T, R) { const d = new Float32Array((T + .30) * sr | 0); for (let k = 0; k < n; k++) { const u = k / (n - 1); plop(d, sr, T * (1 - (1 - u) ** 1.0) ** .72, k === n - 1 ? 1.5 : .45 + .35 * u + .2 * R(), k === n - 1 ? 1.55 : .62 + .45 * u + .15 * R(), R); } return netjes(d); }
/* [naam, maak]: O91 = een zuignap. O92 = een hele rij */
export const MAAK = [
  ...[.85, 1, 1.15, 1.3].map((g, i) => ['O91', sr => { const d = new Float32Array(.26 * sr | 0); plop(d, sr, .004, 1, g, worp(11 + i)); return netjes(d); }]),
  ...[0, 1].map(i => ['O92', sr => rij(sr, 9, .46, worp(40 + i))])];
// hard en lengte staan erbij zoals bij een opname. De naam van het bestand bestaat niet: hij ligt al klaar, dus er wordt niets opgehaald
export async function zetKlaar(K) {
  await K.klaar; if (!K.L || K.L.O91) return; const sr = K.ont.sampleRate, L = {};
  for (const [id, maak] of MAAK) { await K.beurt(); /* een voor een, dan hapert het beeld niet */ const d = maak(sr), v = (L[id] ??= { v: [] }).v, f = id + '-' + v.length, b = new AudioBuffer({ numberOfChannels: 1, length: d.length, sampleRate: sr }); b.copyToChannel(d, 0); K.b[f + '@0'] = b; v.push({ f, a: 0, d: d.length / sr, k: 1 }); } Object.assign(K.L, L);
}
