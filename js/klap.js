// De klap naar de grond: R2 na zijn dubbele sprong. Hij haalt uit boven zijn hoofd, schiet recht naar beneden en slaat met een explosie op de grond.
// Hier staat waar hij en het zwaard zijn, en wat er om hem heen gebeurt. Zijn houding staat in klaphouding.js, wat je ziet in knal.js.
import { CFG, V } from './fysica.js';
import { SCHADE, leeft } from './leven.js';
import { breekt } from './slag.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, KLING = .80;
export const KLAP = {
  op: .15, snel: 28, zwaai: .085, stuur: 3.2,   // uithalen, vallen in m/s, de zwaai vlak boven de grond, en hoeveel de stick hem nog opzij brengt
  voor: 1.24, vuistVoor: .40, over: .03,        // zo ver voor zijn voeten raakt de punt (of zijn vuisten) de grond, en zo hoog zijn zijn voeten dan nog
  straal: 4, straalVer: 6, ver: 8, vuisten: 3,  // hoe ver de klap reikt, vanaf hoe hoog dat meer wordt, en met zijn vuisten
  midden: 1.2, kapot: 1.5, zoek: 1.0,           // binnen deze afstand telt het als het midden, gaan kratten kapot, en hoort een vijand onder hem erbij
  vrij: .15, klaar: .40                         // vanaf dan mag hij weer weg, en dan staat hij rechtop
};
// de baan van het heft (links, omhoog, naar voren vanaf zijn voeten) en waar de kling heen wijst: van boven zijn hoofd naar de grond voor hem
const BAAN = { u: [0, .30, .55, .78, 1], h: [[-.06, 1.68, .04], [-.05, 1.72, .26], [-.04, 1.38, .54], [-.02, .80, .64], [0, .34, .50]], d: [[0, .62, -.78], [0, .82, -.58], [0, .95, .30], [0, .45, .89], [0, -.40, .92]] };
// uithalen: het zwaard gaat voor hem langs omhoog, dan pas achter zijn hoofd
const OP_ = { u: [0, .40, .72, 1], h: [[-.16, 1.12, .38], [-.12, 1.44, .40], [-.08, 1.66, .24], [-.06, 1.68, .04]], d: [[0, .80, .60], [0, 1, .10], [0, .85, -.52], [0, .62, -.78]] };
const VUIST = { u: [0, .30, .55, .78, 1], h: [[-.06, 1.66, .02], [-.06, 1.70, .22], [-.06, 1.42, .44], [-.06, .92, .50], [-.06, .30, .40]], d: [[0, 1, 0], [0, 1, .1], [0, .3, 1], [0, -.7, .7], [0, -1, .2]] };
const punt = (B, u) => { let i = 0; while (i < B.u.length - 2 && u > B.u[i + 1]) i++; const k = klem((u - B.u[i]) / (B.u[i + 1] - B.u[i]), 0, 1), m = L => L[i].map((x, j) => x + (L[i + 1][j] - x) * k), d = m(B.d), l = Math.hypot(...d); return { h: m(B.h), d: d.map(x => x / l) }; };

