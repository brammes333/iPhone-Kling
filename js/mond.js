// Hoe een gezicht beweegt als iemand praat: welke stand de mond heeft bij elke letter, hoe vloeiend dat gaat, en waar de nadruk valt. Los van three.js: figuur.js (de held), kling.js, smolder.js en pinch.js zetten het op hun eigen botten en licht.
// Met een echte stem (S.stem uit stemmen.js) zegt zijn geluid hoe ver de mond open gaat: hard(wie) van 0 tot 1, en letter(wie) welke vorm hij heeft. Zonder stem lopen de letters van de tekst op het scherm mee (praat.js).
// De klok is de echte tijd: ook als het spel bijna stilstaat praat hij gewoon door.
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), zacht = (r, dt) => 1 - Math.exp(-r * dt);
// mondstand per letter: [kaak, breed, tuit, dicht, bijt]
export const LETTER = { a: [.75, .25, 0, 0, 0], e: [.42, .6, 0, 0, 0], i: [.28, .8, 0, 0, 0], y: [.28, .7, 0, 0, 0], o: [.55, 0, .75, 0, 0], u: [.30, 0, .95, 0, 0], w: [.15, 0, 1, .3, 0], m: [0, .1, 0, 1, 0], b: [0, .1, 0, 1, 0], p: [0, .1, .2, 1, 0], f: [.05, .2, 0, .2, 1], v: [.05, .2, 0, .2, 1], h: [.40, .2, 0, 0, 0], ' ': [.06, .1, 0, .25, 0], '.': [0, 0, 0, .5, 0], ',': [0, 0, 0, .4, 0] }, ANDERS = [.22, .3, .1, .1, 0];
/* met zijn echte stem: hoe hard hij praat bepaalt hoe ver zijn mond open gaat, de letter welke vorm hij heeft. Zonder letter (zuchten, lachen) alleen hoe hard */
export const opStem = (l, h) => l ? [h * (.22 + .85 * l[0]), l[1], l[2], Math.max(l[3], .6 * (1 - Math.min(1, h * 4))), l[4]] : [.62 * h, .15, 0, .5 * (1 - Math.min(1, h * 5)), 0];
export const vorm = c => /[a-z]/.test(c) ? LETTER[c] || ANDERS : null;
/* welke van de acht getekende monden van de held erbij hoort (PRAAT in heldgezicht.js): 0 lippen op elkaar, a, e, i, o, oe, f, en 7 = al het andere */ const KLANK = { m: 0, b: 0, p: 0, a: 1, h: 1, e: 2, i: 3, y: 3, j: 3, o: 4, u: 5, w: 5, q: 5, f: 6, v: 6 };
const DICHT = [0, .05, 0, 1, 0], STIL = [0, 0, 0, 0, 0], LIPPEN = /[mbp]/, NADRUK = { hard: .45, boven: .14, gem: .25, wacht: .32, af: 3.4 }; // NADRUK: zo hard moet het minstens zijn, zoveel boven het gemiddelde van de laatste halve tel (dat nooit onder gem komt), zoveel tellen tot de volgende, en hoe snel hij wegzakt

