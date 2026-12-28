// Wat je verdient, om te zien (S.geldbeeld): bouten, moeren, schroot en fuel cells springen uit wat je kapot maakt, stuiteren, blijven liggen en vliegen naar je toe als je dichtbij komt. En de teller in beeld, die alleen verschijnt als er iets bij komt.
// Overal te gebruiken: S.geldbeeld.strooi(plek in de wereld, { bout: 3, schroot: 1, cel: 0 }). In de winkel S.geldbeeld.vast = true, dan blijft de teller staan. Tellen doet geld.js.
// Elk beeld een keer S.geldbeeld.stap(dt, dtEcht). Twee keer in hetzelfde beeld mag: dan doet de tweede niets. Alles van een soort is een tekenopdracht, en zonder spullen op de grond kost het niets.
import * as T from 'three';
import { bol, kegel, klem, glad, plaat, samen, v3 } from './robotvorm.js';
import { kleur } from './voorwerpen.js';
import { kl } from './deelgeluid.js';

export const BUIT = { blijft: 40, knipper: 6, bij: 2.5, pak: .42, wacht: .55, max: 56, toon: 4.2 }; /* zo lang ligt het er, zo lang knippert het voor het weg is, vanaf waar het naar je toe vliegt, wanneer je het hebt, hoe lang het eerst blijft liggen, hoeveel stuks tegelijk, en hoe lang de teller blijft staan */
const TAU = Math.PI * 2, MESSING = '#e9b552', GOUD = '#f6cf7a', DOF = '#a9763a', IJZER = '#a9b6c2', DONKER = '#5b6470', ROEST = '#c9722c', OP = v3(0, 1, 0), _a = v3(), _b = v3(), _c = v3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), _k = new T.Color(), los = a => (Math.random() * 2 - 1) * a;

