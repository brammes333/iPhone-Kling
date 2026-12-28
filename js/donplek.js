// De plek van Don Smolder in de training ground. Hij heeft hem zelf in elkaar geknutseld, dus alles is scheef: een kring van sigarenpeuken, bordjes van kromme planken met zijn eigen letters, en een troon van kratten. De spullen die er lagen heeft hij eruit gegooid (HOOP in wereld.js).
// Alles staat ten opzichte van Don: een hoek van 0 graden is waar hij heen kijkt (het begin van de training ground), + is zijn linkerkant. De bordjes vallen om als je ertegenaan loopt of ze slaat, en staan later weer overeind, nog schever.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cil, doos, kleur, stukMat } from './voorwerpen.js';
import { HOOP } from './wereld.js';
import { Lint } from './smolderrook.js';
import { klink } from './paniek.js';
import { loterij } from './knip.js';
const G = Math.PI / 180, v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, kort = a => Math.atan2(Math.sin(a), Math.cos(a));
export const PLEK = { x: -5.5, z: 1, yaw: 1.75 }; // waar hij staat, en hij kijkt naar het begin van de training ground
// ---------------- de kring ----------------
// [hoek, hoe ver]: een hoekige kring. OPEN = gaten waar hij geen zin meer had: [van, tot]
const HOEKEN = [[-180, 4.15], [-146, 4.75], [-112, 4.2], [-80, 4.6], [-44, 4.3], [-12, 4.7], [22, 4.25], [58, 4.75], [92, 4.2], [126, 4.7], [156, 4.35], [180, 4.15]], OPEN = [[-7, 6], [-104, -92], [66, 76], [168, 177]];
export function rand(gr) { gr = kort(gr * G) / G; let i = 0; while (i < HOEKEN.length - 2 && gr > HOEKEN[i + 1][0]) i++; const [a, r] = HOEKEN[i], [b, s] = HOEKEN[i + 1], u = gr * G, x0 = r * Math.sin(a * G), z0 = r * Math.cos(a * G), x1 = s * Math.sin(b * G), z1 = s * Math.cos(b * G), dx = x1 - x0, dz = z1 - z0; return (x0 * dz - z0 * dx) / (Math.sin(u) * dz - Math.cos(u) * dx); }
const hoekVan = (x, z) => kort(Math.atan2(x - PLEK.x, z - PLEK.z) - PLEK.yaw) / G, plek = (gr, r, uit = v3()) => uit.set(PLEK.x + r * Math.sin(PLEK.yaw + gr * G), 0, PLEK.z + r * Math.cos(PLEK.yaw + gr * G));
export const binnen = (x, z, extra = 0) => Math.hypot(x - PLEK.x, z - PLEK.z) < rand(hoekVan(x, z)) + extra;
// ---------------- de troon ----------------
export const TROON = { gr: 152, r: 2.55, breed: .84, diep: .58 }; const TP = plek(TROON.gr, TROON.r), TY = PLEK.yaw + 9 * G;
// ligt de troon tussen hem en die plek? Dan kan zijn been er niet langs
export const achterTroon = (x, z) => { const dx = x - PLEK.x, dz = z - PLEK.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, tx = TP.x - PLEK.x, tz = TP.z - PLEK.z, langs = tx * ux + tz * uz; return l > TROON.r - 1 && langs > 0 && Math.abs(tx * uz - tz * ux) < 1.05; };

