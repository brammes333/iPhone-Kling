// Pinch zijn wenkbrauw glijdt over zijn huid. In Blender (blender/pinch.py) is hij een balk van zes ringen met elk een eigen bot (Brauw1 tot Brauw6); hier krijgt elke ring elk beeld zijn plek op zijn kop.
// Van voren zie je precies wat GEZ zegt (hoogte en scheef); hoe ver hij naar achteren ligt volgt uit de vorm van zijn kop en zijn ooglid. Vroeger was het een stijve balk aan een bot: ging hij omhoog, dan bleef hij voor zijn voorhoofd hangen en keek je eronderdoor.
import * as T from 'three';
const N = 6, OP = .85 /* hoe ver zijn midden boven de huid ligt, keer zijn dikte */, DIK = [.012, .020, .024, .024, .020, .012], KANTEL = .45 /* hoeveel hij meekantelt met de helling van zijn voorhoofd */, DRAAIPUNT = .945, REM = 2e-4, ZIJ = 1.32, SMAL = .94;
const HART = [0, .850, -.005], OOG = [0, .850, .062], LID = .107 /* de buitenkant van zijn oogleden */, A0 = -1.6, E0 = -.1, DA = .08, DE = .07, NA = 41, NE = 24;
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x));
// hoe ver zijn huid (of zijn ooglid) van het hart van zijn kop ligt, in elke richting naar voren en naar boven. Een keer gemeten. o = het vlak 'kop', tot = zoveel punten daarvan zijn zijn kale kop
function huid(o, tot) {
  const P = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : P.count, D = [], uit = new Float32Array(NA * NE), H = v3(...HART), raak = v3(), m = v3(...OOG).sub(H), straal = new T.Ray();
  for (let t = 0; t < n; t += 3) { const w = [0, 1, 2].map(e => ix ? ix.getX(t + e) : t + e); if (w.some(i => i >= tot)) continue; const q = w.map(i => v3().fromBufferAttribute(P, i).sub(H)); if (q.some(p => p.y > -.05)) D.push(q); }
  for (let e = 0; e < NE; e++) for (let q = 0; q < NA; q++) { const A = A0 + q * DA, E = E0 + e * DE, d = straal.direction.set(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)); let r = 0; for (const [x, y, z] of D) if (straal.intersectTriangle(x, y, z, false, raak)) r = Math.max(r, raak.length()); const md = m.dot(d), w = md * md - m.lengthSq() + LID * LID, bol = w > 0 ? md + Math.sqrt(w) : 0, k = .010, h = Math.max(0, k - Math.abs(r - bol)) / k; uit[e * NA + q] = Math.max(r, bol) + h * h * k * .25; }
  return uit;
}
export function brauwOp(o, rig, tot) {
  const R = huid(o, tot), lees = (a, e) => { const x = klem((a - A0) / DA, 0, NA - 1.001), y = klem((e - E0) / DE, 0, NE - 1.001), i = x | 0, j = y | 0, u = x - i, w = y - j, k = j * NA + i; return (R[k] * (1 - u) + R[k + 1] * u) * (1 - w) + (R[k + NA] * (1 - u) + R[k + NA + 1] * u) * w; };
  const op = (a, e, uit) => { const r = lees(a, e), c = Math.cos(e); return uit.set(HART[0] + Math.sin(a) * c * r, HART[1] + Math.sin(e) * r, HART[2] + Math.cos(a) * c * r); };
  const sa = v3(), se = v3(), nm = v3(), S = .09; /* het midden van de balk boven plek (a, e). nm = waar de huid daar heen wijst, gemeten over een ruim stuk: anders schokt hij over de vlakjes van zijn kop */
  const plek = (a, e, h, uit) => { op(a + S, e, sa).sub(op(a - S, e, nm)); op(a, e + S, se).sub(op(a, e - S, nm)); nm.crossVectors(sa, se).normalize(); return op(a, e, uit).addScaledVector(nm, h); };
  const B = [...Array(N)].map((_, i) => rig.b['Brauw' + (i + 1)]); if (B.some(b => !b)) { console.warn('pinch: wenkbrauw niet gevonden'); return () => {}; } for (const b of B) b.o.name = 'Brauw'; /* wie op naam zoekt welk punt bij zijn kop hoort (pinchval.js), vindt ze zo alle zes */
  const rust = B.map(b => b.p0.clone()), P = B.map(() => v3()), W = B.map(() => v3());
  /* de assen van een ring, precies zoals de balk in Blender gemaakt is: langs, omhoog, naar buiten */ const d = v3(), u = v3(), b_ = v3(), assen = (L, i, voor, M) => { d.copy(L[Math.min(i + 1, N - 1)]).sub(L[Math.max(i - 1, 0)]).normalize(); if (voor) u.crossVectors(voor, d); else u.set(0, 1, 0).addScaledVector(d, -d.y); u.normalize(); return M.makeBasis(d, u, b_.crossVectors(d, u)); };
  /* hoe ver opzij je op elke hoogte kunt komen voor hij achter de rand van zijn kop verdwijnt: daar draait de balk een beetje naar binnen, anders schiet zijn punt bij elk beeld een stuk naar achteren */ const BREED = [-1, 1].map(s => [...Array(28)].map((_, i) => plek(s * 1.4, i * .05, OP * DIK[0], v3()).clone())), smal = (x, y) => { const L = BREED[x < 0 ? 0 : 1]; let i = 1; while (i < L.length - 1 && L[i].y < y) i++; const a = L[i - 1], b = L[i], u = klem((y - a.y) / (b.y - a.y || 1), 0, 1), g = SMAL * Math.abs(a.x + (b.x - a.x) * u), k = .010, m = Math.abs(x), h = Math.max(0, k - Math.abs(m - g)) / k; return Math.sign(x) * (Math.min(m, g) - h * h * k * .25); };
  const m0 = rust.map((_, i) => assen(rust, i, null, new T.Matrix4()).transpose()), M = new T.Matrix4(), q = new T.Quaternion(), t = v3(), t1 = v3(), t2 = v3(), voor = v3();
  const HALF = Math.max(...rust.map(p => Math.abs(p.x)));
  // hoog = omhoog (m), scheef en boos in radialen, knik = in het midden geknikt (m): boven nul staan de punten hoger dan het midden (boos, een V), onder nul lager (verdriet). Roepen nadat zijn kop staat
  return (hoog, scheef, boos, knik = 0) => {
    const K = rig.b.Kop, c = Math.cos(scheef), s = Math.sin(scheef);
    for (let i = 0; i < N; i++) {
      const r = rust[i], h = OP * DIK[i], y0 = r.y - DRAAIPUNT, y = Math.min(DRAAIPUNT + r.x * s + y0 * c + hoog - .035 * Math.sin(boos) + knik * (2 * Math.abs(r.x) / HALF - 1), .996), x = smal(r.x * c - y0 * s, y); let a = klem(r.x * 7, -.9, .9), e = .7;
      /* zoek de plek op zijn huid waar je de balk van voren op (x, y) ziet. Elk beeld opnieuw vanaf dezelfde plek vooraan, en met een rem (REM): aan de zijkant van zijn kop is er nog zo'n plek op zijn achterhoofd, en daar sprong hij anders heen */
      for (let k = 0; k < 9; k++) { plek(a, e, h, t); const fx = x - t.x, fy = y - t.y; if (Math.abs(fx) + Math.abs(fy) < 5e-5) break; plek(a + .03, e, h, t1).sub(t).divideScalar(.03); plek(a, e + .03, h, t2).sub(t).divideScalar(.03); const A = t1.x * t1.x + t1.y * t1.y + REM, B_ = t1.x * t2.x + t1.y * t2.y, C = t2.x * t2.x + t2.y * t2.y + REM, u_ = t1.x * fx + t1.y * fy, w_ = t2.x * fx + t2.y * fy, D = A * C - B_ * B_; a = klem(a + klem((C * u_ - B_ * w_) / D, -.3, .3), -ZIJ, ZIJ); e = klem(e + klem((A * w_ - B_ * u_) / D, -.3, .3), 0, 1.35); }
      plek(a, e, h, P[i]); W[i].copy(nm);
    }
    for (let i = 0; i < N; i++) { const w = W[i], hv = Math.hypot(w.x, w.z) || 1, el = KANTEL * Math.atan2(w.y, hv) - boos; voor.set(w.x / hv * Math.cos(el), Math.sin(el), w.z / hv * Math.cos(el)); q.setFromRotationMatrix(assen(P, i, voor, M).multiply(m0[i])); rig.zet('Brauw' + (i + 1), q.premultiply(K.D), t.copy(P[i]).sub(K.p0).applyQuaternion(K.D).add(K.p)); }
  };
}