// zachte lichtvlekken die naar de camera staan, allemaal in een keer getekend. Ook de drones gebruiken dit (staddrone.js)
export class Halo {
  constructor(ouder, n, rang = 6) {
    this.n = n; this.k = 0; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('plek', this.P = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('kl', this.K = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.instanceCount = 0;
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 plek; attribute vec3 kl; varying vec2 u; varying vec3 k;
void main() { u = position.xy; vec4 m = modelViewMatrix * vec4(plek.xyz, 1.); float d = length(m.xyz); k = kl * exp(-d * .009); m.xyz *= 1. - min(.45, d * .25) / max(d, .01); m.xy += u * plek.w; gl_Position = projectionMatrix * m; }`, fragmentShader: `varying vec2 u; varying vec3 k;
void main() { float d = length(u), a = pow(max(1. - d, 0.), 2.4) * .8 + pow(max(1. - d * 2.8, 0.), 2.) * .9; gl_FragColor = vec4(k * a, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); this.m.frustumCulled = false; this.m.renderOrder = rang; this.m.visible = false; ouder.add(this.m);
  }
  begin() { this.k = 0; }
  zet(x, y, z, r, kl, s) { if (this.k >= this.n || s <= .003) return; const i = this.k++, P = this.P.array, K = this.K.array; P[i * 4] = x; P[i * 4 + 1] = y; P[i * 4 + 2] = z; P[i * 4 + 3] = r; K[i * 3] = kl.r * s; K[i * 3 + 1] = kl.g * s; K[i * 3 + 2] = kl.b * s; }
  eind() { this.m.geometry.instanceCount = this.k; this.m.visible = this.k > 0; if (this.k) this.P.needsUpdate = this.K.needsUpdate = true; }
}

// ---------------- de vormen: liggend, met hun platte kant op y = 0 en het midden boven 0 ----------------
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i)), trek = (punten, gat, d, k, y = 0, rand = .008) => { const s = new T.Shape(punten.map(p => new T.Vector2(...p))); for (const [x, z, r, n] of gat) s.holes.push(new T.Path(ring(n, a => new T.Vector2(x + Math.cos(-a) * r, z + Math.sin(-a) * r)))); const g = new T.ExtrudeGeometry(s, { depth: d - rand * 2, bevelEnabled: true, bevelThickness: rand, bevelSize: rand, bevelSegments: 1, curveSegments: 8 }); return kleur(g.translate(0, 0, rand).rotateX(-Math.PI / 2).translate(0, y, 0), k, .05); };
const VORMEN = {
  moer: () => samen([trek(ring(6, a => [Math.cos(a) * .105, Math.sin(a) * .105]), [[0, 0, .058, 12]], .088, MESSING, 0, .012), kegel(.062, .062, .012, DOF, [0, .012, 0], [0, 0, 0], 12), trek(ring(16, a => [Math.cos(a) * .088, Math.sin(a) * .088]), [[0, 0, .060, 12]], .010, GOUD, .086, .003)]),
  bout: () => samen([kegel(.092, .092, .064, MESSING, [0, .082, -.115], [Math.PI / 2, 0, 0], 6), kegel(.070, .070, .012, GOUD, [0, .082, -.152], [Math.PI / 2, 0, 0], 12), kegel(.108, .108, .016, GOUD, [0, .082, -.076], [Math.PI / 2, 0, 0], 14), kegel(.043, .043, .22, DOF, [0, .082, .040], [Math.PI / 2, 0, 0], 9), ...[0, 1, 2, 3, 4, 5].map(i => kegel(.050, .054, .016, MESSING, [0, .082, -.008 + i * .029], [Math.PI / 2 + .10, 0, 0], 9)), kegel(.043, .020, .026, GOUD, [0, .082, .162], [Math.PI / 2, 0, 0], 9)]),
  wiel: () => samen([trek(ring(40, (a, i) => { const r = i % 4 < 2 ? .182 : .144; return [Math.cos(a) * r, Math.sin(a) * r]; }), [[0, 0, .034, 10], ...ring(5, a => [Math.cos(a) * .090, Math.sin(a) * .090, .026, 7])], .040, IJZER, 0, .007), trek(ring(12, a => [Math.cos(a) * .062, Math.sin(a) * .062]), [[0, 0, .032, 10]], .022, ROEST, .036, .005), trek(ring(20, a => [Math.cos(a) * .136, Math.sin(a) * .136]), [[0, 0, .122, 20]], .008, DONKER, .038, .002)]),
  scherf: () => { const g = trek([[-.17, -.10], [.10, -.12], [.18, -.03], [.13, .10], [-.02, .075], [-.06, .115], [-.16, .08]], [[-.10, 0, .022, 7], [.09, .02, .022, 7]], .020, IJZER, 0, .004), b = trek([[-.17, -.035], [.17, -.045], [.155, .02], [-.168, .025]], [], .006, ROEST, .020, .001), L = [g, b, kegel(.017, .012, .014, GOUD, [.035, .026, -.07], [0, 0, 0], 7), kegel(.017, .012, .014, GOUD, [-.045, .026, .06], [0, 0, 0], 7)]; for (const q of L) { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + 1.7 * x * x + .22 * Math.max(0, z - .02) * (x > 0 ? 1 : .2) + .004); } } return samen(L); },
  cel: () => samen([...[-1, 1].flatMap(s => [kegel(.082, .082, .050, DONKER, [0, .084, s * .118], [Math.PI / 2, 0, 0], 10), kegel(.086, .086, .014, IJZER, [0, .084, s * .092], [Math.PI / 2, 0, 0], 10), kegel(.034, .028, .030, GOUD, [0, .084, s * .152], [s * Math.PI / 2, 0, 0], 8)]), ...ring(4, a => plaat(.016, .012, .20, IJZER, [0, .080, 0]).rotateZ(a + .78).translate(0, .084, 0))]),
  kern: () => samen([kegel(.060, .060, .19, '#ffffff', [0, .084, 0], [Math.PI / 2, 0, 0], 10)])
}, WAT = { bout: ['moer', 'bout'], schroot: ['wiel', 'scherf'], cel: ['cel'] }, LICHT = { bout: new T.Color('#ffb545'), schroot: new T.Color('#b9d2e6'), cel: new T.Color('#ff9a2e') }, HOOG = { moer: .044, bout: .082, wiel: .03, scherf: .03, cel: .084 };

