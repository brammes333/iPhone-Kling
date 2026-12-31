// De gedeelde basis van een personage uit Blender dat op twee benen loopt en praat: stappen, romp, hoofd, ogen, gezicht, mond, armen, vingers, en alles wat naveert. Don Smolder en Pinch zijn van voor deze basis en hebben hun eigen code.
// Een eigen personage: class Kameleon extends Persoon, met tabellen (gezichten, armen, handen, gang) en eigen functies voor wat alleen hij heeft (romp, hoofd, ogen, mondNa, extra). Hij doet niets uit zichzelf: de scene zegt waar hij is met zet(p, yaw, v), wat hij doet met doe({...}) en wat hij zegt met speel({ t, g }).
// Maten van het model: grond = 0, y = omhoog, z = vooruit, x = zijn linkerkant. Armen, handen en richtingen staan steeds voor links, rechts is het spiegelbeeld. Het rekenwerk van de botten staat in rig.js, de mond per letter in mond.js.
import * as T from 'three';
import { Rig } from './rig.js';
import { glad, klem, knie, v3 } from './robotvorm.js';
import { glbVan } from './laden.js';
import { Mond } from './mond.js';
export { glad, klem, knie, v3 };
const E_ = new T.Euler(), PI2 = Math.PI * 2;
export const Q = () => new T.Quaternion(), draai = (x = 0, y = 0, z = 0) => Q().setFromEuler(E_.set(x, y, z, 'YXZ')), kort = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, t) => a + (b - a) * t;
const deel = (k, dt) => 1 - Math.exp(-k * dt), kant = (x, i) => Array.isArray(x) ? x[i] : x;
export async function laadPersoon(Lader, bestand) { try { const d = await (await fetch(bestand)).json(); return { ...d, g: (await new Promise((ok, fout) => new Lader().parse(glbVan(d), '', ok, fout))).scene }; } catch (e) { console.warn(bestand, e); return null; } }

// ---- standaardmaten. Alles mag anders per personage ----
const ZITBUIG = [.14, 0, 1];
const GANG = { x: .10 /* zo ver staan zijn voeten uit het midden */, hoog: .06 /* zijn enkel boven de grond */, bal: .08, hiel: .04 /* van zijn enkel tot de bal van zijn voet, en tot zijn hak */, uit: .12 /* tenen naar buiten */, T: .95, Tkort: .55, kort: .16 /* een hele pas (links en rechts) in tellen, en hoeveel korter per m/s */, zwaai: .40 /* dit deel van de pas is een voet los */, lift: .06, zak: .02 /* door zijn knieen */, hup: .02, wieg: .025, heup: .10, rol: .05, leun: .05, arm: .16, ren: 99 /* vanaf deze snelheid rent hij */, renT: .56, renzwaai: .64, renleun: .22, renhup: .06, renlift: .16, buig: [.12, 0, 1] };
const MOND = { kaak: 1, breed: .7, tuit: .9 }, ADEM = { T: 3.4, op: .006, borst: .015 };
const LOS = ['lid', 'on', 'bh', 'bs', 'bk', 'pup'], LOS0 = { lid: .6, on: .5, bh: 0, bs: 0, bk: 0, pup: 1 };