export class Mond {
  // wie = kling, held, smolder of pinch. Elk beeld een keer stap(dt)
  constructor(S, wie) { this.S = S; this.wie = wie; this.v = [0, 0, 0, 0, 0]; this.q = null; this.qt = this.n = this.stilT = 0; this.e = 1 / 60; this.hard = null; this.c = ''; this.praat = this.echt = this.lip = false; this.h = this.w = this.ew = 0; this.nadruk = this.top = this.sinds = 0; this.gem = NADRUK.gem; this.luid = 0; this.piek = .75; this.nr = 0; this.k = new Float64Array(8); this.k[0] = 1; this.wijd = 1; /* hoe ver die open gaat: hoe harder hij praat, hoe verder */ this.voor = 0; /* zoveel tellen loopt zijn mond voor op het geluid */ }
  // wat hoor je nu van hem. e = hoeveel echte tijd er voorbij is, hard = hoe hard (null = geen echte stem), c = zijn letter, lip = kwam er sinds het vorige beeld een m, b of p voorbij (bij weinig beelden per seconde mis je die anders)
  luister(dt) {
    const { S, wie } = this, nu = S.praat?.van?.(wie) || S.praat?.nu /* er kunnen er twee tegelijk praten */, q = nu?.wie === wie ? nu : null; if (nu) { const d = nu === this.oud ? nu.t - this.qt : 0; if (d > 0) this.e = Math.min(.05, d); this.qt = nu.t; } this.oud = nu; this.dt = Math.max(dt, nu || this.w > .001 ? this.e : 0);
    if (q !== this.q) { this.q = q; this.n = this.stilT = 0; this.gem = NADRUK.gem; this.piek = .75; const h = q && S.stem?.zin?.(wie, q.tekst)?.h; if (h) { const L = [...h].map(Number).filter(x => x > 0).sort((a, b) => a - b); if (L.length) this.piek = klem(L[Math.floor(L.length * .85)] / 9, .35, 1); } /* zegt hij de hele zin zacht, dan gaat zijn mond toch open */ }
    const h = S.stem?.hard?.(wie, this.voor) ?? null; this.hard = null; let c = '', stuk = ''; if (q) { const t = q.tekst.toLowerCase(), n = Math.min(q.n, t.length); this.stilT = n !== this.n ? 0 : this.stilT + this.dt; stuk = t.slice(this.n, n); this.n = n; if (h === null && n > 0 && n < t.length && this.stilT < .2) c = t[n - 1]; }
    if (h !== null) { this.hard = klem(h, 0, 1); c = (S.stem.letter?.(wie, this.voor) || '').toLowerCase(); } this.echt = h !== null; this.praat = this.echt ? h > .03 : !!c; this.lip = LIPPEN.test(c) || this.dt > .025 && LIPPEN.test(stuk); this.h = this.echt ? Math.min(1, .92 * this.hard / this.piek) : 0; this.c = c; return this;
  }
  // de mondstand die nu bij zijn echte stem hoort, zelfde volgorde als LETTER. Voor wie zijn eigen manier van bewegen al heeft (Don Smolder en Pinch)
  stand() { const l = opStem(vorm(this.c), this.h); if (this.lip) { l[0] = 0; l[3] = 1; } return l; }
  // de mond zelf (v, zelfde volgorde als LETTER), of hij nu geluid maakt (w), of je zijn echte stem hoort, ook in een stilte (ew), hoe hard (luid) en de nadruk, alles van 0 tot 1. Openen gaat snel, sluiten iets trager, en lippen op elkaar meteen
  stap(dt) {
    this.luister(dt); const d = this.dt, { c, echt } = this, l = vorm(c), h = Math.pow(this.h, .8); let wil = echt ? opStem(l, h) : l || LETTER[c] || STIL; if (echt && !this.praat) wil = STIL; else if (this.lip) wil = DICHT; const V = this.v;
    for (let i = 0; i < 5; i++) { const op = wil[i] > V[i]; V[i] += (wil[i] - V[i]) * zacht(i === 3 ? op ? 60 : 34 : i === 0 ? op ? echt ? 48 : 30 : this.lip ? 60 : echt ? 24 : 20 : 20, d); if (V[i] < .001) V[i] = 0; }
    { const i = !this.praat || this.lip ? 0 : /[a-z]/.test(c) ? KLANK[c] ?? 7 : echt ? 1 : 0, K = this.k, n = zacht(i ? 27 : this.lip ? 60 : 22, d); for (let j = 0; j < 8; j++) K[j] += ((j === i ? 1 : 0) - K[j]) * n; this.wijd += ((echt ? .38 + .82 * h : .95) - this.wijd) * zacht(30, d); }
    this.w += ((this.praat || this.q && this.stilT < .25 && this.n > 0 && this.n < this.q.tekst.length ? 1 : 0) - this.w) * zacht(this.praat ? 26 : 7, d); if (this.w < .002) this.w = 0; this.ew += ((echt ? 1 : 0) - this.ew) * zacht(echt ? 26 : 7, d); if (this.ew < .002) this.ew = 0;
    // de nadruk: springt zijn stem ineens boven de rest van de zin uit, dan is dat een nadruk. Zonder stem: het begin van een lang woord
    const f = this.luid += ((echt ? h : l ? .35 + .5 * l[0] : 0) - this.luid) * zacht(30, d); this.sinds += d; if (f < .02) this.luid = Math.min(f, this.luid); let k = 0; if (echt) { if (f > NADRUK.hard && f > this.gem + NADRUK.boven && this.sinds > NADRUK.wacht) k = klem(.45 + 1.1 * (f - this.gem), 0, 1); this.gem = Math.max(NADRUK.gem, this.gem + (f - this.gem) * zacht(4.5, d)); } else if (this.praat && this.sinds > .45 && this.q) { const w = /^\S*/.exec(this.q.tekst.slice(this.q.tekst.lastIndexOf(' ', this.n - 1) + 1))[0]; if (w.length > 5 || /[!?A-Z]$/.test(w) || w === w.toUpperCase() && w.length > 2) k = .7; }
    if (k > this.top) { this.top = k; this.sinds = 0; this.nr++; } this.top = Math.max(0, this.top - NADRUK.af * d); this.nadruk += (this.top - this.nadruk) * zacht(24, d); if (this.nadruk < .002) this.nadruk = 0; return this;
  }
}
