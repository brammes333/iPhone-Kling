// De twee filmpjes van het gevecht met de alien (zaalspel.js): het begin (hij staat met zijn rug naar je toe bij een testbuis) en het einde (zijn tentakel is eraf, hij leeft nog, en Don neemt het over). Wat er in het einde gebeurt staat in zaalslot.js.
// Wat er gezegd wordt en hoe het eruitziet komt uit script-alien.html, goedgekeurd door de eigenaar op 1 januari 2027. De rij stukken werkt net als in kooifilm.js: { s: camera (SHOT), z: zin, T: minstens zo lang, na: stilte erna, doe: bij het begin, bij: elk beeld, regie: zie regie.js }.
// De alien speelt zijn eigen zinnen (octopusspel.js, met octopustekst.js als stem). Zolang robot.film bestaat beslist hij zelf niets: clip = welke beweging, kijk = hoe sterk hij je aankijkt, kop = [opzij, omlaag] erbij.
import * as T from 'three';
import { v3, klem, glad } from './rioolbak.js';
import { mix } from './plek.js';
import { Regie } from './regie.js';
import { naZin } from './reactie.js';
import { sta, zit } from './zetel.js';
import { beelden, brug, hakHouding, slot, SlotSpul, slotStap, slotUit } from './zaalslot.js';
import { BUIS } from './robotwaarden.js';
const PI = Math.PI, STEM = { alien: 'octopus', don: 'smolder', kling: 'kling', held: 'held' }, kort = a => Math.atan2(Math.sin(a), Math.cos(a));
// wie, wat
const Z = {
  A1: ['alien', 'Ten thousand stars, my ship has crossed. And you broke it.'], K1: ['kling', 'We can still leave. The door is right there.'], A2: ['alien', 'This world was magnificent once, and your species made it a sewer.'], A3: ['alien', 'Human. You have a debt to pay.'],
  H2: ['held', 'There are people in there.'], A6: ['alien', 'Humans and animals. Soon, machines.'], A7: ['alien', 'I am restoring the balance. I am healing this world... of you.'],
  A8: ['alien', 'RAAAAAAAAAAH!'], H5: ['held', 'So. How much do I owe you?'], A9: ['alien', 'Answer me. Somebody ANSWER me!'], A10: ['alien', 'Wait. Please.'], D1: ['don', "That's enough. I will take it from here."], H6: ['held', 'No.'], D4: ['don', "Walk away, kid. Or you don't get paid."], K4: ['kling', 'Deal! Good deal! Bye!'],
  H7: ['held', 'His name is Kling.'], A11: ['alien', 'Keep it AWAY from me!'], D5: ['don', 'Enough. GET OUT! NOOOW!'], H8: ['held', 'You have seven left.'],
  A5: ['alien', 'Number eight.'], K2: ['kling', 'He knows my number. Can we go? Please.'], K3: ['kling', 'Do not look back. Just walk.'], D3: ['don', 'You stopped answering. So I knocked.']
};
// in maten van de zaal. Het begin: hij bij de middelste buis rechts, jij ervoor
const NR = 10, BUIS0 = BUIS.plek[NR], A0 = { x: BUIS0[0] - 2.41 /* zo ver staat de buis ook in de clip Begin: dan ligt zijn hand precies op het glas */, z: BUIS0[1] }, H0 = { x: 11.4, z: 2.3 };
const naar = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

