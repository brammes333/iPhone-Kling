// De grondklap: hangt er een licht monster stil aan het touw en geef je een klap (R2), dan zwaait hij het met zijn linkerarm over zich heen en slaat het vlak voor zijn voeten plat, als met een hamer.
// Alleen soort 'klein' (tot 20 kilo). Een middelgroot monster steekt hij (touwsteek.js), naar een zwaar monster vliegt hij zelf. Is het nog onderweg naar hem toe, dan steekt hij ook.
// Het kristal dat je van de octopus steelt (kristalbuit.js) slaat hij ook zo stuk, maar dan met een lang touw en al zijn kracht: s.C, s.H en s.D zijn dan de zware getallen en banen.
// Hier staat waar zijn hand en het monster zijn. Zijn houding staat in kwakhouding.js, de getallen in robotwaarden.js.
import { CFG, V } from './fysica.js';
import { KWAK } from './robotwaarden.js';
import { leeft } from './leven.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// alles vanaf zijn voeten: naar links, omhoog en naar voren. Het monster loopt steeds achter op zijn hand, met ongeveer zestig centimeter touw ertussen
const HAND = { op: [[.44, 1.01, .03], [.66, 1.16, -.10], [.60, 1.62, -.08], [.27, 1.90, .06]], neer: [[.27, 1.90, .06], [.21, 1.84, .32], [.17, 1.32, .60], [.12, .60, .60]] };
const DING = { op: [null, [.98, .72, -.30], [1.02, 1.62, -.52], [.44, 2.42, -.30]], neer: [[.44, 2.42, -.30], [.26, 2.46, .34], [.15, 1.72, .98], [.10, 0, 1]] }; // het laatste punt: op de grond, en zo ver naar voren als er plek is
// zwaar: van zijn linkerzij laag naar achteren, met een grote boog achter hem omhoog, hoog over zijn hoofd, en dan voor hem neer
const HAND2 = { op: [[.44, 1.01, .03], [.68, 1.02, -.34], [.62, 1.72, -.32], [.24, 1.98, -.06]], neer: [[.24, 1.98, -.06], [.22, 1.92, .36], [.17, 1.24, .66], [.12, .46, .64]] };
const DING2 = ver => ({ op: [null, [1.55, .62, -1.55], [1.75, 2.70, -3.05], [.55, 5.05, -1.75]], neer: [[.55, 5.05, -1.75], [.30, 5.65, ver * .34], [.16, 3.30, ver * .90], [.10, 0, ver]] });
// vloeiend door vier punten
const baan = (L, u) => { u = klem(u, 0, 1) * 3; const i = Math.min(2, Math.floor(u)), t = u - i, a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(3, i + 2)]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };
export const lichtMonster = o => !!o?.robot && o.soort === 'klein';
export const KwakRegels = {
  kwakKan() { const h = this.haak, o = h?.lijf && this.wereld.van?.(h.lijf); return !this.kwak && !this.prik && this.opGrond && (lichtMonster(o) && leeft(o) || !!o?.kristal) && h.soort === 'krat' && h.st === 'sling' && h.rust && !h.werp && !h.knop && !h.op && !this.steekBezig() && this.rolT <= 0 && this.dashT <= 0 && !this.duik && !this.mantel && !this.klim && !this.laag && !this.hurk && !this.sliding && this.omverT <= 0 && this.wankelT <= 0 && !this.klap && !this.aanval; },
  // van de klap tot het monster ligt telt de stick niet, en hangt het niet meer gewoon aan het touw
  kwakVast() { return !!this.kwak && this.kwak.fase !== 'terug'; },
  kwakHoudt() { return !!this.kwak && (this.kwak.fase === 'op' || this.kwak.fase === 'neer'); },
  // hoe ver voor hem is er plek, en hoe hoog ligt de grond daar? Nooit door een muur en nooit over een rand
  kwakPlek(p, f, o, C = KWAK, max = C.ver) {
    const y = p.y - CFG.zweefhoogte; let ver = max; for (const h of [.25, .8, 1.5]) { const w = this.hor(p.x, y + h, p.z, f, max + .35); if (w) ver = Math.min(ver, w.d - o.half - .08); } ver = Math.max(C.min, ver);
    for (let q = ver; q >= C.min - .01; q -= .1) { const t = this.straalNeer(p.x + f.x * q, y + .7, p.z + f.z * q, 1.3); if (t !== null && Math.abs(t - .7) < .5) return { ver: q, y: .7 - t }; } return { ver: C.min, y: 0 };
  },
  kwakBegin(p) {
    const h = this.haak, o = this.wereld.van(h.lijf), zwaar = !!o.kristal, C = zwaar ? KWAK.zwaar : KWAK; let f = { ...this.kijk }, max = C.ver; if (zwaar) { /* naar de baas toe, en vlak voor hem neer */ const q = o.kristal.baas.rb.translation(), a = q.x - p.x, c = q.z - p.z, n = Math.hypot(a, c); if (leeft(o.kristal.baas) && n > .5 && n < C.naar) { f = { x: a / n, z: c / n }; max = klem(n - 1.3, C.min, C.ver); } o.rb.collider(0).setCollisionGroups(0); /* het zwaait overal langs */ } const x = o.rb.translation(), y = p.y - CFG.zweefhoogte, l = { x: f.z, z: -f.x }, d = V.sub(x, p), dak = this.world.castRay(new this.R.Ray({ x: p.x, y: y + 1.2, z: p.z }, { x: 0, y: 1, z: 0 }), zwaar ? 7 : 2, true, undefined, undefined, undefined, this.lijf, k => !k.parent()?.isDynamic());
    this.slag = null; this.slaanBuf = 0; this.slaanLater = false; const plek = this.kwakPlek(p, f, o, C, max); this.kwak = { o, b: o.rb, f, zwaar, C, H: zwaar ? HAND2 : HAND, D: zwaar ? DING2(plek.ver) : DING, fase: 'op', t: 0, ft: 0, top: dak ? dak.timeOfImpact + 1.2 - o.half - .05 : 9, plek, van: [d.x * l.x + d.z * l.z, x.y - y, d.x * f.x + d.z * f.z], hand: HAND.op[0], u: 0, diep: 0 }; this.ev.push({ t: 'kwak', deel: 'op', zwaar });
  },
  kwakWeg() { this.kwak = null; },
  stapKwak(dt, p, v, inp) {
    const s = this.kwak, C = s.C, b = s.b, o = s.o, h = this.haak, houdt = this.kwakHoudt(); s.t += dt; s.ft += dt; if (this.dashT > 0 || this.rolT > 0 || this.klim || this.omverT > 0 || this.wankelT > 0 || houdt && (h?.lijf?.handle !== b.handle || o.stuk > 0 || !this.opGrond)) { this.kwakWeg(); return v; }
    const f = s.f, voet = p.y - CFG.zweefhoogte, gv = this.opGrond && this.grond?.v || { x: 0, y: 0, z: 0 }, w3 = a => ({ x: p.x + f.z * a[0] + f.x * a[2], y: voet + a[1], z: p.z - f.x * a[0] + f.z * a[2] }); if (this.kwakVast()) { const k = Math.exp(-18 * dt); v = { x: gv.x + (v.x - gv.x) * k, y: v.y, z: gv.z + (v.z - gv.z) * k }; this.kijk = { ...f }; this.front = { ...f }; this.kijkSlot = Math.max(this.kijkSlot, .06); }
    if (houdt) {
      const op = s.fase === 'op', u = op ? glad(0, 1, s.ft / C.op) : Math.pow(klem(s.ft / C.neer, 0, 1), 1.35), vol = op ? klem((s.ft + dt) / C.op, 0, 1) : klem((s.ft + dt) / C.neer, 0, 1), u2 = op ? glad(0, 1, vol) : Math.pow(vol, 1.35); s.u = u; s.diep = op ? .10 * glad(.2, 1, u) : .10 + .90 * glad(.15, 1, u);
      const na = op ? [s.van, ...s.D.op.slice(1)] : [...s.D.neer.slice(0, 3), [.10, s.plek.y + o.hy, s.plek.ver]], q = baan(na, u2); q[1] = Math.min(q[1], Math.max(1.3, s.top)); s.hand = baan(s.H[s.fase], u); const doel = w3(q), x = b.translation(), e = V.sub(doel, x), l = V.len(e), m = Math.min(l / dt, C.snel); this.geenBots(b, true); b.setLinvel(V.add({ x: v.x, y: CFG.g * dt, z: v.z }, e, l > 1e-5 ? m / l : 0), true); b.setAngvel({ x: f.z * 13, y: 0, z: -f.x * 13 }, true); h.pos = this.anker(); h.L = V.len(V.sub(p, h.pos)); h.reelT += dt; h.rust = true; this.trek = o.m * 60; this.rond = null;
      if (op && s.ft >= C.op) { s.fase = 'neer'; s.ft = 0; this.ev.push({ t: 'kwak', deel: 'neer', zwaar: s.zwaar }); } else if (!op && s.ft >= C.neer) { s.fase = 'raak'; s.ft = 0; s.u = 1; s.diep = 1; this.kwakRaak(s, w3([.10, s.plek.y + o.hy, s.plek.ver])); }
    } else if (s.fase === 'raak') { s.diep = 1; if (s.ft >= C.vast) { s.fase = 'terug'; s.ft = 0; } }
    else { const u = s.ft / C.terug; s.diep = 1 - glad(0, 1, u); if (u >= 1 || inp && s.ft > .04) this.kwakWeg(); }
    return v;
  },
  // het monster ligt: plat, schade, en het touw laat los
  kwakRaak(s, plek) {
    const { b, o, f } = s; if (s.zwaar) { const pos = { x: plek.x, y: plek.y - o.hy, z: plek.z }; this.los(); o.kristal.knal(pos, true); this.ev.push({ t: 'kwak', deel: 'raak', zwaar: true, pos, richt: { x: f.x, y: 0, z: f.z } }); return; } b.setTranslation(plek, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); const y = Math.atan2(f.x, f.z); b.setRotation({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) }, true); this.los(); this.naLos = { b, t: .3 }; this.geenBots(b, true); const kill = this.wereld.tref(o, 'kwak', { x: f.x, y: 0, z: f.z }, 1); this.wereld.vijanden?.plat(o, y, kill); this.ev.push({ t: 'kwak', deel: 'raak', kill, pos: { x: plek.x, y: plek.y - o.hy, z: plek.z }, richt: { x: f.x, y: 0, z: f.z }, stof: o.stof });
  }
};
