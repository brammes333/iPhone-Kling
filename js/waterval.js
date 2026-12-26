// De watervallen in de kamer van de ratten: de grote uit de eerste buis, en de kleine uit de buis van de zwerm (zwerm.js). Een dikke straal van ringen die echt met het water mee naar beneden gaan, met spetters eromheen en schuim aan de voet.
// B zegt waar het uit komt en hoe breed het is. Alles hieronder is geteld vanaf de mond: x = opzij, z = van de wand af, y = echte hoogte.
// barst = tellen sinds het water naar buiten barst (heel groot = het staat er al). Alleen beeld: hij wordt een keer gemaakt en daarna alleen getekend als je erbij in de buurt bent.
import * as T from 'three';
import { BUIZEN, BUIS, KAMERS, ONDIEP, bodemY } from './rioolkaart.js';
import { WATERVAL } from './sprongfilm.js';
const A = BUIZEN[0], K = KAMERS.muis, klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), hs = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, TAU = 2 * Math.PI;
// de grote. laag(x) = hoogte van de bodem van de buis, zoveel naast het midden. n = [ringen, punten per ring, druppels, spetters, schuimbollen]
export const GROOT = { x: A.p.x, z: WATERVAL.mond, h: 0, W: WATERVAL, br: 2.95, dik: .74, mid: A.y + BUIS.cy, laag: x => A.y + bodemY(x), n: [60, 30, 260, 150, 30] };
const NUL = new T.Matrix4().makeScale(0, 0, 0);
const _p = v3(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = v3(), KL = c => ({ value: new T.Color(c) });
// slierten in vier tinten, met een scherpe rand. Het patroon zit vast aan het water (uv.y loopt met de ringen mee), dus het stroomt en rekt vanzelf uit in de val
const stof = () => new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), dicht: { value: 1 }, a: KL('#2b6f5e'), b: KL('#4a9c86'), c: KL('#a6dfd8'), d: KL('#d6f0e8') },
  vertexShader: `attribute float wit;varying vec2 q;varying vec3 w;varying float s;
#include <fog_pars_vertex>
void main(){q=uv;s=wit;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader: `uniform float dicht;uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform vec3 d;varying vec2 q;varying vec3 w;varying float s;
#include <fog_pars_fragment>
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(!gl_FrontFacing)n=-n;float l=.80+.20*abs(n.z)+.12*n.y;
float h=rs(vec2(q.x*38.,q.y*.55))*.55+rs(vec2(q.x*83.+9.,q.y*1.25+3.))*.45,v=h+s*.42,e=clamp(fwidth(v)*.8,.012,.10);
vec3 k=mix(a,b,smoothstep(.36-e,.36+e,v));k=mix(k,c,smoothstep(.62-e,.62+e,v));k=mix(k,d,smoothstep(.82-e,.82+e,v));gl_FragColor=vec4(k*l,dicht);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });

/* slierten: per strook van de straal een eigen dikte, die langzaam verandert over de lengte */
const draad = (l, i) => { const k = Math.floor(l + hs(i * 1.7) * 9), f = l + hs(i * 1.7) * 9 - k, u = f * f * (3 - 2 * f); return hs(k * 5.3 + i * 13.1) * (1 - u) + hs(k * 5.3 + 5.3 + i * 13.1) * u; };

