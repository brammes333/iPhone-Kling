// De tandvuisten: de beloning van de Enraged Robo Croc. Stalen handschoenen van donker krokodillenstaal, met vier grote tanden op de knokkels en rode gloed in de naden. Ze komen in de plaats van zijn gewone vuisten, overal en voor altijd (buit in woest.js).
// Hier staat hoe ze eruitzien. De schade per stoot staat in TANDSTOOT (leven.js rekent ermee), verder doen ze niets anders. In het filmpje maakt Kling ze (woestscene.js): die zet dan `film` = { Left: { k, n }, Right: { k, n } }: k = hoe ver de handschoen er is, n = hoeveel tanden erop zitten.
import * as T from 'three';
import { buit } from './woest.js';
import { WAPENS } from './wapens.js';
import { kegel, plaat, samen, v3 } from './robotvorm.js';
const STAAL = { diep: '#0e1413', donker: '#1a2321', mid: '#2a3633', licht: '#40504a', rand: '#66776f', tand: '#efe7cf', las: '#a59a80' }, W = '#ffffff', X4 = [-.0375, -.0125, .0125, .0375];
export const KNOKKEL = i => [X4[i], .012, .150]; // waar tand i vastzit, vanaf zijn pols: +z = naar zijn knokkels, +y = de rug van zijn hand
export class TandVuist {
  constructor(S) {
    this.S = S; this.film = null; this.t = 0; this.had = null; const L = S.fig.L, W0 = S.fig.wortel, P = plaat, K = kegel; W0.updateMatrixWorld(true); this.staal = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .38, metalness: .45 }); this.rood = new T.MeshBasicMaterial({ color: '#ff2a14', toneMapped: false });
    const G = samen([ // vanaf zijn pols
      K(.055, .050, .052, STAAL.donker, [0, -.004, -.036], [Math.PI / 2, 0, 0], 7), K(.060, .060, .016, STAAL.rand, [0, -.004, -.064], [Math.PI / 2, 0, 0], 7), K(.058, .058, .014, STAAL.licht, [0, -.004, -.004], [Math.PI / 2, 0, 0], 7),
      P(.100, .030, .058, STAAL.mid, [0, .032, .032], { voor: [.96, .92], top: [.72, .92] }), P(.106, .032, .052, STAAL.donker, [0, .032, .084], { top: [.74, .90] }), /* twee platen over de rug van zijn hand, als de rug van de krokodil */ K(.013, .001, .034, STAAL.rand, [0, .056, .028], [-.5, 0, 0], 4), K(.015, .001, .040, STAAL.rand, [0, .058, .078], [-.5, 0, 0], 4), K(.009, .001, .024, STAAL.licht, [-.032, .049, .058], [-.5, 0, .4], 4), K(.009, .001, .024, STAAL.licht, [.032, .049, .058], [-.5, 0, -.4], 4),
      P(.118, .056, .040, STAAL.mid, [0, .010, .125], { voor: [.94, .80], top: [.94, .86] }), P(.122, .014, .044, STAAL.rand, [0, .040, .122], { top: [.92, .82] }), ...X4.map(x => K(.0135, .0125, .014, STAAL.las, [x, .012, .148], [Math.PI / 2, 0, 0], 6)), P(.016, .052, .086, STAAL.donker, [-.054, .004, .062], { top: [.8, .9] }), P(.016, .052, .086, STAAL.donker, [.054, .004, .062], { top: [.8, .9] })]);
    const N = samen([P(.108, .010, .006, W, [0, .034, .0585]), P(.114, .010, .006, W, [0, .030, .1085]), ...[-1, 1].flatMap(s => [P(.004, .006, .070, W, [s * .0635, .010, .062]), P(.004, .005, .034, W, [s * .0605, .026, .125])]), K(.0575, .0575, .005, W, [0, -.004, -.013], [Math.PI / 2, 0, 0], 7)]);
    this.tandG = i => { const uit = Math.sign(X4[i]) * (Math.abs(X4[i]) > .02 ? .16 : .05), l = Math.abs(X4[i]) > .02 ? .098 : .114; return samen([K(.0165, .0008, l, STAAL.tand, [0, l / 2, 0], [0, 0, 0], 5), K(.0132, .0125, .010, STAAL.las, [0, .002, 0], [0, 0, 0], 6)]).rotateX(Math.PI / 2 - .10).rotateY(uit).translate(...KNOKKEL(i)); };
    this.h = Object.fromEntries(['Left', 'Right'].map(k => { const b = L.b[k + 'Hand'], t = L.t[k + 'Hand'], d = t.d.clone().normalize(), palm = v3().crossVectors(t.f, d).normalize(), y = palm.clone().negate(), x = v3().crossVectors(y, d), g = new T.Group(); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d)).premultiply(L.inv[k + 'Hand']); b.add(g); const zet = (geo, m) => { const q = new T.Mesh(geo, m); q.castShadow = m === this.staal; q.frustumCulled = false; g.add(q); return q; }, H = { g, k: 0, n: 0, staal: zet(G, this.staal), rood: zet(N, this.rood), tand: [0, 1, 2, 3].map(i => zet(this.tandG(i), this.staal)) }; g.visible = false; return [k, H]; }));
  }
  // het plaatje en de naam in het wapenwiel
  wiel(aan) { if (this.had === aan) return; this.had = aan; const w = WAPENS.find(w => w.id === 'vuisten'); this.oud ??= { ...w }; Object.assign(w, aan ? { ...this.oud, naam: 'Croc Fists', kleur: '#ff4a36', glas: ['#5a1a12', '#1a0705'], buis: [...this.oud.buis.map(([p, d]) => [p, d]), ['M-25-29-21-47-15-30', 3], ['M-12-35-7-54-1-35', 3], ['M1-34 7-53 12-34', 3], ['M14-29 21-46 25-28', 3]] } : this.oud); this.S.wiel.teken([...this.S.wiel.L]); }
  // het punt waar tand i van deze hand in de wereld hoort te zitten
  plek(k, i, uit = v3()) { const g = this.h[k].g; g.updateWorldMatrix(true, false); return g.localToWorld(uit.set(...KNOKKEL(i))); }
  stap(dt) {
    this.t += dt; const h = this.S.held, F = this.film, heeft = !!buit().vuisten; this.wiel(heeft); const aan = heeft && !F && h.wapen === 'vuisten' && !h.bomHand && !h.bomWorp && !h.bomWeg && !h.bomWapen && !this.S.riool.film?.soort; h.tandvuist = heeft; const gl = .85 + .15 * Math.sin(this.t * 3.1) + (h.slag ? .5 : 0); this.rood.color.set('#ff2a14').multiplyScalar(gl);
    for (const k of ['Left', 'Right']) { const H = this.h[k], f = F?.[k]; H.k += Math.max(-dt / .08, Math.min(dt / .10, (f ? f.k : aan ? 1 : 0) - H.k)); if (f) H.k = f.k; const n = f ? f.n : 4; H.g.visible = H.k > .02 || f && n > 0; H.staal.visible = H.rood.visible = H.k > .02; for (const m of [H.staal, H.rood]) m.scale.setScalar(Math.max(.01, H.k)); H.tand.forEach((m, i) => { m.visible = i < n; m.scale.setScalar(f ? 1 : Math.max(.01, H.k)); }); }
  }
}
