// Het oude belletje op de toonbank van Cam Leon: dof, gedeukt, met een knop die een eindje indrukt. Hij slaat er zelf op als jullie uit de lift komen: ding, ding, ding (kameleonhand.js, slaBel). Hier: hoe het eruitziet, waar het staat, en het geluid precies op het beeld waarop zijn hand de knop raakt.
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { Los } from './winkel.js';
import { BELTIK, Tafelhand } from './kameleonhand.js';
import { ding } from './winkelgeluid.js';
import { kl } from './deelgeluid.js';
import { knip, moe, nieuw } from './knip.js';
const BLAD = { y: 1.065, x0: -.82, x1: 3.82, z0: -2.23, z1: -1.27 } /* de toonbank, in maten van de winkel (winkel.js, balie_) */, PLEK = [.905, -2.060], KNOP = .071 /* zo hoog zit de knop boven het blad */, DIEP = .008, HARD = [.30, .27, .32];
export const BELDUUR = BELTIK.raak[2] + .62; /* zo lang duren de drie tikken, tot hij begint te praten */
export class Toonbankbel {
  constructor(p) { knip(this.bouw_Toonbankbel(...arguments)); }
  *bouw_Toonbankbel(p) {
    this.p = p; this.w = new T.Group(); this.w.position.set(PLEK[0], BLAD.y, PLEK[1]); this.w.rotation.y = .5; p.g.add(this.w); const dof = '#75653f', donker = '#3a332c', mat = (q, g, k, y, e, s) => q.vorm('mat', g, k, v3(0, y, 0), e, s);
    const voet = yield* nieuw(Los, this.w, q => { mat(q, new T.CylinderGeometry(.043, .048, .010, 11), donker, .005); mat(q, new T.CylinderGeometry(.030, .036, .008, 9), '#5b4a33', .013); mat(q, new T.SphereGeometry(.039, 11, 5, 0, Math.PI * 2, 0, Math.PI / 2), dof, .017, [.03, 0, .02], [1, .86, 1]); mat(q, new T.CylinderGeometry(.0395, .0405, .005, 11), '#5f5134', .019); /* een deuk en een kale plek */ q.vorm('mat', new T.SphereGeometry(.012, 6, 4), '#94835a', v3(.020, .040, .018), [0, 0, 0], [1, .45, 1]); q.vorm('mat', new T.SphereGeometry(.010, 5, 3), '#4c4130', v3(-.024, .034, -.010), [0, 0, 0], [1, .5, 1]); mat(q, new T.CylinderGeometry(.0075, .009, .010, 7), donker, .054); }); if (moe()) yield;
    this.knop = (yield* nieuw(Los, this.w, q => { mat(q, new T.CylinderGeometry(.0035, .0035, .020, 6), '#6b6458', -.012); mat(q, new T.CylinderGeometry(.0105, .0085, .007, 9), '#8a7a52', -.0035); })).w; this.knop.position.y = KNOP; this.u = this.v = 0;
  }
  // Cam krijgt het blad en de bel mee: dan weet hij waar zijn handen mogen
  geef(c) { const o = this.p.OFF, t = c.tafel ??= new Tafelhand(c, { y: BLAD.y + o.y, x0: BLAD.x0 + o.x, x1: BLAD.x1 + o.x, z0: BLAD.z0 + o.z, z1: BLAD.z1 + o.z }); t.bel = { x: PLEK[0] + o.x, z: PLEK[1] + o.z, r: .050, h: KNOP + .004, top: BLAD.y + KNOP + o.y, diep: DIEP }; t.slag = null; t.z = null; t.later.length = 0; return t.meteen(); }
  // ding, ding, ding. Is Cam er niet, dan blijft het stil
  sla() { const { p } = this, { S } = p; p.cam?.tafel?.slaBel(i => { this.raakt = i; this.u = 1; this.v = 0; this.knop.position.y = KNOP - DIEP; /* de knop gaat erin op hetzelfde beeld */ kl(S, 'Y03', HARD[i], { toon: 1.42, wissel: 0, van: .02 }, () => ding(S, .8, 1)); }); }
  stap(dt) { const s = this.p.cam?.tafel?.slag, wil = s?.druk ? 1 : 0; /* erin gaat in een beeld, terug veert hij */ if (wil) { this.u = 1; this.v = 0; } else { this.v += (-900 * this.u - 26 * this.v) * Math.min(dt, .02); this.u += this.v * Math.min(dt, .02); if (Math.abs(this.u) < .004 && Math.abs(this.v) < .05) this.u = this.v = 0; } this.knop.position.y = KNOP - DIEP * Math.max(-.25, Math.min(1, this.u)); }
}
