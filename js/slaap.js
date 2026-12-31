// Slapen: wat een tijd niet bewogen of veranderd is (huizen, muren, buizen, spullen op straat) slaat het spel over bij het uitrekenen en bij het nakijken voor de tweede kern (kernlijn.js). In de stad werden 430 dingen per beeld nagekeken en waren er 53 echt anders.
// Alleen het beeld van de tweede kern gebruikt dit. Tekent het spel zelf, of vraagt een spelregel waar iets staat, dan gaat alles zoals altijd.
// Wakker worden gaat in hetzelfde beeld, nooit later: kijk() vergelijkt elk beeld plek, draaiing, grootte, zichtbaar, vorm en stof van alles wat slaapt (dat is veel goedkoper dan uitrekenen en opsturen), en een vorm die verandert meldt zich zelf (raak). Stoffen gaan altijd gewoon mee, dus water en neon blijven bewegen. controle() kijkt daarnaast om de beurt een paar groepjes helemaal na; vindt die iets (mis), dan klopt er een regel hier niet.
// ?slaap=0 zet het uit.
import * as T from 'three';
/* RUST = zoveel beelden stil voor iets mag slapen, en twee keer zo lang na elke keer dat het toch bewoog. ZOEK = om de zoveel beelden kijken wie er bij kan. RONDE = in zoveel beelden is iedereen een keer helemaal nagekeken */
const RUST = 40, ZOEK = 40, RONDE = 60, NIETS = T.Object3D.prototype.onBeforeRender, MAG = !/[?&]slaap=0/.test(globalThis.location?.search || '');
/* bezig = de slaper van wie nu een beeld gemaakt wordt. raak = vormen van slapende dingen die net veranderd zijn */
const Z = { bezig: null, raak: [] }, tekent = o => o.isMesh || o.isSprite || o.isPoints || o.isLine;

/* hetzelfde als in three.js, maar een slapend groepje slaat hij over zolang wat erboven zit op zijn plek staat. force zegt daar niets over: three geeft dat elk beeld door aan alles onder een groep, ook als er niets bewoog */
const O = T.Object3D.prototype; O.slaap_ = null; /* te ver weg om te zien (verweg in gloed.js): de slaper die dat weet, en in welk beeld */ O.ver_ = null; O.verNu_ = 0;
O.updateMatrixWorld = function (force) {
  if (this.ver_ !== null && this.ver_ === Z.bezig) return; /* wat verborgen is, teken je niet: net als in spel.js is 1 op de 24 beelden genoeg. Bewoog wat erboven zit, dan onthoudt hij dat tot hij weer te zien is */ if (!this.visible && Z.bezig !== null && Z.bezig.mag && (Z.bezig.K.nu + this.id) % 24 !== 0) { if (force) this.matrixWorldNeedsUpdate = true; return; } const s = this.slaap_; if (s !== null && s.van === Z.bezig) { const { p } = s, e = this.parent.matrixWorld.elements; let i = 0; while (i < 16 && p[i] === e[i]) i++; if (i === 16) return; s.van.wek(s, true); }
  if (this.matrixAutoUpdate) this.updateMatrix();
  if (this.matrixWorldNeedsUpdate || force) { if (this.matrixWorldAutoUpdate === true) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); } this.matrixWorldNeedsUpdate = false; force = true; }
  const K = this.children; for (let i = 0, n = K.length; i < n; i++) K[i].updateMatrixWorld(force);
};
/* een vorm die verandert terwijl zijn ding slaapt, meldt zich */
for (const P of [T.BufferAttribute.prototype, T.InterleavedBuffer.prototype]) { P.slaap_ = false; Object.defineProperty(P, 'needsUpdate', { configurable: true, set(v) { if (v === true) { this.version++; if (this.slaap_) Z.raak.push(this); } } }); }
{ const P = T.BufferGeometry.prototype; P.slaap_ = false; for (const n of ['setAttribute', 'deleteAttribute', 'setIndex', 'setDrawRange']) { const oud = P[n]; P[n] = function (a, b) { if (this.slaap_) Z.raak.push(this); return oud.call(this, a, b); }; } }

