// Een poot van de robotspin vastbinden: de haak vliegt aan het touw naar de poot. Zodra hij die raakt knapt het touw van de arm van de held. De haak draait er een paar keer omheen, het losse eind windt zich mee om de poot, en de haak zwiept door naar de poot ernaast (spinband.js).
// Er blijft niets aan de held hangen en niets in de grond zitten: dat wil de eigenaar zo, alleen de poten zitten aan elkaar. Alleen beeld en tijd, geen regels. zag(soort, plek): schot, om (elke ronde), haak (hij is rond), los (het touw knapt).
import * as T from 'three';
import { v3, klem, glad, TAU } from './rioolbak.js';
// snel: m/s van de haak. wikkel: hoe lang hij om de poot draait. wijd: hoe ver de haak er dan vandaan is (begin, eind). hoog: van waar tot waar het touw om zijn scheen zit, meters boven zijn enkel. straal: zo dik is de poot daar, van boven naar onder.
export const BIND = { snel: 34, wikkel: .62, wijd: [.95, .42], hoog: [1.10, .30], straal: [.165, .125], dik: .025 };
const Y = v3(0, 1, 0), A = v3(), B = v3(), C = v3(), D = v3(), mix = (a, b, u) => a + (b - a) * u, N = 230, STAART = 18, E = v3();
// een punt halverwege s[i] en s[i + 1], met een vloeiende bocht
const half = (s, i, uit) => { const a = s[Math.max(0, i - 1)], b = s[i], c = s[i + 1], d = s[Math.min(s.length - 1, i + 2)]; return uit.set((9 * (b.x + c.x) - a.x - d.x) / 16, (9 * (b.y + c.y) - a.y - d.y) / 16, (9 * (b.z + c.z) - a.z - d.z) / 16); };
/* een stof voor alle touwen: ook spinband.js gebruikt hem */ export const TOUWSTOF = new T.MeshStandardMaterial({ color: '#e8c08c', flatShading: true, roughness: .8, emissive: '#5a3a1c', emissiveIntensity: .5 });
export class Pootvast {
  // hoog(x, z) = de vloer, haak = de haak van de held (vorm en stof)
  constructor(ouder, hoog, haak) {
    this.w = new T.Group(); ouder.add(this.w); this.hoog = hoog; this.zag = null; this.st = 'weg'; this.t = 0; this.tril = 0; const ix = []; for (let i = 0; i < N - 1; i++) for (let k = 0; k < 5; k++) { const a = i * 5 + k, b = i * 5 + (k + 1) % 5; ix.push(a, b, a + 5, b, b + 5, a + 5); }
    this.pos = new Float32Array(N * 15); this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); this.g.setIndex(ix); this.m = new T.Mesh(this.g, TOUWSTOF); this.m.frustumCulled = false; this.m.castShadow = true; this.haak = new T.Mesh(haak.geometry, haak.material); this.haak.scale.setScalar(2.1); this.haak.castShadow = true; this.w.add(this.m, this.haak); this.w.visible = false; this.P = Array.from({ length: N }, () => v3()); this.kant = v3(); /* op = zoveel hoger om zijn scheen: daaronder zit al een touw */ this.op = 0;
  }
  weg() { this.w.removeFromParent(); this.g.dispose(); }
  // het assenstelsel van de scheen: van zijn enkel omhoog, met x naar de schutter toe
  as() { const { q } = this, ax = (this.ax ??= v3()).subVectors(q.knie_, q.en).normalize(), x = (this.x ??= v3()).copy(this.kant).addScaledVector(ax, -ax.dot(this.kant)).normalize(); (this.z ??= v3()).crossVectors(ax, x); }
  // een plek om de scheen: psi = hoe ver rond, r = afstand tot het hart, h = meters boven de enkel
  om(psi, r, h, uit) { const f = -Math.PI / 2 - psi; return uit.copy(this.q.en).addScaledVector(this.ax, h).addScaledVector(this.x, Math.cos(f) * r).addScaledVector(this.z, Math.sin(f) * r); }
  // hij schiet rakelings langs de poot, tot het touw de poot raakt en hij rond moet
  voorbij(uit) { const r = BIND.straal[0]; this.om(0, r, this.hoogte(0), uit); this.om(.02, r, this.hoogte(0), D).sub(uit).normalize(); return uit.addScaledVector(D, Math.sqrt(BIND.wijd[0] ** 2 - r * r)); }
  dikte(psi) { return mix(...BIND.straal, klem(psi / this.eind, 0, 1)) + .046 * this.op; }
  hoogte(psi) { return mix(BIND.hoog[0], BIND.hoog[1], klem(psi / this.eind, 0, 1)) + .045 * Math.sin(psi * 1.7 + 1) + this.op; }
  // q = de poot (spinvorm.js), pols() = waar het touw aan zijn arm zit, naar = de poot ernaast, waar de haak zo heen zwiept
  schiet(q, pols, op, naar) {
    this.op = op; this.q = q; this.pols = pols; const p = pols(); this.kant.subVectors(p, q.voet).setY(0).normalize(); this.as();
    /* zoveel rondjes dat de haak precies de goede kant op zwiept als hij rond is */ const d = B.subVectors(naar, q.en), gx = d.dot(this.x), gz = d.dot(this.z), r = Math.hypot(gx, gz), f = Math.atan2(gz, gx) + Math.acos(klem(BIND.straal[1] / r, -1, 1)); let e = (-Math.PI / 2 - f) % TAU; if (e < 0) e += TAU; this.eind = e + TAU * (e < 2.4 ? 4 : 3); this.van = p.clone(); this.voorbij(C); this.T = klem(p.distanceTo(C) / BIND.snel, .10, .4); this.t = 0; this.rond = 0; this.st = 'vlucht'; this.w.visible = true; this.zag?.('schot', p); return this;
  }
  // het touw knapt van zijn arm, zodra de haak de poot raakt: het losse eind zwiept terug. De haak draait gewoon verder
  laatlos() { if (this.st !== 'vast' && this.st !== 'wikkel') return; const p = this.pols(), a = this.begin(v3()), l = p.distanceTo(a); this.l = l * .92 / (STAART - 1); this.s = Array.from({ length: STAART }, (_, i) => v3().lerpVectors(a, p, i / (STAART - 1))); this.o = this.s.map((q, i) => { const u = i / (STAART - 1); return q.clone().addScaledVector(D.subVectors(a, p).normalize(), -.085 * u).add(v3(Math.sin(i * 1.3) * .02 * u, -.075 * u, Math.cos(i * 1.9) * .02 * u)); }); this.st = 'los'; this.losT = 0; this.l1 = this.l; this.zag?.('los', p); if (this.rondom) this.over(); }
  begin(uit) { return this.om(0, BIND.straal[0], this.hoogte(0), uit); }
  // de haak gaat verder in spinband.js. Het losse eind windt zich om zijn poot, en dan is dit touw klaar
  over() { if (this.st !== 'los') { this.klaar = true; return; } this.overT = 0; this.l0 = this.l; this.haak.visible = false; }
  staartStap(dt) { const { s, o } = this, n = klem(Math.round(dt * 120), 1, 4), h = 1 / 120, V = this.vl ??= new Float32Array(STAART); for (let i = 1; i < STAART; i++) V[i] = this.hoog(s[i].x, s[i].z); this.begin(A); for (let k = 0; k < n; k++) { for (let i = 1; i < STAART; i++) { const q = s[i], w = q.y < V[i] + .04 ? .80 : .988; D.subVectors(q, o[i]).multiplyScalar(w); o[i].copy(q); q.add(D); q.y -= 20 * h * h; } for (let r = 0; r < 10; r++) { s[0].copy(A); for (let i = 1; i < STAART; i++) { const d = D.subVectors(s[i], s[i - 1]), l = d.length() || 1e-5, f = (l - this.l) / l, a = i === 1 ? 0 : .5; s[i - 1].addScaledVector(d, f * a); s[i].addScaledVector(d, -f * (1 - a)); } } for (let i = 1; i < STAART; i++) { const g = V[i] + BIND.dik; if (s[i].y < g) s[i].y = g; } } }
  stap(dt) {
    if (this.st === 'weg' || this.klaar) return; this.t += dt; this.as(); if (this.overT !== undefined) { this.overT += dt; const u = klem(this.overT / .55, 0, 1); this.l = this.l0 * (1 - u * u); if (u >= 1) { this.klaar = true; this.w.visible = false; return; } } const { P, eind } = this, t = this.t, W = BIND.wikkel, H = this.haak; let n = 0, psi = 0, hk = this.hk ??= v3(), ri = this.ri ??= v3(); const zet = p => { if (n < N) P[n++].copy(p); }; const p = this.st === 'los' ? null : this.pols(), u = klem((t - this.T) / W, 0, 1); this.tril *= Math.exp(-5.5 * dt);
    if (t < this.T) { /* op weg erheen, het touw slingert er als een spiraal achteraan */ const k = t / this.T; this.voorbij(C); hk.lerpVectors(this.van, C, k); ri.subVectors(C, this.van).normalize(); D.crossVectors(ri, Y).normalize(); B.crossVectors(ri, D); const l = p.distanceTo(hk); for (let i = 0; i <= 40; i++) { const e = i / 40, w = .05 * klem(l / 1.5, 0, 1) * Math.sin(Math.PI * e) ** .5, h = e * l * 5 - t * 30; zet(A.lerpVectors(p, hk, e).addScaledVector(D, Math.cos(h) * w).addScaledVector(B, Math.sin(h) * w)); } }
    else {
      /* eromheen, en hoe korter het touw hoe sneller */ psi = eind * (.75 * u + .25 * u * u); if (Math.floor(psi / TAU) > this.rond) { this.rond++; this.zag?.('om', this.om(psi, this.dikte(psi), this.hoogte(psi), v3())); } if (this.st !== 'los') this.st = u >= 1 ? 'vast' : 'wikkel'; /* elk rondje trekt een stuk van het losse eind naar binnen */ else if (this.overT === undefined) this.l = this.l1 * (1 - .62 * u * u);
      if (this.st === 'los') { this.losT += dt; this.staartStap(dt); for (let i = STAART - 1; i > 0; i--) { zet(this.s[i]); zet(half(this.s, i - 1, E)); } } else { const a = this.begin(A).clone(), l = p.distanceTo(a), z = l * .05; for (let i = 0; i < 16; i++) { const e = i / 16; B.lerpVectors(p, a, e); B.y -= z * 4 * e * (1 - e); B.y += this.tril * Math.sin(t * 90) * Math.sin(Math.PI * e); zet(B); } }
      const M = Math.max(2, Math.ceil(psi / .36)); for (let i = 0; i <= M; i++) { const s = psi * i / M; zet(this.om(s, this.dikte(s) + .008 * Math.sin(s * 3), this.hoogte(s), B)); }
      if (this.overT !== undefined || this.rondom) { this.teken(n); return; } /* van de poot naar de haak, die nog rondzwaait. Is hij rond, dan tekent spinband.js de haak en het touw naar de poot ernaast */
      const c = P[n - 1].clone(), r = mix(...BIND.wijd, u), wijd = Math.sqrt(Math.max(.01, r * r - this.dikte(psi) ** 2)); this.om(psi + .02, this.dikte(psi), this.hoogte(psi), D); D.sub(c).normalize(); hk.copy(c).addScaledVector(D, wijd); ri.copy(D); const st = 10; for (let i = 1; i <= st; i++) { const e = i / st; B.lerpVectors(c, hk, e); B.y += this.tril * .7 * Math.sin(t * 97 + 1) * Math.sin(Math.PI * e); zet(B); }
      if (u >= 1) { this.rondom = true; H.visible = false; this.zag?.('haak', hk); if (this.st === 'los') this.over(); }
    }
    H.position.copy(hk); H.quaternion.setFromUnitVectors(A.set(0, 0, 1), ri); if (this.tril > .01) H.rotateX(.6 * this.tril * Math.sin(t * 80));
    this.teken(n);
  }
  teken(n) { const { P, pos } = this; let k = 0; this.g.setDrawRange(0, Math.max(0, n - 1) * 30); for (let i = 0; i < n; i++) { const p = P[i]; A.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]); if (A.lengthSq() < 1e-10) A.set(0, 1, 0); A.normalize(); D.crossVectors(A, Math.abs(A.y) > .95 ? B.set(1, 0, 0) : Y).normalize(); B.crossVectors(A, D); const r = BIND.dik; for (let e = 0; e < 5; e++) { const c = Math.cos(e * 1.2566) * r, s = Math.sin(e * 1.2566) * r; pos[k++] = p.x + D.x * c + B.x * s; pos[k++] = p.y + D.y * c + B.y * s; pos[k++] = p.z + D.z * c + B.z * s; } } this.g.attributes.position.needsUpdate = true; }
}
// Kling maakt een nieuwe grapple aan zijn arm: hij flitst naar de pols, last eromheen, en dan klikt de nieuwe haak eruit. Tijden in seconden vanaf het moment dat hij vertrekt
export const REPARATIE = { komt: .30, last: .42, klaar: 1.12, weg: 1.45, eind: 1.8, ver: .23 };
// waar Kling is (p) en hoe hard hij last (0 tot 1). van = waar hij vandaan komt, pols = de pols van de held, op = de kant van de rug van zijn hand
export function klingBij(t, van, pols, op, uit) {
  const R = REPARATIE, k = glad(0, R.komt, t), w = glad(R.weg, R.eind, t), a = 1.2 * Math.sin((t - R.komt) * 4.4), d = R.ver * (1 + .10 * Math.sin(t * 9)); A.crossVectors(op, Y); if (A.lengthSq() < .01) A.set(1, 0, 0); A.normalize(); B.crossVectors(A, op); uit.p.copy(pols).addScaledVector(op, d * .92).addScaledVector(A, Math.cos(a) * d * .55).addScaledVector(B, Math.sin(a) * d * .55); C.copy(van).lerp(uit.p, k); C.y += .25 * Math.sin(Math.PI * k); uit.p.copy(C); if (w) { C.copy(van); uit.p.lerp(C, w); uit.p.y += .22 * Math.sin(Math.PI * w); } uit.last = t > R.last && t < R.klaar ? .6 + .4 * Math.sin(t * 40) : 0; uit.haak = t < R.klaar ? 0 : 1 + .5 * Math.sin(Math.min(1, (t - R.klaar) / .22) * Math.PI) * (1 - (t - R.klaar) * 2 > 0 ? 1 : 0); return uit;
}
