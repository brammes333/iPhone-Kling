// Samen op de dakrand wachten (de missie van Don, stadmissie.js): Kling die op zijn kussen gaat zitten en op dat van jou tikt, het gaan zitten zelf, de ongemakkelijke stilte met het gefluit, en als het schip komt: opschrikken, opstaan, en zelf naar het kanon rennen.
// new WachtRand(missie). Kling: zit() vliegt erheen en landt, tik() stuitert op het kussen naast hem, sta() laat hem weer los. thuis(dt, p) = elk beeld op het dak zolang je nog moet gaan zitten. alarm() = de film met het schip, daarna jaag(dt, p) elk beeld tot je op de knop drukt. Alles in maten van de stad.
// Zolang Kling zit houdt kling.baan hem op zijn plek (niet kling.vast: dat is van de films). gas en kantel in kling.js zijn van hier: zijn vlammetjes uit, en hoe scheef hij ligt.
import { v3 } from './rioolbak.js';
import { glad, klem, mix } from './stadbak.js';
import { KANONPLEK, RAND, VLOER, ZIT } from './dakspul.js';
import { KUIP } from './kanon.js';
import { randStand } from './missiehouding.js';
import { OP, randOp } from './randop.js';
import { NEER, randNeer } from './randneer.js';
import { TEKST } from './missietekst.js';
import { kl, lu } from './deelgeluid.js';
const G = Math.PI / 180, zacht = (k, dt) => 1 - Math.exp(-k * dt), kort = a => Math.atan2(Math.sin(a), Math.cos(a)), KY = KANONPLEK.yaw;
// waar Kling zit: op het groene kussen, er een beetje in weggezakt. NAAST = het paarse kussen, dat van jou
const KUS = v3(ZIT.x + .80, RAND + .150, 28.02), NAAST = v3(ZIT.x + .06, RAND + .150, 28.00);
// de badkuip van het kanon, en waar je staat voor je erin springt (dezelfde plek als in kanonmik.js)
const opK = (x, z, y = 0) => v3(KANONPLEK.x + Math.cos(KY) * x + Math.sin(KY) * z, VLOER + y, KANONPLEK.z - Math.sin(KY) * x + Math.cos(KY) * z), TOBBE = opK(KUIP.x, KUIP.z, 1.1), NAASTK = opK(2.02, -1.30);
// ---- het schip komt eraan, maar heel langzaam: tot je in het kanon zit blijft hij boven de daken aan de overkant hangen ----
/* tussen de torens door, en dan boven de daken waar hij echt boven past (tests/schipruimte.mjs) */ export function nadert(t) { const x = 32 - 6 * glad(0, 2.6, t) + 13 * glad(5.5, 11, t) + 7 * Math.sin(.36 * t + .5) * glad(6, 13, t), z = 138 + 177 * Math.exp(-t / 4.6) - 12 * glad(14, 70, t), y = 51.5 + 15 * Math.exp(-t / 8) + 1.6 * Math.sin(.62 * t); return { p: [x, y, z], yaw: Math.PI - Math.atan2(KANONPLEK.x - x, z - KANONPLEK.z) + .24 * Math.sin(.36 * t + 2.0), pitch: .08 + .03 * Math.sin(.5 * t), roll: -.16 * Math.cos(.36 * t + .5) * glad(1, 10, t) }; }
const rij = q => [...q.p, q.yaw, q.pitch, q.roll];
// Kling jaagt je op, tellen na de film. Daarna om en om de laatste twee
const JAAG = [7, 15, 25], WEER = 11;

export class WachtRand {
  constructor(deel) { this.d = deel; this.S = deel.S; this.st = 'los'; this.b = { p: v3() }; this.q = v3(); this.van = v3(); this.t = 0; this.rol = 0; this.kant = 1; this.opU = null; this.inU = null; this.aT = null; this.droogK = this.droogW = 0; }
  get zit_() { return this.st !== 'los'; }