export class ZaalFilm {
  constructor(sp) { this.sp = sp; this.S = sp.S; this.L = null; this.hef = this.hefW = 0; this.straks_ = []; const e = this.zwart = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:4'; document.body.append(e); }
  get o() { return this.sp.baas; }
  get r() { return this.o.robot; }
  get b() { return this.S.rob?.octo; }
  get klaarOm() { return !!(this.b?.model && this.b.model.visible && Object.getPrototypeOf(this.r.S) && this.r.S.zichtbaar); }
  zw(k) { this.zwart.style.opacity = klem(k, 0, 1); }
  get rg() { return this.rg_ ??= new Regie(this.S, { shot: n => this.naarShot(n), doe: (n, g) => { if (n === 'don') this.S.don?.doeStap({ ...g }); else if (n === 'alien') Object.assign(this.r.film || {}, g); }, punt: w => this.punt(w) }); }
  // waar iets is, in de wereld
  punt(w) { const { S } = this; if (w === 'alien') return this.kop(v3()); if (w === 'don' && S.don) return v3(S.don.p.x, S.don.p.y + 1.9, S.don.p.z); return Array.isArray(w) ? this.sp.wer(v3(...w)) : null; }
  kop(uit) { const k = this.b?.bot?.Kop; if (!k) return uit.set(0, 3, 0); k.updateWorldMatrix(true, false); return k.getWorldPosition(uit); }
  // de alien en de held neerzetten, in maten van de zaal
  zetAlien(p, yaw) { const o = this.o, q = o.rb.translation(), { OFF } = this.sp; this.r.yaw = yaw; o.rb.setTranslation({ x: p.x + OFF.x, y: q.y, z: p.z + OFF.z }, true); o.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); o.rb.setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) }, true); }
  zetHeld(p, yaw) { this.Y = yaw; this.loopt = null; this.sp.zetHeld({ x: p.x, y: brug(p.x, p.z) + .02, z: p.z, yaw }); }
  loop(yaw, v) { this.Y = yaw; this.loopt = { x: Math.sin(yaw) * v, z: Math.cos(yaw) * v }; }

  // ---------------- de rij afspelen ----------------
  speel(naam, L, klaar) {
    const { S, sp } = this; this.L = L; this.i = -1; this.shot = L[0].s; this.shotT = 0; this.q = null; this.loopt = null; S.praat.wis?.();
    this.f = sp.film(naam, 900, { na: .01, wat: () => { const q = { x: this.loopt?.x || 0, z: this.loopt?.z || 0, wacht: true, blokY: this.Y, blik: this.Y }; if (this.achteruit) q.mik = this.Y; if (this.slaNu) { q.slaan1 = true; this.slaNu = false; } if (this.springNu) { q.spring1 = true; this.springNu = false; } return q; }, klaar: over => { this.L = null; this.rg.uit(); if (S.praat.nu) S.praat.weg(); S.praat.wis?.(); S.kling.kijkt = null; klaar(over); } }); this.volgende();
  }
  volgende() {
    const b = this.stuk = this.L[++this.i]; if (!b) { this.f.t = this.f.T; return; } this.bT = this.naT = 0; this.gedaan = new Set(); if (b.s && b.s !== this.shot) this.naarShot(b.s); b.doe?.(); this.q = null; this.wacht = false; if (!b.z) return; const [wie, t] = Z[b.z];
    if (wie === 'alien') { const M = this.b.stem; M.stop(); M.straks([[t, 0]]); this.wacht = true; this.oudQ = M.q; return; } this.q = this.zeg(wie, t); this.rg.begin(t, b.regie, this.q); if (wie === 'don' && S_don(this)) this.S.don.zegt = { z: { t, g: [] }, q: this.q, soort: 'film', i: 0, t: 0, plek: [] };
  }
  zeg(wie, t) { const { praat } = this.S, q = praat.zeg(t, wie === 'don' ? 'smolder' : 'gewoon', { wie: STEM[wie], voor: 4, dring: false }); if (praat.nu !== q) { praat.rij = praat.rij.filter(a => a !== q); if (praat.bij) praat.weg(praat.bij); praat.begin(q); } return q; }
  naarShot(n) { if (n !== this.shot) { this.shot = n; this.shotT = 0; } }
  later(t, f) { this.straks_.push({ t, f }); }
  op(t, id, f) { if (this.bT >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  // is hij uitgesproken? Met een opname telt wat je hoort. De alien heeft zijn eigen klok
  uitgesproken() { const { stem, praat } = this.S, q = this.q; if (Z[this.stuk.z][0] === 'alien') return !this.wacht && this.b.stem.rest <= .02; if (!q || !praat.heeft(q)) return true; return q.stem ? stem.stilNa(q) >= 0 : q.t > .55 + q.tekst.length / 16; }
  stap(dt) {
    this.hefW += (this.hef - this.hefW) * (1 - Math.exp(-(this.hefR || (this.hef ? 3.4 : 2.2)) * dt)); if (!this.L || !this.sp.f) return; this.bT += dt; this.shotT += dt; this.donStap(dt); if (this.straks_.length) this.straks_ = this.straks_.filter(q => (q.t -= dt) > 0 || q.f()); if (this.licht) slotStap(this, dt); const b = this.stuk; b?.bij?.(this.bT, dt); if (!this.L || !b) return;
    /* de alien begint pas na zijn aanloop: dan pas is zijn zin er, en telt de regie */ if (this.wacht) { const M = this.b.stem; if (M.q && M.q !== this.oudQ) { this.wacht = false; this.q = M.q; this.rg.begin(Z[b.z][1], b.regie, M.q); } else return; }
    this.rg.stap(dt); if (b.z && !this.uitgesproken()) { this.naT = 0; return; } this.naT += dt; const na = b.z && b.na === undefined ? naZin(this.S.stem, { ...b, na: .3 }, this.L[this.i + 1], c => c.z && [STEM[Z[c.z][0]], Z[c.z][1]]) : b.na || 0; if (this.bT >= (b.T || 0) && (!b.tot || b.tot() || this.bT > 12) && this.naT >= na) this.volgende();
  }
  // na de houding van de held: hij tilt zijn zwaard op om het af te maken
  erna() {
    if (this.slaat) return hakHouding(this, this.slaat); const k = this.hefW, b = this.S.fig?.L?.b; if (k < .01 || !b?.RightUpperArm) return; const y = this.Y ?? 0, as = this.as ??= v3(), draai = (n, x, z, h) => { const q = b[n]; if (!q) return; q.parent.updateWorldMatrix(true, false); const p = q.parent.getWorldQuaternion(_p), r = _r.setFromAxisAngle(as.set(Math.cos(y) * x + Math.sin(y) * z, 0, -Math.sin(y) * x + Math.cos(y) * z).normalize(), h * k); q.quaternion.premultiply(r.premultiply(_i.copy(p).invert()).multiply(p)); };
    draai('RightUpperArm', 1, 0, -2.35); draai('RightLowerArm', 1, 0, -.75);
  }
  uit() { if (this.L) this.rg.uit(); this.L = null; this.hef = this.hefW = 0; this.slaat = null; this.straks_ = []; if (this.licht) { this.licht = null; slotUit(this); } this.zw(0); this.donWeg(); if (this.brok) this.brok.visible = false; if (this.barst) this.barst.visible = false; this.S.kling.kijkt = null; const o = this.o; if (o) o.robot.film = null; }

  // ---------------- camera ----------------
  // rel(punt, naar, voor, opzij, hoogte): een plek gezien vanaf punt, met je gezicht naar naar. opzij = naar rechts
  camera(t, P, L) {
    const { sp, S } = this, { OFF } = sp, u = this.shotT, h = { x: S.p.x - OFF.x, z: S.p.z - OFF.z }, q = this.o.rb.translation(), a = { x: q.x - OFF.x, z: q.z - OFF.z }, d = S.don ? { x: S.don.p.x - OFF.x, z: S.don.p.z - OFF.z } : h, K = this.kop(_k).sub(OFF);
    const rel = (p, n, voor, zij, y) => { const l = Math.hypot(n.x - p.x, n.z - p.z) || 1, x = (n.x - p.x) / l, z = (n.z - p.z) / l; return [p.x + x * voor - z * zij, y, p.z + z * voor + x * zij]; }, bij = (p, ver, zij, y, hoog = 0) => { /* van voren op zijn kop */ const c = rel(a, p, ver, zij, K.y + y); return [[c[0], c[1], c[2]], [K.x, K.y + hoog, K.z]]; };
    const F = {
      /* laag achter jou: hij is groot, jij bent klein */ achter: () => [rel(h, a, -2.7 + .08 * u, 1.05, .48), rel(h, a, 5, .25, 2.55), 52],
      overschouder: () => [rel(a, h, 4.0 - .05 * u, 2.3, 3.1), [K.x, K.y - .10, K.z], 33],
      glas: () => [[BUIS0[0] - 2.20 - .08 * u, 3.78, BUIS0[1] + 3.05 - .10 * u], [BUIS0[0] - 1.55, 3.80, BUIS0[1] + .25], 42],
      draait: () => [rel(h, a, -2.3, -1.15, .95), [mix(h.x, a.x, .9), 2.55, mix(h.z, a.z, .9)], 47],
      /* langs de rij testbuizen, van een mens naar hem toe */ buizen: () => [[15.7 + .12 * u, 2.05, 12.4 - 1.42 * u], [20.4 - .16 * u, 2.45 + .10 * u, 9.9 - 1.40 * u], 46],
      klingbij: () => [rel(h, a, 1.75 - .03 * u, .55, 1.62), [h.x, 1.50, h.z], 34],
      buste: () => [...bij(h, 4.5 - .06 * u, 1.25, -.75, -.45), 34],
      /* langzaam tot dicht op zijn gezicht */ dicht: () => [...bij(h, mix(4.0, 2.25, glad(0, 4.2, u)), mix(.6, .25, glad(0, 4.2, u)), -.30, -.10), 31],
      /* hij praat als een dokter, en het beeld kruipt langzaam naar hem toe */ arts: () => [...bij(h, mix(4.3, 2.5, glad(0, 8.2, u)), mix(-.9, -.15, glad(0, 8.2, u)), -.38, -.12), 31],
      terug: () => [rel(h, a, -3.9, .5, 2.0), rel(h, a, 5, 0, 1.9), 56],
      /* het einde */ ...(this.licht && beelden(this, u, { h, a, d, K, rel, bij }))
    }, [p, l, f] = (F[this.shot] || F.achter)(); P.set(p[0] + OFF.x, p[1] + OFF.y, p[2] + OFF.z); L.set(l[0] + OFF.x, l[1] + OFF.y, l[2] + OFF.z); return f;
  }

  // ---------------- het begin ----------------
  // geeft true als het filmpje loopt. Je ziet het een keer: daarna zegt hij alleen nog iets korts en gaat het meteen los
  begin(klaar) {
    if (this.gehad) return false; this.gehad = true; const { S, sp } = this, G = S.geluid, r = this.r, R = S.robots, y0 = PI / 2, y1 = naar(A0, H0), yh = naar(H0, A0), van = { x: H0.x - Math.sin(yh) * 3.4, z: H0.z - Math.cos(yh) * 3.4 };
    const klaarzetten = () => { r.gepraat = true; r.weer = false; r.film = { clip: 'Begin', kijk: 0 }; R.naar(this.o, 'praat'); this.zetAlien(A0, y0); this.zetHeld(van, yh); }; this.zw(1); this.Y = yh; r.film = { clip: 'Begin', kijk: 0 };
    const L = [
      { s: 'achter', T: .35, tot: () => this.klaarOm && this.b.stem.klaar(), doe: klaarzetten, bij: () => this.zw(1) },
      { s: 'achter', T: 1.7, na: 0, doe: () => { klaarzetten(); this.loop(yh, .5); }, bij: t => { this.zw(1 - glad(0, .8, t)); const p = sp.p; if (Math.hypot(p.x - van.x, p.z - van.z) > 3.3) this.loopt = null; } },
      /* hij draait zich niet om. Pas op "And you" komen zijn ogen over zijn schouder, en op "broke" knijpt zijn hand dicht en springt er een barst in het glas */
      { s: 'achter', z: 'A1', na: .35, doe: () => { this.loopt = null; }, regie: [['my ship', { shot: 'glas' }], [['And you', -.12], { shot: 'overschouder', alien: { kop: [1.05, .22] } }], [['broke', -.05], { shot: 'glas', doe: () => { this.barsten(); G.tik?.(1, 2600); G.scheur?.(.8); sp.schud(.05); } }]] },
      /* hij blijft met zijn rug naar jullie toe staan: wat Kling zegt, is hem een blik niet waard */ { s: 'klingbij', z: 'K1', na: .25, doe: () => { S.kling.voel('bang', 3); } },
      /* jij luistert niet. Je kijkt langs hem heen naar de mens in de buis ernaast */ { s: 'gezicht', z: 'H2', na: .55, doe: () => { if (S.fig) S.fig.filmKijk = sp.wer(v3(BUIS.plek[9][0], 2.6, BUIS.plek[9][1])); S.fig?.toneel?.zet({ stand: 'verdriet', k: .45 }); } },
      /* het beeld gaat langs de buizen naar hem toe. Bij "machines" wordt Klings licht zwak: dat is hij zelf ook */ { s: 'buizen', z: 'A6', na: .25, regie: [['machines.', { doe: () => S.kling.voel('verdriet', 3.2) }]] },
      { s: 'klingbij', T: 1.5, na: 0, doe: () => { S.kling.voel('verdriet', 2.6); S.fig && (S.fig.filmKijk = v3().copy(S.kling.p)); } },
      { s: 'draait', T: 2.1, na: 0, doe: () => { r.film = { kijk: 0 }; S.fig && (S.fig.filmKijk = null); S.fig?.toneel?.zet(null); }, bij: (t, dt) => { const u = glad(.05, 1.9, t); this.zetAlien(A0, y0 + kort(y1 - y0) * u); if (t > 1.2) r.film.kijk = .8; } },
      { s: 'buste', z: 'A2', na: .7, doe: () => { this.zetAlien(A0, y1); r.film.kijk = .8; } },
      { s: 'arts', z: 'A7', na: .8, doe: () => { r.film.kijk = 1; } },
      { s: 'dicht', z: 'A3', na: .35 },
      { s: 'terug', T: .7, na: 0 }
    ];
    this.speel('zaalbegin', L, over => { this.zw(0); this.b && (this.b.stem.stop(true), this.b.stem.kent = true); this.zetAlien(A0, y1); if (over || Math.hypot(sp.p.x - H0.x, sp.p.z - H0.z) > 2) this.zetHeld(H0, yh); this.loopt = null; r.film = null; r.naT = .5; R.naar(this.o, 'loop'); klaar(); }); return true;
  }
  // de barst in het glas, waar zijn hand zit
  barsten() {
    if (!this.barst) { const P = [], ray = (h, y, a, l, n) => { for (let i = 0; i < n; i++) { const b = a + (Math.random() - .5) * .9, h1 = h + Math.cos(b) * l / BUIS.r, y1 = y + Math.sin(b) * l; for (const [q, w] of [[h, y], [h1, y1]]) P.push(Math.sin(q) * (BUIS.r + .02), w, Math.cos(q) * (BUIS.r + .02)); if (i === 1 && n > 2) ray(h1, y1, a + (Math.random() < .5 ? .8 : -.8), l * .8, 2); h = h1; y = y1; } }; for (let i = 0; i < 9; i++) ray(0, 0, i / 9 * 2 * PI + Math.random() * .4, .16 + Math.random() * .12, 4); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); this.barst = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#e9ffff', transparent: true, opacity: .85, fog: false })); this.sp.g.add(this.barst); }
    const q = this.b.bot.HandR || this.b.bot.HandL, p = this.sp.lok(q.getWorldPosition(v3())); this.barst.position.set(BUIS0[0], p.y + .30 /* onder zijn handpalm */, BUIS0[1]); this.barst.rotation.y = Math.atan2(p.x - BUIS0[0], p.z - BUIS0[1]); this.barst.visible = true;
  }
  // elk beeld, ook in het gevecht: is die buis kapot, dan is de barst weg
  nazien() { if (this.barst?.visible && this.b?.buizen?.L[NR]?.st !== 'heel') this.barst.visible = false; }

  // ---------------- Don ----------------
  donIn(p, yaw) { const d = this.S.don; if (!d) return; if (!this.dt_) this.dt_ = { p: d.p.clone(), yaw: d.yaw, thuis: d.thuis }; d.regie = { yaw, v: 0, wind: 0, na() {}, stap: q => { this.S.geluid.klap?.(.16); } }; d.film = true; d.zegt = null; d.trek = null; d.x.lach = 0; d.donker = 0; d.toon(true); for (const c of d.vast) c.setEnabled(false); this.donNeer(p, yaw); d.wil = { gez: 'verveeld', kop: [0, 0, 0], lijf: 0, kijk: null }; d.hand(0, 'sigrust'); d.hand(1, 'zak'); }
  donNeer(p, yaw) { const d = this.S.don; if (!d) return; this.donLoop = null; sta(d, this.sp.wer(v3(p.x, brug(p.x, p.z), p.z)), yaw); d.regie.yaw = yaw; d.regie.v = 0; }
  donZit(BROK, A1) {
    const d = this.S.don, yaw = naar(BROK, A1), y = brug(BROK.x, BROK.z), w = this.sp.wer(v3(BROK.x, y + .62, BROK.z)); if (!this.brok) { /* een brok van het schip */ const g = new T.BoxGeometry(1.9, .62, 1.15, 3, 1, 2).toNonIndexed(), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = Math.sin(x * 7.1 + z * 11.3 + y * 5) * .06; a.setXYZ(i, x * (y < 0 ? 1.12 : 1) + k, y + (Math.abs(x) > .8 && y > 0 ? -.10 : 0), z * (y < 0 ? 1.10 : 1) - k); } g.computeVertexNormals(); this.brok = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#3a4749', roughness: .7, metalness: .25, flatShading: true })); this.brok.castShadow = this.brok.receiveShadow = true; this.sp.g.add(this.brok); }
    this.brok.position.set(BROK.x, y + .31, BROK.z); this.brok.rotation.y = yaw; this.brok.visible = true; if (!d) return; this.donLoop = null; zit(d, { x: w.x, y: w.y, z: w.z, yaw, vloer: y, ver: .62, wijd: .38, breed: 1.9, rug: .5, voor: .5, leun: .1 }); d.regie.yaw = yaw; d.regie.v = 0;
  }
  // hij loopt zwaar en traag
  donGaat(naar_, v = 1.25) { this.donLoop = { naar: naar_, v }; }
  donStap(dt) { const d = this.S.don, q = this.donLoop; if (!d?.regie) return; if (!q) { d.regie.v = 0; return; } const { OFF } = this.sp, dx = q.naar.x + OFF.x - d.p.x, dz = q.naar.z + OFF.z - d.p.z, l = Math.hypot(dx, dz); if (l < .06) { this.donLoop = null; d.regie.v = 0; return; } const s = Math.min(l, q.v * dt); d.p.x += dx / l * s; d.p.z += dz / l * s; d.regie.v = q.v; d.regie.yaw += klem(kort(Math.atan2(dx, dz) - d.regie.yaw), -2.4 * dt, 2.4 * dt); }
  donWeg() {
    const { S } = this, d = S.don, o = this.dt_; if (!d || !o) return; this.dt_ = null; this.donLoop = null; d.regie = null; d.film = false; d.zegt = null; delete d.thuis; d.zetel = null; if (d.jas) d.jas.steun = null; d.stap(0, false, S.camera); d.p.copy(o.p); d.yaw = o.yaw; d.wil = { gez: 'verveeld', kop: [0, 0, 0], lijf: 0, kijk: null }; d.hand(0, 'zak'); d.hand(1, 'zak'); for (const v of d.voet) { v.p.copy(d.thuis(v.s)); v.yaw = d.yaw; v.u = 1; v.zw = false; }
  }

  // ---------------- het einde ----------------
  einde(klaar) {
    const { S, sp } = this; S.baas.wis(); this.Y = Math.atan2(S.held.kijk.x, S.held.kijk.z); this.r.film = { kijk: 0 }; sp.brugOpen(true); this.licht = sp.zaal.licht.film = { alarm: this.stilte ?? 0, kaart: 0 }; this.roodWil = 0; this.spul_();
    this.speel('zaaleinde', slot(this), () => { this.zw(0); this.hef = this.hefW = 0; this.hefR = 0; this.loopt = null; this.straks_ = []; this.licht = null; slotUit(this); this.donWeg(); if (this.brok) this.brok.visible = false; S.kling.kijkt = null; klaar(); }); return true;
  }
  // het paneel en de barsten zijn er al voor het gevecht begint: anders staat het beeld even stil als je ze voor het eerst ziet
  spul_() { return this.spul ??= new SlotSpul(this.S, this.sp.g); }
}
const _p = new T.Quaternion(), _r = new T.Quaternion(), _i = new T.Quaternion(), _k = v3(), S_don = f => !!f.S.don;
