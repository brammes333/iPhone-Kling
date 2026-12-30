// Scraps zijn kop past in elkaar: zijn mondrand en gehemelte gingen bij lachen, grommen, "oe" en gretig kijken dwars door zijn oogbol heen (tot 3,7 van de 5 cm), en dan zag je zijn oog in zijn open bek zitten. Het model komt uit Blender (game/gier.json); hier worden een paar punten ervan een keer verzet, zodra hij gemaakt wordt.
// Zijn gehemelte ligt nu plat onder zijn ogen door, en zijn mond buigt er onderlangs omheen: de mondhoek krult achter zijn oog omhoog, het stuk eronder schuift naar buiten en blijft laag, en zijn lip trekt pas voor zijn oog omhoog als hij gromt.
// VORM = hoe de rand van zijn mond meetrekt per vorm, in kolommen van zijn mondhoek (z = .23) naar voren (.28, .33, .38, .42): [naar buiten, omhoog, naar voren]. Zijn ondersnavel krijgt hetzelfde (behalve grommen), anders sluit zijn bek niet meer
import { glad } from './persoon.js';
const VORM = {
  lach: [[.007, .029, -.005], [.013, .004, .001], [.004, .005, 0], [.001, .003, 0], [0, .001, 0]],
  breed: [[.016, .004, -.012], [.013, .000, -.004], [.006, .001, -.003], [.002, .001, -.001], [0, 0, 0]],
  tuit: [[-.010, -.010, .018], [-.007, -.007, .013], [-.007, 0, .008], [-.003, 0, .003], [-.001, 0, .001]],
  snauw: [[.002, .001, 0], [.010, .003, .001], [.005, .013, .002], [.004, .019, .003], [.003, .011, .002]]
};
const OOG_ = [.077, 1.646, .288] /* het midden van zijn oog */, KOL = [[.225, .240], [.275, .291], [.325, .340], [.368, .384], [.412, .430]], MIDDEN = [[1.620, .216, 1.5980], [1.608, .280, 1.5815], [1.597, .327, 1.5790], [1.582, .372, 1.5745]] /* het midden van zijn gehemelte: hoogte, diepte, en de nieuwe hoogte */, BINNEN = [[.0966, 1.603, 1.5960], [.0907, 1.591, 1.5815], [.0781, 1.580, 1.5760], [.0638, 1.565, 1.565]] /* en vlak achter zijn mondrand: opzij, hoogte, nieuwe hoogte */;
const RAND = [1.598, 1.586, 1.575, 1.560, 1.540] /* zo hoog is zijn mondrand per kolom */, WANG = [[1.610, .245], [1.606, .290], [1.600, .335], [1.588, .380]], KIN = [[1.556, .254], [1.550, .300], [1.546, .345], [1.538, .386]];
export function pasMond(mesh) {
  const g = mesh.geometry, M = g.morphAttributes.position, D = mesh.morphTargetDictionary; if (!M || !D || g.userData.mond) return; g.userData.mond = true; const P = g.attributes.position, J = g.attributes.skinIndex, bot = mesh.skeleton.bones.findIndex(b => b.name === 'Kop'), y_ = (n, i) => M[D[n]].getY(i), bij = (L, y, z) => L.findIndex(q => Math.abs(q[0] - y) < .0015 && Math.abs(q[1] - z) < .0015);
  const zet = (n, i, x, y, z) => M[D[n]].setXYZ(i, x, y, z);
  for (let i = 0; i < P.count; i++) {
    if (J.getX(i) !== bot || Math.max(y_('lachL', i), y_('lachR', i)) < 1e-4 && Math.max(y_('snauwL', i), y_('snauwR', i)) < 1e-4) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.abs(x), s = Math.sign(x), n = x < 0 ? 'R' : 'L'; if (Math.abs(y_('tong', i)) + Math.abs(y_('lik', i)) > 1e-5) continue;
    /* het midden van zijn gehemelte: plat, en het blijft liggen */ if (a < 1e-4) { const c = bij(MIDDEN, y, z); if (c < 0 || y_('kaak', i) < -.03) continue; P.setY(i, MIDDEN[c][2]); for (const k of ['lachL', 'lachR', 'breed']) zet(k, i, 0, 0, 0); zet('tuit', i, 0, 0, VORM.tuit[c][2]); for (const k of ['snauwL', 'snauwR']) zet(k, i, 0, .3 * VORM.snauw[c][1], 0); continue; }
    /* de wal onder zijn oog: lacht hij, dan duwt zijn wang die onder zijn ooglid, anders steken er splinters door zijn wang */ if (Math.abs(y_('knijpL', i) + y_('knijpR', i) - .010) < 3e-4 && Math.abs(y_('lachL', i) + y_('lachR', i) - .005) < 3e-4) { const u = [x - s * OOG_[0], y - OOG_[1], z - OOG_[2]], l = Math.hypot(...u), r = -.016 * glad(.050, .060, l) / l; zet('lach' + n, i, u[0] * r, u[1] * r + .003, u[2] * r); continue; }
    const wang = bij(WANG, y, z), kin = bij(KIN, y, z); let c = wang >= 0 ? wang : kin >= 0 ? kin : KOL.findIndex(q => z > q[0] && z < q[1]); if (c < 0) continue; const onder = c > 0 && y_('kaak', i) < -.03;
    if (wang < 0 && kin < 0 && (y > RAND[c] + .0085 || y < RAND[c] - .021)) continue;
    const b = BINNEN[c], in_ = b && Math.abs(b[0] - a) < .0015 && Math.abs(b[1] - y) < .0015; if (in_) P.setY(i, b[2]);
    const f = wang >= 0 || kin >= 0 ? .6 : 1; for (const k in VORM) { if (k === 'snauw' && (onder || kin >= 0)) continue; const v = VORM[k][c], e = k === 'lach' && wang >= 0 ? [.006, .006, 0] : k === 'lach' && in_ && !c ? [0, -.022, 0] /* achterin zijn mond blijft het gehemelte laag */ : [0, 0, 0]; zet(k === 'lach' || k === 'snauw' ? k + n : k, i, s * (v[0] * f + e[0]), v[1] * f + e[1], v[2] * f + e[2]); }
    /* holle wangen: niet ook nog omhoog */ if (wang < 0 && kin < 0) M[D.hol].setY(i, 0);
  }
  P.needsUpdate = true; for (const A of M) A.needsUpdate = true;
}
