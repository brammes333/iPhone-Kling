// De krokodil na een bom in zijn bek: gewond zwemt hij naar de lage hoop in het midden, trekt zich erop en ligt daar te hijgen. Alleen daar kun je hem pijn doen. Daarna schrikt hij wakker en schuift hij terug het water in.
// Hoort bij krokodil.js. De getallen staan in KROKODIL.wond in rioolkaart.js.
import { V } from './fysica.js';
import { BAAN, GENADE as G, KROKODIL as W, PLATFORMS, WATER } from './rioolkaart.js';
import { draai, glad, kort } from './robotgang.js';
import { VLAGEN, klok, lijf } from './spartel.js';
import { KLIM } from './kopklim.js';
import { DRUK, LANCEER, RUST, SCHEEF, bek as bekOp, hoek, kaak, lift } from './lancering.js';
import { hoogOp, opVlot, vanVlot } from './vlot.js';
import { zinkRonde } from './woest.js';
import { DIEP, DRIJF, K, M, NEK, SNUIT, baan, draaiQ } from './krokomaat.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), Q = W.wond, MIDDEN = PLATFORMS.find(P => P.id === 'midden'), IN = PLATFORMS.filter(P => P.id.startsWith('in')), N = IN.length;
// tussen de hopen van de binnenste ring zit een opening. Daar zwemt hij door, en daar blijft zijn staart liggen
const opening = i => { const a = IN[i].h, b = IN[(i + 1) % N].h, d = b - a - 2 * Math.PI * Math.floor((b - a) / (2 * Math.PI)); return kort(a + d / 2); };

// een klap van dichtbij, met de hand. Iets dat je gooit telt niet
const DICHTBIJ = { slag: 1, stoot: 1, vliegstoot: 1, doorboor: 1, midden: 1, rand: 1 }, PIN = { x: 0, y: 0, z: 1.73 * M }; // PIN: hier zit het zwaard door zijn snuit
const maal = (a, b) => ({ x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z }), kopQ = (y, p, r) => maal(draaiQ(y, p), { x: 0, y: 0, z: Math.sin(r / 2), w: Math.cos(r / 2) });

