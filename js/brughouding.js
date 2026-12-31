// De houdingen van de held in zijn huis onder de brug: zijn zwaard slijpen, de generator aantrekken en zijn cellen laden, en voor de muurschildering staan met zijn hand aan zijn cape. Alleen getallen, zonder three.js.
// De antwoorden hebben de vorm van stand(t) in ontsnapping.js: vluchthouding.js zet ze op zijn botten. Alle plekken zijn in maten van de plek, y = de vloer van het huis.
import { enkel, glad, kromme } from './ontsnapping.js';
const G = Math.PI / 180, klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], tus = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), een = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, kruis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vooruit = yaw => [Math.sin(yaw * G), 0, Math.cos(yaw * G)], links = f => [f[2], 0, -f[0]], OP = [0, 1, 0];
const basis = (t, w) => ({ t, w, zwaard: 0, om: 0, recht: 0, rap: 1.2, yaw: 0, pit: 0, rol: 0, rug: [0, 0, 0], kop: [0, 0, 0], voet: {}, hand: { Left: { p: [.16, -.42, .05], krom: 26, w: 0, g: null }, Right: { p: [.16, -.42, .05], krom: 26, w: 0, g: null } }, gezicht: [0, 0, 0] });
const voet = (O, m, yaw, L, R) => { /* L en R = [vooruit, opzij, tenen naar buiten] vanaf m */ const f = vooruit(yaw), l = links(f); for (const [n, [v, z, uit], s] of [['Left', L, 1], ['Right', R, -1]]) { const p = plus(plus(m, f, v), l, z * s), y = yaw + uit * s; O.voet[n] = { A: enkel(p[0], p[1], p[2], y, 0), yaw: y, p: 0, vast: true }; } };
const in_ = (T, a = .4, b = .45) => t => glad(0, a, t) * (1 - glad(T - b, T, t));

