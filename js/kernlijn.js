// Een tweede kern en alles wat ernaartoe gaat. Hoort bij tweekern.js (wanneer) en tekenaar.js (de andere kant).
// Deze kant is de kern van het spel: die rekent alles uit, net als altijd, maar tekent niet. In plaats daarvan stuurt hij per beeld alleen wat er veranderd is (waar iets staat, zijn kleur, een vorm die beweegt) naar een tweede kern. Daar staat een kopie van het tafereel, met dezelfde three.js, dezelfde stoffen en dezelfde gloed (gloed.js, spaar.js): het beeld is hetzelfde, een beeld later.
// Dit bestand moet als eerste geladen worden: het onthoudt van elke aangepaste stof (onBeforeCompile) wat er van de tekst van three.js gemaakt is. Een functie kun je niet naar een andere kern sturen, een tekst wel.
import * as T from 'three';
const MIJN = Symbol('aanpassing'), BRON = Symbol('bron'), LEEG = function onBeforeCompile() {};
Object.defineProperty(T.Material.prototype, 'onBeforeCompile', { configurable: true, get() { return this[MIJN] || LEEG; }, set(f) {
  const stof = this; const om = function (sh, ren) { const had = new Set(Object.keys(sh.uniforms)), r = f.call(this, sh, ren); Object.defineProperty(stof, BRON, { configurable: true, value: { vs: sh.vertexShader, fs: sh.fragmentShader, u: Object.fromEntries(Object.entries(sh.uniforms).filter(([k]) => !had.has(k))) } }); return r; }; /* three kijkt naar de tekst van de functie om te zien of twee stoffen hetzelfde programma kunnen delen */ om.toString = () => f.toString();
  Object.defineProperty(this, MIJN, { configurable: true, value: om }); } });
/* een aangepaste stof die het spel zelf nog nooit getekend heeft: dan is die tekst er nog niet, en maken we hem hier, met dezelfde begintekst als three */
const RUW = { MeshStandardMaterial: 'physical', MeshPhysicalMaterial: 'physical', MeshBasicMaterial: 'basic', LineBasicMaterial: 'basic', MeshLambertMaterial: 'lambert', MeshPhongMaterial: 'phong', MeshToonMaterial: 'toon', MeshMatcapMaterial: 'matcap', LineDashedMaterial: 'dashed', PointsMaterial: 'points', SpriteMaterial: 'sprite', ShadowMaterial: 'shadow' };
const bronVan = (m, ren) => { if (!m[MIJN]) return undefined; if (!m[BRON]) { const L = T.ShaderLib[RUW[m.type]]; if (m.isShaderMaterial) m[MIJN]({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, uniforms: m.uniforms }, ren); else if (L) m[MIJN]({ vertexShader: L.vertexShader, fragmentShader: L.fragmentShader, uniforms: T.UniformsUtils.clone(L.uniforms) }, ren); } return m[BRON]; };