export class Waterval {
  constructor(S, B = GROOT) {
    this.B = B; this.VAL = Math.sqrt((B.W.y - B.W.voet) / 10); this.DT = (this.VAL + B.W.binnen) / B.n[0]; const [N, M, DRUP, SPAT, BOL] = B.n; this.g = new T.Group(); this.g.position.set(B.x, 0, B.z); this.g.rotation.y = B.h; S.rbeeld.g.add(this.g);
    this.S = S; this.t = 0; this.dicht = 0; this.kringT = 0; this.eerst = true; /* het eerste beeld in het riool wordt hij alvast (leeg) getekend, dan hapert het later niet */ const RIJ = M + 1, n = (N + 1) * RIJ, g = new T.BufferGeometry(), ix = []; for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * RIJ + i, b = a + 1; ix.push(a, a + RIJ, b, b, a + RIJ, b + RIJ); } g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('wit', new T.BufferAttribute(new Float32Array(n), 1));
    this.m = new T.Mesh(g, stof());
    this.drup = new T.InstancedMesh(new T.OctahedronGeometry(.045, 0), new T.MeshBasicMaterial({ color: '#d3f1e6' }), DRUP + SPAT); this.bol = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: '#c9ece2', flatShading: true, roughness: .6, emissive: '#2c6b60', emissiveIntensity: .5 }), BOL);
    for (const [q, k] of [[this.drup, DRUP + SPAT], [this.bol, BOL]]) for (let i = 0; i < k; i++) q.setMatrixAt(i, NUL); this.delen = [this.m, this.drup, this.bol]; this.m.onBeforeRender = () => { this.eerst = false; }; for (const m of this.delen) { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.visible = false; this.g.add(m); }
  }
  // plek in de straal: tau = tellen vanaf de mond (ervoor stroomt het nog door de buis)
  weg(tau, v, uit) { const { W } = this.B; return uit.set(0, tau < 0 ? W.y : W.y - 10 * tau * tau, v * tau); }
  // hoe ver van de mond het water is op hoogte y
  ver(y, v = this.v) { return v * Math.sqrt(Math.max(0, this.B.W.y - y) / 10); }
  // stoot = tellen sinds er weer een golf water uit komt
  stap(dt, camera, barst, stoot = 99) {
    const { B, VAL, DT } = this, { W, br: BR, laag } = B, [N, M, DRUP, SPAT, BOL] = B.n;
    const c = camera.position, aan = barst !== null && barst > -.12 && Math.hypot(c.x - K.x, c.z - K.z) < 48; for (const m of this.delen) m.visible = aan || this.eerst; if (!aan) return; this.t += dt; const t = this.t;
    const rustig = Math.min(glad(W.barst, W.barst + W.zakt, barst), 1 - glad(0, .35, stoot) * (1 - glad(.9, 2.6, stoot))), v = W.v[0] + (W.v[1] - W.v[0]) * rustig, groot = 1.16 - .30 * rustig, voor = barst < VAL ? Math.max(0, barst) : 9; this.v = v;
    /* hangt de camera erin of erachter, dan zie je er doorheen */
    { const s = Math.sin(B.h), q = Math.cos(B.h), cx = (c.x - B.x) * q - (c.z - B.z) * s, cz = (c.x - B.x) * s + (c.z - B.z) * q, d = cz - this.ver(c.y, v), k = Math.abs(cx) < BR + 1.25 && c.y < B.mid ? glad(1.7, .5, d) : 0; this.dicht += (k - this.dicht) * (1 - Math.exp(-9 * dt)); const m = this.m.material; m.uniforms.dicht.value = 1 - .93 * this.dicht; m.depthWrite = this.dicht < .3; this.m.renderOrder = this.dicht < .3 ? 1 : 6; }
    const P = this.m.geometry.attributes.position, UV = this.m.geometry.attributes.uv, WI = this.m.geometry.attributes.wit, loop = t / DT, heel = Math.floor(loop), deel = loop - heel;
    for (let j = 0; j <= N; j++) {
      const id = j - heel; let tau = -W.binnen + (j - 1 + deel) * DT; tau = klem(tau, -W.binnen, VAL); const neus = voor < 9 ? klem(1 - (voor - tau) / .17, 0, 1) : 0, kop = neus * neus * (3 - 2 * neus), rond = Math.sqrt(Math.max(.02, 1 - neus * neus)), over = tau > voor; if (over) tau = voor; /* de voorkant is nog niet beneden: de rest zit in de punt */
      const u = klem(tau / VAL, 0, 1), s = 20 * Math.max(0, tau), L = Math.hypot(v, s), ny = v / L, nz = s / L, br = (BR - .12 * BR * Math.sin(Math.PI * u)) * (over ? 0 : rond) * (.86 + .14 * groot), dik = ((tau < 0 ? B.dik : B.dik * (1 - .405 * u + .297 * u * u)) * (1 + .9 * (1 - rustig))) * (over ? 0 : rond); this.weg(tau, v, _p); _p.y += .45 * (1 - rustig) * (1 - u); /* als het barst komt er veel meer uit */
      for (let i = 0; i <= M; i++) {
        const o = i % M, a = o / M * TAU, r = draad(id * .13, o), r2 = .8 * draad(id * .19 + 40, o + 50) + .2 * hs(id * 3.7 + o * 9.1), x = Math.cos(a) * br * (.93 + .12 * r2), h = Math.sin(a) * dik * (.70 + .60 * r) + (r2 - .5) * .20 * (over ? 0 : 1), bol = laag(x) - laag(0), k = j * (M + 1) + i; let y = _p.y + h * ny + bol * (.95 - .75 * u), z = _p.z + h * nz + (r - .5) * .30 * u + kop * .55 * (r2 - .3) * (over ? 0 : 1); /* de punt is rond, met tongen eruit */ if (tau < .05) y = Math.max(y, laag(x) + .05); if (tau <= 0) y = Math.min(y, B.mid); P.setXYZ(k, _p.x + x, Math.max(W.voet - .25, y), z);
        UV.setXY(k, i / M, id * .26); WI.setX(k, klem(.55 * (r - .4) + .50 * u * u * u + .34 * kop + .05 * (1 - rustig), -.5, 1));
      }
    }
    P.needsUpdate = UV.needsUpdate = WI.needsUpdate = true;
    /* druppels die naast en voor de straal meevallen, en wat er aan de voet omhoog spat */
    const D = this.drup, wild = 1 - .55 * rustig, voet = this.ver(W.voet, v), er = glad(VAL - .05, VAL + .2, barst); _q.identity();
    for (let i = 0; i < DRUP; i++) { const T0 = .55 + .4 * hs(i + 3), q = (t + hs(i * 5.3) * 9) / T0, u = q - Math.floor(q), e = i + Math.floor(q) * 13.7, tau = hs(e) * VAL * .8 - .06 + u * T0 * .75; if (tau > voor + .04 || tau > VAL) { D.setMatrixAt(i, NUL); continue; } this.weg(Math.max(tau, 0), v, _p); const k = hs(e + 5) * 2 - 1, r = hs(e + 9); _p.x += k * (BR * .915 + 1.5 * u * r * wild); _p.y += laag(klem(k * BR * .915, -BR, BR)) - laag(0) + (.35 + 1.5 * r * wild) * u * (1.25 - u) * 1.6; _p.z += .35 + (.5 + 2.2 * hs(e + 7) * wild) * u; { const g = (.55 + 1.1 * hs(e + 2)) * (1.05 - u * .6) * (1 - this.dicht); _s.set(g, g * (1 + 9 * Math.max(0, tau)), g); } D.setMatrixAt(i, _m.compose(_p, _q, _s)); }
    for (let i = 0; i < SPAT; i++) { const T0 = .42 + .34 * hs(i + 31), q = (t + hs(i * 2.9 + 1) * 9) / T0, u = q - Math.floor(q), e = i + Math.floor(q) * 7.9; if (hs(e + 1) > er) { D.setMatrixAt(DRUP + i, NUL); continue; } const h = (hs(e + 3) - .5) * 2.6, r = (.5 + 2.6 * hs(e + 4)) * (.6 + .7 * wild), op = (2.2 + 4.2 * hs(e + 6)) * (.62 + .55 * wild); _p.set((hs(e + 8) * 2 - 1) * BR * .915 + Math.sin(h) * r * u, W.voet + .05 + op * u * T0 - 10 * (u * T0) ** 2, voet + .25 + Math.cos(h) * r * u); if (_p.y < W.voet) { D.setMatrixAt(DRUP + i, NUL); continue; } _s.setScalar((.8 + 1.4 * hs(e + 2)) * (1.1 - u * .5)); D.setMatrixAt(DRUP + i, _m.compose(_p, _q, _s)); }
    D.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < BOL; i++) { const T0 = .8 + .7 * hs(i + 61), q = (t + hs(i * 4.1 + 2) * 9) / T0, u = q - Math.floor(q), e = i + Math.floor(q) * 5.3, k = Math.sin(Math.PI * Math.sqrt(u)) * er * (.20 + .30 * hs(e + 5)) * (.85 + .5 * wild); _p.set((hs(e) * 2 - 1) * (BR * .85 + .7 * u), W.voet + .02 + k * .18, voet - .1 + (.2 + 1.3 * hs(e + 3)) * u); _q.setFromEuler(_e.set(hs(e + 1) * 6, hs(e + 2) * 6, 0)); this.bol.setMatrixAt(i, k > .01 ? _m.compose(_p, _q, _s.set(k * 1.25, k * .72, k)) : NUL); } this.bol.instanceMatrix.needsUpdate = true;
    if (er > .5 && (this.kringT -= dt) < 0) { this.kringT = .30 + .15 * Math.random(); const x = (Math.random() - .5) * 1.22 * BR, z = voet + .5 + Math.random() * .6, s = Math.sin(B.h), q = Math.cos(B.h); this.S.rbeeld.voet.erbij({ soort: 2, x: B.x + x * q + z * s, y: ONDIEP + .03, z: B.z - x * s + z * q, T: 1.7, s: (3.4 + Math.random() * 2) * (.4 + .2 * BR), k: .8 }); }
  }
}