// ---- de slijpsteen ----
// halen = [begin, eind, van, tot]: de kling schuift over de steen, van en tot = hoe ver van zijn heft hij de steen raakt
export const SLIJP = { T: 7.6, rond: 2.1 /* zo vaak draait de steen per tel */, halen: [[1.05, 1.75, .24, .74], [1.85, 2.45, .74, .28], [2.55, 3.20, .28, .76], [3.95, 4.55, .24, .74], [4.65, 5.35, .74, .30]], kijk: [5.65, 7.0], R: .335, hoek: 52 };
const haal = t => { for (const [a, b, u, v] of SLIJP.halen) if (t >= a && t <= b) return mix(u, v, glad(a, b, t)); let s = SLIJP.halen[0][2]; for (const [a, b, u, v] of SLIJP.halen) if (t > b) s = v; const n = SLIJP.halen.findIndex(q => q[0] > t); if (n > 0) { const [, b0, , v0] = SLIJP.halen[n - 1], [a1, , u1] = SLIJP.halen[n]; s = mix(v0, u1, glad(b0, a1, t)); } return s; };
// raakt de kling de steen nu? 0 tot 1
export const slijpRaak = t => { let k = 0; for (const [a, b] of SLIJP.halen) k = Math.max(k, glad(a, a + .08, t) * (1 - glad(b - .06, b, t))); return k; };
// hoe hard de steen draait, 0 tot 1
export const slijpVaart = t => glad(.45, 1.1, t) * (1 - glad(5.3, 6.9, t));
// c = { steen: het midden van de steen, yaw: waar hij heen kijkt, sta: waar hij staat (de vloer), kijkt(t): waar hij naar kijkt als hij klaar is [yaw, op] }
export function slijpStand(t, c) {
  const { T, R, hoek, kijk } = SLIJP, O = basis(t, in_(T)(t)), f = vooruit(c.yaw), l = links(f), raak = slijpRaak(t), los = glad(3.2, 3.4, t) * (1 - glad(3.75, 3.95, t)), op = glad(5.35, kijk[0], t) * (1 - glad(kijk[1], kijk[1] + .4, t)), legt = glad(.45, 1.0, t) * (1 - glad(5.35, 5.7, t)) * (1 - .55 * los), s = haal(t), lean = (s - .5) / .26;
  O.yaw = c.yaw; O.zwaard = glad(.05, .3, t) * (1 - glad(T - .4, T - .1, t)); O.recht = 1; O.rap = 1.6; voet(O, c.sta, c.yaw, [.17, .15, 8], [-.16, .13, 26]);
  /* zijn heupen gaan met elke haal mee opzij */ O.H = plus(plus(plus(c.sta, OP, .745 - .055 * legt), f, .02 + .055 * legt), l, .030 * lean * legt); O.pit = 9 * legt; O.rol = -2.5 * lean * legt; O.rug = [24 * legt - 5 * op, 3 * lean * legt, 7 * lean * legt - 8 * op]; O.kop = [c.yaw + 3 * lean * legt, -34 * legt - 2, 0]; O.gezicht = [.55 * legt, .12 * op, .10 * raak];
  /* de kling ligt dwars over de steen, op de kant die naar hem toe wijst */ const K = plus(plus(c.steen, f, -Math.cos(hoek * G) * R), OP, Math.sin(hoek * G) * R + .012 + .10 * los + .004 * Math.sin(t * 90) * raak), dl = een(plus(plus(l, OP, -.05), f, .04)), pl = plus(K, dl, -s);
  /* rust: het zwaard schuin voor zich. kijk: rechtop voor zijn gezicht, en hij draait hem in het licht */ const S = plus(plus(c.sta, OP, 1.05), f, .10), pr = plus(plus(plus(c.sta, OP, .86), f, .24), l, -.20), dr = een(plus(plus(plus([0, 0, 0], l, .55), OP, .55), f, .45)), draai = Math.sin((t - kijk[0]) * 2.1) * .22, pk = plus(plus(plus(c.sta, OP, 1.06), f, .34), l, -.10), dk = een(plus(plus(plus([0, 0, 0], OP, 1), l, .34 + draai), f, .10));
  let p = tus(pr, pl, legt), d = een(tus(dr, dl, legt)); if (op > 0) { p = tus(p, pk, op); d = een(tus(d, dk, op)); } O.kling = { p, d, w: 1 };
  { /* rechts om het heft */ const a = plus(p, S, -1), v = een(plus(plus(plus([0, 0, 0], f, 1), l, .30), OP, mix(-.1, .35, op))), vv = een(plus(v, d, -(v[0] * d[0] + v[1] * d[1] + v[2] * d[2]))), h = een(kruis(d, vv)); O.hand.Right.w = 1; O.hand.Right.krom = 74; O.hand.Right.g = { p: plus(p, h, -.020), v: vv, h, pool: [.95, -.45, -.30] }; }
  { /* links plat op de rug van de kling, vlak bij de punt. Kijkt hij, dan laat hij los */ const w = legt * (1 - op), q = plus(plus(p, dl, .86), OP, .022), v = een(plus(plus([0, 0, 0], f, 1), l, -.28)); O.hand.Left.w = w; O.hand.Left.krom = mix(24, 34, w); O.hand.Left.p = [.20, -.38, .06]; O.hand.Left.g = { p: q, v, h: [0, -1, 0], pool: [.9, -.5, -.2] }; }
  if (op > 0) { O.kop[1] = mix(O.kop[1], 4, op); O.kop[0] += 5 * op; } const k = c.kijkt?.(t); if (k) { O.kop[0] = mix(O.kop[0], k[0], k[2]); O.kop[1] = mix(O.kop[1], k[1], k[2]); }
  return O;
}