// ---------------- de teller ----------------
const STIJL = `#buit{position:fixed;left:calc(24px + var(--vl,0px));bottom:calc(46px + var(--vb,0px));z-index:3;display:flex;gap:2px;pointer-events:none;opacity:0;transform:translateX(-14px);transition:opacity .35s,transform .35s cubic-bezier(.2,.9,.2,1);font:700 19px/1 var(--strak);color:#f4f7f8;font-variant-numeric:tabular-nums;filter:drop-shadow(0 2px 7px #07090c99)}#buit.aan{opacity:1;transform:none}
#buit span{position:relative;display:flex;align-items:center;gap:7px;padding:7px 13px 7px 9px;background:#151922e8;border-bottom:3px solid var(--k);transition:background .25s}#buit span[hidden]{display:none}#buit span:first-of-type,#buit span.eerst{clip-path:polygon(9px 0,100% 0,100% 100%,0 100%,0 9px);padding-left:12px}#buit svg{width:21px;height:21px;fill:var(--k);flex:none}
#buit span.bij{background:#2a3038f2}#buit span.bij svg{animation:buithup .34s cubic-bezier(.2,1.6,.4,1)}#buit span.bij b{animation:buittel .34s ease-out}@keyframes buithup{0%{scale:1}35%{scale:1.45;rotate:28deg}100%{scale:1}}@keyframes buittel{0%{color:#fff}30%{color:var(--k);scale:1.18}100%{color:#f4f7f8}}#buit b{font-weight:700}
.film #buit,.menuaan #buit,.instelt #buit,.bewerkt #buit,.les #buit,.meldt #buit{display:none}
body[data-invoer=touch] #buit{left:calc(14px + var(--vl,0px));top:calc(23px + var(--vt,0px));bottom:auto;gap:1px;font-size:12px}body[data-invoer=touch] #buit span{gap:4px;padding:3px 7px 3px 5px;border-bottom-width:2px}body[data-invoer=touch] #buit span.eerst{clip-path:polygon(5px 0,100% 0,100% 100%,0 100%,0 5px);padding-left:7px}body[data-invoer=touch] #buit svg{width:13px;height:13px}`;
const TAND = ring(32, (a, i) => { const r = i % 4 < 2 ? 11.4 : 8.6; return `${(12 + Math.cos(a) * r).toFixed(1)} ${(12 + Math.sin(a) * r).toFixed(1)}`; }).join('L'), BEELD = {
  bout: ['#f0b84e', '<path fill-rule="evenodd" d="M6.5 2.5h11L23 12l-5.500 9.500h-11L1 12ZM12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z"/>'], schroot: ['#a9c2d4', `<path fill-rule="evenodd" d="M${TAND}ZM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8Z"/>`],
  cel: ['#ff9a2e', '<path d="M9 1h6v2.500h2.500v3h-11v-3H9ZM7.500 8h9v8.500h-9ZM6.500 18h11v4.500h-11Z"/>'], geld: ['#8dff4a', '<path fill-rule="evenodd" d="M1 5.500h22v13H1ZM12 8.300a3.700 3.700 0 1 0 0 7.400a3.700 3.700 0 1 0 0-7.400ZM4 8.500v2.200a2.200 2.200 0 0 0 2.200-2.200ZM20 15.500v-2.200a2.200 2.200 0 0 0-2.200 2.200Z"/>'] };