export const KlapRegels = {
  klapLos() { return !!this.klap && this.klap.fase !== 'raak'; },
  klapKan() { return !this.klap && !this.opGrond && !this.dubbel && (!this.haak || this.haak.st === 'mis') && !this.aanval && !this.grond; },
  klapBegin(p, v) {
    const vuist = this.wapen === 'vuisten', g = this.straalNeer(p.x, p.y, p.z, 90), w = this.steek = { aanval: true, twee: true, vuist, fase: 'vlucht', t: 0, w: 0, uitT: 0, n: null, d: null, hand: null, rel: null, diep: 0, gat: 9 };
    this.slag = null; this.slaanBuf = 0; this.slaanLater = false; this.zweeft = this.naDubbel = false; this.boog = this.duik = this.vl = null; this.saltoT = this.superT = 0; if (this.laag && this.hoofdVrij?.()) this.zetLaag(false);
    this.klap = { fase: 'op', t: 0, u: 0, vuist, f: { ...this.kijk }, zw: w, hoog: g === null ? 99 : Math.max(0, g - CFG.zweefhoogte), v0: { x: v.x, z: v.z }, doel: null }; this.ev.push({ t: 'klap', deel: 'op', vuist });
  },
  klapWeg() { const s = this.klap; if (!s) return; s.zw.fase = 'weg'; s.zw.uitT = 0; this.klap = null; if (s.doel) this.naLos = { b: s.doel.rb, t: .1 }; },
  // hoe ver zijn voeten nog van de grond zijn. Een krat of een kist telt ook als grond, een vijand niet: daar slaat hij doorheen
  klapHoogte(p) { let m = null; for (const [x, z] of [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) { const r = this.world.castRay(new this.R.Ray({ x: p.x + x, y: p.y - .3, z: p.z + z }, { x: 0, y: -1, z: 0 }), 90, true, undefined, undefined, undefined, this.lijf, c => { const o = c.parent()?.isDynamic() && this.wereld.van?.(c.parent()); return !(o && o.leven); }); if (r && (m === null || r.timeOfImpact < m)) m = r.timeOfImpact; } return m === null ? 90 : m + .3 - CFG.zweefhoogte; },
  // wie staat er onder of vlak voor hem?
  klapDoel(p, f, hf) { let n = null; for (const o of this.wereld.los || []) { if (!leeft(o)) continue; const a = o.rb.translation(), x = a.x - p.x, z = a.z - p.z, d = Math.hypot(x, z), voor = d > .05 ? (x * f.x + z * f.z) / d : 1; if (a.y > p.y || p.y - a.y > hf + 3 || d > (voor > .6 ? 1.9 : KLAP.zoek)) continue; if (!n || d < n.d) n = { o, d }; } return n?.o || null; },
  stapKlap(dt, i, p, v, inp) {
    const K = KLAP, s = this.klap, w = s.zw; s.t += dt; w.t += dt; if (this.dashT > 0 || this.rolT > 0 || this.klim || this.omverT > 0 || this.haak && this.haak.st !== 'mis' || s.t > 6) { this.klapWeg(); return v; }
    if (s.fase === 'raak') { // hij zit diep, met het zwaard nog in de grond, en komt overeind
      const uit = s.t > K.vrij && (inp || !this.opGrond && s.t > .3) || s.t > K.klaar; s.op = glad(K.vrij, K.klaar, s.t); if (s.t < K.vrij + .03) this.klapPlek(p, s, w, 1); else w.fase = 'weg'; if (uit) { w.fase = 'weg'; this.klap = null; if (s.doel) this.naLos = { b: s.doel.rb, t: .05 }; } this.kijk = { ...s.f }; this.kijkSlot = Math.max(this.kijkSlot, .05); return s.t < K.vrij ? { x: this.grond?.v?.x || 0, y: v.y, z: this.grond?.v?.z || 0 } : v; }
    const hf = this.klapHoogte(p); this.klimWacht = .15; w.w = Math.min(1, w.w + dt / .08); let vx = 0, vz = 0; const o = s.doel && leeft(s.doel) ? s.doel : s.raakte ? s.doel : this.klapDoel(p, s.f, hf);
    if (o && o !== s.doel) { s.doel = o; this.geenBots(o.rb, true); } if (o) { const a = o.rb.translation(), x = a.x - p.x, z = a.z - p.z, d = Math.hypot(x, z), wil = s.vuist ? .62 : .95; if (d > .25) s.f = { x: x / d, z: z / d }; const ex = a.x - s.f.x * wil - p.x, ez = a.z - s.f.z * wil - p.z, e = Math.hypot(ex, ez), q = Math.min(e * 14, 7); if (e > 1e-3) { vx = ex / e * q; vz = ez / e * q; } }
    if (i.x || i.z) { vx += i.x * K.stuur; vz += i.z * K.stuur; } this.kijk = { ...s.f }; this.front = { ...s.f }; this.kijkSlot = Math.max(this.kijkSlot, .12);
    if (s.fase === 'op') { const r = Math.exp(-14 * s.t); this.klapPlek(p, s, w, 0); if (s.t >= K.op) { s.fase = 'neer'; s.t0 = s.t; this.ev.push({ t: 'klap', deel: 'neer', vuist: s.vuist }); } return { x: s.v0.x * r, y: v.y > 0 ? v.y * Math.exp(-22 * dt) : .4 * (1 - s.t / K.op), z: s.v0.z * r }; }
    // naar beneden: zo hard als kan, maar de zwaai is altijd net klaar voor zijn voeten er zijn
    const rest = Math.max(0, hf - K.over), T = rest / K.snel; if (T <= K.zwaai || s.u > 0) s.u = Math.min(1, s.u + dt / K.zwaai); const vy = s.u > 0 ? -klem(rest / Math.max(dt, (1 - s.u) * K.zwaai), 2, K.snel) : -Math.min(K.snel, 6 + (s.t - s.t0) * 700), m = this.klapPlek(p, s, w, s.u);
    if (o && !s.raakte && s.u > .2) { const a = o.rb.translation(), y = V.add(w.hand, w.d, KLING * .7).y; if (y < a.y + o.hy + .1) this.klapRaak(p, s, { x: a.x, y: (this.straalNeer(a.x, a.y, a.z, 4) ?? o.hy) * -1 + a.y, z: a.z }, o); }
    if (s.u >= 1) { if (!s.raakte) this.klapRaak(p, s, m, null); s.fase = 'raak'; s.t = 0; w.fase = 'in'; w.w = 1; this.sprongT = 9; this.gesprongen = false; this.val = 0; return { x: 0, y: -3, z: 0 }; }
    return { x: vx, y: vy, z: vz };
  },
  // waar het heft en de punt zijn. Aan het eind staat de punt precies op de grond, ook op een helling en vlak voor een muur
  klapPlek(p, s, w, u) {
    w.op = glad(.2, .75, u); if (!s.vuist) { const k = glad(.7, 1, u); w.pols = [80, -10 + 6 * k, 5 - 20 * k]; } const f = s.f, om = s.fase === 'op' ? klem(s.t / KLAP.op, 0, 1) : 1, B = om < 1 ? punt(OP_, om) : punt(s.vuist ? VUIST : BAAN, u), O = { x: p.x, y: p.y - CFG.zweefhoogte, z: p.z }, w3 = a => ({ x: f.z * a[0] + f.x * a[2], y: a[1], z: -f.x * a[0] + f.z * a[2] }), ver = s.vuist ? KLAP.vuistVoor : KLAP.voor; let h = B.h.slice(), d = B.d.slice(); if (s.voor === undefined || u < 1) { const m = this.hor(p.x, O.y + .5, p.z, f, ver + .15); s.voor = m ? klem(m.d - .08, .35, ver) : ver; } const k = s.voor / ver; h[2] *= h[2] > 0 ? 1 - (1 - k) * glad(.3, .9, u) : 1;
    const tx = O.x + f.x * s.voor, tz = O.z + f.z * s.voor, g = this.straalNeer(tx, O.y + .9, tz, 3), gy = klem(g === null ? O.y : O.y + .9 - g, O.y - .7, O.y + .6), tip = { x: tx, y: gy, z: tz }; s.hel = klem((gy - O.y) / .6, 0, 1); /* bergop is de grond voor hem hoger: dan zakt en buigt hij minder */
    if (s.vuist) { if (u > .8) h[1] += (gy + .10 - O.y - h[1]) * glad(.8, 1, u); w.hand = V.add(O, w3(h)); w.d = w3(d); w.rel = V.sub(w.hand, p); return tip; }
    if (u > .6) { const hz = klem(s.voor - h[2], .15, KLING * .97), dy = -Math.sqrt(1 - (hz / KLING) ** 2), n = glad(.6, 1, u), y = gy - .03 - O.y - KLING * dy; h[1] += (y - h[1]) * n; d = d.map((x, j) => x + ([0, dy, hz / KLING][j] - x) * n); const l = Math.hypot(...d); d = d.map(x => x / l); }
    w.hand = V.add(O, w3(h)); w.d = w3(d); w.rel = V.sub(w.hand, p); return tip;
  },
  // de klap zelf. Wat achter een muur staat, blijft buiten schot
  klapRaak(p, s, m, recht) {
    const K = KLAP, R = s.vuist ? K.vuisten : s.hoog > K.ver ? K.straalVer : K.straal, W = this.wereld, van = { x: m.x, y: m.y + .5, z: m.z }, vrij = a => { const e = V.sub(a, van), l = V.len(e); return l < .3 || !this.world.castRay(new this.R.Ray(van, V.mul(e, 1 / l)), l, true, undefined, undefined, undefined, this.lijf, c => !c.parent()?.isDynamic()); }; s.raakte = true; let n = 0;
    for (const o of [...(W.los || [])]) {
      if (o.stuk > 0) continue; const L = this.slagLang(o.rb), /* de krokodil is lang: daar telt het stuk van zijn lijf dat het dichtst bij de klap is */ a = L ? V.add(o.rb.translation(), V.rot(o.rb.rotation(), o.robot.S.raakpunt(o, m))) : o.rb.translation(), hy = L ? .5 : o.hy, x = a.x - m.x, z = a.z - m.z, l = Math.hypot(x, z), d = o === recht ? 0 : Math.max(0, l - (L ? .2 : o.half)); if (d > R || a.y - hy > m.y + 2 || a.y + hy < m.y - 1.2 || o !== recht && !vrij(a)) continue; const k = 1 - d / R, r = l > .15 && o !== recht ? { x: x / l, y: 0, z: z / l } : { ...s.f, y: 0 };
      if (o.leven) { if (leeft(o)) { W.tref(o, s.vuist && d >= K.midden ? 'rand' : d < K.midden ? 'midden' : 'rand', r, .7 + .8 * k); n++; } continue; }
      if (d < K.kapot && /^(Krat|Kratje|Tonnetje)$/.test(o.k) && breekt(o) < Infinity) { W.breek(o, { x: r.x, y: .5, z: r.z }, 17, o.rb.linvel()); continue; }
      if (o.m > CFG.tilMax || o.wip) continue; const licht = Math.min(1.25, Math.sqrt(14 / (o.m + 6))), sn = (3 + 8.5 * k) * licht; o.rb.setLinvel({ x: r.x * sn, y: (3 + 6.5 * k) * Math.min(1.1, .35 + licht * .75), z: r.z * sn }, true); const q = Math.min(9, sn / Math.max(.25, o.half) * .4); o.rb.setAngvel({ x: r.z * q, y: 0, z: -r.x * q }, true);
    }
    const q = this.world.castRayAndGetNormal(new this.R.Ray({ x: m.x, y: m.y + .4, z: m.z }, { x: 0, y: -1, z: 0 }), 1.2, true, undefined, undefined, undefined, this.lijf, c => !c.parent()?.isDynamic()); this.ev.push({ t: 'klap', deel: 'raak', pos: { ...m }, n: q && q.normal.y > .3 ? { ...q.normal } : { x: 0, y: 1, z: 0 }, straal: R, hoog: s.hoog, vuist: s.vuist, recht: !!recht, aantal: n });
  }
};
