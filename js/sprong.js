// Het filmpje van de sprong uit de eerste buis: de camera, het vertragen, het geluid, Kling, en daarna de waterval die blijft staan. De regels en getallen staan in sprongfilm.js, het water in waterval.js.
import * as T from 'three';
import { BUIZEN, KAMERS, ONDIEP, PUNTEN } from './rioolkaart.js';
import { SPRONG, WATERVAL, straalZ } from './sprongfilm.js';
import { kromme, glad } from './ontsnapping.js';
import { Waterval } from './waterval.js';
import { VOEL } from './trillen.js';
const A = BUIZEN[0], K = KAMERS.muis, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, los = k => (Math.random() - .5) * 2 * k, _a = v3(), _b = v3();
const MOND = v3(A.p.x, A.y + 3.5, A.p.z + A.l), VOET = v3(A.p.x, ONDIEP + .6, WATERVAL.mond + 2);
// het geluid. De sprong werkt alleen door de stilte: het gebrul zwelt aan tot het bijna te veel is, en als hij springt is er niets meer dan zijn cape. top = zoveel tellen na het begin is W01 op zijn hardst: dat valt precies op de afzet (af = wanneer die komt, rennend en op de golf)
export const KL = { af: [1.05, .66], top: .47, golf: [.42, 1], w1: 1, cape: .42, dof: .55, open: .85, openVan: 4.35 /* hiervoor is de opname van W04 stil */, voet: .62, land: .60, val: [.17, .13] /* vlak bij het water, en verder weg. Bewust zacht: ratten, stemmen en muziek moeten erboven uit komen (samen ongeveer -33 dB) */, nat: 3.2 /* zoveel harder is het nog als hij net geland is, daarna zakt het */, vecht: .75, zaal: .09, drup: .22 };
// de camera voor en tijdens de sprong: [tellen vanaf de afzet, plek, hoeveel hij naar de held kijkt in plaats van naar de opening, lens]. x is vanaf het midden, y en z zijn echt
const CAM = kromme([[-1.05, -2.3, 1.15, 151.6, 0, 55], [-.05, -2.35, 1.5, 150.9, 0, 52], [.38, -2.0, 6.7, 147.6, .94, 48], [.66, -2.5, 7.5, 147.0, 1, 46], [1.0, -3.0, 3.6, 150.2, 1, 50], [1.3, -2.6, 1.30, 151.4, 1, 52]]);
// en daarna om hem heen tot achter hem: [tellen na het landen, hoek vanaf zijn neus, afstand, hoogte, lens]
const OM = kromme([[0, -34, 4.6, .30, 52], [.30, -44, 4.5, .38, 53], [.90, -132, 4.2, .70, 55], [1.30, -174, 3.9, .86, 56]]);

