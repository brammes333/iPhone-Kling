// De laatste stap van het beeld in het riool: het scherpe beeld blijft zoals het is, alleen om echt helder licht (neon, lampen) komt een dunne gloed. Daarna kleur, een beetje verscherpen en fijne ruis tegen strepen.
import * as T from 'three';

/* alle knoppen bij elkaar */
export const GLOED = { drempel: 1.12, knie: .30, sterk: .34, kern: .60, scherp: .30, top: 6, ruis: 1 };

const VERT = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
/* 1: alleen wat boven de drempel uitkomt. Vier vakjes, elk minder zwaar als het feller is, zodat losse punten niet flikkeren */
const HELDER = `precision highp float; varying vec2 u; uniform sampler2D a; uniform vec2 px; uniform float drempel, knie, top;
vec4 pak(vec2 d) { vec3 c = min(max(texture2D(a, u + d * px).rgb, 0.), vec3(top)); float m = max(c.r, max(c.g, c.b)), z = clamp(m - drempel + knie, 0., 2. * knie); z = z * z / (4. * knie + 1e-4); float k = max(z, m - drempel) / max(m, 1e-4), w = 1. / (1. + m); return vec4(c * k, 1.) * w; }
void main() { vec4 s = pak(vec2(-1., -1.)) + pak(vec2(1., -1.)) + pak(vec2(-1., 1.)) + pak(vec2(1., 1.)); gl_FragColor = vec4(s.rgb / s.a, 1.); }`;
/* 2: kleiner en zachter */
const NEER = `precision highp float; varying vec2 u; uniform sampler2D a; uniform vec2 px;
void main() { vec3 c = texture2D(a, u).rgb * 4.; c += texture2D(a, u + vec2(-1., -1.) * px).rgb + texture2D(a, u + vec2(1., -1.) * px).rgb + texture2D(a, u + vec2(-1., 1.) * px).rgb + texture2D(a, u + vec2(1., 1.) * px).rgb; gl_FragColor = vec4(c / 8., 1.); }`;
/* 3: weer groter, met de smalle kern van die maat erbij */
const OP = `precision highp float; varying vec2 u; uniform sampler2D a, b; uniform vec2 px; uniform float kern;
void main() { vec3 c = (texture2D(a, u + vec2(-1., -1.) * px).rgb + texture2D(a, u + vec2(1., -1.) * px).rgb + texture2D(a, u + vec2(-1., 1.) * px).rgb + texture2D(a, u + vec2(1., 1.) * px).rgb) * 2.; c += texture2D(a, u + vec2(-2., 0.) * px).rgb + texture2D(a, u + vec2(2., 0.) * px).rgb + texture2D(a, u + vec2(0., -2.) * px).rgb + texture2D(a, u + vec2(0., 2.) * px).rgb; gl_FragColor = vec4(mix(c / 12., texture2D(b, u).rgb, kern), 1.); }`;
/* de brede gloed: fel daglicht dat over het hele beeld uitvloeit (het eind van de uitgangsbuis). wijd = hoe sterk, 0 = uit en dan kost het niets */
/* 4: alles samen. De filmcurve is dezelfde als ACESFilmicToneMapping van three */
const SLOT = `precision highp float; varying vec2 u; uniform sampler2D a, b, w; uniform vec2 px; uniform float sterk, scherp, licht, ruis, tel, wijd;
vec3 film(vec3 c) { const mat3 I = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777), O = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); c = I * (c * licht / .6); c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); return clamp(O * c, 0., 1.); }
float lum(vec3 c) { c = min(c, vec3(4.)); float l = dot(c, vec3(.2126, .7152, .0722)); return l / (1. + l); }
float piek(vec3 c) { return max(c.r, max(c.g, c.b)); }
float gok(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec3 c = max(texture2D(a, u).rgb, 0.), n1 = texture2D(a, u + vec2(px.x, 0.)).rgb, n2 = texture2D(a, u - vec2(px.x, 0.)).rgb, n3 = texture2D(a, u + vec2(0., px.y)).rgb, n4 = texture2D(a, u - vec2(0., px.y)).rgb;
  float m = lum(c), r = (lum(n1) + lum(n2) + lum(n3) + lum(n4)) * .25; vec3 vol = c * (1. + clamp((m - r) / (m + .06) * scherp, -.10, .10));
  /* alleen op de rand van fel licht: buren meewegen, anders krijgt neon een trapjesrand */
  float t0 = piek(c), t1 = piek(n1), t2 = piek(n2), t3 = piek(n3), t4 = piek(n4), hoog = max(max(t1, t2), max(t3, max(t4, t0))), laag = min(min(t1, t2), min(t3, min(t4, t0))), w0 = 2. / (1. + t0), w1 = 1. / (1. + t1), w2 = 1. / (1. + t2), w3 = 1. / (1. + t3), w4 = 1. / (1. + t4);
  c = mix(vol, (c * w0 + n1 * w1 + n2 * w2 + n3 * w3 + n4 * w4) / (w0 + w1 + w2 + w3 + w4), .8 * smoothstep(.7, 1.4, hoog - laag));
  if (wijd > 0.) c += texture2D(w, u).rgb * wijd;
  /* boven de 1 houdt licht zijn eigen kleur, de filmcurve zou neon wit maken */
  float p = piek(c); c = mix(film(c + texture2D(b, u).rgb * sterk), mix(c / max(p, 1e-4), vec3(1.), clamp((p - 1.) * .07, 0., .25)), smoothstep(.95, 1.5, p));
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, c * c * (3. - 2. * c), .14);
  c += vec3(-.010, .004, .014) * (1. - smoothstep(0., .45, l)) * smoothstep(0., .06, l); c = mix(vec3(l), c, 1.05);
  c += (gok(gl_FragCoord.xy + tel) + gok(gl_FragCoord.yx + tel + 17.) - 1.) * ruis / 255.;
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`;

