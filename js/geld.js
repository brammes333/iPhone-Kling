// Wat je verdient (S.geld): bouten en schroot van kleine monsters, fuel cells en bijzondere dingen van de bazen, en het geld dat Cam Leon ervoor geeft. Alleen de telling, hij blijft bewaard in de browser. Hoe je het ziet staat in geldbeeld.js, verkopen in winkelspel.js.
const NAAM = 'kling-geld-1';
export const WAARDE = { bout: 1, schroot: 4, cel: 25 }; /* wat Cam ervoor geeft */
export class Geld {
  constructor() { this.b = { bout: 0, schroot: 0, cel: 0, geld: 0 }; this.zag = null; try { Object.assign(this.b, JSON.parse(localStorage.getItem(NAAM) || '{}')); } catch {} }
  get geld() { return this.b.geld; }
  aantal(s) { return this.b[s] || 0; }
  bewaar() { try { localStorage.setItem(NAAM, JSON.stringify(this.b)); } catch {} }
  // je raapt iets op. soort = bout, schroot of cel
  erbij(soort, n = 1) { this.b[soort] = (this.b[soort] || 0) + n; this.bewaar(); this.zag?.('erbij', { soort, n }); }
  verdien(n) { this.b.geld += n; this.bewaar(); this.zag?.('geld', { n }); }
  // betalen: geeft terug of het lukte
  betaal(n) { if (this.b.geld < n) return false; this.b.geld -= n; this.bewaar(); this.zag?.('geld', { n: -n }); return true; }
  // n van een soort verkopen. Geeft terug hoeveel het opbracht
  verkoop(soort, n = this.aantal(soort)) { n = Math.min(n, this.aantal(soort)); if (n <= 0) return 0; const g = n * WAARDE[soort]; this.b[soort] -= n; this.b.geld += g; this.bewaar(); this.zag?.('verkocht', { soort, n, g }); return g; }
}
