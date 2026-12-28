// Kijken en camera. Eerst de ogen, dan het hoofd, dan borst en schouders; de voeten stappen pas als hij blijft kijken (dat doet fysica.js).
import * as T from 'three';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const GRENS = { oog: 40, hoofd: 70, borst: 22, samen: 112, op: 58, neer: 42 };
const veer = (s, doel, w, dt, mx) => { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (w * w * (doel - s.x) - 2 * w * s.v) * h; if (mx) s.v = klem(s.v, -mx, mx); s.x += s.v * h; } return s.x; };
export class Kijk {
  constructor() { this.wis(); }
  wis() { this.kant = 1; this.kantT = 9; this.hy = { x: 0, v: 0 }; this.hp = { x: 0, v: 0 }; this.by = { x: 0, v: 0 }; this.bp = { x: 0, v: 0 }; this.oogY = this.oogP = 0; this.doelY = this.doelP = 0; }
  // rel = hoek (graden) van zijn borst naar waar hij heen moet kijken, + is zijn links; pit = + omhoog; w = 0 als hij iets anders doet (rol, dash); rent = 0 tot 1
  stap(dt, { rel, pit, w = 1, rent = 0, strak = false }) {
    const g = GRENS, a = Math.abs(rel), s = Math.sign(rel) || 1; this.kantT += dt;
    if (a < 95) { if (s !== this.kant) { this.kant = s; this.kantT = 0; } } else if (s !== this.kant && a < 158 && this.kantT > .4) { this.kant = s; this.kantT = 0; } // achter hem: blijf bij dezelfde schouder tot het echt de andere kant is
    let y = a <= g.samen && s === this.kant ? rel : this.kant * g.samen; if (this.kant !== s && a < 95) y = rel; y *= w; const p = klem(pit, -80, 90) * w; this.doelY = y; this.doelP = p;
    const bm = g.borst * (1 - .62 * rent), snel = strak ? 1.7 : 1;
    veer(this.hy, klem((y - this.by.x) * .93, -g.hoofd, g.hoofd), 10.5 * snel, dt, 420); veer(this.by, klem(this.hy.x * .34, -bm, bm), 6.2 * snel, dt); // de borst volgt het hoofd, dus altijd later
    veer(this.hp, klem(p * .78, -g.neer, g.op), 10 * snel, dt, 360); veer(this.bp, klem(this.hp.x * .26, -11, 14) * (1 - .5 * rent), 6 * snel, dt);
    this.hy.x = klem(this.hy.x, -g.hoofd, g.hoofd); this.hp.x = klem(this.hp.x, -g.neer, g.op); this.oogY = klem(y - this.hy.x - this.by.x, -g.oog, g.oog); this.oogP = klem(p - this.hp.x - this.bp.x, -g.oog, g.oog); return this;
  }
}

