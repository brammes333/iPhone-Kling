// De robotkrokodil: zwemt rond, duikt, zwemt onder water echt naar je toe (onder, onderStap), hapt met zijn bek dicht en rode ogen, en zet daarna brullend zijn bek open. Alleen een bom in zijn bek legt hem stil, en alleen dan doet een klap hem pijn.
// Maten staan in rioolkaart.js, hoe hij eruitziet in krokodilvorm.js. Zijn midden is het midden van de romp, +z is vooruit. r.pitch: neus omhoog is positief.
import { V } from './fysica.js';
import { BAAN, FILM, KROKODIL as W, PIJPEN, PLATFORMS, RANDEN, WATER } from './rioolkaart.js';
import { KrokodilVorm } from './krokodilvorm.js';
import { WondRegels } from './krokowond.js';
import { WoestFilmRegels } from './woestfilm.js';
import { VLOED, WOEST, zinkRonde } from './woest.js';
import { ARM, BEK, BOTS, DIEP, DRIJF, K, LIJF, M, NEK, OP, SNUIT, baan, breed, draaiQ } from './krokomaat.js';
import { draai, glad, kort } from './robotgang.js';
import { leeft } from './leven.js';
import { hoogOp, opStuk } from './vlot.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
// hoe hoog de vloer is waar hij hapt: het platform eronder, of de kade
const vloer = (x, z) => { const P = PLATFORMS.find(P => opStuk(P, x, z, .5)); return Math.hypot(x - K.x, z - K.z) > RANDEN[0].r0 ? 0 : P ? Math.max(WATER.y, hoogOp(P, x, z)) : .1; }, TAU = 2 * Math.PI;
const opKade = (x, z, m = 0) => RANDEN.some(k => { const s = Math.sin(k.h), c = Math.cos(k.h), a = x - K.x, b = z - K.z; return a * s + b * c > k.r0 - m && Math.abs(a * c - b * s) < k.b / 2 + m; });
// het stuk afval op een plek, en een punt dat daar een stap mee drijft
const stuk = (x, z) => PLATFORMS.find(P => opStuk(P, x, z, .5)) || null, mee = (P, q, dt) => { if (P?.v) { q.x += P.v.x * dt; q.z += P.v.z * dt; } };
// hoe hard het afval deint van wat hij doet (vlot.js)
const DEIN = { grijp: .8, smak: 1.2, hap: .7, duik: .9, plof: 1.4, boven: 1.6, sprong: .7, hijs: .5 }, VRIJ_ = { suf: 1, gewond: 1, schuif: 1, genade: 1, dood: 1, slik: 1, film: 1, weg: 1, rust: 1, grijp: 1 } /* dan doet je stunbom hem niets */, SPRONG = { T: 1.25, hoog: 3.1, om: [6, 6, 5] }; // de sprong uit het water: hoe lang, hoe hoog, en om de hoeveel tellen per ronde
const NAT = { jaag: 1, grijp: 1, mis: 1, onder: 1 }, VAST = { gewond: 1, schuif: 1, genade: 1, onder: 1, richt: 1, hap: 1, blijf: 1, zak: 1, open: 1, slik: 1, suf: 1, duik: 1, zwem: 1, dicht: 1, film: 1, jaag: 1, grijp: 1, mis: 1, golf: 1 }, JAAGT = { onder: 1, zwem: 1, richt: 1, blijf: 1, zak: 1, open: 1, duik: 1 } /* hieruit gaat hij achter een zwemmer aan */;

