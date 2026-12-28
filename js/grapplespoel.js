// Wat Kling na het eerste schot op de robotspin aan de grapple verbouwt: twee stalen klemmen om zijn onderarm met een gloeiende spoel ertussen, en een veertje om de haak zelf. Alleen beeld. Het hangt aan het bot van zijn onderarm, dus het beweegt vanzelf mee, en het blijft staan als de haak eruit is.
// Maten in meters vanaf zijn elleboog, langs zijn onderarm omhoog (y). De haak zit op (.039, .15, .043).
import * as T from 'three';
import { plaat, samen, huid } from './robotvorm.js';
import { kleur } from './voorwerpen.js';
const STAAL = '#39434f', GOUD = '#b98a3a', H = [.039, .150, .043];
class Schroef extends T.Curve { constructor(r, y0, y1, n, x = 0, z = 0) { super(); Object.assign(this, { r, y0, y1, n, x, z }); } getPoint(t, uit = new T.Vector3()) { const a = t * this.n * Math.PI * 2; return uit.set(this.x + Math.cos(a) * this.r, this.y0 + (this.y1 - this.y0) * t, this.z + Math.sin(a) * this.r); } }
const ring = (r, d, y, k, x = 0, z = 0) => kleur(new T.TorusGeometry(r, d, 5, 14).rotateX(Math.PI / 2).translate(x, y, z), k, .05), spoel = (r, d, y0, y1, n, x, z) => kleur(new T.TubeGeometry(new Schroef(r, y0, y1, n, x, z), n * 12, d, 5), '#ffffff', 0);
export class Grapplespoel {
  constructor(arm) {
    const h = this.h = huid('#6dff3a'), k = Math.SQRT1_2, blok = (y, s) => plaat(.030 * s, .022, .026 * s, STAAL, [.052 * k * 1.3, y, .056 * k * 1.3], { r: [0, Math.PI / 4, 0] }); this.w = new T.Group(); this.w.visible = false;
    this.staal = new T.Mesh(samen([ring(.062, .0105, .050, STAAL), ring(.060, .0105, .126, STAAL), ring(.064, .0045, .062, GOUD), ring(.062, .0045, .115, GOUD), blok(.050, 1), blok(.126, 1.1), ring(.029, .0055, .150, STAAL, H[0], H[2])]), h.m); this.staal.castShadow = true;
    this.gloei = new T.Mesh(samen([spoel(.0590, .0042, .070, .107, 3, 0, 0), spoel(.0250, .0028, .154, .188, 3, H[0], H[2])]), h.g); this.w.add(this.staal, this.gloei); arm.add(this.w); this.t = 9;
  }
  aan() { if (!this.w.visible) this.t = 0; this.w.visible = true; }
  uit() { this.w.visible = false; }
  // vers gelast gloeit hij even wit na, daarna klopt hij rustig
  stap(dt) { if (!this.w.visible) return; this.t += dt; const e = Math.exp(-2.2 * this.t); this.h.g.color.set('#6dff3a').multiplyScalar(.95 + .15 * Math.sin(this.t * 4) + 2.2 * e); this.staal.scale.setScalar(1 + .10 * Math.exp(-9 * this.t)); }
}
