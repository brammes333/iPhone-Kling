// Wie buiten beeld is, of heel ver weg, hoeft niet elk beeld uitgerekend te worden: om het beeld is genoeg, met de tijd van twee beelden in een keer. In de bar scheelt dat het meest: daar zijn vier figuren samen een derde van al het rekenwerk.
// Je ziet er niets van. Buiten beeld telt ruim (RUIM: ook zijn staart en zijn schaduw), en na() kijkt nog een keer zodra de camera van dit beeld echt vaststaat: wie overgeslagen was en nu toch in beeld komt (een film knipt naar hem) is dan meteen helemaal bij.
import * as T from 'three';
const RUIM = 3, VER = 45, _z = new T.Frustum(), _m = new T.Matrix4(), _b = new T.Sphere();
export class Halfom {
  constructor(S) { this.S = S; this.nr = this.n = 0; this.over = []; this.tel = { wel: 0, niet: 0 }; }
  // is er iets van hem te zien, dichtbij genoeg?
  ziet(f) { const c = this.S.camera, p = f.p; _b.center.set(p.x, p.y + 1.2, p.z); _b.radius = RUIM; const l = c.position.distanceTo(_b.center); if (l > VER) return false; if (l < RUIM + .5) return true; _z.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), c.coordinateSystem, c.reversedDepth); return _z.intersectsSphere(_b); }
  // hoeveel tijd hij dit beeld verder gaat: 0 = overslaan
  tijd(f, dt) { const q = f.half_ ??= { rest: 0, om: this.n++ & 1 }; if (dt <= 0) return dt; q.rest += dt; if (((this.nr + q.om) & 1) && !this.ziet(f)) { this.tel.niet++; return 0; } dt = Math.min(q.rest, .1); q.rest = 0; this.tel.wel++; return dt; }
  // in plaats van f.stap(dt, camera)
  stap(f, dt) { const t = this.tijd(f, dt); if (t > 0 || dt <= 0) f.stap(t, this.S.camera); else this.over.push(f); }
  // de camera van dit beeld staat vast
  na() { this.nr++; for (const f of this.over) if (f.half_.rest > 0 && this.ziet(f)) { const t = Math.min(f.half_.rest, .1); f.half_.rest = 0; f.stap(t, this.S.camera); } this.over.length = 0; }
}
