// Hoe hij loopt met glas in zijn rug (held.glasIn: zoveel ladingen zitten erin, regels in octopusglas.js). Bij elke lading zakt hij dieper door zijn knieën, zijn rug wordt krommer, zijn hoofd hangt verder en hij zwaait meer. Op de klap zelf knikken zijn benen even extra. De laatste lading legt hem op zijn handen en knieën (octopusknie.js), en die houding begint waar deze ophoudt.
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const STROMPEL = { N: 7, zak: .165, knik: .075, rug: 40, hoofd: 30, zwaai: 9 }; // bij alle ladingen: hoe diep zijn heupen zakken (en hoeveel extra op de klap), en in graden: zijn rug, zijn hoofd en het zwaaien
export const StrompelHouding = {
  strompelRomp(dt) {
    const h = this.held, q = this.sp_ ??= { w: 0, n: 0, t: 0, kn: 0, kant: 1, zak: 0 }, n = h.glasIn || 0; if (!n && q.w < .004) { q.w = q.n = q.t = q.kn = q.zak = 0; return; }
    if (n > q.n) { q.kn = 1; q.kant = -q.kant; } q.n = n; q.t += dt; q.kn *= Math.exp(-5.5 * dt); q.w += (klem(n / STROMPEL.N, 0, 1) - q.w) * (1 - Math.exp(-9 * dt)); /* verstijft hij, dan neemt octopusknie.js het in .22 tel over, op dezelfde diepte */ q.v = klem((q.v ?? 1) + (h.omverT > 0 ? -dt / .22 : dt / .22), 0, 1); const w = q.w * q.v, kn = q.kn * q.v, x = Math.sin(q.t * 5.1), z = Math.sin(q.t * 3.3 + .7), t = q.t;
    q.zak = STROMPEL.zak * w * (.94 + .06 * x) + STROMPEL.knik * kn; const r = STROMPEL.rug * w + 3 * x * w - 16 * kn /* de klap in zijn rug: eerst hol */, zij = STROMPEL.zwaai * (z * w + q.kant * kn), hd = STROMPEL.hoofd * w - 24 * kn;
    this.extra('Spine', r * .30, zij * .4); this.extra('Spine2', r * .25, zij * .3); this.extra('Spine3', r * .25, zij * .3); this.extra('Chest', r * .20); this.extra('Neck', hd * .30, zij * .3); this.extra('Neck2', hd * .30, zij * .3); this.extra('Head', hd * .40, zij * .5);
    for (const [k, kant] of [['Left', 1], ['Right', -1]]) { this.extra(k + 'Shoulder', 6 * w - 10 * kn, -kant * 5 * w); this.extra(k + 'UpperArm', -r * .5 + 6 * w * Math.sin(t * 5.1 - .9) + 14 * kn, 4 * w * z - kant * 16 * kn); this.extra(k + 'LowerArm', 5 * w * Math.sin(t * 5.1 - 1.5)); }
  }
};
