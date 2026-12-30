// Wat de jongen in het puin doet, voor de film over vroeger (valspel.js): graven met zijn handen, de vlag tegen zich aan, hem openvouwen, en zijn vinger naar het hart. Ook: het stof dat op hem ligt, de losse stenen, het stuk vlag op zijn schoot, en de weg die de bliksem over zijn arm neemt.
// De bewegingen komen bij de lijst van kind.js (MOVES), met dezelfde regels: [tijd, waarden] onder elkaar.
import * as T from 'three';
import { v3, glad, klem, TAU } from './rioolbak.js';
import { MOVES, ARM } from './kind.js';
import { Doek } from './valdoek.js';
const mix = (a, b, u) => a + (b - a) * u, gok = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };

// ---------------- armen en bewegingen ----------------
ARM.graaf = { p: [.110, .20, .30], d: [-.1, -.8, .6], r: [.3, .6, .74], h: 'klauw', e: [.9, -.2, -.5], snel: 1.6 };
ARM.schaal = { p: [.110, .40, .30], d: [-.25, .05, .96], r: [.20, -.97, .05], h: 'open', e: [.8, -.7, -.3], snel: .8 };
ARM.vinger = { p: [.050, .46, .25], d: [-.35, -.55, .75], r: [.45, .72, .50], h: 'wijs', e: [.9, -.2, -.4], snel: .7 };
const HV = { R: [[0, -.112, -.10, 0, .42, .45], [9, -.112, -.10, 0, .42, .45]], L: [[0, .112, 0, 0, .38, 0], [9, .112, 0, 0, .38, 0]] };
/* een hap met een hand: s = kant, a = wanneer. Hij grijpt voor zich in de stenen, trekt naar zich toe, en gooit het opzij weg */ const HAP = .36, hap = (s, a) => [[a, 1, s * .070, .125, .330, -s * .1, -.80, .60, s * .3, .6, .74], [a + .09, 1, s * .060, .070, .345, -s * .15, -.92, .35, s * .3, .35, .88], [a + .20, 1, s * .105, .115, .225, -s * .1, -.80, -.30, s * .4, -.2, .88], [a + .30, 1, s * .235, .185, .130, s * .5, -.60, -.40, s * .7, .3, .60]];
/* de zware steen: twee handen eromheen, trekken met zijn hele lijf, en hij geeft niet mee */ const ZWAAR = 1.72, houd = s => [[ZWAAR + .12, 1, s * .165, .150, .400, -s * .35, -.35, .87, s * .92, .1, .38], [ZWAAR + .24, 1, s * .150, .130, .405, -s * .35, -.35, .87, s * .92, .1, .38], [2.62, 1, s * .150, .134, .400, -s * .35, -.35, .87, s * .92, .1, .38], [2.80, 1, s * .150, .128, .404, -s * .35, -.35, .87, s * .92, .1, .38], [3.4, 1, s * .150, .130, .402, -s * .35, -.35, .87, s * .92, .1, .38]];
export const HAPPEN = [[-1, .02], [1, .20], [-1, .40], [1, .58], [-1, .78], [1, .96], [-1, 1.16], [1, 1.34]];
Object.assign(MOVES, {
  graaf: { T: 3.4, blijf: true, b: [[0, 0, -.236, -.050], [.2, -.010, -.240, -.040], [.4, .010, -.232, -.046], [.6, -.010, -.240, -.040], [.8, .010, -.232, -.046], [1.0, -.010, -.240, -.040], [1.2, .010, -.232, -.046], [1.6, 0, -.236, -.044], [ZWAAR + .2, 0, -.232, -.020], [ZWAAR + .5, 0, -.205, -.085], [2.5, .006, -.200, -.100], [2.7, 0, -.226, -.040], [2.95, 0, -.206, -.095], [3.4, 0, -.236, -.050]],
    br: [[0, .54, 0, 0], [.2, .58, .06, 0], [.4, .54, -.06, 0], [.6, .58, .06, 0], [.8, .54, -.06, 0], [1.0, .58, .06, 0], [1.2, .54, -.06, 0], [1.6, .56, 0, 0], [ZWAAR + .2, .54, 0, 0], [ZWAAR + .5, .36, 0, .02], [2.5, .32, 0, -.02], [2.7, .56, 0, 0], [2.95, .34, 0, 0], [3.4, .60, 0, 0]], r: [[0, .56, 0, 0], [.1, .62, -.12, .04], [.3, .54, .14, -.04], [.5, .62, -.14, .04], [.7, .54, .14, -.04], [.9, .62, -.14, .04], [1.1, .54, .14, -.04], [1.3, .62, -.12, .04], [1.55, .56, .10, 0], [ZWAAR + .2, .54, 0, 0], [ZWAAR + .5, .40, 0, .03], [2.5, .34, .03, -.03], [2.7, .66, 0, 0], [2.95, .38, 0, .02], [3.4, .74, 0, 0]],
    k: [[0, -.44, 0, 0], [1.6, -.44, 0, .03], [ZWAAR + .5, .06, 0, .06], [2.5, .12, 0, -.05], [2.7, -.18, 0, 0], [2.95, .10, 0, .04], [3.4, -.24, 0, 0]], vR: HV.R, vL: HV.L,
    hR: [[-.02, 1, -.070, .125, .330, .1, -.80, .60, -.3, .6, .74], ...HAPPEN.filter(h => h[0] < 0).flatMap(([s, a]) => hap(s, a)), ...houd(-1)], hL: [[0, 1, .100, .150, .260, -.1, -.80, .30, .3, .3, .88], ...HAPPEN.filter(h => h[0] > 0).flatMap(([s, a]) => hap(s, a)), ...houd(1)],
    doe: [[0, { gez: 'huilen', kijk: 'voor', L: 'graaf', R: 'graaf', schouder: .3, snel: 1.4 }], [ZWAAR + .1, { schouder: .8 }]] },
  // op zijn hurken, de vlag tegen zich aan. Zijn armen doet de scene
  hurk: { T: 1, blijf: true, b: [[0, 0, -.234, -.066], [1, 0, -.234, -.068]], br: [[0, .32, 0, 0], [1, .32, 0, 0]], r: [[0, .40, 0, 0], [1, .42, 0, -.02]], k: [[0, .02, 0, -.04], [1, .04, 0, -.04]], vR: HV.R, vL: HV.L },
  // de vlag ligt open op zijn twee handen, met iets erin
  schoot: { T: 1.6, blijf: true, b: [[0, 0, -.234, -.066], [1.6, 0, -.236, -.064]], br: [[0, .30, 0, 0], [1.6, .30, 0, 0]], r: [[0, .26, 0, 0], [.7, .22, 0, .02], [1.6, .28, 0, 0]], k: [[0, .02, 0, 0], [.7, -.04, 0, .05], [1.6, 0, 0, .03]], vR: HV.R, vL: HV.L,
    hR: [[0, 1, -.060, .370, .235, .2, .05, .98, -.4, -.9, .05], [.55, 1, -.130, .335, .290, .10, .02, .98, -.15, -.97, .05], [1.6, 1, -.130, .335, .290, .10, .02, .98, -.15, -.97, .05]], hL: [[0, 1, .060, .370, .235, -.2, .05, .98, .4, -.9, .05], [.55, 1, .130, .335, .290, -.10, .02, .98, .15, -.97, .05], [1.6, 1, .130, .335, .290, -.10, .02, .98, .15, -.97, .05]],
    doe: [[0, { L: 'schaal', R: 'schaal', schouder: .1, snel: .9 }]] },
  // zijn linkerhand laat de vlag los en gaat heel langzaam naar het licht. Op 1,8 raakt zijn vinger het
  raak: { T: 4.2, blijf: true, b: [[0, 0, -.236, -.064], [1.8, 0, -.240, -.054], [1.9, 0, -.232, -.072], [4.2, 0, -.230, -.076]], br: [[0, .30, 0, 0], [1.8, .34, 0, 0], [1.9, .26, 0, 0], [4.2, .24, 0, 0]], r: [[0, .28, 0, 0], [1.8, .36, -.05, 0], [1.88, .22, .04, .04], [2.6, .14, .02, .05], [4.2, .06, 0, .04]], k: [[0, 0, 0, .03], [1.8, .02, 0, .04], [1.9, .02, .10, -.06], [2.6, -.06, .14, -.10], [4.2, -.16, .10, -.08]], vR: HV.R, vL: HV.L,
    hR: [[0, 1, -.130, .335, .290, .10, .02, .98, -.15, -.97, .05], [4.2, 1, -.126, .330, .285, .10, .02, .98, -.15, -.97, .05]],
    hL: [[0, 1, .130, .335, .290, -.10, .02, .98, .15, -.97, .05], [.18, 1, .165, .380, .260, -.20, .20, .95, .60, .5, .2], [.55, 1, .160, .520, .165, -.55, -.35, .75, .50, .76, .42], [1.0, 1, .132, .500, .175, -.60, -.45, .66, .50, .74, .45], [1.25, 1, .137, .506, .172, -.60, -.42, .66, .50, .74, .45], [1.80, 1, .104, .470, .188, -.62, -.50, .60, .48, .72, .50], [4.2, 1, .102, .470, .190, -.62, -.50, .60, .48, .72, .50]],
    doe: [[0, { gez: 'verbaasd', R: 'schaal', snel: .8 }], [.12, { L: 'vinger' }], [1.80, { gez: 'doodsbang', schouder: .7, snel: 1.3 }], [2.5, { gez: 'pijn' in MOVES ? 'pijn' : 'doodsbang' }]] }
});

