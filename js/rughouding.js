// Zijn houding bij de sprong op de rug van een versuft beest: handen hoog, zwaard omlaag, dan diep door zijn knieen erachteraan.
// Waar hij en het zwaard zijn staat in rugsteek.js. Zijn rechterarm volgt in steekhouding.js, zijn linkerhand komt erbij in klaphouding.js.
import * as T from 'three';
import { CFG } from './fysica.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = 180 / Math.PI;
// de laatste klap op de krokodil: hoe diep hij hurkt (deel van de clip LandDiep) bij het landen op zijn nek, met het zwaard in de snuit, en als hij weer staat. En hoe ver zijn rug dan buigt, en hoe hol hij is met zijn armen omhoog
const DOOD = { land: .70, hurk: .33, recht: .95, buig: 2, hol: 15 };
export const RugHouding = {
  rugNu() { const s = this.held.aanval; return s?.rug ? s : null; },
  rugClip(tik, s) {
    const A = this.anim.a, m = this.held.rugPlek(s).m; this.kijkDoel = v3(m.x, m.y, m.z); if (s.deel === 'heen') { const n = glad(.82, 1, s.u); A.SprKat.f = .45; A.LandDiep.f = .20; if (s.dood) { A.LandDiep.f = this.doodF = s.u < .6 ? this.doodF ?? DOOD.recht : DOOD.land; /* pas halverwege: anders zakt hij bij het afzetten ineens in elkaar */ tik('SprKat', 1 - n); tik('LandDiep', n); return s.u < .5 ? 13 : 24; } tik('SprKat', 1 - n); tik('LandDiep', n); return 26; }
    if (s.dood) { const d = DOOD.recht + (DOOD.hurk - DOOD.recht) * (s.neer || 0); /* hij zakt met het zwaard mee omlaag */ A.LandDiep.f = this.doodF = s.neer ? d + (DOOD.recht - d) * (s.op || 0) : DOOD.recht; tik('LandDiep'); return s.deel === 'neer' ? 40 : 24; }
    A.LandDiep.f = .20 + .12 * (s.neer || 0) + .58 * (s.op || 0); tik('LandDiep'); return 45;
  },
  rugStand(Qd, yaw, s) { const e = this.euA ??= new T.Euler(0, 0, 0, 'YXZ'); const [r, b] = s.deel !== 'heen' && s.kantel || [0, 0]; e.set((s.deel === 'heen' ? 16 * glad(0, .2, s.u) * (1 - glad(.75, 1, s.u)) : 0) / G + b, yaw, r); Qd.setFromEuler(e); return r || b ? 90 : 28; },
  // zijn voeten staan stevig op de rug: links voor, rechts achter hem op de bal van zijn voet
  rugVoeten(dt, P) {
    const s = this.rugNu(), vt = this.voeten; if (s?.voet) P = s.voet; if (!s || s.deel === 'heen' || s.deel === 'klim') { if (this.rugV) { this.rugV = null; this.voetenVrij(); } return false; }
    const W = this.rugV ??= { t: 0, Left: vt.f.Left.rust.clone(), Right: vt.f.Right.rust.clone() }; W.t += dt; const g = glad(0, .07, W.t), yaw = Math.atan2(s.f.x, s.f.z), op = s.op || 0, y = P.y - CFG.zweefhoogte + .006; for (const [n, x, z, d, p] of [['Left', .13, .13, .10, 0], ['Right', -.14, -.17, -.35, 34 * (1 - op)]]) { const f = vt.f[n], a = P.x + s.f.z * x + s.f.x * z, b = P.z - s.f.x * x + s.f.z * z, q = W[n]; this.zetVoet(f, q.x + (a - q.x) * g, y, q.z + (b - q.z) * g, yaw + d, p, g); } return true;
  },
  // hoe ver zijn rug buigt: eerst hol, dan voorover met het zwaard mee
  rugBuig(s) { if (s.dood) return s.deel === 'heen' || s.deel === 'klim' ? 0 : (-DOOD.hol * (s.hef || 0) + (DOOD.hol + DOOD.buig) * (s.neer || 0)) * (1 - (s.neer ? s.op || 0 : 0)); return s.deel === 'heen' ? -10 * glad(.4, .9, s.u) : -10 + (s.vuist ? 50 : 44) * (s.neer || 0) * (1 - .85 * (s.op || 0)) + 10 * (s.op || 0); }
};
