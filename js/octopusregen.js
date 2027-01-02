// De kristalregen van de octopus-baas (wens van de eigenaar, 1 januari 2027): tussen twee fases zweeft hij omhoog en laat hij een tel of acht kristallen uit de lucht vallen, als mortieren. Overal op de vloer komen schaduwen.
// Een schaduw begint groot, wazig en donker lichtblauw: dan ben je nog veilig. Hij wordt steeds kleiner en feller blauw, en dan slaat het kristal daar in en ontploft het. Meteen dertig tegelijk of meer: de hele zaal is vol. Daarna valt hij zelf naar beneden met een dreun en een schokgolf.
// Een kristal blijft in de vloer steken. Zijn geest is dan leeg en hij hangt op zijn tentakels: trek het los en gooi het tegen zijn hoofd (kristalbuit.js). Dan zakt hij op zijn handen (octopuskans.js), voelt dat er een weg is, en slaat al zijn tentakels op de grond (mistStap).
// Hier staan ook zijn twee andere dingen met zijn geest: je boosters uitzetten (ban). De getallen staan in robotwaarden.js (OCTOPUS.regen, .ban en .laad), wat je ziet in octopusbeeld.js.
import { CFG } from './fysica.js';
import { OCTOPUS as W } from './robotwaarden.js';
import { draai, glad, yawQ, zetV } from './robotgang.js';
const HY = 2.5, TAU = 2 * Math.PI, klem = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
/* in de clip Ban knijpt zijn hand dicht, en zo lang duurt hij */ export const BANT = 1.10, BAND = 1.8;
/* in de clip Mist slaan zijn tentakels op de grond, en zo lang duurt hij. De laatste is de zware */ export const MIST = { slagen: [2.69, 2.91, 3.13, 3.35, 3.73], T: 4.2 };
/* het laatste stuk van de clip Schokgolf: van waar hij valt tot hij neerkomt */ export const VAL = { van: 1.90, neer: 2.50, uit: 3.05 };

