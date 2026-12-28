// Het zwaard in de muur (R2 terwijl hij naar een muur vliegt of erlangs glijdt): de punt raakt als eerste, de kling gaat erin en daar hangt hij aan.
// De natuurkunde bepaalt waar het zwaard is, zijn arm (steekhouding.js) volgt. Zo staat de kling echt stil in de muur, en valt hij eronder tot zijn arm strak staat.
import { CFG, V } from './fysica.js';
import { KLIM } from './klim.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), G = Math.PI / 180, KLING = .80;
export const STEEK = {
  op: .15, laat: .05, diep: .26,                          // het zwaard naar voren brengen, te laat om dat nog te doen (dan eerst de muur pakken), en hoe diep de kling erin gaat
  af: .57, onder: .65, zij: .37,                          // hangen: hoe ver zijn lijf van de muur is, hoe ver onder zijn hand, en hoe ver naar links daarvan
  schuin: 16, op_: 10, neer: 8,                           // hoeveel graden de kling hooguit schuin de muur in gaat: opzij, omhoog en omlaag
  haal: .11, stop: .14, uit: .075, trek: .28, wacht: .25  // al aan het glijden: zo snel zit hij erin en staat hij stil. Eruit trekken: hoe lang en hoe ver. En vanaf wanneer hij los mag
};
const WEG = { vlucht: 1, haal: 1, in: 1, vast: 1 };
export const SteekRegels = {
  steekBezig() { const s = this.steek; return !!s && (!!WEG[s.fase] || s.fase === 'uit' && s.uitT < STEEK.uit); },
  // drukt hij op slaan terwijl hij aan een muur trekt? Op een klimwand met rotsen doet het zwaard niets
  steekDruk() { const h = this.haak; return this.wapen !== 'vuisten' && h?.st === 'vast' && h.soort === 'muur'; },
  steekBegin(p) {
    const h = this.haak, a = h.vastPunt, n = h.n; if (n && this.wandBij({ x: a.x + n.x * .3, y: a.y, z: a.z + n.z * .3 }, null, .7)) return;
    this.steek = { fase: 'vlucht', t: 0, w: 0, uitT: 0, n: n ? { ...n } : null, d: null, hand: null, diep: 0, gat: 9 }; this.ev.push({ t: 'steek', deel: 'naar' });
  },
  // elke stap: de vlucht, en het zwaard dat er weer uit gaat
  stapSteek(dt, p, v) {
    const s = this.steek; if (!s) return v; if (s.fase === 'uit') { s.uitT += dt; if (s.uitT > STEEK.uit + .2) this.steek = null; return v; } if (s.fase === 'weg') { s.uitT += dt; if (s.uitT > .2) this.steek = null; return v; }
    if (s.fase === 'vlucht' || s.fase === 'in') return this.steekVlucht(dt, p, v, s); if (!this.klim || this.klim.steek !== s) this.steekUit(); return v;
  },
  // onderweg: het zwaard wijst naar de plek waar hij de muur gaat raken
  steekVlucht(dt, p, v, s) {
    const h = this.haak, weg = () => { s.fase = 'weg'; s.uitT = 0; return v; }; s.t += dt; if (this.dashT > 0 || this.rolT > 0 || this.omverT > 0 || h && h.st === 'vast' && h.soort !== 'muur') return weg(); const vast = h?.st === 'vast'; if (vast) s.los = 0; else if ((s.los = (s.los || 0) + dt) > .6 || this.opGrond) return weg();
    const sp = V.len(v), u = sp > 3 ? V.mul(v, 1 / sp) : vast ? V.norm(V.sub(this.anker(), p)) : V.norm(v), hz = Math.hypot(u.x, u.z) || 1e-3, f = { x: u.x / hz, z: u.z / hz }, op = klem(u.y, -.4, .8), stat = c => !c.parent()?.isDynamic();
    if (s.fase === 'vlucht') { const r = this.world.castRayAndGetNormal(new this.R.Ray({ x: p.x, y: p.y + .2, z: p.z }, u), 40, true, undefined, undefined, undefined, this.lijf, stat); if (r && Math.abs(r.normal.y) < .35) { const l = Math.hypot(r.normal.x, r.normal.z); s.n = { x: r.normal.x / l, z: r.normal.z / l }; } if (!s.n) return weg();
      const m = Math.atan2(-s.n.x, -s.n.z), a = m + klem(kort(Math.atan2(f.x, f.z) - m) * .6, -STEEK.schuin * G, STEEK.schuin * G), e = klem(Math.asin(klem(u.y, -1, 1)) * .35, -STEEK.neer * G, STEEK.op_ * G), d = { x: Math.sin(a) * Math.cos(e), y: Math.sin(e), z: Math.cos(a) * Math.cos(e) }; s.d = s.d ? V.norm(V.add(V.mul(s.d, Math.exp(-14 * dt)), d, 1 - Math.exp(-14 * dt))) : d; }
    const d = s.d, vr = .74 - .22 * op, H = { x: p.x - f.z * .20 + f.x * vr, y: p.y - .21 + .37 * op, z: p.z + f.x * .20 + f.z * vr }; s.rel = V.sub(H, p); // zo ver komt zijn hand met een licht gebogen arm
    if (s.fase === 'vlucht') {
      const o = V.add(H, d, -.35), r = this.world.castRay(new this.R.Ray(o, d), 8, true, undefined, undefined, undefined, this.lijf, stat), gat = r ? r.timeOfImpact - .35 - KLING : 9, nader = Math.max(.5, V.dot(v, d)); s.gat = gat; const rest = gat / nader; s.w = Math.min(1, s.w + dt / klem(rest * .85 + s.t * 0, .04, STEEK.op)); s.hand = H; if (!r && !vast && s.los > .25) return weg(); if (gat > 0) return v; if (this.kets(V.add(o, d, r.timeOfImpact), s.n, d)) return weg();
      if (s.t < STEEK.laat) { this.steekWil = true; return weg(); } s.fase = 'in'; s.w = 1; s.punt = V.add(o, d, r.timeOfImpact); s.diep = 0; this.ev.push({ t: 'steek', deel: 'punt', pos: { ...s.punt }, n: { x: s.n.x, y: 0, z: s.n.z }, d: { ...d } }); }
    s.diep = klem(KLING - V.dot(V.sub(s.punt, H), d), s.diep, STEEK.diep); s.hand = V.add(s.punt, d, -(KLING - s.diep)); { const l = V.dot(v, d), dw = V.sub(v, V.mul(d, l)); v = V.add(V.mul(d, Math.max(l, 8)), dw, Math.exp(-55 * dt)); } /* zodra de punt vastzit, kan hij alleen nog langs de kling door */ if (s.diep >= STEEK.diep || !vast) this.steekVast(p, v, s); return v;
  },
  // de kling zit erin: het touw laat los en hij valt onder zijn hand
  steekVast(p, v, s) {
    const n = s.n, d = s.d; s.diep = STEEK.diep; s.hand = V.add(s.punt, d, -(KLING - s.diep)); s.fase = 'vast'; s.vt = 0; s.v = { ...v }; const kracht = Math.abs(v.x * n.x + v.z * n.z); this.beginKlim(); this.klim = { glij: true, n: { ...n }, t: 0, vy: v.y, vz: 0, vy0: v.y, wand: null, steek: s }; this.kijk = { x: -n.x, z: -n.z }; this.slag = null; this.steekWil = false; this.zelfdeMuur(p, n); this.steekRust(p, s); this.ev.push({ t: 'steek', deel: 'vast', pos: { ...s.punt }, n: { x: n.x, y: 0, z: n.z }, d: { ...d }, kracht });
  },
  // waar zijn lijf komt te hangen: onder zijn hand, op een armlengte van de muur
  steekRust(p, s) {
    const n = s.n, H = s.hand, af = (H.x - s.punt.x) * n.x + (H.z - s.punt.z) * n.z, R = s.rust = { x: H.x + n.x * (STEEK.af - af) - n.z * STEEK.zij, y: H.y - STEEK.onder, z: H.z + n.z * (STEEK.af - af) + n.x * STEEK.zij }, g = this.straalNeer(R.x, H.y, R.z, 3), min = g === null ? -1e9 : H.y - g + CFG.zweefhoogte + .02; if (R.y < min) R.y = min;
    s.kort = H.y - R.y < .42 || !(this.muurStraal(R, 0, { x: -n.x, z: -n.z }, 1.1) || this.muurStraal(R, -.45, { x: -n.x, z: -n.z }, 1.1)); // te dicht bij de grond, of geen muur meer onder zijn hand: dan blijft hij niet hangen
  },
  zelfdeMuur(p, n) { const k = this.klim, m = this.muurY; k.zelfde = !!(m && m.n.x * n.x + m.n.z * n.z > .95 && Math.abs((p.x - m.p.x) * n.x + (p.z - m.p.z) * n.z) < 1.6 && Math.hypot(p.x - m.p.x, p.z - m.p.z) < 5); if (!k.zelfde) this.dubbel = this.luchtDash = true; },
  // hij glijdt al: het zwaard gaat er meteen in, en hij staat stil als de kling vastzit
  steekGlij(p) {
    const k = this.klim, n = k.n, naar = { x: -n.x, y: 0, z: -n.z }, vy = klem(k.vy, -9, 3.5), y = p.y + vy * (.045 + (STEEK.stop - .045) / 2), Hy = y + STEEK.onder, e = -4 * G, d = { x: naar.x * Math.cos(e), y: Math.sin(e), z: naar.z * Math.cos(e) }, o = { x: p.x + n.z * STEEK.zij, z: p.z - n.x * STEEK.zij }, r = this.world.castRay(new this.R.Ray({ x: o.x, y: Hy, z: o.z }, naar), 1.4, true, undefined, undefined, undefined, this.lijf, c => !c.parent()?.isDynamic()), g = this.straalNeer(p.x, p.y, p.z, 3); if (!r || r.timeOfImpact < .2 || g !== null && p.y - g > y - CFG.zweefhoogte - .06) return false;
    if (this.kets({ x: o.x + naar.x * r.timeOfImpact, y: Hy, z: o.z + naar.z * r.timeOfImpact }, n, d)) return false; const L = (KLING - STEEK.diep) * Math.sin(-e), punt = { x: o.x + naar.x * r.timeOfImpact, y: Hy - L, z: o.z + naar.z * r.timeOfImpact }, s = this.steek = k.steek = { fase: 'haal', t: 0, w: 0, uitT: 0, n: { ...n }, d, punt, diep: 0, gat: .12, vy0: vy, vt: 0 }; s.hand = V.add(punt, d, -(KLING + s.gat)); k.af = null; this.ev.push({ t: 'steek', deel: 'naar' }); return true;
  },
  // op sommige plekken kan het zwaard niet overal in (steekMag van de plek: het staal in de vechtkuil). Dan ketst hij af
  kets(p, n, d) { const w = this.wereld.hier; if (!w?.steekMag || w.steekMag(p)) return false; this.ev.push({ t: 'steek', deel: 'kets', pos: { ...p }, n: { x: n.x, y: 0, z: n.z }, d: { ...d } }); return true; },
  // hangen aan het zwaard
  hangSteek(dt, i, p, inp) {
    const k = this.klim, s = k.steek, n = s.n, naar = { x: -n.x, z: -n.z }; k.t += dt; s.t += dt; this.muurAf = (p.x - s.punt.x) * n.x + (p.z - s.punt.z) * n.z; this.kijk = { ...naar };
    if (s.fase === 'haal') {
      const u = s.t / STEEK.haal; s.w = Math.min(1, u / .6); s.gat = u < .62 ? .12 * (1 - glad(.3, .62, u)) : 0; const diep = STEEK.diep * glad(.62, 1, u); if (u >= .62 && !s.raak) { s.raak = true; this.ev.push({ t: 'steek', deel: 'punt', pos: { ...s.punt }, n: { x: n.x, y: 0, z: n.z }, d: { ...s.d } }); } s.diep = diep; s.hand = V.add(s.punt, s.d, -(KLING + s.gat - diep)); k.vy = s.vy0 * (1 - klem((s.t - .045) / (STEEK.stop - .045), 0, 1)); if (i.spring1) k.af = { t: 0 };
      const druk = klem((this.muurAf - KLIM.glijAf) * 11, -4, 4); s.v = { x: naar.x * druk, y: k.vy, z: naar.z * druk }; this.lijf.setLinvel(s.v, true); if (u >= 1) { s.fase = 'vast'; s.zacht = true; this.steekRust(p, s); if (this.straalNeer(p.x, p.y, p.z, CFG.zweefhoogte + .1) === null) s.kort = false; this.ev.push({ t: 'steek', deel: 'vast', pos: { ...s.punt }, n: { x: n.x, y: 0, z: n.z }, d: { ...s.d }, kracht: 2 }); } return;
    }
    s.vt += dt; if (i.spring1 && !k.af) k.af = { t: Math.min(0, s.vt - .14) }; const om = inp ? inp.x * naar.x + inp.z * naar.z : 0; s.neerT = om < -.4 ? (s.neerT || 0) + dt : 0;
    if (k.af) { k.af.t += dt; if (k.af.t > .035 && s.fase === 'vast') this.steekUit(); if (k.af.t >= KLIM.inveer + .015) return this.afzetVan(dt, inp); }
    else if (s.vt > STEEK.wacht && (i.slaan1 || i.rol1 || s.neerT > .08) || s.kort && s.vt > .22) { this.steekUit(); k.steek = null; k.t = KLIM.wacht; k.vy = 0; this.slaanBuf = 0; return; }
    const R = s.rust, w = s.v, x = V.sub(p, R), af = x.x * n.x + x.z * n.z + (k.af && k.af.t > 0 ? .13 : 0), zij = x.x * -n.z + x.z * n.x, va = w.x * n.x + w.z * n.z, vz = w.x * -n.z + w.z * n.x, veer = (q, v, o, z) => -o * o * q - 2 * z * o * v; // drie veren: naar de muur toe, opzij en omlaag. Zijn arm en benen zijn die veren
    const aa = veer(af, va, k.af ? 30 : 17, 1), az = veer(zij, vz, 15, .95); let ay = veer(x.y, w.y, x.y < 0 ? 24 : 15, x.y < 0 ? .55 : .7); if (x.y > 0) ay = Math.max(ay, w.y > 0 ? -170 : -1.7 * CFG.g); /* omhoog houdt zijn arm hem tegen, omlaag valt hij gewoon */ const nu = { a: va + aa * dt, z: vz + az * dt, y: w.y + ay * dt }; if (this.muurAf < .37 && nu.a < 0) nu.a = 0;
    s.v = { x: n.x * nu.a - n.z * nu.z, y: nu.y, z: n.z * nu.a + n.x * nu.z }; k.vy = nu.y; this.lijf.setLinvel(s.v, true);
  },
  // eruit: recht terug langs de lijn waarin hij erin zat. Het zwaard blijft in zijn hand
  steekUit() { const s = this.steek; if (!s || s.fase === 'uit' || s.fase === 'weg') return; if (!s.punt || s.fase === 'haal' && !s.raak) { s.fase = 'weg'; s.uitT = 0; return; } s.fase = 'uit'; s.uitT = 0; this.ev.push({ t: 'steek', deel: 'uit', pos: { ...s.punt }, n: { x: s.n.x, y: 0, z: s.n.z }, d: { ...s.d } }); }
};