  // ---------------- Kling op zijn kussen ----------------
  // meteen = hij zit er al
  zit(meteen) { const { S, d } = this, k = S.kling; if (this.st !== 'los') return; d.lok(k.p, this.van); this.t = 0; this.zT = 0; this.rol = 0; this.sp = null; this.tikT = 0; this.kijkW = null; const l = Math.hypot(this.van.x - KUS.x, this.van.y - KUS.y, this.van.z - KUS.z); this.T = klem(l / 3.4, .75, 2.4); this.st = meteen || l > 25 ? 'zit' : 'komt'; if (this.st === 'zit') this.zT = 9; if (k.wijst) k.wijst = null; k.terug = null; this.stap(0); }
  // hij komt los van zijn kussen. Zijn veer in kling.js brengt hem naar waar hij dan hoort te hangen
  sta() { if (this.st === 'los') return; const k = this.S.kling; this.st = 'los'; if (k.baan === this.b) k.baan = null; k.gas = 0; k.kantel = 0; if (this.kijkt_) { k.kijkt = null; this.kijkt_ = false; } this.sp = null; k.v?.set(0, 1.1, 0); }
  // alles weg (stoppen in stadmissie.js)
  los() { this.sta(); this.aT = null; this.opU = this.inU = null; this.droog(0, true); if (this.S.kling.wijst && this.wijst_) this.S.kling.wijst = null; this.wijst_ = false; }
  // twee keer stuiteren op het kussen naast hem, en weer terug: kom zitten
  tik() { if (this.st === 'zit' && !this.sp && this.zT > .6) this.sp = { t: 0, n: 0 }; }
  // waar hij heen kijkt zolang hij zit: 'held', 'lucht', 'ver', 'naast', of null = gewoon (wie er praat)
  kijk(w) { this.kijkW = w; }
  stap(dt) {
    if (this.droogK > 0 || this.droogW > 0) this.droogStap(dt); if (this.st === 'los') return; const { S, d } = this, k = S.kling, q = this.q; this.t += dt; let rol = 0, gas = -2;
    if (this.st === 'komt') { /* eerst tot boven het kussen, dan zakt hij heel zacht */ const u = klem(this.t / this.T), e = glad(0, 1, u), hoog = .36, z = this.t - this.T * .86, r = klem(z / .62); q.set(mix(this.van.x, KUS.x, e), mix(this.van.y, KUS.y + hoog, e) + Math.min(.45, this.T * .16) * Math.sin(Math.PI * u), mix(this.van.z, KUS.z, e)); if (z > 0) q.y -= hoog * r * r * (2 - r) * e; gas = mix(.25, -2, glad(.45, 1, r)); if (r >= 1 && u >= 1) { this.st = 'zit'; this.zT = 0; this.vY = -.55; kl(S, 'M48', .34, { ver: 6, pos: d.wer(q, v3()), van: .02 }); k.voel('blij', 1.6); } }
    if (this.st === 'zit') { this.zT += dt; q.copy(KUS); /* het kussen veert even na */ const z = this.zT; q.y += z < 2 ? -.034 * Math.exp(-4.2 * z) * Math.sin(15 * z) : 0;
      const p = S.praat.nu, zelf = p?.wie === 'kling'; if (zelf && p !== this.pq) { this.pq = p; this.kant *= -1; } /* praat hij, dan rolt hij een stukje scheef op zijn kussen, en weer terug. Fluit hij, dan wiegt hij op de maat */ const f = d.fluit, wil = this.sp ? 0 : f ? .34 * Math.sin(this.t * 4.4) : zelf ? this.kant * (.24 + .10 * Math.sin(this.t * 2.6)) : .07 * Math.sin(this.t * 1.15) + (this.kijkW === 'lucht' ? .10 : 0); this.rol += (wil - this.rol) * zacht(f ? 9 : 4.5, dt); rol = this.rol; if (f) q.y += .010 * Math.abs(Math.sin(this.t * 4.4));
      if (this.sp) this.sprong(dt, q); /* een bal die rolt schuift mee */ const y = k.yaw, a = -rol * .085; q.x += Math.cos(y) * a; q.z -= Math.sin(y) * a; }
    d.wer(q, this.b.p); k.baan = this.b; k.gas = gas; k.kantel = rol; const w = this.sp ? 'held' /* zijn oog blijft bij jou */ : this.kijkW; if (w) { k.kijkt = this.punt(w); this.kijkt_ = true; } else if (this.kijkt_) { k.kijkt = null; this.kijkt_ = false; }
  }
  // van zijn kussen naar dat van jou, twee tikken, en terug
  sprong(dt, q) {
    const s = this.sp, H = [[0, .46, KUS, NAAST, .30], [.46, .74, NAAST, NAAST, .13], [.74, .98, NAAST, NAAST, .08], [1.30, 1.78, NAAST, KUS, .30]]; s.t += dt; const t = s.t; let p = null; for (const [a, b, A, B, h] of H) if (t >= a && t < b) { const u = (t - a) / (b - a); p = [mix(A.x, B.x, u), mix(A.y, B.y, u) + 4 * h * u * (1 - u), mix(A.z, B.z, u)]; } if (!p) { const B = t > 1.5 ? KUS : NAAST, z = t - (t > 1.5 ? 1.78 : .98); p = [B.x, B.y - .022 * Math.exp(-7 * z) * Math.sin(18 * z), B.z]; } q.set(...p);
    const n = t >= .46 ? t >= .74 ? t >= .98 ? t >= 1.78 ? 4 : 3 : 2 : 1 : 0; if (n > s.n) { s.n = n; kl(this.S, 'M47', n === 1 || n === 4 ? .30 : .20, { toon: .62, van: .12, pos: this.d.wer(q, v3()), ver: 6 }); } if (t > 2.2) { this.sp = null; this.zT = Math.max(this.zT, 2); }
  }
  punt(w) { const { d } = this, u = this.pu_ ??= v3(); if (w === 'held') return d.kijkPunt('held')(); /* schuin voor de held langs: dan zien wij zijn oog ook */ if (w === 'voor') return d.wer(u.set(...zr(1.25, -.35, .55)), u); if (w === 'lucht') return d.wer(u.set(KUS.x + 1.6, KUS.y + 2.2, KUS.z + 3.4), u); if (w === 'ver') return d.wer(u.set(KUS.x - 9, KUS.y - 3.5, KUS.z + 26), u); if (w === 'schip') return d.wer(u.set(...nadert(this.aT || 0).p), u); return d.kijkPunt(w)(); }

