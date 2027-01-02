// De rechterhand die hij aan het eind kwijtraakt, met de tentakel aan zijn pols er nog aan (wens van de eigenaar, 2 januari 2027). Zijn beententakels blijven allemaal heel.
// Dezelfde huid, los van zijn lijf, op eigen botten. De hand blijft liggen waar hij vastgezogen zat, en trekt nog een paar keer na. Aan de alien zelf blijft een stomp over. Wanneer het gebeurt bepaalt het filmpje (zaalslot.js).
import * as T from 'three';
import { glad, v3 } from './robotvorm.js';
import { Draden, KORT } from './octopusdraden.js';
export const ARM = { val: .34, tril: [.15, 4.6], klaar: 6 }; /* tijden vanaf de slag: zo lang valt hij als hij niet op de vloer lag, en zo lang trekt hij nog na */
const STOMP = .30, OP = v3(0, 1, 0), _a = v3(), _m = new T.Matrix4(), _n = new T.Matrix4(), _q = new T.Quaternion();

export class LosseArm {
  constructor(S, model, bot) {
    this.S = S; this.model = model; this.onder = bot.OnderR; /* zijn hand, met alles wat eraan zit */ this.H = []; bot.HandR?.traverse(b => { if (b.isBone) this.H.push(b); }); this.g = new T.Group(); this.g.visible = false; this.af = false; this.t = 0; this.M = []; this.diep = 0; const ha = this.maak(this.H); this.K = ha?.K; this.dik = ha?.dik || [.1]; S.scene.add(this.g);
    /* de snee, zolang hij er nog niet af is */ { const m = new T.MeshBasicMaterial({ color: '#3a0f26', fog: false, side: T.DoubleSide }); this.snee = new T.Group(); for (const k of [1.9, 3.4]) this.snee.add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 9, 1, true, -k / 2, k), m)); } this.snee.visible = false; S.scene.add(this.snee);
    /* het snijvlak: aan de stomp en aan de losse hand */ const M = new T.MeshBasicMaterial({ color: '#a8457a', fog: false, side: T.DoubleSide }), R = new T.MeshBasicMaterial({ color: '#4e1738', fog: false, side: T.DoubleSide }), r = Math.max(.075, this.dik[0]) * 1.25, vlak = () => { const q = new T.Group(); q.add(new T.Mesh(new T.CircleGeometry(r, 9).rotateX(-Math.PI / 2), R), new T.Mesh(new T.CircleGeometry(r * .66, 7).rotateX(-Math.PI / 2).translate(0, .012, 0), M)); q.visible = false; return q; };
    this.pols_ = vlak(); { /* de stomp steekt een stuk uit zijn mouw: anders zie je niet dat zijn hand eraf is */ const s = new T.Mesh(new T.CylinderGeometry(r, r * .92, STOMP, 9, 1, true).translate(0, STOMP / 2, 0), new T.MeshStandardMaterial({ color: '#a877b4', roughness: .8, flatShading: true })); for (const q of this.pols_.children) q.position.y = STOMP; this.pols_.add(s); s.castShadow = true; } S.scene.add(this.pols_); this.eind_ = vlak(); this.eind_.visible = true; this.g.add(this.eind_); this.rr = r; this.rekt = false; this.draden = new Draden(S);
  }
  get dingen() { return [this.g, this.pols_, this.snee, this.draden.m]; }
  // hij rukt zich los: zijn hand blijft liggen, en ertussen zitten de aderen en zenuwen nog
  trek(vloer = 0) { if (this.af) return; this.los(vloer); if (this.af) { this.rekt = true; this.draden.begin(); } }
  knap(n) { return this.draden.knap(n); }
  // en het laatste knapt: hij is vrij
  vrij() { this.rekt = false; this.t = 0; this.draden.knap(99); }
  // zo ver is jouw zwaard erdoor, 0 tot 1
  snij(k) { this.diep = k; }
  // waar de snee zit, in de wereld
  punt(uit) { const b = this.H[0]; if (!b) return uit; b.updateWorldMatrix(true, false); return uit.setFromMatrixPosition(b.matrixWorld); }
  // een plek op zijn onderarm: k = 0 bij zijn elleboog, 1 bij zijn pols
  opArm(uit, k) { const o = this.onder; this.punt(uit); if (!o) return uit; o.updateWorldMatrix(true, false); return uit.lerp(_a.setFromMatrixPosition(o.matrixWorld), 1 - k); }
  // aan zijn arm blijft een platte stomp over: zijn hand verdwijnt erin
  kort(ja) { const h = this.H[0]; if (!h) return; ja = !!ja && this.af; h.scale.setScalar(ja ? .001 : 1); this.pols_.visible = ja; }
  // een keer, als het model er is: alle vlakken die aan die botten hangen, op losse botten die niet meer aan zijn lijf vastzitten
  maak(B) {
    if (!B.length || B.some(b => !b)) return null; const K = B.map(() => { const k = new T.Bone(); this.g.add(k); return k; }), dik = B.map(() => .05);
    this.model.traverse(q => {
      if (!q.isSkinnedMesh) return; const G = q.geometry, A = G.attributes, L = q.skeleton.bones, nr = L.map(b => B.indexOf(b)), n0 = L.indexOf(B[0]); if (n0 < 0) return; const hoort = i => { let s = 0; for (let k = 0; k < 4; k++) if (nr[A.skinIndex.getComponent(i, k)] >= 0) s += A.skinWeight.getComponent(i, k); return s > .5; };
      const n = G.index ? G.index.count : A.position.count, ix = []; for (let t = 0; t < n; t += 3) { const I = [0, 1, 2].map(k => G.index ? G.index.getX(t + k) : t + k); if (I.every(hoort)) ix.push(...I); } if (!ix.length) return;
      /* alleen de punten die nodig zijn */ const nieuw = new Map(), oud = []; for (const i of ix) if (!nieuw.has(i)) { nieuw.set(i, oud.length); oud.push(i); } const g = new T.BufferGeometry(); for (const [naam, a] of Object.entries(A)) { const W = new a.array.constructor(oud.length * a.itemSize); oud.forEach((i, j) => { for (let k = 0; k < a.itemSize; k++) W[j * a.itemSize + k] = a.array[(a.isInterleavedBufferAttribute ? i * a.data.stride + a.offset : i * a.itemSize) + k]; }); g.setAttribute(naam, new T.BufferAttribute(W, a.itemSize, a.normalized)); } g.setIndex(ix.map(i => nieuw.get(i)));
      /* alles wat aan een ander bot hing, hangt nu aan het eerste losse bot */ const inv = L.map((b, i) => q.skeleton.boneInverses[nr[i] >= 0 ? i : n0].clone()), m = new T.SkinnedMesh(g, q.material); m.name = 'losse hand'; m.bind(new T.Skeleton(L.map((b, i) => K[Math.max(0, nr[i])]), inv), q.bindMatrix.clone()); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; this.g.add(m); this.M.push(m);
      /* hoe dik hij bij elk bot is */ const som = B.map(() => [0, 0]); oud.forEach((i, j) => { let b = 0; for (let k = 1; k < 4; k++) if (A.skinWeight.getComponent(i, k) > A.skinWeight.getComponent(i, b)) b = k; const s = A.skinIndex.getComponent(i, b), w = nr[s]; if (w < 0) return; _a.fromBufferAttribute(A.position, i).applyMatrix4(q.bindMatrix).applyMatrix4(inv[s]); som[w][0] += Math.hypot(_a.x, _a.z); som[w][1]++; }); som.forEach(([s, k], i) => { if (k) dik[i] = Math.max(dik[i], s / k); });
    }); return { K, dik };
  }
  // nu gaat hij eraf. vloer = hoe hoog de grond daar is
  los(vloer = 0) {
    if (!this.K || this.af) return; this.af = true; this.t = 0; this.diep = 0; this.vloer = vloer; this.H[0].updateWorldMatrix(true, true); this.L = this.H.map((b, i) => { const o = { p: v3(), q: new T.Quaternion(), s: v3(), n: +(/^HTentR_(\d+)/.exec(b.name)?.[1] || 0) }; b.matrixWorld.decompose(o.p, o.q, o.s); o.r = this.dik[i] * o.s.x; return o; }); const { L } = this, Z = this.Z = L.filter(o => o.n).sort((a, b) => a.n - b.n);
    Z.forEach((o, i) => { const v = Z[i + 1]; o.d = v ? _a.subVectors(v.p, o.p).clone() : Z[i - 1].d.clone().multiplyScalar(Z[i - 1].l * .8); o.l = Math.max(.02, o.d.length()); o.d.normalize(); }); /* lag zijn hand al plat op de vloer, dan blijft hij precies zo liggen */ const laag = Math.min(...L.filter(o => !o.n).map(o => o.p.y - o.r * .6)); this.zak = Math.max(0, laag - vloer); this.plat = this.zak < .25; const e = Z.length ? _a.subVectors(Z.at(-1).p, Z[0].p) : _a.set(0, 0, 1); this.h = Math.hypot(e.x, e.z) > .05 ? Math.atan2(e.x, e.z) : 0; this.g.position.set(0, 0, 0); this.g.rotation.set(0, 0, 0); this.g.visible = true; this.neer = this.plat; this.stand(0);
  }
  // leg hem hier neer, zoals hij ligt: p = waar het afgehakte eind ligt, draai = hoe ver hij om dat eind draait
  leg(p, draai = 0) { if (!this.L) return; const q = this.L[0].p, c = Math.cos(draai), s = Math.sin(draai); this.g.rotation.y = draai; this.g.position.set(p.x - (q.x * c + q.z * s), (p.y || 0) - this.vloer, p.z - (-q.x * s + q.z * c)); }
  stand(t) {
    const { L, K, Z } = this, u = this.plat ? 0 : glad(0, ARM.val, t), val = Math.min(this.zak, 11 * t * t), leeft = glad(ARM.tril[0], ARM.tril[0] + .2, t) * (1 - glad(ARM.tril[0] + 1.2, ARM.tril[1], t)), schok = leeft * Math.max(0, Math.sin(t * 7.3)) ** 3; /* hij trekt met schokken na */ L.forEach((o, i) => { if (o.n) return; const k = K[i]; k.position.copy(o.p); k.position.y -= val; k.quaternion.copy(o.q); k.scale.copy(o.s); if (i) { /* zijn vingers klauwen nog */ k.position.y += .03 * schok; k.quaternion.multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), .45 * schok)); } });
    if (Z.length) { const P = v3(Z[0].p.x, Z[0].p.y - val, Z[0].p.z); let h = this.h; Z.forEach((o, i) => { const e = i / (Z.length - 1), v = Z[i + 1]; h += .30 * Math.sin(i * 1.3 + .6); const d = o.d.clone().lerp(_a.set(Math.sin(h), 0, Math.cos(h)), u), a = leeft * e * 1.3 * Math.sin(t * 11 - i * .8); d.set(d.x * Math.cos(a) + d.z * Math.sin(a), d.y + .55 * schok * e, d.z * Math.cos(a) - d.x * Math.sin(a)); if (d.lengthSq() < 1e-4) d.set(0, 0, 1); d.normalize(); const k = K[L.indexOf(o)]; k.position.copy(P); k.quaternion.copy(_q.setFromUnitVectors(o.d, d)).multiply(o.q); k.scale.copy(o.s); P.addScaledVector(d, o.l); P.y = Math.max(this.vloer + (v ? v.r * .8 : .03), P.y); }); }
    this.eind_.position.copy(K[0].position); this.eind_.quaternion.copy(K[0].quaternion); this.eind_.scale.copy(L[0].s);
  }
  stap(dt, dood) {
    { const s = this.snee; s.visible = dood && !this.af && this.diep > 0; if (s.visible) { const o = this.H[0], r = Math.max(.075, this.dik[0]) * 1.2; this.punt(s.position); o.parent.getWorldQuaternion(s.quaternion); /* een donkere kier die van boven af steeds dieper gaat */ _a.copy(OP).applyQuaternion(_q.copy(s.quaternion).invert()); s.quaternion.multiply(_q.setFromAxisAngle(OP, Math.atan2(_a.x, _a.z))); s.children[0].visible = this.diep < .5; s.children[1].visible = this.diep >= .5; s.scale.set(r, .03 + .08 * this.diep, r); } }
    if (!this.af) return; if (!dood) { this.pols_.visible = false; this.af = this.rekt = false; this.g.visible = this.draden.m.visible = false; return; } { const h = this.H[0], w = this.pols_; h.updateWorldMatrix(true, false); w.position.setFromMatrixPosition(h.matrixWorld); h.parent.getWorldQuaternion(w.quaternion); const s = this.L[0].s.x; w.scale.set(s, s * (this.rekt ? .2 + .8 * glad(.25, .8, w.position.distanceTo(this.L[0].p)) : 1), s); /* zolang hij rukt is de stomp kort: je moet zien wat ertussen zit */ }
    if (this.rekt) this.stand(0); else this.t += dt; if (!this.neer && this.t > ARM.val * .8) { this.neer = true; this.S.geluid?.klap?.(.30); } if (!this.rekt && this.t < ARM.klaar) this.stand(this.t); if (this.draden.m.visible) { this.g.updateMatrixWorld(true); this.pols_.updateMatrixWorld(true); this.draden.stap(dt, this.eind_.matrixWorld, _n.makeTranslation(0, STOMP, 0).premultiply(this.pols_.matrixWorld), this.rr, this.vloer, this.rekt ? 1 : KORT(this.t)); }
  }
}
