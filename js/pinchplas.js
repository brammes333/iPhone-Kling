// Het groene stroompje in het kanaal, voor de pootjes van Pinch: waar het loopt, en de kringen en druppels als hij erdoorheen rent (de film van het neerstorten, schipneer.js). Het water ligt WATER = 7 cm boven de bodem en is dicht: wie erin staat moet er dus ook iets mee doen, anders steken zijn poten er zomaar doorheen.
// Alleen beeld, alles samen een tekenopdracht. Alles in maten van de stad.
import * as T from 'three';
import { BODEM } from './stadkaart.js';
import { PLEK, water } from './bruglijn.js';
export const WATER = .07;
const N = 40, STUK = 252 / 70, rand = (i, s) => PLEK.z - water(-126 + i * STUK - PLEK.x, s), _m = new T.Matrix4();
// staat deze plek in het stroompje? marge = zoveel meter binnen de rand. Dezelfde stukjes als het water zelf (kanaal_ in stadstraat.js)
export function inStroom(x, z, marge = 0) { const u = (x + 126) / STUK, i = Math.floor(u), f = u - i, a = [1, -1].map(s => rand(i, s) * (1 - f) + rand(i + 1, s) * f); return z > Math.min(...a) + marge && z < Math.max(...a) - marge; }

export class PinchPlas {
  constructor(g) {
    this.lijst = []; const v = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.A = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.A.setUsage(T.DynamicDrawUsage); v.setAttribute('A', this.A);
    this.m = new T.InstancedMesh(v, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute vec4 A;varying vec4 a;varying vec2 m;void main(){a=A;m=vec2(uv.x-.5,uv.y-.5)*A.w;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,
      /* a = leeftijd (0 tot 1), soort (0 = kringen, 1 = een vlek schuim waar zijn poot neerkomt), sterkte, grootte in meters */
      fragmentShader: `varying vec4 a;varying vec2 m;
float ring(float r,float R,float d){float w=max(fwidth(r)*1.2,d);return smoothstep(w,0.,abs(r-R));}
void main(){float u=a.x,r=length(m),o=1.-(1.-u)*(1.-u),h=atan(m.y,m.x),R=.05+a.w*.40*o+.010*sin(h*3.+a.w*40.),na=(1.-u)*(1.-u*.3),l,d=0.;
if(a.y<.5){l=(ring(r,R,.020)+.65*ring(r,R*.62,.016)*step(.10,u)+.35*ring(r,R*.34,.012)*step(.24,u))*na;d=ring(r,R*.88,.040)*.5*na;}
else{float g=.5+.5*sin(m.x*97.+m.y*41.)*sin(m.y*83.-m.x*57.);l=smoothstep(.055+.10*o,.02,r+.03*g)*(1.-u)*(.45+.55*g);}
float k=clamp(max(l,d),0.,1.)*a.z;if(k<.01)discard;gl_FragColor=vec4(mix(vec3(.050,.070,.045),vec3(.60,.62,.42),clamp(l*1.5,0.,1.)),k*.62);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }), N); this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.count = 0; g.add(this.m);
  }
  leeg() { this.lijst.length = 0; this.m.count = 0; }
  erbij(soort, x, z, s, k, T_) { if (this.lijst.length >= N) this.lijst.shift(); this.lijst.push({ t: 0, soort, x, z, s, k, T: T_ }); }
  // een poot komt neer in het water. hard = 0 tot 1. Geeft terug of het daar nat is
  poot(x, z, hard) { if (!inStroom(x, z, .04)) return false; this.erbij(0, x, z, .55 + 1.0 * hard, .75 + .25 * hard, .8 + .5 * hard); this.erbij(1, x, z, .5, 1, .35 + .2 * hard); return true; }
  stap(dt) {
    const L = this.lijst; if (!L.length && !this.m.count) return; for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t >= L[i].T) L.splice(i, 1); }
    this.m.count = L.length; L.forEach((q, i) => { this.m.setMatrixAt(i, _m.makeScale(q.s, 1, q.s).setPosition(q.x, BODEM + WATER + .008 + .0006 * i, q.z)); this.A.setXYZW(i, q.t / q.T, q.soort, q.k, q.s); }); this.m.instanceMatrix.needsUpdate = this.A.needsUpdate = true;
  }
}
