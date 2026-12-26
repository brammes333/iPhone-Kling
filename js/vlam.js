// Boosters. Elke vlam komt uit een mondstuk aan zijn lijf en wijst precies tegenovergesteld aan waar hij heen geduwd wordt.
// Verloop: ontsteken in 0,05 s met een brede stoot, dan een smalle vlam, dan uitdoven met nagloed.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, OP = v3(0, 1, 0), O = new T.Object3D(), _a = v3(), _b = v3(), _q = new T.Quaternion();
const KANT = ['Left', 'Right'];
export class Boosters { // rekent alleen: ook te draaien zonder scherm
  constructor(L, held, raak) {
    this.L = L; this.h = held; this.raak = raak; this.m = {}; const P = L.plek0, m = (n, bot, p, kant) => { this.m[n] = { n, bot, r: p.sub(P[bot]), kant, k: 0, wil: 0, t: 9, uitT: 9, na: 0, br: 1, l: 0, vol: 0, p: v3(), d: v3(0, -1, 0), raakt: null, zaad: Object.keys(this.m).length * 1.7 }; };
    for (const k of KANT) { const s = k === 'Left' ? 1 : -1, V = P[k + 'Foot'], B = P[k + 'LowerLeg']; m('knie' + k, k + 'LowerLeg', P[`Boost${k}Knee`].clone().add(v3(0, -.03, -.01)), s); m('hiel' + k, k + 'Heel', P[`Boost${k}Heel`].clone().add(v3(0, -.03, -.005)), s); m('arm' + k, k + 'UpperArm', P[`Boost${k}Arm`].clone(), s); m('zool' + k, k + 'Heel', v3(V.x, .012, V.z + .035), s); m('buiten' + k, k + 'Heel', v3(V.x + s * .062, .045, V.z + .01), s); m('kuit' + k, k + 'LowerLeg', v3(B.x + s * .062, .27, B.z + .004), s); }
    this.lijst = Object.values(this.m); this.remT = 9; this.licht = 0; this.plek = v3();
  }
  wis() { for (const q of this.lijst) { q.k = q.wil = q.na = q.vol = 0; q.t = q.uitT = 9; } this.remT = 9; }
  // welke mondstukken moeten aan, hoe hard, en welke kant op duwt hij?
  regel(fig, dt) {
    const h = this.h, t = fig.t, v = h.snel(), vh = Math.hypot(v.x, v.z), U = {}, zet = (n, k, d) => { const o = U[n]; if (!o || k > o.k) U[n] = { k, d }; }, beide = (n, k, d) => KANT.forEach(q => zet(n + q, k, d)), neer = v3(0, -1, 0), kn = s => s > 0 ? 'Left' : 'Right', tegen = (x, y, z) => v3(-x, -y, -z).normalize();
    if (h.aanval && !h.aanval.stap && !h.aanval.staand && (h.aanval.fase === 'vlucht' || h.aanval.fase === 'in')) { const d = h.aanval.zw.d || h.kijk, w = tegen(d.x, d.y || 0, d.z), k = .9 + .35 * glad(.22, .06, h.aanval.t); beide('hiel', 1.15 * k, w); beide('knie', .75 * k, w); beide('arm', .85 * k, w); } /* aan de haak op een vijand af: alles vol naar achteren */
    else if (h.klap?.fase === 'neer') { const k = h.klap.f, w = v3(-k.x * .35, 1, -k.z * .35).normalize(); beide('arm', 1.15, w); beide('kuit', .9, w); beide('hiel', .8, w); } /* de klap: vol omhoog, zo schiet hij naar beneden */
    else if (h.dashT > 0 && h.dash) {
      const q = h.dash, d = q.d, T0 = t.dash; if (q.lucht) { const w = tegen(d.x, .10, d.z); beide('hiel', 1, w); beide('arm', .75, w); beide('knie', .45, w); }
      else if (q.soort === 'zij') { const w = tegen(d.x, .12, d.z), cy = Math.cos(fig.yh), sy = -Math.sin(fig.yh), s = Math.sign(w.x * cy + w.z * sy) || 1; zet('buiten' + kn(s), 1, w); zet('kuit' + kn(s), .85, w); zet('buiten' + kn(-s), .25, w); }
      else if (q.soort === 'terug') { const w = tegen(d.x, .75, d.z); beide('zool', 1, w); beide('knie', .25, w); }
      else { const w = tegen(d.x, .30, d.z), w2 = tegen(d.x, .06, d.z), af = kn(fig.afzetVoet || 1), over = glad(.05, .11, T0); if (over < 1) zet('zool' + af, 1.1 * (1 - over), w); if (over > 0) { beide('hiel', over, w2); beide('knie', .6 * over, w2); beide('arm', .4 * over, w2); } }
    } else if (t.flip < .30) { const w = tegen(v.x, Math.max(1, v.y), v.z); beide('zool', 1.1 * glad(.30, .14, t.flip) + .1, w); }
    else if (h.superT > 0 && v.y > 1.5) { const w = tegen(v.x * .6, v.y, v.z * .6), k = t.spr < .2 ? 1.25 : .30 + .75 * glad(2, 15, v.y); beide('zool', k, w); beide('hiel', k * .55, w); }
    else if (t.dub < .26 && !h.opGrond) { const w = tegen(v.x * .4, Math.max(3, v.y), v.z * .4); beide('zool', 1.15 * glad(.26, .12, t.dub) + .05, w); }
    else if (h.zweeft) { const w = tegen(v.x * .55, 5.5, v.z * .55); beide('zool', .34, w); beide('arm', .34, w); }
    else if (h.gesprongen && !h.opGrond && t.spr < .16) { const w = tegen(v.x * .7, Math.max(2, v.y), v.z * .7); if (fig.soort.spr === 'afzet') beide('zool', 1, tegen(v.x, v.y * .6, v.z)); else if (fig.soort.spr === 'stand') beide('zool', .55, neer); else zet('zool' + kn(fig.kant.spr || 1), .85, w); }
    if (h.sprintAan && h.sprintT < .42 && h.opGrond && vh > 3) { const k = glad(.42, .16, h.sprintT), w = tegen(v.x, .12 * vh, v.z); beide('hiel', 1.1 * k, w); beide('knie', .55 * k, w); } /* de sprint begint met een stoot */
    if (h.vaartN && h.dashT <= 0 && h.rolT <= 0 && !h.sliding && vh > 11) { const n = h.vaartN, w = tegen(v.x, .10 * vh, v.z); beide('hiel', [0, .40, .62, .86][n], w); beide('knie', [0, .16, .30, .46][n], w); if (n > 2) beide('arm', .26, w); } /* na een dash in de sprint blijven ze branden: elke dash langer */
    if (h.sliding && !h.sliding.op && vh > 3) { const d = h.sliding.d, k = klem(vh / 18, .25, 1) * (.75 + .35 * glad(.25, .05, h.sliding.t)), w = v3(d.x, .16, d.z).normalize(); zet('hielRight', .95 * k, w); zet('knieRight', .55 * k, w); beide('arm', .42 * k, w); } /* de sliding: zijn vlammen wijzen naar voren en remmen mee */
    // van hoog: een korte remstoot vlak voor de grond
    if (!h.opGrond && v.y < -9.5 && !h.zweeft && h.dashT <= 0 && this.raak) { const p = h.pos(), r = this.raak(p, { x: 0, y: -1, z: 0 }, 1 - v.y * .16); if (r && (r.t - .975) / -v.y < .13 && this.remT > .4) { this.remT = 0; this.remNu = true; } } this.remT += dt; if (this.remT < .16) beide('zool', 1.05 * glad(.16, .10, this.remT) + .05, neer);
    if (h.haak?.st === 'vast' && h.haak.reelt && !h.opGrond) beide('hiel', .5, tegen(v.x, v.y, v.z)); // rennen: elke afzet krijgt een korte, kleine stoot naar achteren. Die houdt hem overeind terwijl hij zo ver voorover hangt
    { const S = fig.stoot, sp = h.opGrond && h.hadInp && h.dashT <= 0 && h.rolT <= 0 && !h.haak ? glad(5.8, 7, vh) * (1 - fig.wT) : 0; for (const k of KANT) { const f = fig.voeten.f[k], q = (this.af ??= {})[k] ??= { t: 9, st: '' }, duty = fig.voeten.duty; q.t += dt; if (sp > .3 && f.st === 'staat' && fig.voeten.loopt && f.fr > duty * .80 && f.fr < .9 && q.st !== f.stap) { q.st = f.stap; q.t = 0; S.n++; S.duur = .085; fig.stofNu.push({ p: { x: f.p.x, y: f.p.y, z: f.p.z }, k: sp }); S.stof++; } if (q.t < .085 && sp > 0) zet('hiel' + k, (.26 + .14 * glad(.085, .02, q.t)) * sp, tegen(v.x, .30 * vh, v.z)); else if (h.opGrond && vh > 5 && h.dashT <= 0 && h.rolT <= 0 && f.st === 'staat' && f.pitch > 12) zet('hiel' + k, .13, tegen(v.x, .2 * vh, v.z)); } } return U;
  }
  stap(dt, fig) {
    const L = this.L, U = this.regel(fig, dt); this.licht = 0; this.plek.set(0, 0, 0); this.cape = [];
    for (const q of this.lijst) {
      const u = U[q.n], b = L.b[q.bot]; b.getWorldQuaternion(_q).multiply(L.inv[q.bot]); q.p.copy(q.r).applyQuaternion(_q).add(_a.setFromMatrixPosition(b.matrixWorld));
      if (u) { if (q.wil <= .02 || this.h.sliding && q.d.dot(u.d) < -.2) { q.t = 0; q.d.copy(u.d); } else { q.t += dt; q.d.lerp(u.d, 1 - Math.exp(-16 * dt)).normalize(); } q.wil = u.k; q.uitT = 0; const st = u.k > .3 ? glad(-.03, .05, q.t) * (1 + .55 * glad(.16, .05, q.t)) : 1; q.k = Math.max(q.k * Math.exp(-dt / .05), q.t < 1e-6 ? u.k * .9 : u.k * st); q.br = 1 + (u.k > .3 ? 1.1 : 0) * glad(.15, .04, q.t); q.na = Math.max(q.na, Math.min(1.2, q.k)); }
      else { q.wil = 0; q.uitT += dt; q.k *= Math.exp(-dt / (.06 + .05 * Math.min(1, q.uitT / .1))); if (q.k < .012) q.k = 0; q.br += (.7 - q.br) * Math.min(1, dt * 12); q.na *= Math.exp(-dt / .32); }
      q.vol = q.l = q.k > 0 ? .10 + .62 * q.k : 0; q.raakt = null; if (q.k > .22 && this.raak) { const r = this.raak(q.p, q.d, q.vol + .12); if (r && r.t < q.vol) { q.raakt = { p: v3().copy(q.p).addScaledVector(q.d, r.t), n: r.n, over: q.vol - r.t }; q.l = Math.max(.05, r.t); } }
      if (q.k > .2) { this.licht += q.k; this.plek.addScaledVector(_a.copy(q.p).addScaledVector(q.d, Math.min(.18, q.l * .5)), q.k); this.cape.push({ x: q.p.x, y: q.p.y, z: q.p.z, dx: q.d.x, dy: q.d.y, dz: q.d.z, l: q.l + .25, k: q.k }); }
    }
    if (this.licht > 0) this.plek.divideScalar(this.licht);
  }
}
// ---- tekenen: een geslepen vlam in een keer getekend per laag, met kern en gloed
const VS = 'attribute vec3 aK;varying float h;varying float k;varying vec3 w;varying float s;uniform float t;void main(){h=position.y;k=aK.x;s=aK.z;vec3 p=position;float z=h*h;p.x+=sin(h*7.-t*46.+s)*.55*z;p.z+=cos(h*6.-t*39.+s*1.7)*.55*z;p.y*=1.+.10*sin(t*71.+s*3.);vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);w=m.xyz;gl_Position=projectionMatrix*m;}';
const FS = 'uniform float kern;varying float h;varying float k;varying vec3 w;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float f=abs(dot(n,normalize(-w)));vec3 a=mix(vec3(.10,.42,1.),vec3(.22,.80,1.),f),b=vec3(.80,.97,1.);vec3 c=mix(a,b,kern*(1.-h*.75));float o=(1.-smoothstep(.25,1.,h))*(.35+.65*f)*mix(.62,1.,kern)*clamp(k*1.6,0.,1.);gl_FragColor=vec4(c*o*(kern>.5?1.25:1.),o);}';
export class Vlammen {
  constructor(scene, b) {
    this.b = b; this.N = b.lijst.length + 48; const ringen = [[0, .42], [.10, .92], [.30, 1], [.62, .56], [1, .02]], pos = [], ix = []; for (const [y, r] of ringen) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + y * .9; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); } for (let j = 0; j < ringen.length - 1; j++) for (let i = 0; i < 5; i++) { const A = j * 5 + i, B = j * 5 + (i + 1) % 5; ix.push(A, B, A + 5, B, B + 5, A + 5); }
    this.lagen = [0, 1].map(kern => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); const aK = new T.InstancedBufferAttribute(new Float32Array(this.N * 3), 3); aK.setUsage(T.DynamicDrawUsage); g.setAttribute('aK', aK); const m = new T.InstancedMesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { t: { value: 0 }, kern: { value: kern } }, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide }), this.N); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; scene.add(m); return { m, aK, kern }; }); this.t = 0; this.stofT = 0;
  }
  stap(dt, scherf) {
    this.t += dt; this.stofT += dt; let n = 0; const zet = (p, d, l, w, k, z) => { if (n >= this.N) return; O.position.copy(p); O.quaternion.setFromUnitVectors(OP, d); for (const L of this.lagen) { const f = L.kern ? .46 : 1; O.scale.set(w * f, l * (L.kern ? .72 : 1), w * f); O.updateMatrix(); L.m.setMatrixAt(n, O.matrix); L.aK.setXYZ(n, k, 0, z); } n++; };
    for (const q of this.b.lijst) { if (q.k <= .02) continue; const w = (.016 + .034 * Math.min(1.2, q.k)) * q.br; zet(q.p, q.d, q.l, w, q.k, q.zaad);
      if (q.raakt) { const r = q.raakt, N_ = _b.set(r.n.x, r.n.y, r.n.z), l = .10 + r.over * .62, aan = Math.abs(N_.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0), X = v3().crossVectors(N_, aan).normalize(), Y = v3().crossVectors(N_, X), glij = q.d.clone().addScaledVector(N_, -q.d.dot(N_)); r.p.addScaledVector(N_, .012); for (let i = 0; i < 6; i++) { const h = i / 6 * 6.2832 + q.zaad + this.t * 3, d = v3().addScaledVector(X, Math.cos(h)).addScaledVector(Y, Math.sin(h)).addScaledVector(glij, .9).addScaledVector(N_, .16); const s = klem(d.length(), .4, 1.6); zet(r.p, d.normalize(), l * s, w * .8, q.k * .7, q.zaad + i); } if (scherf && this.stofT > .03 && q.k > .5 && N_.y > .6) { this.stofT = 0; scherf.stofje(r.p, glij, q.k); } } }
    for (const L of this.lagen) { L.m.count = n; L.m.visible = n > 0; L.m.material.uniforms.t.value = this.t; if (n) { L.m.instanceMatrix.needsUpdate = true; L.aK.needsUpdate = true; } }
  }
}