  // ---------------- op het dak, tot je gaat zitten ----------------
  // elk beeld als er betaald is en je op het dak bent. Hij vliegt zelf naar de rand, zegt wat jullie gaan doen, kijkt naar je om en tikt af en toe op jouw kussen
  thuis(dt, p) {
    const { S, d } = this, bij = Math.hypot(p.x - ZIT.x, p.z - ZIT.z); if (this.st === 'los') { if (!d.vrij()) return; this.zit(); } if (this.st !== 'zit') { this.kijkW = null; return; } if (!d.gezien.has('wachthier')) { if (this.zT > .45 && d.vrij()) { d.gezien.add('wachthier'); S.praat.zeg(TEKST.hier.t, TEKST.hier.soort, { voor: 4 }); this.tikT = -1; } this.kijkW = 'held'; return; }
    /* even uitkijken over het kanaal, en dan weer naar jou */ this.kijkW = this.zT % 13 > 10.6 && bij > 2 ? 'ver' : 'held'; if (!S.praat.nu) this.tikT += dt; if (this.tikT > 5.5 && bij > .9) { this.tikT = -3; this.tik(); }
  }

  // ---------------- gaan zitten, en weer opstaan ----------------
  // de houding van de held op de rand. Hij zit, tenzij inU er is = hoe ver hij is met gaan zitten (randneer.js), of opU = met opstaan (randop.js)
  pose() {
    const { d } = this, h = this.S.held; d.zitT = 0; d.zitW = 1; d.lachK = d.lachW = 0; d.scherpK = d.scherpW = 0; d.krimpK = d.krimpW = 0; d.sch = null; d.kh = [ZIT.yaw / G, -18]; this.opU = this.inU = null;
    const c = { p: [ZIT.rand.x, ZIT.rand.y, ZIT.rand.z], yaw: ZIT.yaw / G, w: () => d.zitW, lach: () => d.lachK, scherp: () => d.scherpK, kijk: () => d.kh, schater: () => d.sch, vloer: ZIT.y, sta: [ZIT.x, ZIT.z] }; h.vlucht = { missie: true, af: d.OFF, tijd: () => d.zitT || 0, stand: t => this.inU !== null ? randNeer(this.inU, t, c) : this.opU === null ? randStand(t, c) : randOp(this.opU, t, c) };
  }
  gaZitten() { this.inU = 0; this.d.kh = [ZIT.yaw / G + 20, -42]; if (this.S.fig) this.S.fig.capeWis = 2; }
  staOp() { if (this.opU !== null) return; this.inU = null; this.opU = 0; this.omKijk(); }
  // zijn eigen lijf staat al met zijn rug naar het kanaal, half naar het kanon
  omKijk() { const h = this.S.held, y = this.d.hoek(OP.yaw * G); this.d.kijkY = OP.yaw * G; h.kijk = { x: Math.sin(y), z: Math.cos(y) }; h.front = { ...h.kijk }; }
  // elk beeld in een film op de rand
  lijfStap(dt) {
    if (this.inU !== null) this.neerStap(dt); if (this.opU === null) return; const { S, d } = this, u0 = this.opU, u = this.opU = Math.min(OP.T, u0 + dt);
    /* zijn hoofd: eerst nog naar wat hij hoort, dan om met zijn lijf mee en naar het kanon */ { const k = Math.min(1, u / .3), w = glad(.62, 1.35, u); d.kh = [mix(mix(d.kh[0], -4, .16 * k), -241, w), mix(mix(d.kh[1], 13, .16 * k), 4, w)]; if (u0 < .10 && u >= .10) kl(S, 'H11', .30, {}); if (u0 < OP.neer && u >= OP.neer) { kl(S, 'H06', .55, {}); } if (u0 < 1.5 && u >= 1.5) kl(S, 'H11', .22, { toon: 1.1 }); }
  }
  // gaan zitten: hij kijkt waar hij stapt, even naar Kling, naar de diepte, en dan voor zich uit
  neerStap(dt) {
    const { S, d } = this, u0 = this.inU, u = this.inU += dt, y = ZIT.yaw / G, op = m => u0 < m && u >= m, a = glad(.36, .66, u) * (1 - glad(1.0, 1.3, u)), n = glad(1.0, 1.3, u) * (1 - glad(1.9, 2.5, u)); d.kh = [y + 20 * (1 - glad(.1, .4, u)) + 76 * a, mix(mix(mix(-42, -18, glad(.2, .6, u)), -34, a), -46, n)];
    if (op(.02)) kl(S, 'H11', .24, { toon: .92 }); if (op(NEER.op)) kl(S, 'H06', .30, { toon: 1.05 }); if (op(NEER.voor)) kl(S, 'H06', .24, { toon: 1.15 }); if (op(1.1)) kl(S, 'H11', .20, { toon: 1.05 }); if (op(NEER.plof)) kl(S, 'M47', .34, { toon: .55, van: .12, pos: d.wer(v3(ZIT.rand.x, ZIT.rand.y, ZIT.rand.z), v3()), ver: 6 });
    if (u >= NEER.T) this.inU = null;
  }