// ---- de generator ----
// ruk = wanneer hij aan het koord trekt, loopt = vanaf hier draait de motor, plug = dan prikt hij de stekker in zijn riem, vol = dan is hij vol
export const LAAD = { T: 9.4, ruk: [[.95, 1.30], [2.0, 2.34]], loopt: 2.30, pak: 3.0, plug: 3.75, vol: 7.7, los: 8.1 };
const RUK = kromme([[0, 0], [.55, 0], [.95, .02], [1.12, .75], [1.30, 1], [1.45, .92], [1.80, .02], [2.0, .02], [2.17, .8], [2.34, 1.06], [2.55, .8], [2.8, 0], [9, 0]]);
export const laadVol = t => glad(LAAD.plug + .15, LAAD.vol, t);
// c = { sta, yaw, koord: het handvat van het koord als het in rust hangt, stekker: waar de stekker hangt, kijkt(t) }
export function laadStand(t, c) {
  const { T, pak, plug, los } = LAAD, O = basis(t, in_(T)(t)), f = vooruit(c.yaw), l = links(f), [r] = RUK(t), bij = glad(.10, .60, t) * (1 - glad(2.45, 2.85, t)), grijpt = glad(2.75, pak, t) * (1 - glad(pak + .1, plug, t)), houdt = glad(pak, plug, t) * (1 - glad(los, los + .5, t)), klap = bij * r;
  O.yaw = c.yaw; voet(O, c.sta, c.yaw, [.20, .13, 6], [-.20, .14, 30]); O.rap = 2.2;
  /* bukken, en met zijn hele lijf naar achteren trekken */ O.H = plus(plus(c.sta, OP, .765 - .115 * bij - .05 * grijpt + .045 * klap), f, .05 * bij - .13 * klap); O.pit = 20 * bij - 24 * klap + 8 * grijpt; O.rug = [36 * bij - 40 * klap + 16 * grijpt - 3 * houdt, 0, -10 * bij - 26 * klap - 14 * grijpt]; O.kop = [c.yaw, -30 * bij + 12 * klap - 14 * grijpt, 0]; O.gezicht = [.35 * bij + .6 * klap, .1 * houdt, .55 * klap];
  /* rechts trekt aan het koord */ const trek = plus(plus(plus(c.koord, f, -.50 * r), OP, .42 * r), l, -.10 * r); c.hand = trek; O.hand.Right.w = bij; O.hand.Right.krom = mix(26, 80, glad(.35, .6, t) * (1 - glad(2.5, 2.7, t))); O.hand.Right.p = [.20, -.40, .04]; O.hand.Right.g = { p: trek, v: een(plus(plus([0, 0, 0], f, 1), OP, -.35 + .3 * r)), h: een(plus(l, OP, -.1)), pool: [.9, -.3, -.6] };
  /* links steunt eerst op het frame, pakt dan de stekker en prikt hem in zijn riem */ const steun = plus(plus(c.steun, f, 0), OP, .02), riem = plus(plus(plus(O.H, f, .135), l, .10), OP, .06), wl = Math.max(bij, grijpt, houdt), q = houdt > 0 || grijpt > 0 ? tus(tus(steun, c.stekker, glad(2.55, pak, t)), riem, glad(pak + .08, plug, t)) : steun; O.hand.Left.w = klem(wl, 0, 1); O.hand.Left.p = [.18, -.40, .06]; O.hand.Left.krom = mix(22, 58, Math.max(grijpt, houdt)); O.hand.Left.g = { p: q, v: een(tus(plus(f, OP, -.35), plus(plus([0, 0, 0], l, -.75), f, .25), glad(pak, plug, t))), h: een(tus([0, -1, 0], plus([0, 0, 0], f, -1), glad(pak, plug, t))), pool: [.9, -.4, -.3] }; c.stek = glad(pak - .06, pak, t) * (1 - glad(los + .12, los + .3, t)) > .5 ? O.hand.Left.g.p : null;
  /* vol: hij strekt zijn rug en rolt met zijn schouders */ const ah = glad(LAAD.vol, LAAD.vol + .35, t) * (1 - glad(T - .6, T - .1, t)); O.rug[0] -= 8 * ah; O.gezicht[1] += .5 * ah; O.H = plus(O.H, OP, .012 * ah + .003 * Math.sin(t * 52) * houdt * (1 - ah)); const k = c.kijkt?.(t); if (k) { O.kop[0] = mix(O.kop[0], k[0], k[2]); O.kop[1] = mix(O.kop[1], k[1], k[2]); }
  return O;
}