export const tekent = o => o.isMesh || o.isSprite || o.isPoints || o.isLine;
const NIETS = T.Object3D.prototype.onBeforeRender, NIET = new Set(['uuid', 'name', 'type', 'version', 'userData', 'defines', 'uniforms', 'extensions', 'index0AttributeName', 'uniformsNeedUpdate', 'uniformsGroups']), PLAAT = ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'format', 'internalFormat', 'type', 'colorSpace', 'generateMipmaps', 'premultiplyAlpha', 'unpackAlignment', 'channel', 'matrixAutoUpdate', 'rotation'], LAMP = ['color', 'groundColor', 'intensity', 'distance', 'decay', 'angle', 'penumbra', 'castShadow'], SCHADUW = ['bias', 'normalBias', 'radius', 'intensity', 'autoUpdate'], OOG = ['left', 'right', 'top', 'bottom', 'near', 'far', 'zoom', 'fov', 'aspect'], LICHTEN = new Set(Object.keys(T.UniformsLib.lights));
/* alles van een rijtje (vlakken, plekken, kleuren) als losse getallen */
const plat = v => v.elements || (ArrayBuffer.isView(v) ? v : v.toArray ? v.toArray() : Array.isArray(v) ? v.flatMap(q => q?.isPlane ? [q.normal.x, q.normal.y, q.normal.z, q.constant] : q?.toArray?.() ?? q?.elements ?? q) : []);
/* houdt een rijtje waarden in de gaten: [ding, naam, pad aan de andere kant]. Wat in een gevecht verandert (kleur, doorzichtig, helder, een eigen waarde van een stof) elk beeld, de rest om de beurt eens in de ZELDEN beelden, of meteen als de stof zegt dat hij veranderd is */
const VAAK = /^(color|emissive|emissiveIntensity|opacity|visible|map|size|rotation|transparent|depthWrite|depthTest|side|blending|clippingPlanes|u\..*|background|fog\..*|intensity|groundColor|distance|decay|castShadow|angle|shadow\..*)$/, ZELDEN = 16, STIL = 4000; let beurt_ = 0;
class Kijker {
  constructor(Z, L) { this.Z = Z; this.L = L.sort((a, b) => (VAAK.test(b[2]) ? 1 : 0) - (VAAK.test(a[2]) ? 1 : 0)); this.v = L.filter(q => VAAK.test(q[2])).length; this.oud = L.map(() => undefined); this.b = beurt_++ % ZELDEN; }
  // wat er sinds de vorige keer veranderd is, of null
  wijzig(alles = true, nu = 0) {
    const { L, oud } = this, N = alles || nu % ZELDEN === this.b ? L.length : this.v; let uit = null; for (let i = 0; i < N; i++) { const l = L[i], v = l[0][l[1]], o = oud[i];
      if (v === null || typeof v !== 'object') { if (v === o) continue; oud[i] = v; }
      else if (v.isColor) { if (o && o.r === v.r && o.g === v.g && o.b === v.b) continue; oud[i] = { r: v.r, g: v.g, b: v.b }; }
      else if (v.isTexture) { const p = this.Z.P.get(v); if (o === v && p?.v === v.version) { this.Z.schuif(v, p); continue; } oud[i] = v; }
      else if (v.isVector3) { if (o && o.x === v.x && o.y === v.y && o.z === v.z) continue; oud[i] = { x: v.x, y: v.y, z: v.z }; }
      else if (v.isVector2) { if (o && o.x === v.x && o.y === v.y) continue; oud[i] = { x: v.x, y: v.y }; }
      else { const a = plat(v); if (Array.isArray(o) && o.length === a.length) { let j = 0; while (j < o.length && a[j] === o[j]) j++; if (j === o.length) continue; } oud[i] = Array.from(a); }
      (uit ??= []).push([l[2], this.Z.waarde(v)]); } return uit;
  }
}
/* de groep waar iets in hangt bepaalt bij three mee wat eerst getekend wordt */
const orde = o => { for (let p = o.parent; p; p = p.parent) if (p.isGroup) return p.renderOrder; return 0; };