export class GeldBeeld {
  constructor(S) {
    Object.assign(this, { S, vast: false, bij: null, L: [], rij: 0, rijT: 0, toonT: 0, tikT: 0, hier: S.hier }); const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .34, metalness: .5, emissive: '#6a5030', emissiveIntensity: .28 }), kern = new T.MeshBasicMaterial({ color: new T.Color('#ffa63c').multiplyScalar(2.2), toneMapped: false });
    this.M = {}; for (const n in VORMEN) { const m = this.M[n] = new T.InstancedMesh(VORMEN[n](), n === 'kern' ? kern : mat, BUIT.max); m.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < BUIT.max; i++) m.setColorAt(i, _k.setRGB(1, 1, 1)); m.count = 0; m.visible = false; m.frustumCulled = false; m.castShadow = n !== 'kern'; m.receiveShadow = n !== 'kern'; S.scene.add(m); } this.halo = new Halo(S.scene, BUIT.max, 5);
    /* de teller */ const s = document.createElement('style'); s.textContent = STIJL; document.head.append(s); const e = this.el = document.createElement('div'); e.id = 'buit'; this.vak = {}; for (const n in BEELD) { const q = document.createElement('span'); q.style.setProperty('--k', BEELD[n][0]); q.innerHTML = `<svg viewBox="0 0 24 24">${BEELD[n][1]}</svg><b></b>`; q.hidden = true; e.append(q); this.vak[n] = { q, b: q.querySelector('b'), n: S.geld.b[n] || 0, toon: S.geld.b[n] || 0, t: 0 }; } document.getElementById('leven').parentElement.append(e);
  }
  // laat spullen uit iets springen. hoe = { richt: { x, z } waar het heen vliegt, hard: hoe hard }
  strooi(p, wat, hoe = {}) {
    const { L } = this, r = hoe.richt, h = hoe.hard ?? 1; let j = 0; for (const soort of ['bout', 'schroot', 'cel']) for (let i = 0; i < (wat[soort] || 0); i++, j++) { if (L.length >= BUIT.max) L.shift(); const a = j * 2.4 + Math.random() * .9, s = (1.2 + Math.random() * 1.9) * h, W = WAT[soort]; L.push({ soort, vorm: W[(this.beurt = (this.beurt || 0) + 1) % W.length], p: v3(p.x + Math.sin(a) * .12, p.y + .10, p.z + Math.cos(a) * .12), v: v3(Math.sin(a) * s + (r ? r.x * 2.2 * h : 0), (3.6 + Math.random() * 2.1) * (.6 + .4 * h), Math.cos(a) * s + (r ? r.z * 2.2 * h : 0)), q: new T.Quaternion().setFromAxisAngle(_a.set(los(1), los(1), los(1)).normalize(), Math.random() * 6), w: v3(los(13), los(9), los(13)), plat: new T.Quaternion(), yaw: Math.random() * TAU, t: -Math.random() * .1, st: 'lucht', s: 0, f: Math.random() * 6, n: 0 }); }
  }
  wis() { this.L.length = 0; }
  get ligt() { return this.L.length; }
  // het dichtste dat er ligt, binnen ver
  dichtst(p, ver) { let b = null; for (const q of this.L) { const l = q.t > 0 ? q.p.distanceTo(p) : 99; if (l < ver) { ver = l; b = q; } } return b; }
  straal(p, d, l) { return this.S.world.castRayAndGetNormal(new this.S.RAP.Ray(p, d), l, true, undefined, undefined, undefined, this.S.held.lijf, this.vastF ??= k => !k.parent()?.isDynamic()); }

  stap(dt, dtEcht = dt) {
    const { S } = this; if (S.hier !== this.hier) { this.hier = S.hier; this.wis(); } if (S.tijd === this.nu_ && dt > 0) return; this.nu_ = S.tijd; this.teller(dtEcht); this.tikT -= dt; if ((this.rijT -= dt) <= 0) this.rij = 0; const { L } = this; if (!L.length) { if (this.was) { this.was = false; for (const n in this.M) this.M[n].visible = false; this.halo.begin(); this.halo.eind(); } return; } this.was = true;
    for (let i = L.length - 1; i >= 0; i--) if (dt > 0 && this.een(L[i], dt)) L.splice(i, 1); this.teken();
  }
  // een ding: vliegen, stuiteren, liggen, of naar je toe. Geeft terug of het weg is
  een(q, dt) {
    const { S } = this, p = q.p, P = S.p; q.t += dt; if (q.t < 0) return false; q.s = Math.min(1, q.s + dt / .14); if (q.t > BUIT.blijft || p.y < P.y - 70) return true; const d = _a.copy(P).sub(p), l = d.length();
    if (q.st !== 'naar' && q.t > BUIT.wacht && l < BUIT.bij && !S.held.flauw && !S.riool.film) { q.st = 'naar'; q.n = 0; q.v.multiplyScalar(.35).addScaledVector(OP, 1.7); }
    if (q.st === 'naar') { q.n += dt; if (l < BUIT.pak || q.n > 1.6) { this.raap(q); return true; } const u = Math.min(1, q.n / .5), wil = _b.copy(d).multiplyScalar((2 + 17 * u * u + S.held.snel().x * 0) / l); { const h = S.held.snel(); wil.x += h.x * u; wil.y += h.y * u; wil.z += h.z * u; } q.v.lerp(wil, 1 - Math.exp(-(3 + 16 * u) * dt)); p.addScaledVector(q.v, dt); this.draai(q, dt); q.s = Math.min(q.s, .55 + .45 * glad(.2, 1.3, l)); return false; }
    if (q.st === 'ligt') { q.q.slerp(q.plat, 1 - Math.exp(-13 * dt)); return false; }
    q.v.y -= 20 * dt; const s = q.v.length(); if (Math.hypot(q.v.x, q.v.z) > .8) { const h = this.straal(p, _b.copy(q.v).divideScalar(s), s * dt + .10); if (h && h.normal.y < .5) { const n = h.normal, a = q.v.x * n.x + q.v.y * n.y + q.v.z * n.z; if (a < 0) { q.v.x -= 1.45 * a * n.x; q.v.y -= 1.45 * a * n.y; q.v.z -= 1.45 * a * n.z; } } }
    p.addScaledVector(q.v, dt); this.draai(q, dt); const h = q.v.y < .5 && this.straal(_b.set(p.x, p.y + .5, p.z), _c.set(0, -1, 0), 1.2 + s * dt); if (!h) return false; const y = p.y + .5 - h.timeOfImpact; if (p.y > y + .012) return false; p.y = y + .004; const klap = -q.v.y; if (klap > 1.5) { q.v.y = klap * (.40 + Math.random() * .10); q.v.x *= .66; q.v.z *= .66; q.w.multiplyScalar(.62); q.w.x += los(4); q.w.z += los(4); if (this.tikT <= 0) { this.tikT = .035; kl(S, q.soort === 'schroot' ? 'U68' : q.soort === 'cel' ? 'U69' : 'U67', .30 * klem(klap / 6, .2, 1), { pos: p, ver: 8, wissel: .16 }, () => S.geluid.tik(.20 * klem(klap / 6, .2, 1) * klem(1.2 - l / 18, 0, 1), (q.soort === 'schroot' ? 900 : q.soort === 'cel' ? 1300 : 2100) * (.88 + Math.random() * .25))); } return false; }
    q.v.set(0, 0, 0); q.st = 'ligt'; q.plat.setFromUnitVectors(OP, _b.set(h.normal.x, h.normal.y, h.normal.z)).multiply(_q.setFromAxisAngle(OP, q.yaw)); return false;
  }
  draai(q, dt) { const w = q.w.length(); if (w > .01) q.q.premultiply(_q.setFromAxisAngle(_c.copy(q.w).divideScalar(w), w * dt)); }
  raap(q) { const { S } = this, G = S.geluid; S.geld.erbij(q.soort, 1); this.rij = Math.min(12, this.rij + 1); this.rijT = .8; if (S.klank?.kan('U70')) S.klank.speel('U70', q.soort === 'cel' ? .34 : .24, { toon: (q.soort === 'cel' ? .85 : 1) * (1 + .035 * this.rij), wissel: .02 }); else if (q.soort === 'cel') { G.ping(.8); G.stem(330, 660, .35, .05, { diep: 0, toon: 2600, ruis: .1 }); } else { G.tik(.34, (q.soort === 'schroot' ? 1050 : 1650) + 105 * this.rij); G.tik(.13, 3400 + 160 * this.rij); } this.bij?.(q.soort); }
  teken() {
    const { M, halo } = this, T_ = this.S.tijd; for (const n in M) M[n].count = 0; halo.begin(); for (const q of this.L) {
      if (q.t < 0) continue; const rest = BUIT.blijft - q.t; if (rest < BUIT.knipper && (T_ * (rest < 2 ? 9 : 5)) % 1 > (rest < 2 ? .5 : .68)) continue; const h = HOOG[q.vorm], m = M[q.vorm], i = m.count++; _a.set(0, h, 0).applyQuaternion(q.q); _b.set(q.p.x, q.p.y + h, q.p.z).sub(_a); /* hij draait om zijn midden */ _m.compose(_b, q.q, _c.setScalar(Math.max(.01, q.s))); m.setMatrixAt(i, _m); const gl = Math.max(0, Math.sin(T_ * 2.1 + q.f)) ** 14; m.setColorAt(i, _k.setScalar(1 + 1.1 * gl + (q.st === 'naar' ? .8 : 0))); if (q.vorm === 'cel') M.kern.setMatrixAt(M.kern.count++, _m);
      halo.zet(q.p.x, q.p.y + h, q.p.z, (q.soort === 'cel' ? .60 : .36) * q.s, LICHT[q.soort], (q.soort === 'cel' ? .50 + .12 * Math.sin(T_ * 5 + q.f) : .10) + .16 * gl + (q.st === 'naar' ? .10 : 0));
    } halo.eind(); for (const n in M) { const m = M[n]; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  }
  // de teller volgt geld.js vanzelf. Hij staat er alleen als er iets bij of af gaat, of als vast aan staat
  teller(dt) {
    const b = this.S.geld.b; for (const n in this.vak) { const v = this.vak[n], w = b[n] || 0; if (w !== v.n) { v.n = w; v.t = BUIT.toon; this.toonT = BUIT.toon; v.wip = true; } if (v.toon !== v.n) { const d = v.n - v.toon, s = Math.max(1, Math.ceil(Math.abs(d) * Math.min(1, dt * 9))); v.toon += Math.sign(d) * Math.min(Math.abs(d), s); } if (v.t > 0) v.t -= dt; if (v.zegt !== v.toon) { v.zegt = v.toon; v.b.textContent = v.toon; } if (v.wip) { v.wip = false; v.q.classList.remove('bij'); void v.q.offsetWidth; v.q.classList.add('bij'); } }
    this.toonT = Math.max(0, this.toonT - dt); const aan = this.vast || this.toonT > 0; if (aan !== this.aan_) { this.aan_ = aan; this.el.classList.toggle('aan', aan); if (!aan) for (const n in this.vak) this.vak[n].q.classList.remove('bij'); } if (!aan) return; let eerst = true; for (const n in this.vak) { const v = this.vak[n], zie = v.n > 0 || v.t > 0 || this.vast && n === 'geld'; if (v.q.hidden === zie) v.q.hidden = !zie; if (zie) { v.q.classList.toggle('eerst', eerst); eerst = false; } }
  }
}
