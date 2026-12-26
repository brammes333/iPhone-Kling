// Hoe hij staat als de schokgolf hem verdoofd heeft (held.verdoofT, regels in heldleven.js): door zijn knieen gezakt, zijn bovenlijf zwaait langzaam heen en weer, zijn hoofd hangt en zijn armen zijn slap. Op het laatst schudt hij zijn hoofd.
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const DUIZEL = { zak: .085, rug: 17, hoofd: 26, zwaai: 7, schud: .42 }; // hoe diep zijn heupen zakken, en in graden: hoe krom zijn rug, hoe ver zijn hoofd hangt en hoe ver hij zwaait. schud = zoveel tellen voor het eind schudt hij zijn hoofd
export const VerdoofdHouding = {
  verdoofdRomp(dt) {
    const h = this.held, q = this.vd ??= { w: 0, t: 0, zak: 0 }, T = h.verdoofT > 0 ? h.verdoofT : 0; q.w += ((T > 0 ? 1 : 0) - q.w) * (1 - Math.exp(-(T > 0 ? 13 : 11) * dt)); if (q.w < .004) { q.w = q.zak = q.t = 0; return; } q.t += dt;
    const t = q.t, w = q.w * (h.omverT > 0 ? 0 : 1), wak = T > 0 && T < DUIZEL.schud ? Math.sin(klem(1 - T / DUIZEL.schud, 0, 1) * Math.PI) : 0, x = Math.sin(t * 3.4), z = Math.sin(t * 2.3 + .8), op = 1 - .55 * glad(DUIZEL.schud, 0, T) * (T > 0 ? 1 : 0); q.zak = DUIZEL.zak * w * (.85 + .15 * Math.sin(t * 4.6)) * op;
    const r = (DUIZEL.rug + 3 * x) * w * op, zij = DUIZEL.zwaai * z * w * (1 - wak); this.extra('Spine', r * .30, zij * .4); this.extra('Spine2', r * .25, zij * .3); this.extra('Spine3', r * .25, zij * .3); this.extra('Chest', r * .20); const hd = DUIZEL.hoofd * w * op, s = wak * Math.sin(t * 27) * 24; this.extra('Neck', hd * .30, zij * .3); this.extra('Neck2', hd * .30, zij * .3, s * .4); this.extra('Head', hd * .40, zij * .5, s * .6);
    for (const [k, kant] of [['Left', 1], ['Right', -1]]) { this.extra(k + 'Shoulder', 7 * w * op, -kant * 5 * w); this.extra(k + 'UpperArm', -r * .55 + 5 * w * Math.sin(t * 3.4 - .9), 3 * w * Math.sin(t * 2.3)); this.extra(k + 'LowerArm', 4 * w * Math.sin(t * 3.4 - 1.5)); }
  }
};
