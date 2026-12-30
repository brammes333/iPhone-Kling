// Kling test de ogen van Cam Leon, een voor een, alsof hij een dokter is. Cam praat er gewoon doorheen. winkelspel.js zet het aan met een plek voor Kling in een regel van het gesprek: 'testR' (zijn rechteroog, links in beeld), 'testL' (zijn linkeroog, en dan het bewijs dat het werkt) of 'testkort' (allebei, vlug).
// Hij hangt schuin naast het oog, nooit voor zijn mond of voor dat oog zelf: langzaam omhoog en omlaag, en dan nog eens vlug om te kijken of het echt werkt. Het andere oog blijft naar de speler kijken. Dan schieten zijn ogen uit elkaar (Kling is er blij mee), knijpt Cam ze dicht, en schiet Kling weg.
// Alles loopt mee met de lengte van de zin: ROOSTER is gemaakt voor een zin van T tellen, en wordt uitgerekt of ingekort. Bij 'tot' is de test klaar als dat woord valt (erbij = zoveel tellen later); dan komt het gewone beeld weer (na).
import { v3, glad, klem } from './rioolbak.js';
import { mix } from './plek.js';
// h = hoe hoog hij hangt (1 = boven, -1 = onder), k = bij welk oog (-1 = rechts, 1 = links), en verder wanneer iets begint
const ROOSTER = {
  testR: { T: 4.71, k: [[0, -1]], h: [[0, 0], [.72, 0], [1.62, 1], [1.78, 1], [2.92, -1], [3.06, -1], [3.32, 0], [3.50, 0], [3.82, 1], [3.90, 1], [4.24, -1], [4.32, -1], [4.60, 0]], hm: [3.14] },
  testL: { T: 5.05, tot: 'Sold', na: ['camlinks', 'om'], k: [[0, 1]], h: [[0, 0], [.74, 0], [1.46, 1], [1.58, 1], [2.50, -1], [2.62, -1], [2.80, 0], [2.88, 0], [3.14, 1], [3.20, 1], [3.48, -1], [3.54, -1], [3.74, .1]], hm: [2.62], los: 3.72, knijp: 4.36, weg: 4.52 },
  testkort: { T: 3.96, tot: 'Huh', erbij: .12, na: ['camlinks', 'langs'], k: [[0, -1], [1.36, -1], [1.80, 1]], h: [[0, 0], [.36, 0], [.76, 1], [.82, 1], [1.26, -1], [1.32, -1], [1.52, 0], [1.80, 0], [2.14, 1], [2.20, 1], [2.62, -1], [2.68, -1], [2.84, .1]], hm: [], los: 2.80, knijp: 3.32, weg: 3.42 }
};
const PLEK = { opzij: .35, voor: .21, hoog: .165, rug: 1.02 /* zo ver hoogstens van ons weg gedraaid: je blijft zijn oog zien, zijn pupil doet de rest. Steekt hij over, dan draait hij wel helemaal om, anders kijkt hij onderweg recht in de camera */ }, LETTERS = 24 /* per tel, zonder stem (praat.js) */;
const rij = (L, u) => { if (u <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (u < L[i][0]) return mix(L[i - 1][1], L[i][1], glad(L[i - 1][0], L[i][0], u)); return L.at(-1)[1]; }, bult = (a, b, u) => Math.sin(Math.PI * klem((u - a) / (b - a), 0, 1));
export class OogTest {
  constructor(B) { this.B = B; this.pw = v3(); this.aan = false; this.k = -1; this.kc = -1; this.h = 0; this.E = [v3(), v3()] /* zijn linker- en rechteroog, in maten van de winkel */; this.kijk = v3(); this.w = [v3(), v3()]; this.u = 0; this.p = v3(); }
  // wanneer dit woord valt, in tellen vanaf het begin van de zin
  woord(q, w) { const i = q.tekst.indexOf(w); if (i < 0) return q.T; const n = q.tekst.slice(0, i).split(/\s+/).length - 1; return q.stem?.w?.[n]?.[0] ?? i / LETTERS; }
  ogen(dt) { const { B } = this, c = B.cam, G = c.rig; for (const [i, n] of ['L', 'R'].entries()) { B.lok(G.punt('Kop', G.b['Oog' + n].p0, this.p).applyMatrix4(c.w.matrixWorld), this.p); if (dt) this.E[i].lerp(this.p, 1 - Math.exp(-5 * dt)); else this.E[i].copy(this.p); } }
  begin(naam, q, zin) {
    const R = ROOSTER[naam], eerst = !this.aan; this.naam = naam; this.q = q; this.R = R; this.t = 0; this.hmN = 0; this.blij = this.schrik = false; this.duur = Math.max(1.2, R.tot ? this.woord(q, R.tot) + (R.erbij ?? -.10) : (q.stem ? q.stem.d + .45 : q.T) + (zin.na ?? .28)); this.k0 = eerst ? -1 : this.k; this.h0 = eerst ? 0 : this.h; this.in = eerst; if (!eerst) return;
    this.aan = true; this.c = this.B.cam; this.ogen(0); this.k = this.kc = -1; this.h = 0; this.u = 0; this.plek(this.B.kp); this.B.S.kling.voel('gewoon', 1);
  }
  // elk beeld, voor Kling zijn plek krijgt
  stap(dt) {
    const { B } = this, { S } = B, c = B.cam, z = S.praten.zin, q = S.praten.q, naam = B.klingBij; if (!B.f || !B.spreek || !c || !ROOSTER[naam]) { if (this.aan) this.los(); return; } if (q && q !== this.q && z?.cam) this.begin(naam, q, z); if (!this.aan) return;
    /* met de stem mee: loopt die even achter, dan wij ook */ this.t += dt; if (S.praat.nu === this.q && this.q.stem) this.t += klem(this.q.t - this.t, -.8 * dt, .8 * dt); const R = this.R, u = this.u = this.t * R.T / this.duur, K = S.kling, bij = glad(0, .78, u); if (R.na && u >= R.T) { this.los(); B.naarShot(R.na[0]); B.klingBij = R.na[1]; B.rondA = 2.6; B.klingPlek(B.kp); return; }
    this.ogen(dt); this.k = mix(this.k0, rij(R.k, u), bij); this.h = mix(this.h0, rij(R.h, u), bij); this.kc += (this.k - this.kc) * (1 - Math.exp(-4.5 * dt));
    /* zijn gezicht: tijdens het langzame stuk knijpt hij zijn oog half dicht. Dan even knipperen: he, echt? */ const uit = R.los && u > R.los; if (!uit) { if (this.in ? u > .5 : u > .3) K.voel('stiekem', .3); if (R.hm[this.hmN] < u) { this.hmN++; K.knip = 0; } } else if (u < R.knijp + .10) { if (!this.blij) { this.blij = true; K.voel('blij', 1.6); } } else if (!this.schrik) { this.schrik = true; K.voel('bang', 1.1); }
    /* de ogen van Cam (kameleon.js): welk oog hem volgt, hoe ver het open staat, en het einde */ const i = this.k > 0 ? 0 : 1, T_ = c.test ??= {}; T_.volg = uit ? -1 : i; T_.p = this.mik(i, K.p); T_.open = uit ? [1, 1] : i ? [0, 1] : [1, 0]; T_.knijp = uit ? glad(R.knijp, R.knijp + .07, u) * (1 - glad(R.knijp + .40, R.knijp + .50, u)) : 0;
    T_.los = uit ? u < R.knijp ? (u - R.los) / (R.knijp - R.los) < .5 ? [[.66, .52], [-.66, -.52]] : [[-.66, .52], [.66, -.52]] : null : null; const E = this.E; this.kijk.lerpVectors(E[1], E[0], uit ? .5 + .28 * Math.sin((u - R.los) * 9) : glad(-.6, .6, this.k)); B.wer(this.kijk, this.w[0]);
  }
  // waar het oog heen kijkt: naar Kling, maar van ons uit gezien iets verder omhoog en omlaag en iets meer naar voren. Anders zit zijn pupil net om de hoek van de bol en zie je er niets van
  mik(i, p) { const { B } = this, e = B.wer(this.E[i], this.pw), C = B.S.camera.position, cx = C.x - e.x, cz = C.z - e.z, l = Math.hypot(cx, cz) || 1, fx = cx / l, fz = cz / l, dx = p.x - e.x, dz = p.z - e.z, op = (p.y - e.y) * 1.9, voor = Math.max(.1, dx * fx + dz * fz) + .20, zij = (dx * fz - dz * fx) * .78; return e.set(e.x + fx * voor + fz * zij, e.y + op, e.z + fz * voor - fx * zij); }
  get rug() { return PLEK.rug + 2.2 * (1 - this.k * this.k); }
  los() { this.aan = false; this.q = this.R = null; if (this.c) this.c.test = null; }
  // waar Kling hangt, in maten van de winkel
  plek(uit) {
    const E = this.E, k = this.k, u = this.u, R = this.R, s = k < 0 ? -1 : 1, boog = 1 - k * k, m = (E[0].x + E[1].x) / 2, b = Math.abs(E[0].x - E[1].x) / 2, z = (E[0].z + E[1].z) / 2, y = mix(E[1].y, E[0].y, (k + 1) / 2), in_ = this.in ? Math.pow(1 - klem(u / .5, 0, 1), 3) - .10 * bult(.30, .72, u) : 0, terug = R?.hm.length ? bult(R.hm[0] - .05, R.hm[0] + .55, u) : 0; let x = m + k * (b + PLEK.opzij) + s * (.62 * in_ + .035 * terug), dy = this.h * PLEK.hoog + .21 * boog + .10 * in_, dz = PLEK.voor + .20 * boog;
    if (R?.los && u > R.los) { const a = glad(R.los, R.los + .18, u), v = Math.max(0, u - R.weg) / .45; x += s * (.05 * a + 1.1 * v * v); dy += .045 * a * Math.abs(Math.sin((u - R.los) * 9)) + .30 * v; dz += -.10 * v; } uit.set(x, y + dy + .006 * Math.sin(this.t * 3.1), z + dz); return uit;
  }
  // van dichtbij en recht van voren: allebei zijn ogen en Kling. De camera schuift langzaam mee naar het oog dat aan de beurt is
  beeld(u) { const E = this.E, m = (E[0].x + E[1].x) / 2, k = this.kc, smal = klem(1.7 / (this.B.S.camera.aspect || 1.78), 1, 1.35) /* op een smal scherm iets wijder, anders valt Kling van de rand */; return [[1.37 + .05 * k, 1.57, mix(-1.27, -1.34, glad(0, 9, u))], [m + .175 * k, 1.555, -2.44], 33.5 * smal]; }
}
