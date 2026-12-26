// De sfeer in de kamer van de Enraged Robo Croc: alles klopt als een hart, steeds sneller en roder per ronde. Gloeiende snippers stijgen op, er springen vonken uit de wanden, en als hij brult of neerplonst flitst het licht en valt er gruis uit het plafond.
// Alleen beeld, geen regels: niets hiervan raakt je. Hoort bij woestbeeld.js, dat stap(), brul(), dreun() en wis() aanroept. Het licht loopt via rbeeld.lampPuls (rioollicht.js) en neonM.puls (neon.js): er komen geen lampen bij.
import * as T from 'three';
import { KAMERS, WATER } from './rioolkaart.js';
import { TAU, _a, _b, klem, v3 } from './rioolbak.js';
import { kl as hoor } from './krokogeluid.js';
const C = KAMERS.baas, los = k => (Math.random() * 2 - 1) * k, NMIST = 16;
// per ronde: slagen per tel, hoe diep het licht mee klopt, hoeveel snippers, en om de hoeveel tellen er een vonk uit de wand springt (0 = nooit)
export const SFEER = { slag: [.85, 1.1, 1.4, 1.8], diep: [.10, .16, .24, .32], as: [30, 70, 120, 190], vonk: [0, 3.2, 1.7, .9], gruis: 22, flits: .9 /* zo snel dooft de flits van een brul */, uit: .16 /* zo lang valt het licht weg als hij neerplonst */ };
// een hartslag: boem-boem, en dan stil. u loopt van 0 tot 1
const slag = u => Math.exp(-(((u - .10) / .055) ** 2)) + .62 * Math.exp(-(((u - .30) / .065) ** 2));

