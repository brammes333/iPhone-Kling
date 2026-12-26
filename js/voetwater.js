// Voetstappen in het riool: een afdruk van schuim met kringen in ondiep water, en natte voetstappen op alles wat droog is. Alleen beeld. Alles samen is een tekenopdracht.
import * as T from 'three';
import { BUIS, BUIZEN, KAMERS, ONDIEP } from './rioolkaart.js';
import { langsBuis } from './riool.js';
import { opVlot, vanVlot } from './vlot.js';
const N = 72, klem = (x, a, b) => Math.max(a, Math.min(b, x)), OP = new T.Vector3(0, 1, 0), BREED = Math.sqrt(BUIS.R ** 2 - (BUIS.cy - BUIS.water) ** 2);
const _p = new T.Vector3(), _v = new T.Vector3(), _n = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _r = new T.Quaternion(), _m = new T.Matrix4();
const WATER = 0, NAT = 1, KRING = 2; // afdruk met kringen, natte voetstap, alleen kringen

// hoe hoog het ondiepe water op deze plek staat, of null als het er droog is
export function ondiep(x, z) {
  for (const n of ['muis', 'vleermuis']) if (Math.hypot(x - KAMERS[n].x, z - KAMERS[n].z) < KAMERS[n].r) return ONDIEP;
  for (const B of BUIZEN) { const { langs, zij } = langsBuis(B, { x, z }); if (langs > 0 && langs < B.l && Math.abs(zij) < BREED && !B.gaten.some(g => langs > g[0] - .1 && langs < g[1] + .1)) return B.y + BUIS.water; }
  return null;
}

