// Wat je ziet als je uit het riool kijkt: de echte stad, precies vanaf de plek waar je er straks uit rent (de eigenaar, 31 december 2026: eerst stond hier een eigen, getekend kanaal met groen water en andere gebouwen).
// De stad zelf ligt in een andere wereld met eigen licht, dus hier hangt een plaat ervan: uitzichtfoto.js, gemaakt door tests/uitzichtfoto.mjs (opnieuw draaien als het kanaal bij de mond verandert). De plaat ligt over de vorm van het echte kanaal (bruglijn.js): bodem, schuine wanden, kade en lucht. Daardoor schuift alles goed langs elkaar als je naar buiten loopt.
// Alleen beeld. 0 = de opening van de buis, z = ervan af, x = links als je naar buiten kijkt, de bodem ligt op VLOER.
import * as T from 'three';
import { LIJN, punt } from './bruglijn.js';
import { PLAAT } from './uitzichtfoto.js';
const G = Math.PI / 180;
/* de plaat: genomen op ooghoogte in het midden van de mond, zoveel naar opzij, naar onderen en naar boven. top = hoe fel wit is */ export const FOTO = { oog: 1.72, zij: 62 * G, onder: -52 * G, boven: 54 * G, b: 2048, h: 1750, top: 2 };
const VLOER = .10, MID = 1.3, E = LIJN.eind, VER = 170, N0 = punt(MID, E), VOOR = (p => [p[0] - N0[0], p[2] - N0[2]])(punt(MID, E - 1));
/* van het echte kanaal (opzij, meter, hoogte) naar hier */ const hier = (u, z, y) => { const p = punt(u, z, y), a = p[0] - N0[0], b = p[2] - N0[2]; return [a * VOOR[1] - b * VOOR[0], y + VLOER, a * VOOR[0] + b * VOOR[1]]; };
const VERT = `varying vec3 r; uniform vec3 oog; void main() { r = position - oog; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const FRAG = `varying vec3 r; uniform sampler2D plaat; uniform vec3 kl; uniform vec4 maat; uniform float top;
void main() { vec3 d = normalize(r); vec2 u = vec2(.5 - atan(d.x, d.z) / (2. * maat.x), (asin(clamp(d.y, -1., 1.)) - maat.y) / (maat.z - maat.y)); vec3 c = pow(texture2D(plaat, clamp(u, .002, .998)).rgb, vec3(2.2)) * top; gl_FragColor = vec4(c * kl, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export class Uitzicht {
  constructor(S, g, op) {
    this.S = S; this.t = 0; this.w = new T.Group(); this.w.position.copy(op); g.add(this.w); const tx = this.tx = new T.Texture(); tx.colorSpace = T.NoColorSpace; tx.generateMipmaps = false; tx.minFilter = tx.magFilter = T.LinearFilter; const im = new Image(); im.onload = () => { tx.image = im; tx.needsUpdate = true; S.ren?.initTexture?.(tx); }; im.src = PLAAT;
    this.stof = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, fog: false, uniforms: { plaat: { value: tx }, kl: { value: new T.Color(1, 1, 1) }, oog: { value: new T.Vector3(0, VLOER + FOTO.oog, .15) }, maat: { value: new T.Vector4(FOTO.zij, FOTO.onder, FOTO.boven, 0) }, top: { value: FOTO.top } } });
    const m = this.beeld = new T.Mesh(this.vorm(), this.stof); m.frustumCulled = false; m.matrixAutoUpdate = false; this.w.add(m); this.lichtjes();
  }
  // hoe fel het buiten is voor je ogen: van diep in de donkere buis is het een verblindend gat, en vlak bij de opening zie je de stad (1 = gewoon)
  fel(k) { const u = k - 1; this.stof.uniforms.kl.value.setRGB(k, k * (1 + .14 * u), k * (1 + .42 * u)); }
  // de vorm waar de plaat op ligt: het kanaal tot voorbij de bocht, en daarachter een grote schaal
  vorm() {
    const P = [], ix = [], rij = [[-90, LIJN.h], [LIJN.u0 - LIJN.wand, LIJN.h], [LIJN.u0, 0], [-6, 0], [MID, 0], [9, 0], [LIJN.u1, 0], [LIJN.u1 + LIJN.wand, LIJN.h], [90, LIJN.h]], Z = [E + .1, E - 1.5, E - 4, E - 8, E - 13, E - 20, E - 28, E - 38, E - 50, E - 64, E - 80]; /* bij de mond staat een muur: daar begint de kade pas */
    Z.forEach((z, j) => rij.forEach(([u, y], i) => { P.push(...hier(u, z, y)); if (j && i) { const n = rij.length, a = j * n + i; ix.push(a, a - 1, a - n - 1, a, a - n - 1, a - n); } }));
    const n0 = P.length / 3, a0 = 26, h0 = 12; for (let j = 0; j <= h0; j++) for (let i = 0; i <= a0; i++) { const a = (i / a0 - .5) * 190 * G, h = (-14 + 104 * j / h0) * G; P.push(Math.sin(a) * Math.cos(h) * VER, Math.sin(h) * VER, Math.cos(a) * Math.cos(h) * VER); if (i && j) { const q = n0 + j * (a0 + 1) + i, r = q - a0 - 1; ix.push(q, q - 1, r - 1, q, r - 1, r); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); return g;
  }
  // politiedrones in de verte: rood en blauw knipperend
  lichtjes() {
    const L = this.li = []; for (let i = 0; i < 2; i++) L.push({ i, k: 0 }, { i, k: 1 }); const n = L.length, g = this.lg = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 32, 32); const p = new T.Points(g, new T.PointsMaterial({ size: 1.5, map: new T.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); p.frustumCulled = false; p.renderOrder = 2; this.w.add(p); this.stap(0);
  }
  stap(dt) {
    if (!this.w.visible) return; this.t += dt; const t = this.t, P = this.lg.attributes.position, C = this.lg.attributes.color; this.li.forEach((q, i) => { const h = t * (.10 + .02 * q.i) + q.i * 2.1, x = 30 * Math.sin(h) + 34 * q.i - 22, y = 40 + 9 * q.i + 3 * Math.sin(t * .7 + q.i), z = 112 + 20 * Math.cos(h), aan = Math.sin(t * 9 + q.i * 2 + q.k * Math.PI) > .2 ? 1 : .12; P.setXYZ(i, x + (q.k ? .9 : -.9), y, z); q.k ? C.setXYZ(i, .25 * aan, .5 * aan, 2.4 * aan) : C.setXYZ(i, 2.4 * aan, .15 * aan, .15 * aan); }); P.needsUpdate = C.needsUpdate = true;
  }
}