export class WoestSfeer {
  constructor(S, plek) {
    this.S = S; this.plek = plek; this.u = 0; this.flits = 0; this.donker = 9; this.vonkT = 1; this.stootT = 2; this.L = []; const g = S.rbeeld.baasZ.g, tijd = S.rbeeld.tijd;
    /* snippers: een tekening, de hele baan zit in de shader */ { const n = SFEER.as.at(-1), p = [], q = []; for (let i = 0; i < n; i++) { const h = Math.random() * TAU, r = Math.sqrt(Math.random()) * (C.r - 1.5); p.push(C.x + Math.sin(h) * r, WATER.y, C.z + Math.cos(h) * r); q.push(Math.random(), .5 + Math.random(), Math.random() * TAU); } this.as = this.punten(g, p, q, `float u=fract(q.x+tijd*q.y*.055);vec3 w=position;w.y+=u*13.;w.x+=sin(tijd*.7*q.y+q.z)*.9*u;w.z+=cos(tijd*.6*q.y+q.z*1.7)*.9*u;a=smoothstep(0.,.08,u)*smoothstep(1.,.55,u)*(.55+.45*sin(tijd*(5.+q.y*4.)+q.z));maat=.055+.05*q.y;`, 'vec3(1.7,.42,.10)', tijd, .5); }
    /* nevel waar het water uit de leidingen neerkomt, in de volgorde waarin ze knappen */ { const p = [], q = []; for (const { p: o } of plek) for (let i = 0; i < NMIST; i++) { const h = i / NMIST * TAU + Math.random() * .4; p.push(o.x, WATER.y + .1, o.z); q.push(Math.random(), .7 + Math.random() * .6, h); } this.nevel = this.punten(g, p, q, `float u=fract(q.x+tijd*.75*q.y);vec3 w=position;float r=.25+1.7*u*q.y;w.x+=sin(q.z)*r;w.z+=cos(q.z)*r;w.y+=(1.5*q.y)*4.*u*(1.-u)*.55;a=.26*smoothstep(0.,.10,u)*(1.-u);maat=.45+1.1*u;`, 'vec3(1.,.72,.66)', tijd, 0); }
    /* gruis uit het plafond */ this.gruis = new T.InstancedMesh(new T.BoxGeometry(1, .7, .85), new T.MeshStandardMaterial({ color: '#4c4644', roughness: .9, flatShading: true }), SFEER.gruis); this.gruis.frustumCulled = false; this.gruis.count = 0; this.gruis.visible = false; g.add(this.gruis); this.O = new T.Object3D();
  }
  // punten die op de grafische kaart bewegen. code zet w (de plek), a (hoe fel) en maat (in meters); hard = een scherpe stip, 0 = een zachte wolk
  punten(g, p, q, code, kleur, tijd, hard) {
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setAttribute('q', new T.Float32BufferAttribute(q, 3)); b.setDrawRange(0, 0); const m = new T.Points(b, new T.ShaderMaterial({ uniforms: { tijd, sterk: { value: 1 }, h: { value: 400 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      vertexShader: `uniform float tijd,h;attribute vec3 q;varying float a;void main(){float maat;${code}vec4 v=viewMatrix*vec4(w,1.);a*=smoothstep(${hard?"2.,6.":"1.2,3.5"},-v.z);gl_Position=projectionMatrix*v;gl_PointSize=clamp(maat*h/max(-v.z,.1),1.,${hard?"7.":"220."});}`,
      fragmentShader: `uniform float sterk;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,${hard.toFixed(2)},r);gl_FragColor=vec4(${kleur}*k*a*sterk,1.);\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 6; g.add(m); return m;
  }
  zet(m, n) { m.visible = n > 0; m.geometry.setDrawRange(0, n); }
  brul() { this.flits = 1; this.val(7); }
  dreun() { this.donker = 0; this.val(12); }
  // gruis valt nooit vlak bij jou of de camera: het is alleen om te zien
  val(n) { const { S } = this, c = S.camera.position; for (let i = 0; i < n && this.L.length < SFEER.gruis; i++) { const h = Math.random() * TAU, r = 3 + Math.sqrt(Math.random()) * (C.r - 5), x = C.x + Math.sin(h) * r, z = C.z + Math.cos(h) * r; if (Math.hypot(x - S.p.x, z - S.p.z) < 2.6 || Math.hypot(x - c.x, z - c.z) < 2.6) continue; this.L.push({ p: v3(x, C.hoog - .6 - Math.random(), z), v: -Math.random() * 2, w: -Math.random() * .7, r: v3(los(5), los(5), los(5)), h: v3(los(3), los(3), los(3)), s: .10 + Math.random() * .20 }); } }
  wis() { const B = this.S.rbeeld; this.flits = 0; this.donker = 9; this.L.length = 0; this.gruis.count = 0; this.gruis.visible = false; this.zet(this.as, 0); this.zet(this.nevel, 0); B.lampPuls = 1; if (B.neonM?.uniforms.puls) B.neonM.uniforms.puls.value = 1; }
  // k = hoe rood de kamer is (0 tot 1), ronde 0 tot 3, lek = hoeveel leidingen er stuk zijn, wild = hoe wild het water is, leeft = zijn hart klopt nog: daarna staat het licht stil
  stap(dt, k, ronde, lek, wild, leeft) {
    const { S } = this, B = S.rbeeld, n = klem(ronde, 0, 3), mee = klem(k * 3, 0, 1); this.u = (this.u + dt * SFEER.slag[n]) % 1; this.flits = Math.max(0, this.flits - dt * SFEER.flits); this.donker += dt; const h = S.innerHeight_ ?? innerHeight; for (const m of [this.as, this.nevel]) m.material.uniforms.h.value = h / (2 * Math.tan((S.camera.fov || 50) * Math.PI / 360));
    const s = slag(this.u), d = this.hart = (this.hart ?? 0) + (SFEER.diep[n] * mee * leeft - (this.hart ?? 0)) * (1 - Math.exp(-3 * dt)), weg = this.donker < SFEER.uit ? .12 : this.donker < SFEER.uit + .10 ? .75 : this.donker < SFEER.uit + .24 ? .30 : 1, p = (1 + d * (1.5 * s - .45) + .8 * this.flits ** 2) * weg; B.lampPuls = p; if (B.neonM?.uniforms.puls) B.neonM.uniforms.puls.value = 1 + (p - 1) * 1.25;
    this.zet(this.as, Math.round(SFEER.as[n] * mee)); this.zet(this.nevel, lek * NMIST);
    if (SFEER.vonk[n] && !S.riool.film && leeft && (this.vonkT -= dt) < 0) { this.vonkT = SFEER.vonk[n] * (.5 + Math.random()); const a = Math.random() * TAU, q = lek && Math.random() < .45 ? _a.copy(this.plek[Math.floor(Math.random() * lek)].p) : _a.set(C.x + Math.sin(a) * (C.r - .7), 2 + Math.random() * 5, C.z + Math.cos(a) * (C.r - .7)); S.vonk.spat(q, { x: (C.x - q.x) * .05, y: -.2, z: (C.z - q.z) * .05 }, 12, 1.3); if (Math.random() < .5) hoor(S, 'N04', .20, { x: q.x, y: q.y, z: q.z }, null, { ver: 10 }); }
    if (wild > .3 && !S.riool.film && (this.stootT -= dt) < 0) { this.stootT = 2 + Math.random() * 1.8; const a = Math.random() * TAU; B.stootGolf(C.x + Math.sin(a) * (C.r - 3), C.z + Math.cos(a) * (C.r - 3), .24 * wild); }
    if (n >= 2 && Math.random() < dt * .35) this.val(1); const O = this.O; for (let i = this.L.length - 1; i >= 0; i--) { const q = this.L[i]; if ((q.w += dt) < 0) continue; q.v -= 15 * dt; q.p.y += q.v * dt; q.h.addScaledVector(q.r, dt); const y = B.hoog(q.p.x, q.p.z); if (q.p.y < y) { for (let j = 0; j < 5; j++) B.spet(_a.set(q.p.x, y + .05, q.p.z), _b.set(los(1.4), 2 + Math.random() * 2, los(1.4)), .9); this.L.splice(i, 1); } }
    let i = 0; for (const q of this.L) { if (q.w < 0) continue; O.position.copy(q.p); O.rotation.set(q.h.x, q.h.y, q.h.z); O.scale.setScalar(q.s); O.updateMatrix(); this.gruis.setMatrixAt(i++, O.matrix); } this.gruis.count = i; this.gruis.visible = i > 0; if (i) this.gruis.instanceMatrix.needsUpdate = true;
  }
}
