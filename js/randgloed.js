// Een rode gloed aan de rand van het scherm: daar komt een aanval vandaan die je niet in beeld hebt. Alleen zolang er echt iets aankomt: van de waarschuwing tot de klap (valtAan in robotgang.js), of een bol die op je af vliegt. Alleen beeld, geen geluid en geen trilling: zo koos de speler het.
import * as T from 'three';
import { leeft } from './leven.js';
import { kort, valtAan } from './robotgang.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI, _v = new T.Vector3();
// op = zo snel is hij er, af = zo snel weer weg, bol = vanaf zoveel meter telt een bol mee
export const GLOED = { n: 3, op: .10, af: .28, bol: 22 };
const STIJL = `
.gevaar{position:absolute;left:0;top:0;width:42cqh;height:120cqh;margin:-60cqh 0 0 -21cqh;border-radius:50%;pointer-events:none;z-index:1;opacity:0;visibility:hidden;will-change:transform,opacity;background:radial-gradient(closest-side,#ff3a22 0,#ff2a18c0 26%,#ff221452 62%,#ff221400 100%)}
.film .gevaar,.les .gevaar,.meldt .gevaar,.instelt .gevaar,.bewerkt .gevaar,.menuaan .gevaar{display:none}`;
// waar op de rand hoort een richting? h = graden van waar de camera heen kijkt, rechts is plus. boven = het staat wel voor je, maar boven (1) of onder (-1) beeld. Geeft x en y van 0 tot 1, en hoe de gloed gedraaid ligt
export function randPlek(h, boven = 0) {
  const s = h < 0 ? -1 : 1, a = Math.abs(h), kant = x => .5 + s * x * .5; if (boven && a < 40) return { x: kant(a / 40 * .6), y: boven > 0 ? 0 : 1, r: 90 };
  if (a < 100) return { x: kant(1), y: .5, r: 0 }; const u = glad(100, 180, a); /* langs de zijkant omlaag, de hoek om, en recht achter je is midden onder */ return u < .5 ? { x: kant(1), y: .5 + u, r: s * 45 * glad(.25, .5, u) } : { x: kant(1 - (u - .5) * 2), y: 1, r: s * (45 + 45 * glad(.5, .75, u)) };
}
export class RandGloed {
  constructor(S, ouder) { this.S = S; const s = document.createElement('style'); s.textContent = STIJL; document.head.append(s); this.L = [...Array(GLOED.n)].map(() => { const e = document.createElement('div'); e.className = 'gevaar'; ouder.append(e); return { e, wie: null, k: 0, x: 0, y: 0, r: 0 }; }); this.t = 0; }
  // staat dit in beeld? Zo niet, dan de plek op de rand
  waar(q, hoog = 0) {
    const { camera, cam } = this.S, p = this.S.held.pos(); _v.set(q.x, q.y + hoog, q.z).project(camera); const voor = _v.z < 1, x = Math.abs(_v.x); if (voor && x < .94 && Math.abs(_v.y) < .96) return null;
    const h = kort(Math.atan2(q.x - p.x, q.z - p.z) - cam.yaw - Math.PI) * -G; return randPlek(h, voor && x < .94 ? Math.sign(_v.y) : 0);
  }
  // alles wat nu aanvalt van buiten beeld
  zoek() {
    const { S } = this, R = S.robots, uit = [], p = S.held.pos(); if (S.held.flauw || S.riool.film || !R.aan) return uit; for (const C of R.cirkels) if (C.aan && C.binnen) for (const o of C.robots) if (leeft(o) && valtAan(o)) { const w = this.waar(o.rb.translation(), o.hy * .5); if (w) uit.push({ wie: o, ...w }); }
    for (const b of R.bollen) if (b.st === 'heen' && !uit.some(u => u.bol)) { const dx = p.x - b.p.x, dz = p.z - b.p.z; if (Math.hypot(dx, dz) > GLOED.bol || b.v.x * dx + b.v.z * dz <= 0) continue; const w = this.waar(b.p); if (w && !uit.some(u => Math.hypot(u.x - w.x, u.y - w.y) < .3)) uit.push({ wie: b, bol: true, ...w }); }
    return uit;
  }
  stap(dt) {
    this.t += dt; const N = this.zoek(), vrij = []; for (const g of this.L) { const n = g.wie && N.find(q => q.wie === g.wie); if (n) { n.heeft = true; const f = 1 - Math.exp(-14 * dt); g.x += (n.x - g.x) * f; g.y += (n.y - g.y) * f; g.r += (n.r - g.r) * f; g.k = Math.min(1, g.k + dt / GLOED.op); } else { g.k = Math.max(0, g.k - dt / GLOED.af); if (!g.k) g.wie = null; vrij.push(g); } }
    vrij.sort((a, b) => a.k - b.k); for (const n of N) if (!n.heeft && vrij.length) Object.assign(vrij.shift(), { wie: n.wie, x: n.x, y: n.y, r: n.r });
    for (const g of this.L) { const zie = g.k > .01; if (zie !== g.zie) { g.zie = zie; g.e.style.visibility = zie ? 'visible' : 'hidden'; } if (!zie) continue; g.e.style.opacity = (g.k * (.72 + .22 * Math.sin(this.t * 17))).toFixed(2); g.e.style.transform = `translate(${(g.x * 100).toFixed(1)}cqw,${(g.y * 100).toFixed(1)}cqh) rotate(${g.r.toFixed(0)}deg)`; }
  }
}