export const WondRegels = {
  kopStand: kopQ,
  // het gat in zijn snuit, vanaf het scharnier van zijn kop: daar staat de held vlak achter bij de laatste klap
  snuitPlek: { x: 0, y: .20 * M, z: 1.73 * M },
  // ernaast op de hoop, aan zijn linkerkant (1) of rechterkant (-1)
  naastPlek(o, kant) { const y = o.robot.yaw, q = V.add(o.rb.translation(), { x: Math.sin(y) * (Q.lig + 1.5) + Math.cos(y) * kant * 2.25, y: 0, z: Math.cos(y) * (Q.lig + 1.5) - Math.sin(y) * kant * 2.25 }); q.y = hoogOp(MIDDEN, q.x, q.z); return q; },
  // waar de camera op richt als hij ligt
  mikPunt(o) { return this.kopPunt(o, { x: 0, y: .12 * M, z: .95 * M }); },
  // de laatste klap. Zonder pagina (in de proeven) is er geen filmpje: dan is hij meteen dood
  genadeKlap(o, soort, d, R) {
    const r = o.robot, held = R.w.held, RI = R.w.riool; if (!DICHTBIJ[soort] || R.tijd - r.genade < .3 || !held) return; const p = held.pos(), a = V.add(o.rb.translation(), V.rot(o.rb.rotation(), this.raakpunt(o, p))); if (Math.hypot(a.x - p.x, a.z - p.z) > G.ver) return;
    if (RI?.filmMag) { if (W.woest && RI.eindIn) RI.eindIn(o, held); else RI.genadeIn(o, held); return; } o.leven.nu = 0; R.geraakt(o, soort, d, 1, true);
  },
  // het filmpje. t = tijd (GENADE). Jouw klap gooit zijn kop opzij, hij valt neer. Net voor de eerste steek raakt wordt hij wakker: zijn kop zwiept omhoog en lanceert de held (lancering.js). Dan het zwaard van boven door zijn snuit: zijn kop zit vast, zijn lijf spartelt steeds heviger en zijn laatste leven loopt leeg. Ineens niets meer, en hij vergaat van staart tot snuit
  genadeStap(o, F, dt, R, zeg) {
    const r = o.robot, t = F.t, s = F.kant; if (r.st !== 'genade') { R.naar(o, 'genade'); Object.assign(r, { genN: 0, h0: r.pitch - r.nek, kwaad: 0, hijg: 0, rookT: 0, staartT: 0, rol: 0, nek: 0, kijkt: 0, uit: 0, kaak: 0, vlaagN: 0, pinL: null, weg: 0 /* die stond soms nog aan van het jagen: dan was hij meteen onzichtbaar */ }); } const eens = (n, T, f) => { if (r.genN === n && t >= T) { r.genN++; f(); } }, puls = (a, b, c, d) => glad(a, b, t) * (1 - glad(c, d, t));
    const B = opVlot(MIDDEN, r.lig), op_ = lift(t); r.yaw = MIDDEN.yaw + r.yB; r.pitch = Q.neus + .27 * op_; /* zijn voorlijf komt mee omhoog */ this.naarPlek(o, B, dt, 8); const N0 = r.kopN = V.add(B, V.rot(draaiQ(r.yaw, Q.neus), NEK)), a = t - G.steek;
    if (a < 0) { // zijn kop schiet weg van je klap, en valt dan met een smak neer
      const op = glad(0, .15, t) * (1 - glad(.20, G.neer, t) ** 1.6), na = t > G.neer ? Math.exp(-7 * (t - G.neer)) * Math.abs(Math.sin((t - G.neer) * 15)) : 0, wek = glad(G.oog, G.oog + .07, t), hap = 1 - glad(KLIM.hand + .04, KLIM.dicht, t), druk = .012 * glad(KLIM.hand, KLIM.hand + .12, t) + (DRUK - .012) * glad(KLIM.op, KLIM.op + .12, t) + .035 * puls(KLIM.op, KLIM.op + .10, KLIM.op + .12, KLIM.op + .55), scheef = puls(KLIM.hand, KLIM.op + .05, KLIM.op + .2, KLIM.op + .8); /* zijn hand duwt de bek dicht, en de kop zakt onder zijn gewicht */ const vy = r.yaw - s * SCHEEF * glad(.3, G.neer, t), vz = LANCEER.voor * op_;
      r.kopV = { p: V.add(N0, { x: Math.sin(vy) * vz, y: .16 * op - druk + LANCEER.op * op_, z: Math.cos(vy) * vz }), q: kopQ(vy - s * .34 * op, RUST + (r.h0 - RUST) * (1 - glad(0, .15, t)) + .44 * op + .05 * na + hoek(t), s * (.42 * op + .07 * glad(.3, G.neer, t) - .045 * scheef)) };
      r.bek = Math.max(.75 * op, (.20 * glad(.3, G.neer, t) + .05 * na) * hap, bekOp(t)); r.kaak = kaak(t); r.oog = r.kwaad = wek; r.brul = puls(G.oog, G.oog + .08, G.los + .3, G.los + .6); r.uit = .85 * glad(.05, .5, t) * (1 - wek); r.spartel = .10 * na; r.spK = t; if (r.oog < .1) this.rookt(o, dt, .22, zeg);
      eens(0, G.neer, () => zeg('smak', this.kopPunt(o, { x: 0, y: -.1 * M, z: 1.6 * M }))); eens(1, G.los + .02, () => { zeg('staart', { x: B.x, y: WATER.y, z: B.z, k: .8 }); R.w.riool?.vlotten?.stoot?.({ ...o.rb.translation() }, .5); }); return;
    }
    // vastgepind: het punt van het zwaard blijft op zijn plek, de rest trekt eraan
    r.pinL ??= vanVlot(MIDDEN, V.add(V.add(N0, { x: 0, y: -.042, z: 0 }), V.rot(kopQ(r.yaw - s * .05, RUST, 0), PIN))); /* precies waar zijn snuit al lag, met de held erop */ const X = opVlot(MIDDEN, r.pinL), e = G.lang, sp = r.spartel = lijf(a), ka = r.spK = klok(a), kp = Math.min(1.1, sp), stil = a >= e; /* in vlagen, zie spartel.js. De snuit zelf blijft vastzitten */ r.brul = 0; r.kaak = 0; o.leven.nu = Math.max(1e-3, W.genade * (1 - a / e)); /* zijn laatste beetje leven loopt in precies die tijd leeg */
    const q = kopQ(r.yaw - s * SCHEEF + kp * (.10 * Math.sin(ka * 17) + .05 * Math.sin(ka * 29)), RUST + kp * (.05 + .07 * Math.sin(ka * 13 + 1)), kp * .13 * Math.sin(ka * 11)); r.kopV = { p: V.sub(X, V.rot(q, PIN)), q }; r.bek = .10 * kp * (.5 + .5 * Math.sin(ka * 23)); r.kwaad = 1 - glad(e, e + .12, a); r.oog = (1 - glad(e, e + .10, a)) * Math.min(1, .60 + .40 * sp); /* ze blijven rood tot het laatst, en gaan dan in een keer uit */ r.uit = glad(e, e + .16, a); r.weg = glad(G.weg, G.weg + G.wegT, t) * .5 + klem((t - G.weg) / G.wegT, 0, 1) * .5;
    if (sp > .3) { r.staartT += dt; if (r.staartT > .36 - .16 * a / e) { r.staartT = 0; const l = 5.5 + 2.5 * Math.random(), z = 1.6 * Math.sin(ka * 8.3 - 2); zeg('staart', { x: B.x - Math.sin(r.yaw) * l + Math.cos(r.yaw) * z, y: WATER.y, z: B.z - Math.cos(r.yaw) * l - Math.sin(r.yaw) * z, k: sp }); } /* de hoop schudt mee, elke vlaag harder */ const v = VLAGEN[r.vlaagN]; if (v && a >= v[0]) { r.vlaagN++; R.w.riool?.vlotten?.stoot?.({ ...o.rb.translation() }, .5 * v[2]); } } else if (r.weg <= 0) this.rookt(o, dt, .2, zeg); eens(2, G.steek, () => { zeg('steek', { ...X, y: hoogOp(MIDDEN, X.x, X.z) }); R.w.riool?.vlotten?.stoot?.({ ...o.rb.translation() }, 1.2); }); if (stil) eens(3, G.stil + .16, () => zeg('staart', { x: B.x - Math.sin(r.yaw) * 6.5, y: WATER.y, z: B.z - Math.cos(r.yaw) * 6.5, k: .9 })); /* zijn staart plonst in het water */
  },
  // de bom is afgegaan: tanden eruit, en hij gaat ervandoor. Hij kiest de opening die dichtbij is en waar jij niet voor staat: anders ligt hij straks met zijn staart naar je toe
  wondBegin(o, R, held, zeg) {
    const r = o.robot, p = held.pos(), q = o.rb.translation(), hq = Math.atan2(q.x - K.x, q.z - K.z), hh = Math.atan2(p.x - K.x, p.z - K.z); let m = 1e9; for (let i = 0; i < N; i++) { const g = opening(i), s = Math.abs(kort(g - hq)) * BAAN + (Math.abs(kort(g - hh)) < .6 ? 9 : 0); if (s < m) { m = s; r.gat = i; } }
    Object.assign(r, { suf0: o.leven.nu, klaar: false, ligt: false, wond: 'zwem', vs: 1.5, bek: 0, oog: 0, propt: 0, rookT: 0, rol: 0, lam: 0 }); r.tandN = Math.min(44, Math.max(r.tandN, Math.ceil((W.tanden ?? 44) * (r.ronde + 1) / W.rondes))); /* elke bom kost tanden, en die blijven weg */ R.naar(o, 'gewond'); zeg('gewond', this.bekPunt(o));
  },
  // meteen op de hoop, zonder erheen te zwemmen: alleen voor Scenes in het hoofdmenu
  legNeer(o, R, held) { this.wondBegin(o, R, held, () => {}); const r = o.robot, g = opening(r.gat), B = this.ligPlek(g); o.rb.setTranslation(B, true); o.nieuw = true; Object.assign(r, { yaw: g + Math.PI, pitch: Q.neus, wond: 'hijs', hijsT: Q.T, hijsN: 2, A: { ...B }, yaw0: g + Math.PI, p0: Q.neus }); },
  // waar hij ligt: met zijn kop en voorpoten op de hoop, zijn lijf en staart in het water
  ligPlek(g) { return { x: K.x + Math.sin(g) * Q.lig, y: MIDDEN.y + Q.hoog, z: K.z + Math.cos(g) * Q.lig }; },
  // rook uit zijn bek
  rookt(o, dt, om, zeg) { const r = o.robot; if ((r.rookT = (r.rookT || 0) + dt) > om) { r.rookT = 0; zeg('rook', this.kopPunt(o, { x: 0, y: .10 * M, z: 1.5 * M })); } },
  wondStap(o, dt, R, held, zeg) {
    const r = o.robot, t = r.t, q = o.rb.translation(), g = opening(r.gat); this.rookt(o, dt, .13, zeg);
    if (r.wond === 'zwem') { // half onder water, slingerend, langs de baan tot voor de opening en dan naar binnen
      const hq = Math.atan2(q.x - K.x, q.z - K.z), e = kort(g - hq), ver = Math.hypot(q.x - K.x, q.z - K.z), d = Math.abs(e) > .30 && ver > 11 ? baan(hq + Math.sign(e) * Math.min(Math.abs(e), .55), DRIJF, BAAN - .4) : baan(g, DRIJF, Q.ver - .5), rest = Math.abs(e) * ver + Math.max(0, ver - Q.ver), kan = Q.snel * (.12 + .88 * glad(Q.duizelt * .5, Q.duizelt * 1.5, t)), /* is het dichtbij, dan zwemt hij langzamer: jij moet er ook heen kunnen */ l = this.onderStap(o, d, t < Q.minst ? Math.min(kan, rest / (Q.minst - t + .2) + .5) : kan, dt, zeg, DRIJF + .16 + .10 * Math.sin(t * 3.4));
      r.rol = .16 * Math.sin(t * 2.6); r.bek = .30 + .12 * Math.sin(t * 5); r.nek = .10 + .08 * Math.sin(t * 3.4 + 1); if (t > Q.minst && ver < Q.ver + .6 && l < 1.6 || t > 9) { Object.assign(r, { wond: 'hijs', hijsT: 0, hijsN: 0, A: { ...q }, yaw0: r.yaw, p0: r.pitch }); } return;
    }
    // hij trekt zich in twee rukken op de hoop. Sta je in de weg, dan schuif je opzij
    r.hijsT += dt; const T = Q.T, u = klem(r.hijsT / T, 0, 1), k = .56 * glad(.02, .40, u) + .44 * glad(.52, .92, u), B = this.ligPlek(g), ruk = Math.sin(Math.PI * klem(u / .46, 0, 1)) + .8 * Math.sin(Math.PI * klem((u - .5) / .44, 0, 1)); if (r.hijsN < 2 && u > [.04, .54][r.hijsN]) { r.hijsN++; zeg('hijs', { x: B.x, y: WATER.y, z: B.z }); }
    r.yaw = r.yaw0 + kort(g + Math.PI - r.yaw0) * glad(0, .7, u); r.pitch = r.p0 + (Q.neus - r.p0) * glad(0, 1, u) + .24 * ruk * (1 - .4 * u); r.nek = .10 + (Q.nek - .10) * glad(.8, 1, u) - .10 * ruk; r.rol = .10 * Math.sin(u * 2 * Math.PI) * (1 - u); r.bek = .34; r.oog = 0; const hoog = glad(.05, .75, u); this.naarPlek(o, { x: r.A.x + (B.x - r.A.x) * k, y: r.A.y + (B.y - r.A.y) * hoog + .14 * ruk, z: r.A.z + (B.z - r.A.z) * k }, dt, 26); r.duwt = this.opzij(o, held);
    if (u >= 1) { Object.assign(r, { ligt: true, rol: 0, pitch: Q.neus, lig: vanVlot(MIDDEN, B), yB: r.yaw - MIDDEN.yaw, d: { x: Math.sin(r.yaw), z: Math.cos(r.yaw) }, pB: Q.neus }); R.naar(o, 'suf'); zeg('smak', this.snuit(o)); zeg('suf', this.bekPunt(o)); }
  },
  // sta je op de hoop waar zijn kop overheen komt, dan duwt hij je opzij in plaats van voor zich uit het water in
  // een zwemmer schuift door het water opzij, nooit mee omhoog
  opzij(o, held) { const r = o.robot, z = held.zwem, l = V.rot(V.inv(draaiQ(r.yaw, 0)), V.sub(held.pos(), o.rb.translation())), b = l.z > 3.4 ? 1.35 : l.z > 1.3 ? 2.55 : 1.80; /* naast zijn kop, zijn poten, zijn romp */ if (Math.abs(l.x) > b || l.z < (z ? -4.5 : -1) || l.z > SNUIT + 2.4 || l.y > 1.9) return false; const k = l.x < 0 ? -1 : 1, v = held.snel(), s = 4.5 * (1 - .5 * Math.abs(l.x) / b); if (z) { z.vx = Math.cos(r.yaw) * k * s; z.vz = -Math.sin(r.yaw) * k * s; return true; } held.lijf.setLinvel({ x: Math.cos(r.yaw) * k * s, y: v.y, z: -Math.sin(r.yaw) * k * s }, true); return true; },
  // hij ligt te hijgen en drijft mee met de hoop. Na een tijdje, of als er genoeg leven af is, schrikt hij wakker
  sufStap(o, dt, R, held, zeg) {
    const r = o.robot, t = r.t, B = opVlot(MIDDEN, r.lig); r.oog = 0; r.rol = 0; r.yaw = MIDDEN.yaw + r.yB; r.bek = .22; const h = r.hijg = Math.sin(t * (r.genade ? 3.1 : 4.6)); this.neus(r, Q.neus, 10, dt); r.nek = Q.nek - .035 * h; this.naarPlek(o, B, dt, 8); this.rookt(o, dt, r.genade ? .16 : .34, zeg);
    if (r.duwt) r.duwt = t < .8 && this.opzij(o, held); if (r.genade) return; /* hij kan niet meer: hij blijft liggen tot je het afmaakt */ if (held.aanval?.o === o) { r.t = Math.min(r.t, W.suf[r.ronde] - .3); if (!r.klaar) return; if (held.aanval.fase !== 'uit') return; } if (!r.klaar && t < W.suf[r.ronde]) return;
    const oud = r.ronde; r.ronde = this.hoeveelste(o); r.boos = r.ronde > oud; if (W.woest) zinkRonde(r.ronde); r.ligt = false; r.A = { ...o.rb.translation() }; r.hijg = 0; zeg('wakker'); if (r.ronde > oud) zeg('ronde'); R.naar(o, 'schuif'); zeg('grom');
  },
  // wakker: kop omhoog, een brul, en achteruit het water in
  schuifStap(o, dt, R, held, zeg) {
    const n = o.robot.ronde, laat = (W.woest ? o.robot.boos : n === W.rondes - 1) ? W.brul : 0, r = o.robot, t0 = r.t, t = t0 < .45 ? t0 : t0 < .45 + laat ? .45 : t0 - laat, /* de laatste keer blijft hij eerst nog even staan brullen */ u = glad(.5, Q.terug, t), l = Q.lig + (10.4 - Q.lig) * u, g = r.yaw + Math.PI; r.oog = glad(.1, .4, t) * (1 - glad(1, 1.4, t)); r.brul = glad(.1, .3, t) * (1 - glad(.6, .9, t)); if (laat) { r.kwaad = 1; if (!r.brulT && t0 > .22) { r.brulT = true; zeg('brul', this.bekPunt(o)); R.w.riool?.vlotten?.stoot?.({ ...o.rb.translation() }, 1.5); } } r.bek = .8 * r.brul; r.nek = Q.nek * (1 - glad(0, .35, t)) - (.25 + (laat ? .30 : 0)) * r.brul; r.pitch = Q.neus + .16 * glad(.1, .5, t) * (1 - glad(.7, 1.3, t)); r.rol = .06 * Math.sin(t * 13) * (1 - u);
    this.naarPlek(o, { x: K.x + Math.sin(g) * l, y: r.A.y + (DIEP - r.A.y) * glad(.45, 1, u), z: K.z + Math.cos(g) * l }, dt, 16); if (!r.gezegd && t > .75) { r.gezegd = true; zeg('duik', o.rb.translation()); } if (t < Q.terug + .05) return;
    const q = o.rb.translation(); Object.assign(r, { gezegd: false, brulT: false, nek: 0, rol: 0, brul: 0, bek: 0, happen: 0, vs: 0, hk: Math.atan2(q.x - K.x, q.z - K.z), naT: W.rust[n] + .6 }); if (W.woest && r.boos) { r.boos = false; r.golfN = n; R.w.riool?.boosIn?.(n); this.golfBegin(o, R); return; } this.duikNaar(o, R, 'baan');
  },
  // een punt op zijn kop, met de knik in zijn nek erin (gemeten vanaf het scharnier)
  kopPunt(o, l) { const r = o.robot, v = r.kopV; return v ? V.add(v.p, V.rot(v.q, l)) : V.add(V.add(o.rb.translation(), V.rot(o.rb.rotation(), NEK)), V.rot(draaiQ(r.yaw, r.pitch - (r.nek || 0)), l)); }
};
