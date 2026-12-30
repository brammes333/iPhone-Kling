// Het tandwerk van de Big Gun (kanon.js): alleen getallen, zonder three.js. Alles wat aan elkaar vastzit klopt hier met elkaar: de ketting loopt met de rand van zijn wielen mee (zelfde kant op, zelfde vaart), twee tandwielen die in elkaar grijpen draaien tegen elkaar in, en hoe hard volgt uit hun tanden.
// Hoeken: een wiel om de z-as draait bij + tegen de klok in, gezien van voren (waar +z naar je toe wijst). Een tand staat op de hoek a vanaf boven, met de klok mee (zo tekent tandwiel() in kanon.js hem): na draaien over q staat hij op a - q.
const TAU = Math.PI * 2;
// SCHAKEL = hoe ver de schakels van de ketting uit elkaar zitten. Op het grote wiel valt er een tand in elke tweede schakel, op de twee kleine in elke: daar volgt uit hoe groot ze zijn. x van het tweede wiel is zo gekozen dat er precies 42 schakels om passen
export const SCHAKEL = .0842, WIELEN = [{ x: .30, y: 1.16, n: 10, per: 2 }, { x: -.5791, y: .82, n: 10, per: 1 }, { x: .52, y: .74, n: 8, per: 1 }].map(w => ({ ...w, r: w.n * w.per * SCHAKEL / TAU }));
// de andere drie: zwengel = op de as van de slinger, tegen het grote wiel. kantel = het rondsel onder de loop, tegen de tandboog (BOOG: om de as van de loop, eerste tand en stap in rad, r en top = van de voet tot de punt). draai = het grove rondsel onder de vloer, tegen de rand van de plaat (RAND: 17 tanden, die staat stil)
export const BOOG = { x: -.43, begin: 1.9, stap: .28, n: 9, r: .52, top: .60 }, RAND = { n: 17, r: 1.33 };
const BN = TAU / BOOG.stap;
export const ZWENGEL = { x: -.05, y: 1.42, z: -1.97, n: 6, uit: .187, voet: .71 }, KANTEL = { x: -.45, onder: .72 /* zo ver onder de as van de loop */, n: 8, uit: .197, voet: .58 }, DRAAI = { r: 1.55, hoek: .9717 /* waar hij staat: vanaf voren, naar links */, y: .505, n: 4, uit: .322, voet: .65 };
// het midden van een tand en van een gat, als deel van de afstand tussen twee tanden (de vorm uit tandwiel())
const TAND = .40, GAT = .90;
export class Tandwerk {
  // baan = de weg van de ketting (Kettingbaan in kanon.js): om[i] = [hoe ver langs de ketting, welke hoek], het midden van het stuk dat om wiel i ligt
  constructor(baan) {
    this.baan = baan; this.n = Math.round(baan.lang / SCHAKEL / 2) * 2; this.st = baan.lang / this.n;
    /* de stand van de kettingwielen: midden op het stuk ketting om het wiel hoort bij elke (tweede) schakel een tand */ this.h = WIELEN.map((w, i) => { const [s, h] = baan.om[i], stap = this.st * w.per; return h - (s % stap) / stap * TAU / w.n - Math.PI / 2 + TAND * TAU / w.n; });
    /* de zwengel: een tand van het grote wiel valt op de lijn tussen de twee in een gat */ const a = WIELEN[0], z = ZWENGEL, W0 = TAU / a.n, W3 = TAU / z.n, heen = Math.atan2(z.x - a.x, z.y - a.y), terug = heen + Math.PI; this.kz = a.n / z.n; this.hz = GAT * W3 - terug + this.kz * (TAND * W0 - heen);
    /* het rondsel onder de loop */ const k = KANTEL, W4 = TAU / k.n, tand = BOOG.begin + 4.5 * BOOG.stap; this.kk = BN / k.n; this.hk = GAT * W4 + (Math.PI - tand) * this.kk;
    /* het rondsel tegen de rand van de plaat */ const d = DRAAI, W5 = TAU / d.n, i = Math.round(d.hoek / TAU * RAND.n), y0 = i * TAU / RAND.n - d.hoek; this.kd = RAND.n / d.n; this.hd = GAT * W5 - d.hoek - Math.PI + y0 * this.kd;
  }
  // hoe ver de ketting op is geschoven als het grote wiel over tand (rad) is gedraaid
  ketting(tand) { return tand * WIELEN[0].n * WIELEN[0].per * this.st / TAU; }
  wiel(i, tand) { return this.h[i] + tand * WIELEN[0].r / WIELEN[i].r; }
  zwengel(tand) { return this.hz - tand * this.kz - this.h[0] * this.kz; }
  kantel(pitch) { return this.hk - pitch * this.kk; }
  draai(yaw) { return this.hd - yaw * this.kd; }
}
