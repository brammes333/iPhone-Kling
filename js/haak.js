// De haak: ringen om aan te slingeren, lichte dingen met een hand om zich heen, zwaardere dingen met twee handen, en naar heel zware dingen toe.
// Alles is snelheid en kracht op echte massa's. Rondjes met de loop-joystick bepalen hoe hard iets draait.
import { CFG, V, sprongSnelheid } from './fysica.js';
import { RING } from './robotwaarden.js';
const TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, kort = a => a - TAU * Math.round(a / TAU), rond_ = a => ((a % TAU) + TAU) % TAU, V0 = { x: 0, y: 0, z: 0 };
export const SLING = {
  start: 3.5, venster: .55, traag: 4.2, lang: 1.7, hapert: .3,             // ruim een halve cirkel begint het, ook als je duim rustig rondgaat
  rondjes: 1, zwaar: 3, blijft: 3, leeg: .25, loopNa: .8,                            // klein: een rondje van je duim is vol. Middel: drie rondjes van het ding zelf. Stop je, dan blijft de balk 3 s staan. Pas na 0,8 s een kant op duwen loopt hij
  neer: .5, op: .30, touw: .30,                                            // Haak zo lang vast = neerleggen. Opzwaaien duurt 0,3 s. Een klein ding hangt 30 cm onder zijn hand
  vloei: 3.0, proef: 1.5,                                                  // zo dichtbij buigt een aanvliegend klein ding de cirkel in, en zo ver moet je duim dan minstens rond zijn
  zwerf: [.12, .065], zwerfMax: .23,                                       // zo ver trekt het gewicht hem heen en weer als hij staat, en verder komt hij nooit
  rust: .12,                                                               // zoveel vaart krijgt een worp zonder rondjes
  straal: 1.0, om: 1.22, wacht: [.12, .15, .42]                                 // klein: cirkel boven zijn hoofd als hij loopt, en om hem heen als hij staat. En hoe lang hij hooguit doordraait voor hij loslaat (klein, 20 kg, 110 kg)
};
// een regel voor alles: in een volle worp zit altijd evenveel kracht. Hoe zwaarder het ding, hoe trager het draait en hoe korter het vliegt
export const zwaarte = m => klem((m - 20) / 90, 0, 1), draaiMax = (tw, m) => TAU * (tw ? 1.65 - .0065 * klem(m, 20, 110) : 2.2), gooiMax = m => m <= 20 ? Math.min(40, Math.sqrt(24000 / (m + 7))) : Math.sqrt(18700 / (m + 1) + 28);
// vul = hoe vol de balk is. Middel: de vaart die het ding echt heeft, van half naar heel
export const gooiSnel = (tw, m, vul) => gooiMax(m) * (tw ? klem(vul, .25, 1) : Math.sqrt(.08 + .92 * vul));
export const gooiVer = s => { const g = CFG.g, a = 43 * Math.PI / 180, x = s * Math.cos(a), y = s * Math.sin(a); return x * (y + Math.sqrt(y * y + 2.4 * g)) / g; }; // hoe ver dat komt op vlakke grond
const vanHoogte = (s, y) => { const a = 43 * Math.PI / 180, d = gooiVer(s), c = Math.cos(a); return Math.sqrt(CFG.g * d * d / (2 * c * c * (d * Math.tan(a) + Math.max(0, y)))); }; // laat hij laag los, dan iets harder, hoog iets zachter: hij komt altijd even ver

