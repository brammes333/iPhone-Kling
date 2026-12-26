// Wat je ziet en hoort van de Enraged Robo Croc, buiten zijn filmpjes om: de kamer die roder wordt, de vloedgolf, de leidingen in het plafond met het water dat eruit spuit, en de bliksem over zijn lijf als je stunbom hem raakt.
// Alleen beeld: de regels staan in woest.js, vloed.js en krokodil.js. De leidingen hangen er altijd, ook in het gewone gevecht, maar gaan alleen bij de Enraged stuk.
import * as T from 'three';
import { KAMERS, KROKODIL, PLAFOND, WATER } from './rioolkaart.js';
import { Bak, TAU, _a, _b, glad, klem, v3 } from './rioolbak.js';
import { Bliksem } from './stunbeeld.js';
import { VLOED } from './woest.js';
import { grond } from './vloed.js';
import { waterStof } from './rioolwater.js';
import { VOEL } from './trillen.js';
import { WoestSfeer } from './woestsfeer.js';
import { E } from './woestfilm.js';
import { KG, kl as hoor, mist } from './krokogeluid.js';
const C = KAMERS.baas, M = KROKODIL.maat, N = 96, ROOD = new T.Color('#ff2414'), _k = new T.Color(), _m = new T.Matrix4(), _q = new T.Quaternion(), _s = v3(), OP = v3(0, 1, 0), los = k => (Math.random() * 2 - 1) * k;
// de doorsnede van de golf: [hoe ver voor de voorkant uit, hoe hoog (1 = de kruin), schuim]
const VORM = [[.75, -.12, 0], [.42, .34, .15], [.20, .74, .35], [.34, .97, 1], [.10, 1.07, 1], [-.40, .98, .75], [-1.10, .66, .30], [-2.10, .30, .12], [-3.6, -.10, 0]], P = VORM.length;
const TINT = [.36, .58, .80, 1]; // hoe rood de kamer is, per ronde

