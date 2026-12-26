// De neushoorn trapt naar achteren als je twee tellen achter of naast hem blijft, en meteen als je daar drie keer slaat. Eerst tilt hij zijn achterpoot op en kijkt hij om, dan trapt hij.
// Hier staan het tellen, het trappen en wat zijn poot doet. De rest van de neushoorn staat in neushoorn.js, de getallen in robotwaarden.js.
import { NEUSHOORN } from './robotwaarden.js';
import { gezien, glad, kort, yawQ, zetV } from './robotgang.js';
import { v3 } from './robotvorm.js';
const W = NEUSHOORN.hoef, G = Math.PI / 180, HEUP = { x: .40, z: -.90 }, TELT = { slag: 1, stoot: 1, doorboor: 1, vliegstoot: 1, midden: 1, rand: 1 }, VAN = { loop: 1, rem: 1, kop: 1, schraap: 1 }, VRIJ = { loop: 1, rem: 1 }, TELNIET = { wankel: 1, rust: 1, terug: 1, suf: 1, schud: 1, hef: 1, hoef: 1, dood: 1 };
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), OP = v3(0, 1, 0), _t = v3(), _k = v3(), _d = v3();

export const HoefRegels = {
  achter(o, p) { return Math.abs(kort(gezien(o, p).yaw - o.robot.yaw)) > W.hoek * G; },
  // waar de held is vanaf een achterheup, in zijn eigen richtingen. s = 1 is zijn linkerpoot
  heup(o, p, s) { const g = gezien(o, p); s ??= g.x >= 0 ? 1 : -1; const x = g.x - s * HEUP.x, z = g.z - HEUP.z; return { s, x, z, l: Math.hypot(x, z), a: Math.atan2(x, z), y: g.y + o.hy - .97 }; },
  // een klap van achteren of opzij telt mee
  telKlap(o, soort, R) { const r = o.robot, p = R.w.held?.pos(); if (p && TELT[soort] && r.st !== 'hoef' && r.st !== 'suf' && this.achter(o, p)) (r.klappen ??= []).push(R.tijd); },
  // waar je over zoveel tellen bent als je zo doorloopt, ook in een rondje om hem heen. Zo helpt rondjes lopen niet
  hoefMik(o, held, T) { const p = held.pos(), v = held.snel(), q = o.rb.translation(), x = p.x - q.x, z = p.z - q.z, l = Math.max(.6, Math.hypot(x, z)), s = Math.hypot(v.x, v.z), k = s < .5 ? 0 : T * Math.min(1, 8 / s), a = (z * v.x - x * v.z) / (l * l) * k, r = 1 + (x * v.x + z * v.z) / (l * l) * k; return { x: q.x + (x * Math.cos(a) + z * Math.sin(a)) * r, y: p.y, z: q.z + (z * Math.cos(a) - x * Math.sin(a)) * r }; },
  // sta je binnen bereik van zijn achterpoten en niet voor zijn neus?
  hoefBij(o, p) { const h = this.heup(o, p); return h.l < W.ver && Math.abs(h.y) < 1.1 && this.achter(o, p); },
  // de teller: hij loopt zolang je daar bent, en langzaam terug als je er niet bent. r.bijNu = hij loopt nu, dan draait hij ook langzamer naar je toe
  hoefTel(o, dt, held) { const r = o.robot; if (TELNIET[r.st]) { r.bij = 0; r.bijNu = false; return; } r.bijNu = !(held.flauw || held.omverT > 0 || held.aanval) && this.hoefBij(o, held.pos()); r.bij = klem((r.bij || 0) + (r.bijNu ? dt : -dt * W.terug), 0, W.na); },
  // zolang de teller loopt draait hij langzamer, en niet verder dan tot ik net naast hem sta. Anders is hij al omgedraaid voor hij kan trappen
  hoefDraai(o, g, dt) { if (!o.robot.bijNu) return NEUSHOORN.draai * (o.robot.bij > 0 ? W.traag : 1); const over = Math.abs(kort(g.yaw - o.robot.yaw)) - (W.hoek + W.rand) * G; return klem(over / dt, 0, NEUSHOORN.draai * W.traag); },
  hoefWil(o, R, held) {
    const r = o.robot; r.klappen = (r.klappen || []).filter(t => R.tijd - t < W.binnen); if (!r.bijNu || !(r.klappen.length >= W.klappen && VAN[r.st] || r.bij >= W.na - (Math.hypot(held.snel().x, held.snel().z) > 3 ? W.rondjes : 0) && VRIJ[r.st])) return false;
    const v = o.rb.linvel(); return Math.hypot(v.x, v.z) < 3 && this.hoefBij(o, this.hoefMik(o, held, W.op + W.voor));
  },
  hoefBegin(o, R) { R.geef(o); R.neem(o); o.robot.vorig = 'hoef'; o.robot.oog = 0; o.robot.bij = 0; o.robot.hoef = { s: 0, a: Math.PI, vast: Math.PI, hop: 0 }; R.naar(o, 'hef'); R.zeg(o, 'hef'); },
  hoefStap(o, dt, R, held) {
    const r = o.robot, H = r.hoef, t = r.t, p = held.pos(), weg = held.dashT > 0 || held.rolT > 0; /* dash of rol je weg, dan trapt hij naar waar je stond */
    if (r.st === 'hef') { // hij kijkt om, zwaait zijn achterlijf naar je toe en tilt de dichtste poot op. Het laatste stukje ligt de richting vast
      const mik = this.hoefMik(o, held, Math.max(0, W.op - t) + W.voor), g = gezien(o, mik), hoek = Math.abs(kort(g.yaw - r.yaw)), k = hoek > W.recht * G ? H.recht ??= -(r.laatst || -1) /* recht achter hem: om en om links en rechts */ : g.x >= 0 ? 1 : -1; zetV(o, 0, 0); if (t < W.op * .75 && !weg) { if (hoek < 2.4) r.yaw -= k * Math.min(2.4 - hoek, W.draai * dt); if (!H.s || t < W.op * .4) H.s = k; const h = this.heup(o, mik, H.s); H.a = H.s * klem(h.a * H.s < 0 ? Math.PI : h.a * H.s, 65 * G, Math.PI); if (h.a * H.s < 0 && h.a * H.s < -2.2) H.a = h.a; H.vast = H.a; H.hop = klem(h.l - W.reik, 0, W.hop); }
      o.rb.setRotation(yawQ(r.yaw), true); if (t >= W.op) { H.raak = false; R.naar(o, 'hoef'); R.zeg(o, 'hoef'); } return;
    }
    /* de richting ligt vast, maar binnen de breedte van de trap zwaait zijn hoef echt naar je toe, en zijn achterlijf springt het laatste stukje mee */
    const h = this.heup(o, p, H.s), ver = h.x * Math.sin(H.vast) + h.z * Math.cos(H.vast), zij = Math.abs(h.x * Math.cos(H.vast) - h.z * Math.sin(H.vast)), u = t / W.slag, [breed, extra] = weg ? [W.rol.breed, W.rol.extra] : [W.breed, W.extra] /* rol of dash je net weg, dan zwaait hij er niet achteraan */, kan = zij < breed && ver > -.1 && ver < W.reik + extra + (u < 1 ? H.hop * (1 - u) : 0) && Math.abs(h.y) < .95; if (kan && !H.raak && !weg && u < 1.4) H.a += klem(kort(h.a - H.a), -14 * dt, 14 * dt);
    const a = r.yaw + H.a, d = { x: Math.sin(a), z: Math.cos(a) }, bij = kan && !H.raak && t < W.slag + .07 ? klem(h.l - W.reik - H.hop * Math.max(0, 1 - u), 0, extra - .10) : 0, n = (u < 1 ? H.hop / W.slag : 0) + bij / .045; H.tip = -.20 + 1.29 * glad(0, W.slag, t); /* zo ver is zijn zool nu van zijn heup */ { const [x, z] = R.binnen(o, d.x * n, d.z * n, 2.6); zetV(o, x, z); } o.rb.setRotation(yawQ(r.yaw), true);
    if (!H.raak && t < W.slag + .07) { if (kan && h.l - W.lijf < H.tip) { /* pas als zijn hoef er echt is */ const hoe = held.krijg('hoef', { o, pos: { x: p.x - d.x * .25, y: p.y, z: p.z - d.z * .25 }, van: { x: -d.x, z: -d.z }, richt: d }); if (hoe !== 'niets') H.raak = true; if (hoe === 'tijd') { r.klappen = []; r.wankelD = W.wankel; R.geef(o, NEUSHOORN.pauze); r.naT = NEUSHOORN.pauze; R.naar(o, 'wankel'); R.zeg(o, 'wankel'); return; } } }
    if (t > W.slag + W.uit) { r.laatst = H.s; r.klappen = []; R.geef(o, NEUSHOORN.pauze); r.naT = NEUSHOORN.pauze; R.naar(o, 'loop'); }
  },
  // ---------------- wat je ziet ----------------
  // de zool van de trappende poot: opgetrokken onder zijn lijf, dan gestrekt naar je toe, en weer neer. Geeft terug hoe ver hij gestrekt is
  hoefPoot(r, h, voet) {
    const H = r.hoef, t = r.t; _t.set(h.x * 1.05, -.50, h.z + .26); if (r.st === 'hef') { voet.lerp(_t, glad(0, W.op * .6, t)); return 0; }
    const e = t < W.slag ? glad(0, W.slag, t) : 1 - glad(W.slag + .07, W.slag + .24, t), neer = glad(W.slag + .12, W.slag + W.uit, t); _k.set(Math.sin(H.a), 0, Math.cos(H.a)).multiplyScalar(1.09).add(h); _k.y -= .10; _t.lerp(_k, e); voet.lerp(_t, 1 - neer); return e * (1 - neer);
  },
  // kant waar zijn enkel zit, gezien vanaf zijn zool: omhoog als hij staat, terug naar zijn heup als hij trapt
  hoefAs(r, e, uit) { return uit.copy(OP).lerp(_d.set(-Math.sin(r.hoef.a), .1, -Math.cos(r.hoef.a)), e).normalize(); }
};
