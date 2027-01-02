// De kansen om de octopus-baas te slaan (wens van de eigenaar, 1 januari 2027: "gewoon dichtbij komen lukt eigenlijk vrijwel niet"). Je dwingt ze zelf af, door hem te laten missen. Zijn aanvallen blijven net zo snel.
// vast = je dashte weg voor zijn tweede zware klap, en zijn zuignap zit vast aan de grond: je kunt hem een keer slaan. ruglig = zijn wolfsprong miste, en hij ligt op zijn rug (octopusgreep.js). buis = je stond voor een testbuis en dashte op het laatste moment weg, dus hij knalt erin. plaat = je ving zijn laatste paneel met je touw en slingerde het tegen zijn kop. kristal = je gooide zijn eigen kristal tegen zijn hoofd (kristalbuit.js).
// Zolang het duurt dooft alles aan hem en duwt hij je niet weg, ook niet als je aan je touw komt. Na een paar klappen breekt hij los (hooguit), dus in een keer leegslaan kan niet. De getallen staan in robotwaarden.js (OCTOPUS.kansen en .puin), wat je ziet in octopusbeeld.js.
import { V } from './fysica.js';
import { BUIS, OCTOPUS as W } from './robotwaarden.js';
import { draai, yawQ, zetV } from './robotgang.js';
import { leeft } from './leven.js';
import { hangt } from './octopuspuin.js';
/* de twee rukken aan zijn tentakel als hij vastzit, in tellen van de clip Vast (RUKV in octopus_beweeg.py) */ export const RUKKEN = [.46, 1.02], VASTT = 1.5;
/* waar hij in de clip Vast is. Na zijn allerlaatste klap komt hij niet meer los: dan blijft hij aan zijn tentakel rukken, tot jij hem afhakt. Dit stuk sluit op zichzelf aan */ const LUS = [.80, 1.36]; export const vastTijd = (r, t = r.t) => r.laatst ? t < LUS[1] ? t : LUS[0] + (t - LUS[0]) % (LUS[1] - LUS[0]) : Math.min(t * VASTT / (r.wankelD || VASTT), VASTT - .01);
const GROOT = { regen: 1, glas: 1, schild: 1, razend: 1, mist: 1 }, HY = 2.5, NIETS = 0 /* botst nergens tegenaan */, klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const KansRegels = {
  kans(o, R, soort) { const r = o.robot, K = W.kansen; this.vanSlag(o, R, K[soort] * (this.boos(o) && soort !== 'kristal' ? K.boos : 1), soort === 'ruglig' || soort === 'kristal'); Object.assign(r, { suf: soort, over: true, reeks: soort === 'vast' ? r.reeks + 1 : 0 /* dat is maar een klap: hij raakt nog steeds buiten adem */, kansVloer: Math.max(0, o.leven.nu - o.leven.vol * (soort === 'kristal' ? K.kristalHooguit : K.hooguit) * (this.woest ? W.glas.woest : 1)) }); r.hakT = 0; R.zeg(o, 'kans', { soort, laatst: r.laatst && soort === 'vast', pos: { ...o.rb.translation() } }); },

  // je kunt hem niet verder raken: dan krabbelt hij meteen op. De rest van zijn beweging gaat sneller, en het stuk dat hij ligt (tot deel op) nog veel sneller. Zo sla je nooit voor niets
  opSnel(o, dt, op) { const r = o.robot, K = W.kansen.op; if (r.laatst || r.t < K.na || !this.opVloer(o)) return; r.t += dt * ((r.t / (r.wankelD || 1) < op ? K.neer : K.op) - 1); },
  kansUit(o, R) { const r = o.robot; r.naT = Math.max(r.naT, .4); r.over = false; r.suf = null; r.losT = r.eensT = 0; r.vastP = null; R.naar(o, 'loop'); },

  // ---------------- zijn zuignap zit vast ----------------
  // hij remt, en de punt van zijn rechter tentakel blijft liggen waar hij neerkwam (r.vastP): wat hij zelf nog schuift, vangt het rekken op (slagRek in octopus.js)
  puntVast(o, dt) { const r = o.robot, v = o.rb.linvel(), q = o.rb.translation(), k = Math.exp(-24 * dt), s = Math.sin(r.yaw), c = Math.cos(r.yaw), x = r.vastP.x - q.x, z = r.vastP.z - q.z; zetV(o, v.x * k, v.z * k); (r.prik ??= [])[1] = { x: x * c - z * s + .61, z: x * s + z * c - 5.60, l: Math.hypot(x, z) }; },
  // zolang hij vastzit telt ook zijn tentakel: die ligt vlak bij je, en daar mag je dus ook op slaan (wens van de eigenaar, 1 januari 2027). Een lijn van zijn handen tot de punt
  lang: o => o.robot.st === 'wankel' && o.robot.suf === 'vast' && !o.robot.losT && !!o.robot.vastP,
  touwLijn(o) { const r = o.robot, q = o.rb.translation(), s = Math.sin(r.yaw), c = Math.cos(r.yaw), y0 = r.y0 || 0; return [{ x: q.x + s * 1.6 - c * .38, y: y0 + 1.85, z: q.z + c * 1.6 + s * .38 }, { x: r.vastP.x, y: y0 + .18, z: r.vastP.z }]; },
  /* het stuk dat het dichtst bij je is, en het liefst waar je al heen kijkt: zijn lijf of zijn tentakel */ slagpunt(o, p, kijk) {
    if (!this.lang(o)) return null; const [a, b] = this.touwLijn(o), d = V.sub(b, a), q = o.rb.translation(); let n = 99, t = null; for (let i = 0; i <= 16; i++) { const e = V.add(a, d, i / 16), x = e.x - p.x, z = e.z - p.z, l = Math.hypot(x, z) || 1e-3, m = l + (kijk && l > .3 ? .55 * (1 - (x * kijk.x + z * kijk.z) / l) : 0); if (m < n) { n = m; t = e; } } return Math.hypot(t.x - p.x, t.z - p.z) < Math.hypot(q.x - p.x, q.z - p.z) - o.half ? t : null;
  },
  touwSlag(o, R) {
    const h = R.w.held, s = h?.slag; if (!s || s.u < 1.05 || s.u > 1.95 || s.stuit !== undefined || s.geraakt.includes(o.rb.handle) || o.robot.eensT) return; const p = h.pos(), k = h.slagKling(p, s, s.u), [a, b] = this.touwLijn(o); let n = 9, pos = null;
    for (let i = 0; i <= 12; i++) { const t = V.add(a, V.sub(b, a), i / 12); for (let j = 1; j <= 4; j++) { const q = V.add(k.a, k.d, j * .3), e = V.sub(q, t), l = Math.hypot(e.x, e.y * .5, e.z); if (l < n) { n = l; pos = t; } } } if (n > .5) return;
    s.geraakt.push(o.rb.handle); h.ev.push({ t: 'raak', soort: 'pop', pos, stof: o.stof, k: o.k, klap: 12 }); R.w.tref(o, s.vuist ? 'stoot' : 'slag', { x: Math.sin(s.yaw), y: 0, z: Math.cos(s.yaw) }, 1);
  },
  vastStap(o, dt, R, prikt) {
    const r = o.robot, K = W.kansen, t = r.t; if (!r.losT) {
      this.puntVast(o, dt); o.rb.setRotation(yawQ(r.yaw), true); this.touwSlag(o, R); RUKKEN.forEach((T, k) => { if (vastTijd(r) >= T && vastTijd(r, t - dt) < T) R.zeg(o, 'trekt', { k, pos: { ...r.vastP } }); });
      /* dit was zijn laatste klap: hij blijft vastzitten */ if (r.laatst) { if ((r.hakT += dt) > W.slot.hak) { r.hakT = 0; R.zeg(o, 'hak'); } return; }
      /* te lang, of je hebt hem geraakt: los! Ben je nog met je zwaard in hem bezig, dan wacht hij daarop */ if (!prikt && (t > r.wankelD || r.eensT && t > r.eensT + K.ruk)) { r.losC = Math.min(1, t / r.wankelD) * VASTT; r.losT = dt; r.kansVloer = o.leven.nu; R.zeg(o, 'plop', { pos: { ...r.vastP } }); } return;
    }
    /* hij schiet achteruit */ const u = (r.losT += dt) / K.los, s = K.terug * Math.max(0, 1 - u), [x, z] = R.binnen(o, -Math.sin(r.yaw) * s, -Math.cos(r.yaw) * s, 2.4); zetV(o, x, z); o.rb.setRotation(yawQ(r.yaw), true); if (u >= 1) this.kansUit(o, R);
  },

  // ---------------- tegen een testbuis ----------------
  // r.buizen = welke er nog heel zijn. Is er beeld, dan houdt octopusbuizen.js dat bij
  buisPlek(C, i) { const [x, z] = BUIS.plek[i]; return { x: C.x + x, z: C.z + z }; },
  // de hele buis vlak achter je, gezien vanuit hem. -1 = die is er niet
  buisBij(o, p) {
    const r = o.robot, K = W.kansen, q = o.rb.translation(), x = p.x - q.x, z = p.z - q.z, l = Math.hypot(x, z); let u = -1, n0 = K.bij; if (l < .6) return -1;
    for (let i = 0; i < BUIS.n; i++) { if (!r.buizen[i]) continue; const b = this.buisPlek(r.C, i), a = b.x - p.x, c = b.z - p.z, n = Math.hypot(a, c); if (n < n0 && (a * x + c * z) / l > .3 && Math.abs(a * z - c * x) / l < K.zij) { n0 = n; u = i; } } return u;
  },
  // T = zoveel tellen tot hij neerkomt. Tot je dasht kijkt hij welke buis er achter je staat, en dash je dan weg, dan zit hij eraan vast: bijsturen lukt niet meer
  lok(o, held, T) { const r = o.robot, dasht = held.dashT > 0; if (T > W.kansen.lok) { r.buisNr = -1; r.gelokt = false; } else if (!r.gelokt) { if (!dasht) r.buisNr = this.buisBij(o, held.pos()); else if (!r.dashte && r.buisNr >= 0) r.gelokt = true; } r.dashte = dasht; return r.gelokt; },
  // hij schiet door, recht de buis in
  knal(o, R) {
    const r = o.robot, K = W.kansen, q = o.rb.translation(), b = this.buisPlek(r.C, r.buisNr), x = b.x - q.x, z = b.z - q.z, l = Math.hypot(x, z) || 1, d = Math.max(0, l - K.voor); r.knal = { i: r.buisNr, x: q.x + x / l * d, z: q.z + z / l * d, yaw: Math.atan2(x, z), T: klem(d / K.snel, .12, .40) }; r.buisNr = -1; r.gelokt = false; r.rij = []; r.over = true; r.oog = 0; R.naar(o, 'knal'); R.zeg(o, 'glijdt', { pos: { x: q.x, y: r.y0 || 0, z: q.z } });
  },
  knalStap(o, dt, R) {
    const r = o.robot, K = r.knal, q = o.rb.translation(), T = Math.max(dt, K.T - r.t + dt); zetV(o, (K.x - q.x) / T, (K.z - q.z) / T); draai(o, K.yaw, 16, dt); o.rb.setRotation(yawQ(r.yaw), true); if (r.t < K.T) return;
    const b = this.buisPlek(r.C, K.i); zetV(o, 0, 0); r.buizen[K.i] = false; r.yaw = K.yaw; R.zeg(o, 'knal', { nr: K.i, pos: { x: b.x, y: r.y0 || 0, z: b.z } }); this.kans(o, R, 'buis');
  },

  // ---------------- zijn paneel terug ----------------
  // het laatste paneel is een echt los ding, net als het kristal (kristalbuit.js): zo werken je touw en het slingeren er vanzelf mee. st: weg, hangt (bij hem, of onderweg naar jou), touw (jij hebt het), worp (terug naar hem)
  plaatMaak(o, R) { const w = R.w, s = [.50, .12, .50], b = w.maak({ k: 'Panel', vorm: 'doos', s, stof: 'metaal', vul: 1, p: [o.p[0], -24, o.p[2]], r: [0, 0, 0] }); b.col.setMass(W.puin.gewicht); b.soort = 'klein'; b.plaat = { st: 'weg', t: 0, baas: o }; w.los.push(b); o.robot.plaat = b; this.plaatWeg(b, R); return b; },
  plaatWeg(b, R) { const h = R.w.held; b.plaat.st = 'weg'; if (h?.haak?.lijf?.handle === b.rb.handle) h.los(); b.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); b.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); b.rb.setTranslation({ x: b.p[0], y: -24, z: b.p[2] }, true); b.rb.setEnabled(false); b.stuk = Infinity; },
  kop(o) { const r = o.robot, q = o.rb.translation(); return { x: q.x + Math.sin(r.yaw) * .35, y: q.y - HY + 4.25, z: q.z + Math.cos(r.yaw) * .35 }; },
  // is je touw ernaar onderweg? Dan wacht hij met gooien: wie op tijd drukt, heeft hem
  plaatHaak(r, held) { return r.plaat?.plaat.st === 'hangt' && held.haak?.lijf?.handle === r.plaat.rb.handle; },
  plaatStap(o, dt, R, held) {
    const r = o.robot, b = r.plaat, K = b?.plaat, P = W.puin; if (!K) return; const d = r.puin?.find(q => q.k === r.puinN - 1), h = held.haak, mijn = h?.lijf?.handle === b.rb.handle; K.t += dt;
    if (K.st === 'weg') { if (!d || d.st !== 'op' || r.st !== 'puin' || r.kt < hangt(r)[0]) return; Object.assign(K, { st: 'hangt', t: 0 }); b.stuk = 0; b.nieuw = true; b.rb.setEnabled(true); b.rb.setGravityScale(0, true); b.rb.collider(0).setCollisionGroups(NIETS); b.rb.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); R.zeg(o, 'puinhang', { pos: { x: d.x, y: (r.y0 || 0) + d.y, z: d.z } }); }
    if (!d || d.weg || d.val) { this.plaatWeg(b, R); return; } const x = b.rb.translation(), y0 = r.y0 || 0;
    if (K.st === 'hangt') { if (mijn && (h.st === 'vast' || h.st === 'sling')) { Object.assign(K, { st: 'touw', t: 0 }); d.st = 'touw'; r.over = true; b.rb.setGravityScale(1, true); R.zeg(o, 'puinvang', { pos: { ...x } }); return; } b.rb.setTranslation({ x: d.x, y: y0 + d.y, z: d.z }, true); b.rb.setLinvel({ x: 0, y: 0, z: 0 }, true); return; }
    d.x = x.x; d.y = x.y - y0; d.z = x.z; /* houd hem zo lang je wilt: hij valt gewoon door aan (wens van de eigenaar, 2 januari 2027). Lig je, of begint hij aan iets groots, dan ben je hem kwijt */ if (held.flauw || held.omverT > 0 || held.gepakt || K.st === 'worp' && K.t > 3.5 || !leeft(o) || r.tussen || r.drie || GROOT[r.st]) { d.weg = true; R.zeg(o, 'puinklap', { klein: true, pos: { x: x.x, y: y0, z: x.z } }); this.plaatWeg(b, R); return; }
    if (K.st === 'touw') { /* hij slingert het rond tot jij loslaat: dan vliegt het naar zijn kop */ if (!mijn) { Object.assign(K, { st: 'worp', t: 0 }); R.zeg(o, 'puinworpt', { pos: { ...x } }); } else if (h.st === 'sling' && !h.werp && !h.knop && h.rust && held.uitRust()) h.vul = 1; return; }
    /* worp: het kan niet missen */ const e = V.sub(this.kop(o), x), l = V.len(e); b.rb.collider(0).setCollisionGroups(NIETS); b.rb.setGravityScale(0, true); b.rb.setLinvel(V.mul(e, P.terug / (l || 1)), true); if (l > 1.1 + P.terug * dt) return;
    const n = Math.hypot(e.x, e.z) || 1, w = { x: e.x / n, y: 0, z: e.z / n }; d.weg = true; this.plaatWeg(b, R); R.zeg(o, 'puinterug', { pos: { ...x }, richt: w }); if (!R.w.tref(o, 'paneel', w, 1) && leeft(o)) { r.yaw = Math.atan2(-w.x, -w.z); r.lift = 0; r.puin = []; r.rij = []; this.kans(o, R, 'plaat'); }
  }
};
