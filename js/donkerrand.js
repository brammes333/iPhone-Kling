// De rode rand om het beeld in de donkere grot: overal rood, behalve aan de kant waar het veilig is. Boven in beeld = recht vooruit, zoals de camera staat. Ook het zwart en de rode flits na een klap uit het donker.
// Alleen beeld. zet(hoek, k, gevaar): hoek = de veilige kant in graden vanaf waar je heen kijkt (rechts is plus), k = hoe goed je hem ziet (0 tot 1), gevaar = hoe dichtbij het is (0 tot 1): dan klopt hij sneller en wordt hij breder.
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
// open = zoveel graden links en rechts van de veilige kant is helemaal vrij, vol = vanaf hier helemaal rood
export const RAND = { open: 30, vol: 64, slag: [1.05, 2.3] };
const R = 'linear-gradient(', rij = (kant, d) => `${R}${kant},#000 0,rgba(0,0,0,.80) ${d * .18}cqh,rgba(0,0,0,.42) ${d * .42}cqh,rgba(0,0,0,.14) ${d * .70}cqh,transparent ${d}cqh)`, masker = d => ['to right', 'to left', 'to bottom', 'to top'].map(k => rij(k, d)).join(',');
const STIJL = `
.donkerrand,.donkerflits,.donkerzwart{position:absolute;inset:0;pointer-events:none;opacity:0;visibility:hidden}
.donkerrand{z-index:1;overflow:hidden;will-change:opacity;-webkit-mask-image:${masker(17)};mask-image:${masker(17)}}
.donkerrand canvas{position:absolute;left:50%;top:50%;width:240cqmax;height:240cqmax;margin:-120cqmax 0 0 -120cqmax;will-change:transform;}
.donkerflits{z-index:1;background:radial-gradient(ellipse at 50% 50%,#ff2a1830 0,#ff2a18b0 55%,#c01008 100%)}
.donkerzwart{z-index:1;background:#020204}
.film :is(.donkerrand,.donkerflits),.les .donkerrand,.meldt .donkerrand,.instelt .donkerrand,.bewerkt .donkerrand,.menuaan :is(.donkerrand,.donkerflits,.donkerzwart){display:none}`;
// Het rood zelf: een verloop rondom, een keer getekend in een klein plaatje dat de videokaart groot trekt. Als verloop in de stijl was dit een vlak van 4608 bij 4608 punten, dat Chrome opnieuw inkleurde elke keer dat de rand verscheen: dan stond het beeld 0,2 tot 0,4 tel stil (proef van 30 december 2026)
const MAAT = 1024, rood = () => { const c = document.createElement('canvas'), m = MAAT / 2, half = (RAND.open + RAND.vol) / 2; c.width = c.height = MAAT; const g = c.getContext('2d'), v = g.createConicGradient(-Math.PI / 2, m, m); for (const [hoek, kleur] of [[0, '#ff2a1800'], [RAND.open, '#ff2a1800'], [half, '#ff2a1870'], [RAND.vol, '#ff3018'], [180, '#ff3a22'], [360 - RAND.vol, '#ff3018'], [360 - half, '#ff2a1870'], [360 - RAND.open, '#ff2a1800'], [360, '#ff2a1800']]) v.addColorStop(hoek / 360, kleur); g.fillStyle = v; g.fillRect(0, 0, MAAT, MAAT); return c; };
export class DonkerRand {
  constructor(ouder) { if (!document.getElementById('donkerstijl')) { const s = document.createElement('style'); s.id = 'donkerstijl'; s.textContent = STIJL; document.head.append(s); } const maak = k => { const e = document.createElement('div'); e.className = k; ouder.append(e); return e; }; this.r = maak('donkerrand'); this.i = rood(); this.r.append(this.i); this.f = maak('donkerflits'); this.z = maak('donkerzwart'); this.h = 0; this.t = 0; this.op = { r: 0, f: 0, z: 0 }; }
  toon(n, k) { k = klem(k, 0, 1); if (k < .004) k = 0; if (k === this.op[n]) return; const e = this[n]; if (!k !== !this.op[n]) e.style.visibility = k ? 'visible' : 'hidden'; this.op[n] = k; e.style.opacity = k.toFixed(3); }
  // een hartslag: boem-boem, en dan even niets
  slag(t) { const u = t % 1, b = (a, d) => Math.exp(-(((u - a) / d) ** 2)); return b(.10, .06) + .62 * b(.32, .08); }
  zet(hoek, k, gevaar, dt) { let d = hoek - this.h; d -= 360 * Math.round(d / 360); this.h += d * (1 - Math.exp(-9 * dt)); this.t += dt * (RAND.slag[0] + (RAND.slag[1] - RAND.slag[0]) * gevaar); const s = this.slag(this.t); this.toon('r', k * (.36 + .30 * gevaar + .16 * s)); if (this.op.r) this.i.style.transform = `rotate(${this.h.toFixed(1)}deg) scale(${(1 + .02 * s).toFixed(3)})`; }
  weg() { for (const n of ['r', 'f', 'z']) this.toon(n, 0); }
}