// Een tweede kern voor een plek. stand: laadt (alles gaat erheen en wordt daar klaargezet), klaar (hij kan zo beginnen), wekt (het eerste beeld is onderweg), aan, uit
export class Kern {
  // vooruit: nog niet daar, dit is de volgende plek van het verhaal
  constructor(baas, plek, vooruit) {
    this.baas = baas; this.S = baas.S; this.scene = this.S.scene; this.plek = plek; this.vooruit = vooruit; this.stand = 'laadt'; this.t0 = performance.now(); for (const k of ['G', 'M', 'P', 'D', 'K']) this[k] = new Map(); this.zicht = []; this.bericht = []; this.mee = []; this.mat = []; this.aanL = []; this.wacht = this.onderweg = this.nu = this.nr = this.toonNr = 0; this.camV = null; this.alles = false; this.weg = false; /* staat zijn beeld op het scherm? Zo niet, dan tekent het spel nog zelf */ this.toont = false; this.schuld = new Set(); /* ruimt het spel iets op, dan hier ook */ this.opWeg = e => this.ruim(e.target); this.begin();
  }
  async begin() {
    try {
      const w = await this.baas.constructor.werker(); if (this.stand === 'uit') { w.terminate(); return; } this.w = w; const { ren } = this.S, doek = this.doek = document.createElement('canvas'); doek.className = 'beeld2'; doek.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none;visibility:hidden'; ren.domElement.after(doek);
      w.onerror = e => this.mis(e.message || 'the second core did not start'); w.onmessage = ({ data: q }) => { if (this.stand !== 'uit') this.hoor(q); }; this.bouw = this.baas.wortels(this.plek, this.vooruit); this.gl = this.bouw.gl;
      const off = doek.transferControlToOffscreen(); w.postMessage({ s: 'begin', doek: off, toon: ren.toneMapping, ruimte: ren.outputColorSpace, schaduw: ren.shadowMap.type, licht: ren.toneMappingExposure, gl: this.gl }, [off]); this.lus = this.laden();
    } catch (e) { this.mis(e.message || String(e)); }
  }
  // alles van deze plek erheen, ook wat nog verborgen is: dan hoeft hij midden in het spel niets meer klaar te zetten. Elke yield is een plek om te stoppen, yield true = nu niets te doen
  *laden() {
    const { W, lampen, mist } = this.bouw, L = []; this.bouw = null; for (const r of W) r.traverse(o => { if (tekent(o) && o.material && o.layers.mask) L.push(o); }); yield; L.sort((a, b) => a.id - b.id); for (const o of L) { while (this.wacht > 3) yield true; if (!this.D.has(o)) this.ding(o, orde(o)); yield; } while (this.wacht > 0) yield true;
    this.nu++; this.mat = []; this.aanL = []; this.zicht = []; for (const l of lampen()) this.dezeLamp(l); this.sfeer(mist()); this.maat(); const f = Float64Array.from(this.mat); this.mee.push(f.buffer); this.post({ s: 'klaar', aan: this.aanL, uit: [], mat: f });
  }
  stap(ms) { const t = performance.now(); if (this.stand === 'laadt' && t - this.t0 > 90000) { this.mis('no answer'); return; } if (!this.lus) return; try { while (performance.now() - t < ms) { const r = this.lus.next(); if (r.done) { this.lus = null; break; } if (r.value) break; } if (this.lus) this.verstuur(); } catch (e) { this.mis(e.stack || String(e)); } }
  stop() { this.zelf(); this.stand = 'uit'; this.lus = null; this.w?.terminate(); this.doek?.remove(); this.w = this.doek = null; for (const k of ['G', 'M', 'P']) for (const x of this[k].keys()) x.removeEventListener('dispose', this.opWeg); for (const k of ['G', 'M', 'P', 'D', 'K']) this[k].clear(); this.zicht = this.bericht = this.mee = []; }
  mis(t) { if (this.stand === 'uit') return; this.stop(); this.baas.mis(this, t); }
  hoor(q) {
    if (q.s === 'fout') return this.mis(q.t); if (q.s === 'klaar') { if (this.stand === 'laadt') { this.stand = 'klaar'; this.laadT = q.ms; this.heelT = performance.now() - this.t0; } return; } if (q.s === 'foto') { this.fotoR?.(q); return; }
    if (q.s === 'beeld') { this.onderweg--; this.stil = 0; if (this.stand === 'wekt' && q.nr >= this.toonNr) this.stand = 'aan'; /* pas bij het tweede beeld: dan staat het eerste zeker op zijn doek */ if (this.stand === 'aan' && !this.weg && !this.toont && q.nr > this.toonNr) { this.toont = true; this.doek.style.visibility = 'visible'; } this.baas.getekend(q); }
  }
  /* voor de proef: hetzelfde beeld van allebei */ foto(u) { return new Promise(r => { this.fotoR = r; this.w.postMessage({ s: 'foto', u }); }); }
  // even niet: het pauzescherm en het menu tekenen op het gewone doek
  verberg() { if (this.weg) return; this.weg = true; if (this.doek) this.doek.style.visibility = 'hidden'; this.zelf(); }
  // het spel tekent weer zelf: de vaste schaduwen die hier intussen opnieuw getekend zijn, moeten daar dan ook
  zelf() { this.toont = false; if (!this.schuld.size) return; if (this.plek === 'stad') this.S.stad.stad?.schaduw?.(); for (const l of this.schuld) l.shadow.needsUpdate = true; this.schuld.clear(); }
  // het eerste beeld van deze plek. Vaste schaduwen (die maar een keer getekend worden) moeten daar ook een keer getekend worden
  wek() { const { S } = this; this.stand = 'wekt'; if (!this.wakker) { this.wakker = true; if (this.plek === 'stad') S.stad.stad?.schaduw?.(); this.scene.traverseVisible(l => { if (l.isLight && l.castShadow && !l.shadow.autoUpdate) l.shadow.needsUpdate = true; }); } this.alles = true; this.toonNr = this.nr + 1; this.camV = null; this.beeld(); this.alles = false; }
  // ---------------- een beeld ----------------
  beeld() {
    const { S, baas } = this, dk = S.fig?.doek; if (dk?.los && dk.kern !== this) dk.hier(); this.doekNr = 0; if (this.weg) { this.weg = false; this.toonNr = this.nr + 1; this.camV = null; } const t = performance.now(), d = Math.min(100, t - (this.tB || t)); this.tB = t; if (this.onderweg >= 2) { baas.tel.over++; /* valt hij helemaal stil, dan blijft het beeld staan: na vier tellen tekent het spel zelf weer. Alleen tellen waarin het spel echt loopt */ if ((this.stil = (this.stil || 0) + d) > STIL) this.mis('no answer'); return; }
    const { scene, camera, ren, gloed } = S, nu = ++this.nu; if (scene.matrixWorldAutoUpdate) scene.updateMatrixWorld(); if (!camera.parent && camera.matrixWorldAutoUpdate) camera.updateMatrixWorld(); /* sommige dingen worden pas vlak voor het tekenen uitgerekend */ scene.onBeforeRender(ren, scene, camera, null); const C = camera.matrixWorld.elements, c = this.camV, knip = !c || Math.hypot(C[12] - c[12], C[13] - c[13], C[14] - c[14]) > 2.5 || C[8] * c[8] + C[9] * c[9] + C[10] * c[10] < .9; /* de camera springt naar een ander beeld: een film zet dan van alles anders neer, dus nu alles nakijken */ this.camV = C.slice(); const alles = this.alles; if (knip) this.alles = true; const bij = this.zicht, mat = this.mat = [], aan = this.aanL = []; this.zicht = [];
    gloed.lijst(scene); const weg = gloed.verweg(scene, camera); this.loop(scene, 0); for (const o of weg) o.visible = true; const uit = []; for (const r of bij) if (r.t !== nu) { r.aan = false; uit.push(r.id); } this.sfeer(scene.fog); this.maat(); if (nu % 600 === 0) this.veeg();
    const f = Float64Array.from(mat), oog = new Float64Array(32); oog.set(camera.matrixWorld.elements); oog.set(camera.projectionMatrix.elements, 16); this.mee.push(f.buffer, oog.buffer); this.onderweg++; this.alles = alles;
    this.post({ s: 'beeld', doek: this.doekNr, nr: ++this.nr, glad: baas.glad, grens: baas.grens, knip, mat: f, oog, laag: camera.layers.mask, aan, uit, licht: ren.toneMappingExposure, wijd: gloed.wijd, gl: baas.gloed(), snij: ren.localClippingEnabled, tel: gloed.tel = (gloed.tel + 7) % 61 });
  }
  post(q) { q.L = this.bericht; const mee = this.mee; this.bericht = []; this.mee = []; this.w.postMessage(q, mee); }
  zeg(q) { this.bericht.push(q); }
  /* alvast wegbrengen wat er klaarligt, zonder dat er getekend wordt */ verstuur() { if (this.bericht.length) this.post({ s: 'vast' }); }
  sfeer(mist) { const s = this.scene, b = s.background; if (!this.kijkS || this.sf !== mist || this.sb !== b) { this.sf = mist; this.sb = b; this.zeg({ s: 'sfeer', mist: mist && { t: mist.isFogExp2 ? 'FogExp2' : 'Fog' } }); this.kijkS = new Kijker(this, [[s, 'background', 'background'], ...mist ? [[mist, 'color', 'fog.color'], ...mist.isFogExp2 ? [[mist, 'density', 'fog.density']] : [[mist, 'near', 'fog.near'], [mist, 'far', 'fog.far']]] : []]); } const w = this.kijkS.wijzig(); if (w) this.zeg({ s: 'scene', w }); }
  maat() { const { ren, gloed } = this.S, d = ren.domElement, pr = ren.getPixelRatio(), m = [d.width, d.height, pr, gloed.zuinig].join(); if (m === this.maatW) return; this.maatW = m; this.zeg({ s: 'maat', w: d.width / pr, h: d.height / pr, pr, zuinig: gloed.zuinig }); }
  loop(o, go) { const K = o.children; for (let i = 0; i < K.length; i++) { const k = K[i]; if (!k.visible) continue; let g = go; if (k.isGroup) g = k.renderOrder; else if (k.isLOD && k.autoUpdate) k.update(this.S.camera); if (tekent(k)) { if (k.layers.mask && k.material) this.dit(k, g); } else if (k.isLight) this.dezeLamp(k); if (k.children.length) this.loop(k, g); } }
  plek_(r, e) { const w = r.m; for (let i = 0; i < 16; i++) if (w[i] !== e[i]) { const { mat } = this; mat.push(r.id); for (let j = 0; j < 16; j++) mat.push(w[j] = e[j]); return; } }
  dit(o, go) {
    if (o.onBeforeRender !== NIETS) o.onBeforeRender(this.S.ren, this.scene, this.S.camera, o.geometry, o.material, null);
    const r = this.D.get(o) || this.ding(o, go), { nu } = this; r.t = nu; this.zicht.push(r); if (!r.aan) { r.aan = true; this.aanL.push(r.id); } this.plek_(r, o.matrixWorld.elements); const g = o.isSprite ? 0 : this.vorm(o.geometry), m = this.stoffen(o.material);
    if (r.g !== g || r.s !== m || r.v !== o.renderOrder || r.c !== o.castShadow || r.o !== o.receiveShadow || r.l !== o.layers.mask || r.go !== go || r.f !== o.frustumCulled) this.zeg({ s: 'ding2', id: r.id, ...this.eigen(r, o, g, m, go) });
    /* hoe groot het hele figuur of de hele groep is: three rekent dat uit bij de eerste keer tekenen, en dat gebeurt hier niet */ if (o.boundingSphere === null && (o.isInstancedMesh || o.isSkinnedMesh)) o.computeBoundingSphere();
    if (o.isInstancedMesh) { const a = o.instanceMatrix, k = o.instanceColor; if (r.n !== o.count || r.iv !== a.version || r.kv !== k?.version) { const nM = r.iv !== a.version ? a.array.slice(0, o.count * 16) : null, nK = k && r.kv !== k.version ? k.array.slice(0, o.count * 3) : null; for (const q of [nM, nK]) if (q) this.mee.push(q.buffer); r.n = o.count; r.iv = a.version; r.kv = k?.version; a.clearUpdateRanges(); k?.clearUpdateRanges(); this.zeg({ s: 'veel', id: r.id, n: o.count, m: nM, k: nK }); } this.bolNu(r, o.boundingSphere, 'ding'); }
    else if (o.isSkinnedMesh) { const k = o.skeleton; if (this.K.get(k) !== nu) { this.K.set(k, nu); k.update(); const b = k.boneMatrices.slice(); this.mee.push(b.buffer); this.zeg({ s: 'botten', id: this.nrVan(k), b, w: (k.heup_ ??= k.bones.find(q => q.name === 'Hips') || k.bones[0]).matrixWorld.elements.slice(), ...this.doekMee(k) }); } this.bolNu(r, o.boundingSphere, 'ding'); }
    else if (o.isSprite && (r.cx !== o.center.x || r.cy !== o.center.y)) { r.cx = o.center.x; r.cy = o.center.y; this.zeg({ s: 'midden', id: r.id, x: r.cx, y: r.cy }); }
    const M = o.morphTargetInfluences; if (M?.length) { const w = r.mo ??= new Float32Array(M.length).fill(-9); for (let i = 0; i < M.length; i++) if (w[i] !== Math.fround(M[i])) { w.set(M); this.zeg({ s: 'mond', id: r.id, m: w.slice() }); break; } }
  }
  /* zijn cape en haar rekent de derde kern uit (doeklijn.js): dan gaat alleen mee bij welke stap ze horen */ doekMee(k) { const D = this.S.fig?.doek; if (!D?.los || k !== D.skelet) return null; const m = D.mee(); this.doekNr = m.doek; return m; }
  nrVan(o) { this.nrs ??= new WeakMap(); let n = this.nrs.get(o); if (!n) this.nrs.set(o, n = this.nieuwNr()); return n; }
  nieuwNr() { return this.nrT = (this.nrT || 0) + 1; }
  eigen(r, o, g, m, go) { r.g = g; r.s = m; r.v = o.renderOrder; r.c = o.castShadow; r.o = o.receiveShadow; r.l = o.layers.mask; r.go = go; r.f = o.frustumCulled; return { g, m: typeof m === 'string' ? m.split(',').map(Number) : m, v: r.v, c: r.c, o: r.o, l: r.l, go, snij: r.f }; }
  // ---------------- iets nieuws ----------------
  ding(o, go) {
    const r = { id: this.nieuwNr(), m: new Float64Array(16), aan: false, t: 0, n: -1, iv: -1, kv: undefined, bs: null }; this.D.set(o, r); const q = { s: 'ding', id: r.id, nr: o.id, soort: o.isSkinnedMesh ? 'huid' : o.isInstancedMesh ? 'veel' : o.isSprite ? 'plaatje' : o.isPoints ? 'punten' : o.isLineSegments ? 'lijnen' : o.isLineLoop ? 'kring' : o.isLine ? 'lijn' : 'gewoon', ...this.eigen(r, o, o.isSprite ? 0 : this.vorm(o.geometry), this.stoffen(o.material), go) };
    if (o.isInstancedMesh) Object.assign(q, { top: o.instanceMatrix.count, kleur: !!o.instanceColor }); if (o.isSkinnedMesh) Object.assign(q, { skelet: this.nrVan(o.skeleton), botten: o.skeleton.bones.length, bind: o.bindMatrix.toArray(), los: o.bindMode !== 'attached' }); this.zeg(q); return r;
  }
  /* hoe groot iets is, om te zien of het in beeld kan zijn. Rekent het spel dat opnieuw uit, dan moet het daar ook kloppen */
  bolNu(r, b, wat) { if (!b) return; const c = b.center, o = r.bs; if (o && o[3] === b.radius && o[0] === c.x && o[1] === c.y && o[2] === c.z) return; r.bs = [c.x, c.y, c.z, b.radius]; this.zeg({ s: 'bol', wat, id: r.id, b: r.bs }); }
  attr(a) { const n = a.count * a.itemSize, bron = a.isInterleavedBufferAttribute ? null : a.array; let d; if (bron) d = bron.slice(); else { d = new Float32Array(n); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) d[i * a.itemSize + k] = a.getComponent(i, k); } this.mee.push(d.buffer); (a.data || a).clearUpdateRanges?.(); return { d, n: a.itemSize, norm: !bron ? false : a.normalized, per: a.isInstancedBufferAttribute ? a.meshPerAttribute : 0, soort: a.gpuType, vaak: a.usage }; }
  // geeft het nummer van deze vorm, en stuurt wat eraan veranderd is
  vorm(g) {
    let q = this.G.get(g); if (q) { if (q.t !== this.nu) { q.t = this.nu; this.vormNu(g, q); } return q.id; } q = { id: this.nieuwNr(), A: [], ix: g.index, ixV: g.index?.version, b: g.drawRange.start, e: g.drawRange.count, t: this.nu, n: g.instanceCount, bs: null }; this.G.set(g, q); g.addEventListener('dispose', this.opWeg); const at = {}, mo = {}; let m = false; for (const k in g.attributes) { const a = g.attributes[k]; at[k] = this.attr(a); q.A.push([k, a, (a.data || a).version]); } /* gezichten: de vormen waar een mond of een oog naartoe kan */ for (const k in g.morphAttributes) if (g.morphAttributes[k]?.length) { m = true; mo[k] = g.morphAttributes[k].map(a => this.attr(a)); }
    this.zeg({ s: 'vorm', id: q.id, at, ix: g.index && this.attr(g.index), groep: g.groups.map(z => ({ ...z })), b: q.b, e: q.e, n: g.isInstancedBufferGeometry ? g.instanceCount : undefined, mo: m ? mo : null, rel: g.morphTargetsRelative }); this.bolNu(q, g.boundingSphere, 'vorm'); return q.id;
  }
  vormNu(g, q) {
    let at = null; for (const z of q.A) { const a = g.attributes[z[0]]; if (!a) continue; const v = (a.data || a).version; if (a !== z[1] || v !== z[2]) { z[1] = a; z[2] = v; (at ??= {})[z[0]] = this.attr(a); } } const ix = g.index, om = ix !== q.ix || ix && ix.version !== q.ixV; if (om) { q.ix = ix; q.ixV = ix?.version; } const { start, count } = g.drawRange;
    if (at || om || start !== q.b || count !== q.e || q.n !== g.instanceCount) { q.b = start; q.e = count; q.n = g.instanceCount; this.zeg({ s: 'vorm2', id: q.id, at, ix: om && ix ? this.attr(ix) : null, b: start, e: count, n: g.instanceCount }); } this.bolNu(q, g.boundingSphere, 'vorm');
  }
  stoffen(m) { if (!Array.isArray(m)) return this.stof(m); let s = ''; for (const q of m) s += (s ? ',' : '') + this.stof(q); return s; }
  // geeft het nummer van deze stof, en stuurt wat eraan veranderd is
  stof(m) {
    let q = this.M.get(m); if (q) { if (q.t === this.nu) return q.id; const terug = q.t !== this.nu - 1; /* was even niet te zien: dan alles nakijken */ q.t = this.nu; const b = m[BRON]; let zelfde = true; /* three maakt de tekst voor elk soort licht opnieuw. Meestal is hij hetzelfde, maar de eigen waarden zijn dan andere dingen */ if (b && b !== q.bron) { zelfde = q.bron && b.vs === q.bron.vs && b.fs === q.bron.fs && Object.keys(b.u).every(k => k in q.bron.u); if (zelfde) { q.bron = b; if (!m.isShaderMaterial) for (const l of q.K.L) if (l[2].startsWith('u.')) l[0] = b.u[l[2].slice(2)] || l[0]; } }
      if (zelfde) { const om = q.v !== m.version, w = q.K.wijzig(om || terug || this.alles || !q.zag, this.nu); q.zag = true; if (om) q.v = m.version; if (w || om) this.zeg({ s: 'stof2', id: q.id, w, om }); return q.id; } this.ruim(m); }
    q = { id: this.nieuwNr(), v: m.version, t: this.nu, zag: false }; this.M.set(m, q); m.addEventListener('dispose', this.opWeg); const L = []; for (const k of Object.keys(m)) { if (NIET.has(k) || k.endsWith('_')) continue; const v = m[k]; if (k === 'clippingPlanes') { L.push([m, k, k]); continue; } if (v === undefined || typeof v === 'function' || typeof v === 'string' && k !== 'blending' && !k.endsWith('Shader') && k !== 'precision' && k !== 'glslVersion') continue; if (v && typeof v === 'object' && !(v.isTexture || v.isColor || v.toArray || v.elements)) continue; L.push([m, k, k]); }
    const bron = q.bron = bronVan(m, this.S.ren), U = m.isShaderMaterial ? m.uniforms : bron?.u || {}; /* de lampen vult three daar zelf in */ for (const k in U) if (!(m.lights && LICHTEN.has(k))) L.push([U[k], 'value', 'u.' + k]); q.K = new Kijker(this, L); const w = q.K.wijzig() || []; this.zeg({ s: 'stof', id: q.id, nr: m.id, t: m.type, w, def: m.defines && { ...m.defines }, ext: m.extensions && { ...m.extensions }, vs: bron?.vs, fs: bron?.fs, sleutel: bron ? m.customProgramCacheKey() : null }); return q.id;
  }
  waarde(v) {
    if (v === null || v === undefined || typeof v !== 'object') return typeof v === 'function' ? null : v ?? null; if (v.isTexture) return { $: 'plaat', id: this.plaat(v) }; if (v.isColor) return { $: 'Color', v: [v.r, v.g, v.b] }; if (v.isPlane) return { $: 'Plane', v: [v.normal.x, v.normal.y, v.normal.z, v.constant] }; if (v.elements) return { $: v.constructor.name, v: Array.from(v.elements) }; if (ArrayBuffer.isView(v)) return { $: 'rij', v: v.slice() }; if (Array.isArray(v)) return { $: 'lijst', v: v.map(q => this.waarde(q)) }; if (v.toArray) return { $: v.constructor.name, v: v.toArray() }; return null;
  }
  plaat(t) {
    const had = this.P.get(t); /* nog bezig met de vorige? Dan het volgende beeld weer kijken */ if (had && (had.v === t.version || had.bezig)) return had.id; const q = had || { id: this.nieuwNr() }; q.v = t.version; if (!had) { this.P.set(t, q); t.addEventListener('dispose', this.opWeg); } const uit = { s: 'plaat', id: q.id }; for (const k of PLAAT) uit[k] = t[k]; q.sch = [t.offset.x, t.offset.y, t.repeat.x, t.repeat.y, t.rotation]; Object.assign(uit, { sch: q.sch, midden: t.center.toArray(), m: Array.from(t.matrix.elements) }); const i = t.image; if (!i) { this.zeg(uit); return q.id; }
    if (i.data) { this.zeg({ ...uit, data: i.data.slice(), w: i.width, h: i.height, d: i.depth, flip: t.flipY, soort: t.isDataArrayTexture ? 'DataArrayTexture' : t.isData3DTexture ? 'Data3DTexture' : 'DataTexture' }); return q.id; }
    /* een foto of een doek: omzetten naar iets dat naar de andere kern kan. Ondersteboven zetten gebeurt hier al */ if (!(i.width > 0)) { this.zeg(uit); return q.id; } this.wacht++; q.bezig = true; this.zeg(uit); const hoe = { imageOrientation: t.flipY ? 'flipY' : 'none', premultiplyAlpha: t.premultiplyAlpha ? 'premultiply' : 'none', colorSpaceConversion: 'none' }; /* een getekend doek staat op de videokaart. Omzetten haalt hem daar af, en dan staat het spel hier tot een halve tel stil: dat doet de tweede kern dus zelf */ const doek = i instanceof HTMLCanvasElement || i instanceof OffscreenCanvas; (doek ? createImageBitmap(i) : createImageBitmap(i, hoe)).then(b => { q.bezig = false; if (this.stand === 'uit' || this.P.get(t) !== q) { b.close(); return; } this.zeg({ s: 'plaat2', id: q.id, b, hoe: doek ? hoe : null }); this.mee.push(b); }).catch(e => this.mis('texture: ' + e.message)).finally(() => { this.wacht--; }); return q.id;
  }
  /* een plaatje dat over iets heen schuift (water) */
  schuif(t, q) { const s = q.sch, a = t.offset, b = t.repeat; if (!s || s[0] === a.x && s[1] === a.y && s[2] === b.x && s[3] === b.y && s[4] === t.rotation) return; q.sch = [a.x, a.y, b.x, b.y, t.rotation]; this.zeg({ s: 'plaat3', id: q.id, sch: q.sch }); }
  // ---------------- opruimen ----------------
  ruim(x) { for (const w of ['G', 'M', 'P']) { const q = this[w].get(x); if (!q) continue; this[w].delete(x); x.removeEventListener('dispose', this.opWeg); this.zeg({ s: 'weg', w, id: [q.id] }); } }
  /* dingen die al tien tellen nergens meer in hangen (de steeg na het openingsfilmpje), met hun vormen, stoffen en plaatjes. Komen ze terug, dan zijn ze gewoon nieuw */
  veeg() {
    const id = []; for (const [o, r] of this.D) { if (r.t > this.nu - 600) continue; let p = o; while (p.parent) p = p.parent; if (p !== this.scene) { id.push(r.id); this.D.delete(o); } } if (!id.length) return; this.zeg({ s: 'weg', w: 'D', id }); const G = new Set(), M = new Set(), P = new Set(); for (const o of this.D.keys()) { G.add(o.geometry); if (Array.isArray(o.material)) for (const m of o.material) M.add(m); else M.add(o.material); }
    for (const g of [...this.G.keys()]) if (!G.has(g)) this.ruim(g); for (const [m, q] of [...this.M]) if (!M.has(m)) this.ruim(m); else for (const l of q.K.L) { const v = l[0][l[1]]; if (v?.isTexture) P.add(v); else if (Array.isArray(v)) for (const t of v) if (t?.isTexture) P.add(t); } P.add(this.scene.background); for (const [t, q] of [...this.P]) if (!P.has(t) && !q.bezig) this.ruim(t);
  }
  // ---------------- lampen ----------------
  lamp(l) { const r = { id: this.nieuwNr(), m: new Float64Array(16), aan: false, t: 0, d: l.target ? new Float64Array(16) : null, sch: l.castShadow }; this.D.set(l, r); const s = l.shadow, L = LAMP.filter(k => l[k] !== undefined).map(k => [l, k, k]); L.push([l.layers, 'mask', 'layers.mask']); if (s && l.castShadow) { for (const k of SCHADUW) L.push([s, k, 'shadow.' + k]); for (const k of OOG) if (s.camera[k] !== undefined) L.push([s.camera, k, 'shadow.camera.' + k]); L.push([s, 'mapSize', 'shadow.mapSize'], [s.camera.layers, 'mask', 'shadow.camera.layers.mask']); } r.K = new Kijker(this, L); const w = r.K.wijzig() || []; this.zeg({ s: 'lamp', id: r.id, t: l.type, w }); return r; }
  dezeLamp(l) {
    let r = this.D.get(l) || this.lamp(l); if (l.castShadow && !r.sch) { this.zeg({ s: 'weg', w: 'D', id: [r.id] }); r = this.lamp(l); } r.t = this.nu; this.zicht.push(r); if (!r.aan) { r.aan = true; this.aanL.push(r.id); } this.plek_(r, l.matrixWorld.elements); const w = r.K.wijzig(this.alles, this.nu); if (w) this.zeg({ s: 'lamp2', id: r.id, w }); /* een vaste schaduw die opnieuw moet */ if (l.castShadow && l.shadow.needsUpdate && this.stand !== 'laadt') { if (this.toont) { l.shadow.needsUpdate = false; this.schuld.add(l); } this.zeg({ s: 'schaduw', id: r.id }); }
    if (l.target) { const e = l.target.matrixWorld.elements, d = r.d; if (!l.target.parent) l.target.updateMatrixWorld(); for (let i = 12; i < 15; i++) if (d[i] !== e[i]) { d.set(e); this.zeg({ s: 'doel', id: r.id, m: Array.from(e) }); break; } }
  }
}