// ---------------- zijn letters ----------------
// elke letter is een paar streken met een dikke kwast, in een vakje van w breed en 1 hoog (0 = boven)
const S_ = { A: [.62, [0, 1, .31, 0, .62, 1], [.12, .62, .52, .60]], C: [.56, [.56, .16, .30, 0, .04, .28, .02, .70, .28, 1, .56, .84]], D: [.58, [.04, 0, .04, 1], [0, .02, .36, .06, .58, .48, .36, .96, 0, 1]], E: [.50, [.50, .02, .03, 0, .03, 1, .50, .97], [.03, .49, .42, .47]], G: [.62, [.56, .16, .30, 0, .04, .28, .02, .72, .30, 1, .58, .84, .58, .54, .34, .55]], I: [.14, [.07, 0, .07, 1]], K: [.56, [.04, 0, .04, 1], [.54, 0, .06, .56, .56, 1]], L: [.48, [.04, 0, .04, 1, .48, .97]], M: [.74, [.02, 1, .08, 0, .37, .60, .66, 0, .72, 1]], N: [.60, [.03, 1, .03, 0, .57, 1, .57, 0]], O: [.64, [.32, 0, .05, .22, .03, .74, .32, 1, .60, .74, .60, .22, .32, 0]], P: [.52, [.04, 1, .04, 0, .44, .06, .50, .30, .40, .52, .06, .54]], R: [.56, [.04, 1, .04, 0, .44, .06, .50, .28, .38, .50, .06, .52, .54, 1]], S: [.52, [.50, .14, .26, 0, .04, .22, .22, .46, .48, .70, .26, 1, .02, .84]], T: [.60, [0, .02, .60, 0], [.30, .01, .31, 1]], U: [.60, [.03, 0, .05, .74, .30, 1, .55, .74, .57, 0]], W: [.80, [.01, 0, .20, 1, .40, .34, .60, 1, .79, 0]], Y: [.60, [.01, 0, .30, .50, .59, 0], [.30, .48, .29, 1]], B: [.54, [.04, 0, .04, 1], [.02, .02, .42, .10, .44, .36, .06, .48, .50, .62, .48, .90, .02, .99]], "'": [.12, [.09, 0, .05, .24]], ' ': [.34] };
let zaad = 41; loterij(() => zaad, n => { zaad = n; }); const rnd = () => (zaad = zaad * 16807 % 2147483647) / 2147483647 - .5;
// krimp = hij heeft geen ruimte meer over: naar het eind wordt alles smaller en kleiner
function schrijf(c, tekst, x, y, h, { krimp = 0, k = '#f4ead2', dik = .17, scheef = .06, druip = .16 } = {}) {
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = k; const n = tekst.length; for (let i = 0; i < n; i++) {
    const [w, ...L] = S_[tekst[i]], u = 1 - krimp * glad(.35, 1, i / (n - 1 || 1)), H = h * u, B = h * (krimp ? u * u : 1), X = x, Y = y + h - H + rnd() * h * .10; c.save(); c.translate(X + w * B / 2, Y + H / 2); c.rotate(rnd() * scheef * 3); c.translate(-w * B / 2, -H / 2);
    for (const P of L) { for (const [d, a] of [[1, 1], [.55, .5]]) { c.globalAlpha = a; c.lineWidth = h * dik * d * (.85 + rnd() * .3) * Math.sqrt(u); c.beginPath(); for (let j = 0; j < P.length; j += 2) c[j ? 'lineTo' : 'moveTo'](P[j] * B + rnd() * h * .035, P[j + 1] * H + rnd() * h * .035); c.stroke(); } c.globalAlpha = 1; if (rnd() + .5 < druip) { const j = Math.floor((rnd() + .5) * P.length / 2) * 2, px = P[j] * B, py = P[j + 1] * H, l = h * (.18 + .30 * (rnd() + .5)); c.lineWidth = h * .045; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + l); c.stroke(); c.beginPath(); c.arc(px, py + l, h * .038, 0, 7); c.fill(); } } c.restore(); x += (w + .20) * B; } return x;
}
const lang = (t, h) => [...t].reduce((a, l) => a + (S_[l][0] + .20) * h, -.20 * h), midden = (c, t, B, y, h, o) => schrijf(c, t, (B - lang(t, h)) / 2, y, h, o);
const ROOD = '#d8402c', GEEL = '#f0b43c', BOEK = 512;
const TEKST = {
  ren: c => { schrijf(c, 'NO', 34, 18, 96, { k: ROOD, dik: .20 }); /* eerst was hij een N vergeten: die staat er later boven, met een pijltje */ const h = 92, x0 = 26, x1 = schrijf(c, 'RUN', x0, 142, h, { dik: .19 }); schrijf(c, 'ING', x1 + 4, 142, h, { dik: .19 }); schrijf(c, 'N', x1 - 26, 76, 50, { k: ROOD, dik: .2, druip: 0 }); c.strokeStyle = ROOD; c.lineWidth = 7; c.beginPath(); c.moveTo(x1 - 26, 156); c.lineTo(x1 - 12, 136); c.lineTo(x1 + 2, 156); c.stroke(); },
  weg: c => { const h = 66, x = schrijf(c, "DON'S PLA", 14, 42, h, { k: GEEL }); schrijf(c, 'S', x, 42, h, { k: GEEL }); c.strokeStyle = ROOD; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 8, 104); c.lineTo(x + 42, 48); c.stroke(); schrijf(c, 'C', x + 8, 4, 32, { k: ROOD, druip: 0, dik: .2 }); schrijf(c, 'E', x + .72 * h, 42, h, { k: GEEL }); midden(c, 'KEEP OUT', BOEK, 136, 86, { dik: .20 }); },
  loop: c => { midden(c, 'WALKING', BOEK, 22, 84); midden(c, 'SPEED LIMIT', BOEK, 144, 66, { k: ROOD }); },
  speel: c => { midden(c, 'NOT A', BOEK, 20, 84); schrijf(c, 'PLAYGROUND', 14, 138, 92, { krimp: .62 }); },
  mijn: c => { midden(c, 'NOT', BOEK, 20, 92, { k: ROOD }); midden(c, 'MINE', BOEK, 138, 92); }, baas: c => midden(c, 'BOSS', BOEK, 40, 170, { k: GEEL, dik: .2, druip: .4 })
};
const verf = n => { const d = document.createElement('canvas'); d.width = BOEK; d.height = 256; const c = d.getContext('2d'); TEKST[n](c); const t = new T.CanvasTexture(d); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .25, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .10 }); };
// ---------------- de bordjes ----------------
// [tekst, hoek, hoe ver buiten de kring, hoeveel hij scheef hangt, hoe hoog, bijgedraaid]
export const BORDEN = [['ren', -29, .10, -9, 1.18, 8], ['weg', 27, .12, 7, 1.30, -10], ['loop', 82, .05, -6, 1.12, 6], ['speel', 122, .10, 11, 1.24, -8], ['ren', -140, .08, 8, 1.20, -5], ['mijn', null, 0, -12, .92, 0]];
const HOUT = ['#a8744a', '#b5814f', '#96653f', '#bd8c5c'], spijker = (x, y, z) => doos(.022, .022, .03, '#5b5a66', [0, 0, 0]).rotateZ(rnd() * 2).rotateX(rnd() * .9).translate(x, y, z);
function bord(i, tekst, hoog) {
  zaad = 977 * (i + 3); const L = [], B = 1.16, w = [], n = i % 2 ? 3 : 2, H = .60; /* de paal: twee stukken die niet recht op elkaar staan */ L.push(doos(.085, hoog * .62, .075, HOUT[i % 4]).rotateZ(rnd() * .10).translate(0, hoog * .28, -.055), doos(.075, hoog * .72, .070, HOUT[(i + 1) % 4]).rotateZ(rnd() * .16).translate(rnd() * .05, hoog * .74, -.062));
  for (let j = 0; j < n; j++) { const h = H / n - .012, y = hoog + H / 2 - (j + .5) * H / n, b = B * (.94 + rnd() * .16), g = new T.BoxGeometry(b, h, .035); { const p = g.attributes.position; for (let q = 0; q < p.count; q++) p.setXY(q, p.getX(q) + (p.getY(q) > 0 ? 1 : -1) * rnd() * .02 + Math.sign(p.getX(q)) * Math.sin(j * 7 + p.getY(q) * 9) * .02, p.getY(q) + rnd() * .010); } L.push(kleur(g, HOUT[(i + j) % 4], .10).rotateZ(rnd() * .045).translate(rnd() * .06, y, 0)); w.push(y); for (const x of [-.03, .035]) L.push(spijker(x + rnd() * .02, y + rnd() * .04, .022)); }
  if (i % 3 === 0) L.push(doos(.52, .075, .030, HOUT[3]).rotateZ(.62).translate(-B * .36, hoog - .02, -.034)); /* een lapje erachter waar hij scheurde */ const g = mergeGeometries(L); g.computeVertexNormals(); const m = new T.Mesh(g, stukMat); m.castShadow = m.receiveShadow = true; const v = new T.Mesh(new T.PlaneGeometry(1.04, .52).translate(0, hoog, .024), verf(tekst)); v.receiveShadow = true; m.add(v); return m;
}
// een krat in zijn eigen stijl: het kader past nergens
function krat(s, x, y, z, ry, rz = 0) { const d = s * .13, e = (s - d) / 2, L = [doos(s * .94, s * .94, s * .94, '#8a5a48')]; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.push(doos(s, d, d, '#c98f5a', [0, i * e, j * e]), doos(d, s * .998, d, '#c08650', [i * e, 0, j * e]), doos(d, d, s * .996, '#d09a64', [i * e, j * e, 0])); return mergeGeometries(L).rotateZ(rz * G).rotateY(ry * G).translate(x, y, z); }
function troon() {
  zaad = 5; const L = [krat(.70, -.40, .35, .02, 5), krat(.66, .38, .33, -.02, -8), doos(.30, .06, .24, '#9c94a4', [.40, .03, .22]), krat(.40, -.72, .98, .12, 13, 2), krat(.40, .74, .96, .02, -11, -3)];
  L.push(doos(1.52, .075, .80, HOUT[1]).rotateZ(-.028).translate(0, .735, .02), doos(.30, .055, .86, HOUT[3]).rotateY(.06).translate(-.72, 1.21, .06), doos(.28, .055, .80, HOUT[0]).rotateY(-.09).rotateZ(-.05).translate(.74, 1.18, .02));
  for (const [i, [x, h, r]] of [[-.55, 1.55, .05], [-.19, 1.95, -.03], [.20, 1.80, .06], [.56, 1.42, -.08]].entries()) L.push(doos(.33, h, .055, HOUT[i % 4]).rotateZ(r).rotateX(-.07).translate(x, .62 + h / 2, -.40 - .02 * (i % 2)));
  L.push(doos(1.50, .15, .05, HOUT[2]).rotateZ(.05).translate(0, 1.12, -.345), doos(1.36, .30, .05, HOUT[3]).rotateZ(-.045).translate(.02, 1.80, -.375)); for (let i = 0; i < 10; i++) L.push(spijker(-.62 + .31 * (i % 5) + rnd() * .1, i < 5 ? 1.12 : 1.72 + rnd() * .16, i < 5 ? -.31 : -.34));
  { const g = new T.BoxGeometry(1.10, .19, .62, 4, 1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .55, z = p.getZ(i) / .31; p.setY(i, p.getY(i) * (1.15 - .55 * Math.max(x * x, z * z)) - (p.getY(i) > 0 ? .055 * (1 - x * x) * (1 - z * z) : 0)); } L.push(kleur(g, '#8e2f45', .12).rotateY(.05).translate(0, .87, .05), doos(.20, .02, .17, GEEL).rotateY(.4).translate(.28, .925, .17)); } // een kussen met een lapje
  /* zijn kroon: drie sigaren op de rugleuning */ for (const [x, r, y] of [[-.34, .26, 2.52], [.02, -.04, 2.62], [.38, -.34, 2.44]]) L.push(peuk(.40, .058).rotateZ(Math.PI / 2 + r).translate(x, y, -.42)); const g = mergeGeometries(L); g.computeVertexNormals(); const m = new T.Mesh(g, stukMat); m.castShadow = m.receiveShadow = true; const v = new T.Mesh(new T.PlaneGeometry(1.0, .32).rotateZ(-.045).translate(.02, 1.80, -.347), verf('baas')); m.add(v); return m;
}
// een peuk langs x: het natte eind plat, een bandje, en as voorop
function peuk(l = .34, r = .040) { const c = (R, h, k, x, n = 7) => cil(R, h, k, 0, n).rotateZ(Math.PI / 2).translate(x, 0, 0); return mergeGeometries([c(r, l * .70, '#7a4424', -l * .10), c(r * 1.08, l * .11, GEEL, -l * .22), c(r * .86, l * .12, '#5a3220', -l * .48), c(r * .92, l * .16, '#a39c98', l * .32), c(r * .62, l * .06, '#d5cdc6', l * .42)]); }

