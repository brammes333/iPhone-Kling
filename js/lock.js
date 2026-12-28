// Camera-lock (L1): de camera draait naar een ring, los ding of bord en blijft het volgen.
// Een beetje bijsturen mag. Kijk je echt weg, dan gaat de lock vanzelf af.
import * as T from 'three';
import { CFG, V } from './fysica.js';
import { BOM, WATER } from './rioolkaart.js';
import { isWeg } from './leven.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), G = Math.PI / 180;
export const LOCK = { zoek: 50, weg: 25, ver: 1.35, uitZicht: 1.5, dichtbij: 1.6, op: -.80, neer: .75, kroko: 34 }; // graden zoeken en wegkijken, hoe ver in haakbereiken, seconden uit zicht, en hoe ver de camera omhoog en omlaag mag
export class Lock {
  constructor(S, ringen, borden) { this.S = S; this.ringen = ringen; this.borden = borden.map(b => ({ p: { x: b.p[0], y: b.p[1], z: b.p[2] } })); this.nu = null; this.vorig = null; this.vorigT = 9; this.el = document.getElementById('locktek'); }
  plek(q = this.nu) { if (!q.lijf) return q.p; const o = this.S.wereld.van(q.lijf), r = o?.robot; if (r?.S.slik && this.weer) { const a = r.lam > 0 ? r.S.bekPunt(o) : q.lijf.translation(); if (r.st !== 'suf') return { x: a.x, y: Math.max(a.y, WATER.y + .35), z: a.z }; } /* opnieuw gespeeld: je richt op hem terwijl hij onder water zwemt, dan staat het teken op het water boven hem */ return r?.st === 'suf' && r.S.mikPunt ? r.S.mikPunt(o) : q.lijf.translation(); }
  // de krokodil opnieuw (woest.js): daar kun je hem met de stunbom raken, dus richten kan ook van ver
  get weer() { const r = this.S.riool; return !!r?.aan && r.soort !== 'verhaal'; }
  bereik(q) { return q.spin ? 60 : q.bom ? BOM.pak : this.weer && q.lijf && this.S.wereld.van(q.lijf)?.robot?.S.slik ? LOCK.kroko : CFG.haakBereik; } /* ligt de krokodil, dan zijn kop */
  zet(q) { this.nu = q; this.t = this.dicht = this.oy = this.op = 0; }
  // vrij zicht vanaf zijn borst; het doel zelf telt niet als muur
  zicht(q) { if (q.spin) return true; const { held, world, RAP } = this.S, p = held.pos(), a = this.plek(q), d = V.sub(a, p), l = V.len(d); if (l < .5) return true; return !world.castRay(new RAP.Ray(p, V.mul(d, 1 / l)), Math.max(.05, l - (q.bord ? .5 : .35)), true, undefined, undefined, undefined, held.lijf, k => { const b = k.parent(); if (q.bom && this.S.riool.vlotten.van.has(b?.handle)) return false; return !b?.isDynamic() || !q.lijf && !q.bord; }); }
  zoek() {
    const { held, camera, los } = this.S, p = held.pos(), c = camera.position, f = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), vast = held.haak && held.haak.st !== 'mis' ? held.haak : null, kan = []; if (this.S.spin?.aan) return this.S.spin.V.fase === 'uit' ? null : this.S.spin.L; /* de robotspin: alleen hij */
    const erbij = (q, extra, min = 2.5) => { const a = this.plek(q), l = V.len(V.sub(a, p)); if (l < min || l > this.bereik(q)) return; const x = a.x - c.x, y = a.y - c.y, z = a.z - c.z, h = Math.hypot(kort(Math.atan2(x, z) - Math.atan2(f.x, f.z)), .35 * (Math.atan2(y, Math.hypot(x, z)) - Math.asin(klem(f.y, -1, 1)))) / G; /* hoog of laag telt minder: een ring hangt bijna altijd boven je beeld */ if (h < LOCK.zoek) kan.push({ q, s: h + l * .4 + extra }); };
    for (const a of this.ringen) { if (vast && !vast.lijf && V.len(V.sub(vast.vastPunt, a.p)) < .1 || this.vorig === a && this.vorigT < 3) continue; erbij({ p: a.p, a, ring: a }, 0); }
    for (const o of los) if (!isWeg(o) && o.rb.handle !== vast?.lijf?.handle) erbij({ lijf: o.rb, half: o.half, ...(o.bom ? { bom: true } : {}), ...(o.leven ? { vijand: true } : {}) }, o.leven ? -14 : 6, o.leven ? .8 : 2); /* een vijand gaat voor */
    for (const b of this.borden) erbij({ p: b.p, bord: b }, vast?.lijf ? 0 : 18);
    kan.sort((a, b) => a.s - b.s); return kan.find(k => this.zicht(k.q))?.q || null;
  }
  uit() { if (this.nu?.ring) { this.vorig = this.nu.ring; this.vorigT = 0; } this.nu = null; }
  // geeft true als de lock de camera stuurt
  stuur(dt, invoer, niet) {
    const druk = invoer.lock1; invoer.lock1 = false; this.vorigT += dt; if (niet) { this.nu = null; return false; }
    const { held, camera, cam } = this.S, h = held.haak;
    if (druk) { if (this.nu) { this.nu = null; this.vorigT = 9; } else { const q = this.zoek(); if (q) this.zet(q); else { const r = document.getElementById('punt'); r.animate?.([{ translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 220 }); } } }
    const q = this.nu; if (!q) return false; if (q.lijf && this.S.wereld.van(q.lijf)?.stuk > 0) { this.uit(); return false; } const a = this.plek(), p = held.pos(), l = V.len(V.sub(a, p));
    // hangt hij eraan of heeft hij het vast, dan is de camera weer van jou
    if (!q.vijand && h?.st === 'vast' && (q.lijf ? h.lijf?.handle === q.lijf.handle : !h.lijf && V.len(V.sub(h.vastPunt, a)) < .1) || h?.st === 'sling' && h.lijf?.handle === q.lijf?.handle || l > (q.bom ? BOM.pak + 1 : this.bereik(q) * LOCK.ver) || /* een bom die te ver wegdrijft laat hij los: wat vaststaat, kun je ook pakken */ l < LOCK.dichtbij && !q.vijand) { this.uit(); return false; }
    this.dicht = this.zicht(q) ? 0 : this.dicht + dt; if (this.dicht > LOCK.uitZicht) { this.uit(); return false; }
    this.t += dt; const stil = Math.abs(invoer.cx) + Math.abs(invoer.cy) < .0005, k = stil ? Math.exp(-4 * dt) : 1; this.oy = this.oy * k - invoer.cx; this.op = this.op * k + invoer.cy; if (Math.hypot(this.oy, this.op) > LOCK.weg * G) { this.vorigT = 9; this.nu = null; return false; }
    if (this.S.hier?.lockBij?.(this.oy, this.op)) { cam.stil = 0; return true; } /* aan de wand van de vechtkuil: die plek kijkt zelf naar de neushoorn, met de held erbij */
    const c = camera.position, x = a.x - c.x, y = a.y - c.y, z = a.z - c.z, vlak = Math.hypot(x, z), r = 1 - Math.exp(-(2 + 12 * glad(0, .16, this.t)) * dt); // rustig op gang, en na een kwart seconde is hij er
    if (vlak > 1.2) cam.yaw += kort(Math.atan2(-x, -z) + this.oy - cam.yaw) * r; cam.pitch += (klem(-Math.atan2(y, Math.max(.5, vlak)) + this.op, LOCK.op, LOCK.neer) - cam.pitch) * r; cam.stil = 0; return true;
  }
  // de haak gaat naar de lock zolang die binnen bereik en in zicht is
  doel() { const q = this.nu, { held } = this.S; if (!q || q.spin || this.dicht > 0 || this.isDood()) return null; const a = this.plek(), l = V.len(V.sub(a, held.pos())), b = q.lijf && this.S.wereld.van(q.lijf)?.robot; if (l > (q.bom ? BOM.pak + 1 : CFG.haakBereik) || b?.S.vast || b?.S.slik && b.st !== 'suf') return null; /* op de krokodil gericht: haken kan pas als hij verdoofd is */ this.S.zicht = 'raak'; return { punt: { x: a.x, y: a.y, z: a.z }, a: q.a, lijf: q.lijf, half: q.half, ...(q.bord ? { n: { x: 0, y: 0, z: Math.sign(held.pos().z - a.z) || 1 }, vlak: true } : {}) }; }
  punt(behalve) { const q = this.nu; if (!q || q.lijf && q.lijf.handle === behalve?.handle) return null; const a = this.plek(); return { x: a.x, y: a.y, z: a.z }; }
  isDood() { return !!this.nu?.lijf && isWeg(this.S.wereld.van(this.nu.lijf)); }
  teken(camera, scherm) { const e = this.el; if (!this.nu || this.isDood()) { if (!e.hidden) e.hidden = true; return; } const a = this.plek(), p = new T.Vector3(a.x, a.y, a.z).project(camera); e.hidden = p.z > 1; e.style.transform = `translate(${(p.x * .5 + .5) * scherm.w}px,${(-p.y * .5 + .5) * scherm.h}px)`; }
}
