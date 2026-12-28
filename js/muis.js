// De muis: rent om je heen, duikt in elkaar, springt en bijt. Licht genoeg om met L2 op te pakken en weg te gooien.
import * as T from 'three';
import { CFG } from './fysica.js';
import { BLOK, MUIS as W, RING } from './robotwaarden.js';
import { MuisRing } from './muisring.js';
import { MuisZwerm, ZWERM } from './zwerm.js';
import { glad, gezien, kort, loop, overeind, draai, rem, zetV } from './robotgang.js';
import { STAAL, Poten, bol, deel, groep, gloei, huid, kegel, klem, knie, plaat, samen, strek, v3 } from './robotvorm.js';
const HY = .13;

export const Muis = {
  ...MuisRing, ...MuisZwerm,
  W, soort: 'klein', maat: [.22, .26, .40], half: .2, hy: HY, plek: 1.1, actief: 'loop', blijft: { stil: 1, spoel: 1, schud: 1, aanloop: 1 },
  botsvorm: R => [R.ColliderDesc.roundCuboid(.07, .09, .15, .04)],
  begin(o) { Object.assign(o.robot, { kant: o.robot.i % 2 ? 1 : -1, wis: 0, a: 0, rad: 6.5, stilD: 0, hopT: 0, vaart: 1 }); },

  stap(o, dt, R, held) {
    const r = o.robot, C = r.C, p = held.pos(), g = gezien(o, p), t = r.t, y0 = r.y0 || 0 /* de grond onder hem */, q = o.rb.translation(), v = o.rb.linvel(), ga = (doel, snel) => { let [x, z] = loop(o, dt, doel, snel, W); [x, z] = R.binnen(o, x, z); zetV(o, x, z); o.rb.setRotation(yaw(r.yaw), true); };
    if (r.st === 'spoel') { if (t > .15 && q.y < HY + .14 && v.y < 1.5 || t > 3) { R.naar(o, 'schud'); R.zeg(o, 'plets', { pos: { ...q } }); } return; } /* met het water mee naar beneden */
    if (C.later && q.y < -1.4) { o.leven.nu = 1; R.w.tref(o, 'worp', { x: 0, y: 0, z: 1 }, 1); return; } /* van de kade in het water */
    if (r.st === 'aanloop') { /* met zijn drieen naast elkaar door de buis op je af */ r.oog = .35; if (g.l < 3.4 || t > 5) { r.naT = .25 + r.i * .45; R.naar(o, 'loop'); return; } ga({ x: p.x + (g.l > 6 ? r.zij : 0), z: g.l > 6 ? q.z + Math.sign(p.z - q.z) * 4 : p.z }, W.snel * .72); return; }
    if (r.st === 'schud') { rem(o, 6, dt); if (!r.stuurt) { overeind(o, dt, 20); if (t > .20) R.stuur(o, true); } if (t > ZWERM.schud + r.i % 3 * .08) R.naar(o, 'loop'); return; } /* overeind, en het water van zich af */
    const ring = R.ring(held), ver = ring ? ring.r + RING.aanloop : W.ver; if (ring && this.mep(o, R, held, ring)) return;
    if (r.st === 'rust') { rem(o, 12, dt); r.oog = 0; if (r.wakker >= 1) { R.naar(o, 'loop'); r.naT = .25 + r.i * .3; r.a = Math.atan2(q.x - p.x, q.z - p.z); } return; }
    if (r.st === 'terug') { const h = R.thuis(o); ga(h, W.snel * .7); if (Math.hypot(h.x - q.x, h.z - q.z) < .3) { R.naar(o, 'rust'); } return; }
    if (r.st === 'loop') { // op een paar meter om hem heen, met korte bochten, tot hij aan de beurt is
      if (R.mag(o, held) && R.beurtVan(o, held)) { R.neem(o); R.naar(o, 'nader'); return; } if (C.zwerm) { this.zwermLoop(o, dt, R, held, ga, W); return; } r.wis -= dt; const plek = () => ({ x: p.x + Math.sin(r.a) * r.rad, z: p.z + Math.cos(r.a) * r.rad }), uit = d => Math.hypot(d.x - C.x, d.z - C.z) > C.r - 1.6; let d = plek();
      if (r.wis <= 0 || Math.hypot(d.x - q.x, d.z - q.z) < .8) { if (R.rnd() < .28) r.kant = -r.kant; const a0 = Math.atan2(q.x - p.x, q.z - p.z); r.rad = (C.rond ?? W.rond)[0] + R.rnd() * ((C.rond ?? W.rond)[1] - (C.rond ?? W.rond)[0]); r.a = a0 + r.kant * (.5 + R.rnd() * .7); if (uit(plek())) { r.kant = -r.kant; r.a = a0 + r.kant * (.5 + R.rnd() * .7); } r.wis = .45 + R.rnd() * .6; d = plek(); }
      if (g.l < (C.rond ?? W.rond)[0] - 1) { const a = Math.atan2(q.x - p.x, q.z - p.z) + r.kant * .35; d = { x: p.x + Math.sin(a) * (C.rond ?? W.rond)[0] * 1.15, z: p.z + Math.cos(a) * (C.rond ?? W.rond)[0] * 1.15 }; } if (uit(d)) { const x = d.x - C.x, z = d.z - C.z, l = Math.hypot(x, z), k = (C.r - 1.6) / l; d = { x: C.x + x * k, z: C.z + z * k }; } ga(d, W.snel * (.72 + .28 * Math.sin(r.i * 2 + r.wis * 5) ** 2)); return;
    }
    if (r.st === 'nader') { // recht op hem af, van welke kant hij ook komt
      if (ring && g.l < ring.r + .6) { R.geef(o, .4); r.naT = .4; R.naar(o, 'loop'); return; } if (g.l < ver && Math.abs(kort(g.yaw - r.yaw)) < .6) { R.naar(o, 'duik'); R.zeg(o, 'duik'); return; } if (t > 5) { R.geef(o, .3); r.naT = 1; R.naar(o, 'loop'); return; } const bij = ring ? ver - .3 : W.ver * .7; ga({ x: p.x + (q.x - p.x) / g.l * bij, z: p.z + (q.z - p.z) / g.l * bij }, W.snel); if (g.l < ver + 1.2) draai(o, g.yaw, W.draai, dt); return;
    }
    if (r.st === 'duik') { // in elkaar duiken: dit is het moment om te blokken of weg te gaan
      rem(o, 16, dt); draai(o, g.yaw, 7, dt); o.rb.setRotation(yaw(r.yaw), true); r.oog = glad(0, W.duik * .7, t); if (ring && g.l < ring.r + .6) { r.oog = 0; R.geef(o, .4); r.naT = .4; R.naar(o, 'loop'); return; } if (t < W.duik || ring && t < 3 && !this.raakMoment(o, R, held, ring, W.sprong)) return; /* bij een ring waagt hij het precies als het ding langskomt */ const x = Math.sin(r.yaw), z = Math.cos(r.yaw), s = klem((g.l + .7) / .40, W.sprong * .7, W.sprong); r.d = { x, z }; r.raak = r.hapT = false; zetV(o, x * s, z * s, Math.sqrt(2 * CFG.g * W.hoog)); R.naar(o, 'sprong'); R.zeg(o, 'sprong'); return;
    }
    if (r.st === 'sprong') {
      const [vx, vz] = R.binnen(o, v.x, v.z, .3); if (vx !== v.x || vz !== v.z) zetV(o, vx, vz); if (!r.raak) { const n = { x: q.x + r.d.x * .16, y: q.y + .03, z: q.z + r.d.z * .16 }, y = klem(n.y, p.y - .7, p.y + (held.laag ? -.05 : .66)); if (Math.hypot(n.x - p.x, n.y - y, n.z - p.z) < .46) { r.raak = true; this.beet(o, R, held); if (r.st !== 'sprong') return; } else if (!r.hapT && (n.x - p.x) * v.x + (n.z - p.z) * v.z > 0) { r.hapT = true; R.zeg(o, 'langs'); } /* hij vliegt voorbij en hapt in de lucht (ratgeluid.js) */ }
      if (t > .1 && q.y < y0 + HY + .03 && v.y < .5 || t > 1) { if (!r.raak && !r.hapT) R.zeg(o, 'langs'); R.naar(o, 'mis'); r.oog = 0; R.geef(o, W.pauze); } return;
    }
    if (r.st === 'mis') { rem(o, 4.2, dt); const [x, z] = R.binnen(o, o.rb.linvel().x, o.rb.linvel().z); zetV(o, x, z); if (t > W.mis * .45) draai(o, g.yaw, 6, dt); o.rb.setRotation(yaw(r.yaw), true); if (t > W.mis) { r.naT = .5; R.naar(o, 'loop'); } return; }
    if (r.st === 'stil') { // duizelig
      r.oog = 0; if (q.y < y0 + HY + .06) rem(o, r.stuurt ? 9 : 5, dt); if (!r.stuurt && t > r.stilD - .32) overeind(o, dt, 16); if (t > r.stilD) { if (!r.stuurt) R.stuur(o, true); r.naT = .6; R.naar(o, 'loop'); }
    }
  },
  // hij bijt. Wat er dan gebeurt hangt af van het blokken
  beet(o, R, held) {
    const r = o.robot, d = r.d, q = o.rb.translation(), hoe = held.krijg('beet', { o, pos: { x: q.x + d.x * .2, y: q.y + .04, z: q.z + d.z * .2 }, van: { x: -d.x, z: -d.z }, richt: d }); if (hoe === 'niets') return; r.oog = 0;
    if (hoe === 'mij') { R.zeg(o, 'bijt', { pos: { ...q } }); zetV(o, -d.x * 2.4, -d.z * 2.4, 2.4); R.geef(o, W.pauze); R.naar(o, 'mis'); return; } const B = BLOK.muis, s = B.ver / (.32 + 1 / 9); /* even door de lucht, dan uitglijden */ zetV(o, -d.x * s, -d.z * s, 3.2); r.stilD = hoe === 'tijd' ? B.optijd : B.duizelig; R.geef(o, W.pauze); R.naar(o, 'stil'); R.zeg(o, 'duizelig', { T: r.stilD });
  },
  gepakt(o, R) { o.robot.oog = .3; R?.zeg(o, 'touw'); },
  // de stunbom: omver, op zijn rug, en zolang blijft hij liggen
  verdoof(o, T, R, d) { const r = o.robot, v = o.rb.linvel(); R.stuur(o, false); r.stilD = T; o.rb.setLinvel({ x: v.x * .3 + d.x * 1.2, y: 3.2, z: v.z * .3 + d.z * 1.2 }, true); o.rb.setAngvel({ x: Math.sin(r.yaw) * 9, y: r.i % 2 ? 1 : -1, z: Math.cos(r.yaw) * 9 }, true); R.naar(o, 'stil'); },
  // losgelaten zonder kracht, of een worp die nergens hard op uitkwam: even duizelig
  ligt(o, R) { const r = o.robot; r.stilD = W.duizelig; R.naar(o, 'stil'); R.zeg(o, 'duizelig', { T: r.stilD }); },
  // na een worp raakt hij iets: kapot
  smak(o, d, R) { if (!R.w.tref(o, 'worp', d, 1.2)) this.ligt(o, R); },

  // ---------------- hoe hij eruitziet ----------------
  stukken() { const S = STAAL; return [[plaat(.17, .06, .20, S.mid, [0, 0, 0], { top: [.6, .7] }), [0, .05, 0], .03], [plaat(.15, .05, .16, S.donker), [0, -.05, -.05], .025], [plaat(.10, .09, .13, S.licht, [0, 0, 0], { voor: [.4, .5] }), [0, .02, .2], .045], [kegel(.06, .06, .012, S.rand, [0, 0, 0], [0, 0, 0], 10), [.06, .12, .12], .008], [kegel(.06, .06, .012, S.rand, [0, 0, 0], [0, 0, 0], 10), [-.06, .12, .12], .008], [kegel(.014, .01, .12, S.rand), [0, 0, -.22], .012]]; },
  bouw(kleur) {
    const S = STAAL, B = this.b_ ??= (() => {
      const lijf = samen([bol(.112, S.donker, [0, .005, -.045], [.98, .86, 1.28]), plaat(.13, .035, .20, S.mid, [0, .092, -.06], { top: [.6, .75] }), plaat(.05, .03, .14, S.licht, [0, .116, -.06], { top: [.5, .6] }), plaat(.018, .05, .15, S.mid, [.105, .02, -.05], { top: [1, .7] }), plaat(.018, .05, .15, S.mid, [-.105, .02, -.05], { top: [1, .7] }), kegel(.03, .022, .05, S.licht, [0, .02, -.20], [-Math.PI / 2, 0, 0])]);
      const kop = samen([bol(.076, S.mid, [0, 0, .02], [.95, .9, 1]), kegel(.058, .020, .11, S.licht, [0, -.016, .10], [Math.PI / 2, 0, 0]), bol(.017, S.diep, [0, -.012, .162]), plaat(.09, .02, .07, S.licht, [0, .058, .02], { top: [.6, .7] }), ...[1, -1].flatMap(s => [kegel(.066, .066, .010, S.donker, [s * .072, .092, -.008], [Math.PI / 2 - .25, 0, -s * .35], 12), kegel(.070, .058, .010, S.rand, [s * .073, .095, -.018], [Math.PI / 2 - .25, 0, -s * .35], 12), kegel(.012, .012, .05, S.licht, [s * .045, .06, 0], [0, 0, -s * .6]), plaat(.012, .024, .010, S.tand, [s * .010, -.052, .132], { top: [1.2, 1] })])]);
      const oog = samen([bol(.020, '#ffffff', [.040, .016, .076], [1, .8, .6]), bol(.020, '#ffffff', [-.040, .016, .076], [1, .8, .6]), ...[1, -1].map(s => kegel(.030, .030, .012, '#ffffff', [s * .072, .092, -.0015], [Math.PI / 2 - .25, 0, -s * .35], 10))]), kaak = samen([plaat(.045, .014, .085, S.mid, [0, 0, .04], { voor: [.5, 1] }), plaat(.010, .018, .010, S.tand, [.009, .014, .074], { top: [.6, .6] }), plaat(.010, .018, .010, S.tand, [-.009, .014, .074], { top: [.6, .6] })]), naad = samen([plaat(.142, .008, .16, '#ffffff', [0, .070, -.06]), plaat(.004, .012, .12, '#ffffff', [.113, .02, -.05]), plaat(.004, .012, .12, '#ffffff', [-.113, .02, -.05])]);
      const dij = samen([plaat(.030, 1, .036, S.mid, [0, .5, 0], { top: [.7, .7] })]), been = samen([plaat(.018, 1, .020, S.rand, [0, .5, 0], { top: [.8, .8] })]), voet = samen([plaat(.034, .014, .058, S.licht, [0, .007, .012], { voor: [.7, .6] })]), schakel = samen([kegel(.013, .010, .044, S.rand, [0, 0, -.024], [-Math.PI / 2, 0, 0]), bol(.013, S.donker, [0, 0, 0], [1, 1, 1], 0)]), punt = samen([kegel(.012, .001, .06, '#ffffff', [0, 0, -.03], [-Math.PI / 2, 0, 0])]); return { lijf, kop, oog, kaak, naad, dij, been, voet, schakel, punt };
    })(), H = huid(kleur), w = new T.Group(), M = { w, ...H, vlak: .55, romp: groep(w) }; deel(B.lijf, H.m, M.romp); deel(B.naad, H.g, M.romp, null, false); M.kop = groep(M.romp, [0, .035, .125]); deel(B.kop, H.m, M.kop); deel(B.oog, H.g, M.kop, null, false); M.kaak = groep(M.kop, [0, -.045, .05]); deel(B.kaak, H.m, M.kaak); M.staart = [...Array(6)].map((_, i) => deel(i === 5 ? B.punt : B.schakel, i === 5 ? H.g : H.m, w)); M.poot = [[.062, .10], [-.062, .10], [.074, -.10], [-.074, -.10]].map(([x, z]) => ({ h: v3(x, -.03, z), dij: deel(B.dij, H.m, w), been: deel(B.been, H.m, w), voet: deel(B.voet, H.m, w) }));
    M.gang = new Poten({ thuis: [[.080, .13], [-.080, .13], [.088, -.11], [-.088, -.11]], op: [0, .12, .5, .62], pas: s => .20 + .11 * s, zwaai: s => klem(.45 + .05 * s, .45, .78), til: s => .025 + .004 * s, mag: .07, rust: .22, straal: .15 }); M.st = [...Array(7)].map(() => v3()); return M;
  },
  beeld(o, M, dt, tijd) {
    const r = o.robot, w = M.w, y0 = r.y0 || 0, vast = r.stuurt && r.st !== 'sprong' && o.rb.translation().y < y0 + HY + .06 /* zijn poten staan op de grond */, v = o.rb.linvel(), s = Math.hypot(v.x, v.z), K = M.k ??= { buk: 0, bek: 0, hup: 0, kop: 0, slaap: 1, rol: 0, sp: 0 }, z = (n, d, k) => K[n] += (d - K[n]) * (1 - Math.exp(-k * dt)), slaapt = r.st === 'rust' ? 1 - r.wakker : 0, schudt = r.st === 'schud' ? glad(.14, .24, r.t) * glad(.66, .46, r.t) : 0;
    z('slaap', slaapt, 9); z('buk', r.st === 'duik' ? 1 : 0, r.st === 'duik' ? 16 : 30); z('bek', r.st === 'duik' ? .55 : r.st === 'sprong' && !r.raak ? 1 : r.st === 'touw' ? .4 + .3 * Math.sin(tijd * 19) : 0, 22); z('sp', !vast && r.st !== 'worp' ? 1 : 0, 14); const suf = r.st === 'stil' ? glad(r.stilD, r.stilD - .3, r.t) : 0; z('rol', suf, 12);
    if (vast) M.gang.stap(dt, w.position, r.yaw, v, y0); else M.gang.vers = true; const h = M.gang.fase * 2 * Math.PI, ga = klem(s / W.snel, 0, 1), hup = vast ? Math.abs(Math.sin(h / 2 + .4)) * .030 * ga : 0;
    M.romp.position.set(0, hup - .052 * K.buk - .060 * K.slaap, -.035 * K.buk); M.romp.rotation.set((vast ? Math.sin(h) * .16 * ga : 0) + .10 * K.buk + (r.st === 'sprong' ? -klem(v.y * .07, -.4, .4) : 0), 0, K.rol * Math.sin(tijd * 9) * .22 + (r.st === 'duik' ? Math.sin(tijd * 42) * .03 : 0) + schudt * .55 * Math.sin(tijd * 50)); M.kop.rotation.set(-M.romp.rotation.x * .7 - .22 * K.buk + .35 * K.slaap + K.rol * Math.sin(tijd * 7) * .3, K.rol * Math.cos(tijd * 7) * .5 + (r.st === 'touw' ? Math.sin(tijd * 11) * .35 : 0), 0); M.kaak.rotation.x = .10 + .75 * K.bek;
    // zijn poten: op de grond blijven ze staan, in de lucht spartelen ze
    w.updateMatrixWorld(true); const _h = v3(), _f = v3(), _k = v3(), VOOR = v3(0, 0, 1); M.poot.forEach((q, i) => { _h.copy(q.h).applyEuler(M.romp.rotation).add(M.romp.position); if (vast) { _f.copy(M.gang.f[i].nu); w.worldToLocal(_f); } else { const a = tijd * 27 + i * 1.9, wild = r.st === 'touw' ? 1 : .35, uit = r.st === 'sprong'; _f.set(q.h.x * 1.25, uit ? -.06 : -.105 + Math.cos(a) * .03 * wild, uit ? q.h.z * 1.75 : q.h.z + Math.sin(a) * .07 * wild); } knie(_h, _f, .068, .072, _k.set(0, 0, i < 2 ? -1 : 1), _k); strek(q.dij, _h, _k, VOOR); strek(q.been, _k, _f, VOOR); q.voet.position.copy(_f); q.voet.rotation.set(vast ? 0 : .5, 0, 0); });
    // zijn staart is een ketting die achter hem aan zwiept
    { const L = .046, a = _h.set(0, .02, -.205).applyEuler(M.romp.rotation).add(M.romp.position), S = M.st; w.localToWorld(S[0].copy(a)); const op = _f.set(0, .55, -1).normalize().transformDirection(w.matrixWorld); if (!M.stV) { M.stV = true; for (let i = 1; i < 7; i++) S[i].copy(S[0]).addScaledVector(op, L * i); } for (let i = 1; i < 7; i++) { const zw = Math.sin(tijd * (vast ? 13 : 24) - i * .9) * (.10 + .5 * ga) * dt * .35, zij = _k.set(1, 0, 0).transformDirection(w.matrixWorld); S[i].addScaledVector(op, dt * .28 * (1 - K.slaap)).addScaledVector(zij, zw); S[i].y -= dt * (.12 + .3 * K.slaap); const d = _k.subVectors(S[i], S[i - 1]); d.setLength(L); S[i].copy(S[i - 1]).add(d); if (S[i].y < y0 + .012) S[i].y = y0 + .012; } for (let i = 0; i < 6; i++) { const A = _h.copy(S[i]), Z = _f.copy(S[i + 1]); w.worldToLocal(A); w.worldToLocal(Z); M.staart[i].position.copy(A); M.staart[i].quaternion.setFromUnitVectors(_k.set(0, 0, -1), Z.sub(A).normalize()); } }
    gloei(M.g, (1 - .85 * K.slaap) * (r.st === 'stil' ? .45 + .35 * Math.sin(tijd * 26) : .85) + 1.6 * (r.oog || 0));
  }
};
const yaw = y => ({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) });