export const HaakRegels = {
  // ---------------- schieten, vliegen, loslaten ----------------
  schiet(doel, p) {
    if (!doel) { this.ev.push({ t: 'mis' }); return; }
    const x = doel.punt.x - p.x, z = doel.punt.z - p.z, l = Math.hypot(x, z), van = { x: p.x, y: p.y + .35, z: p.z }, wacht = this.opGrond ? .10 : .035, ob = doel.lijf && this.wereld.van?.(doel.lijf);
    if (doel.mis) { this.haak = { st: 'mis', soort: 'mis', pos: van, vastPunt: { ...doel.punt }, lijf: null, L: 0, t: 0, reelT: 0, wacht }; if (l > .8 && !this.klim) { this.kijk = { x: x / l, z: z / l }; this.kijkSlot = .3; } this.ev.push({ t: 'mis' }, { t: 'haak' }); return; }
    if (doel.lijf?.isDynamic() && !doel.nabij) { const q = V.sub(doel.punt, p), a = V.len(q), u = V.mul(q, 1 / a), h = this.world.castRay(new this.R.Ray(p, u), a + .1, true, undefined, undefined, undefined, this.lijf, k => k.parent()?.handle === doel.lijf.handle); if (h) doel = { ...doel, punt: V.add(p, u, h.timeOfImpact) }; } // op het oppervlak, niet in het midden
    const L = doel.lijf && doel.lijf.isDynamic() ? doel.lijf : null, m = L ? L.mass() : 0; if (doel.nabij && m > CFG.tilMax) { this.ev.push({ t: 'zwaar' }); return; }
    if (l > .5 && !this.klim) { this.kijk = { x: x / l, z: z / l }; this.kijkSlot = .34; }
    this.haak = { st: 'vlucht', hy: ob?.hy ?? .5, soort: L ? (m > CFG.tilMax ? 'zwaar' : 'krat') : doel.vlak && Math.abs(doel.n?.y ?? 0) < .6 ? 'muur' : doel.vlak && doel.n?.y > .6 ? 'rand' : 'punt', tw: (ob?.soort ?? (m <= 20 ? 'klein' : 'middel')) !== 'klein', pos: van, lijf: L, m, half: doel.half || .5, lok: L ? V.rot(V.inv(L.rotation()), V.sub(doel.punt, L.translation())) : null, vastPunt: { ...doel.punt }, n: doel.n || null, L: 0, t: 0, reelT: 0, wacht, w: 0, k: 0 };
    this.ev.push({ t: 'haak', soort: this.haak.soort });
  },
  anker() { const h = this.haak; return h.lijf ? V.add(h.lijf.translation(), V.rot(h.lijf.rotation(), h.lok)) : h.vastPunt; },
  vlieg(dt, p) {
    const h = this.haak, mis = h.st === 'mis', a = this.anker(), hand = { x: p.x, y: p.y + .35, z: p.z }; h.t += dt; if (h.t < h.wacht) { h.pos = hand; return; } if (h.t - dt < h.wacht) this.ev.push({ t: 'haakWeg' }); // eerst uithalen, dan vliegt hij
    if (mis) { const T = h.t - h.wacht; if (T > .42) { this.haak = null; return; } const u = T < .2 ? glad(0, .2, T) : 1 - glad(.2, .42, T); h.pos = V.add(hand, V.sub(a, hand), u); return; } // niets geraakt: uitschieten en meteen terug
    const d = V.sub(a, h.pos), l = V.len(d), st = CFG.haakSnelheid * dt;
    if (l <= st) { h.st = 'vast'; h.pos = { ...a }; h.L = V.len(V.sub(a, p)); this.klim = null; this.zweeft = false; this.luchtDash = this.dubbel = true; this.beginTouw(p, a); this.ev.push({ t: 'vast', soort: h.soort, punt: a }); this.aanvalStart(p); } else h.pos = V.add(h.pos, d, st / l);
    if (h.t > 1.2) this.los();
  },
  beginTouw(p, a) {
    const h = this.haak, l = Math.hypot(a.x - p.x, a.z - p.z);
    if (h.soort === 'punt') { const g = this.straalNeer(a.x, a.y - .3, a.z, 60), vloer = Math.max(g === null ? -99 : a.y - .3 - g, this.opGrond ? p.y - CFG.zweefhoogte : -99); h.doelL = klem(a.y - vloer - 1.75, 3, 9); h.loop = this.opGrond ? l > 2 ? .36 : .06 : 0; } // zo kort dat hij onderaan niet over de grond sleept
    else if (h.soort === 'krat') { this.rond = null; /* rondjes met je duim tellen vanaf nu, ook als het ding nog onderweg is */ const L0 = this.straalVan(h) + .35; h.haal = h.tw ? { n: h.L < 7 ? 2 : 3, i: 0, t: -.16, len: Math.max(0, h.L - L0) / (h.L < 7 ? 2 : 3) } : { t: 0 }; }
  },
  // vliegend ding en zijn eigen lijf raken elkaar niet zolang hij het vasthoudt
  geenBots(b, uit) { if (this.losB === (uit ? b.handle : null)) return; this.losB = uit ? b.handle : null; const eigen = this.wereld.van?.(b)?.robot?.S.groepen; /* de krokodil raakt de hopen nooit */ for (let i = 0; i < b.numColliders(); i++) b.collider(i).setCollisionGroups(eigen ? uit ? (eigen & 0xfffffffd) >>> 0 : eigen : uit ? 0xfffbfffd : this.wereld.van?.(b)?.robot?.klein ? 0xfffffffd : 0xffffffff); }, // groep 4 mist: een muis die net een klap kreeg, vliegt langs het ding dat hem raakte
  los() {
    const h = this.haak; if (!h) return; if (h.st === 'vast' && !this.opGrond && h.soort !== 'krat') { this.uitT = 3; this.luchtDash = this.dubbel = true; this.gesprongen = this.kort = false; }
    if (h.lijf && h.soort === 'krat') this.naLos = { b: h.lijf, t: h.st === 'sling' && h.k > .1 ? .35 : .05 }; this.haak = null; this.trek = 0; this.ev.push({ t: 'los', soort: h.soort, pos: { ...h.pos } });
  },
  tikLos(dt) { const n = this.naLos; if (!n) return; n.t -= dt; if (n.t > 0) return; const q = n.b.translation(), p = this.pos(); if (Math.hypot(q.x - p.x, q.z - p.z) > 1.1 || n.t < -2) { this.geenBots(n.b, false); this.naLos = null; } },

  // ---------------- het touw staat strak ----------------
  touw(dt, p, v, inp, mag, i) {
    const c = CFG, h = this.haak, a = this.anker(); h.pos = a; const d = V.sub(p, a), l = V.len(d) || 1e-6, n = V.mul(d, 1 / l); h.reelT += dt; h.F = 0;
    if (l > c.haakBereik * 1.6) { this.los(); return v; }
    return h.soort === 'krat' ? this.haalIn(dt, p, v, a, l, n, i) : h.soort === 'punt' ? this.slinger(dt, p, v, a, l, n, inp, mag) : this.erheen(dt, p, v, a, l, n, i);
  },
  // aan een gouden ring: een echte slinger. Het touw trekt alleen, en neemt geen vaart weg
  slinger(dt, p, v, a, l, n, inp, mag) {
    const c = CFG, h = this.haak; if (this.opGrond && h.loop <= 0) { // twee passen en dan los van de grond
      const x = a.x - p.x, z = a.z - p.z, q = Math.hypot(x, z) || 1, s = Math.max(q > 2 ? 6.5 : 0, Math.hypot(v.x, v.z)); if (h.sprong) { if (this.sprongT > .3) h.sprong = false; return v; } h.sprong = true; v = { x: q > 2 ? x / q * s : v.x, y: Math.max(v.y, 6), z: q > 2 ? z / q * s : v.z }; this.duw({ x: 0, y: 6, z: 0 }); this.sprongT = 0; this.gesprongen = true; this.kort = false; this.sprong = 'ver'; this.opGrond = false; this.grond = null; this.luchtT = c.coyote; h.L = l; this.ev.push({ t: 'sprong', soort: 'ver', been: this.been = -this.been }); return v; }
    h.loop -= dt; if (this.opGrond) { h.L = l; return v; }
    const wilIn = h.L > h.doelL + .02 ? Math.min(12, 2.5 + (h.L - h.doelL) * 3.2) : 0; h.in = (h.in || 0) + klem(wilIn - (h.in || 0), -60 * dt, 26 * dt); h.reelt = wilIn > 0; // van ver haalt hij zichzelf vlot in tot het touw goed is
    if (l < h.L - .01) h.L = Math.max(2.4, l); else if (h.L < h.doelL) h.L = Math.min(h.doelL, h.L + 3.5 * dt); h.L = Math.max(2.4, h.L - h.in * dt); // nooit slap: het touw rolt mee op en geeft rustig weer uit
    if (inp) { const tg = V.sub({ x: inp.x, y: 0, z: inp.z }, V.mul(n, inp.x * n.x + inp.z * n.z)), t1 = V.len(tg); if (t1 > .05) { const u = V.mul(tg, 1 / t1), mee = V.dot(v, u), k = c.slingerSturing * mag * (mee < -1 ? .55 : v.y < .5 ? 1.15 : .40); v = V.add(v, u, k * dt); } } // duwen bij het omlaag gaan helpt het meest
    { const top = a.y - .55, s = V.len(v), m = Math.sqrt(2 * c.g * Math.max(0, top - p.y) + .4); if (s > m) v = V.mul(v, (m + (s - m) * Math.exp(-13 * dt)) / s); } // nooit hoger dan de ring
    { const vr = V.dot(v, n), wil = -h.in - .3; if (vr < wil && h.L < h.doelL + .6) { const vt = V.sub(v, V.mul(n, vr)), s = V.len(vt), nr = wil + (vr - wil) * Math.exp(-9 * dt), k = s > .5 ? Math.min(1.4, Math.sqrt(1 + (vr * vr - nr * nr) / (s * s))) : 1; v = V.add(V.mul(vt, k), n, nr); } } // te snel naar de ring toe: die vaart gaat over in de zwaai, zodat het touw strak blijft
    const vn = V.dot(v, n), max = klem((h.L - l) / dt, -(h.in + 5), 1e9); if (vn > max) { const vt = V.sub(v, V.mul(n, vn)), s = V.len(vt), vc = vn + n.y * c.g * dt, k = s > .4 && vc > 0 ? Math.min(1.35, Math.sqrt(1 + Math.max(0, vc * vc - Math.max(0, max) ** 2) / (s * s))) : 1, J = (vn - max) * c.massa; this.trek = h.F = Math.min(J / dt, 6000); v = V.add(V.mul(vt, k), n, max); }
    this.G = this.trek / (c.massa * c.g); return v;
  },
  // iets zwaars, een muur of een rand: hijzelf wordt erheen getrokken
  erheen(dt, p, v, a, l, n, i) {
    const c = CFG, h = this.haak, T = h.reelT, x = a.x - p.x, z = a.z - p.z, q = Math.hypot(x, z) || 1e-3, dir = { x: x / q, z: z / q }; h.reelt = true; h.L = l;
    if (h.voet) { // voeten ertegenaan, vaart opveren, en dan erop of ernaast
      const f = h.voet; f.t += dt; const w = Math.exp(-22 * dt); v = { x: v.x * w, y: v.y * w + c.g * dt * .9, z: v.z * w }; if (f.t < .17) return v;
      const top = h.lijf ? h.lijf.translation().y + h.hy : a.y, op = top + c.zweefhoogte - p.y, d = f.d; this.los(); this.ev.push({ t: 'opveren' }); if (op < 2.3) { const vy = sprongSnelheid(Math.max(.3, op + .35), dt), t = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * c.g * Math.max(-2, op)))) / c.g, s = Math.min(5, (f.af + h.half * .8) / t); this.klimWacht = .5; this.gesprongen = true; this.sprong = 'afzet'; this.sprongT = 0; return { x: d.x * s, y: vy, z: d.z * s }; } return { x: -d.x * 1.5, y: 1, z: -d.z * 1.5 };
    }
    if (T < .13) { h.schrap = glad(0, .1, T); return v; } h.schrap = 0; // hij merkt het gewicht en veert in
    if (this.opGrond && !h.hop) { h.hop = true; this.sprongT = 0; this.opGrond = false; this.grond = null; v = { x: v.x, y: Math.max(v.y, 4.2), z: v.z }; }
    const u = V.mul(n, -1), s = 14.5 * (1 - Math.exp(-(T - .1) / .24)), laag = h.soort === 'rand' ? .55 : h.soort === 'zwaar' && l > 3 ? .5 : 0, w0 = V.norm({ x: u.x, y: u.y + laag / Math.max(1, l) * 2, z: u.z }), wil = V.mul(w0, s), gr = this.straalNeer(p.x, p.y, p.z, 1.5); if (gr !== null && gr < 1.2) wil.y = Math.max(wil.y, (1.2 - gr) * 12); const steekt = this.steek && this.steek.fase !== 'uit' && this.steek.fase !== 'weg'; if (steekt) { const g = this.straalNeer(p.x, p.y, p.z, 1.8); if (g !== null) wil.y = Math.max(wil.y, Math.min(9, (1.75 - g) * 14)); } /* met het zwaard vooruit komt hij hoog genoeg aan om te kunnen hangen */ const dv = V.sub(wil, v), dl = V.len(dv), st = 75 * dt; v = dl > st ? V.add(v, dv, st / dl) : wil; this.trek = h.F = c.massa * Math.min(40, dl / dt * .4 + c.g); this.G = this.trek / (c.massa * c.g);
    h.stil = V.len(this.snel()) < 1.2 ? (h.stil || 0) + dt : 0; if (T > 4.5 || h.stil > .45) { this.los(); return { x: v.x * .3, y: Math.max(0, v.y), z: v.z * .3 }; }
    if (h.soort === 'zwaar') { const w = this.raakLijf(p, dir, h.lijf, 2) ?? Math.max(0, q - h.half); if (w < 1.0 && !(this.slag?.wacht && this.slag.u < 1.9 && w > .45) && Math.abs(p.y - h.lijf.translation().y) < h.hy + 1.6) { h.voet = { t: 0, d: dir, af: w }; this.ev.push({ t: 'voettegen' }); } else if (l < 1.2 && !this.slag) this.los(); return v; }
    const m = this.muurStraal(p, -.1, dir, 1.0) || this.muurStraal(p, -.6, dir, 1.0); if (steekt ? m && m.d < .80 || l < .85 : m && m.d < .95 || l < 1.15) { const nn = m ? m.n : h.n; this.los(); this.klimWacht = 0; this.luchtDash = this.dubbel = true; if (m && this.mantelNaar(p, dir, m.d)) return { x: 0, y: 0, z: 0 }; if (m && this.pakWand(p, { x: -nn.x, z: -nn.z }, 1.4)) return { x: v.x * .2, y: v.y * .3, z: v.z * .2 }; return { x: v.x * .5, y: Math.max(v.y * .5, 5.2), z: v.z * .5 }; }
    return v;
  },
  raakLijf(p, d, b, l) { const y = klem(b.translation().y, p.y - .7, p.y + .4), h = this.world.castRay(new this.R.Ray({ x: p.x, y, z: p.z }, { x: d.x, y: 0, z: d.z }), l, true, undefined, undefined, undefined, this.lijf, k => k.parent()?.handle === b.handle); return h ? h.timeOfImpact : null; },

  // ---------------- een ding naar zich toe halen ----------------
  straalVan(h) { const o = this.wereld.van?.(h.lijf), s = o?.vorm === 'cil' ? [2 * o.s[0], o.s[1], 2 * o.s[0]] : o?.vorm === 'bal' ? [2 * o.s[0], 2 * o.s[0], 2 * o.s[0]] : o?.s || [1, 1, 1], mx = Math.max(...s), as = s.indexOf(mx), rest = Math.max(...s.filter((_, i) => i !== as)); h.lang = h.tw && mx > rest * 1.7 ? { as, l: mx } : null; h.dik = h.lang ? rest / 2 : h.hy; return h.tw ? h.lang ? 1.75 + mx / 2 : Math.max(1.9, h.half + 1.2) : SLING.straal; },
  // waar zijn linkerhand is als er een klein ding aan hangt
  hangPunt(p) { const k = this.kijk, laag = this.rolT > 0 || this.laag ? .42 : 0; return { x: p.x + k.z * .44 + k.x * .03, y: p.y + .035 - laag, z: p.z - k.x * .44 + k.z * .03 }; },
  haalIn(dt, p, v, a, l, n, i) {
    const c = CFG, h = this.haak, b = h.lijf, x = b.translation(), q = h.haal, g = p.y - c.zweefhoogte, R = this.straalVan(h), hor = Math.hypot(x.x - p.x, x.z - p.z); this.geenBots(b, true); h.L = l; if (h.reelT > 5) { this.los(); return v; } const klaar = () => { this.beginSling(p, R); return v; };
    if (!h.tw) { // klein: hij trekt het met een ruk terug en het komt naast hem te hangen. Draait je duim al rond, dan buigt het meteen zijn cirkel in
      const r = this.leesRond(i?.x || 0, i?.z || 0, dt); q.t += dt; if (q.t > .10 && hor < SLING.vloei && hor > .7 && !this.slag && !this.prik && (r.aan || Math.abs(r.som) > SLING.proef && r.stil < .1)) return this.vloeiIn(p, v, b, x, hor, r, g); const H = this.hangPunt(p), L = SLING.touw + h.hy, doel = { x: H.x, y: H.y - L, z: H.z }, e = V.sub(doel, x), af = V.len(e); if (q.t < .07) return v; if (!q.over && this.wereld.riool?.aan && this.wereld.van?.(b)?.bom) { /* een bom komt eerst recht omhoog uit het water, en dan pas over de rand naar hem toe (bom.js) */ const w = this.wereld.riool.bommen.erover(x, p); if (w) { const bv = b.linvel(); b.setLinvel(V.add(bv, V.sub(w, bv), 1 - Math.exp(-34 * dt)), true); q.t = .07; this.trek = h.m * 60; return v; } q.over = true; }
      if (!q.v || q.t < q.T) { const T = q.T === undefined ? klem(hor / (17 - .22 * h.m), .24, .98) : Math.max(.05, q.T - q.t + .07); if (q.T === undefined) { q.T = T + .07; this.ev.push({ t: 'ruk' }); b.setAngvel({ x: 3 * n.z, y: 1, z: 3 * n.x }, true); } q.v = { x: e.x / T, y: e.y / T + c.g * T / 2, z: e.z / T }; const bv = b.linvel(), k = 1 - Math.exp(-(q.t < .10 ? 60 : 9) * dt), rem = glad(2.4, .3, af); /* het laatste stuk komt het met een boogje naar zijn linkerkant en remt het af, zonder schok */ if (rem > 0) { const li = { x: this.kijk.z, z: -this.kijk.x }, u = V.norm({ x: e.x + li.x * .45 * glad(.3, 1.5, af), y: e.y, z: e.z + li.z * .45 * glad(.3, 1.5, af) }), s = 1.8 + 6.2 * af, s0 = V.len(q.v); if (s < s0) q.v = V.add(V.mul(q.v, 1 - rem), u, s * rem); q.T = Math.max(q.T, q.t + af / Math.max(2, s) * .8); } b.setLinvel(V.add(bv, V.sub(q.v, bv), Math.max(k, rem * (1 - Math.exp(-30 * dt)))), true); this.trek = h.m * 60; } // hij blijft bijsturen, dus het komt ook goed als hij zelf beweegt
      if (af < .22 || q.t > q.T || hor < .6 && q.t > .12) { const bv = V.sub(b.linvel(), v), s = V.len(bv), m = Math.min(1, 2.6 / Math.max(.01, s)); b.setLinvel(V.add(v, bv, m), true); return klaar(); } return v;
    }
    q.t += dt; const T = q.T = klem(q.len / 9, .34, .85), sl = this.slag?.wacht === 'ding'; if (!sl && hor < R + .2 || q.i >= q.n) { if (hor < R + 1.2 && !sl) return klaar(); q.n++; q.i = Math.min(q.i, q.n - 1); q.len = Math.min(4, hor - R); }
    const f = klem(q.t / T, 0, 1); h.trekF = q.t < 0 ? 0 : q.t < T ? glad(0, .75, f) : 1 - glad(T, T + .22, q.t); // in halen: trekken, overpakken, weer trekken
    if (q.t > 0 && q.t < T) { const s = Math.min(16, (q.len + (sl ? 1.4 : 0)) / T * 1.571 * Math.sin(Math.PI * f)), u = V.norm({ x: p.x - x.x, y: Math.max(.12, (g + 1 - x.y) / Math.max(1, l)) * hor * .5, z: p.z - x.z }), bv = b.linvel(), nodig = s - V.dot(bv, u), F = klem(nodig * h.m / dt, 0, 5200); b.applyImpulse(V.mul(u, F * dt), true); this.trek = Math.min(F, 3000); if (!q.zei) { q.zei = true; this.ev.push({ t: 'haal' }); } } else if (q.t >= T + .22) { q.t = 0; q.i++; q.zei = false; }
    return v;
  },

  // ---------------- rondjes met de loop-joystick ----------------
  leesRond(x, z, dt) {
    const q = this.rond ??= { t: 0, a: null, buf: [], stil: 9, w: 0, som: 0, aan: false, n: 0 }, mag = Math.hypot(x, z); q.t += dt; q.stil += dt; q.d = 0; if (mag > .2) { const a = Math.atan2(x, z); if (q.a !== null) { const d = kort(a - q.a); if (Math.abs(d) > 2.4) q.buf.length = 0; /* van de ene naar de andere kant is geen rondje */ else if (Math.abs(d) > 1e-3) { if (q.stil > .45) q.buf.length = 0; /* omkeren, een tijd rechtdoor en weer omkeren is geen rondje */ q.buf.push([q.t, d]); q.stil = 0; q.d = d; if (q.aan) q.n += Math.abs(d) / TAU; } } q.a = a; } else if (q.stil > .12) q.a = null;
    while (q.buf.length && q.buf[0][0] < q.t - SLING.lang) q.buf.shift(); let s = 0, k = 0, al = 0; for (const [t, d] of q.buf) { al += d; if (t > q.t - SLING.venster) s += d; if (t > q.t - .32) k += d; } q.som = s; q.w += (k / .32 - q.w) * (1 - Math.exp(-dt / .07));
    if (!q.aan && q.stil < .1 && (Math.abs(s) > SLING.start || Math.abs(al) > SLING.traag) && mag > .2) /* een halve cirkel binnen een halve seconde, of rustig bijna een hele */ { q.aan = true; q.n = Math.max(Math.abs(s), Math.abs(al)) / TAU; q.nieuw = true; } else if (q.aan && q.stil > SLING.hapert) { q.aan = false; q.n = 0; q.buf.length = 0; } return q;
  },
  // het ding komt nog aanvliegen en je duim draait al: het buigt om hem heen en houdt zijn vaart als draaisnelheid
  vloeiIn(p, v, b, x, hor, r, g) {
    const h = this.haak, bv = V.sub(b.linvel(), v), s = klem(Math.hypot(bv.x, bv.z), 7, 17) * (1 - .011 * h.m), R = this.straalVan(h), op = this.opGrond ? 1 : 0; this.beginSling(p, R); this.rond = r; h.kant = Math.sign(r.w || r.som) || -1; h.om = op; h.rust = false; h.proef = r.aan ? 0 : .38; h.in = { t: 0, s, r0: Math.max(h.r, 1.9) };
    h.vul = klem(Math.max(r.aan ? r.n / SLING.rondjes : 0, .32 * s / 16), .08, 1); r.nieuw = false; h.w = 0; h.k = .04; h.y0 = this.wereld.van?.(b)?.bom ? Math.max(.34, x.y - g) : x.y - g; h.yaw0 = h.yaw; h.hoek0 = klem(kort(h.phi - h.yaw), -1.2, 2.4); h.zwaait = true; this.ev.push({ t: 'vloeit', kant: h.kant }, { t: 'zwaait', kant: h.kant }); return v;
  },
  beginSling(p, R) {
    const h = this.haak, x = h.lijf.translation(), kx = this.kijk; h.st = 'sling'; h.phi = Math.atan2(x.x - p.x, x.z - p.z); h.r = Math.hypot(x.x - p.x, x.z - p.z); h.R = R; h.w = h.k = h.rondes = h.stilT = h.vul = h.duwT = 0; h.vol = false; h.op = null; h.om = 0; h.max = draaiMax(h.tw, h.m); h.yaw = Math.atan2(kx.x, kx.z); h.laagP = h.yaw - 1.25; h.draait = false; h.reelT = 0; h.trekF = 0; h.kant = -1; h.door = 0; h.rust = true; if (this.rond) { if (!this.rond.aan) this.rond = null; } this.ev.push({ t: 'houd', soort: h.tw ? 'zwaar' : 'licht' });
  },
  kracht() { const h = this.haak; return h?.st === 'sling' && !h.rust ? klem(h.vul, 0, 1) : 0; }, // 0 tot 1, voor de ring om de knop
  // de knop terwijl er iets aan het touw hangt: tik = los of gooien, vasthouden = neerleggen
  slingKnop(i) {
    const h = this.haak; if (h.knop || h.neer) return; if (h.rondes < (this.wereld.van?.(h.lijf)?.eerstRond || 0)) { const b = h.lijf, v = this.snel(); this.los(); b.setLinvel({ x: v.x * .5, y: 0, z: v.z * .5 }, true); this.teVroeg = { b }; this.ev.push({ t: 'teVroeg' }); return; } /* dit ding moet eerst een heel rondje draaien (schakelaar.js): nu valt het voor zijn voeten */
    if (h.rust || h.vul < .06) { if (!i.doel?.precies || !this.uitRust()) { this.los(); return; } } h.knop = { t: 0, punt: i.doel ? { ...i.doel.punt } : null, precies: !!i.doel?.precies }; this.ev.push({ t: 'uithaal', soort: h.tw ? 'zwaar' : 'licht' });
  },
  // hij heeft nog niet rondgedraaid, maar je tikte al waar het heen moet: hij zwaait het in een keer weg. Minder hard, want er zit nog geen vaart in
  uitRust() {
    const h = this.haak, p = this.pos(), x = h.lijf.translation(), g = p.y - CFG.zweefhoogte; if (!this.opGrond) return false; h.yaw0 = h.yaw = Math.atan2(this.kijk.x, this.kijk.z); h.phi = Math.atan2(x.x - p.x, x.z - p.z); h.r = Math.hypot(x.x - p.x, x.z - p.z); h.y0 = x.y - g; h.hoek0 = klem(kort(h.phi - h.yaw), .5, 2.4); h.kant = -1; h.k = h.tw ? .30 : .04; h.w = 0; h.vul = SLING.rust; h.om = h.tw ? 0 : 1; h.rust = false; h.zwaait = true; this.ev.push({ t: 'zwaait', kant: h.kant }); return true;
  },
  sling(dt, p, v, i, inp, mag) {
    const c = CFG, h = this.haak, b = h.lijf, x = b.translation(), m = h.m, g = this.opGrond ? p.y - this.grond.afst : p.y - c.zweefhoogte, q = this.leesRond(i.x, i.z, dt); h.reelT += dt; h.pos = this.anker();
    this.luchtS = this.opGrond ? 0 : (this.luchtS || 0) + dt; if (h.tw && this.luchtS > .22 || Math.abs(x.y - p.y) > 5) { this.los(); return v; }
    // --- de balk: hoe ver je duim is rondgegaan, niet hoe snel ---
    if (h.knop) h.knop.t += dt; if (h.werp) return this.werpStap(dt, p, v, g); const mg = Math.hypot(i.x, i.z); if (mg > .2 && !h.stickT) h.p0 = { x: p.x, z: p.z }; h.stickT = mg > .2 ? (h.stickT || 0) + dt : 0; /* staat hij stil, dan wacht hij heel even of je duim gaat ronddraaien voor hij gaat lopen */ if (h.rust && (mg < .2 || q.stil > .2)) h.yawV = Math.atan2(this.kijk.x, this.kijk.z); /* zo stond hij voor je duim rondging */ h.duwT = !q.aan && mg > .35 && Math.abs(q.w) < 1.4 ? h.duwT + dt : 0; const loopt = h.duwT > SLING.loopNa;
    if (q.aan && !h.neer) { const kt = Math.sign(q.w || q.som) || h.kant; if ((h.rust || h.tw) && !h.vul) { h.kant = kt; if (h.tw) h.laagP = h.yaw - kt * 1.25; } /* linksom is precies het spiegelbeeld van rechtsom */ else if (kt !== h.kant && Math.abs(q.som) > 2) { h.kant = kt; h.vul = Math.min(h.vul, .5); h.vol = false; } h.vul = h.tw ? Math.min(1, Math.max(h.vul, .07) + Math.abs(h.w) * dt / (SLING.zwaar * TAU)) : Math.min(1, h.vul + (q.nieuw ? q.n * TAU : Math.abs(q.d)) / (SLING.rondjes * TAU)); q.nieuw = false; h.stilT = 0; if (h.vul >= 1 && !h.vol) { h.vol = true; this.ev.push({ t: 'vol', soort: h.tw ? 'zwaar' : 'licht' }); } }
    else { h.stilT += dt; if (loopt && h.tw) { h.vol = false; h.vul = Math.max(0, h.vul - 1.1 * dt); } else if (!h.vol && h.stilT > SLING.blijft) h.vul = Math.max(0, h.vul - SLING.leeg * dt); } if (h.neer) { h.vol = false; h.vul = Math.max(0, h.vul - 4 * dt); }
    // --- hoe voller de balk, hoe sneller het rondgaat ---
    const draait = h.vul > .02; let doel = draait ? h.kant * h.max * (.5 + .5 * glad(0, 1, h.vul)) * (1 - RING.traag * (h.wijd || 0)) : 0, tau = draait ? h.tw ? .13 + .15 * zwaarte(h.m) : .07 : h.neer ? .09 : h.tw ? .45 : .30; if (!draait && !h.tw && h.k > .02) doel = h.kant * klem(rond_((h.yaw + Math.PI / 2 - h.phi) * h.kant) * 3, 0, .5 * h.max); // klein: het daalt naast hem, aan zijn linkerkant
    if (h.proef > 0) { h.proef -= dt; if (q.aan) h.proef = 0; else if (h.proef <= 0) h.vul = 0; } /* het bleek toch geen rondje */ if (!h.in && draait && !h.tw && Math.abs(h.w) > Math.abs(doel) && h.w * doel > 0) tau = .9; /* de vaart van het aanvliegen loopt rustig uit */
    if (!h.in) h.w += (doel - h.w) * (1 - Math.exp(-dt / tau)); if (!draait && Math.abs(h.w) < .5) h.w *= Math.exp(-5 * dt); h.rondes = draait ? h.rondes + Math.abs(h.w) * dt / TAU : 0;
    if (!h.tw) { const wil = this.opGrond && !loopt ? 1 : 0; h.om = h.rust ? wil : h.om + klem(wil - h.om, -2.4 * dt, 2.4 * dt); } /* klein: 1 = hij is zelf de draaias, 0 = boven zijn hoofd omdat hij loopt */ const kw = h.tw ? h.neer || !draait ? 0 : glad(.16, .52, Math.abs(h.w) / h.max) : draait ? 1 : 0; h.k += klem(kw - h.k, -(h.neer ? 3.2 : 1.8) * dt, (h.tw ? 3.4 : h.om > .5 ? 4.4 : 9) * dt); if (h.neer && h.k < .04) { this.los(); this.ev.push({ t: 'neer' }); return v; }
    if (h.knop && !h.neer && !h.op) { if (i.haak && h.knop.t > SLING.neer) { h.knop = null; h.neer = true; } else if (!i.haak) { this.beginWerp(p, i); return this.werpStap(dt, p, v, g); } }
    if (!h.tw && h.rust && draait && h.om > .5) { h.yaw0 = h.yaw = Math.atan2(this.kijk.x, this.kijk.z); h.phi = Math.atan2(x.x - p.x, x.z - p.z); h.r = Math.hypot(x.x - p.x, x.z - p.z); h.y0 = x.y - g; h.hoek0 = klem(kort(h.phi - h.yaw), .5, 2.4); h.k = .04; h.w = 0; h.rust = false; h.zwaait = true; this.ev.push({ t: 'opzwaai', kant: h.kant }, { t: 'zwaait', kant: h.kant }); } // staat hij, dan zwaait hij het vanaf zijn linkerkant naar buiten en draait hij zelf mee
    if (!h.tw && h.rust && draait) { h.yaw0 = h.yaw = h.yawV ?? Math.atan2(this.kijk.x, this.kijk.z); this.kijk = { x: Math.sin(h.yaw), z: Math.cos(h.yaw) }; const l = { x: this.kijk.z, z: -this.kijk.x }, d = V.sub(x, p), bv = V.sub(b.linvel(), v); h.op = { t: 0, a: [d.x * l.x + d.z * l.z, x.y - g, d.x * this.kijk.x + d.z * this.kijk.z], v: [bv.x * l.x + bv.z * l.z, bv.y, bv.x * this.kijk.x + bv.z * this.kijk.z] }; h.phi = h.yaw + (h.kant < 0 ? 0 : Math.PI); h.r = h.R; h.k = 1; h.rust = false; h.zwaait = true; this.ev.push({ t: 'opzwaai', kant: h.kant }, { t: 'zwaait', kant: h.kant }); } // van links laag omhoog, over zijn hoofd, en zo de cirkel in
    h.wijd = klem((h.wijd || 0) + (draait && !h.tw && !h.neer && this.wereld.vijanden?.ringNodig(this, b, h.wijd) ? dt : -dt) / RING.in, 0, 1); /* muizen in de buurt: het gaat wijd en laag rond */
    // --- niets draait: het ding ligt aan het touw en sleept mee ---
    h.rust = !draait && !h.op && h.k < .03 && (!h.tw || Math.abs(h.w) < .4 && Math.abs(q.som) < 1.2); if (h.rust && !h.tw) return this.hangStap(dt, p, v, b, x, m); this.geenBots(b, !h.rust || h.reelT < .5 || Math.hypot(x.x - p.x, x.z - p.z) < h.half * 1.2 + .30); if (h.rust) {
      h.w = 0; h.draait = h.zwaait = false; const d = { x: x.x - p.x, y: 0, z: x.z - p.z }, l = Math.hypot(d.x, d.z) || 1e-3, L = h.R + .30; h.phi = Math.atan2(d.x, d.z); h.r = l; if (!inp && this.kijkSlot <= 0) { /* hij blijft kijken waar hij keek */ } h.yaw = Math.atan2(this.kijk.x, this.kijk.z); h.laagP = h.yaw - h.kant * 1.25; this.trek = 0; if (h.reelT < .55) { const f = Math.exp(-9 * dt), bv = b.linvel(), av = b.angvel(); b.setLinvel({ x: v.x + (bv.x - v.x) * f, y: bv.y > 0 ? bv.y * f : bv.y, z: v.z + (bv.z - v.z) * f }, true); b.setAngvel({ x: av.x * f, y: av.y * f, z: av.z * f }, true); }
      if (l < h.R - .15) { const bv = b.linvel(), uit = (bv.x * d.x + bv.z * d.z) / l, F = klem((Math.min(2.2, (h.R - l) * 6) - uit) * m * 14, 0, m * 60); b.applyImpulse({ x: d.x / l * F * dt, y: F * dt * .1, z: d.z / l * F * dt }, true); } // niet tegen zijn benen aan
      if (l > L) { const u = { x: -d.x / l, z: -d.z / l }, bv = b.linvel(), nodig = (v.x * u.x + v.z * u.z) - (bv.x * u.x + bv.z * u.z) + Math.min(3, (l - L) * 8), F = klem(nodig * m / dt, 0, h.tw ? 2200 : 1600); b.applyImpulse({ x: u.x * F * dt, y: F * dt * .12, z: u.z * F * dt }, true); this.trek = F; if (l > L + 5) this.los(); } return v; }
    // --- het lichaam draait mee ---
    if (draait && !h.zwaait) { h.zwaait = true; this.ev.push({ t: 'zwaait', kant: h.kant || (h.w < 0 ? -1 : 1) }); }
    if (h.tw) { const voor = kort(h.phi - h.yaw); if (!h.draait && h.vul > .2 && h.rondes > .7 && Math.abs(voor) < .5) { h.draait = true; this.ev.push({ t: 'draait', kant: h.kant }); } if (h.draait && (Math.abs(h.w) < .24 * h.max || !draait)) h.draait = false; if (h.draait) h.yaw += kort(h.phi - h.kant * .10 - h.yaw) * (1 - Math.exp(-13 * dt)); } else if (h.om > .5) { h.draait = draait; if (inp && loopt) h.yaw0 = Math.atan2(inp.x, inp.z); h.yaw += h.w * dt + kort(h.phi - this.armHoek(h) - h.yaw) * (1 - Math.exp(-9 * dt)); } else { h.draait = false; if (loopt && inp) h.yaw0 = Math.atan2(inp.x, inp.z); const y0 = h.yaw0 + .20 * Math.sin(h.phi - h.yaw0) * h.k; h.yaw += kort(y0 - h.yaw) * (1 - Math.exp(-12 * dt)); } // klein: staat hij, dan is hij zelf de draaias. Loopt hij, dan kijkt hij waar hij loopt
    this.kijk = { x: Math.sin(h.yaw), z: Math.cos(h.yaw) }; this.front = { ...this.kijk }; this.kijkSlot = Math.max(this.kijkSlot, dt * 2);
    v = this.zwerf(dt, p, v, draait && !loopt && !h.neer && !h.op); return this.baanStap(dt, p, v, g);
  },
  // het gewicht trekt aan hem: zijn midden zwerft een paar centimeter rond, en nooit over een rand, tegen een muur of van een balk of trap af
  zwerf(dt, p, v, aan) {
    const h = this.haak; if (!aan || !this.opGrond || this.trap || this.balk) { h.zw = null; return v; } const b = h.p0 && Math.hypot(h.p0.x - p.x, h.p0.z - p.z) < .3 ? h.p0 : p, z = h.zw ??= { x: b.x, z: b.z, t: 0, k: 0, dicht: this.zwerfRand(p) }; z.t += dt; z.k += (klem(Math.abs(h.w) / h.max, 0, 1) - z.k) * (1 - Math.exp(-4 * dt)); if (z.dicht.length > 5) return v;
    const a = h.kant * z.t * 3.1, [g, k] = SLING.zwerf; let x = z.k * (g * Math.sin(a + z.x) + k * Math.sin(1.9 * a + 1)), q = z.k * (g * Math.cos(a + z.x) + k * Math.cos(1.9 * a + 1)); for (const u of z.dicht) { const s = x * u.x + q * u.z; if (s > 0) { x -= u.x * s; q -= u.z * s; } } const l = Math.hypot(x, q), f = l > SLING.zwerfMax ? SLING.zwerfMax / l : 1, dx = (z.x + x * f - p.x) * 9, dz = (z.z + q * f - p.z) * 9, s = Math.hypot(dx, dz), m = s > .75 ? .75 / s : 1; return { x: dx * m, y: v.y, z: dz * m };
  },
  zwerfRand(p) { // welke kanten op kan hij niet? Daar is geen vlakke vloer, of er staat iets
    const uit = [], vast = k => !k.parent()?.isDynamic(), voet = p.y - CFG.zweefhoogte; for (let i = 0; i < 8; i++) { const u = { x: Math.sin(i * TAU / 8), y: 0, z: Math.cos(i * TAU / 8) }, neer = this.world.castRay(new this.R.Ray({ x: p.x + u.x * .55, y: voet + .5, z: p.z + u.z * .55 }, { x: 0, y: -1, z: 0 }), .9, true, undefined, undefined, undefined, this.lijf, vast), opzij = this.world.castRay(new this.R.Ray({ x: p.x, y: voet + .35, z: p.z }, u), .7, true, undefined, undefined, undefined, this.lijf, vast); if (opzij || !neer || Math.abs(neer.timeOfImpact - .5) > .20) uit.push(u); } return uit;
  },
  // een klein ding hangt aan een kort touw naast hem en zwaait mee met zijn passen
  hangStap(dt, p, v, b, x, m) {
    const c = CFG, h = this.haak, H = this.hangPunt(p), L = SLING.touw + h.hy, d = V.sub(x, H), l = V.len(d) || 1e-4, n = V.mul(d, 1 / l), bv = b.linvel(), rel = V.sub(bv, v), li = { x: this.kijk.z, z: -this.kijk.x }; this.geenBots(b, true); h.w = 0; h.draait = h.zwaait = false; h.phi = Math.atan2(x.x - p.x, x.z - p.z); h.r = Math.hypot(x.x - p.x, x.z - p.z); h.yaw = h.yaw0 = Math.atan2(this.kijk.x, this.kijk.z);
    if (this.slag?.wacht === 'hang') { const q = this.slagTik(p), e = V.sub(q, x), a = V.len(e), s = Math.min(6.5, 3 + a * 8), k = 1 - Math.exp(-26 * dt); b.setLinvel(V.add(bv, V.sub(V.add(v, e, a > .02 ? Math.min(s / a, 14) : 0), bv), k), true); this.trek = m * 60; return v; } /* R2: hij zwaait het even voor zich en slaat het weg */
    const tot = { x: rel.x - n.x * V.dot(rel, n), y: 0, z: rel.z - n.z * V.dot(rel, n) }; let F = V.mul(tot, -m * 3.2); if (l > L) { const vr = V.dot(rel, n); F = V.add(F, n, -m * (1300 * (l - L) + 72 * vr)); } const zij = (x.x - p.x) * li.x + (x.z - p.z) * li.z, tekort = .33 + Math.min(h.half, h.hy) - zij, vz = rel.x * li.x + rel.z * li.z; if (tekort > 0) { const k = m * (90 * tekort - 15 * Math.min(0, vz)); F.x += li.x * k; F.z += li.z * k; } // niet tegen zijn been
    const f = V.len(F), mx = m * 420 + 60; b.applyImpulse(V.mul(F, dt * Math.min(1, mx / Math.max(1e-6, f))), true); const av = b.angvel(), q = Math.exp(-4 * dt), up = V.rot(b.rotation(), { x: 0, y: 1, z: 0 }), ko = h.half > .16 || h.hy > .16 ? V.cross(up, V.mul(n, -1)) : { x: 0, y: 0, z: 0 }; b.setAngvel({ x: av.x * q + ko.x * 22 * dt, y: av.y * q, z: av.z * q + ko.z * 22 * dt }, true); this.trek = Math.min(f, m * 40); if (l > L + 2.5) this.los(); return v;
  },
  // het pad van het opzwaaien, in zijn eigen richtingen (links, hoogte, vooruit): even naar achteren, langs links omhoog, over zijn hoofd
  opPad(t, g, p) {
    const h = this.haak, o = h.op, s = h.kant < 0 ? 1 : -1, w = h.kant * h.max * .62, fi = h.kant < 0 ? 0 : Math.PI, T = [0, .13 / .45 * SLING.op, .29 / .45 * SLING.op, SLING.op], y1 = this.baan(p, g, h.yaw0 + fi).y - g, f = SLING.op / .45, P = [o.a, [.56, .50, -.30 * s], [.54, 1.28, .62 * s], [0, y1, h.R * s]], M = [o.v, [-.2 / f, 2.2 / f, 1.2 * s / f], [-1.6 / f, 8.6 / f, 4.2 * s / f], [w * h.R * Math.cos(fi), 0, 0]]; let k = 0; while (k < 2 && t > T[k + 1]) k++;
    const D = T[k + 1] - T[k], u = klem((t - T[k]) / D, 0, 1), a = 2 * u ** 3 - 3 * u * u + 1, b = u ** 3 - 2 * u * u + u, e = u ** 3 - u * u, q = [0, 1, 2].map(j => a * P[k][j] + b * D * M[k][j] + (1 - a) * P[k + 1][j] + e * D * M[k + 1][j]), sy = Math.sin(h.yaw0), cy = Math.cos(h.yaw0); return { x: p.x + cy * q[0] + sy * q[2], y: g + q[1], z: p.z - sy * q[0] + cy * q[2] };
  },
  // klein: hoe ver het ding links van zijn neus is. Rechtsom sleept het achter zijn gestrekte linkerarm aan, linksom loopt zijn lichaam er iets op voor
  armHoek(h, voor = 0) { const e = h.kant < 0 ? 1.40 + .26 * voor : -.26 - .79 * voor; const b = h.hoek0 ?? 1.57; return b + (e - b) * glad(0, 1, h.k); },
  // klein: hoe wijd het draait
  wijdte(h) { const r = h.R + (SLING.om - h.R) * h.om; return r + (RING.straal - r) * glad(0, 1, h.wijd || 0); },
  // waar het ding hoort te zijn bij deze hoek
  baan(p, g, phi) {
    const h = this.haak, kr = klem(Math.abs(h.w) / h.max, 0, 1), q = h.lang ? h.lang.l / 2 / Math.max(.5, h.r) : 0, laag = g + h.dik + .07 + (q ? Math.max(0, (1.28 - h.dik) * q / (1 + q)) * h.k : 0); /* iets langs hangt hoger, anders slaat het verre eind op de grond */ if (h.tw) { const A = Math.sin((22 + 10 * kr) * Math.PI / 180) * Math.min(2.2, h.R), y = laag + .10 * h.k + h.k * A * (1 - Math.cos(phi - h.laagP)); return { x: p.x + Math.sin(phi) * h.r, y, z: p.z + Math.cos(phi) * h.r }; }
    const o = glad(0, 1, h.om), c = Math.cos(phi - h.yaw0), hoog = 1.98 + .30 * h.hy + .13 * h.r * c, borst = 1.02 + .17 * kr + .12 * kr * h.r * c, y0 = o > .5 || h.vl ? h.y0 ?? .5 : .5; /* loopt hij: vlak boven zijn hoofd. Staat hij: op borsthoogte om hem heen, voor iets hoger dan achter */ const hg = hoog + (borst - hoog) * o; return { x: p.x + Math.sin(phi) * h.r, y: g + y0 + (hg + (RING.hoog - hg) * glad(0, 1, h.wijd || 0) - y0) * h.k, z: p.z + Math.cos(phi) * h.r };
  },
  baanStap(dt, p, v, g) {
    const c = CFG, h = this.haak, b = h.lijf, m = h.m; let t, t2; if (h.op) { h.op.t += dt; t = this.opPad(h.op.t, g, p); t2 = this.opPad(h.op.t + dt, g, p); h.volK = 0; if (h.op.t >= SLING.op - dt) { h.op = null; h.w = h.kant * h.max * .62; } } else if (h.in) { // recht op hem af, en dan steeds meer om hem heen
      const q = h.in, Re = this.wijdte(h), stap = () => { const u = klem((h.r - Re) / (q.r0 - Re), 0, 1); h.w = h.kant * q.s * Math.sqrt(1 - u) / Math.max(.8, h.r); h.phi += h.w * dt; h.r -= q.s * Math.max(.06, Math.sqrt(u)) * dt; return u; }; h.vl = true; q.t += dt; { const m = h.max * Re; if (q.s > m) q.s += (m - q.s) * (1 - Math.exp(-dt / .16)); } const u = stap(); t = this.baan(p, g, h.phi); const o = [h.phi, h.r, h.w]; stap(); t2 = this.baan(p, g, h.phi); [h.phi, h.r, h.w] = o; if (u < .02 || q.t > .8) h.in = null;
    } else { h.phi += h.w * dt; h.r += ((h.tw ? h.R : this.wijdte(h) * (.52 + .48 * h.k)) - h.r) * (1 - Math.exp(-(h.tw ? 5 : 9) * dt)); t = this.baan(p, g, h.phi); t2 = this.baan(p, g, h.phi + h.w * dt); } const kp = h.tw ? 260 : 620, kd = h.tw ? 30 : 46, vt = { x: v.x + (t2.x - t.x) / dt, y: (t2.y - t.y) / dt, z: v.z + (t2.z - t.z) / dt }, x = b.translation(), bv = b.linvel(), e = V.sub(t, x), cp = h.op ? 0 : h.w * h.w;
    const F = { x: m * (kp * e.x + kd * (vt.x - bv.x) - cp * (t.x - p.x)), y: m * (kp * e.y + kd * (vt.y - bv.y) + c.g), z: m * (kp * e.z + kd * (vt.z - bv.z) - cp * (t.z - p.z)) }, f = V.len(F), mx = h.werp ? m * 2600 : Math.min(m * (h.tw ? 620 : 900), 68000), kf = f > mx ? mx / f : 1; b.applyImpulse(V.mul(F, dt * kf), true); this.trek = Math.min(f, mx, m * (cp * h.r + c.g));
    // draaien om zijn eigen as: hetzelfde vlak blijft naar hem toe, iets langs ligt in het verlengde van het touw
    const av = b.angvel(); if (h.lang) { const o = [0, 0, 0]; o[h.lang.as] = 1; let u = V.rot(b.rotation(), { x: o[0], y: o[1], z: o[2] }); const r = V.norm(V.sub(x, { x: p.x, y: p.y + .3, z: p.z })); if (V.dot(u, r) < 0) u = V.mul(u, -1); const kr = V.cross(u, r); b.setAngvel({ x: kr.x * 11, y: kr.y * 11 + h.w, z: kr.z * 11 }, true); const s = V.dot(V.rot(b.rotation(), { x: o[0], y: o[1], z: o[2] }), r) < 0 ? 1 : -1; h.lok = { x: o[0] * s * h.lang.l * .46, y: o[1] * s * h.lang.l * .46, z: o[2] * s * h.lang.l * .46 }; } else { const kz = 1 - Math.exp(-8 * dt), rc = b.rotation(), op = V.rot(rc, { x: 0, y: 1, z: 0 }), ko = V.cross(op, { x: 0, y: 1, z: 0 }), rechtop = h.half > .01 && op.y > .2 ? 4 * h.k : 0; b.setAngvel({ x: av.x * (1 - kz) + ko.x * rechtop, y: av.y + (h.w - av.y) * kz, z: av.z * (1 - kz) + ko.z * rechtop }, true); }
    const uit = V.len(e); h.botsT = (h.botsT || 0) - dt; h.volK = h.k > .95 ? (h.volK || 0) + dt : 0; if (uit > (h.tw ? .42 : .30) && h.reelT > .5 && h.volK > .35 && h.botsT < 0 && !h.werp) { h.botsT = .5; h.w *= .45; this.ev.push({ t: 'botst', soort: h.tw ? 'zwaar' : 'licht', pos: { ...x } }); if (h.tw) { this.wankelT = c.wankelDuur * .7; this.kijkSlot = .3; this.ev.push({ t: 'wankel', klap: 2 }); } } if (uit > (h.werp ? 7 : 3.2)) this.los(); return v;
  },
  // ---------------- gooien ----------------
  beginWerp(p, i) { // hij draait door tot het ding naast hem naar voren komt en naar het richtpunt gaat. Achter hem laat hij nooit los
    const h = this.haak, u = h.knop.punt || (i.doel ? i.doel.punt : V.add(p, { x: this.kijk.x, y: 0, z: this.kijk.z }, 60)), yaw = Math.atan2(u.x - p.x, u.z - p.z), nu = h.kant, T0 = (h.tw ? SLING.wacht[1] + (SLING.wacht[2] - SLING.wacht[1]) * zwaarte(h.m) : SLING.wacht[0]) - Math.min(h.knop.t, .1), vaart = this.worpVul(); let d = rond_((yaw - nu * Math.PI / 2 - h.phi) * nu); if (d > TAU - .6) d = 0; /* net voorbij zijn zij mag ook nog */ const w = Math.max(Math.abs(h.w), d / T0, .5 * h.max), T = Math.max(.02, d / w);
    h.werp = { t: 0, T, punt: h.knop.precies ? { ...u } : this.werpPunt(p, u, h), yaw, kr: klem(h.vul, 0, 1), vaart, w: nu * w, kant: nu, clip: h.tw ? .10 : .20 }; h.knop = null; this.ev.push({ t: 'werpt', soort: h.tw ? 'zwaar' : 'licht', T, kant: nu });
  },
  // hoeveel vaart er in zit. Middel: hoe hard het ding nu echt draait. En hoe ver hij daarmee komt
  worpVul() { const h = this.haak; return h.tw ? klem(Math.abs(h.w) / h.max, 0, 1) : klem(h.vul, 0, 1); },
  worpVer() { const h = this.haak; return h?.st === 'sling' && !h.rust && !h.werp ? gooiVer(gooiSnel(h.tw, h.m, this.worpVul())) : 0; },
  // mikt hij op een ding, bord of muur, dan gaat het precies daarheen. Mikt hij alleen op de vloer, dan bepaalt de balk hoe ver
  werpPunt(p, u, h) {
    const voet = p.y - CFG.zweefhoogte, d = Math.hypot(u.x - p.x, u.z - p.z), ver = gooiVer(gooiSnel(h.tw, h.m, this.worpVul())) * (h.tw ? .97 : .86); if (Math.abs(u.y - voet) > .25 || d < .5 || d >= ver) return { ...u };
    const q = this.world.projectPoint(u, true, this.R.QueryFilterFlags.ONLY_DYNAMIC, undefined, undefined, this.lijf, k => k.parent()?.handle !== h.lijf.handle); if (q && Math.hypot(q.point.x - u.x, q.point.y - u.y, q.point.z - u.z) < .12) return { ...u }; return { x: p.x + (u.x - p.x) / d * ver, y: voet, z: p.z + (u.z - p.z) / d * ver };
  },
  werpStap(dt, p, v, g) {
    const h = this.haak, q = h.werp, b = h.lijf; q.t += dt; h.k = Math.min(1, h.k + 2 * dt); const om = !h.tw && h.om > .5, kort_ = kort((h.tw ? q.yaw - q.kant * .9 * (q.vrij ? 0 : 1) : q.yaw - q.kant * .25) - h.yaw); if (om && !q.vrij) h.yaw += h.w * dt + kort(h.phi - this.armHoek(h, glad(0, .8, q.t / q.T)) - h.yaw) * (1 - Math.exp(-14 * dt)); else h.yaw += (om ? kort(q.yaw + q.kant * .15 - h.yaw) : kort_) * (1 - Math.exp(-(h.tw ? 9 : om ? 20 : 12) * dt)); this.kijk = { x: Math.sin(h.yaw), z: Math.cos(h.yaw) }; this.front = { ...this.kijk }; this.kijkSlot = Math.max(this.kijkSlot, dt * 2); h.pos = this.anker();
    if (q.vrij) { q.vrij.t += dt; const x = b.translation(), w = q.vrij.r.w, voor = (x.x - p.x) * w.x + (x.z - p.z) * w.z; if (voor > (h.tw ? 1.0 : .75) || q.vrij.t > .16) return this.gooi(v, p); return v; } // het touw loopt nog mee tot het ding voor hem is
    const rest = kort((q.yaw - q.kant * Math.PI / 2 - h.phi) * q.kant), nodig = Math.max(.5 * h.max, q.t < q.T ? rond_(rest < -.3 ? rest + TAU : Math.max(0, rest)) / Math.max(dt, q.T - q.t) : 1); h.w += (q.kant * nodig - h.w) * (1 - Math.exp(-(h.tw ? 90 - 60 * zwaarte(h.m) : 90) * dt)); v = this.baanStap(dt, p, v, g); if (this.haak !== h) return v;
    if (q.t >= q.T - dt * .5) { const x = b.translation(), G = Math.PI / 180, s = gooiSnel(h.tw, h.m, q.vaart), r = this.richtWorp(x, q.punt, h.tw ? vanHoogte(s, x.y - g - h.half) : s, (h.tw ? 14 : -55) * G, 43 * G); b.setLinvel(r.v, true); b.setAngvel({ x: r.w.z * 4, y: h.w * .6, z: -r.w.x * 4 }, true); q.vrij = { t: 0, r }; q.dphi = Math.abs(kort(q.yaw - q.kant * Math.PI / 2 - Math.atan2(x.x - p.x, x.z - p.z))); } return v;
  },
  // snelheid en hoek die precies op het richtpunt uitkomen. Te ver weg: onder 42 graden zo ver mogelijk
  richtWorp(x, u, s, lo, hi) {
    const g = CFG.g, d = Math.max(.5, Math.hypot(u.x - x.x, u.z - x.z)), y = u.y - x.y, D = s ** 4 - g * (g * d * d + 2 * y * s * s); let a = D < 0 ? hi : Math.atan((s * s - Math.sqrt(D)) / (g * d)); if (a < lo) { a = lo; const c = Math.cos(a), n = 2 * c * c * (d * Math.tan(a) - y); if (n > .01) s = Math.min(s, Math.sqrt(g * d * d / n)); } a = Math.min(a, hi); const w = { x: (u.x - x.x) / d, z: (u.z - x.z) / d }; return { v: { x: w.x * s * Math.cos(a), y: s * Math.sin(a), z: w.z * s * Math.cos(a) }, a, s, w };
  },
  gooi(v, p) {
    const h = this.haak, b = h.lijf, q = h.werp, r = q.vrij.r, G = Math.PI / 180, x = b.translation(), hoekV_ = kort(Math.atan2(x.x - p.x, x.z - p.z) - q.yaw) / G;
    this.naLos = { b, t: .3 }; this.haak = null; this.trek = 0; this.rond = null; this.kijkSlot = h.tw ? .75 : .42; this.nadraai = h.tw ? { t: 0, yaw: h.yaw, kant: q.kant, w: { ...r.w }, mee: h.m > 70 && this.zwerfRand(p).length < 3 ? 1.5 + 1.1 * zwaarte(h.m) : 0 } : null; /* meer dan 70 kg trekt hem nog een of twee stappen mee, als daar plek is */ if (!h.tw) { this.kijk = { ...r.w }; this.front = { ...r.w }; } this.ev.push({ t: 'gooi', soort: h.tw ? 'zwaar' : 'licht', rond: true, s: r.s, hoek: r.a / G, kracht: q.kr, kant: q.kant, richt: r.w, plek: hoekV_, T: q.t }); this.gooide = { b, t: 0, tw: h.tw, rond: h.rondes, punt: q.punt }; return v;
  },
  // na een zware worp trekt de vaart hem nog een halve draai door
  nadraaiV() { const q = this.nadraai, s = q?.mee ? q.mee * glad(.02, .12, q.t) * (1 - glad(.28, .52, q.t)) : 0; return s > .01 ? { x: q.w.x * s, z: q.w.z * s } : null; },
  stapNadraai(dt) { const q = this.nadraai; if (!q) return; q.t += dt; const u = 1 - (1 - klem(q.t / .55, 0, 1)) ** 2.2, y = q.yaw + q.kant * Math.PI * u; this.kijk = { x: Math.sin(y), z: Math.cos(y) }; this.front = { ...this.kijk }; if (q.t > .55 || !this.opGrond || this.haak) this.nadraai = null; }
};