export const Krokodil = {
  ...KrokodilVorm, ...WondRegels, ...WoestFilmRegels,
  W, dreun: W.dreun, soort: 'zwaar', maat: [1.7 * M, .9 * M, 3.8 * M], half: 2.4 * M, hy: .45 * M, plek: 0, actief: 'zwem', zweeft: true, blijft: VAST, baas: true, groepen: ((0x0010 << 16) | 0xfff7) >>> 0,
  botsvorm: R => BOTS.map(b => R.ColliderDesc.cuboid(...b.m.map(x => x * M)).setTranslation(...b.p.map((x, i) => x * M + (b.kop ? [NEK.x, NEK.y, NEK.z][i] : 0)))),
  begin(o) { Object.assign(o.robot, { vers0: true, hk: 0, sk: 0, pitch: 0, bek: 0, oog: 0, ronde: 0, tandN: 0, kwaad: 0, vs: 0, plan: 'baan', beurten: 0, rOff: 0, yOff: 0, propt: 0, duizel: 0, happen: 0, wachtT: 0, opT: 0, A: null, B: null, doel: null, geraaktIk: false, suf0: 0, ligt: false, klaar: false, gestoken: true, kant: 1, spr: null, sprW: 0, rond: 0, rol: 0, boog: 0, brul: 0, kijkt: 0, kopY: 0, naJaag: false, botsAan: true, nek: 0, hijg: 0, genade: 0, kopV: null, spartel: 0, weg: 0, uit: 0, lig: null, wond: '', razend: 0, zwT: 0, hkO: 0, lam: 0, boos: false, golfN: 0, rood: W.woest ? 1 : 0 }); if (W.woest) zinkRonde(0); },
  // waar het zwaard hem raakt, en waar je na de laatste klap op landt
  raakpunt(o, p) { const q = V.rot(V.inv(o.rb.rotation()), V.sub(p, o.rb.translation())); const z = klem(q.z, ...LIJF.z), b = breed(z, o.robot.st === 'suf'); return { x: klem(q.x, -b, b), y: klem(q.y, ...LIJF.y), z }; },
  rug: { x: 0, y: .42 * M, z: 1.0 * M },
  bekPunt(o) { return V.add(o.rb.translation(), V.rot(o.rb.rotation(), BEK)); },
  snuit(o) { return V.add(o.rb.translation(), V.rot(o.rb.rotation(), { x: 0, y: .1 * M, z: SNUIT })); },
  // alleen als hij verdoofd ligt doet een klap hem pijn, en per keer niet meer dan een ronde
  dicht(o) { return o.robot.st !== 'suf'; },
  maxSchade(o) { const over = o.robot.suf0 - W.per; return Math.max(0, o.leven.nu - (over <= 1 ? W.genade : over)); }, /* in de laatste ronde blijft er een beetje over: dan mag de genadeklap */
  hoeveelste(o) { return klem(Math.floor((W.leven - o.leven.nu + 1) / W.per), 0, W.rondes - 1); },

  // heb jij een bom vast, en is er een onderweg naar zijn bek?
  heeftBom(R) { return !!R.w.riool?.bommen?.lijst.some(b => b.st === 'vast'); }, onderweg(o, R) { return !!R.w.riool?.bommen?.lijst.some(b => b.st === 'heen' && b.k === o || b.st === 'vast' && !!R.w.held?.haak?.werp); }, /* je arm die al zwaait telt ook */
  // happen, of zijn bek open? Met een bom in je hand gaat hij na hooguit een hap weer open
  plan(o, R) { const r = o.robot; if (W.woest) return r.happen >= W.happen[r.ronde] ? 'baan' : 'bijt'; return r.happen >= Math.min(W.happen[r.ronde], this.heeftBom(R) ? 1 : 9) ? 'open' : 'bijt'; },

  // rustig of snel naar een plek, met neus en kop een kant op
  naarPlek(o, d, dt, max = 30) { const r = o.robot, q = o.rb.translation(), e = V.sub(d, q), l = V.len(e), s = Math.min(max, l / dt); o.rb.setLinvel(l > 1e-4 ? V.mul(e, s / l) : { x: 0, y: 0, z: 0 }, true); o.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); o.rb.setRotation(draaiQ(r.yaw, r.pitch), true); return l; },
  neus(r, wil, k, dt) { r.pitch += (wil - r.pitch) * (1 - Math.exp(-k * dt)); },
  aan(R, C, held) { const f = R.w.riool?.fase; return C.binnen && !held.flauw && (f === undefined || f === null || f === 'baas'); },

  stap(o, dt, R, held) {
    const r = o.robot, C = r.C, p = held.pos(), t = r.t, q = o.rb.translation();
    if (r.vers0) { r.vers0 = false; r.hk = 0; r.yaw = Math.PI; r.ronde = this.hoeveelste(o); o.rb.setTranslation(baan(0, DIEP), true); o.rb.setRotation(draaiQ(r.yaw, 0), true); o.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); o.nieuw = true; R.naar(o, 'rust'); return; }
    const hh = Math.atan2(p.x - K.x, p.z - K.z), hr = Math.hypot(p.x - K.x, p.z - K.z), dh = kort(hh - r.hk), naar = Math.atan2(p.x - q.x, p.z - q.z), aan = this.aan(R, C, held), n = r.ronde, zeg = (deel, pos = this.snuit(o)) => { if (DEIN[deel]) R.w.riool?.vlotten?.stoot?.(pos, DEIN[deel]); return R.zeg(o, deel, { pos: { ...pos } }); }; r.kijkt = klem(kort(naar - r.yaw), -.55, .55); /* zijn kop volgt je */ r.brul = Math.max(0, (r.brul || 0) - dt * 2.5); r.beetT = Math.max(0, (r.beetT || 0) - dt);
    const F = R.w.riool?.film; if (F?.soort === 'genade') return this.genadeStap(o, F, dt, R, zeg); if (F?.soort === 'woesteind') return this.woestEindStap(o, F, dt, R, zeg); if (F?.soort === 'woestin') return this.woestStap(o, F.t, dt, R, zeg); if (F?.soort === 'leiding') { this.naarPlek(o, q, dt, 4); return; } if (F?.soort) return; /* een ander filmpje (de stunbom, de sprong): daar speelt hij niet in mee */ if (F) return this.filmStap(o, F.t, dt, R, zeg); if (r.st === 'film') { r.kwaad = r.propt = r.duizel = r.lokt = 0; r.tandN = W.woest ? 0 : Math.max(1, r.tandN); r.rOff = 0; r.yOff = q.y - DRIJF; r.oog = r.bek = 0; r.rol = r.boog = r.nek = 0; r.hk = Math.PI; r.sk = 0; r.naT = 1.6; r.happen = 0; r.sprW = 0; R.naar(o, 'zwem'); return; } r.kwaad = { richt: 1, hap: 1, blijf: 1, jaag: 1, grijp: 1, mis: 1 }[r.st] ? 1 : 0; r.razend += klem(((W.woest || n === W.rondes - 1) && r.st !== 'gewond' && r.st !== 'suf' && !r.lam ? 1 : 0) - r.razend, -2 * dt, 2.5 * dt); /* de laatste ronde: rood licht, spetters (krokodilvorm.js, rioolkroko.js) */
    this.kopBots(o, dt); this.bots(o, !this.klimt(o) && !NAT[r.st] && !(r.st === 'duik' && r.naJaag)); if (held.zwem?.w.soort === 'baas' && held.zwem.t > (r.beetT > 0 ? 2.4 : .9) && aan && JAAGT[r.st] && !r.lam && !(r.st === 'duik' && t < .8 && r.naJaag) && !(r.st === 'open' && this.onderweg(o, R))) { this.jaagBegin(o, R, zeg); return; }
    if (r.st === 'jaag') return this.jaagStap(o, dt, R, held, zeg); if (r.st === 'grijp') return this.grijpStap(o, dt, R, held, zeg);
    if (r.st === 'mis') { /* je klom er net op tijd uit: hij hapt nog een keer naar de rand */ const u = glad(0, .22, t); r.oog = 1; r.bek = t < .18 ? .9 : Math.max(0, .9 - (t - .18) * 14); this.neus(r, .42 * (1 - glad(.4, .8, t)), 14, dt); this.naarPlek(o, { x: r.A.x + Math.sin(r.yaw) * 1.1 * u, y: r.A.y + (DRIJF + OP - r.A.y) * u, z: r.A.z + Math.cos(r.yaw) * 1.1 * u }, dt, 30); if (!r.gehapt && t > .20) { r.gehapt = true; zeg('smak'); } if (t > .85) { r.A = { ...q }; r.hk = Math.atan2(q.x - K.x, q.z - K.z); R.naar(o, 'duik'); zeg('duik', q); } return; }
    if (r.st === 'rust') { r.oog = 0; r.bek = 0; this.neus(r, 0, 4, dt); this.naarPlek(o, baan(r.hk, DIEP), dt, 1); if (aan && r.wakker >= 1) { r.naT = 1.6; r.happen = 0; R.naar(o, 'zwem'); } return; }
    if (r.st === 'golf') return this.golfStap(o, dt, R, held, zeg); if (r.st === 'zwem') return this.zwem(o, dt, R, held, { p, hh, hr, dh, naar, aan, zeg }); if (r.st === 'onder') return this.onder(o, dt, R, held, { p, hh, hr, naar, aan, zeg });
    const RICHT = W.richt[n]; if (r.st === 'richt') { // de aanval: hij komt laag boven met zijn bek dicht en rode ogen, trekt zijn kop naar achteren, en er loopt een streep door het water naar je toe. Nu wegspringen
      draai(o, naar, t < .4 ? 7 : 5, dt); r.bek = 0; r.oog = glad(.05, .35, t); const u = glad(.35, RICHT, t); this.neus(r, t < .3 ? .22 : -.07 - .05 * u, 9, dt); this.naarPlek(o, { x: r.A.x - Math.sin(r.yaw) * 1.0 * u, y: r.A.y + (DRIJF + .62 - r.A.y) * glad(0, .42, t), z: r.A.z - Math.cos(r.yaw) * 1.0 * u }, dt, 9);
      if (t < RICHT * .88) { r.mee = held.grond?.vlot || stuk(p.x, p.z); r.doel = { x: p.x, z: p.z }; mee(r.mee, r.doel, RICHT - t + W.hap); /* waar het stuk straks is */ } if (t < RICHT) return; const e = { x: r.doel.x - q.x, z: r.doel.z - q.z }, l = Math.hypot(e.x, e.z) || 1, ver = Math.min(l, 9.2 + SNUIT - 3.6), d = { x: e.x / l, z: e.z / l }, y = vloer(r.doel.x, r.doel.z); r.yaw = Math.atan2(d.x, d.z); r.A = { ...q }; r.d = d; r.B = { x: q.x + d.x * (ver - SNUIT + .1), y: DRIJF + OP, z: q.z + d.z * (ver - SNUIT + .1) }; r.pB = Math.asin(klem((y + .38 * M - r.B.y) / ARM, -.1, .6)); r.geraaktIk = false; R.naar(o, 'hap'); zeg('hap'); return;
    }
    if (r.st === 'hap') { // zijn kop schiet het platform op
      const u = Math.min(1, t / W.hap), k = 1 - (1 - u) ** 2; if (u >= 1) mee(r.mee, r.B, dt); r.oog = 1; r.pitch += (r.pB + .22 * (1 - u) - r.pitch) * (1 - Math.exp(-26 * dt)); r.bek = u < .75 ? 1 : 1 - (u - .75) * 4; this.naarPlek(o, V.add(r.A, V.sub(r.B, r.A), k), dt, 60); this.bijt(o, held); if (u >= 1) { r.bek = 0; R.naar(o, 'blijf'); zeg('smak'); } return;
    }
    if (r.st === 'blijf') { r.oog = Math.max(0, r.oog - 3 * dt); if (t < .08) this.bijt(o, held); mee(r.mee, r.B, dt); this.neus(r, r.pB, 14, dt); this.naarPlek(o, r.B, dt, 6); if (t > W.blijf) { r.happen++; r.A = { ...q }; r.sk = 0; if (r.C.beurt === o) r.C.beurt = null; R.naar(o, 'zak'); } return; }
    if (r.st === 'zak') { /* achteruit van de hoop af, het water in, en meteen weer op weg */ const u = glad(0, W.terug, t); r.oog = 0; this.neus(r, .12 * (1 - u), 5, dt); this.naarPlek(o, { x: r.A.x - r.d.x * 3 * u, y: r.A.y + (DIEP - r.A.y) * u ** 1.4, z: r.A.z - r.d.z * 3 * u }, dt, 14); if (t > W.terug) { r.vs = 0; const wat = this.plan(o, R); if (W.woest && wat === 'baan') r.naT = W.rust[n] + .8; this.duikNaar(o, R, wat); } return; }
    if (r.st === 'open') { // zijn bek staat open en gloeit: nu een bom erin
      const lam = r.lam > 0, T0 = lam ? WOEST.lam : .55, eind = T0 + W.open[n], komt = this.onderweg(o, R); if (komt) r.t = Math.min(r.t, eind - .01); /* hij blijft open tot jouw bom er is */ r.sk = 0; r.rOff *= Math.exp(-(lam ? 3.5 : 1.2) * dt); let scheef = 0; if (lam) { /* verlamd door je stunbom: hij drijft en schokt */ r.lam = Math.max(.01, eind - t); scheef = .05 * Math.sin(t * 41) * Math.max(0, Math.sin(t * 5.3)); r.rol = .10 * Math.sin(t * 2.1) + .04 * Math.sin(t * 53) * Math.max(0, Math.sin(t * 4.1)); } else if (r.razend > .5) { /* hij ligt niet stil: heen en weer, het meest van je vandaan */ const z = W.zwaai, k = glad(T0, T0 + .7, t), a = 2 * Math.PI / z.T, s = Math.sign(kort(r.hkO - hh)) || 1; r.zwT += dt * k; r.hk = r.hkO + s * k * (z.weg * glad(0, 1.2, r.zwT) + z.ver * Math.sin(a * r.zwT)) / BAAN; r.sk = s * k * z.ver * a * Math.cos(a * r.zwT); scheef = .30 * k * s * Math.cos(a * r.zwT); } draai(o, naar + scheef, lam ? 2.4 : 3.6, dt); this.neus(r, .50 + .04 * Math.sin(t * 5), 6, dt); /* kop hoog */ this.naarPlek(o, baan(r.hk, r.y0 + (DRIJF + OP + .30 - r.y0) * (lam ? glad(.18, T0 + .2, t) : glad(0, T0, t)) + .05 * Math.sin(t * 3), BAAN + r.rOff), dt, 9);
      r.bek += klem((t < eind || komt ? glad(.15, T0, t) : 1 - glad(eind, eind + .25, t)) - r.bek, -6 * dt, 6 * dt); r.brul = glad(T0 - .15, T0 + .1, t) * (1 - glad(T0 + .75, T0 + 1.05, t)); r.oog = .5 * r.bek; if (!r.gezegd && t > T0 * .7) { r.gezegd = true; zeg('open', this.bekPunt(o)); } r.brul = Math.max(r.brul, glad(.2, .5, t) * (1 - glad(1.1, 1.5, t))); /* hij begint met een brul */ if (lam) r.brul = .25 * Math.max(0, Math.sin(t * 9)); if (lam && !komt && (t > eind + .15 || !aan)) { /* te laat: hij komt bij en duikt weg, en de grote bom zinkt */ R.w.riool?.bommen?.zinkWeg?.(held); Object.assign(r, { lam: 0, rol: 0, bek: 0, gezegd: false, happen: 0, A: { ...q }, naJaag: false }); zeg('bij'); R.naar(o, 'duik'); zeg('duik', q); return; } if (!komt && (t > eind + .3 || !aan)) { r.bek = 0; r.happen = Math.max(0, W.happen[n] - 1); /* gemist: na een hap mag je weer */ r.gezegd = false; r.naT = W.rust[n]; r.yOff = q.y - DRIJF; R.naar(o, 'zwem'); } return;
    }
    if (r.st === 'slik') { // de bom zit erin
      r.gezegd = false; r.bek = 1 - glad(0, .16, t); r.oog = .5 + .5 * Math.sin(t * 60); this.neus(r, .55, 9, dt); r.propt = 1; this.naarPlek(o, baan(r.hk, DRIJF + OP + .30 + .25 * glad(0, .3, t), BAAN + r.rOff), dt, 6); if (t > .35) this.wondBegin(o, R, held, zeg); return;
    }
    if (r.st === 'gewond') return this.wondStap(o, dt, R, held, zeg); if (r.st === 'suf') return this.sufStap(o, dt, R, held, zeg); if (r.st === 'schuif') return this.schuifStap(o, dt, R, held, zeg);
    if (r.st === 'duik') { const u = glad(0, .6, t); r.oog = 0; r.bek = 0; this.neus(r, t < .5 ? -.25 : 0, 5, dt); r.rol = r.kant * 2 * Math.PI * glad(.05, .95, t); /* hij rolt om zijn as weg */ const l = 3 * u; this.naarPlek(o, { x: r.A.x + Math.sin(r.yaw) * l, y: r.A.y + (DIEP - .2 - r.A.y) * u, z: r.A.z + Math.cos(r.yaw) * l }, dt, 14); if (t > 1.0) { r.rol = 0; if (!r.naJaag) r.happen = 0; r.naJaag = false; r.naT = W.rust[n] + .6; r.vs = 0; this.duikNaar(o, R, 'baan'); } return; }
    R.naar(o, 'zwem');
  },

  // het filmpje als je binnenkomt: een spoor onder water, recht omhoog, brullen. Dan spuugt een buis een bom uit, hij hapt hem uit de lucht, en die gaat af in zijn bek: er vliegt een tand uit. t = tijd in het filmpje (FILM in rioolkaart.js)
  filmStap(o, t, dt, R, zeg) {
    const r = o.robot, B = baan(Math.PI, 0), f = FILM; if (r.st !== 'film') { R.naar(o, 'film'); r.filmN = 0; r.belT = 0; r.yaw = Math.PI; r.pitch = 0; r.tandN = 0; o.rb.setTranslation({ x: K.x, y: DIEP, z: K.z + 4 }, true); o.nieuw = true; } r.yaw = Math.PI; r.kijkt = 0; r.kwaad = r.propt = r.duizel = 0;
    const eens = (n, T, deel, pos) => { if (r.filmN === n && t >= T) { r.filmN++; if (typeof deel === 'function') deel(); else zeg(deel, pos); } }, op = glad(f.op, f.op + .62, t), neer = glad(f.val, f.val + .55, t), W_ = R.w, puls = (a, b, c, d) => glad(a, b, t) * (1 - glad(c, d, t));
    if (t < f.op) { const u = t / f.op, z = K.z + 4 + (B.z - K.z - 4) * u * u * (3 - 2 * u); r.belT += dt; if (r.belT > .11) { r.belT = 0; zeg('bel', { x: K.x + Math.sin(t * 9) * .5, y: WATER.y, z: z - 2.5 }); } this.neus(r, .1, 4, dt); this.naarPlek(o, { x: K.x, y: DIEP, z }, dt, 40); r.bek = r.oog = 0; return; }
    const b = puls(f.brul - .12, f.brul + .18, f.stil - .30, f.stil), P = PIJPEN[f.pijp], hoek = kort(Math.atan2(P.x - B.x, P.z - B.z) - Math.PI), kz = puls(f.spuug - .45, f.spuug + .1, f.wakker - .3, f.wakker + .3), hap = puls(f.hap - .35, f.hap, f.hap + .10, f.knal), klap = puls(f.knal - .01, f.knal + .05, f.knal + .30, f.knal + .95); r.yaw = Math.PI + hoek * .62 * kz; r.duizel = puls(f.knal + .15, f.knal + .45, f.wakker - .35, f.wakker); r.propt = t >= f.hap && t < f.knal ? 1 : 0; r.lokt = b > .3 || t > f.spuug && t < f.knal + .3 ? 1 : 0; r.kwaad = glad(f.wakker - .05, f.wakker + .25, t);
    r.bek = Math.max(.25 * op * (1 - glad(f.stil, f.stil + .3, t)), b, puls(f.hap - .55, f.hap - .20, f.hap - .02, f.hap + .05), klap, .30 * r.duizel); r.oog = Math.max(op * (1 - glad(f.knal, f.knal + .1, t)), r.kwaad) * (1 - glad(f.val + .2, f.val + .5, t)); r.brul = b; r.kijkt = .45 * Math.sign(hoek) * kz * (1 - r.duizel) + .4 * Math.sin(t * 6) * r.duizel;
    /* zijn lijf staat rechtop, zijn kop buigt naar voren. Verdoofd zakt hij in en zwaait zijn kop */ r.nek = (.95 + .30 * r.kwaad - .30 * hap - .55 * klap + .28 * r.duizel + .05 * Math.sin(t * 7) * r.duizel) * op * (1 - glad(f.val - .2, f.val + .2, t)); r.pitch = 1.05 * op - .06 * b + .035 * Math.sin(t * 2.6) * op + .16 * klap - .16 * r.duizel - .10 * r.kwaad * (1 - neer) - 1.55 * neer;
    const y = DIEP + (4.4 + .3 * Math.sin(op * Math.PI)) * op + .5 * hap - .8 * r.duizel - .5 * r.kwaad - 5.1 * neer * neer, vz = .9 * op * (1 - neer), uit = .9 * hap - .7 * klap; this.naarPlek(o, { x: B.x + Math.sin(r.yaw) * uit, y: Math.max(DIEP - .6, y), z: B.z + vz + Math.cos(r.yaw) * uit }, dt, 40);
    // waar zijn bek nu is: voorbij zijn nek, met de knik in zijn nek erin. Daar gaat de bom heen
    const q = o.rb.translation(), N = V.add(q, V.rot(draaiQ(r.yaw, r.pitch), { x: 0, y: .04 * M, z: 1.72 * M })), hp = r.pitch - r.nek, hy = r.yaw + r.kijkt * .6, L = 1.6 * M, m = W_.riool.filmBek = { x: N.x + Math.sin(hy) * Math.cos(hp) * L, y: N.y + Math.sin(hp) * L, z: N.z + Math.cos(hy) * Math.cos(hp) * L };
    eens(0, f.op + .08, 'boven', { x: B.x, y: WATER.y, z: B.z - 1.5 }); eens(1, f.brul, 'brul'); eens(2, f.hap, 'snap', m); eens(3, f.knal, () => { r.tandN = 1; W_.ev.push({ t: 'bom', deel: 'raak', pos: { ...m }, film: true }); }); eens(4, f.wakker, 'grom'); eens(5, f.val + .34, 'plof', { x: B.x, y: WATER.y, z: B.z - 3 });
  },
  // lig je in het water, dan botst hij niet met je lijf: anders duwt hij je voor zich uit
  bots(o, aan) { const r = o.robot; if (r.botsAan === aan) return; r.botsAan = aan; for (let i = 0; i < o.rb.numColliders(); i++) o.rb.collider(i).setCollisionGroups(aan ? this.groepen : 0x00100000); },
  // de botsing van zijn kop draait mee met zijn kop, net als in het beeld (M.kop in krokodilvorm.js). Zijn voorpoten tellen alleen mee als hij op de hoop ligt
  // hij hijst zich op de hoop en jij staat nog in de weg: dan duwt opzij() je weg en botst hij zelf even niet. Anders komt zijn kop boven op je neer en ga je door de vloer
  klimt(o) { const r = o.robot; return r.st === 'gewond' && r.wond === 'hijs' || r.st === 'suf' && !!r.duwt; },
  kopBots(o, dt) {
    const r = o.robot, st = r.st, vast = { suf: 1, hap: 1, blijf: 1, genade: 1, dood: 1, gewond: 1, schuif: 1 }[st], yw = (r.kopK = (r.kopK || 0) + ((vast ? 0 : (r.kijkt || 0) * .75) - (r.kopK || 0)) * (1 - Math.exp(-5 * dt))) + (st === 'genade' ? 0 : r.kopY || 0), nk = st === 'genade' ? 0 : -(r.nek || 0), komt = this.klimt(o), poot = st === 'suf' && !komt;
    if (Math.abs(yw - (r.kopB?.[0] ?? 0)) + Math.abs(nk - (r.kopB?.[1] ?? 0)) > .004) { r.kopB = [yw, nk]; const q = draaiQ(yw, nk); BOTS.forEach((b, i) => { if (!b.kop) return; const c = o.rb.collider(i); c.setTranslationWrtParent(V.add(NEK, V.rot(q, { x: b.p[0] * M, y: b.p[1] * M, z: b.p[2] * M }))); c.setRotationWrtParent(q); }); }
    if (poot !== r.pootAan) { r.pootAan = poot; BOTS.forEach((b, i) => { if (b.poot) o.rb.collider(i).setEnabled(poot); }); } if (komt !== r.kopUit) { r.kopUit = komt; BOTS.forEach((b, i) => { if (b.kop) o.rb.collider(i).setEnabled(!komt); }); }
  },
  // ---------------- onder water ----------------
  // hij stuurt naar een plek en zwemt er echt heen: hoe verder, hoe langer. Nooit ineens ergens anders. Geeft terug hoe ver het nog is
  onderStap(o, d, v, dt, zeg, y = DIEP) {
    const r = o.robot, q = o.rb.translation(), x = d.x - q.x, z = d.z - q.z, l = Math.hypot(x, z), wil = Math.atan2(x, z), e = kort(wil - r.yaw); draai(o, wil, W.bocht, dt); const s = Math.min(v, l * 2.4 + .8) * Math.max(.15, Math.cos(klem(e, -1.5, 1.5))); r.vs += klem(s - r.vs, -24 * dt, 15 * dt);
    let nx = q.x + Math.sin(r.yaw) * r.vs * dt, nz = q.z + Math.cos(r.yaw) * r.vs * dt; { const a = nx - K.x, b = nz - K.z, h = Math.hypot(a, b), max = opKade(nx, nz, 1.2) ? RANDEN[0].r0 - 1.2 : K.r - 2.2; if (h > max) { nx = K.x + a / h * max; nz = K.z + b / h * max; } } const dy = klem((y - q.y) * 4, -6, 6); this.neus(r, klem(dy * .06, -.32, .25), 6, dt); this.naarPlek(o, { x: nx, y: q.y + dy * dt, z: nz }, dt, 24);
    r.oog = r.bek = 0; if ((r.belT = (r.belT || 0) + dt * (.35 + r.vs / 9)) > .15) { r.belT = 0; const k = Math.sin(r.t * 31) * .6; zeg('bel', { x: q.x + Math.sin(r.yaw) * 3.4 + Math.cos(r.yaw) * k, y: WATER.y, z: q.z + Math.cos(r.yaw) * 3.4 - Math.sin(r.yaw) * k }); } return l;
  },
  // plan: 'bijt' = naast je bovenkomen en happen, 'open' = een stukje verder weg zijn bek openzetten, 'baan' = terug naar zijn rondje
  duikNaar(o, R, plan, zeg) { const r = o.robot; r.plan = plan; r.hoekB = undefined; r.hoekT = 0; r.boog = 0; r.spr = null; r.rond = 0; if (plan === 'bijt') r.beurten++; R.naar(o, 'onder'); zeg?.('duik', o.rb.translation()); },
  // hoe ver zijn neus van je af bovenkomt: altijd net naast de hoop, zodat je zijn kop ziet
  totRand(p, P, a) { let l = 0; if (P) while (l < 6 && opStuk(P, p.x + Math.sin(a) * l, p.z + Math.cos(a) * l)) l += .25; return klem(l + .7, W.bijtVer, 5.2); },
  // van welke kant? Zijn hele lijf moet er passen: niet door een andere hoop, de kade of de muur. Liefst kort zwemmen, en niet twee keer van dezelfde kant
  kiesKant(o, p, P) {
    const r = o.robot, q = o.rb.translation(), a0 = Math.atan2(q.x - p.x, q.z - p.z), gok = i => { const x = Math.sin(i * 12.9898 + r.beurten * 78.233) * 43758.5453; return x - Math.floor(x); }; let best = a0, m = 1e9;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, s = Math.sin(a), c = Math.cos(a); let k = Math.abs(kort(a - a0)) * .5 + gok(i) * 1.6 + Math.max(0, this.totRand(p, P, a) - 4.6) * 3; if (r.hoekB !== undefined) k += Math.abs(kort(a - r.hoekB)) * 1.5; if (r.vorige !== undefined && Math.abs(kort(a - r.vorige)) < .9) k += 1.3; for (let l = 3.6; l < 13; l += 1.2) { const x = p.x + s * l, z = p.z + c * l, dicht = l < 9.5; if (Math.hypot(x - K.x, z - K.z) > K.r - (dicht ? 1.6 : .4)) k += dicht ? 5 : 1; if (opKade(x, z, .8)) k += dicht ? 5 : 1; for (const A of PLATFORMS) if (A !== P && !A.onder && Math.abs(A.x - x) < 5 && opStuk(A, x, z, 1.0)) k += dicht ? 2.2 : .7; } if (k < m) { m = k; best = a; } } return best;
  },
  onder(o, dt, R, held, { p, hh, hr, naar, aan, zeg }) {
    const r = o.robot, t = r.t, q = o.rb.translation(), n = r.ronde, hq = Math.atan2(q.x - K.x, q.z - K.z), v = W.onder[n]; if (!aan) r.plan = 'baan'; else if (!W.woest && r.plan === 'bijt' && hr > 24.8 && opKade(p.x, p.z)) r.plan = 'open';
    if (r.plan === 'bijt') { const P = held.grond?.vlot || stuk(p.x, p.z); if ((r.hoekT -= dt) <= 0) { r.hoekB = this.kiesKant(o, p, P); r.hoekT = .5; } const ver = SNUIT + this.totRand(p, P, r.hoekB), d = { x: p.x + Math.sin(r.hoekB) * ver + (P?.v?.x || 0) * .4, z: p.z + Math.cos(r.hoekB) * ver + (P?.v?.z || 0) * .4 }, l = this.onderStap(o, d, v, dt, zeg); if (t > .7 && l < 1.4 && held.omverT <= 0 || t > 7 && l < 4) { r.vorige = r.hoekB; r.A = { ...o.rb.translation() }; r.C.beurt = o; /* dan weet zijn blok waar het vandaan komt */ R.naar(o, 'richt'); zeg('richt'); } return; }
    if (r.plan === 'open') { if (t < .1 || r.hoekO === undefined) { /* liefst waar je heen kijkt */ const k = R.voor(held), beter = s => { const b = baan(hh - s * .62); return Math.abs(kort(Math.atan2(b.x - p.x, b.z - p.z) - k)); }; r.kant = beter(1) < beter(-1) ? 1 : -1; r.hoekO = true; } const l = this.onderStap(o, baan(hh - r.kant * .62), v, dt, zeg); if (t > .7 && l < 1.8 || t > 6) { r.hoekO = undefined; r.hk = hq; r.rOff = Math.hypot(q.x - K.x, q.z - K.z) - BAAN; r.y0 = q.y; this.openBegin(o, R); } return; }
    const k = r.kant || 1, l = Math.hypot(q.x - K.x, q.z - K.z) - BAAN; this.onderStap(o, baan(hq + k * klem(.55 - Math.abs(l) * .03, .25, .55), DIEP, BAAN + 1.6 - .7 * klem(l, -2, 2)), v * .8, dt, zeg); /* iets naar buiten mikken: anders snijdt hij de bocht af */ if (t > .8 && Math.abs(l) < 1.8 || t > 3 && Math.abs(l) < 4) { r.hk = hq; r.sk = k * r.vs; r.rOff = l; r.yOff = q.y - DRIJF; R.naar(o, 'zwem'); }
  },
  // iemand in het water: hij duikt en zwemt onder water naar een plek een eind van je af. Pas daar komt hij boven
  jaagBegin(o, R, zeg) { const r = o.robot, q = o.rb.translation(); if (r.C.beurt === o) r.C.beurt = null; Object.assign(r, { A: { ...q }, boven: false, weg: undefined, bovT: 0, vs: Math.min(6, Math.hypot(o.rb.linvel().x, o.rb.linvel().z)), spr: null, rond: 0, boog: 0, rol: 0, bek: 0, gezegd: false, propt: 0, naJaag: true, laagY: 0, kopY: 0 }); R.naar(o, 'jaag'); zeg('duik', q); },
  jaagStap(o, dt, R, held, zeg) {
    const r = o.robot, t = r.t, q = o.rb.translation(), p = held.pos(), v = W.jaag[r.ronde], weg = () => { r.A = { ...o.rb.translation() }; r.bek = r.oog = 0; R.naar(o, 'duik'); zeg('duik', q); }; if (held.flauw || !r.C.binnen) return weg();
    if (!r.boven) { r.kwaad = 0; const af = Math.hypot(q.x - p.x, q.z - p.z), naar = Math.atan2(p.x - q.x, p.z - q.z); r.weg ??= af < 12; /* te dichtbij: eerst een stuk van je af, stroomopwaarts */
      if (r.weg) { const h = Math.atan2(p.x - K.x, p.z - K.z), l = klem(Math.hypot(p.x - K.x, p.z - K.z), 9.5, 21), b = baan(h - klem(W.jaagVer / l, .5, 1.3), DIEP, l); if (this.onderStap(o, b, W.jaagOnder, dt, zeg) < 2.2 || t > 3 && af > 10) r.weg = false; } else { this.onderStap(o, p, af > 18 ? W.jaagOnder : af > 14 ? 5 : 1.2, dt, zeg); if (t > .6 && af < 14.5 && Math.abs(kort(naar - r.yaw)) < .55) { r.boven = true; r.bovT = t; } } if (!held.zwem && !held.gepakt && t > .6) { r.bek = r.oog = 0; r.happen = Math.max(r.happen, 1); this.duikNaar(o, R, 'bijt'); } return; }
    const dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz) || 1, naar = Math.atan2(dx, dz), S = this.snuit(o), af = Math.hypot(S.x - p.x, S.z - p.z), op = glad(0, .55, t - r.bovT); draai(o, naar, 2.6, dt); r.kijkt = klem(kort(naar - r.yaw), -.5, .5);
    // onder het afval door: daar zwemt hij even dieper
    let laag = 0; for (const P of PLATFORMS) if (!P.onder) for (const z of [0, 2.6, -2.2]) { const e = Math.hypot(q.x + Math.sin(r.yaw) * z - P.x, q.z + Math.cos(r.yaw) * z - P.z) - P.s - 1.1; if (e < .6) laag = Math.max(laag, 1 - klem(e / .6, 0, 1)); } r.laagY += (laag - r.laagY) * (1 - Math.exp(-7 * dt));
    r.oog = .9; const dicht = glad(5, 1.6, af); r.bek += (.12 + .75 * dicht - r.bek) * (1 - Math.exp(-10 * dt)); this.neus(r, .10 * dicht, 5, dt); const w = Math.min(v * op, Math.max(0, l - SNUIT * .92) / dt), y = DIEP + (DRIJF + .12 + .25 * dicht - DIEP) * op - 1.75 * r.laagY; this.naarPlek(o, { x: q.x + Math.sin(r.yaw) * w * dt, y: q.y + (y - q.y) * (1 - Math.exp(-6 * dt)), z: q.z + Math.cos(r.yaw) * w * dt }, dt, 20);
    if (!held.zwem) { if (held.gepakt) return; if (af < 5.5) { r.A = { ...o.rb.translation() }; r.gehapt = false; r.happen++; R.naar(o, 'mis'); } else weg(); return; }
    if (af < W.jaagRaak) { held.zwemUit(); const dood = (held.vrijT = 0, held.kost(W.schadeWater, 'kroko', { x: p.x, y: p.y, z: p.z }, { x: Math.sin(r.yaw), y: 0, z: Math.cos(r.yaw) })); if (dood) return weg(); held.gepakt = { o, t: 0, pos: { ...p } }; r.A = { ...o.rb.translation() }; r.yaw0 = r.yaw; r.happen = 9; /* hierna gaat eerst zijn bek open: tijd om terug te vechten */ R.naar(o, 'grijp'); zeg('grijp'); }
  },
  // waar je in zijn bek hangt. Zijn kop draait om zijn nek, en die draaiing zit ook in het beeld (r.kopY)
  bekVast(o) { const r = o.robot, a = r.kopY || 0; return V.add(o.rb.translation(), V.rot(o.rb.rotation(), { x: Math.sin(a) * 1.55 * M, y: .10 * M, z: 1.72 * M + Math.cos(a) * 1.55 * M })); },
  // je zit vast: omhoog, drie keer heen en weer, en dan de lucht in naar het dichtstbijzijnde stuk afval
  grijpStap(o, dt, R, held, zeg) {
    const r = o.robot, t = r.t, q = o.rb.translation(), T = W.schud, env = glad(.08, .25, t) * (1 - glad(T - .18, T, t)), g = held.gepakt; r.oog = 1; r.kopY = .55 * Math.sin(t * 2 * Math.PI * 3 / T) * env; r.yaw = r.yaw0 + .16 * Math.sin(t * 2 * Math.PI * 3 / T - .9) * env; r.bek = t < T ? .34 : .34 + .66 * glad(T, T + .10, t); r.pitch += (.34 + .5 * glad(T - .22, T + .06, t) - .3 * glad(T - .5, T - .25, t) * (1 - glad(T - .22, T, t)) - r.pitch) * (1 - Math.exp(-13 * dt));
    this.naarPlek(o, { x: r.A.x, y: r.A.y + (DRIJF + OP + .35 - r.A.y) * glad(0, .35, t), z: r.A.z }, dt, 14); if (g?.o === o) g.pos = this.bekVast(o);
    if (g?.o === o && t >= T) { const p = held.pos(); let P = null, m = 1e9; for (const a of PLATFORMS) { const d = Math.hypot(a.x - p.x, a.z - p.z); if (d < m) { m = d; P = a; } } const vy = 15, e = P.y + 1 - p.y, F = (vy + Math.sqrt(Math.max(1, vy * vy - 40 * e))) / 20, x = P.x + (P.v?.x || 0) * F - p.x, z = P.z + (P.v?.z || 0) * F - p.z; held.gooiWeg({ x: x / F, y: vy, z: z / F }); zeg('gooi', p); }
    if (t > T + .45) { r.kopY = 0; r.A = { ...q }; r.hk = Math.atan2(q.x - K.x, q.z - K.z); R.naar(o, 'duik'); zeg('duik', q); }
  },
  // langs de baan naar je toe. Dichtbij en uitgerust: happen, of na een paar happen zijn bek open
  zwem(o, dt, R, held, { p, hh, hr, dh, naar, aan, zeg }) {
    const r = o.robot, C = r.C, n = r.ronde, q = o.rb.translation(), v = W.zwem[n], HIER = W.woest ? DIEP : DRIJF; /* de Enraged blijft onder water */ r.bek += (0 - r.bek) * (1 - Math.exp(-10 * dt)); r.oog = Math.max(0, r.oog - 2 * dt); this.neus(r, 0, 4, dt);
    r.sprW = (r.sprW || 0) + dt; if (Math.abs(dh) > .15 && Math.abs(dh) < 2.8) r.kant = Math.sign(dh);
    // na een paar happen haalt hij uit: hij zwemt een stuk van je weg, springt als een dolfijn uit het water en komt terug. Dat geeft je even tijd voor een bom
    if (aan && !W.woest && !(r.rond > 0) && this.plan(o, R) === 'bijt' && !this.heeftBom(R) && r.sprW > SPRONG.om[n] && r.naT > 0) { r.rond = 1.9; r.rondK = -Math.sign(dh || r.kant) || 1; r.sprongD = false; } if (!aan) r.rond = 0; const rond = r.rond > 0; if (rond) { r.rond -= Math.abs(r.sk) / BAAN * dt; if (r.rond <= 0) r.sprW = 0; }
    const e = aan ? kort(dh - r.kant * .75) : 1, wil = rond ? r.rondK * v * 1.15 : aan ? Math.sign(e) * Math.min(v, Math.abs(e) * BAAN * 2.2 + 1.5) : v * .45; r.sk += klem(wil - r.sk, -13 * dt, 13 * dt); r.hk = kort(r.hk + r.sk / BAAN * dt); const snel = Math.abs(r.sk); r.rOff *= Math.exp(-2.2 * dt); r.yOff *= Math.exp(-3.4 * dt); const plek = (y = HIER) => baan(r.hk, y + r.yOff, BAAN + r.rOff);
    draai(o, snel > 1.2 || !aan ? r.hk + Math.sign(r.sk) * Math.PI / 2 : naar, W.draai, dt);
    // de sprong zelf
    if (r.spr === undefined || r.spr === null) { r.spr = null; if (rond && !r.sprongD && r.rond < 1.45 && snel > v * .75) { r.spr = 0; r.sprongD = true; zeg('sprong'); } } else { r.spr += dt / SPRONG.T; if (r.spr >= 1) { r.spr = null; r.boog = 0; zeg('plof'); } }
    if (r.spr !== null) { const u = r.spr, c = Math.cos(u * Math.PI); this.neus(r, .80 * c, 14, dt); r.boog = c; r.bek = .35 * glad(.1, .4, u) * (1 - glad(.6, .9, u)); this.naarPlek(o, baan(r.hk, DRIJF - .5 * (1 - Math.sin(u * Math.PI)) + SPRONG.hoog * Math.sin(u * Math.PI)), dt, 26); return; }
    this.naarPlek(o, plek(HIER + .05 * Math.sin(R.tijd * 2.1)), dt, 16); if (W.woest && (r.belT = (r.belT || 0) + dt * (.35 + snel / 9)) > .15) { r.belT = 0; zeg('bel', { x: q.x + Math.sin(r.yaw) * 3.4, y: WATER.y, z: q.z + Math.cos(r.yaw) * 3.4 }); } if (W.woest && r.naT <= 0) r.happen = 0; if (!aan || rond) { r.wachtT = 0; return; }
    // staat er iemand op zijn rug, dan duikt hij weg
    r.opT = Math.hypot(p.x - q.x, p.z - q.z) < 2.6 * M && p.y < q.y + 2.4 && held.opGrond ? r.opT + dt : 0; if (r.opT > .9) { r.opT = 0; r.A = { ...q }; R.naar(o, 'duik'); zeg('duik', q); return; }
    // uitgerust: hij duikt en komt naar je toe om te happen, of om zijn bek open te zetten. Sta je achterop de kade, dan kan hij er niet bij en wacht hij langer
    if (r.naT > 0 || held.omverT > 0) return; const achterop = hr > 24.8 && opKade(p.x, p.z); r.wachtT = achterop ? r.wachtT + dt : 0; if (!achterop || W.woest) this.duikNaar(o, R, this.plan(o, R), zeg); else if (r.wachtT > 3) this.duikNaar(o, R, 'open', zeg);
  },
  // ---------------- je stunbom ----------------
  // hoe ver is een plek van zijn lijf, van boven gezien? 0 = eroverheen
  lijfAf(o, q) { const r = o.robot, a = o.rb.translation(), s = Math.sin(r.yaw), c = Math.cos(r.yaw), x = q.x - a.x, z = q.z - a.z, l = klem(x * s + z * c, -4.6 * M, SNUIT); return Math.max(0, Math.hypot(x - s * l, z - c * l) - .7 * M); },
  // kan je stunbom hem nu raken? Alleen als je hem opnieuw speelt
  stunbaar(o, R) { const r = o.robot, s = R.w.riool?.soort; return !!s && s !== 'verhaal' && !R.w.riool.film && leeft(o) && !VRIJ_[r.st] && !(r.lam > 0) && r.st !== 'golf'; },
  // raak. De Enraged komt omhoog en drijft verlamd met zijn bek open, de gewone gaat meteen gewond naar het midden
  stunRaak(o, R) {
    const r = o.robot, q = o.rb.translation(), held = R.w.held, zeg = (deel, pos = this.snuit(o)) => R.zeg(o, deel, { pos: { ...pos } }); if (!this.stunbaar(o, R)) return false; if (r.C.beurt === o) r.C.beurt = null; Object.assign(r, { rol: 0, boog: 0, spr: null, rond: 0, nek: 0, kopY: 0, propt: 0, naJaag: false, gezegd: false, boven: false, laagY: 0 });
    if (!W.woest) { zeg('stun'); r.hk = Math.atan2(q.x - K.x, q.z - K.z); this.wondBegin(o, R, held, zeg); return true; }
    Object.assign(r, { hk: Math.atan2(q.x - K.x, q.z - K.z), rOff: Math.hypot(q.x - K.x, q.z - K.z) - BAAN, y0: q.y, vs: 0, sk: 0 }); this.openBegin(o, R); r.lam = WOEST.lam + W.open[r.ronde]; r.lamT = r.lam; zeg('stun'); R.w.riool?.bommen?.eis?.(held); return true;
  },
  // ---------------- boos, bij elke 25% ----------------
  // hij zwemt onder water een stuk weg, springt hoog op en plonst neer: daar begint de vloedgolf (vloed.js). Zolang die rolt blijft hij diep
  golfBegin(o, R) { const r = o.robot; Object.assign(r, { golfF: 0, golfT: 0, golfP: null, vs: 0, bek: 0, oog: 0, rol: 0 }); R.naar(o, 'golf'); },
  golfStap(o, dt, R, held, zeg) {
    const r = o.robot, q = o.rb.translation(), p = held.pos(), S = VLOED.sprong, V_ = R.w.riool?.vloed; r.golfT += dt; const t = r.golfT, f = n => { r.golfF = n; r.golfT = 0; };
    if (!r.golfP) { /* waar? Op zijn baan, een eind bij je vandaan, liefst waar je heen kijkt */ const h = Math.atan2(p.x - K.x, p.z - K.z), k = R.voor(held); let m = 1e9; for (const a of [-1.9, -1.5, -1.1, 1.1, 1.5, 1.9]) { const b = baan(h + a, DIEP), s = Math.abs(kort(Math.atan2(b.x - p.x, b.z - p.z) - k)) + Math.max(0, 11 - Math.hypot(b.x - p.x, b.z - p.z)) * .4; if (s < m) { m = s; r.golfP = b; } } }
    if (!(r.golfF > 0)) { const l = this.onderStap(o, r.golfP, W.onder[r.ronde], dt, zeg); if (t > .5 && l < 2 || t > S.weg + 1.2) { r.A = { ...o.rb.translation() }; r.yaw0 = Math.atan2(p.x - q.x, p.z - q.z); f(1); zeg('grom'); } return; }
    if (r.golfF === 1) { /* hij komt boven en brult */ const u = glad(0, .35, t); draai(o, r.yaw0, 6, dt); r.oog = 1; r.bek = .95 * glad(.2, .4, t) * (1 - glad(S.brul - .15, S.brul, t)); r.brul = r.bek; this.neus(r, .55 * u, 9, dt); this.naarPlek(o, { x: r.A.x, y: r.A.y + (DRIJF + OP + .5 - r.A.y) * u, z: r.A.z }, dt, 20); if (!r.gebruld && t > .2) { r.gebruld = true; zeg('brul', this.bekPunt(o)); } if (t > S.brul) { r.gebruld = false; r.A = { ...o.rb.translation() }; r.bek = 0; f(2); zeg('sprong'); } return; }
    if (r.golfF === 2) { /* de sprong: hoog op, om, en met zijn hele lijf neer */ const u = klem(t / S.T, 0, 1), l = S.ver * u, y = r.A.y + 4 * S.hoog * u * (1 - u) + (DRIJF - r.A.y) * u; r.oog = 1; r.bek = .6 * glad(.1, .3, u) * (1 - glad(.6, .8, u)); r.boog = Math.cos(u * Math.PI); r.pitch = 1.15 * Math.cos(Math.min(1, u * 1.08) * Math.PI) * (1 - .35 * glad(.7, 1, u)); this.naarPlek(o, { x: r.A.x + Math.sin(r.yaw) * l, y, z: r.A.z + Math.cos(r.yaw) * l }, dt, 40); if (u >= 1) { zeg('vloedPlof', { x: q.x, y: WATER.y, z: q.z }); V_?.begin(q, r.golfN); r.A = { ...q }; f(3); } return; }
    /* en weg: diep onder water, tot de laatste golf voorbij is */ r.boog *= Math.exp(-5 * dt); r.oog = r.bek = 0; this.neus(r, 0, 4, dt); const hq = Math.atan2(q.x - K.x, q.z - K.z); this.onderStap(o, baan(hq + .5, DIEP, BAAN), 5, dt, zeg); if (t > VLOED.rust && !V_?.bezig || t > 14) { Object.assign(r, { golfF: 0, happen: 0, vs: 5, naT: .6, boog: 0 }); this.duikNaar(o, R, 'bijt'); }
  },
  openBegin(o, R) { const r = o.robot; r.wachtT = 0; r.zwT = 0; r.hkO = r.hk; r.gezegd = false; r.y0 ??= o.rb.translation().y; R.naar(o, 'open'); },
  // zijn kaken raken je
  bijt(o, held) {
    const r = o.robot; if (r.geraaktIk) return; const s = this.snuit(o), p = held.pos(), y = klem(s.y, p.y - .65, p.y + (held.laag ? -.05 : .6)); if (Math.hypot(s.x - p.x, s.y - y, s.z - p.z) > W.hapStraal - .35) return; const hoe = held.krijg('kroko', { o, pos: { x: p.x - r.d.x * .25, y: p.y, z: p.z - r.d.z * .25 }, van: { x: -r.d.x, z: -r.d.z }, richt: { ...r.d } }); if (hoe !== 'niets') { r.geraaktIk = true; r.beetT = 4; /* lag je door zijn hap in het water, dan krijg je iets meer tijd */ }
  },
  // een bom vliegt zijn bek in. Geeft terug of dat kon
  slik(o, R) { const r = o.robot; if (r.st !== 'open' || r.bek < .3 || !(o.leven?.nu > 0)) return false; R.naar(o, 'slik'); R.zeg(o, 'slik', { pos: this.bekPunt(o) }); return true; },
  geraakt(o, soort, d, R) { const r = o.robot; if (r.st !== 'suf') return; if (r.genade) return this.genadeKlap(o, soort, d, R); if (r.suf0 - W.per > 1) { if (o.leven.nu <= r.suf0 - W.per + .01) r.klaar = true; } else if (o.leven.nu <= W.genade + .01) { r.genade = R.tijd || 1e-3; R.zeg(o, 'genade', { pos: this.kopPunt(o, { x: 0, y: .3 * M, z: 1 * M }) }); } },
  ligt(o, R) { R.naar(o, 'zwem'); }, smak(o, d, R) { R.naar(o, 'zwem'); },
  // dood: hij schokt, zakt een stukje weg en valt dan uit elkaar
  valt(o) { const r = o.robot; r.A = { ...o.rb.translation() }; r.d ??= { x: Math.sin(r.yaw), z: Math.cos(r.yaw) }; r.bek = .6; r.los = undefined; },
  sterf(o, dt, R, held) { const r = o.robot, t = r.t, k = 1 - glad(1.2, 2, t); r.oog = t < 1.5 && Math.sin(t * 47) > .2 ? 1 : 0; r.bek = .35 + .3 * Math.abs(Math.sin(t * 9)) * k; r.pitch = (r.pB || 0) + .05 * Math.sin(t * 31) * k; this.naarPlek(o, { x: r.A.x, y: r.A.y - .25 * glad(.8, 2, t), z: r.A.z }, dt, 6); if (held.aanval?.o === o) { r.los = t; return; } if (t > Math.max(2, (r.los ?? -9) + .45)) { r.los = undefined; R.breek(o, { x: r.d.x, z: r.d.z }, 16); } }
};
