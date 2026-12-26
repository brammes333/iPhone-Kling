// Doet hij een minuut niets, dan gaat hij zitten. Hier staan alleen de regels: wanneer het begint en wanneer hij weer opstaat.
// Hoe hij zit, gaat zitten en opstaat staat in zithouding.js.
export const ZIT = { na: 60, in: 1.8, op: .62, knop: .25, rustig: 1, los: .16, losKnop: .12, helling: 10, lang: 1.5, breed: 1, oneffen: .035, kijk: .5, duw: .7 }; // na = zoveel seconden zonder beweging of knop. in, op, knop, rustig = hoe lang gaan zitten, opstaan met de stick, met een knop en zonder haast duurt. los en losKnop = zo ver zit hij nog als hij weer mag bewegen. lang en breed = hoeveel vlakke grond hij nodig heeft (m)
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), DRUK = ['spring1', 'dash1', 'rol1', 'haak1', 'slaan1', 'blok1'];

export const ZitRegels = {
  // elke stap, voor al het andere. Zolang hij zit of opstaat krijgt de rest van de regels geen invoer: die komt zodra zijn voeten hem dragen
  zitInvoer(i, dt) {
    const na = this.zitNa_; if (na) { this.zitNa_ = null; if (na.haak0 && !i.haak && this.haak) i = { ...i, haak0: true, doel: i.doel || na.doel }; } /* liet hij de haakknop al los terwijl hij opstond, dan laat de haak nu los */
    const mag = Math.hypot(i.x || 0, i.z || 0), stick = mag > .05, druk = DRUK.find(k => i[k]), iets = stick || !!druk || i.spring || i.haak || i.blok || i.sprint1 || i.wapen1 || i.mik !== undefined || i.wek; let q = this.zit;
    if (!q) {
      if (iets || !this.zitRust()) { this.zitT = 0; this.zitKijk = 0; return i; } if (!i.wacht) this.zitT = (this.zitT || 0) + dt; /* staan de instellingen open, dan staat de tijd stil */ if (i.wacht && !i.zit1 || this.zitT < (this.zitNa ?? ZIT.na) && !i.zit1 || this.omstap) return i; /* rondkijken telt niet mee, maar hij stapt eerst even uit */
      if (!i.zit1 && (this.zitKijk = (this.zitKijk || 0) - dt) > 0) return i; this.zitKijk = ZIT.kijk; if (!this.zitPlek()) return i;
      q = this.zit = { u: 0, v: 0, t: 0, op: null, stick: false }; this.zitDruk = null; this.zitN = (this.zitN || 0) + 1; this.ev.push({ t: 'zit', deel: 'neer' });
    }
    q.t += dt; const v = this.snel(), g = this.grond; if (!g || !this.opGrond || g.lijf || this.wankelT > 0 || this.omverT > 0 || Math.hypot(v.x - g.v.x, v.z - g.v.z) > ZIT.duw) { this.zitUit('stoot'); return i; } // geraakt, of de grond is weg
    if (druk && !this.zitDruk) this.zitDruk = Object.fromEntries([...DRUK, 'doel', 'mikt'].filter(k => i[k]).map(k => [k, i[k]])); q.stick = stick; if (i.sprint1 && stick) q.sprint = true;
    if (iets && !q.op) { q.op = { t: 0 }; this.ev.push({ t: 'zit', deel: 'op', u: q.u }); } if (q.op) q.op.t += dt; if (q.op && this.zitDruk) q.op.knop = true;
    const doel = q.op ? -(q.u > .55 ? 1.5 : .8) / (q.op.knop ? ZIT.knop : q.stick ? ZIT.op : ZIT.rustig) : 1 / ZIT.in, /* zijn voeten gaan snel onder hem, overeind komen kost meer tijd */ u0 = q.u; q.v += (doel - q.v) * (1 - Math.exp(-(q.op ? q.op.knop ? 60 : 26 : 9) * dt)); q.u = klem(q.u + q.v * dt, 0, 1); if (q.u >= 1 && q.v > 0) q.v = 0; if (u0 < .5 && q.u >= .5) this.ev.push({ t: 'zit', deel: 'plof' });
    if (q.op && q.u <= (q.op.knop ? ZIT.losKnop : q.stick ? ZIT.los : 0)) { const d = this.zitDruk, s = q.sprint && q.stick; this.zitUit('op'); if (d?.haak1 && !i.haak) this.zitNa_ = { haak0: true, doel: d.doel }; return { ...i, ...(d || {}), ...(s ? { sprint1: true } : {}) }; }
    this.kijkSlot = Math.max(this.kijkSlot, 0); this.blikT = 0; return { x: 0, z: 0, wapen1: i.wapen1, doel: i.doel };
  },
  zitUit(deel) { if (!this.zit) return; this.ev.push({ t: 'zit', deel, u: this.zit.u }); this.zit = null; this.zitDruk = null; this.zitT = this.zitKijk = 0; },
  // staat hij rustig, met lege handen, op grond die niet beweegt?
  zitRust() {
    const v = this.snel(), g = this.grond, h = this.haak; return this.opGrond && !!g && !g.lijf && !h && !this.blok && !this.flauw && !this.wereld.vijanden?.onrust(this) && !this.laag && !this.hurk && !this.slag && !this.klap && !this.aanval && !this.steek && !this.sliding && !this.klim && !this.mantel && !this.duik && !this.vang && !this.vastP && !this.nadraai && !this.balk && !this.trapS?.op && this.rolT <= 0 && this.dashT <= 0 && this.wankelT <= 0 && this.omverT <= 0 && this.struikelT <= 0 && this.landRem <= 0 && Math.hypot(v.x, v.z) < .15 && Math.abs(v.y) < .4;
  },
  // is hier genoeg vlakke grond, en staat er niets in de weg? De plek ligt van zijn handen achter hem tot zijn voeten voor hem
  zitPlek() {
    const p = this.pos(), g = this.grond, n = (g.helling || g.n), k = this.kijk, l = { x: k.z, z: -k.x }, y0 = p.y - g.afst, L = ZIT.lang / 2, B = ZIT.breed / 2; if (n.y < Math.cos(ZIT.helling * Math.PI / 180)) return false;
    const vlak = (a, b) => y0 - (n.x * (k.x * a + l.x * b) + n.z * (k.z * a + l.z * b)) / n.y; for (const a of [-L, -L * .5, 0, L * .5, L]) for (const b of [-B, -B * .5, 0, B * .5, B]) { const x = p.x + k.x * a + l.x * b, z = p.z + k.z * a + l.z * b, y = vlak(a, b), t = this.straalNeer(x, y + .5, z, 1); if (t === null || Math.abs(t - .5) > ZIT.oneffen) return false; }
    const yaw = Math.atan2(k.x, k.z), h = .5, kan = Math.atan2(vlak(-1, 0) - vlak(1, 0), 2), rol = Math.atan2(vlak(0, 1) - vlak(0, -1), 2), c = (a) => [Math.sin(a / 2), Math.cos(a / 2)], [sy, cy] = c(yaw), [sx, cx] = c(kan), [sz, cz] = c(rol), r = { x: cy * sx * cz + sy * cx * sz, y: sy * cx * cz - cy * sx * sz, z: cy * cx * sz - sy * sx * cz, w: cy * cx * cz + sy * sx * sz };
    return !this.world.intersectionWithShape({ x: p.x, y: y0 + h / 2 + .07, z: p.z }, r, new this.R.Cuboid(B, h / 2, L), undefined, undefined, undefined, this.lijf);
  }
};
