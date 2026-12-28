// De eigen klanken van de lift en de winkel: het liftmuziekje, belletjes, zoemers, een veer die nawiebelt en Kling die giechelt. Tijdelijk, tot de echte opnames van ElevenLabs er zijn: de lijst met Y-nummers staat in docs/delen/winkel.md.
// Alles gaat via S.praat.uit, en alleen als het geluid aan staat (S.geluid.ac). Een los toontje: noot(S, hoogte, tellen, hard, { soort, naar = hoogte op het eind, na = zoveel later }).
export function noot(S, hz, T, vol, { soort = 'triangle', naar = hz, na = 0, op = .012, los = .5 } = {}) {
  const a = S.geluid.ac; if (!a || vol <= 0) return; const t = a.currentTime + .005 + na, o = a.createOscillator(), g = a.createGain(); o.type = soort; o.frequency.setValueAtTime(hz, t); if (naar !== hz) o.frequency.exponentialRampToValueAtTime(naar, t + T); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + op); g.gain.setValueAtTime(vol, t + T * (1 - los)); g.gain.exponentialRampToValueAtTime(.0005, t + T); o.connect(g); g.connect(S.praat.uit); o.start(t); o.stop(t + T + .02);
}
// het belletje van de lift: twee tonen, de tweede lager. vals = na de klap klinkt hij scheef
export const ding = (S, vol = 1, vals = 0) => { for (const [f, k, T] of [[1175, 1, 1.4], [2350, .35, .8], [3527, .16, .5]]) noot(S, f * (1 - .055 * vals), T, .07 * k * vol, { soort: 'sine', op: .003, los: .97 }); for (const [f, k, T] of [[932, 1, 1.7], [1865, .3, 1]]) noot(S, f * (1 - .075 * vals), T, .06 * k * vol, { soort: 'sine', op: .003, los: .97, na: .34 }); };
// het muziekje in de lift: een slome bossa van acht tellen. i = de hoeveelste halve tel, vals = hoe scheef hij loopt (0 tot 1)
const LIED = [659, 0, 587, 659, 0, 494, 0, 440, 523, 0, 494, 440, 0, 392, 0, 0], BAS = [220, 0, 0, 330, 220, 0, 330, 0, 196, 0, 0, 294, 196, 0, 294, 0];
export const muzak = (S, i, vals = 0, vol = 1) => { const n = i % 16, w = 1 - vals * (.10 + .16 * Math.abs(Math.sin(i * 2.3))); if (LIED[n]) noot(S, LIED[n] * w, .34 + .5 * vals, .035 * vol, { soort: vals > .3 ? 'sawtooth' : 'sine', naar: LIED[n] * w * (1 - .3 * vals), op: .02, los: .8 }); if (BAS[n]) noot(S, BAS[n] / 2 * w, .30, .05 * vol, { soort: 'triangle', los: .7 }); if (n % 2) S.geluid.tik(.10 * vol, 5200); };
// fout! een lelijke zoemer
export const zoemer = (S, vol = 1, T = .5) => { for (const f of [147, 155, 311]) noot(S, f, T, .045 * vol, { soort: 'square', los: .08, naar: f * .97 }); };
// een metalen veer die nawiebelt: boing
export const boing = (S, vol = 1) => { for (let i = 0; i < 9; i++) noot(S, 210 + 160 * (i % 2) * Math.exp(-i * .18), .085, .10 * vol * Math.exp(-i * .26), { soort: 'triangle', naar: 360 - 150 * (i % 2), na: i * .078, los: .4 }); };
// een giechel van Kling: een paar snelle hoge hikjes die omhoog of omlaag lopen
export const giechel = (S, vol = 1, hoog = 1) => { const n = 3 + Math.floor(Math.random() * 4), f = (820 + Math.random() * 380) * hoog, r = Math.random() < .5 ? 1.05 : .94; for (let i = 0; i < n; i++) noot(S, f * r ** i, .075, .045 * vol, { soort: 'square', naar: f * r ** i * 1.28, na: i * .105 + Math.random() * .012, los: .5, op: .006 }); };
// bubbels
export const bubbel = (S, vol = 1) => { const f = 380 + Math.random() * 900; noot(S, f, .07, .05 * vol, { soort: 'sine', naar: f * 1.9, los: .6, op: .004 }); };
// een kassa: rinkel en een la
export const kassa = (S, vol = 1) => { for (let i = 0; i < 3; i++) noot(S, 2637 + 40 * i, .5, .03 * vol, { soort: 'sine', na: i * .045, op: .002, los: .95 }); S.geluid.blik(.10 * vol); };