/* waar het spel met deze gloed tekent: overal in het verhaal. Alleen het oefenveld gaat rechtstreeks naar het scherm. Het spel, het pauzemenu en het laden op de achtergrond kijken allemaal hier */
export const gloedAan = S => !!(S.riool.aan || S.spin.aan || S.stad.aan || S.plek);
const LEEG = new T.Object3D(); /* elke keer dat er ergens iets aan een tafereel gehangen wordt telt bij_ op: alleen dan kan er een nieuwe lamp zijn */ let bij_ = 0; { const X = T.Object3D.prototype, oud = X.add; X.add = function (...a) { bij_++; return oud.apply(this, a); }; }
export class Gloed {
  constructor(ren) {
    this.ren = ren; this.wijd = 0; this.zuinig = false; this.kan = null; this.w = this.h = 0; this.tel = 0;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.vel = new T.Mesh(g); this.vel.frustumCulled = false; this.sc = new T.Scene(); this.sc.matrixWorldAutoUpdate = false; this.sc.add(this.vel); this.oog = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const stof = (fragmentShader, extra = {}) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: { a: { value: null }, px: { value: new T.Vector2() }, ...extra }, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
    this.helder = stof(HELDER, { drempel: { value: 0 }, knie: { value: 0 }, top: { value: 0 } }); this.neer = stof(NEER); this.op = stof(OP, { b: { value: null }, kern: { value: 0 } }); this.slot = stof(SLOT, { b: { value: null }, sterk: { value: 0 }, scherp: { value: 0 }, licht: { value: 1 }, ruis: { value: 1 }, tel: { value: 0 }, w: { value: null }, wijd: { value: 0 } });
  }
  /* wordt het beeld al minder scherp getekend omdat het toestel het niet haalt, dan ook hier de zuinige weg */
  maat(w, h, pr = 1) { this.w = Math.max(1, Math.floor(w * pr)); this.h = Math.max(1, Math.floor(h * pr)); if (pr <= 1.25 && (globalThis.devicePixelRatio || 1) > 1.6) this.zuinig = true; }
  weg() { for (const d of [this.beeld, ...(this.trap || []), ...(this.terug || []), ...(this.wt || []), ...(this.wo || [])]) d?.dispose(); this.beeld = this.trap = this.terug = this.wt = this.wo = null; }
  maak() {
    const { w, h, zuinig } = this, doel = (s, meer) => new T.WebGLRenderTarget(Math.max(1, Math.round(w / s)), Math.max(1, Math.round(h / s)), { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: false, stencilBuffer: false, ...meer });
    this.weg(); this.beeld = doel(1, { depthBuffer: true, samples: zuinig ? 2 : 4, resolveDepthBuffer: false }); const S = zuinig ? [4, 8] : [2, 4, 8]; this.trap = S.map(s => doel(s)); this.terug = S.slice(0, -1).map(s => doel(s)); { const W = h > 850 ? [4, 8, 16, 32, 64, 128] : [4, 8, 16, 32, 64]; this.wt = W.map(s => doel(s)); this.wo = W.slice(1, -1).map(s => doel(s)); } this.nu = [w, h, zuinig].join();
  }
  kijkOfHetKan() {
    const { ren } = this; try { const gl = ren.getContext(); if (!ren.extensions.has('EXT_color_buffer_float') && !ren.extensions.has('EXT_color_buffer_half_float')) return false; this.maak(); let goed = true; for (const d of [this.beeld, this.trap[0]]) { ren.setRenderTarget(d); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) goed = false; } ren.setRenderTarget(null); if (!goed) this.weg(); return goed; } catch (e) { ren.setRenderTarget(null); this.weg(); return false; }
  }
  stap(stof, bron, doel, b) { const q = stof.uniforms; q.a.value = bron.texture; q.px.value.set(1 / bron.width, 1 / bron.height); if (b) q.b.value = b.texture; this.vel.material = stof; this.ren.setRenderTarget(doel); this.ren.render(this.sc, this.oog); }
  /* alle stoffen tegelijk laten klaarzetten door de videokaart, voor hetzelfde beeld als waar teken op tekent: een voor een, bij het eerste beeld, duurt ruim twee keer zo lang */ klaarzetten(scene, camera) { const { ren } = this; if (this.kan === false) { ren.compile(scene, camera); return; } if (!this.w) { const m = ren.getDrawingBufferSize(new T.Vector2()); this.w = m.x; this.h = m.y; } if (this.kan === null) this.kan = this.kijkOfHetKan(); if (this.kan && !this.beeld) this.maak(); const oud = ren.getRenderTarget(); ren.setRenderTarget(this.kan ? this.beeld : null); ren.compile(scene, camera); ren.setRenderTarget(oud); }
  /* tijdens het laden (achtergrond.js): de grote beelden alvast maken, en de vier stappen van de gloed zelf laten klaarzetten */
  vooraf() { const { ren } = this; if (!this.w) { const m = ren.getDrawingBufferSize(new T.Vector2()); this.w = m.x; this.h = m.y; } if (this.kan === null) this.kan = this.kijkOfHetKan(); if (!this.kan) return; if (!this.beeld) this.maak(); const oud = ren.getRenderTarget(); for (const [stof, doel] of [[this.helder, this.trap[0]], [this.neer, this.trap[0]], [this.op, this.trap[0]], [this.slot, null]]) { this.vel.material = stof; ren.setRenderTarget(doel); ren.compile(this.sc, this.oog); } ren.setRenderTarget(oud); }
  /* three tekent de schaduwen met het aantal lampen van het vorige beeld. Kom je ergens waar meer of minder lampen zijn, dan maakt hij alleen voor dat ene beeld nieuwe programma's, en staat het beeld stil. Daarom hoort hij het hier eerst */
  lampen(scene, camera) { let n = 0; this.lijst(scene); for (const o of this.lampL) { let p = o; while (p && p.visible && p !== scene) p = p.parent; if (p === scene && scene.visible) n += (o.isPointLight ? 1 : o.isDirectionalLight ? 1e3 : o.isHemisphereLight ? 1e6 : 1e8) * (o.castShadow ? 101 : 1); } if (n === this.lampN && scene === this.lampS) return; this.lampN = n; this.lampS = scene; this.ren.compile(LEEG, camera, scene); }
  /* alle lampen van dit tafereel, en waar er een in zit */ lijst(scene) { if (this.lampB !== bij_ || this.lampT !== scene) { this.lampB = bij_; this.lampT = scene; this.lampL = []; this.lampT_ = new Set(); scene.traverse(o => { if (o.isLight) { this.lampL.push(o); let p = o; while (p.parent && p.parent !== scene) p = p.parent; this.lampT_.add(p); } }); } }
  /* vaste dingen en losse spullen die verder weg zijn dan de camera kan kijken. three loopt ze anders elk beeld allemaal langs, voor het beeld en nog eens voor elke schaduw. Alleen tijdens het tekenen staan ze even uit, en nooit iets met een lamp erin (dan zou het aantal lampen veranderen) */
  verVan(vast, los) { const bak = new T.Box3(); this.los_ = los; this.vast_ = vast.map(o => { bak.makeEmpty().setFromObject(o); const b = bak.isEmpty() ? null : bak.getBoundingSphere(new T.Sphere()); return b && [o, b.center, b.radius + 5]; }).filter(Boolean); }
  verweg(scene, camera) { const uit = [], c = camera.position, d = camera.far + 110; if (!this.vast_ || camera.parent) return uit; const kijk = (o, p, r) => { if (o.visible && p.distanceToSquared(c) > (d + r) ** 2 && o.parent === scene && !this.lampT_.has(o)) { o.visible = false; uit.push(o); } }; for (const [o, p, r] of this.vast_) kijk(o, p, r); for (const { m3 } of this.los_) if (m3) kijk(m3, m3.position, 12); return uit; }
  teken(scene, camera, aan) { this.lampen(scene, camera); const uit = this.verweg(scene, camera); try { this.teken_(scene, camera, aan); } finally { for (const o of uit) o.visible = true; } }
  teken_(scene, camera, aan) {
    const { ren } = this; if (!aan || this.kan === false) { if (this.beeld) this.weg(); ren.render(scene, camera); return; }
    if (!this.w) { const m = ren.getDrawingBufferSize(new T.Vector2()); this.w = m.x; this.h = m.y; }
    if (this.kan === null && !(this.kan = this.kijkOfHetKan())) { ren.render(scene, camera); return; }
    if (!this.beeld || this.nu !== [this.w, this.h, this.zuinig].join()) this.maak();
    const oud = ren.getRenderTarget(), wis = ren.autoClear, tel = ren.info.autoReset, G = GLOED, { trap, terug, beeld, helder, op, slot } = this;
    ren.info.autoReset = false; ren.info.reset(); ren.autoClear = true;
    ren.setRenderTarget(beeld); ren.render(scene, camera); ren.autoClear = false; /* de volgende stappen vullen alles zelf */
    helder.uniforms.drempel.value = G.drempel; helder.uniforms.knie.value = G.knie; helder.uniforms.top.value = G.top; this.stap(helder, beeld, trap[0]);
    for (let i = 1; i < trap.length; i++) this.stap(this.neer, trap[i - 1], trap[i]);
    let b = trap.at(-1); op.uniforms.kern.value = G.kern; for (let i = trap.length - 2; i >= 0; i--) { this.stap(op, b, terug[i], trap[i]); b = terug[i]; }
    if (this.wijd > .001) { const { wt, wo } = this; helder.uniforms.drempel.value = .74; helder.uniforms.knie.value = .24; helder.uniforms.top.value = 3; this.stap(helder, beeld, wt[0]); for (let i = 1; i < wt.length; i++) this.stap(this.neer, wt[i - 1], wt[i]); let w = wt.at(-1); op.uniforms.kern.value = .30; for (let i = wo.length - 1; i >= 0; i--) { this.stap(op, w, wo[i], wt[i + 1]); w = wo[i]; } slot.uniforms.w.value = w.texture; } slot.uniforms.wijd.value = this.wijd > .001 ? this.wijd : 0;
    const q = slot.uniforms; q.sterk.value = G.sterk; q.scherp.value = G.scherp; q.licht.value = ren.toneMappingExposure; q.ruis.value = G.ruis; q.tel.value = this.tel = (this.tel + 7) % 61; this.stap(slot, beeld, oud, b);
    ren.setRenderTarget(oud); ren.autoClear = wis; ren.info.autoReset = tel;
  }
}