  // ---------------- een droge blik ----------------
  droog(aan, nu) { this.droogW = aan ? 1 : 0; if (nu) { if (this.droogK > 0 && this.S.fig?.gelaat && !this.d.sch) { this.S.fig.gelaat.woede = null; this.S.fig.gelaat.film = null; } this.droogK = 0; } }
  droogStap(dt) { this.droogK += (this.droogW - this.droogK) * zacht(7, dt); const g = this.S.fig?.gelaat; if (!g || this.d.sch && !this.d.sch.af) return; if (!this.droogW && this.droogK < .02) { this.droogK = 0; g.woede = g.film = null; return; } g.woede = { toe: .40 * this.droogK, snel: 9 }; g.film = { oog: 'rust', mond: 'rust', w: .85 * this.droogK }; }

  // ---------------- het schip komt ----------------
  // Pinch hangt aan de straal, en Kling hoort iets. In de film staat de held op, daarna doe je het zelf
  alarm() {
    const { S, d } = this; d.naar('alarm'); d.gidsStil(true); d.uur = .55; d.stad.stad.licht(.55); d.scNaar('hok'); d.schip.heel?.(); d.schip.toon(true); this.sta(); this.aT = 0; this.bang_ = false; this.spT = 0; this.jT = null; this.zei = 0; this.rent = 0; this.vaar(0); this.zetRand(); this.pose(); S.praat.wis?.();
    d.gesprek('alarm', TEKST.alarm, { eerst: 'pinchhoog', na: .001 /* geen zwaai dwars door het kanon heen: meteen achter hem */, kling: q => this.klingVlucht(q), klaar: () => { this.jT = 0; this.wijst_ = false; /* niet opnieuw neerzetten: dan springt Kling weer naast hem */ this.omKijk(); if (S.fig) S.fig.capeWis = 2; d.kamNa = 3; d.shotNa = Math.atan2(TOBBE.x - ZIT.x, TOBBE.z - ZIT.z) - d.kijkY; } });
  }
  zetRand() { const { S, d } = this, h = S.held; if (h.wapen !== 'vuisten' && h.wapen !== 'zwaard') h.wapen = 'zwaard'; d.zetHeld({ x: ZIT.x, y: ZIT.y, z: ZIT.z, yaw: ZIT.yaw }); d.kijkY = ZIT.yaw; }
  // eerst hangt hij naast hem, dan schiet hij weg naar het kanon
  klingVlucht(q) { const d = this.d, r = glad(0, 1.25, this.rent || 0); d.klingRand(q); /* bang: dichter bij hem */ this.bijK = this.bang_ ? Math.min(1, (this.bijK || 0) + .012) : 0; if (this.bijK) { const b = .24 * glad(0, 1, this.bijK); q.x += (ZIT.rand.x - q.x) * b; q.z += (ZIT.rand.z - q.z) * b; } if (r > 0) { const T_ = TOBBE; q.set(mix(q.x, T_.x - .3, r), mix(q.y, T_.y + .75, r) + .5 * Math.sin(Math.PI * r), mix(q.z, T_.z + .4, r)); } return q; }
  vaar(dt) { const { S, d } = this, q = nadert(this.aT), sch = d.schip; sch.zet(q.p, q.yaw, q.pitch, q.roll); if (dt) sch.stap(dt, S.camera); const w = d.wer(sch.P, this.sw ??= v3()), a = glad(0, 5, this.aT); /* je hoort hem voor je hem ziet */ lu(S, 'M27', .95 * mix(.30, 1, a), { pos: w, ver: mix(170, 110, a), vlug: .4 }); }
  // de film: wat er op welk moment gebeurt
  gebeurt(w) {
    const { S, d } = this, k = S.kling; if (w === 'gazit') { this.gaZitten(); this.kijk('held'); } else if (w === 'samen') { this.kijk('ver'); } else if (w === 'pinchkomt') { this.kijk(null); d.pinchBegin(); } else if (w === 'stil') { this.kijk('ver'); } else if (w === 'gluur') { /* hij kijkt even opzij, en gauw weer weg */ this.kijk('held'); this.glT = .9; } else if (w === 'fluit') this.kijk('lucht'); else if (w === 'betrapt') { this.kijk('held'); this.glT = .55; this.naGl = 'lucht'; k.voel('gewoon', 1); } else if (w === 'sorry') this.kijk(null); else if (w === 'ja') this.kijk('voor'); else if (w === 'opstijg') { this.sta(); k.voel('blij', 4); k.kijkt = this.punt('voor'); }
    else if (w === 'tik') { this.kijk('held'); this.tik(); }
    else if (w === 'maan') { this.droog(1); k.voel('blij', 4); k.kijkt = this.punt('voor'); } else if (w === 'maanaf') this.droog(0); else if (w === 'brom') { this.bang_ = true; k.voel('bang', 4); } else if (w === 'schip') { k.voel('bang', 6); this.kNaar = 'schip'; } else if (w === 'opstaan') { this.staOp(); } else if (w === 'jaag') { this.rent = .001; k.voel('bang', 5); } else if (w === 'klingzit') { this.sta(); this.zit(); d.gezien.add('wachthier'); this.tikT = -1; }
  }
  // ---- elk beeld na de film: jij rent, het schip wacht, en Kling jaagt je op ----
  jaag(dt, p) {
    const { S, d } = this, k = S.kling; this.aT += dt; this.vaar(dt); if (this.rent > 0) this.rent += dt; if (d.f) { this.lijfStap(dt); if (this.opU === null && this.inU === null) { /* zijn hoofd: naar Kling, en dan de lucht in */ const s = this.kNaar === 'schip', n = s ? nadert(this.aT).p : d.kijkNaar === 'pinch' ? [d.pp?.x ?? 32, -7, 66] : d.wer2(k.p).toArray(), dx = n[0] - ZIT.x, dz = n[2] - ZIT.z, u = zacht(s ? 9 : 4.5, dt); d.kh = [mix(d.kh[0], ZIT.yaw / G + klem(kort(Math.atan2(dx, dz) - ZIT.yaw) / G, -78, 78), u), mix(d.kh[1], klem(Math.atan2(n[1] - ZIT.y - .95, Math.hypot(dx, dz)) / G, -42, 25), u)]; } if (d.zitT !== null) d.zitT += dt; /* hij staat: meteen jouw beurt, ook als Kling nog roept (zijn zin loopt door) */ if (this.opU > OP.T - .24 && this.rent > 0 && d.f?.naam === 'alarm') { S.praten.q = null; d.f.T = d.f.t; } return; }
    /* van het dak gesprongen: dan sta je weer bij de rand */ if (p.y < VLOER - 2.2) { if ((this.valT = (this.valT || 0) + dt) > .35) { this.valT = 0; d.zetHeld({ x: ZIT.x, y: ZIT.y, z: ZIT.z - .3, yaw: OP.yaw * G }); d.kijkY = OP.yaw * G; d.kamNa = 3; d.shotNa = Math.atan2(TOBBE.x - ZIT.x, TOBBE.z - ZIT.z) - d.kijkY; } return; } this.valT = 0;
    this.jT += dt; if (!this.wijst_ || !k.wijst) { this.wijst_ = true; k.kijkt = null; k.wijs(d.wer(v3(TOBBE.x, TOBBE.y + .55, TOBBE.z)), 60, .42, 'plat'); /* vanaf waar hij is, niet eerst weer naast de held */ k.wijst.van = k.p.clone(); } if (!(k.stemT > .1)) { k.stem = 'bang'; k.stemT = 1; }
    const n = this.zei, wacht = n < JAAG.length ? JAAG[n] : JAAG.at(-1) + WEER * (n - JAAG.length + 1); if (this.jT > wacht && d.vrij()) { this.zei++; this.roep(n < 3 ? n : 2 - n % 2); }
    if (S.held.opGrond || p.y < TOBBE.y + 1) S.doen.bied({ id: 'instap', tekst: 'Get in!', p: d.wer(TOBBE, v3()), r: 2.75, doe: () => this.instap() });
  }
  roep(n) { const z = TEKST.jaag[n]; this.S.praat.zeg(z.t, z.soort, { voor: 5 }); this.S.kling.voel('bang', 3); this.S.kling.licht(1.8); return true; }
  // je drukt: hij rent er de laatste stap zelf heen, de camera glijdt mee, en dan springt hij erin
  instap() {
    /* het beeld staat al waar het mikken begint (kijk in kanonmik.js), en hij rent erin */ const { S, d } = this, y = KY + .10, f = [Math.sin(y), Math.cos(y)], l = [f[1], -f[0]]; S.praten.stop(); S.kling.wijst = null; this.wijst_ = false; this.cam = [[KANONPLEK.x - 3.6 * f[0] + 3.2 * l[0], VLOER + 1.75, KANONPLEK.z - 3.6 * f[1] + 3.2 * l[1]], [KANONPLEK.x + 7 * f[0], VLOER + 2.1, KANONPLEK.z + 7 * f[1]], 46];
    const a = d.p, L = Math.hypot(NAASTK.x - a.x, NAASTK.z - a.z), T_ = klem(.30 + L / 4.6, .45, 1.25); let af = false; d.shotZet('instap'); d.klingP = null;
    const F = d.film('instap', T_, { na: .5, wat: () => { const q = d.p, X = NAASTK.x - q.x, Z = NAASTK.z - q.z, l = Math.hypot(X, Z), k = l < .10 ? 0 : Math.min(1, l * 1.7) / l; return { x: X * k, z: Z * k, wacht: true, blokY: KY - .55, blik: KY - .55 }; }, klaar: () => { if (af) return; af = true; const q = d.p, l = Math.hypot(NAASTK.x - q.x, NAASTK.z - q.z), h = S.held, V = this.vaart(), t = this.aT; this.aT = null; d.schieten({ zonder: true, ...(l < 1.2 ? { van: { p: [q.x, VLOER, q.z], yaw: Math.atan2(h.kijk.x, h.kijk.z) / G } } : {}), kom: { L: rij(nadert(t)), V } }); } }); return F;
  }
  vaart() { const t = this.aT, h = 1e-3, a = rij(nadert(t - h)), b = rij(nadert(t + h)); return b.map((v, i) => (v - a[i]) / (2 * h)); }
  // even gluren duurt maar kort
  gluurStap(dt) { if (this.glT > 0 && (this.glT -= dt) <= 0) { this.kijk(this.naGl || 'ver'); this.naGl = null; } }
}

