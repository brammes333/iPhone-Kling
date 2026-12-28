// Cam Leon zijn hoofd past in elkaar: zijn pet, wenkbrauwen, oogranden en tanden gingen door elkaar heen. Het model komt uit Blender (game/kameleon.json); hier worden een paar punten ervan een keer verzet, zodra hij gemaakt wordt.
// pet: de klep past tussen zijn ogen, de band sluit om zijn schedel, en boven elk oog staat de rand omhoog: zijn wenkbrauwen duwen hem op. tanden: met zijn mond dicht gaan ze achter zijn lip
import { glad } from './persoon.js';
const PET = { lift: .036, scheef: .70 /* rechts zat hij al hoger */, klep: [[.076, .083], [.101, .086], [.117, .089], [.132, .083], [.176, .090], [.206, .098]] };
const klepMax = z => { const L = PET.klep; if (z <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (z <= L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i]; return p + (q - p) * (z - a) / (b - a); } return 9; };
export function pasPet(mesh) {
  const g = mesh.geometry; if (g.userData.pet) return; g.userData.pet = true; const P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, nr = mesh.skeleton.bones.findIndex(b => b.name === 'Pet');
  /* de klep is een eigen stuk: dun, voor zijn hoofd, en lager dan de bol erboven */ for (let i = 0; i < P.count; i++) {
    let m = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, m)) m = k; if (J.getComponent(i, m) !== nr) continue; let x = P.getX(i), y = P.getY(i); const z = P.getZ(i), a = Math.abs(x), s = Math.sign(x) || 1;
    if (KLEP.some(q => Math.abs(q[0] - a) < .0022 && Math.abs(q[1] - z) < .0022)) { x = s * Math.min(a, klepMax(z)); /* achteraan zakte de klep in zijn schedel: daar sluit hij aan op de band */ y += .024 * (1 - glad(.095, .172, z)); } /* de bol en de band */ else { const k = glad(.080, .128, a) * glad(-.105, .02, z) * (1 - glad(.10, .20, z)) * (y < 1.745 ? 1 : .5); y += PET.lift * k * (s > 0 ? PET.scheef : 1) + .004 * k; }
    P.setXYZ(i, x, y, z);
  } P.needsUpdate = true;
}
const KLEP = [[.109, .076], [.1235, .101], [.133, .117], [.085, .132], [.046, .170], [.096, .176], [.1035, .206]];
// de tanden: losse puntjes van twaalf hoeken. Trekt hij zijn mond dicht of sip, dan gaan ze naar binnen
export function pasTanden(mesh) {
  const g = mesh.geometry, M = g.morphAttributes.position, D = mesh.morphTargetDictionary; if (!M || !D || g.userData.tand) return; g.userData.tand = true; const C = g.attributes.color, P = g.attributes.position;
  for (const [naam, d] of [['dicht', .016], ['sipL', .011], ['sipR', .011]]) { const A = M[D[naam]]; if (!A) continue; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (C.getZ(i) < .30 && !(Math.abs(x - .038) < .006 && Math.abs(y - 1.507) < .012 && C.getX(i) > .3) || y > 1.527 || y < 1.482 || !TAND.some(t => Math.abs(t[0] - x) < .008 && Math.abs(t[1] - z) < .010)) continue; if (naam === 'sipL' && x < -.004 || naam === 'sipR' && x > .004) continue; const l = Math.hypot(x, z - .06); A.setXYZ(i, A.getX(i) - d * x / l, A.getY(i) + (naam === 'dicht' ? 0 : .002), A.getZ(i) - d * (z - .06) / l); } A.needsUpdate = true; }
}
// zijn mondhoeken: lachte hij, dan gingen ze recht omhoog, dwars door de rand onder zijn oog en zijn oogbol heen. Nu schuiven ze langs zijn lip naar voren en krullen ze voor zijn oog omhoog. OOG_ = midden van zijn oog, RAND = tot hier mag zijn wang komen
const OOG_ = [.170, 1.598, .055], RAND = .114, LACH = { hoog: .050, op: .80, voor: .060, smal: .026 };
export function pasMondhoek(mesh) {
  const g = mesh.geometry, M = g.morphAttributes.position, D = mesh.morphTargetDictionary; if (!M || !D || g.userData.hoek) return; g.userData.hoek = true; const P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, kop = mesh.skeleton.bones.findIndex(b => b.name === 'Kop'), van = v => { let m = 0; for (let k = 1; k < 4; k++) if (W.getComponent(v, k) > W.getComponent(v, m)) m = k; return J.getComponent(v, m) === kop; };
  /* duw een punt terug tot buiten de rand van zijn oog, als hij daar in rust ook buiten zat */ const weg = (p, x0, y0, z0, s) => { const d0 = Math.hypot(x0 - s * OOG_[0], y0 - OOG_[1], z0 - OOG_[2]), r = Math.min(RAND, d0), dx = p[0] - s * OOG_[0], dy = p[1] - OOG_[1], dz = p[2] - OOG_[2], d = Math.hypot(dx, dy, dz) || 1; if (d >= r) return p; const k = r / d; return [s * OOG_[0] + dx * k, OOG_[1] + dy * k, OOG_[2] + dz * k]; };
  const B = M[D.breed]; for (const [naam, kant] of [['lachL', 1], ['lachR', -1], ['breed', 0], ['snauwL', 1], ['snauwR', -1], ['wang', 0], ['neus', 0], ['tuit', 0]]) {
    const A = M[D[naam]]; if (!A) continue; const lach = naam.startsWith('lach'); for (let i = 0; i < P.count; i++) {
      let x = A.getX(i), y = A.getY(i), z = A.getZ(i); if (Math.abs(x) + Math.abs(y) + Math.abs(z) < 1e-5 || !van(i)) continue; const x0 = P.getX(i), y0 = P.getY(i), z0 = P.getZ(i), s = kant || (x0 < 0 ? -1 : 1); if (Math.abs(x0) < .02) continue;
      if (lach) { const k = glad(0, 1, y / LACH.hoog) * (1 - glad(.10, .20, z0)); x = x * (1 - k) - s * LACH.smal * k; y *= 1 - (1 - LACH.op) * k; z = z * (1 - k) + LACH.voor * k; }
      /* lachen gaat bijna altijd samen met een brede mond: samen moeten ze eromheen */ const bx = lach && B ? .7 * B.getX(i) : 0, by = lach && B ? .7 * B.getY(i) : 0, bz = lach && B ? .7 * B.getZ(i) : 0, q = weg([x0 + x + bx, y0 + y + by, z0 + z + bz], x0, y0, z0, s); A.setXYZ(i, q[0] - x0 - bx, q[1] - y0 - by, q[2] - z0 - bz);
    } A.needsUpdate = true;
  }
}
// de rode ring om zijn oog: zijn wang kwam er aan de voorkant onder overheen, en dan brak de ring af bij zijn mondhoek. De ring ligt daar nu op zijn wang (til), en wang en mondhoek blijven bij elk gezicht onder de lijn die van de ring af schuin naar buiten loopt.
// AS = waar zijn oogkas heen wijst, PROF = de doorsnee van de ring (straal, hoe ver naar buiten), hoek in graden om de as: 180 = voor, 270 = onder
const RING = { til: .015, van: [165, 212], tot: [268, 318], onder: -.042, helling: 1.05 }, AS = [.9295, .0606, .3637], PROF = [[.080, -.036], [.087, -.022], [.095, -.010], [.1045, -.018], [.1075, -.036], [.104, -.066]];
export function pasRing(mesh, GEZ) {
  const g = mesh.geometry, M = g.morphAttributes.position, D = mesh.morphTargetDictionary; if (!M || !D || g.userData.ring) return; g.userData.ring = true; const P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, kop = mesh.skeleton.bones.findIndex(b => b.name === 'Kop'), van = v => { let m = 0; for (let k = 1; k < 4; k++) if (W.getComponent(v, k) > W.getComponent(v, m)) m = k; return J.getComponent(v, m) === kop; };
  const u = Math.hypot(AS[2], AS[0]), U = [AS[2] / u, 0, -AS[0] / u], V = [AS[1] * U[2], AS[2] * U[0] - AS[0] * U[2], -AS[1] * U[0]], Q = { a: 0, r: 0, h: 0 }, meet = (x, y, z) => { x -= OOG_[0]; y -= OOG_[1]; z -= OOG_[2]; const a = x * AS[0] + y * AS[1] + z * AS[2], p = x * U[0] + z * U[2], q = x * V[0] + y * V[1] + z * V[2]; Q.a = a; Q.r = Math.hypot(p, q); Q.h = (Math.atan2(q, p) * 180 / Math.PI + 360) % 360; return Q; }, bult = h => glad(...RING.van, h) * (1 - glad(...RING.tot, h));
  /* elk gezicht als lijstje van vormen, ook terwijl hij erbij praat */ const F = [[]]; for (const k in GEZ) { const L = Object.entries(GEZ[k]).filter(([n, w]) => n in D && typeof w === 'number').map(([n, w]) => [D[n], Math.min(w, 1.05)]); F.push(L); const b = L.find(q => q[0] === D.breed); F.push([...L.filter(q => q !== b), [D.breed, Math.min(1, (b?.[1] || 0) + .4)], ...(L.some(q => q[0] === D.kaak) ? [] : [[D.kaak, .4]])]); }
  for (let i = 0; i < P.count; i++) {
    if (!van(i)) continue; const x0 = P.getX(i), s = x0 < 0 ? -1 : 1; if (Math.abs(x0) < .03) continue; let q = meet(x0 * s, P.getY(i), P.getZ(i));
    if (PROF.some(p => Math.abs(p[0] - q.r) < .002 && Math.abs(p[1] - q.a) < .002)) { const t = RING.til * bult(q.h) * (q.a < -.05 ? .4 : 1); P.setXYZ(i, x0 + s * AS[0] * t, P.getY(i) + AS[1] * t, P.getZ(i) + AS[2] * t); continue; }
    if (Math.hypot(x0 * s - OOG_[0], P.getY(i) - OOG_[1], P.getZ(i) - OOG_[2]) < .100) continue;
    for (let ronde = 0; ronde < 30; ronde++) { let erg = 0; for (const L of F) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i), som = 1; for (const [m, w] of L) { x += w * M[m].getX(i); y += w * M[m].getY(i); z += w * M[m].getZ(i); som += w * w; } q = meet(x * s, y, z); if (q.r > .19) continue; const k = glad(178, 200, q.h) * (1 - glad(285, 310, q.h)); if (k <= 0) continue; const o = Math.max(0, q.r - .1075), v = (q.a - (RING.onder + RING.til * bult(q.h) + RING.helling * o + 5 * o * o)) * k; if (v < 2e-4) continue; erg = Math.max(erg, v);
      const c = -v / som, dx = s * AS[0] * c, dy = AS[1] * c, dz = AS[2] * c; P.setXYZ(i, P.getX(i) + dx, P.getY(i) + dy, P.getZ(i) + dz); for (const [m, w] of L) M[m].setXYZ(i, M[m].getX(i) + dx * w, M[m].getY(i) + dy * w, M[m].getZ(i) + dz * w); } if (erg < 3e-4) break; }
  } P.needsUpdate = true; for (const A of M) A.needsUpdate = true;
}
const TAND = [[-.018, .246], [-.038, .237], [-.061, .225], [-.077, .213], [-.086, .198], [-.106, .174], [-.114, .155], [-.127, .130], [.024, .244], [.038, .237], [.061, .225], [.077, .213], [.090, .193], [.103, .179], [.114, .155], [.127, .130]];
