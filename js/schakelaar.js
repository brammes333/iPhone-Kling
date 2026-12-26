// Een schakelaar waar je iets tegenaan gooit. Voor elke schakelaar hetzelfde: eerst een heel rondje draaien, en dan zelf mikken. Sta je er bijna goed op gericht, dan helpt het spel een klein beetje. Mis je, dan zegt hij waarom.
// Alleen regels, dus zonder three.js. Een nieuwe schakelaar is een new Schakelaar(...) met zijn plek en de dingen waar je mee gooit, en elke stap vragen wat er gebeurd is.
import { CFG, V } from './fysica.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), G = Math.PI / 180;
export const SCHAKEL = { rond: 1, hoek: 8, bijna: 75, ver: 22, snel: 14, T: 2.4 }; // zoveel rondjes moet het ding gedraaid hebben, zoveel graden ernaast helpt hij nog, tot zoveel graden bedoelde je hem, vanaf hoe ver, hoe hard het erheen gaat, en na zoveel tellen is het mis
export class Schakelaar {
  // p = het midden, n = de kant waar je staat, r = hoe groot, bij = zoveel ernaast telt nog, dingen = waar je mee gooit (die vallen voor je voeten als je ze nog niet rondgedraaid hebt, zie slingKnop in haak.js)
  constructor(w, { p, n, r, bij = .3, dingen = [] }) { Object.assign(this, { w, p, n, r, bij }); for (const o of dingen) o.eerstRond = SCHAKEL.rond; this.zet(); }
  zet() { this.worp = this.gooide = this.vroeg = null; }
  // hoeveel graden ligt dat punt naast de schakelaar, gezien vanaf zijn borst
  naast(van, punt) { const a = V.sub(punt, van), b = V.sub(this.p, van), l = V.len(a) * V.len(b); return l > 1e-6 ? Math.acos(klem(V.dot(a, b) / l, -1, 1)) / G : 180; }
  // laat hij nu los, is het dan raak? Voor het beeld: dan licht hij op
  gericht(held, punt) { const h = held.haak, p = held.pos(); return h?.st === 'sling' && h.lijf && !h.neer && h.rondes >= SCHAKEL.rond && V.len(V.sub(this.p, p)) < SCHAKEL.ver && this.naast(p, punt) < SCHAKEL.hoek; }
  // elke stap: 'raak', 'rond' (nog niet rondgedraaid), 'naast' (niet goed gemikt) of niets
  stap(held, dt) {
    const v = held.teVroeg, g = held.gooide, p = held.pos();
    if (v && v !== this.vroeg) { this.vroeg = v; if (V.len(V.sub(this.p, p)) < SCHAKEL.ver) return 'rond'; }
    if (g && g !== this.gooide) {
      this.gooide = g; const o = this.w.van(g.b); if (o && !o.robot && g.rond >= SCHAKEL.rond && g.t < .1) { const q = g.b.translation(), e = V.sub(this.p, q), l = V.len(e), h = this.naast(p, g.punt); this.worp = { o, t: 0, l, bedoeld: h < SCHAKEL.bijna, terug: 0 }; if (h < SCHAKEL.hoek && l < SCHAKEL.ver) { const T = klem(l / SCHAKEL.snel, .4, 1.1); g.b.setLinvel({ x: e.x / T, y: e.y / T + CFG.g * T / 2, z: e.z / T }, true); } }
    }
    const w = this.worp; if (!w) return null; w.t += dt; const d = V.sub(w.o.rb.translation(), this.p), voor = V.dot(d, this.n), opzij = V.len(V.sub(d, V.mul(this.n, voor))), l = V.len(d);
    if (voor > -.5 && voor < w.o.half + .30 && opzij < this.r + this.bij) { this.worp = null; return 'raak'; }
    w.terug = l > w.l ? w.terug + dt : 0; w.l = l; if (w.o.stuk > 0 || w.terug > .3 || w.t > SCHAKEL.T) { this.worp = null; return w.bedoeld ? 'naast' : null; } return null; /* hij gaat er weer vandaan: mis */
  }
}
