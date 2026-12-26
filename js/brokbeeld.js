// Hoe de brokstukken op de golf eruitzien, klinken en wegspatten (brokken.js zegt waar ze zijn). Hoort bij rioolbeeld.js.
// Vier vormen, elk een keer gemaakt. Alles wat je kan raken heeft een felgele rand of een lichtje: dan zie je het in het donker op tijd.
import * as T from 'three';
import { BUIS, BUIZEN } from './rioolkaart.js';
import { BROK } from './brokken.js';
import { VOEL } from './trillen.js';
import { v3, klem, glad, TAU, Bak } from './rioolbak.js';
import { klink } from './paniek.js';
const A = BUIZEN[0], los = k => (Math.random() - .5) * 2 * k, _a = v3(), _b = v3(), _q = new T.Quaternion(), _e = new T.Euler(), STOF = new T.Color('#8a9488');
const VORM = {
  // een roestig vat met twee gele banden en een groene gloed uit de deksel
  vat(b, l) { b.vorm(new T.CylinderGeometry(.40, .40, 1.0, 11).rotateZ(Math.PI / 2), '#7c4a30'); for (const x of [-.27, .27]) b.vorm(new T.CylinderGeometry(.425, .425, .11, 11).rotateZ(Math.PI / 2), '#d79a2c', new T.Matrix4().setPosition(x, 0, 0)); for (const x of [-.5, .5]) b.vorm(new T.CylinderGeometry(.425, .425, .05, 11).rotateZ(Math.PI / 2), '#3a4650', new T.Matrix4().setPosition(x, 0, 0)); for (const x of [-.525, .525]) l.vorm(new T.CylinderGeometry(.13, .13, .02, 8).rotateZ(Math.PI / 2), '#9dff5a', new T.Matrix4().setPosition(x, .14, .1), .02); },
  // twee gebroken planken aan elkaar, met een strook waarschuwingsverf
  plank(b, l) { for (const [y, z, k, h, br] of [[0, -.16, '#a97f4e', .05, 1.75], [.03, .17, '#93693d', -.07, 1.5]]) { b.doos(v3(0, y, z), [br, .10, .28], h, k); for (const s of [-1, 1]) b.vorm(new T.ConeGeometry(.13, .34, 4).rotateZ(-s * Math.PI / 2), k, new T.Matrix4().compose(v3(s * (br / 2 + .10), y, z - s * .05), new T.Quaternion(), v3(1, .38, 1))); } b.doos(v3(-.32, .06, .01), [.13, .08, .74], .1, '#5b4128'); b.doos(v3(.42, .07, .01), [.13, .08, .72], -.12, '#5b4128'); l.doos(v3(0, .062, -.17), [.40, .012, .16], .05, '#ffb63a'); },
  // een stuk leiding met flenzen, en rood licht in de open einden
  buis(b, l) { b.vorm(new T.CylinderGeometry(.17, .17, 1.9, 9).rotateZ(Math.PI / 2), '#55646d'); for (const x of [-.93, -.2, .62, .95]) b.vorm(new T.CylinderGeometry(.235, .235, .09, 9).rotateZ(Math.PI / 2), Math.abs(x) > .9 ? '#d79a2c' : '#2f3a42', new T.Matrix4().setPosition(x, 0, 0)); b.vorm(new T.CylinderGeometry(.10, .10, .42, 7), '#6b3f2b', new T.Matrix4().setPosition(.25, .24, 0)); for (const x of [-.99, .99]) l.vorm(new T.CylinderGeometry(.12, .12, .02, 8).rotateZ(Math.PI / 2), '#ff6a3a', new T.Matrix4().setPosition(x, 0, 0), .02); },
  // een plaat beton met wapening, aan twee kettingen. 0 = de onderkant
  hang(b, l) { b.vorm(new T.BoxGeometry(1.6, .95, .34, 3, 2, 1), '#7d8a86', new T.Matrix4().compose(v3(0, .62, 0), new T.Quaternion().setFromEuler(new T.Euler(0, .06, .05)), v3(1, 1, 1)), .16); for (const [x, y, s] of [[-.62, .16, .24], [.30, .13, .20], [.70, .26, .22], [-.15, .20, .22]]) b.vorm(new T.DodecahedronGeometry(s, 0), '#66736f', new T.Matrix4().makeTranslation(x, y, 0), .16); for (let i = 0; i < 6; i++) b.doos(v3(-.66 + i * .265, .36 + i * .013, -.185), [.135, .20, .03], 0, i % 2 ? '#1c2122' : '#e0a030', 0, .5); for (const [x, y, r] of [[-.5, .02, .3], [.05, .0, -.2], [.52, .06, .25]]) b.staaf(v3(x, y + .16, 0), v3(x + r * .3, y - .02, .06), .018, '#9a5b3c', 5); for (const s of [-1, 1]) { for (let y = 1.05; y < 6.6; y += .24) b.vorm(new T.BoxGeometry(.10, .20, .035), '#4a565e', new T.Matrix4().compose(v3(s * .58, y, 0), new T.Quaternion().setFromEuler(new T.Euler(0, Math.round(y / .24) % 2 * Math.PI / 2, 0)), v3(1, 1, 1))); } l.doos(v3(0, .86, -.19), [.42, .07, .03], 0, '#ff5a3a'); }
};
export const brokstukken = {
  brokMaak() {
    const g = this.brokG = new T.Group(), V = {}; this.g.add(g); for (const n in VORM) { const b = new Bak(), l = new Bak(); VORM[n](b, l); V[n] = [b.mesh(this.M.ijzer), l.mesh(this.M.licht)]; }
    this.brok = this.riool.brokken.L.map((b, i) => { const m = new T.Group(); for (const o of V[b.soort]) { const c = new T.Mesh(o.geometry, o.material); c.castShadow = false; c.receiveShadow = false; m.add(c); } m.visible = false; g.add(m); return { m, q: new T.Quaternion(), as: v3(Math.sin(i * 7.1), .3, Math.cos(i * 4.3)).normalize(), w: 0, zw: 0, zv: 0, yaw: Math.sin(i * 5.7) * .5 }; });
  },
  brokStap(dt, camera) {
    const B = this.riool.brokken; if (B.rustig) { if (this.brokG.visible) { this.brokG.visible = false; for (const q of this.brok) q.m.visible = false; } return; } this.brokG.visible = true;
    B.L.forEach((b, i) => {
      const q = this.brok[i], m = q.m, hangt = b.soort === 'hang'; m.visible = b.st !== 'weg' && b.st !== 'hoog'; if (!m.visible) { q.w = 0; q.zw = q.zv = 0; q.q.setFromEuler(_e.set(0, q.yaw, 0)); return; } const p = B.plek(b); m.position.set(p.x, p.y, p.z); if (hangt && camera && Math.abs(camera.position.z - p.z) < 1.3) { m.visible = false; return; } /* nooit in het gezicht van de camera */
      if (hangt) { /* een zwaar stuk aan kettingen: het zwaait uit om zijn punt in het plafond */ if (b.w) { q.zv += b.w > .9 ? .62 : .16; b.w = 0; } q.zv += (-7 * q.zw - .9 * q.zv) * dt; q.zw += q.zv * dt; const L = 8.3 - b.y; m.position.z += Math.sin(q.zw) * L; m.position.y += (1 - Math.cos(q.zw)) * L; m.quaternion.setFromEuler(_e.set(-q.zw, q.yaw * .3, .06 * Math.sin(b.t * 1.7 + i))); return; }
      if (b.w) { q.w = b.w * 13; q.as.set(los(1), los(1), los(1)).normalize(); b.w = 0; }
      if (b.st === 'valt') { if (!q.w) q.w = 4 + i % 3 * 1.5; q.q.premultiply(_q.setFromAxisAngle(q.as, q.w * dt)); } else { /* plat op de vloer, of dobberend op het water */ const d = b.st === 'drijft' ? 1 : 0; q.w *= Math.exp(-(b.raakt ? 1.6 : 7) * dt); if (Math.abs(q.w) > .1) q.q.premultiply(_q.setFromAxisAngle(q.as, q.w * dt)); _q.setFromEuler(_e.set(d * .22 * Math.sin(b.t * 5.3 + i), q.yaw, d * .20 * Math.sin(b.t * 4.1 + i * 2))); q.q.slerp(_q, 1 - Math.exp(-(b.raakt ? 1.5 : 9) * dt)); }
      m.quaternion.copy(q.q);
    });
  },
  brokZag(e) {
    const { S } = this, G = S.geluid, P = S.p, p = _a.set(e.pos.x, e.pos.y, e.pos.z), ver = klem(1.15 - p.distanceTo(P) / 34, .1, 1), soort = e.b?.soort || e.soort, wolk = (k, n = 1) => { for (let i = 0; i < n; i++) S.scherf?.wolkje?.(_b.set(p.x + los(.6), p.y, p.z + los(.3)), { x: 0, y: 0, z: 0 }, k, STOF); };
    const K = { plank: 'V16', vat: 'V17', buis: 'V08', hang: 'V18' }[soort], hoor = (hard, o, oud) => klink(S, K, hard, { pos: { x: p.x, y: p.y, z: p.z }, ver: 14, ...o }, oud); /* plank, vat, ijzer, ketting */ if (e.deel === 'brokLos') { if (soort === 'hang') { p.y = A.y + 8; const d = e.b.i % 2; /* de ruk in de opname valt samen met het moment dat hij stil hangt */ hoor(.62, { deel: d, van: d ? .60 : .39 }, () => G.kraak(.55 * ver)); } else hoor(.16, { toon: 1.25 }, () => G.snap(.35 * ver)); wolk(1.3, 3); for (let i = 0; i < 6; i++) this.spet(_b.set(p.x + los(.7), p.y, p.z + los(.4)), v3(los(1.4), -1, los(1.4)), .7); }
    else if (e.deel === 'brokValt') { if (e.hard > 6) { this.plons(_b.set(p.x, A.y + BUIS.water, p.z), .8, .5); S.cam.schud = Math.max(S.cam.schud, .05 * ver); } hoor(e.hard > 6 ? .46 : .18, { toon: e.hard > 6 ? .95 : 1.12 }, () => { if (e.hard > 6) G.plons(.5 * ver); if (soort === 'plank') G.tik(.9 * ver, 190); else { G.blik(.30 * ver); G.klap(.18 * ver); } }); }
    else if (e.deel === 'brokHangt') { if (!S.klank?.kan('V18')) { G.blik(.45 * ver); G.snap(.4 * ver); } S.cam.schud = Math.max(S.cam.schud, .04 * ver); for (let i = 0; i < 8; i++) this.spet(_b.set(p.x + los(.8), p.y + .1, p.z), v3(los(1), -1.5, los(1)), .7); wolk(.9, 2); }
    else if (e.deel === 'brokSchop') { hoor(.34, { toon: 1.06 }, () => soort === 'plank' ? G.tik(.8, 210) : G.blik(.3)); this.plons(_b.set(p.x, A.y + BUIS.water, p.z), .35, .3); }
    else if (e.deel === 'brokRaak') { klink(S, 'V19', .72, {}, () => { G.klap(.5); if (soort === 'plank' || soort === 'krat') G.kraak(.35); else if (soort === 'hang') G.klap(.25); else G.blik(.7); }); if (K && soort !== 'hang') hoor(.30, { toon: .92 }); if (soort === 'hang') wolk(1.2, 3); S.cam.schud = Math.max(S.cam.schud, .13); S.voel(VOEL.brok()); S.vonk.spat(p, { x: 0, y: .3, z: -1 }, soort === 'plank' || soort === 'krat' ? 5 : 16, 1); for (let i = 0; i < 22; i++) this.spet(_b.set(p.x + los(.5), p.y + los(.2), p.z), v3(los(3.4), 1.5 + Math.random() * 3.5, 4 + Math.random() * 5), .7 + Math.random()); }
  }
};
