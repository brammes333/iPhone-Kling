// De glans van Kling na de schoonmaakmachine (winkelwas.js): een dun laagje licht om zijn bol dat van kleur verschuift, een lichtstreep die eroverheen glijdt, en sterretjes die hier en daar opfonkelen. Na een paar minuten dooft hij vanzelf.
// Hij hangt aan Kling zelf (S.kling.k) en telt met de tijd van het spel mee, dus hij blijft ook als je de winkel uitloopt. Aan kling.js verandert niets.
import * as T from 'three';
import { glad } from './rioolbak.js';
const R = .14, N = 5;
function ster() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 12); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 3.2 : 31; x.lineTo(32 + Math.sin(a) * r, 32 + Math.cos(a) * r); } x.fill(); return new T.CanvasTexture(c); }
export class Glans {
  constructor(S) {
    this.S = S; this.van = this.tot = -1; const w = this.w = new T.Group();
    this.m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { t: { value: 0 }, k: { value: 0 } },
      vertexShader: 'varying vec3 vN,vV,vP;void main(){vP=normalize(position);vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
      fragmentShader: 'uniform float t,k;varying vec3 vN,vV,vP;void main(){vec3 n=normalize(vN);float f=1.-max(0.,dot(n,normalize(vV))),oog=smoothstep(.50,.74,vP.z);vec3 r=.5+.5*cos(6.283*(vec3(0.,.33,.67)+vP.y*.55+vP.x*.35+f*.7+t*.09));float s=fract(vP.y*.30+vP.x*.22-t*.30),b=pow(max(0.,1.-abs(s-.5)*7.),3.),top=pow(max(0.,dot(n,normalize(vec3(-.35,.8,.55)))),34.);gl_FragColor=vec4((mix(vec3(.75,.95,1.),r,.7)*(pow(f,2.4)*1.0+.12*(1.-oog))+vec3(.9,1.,1.)*b*.55*(1.-oog)+vec3(1.3)*top*(1.-.6*oog))*k,1.);}' });
    const b = this.bol = new T.Mesh(new T.SphereGeometry(R * 1.04, 28, 18), this.m); b.renderOrder = 6; b.onBeforeRender = () => this.stap(); w.add(b);
    const map = ster(); this.L = Array.from({ length: N }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false, color: ['#ffffff', '#c8fbff', '#ffe9b8'][i % 3] })); s.renderOrder = 8; s.scale.setScalar(.001); w.add(s); return { s, t: -i * .27, T: .6 }; }); w.visible = false;
  }
  get aan() { return this.van >= 0 && this.S.tijd < this.tot; }
  // zoveel tellen glimmen. klaar = als hij uitgaat
  begin(T_ = 170, klaar = null) { const { S } = this; S.kling.k.add(this.w); this.van = this.oud = S.tijd; this.tot = S.tijd + T_; this.klaar = klaar; this.w.visible = true; }
  stop() { this.van = this.tot = -1; this.w.visible = false; }
  stap() {
    const t = this.S.tijd, u = t - this.van, dt = Math.min(.1, Math.max(0, t - this.oud)); if (this.van < 0 || dt <= 0) return; this.oud = t; const k = glad(0, .4, u) * (1 - glad(this.tot - 9, this.tot, t)); this.m.uniforms.t.value = t; this.m.uniforms.k.value = k * (1 + 1.2 * Math.exp(-u * 1.1));
    for (const q of this.L) { q.t += dt; if (q.t > q.T) { q.t = -Math.random() * (u < 4 ? .25 : 1.5); q.T = .45 + Math.random() * .35; const a = Math.random() * Math.PI * 2, h = -.35 + Math.random() * 1.25, c = Math.sqrt(Math.max(.05, 1 - h * h * .8)); q.s.position.set(Math.sin(a) * c, h * .95, Math.cos(a) * c).normalize().multiplyScalar(R * 1.12); q.g = .10 + Math.random() * .12; q.d = Math.random() * 1.6; } const v = q.t < 0 ? 0 : Math.sin(Math.PI * q.t / q.T); q.s.scale.setScalar(Math.max(.001, v * v * (q.g || .1) * (u < 4 ? 1.7 : 1))); q.s.material.rotation = (q.d || 0) + q.t * 1.4; q.s.material.opacity = k * Math.min(1, v * 1.5); }
    if (t >= this.tot) { this.van = -1; this.m.uniforms.k.value = 0; for (const q of this.L) q.s.material.opacity = 0; this.klaar?.(); this.klaar = null; }
  }
}