export const RegenRegels = {
  // welke bui: de tweede is zwaarder
  buiVan: r => r.ronde > 1 ? { ...W.regen, ...W.regen.zwaar } : W.regen,
  regenStap(o, dt, R, held, g) {
    const r = o.robot, K = this.buiVan(r), B = r.bui, C = r.C, q = o.rb.translation(), y0 = (r.y0 || 0) + HY; B.t += dt; r.over = true; const zweef = (x, z, y) => zetV(o, x, z, klem((y - q.y) / dt, -30, 30)); draai(o, g.yaw, 2.2, dt); o.rb.setRotation(yawQ(r.yaw), true);
    if (B.f === 'op' || B.f === 'bui') { /* langzaam naar het midden, zacht op en neer */ const u = B.f === 'op' ? glad(0, K.op, B.t) : 1, x = C.x - q.x, z = C.z + (C.vak ? K.zij : 0) - q.z, l = Math.hypot(x, z) || 1, s = Math.min(K.drijf * u, l * 2); B.d = (B.d || 0) + dt; r.lift = 0; zweef(x / l * s, z / l * s, y0 + K.hoog * u + .16 * Math.sin(B.d * 1.9) * u); r.oog = glad(.2, 1, B.d); }
    if (B.f === 'op') { /* hij maakt eerst zijn zin af */ const nog = this.praatNog?.() || 0; if (B.t >= K.op && (nog <= 0 || B.t > K.zin)) { Object.assign(B, { f: 'bui', t: 0, n: 0, mik: K.mik }); R.zeg(o, 'bui', { pos: { x: q.x, y: q.y, z: q.z } }); } return; }
    if (B.f === 'bui') {
      const u = klem(B.t / (K.duur - K.T), 0, 1), wil = Math.round(mix(K.tegelijk[0], K.tegelijk[1], u)); B.mik -= dt; if (B.t < K.duur - K.T) for (let i = 0; i < 3 && r.bom.length < wil; i++) { const mik = B.mik <= 0, p = this.regenPlek(o, R, held, mik); if (mik) B.mik += K.mik; if (p) r.bom.push({ ...p, y: r.y0 || 0, t: 0, T: K.T * mix(.82, 1.22, R.rnd()), i: B.n++ }); }
      if (B.t < K.duur || r.bom.length) return; /* de lucht is leeg: nu valt hij zelf */ Object.assign(B, { f: 'neer', t: 0, h: q.y - y0 }); r.kt = VAL.van; R.zeg(o, 'valt', { pos: { x: q.x, y: r.y0 || 0, z: q.z } }); const s = this.steekPlek(o, R, held); r.bom.push({ ...s, y: r.y0 || 0, t: 0, T: K.laatste, i: B.n++, blijft: true }); return;
    }
    const was = r.kt, t = r.kt = was + dt; r.oog = 1 - glad(VAL.neer, VAL.neer + .4, t); if (t < VAL.neer) { const u = (t + dt - VAL.van) / (VAL.neer - VAL.van); zweef(0, 0, y0 + B.h * (1 - u * u)); return; }
    zetV(o, 0, 0); if (was < VAL.neer) this.neerkomen(o, R, held, true); if (t >= VAL.uit) { Object.assign(r, { tussen: 2, kreeg: false, haalt: false, ruk: 0, tv: Math.max(0, Math.min(o.leven.nu, o.leven.vol * W.rondes[r.ronde - 1].tot) - o.leven.vol * W.tussen.hooguit) }); R.naar(o, 'laad'); R.zeg(o, 'laad'); }
  },
  // waar het volgende kristal neerkomt: overal een beetje, wat meer rond jou, en af en toe eentje precies op jou. Ze liggen nooit tegen elkaar aan, dus er is altijd een vrij plekje
  regenPlek(o, R, held, mik) {
    const r = o.robot, K = W.regen, C = r.C, p = held.pos(), v = held.snel(); if (C.vak) { const vrij = (x, z, a) => !r.bom.some(b => Math.hypot(b.x - x, b.z - z) < a); if (mik) { /* precies op jou, waar je ook staat */ const T = K.T * .6 * R.rnd(); return { x: p.x + v.x * T + (R.rnd() - .5) * 1.2, z: p.z + v.z * T + (R.rnd() - .5) * 1.2, mik: true }; } const V = K.vak, nx = Math.ceil(2 * V.x / V.hok), nz = Math.ceil(2 * V.z / V.hok), B = r.bui; for (let k = 0; k < 8; k++) { if (!B.hok?.length) { /* alle hokjes in een andere volgorde */ B.hok = Array.from({ length: nx * nz }, (_, i) => i); for (let i = B.hok.length - 1; i > 0; i--) { const j = Math.floor(R.rnd() * (i + 1)); [B.hok[i], B.hok[j]] = [B.hok[j], B.hok[i]]; } } const h = B.hok.pop(), x = C.x - V.x + (h % nx + .15 + .7 * R.rnd()) * 2 * V.x / nx, z = C.z - V.z + (Math.floor(h / nx) + .15 + .7 * R.rnd()) * 2 * V.z / nz; if (vrij(x, z, K.tussen)) return { x, z }; } return null; } for (let k = 0; k < 10; k++) { let x, z; if (mik && k < 4) { const T = K.T * .6 * R.rnd(); x = p.x + v.x * T + (R.rnd() - .5) * 1.2; z = p.z + v.z * T + (R.rnd() - .5) * 1.2; } else if (R.rnd() < K.dicht) { const a = R.rnd() * TAU, l = mix(2.4, K.om, R.rnd()); x = p.x + Math.sin(a) * l; z = p.z + Math.cos(a) * l; } else ({ x, z } = R.ergens(C, .8));
      if (R.inVak(C, x, z, .8) && !r.bom.some(b => Math.hypot(b.x - x, b.z - z) < K.tussen)) return { x, z }; } return null;
  },
  // het laatste blijft in de vloer steken: een paar meter van je af, opzij van de baas, zodat je ze allebei ziet
  steekPlek(o, R, held) {
    const r = o.robot, C = r.C, q = o.rb.translation(), p = held.pos(), a = Math.atan2(q.x - p.x, q.z - p.z), k = R.rnd() < .5 ? -1 : 1; for (const af of [9, 3.6]) /* het liefst ver van hem af: dan ben jij er eerder */ for (const l of [W.laad.ver, W.laad.ver * .7, W.laad.ver * 1.4]) for (const h of [.75, -.75, 1.3, -1.3, 2, -2, 2.7]) { const x = p.x + Math.sin(a + h * k) * l, z = p.z + Math.cos(a + h * k) * l; if (R.inVak(C, x, z, 1.5) && Math.hypot(x - q.x, z - q.z) > af && !R.muurTussen({ x: p.x, y: (r.y0 || 0) + .8, z: p.z }, { x, y: (r.y0 || 0) + .8, z })) return { x, z }; } return { x: mix(q.x, C.x, .5) + 4, z: mix(q.z, C.z, .5) };
  },
  // elk beeld, ook als hij iets anders doet: wat er valt, valt door
  regenVal(o, dt, R, held) {
    const r = o.robot, K = W.regen; if (!r.bom?.length) return; const p = held.pos(), voet = p.y - CFG.zweefhoogte; for (const b of r.bom) {
      if ((b.t += dt) < b.T) continue; b.weg = true; if (b.blijft) { this.buitSteek(o, R, b); continue; } const x = p.x - b.x, z = p.z - b.z, l = Math.hypot(x, z); R.zeg(o, 'inslag', { i: b.i, ver: l, pos: { x: b.x, y: b.y, z: b.z } });
      if (l > K.straal || voet - b.y > K.hoogte || held.gepakt || held.omverT > 0 || held.vrijT > 0 || held.flauw || held.aanval && held.aanval.fase !== 'vlucht') continue; const d = l > .1 ? { x: x / l, z: z / l } : { x: -held.kijk.x, z: -held.kijk.z }; if (!held.kost(W.schade.kristal, 'kristal', { x: p.x - d.x * .3, y: p.y - .4, z: p.z - d.z * .3 }, d)) held.valOm(d, ...W.weg.kristal);
    } if (r.bom.some(b => b.weg)) r.bom = r.bom.filter(b => !b.weg);
  },

  // ---------------- zijn kristal is weg ----------------
  // op zijn handen voelt hij aan zijn hoofd, kijkt naar jou ("No, you fool!"), en slaat dan al zijn tentakels een voor een op de grond. Vanaf nu loopt hij als een beest
  // een klap van woede op de grond. Sta je daar, dan raakt hij je (wens van de eigenaar, 2 januari 2027), en van een zware rolt er een golf weg
  mept(o, R, held, pos, zwaar) {
    const r = o.robot, M = W.mep, p = held.pos(), x = p.x - pos.x, z = p.z - pos.z, l = Math.hypot(x, z); R.zeg(o, 'mep', { zwaar, pos }); if (zwaar) R.golven.push({ o, C: r.C, D: M.golf /* een kleine golf: sta je verder weg, dan heb je nergens last van (wens van de eigenaar, 2 januari 2027) */, p: { ...pos }, r: .8, t: 0, raak: false, n: R.golfN = (R.golfN || 0) + 1 });
    if (l >= M.straal[zwaar ? 1 : 0] || p.y - CFG.zweefhoogte - pos.y >= M.hoog || held.gepakt || held.omverT > 0 || held.vrijT > 0 || held.flauw || r.dashNa > 0 || held.aanval && held.aanval.fase !== 'vlucht') return; const d = l > .1 ? { x: x / l, z: z / l } : { x: -held.kijk.x, z: -held.kijk.z }; if (!held.kost(W.schade.mep, 'smijt', { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }, d)) held.valOm(d, ...W.weg.schok);
  },
  mistStap(o, dt, R, held, g, staan) {
    const r = o.robot, was = r.kt, t = r.kt = was + dt, q = o.rb.translation(), nu = T => was < T && t >= T; staan(30); r.over = true; r.oog = glad(1.8, 2.4, t); if (t > 1.5) { draai(o, g.yaw, 2.4, dt); o.rb.setRotation(yawQ(r.yaw), true); } if (nu(.95)) R.zeg(o, 'voelt');
    MIST.slagen.forEach((T, i) => { if (!nu(T)) return; const a = r.yaw + [.7, -.7, 1.9, -1.9, 0][i], l = i === 4 ? 2.6 : 3.3; this.mept(o, R, held, { x: q.x + Math.sin(a) * l, y: r.y0 || 0, z: q.z + Math.cos(a) * l }, i === 4); }); if (t >= MIST.T) { R.geef(o); R.naar(o, 'loop'); }
  },

  // ---------------- boosters uit ----------------
  banStap(o, dt, R, held, g, staan) {
    const r = o.robot, was = r.kt, t = r.kt = was + dt * r.tempo; staan(26); draai(o, g.yaw, 6, dt); o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, .6, t) * (1 - glad(BANT + .2, BANT + .6, t)); r.over = t > BANT + .1; if (was < BANT && t >= BANT && !held.flauw) { Object.assign(r, { ban: true, banN: 0, banT: W.ban.duur, banOp: R.tijd }); R.zeg(o, 'ban', { pos: { ...held.pos() } }); } if (t >= BAND) { r.over = false; r.oog = 0; R.geef(o, W.ban.na); R.naar(o, 'loop'); }
  },
  // zolang het duurt kun je niet dashen. Rollen en springen gaan gewoon door, en hij doet alleen aanvallen waar je zo aan ontkomt (kies). Het stopt na minstens twee aanvallen
  banHoudt(o, dt, R, held) {
    const r = o.robot; if (!r.ban) return; r.banT -= dt; const klaar = r.banT <= 0 && r.banN >= W.ban.aanvallen && ['loop', 'rem', 'wankel', 'laad'].includes(r.st); if (klaar || r.tussen || held.flauw) { r.ban = false; R.zeg(o, 'banuit', { pos: { ...held.pos() } }); return; } held.dashWacht = Math.max(held.dashWacht || 0, .1);
  }
};
