// Waar Kling naar kijkt (kling.js vraagt het elk beeld). De vaste regel, ook voor elke nieuwe zin: hij kijkt naar het gezicht van degene tegen wie hij praat, en dat is de held. Praat een ander, dan kijkt hij naar die ander.
// In de camera kijkt hij alleen heel even, bij een zin voor wie de controller vasthoudt: een zin met een knop erbij, of waarin een knop genoemd wordt. Daarna weer naar de held. Een scene staart dus nooit in de camera (kijkt = S.camera.position mag niet meer).
// Hoort een zin bij iemand anders, zeg het dan bij die zin: S.praat.zeg(t, s, { naar }) of { t, naar } in een gesprek. naar = 'held', 'speler', een naam uit praat.js ('kameleon', 'smolder', ...) of een plek in de wereld (of een functie die hem geeft).
// Wat voorgaat: kling.kijkt (een scene zegt het precies), dan wat hij aanwijst (eerst het ding, dan af en toe terug naar de held), dan praten, dan gevaar, dan wachten als gids, en anders vooruit met af en toe een blik op de held.
import * as T from 'three';
export const BLIK = {
  speler: 1.1, weer: [5.2, .95],      // bij een knop (echte tellen, ook als de tijd bijna stilstaat): zo lang naar ons. Blijft de uitleg staan, dan om de zoveel tellen nog even
  ding: 1.35, om: [3.3, 1.15],        // wijst hij iets aan: eerst zo lang het ding, daarna om de zoveel tellen zo lang terug naar de held
  gevaar: [2.7, 1.2],                 // roept hij iets terwijl er gevaar is: eerst de held, dan het gevaar, en zo om en om
  langs: .5, vlucht: [3.6, 1, 2.3],   // komt het gevaar van achter de camera (het water dat jullie achterna zit), dan lijkt dat staren naar ons. Dan praat hij alleen tegen de held, en is hij stil, dan om en om: het gevaar, vooruit, de held
  held: [4.3, 1.1],                   // praat een ander, dan om de zoveel tellen zo lang naar de held
  na: 1.3, naFilm: 4,                 // zo lang blijft hij na een zin nog kijken
  even: [2.8, 5.6], evenT: [.42, .80],// tijdens het praten kijkt hij af en toe heel even ergens anders heen,
  zij: 1.05,                          // maar nooit verder van ons weg dan dit (rad): je blijft zijn oog zien
  stil: [4.5, 9], stilT: [.9, 1.5],   // vliegt hij gewoon mee, dan kijkt hij af en toe even naar de held
  draai: 8.5, vlug: 6.5,              // hoe snel hij meedraait en hoogstens (rad per tel): nooit een sprong
  rug: 1.25,                          // vliegt hij los tussen ons en de held, dan draait hij hoogstens zover van ons weg en doet zijn pupil de rest. Anders zie je alleen zijn achterkant
  schuin: .62                         // praat hij tegen de held, dan hangt hij zoveel verder naar voren, schuin naast hem: dan zie je zijn gezicht driekwart
};
const KNOP = /\b[LR][123]\b|\b[Tt]riangle\b|\bd-pad\b|\b(left|right)[- ]click\b|\b[Ll]eft (mouse|stick|thumb)\b|\b[Ww]ith the stick\b|\bW, D, S\b|^W!|\b([Pp]ress|[Hh]old) (up|down|H|Tab|Jump|Dash|Roll|Slash|Hook|Block|Attack)\b|\bon the map\b/;
// tegen wie is deze zin van Kling?
export const tegen = q => q.naar || (q.knop || KNOP.test(q.tekst) ? 'speler' : 'held');
const v3 = () => new T.Vector3(), klem = (x, a, b) => Math.max(a, Math.min(b, x)), kort = d => d - 2 * Math.PI * Math.round(d / (2 * Math.PI)), NAAM = { kameleon: 'cam', slang: 'vinnie', hamerhaai: 'sledge', smolder: 'don', pinch: 'pinch' }, OP = { cam: .10, vinnie: .03, sledge: .20, don: .20, pinch: .16 };
export class KlingBlik {
  constructor(S, K) { this.S = S; this.K = K; this.wie = {} /* wie.mens = (uit) => zijn gezicht in de wereld: voor iemand zonder vaste plek */; this._g = v3(); this._h = v3(); this.z = 7; this.nieuw(); }
  // opnieuw beginnen (een nieuwe plek): de eerste blik staat meteen goed, zonder draai
  nieuw() { this.vers = true; this.wy = this.wp = this.fy = this.fp = 0; this.q = null; this.t = 0; this.met = 'held'; this.stilT = 99; this.bij = this.ding = null /* bij = een ding in de buurt waar hij tijdens het praten af en toe naar kijkt (een scene zet het) */; this.los = 0; this.af = null; this.afT = 3; this.omT = 5; this.kant = 1; this.bezig = false; }
  kans(a, b) { this.z = this.z * 16807 % 2147483647; return a + (b - a) * this.z / 2147483647; } /* eigen toeval: het spel zelf loopt er niet anders door */
  // het gezicht van iemand, in de wereld. null = die is hier niet
  gezicht(w, uit = this._g) {
    const { S } = this; if (typeof w === 'function') w = w(); if (!w) return null; if (typeof w === 'object') return uit.set(w.x, w.y, w.z); if (w === 'held') { const L = S.fig?.L, p = S.p; if (L?.b?.Head) { L.plek('Head', uit); uit.y += .13; } else uit.set(p.x, p.y + .58, p.z); return uit; }
    const eigen = this.wie[w]?.(uit); if (eigen) return eigen; const n = NAAM[w], o = n === 'don' ? S.don : n === 'pinch' ? S.pinch : n === 'cam' ? S.hier?.cam : n ? S.hier?.wie?.[n] || S.hier?.loge?.wie?.[n] : null, G = o?.rig; if (!G?.b?.Kop || !o.w?.visible) return null; G.punt('Kop', G.b.Kop.p0, uit); uit.y += OP[n]; return uit.applyMatrix4(o.w.matrixWorld);
  }
  // hij heeft het over een ding, maar vliegt er niet heen: T tellen lang kijkt hij eerst daarnaar en dan om en om, net als bij wijzen
  zie(p, T = 5) { this.ding = p ? { p: { x: p.x, y: p.y, z: p.z }, t: 0, T } : null; }
  // naar wie of wat hij nu kijkt. mens = het is een gezicht, praat = hij praat of luistert
  doel(dt, camera) {
    const { S, K } = this, q = S.praat.nu, B = BLIK, z = this.ding; if (z && (z.t += dt) > z.T) this.ding = null; const w = K.wijst || this.ding, vrij = !K.baan && !K.vast; if (q !== this.q) { this.q = q; this.t = 0; if (q) { const wie = q.wie === 'kling' ? tegen(q) : q.wie; this.speler = wie === 'speler'; this.met = this.speler ? 'held' : wie; } } this.t += dt; this.stilT = q ? 0 : this.stilT + dt; const t = this.t, zelf = q?.wie === 'kling', praat = this.praat = !!q || !!S.praten?.bezig || this.stilT < (S.riool?.film ? B.naFilm : B.na), /* praat een ander, dan kijkt hij af en toe wat de held ervan vindt */ ander = q && !zelf && q.wie !== 'held' && t > 2.4 && (t - 2.4) % B.held[0] < B.held[1], wie = () => !ander && this.gezicht(this.met) || this.gezicht('held'); this.mens = false;
    if (K.kijkt) return K.kijkt;
    if (zelf && this.speler) { const u = Math.max(t, q.t || 0) - (w ? B.ding : .08), v = q.blijf || q.T > 6 ? u % B.weer[0] : u; if (u > 0 && (v < (u < B.weer[0] ? B.speler : B.weer[1]))) return camera.position; }
    if (w) { const u = w.t - B.ding - (zelf && this.speler ? B.speler : 0); if (u > 0 && u % B.om[0] < (praat ? B.om[1] : .8)) { this.mens = true; return wie(); } return w.p; }
    if (K.gevaar) { const g = K.gevaar, p = K.p, c = camera.position, langs = Math.abs(kort(Math.atan2(g.x - p.x, g.z - p.z) - Math.atan2(c.x - p.x, c.z - p.z))) < B.langs; if (!langs) { if (!(zelf && t % B.gevaar[0] < B.gevaar[1])) return g; } else if (!zelf) { const [T_, a, b] = B.vlucht, u = K.t % T_; if (u < a) return g; if (u < b) return null; this.mens = true; return this.gezicht('held'); } }
    if (praat) { this.mens = true; return wie(); }
    if (K.leid?.wacht) { this.mens = true; return this.gezicht('held'); }
    /* gewoon meevliegen: af en toe even opzij, naar de held */ if (vrij && !S.riool?.film && (this.omT -= dt) < 0) { if (this.omT < -(this.omL ??= this.kans(...B.stilT))) { this.omT = this.kans(...B.stil); this.omL = undefined; } else { this.mens = true; return this.gezicht('held'); } } return null;
  }
  // elk beeld: draait kling.yaw en kling.pitch rustig naar waar hij kijkt. Op een vaste plek (baan, vast) kijkt hij de ander helemaal aan, behalve als kling.baan.rug zegt hoe ver hij hoogstens van ons weg mag draaien (rad). Geeft hoe ver hij er nog vanaf is [opzij, op]: daar gaat zijn pupil alvast heen
  stap(dt, camera, uit = this.uit ??= [0, 0]) {
    const { S, K } = this, B = BLIK, d = this.doel(dt, camera), p = K.p, t = K.t, b = this._h; if (d) b.set(d.x, d.y, d.z).sub(p); else b.set(-Math.sin(S.cam.yaw), -.05, -Math.cos(S.cam.yaw)).addScaledVector(K.v, .05); let yw = Math.atan2(b.x, b.z), pi = -Math.atan2(b.y, Math.hypot(b.x, b.z)); const cx = camera.position.x - p.x, cz = camera.position.z - p.z, yc = Math.atan2(cx, cz);
    /* heel even ergens anders heen: naar het ding in de buurt, of zomaar schuin opzij, nooit naar ons toe */ if (this.mens && this.praat && !K.traag) { if ((this.afT -= dt) < 0) { if (!this.af) { const s = this.kans(-1, 1) < 0 ? -1 : 1, h = this.kans(.30, .62), goed = k => { const r = Math.abs(kort(yw + k * h - yc)); return r > .40 && r < B.zij; }, k = goed(s) ? s : goed(-s) ? -s : 0; this.af = { x: k * h, y: this.kans(-.24, .16), T: this.kans(...B.evenT), ding: !!this.bij && this.kans(0, 1) < .7 }; } if (this.afT < -this.af.T) { this.af = null; this.afT = this.kans(...B.even); } else if (this.af.ding && this.bij) { b.set(this.bij.x, this.bij.y, this.bij.z).sub(p); yw = Math.atan2(b.x, b.z); pi = -Math.atan2(b.y, Math.hypot(b.x, b.z)); const r = kort(yw - yc); if (Math.abs(r) > B.zij) yw = yc + Math.sign(r) * B.zij; } else { yw += this.af.x; pi += this.af.y; } } } else { this.af = null; this.afT = Math.max(this.afT, 2); }
    if (d) { yw += .030 * Math.sin(t * 1.27) + .018 * Math.sin(t * 2.9); pi += .022 * Math.sin(t * 1.7); }
    /* hangt hij tussen ons en de held in, dan niet verder dan driekwart van ons weg */ let vol = yw; /* luistert hij naar een ander, dan draait hij zich wel helemaal om */ const q = S.praat.nu, ander = q && q.wie !== 'kling' && this.met !== 'held', rug = K.baan ? K.baan.rug : K.vast || K.leid || K.wijst || ander ? 0 : B.rug; if (rug && (this.mens || K.kijkt && K.baan?.rug)) { let r = kort(yw - yc); if (Math.abs(r) > 2.5) r = this.kant * Math.abs(r); else this.kant = Math.sign(r) || 1; const over = Math.abs(r) - rug; if (over > 0) { yw = yc + Math.sign(r) * rug; vol = yw + Math.sign(r) * Math.min(over, .5); } }
    pi = klem(pi, -1.2, 1.2); if (this.vers) { this.vers = false; K.yaw = yw; K.pitch = pi; this.wy = this.wp = this.fy = this.fp = 0; this.oy = yw; this.op_ = pi; } /* vliegt hij om iemand heen, dan draait hij even hard mee en loopt zijn blik niet achter (fy, fp = hoe hard het doel draait; een nieuw doel telt niet mee) */ if (dt > 1e-4) { const ry = kort(yw - (this.oy ?? yw)) / dt, rp = (pi - (this.op_ ?? pi)) / dt, u = 1 - Math.exp(-14 * dt), mag = !K.traag && Math.abs(ry) < 6 && Math.abs(rp) < 6; this.fy += ((mag ? ry : 0) - this.fy) * u; this.fp += ((mag ? rp : 0) - this.fp) * u; this.oy = yw; this.op_ = pi; } const o = K.traag ? 3 : B.draai, m = K.traag ? 2.2 : B.vlug, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.wy = klem(this.wy + (o * o * kort(yw - K.yaw) - 2 * o * (this.wy - this.fy)) * h, -m, m); K.yaw += this.wy * h; this.wp = klem(this.wp + (o * o * (pi - K.pitch) - 2 * o * (this.wp - this.fp)) * h, -m, m); K.pitch += this.wp * h; }
    uit[0] = kort(vol - K.yaw); uit[1] = K.pitch - pi; return uit;
  }
  // praat hij tegen de held terwijl hij los rondvliegt, dan komt hij schuin voor hem hangen (0 tot 1). Zo zie je zijn gezicht en kijkt hij toch de held aan. Rent de held, dan blijft hij naast hem
  plek(dt, d) {
    const { S } = this, h = S.held, P = S.p, hv = this.hv ??= v3(), hp = this.hp ??= v3().copy(P); /* hoe snel de held gaat in de tijd van Kling: in slow motion is dat niet wat held.snel() zegt */ if (dt > 1e-4) { const x = (P.x - hp.x) / dt, z = (P.z - hp.z) / dt, u = 1 - Math.exp(-9 * dt); if (Math.hypot(x, z) < 40) { hv.x += (x - hv.x) * u; hv.z += (z - hv.z) * u; } else hv.set(0, 0, 0); hp.copy(P); } const wil = this.praat && this.met === 'held' && !this.K.gevaar && !h.sleur && !h.zwem && !S.riool?.film ? 1 : 0; this.los += (wil - this.los) * (1 - Math.exp(-(wil ? 4 : 2) * dt)); if (this.los < .004) { this.los = 0; return; } const k = this.los, y = S.cam.yaw, m = .226 * Math.min(1, 12 / Math.max(.1, Math.hypot(hv.x, hv.z))) /* zoveel loopt hij achter als de held rent (de veer in kling.js) */; d.x += k * (-Math.sin(y) * BLIK.schuin + hv.x * m); d.z += k * (-Math.cos(y) * BLIK.schuin + hv.z * m);
  }
}