export class Persoon {
  // o = { wie, gez, arm, hand, gang, mond, adem, stof, nek, oog, veren, elleboog, praatarm }. gez, arm en hand: de eerste regel is zijn rust
  constructor(S, bron, o) {
    this.S = S; this.o = o; this.wie = o.wie; this.gang = { ...GANG, ...o.gang }; this.mondM = { ...MOND, ...o.mond }; this.ademM = { ...ADEM, ...o.adem }; this.w = new T.Group(); this.rig = new Rig(bron.g); this.w.add(bron.g); this.w.visible = false; S.scene?.add(this.w);
    this.m = {}; this.vormen = {}; bron.g.traverse(q => {
      if (!q.isMesh) return; const n = q.material.name, st = o.stof?.[n] || {}, { licht, ...rest } = st; this.m[n] = q; q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .78, ...rest });
      if (licht) q.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * ${licht.toFixed(3)};`); }; /* licht = zoveel van zijn eigen kleur straalt hij zelf uit */
      const D = q.morphTargetDictionary; for (const k in D) (this.vormen[k] ??= []).push([q.morphTargetInfluences, D[k]]);
    });
    this.p = v3(); this.yaw = 0; this.v = 0; this.t = 0; this.donker = 0; this.zaad = 7; this.zin = null; this.mnd = new Mond(S, o.wie);
    const g0 = Object.keys(o.gez)[0], a0 = Object.keys(o.arm)[0]; this.rust = { gez: g0, L: a0, R: a0 }; this.wil = { gez: g0, L: a0, R: a0, kop: [0, 0, 0], lijf: [0, 0, 0], zak: 0, schouder: 0, kijk: null, oogL: null, oogR: null, snel: 1 };
    this.x = { gez: this.vlak(o.gez[g0]), kop: [0, 0, 0], lijf: [0, 0, 0], nek: [0, 0], zak: 0, schouder: 0, loop: 0, ren: 0, stap: 0, zij: 0, wip: 0 }; this.fase = 0; this.kn = 9; this.knT = 1.5; this.sac = [0, 0]; this.sacT = 0; this.oogen = { L: [0, 0], R: [0, 0] };
    const b = this.rig.b, i3 = [0, 1, 2]; this.voet = [1, -1].map(s => ({ s, n: s > 0 ? 'L' : 'R', p: v3(), van: v3(), yaw: 0, yaw0: 0, u: 1, zw: false, hel: 0 }));
    this.h = [1, -1].map(s => {
      const n = s > 0 ? 'L' : 'R', a = this.o.arm[a0], H = b['Hand' + n], vin = b['V2a' + n] || b['V1a' + n], y0 = (vin ? vin.p0.clone().sub(H.p0) : H.p0.clone().sub(b['Onder' + n].p0)).normalize(), z0 = v3(s, 0, 0).addScaledVector(y0, -s * y0.x).normalize(), vs = [1, 2, 3, 4, 5].filter(i => b[`V${i}a${n}`]), as = vs.length > 1 ? b[`V${vs[0]}a${n}`].p0.clone().sub(b[`V${vs.at(-1)}a${n}`].p0).normalize() : v3(0, 0, 1);
      const G = { p: v3(...a.p), d: v3(...(a.d || [0, -1, 0])), r: v3(...(a.r || [1, 0, 0])) }; return { s, n, y0, z0, as, vs, B0: this.basis(s, y0, z0), G, V: { p: v3(), d: v3(), r: v3() }, vg: [...Array(6)].map(() => .2), i3 };
    });
    this.H = b.DijL ? b.DijL.p0.y : 1; /* zijn heuphoogte: de maat voor alle kleine bewegingen */ this.been = b.DijL ? this.rig.lang('DijL', 'ScheenL') + this.rig.lang('ScheenL', 'VoetL') : 1; this.veer = (o.veren || []).filter(q => b[q.n]).map(q => ({ k: 90, d: 7, m: 1, grens: .7, op: false, ...q, x: 0, z: 0, vx: 0, vz: 0, oud: null, vel: v3() })); this.maak?.();
  }
  basis(s, y, z) { const x = s > 0 ? y.clone().cross(z) : z.clone().cross(y); return new T.Matrix4().makeBasis(x, y, z); }
  kans() { return (this.zaad = (this.zaad * 16807) % 2147483647) / 2147483647; }
  get aan() { return this.w.visible; }
  toon(a) { this.w.visible = a; }

  // ---- wat de scene zegt ----
  neer(p, yaw = this.yaw) { this.p.copy(p); this.yaw = yaw; this.v = 0; for (const f of this.voet) { f.p.copy(this.thuis(f.s)); f.yaw = yaw; f.u = 1; f.zw = false; } for (const q of this.veer) q.oud = null; return this; }
  zet(p, yaw, v = 0) { this.p.copy(p); this.yaw = yaw; this.v = v; }
  doe(g) { for (const k in g) this.wil[k] = g[k]; return this; }
  kalm() { return this.doe({ ...this.rust, kop: [0, 0, 0], lijf: [0, 0, 0], zak: 0, schouder: 0, oogL: null, oogR: null, snel: 1 }); }
  // een zin met spel: z = { t: 'Tekst.', g: [['woord', { gez, L, R, kop, lijf, kijk, ... }], ...], na: {...} }. Bij elk woord in g verandert zijn spel, op het moment dat hij het zegt. Een leeg woord = als hij klaar is. na = zo blijft hij daarna
  speel(z, o = {}) { const q = this.S.praat.zeg(z.t, this.wie, { wie: this.wie, voor: 5, ...o }); let van = 0; this.zin = { z, q, i: 0, na: .25, plek: (z.g || []).map(([w]) => { if (!w) return z.t.length; const i = z.t.indexOf(w, van); if (i < 0) { console.warn(this.wie, 'woord niet gevonden:', w); return van; } van = i + 1; return i; }) }; return q; }
  get praat() { return !!this.zin && this.S.praat?.nu === this.zin.q && this.zin.q.n < this.zin.q.tekst.length; }
  zinStap(dt) { const z = this.zin; if (!z) return; const nog = this.S.praat.nu === z.q || this.S.praat.bij === z.q /* klein onder de ander, praat.js */, n = nog ? z.q.n : 1e9, G = z.z.g || []; while (z.i < G.length && n >= z.plek[z.i]) this.doe(G[z.i++][1]); if (n >= z.z.t.length && (z.na -= dt) < 0 && z.i >= G.length) { if (z.z.na) this.doe(z.z.na); this.zin = null; } }

  // ---- voeten ----
  thuis(s, yaw = this.yaw) { const x = s * this.gang.x, S_ = Math.sin(yaw), C = Math.cos(yaw), q = v3(this.p.x + x * C, this.p.y, this.p.z - x * S_); if (this.grond) q.y = this.grond(q.x, q.z); return q; }
  voeten(dt) {
    const g = this.gang, X = this.x, v = this.v, av = Math.abs(v), R = X.ren += ((av > g.ren ? 1 : 0) - X.ren) * deel(9, dt), Zw = this.Zw = mix(g.zwaai, g.renzwaai, R), T_ = this.T_ = mix(Math.max(g.Tkort, g.T - g.kort * av), g.renT, R); X.loop += (klem(av / (g.T > 1 ? .7 : .9), 0, 1) - X.loop) * deel(9, dt); const gaat = av > .10; if (gaat) this.fase = (this.fase + dt / T_) % 1;
    for (const [i, f] of this.voet.entries()) {
      const th = this.thuis(f.s), o = this.voet[1 - i], uit = f.s * g.uit; f.hel = 0;
      if (gaat) {
        const ph = (this.fase + i * .5) % 1; if (ph < Zw) { if (!f.zw) { f.zw = true; f.van.copy(f.p); f.yaw0 = f.yaw; } const u = f.u = ph / Zw, e = u * u * (3 - 2 * u), m = v * T_ * ((1 - u) * Zw + (1 - Zw) * .5); th.x += Math.sin(this.yaw) * m; th.z += Math.cos(this.yaw) * m; if (this.grond) th.y = this.grond(th.x, th.z); f.p.lerpVectors(f.van, th, e); f.p.y += Math.sin(Math.PI * Math.pow(u, .8)) * mix(g.lift, g.renlift, R) * klem(av / .6, .5, 1); f.yaw = f.yaw0 + kort(this.yaw + uit - f.yaw0) * e; f.hel = mix(mix(.62, 1.05, R) * Math.cos(Math.min(1, u * 1.5) * Math.PI / 2), -.30 * (1 - R), glad(.35, 1, u)) * Math.min(1, av); }
        else { if (f.zw) { f.zw = false; f.u = 1; this.pas?.(f, av); } const u = (ph - Zw) / (1 - Zw); f.hel = (u < .16 ? -.30 * (1 - R) * (1 - u / .16) : .62 * glad(.62, 1, u)) * Math.min(1, av); if (f.p.distanceTo(this.thuis(f.s)) > this.been * 1.1) f.p.lerp(this.thuis(f.s), .4); } continue;
      }
      /* staat hij stil of draait hij: een los pasje als zijn voet niet meer goed staat, nooit twee tegelijk */ if (f.zw) { f.zw = false; f.u = Math.min(f.u, .6); f.van.copy(f.p); f.yaw0 = f.yaw; f.rest = 1 - f.u; }
      if (f.u >= 1 && o.u >= .85 && (f.p.distanceTo(th) > .05 * this.been + .02 || Math.abs(kort(this.yaw + uit - f.yaw)) > .28)) { f.u = 0; f.van.copy(f.p); f.yaw0 = f.yaw; f.rest = 1; }
      if (f.u < 1) { f.u = Math.min(1, f.u + dt / (g.T * .34)); const u = 1 - (1 - f.u) / (f.rest || 1), e = glad(0, 1, u); f.p.lerpVectors(f.van, th, e); f.p.y += Math.sin(Math.PI * klem(u, 0, 1)) * g.lift * .8; f.yaw = f.yaw0 + kort(this.yaw + uit - f.yaw0) * e; f.hel = .35 * Math.sin(Math.PI * klem(u * 1.4, 0, 1)); if (f.u >= 1) this.pas?.(f, .3); }
    }
  }
  // waar zijn enkel is: hij rolt af over zijn hak en de bal van zijn voet
  enkel(f, inv) { const g = this.gang, a = f.hel, pv = a > 0 ? g.bal : -g.hiel, c = Math.cos(a), s = Math.sin(a), y = g.hoog * c + pv * s, z = pv + g.hoog * s - pv * c, loc = f.p.clone().applyMatrix4(inv), yw = kort(f.yaw - this.yaw); return v3(loc.x + Math.sin(yw) * z, loc.y + y, loc.z + Math.cos(yw) * z); }

  // ---- romp. Geeft niets terug, zet Root, Bekken, (Rug) en Borst. Mag per personage helemaal anders ----
  romp(dt) {
    const G = this.rig, X = this.x, g = this.gang, H = this.H, t = this.t, l = X.loop, R = X.ren, mid = (this.Zw + 1) / 2, f = this.fase, ad = Math.sin(t * PI2 / this.ademM.T), rust = 1 - l; for (let i = 0; i < 3; i++) X.lijf[i] = mix(X.lijf[i], this.wil.lijf[i] || 0, deel(7, dt)); X.zak = mix(X.zak, this.wil.zak || 0, deel(8, dt));
    X.stap = Math.cos(PI2 * 2 * (f - mid)) * mix(g.hup, -g.renhup, R) * l; X.zij = Math.cos(PI2 * (f - mid)) * g.wieg * l * (1 - .6 * R) + (Math.sin(t * .43) + .5 * Math.sin(t * .97 + 1)) * .012 * H * rust; const hd = -Math.cos(PI2 * (f - this.Zw)) * g.heup * l, rl = -Math.cos(PI2 * (f - this.Zw / 2)) * g.rol * l, leun = Math.sign(this.v || 1) * mix(g.leun, g.renleun, R) * l, wip = this.wipje || 0;
    G.zet('Root', Q()); const bp = G.b.Bekken.p0.clone().add(v3(X.zij, X.stap - g.zak - X.zak * H * .4 - ad * .002 * H, -.25 * X.zak * H - .10 * X.lijf[0] * H)); bp.y -= this.tekort(bp, hd, rl); G.zet('Bekken', draai(leun * .5 + .35 * X.lijf[0] + .35 * X.zak, hd + .3 * X.lijf[2], rl + .4 * X.lijf[1] - X.zij * .5), bp);
    const tors = draai(leun * .5 + .65 * X.lijf[0] - .20 * X.zak + this.ademM.borst * ad + .03 * wip, -hd * 1.7 + .7 * X.lijf[2] + (this.x.nek[1] || 0) * .12, -rl * 1.4 + .6 * X.lijf[1] - X.zij * .6), op = v3(0, this.ademM.op * H * ad, 0); if (G.b.Rug) { const half = Q().slerp(tors, .5); G.mee('Rug', half); G.mee('Borst', half, op); } else G.mee('Borst', tors, op);
  }
  // hoeveel zijn heup moet zakken zodat beide voeten de grond nog halen
  tekort(bp, hd, rl) { const G = this.rig, inv = this.inv; let d = 0; for (const f of this.voet) { if (f.zw && f.u > .1 && f.u < .85) continue; const hp = G.b['Dij' + f.n].p0.clone().sub(G.b.Bekken.p0).applyQuaternion(draai(0, hd, rl)).add(bp), e = this.enkel(f, inv), L = this.been * .992, w = Math.hypot(hp.x - e.x, hp.z - e.z); if (w < L) d = Math.max(d, hp.y - e.y - Math.sqrt(L * L - w * w)); } this.zakt = mix(this.zakt || 0, Math.max(0, d), .6); return Math.max(this.zakt, d > this.zakt ? d : 0); }

  // ---- hoofd: eerst zijn ogen, dan zijn hoofd ----
  // kijk = een punt in de wereld, een functie die er een geeft, of 'voor', 'neer', 'lucht', 'links', 'rechts', 'camera'
  doel() { const k = typeof this.wil.kijk === 'function' ? this.wil.kijk() : this.wil.kijk, H = this.H, h = this.rig.b.Kop.p0.y, vast = { voor: [0, h, 9], neer: [.1 * H, .2 * h, 1.6 * H], lucht: [.2, h * 3, 3 * H], links: [4 * H, h, 2 * H], rechts: [-4 * H, h, 2 * H], hand: [0, .75 * h, H] }[k || 'voor']; return vast ? v3(...vast) : (k === 'camera' ? this.cam.position : k).clone().applyMatrix4(this.inv); }
  hoofd(dt) {
    const G = this.rig, X = this.x, W = this.wil, t = this.t, M = this.mnd, nek = this.o.nek || [['Nek', .35], ['Kop', .65]], kp = G.punt('Borst', G.b.Kop.p0, v3()).add(v3(0, .06 * this.H, 0)), d = this.doel().sub(kp), gr = this.o.nekgrens || [.6, 1.15], by = klem(Math.atan2(d.x, d.z), -1.6, 1.6), bx = klem(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -1.1, 1.0); X.nek[0] = mix(X.nek[0], klem(bx * .72, -gr[0], gr[0]), deel(6.5, dt)); X.nek[1] = mix(X.nek[1], klem(by * .82, -gr[1], gr[1]), deel(6.5, dt)); for (let i = 0; i < 3; i++) X.kop[i] = mix(X.kop[i], W.kop[i] || 0, deel(8, dt));
    /* praten: knikken op de nadruk, en zijn hoofd zoekt steeds een iets andere stand */ const w = M.w, kx = X.nek[0] + X.kop[0] + (.085 * M.nadruk + .025 * M.luid) * w + .015 * Math.sin(t * .8), ky = X.nek[1] + X.kop[1] + .05 * Math.sin(t * 1.15) * w + .02 * Math.sin(t * .53), kz = X.kop[2] + .045 * Math.sin(t * .9 + 1) * w + .015 * Math.sin(t * .37); this.kijkt = [bx, by, kx, ky];
    const B = G.b.Borst.D, recht = Q().slerp(B.clone().invert(), .55); /* zijn hoofd blijft rustig als zijn romp beweegt */ nek.forEach(([n, a], i) => G.mee(n, (i ? Q() : recht).multiply(draai(kx * a, ky * a, kz * a))));
  }

  // ---- ogen, oogleden, wenkbrauwen. Botten: OogL, LidL, OnderlidL, BrauwL en rechts. oog = { L: [omhoog, opzij] van zijn blik in rust (0 = recht vooruit), grens: [.45, .6] } ----
  ogen(dt) {
    const G = this.rig, W = this.wil, F = this.x.gez, o = this.o.oog || {}, [bx, by, kx, ky] = this.kijkt, gr = o.grens || [.42, .55]; if ((this.sacT -= dt) < 0) { this.sacT = .35 + this.kans() * 1.6; const s = this.mnd.w > .3 ? .07 : .035; this.sac = [(this.kans() - .5) * s, (this.kans() - .5) * s * 1.8]; } this.knipper(dt);
    ['L', 'R'].forEach((n, i) => {
      const s = i ? -1 : 1, b = G.b['Oog' + n], as = o[n] || (o.L ? [o.L[0], -o.L[1]] : [0, 0]), A = draai(as[0], as[1], 0), Ai = A.clone().invert(), eigen = W['oog' + n], st = this.oogen[n], wil = eigen ? Array.isArray(eigen) ? eigen : this.oogNaar(n, eigen, Ai) : [bx - kx + this.sac[0] - as[0], kort(by - ky) + this.sac[1] - as[1]]; for (let j = 0; j < 2; j++) st[j] = mix(st[j], klem(wil[j], -gr[j], gr[j]), deel(34, dt));
      if (b) { G.mee('Oog' + n, A.clone().multiply(draai(st[0], st[1], 0)).multiply(Ai)); if (G.b['Pupil' + n]) { G.mee('Pupil' + n, Q()); const k = F.pup[i]; G.b['Pupil' + n].o.scale.set(k, 1, k); } }
      const op = 1 - this.dicht, om = a => A.clone().multiply(a).multiply(Ai); if (G.b['Lid' + n]) G.mee('Lid' + n, om(draai((st[0] * .8 - F.lid[i]) * op, 0, s * F.bs[i] * .35))); if (G.b['Onderlid' + n]) G.mee('Onderlid' + n, om(draai((st[0] * .8 + F.on[i]) * (1 - this.dicht * .8), 0, 0))); if (G.b['Brauw' + n]) G.mee('Brauw' + n, draai(F.bk[i], 0, s * F.bs[i]), v3(0, F.bh[i] + (.010 * this.mnd.nadruk * this.mnd.w - .008 * this.dicht) * this.H, 0));
    });
  }
  // de hoek waarin een oog naar een eigen doel kijkt. oogL en oogR (doe) mogen los van elkaar: [omhoog, opzij], een punt in de wereld, of een functie die er een geeft. Zo kan het ene oog Kling volgen en het andere de speler
  oogNaar(n, doel, Ai) { const G = this.rig, d = (typeof doel === 'function' ? doel() : doel).clone().applyMatrix4(this.inv).sub(G.punt('Kop', G.b['Oog' + n].p0, v3())).applyQuaternion(G.b.Kop.D.clone().invert()).applyQuaternion(Ai); return [-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z)]; }
  knipper(dt) { const M = this.mnd; if ((this.knT -= dt) < 0) { this.knT = this.kans() < .16 ? .24 : (1.4 + this.kans() * 3.4) * (M.w > .4 ? .75 : 1); this.kn = 0; } this.kn += dt; const k = this.kn; this.dicht = k < .055 ? k / .055 : k < .09 ? 1 : k < .20 ? 1 - (k - .09) / .11 : 0; }

  // ---- gezicht en mond ----
  vlak(g) { const u = {}; for (const k of LOS) { const v = g[k] ?? LOS0[k]; u[k] = [kant(v, 0), kant(v, 1)]; } for (const k in g) if (!LOS.includes(k)) u[k] = g[k]; return u; }
  gezicht(dt) {
    const F = this.x.gez, gz = this.o.gez[this.wil.gez], D = this.vlak(gz || this.o.gez[this.rust.gez]), M = this.mnd, m = M.v, w = M.w, mm = this.mondM; for (const k of LOS) for (const i of [0, 1]) F[k][i] = mix(F[k][i], D[k][i], deel(k === 'lid' || k === 'bh' ? 17 : 13, dt)); const V = {}; for (const k in this.vormen) V[k] = F[k] = mix(F[k] || 0, D[k] || 0, deel(11, dt));
    if ('kaak' in V) V.kaak = Math.max(0, V.kaak * (1 - .78 * w) + m[0] * mm.kaak) * (1 - m[3]); if ('breed' in V) V.breed = V.breed * (1 - .4 * w) + m[1] * mm.breed; if ('tuit' in V) V.tuit = V.tuit * (1 - .6 * w) + m[2] * mm.tuit; if ('dicht' in V) V.dicht = Math.max(V.dicht * (1 - w), m[3]); if ('bijt' in V) V.bijt = Math.max(V.bijt * (1 - w), m[4]); this.mondNa?.(V, m, M.c, dt); for (const k in V) for (const [I, i] of this.vormen[k]) I[i] = V[k];
  }

  // ---- armen, handen en vingers. Een armstand: p = zijn pols (maten van het model, voor de linkerarm, zit vast aan zijn borst), d = waar zijn vingers heen wijzen, r = waar de rug van zijn hand heen wijst, h = de stand van zijn vingers (hand), e = waar zijn elleboog heen wil ----
  armen(dt) {
    const G = this.rig, X = this.x, W = this.wil, g = this.gang, t = this.t, l = X.loop, M = this.mnd, n_ = Math.min(4, Math.ceil(dt / .012)), dd = dt / n_; X.schouder = mix(X.schouder, W.schouder || 0, deel(10, dt)); const beat = M.nadruk * M.w;
    if (this.praat && this.o.praatarm && !this.zin.z.g) { if ((this.babT = (this.babT || 0) - dt) < 0) { this.babT = .8 + this.kans() * 1.3; const L = this.o.praatarm; W[this.kans() < .5 ? 'L' : 'R'] = L[Math.floor(this.kans() * L.length)]; } }
    for (const h of this.h) {
      const { n, s, G: P, V } = h, naam = W[n], a = this.o.arm[naam] || this.o.arm[this.rust[n]], om = 13 * (a.snel || 1) * W.snel, ze = a.veer || .78; const doel = { p: a.p, d: a.d || [0, -1, 0], r: a.r || [1, 0, 0] };
      for (const q of ['p', 'd', 'r']) for (let k = 0; k < n_; k++) for (const [i, as] of ['x', 'y', 'z'].entries()) { V[q][as] += ((doel[q][i] - P[q][as]) * om * om - 2 * ze * om * V[q][as]) * dd; P[q][as] += V[q][as] * dd; }
      const hang = a.hang ?? (naam === this.rust[n] ? 1 : .15), zw = -s * Math.cos(PI2 * (this.fase - this.Zw)) * l * hang, p = P.p.clone(); p.z += g.arm * this.H * zw * (1 + X.ren); p.y += Math.abs(zw) * .03 * this.H - beat * .035 * this.H * (1 - hang) + .004 * this.H * Math.sin(t * 1.9 + s); p.x += .006 * this.H * Math.sin(t * 1.3 + s * 2) * (1 - hang); p.x *= s; const d = P.d.clone().normalize(), r = P.r.clone().normalize(); d.x *= s; r.x *= s;
      const schB = G.b['Schouder' + n]; if (schB) G.mee('Schouder' + n, draai(0, 0, s * (.30 * X.schouder + .25 * glad(0, .6 * this.H, P.p.y - G.b['Boven' + n].p0.y)))); G.punt('Borst', p, p); d.applyQuaternion(G.b.Borst.D); r.applyQuaternion(G.b.Borst.D); h.eigen = false; if (this.pols) this.pols(h, p, d, r);
      G.mee('Boven' + n, Q()); const sch = G.b['Boven' + n].p.clone(), l1 = G.lang('Boven' + n, 'Onder' + n), l2 = G.lang('Onder' + n, 'Hand' + n), e = a.e || this.o.elleboog || [.6, -.5, -.7], pool = v3(e[0] * s, e[1], e[2]).applyQuaternion(G.b.Borst.D), el = a.d && !this.o.polsVrij ? this.polsGrens(h, sch, p, l1, l2, pool, d, r) : knie(sch, p, l1, l2, pool); G.mik('Boven' + n, 'Onder' + n, el); G.mik('Onder' + n, 'Hand' + n, p);
      if (a.d) { r.addScaledVector(d, -r.dot(d)); if (r.lengthSq() < 1e-4) r.set(0, 0, 1).addScaledVector(d, -d.z); r.normalize(); const D = Q().setFromRotationMatrix(this.basis(s, d, r).multiply(h.B0.clone().transpose())), wip = a.zwaai ? Math.sin(t * PI2 * (a.zwaai[1] || 2)) * a.zwaai[0] : 0; if (wip) D.premultiply(Q().setFromAxisAngle(r, wip)); G.zet('Hand' + n, D); } else G.mee('Hand' + n, Q()); this.vingers(h, a, dt);
    }
  }
  // zijn pols buigt nooit verder dan een echte: hooguit 60 graden naar de palm, 80 naar de rug, 32 opzij (net als bij Don, smolder.js). Eerst draait zijn elleboog een stuk mee (dan blijft zijn hand precies waar hij was), en pas wat er dan nog over is geeft zijn hand toe. h.knik = hoe krom hij is, h.knik0 = hoe krom hij zou zijn
  polsGrens(h, sch, p, l1, l2, pool, d, r) {
    const { s } = h; r.addScaledVector(d, -r.dot(d)); if (r.lengthSq() < 1e-4) return knie(sch, p, l1, l2, pool); r.normalize(); const x = s > 0 ? d.clone().cross(r) : r.clone().cross(d), f = v3(), w = v3(), meet = el => { f.copy(p).sub(el).normalize(); const c = klem(f.dot(d), -1, 1), hoek = Math.acos(c); if (hoek < .02) return [0, 0, .56]; w.copy(f).addScaledVector(d, -c).normalize(); const fz = w.dot(r), lim = 1 / Math.hypot(w.dot(x) / .56, fz / (fz > 0 ? 1.05 : 1.40)); return [hoek / lim, hoek, lim]; };
    let el = knie(sch, p, l1, l2, pool.clone()), [e0, k0] = meet(el); h.knik0 = h.knik = k0; h.over = e0; if (e0 <= .78) return el; const as = p.clone().sub(sch).normalize(), W = []; let som = 0, gem = 0; for (let i = -7; i <= 7; i++) { const e = meet(knie(sch, p, l1, l2, pool.clone().applyAxisAngle(as, i * .16)))[0], kost = 5 * Math.max(0, e - .74) ** 2 + .004 * i * i; W.push([i, kost]); } const min = Math.min(...W.map(q => q[1])); for (const [i, kost] of W) { const g = Math.exp(-(kost - min) / .035); som += g; gem += g * i; }
    el = knie(sch, p, l1, l2, pool.clone().applyAxisAngle(as, gem / som * .16 * glad(.78, .98, e0))); const [e1, hoek, lim] = meet(el); h.knik = hoek; h.over1 = e1; if (e1 <= .8) return el; const kan = lim * (.8 + .2 * Math.tanh((e1 - .8) / .2)), q = Q().setFromAxisAngle(d.clone().cross(f).normalize(), hoek - kan), G = this.rig, n = h.n, vt = G.b['V2b' + n] || G.b['V1b' + n] || G.b['V2a' + n] || G.b['V1a' + n], lang = h.lang ??= vt ? vt.p0.distanceTo(G.b['Hand' + n].p0) * 1.15 : 0, l_ = h.eigen ? 0 /* die zet zijn vingertoppen zelf ergens tegenaan */ : lang, top = p.clone().addScaledVector(d, l_); /* zijn vingertoppen blijven waar ze waren: zijn pols schuift op */ d.applyQuaternion(q); r.applyQuaternion(q); h.knik = kan; p.copy(top).addScaledVector(d, -l_); const max = (l1 + l2) * .995, v = p.clone().sub(sch); if (v.length() > max) p.copy(sch).add(v.setLength(max)); el = knie(sch, p, l1, l2, pool.clone().applyAxisAngle(as, gem / som * .16 * glad(.78, .98, e0))); const na = meet(el); h.knik = na[1]; h.over1 = na[0]; return el;
  }
  // de stand van zijn vingers: [duim, wijsvinger, ...], 0 = gestrekt, 1 = vuist. Een stand mag ook een eigen stand per kootje hebben: [[.2, .8], ...]
  vingers(h, a, dt) { const G = this.rig, { n, s } = h, H = this.o.hand || {}, L = H[a.h] || H[Object.keys(H)[0]] || [.2, .2, .2, .2, .2], t = this.t; h.vs.forEach((v, j) => { const w = L[Math.min(j + 1, L.length - 1)], c = Array.isArray(w) ? (w[0] + w[1]) / 2 : w, dv = Array.isArray(w) ? w[0] - w[1] : 0; h.vg[v] = mix(h.vg[v], c, deel(13 - j, dt)); const k = h.vg[v] + .035 * Math.sin(t * 1.7 + v * 1.1 + s), as = h.as; G.mee(`V${v}a${n}`, Q().setFromAxisAngle(as, -s * (1.25 * (k + dv / 2)))); for (const kk of ['b', 'c']) if (G.b[`V${v}${kk}${n}`]) G.mee(`V${v}${kk}${n}`, Q().setFromAxisAngle(as, -s * (1.35 * (k - dv / 2)))); }); if (G.b['Duim1' + n]) { const w = L[0]; h.vg[0] = mix(h.vg[0], Array.isArray(w) ? w[0] : w, deel(12, dt)); const k = h.vg[0]; G.mee('Duim1' + n, Q().setFromAxisAngle(h.y0.clone().negate(), -s * .9 * k).multiply(Q().setFromAxisAngle(h.as, -s * .35 * k))); if (G.b['Duim2' + n]) G.mee('Duim2' + n, Q().setFromAxisAngle(h.y0.clone().negate(), -s * .8 * k)); } }

  // ---- benen ----
  benen() { const G = this.rig, bg = this.zetel ? this.zetel.buig || ZITBUIG : this.gang.buig; /* wie zit heeft zijn knieen altijd voor zich */ for (const f of this.voet) { const n = f.n, yw = kort(f.yaw - this.yaw), en = this.enkel(f, this.inv), hp = G.mee('Dij' + n, Q()).p.clone(), b = v3(f.s * bg[0], bg[1], bg[2]).applyQuaternion(draai(0, yw * .6, 0)), k = knie(hp, en, G.lang('Dij' + n, 'Scheen' + n), G.lang('Scheen' + n, 'Voet' + n), b); G.mik('Dij' + n, 'Scheen' + n, k); G.mik('Scheen' + n, 'Voet' + n, en); G.zet('Voet' + n, draai(f.hel, yw, 0)); if (G.b['Teen' + n]) G.mee('Teen' + n, draai(f.zw ? 0 : -Math.max(0, f.hel), 0, 0)); } }

  // ---- alles wat naveert: jaspanden, hoorns, tassen, een staart. veren = [{ n: 'JasL', k: 90 (stijf), d: 7 (demping), m: 1 (hoe zwaar), op: true (staat rechtop in plaats van dat hij hangt), rust: t => [x, y, z] }] ----
  naveren(dt) {
    const G = this.rig, mw = this.w.matrixWorld, S_ = Math.sin(this.yaw), C = Math.cos(this.yaw); for (const q of this.veer) {
      const b = G.b[q.n], P = G.punt(b.ouder.naam, b.p0, v3()).applyMatrix4(mw); if (!q.oud || q.oud.distanceTo(P) > .8) { q.oud = P.clone(); q.vel.set(0, 0, 0); } const v = P.clone().sub(q.oud).divideScalar(dt), a = v.clone().sub(q.vel).multiplyScalar(deel(24, dt) / dt).clampLength(0, 60); q.vel.lerp(v, deel(24, dt)); q.oud.copy(P); const az = a.x * S_ + a.z * C, ax = a.x * C - a.z * S_, vz = q.vel.x * S_ + q.vel.z * C, sg = q.op ? -1 : 1;
      const n_ = Math.ceil(dt / .009), dd = dt / n_; for (let i = 0; i < n_; i++) { q.vx += (-q.k * q.x - q.d * q.vx + sg * q.m * (az * 1.1 + 2.2 * vz) + q.m * a.y * .25) * dd; q.vz += (-q.k * q.z - q.d * q.vz - sg * q.m * ax * 1.1) * dd; q.x = klem(q.x + q.vx * dd, -q.grens, q.grens); q.z = klem(q.z + q.vz * dd, -q.grens, q.grens); } const r = q.rust ? q.rust(this.t, this) : [0, 0, 0]; G.mee(q.n, draai(q.x + r[0], r[1], q.z + r[2]));
    }
  }

  // elk beeld een keer
  stap(dt, camera) {
    if (!this.aan || dt <= 0) return; dt = Math.min(dt, .1); /* twee beelden tegelijk als hij buiten beeld is (halfom.js) */ this.t += dt; this.cam = camera; this.zinStap(dt); this.mnd.stap(dt); this.wipje = this.mnd.nadruk * this.mnd.w; this.w.position.copy(this.p); this.w.rotation.y = this.yaw; this.w.updateMatrixWorld(true); this.inv = this.w.matrixWorld.clone().invert();
    this.voeten(dt); this.romp(dt); this.hoofd(dt); this.ogen(dt); this.gezicht(dt); this.armen(dt); this.benen(dt); this.naveren(dt); this.extra?.(dt); const k = 1 - .985 * this.donker; for (const n in this.m) this.m[n].material.color.setScalar(k); this.w.updateMatrixWorld(true);
  }
}