export class Slaper {
  constructor(K) { this.K = K; this.mag = MAG && K.baas.slapen !== false; this.L = []; /* stof -> { id, G }, en vorm of onderdeel van een vorm -> groepjes */ this.M = new Map(); this.V = new Map(); this.weg_ = false; this.W = []; this.tel = { wek: 0, mis: 0, wat: [] }; }
  get n() { let n = 0; for (const g of this.L) n += g.recs.length; return n; }
  // ---------------- elk beeld ----------------
  // voor het uitrekenen: wie is er veranderd?
  kijk() {
    Z.bezig = this; if (Z.raak.length) { for (const a of Z.raak) for (const g of [...this.V.get(a) || []]) this.wek(g, true); Z.raak.length = 0; } const { L } = this; for (let i = 0; i < L.length; i++) if (!L[i].wakker && this.anders(L[i])) this.wek(L[i], true);
  }
  anders(g) {
    const { k: N, f: F, r: R, c: C } = g; for (let i = 0, j = 0; i < N.length; i++, j += 10) { const o = N[i]; if (!o.visible || o.children.length !== C[i]) return true;
      if (o.matrixAutoUpdate) { const p = o.position, q = o.quaternion, s = o.scale; if (p.x !== F[j] || p.y !== F[j + 1] || p.z !== F[j + 2] || q._x !== F[j + 3] || q._y !== F[j + 4] || q._z !== F[j + 5] || q._w !== F[j + 6] || s.x !== F[j + 7] || s.y !== F[j + 8] || s.z !== F[j + 9]) return true; } else if (o.matrixWorldNeedsUpdate) return true;
      const r = R[i]; if (r === null) continue; if (o.geometry !== g.v[i] || o.material !== g.m[i] || o.renderOrder !== r.v || o.castShadow !== r.c || o.receiveShadow !== r.o || o.layers.mask !== r.l || o.frustumCulled !== r.f) return true; if (o.isInstancedMesh && (r.n !== o.count || r.iv !== o.instanceMatrix.version || r.kv !== o.instanceColor?.version)) return true; } return false;
  }
  // de stoffen van alles wat slaapt gaan gewoon elk beeld mee
  stoffen() { const { K } = this; Z.bezig = null; let om = null; for (const [m, e] of this.M) if (K.stof(m) !== e.id) (om ??= []).push(...e.G); if (om) for (const g of om) this.wek(g, true); this.controle(); }
  /* wat te ver weg is om te zien (de spullen van het oefenveld) hoeft ook niet uitgerekend te worden. Komt het dichtbij, dan nu meteen wel */
  ver(W) { if (!this.mag) return; const { nu } = this.K; for (const o of W) o.verNu_ = nu; for (const o of this.W) if (o.verNu_ !== nu) { o.ver_ = null; o.updateMatrixWorld(); } for (const o of W) o.ver_ = this; this.W = W; }
  // na het langslopen: wie is niet gezien (de groep erboven is verborgen, te ver weg of weggehaald)? Die gaat uit
  na(uit) { const { nu } = this.K; for (const g of this.L) if (!g.wakker && g.t !== nu) { this.wek(g, false, false); for (const r of g.recs) { r.aan = false; uit.push(r.id); } } if (this.weg_) { this.weg_ = false; this.L = this.L.filter(g => !g.wakker); } if (this.mag && nu % ZOEK === 7 && this.K.stand === 'aan') this.zoek(); }
  wek(g, onrust, terug = true) {
    if (g.wakker) return; g.wakker = this.weg_ = true; g.w.slaap_ = null; const { K } = this; if (onrust) this.tel.wek++; for (const r of g.recs) { r.tv = K.nu; if (onrust && r.wek < 5) r.wek++; if (terug) (K.bezig ? K.bij : K.zicht).push(r); }
    for (const m of g.mat) { const e = this.M.get(m); e.G.delete(g); if (!e.G.size) this.M.delete(m); } for (const a of g.vorm) { const e = this.V.get(a); e.delete(g); if (!e.size) { this.V.delete(a); a.slaap_ = false; } }
  }
  /* iedereen wakker: het spel tekent weer zelf, of er wordt iets opgeruimd dat hier nog gebruikt wordt */ alles() { if (Z.bezig === this) Z.bezig = null; for (const o of this.W) o.ver_ = null; this.W = []; for (const g of this.L) this.wek(g, false); if (!this.K.bezig) { this.L = []; this.weg_ = false; } }
  kent(x) { return this.M.has(x) || this.V.has(x); }
  zet(aan) { this.mag = aan; if (!aan) this.alles(); }
  /* het vangnet, een paar groepjes per beeld */
  controle() {
    const { K, L } = this, n = L.length; if (!n) return; for (let i = Math.ceil(n / RONDE); i > 0; i--) { const g = L[this.b = ((this.b || 0) + 1) % n]; if (g.wakker) continue; let j = 0, fout = null; const loop = o => { if (fout) return; if (g.k[j] !== o) { fout = 'andere onderdelen'; return; } const r = g.r[j++]; if (o.onBeforeRender !== NIETS) fout = 'onBeforeRender'; if (r) { const e = o.matrixWorld.elements; for (let q = 0; q < 16; q++) if (e[q] !== r.m[q]) { fout = 'plek'; break; } if (K.vorm(o.geometry) !== r.g || K.G.get(o.geometry).tv === K.nu) fout = 'vorm'; } for (const c of o.children) loop(c); }; loop(g.w);
      if (fout) { this.tel.mis++; if (this.tel.wat.length < 9) this.tel.wat.push(fout + ' ' + (g.w.name || g.w.type)); this.wek(g, true); } }
  }
  // ---------------- wie mag er slapen ----------------
  zoek() {
    const nieuw = []; for (const o of this.K.scene.children) if (o.visible && this.ga(o, 0, nieuw) > 0) nieuw.push([o, 0]); if (!nieuw.length) return; const S = new Set(); for (const [o, go] of nieuw) this.leg(o, go, S); this.K.zicht = this.K.zicht.filter(r => !S.has(r));
  }
  /* hoeveel er in dit groepje getekend wordt als het helemaal mag slapen, anders -1. Wat er los in mag, komt in nieuw */
  ga(o, go, nieuw) {
    if (o.slaap_ !== null) return -1; const g2 = o.isGroup ? o.renderOrder : go; let ok = this.stil(o), n = tekent(o) ? 1 : 0, kan = null; for (const c of o.children) { if (!c.visible) { ok = false; continue; } const m = this.ga(c, g2, nieuw); if (m < 0) ok = false; else if (m > 0) { n += m; (kan ??= []).push([c, g2]); } } if (ok) return n; if (kan) nieuw.push(...kan); return -1;
  }
  stil(o) {
    if (o.isLight || o.isCamera || o.isBone || o.isSkinnedMesh || o.isLOD || o.isSprite || o.morphTargetInfluences?.length || !o.matrixWorldAutoUpdate || o.onBeforeRender !== NIETS || Object.hasOwn(o, 'updateMatrixWorld')) return false; if (!tekent(o)) return true; const { K } = this, { nu } = K, r = K.D.get(o); if (!r || r.t !== nu || nu - r.tv < RUST << r.wek) return false; const g = o.geometry, q = K.G.get(g), d = g.drawRange; return !!q && nu - q.tv >= RUST && d.start === 0 && d.count === Infinity;
  }
  leg(w, go, S) {
    const k = []; w.traverse(o => { k.push(o); }); const { K } = this, f = new Float64Array(k.length * 10), g = { van: this, w, go, p: Float64Array.from(w.parent.matrixWorld.elements), t: K.nu, wakker: false, k, f, c: k.map(o => o.children.length), r: k.map(o => tekent(o) ? K.D.get(o) : null), v: k.map(o => o.geometry || null), m: k.map(o => o.material || null), recs: [], mat: new Set(), vorm: new Set() };
    k.forEach((o, i) => { const p = o.position, q = o.quaternion, s = o.scale; f.set([p.x, p.y, p.z, q._x, q._y, q._z, q._w, s.x, s.y, s.z], i * 10); if (!g.r[i]) return; g.recs.push(g.r[i]); S.add(g.r[i]); for (const m of Array.isArray(o.material) ? o.material : [o.material]) g.mat.add(m); const G = o.geometry; g.vorm.add(G); for (const n in G.attributes) g.vorm.add(G.attributes[n].data || G.attributes[n]); if (G.index) g.vorm.add(G.index); if (o.isInstancedMesh) { g.vorm.add(o.instanceMatrix); if (o.instanceColor) g.vorm.add(o.instanceColor); } });
    for (const m of g.mat) { let e = this.M.get(m); if (!e) this.M.set(m, e = { id: K.stof(m), G: new Set() }); e.G.add(g); } for (const a of g.vorm) { let e = this.V.get(a); if (!e) { this.V.set(a, e = new Set()); a.slaap_ = true; } e.add(g); } w.slaap_ = g; this.L.push(g);
  }
}
