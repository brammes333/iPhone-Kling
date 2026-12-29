// Meer ruimte voor de camera in het huis onder de brug: hetzelfde idee als in de winkel (winkelsnee.js). Het hutje is maar vijf bij drie en een halve meter, dus met zijn rug naar een wand hing de camera in zijn haar.
// Is er binnen plek genoeg, dan blijft alles zoals het was: de camera staat tegen de wand. Komt de held te dicht bij die wand, dan mag de camera er precies zo ver doorheen dat hij RUIM meter achter hem blijft, en de wand waar hij doorheen is tekenen we dan niet. De wand met de schildering blijft altijd dicht: daarachter zit het beton van de pijler.
// Ook de deur hoort hierbij. Vroeger was de deuropening voor de camera in een keer dicht of open, en dan sprong hij. Nu schuiven de wanden van de camera rustig mee als hij naar binnen of naar buiten loopt.
import * as T from 'three';
import { HUIS as H } from './brughuis.js';
import { BALK, balkHoog } from './brugbots.js';
import { klem } from './stadbak.js';
const HOOG = 1.55 /* zo hoog kijkt de camera hooguit, vanaf de vloer */, RUIM = 1.95, BOL = .24 /* zo dik is de camera (kijk.js) */, UIT = 1.9 /* zo ver mag hij hooguit buiten een wand hangen */, VER = 4.4 /* zo ver staat hij buiten achter hem */, CAM = { doorkijk: false, glad: true, klim: false }, Y = H.y;
const _c = new T.Vector3(), _h = new T.Vector3();
export class HuisSnee {
  // wanden = de botsvormen van de voorkant, de linkerkant, de deurkant en de balken onder het dak (huisBots in brugbots.js). st = de stad, huis = het huis
  constructor(plek, st, huis, wanden) {
    this.plek = plek; this.wanden = wanden; this.in = false; this.k = 0; this.f = H.z1; this.l = H.x0; this.r = H.x1; const cam = (x, y, z, m) => { const c = plek.doos(x, y, z, m, 0, CAM); c.setCollisionGroups(0); c.setEnabled(false); return c; };
    /* de wanden van de camera: hijzelf merkt er niets van. voor, links en rechts schuiven. Buiten het huis is er een plafond zo laag als de dakrand, en loopt de wand van de schildering door: anders springt hij op de hoek */ this.V = { f: cam(-6, Y + 1.5, H.z1 + .2, [12, 6, .3]), l: cam(H.x0 - .2, Y + 1.5, 3, [.3, 6, 9]), r: cam(H.x1 + .2, Y + 1.5, 3, [.3, 6, 9]) }; this.dak = [cam(-6.2, Y + 2.57, H.z1 + 1.6, [12, .3, 2.2]), cam(H.x0 - 1.4, Y + 2.57, 2.9, [2.2, .3, 5]), cam(H.x1 + 1.5, Y + 2.57, 2.9, [2.2, .3, 5]), cam(H.x0 - 1.5, Y + 1.5, H.z0 - .195, [3, 6, .4]), cam(H.x1 + 2.5, Y + 1.5, H.z0 - .195, [5, 6, .4])];
    /* de stof van de stad, met een stukje erbij dat de open wand weglaat. q = een punt in maten van het huis. Aan het begin en het eind lost hij op in stipjes, net als de brandtrappen (stadbak.js) */ const s = st.stof, g = st.huisG; g.updateMatrix(); const M = { value: new T.Matrix4().copy(g.matrix).invert() }, n = v => v.toFixed(2); this.K = { value: new T.Vector4() }; this.C = { value: new T.Vector4() }; this.H = { value: new T.Vector3() };
    const stof = this.stof = new T.ShaderMaterial({ lights: true, side: s.side, defines: { ...s.defines }, uniforms: { ...s.uniforms, sneeM: M, sneeK: this.K, sneeC: this.C, sneeH: this.H }, vertexShader: s.vertexShader, fragmentShader: s.fragmentShader.replace('void main() {', `uniform mat4 sneeM; uniform vec4 sneeK, sneeC; uniform vec3 sneeH; /* sneeK: x = voor, y = links, z = de deurkant, w = de plank boven het bed. sneeC = de camera, en hoe hard het telt. sneeH = zijn hoofd */
void main() {
  if (sneeC.w > .01) { vec3 q = (sneeM * vec4(vW, 1.)).xyz, a = q - sneeC.xyz, h = sneeH - sneeC.xyz; float e = q.y - ${n(Y)}, w = 0.; if (e > .02 && e < 2.53) {
    if (q.z > ${n(H.z1 - .22)} && q.x > ${n(H.x0 - .4)} && q.x < ${n(H.x1 + .12)}) w = sneeK.x;
    if (q.x < ${n(H.x0 + .1)} || q.x < ${n(H.x0 + .48)} && e > .85) w = max(w, sneeK.y);
    if (q.x > ${n(H.x1 - .12)} && q.x < ${n(H.x1 + .16)} && q.z < ${n(H.z1 + .14)}) w = max(w, sneeK.z);
    if (q.x < ${n(H.x0 + .48)} && q.x > ${n(H.x0 + .05)} && e > 1.25 && e < 2.2 && q.z > 1.9) w = max(w, sneeK.w); }
    /* dunne dingen vlak voor de lens: de balken onder het dak, de pijp van de kachel, de hanglamp en de palen van het balkon */ if (abs(q.y - (${n(balkHoog(0))} - .11 * q.z)) < .08 && (${BALK.map(z => `abs(q.z - ${n(z)}) < .08`).join(' || ')}) || abs(q.x + 8.1) < .14 && e > .72 && q.z > 1.1 && q.z < 1.9 || length(q.xz - vec2(-6.2, 2.5)) < .27 && e > 2.1 || abs(q.x - ${n(H.balkon)}) < .09 && e > .9) w = max(w, sneeC.w * smoothstep(1.2, .8, length(a)));
    /* en wat er precies tussen de camera en zijn hoofd zit */ float t = dot(a, h) / max(dot(h, h), .01); if (e > .5 && t > 0. && t < .8) w = max(w, sneeC.w * smoothstep(.24, .17, length(a - h * t)));
    if (w > fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) * .98 + .01) discard; }`) });
    /* vlak voor het tekenen kijken waar de camera nu echt is: een beeld te laat en je ziet de wand flitsen */ const kijk = (r, sc, c) => this.open(c); huis.vastM.material = stof; huis.vastM.onBeforeRender = kijk; for (const q of huis.lap) q.g.traverse(o => { if (o.isMesh) { o.material = stof; o.onBeforeRender = kijk; } }); for (const m of huis.raam) m.onBeforeRender = (r, sc, c) => { this.open(c); m.geometry.setDrawRange(0, this.K.value.x > .5 ? 0 : Infinity); };
  }
  // welke wanden nu open zijn: waar de camera doorheen is
  open(camera) { const k = this.k, u = this.K.value; this.C.value.w = k; if (k <= 0) { u.set(0, 0, 0, 0); return; } const c = this.plek.lok(_c.setFromMatrixPosition(camera.matrixWorld), _c); this.C.value.set(c.x, c.y, c.z, k); u.set(c.z > H.z1 - .25 ? k : 0, c.x < H.x0 + .27 ? k : 0, c.x > H.x1 - .25 ? k : 0, c.x < H.x0 + .56 ? k : 0); }
  // kijkt de camera vrij naar hem als de wanden gewoon dicht zijn? Alleen de deurkant telt: hij staat buiten of in de deur. We rekenen met de afstand die de camera buiten heeft, anders gaat het heen en weer
  vrij(p, c) { const dx = c.x - p.x, dz = c.z - p.z, l = Math.hypot(dx, dz) || 1, vx = dx / l, vz = dz / l, x = p.x + vx * VER, z = p.z + vz * VER; if (p.x > H.x1 + .3 && x > H.x1 + .3) return true; if (Math.abs(vx) < .05) return false; const d = z0 => Math.abs(z0 - 2.25) < .44; for (const e of [-.05, .05]) { const t = (H.x1 + e - p.x) / vx; if (t > 0 && t < VER && !d(p.z + vz * t)) return false; } return true; }
  zet(aan, c) {
    if (aan === this.in) return; this.in = aan; for (const w of this.wanden) w.doorkijk = aan; for (const n in this.V) this.V[n].setEnabled(aan); for (const w of this.dak) w.setEnabled(aan);
    if (aan) { /* beginnen waar de camera nu is */ this.f = klem(c.z + .4, H.z1 - .03, H.z1 + 2.2); this.l = klem(c.x - .4, H.x0 - 2.2, H.x0 + .06); this.r = klem(c.x + .4, H.x1 - .03, H.x1 + 4.6); this.leg(); }
  }
  leg() { const { f, l, r } = this.V; f.setTranslationWrtParent({ x: -6, y: Y + 1.5, z: this.f + .15 }); l.setTranslationWrtParent({ x: this.l - .15, y: Y + 1.5, z: 3 }); r.setTranslationWrtParent({ x: this.r + .15, y: Y + 1.5, z: 3 }); }
  uit() { this.zet(false); this.k = 0; }
  // elk beeld. p = de held in maten van de plek, film = er loopt een film: die heeft zijn eigen camera's, en dan is het huis gewoon heel
  stap(dt, p, camera, film) {
    const c = this.plek.lok(camera.position, _h), cam = this.plek.S.cam, thuis = p.z > H.z0 && p.z < H.z1 && p.x > H.x0 && p.y > Y - .5 && p.y < Y + 1.6;
    this.H.value.set(p.x, p.y + 1.45, p.z); if (film) { this.zet(false); this.k = 0; return; } if (!this.in) { if (thuis && (p.x < H.x1 - .05 || p.x < H.x1 + .55 && !this.vrij(p, c))) this.zet(true, c); } else if (!thuis || p.x > H.x1 + 2 || p.x > H.x1 + .15 && this.vrij(p, c)) this.zet(false);
    this.k = klem(this.k + (this.in ? dt : -dt) / .22, 0, 1); if (!this.in) return;
    /* naar buiten toe gaan de wanden vanzelf verder open */ const bij = RUIM + BOL + 2.2 * klem((p.x - H.x1 + .5) / .8, 0, 1), ga = (nu, wil) => nu + (wil - nu) * (1 - Math.exp(-(Math.abs(wil - p.x) > Math.abs(nu - p.x) ? 12 : 3.2) * dt)), gz = (nu, wil) => nu + (wil - nu) * (1 - Math.exp(-(wil > nu ? 12 : 3.2) * dt));
    this.f = gz(this.f, klem(p.z + bij, H.z1 - .03, H.z1 + UIT)); this.l = ga(this.l, klem(p.x - bij, H.x0 - UIT, H.x0 + .06)); this.r = ga(this.r, klem(p.x + bij, H.x1 - .03, H.x1 + 4.6)); this.leg();
    /* springt hij, dan gaat de camera maar een klein stukje mee omhoog: het dak is laag, en anders stoot hij daartegen en schiet hij in zijn haar */ if (p.x < H.x1) cam.look.y = Math.min(cam.look.y, this.plek.OFF.y + Y + HOOG);
  }
}