// ---------------- stof op zijn huid en kleren, en de witte plek in zijn haar ----------------
/* geeft een functie terug: (hoe stoffig 0 tot 1, hoe wit de lok in zijn haar 0 tot 1) */
export function bestof(k) {
  const U = { stofK: { value: 0 }, witK: { value: 0 } }; for (const n in k.m) { const m = k.m[n].material, oud = m.onBeforeCompile, sl = `bestof-${n}`; m.onBeforeCompile = (s, r) => { oud?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vP0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP0 = position;'); s.fragmentShader = 'varying vec3 vP0; uniform float stofK, witK;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float h = .5 + .25 * sin(vP0.x * 47. + 3. * sin(vP0.y * 31.)) + .25 * sin(vP0.y * 53. + 2. * sin(vP0.z * 43.)); float d = stofK * ${n === 'oog' ? '.06' : n === 'kop' ? '(.34 + .22 * h)' : '(.42 + .26 * h)'}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.40, .335, .285), d);
${n === 'kop' ? 'float L = max(vColor.r, max(vColor.g, vColor.b)); float l = witK * smoothstep(.017, .013, abs(vP0.x - .046 - .22 * (vP0.y - 1.08))) * smoothstep(1.03, 1.05, vP0.y) * smoothstep(.0, .03, vP0.z) * step(L, .30); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.7), l);' : ''} }`); }; m.customProgramCacheKey = () => sl; m.needsUpdate = true; }
  return (stof, wit = 0) => { U.stofK.value = stof; U.witK.value = wit; };
}

// ---------------- de weg van de bliksem: van zijn vingertop langs zijn arm naar zijn linkeroog, tot onder zijn haar ----------------
export function armpad(k, lok) {
  const G = k.rig, m = k.w.matrixWorld, b = G.b, top = b.V2cL || b.V2bL || b.V2aL, P = [top.naam ? [top.naam, top.p0] : ['HandL', b.V2aL.p0], ['HandL', b.HandL.p0], ['OnderL', b.OnderL.p0], ['BovenL', b.BovenL.p0], ['Borst', v3(.070, .800, .055)], ['Kop', v3(.072, .885, .095)], ['Kop', v3(.062, .925, .125)], ['Kop', v3(.055, .985, .135)], ['Kop', v3(.048, 1.040, .128)], ['Kop', v3(.050, 1.100, .095)]];
  return P.map(([n, p]) => { const q = G.punt(n, p, v3()).applyMatrix4(m); return lok(q, q); });
}

// ---------------- losse stenen waar hij in graaft, en een die te zwaar is ----------------
export class Stenen {
  constructor(ouder, plek, yaw, hoogte) {
    const n = this.n = 30, e = new T.IcosahedronGeometry(1, 0), P = e.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = 1 + .38 * (gok(Math.round(x * 9) + Math.round(y * 9) * 3.1 + Math.round(z * 9) * 7.7) - .5); P.setXYZ(i, x * r, y * r * .72, z * r * .88); } e.computeVertexNormals();
    this.m = new T.InstancedMesh(e, new T.MeshStandardMaterial({ roughness: .95, flatShading: true }), n + 1); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; this.m.visible = false; ouder.add(this.m); const kl = new T.Color(), S = Math.sin(yaw), C = Math.cos(yaw), w = (f, s) => { const x = plek.x + S * f + C * s, z = plek.z + C * f - S * s; return v3(x, hoogte(x, z), z); }; this.w = w;
    this.L = Array.from({ length: n }, (_, i) => { const h = i < 24 ? HAPPEN[i % 8] : null, s = h ? -h[0] : i % 2 ? 1 : -1 /* zijn rechterhand is -x */, r = h ? mix(.030, .058, gok(i)) : mix(.035, .065, gok(i)), van = h ? w(.33 + .10 * (gok(i + 9) - .5), -h[0] * -.075 + .11 * (gok(i + 17) - .5)) : w(mix(.42, .75, gok(i + 9)), mix(-.45, .45, gok(i + 17))); van.y += r * .35 + (h ? .07 * (1 - Math.floor(i % 8) / 8) : 0); const naar = h ? w(mix(-.25, .10, gok(i + 23)), h[0] * mix(.42, .85, gok(i + 31))) : null; if (naar) naar.y += r * .4; return { van, naar, r, t: h ? h[1] + .14 + .03 * (i >> 3) : 99, as: v3(gok(i) - .5, gok(i + 3) - .5, gok(i + 5) - .5).normalize(), s }; });
    /* de zware */ const g = w(.47, 0); g.y += .10; const g2 = w(.15, -.85); g2.y += .08; this.groot = { p: g, na: g2, r: .185 }; ['#8f8073', '#9d8b7a', '#7f7267', '#a5745c', '#b8a68f'].forEach((c, j, A) => { for (let i = j; i <= n; i += A.length) this.m.setColorAt(i, kl.set(c)); }); this.m.setColorAt(n, kl.set('#94857a')); this._m = new T.Matrix4(); this._q = new T.Quaternion(); this._s = v3();
  }
  // t = de tijd van de film, t0 = als hij begint te graven, aan = of je ze ziet
  zet(t, t0, aan) {
    this.m.visible = aan; if (!aan) return; const u = t - t0, { _m, _q, _s } = this; this.L.forEach((q, i) => { const a = klem((u - q.t) / .42, 0, 1), p = v3().copy(q.van); if (q.naar && a > 0) { p.lerp(q.naar, a); p.y += .22 * Math.sin(Math.PI * Math.min(1, a * 1.02)); } this.m.setMatrixAt(i, _m.compose(p, _q.setFromAxisAngle(q.as, i * 1.7 + (q.naar ? a * 7 : 0)), _s.setScalar(q.r))); });
    const G = this.groot, trek = glad(ZWAAR + .3, ZWAAR + .5, u) * (1 - glad(2.55, 2.68, u)) + glad(2.72, 2.95, u) * (1 - glad(3.1, 3.3, u)); this.m.setMatrixAt(this.n, _m.compose(v3().copy(u > 2.45 ? G.na /* na de knip ligt hij naast hem */ : G.p).add(v3(0, .010 * trek, 0)), _q.setFromEuler(new T.Euler(-.05 * trek + .012 * trek * Math.sin(u * 40), .6, .1)), _s.set(G.r, G.r * .95, G.r))); this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------------- de vlag open op zijn schoot: een stuk doek dat aan zijn handen en zijn knieen hangt, met een kuil in het midden ----------------
export class Schoot extends Doek {
  constructor() { super({ b: .78, l: .78, nx: 14, ny: 14, licht: .03 }); this.mat.color.set('#cbb5a4'); /* stoffig */ this.vier = [[5, 4], [9, 4], [5, 8], [9, 8]].map(([c, r]) => this.i(c, r)); this.lucht = 1.2; this.rem = 2.2; }
  // H = vier plekken in de wereld: zijn rechterhand, zijn linkerhand, en links en rechts tegen zijn buik
  leg(H) { const m = v3(); for (let r = 0; r <= this.ny; r++) for (let c = 0; c <= this.nx; c++) { const u = (c - 5) / 4, w = (r - 4) / 4, a = v3().lerpVectors(H[0], H[1], u), b = v3().lerpVectors(H[2], H[3], u); m.lerpVectors(a, b, w); const uit = Math.max(0, -u, u - 1, -w, w - 1); m.y += .02 - .35 * uit * uit - (uit ? 0 : .02 * Math.sin(Math.PI * u) * Math.sin(Math.PI * w)); this.P.set([m.x, m.y, m.z], 3 * this.i(c, r)); } this.O.set(this.P); this.los.fill(1); }
  houd(H) { this.vier.forEach((k, j) => { const i = 3 * k; if (this.los[k]) { for (let a = 0; a < 3; a++) this.van[i + a] = this.P[i + a]; this.los[k] = 0; } else for (let a = 0; a < 3; a++) this.van[i + a] = this.doel[i + a]; this.doel[i] = H[j].x; this.doel[i + 1] = H[j].y; this.doel[i + 2] = H[j].z; }); }
  
}
void TAU;