const BOOS = ["My sign! I painted that!", 'Three days of work, kid. Three days.', 'Stop breaking my stuff!'], LEES = ['Read the sign, kid. No running.', 'What did I say? No running!'];
export class DonPlek {
  constructor(S) {
    this.S = S; const w = this.w = new T.Group(); S.scene.add(w); this.t = 0; this.n = 0; this.leesN = 0; this.boosN = 0; this.renT = 0; this.leesT = 0;
    // ---- de peuken ----
    zaad = 12345; const P = []; for (let gr = -180; gr < 180;) { const r = rand(gr); if (!OPEN.some(([a, b]) => gr > a && gr < b) && rnd() + .5 > .06) { const q = plek(gr, r + rnd() * .16), a = plek(gr - 2, rand(gr - 2)), b = plek(gr + 2, rand(gr + 2)); P.push({ q, ry: Math.atan2(-(b.z - a.z), b.x - a.x) + rnd() * 1.1 + (rnd() > .2 ? Math.PI : 0), s: 1 + rnd() * .5, plat: rnd() > .32 ? .55 : 1, l: 1 + rnd() * .7 }); if (rnd() > .40) P.push({ q: plek(gr + 1.5, r + .12 + rnd() * .1), ry: rnd() * 6, s: .95, plat: 1, l: .7 }); } gr += (.40 + rnd() * .16) / r / G; }
    const m = this.peuken = new T.InstancedMesh(peuk(), stukMat, P.length), M = new T.Matrix4(), Q = new T.Quaternion(), e = new T.Euler(); P.forEach((p, i) => { M.compose(v3(p.q.x, .040 * p.s * p.plat, p.q.z), Q.setFromEuler(e.set(0, p.ry, 0)), v3(p.s * p.l, p.s * p.plat, p.s)); m.setMatrixAt(i, M); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; w.add(m);
    // een paar smeulen nog
    const heet = P.map((p, i) => i).filter(i => i % 9 === 4), g = this.gloei = new T.InstancedMesh(new T.IcosahedronGeometry(.030, 0), new T.MeshBasicMaterial({ color: '#ff6a24', toneMapped: false }), heet.length); this.punt = heet.map((i, j) => { const p = P[i], x = .15 * p.s * p.l, q = v3(p.q.x + Math.cos(p.ry) * x, .045 * p.s * p.plat, p.q.z - Math.sin(p.ry) * x); M.compose(q, Q.identity(), v3(1, 1, 1)); g.setMatrixAt(j, M); return q; }); g.frustumCulled = false; w.add(g); this.rook = this.punt.filter((p, i) => i % 3 === 0).slice(0, 4).map((p, i) => ({ p, l: new Lint(S.scene, i * .37, .032, .34) })); for (const r of this.rook) r.l.m.renderOrder = 3;
    // ---- de troon ----
    const tr = this.troon = troon(); tr.position.copy(TP); tr.rotation.y = TY; tr.rotation.z = .02; w.add(tr); { const R = S.RAP, q = new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), TY), b = S.world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(TP.x, 0, TP.z).setRotation(q)); this.vast = [S.world.createCollider(R.ColliderDesc.cuboid(TROON.breed, .42, TROON.diep * .75).setTranslation(0, .42, .02).setFriction(.6), b), S.world.createCollider(R.ColliderDesc.cuboid(.72, .85, .10).setTranslation(0, 1.6, -.40).setFriction(.5), b)]; }
    // ---- de bordjes ----
    this.borden = BORDEN.map(([tekst, gr, r, scheef, hoog, bij], i) => { const g = new T.Group(), b = bord(i, tekst, hoog), p = gr === null ? v3(HOOP[0] + .95, 0, HOOP[1] + 1.15) : plek(gr, rand(gr) + r), y = gr === null ? 28 * G : PLEK.yaw + (gr + bij) * G; b.rotation.set(0, y, scheef * G, 'YXZ'); g.position.copy(p); g.add(b); w.add(g); return { tekst, g, b, p, y, scheef, th: 0, om: 0, as: v3(1, 0, 0), t: 0, neer: false }; }); this.toon(false);
  }
  toon(a) { this.aan = a; this.w.visible = a; for (const r of this.rook) { r.l.m.visible = a; if (!a) r.l.L.length = 0; } for (const c of this.vast) c.setEnabled(a); }
  // het bordje NO RUNNING waar Don naar kan wijzen: overeind, en niet achter zijn rug
  wijsBord(yaw) { let best = null, n = 1.25; for (const b of this.borden) { if (b.tekst !== 'ren' && b.tekst !== 'loop' || b.neer) continue; const h = Math.abs(kort(Math.atan2(b.p.x - PLEK.x, b.p.z - PLEK.z) - yaw)); if (h < n) { n = h; best = b; } } return best; }
  // een klap op de grond vlakbij blaast ze ook om
  zag(e) { if (this.aan && !this.S.riool.film && e.t === 'klap' && e.deel === 'raak' && e.pos) for (const b of this.borden) { const dx = b.p.x - e.pos.x, dz = b.p.z - e.pos.z, l = Math.hypot(dx, dz); if (l < 3.4) this.om(b, dx / (l || 1), dz / (l || 1), 5); } }
  om(b, x, z, kracht) { if (b.neer) return; b.neer = true; b.as.set(z, 0, -x); b.om = 1.6 + .32 * Math.min(kracht, 16); b.t = 0; b.plof = 0; const { S } = this; klink(S, 'T17', .46, { pos: b.p, ver: 12 }, () => S.geluid?.tok(.6)); S.scherf.wolkje(v3(b.p.x, .1, b.p.z), { x: 0, y: .3, z: 0 }, .5, STOF); this.gevallen = true; }
  stap(dt, aan, camera) {
    if (aan !== this.aan) this.toon(aan); if (!aan || dt <= 0) return; const { S } = this, h = S.held, p = h.pos(), v = h.snel(), s = Math.hypot(v.x, v.z), film = !!S.riool.film; this.t += dt; const fl = .8 + .35 * Math.sin(this.t * 3.1) + .15 * Math.sin(this.t * 11); this.gloei.material.color.setRGB(1.0 * fl, .30 * fl, .07 * fl); const dicht = camera.position.distanceToSquared(this.troon.position) < 30 * 30; if (dicht) for (const r of this.rook) r.l.stap(dt, r.p, S.don?.wind || v3(), camera.position, .8);
    const sl = h.slag && !film ? h.slag : null, slaat = sl && (sl.u === undefined || sl.u > .9 && sl.u < 2.2), k = h.kijk; for (const b of this.borden) {
      if (!b.neer) { const dx = b.p.x - p.x, dz = b.p.z - p.z, l = Math.hypot(dx, dz), laag = p.y < 2.1; if (!film && laag && l < (h.smak ? .85 : .50) && s > .9) this.om(b, v.x / s, v.z / s, s); else if (slaat && l < 1.75 && l > .1 && (dx * k.x + dz * k.z) / l > .35) this.om(b, k.x * .8 + dx / l * .2, k.z * .8 + dz / l * .2, 9); if (b.th <= 0) continue; }
      if (b.neer) { b.t += dt; b.om += 15 * Math.sin(b.th + .05) * dt; b.th += b.om * dt; const M = 1.50; if (b.th > M) { b.th = M; if (b.om > 1.2) { S.scherf.wolkje(v3(b.p.x - b.as.z * .9, .06, b.p.z + b.as.x * .9), { x: 0, y: .3, z: 0 }, .6, STOF); if (!b.plof++ && !S.klank?.kan('T17')) S.geluid?.tok(.5); } b.om = b.om > 1.2 ? -b.om * .24 : 0; } /* na een tijdje staat hij er weer, nog schever: niet zolang je ernaast staat */ if (b.t > 9 && Math.hypot(b.p.x - p.x, b.p.z - p.z) > 2.2 && !film) { b.neer = false; b.op = 0; klink(S, 'T18', .34, { pos: b.p, ver: 12 }); b.scheef = klem(b.scheef + (Math.random() - .5) * 22, -20, 20); b.b.rotation.z = b.scheef * G; } }
      else { b.op += dt; const u = klem(b.op / .55, 0, 1); b.th = 1.50 * (1 - glad(0, 1, u)) - .10 * Math.sin(Math.PI * u) * u; if (u >= 1) b.th = 0; }
      b.g.quaternion.setFromAxisAngle(b.as, b.th);
    }
    this.brein(dt, p, s, film);
  }
  // wat Don ervan vindt: rennen op zijn plek, en zijn bordjes omgooien
  brein(dt, p, s, film) {
    const { S } = this, d = S.don; this.leesT -= dt; if (!d || film || S.held.smak || S.held.flauw || d.been?.zeg > 0) { this.gevallen = false; this.renT = 0; return; }
    if (this.gevallen) { this.gevallen = false; if (d.klapWacht <= 0 && d.l < 12) { d.klapWacht = 3; d.trek = null; d.begin({ t: BOOS[this.boosN++ % BOOS.length], g: [['', { gez: 'woest', rood: .6, tril: .7, lijf: .12, L: 'open', R: 'open' }]] , na: [['', { gez: 'kwaad', rood: 0, tril: 0, lijf: 0, L: 'zak', R: 'zak' }]] }, 'klap'); this.leesT = Math.max(this.leesT, 4); return; } }
    // gewoon rennen: pas als je het even volhoudt, en niet steeds opnieuw
    const op = binnen(p.x, p.z) && p.y < 2.2 && s > 4.8 && S.held.vaartN < 2; this.renT = op ? this.renT + dt : Math.max(0, this.renT - 2 * dt); if (this.renT > .32 && this.leesT <= 0 && d.klapWacht <= 0) { this.renT = 0; this.leesT = 9; d.klapWacht = 1.5; d.trek = null; const b = this.wijsBord(d.yaw); d.bordP = b ? v3(b.p.x, 1.25, b.p.z) : null; d.begin({ t: LEES[this.leesN++ % LEES.length], g: b ? [['', { gez: 'kwaad', R: 'wijsbord', kijk: 'bord', kop: [0, 0, .06] }]] : [['', { gez: 'kwaad', R: 'vuist', lijf: .10 }]], na: [['', { gez: 'verveeld', R: 'zak', kijk: null, kop: [0, 0, 0], lijf: 0 }]] }, 'klap'); }
  }
}
const STOF = new T.Color('#c9a98a');
