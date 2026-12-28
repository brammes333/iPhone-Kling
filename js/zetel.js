// Zitten voor de grote personages (alles met persoon.js, en Don Smolder): zijn heupen gaan naar de zitting en zijn voeten blijven op de vloer staan, de knieen zoeken het zelf uit.
// zit(q, { x, y, z, yaw, vloer, ver, wijd }): x, y, z = het midden van de zitting (y = de bovenkant), vloer = de hoogte onder zijn voeten, ver = hoe ver zijn voeten voor hem staan, wijd = hoe ver uit elkaar. sta(q, p, yaw) zet hem weer op zijn benen.
import * as T from 'three';
const BIL = { don: .25, hamerhaai: .20, slang: .13 }; // van zijn heupgewricht tot waar hij op zit
export function zit(q, o) {
  const heup = q.rig.b.DijL.p0.y, bil = o.bil ?? BIL[q.wie || 'don'] ?? .18, S = Math.sin(o.yaw), C = Math.cos(o.yaw), ver = o.ver ?? .55, wijd = o.wijd ?? .36, vloer = o.vloer ?? 0; q.zetel = o;
  q.thuis = s => { const v = ver + (o.scheef || 0) * s, x = s * wijd; return new T.Vector3(o.x + x * C + v * S, vloer, o.z - x * S + v * C); };
  q.p.set(o.x, o.y + bil - heup, o.z); q.yaw = o.yaw; q.v = 0; for (const f of q.voet) { f.p.copy(q.thuis(f.s)); f.yaw = o.yaw + f.s * (o.uit ?? .28); f.u = 1; f.zw = false; } for (const v of q.veer || []) v.oud = null;
  /* Dons jas valt over de zitting en hangt niet door de rugleuning */ if (q.jas) { const b = (o.breed ?? 1.8) / 2, d0 = o.rug ?? .55, d1 = o.voor ?? .45; q.jas.eerst = true; q.jas.steun = (P, i) => { const dx = P[i] - o.x, dz = P[i + 2] - o.z, l = dx * C - dz * S, v = dx * S + dz * C; if (Math.abs(l) < b && v < d1 && v > -d0 - .3 && P[i + 1] < o.y + .03) { if (v > d1 - .10 && P[i + 1] < o.y - .12) { P[i] += (d1 - v) * S; P[i + 2] += (d1 - v) * C; } else P[i + 1] = o.y + .03; } if (v < -d0 && P[i + 1] < o.y + (o.leun ?? 1.1)) { P[i] += (-d0 - v) * S; P[i + 2] += (-d0 - v) * C; } if (P[i + 1] < vloer + .03) P[i + 1] = vloer + .03; }; }
  return q;
}
export function sta(q, p, yaw = q.yaw) { delete q.thuis; q.zetel = null; if (q.jas) { q.jas.steun = null; q.jas.eerst = true; } q.p.copy(p); q.yaw = yaw; for (const f of q.voet) { f.p.copy(q.thuis(f.s)); f.yaw = yaw; f.u = 1; f.zw = false; } return q; }
