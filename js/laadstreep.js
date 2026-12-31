// De rode streep onder de titel, naast "and the Resistance", is de laadbalk (de eigenaar, 31 december 2026: gewoon dat hij aan het vollopen is, zonder het woord Loading of procenten). Hij loopt van links naar rechts vol bij het eerste laden, en opnieuw als je in het menu een plek kiest die nog niet klaar is (ga in hoofdmenu.js). Vol = een gewone rode streep (.vol in index.html), en dan beweegt er niets meer.
// Het laden gaat met horten: soms kan de pagina een paar tellen niets, soms komt er in een keer een kwart bij. Daarom rekent loop() steeds een paar tellen vooruit hoe de streep verdergaat (een veer die niet doorschiet), en die beweging speelt de browser zelf af, ook als de pagina intussen vastzit. Hoort hij een tijd niets, dan kruipt hij nog een stukje door. Hij gaat nooit terug: een nieuwe baan begint precies waar de oude is, met dezelfde vaart en hetzelfde doel, en ligt daarna nooit achter op de oude (want zit de pagina vast, dan loopt de oude nog even door).

/* stap = om de zoveel milliseconden een punt van de baan, n = zoveel punten. veer = hoe snel hij bij is (hoger = sneller), eind = hetzelfde voor het laatste stuk als alles klaar is. kruip = zoveel van wat er nog moet mag hij vooruitlopen, en traag = in ongeveer zoveel tellen. rust = zo vaak hooguit een nieuwe baan, tenzij er veel bij komt */
const STREEP = { stap: 100, n: 120, veer: 2.6, eind: 14, kruip: .16, traag: 5, rust: 140, gloei: 520 }, klem = (x, a, b) => Math.max(a, Math.min(b, x));
class Laadstreep {
  constructor() { this.bezig = true; this.p = 0; this.baan = this.a = null; this.t0 = this.stap = 0; }
  get el() { return document.getElementById('streep'); }
  // opnieuw vanaf leeg
  begin() { const s = this.el; this.a?.cancel(); s.classList.remove('vol'); s.removeAttribute('aria-hidden'); this.bezig = true; this.p = 0; this.baan = [[0, .06, .05]]; this.loop(performance.now()); }
  // het allereerste laden (meld in spel.js): tot .14 zijn het de bestanden en de wereld, en dat is ongeveer een derde van de tijd
  eerst(u) { this.naar(u < .14 ? u * 2.2 : .31 + (u - .14) / .86 * .69); }
  // zo ver is het laden echt: 0 tot 1
  naar(p) { const t = performance.now(); if (!this.bezig || this.p >= 1 || p < 1 && this.baan && p < this.p + (t - this.t0 < STREEP.rust ? .04 : .004)) return; this.p = klem(p, this.p, 1); this.loop(t); }
  // waar hij op tijd t is, hoe hard hij dan gaat en waar hij naartoe trekt
  waar(t) { const B = this.baan, i = klem((t - this.t0) / (this.stap || 1), 0, B.length - 1), k = Math.floor(i), a = B[k], b = B[Math.min(k + 1, B.length - 1)]; return a.map((_, j) => a[j] + (b[j] - a[j]) * (i - k)); }
  loop(t) {
    const s = this.el, vul = s.firstElementChild, klaar = this.p >= 1, stap = klaar ? 30 : STREEP.stap, w = klaar ? STREEP.eind : STREEP.veer, h = stap / 5000; let x, v, d; if (this.baan) [x, v, d] = this.waar(t); else { /* voor dit bestand er was liep hij al een klein stukje, zonder script (aanloop in index.html, .02 per tel). De browser weet pas bij het volgende beeld hoe laat het is, dus dat zeggen we zelf */ const l = vul.getAnimations()[0]; if (l?.startTime) l.currentTime = t - l.startTime; const c = getComputedStyle(vul), b = parseFloat(c.width), m = parseFloat(c.transform.split(',')[4]); x = b && m <= 0 ? klem(1 + m / b, 0, 1) : 0; v = .02; d = x + .016; }
    const van = Math.max(this.p, x, d), tot = Math.max(van, this.p + STREEP.kruip * (1 - this.p)), B = [[x, v, van]]; for (let i = 0, q = 0; i < STREEP.n && x < 1; i++) { for (let k = 0; k < 5; k++, q += h) { d = klaar ? 1.04 : van + (tot - van) * (1 - Math.exp(-q / STREEP.traag)); v = Math.max(0, v + (w * w * (d - x) - 2 * w * v) * h); x = Math.min(1, x + v * h); } B.push([x, v, d]); }
    const oud = this.a, a = this.a = vul.animate(B.map(([x]) => ({ transform: `translateX(${((x - 1) * 100).toFixed(3)}%)` })), { duration: stap * (B.length - 1), fill: 'both' }); /* dezelfde klok als de baan: ook als het eerstvolgende beeld pas veel later komt sluit hij precies aan */ a.startTime = t; oud?.cancel(); this.baan = B; this.stap = stap; this.t0 = t; if (klaar) a.onfinish = () => this.vol(); s.setAttribute('aria-valuenow', Math.round(this.p * 100));
  }
  // vol: weer de gewone streep, die een keer kort oplicht
  vol() { const s = this.el; this.bezig = false; s.classList.add('vol'); s.setAttribute('aria-hidden', 'true'); this.a?.cancel(); this.a = this.baan = null; s.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: STREEP.gloei, easing: 'ease-out', pseudoElement: '::after' }); }
  // het laden is mislukt: hij blijft staan waar hij is
  stop() { this.a?.pause(); this.bezig = false; }
}
export const streep = new Laadstreep();