export class WoestBeeld {
  constructor(S) {
    this.S = S; this.rood = 0; this.t = 0; this.ringen = [0, 1, 2].map(() => this.ringMaak()); this.bl = new Bliksem(S.scene, 220); this.bl.m.visible = false; this.zapT = 0; this.L = []; this.stukT = Array(6).fill(-1); this.leidingMaak(); this.sfeer = new WoestSfeer(S, this.plek);
  }
  get aan() { const r = this.S.riool; return r.aan && r.soort === 'woest'; }
  get kroko() { return this.S.robots.cirkels.find(c => c.id === 'krokodil')?.robots[0]; }
  // ---------------- de vloedgolf ----------------
  ringMaak() {
    const g = new T.BufferGeometry(), n = (N + 1) * P, ix = [], U = this.S.rbeeld.M.meer.uniforms; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('q', new T.BufferAttribute(new Float32Array(n * 3), 3)); for (let i = 0; i <= N; i++) for (let j = 0; j < P; j++) g.attributes.q.setXYZ(i * P + j, i / N * TAU, VORM[j][1], VORM[j][2]); for (let i = 0; i < N; i++) for (let j = 0; j < P - 1; j++) { const a = i * P + j, b = a + P; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), tijd: U.tijd, diep: U.diep, mid: U.mid, schuim: { value: new T.Color('#fff0e6') } /* zijn kop blijft licht: die moet je zien aankomen */, neon: U.neon, r: { value: 1 } },
      vertexShader: `attribute vec3 q;varying vec3 v;varying vec3 w;
#include <fog_pars_vertex>
void main(){v=q;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform float tijd,r;uniform vec3 diep,mid,schuim,neon;varying vec3 v;varying vec3 w;
#include <fog_pars_fragment>
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
void main(){float s=v.x*r,h=clamp(v.y,0.,1.);float str=rs(vec2(s*1.7,h*2.2+tijd*2.6))*.6+rs(vec2(s*4.6,h*4.+tijd*4.4))*.4;vec3 k=mix(diep*1.5,mid*1.9,smoothstep(.05,.95,h));k+=mid*1.5*smoothstep(.58,.74,str)*(.35+.65*h);float f=smoothstep(.62,.98,v.z*(.62+.62*str));k=mix(k,schuim*1.05,f*.92);k+=neon*.55*smoothstep(.70,.98,h)*(1.-f)*.5;gl_FragColor=vec4(k,.95);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` }), a = new T.Mesh(g, m); a.frustumCulled = false; a.visible = false; a.renderOrder = 3; this.S.rbeeld.g.add(a); return a;
  }
  golven(dt) {
    const L = this.aan ? this.S.riool.vloed.L : [], A = this.S.geluid; let dicht = 99; this.ringen.forEach((m, n) => {
      const w = L[n]; m.visible = !!w; if (!w) return; const p = m.geometry.attributes.position, H = (VLOED.hoog - .10) * glad(0, .30, w.t); m.material.uniforms.r.value = w.r; let gr = 0; for (let i = 0; i <= N; i++) {
        const a = i / N * TAU, s = Math.sin(a), c = Math.cos(a), X = w.x + s * w.r, Z = w.z + c * w.r, uit = Math.hypot(X - C.x, Z - C.z) - (C.r - .4), k = klem(1 - uit / 1.6, 0, 1), y0 = uit > 0 ? WATER.y : grond(X, Z), y = Math.max(WATER.y, y0), rim = H * k * (1 + .05 * Math.sin(a * 9 + this.t * 6) + .04 * Math.sin(a * 23 - this.t * 9)); /* over een hoop heen rolt hij mee omhoog */ gr = i === 0 ? y : gr + (y - gr) * .5; for (let j = 0; j < P; j++) { let r = w.r + VORM[j][0] * (k < 1 ? k : 1); const x = w.x + s * r, z = w.z + c * r, l = Math.hypot(x - C.x, z - C.z), f = l > C.r - .1 ? (C.r - .1) / l : 1, b = VORM[j][1]; p.setXYZ(i * P + j, C.x + (x - C.x) * f, (b < 0 ? WATER.y - .5 : gr + (y0 < 0 && j > 5 ? (WATER.y - gr) * .6 : 0)) + Math.max(0, b) * rim, C.z + (z - C.z) * f); }
      } p.needsUpdate = true; const q = this.S.p; dicht = Math.min(dicht, Math.abs(Math.hypot(q.x - w.x, q.z - w.z) - w.r));
      this.spT = (this.spT || 0) + dt * 46; while (this.spT > 1) { this.spT--; const a = Math.random() * TAU, x = w.x + Math.sin(a) * w.r, z = w.z + Math.cos(a) * w.r; if (Math.hypot(x - C.x, z - C.z) > C.r - .6) continue; this.S.rbeeld.spet(_a.set(x, Math.max(WATER.y, grond(x, z)) + H * .95, z), _b.set(Math.sin(a) * (4 + Math.random() * 5), 1 + Math.random() * 3, Math.cos(a) * (4 + Math.random() * 5)), 1 + Math.random() * 1.2); }
    }); const u = klem(1 - dicht / 14, 0, 1); if (L.length && this.S.klank?.lus('E04', KG.vloed[0] + (KG.vloed[1] - KG.vloed[0]) * u * u, { toon: .84 + .22 * u, vlug: .12 })) this.ruisK = 0; else { const k = L.length ? .10 + .34 * u : 0; if (k || this.ruisK) A.waterval(k, 900 + 900 * u, 'vloed'); this.ruisK = k; }
  }
  // ---------------- de leidingen in het plafond ----------------
  leidingMaak() {
    const R = PLAFOND, g = this.S.rbeeld.baasZ.g, mat = this.S.rbeeld.M.ijzer, heel = new Bak(), kap = new Bak(), rnd = i => Math.sin(i * 12.9898) * 43758.5453 % 1, D = R.dik, h = R.gat / 2;
    heel.staaf(v3(-h - .02, 0, 0), v3(h + .02, 0, 0), D, '#5a3426', 10); for (const x of [-h, 0, h]) heel.vorm(new T.TorusGeometry(D + .03, .085, 6, 14).rotateY(Math.PI / 2), '#48535a', new T.Matrix4().setPosition(x, 0, 0)); /* een zwakke plek: een oude mof met roest */
    for (const s of [-1, 1]) { const a = v3(s * (h + .02), 0, 0), b = v3(s * (h - .34), -.16, .04 * s); kap.staaf(a, b, D, '#5a3426', 10); for (let i = 0; i < 9; i++) { const f = i / 9 * TAU, l = .14 + .22 * Math.abs(rnd(i + s * 7)); kap.doos(v3(b.x - s * l * .5, b.y - .06 + Math.sin(f) * D * 1.12, b.z + Math.cos(f) * D * 1.12), [l, .035, .15], 0, i % 3 ? '#6b3d2a' : '#8a5236', -f, s * .5 * Math.sin(f)); } kap.vorm(new T.CircleGeometry(D * .9, 10).rotateY(-s * Math.PI / 2), '#04080a', new T.Matrix4().setPosition(b.x - s * .01, b.y, b.z), 0); }
    const maak = b => { const g0 = b.mesh(mat).geometry, m = new T.InstancedMesh(g0, mat, 6); m.frustumCulled = false; g.add(m); return m; }; this.heel = maak(heel); this.kap = maak(kap); this.plek = R.gaten.map(a => ({ a, p: v3(C.x + Math.sin(a) * R.r, R.y, C.z + Math.cos(a) * R.r), q: new T.Quaternion().setFromAxisAngle(OP, a) }));
    /* het water: per breuk drie platte stralen door elkaar, die naar beneden vallen. In de volgorde waarin ze knappen, dan hoeft er steeds alleen een stukje meer getekend te worden */ const p = [], u = [], ix = [], H = R.y - WATER.y; for (const { p: o, q } of this.plek) for (let k = 0; k < 3; k++) { const f = k * Math.PI / 3 + .3, ex = v3(Math.cos(f), 0, Math.sin(f)).applyQuaternion(q), m0 = p.length / 3; for (let i = 0; i <= 10; i++) { const t = i / 10, y = o.y - .15 - H * t * t * .55 - H * t * .45, w = .26 + .52 * t, uit = .5 * Math.sqrt(t), c = v3(-Math.sin(o.x), 0, 0); for (const s of [-1, 1]) { p.push(o.x + ex.x * w * s + ex.z * uit * (k - 1) * .4, Math.max(WATER.y - .1, y), o.z + ex.z * w * s - ex.x * uit * (k - 1) * .4); u.push(s < 0 ? 0 : 1, t * 4.2); } if (i) { const a = m0 + i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } } }
    const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(p, 3)); w.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); w.setIndex(ix); this.straal = new T.Mesh(w, this.straalStof()); this.straal.renderOrder = 3; this.straal.frustumCulled = false; this.straal.visible = false; g.add(this.straal); this.per = ix.length / 6; this.stuk = -1; this.zetStuk(0);
  }
  // het water uit een gebroken leiding: geen glad gordijn maar losse slierten die harder gaan vallen en onderaan uit elkaar slaan. Doorzichtig als de camera erin hangt
  straalStof() {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), tijd: this.S.rbeeld.tijd, rood: { value: 0 } }, vertexShader: `varying vec2 q;varying vec3 w;
#include <fog_pars_vertex>
void main(){q=uv;w=position;vec4 mvPosition=viewMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform float tijd,rood;varying vec2 q;varying vec3 w;
#include <fog_pars_fragment>
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
void main(){float y=q.y/4.2,x=(q.x-.5)*2.,s=floor(w.x*3.)*7.,v=sqrt(y+.04)*9.-tijd*5.5;float a=rs(vec2(q.x*13.+s,v*1.1)),b=rs(vec2(q.x*31.+s,v*2.3+4.)),n=a*.62+b*.38;float rand=1.-smoothstep(.45+.35*n,.72+.30*n,abs(x));float dicht=smoothstep(mix(.18,.40,y),mix(.46,.72,y),n)*rand;float kop=smoothstep(.58,.80,n);vec3 k=mix(mix(vec3(.10,.30,.34),vec3(.34,.055,.05),rood),mix(vec3(.80,.97,.95),vec3(1.,.74,.66),rood),kop*.85+.10);gl_FragColor=vec4(k,dicht*(.42+.45*kop)*(.10+.90*smoothstep(3.,8.,distance(cameraPosition,w))));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
  }
  zetStuk(n) { if (n === this.stuk) return; this.stuk = n; this.plek.forEach(({ p, q }, i) => { const w = i < n; this.heel.setMatrixAt(i, _m.compose(p, q, _s.setScalar(w ? 0 : 1))); this.kap.setMatrixAt(i, _m.compose(p, q, _s.setScalar(w ? 1 : 0))); }); this.heel.instanceMatrix.needsUpdate = this.kap.instanceMatrix.needsUpdate = true; this.straal.visible = n > 0; this.straal.geometry.setDrawRange(0, this.per * n); }
  leidingen(dt) {
    const n = this.aan ? Math.round((this.S.riool.lek || 0) * 6) : 0; this.zetStuk(n); if (n && this.S.riool.aan && this.S.klank?.lus('E07', KG.lek[0] + (KG.lek[1] - KG.lek[0]) * n / 6, { vlug: .15 })) this.straalK = 0; else { const k = n && this.S.riool.aan ? .035 * n / 6 : 0; if (k || this.straalK) this.S.geluid.waterval(k, 2600, 'lek'); this.straalK = k; } if (!n) return; this.spatT = (this.spatT || 0) + dt * 9 * n; while (this.spatT > 1) { this.spatT--; const { p } = this.plek[Math.floor(Math.random() * n)], a = Math.random() * TAU; this.S.rbeeld.spet(_a.set(p.x + los(.6), WATER.y + .1, p.z + los(.6)), _b.set(Math.sin(a) * 1.8, 2 + Math.random() * 2.4, Math.cos(a) * 1.8), 1.1); }
    this.kringT = (this.kringT || 0) + dt; if (this.kringT > .5) { this.kringT = 0; const { p } = this.plek[Math.floor(Math.random() * n)]; this.S.rbeeld.voet.erbij({ soort: 2, x: p.x, y: this.S.rbeeld.hoog(p.x, p.z) + .05, z: p.z, T: 1.2, s: 3.2, k: .8 }); }
  }
  // ---------------- de kamer wordt rood ----------------
  // k = hoe rood (0 tot 1). Groen neon is meteen helemaal rood, de rest gaat elke 25% een stap mee
  kleur(k, dt, nu) {
    const B = this.S.rbeeld, was = this.rood; this.rood = nu ? k : was + klem(k - was, -.6 * dt, .6 * dt); const r = this.rood; if (r === this.roodZag) return; this.roodZag = r; const U = B.M.meer.uniforms, W = this.was ??= { neon: U.neon.value.clone(), neon2: U.neon2.value.clone(), schuim: U.schuim.value.clone(), mid: U.mid.value.clone(), diep: U.diep.value.clone(), valM: B.M.val.uniforms.mid.value.clone(), valS: B.M.val.uniforms.schuim.value.clone(), licht: B.M.licht.color.clone(), straal: B.stralen.material.color.clone(), gloor: B.gloor.material.color.clone(), rand: B.randL.map(q => q.k0.clone()) };
    B.neonRood.value = r; if (B.hoopRood) B.hoopRood.value = r; B.M.val.uniforms.mid.value.copy(W.valM).lerp(_k.set('#4a1014'), r * .95); B.M.val.uniforms.schuim.value.copy(W.valS).lerp(_k.set('#ff8f78'), r * .9); this.straal.material.uniforms.rood.value = r; U.schuim.value.copy(W.schuim).lerp(_k.set('#ff7a62'), r * .92); B.schuim?.m.material.color.setRGB(1, 1, 1).lerp(_k.setRGB(2.3, .62, .5), r * .9); B.zog?.material.color.setRGB(1, 1, 1).lerp(_k.setRGB(1.7, .5, .42), r); B.kring?.material.color.setRGB(1, 1, 1).lerp(_k.setRGB(1.7, .5, .42), r); U.neon.value.copy(W.neon).lerp(ROOD, r); U.neon2.value.copy(W.neon2).lerp(_k.set('#ff3a4c'), r); U.mid.value.copy(W.mid).lerp(_k.set('#4a1116'), r * .9); U.diep.value.copy(W.diep).lerp(_k.set('#150407'), r * .9); B.M.licht.color.copy(W.licht).lerp(_k.setRGB(1.9, .62, .5), r * .85); B.stralen.material.color.copy(W.straal).lerp(_k.setRGB(1.5, .30, .22), r); B.gloor.material.color.copy(W.gloor).lerp(_k.setRGB(1.5, .42, .34), r); B.randL.forEach((q, i) => q.k0.copy(W.rand[i]).lerp(_k.set(i ? '#ff3a5a' : '#ff7a4a'), r * .7)); B.lampRood = r;
    const S = this.S.scene, h = S.children.find(o => o.isHemisphereLight), t = S.children.find(o => o.isDirectionalLight && o !== this.S.zon); if (!B.aan) { this.hemel = null; return; } if (r > 0) { this.hemel ??= h && { h: h.color.clone(), g: h.groundColor.clone(), t: t?.color.clone(), z: this.S.zon.color.clone() }; const q = this.hemel; if (q) { h.color.copy(q.h).lerp(_k.set('#d48a80'), r * .8); h.groundColor.copy(q.g).lerp(_k.set('#4a1c1c'), r * .8); if (t) t.color.copy(q.t).lerp(_k.set('#e0484a'), r * .8); this.S.zon.color.copy(q.z).lerp(_k.set('#ffc0b0'), r * .7); } } else if (this.hemel) { const q = this.hemel; h.color.copy(q.h); h.groundColor.copy(q.g); if (t) t.color.copy(q.t); this.S.zon.color.copy(q.z); this.hemel = null; }
  }
  // meteen alles terug: een ander level, of naar het menu
  wis() { document.body.classList.remove('woest'); this.kleur(0, 0, true); this.hemel = null; this.golfZet(0); this.sfeer.wis(); for (const m of this.ringen) m.visible = false; this.zetStuk(0); this.bl.m.visible = false; for (const [n, k] of [['vloed', this.ruisK], ['lek', this.straalK]]) if (k) this.S.geluid.waterval(0, 900, n); this.ruisK = this.straalK = 0; }
  // hoe hoog de golfjes zijn: bij 50% wordt het water wilder
  golfZet(w) { this.golf0 ??= WATER.golf; const g = this.golf0 * (1 + 1.4 * w); if (g === WATER.golf) return; WATER.golf = g; this.S.rbeeld.M.meer.uniforms.golf.value = g; }
  // ---------------- verlamd: bliksem over zijn hele lijf ----------------
  bliksem(dt, camera) {
    const o = this.kroko, r = o?.robot, L = this.extra, lam = this.S.riool.aan && r?.lam > 0; if (!lam && !L) { if (this.bl.m.visible) { this.bl.m.visible = false; } return; } const B = this.bl; B.begin(camera); L?.(B); if (lam) {
      this.zapT -= dt; const q = o.rb.translation(); if (this.zapT <= 0 || !this.zap) { this.zapT = .055; const punt = () => { const z = (Math.random() * 8.2 - 4.6) * M, b = (z > 2.4 * M ? .42 : z < -2 * M ? .5 * (1 + (z + 2 * M) / (3.4 * M)) + .12 : .95) * M, h = los(1.35); return v3(Math.sin(h) * b, .12 * M + Math.cos(h) * b * .62, z); }; this.zap = [...Array(9)].map(() => { const a = punt(), b = punt(); b.z = a.z + los(1.5) * M; return [a, b]; }); if (Math.random() < .35) { const a = this.wereld(o, this.zap[0][0], v3()); this.S.vonk.spat(a, { x: los(.6), y: 1, z: los(.6) }, 5, .8); } if (Math.random() < .22 && mist(this.S, 'N06')) this.S.geluid.knetter(.4 * klem(1.3 - Math.hypot(q.x - this.S.p.x, q.z - this.S.p.z) / 30, .2, 1)); }
      const f = r.lam < 1.2 ? .35 + .65 * (this.t * 12 % 1 < .5 ? 1 : 0) : 1; for (const [a, b] of this.zap) B.boog(this.wereld(o, a, v3()), this.wereld(o, b, v3()), 5, .22, .034, f); } B.eind();
  }
  wereld(o, l, uit) { const q = o.rb.translation(), w = o.rb.rotation(); return uit.copy(l).applyQuaternion(_q.set(w.x, w.y, w.z, w.w)).add(_b.set(q.x, q.y, q.z)); }
  // ---------------- gebeurtenissen ----------------
  zag(e) {
    const { S } = this, A = S.geluid, p = e.pos ? v3(e.pos.x, e.pos.y, e.pos.z) : null, ver = p ? klem(1.3 - Math.hypot(p.x - S.p.x, p.z - S.p.z) / 34, .3, 1) : 1; if (e.deel === 'vloed') { S.rbeeld.stootGolf(e.pos.x, e.pos.z, .5); hoor(S, 'D07', .62, e.pos, () => { A.plons(.9 * ver); A.stem(70, 38, .9, .20 * ver, { hz: 14, diep: .4, toon: 240, ruis: .5, op: .05 }); }, { toon: .86 }); }
    else if (e.deel === 'vloedRaak') { S.cam.schud = Math.max(S.cam.schud, .22); hoor(S, 'E09', .92, null, () => { A.klap(.7); A.plons(1); }); S.rbeeld.plons(p, 2, .8); } else if (e.deel === 'vloedOver') hoor(S, 'E10', .55, null, () => A.zoef(.35, .5));
    else if (e.deel === 'leidingKnapt') { const q = this.plek[e.n]; hoor(S, 'E06', .92, q.p, () => { A.blik(.8); A.snap(.6); A.klap(.5); A.stem(1800, 700, .5, .10, { hz: 40, diep: .3, toon: 4200, ruis: .9, op: .01 }); }, { ver: 40, toon: .94 + .025 * (e.n || 0), wissel: .02 }); this.sfeer.val(3); if (S.riool.film) S.film.schud = Math.max(S.film.schud, .16); S.vonk.spat(q.p, { x: 0, y: -.4, z: 0 }, 26, 1.2); for (let i = 0; i < 26; i++) S.rbeeld.spet(_a.set(q.p.x + los(.4), q.p.y - .2, q.p.z + los(.4)), _b.set(los(4), -1 - Math.random() * 5, los(4)), 1.4 + Math.random()); for (let i = 0; i < 4; i++) S.scherf.wolkje(_a.set(q.p.x + los(.6), q.p.y - .3, q.p.z + los(.6)), { x: 0, y: 0, z: 0 }, 1.2, this.stof ??= new T.Color('#7d7a6c')); }
  }
  // hij brult: het licht flitst en er valt gruis (spel.js roept dit aan)
  brul() { if (this.aan) this.sfeer.brul(); }
  plof(e) { const { S } = this, q = e.pos; this.sfeer.dreun(); S.rbeeld.gebeurtenis({ ...e, deel: 'plof' }); S.rbeeld.gebeurtenis({ ...e, deel: 'plof' }); S.rbeeld.stootGolf(q.x, q.z, .9); S.cam.schud = Math.max(S.cam.schud, .30); hoor(S, 'E05', 1, q, () => { S.geluid.klap(1); S.geluid.plons(1); S.geluid.plons(.8, .14); S.geluid.stem(120, 30, 1.2, .32, { hz: 12, diep: .3, toon: 300, ruis: .4, op: .01 }); }, { ver: 40 }); S.voel(VOEL.vloedPlof()); }
  // ---------------- elk beeld ----------------
  stap(dt, camera) {
    this.t += dt; const { S } = this, aan = this.aan; if (S.woestscene?.tanden.L.length || S.woestscene?.tanden.m.count) S.woestscene.tanden.stap(dt); const r = this.kroko?.robot, F = S.riool.film; if (!S.riool.aan) return; if (!aan) { if (this.rood > 0 || this.stuk > 0 || WATER.golf !== (this.golf0 ?? WATER.golf)) this.wis(); this.bliksem(dt, camera); return; } if (!document.body.classList.contains('woest')) document.body.classList.add('woest'); /* zijn balk is rood */ this.golfZet(S.riool.wild || 0); this.kleur(F?.soort === 'woestin' ? TINT[0] * (r?.rood || 0) : F?.soort === 'woesteind' ? TINT[3] : TINT[klem(r?.ronde || 0, 0, 3)], dt); this.golven(dt); this.leidingen(dt); this.sfeer.stap(dt, this.rood, F?.soort === 'woestin' ? 0 : F?.soort === 'woesteind' ? 3 : r?.ronde || 0, this.stuk, S.riool.wild || 0, +(this.kroko?.leven.nu > 0 && !(F?.soort === 'woesteind' && F.t > E.boem))); this.bliksem(dt, camera);
  }
}