// Camera over de schouder. De kijklijn gaat precies door het midden van het beeld, dus daar zit ook het richtpunt.
export const vfov = b => 2 * Math.atan(Math.tan(b * Math.PI / 360) * 9 / 16) * 180 / Math.PI; // beeldhoek in de breedte bij 16:9 naar hoogte
export class Kamer {
  constructor(world, RAP, held) { this.w = world; this.R = RAP; this.h = held; this.bol = new RAP.Ball(.24); this.ri = v3(); this.e = .16; this.hef = 0; this.s = 0; this.verberg = false; this.min = 9; }
  vrij(van, ri, l) { const r = this.w.castShape(van, { x: 0, y: 0, z: 0, w: 1 }, ri, this.bol, 0, l, true, undefined, undefined, undefined, this.h.lijf, k => !k.parent()?.isDynamic() && !k.doorkijk /* losse stenen in de kuil van de spin */); return r ? Math.max(0, (r.time_of_impact ?? r.timeOfImpact) - .01) : l; }
  neer(p, l) { const r = this.w.castRay(new this.R.Ray(p, { x: 0, y: -1, z: 0 }), l, true, undefined, undefined, undefined, this.h.lijf, k => !k.parent()?.isDynamic()); return r ? p.y - r.timeOfImpact : null; }
  // cam = { yaw, pitch, d }: pitch + is van boven kijken, - is omhoog kijken (tot recht omhoog). look = punt in het midden van zijn lijf op camerahoogte, zij = schouder in meters (+ rechts)
  stap(dt, cam, look, hoofd, wil, zij = 0) {
    /* vlak onder een laag plafond (op de kist onder het luik van de mijn) begint de bol van de camera al in dat plafond, en dan zat hij in zijn hoofd: dan een stukje lager beginnen */ { const r = this.w.castRay(new this.R.Ray(look, { x: 0, y: 1, z: 0 }), .27, true, undefined, undefined, undefined, this.h.lijf, k => !k.parent()?.isDynamic() && !k.doorkijk), z = r ? .27 - r.timeOfImpact : 0; /* rolt hij en zit er vlak voor hem iets laags (de lage pijp in het riool), dan zakt de camera al voor hij eronder is: anders schiet hij in zijn rug. En hij blijft laag tot hij er zelf ook onderdoor is */ let voor = 0; { const dak = (x, z) => { const q = this.w.castRay(new this.R.Ray({ x, y: y0, z }, { x: 0, y: 1, z: 0 }), .72, true, undefined, undefined, undefined, this.h.lijf, k => !k.parent()?.isDynamic() && !k.doorkijk); if (q && q.timeOfImpact > .05) voor = Math.max(voor, Math.min(.27, .72 - q.timeOfImpact)); }, y0 = look.y - .45; if (this.h.rolT > 0 && this.h.opGrond) { const s = this.h.snel(); for (const u of [-.12, -.06, 0, .06, .12, .18, .24]) dak(look.x + s.x * u, look.z + s.z * u); } this.laagT = this.laag_ ? (this.laagT || 0) + dt : 0; if (this.laag_ && this.pos && !voor && this.laagT < 1.6) for (let u = 1; u <= 11 && !voor; u++) dak(look.x + (this.pos.x - look.x) * u / 10, look.z + (this.pos.z - look.z) * u / 10); } this.laag_ = voor > .05; if (voor > (this.zak || 0)) this.zak = (this.zak || 0) + (voor - (this.zak || 0)) * (1 - Math.exp(-16 * dt)); this.zak = Math.max(z, (this.zak || 0) * (this.laag_ ? 1 : Math.exp(-6 * dt))); if (this.zak > .002) { look = (this.lk ??= v3()).copy(look); look.y -= this.zak; } }
    const p = klem(cam.pitch + (cam.extra || 0), -1.553, 1.309), zk = (r) => 1 - Math.exp(-r * dt), vl = this.neer(look, 6), D = wil * (1 - .78 * glad(.10, -1.15, p)), ri = this.ri, richt = e => ri.set(Math.sin(cam.yaw) * Math.cos(e), Math.sin(e), Math.cos(cam.yaw) * Math.cos(e));
    // omhoog kijken: de camera zakt tot vlak boven de grond en kantelt daarna alleen nog
    const laag = vl === null ? -1.15 : -Math.min(.80, Math.asin(klem((look.y - vl - .32) / D, 0, 1))); let e = Math.max(p, laag);
    // schouder: eerst opzij, dan naar achteren. Is daar te weinig ruimte, dan schuift hij eerst naar het midden achter hem
    const kant = Math.sign(zij) || 1, re = this.re ??= v3(); re.set(Math.cos(cam.yaw) * kant, 0, -Math.sin(cam.yaw) * kant); const sv = zij ? this.vrij(look, re, Math.abs(zij)) : 0, bij = (s, q) => this.vrij(this.sp.copy(look).addScaledVector(re, s), richt(q), D); this.sp ??= v3();
    let sd = sv, best = bij(sv, e); const eis = Math.min(D, 2.2); if (best < eis) for (const s of [sv * .5, 0]) { const f = bij(s, e); if (f > best + .12) { best = f; sd = s; } if (best >= eis) break; }
    if (this.kant !== kant) { this.kant = kant; this.s = 0; } this.s += (sd - this.s) * zk(sd < this.s ? 18 : 6); this.s = Math.min(this.s, sv);
    let hef = 0; if (best < 1.2) for (const u of this.zak > .002 && e > -.03 ? [-.03 - e, -.2 - e, .4, .8, 1.15] /* onder een laag plafond eerst juist wat lager */ : [.4, .8, 1.15]) { const q = Math.min(1.35, e + u), f = bij(this.s, q); if (f > best + .25) { best = f; hef = q - e; if (f > 1.6) break; } } else if (this.laag_ && e > -.12) hef = -.12 - e; // muur vlak achter de camera: over hem heen kijken in plaats van in zijn nek
    this.hef += (hef - this.hef) * zk(Math.abs(hef) > Math.abs(this.hef) ? hef < 0 ? 24 : 14 : 3); if (Math.abs(this.hef) < 1e-3) this.hef = 0; e = Math.min(1.38, e + this.hef); const vr = bij(this.s, e); cam.d += (Math.min(vr, D) - cam.d) * zk(vr < cam.d ? 40 : 5); cam.d = Math.min(cam.d, vr);
    const pos = this.pos ??= v3(); pos.copy(this.sp).addScaledVector(ri, cam.d); { const g = this.neer({ x: pos.x, y: Math.max(pos.y, look.y - .2), z: pos.z }, 8); if (g !== null && pos.y < g + .2) pos.y = g + .2; }
    // nooit in zijn hoofd: is er geen ruimte om erbuiten te blijven, dan is hij zelf even niet te zien
    let af = pos.distanceTo(hoofd); if (af < .50) { const u = v3().copy(pos).sub(hoofd); if (u.lengthSq() < 1e-6) u.copy(ri); u.normalize(); const rz = v3(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw)), kan = [u, u.clone().add(rz).normalize(), u.clone().sub(rz).normalize(), v3(rz.x, .35, rz.z).normalize(), v3(-rz.x, .35, -rz.z).normalize(), v3(0, 1, 0)]; for (const k of kan) if (this.vrij(hoofd, k, .5) >= .485) { pos.copy(hoofd).addScaledVector(k, .49); break; } af = pos.distanceTo(hoofd); }
    this.verberg = af < .455; this.af = af; this.e = e; const kantel = p - Math.max(p, laag); return { pos, x: -klem(e + kantel, -1.553, 1.5), y: cam.yaw };
  }
}