// ---------------- de beelden ----------------
const ZY = ZIT.yaw, zr = (v, z, h) => [ZIT.rand.x + Math.sin(ZY) * v + Math.cos(ZY) * z, ZIT.rand.y + h, ZIT.rand.z + Math.cos(ZY) * v - Math.sin(ZY) * z];
export const WACHTSHOT = {
  /* Kling gaat zitten, en kijkt naar je om */ kussenland: (m, u) => [[44.72 - .03 * u, RAND + .95, 30.25], [43.42, RAND + .22, 27.95], 40], kussenkom: (m, u) => [[44.42, RAND + .60, 26.72], [43.42, RAND + .19, 28.05], 41],
  /* de held gaat zitten */ gazit: (m, u) => [zr(2.75 - .03 * u, 1.75 - .05 * u, .78), zr(-.10, .22, .25), 42], /* samen: recht van voren */ samen: (m, u) => [zr(3.1 - .05 * u, .40, .42), zr(0, .40, .30), 34],
  /* de stilte: van heel ver, dan dichterbij */ stiltever: (m, u) => [zr(9.4, 1.3 - .05 * u, 2.1), zr(0, .42, .35), 17], stilte: (m, u) => [zr(2.40 - .03 * u, .42, .44), zr(0, .42, .42), 35], stilteachter: (m, u) => [zr(-2.5 + .03 * u, .40, .92), zr(5, .40, -.15), 40],
  /* de held en Kling op zijn kussen samen: hij kijkt opzij, en je ziet allebei hun gezichten */ /* ruim: zijn haar blijft onder de zwarte balk */ heldzit: (m, u) => [zr(1.95 - .02 * u, .92, .68), zr(-.10, .37, .45), 37],
  /* Kling op zijn kussen, van de kant van de held */ klingzit: (m, u) => { const k = m.lok(m.S.kling.p, m._ks ??= v3()); return [[k.x - .56, k.y + .20, k.z + .80 - .01 * u], [k.x - .04, k.y + .045, k.z], 38]; }, fluitdicht: (m, u) => [zr(2.10 - .03 * u, .86, .38), zr(0, .52, .40), 38],
  /* de maan: zijn droge gezicht, met Kling die ernaast hangt te gloeien */ heldmaan: (m, u) => [zr(1.62 - .03 * u, .52, .62), zr(0, .30, .60), 35], heldmaandicht: (m, u) => { const h = m.lok(m.kijkPunt('held')(), m._hh ??= v3()); return [[h.x + Math.sin(ZY) * 1.05 + Math.cos(ZY) * .20, h.y - .03, h.z + Math.cos(ZY) * 1.05 - Math.sin(ZY) * .20], [h.x, h.y - .04, h.z], 33 - .4 * u]; },
  /* het schip: samen van achteren, dan de lucht erboven, dan van het dak af naar hem toe terwijl hij opstaat */ alarmstil: (m, u) => [zr(-2.45 + .02 * u, .30, 1.10), zr(8, .10, .35), 46], alarmkling: { gz: 'kling', naar: 'held', hoek: -.42 }, alarmschip: (m, u) => { const q = nadert(m.rand.aT || 0).p; /* over de schouder van de held: hij, Kling, en daarboven het schip */ const a = [42.62 + .03 * u, RAND + .72, 26.15]; return [a, [a[0] + (q[0] - a[0]) * .05 + .55, a[1] + (q[1] - a[1]) * .05 - .15, a[2] + (q[2] - a[2]) * .05], 42]; }, alarmop: (m, u) => [[43.52 + .10 * u, VLOER + 1.02 + .12 * u, 24.55], [42.90 + .04 * u, VLOER + 1.12 + .06 * u, 27.7], 47],
  instap: (m, u) => m.rand.cam
};