export class Sprong {
  constructor(S) { this.S = S; this.val = new Waterval(S); this.vol = 0; this.zacht = 1; this.drupT = 2; this.f = null; this.na = 99; this.kp = v3(); this.kd = v3(); this.gedaan = new Set(); }
  op(id, waar, f) { if (waar && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  // midden in de lucht staat alles bijna stil
  get tempo() { const f = this.S.riool.film; if (f?.soort !== 'sprong' || f.tj === null) return 1; const t = f.t - f.tj, [a, b, c, d] = SPRONG.traag; return 1 - (1 - SPRONG.tempo) * glad(a, b, t) * (1 - glad(c, d, t)); }
  stap(dt, dtEcht) {
    const { S } = this, r = S.riool; if (!r.aan) { if (this.val.m.visible) this.val.stap(0, S.camera, null); this.f = null; this.na = 99; return; }
    const f = r.film?.soort === 'sprong' ? r.film : null; if (f && f !== this.f) this.begin(f); if (!f && this.f) this.einde(); if (f) this.film(f, dt, dtEcht); else this.erna(dt, dtEcht);
    this.val.stap(dt, S.camera, f ? f.barst : r.fase === 'ren' || r.film?.soort === 'opening' ? null : 99);
  }
  begin(f) { const { S } = this; this.f = f; this.gedaan.clear(); this.vol = 0; this.drT = 0; this.w4 = null; S.praat.wis(); S.film.schud = 0; S.kling.zet(true, _a.set(A.p.x + .8, A.y + 1.6, A.p.z + SPRONG.van - 1.5)); S.kling.baan = { p: this.kp.copy(_a) }; S.kling.voel('bang', 9); this.kd.set(.9, .55, -.7); }
  lampen(k) { for (const b of this.S.paniek.lampen) if (b.l > 116) this.S.paniek.brand(b, k); }
  einde() { this.lampen(1); const { S } = this, K_ = S.kling, over = !this.gedaan.has('schudt'); this.f = null; this.na = over ? .55 : 0; K_.baan = null; S.film.schud = 0; if (over) { S.praat.wis(); S.geluid.stil(); S.klank.stil(.05); this.zacht = 0; } else { this.w4?.stop(2.4); this.zacht = KL.nat; } this.w4 = null; }
  // in dit filmpje is hij de baas over het geluid: wat hier niet bij past (stappen, landen, een kreet) houdt meteen op
  alleen(mag) { for (const q of this.S.klank.los) if (!q.af_ && !mag.test(q.id)) { q.af_ = true; q.stop(.03); } }
  film(f, dt, dtEcht) {
    const { S } = this, G = S.geluid, L = S.klank, R = S.rbeeld, P = S.p, t = f.t, tj = f.tj === null ? null : t - f.tj, tl = f.tl === null ? null : t - f.tl, zw = this.tempo < .6; this.lampen(tj === null ? (Math.random() < .06 ? .5 : .10) : glad(.10, .34, tj)); /* eerst is de opening donker. Als hij springt slaat het licht achter hem aan */
    // ---- voor de sprong: het gerommel zwelt aan en het druppelt steeds harder ----
    if (tj === null) { const af = KL.af[f.opGolf ? 1 : 0], u = glad(0, 1.05, t), z = klem(t / af, 0, 1) ** 2; L.plek = 'buis'; L.lus('V02', mix(...KL.golf, z), { toon: .92 + .26 * z, dof: 900 + 11000 * z, vlug: .05 }) || G.rommel(.34 + .60 * u, 150 + 620 * u * u); this.op('zwelt', t > af - KL.top, () => { L.speel('W01', KL.w1); }); S.film.schud = Math.max(S.film.schud, .004 + .05 * u * u); this.drT += dt * (10 + 95 * u * u); while (this.drT > 1) { this.drT--; const x = los(2.6) * (.35 + .65 * u); R.spet(_a.set(A.p.x + x, A.y + x * x * .115 + .05, A.p.z + A.l - .3), _b.set(los(.3), .2 * u, .3 + 2.6 * u * Math.random()), 1 + Math.random() * 1.3); } }
    // ---- de sprong: ineens is het stil. Dan barst het water naar buiten, dof zolang alles bijna stilstaat, en daarna in volle kracht ----
    else {
      this.op('stil', true, () => { G.stil(); L.stil(.02); L.plek = 'zaal'; this.w2 = L.speel('W02', KL.cape, { toon: 1 / L.snel }); }); const b = f.barst; if (b <= 0) L.demp(0); this.alleen(b <= 0 ? /^W/ : /^W|K11/); /* in de lucht: alleen zijn cape */ this.op('barst', b > 0, () => { this.w2?.stop(.5); L.speel('W03', KL.dof, { toon: 1 / L.snel }) || G.klap(.35); S.film.schud = .16; for (let i = 0; i < 90; i++) { const a = Math.random() * Math.PI, q = Math.random(); R.spet(_a.set(A.p.x + Math.cos(a) * 3.1 * q, A.y + .5 + Math.sin(a) * 2.4 * q, A.p.z + A.l), _b.set(Math.cos(a) * 4 * q + los(1), Math.sin(a) * 3.4 * q + 1, 4 + Math.random() * 5), .7 + Math.random() * 1.0); } });
      const hard = b < 0 ? 0 : zw ? .07 : .07 + .38 * glad(.25, 1.0, b); this.vol += (hard - this.vol) * (1 - Math.exp(-7 * dtEcht)); if (b > 0) L.lus('W07', this.vol * 1.25, { dof: zw ? 320 : 500 + 15000 * glad(.3, .9, b) ** 2, pos: VOET, ver: 200 }) || G.waterval(this.vol, zw ? 260 : 420 + 2600 * glad(.3, 1.0, b));
      this.op('open', b > .02 && tj > SPRONG.traag[2], () => { this.w4 = L.speel('W04', KL.open, { van: KL.openVan, toon: 1 / L.snel }); }); /* de tijd loopt weer gewoon: in een halve tel gaat alles open */
      this.op('voet', b > .86, () => { S.film.schud = Math.max(S.film.schud, .14); L.speel('W05', KL.voet, { pos: VOET, ver: 60 }) || G.plons(1.1, .05); for (const x of [-2, 0, 2]) R.plons(_a.set(A.p.x + x, ONDIEP, straalZ(ONDIEP, this.val.v) + .3), 1.6, 1.0); });
      this.op('land', tl !== null, () => { S.film.schud = Math.max(S.film.schud, .20); S.voel(VOEL.sprongLand()); if (!L.speel('W06', KL.land)) { G.plons(1.5); G.klap(.45); } const v = S.held.snel(); R.plons(_a.set(P.x, ONDIEP, P.z), 1.6, .5); for (let i = 0; i < 26; i++) R.spet(_a.set(P.x + los(.4), ONDIEP + .05, P.z), _b.set(los(3.2), 1.5 + Math.random() * 3.4, v.z * .5 + Math.random() * 3), 1 + Math.random()); for (const s of [3, 5.5, 8]) R.voet.erbij({ soort: 2, x: P.x, y: ONDIEP + .03, z: P.z, T: 1 + s * .12, s, k: 1 }); });
    }
    if (tl !== null) L.lus('Z01', KL.zaal * glad(.2, 1.3, tl), { vlug: .3 }); /* en dan hoor je de zaal */
    // ---- Kling: naast hem uit de buis, mee naar beneden, en als de held staat schudt hij zich uit ----
    const Q = S.kling, d = this.kd; if (tj === null) this.kp.set(A.p.x + .85, A.y + (f.opGolf ? 2.6 : 1.7), f.opGolf ? P.z - .4 : Math.min(A.p.z + SPRONG.van - 1.5 + Math.max(0, t - SPRONG.ren) * 5, P.z - .7)); else { const u = glad(0, .45, tj), n = tl === null ? 0 : glad(0, .8, tl); d.set(mix(mix(.9, 1.0, u), .80, n), mix(mix(.55, .32, u), .62, n), mix(mix(-.7, .12, u), .05, n)); _a.copy(P).add(d); if (tl !== null) _a.y = Math.max(_a.y, .975 + mix(.5, .62, n)); _a.y += .05 * Math.sin(S.tijd * 9) * (1 - n); this.kp.lerp(_a, 1 - Math.exp(-(tl === null ? 24 : 11) * dt)); } if (Q.baan) Q.baan.p = this.kp; Q.kijkt = Q.blik.gezicht('held', this.kk_ ??= new T.Vector3()); /* hij houdt de held in de gaten, niet ons */
    this.op('schudt', tl !== null && tl > .62, () => { Q.voel('gewoon', 1); this.schudT = 0; if (L.speel('K11', .45, { pos: this.kp, ver: 12 })) return; G.stem(520, 880, .16, .05, { hz: 46, diep: .8, toon: 2400, ruis: .1, op: .01 }); G.stem(860, 500, .24, .05, { hz: 52, diep: .9, toon: 2400, ruis: .1, op: .01, na: .15 }); }); this.schudt(dt);
  }
  // het water van zich af schudden: heen en weer om zijn as, druppels alle kanten op
  schudt(dt) {
    if (this.schudT === undefined || this.schudT > .75) return; const Q = this.S.kling, t = this.schudT += dt, k = glad(0, .1, t) * (1 - glad(.45, .72, t)); Q.schud = Math.max(Q.schud, 1.6 * k); if (Q.baan) Q.baan.tol = Math.sin(t * 44) * .75 * k; this.shT = (this.shT || 0) + dt * 90 * k; while (this.shT > 1) { this.shT--; const h = Math.random() * 6.283; this.S.rbeeld.spet(_a.copy(Q.p), _b.set(Math.sin(h) * 3.2, 1 + Math.random() * 2, Math.cos(h) * 3.2), .5 + Math.random() * .4); }
  }
  // ---- daarna: Kling schudt zich nog even droog, en de waterval blijft klinken. De ratten komen uit de andere buis: zwermbeeld.js ----
  erna(dt, dtEcht) {
    const { S } = this, r = S.riool, G = S.geluid, L = S.klank; if (r.fase === 'muis') L.plek = 'zaal'; /* de rest van het riool: plek in heldgeluid.js */ if (this.na < 9) { this.na += dt; this.schudt(dt); }
    if (r.film || r.fase === 'ren') { this.vol = 0; return; } const P = S.p, d = Math.hypot(P.x - A.p.x, P.z - (WATERVAL.mond + 2)), ver = klem(1.15 - d / 30, 0, 1), vecht = S.robots.onrust(S.held) && !r.dut(), wil = .23 * ver * ver * (vecht ? .45 : 1); this.vol += (wil - this.vol) * (1 - Math.exp(-(vecht ? 1.6 : 2.4) * dtEcht));
    /* dichtbij hoor je het water zelf (W07), verder weg vooral de zaal (W08). In een gevecht zakt het naar de achtergrond */ this.zacht += ((vecht ? KL.vecht : 1) - this.zacht) * (1 - Math.exp(-(this.zacht > 1 ? 1.1 : 1.8) * dtEcht)); const bij = glad(10, 3, d), wijd = klem(1.35 - d / 34, 0, 1), zaal = glad(K.r + 7, K.r - 1, Math.hypot(P.x - K.x, P.z - K.z)); let nieuw = wijd <= 0; if (!nieuw) { const q = { pos: VOET, ver: 200, vlug: .25 }; nieuw = L.lus('W07', KL.val[0] * bij * wijd * this.zacht, q); L.lus('W08', KL.val[1] * (1 - bij) * wijd * this.zacht, q); } if (!nieuw && this.vol > .003) G.waterval(this.vol, 700 + 1900 * ver * (vecht ? .6 : 1));
    if (zaal > 0) L.lus('Z01', KL.zaal * zaal * Math.min(1, .4 + .6 * this.zacht), { vlug: .4 });
    if (Math.hypot(P.x - K.x, P.z - K.z) < K.r + 1 && (this.drupT -= dtEcht) < 0) { const h = Math.random() * 6.283, a = K.r * (.3 + .6 * Math.random()); if (L.speel('Z02', KL.drup * (vecht ? .5 : 1) * (.5 + .5 * Math.random()), { pos: _a.set(K.x + Math.sin(h) * a, .3, K.z + Math.cos(h) * a), ver: 14, wissel: .12 })) this.drupT = (1.6 + Math.random() * 3.4) * (vecht ? 1.7 : 1); else { this.drupT = 1.1 + Math.random() * 2.6; G.drup((vecht ? .35 : .8) * (.5 + .5 * Math.random())); } }
  }
  // de camera. t = filmtijd. Geeft de lens terug
  cam(t, P, L) {
    const { S } = this, f = this.f || S.riool.film, H = S.p; const tj = f.tj === null ? Math.min(-.05, t - (f.opGolf ? .66 : 1.05)) : t - f.tj, k = CAM(tj); /* op de golf is hij er na .66 tellen */ P.set(A.p.x + k[0], k[1], k[2]); _a.set(H.x, H.y + .15, H.z); L.copy(MOND).lerp(_a, klem(k[3], 0, 1)); let lens = k[4];
    if (f.tl !== null && f.tl !== undefined) { const n = t - f.tl, [h, ver, op, l] = OM(n), a = h * Math.PI / 180; _b.set(H.x + Math.sin(a) * ver, .975 + op, H.z + Math.cos(a) * ver); const u = glad(0, .4, n); P.lerp(_b, u); L.y += .20 * u + .12 * glad(.6, 1.1, n); lens = mix(lens, l, u); }
    return lens;
  }
}