export class VoetWater {
  constructor(beeld) {
    this.b = beeld; this.lijst = []; this.voet = { Left: { stap: -1, nat: 0 }, Right: { stap: -1, nat: 0 } }; this.spoorT = 0; this.muisT = new Map();
    const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.A = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.A.setUsage(T.DynamicDrawUsage); g.setAttribute('A', this.A);
    this.m = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute vec4 A;varying vec4 a;varying vec2 m;void main(){a=A;m=vec2(uv.x-.5,uv.y-.5)*A.w;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      /* a = leeftijd (0 tot 1), soort, sterkte, grootte in meters. m = plek in meters vanaf het midden van de voet, m.y is naar voren */
      fragmentShader: `varying vec4 a;varying vec2 m;
float voet(vec2 p){float b=length((p-vec2(0.,.085))/vec2(.070,.105))-1.,h=length((p-vec2(0.,-.085))/vec2(.052,.062))-1.,t=length((p-vec2(0.,-.01))/vec2(.034,.09))-1.;return min(min(b,h),t);}
float ring(float r,float R,float d){float w=max(fwidth(r)*1.2,d);return smoothstep(w,0.,abs(r-R));}
void main(){float u=a.x,v=voet(m),aa=max(fwidth(v),.06);
if(a.y>.5&&a.y<1.5){float k=smoothstep(aa,-aa,v)*a.z*(1.-u*u);if(k<.01)discard;gl_FragColor=vec4(.010,.030,.036,k*.85);}
else{float z=a.y<.5?min(1.,u*1.9):u,r=length(m),o=1.-(1.-z)*(1.-z),R=.10+a.w*.40*o,na=(1.-z)*(1.-z*.3);float l=ring(r,R,.030)+.62*ring(r,R*.64,.024)*step(.10,z)+.32*ring(r,R*.36,.018)*step(.24,z),don=ring(r,R*.90,.055)*.55;
float ruw=.72+.28*sin(m.x*61.+m.y*37.)*sin(m.y*53.-m.x*29.),f=a.y<.5?smoothstep(aa,-aa,voet(m/(1.+u*.35)))*smoothstep(.96,.30,u)*ruw:0.;
float licht=max(l*na*.62,f),k=clamp(max(licht,don*na*.6),0.,1.)*a.z;if(k<.01)discard;vec3 c=mix(vec3(.012,.06,.07),vec3(.46,.86,.82),clamp(licht*1.5,0.,1.));gl_FragColor=vec4(c,k);}
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }), N); this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.count = 0; beeld.g.add(this.m);
  }
  wis() { this.lijst.length = 0; for (const v of Object.values(this.voet)) { v.nat = 0; v.stap = -1; } }
  erbij(q) { if (this.lijst.length >= N) this.lijst.shift(); this.lijst.push({ t: 0, yaw: 0, n: null, ...q }); }
  // een kring met druppels, bijvoorbeeld bij landen. k = hoe hard (0 tot 1)
  plons(x, z, k, yaw = 0) { const y = ondiep(x, z); if (y === null) return false; this.erbij({ soort: KRING, x, y: y + .028, z, T: 1.1 + .7 * k, s: 1.6 + 3.2 * k, k: 1 }); this.erbij({ soort: KRING, x, y: y + .030, z, T: .9 + .5 * k, s: 1 + 2 * k, k: .9 }); this.b.plons(_p.set(x, y, z), .25 + .75 * k, .25); return true; }
  druppels(x, y, z, vx, vz, n) { const s = Math.hypot(vx, vz) || 1; for (let i = 0; i < n; i++) { const a = (Math.random() - .5) * 2.4, c = Math.cos(a), d = Math.sin(a), r = .5 + Math.random() * .5 * s * .32; this.b.spet(_p.set(x + (Math.random() - .5) * .16, y + .03, z + (Math.random() - .5) * .16), _v.set((-vx / s * c + vz / s * d) * r + vx * .28, 1.2 + Math.random() * (1.1 + s * .20), (-vz / s * c - vx / s * d) * r + vz * .28), .38 + Math.random() * .42); } }
  zag(e, held) { // landen, afzetten, zwemmen
    if (e.t === 'zwem' && (e.deel === 'slag' || e.deel === 'uit')) { const y = e.pos.y; this.erbij({ soort: KRING, x: e.pos.x, y: y + .06, z: e.pos.z, T: 1.6, s: 4.2, k: 1 }); this.b.plons(_p.set(e.pos.x, y, e.pos.z), .5, .3); }
    const p = held.pos(); if (e.t === 'land') this.plons(p.x, p.z, klem((e.kracht - 2) / 11, .12, 1)); else if (e.t === 'sprong' || e.t === 'super') this.plons(p.x, p.z, e.t === 'super' ? .8 : .22); else if (e.t === 'dash') this.plons(p.x, p.z, .5);
  }
  stap(dt, fig, held, robots) {
    const v = held.snel(), vh = Math.hypot(v.x, v.z), p = held.pos();
    for (const k of ['Left', 'Right']) {
      const f = fig.voeten.f[k], q = this.voet[k]; if (q.stap < 0) { q.stap = f.stap; continue; } if (f.stap === q.stap || f.st !== 'staat') continue; q.stap = f.stap; if (!held.opGrond) continue; const w = ondiep(f.p.x, f.p.z);
      if (w !== null && f.p.y < w + .02) { const h = klem(vh / 7.5, 0, 1.3); this.erbij({ soort: WATER, x: f.p.x, y: w + .032, z: f.p.z, yaw: f.yaw, T: 2.6 + .4 * h, s: 1.0 + 1.3 * h, k: .85 + .15 * h }); if (vh > 2) this.druppels(f.p.x, w, f.p.z, v.x, v.z, Math.round(2 + 7 * h)); q.nat = 1; }
      else if (q.nat > .12) { const P = held.grond?.vlot || null, l = P ? vanVlot(P, f.p) : null; this.erbij({ soort: NAT, x: f.p.x, y: f.p.y + .012, z: f.p.z, yaw: f.yaw, n: P ? null : { ...f.n }, T: 4 + 3 * q.nat, s: .5, k: q.nat, P, l, y0: P?.yaw || 0 }); q.nat *= .80; }
    }
    // zwemmen: een kring en spetters bij elke haal, en druipen als hij eruit klimt
    { const z = held.zwem, W = fig.zw; if (z && z.t > .3) { const y = (z.w.soort === 'baas' ? this.b.hoog(p.x, p.z) : z.w.y) + .035, f = z.lig > .4 ? W.f : (W.t * .45) % 1; if (f < (this.zwF ?? 0)) { const s = Math.hypot(z.vx, z.vz); this.erbij({ soort: KRING, x: p.x + held.kijk.x * .35 * z.lig, y, z: p.z + held.kijk.z * .35 * z.lig, T: 1.7, s: 1.8 + .7 * s, k: .9 }); if (s > 1.2) this.druppels(p.x + held.kijk.x * .5, y, p.z + held.kijk.z * .5, z.vx, z.vz, z.slagT < .5 ? 12 : 4); } this.zwF = f; this.voet.Left.nat = this.voet.Right.nat = 1; } if (held.mantel?.zwem && (this.druipT = (this.druipT || 0) + dt) > .05) { this.druipT = 0; this.b.spet(_p.set(p.x + (Math.random() - .5) * .5, p.y - .3 + Math.random() * .7, p.z + (Math.random() - .5) * .5), _v.set((Math.random() - .5) * .6, -.4, (Math.random() - .5) * .6), .4 + Math.random() * .4); } }
    // rollen en dashen trekken een spoor
    if ((held.rolT > 0 || held.dashT > 0) && held.opGrond && vh > 3 && (this.spoorT += dt) > .07) { this.spoorT = 0; const w = ondiep(p.x, p.z); if (w !== null) { this.erbij({ soort: KRING, x: p.x, y: w + .030, z: p.z, T: .9, s: 1.7, k: .8 }); this.druppels(p.x, w, p.z, v.x, v.z, 7); } }
    // de muizen maken ook kringen
    for (const C of robots?.cirkels || []) if (C.id === 'rioolmuis' && C.aan) for (const o of C.robots) { if (o.stuk > 0) continue; const s = o.rb.linvel(), q = o.rb.translation(), l = Math.hypot(s.x, s.z), t = (this.muisT.get(o) || 0) + dt * l; if (t > .75 && q.y < .7) { this.muisT.set(o, 0); if (ondiep(q.x, q.z) !== null) this.erbij({ soort: KRING, x: q.x, y: ONDIEP + .026, z: q.z, T: 1, s: 1.1, k: .55 }); } else this.muisT.set(o, Math.min(t, .8)); }
    const L = this.lijst; for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t >= L[i].T) L.splice(i, 1); }
    this.m.count = L.length; L.forEach((q, i) => { let yaw = q.yaw; _p.set(q.x, q.y, q.z); if (q.P) { const w = opVlot(q.P, q.l); _p.set(w.x, w.y + .012, w.z); yaw += q.P.yaw - q.y0; } _q.setFromAxisAngle(OP, yaw + Math.PI); if (q.n) _q.premultiply(_r.setFromUnitVectors(OP, _n.set(q.n.x, q.n.y, q.n.z))); this.m.setMatrixAt(i, _m.compose(_p, _q, _s.set(q.s, 1, q.s))); this.A.setXYZW(i, q.t / q.T, q.soort, q.k, q.s); }); if (L.length) { this.m.instanceMatrix.needsUpdate = this.A.needsUpdate = true; }
  }
}