// ---- voor de muur ----
// c = { sta, yaw, w(t), hand(t) = hoe vast zijn hand zijn cape heeft, kijk(t) = [yaw, op], zwaar(t) = hoe zwaar het hem valt, raak(t) = [hoe ver zijn linkerhand bij zijn gezicht is, 0 = hij wijst naar zijn oog met het litteken en 1 = een witte punt in zijn haar] }. O.wijst = hoe recht zijn wijsvinger is (stadthuis.js)
// RAAK: kop = zijn handpalm vanaf zijn hoofd [naar links, omhoog, naar voren], kv = waar zijn vingers heen wijzen, kh = waar zijn handpalm heen kijkt, pool = waar zijn elleboog heen wil
export const RAAK = { wijs: { kop: [.179, -.021, .188], kv: [-.66, .72, -.22], kh: [-.40, -.60, -.70], pool: [.90, -.50, .20], krom: 62 }, haar: { kop: [.190, .136, .220], kv: [-.62, .70, -.32], kh: [-.43, -.60, -.66], pool: [.90, -.60, .10], krom: 50 } };
export function muurStand(t, c) {
  const O = basis(t, c.w(t)), h = c.hand(t), z = c.zwaar(t), adem = Math.sin(t * 1.55), [ky, kp] = c.kijk(t), dy = ky - c.yaw;
  O.yaw = c.yaw + .10 * dy; voet(O, c.sta, c.yaw, [.03, .115, 9], [-.05, .125, 16]); O.H = plus(plus(plus(c.sta, OP, .790 - .012 * z + .003 * adem), links(vooruit(c.yaw)), -.018), vooruit(c.yaw), -.01); O.rol = 1.5; O.pit = 1; O.rug = [5 * z + 1.4 * adem, 0, .22 * dy]; O.kop = [ky, kp, 3 * z]; O.gezicht = [.25 * z, 0, 0];
  /* rechts grijpt de rand van zijn cape bij zijn schouder */ O.hand.Right.w = h; O.hand.Right.krom = mix(26, 64, h); O.hand.Right.p = [.15, -.43, .03]; O.hand.Right.g = { borst: [-.120, -.105 + .004 * adem, .150], pool: [.85, -.70, .05] }; O.hand.Left.p = [.15, -.43, .02]; O.hand.Left.krom = 30 + 26 * z;
  /* links wijst naar zijn oog, van buiten af, en trekt dan even aan een witte punt in zijn haar. Geteld vanaf zijn hoofd */ const [r, q] = c.raak?.(t) || [0, 0]; if (r > 0) { const W = RAAK.wijs, A = RAAK.haar, boog = Math.sin(Math.PI * q), trek = .012 * Math.sin(t * 5.2) * glad(.85, 1, q); O.hand.Left.w = r; O.hand.Left.krom = mix(O.hand.Left.krom, mix(W.krom, A.krom, q), r); O.hand.Left.g = { kop: plus(tus(W.kop, A.kop, q), [1, .6, .3], .03 * boog + trek), kv: tus(W.kv, A.kv, q), kh: tus(W.kh, A.kh, q), pool: tus(W.pool, A.pool, q) }; O.wijst = glad(.35, .9, r) * (1 - glad(.05, .5, q)); O.kop[1] -= 3 * r * (1 - q); O.kop[2] += r * mix(-2, 5, q); }
  return O;
}
