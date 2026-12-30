// De winkel Cells & Blades van Cam Leon, waar je echt in rondloopt. De eerste keer kom je uit de kapotte lift, en geeft hij je een klusje; daarna ga je door de voordeur (staddeur.js) in en uit. Het beeld staat in winkel.js, wat iedereen zegt in winkeltekst.js, verkopen in winkelkoop.js en de schoonmaakmachine in winkelwas.js.
// Hier: de botsvormen, het licht (overdag en 's avonds), Cam achter zijn balie, de gesprekken met vaste camerastandpunten (SHOT), wat je waar kunt doen (punten) en wat Cam uit zichzelf zegt.
import * as T from 'three';
import { v3, glad, klem } from './rioolbak.js';
import { mix, toeval } from './plek.js';
import { PlekSpel } from './plekspel.js';
import { LIFTDEUR, Los, Winkel, WINKEL, zet } from './winkel.js';
import { haalCam, meepraten } from './winkelcam.js';
import { Koop } from './winkelkoop.js';
import { Was } from './winkelwas.js';
import { Snee } from './winkelsnee.js';
import { OogTest } from './oogtest.js';
import { Glans } from './winkelglans.js';
import { BELDUUR, Toonbankbel } from './winkelbel.js';
import { HELDZEGT, KENNIS, KLINGS, REGELS, RUST, TERUG, VERSLAG, kies } from './winkeltekst.js';
import { boing, ding, kassa, noot } from './winkelgeluid.js'; import { kl, lu } from './deelgeluid.js'; import { Klant } from './mensvorm.js';
import { heel, moe, nieuw } from './knip.js';

export const PRIJS = 99999999; /* het ooglapje */
export const LOON = 60; /* zoveel krijg je van Cam als zijn tuin veilig is */
const HELD = new Set(['W12', 'W103', 'W108', 'W110', 'W111', 'W113']), W = WINKEL, CAM = v3(1.35, 0, -2.58), LIFTIN = { x: W.lift.x, y: -.05, z: -5.45, yaw: 0 }, DEURIN = { x: .1, y: 0, z: 3.35, yaw: Math.PI }, UIT = { x: -2.35, y: 0, z: -1.95 }, BIJ = { x: 1.02, y: 0, z: -.74, yaw: Math.PI - .12 }, NIETS = { x: 0, z: 0, wacht: true };
// ---------------- de vaste camera's: u = hoe lang dit beeld al staat, in tellen. Eerst waar hij hangt, dan waar hij heen kijkt, dan de beeldhoek ----------------
const SHOT = {
  lift: u => [[mix(-2.05, -2.30, glad(0, 5, u)), 1.55, mix(-.35, -.75, glad(0, 5, u))], [-3.35, 1.18, -4.6], 50],
  camver: u => [[mix(1.98, 1.84, glad(0, 6, u)), 1.60, mix(-.28, -.52, glad(0, 6, u))], [1.28, 1.32, -2.58], 39],
  camdicht: u => [[mix(1.34, 1.37, glad(0, 6, u)), 1.52, mix(-.94, -1.02, glad(0, 6, u))], [1.36, 1.50, -2.52], 43], /* recht voor hem, en zo wijd dat je Kling om zijn hoofd ziet vliegen: dan zie je altijd allebei zijn pupillen */
  camstil: u => [[mix(1.46, 1.42, glad(0, 7, u)), 1.40, mix(-1.22, -1.46, glad(0, 7, u))], [1.33, 1.47, -2.52], 37], /* heel dichtbij en stil: over zijn dochtertje. Zijn ogen mogen dan echt naar de grond */
  cammidden: u => [[mix(.52, .62, glad(0, 6, u)), 1.74, mix(-.40, -.55, glad(0, 6, u))], [1.30, 1.47, -2.56], 36],
  camkling: u => [[mix(1.60, 1.64, glad(0, 9, u)), 1.56, mix(-.90, -1.00, glad(0, 9, u))], [1.44, 1.52, -2.60], 45],
  camoog: (u, B) => B.oogtest.beeld(u), /* heel dichtbij: Kling test zijn ogen (oogtest.js) */
  camlinks: u => [[mix(1.66, 1.60, glad(0, 6, u)), 1.50, mix(-.88, -.98, glad(0, 6, u))], [1.36, 1.50, -2.52], 43],
  samenlift: u => [[mix(-.55, -.75, glad(0, 5, u)), 1.62, mix(-2.05, -1.95, glad(0, 5, u))], [-2.55, 1.42, -2.0], 40],
  samenbij: u => [[mix(2.30, 2.15, glad(0, 6, u)), 1.62, mix(-2.05, -1.95, glad(0, 6, u))], [.88, 1.46, -.80], 40],
  klingbij: u => [[mix(.44, .50, glad(0, 5, u)), 1.60, mix(-2.12, -2.02, glad(0, 5, u))], [.72, 1.55, -.82], 40], /* van achter de toonbank: Kling praat, de held kijkt opzij naar hem, en je ziet ze allebei van voren */
  heldbij: u => [[mix(1.62, 1.55, glad(0, 6, u)), 1.60, mix(-2.0, -1.85, glad(0, 6, u))], [1.0, 1.50, -.74], 38],
  munt: u => [[mix(1.92, 1.84, glad(0, 5, u)), 1.66, mix(-1.12, -1.22, glad(0, 5, u))], [1.40, 1.29, -2.32], 38], /* hij telt het geld uit, net als bij het verkopen (winkelkoop.js) */
  geef: u => [[mix(1.66, 1.60, glad(0, 5, u)), 1.60, mix(-.86, -.98, glad(0, 5, u))], [1.40, 1.33, -2.35], 38],
  tafel: u => [[mix(3.30, 3.02, glad(0, 8, u)), 1.80, mix(-.38, -.62, glad(0, 8, u))], [1.12, 1.34, -1.98], 46],
  ruim: u => [[mix(-1.05, -.75, glad(0, 8, u)), 1.92, mix(.42, .12, glad(0, 8, u))], [.35, 1.22, -2.0], 48],
  lapje: u => { const k = glad(1.0, 2.6, u); return [[mix(-1.92, -1.30, glad(0, 7, u)), mix(1.06, 1.50, k), 2.36], [-1.52, mix(.72, 1.18, k), 1.35], mix(40, 37, k)]; }
};

export class WinkelSpel extends PlekSpel {
  constructor(S, id) { super(S, id, { off: v3(900, 0, -800), ver: 420 }); this.binnen = true; /* hier klim je niet tegen de muren op */ this.door = null; /* 'deur' = je komt van de straat */ this.hoofd = v3(); this.camHoofd = v3(); this.kp = v3(); this.oogtest = new OogTest(this); this.Klant = Klant; }
  get eerst() { return !this.filmpje && !this.S.plekken.s.klus && this.door !== 'deur'; }
  // de robotspin is verslagen, maar je hebt het Cam nog niet verteld: hij is je nog geld schuldig. Dat gaat voor op alles (verslag)
  get schuld() { const { s } = this.S.plekken; return !this.filmpje && s.klus && s.spin && !s.cam && !s.kroeg; }
  // na de robotspin is het avond, tot de neushoorn verslagen is
  get nachts() { const { s } = this.S.plekken; return !!(this.filmpje || s.spin && !s.kooi); }
  begin(van) { this.filmpje = van === 'film'; /* uit Scenes: alleen het gesprek na de spin */ super.begin(van); }
  get start() { return this.eerst ? LIFTIN : DEURIN; }

  // ---------------- bouwen ----------------
  *maak(g) {
    this.toeval = toeval(523).rnd; g.fog = new T.Fog('#e3b27c', 26, 330); const wk = this.wk = yield* nieuw(Winkel, g, { los: true }); if (moe()) yield; wk.licht(); this.deuren = []; for (const D of LIFTDEUR) { if (moe()) yield; this.deuren.push((yield* nieuw(Los, g, r => r.schuifdeur(zet(0, 0, 0), D.knik))).w); } this.was = yield* nieuw(Was, this); if (moe()) yield; this.koop = yield* nieuw(Koop, this); this.toonbel = yield* nieuw(Toonbankbel, this); this.glans = new Glans(this.S); this.glans.w.position.set(0, 1, 0); g.add(this.glans.w); if (moe()) yield; this.rook = wk.wolk[0].o; this.rook0 = { sterk: this.rook.sterk, v: this.rook.v }; this.dagen(); yield* this.bots__(); this.deurStand(1); this.snee = new Snee(this, [wk.w, ...this.deuren], wk.hemel); this.halen = haalCam(this.S).then(c => { this.cam_ = c; });
  }
  // alles waar je tegenaan loopt. De camera gaat overal doorheen behalve door de vloer en het plafond (doorkijk): winkelsnee.js haalt dan weg wat ervoor staat
  *bots__() {
    const { x0, x1, z0, z1, h, lift: L, balie: B } = W, laag = { doorkijk: true, glad: true }, muur = laag, plat = { glad: true }, d = (x, y, z, m, yaw = 0, o = laag) => this.doos(x, y, z, m, yaw, o), l = z1 - z0 + 1; if (moe()) yield; d(0, -.25, 0, [x1 - x0 + 1, .5, z1 - z0], 0, plat); d(0, h + .20, 0, [x1 - x0 + 9, .5, l + 8], 0, plat); d(x0 - .20, h / 2, 0, [.5, h + 1, l], 0, muur); if (moe()) yield; d(x1 + .20, h / 2, 0, [.5, h + 1, l], 0, muur); d(0, h / 2, z1 + .22, [x1 - x0 + 1, h + 1, .5], 0, muur);
    /* de achterwand met een gat voor de lift */ const a = L.x - L.b / 2, b = L.x + L.b / 2; d((x0 + a) / 2, h / 2, z0 - .20, [a - x0, h + 1, .5], 0, muur); if (moe()) yield; d((b + x1) / 2, h / 2, z0 - .20, [x1 - b, h + 1, .5], 0, muur); d(L.x, (h + L.h) / 2 + .1, z0 - .20, [L.b, h - L.h + .1, .5], 0, muur); if (moe()) yield; for (const s of [-1, 1]) { if (moe()) yield; d(L.x + s * (L.b / 2 + .13), 1.25, z0 + .06, [.26, 2.5, .24], 0, muur); }
    /* het wrak van de lift: een scheve vloer, een drempel om over te lopen, en dichte wanden */ this.doos(L.x, -.18, z0 - .10 - L.diep / 2, [L.b + .3, .12, L.diep], 0, { ex: .025, ez: -.055, glad: true }); if (moe()) yield; this.net([L.x - 1.1, -.23, z0 - .75, L.x + 1.1, -.11, z0 - .75, L.x - 1.1, .002, z0 + .02, L.x + 1.1, .002, z0 + .02], [0, 2, 1, 1, 2, 3], muur); if (moe()) yield; for (const s of [-1, 1]) { if (moe()) yield; d(L.x + s * (L.b / 2 + .14), 1.2, z0 - .10 - L.diep / 2, [.30, 3, L.diep + .2], 0, muur); } if (moe()) yield; d(L.x, 1.2, z0 - .10 - L.diep - .12, [L.b + .4, 3, .30], 0, muur); d(L.x, 2.45, z0 - .10 - L.diep / 2, [L.b + .4, .30, L.diep], 0, muur);
    /* de twee liftdeuren die open staan */ if (moe()) yield; for (const D of LIFTDEUR) { if (moe()) yield; d(D.open[0], 1.2, D.open[2] + .03, [.86, 2.4, .14], D.open[3], laag); }
    /* de balie, de zijbalie en de kasten erachter */ d((B.x0 + B.x1) / 2, B.h / 2 + .02, B.z, [B.x1 - B.x0 + .24, B.h + .05, B.d + .20]); if (moe()) yield; d(B.x1 - .1, B.h / 2 + .02, B.z - 1.15, [B.d, B.h + .05, 1.7]); d(3.95, 1.35, z0 + .25, [2.5, 2.7, .5]); d(.6, 1.9, z0 + .12, [3.8, 1.9, .24]); if (moe()) yield; d(1.97, .38, -3.0, [.40, .78, .40]); this.paal(.73, 1.0, -3.13, .10, 2.0, laag); d(2.75, 1.32, B.z - .05, [.5, .5, .42]); if (moe()) yield; for (const [x, z, r, k] of [[-.1, B.z + .05, .30, .6], [2.15, B.z + .12, .10, .3], [3.40, B.z, .16, .5]]) { if (moe()) yield; this.paal(x, 1.07 + k / 2, z, r, k, laag); } if (moe()) yield; this.paal(CAM.x, .9, CAM.z - .05, .34, 1.8, laag);
    /* links: het schap tot het plafond, de ladder, zakken en een kist */ d(-5.32, 1.5, .2, [.56, 3.0, 6.3], 0, muur); this.doos(-4.72, 1.4, .85, [.10, 2.95, .52], 0, { ...laag, ez: .19 }); if (moe()) yield; d(-4.62, .22, 2.75, [.50, .44, .66], .2); this.bol(-4.70, .16, 2.2, .24, laag); this.bol(-4.70, .13, -1.9, .20, laag);
    /* de vitrine met het ooglapje, met paaltjes en koord */ if (moe()) yield; const [lx, , lz] = W.lapje, y = -.32, c = Math.cos(y), s = Math.sin(y), P = (u, v) => [lx + u * c + v * s, lz - u * s + v * c]; if (moe()) yield; d(lx, .48, lz, [.80, .96, .80], y); d(lx, 1.28, lz, [.56, .68, .56], y); for (const u of [-.72, .72]) { if (moe()) yield; for (const v of [-.72, .72]) { if (moe()) yield; const [x, z] = P(u, v); this.paal(x, .45, z, .07, .9, laag); } } if (moe()) yield; for (const [u, v, bb, dd] of [[0, .72, 1.44, .06], [0, -.72, 1.44, .06], [.72, 0, .06, 1.44], [-.72, 0, .06, 1.44]]) { if (moe()) yield; const [x, z] = P(u, v); d(x, .40, z, [bb, .80, dd], y); }
    /* rechts: de machine op zijn tafel, de berg boosters, een krat en banden */ if (moe()) yield; const [mx, my, mz] = W.machine; d(mx + .12, my / 2, mz, [.80, my, 1.8]); d(mx, my + .35, mz, [.58, .72, 1.08]); d(3.85, .22, 2.85, [2.2, .46, 1.25], .1); if (moe()) yield; d(4.10, .60, 2.95, [1.35, .44, .60], .1); d(4.16, .98, 2.95, [.75, .42, .40]); d(1.75, .22, .55, [.62, .44, .46], .35); if (moe()) yield; d(1.78, .52, .56, [.40, .16, .34], .6); this.paal(-.3, .20, 3.45, .25, .42, laag); /* de etalage */ for (const [p, q] of [[-5.1, -1.35], [1.55, 5.1]]) { if (moe()) yield; d((p + q) / 2, .30, z1 - .42, [q - p, .62, .82]); d((p + q) / 2, 1.0, z1 - .22, [q - p, .9, .30]); }
    /* wat er laag aan het plafond hangt */ if (moe()) yield; this.bol(-3.3, 2.62, 1.5, .42, laag); for (const [x, q, z, r] of [[-2.7, 2.9, -1.2, .20], [-2.25, 3.05, -1.0, .17], [4.4, 3.0, 2.6, .2], [.5, 3.05, 2.4, .18], [-2.9, 2.72, -2.6, .2], [4.35, 2.57, .75, .2]]) { if (moe()) yield; this.bol(x, q, z, r, laag); } if (moe()) yield; this.doos(3.1, 3.1, .7, [1.05, .9, .10], .5, laag); this.doos(1.9, 2.86, 3.1, [.74, .74, .08], .5, laag);
  }
  // overdag schijnt de zon door de ruiten, 's avonds komt het licht van binnen. Onthoudt hoe het was
  dagen() { const wk = this.wk, L = []; wk.w.traverse(o => { if (o.isDirectionalLight || o.isHemisphereLight) L.push({ o, i: o.intensity, k: o.color.clone(), g: o.groundColor?.clone() }); }); this.lichten = L; const q = wk.felMesh.geometry.attributes, stralen = []; this.fel0 = q.color.array.slice(); wk.w.traverse(o => { if (o.isMesh && o.material.blending === T.AdditiveBlending && o.renderOrder === 5) stralen.push(o); }); this.stralen_ = stralen; this.los0 = wk.los.map(l => l.intensity); }
  licht(avond) {
    if (this.nacht === avond) return; this.nacht = avond; const wk = this.wk, f = avond ? 1 : 0; for (const { o, i, k, g } of this.lichten) { if (o.isHemisphereLight) { o.intensity = i * (f ? .62 : 1); o.color.copy(k); o.groundColor.copy(g); if (f) o.color.lerp(new T.Color('#7a7fa8'), .45); } else if (o.castShadow) { o.intensity = f ? .85 : i; o.color.copy(k); if (f) o.color.set('#7f93d8'); } }
    const { position: p, color: c } = wk.felMesh.geometry.attributes; c.array.set(this.fel0); if (f) for (let i = 0; i < p.count; i++) { const z = p.getZ(i), ruit = z > 4.55 && z < 4.62 && p.getY(i) > 1.1 && Math.abs(p.getX(i) - .1) < .92; if (z > 4.63 || ruit) { const j = i * 3, raam = c.array[j] > .72 && z > 17; const m = raam ? .9 : .10; c.array[j] *= m * (raam ? 1 : .7); c.array[j + 1] *= m * (raam ? .8 : .8); c.array[j + 2] *= m * (raam ? .5 : 1.5); } } c.needsUpdate = true; wk.hemel.material.color.set(f ? '#2a2c46' : '#ffffff'); for (const o of this.stralen_) o.visible = !f; wk.stofjes.material.opacity = f ? .16 : .55; this.g.fog.color.set(f ? '#241f33' : '#e3b27c'); wk.los.forEach((l, i) => { if (i !== 8 && i !== 7) l.intensity = this.los0[i] * (f ? 1.22 : 1); }); if (this.aan) this.S.scene.background = this.g.fog.color;
  }
  // de twee liftdeuren: 0 = dicht, 1 = zoals ze na de klap staan
  deurStand(u, tril = 0) { this.du = u; this.deuren.forEach((w, i) => { const D = LIFTDEUR[i], v = i ? u : Math.min(1, u * 1.15), m = j => mix(D.dicht[j], D.open[j], v); w.position.set(m(0) + tril * Math.sin(this.t * 93 + i * 2) * .012, m(1), m(2) + tril * Math.sin(this.t * 71 + i) * .012); w.rotation.set(m(4), m(3), m(5) + tril * .006 * Math.sin(this.t * 61), 'YXZ'); }); }

  // ---------------- erin en eruit ----------------
  erin(van) {
    const { S } = this, s = S.plekken.s, eerst = this.eerst; this.door = null; this.licht(this.nachts); this.glans.w.visible = this.glans.aan; if (!this.glans.aan) this.g.add(this.glans.w); /* niet weghalen maar verborgen laten hangen: dan zet de tweede kern (kernlijn.js) hem mee klaar, en hapert het niet als Kling glimmend uit de machine komt */ this.fase = eerst ? 'lift' : 'vrij'; this.stilT = this.zwaardT = this.achterT = 0; this.idT = 3; this.idN = 0; const schuld = this.filmpje || this.schuld; this.groet = eerst || schuld ? 0 : 1.2; this.tipT = schuld ? 9 : 0; this.wacht = []; this.klingQ = null; this.qq = null; this.praatT = 0; this.klantT = 0; this.rook.sterk = this.rook0.sterk; this.rook.v = this.rook0.v; this.naarBuiten = false;
    this.cam = null; haalCam(S).then(c => { if (!c || !this.aan) return; this.cam = c; c.neer(this.wer(CAM), 0); c.toon(true); c.kalm(); c.doe(RUST); this.toonbel.geef(c); c.volg(() => S.kling.p, () => this.hoofd); });
    /* een schuwe klant, soms */ const wil = !eerst && !schuld && s.klus && (this.bezoek = (this.bezoek || 0) + 1) % 2 === 1 && this.Klant; if (wil && !this.klant) { try { this.klant = new this.Klant(S, this.g, { plek: { x: -4.38, y: 0, z: -1.05 }, yaw: -Math.PI / 2, soort: 'rond', zaad: 5, zij: .4 }); this.g.updateMatrixWorld(true); } catch (e) { console.warn('klant', e); this.klant = null; } } if (this.klant) this.klant.m.w.visible = !!wil; this.klantAan = !!(wil && this.klant); if (this.klantAan && !this.klantBots) this.klantBots = this.paal(-4.38, .7, -1.05, .30, 1.4, { doorkijk: true, glad: true }); this.klantBots?.setEnabled(this.klantAan);
    if (eerst) this.uitDeLift(); else { this.deurStand(1); if (this.filmpje) this.verslag(); else this.bel(); }
  }
  /* na een filmpje zet het spel de camera altijd naar het zuiden (spel.js, deel 'film'): hier hoort hij gewoon weer achter de held */ film(naam, T_, o) { const k = o.klaar, { praat } = this.S; praat.rij.length = 0; if (praat.nu) praat.weg(); if (this.cam) { this.cam.zin = null; this.cam.doe(RUST); } return super.film(naam, T_, { ...o, klaar: over => { k?.(over); this.camNa = 3; } }); }
  erna(dt) { if (this.camNa > 0) { this.camNa--; const { S } = this, q = S.held.kijk; S.cam.yaw = Math.atan2(q.x, q.z) + Math.PI; S.cam.pitch = .16; } if (this.f) this.snee.uit(); else this.snee.stap(this.S.camera, this.p); }
  eruit() { const { S } = this; this.snee.uit(); this.cam?.toon(false); this.cam = null; S.kling.baan = S.kling.vast = S.kling.kijkt = null; S.geluid.motor(0); S.geluid.muziek?.(0); }
  bel() { const { S } = this; if (kl(S, 'Y08', .32, {}) || S.klank?.kan('Y08')) return; for (const [f, n] of [[2349, 0], [2637, .13], [2349, .30]]) noot(S, f, .6, .035, { soort: 'sine', na: n, los: .95, op: .002 }); }
  glim() { this.glans.w.position.set(0, 0, 0); this.glans.begin(170, () => { const { S } = this; if (!S.riool.film && !S.praten.bezig && !S.praat.nu && !S.pauze) S.praat.zeg(KLINGS.glans[1], KLINGS.glans[2], { voor: 0 }); }); }

  // ---------------- praten ----------------
  // een regel van Cam, los: hij beweegt mee, en Kling zegt eventueel iets terug. Geeft de zin terug
  zegt(z, terug = !this.f) { const { S } = this; if (this.klingQ) { S.praat.rij = S.praat.rij.filter(q => q !== this.klingQ); this.klingQ = null; } let q; if (this.cam) { this.cam.zin = null; q = this.cam.speel(z); } else q = S.praat.zeg(z.t, 'kameleon', { wie: 'kameleon', voor: 5 }); if (terug && z.k) this.klingQ = S.praat.zeg(z.k[0], z.k[1], { naar: z.k[2] }); /* tegen Cam, of tegen de held */ this.stilT = 0; this.idT = 2.5; return q; }
  zegLos([, t, soort], o) { return this.S.praat.zeg(t, soort, { voor: 4, ...o }); }
  // een gesprek in een filmpje: regels met een camerastandpunt (shot) en een plek voor Kling (kling)
  gesprek(naam, L, { voor = 0, start, loop = null, klaar }) {
    this.shot = L[0].shot; this.shotT = 0; this.klingBij = L[0].kling || 'schouder'; this.kp.copy(this.lok(this.S.kling.p)); const { S } = this; this.spreek = { L, na: voor, bezig: false }; start?.();
    this.film(naam, 240, { na: .9, baas: { cam: (t, P, K) => { const [p, l, f] = SHOT[this.shot](this.shotT, this); this.kader(P, K, p, l); return f; }, naamAan: false }, wat: () => loop?.() || { ...NIETS, blokY: BIJ.yaw, blik: BIJ.yaw }, klaar: over => { S.praten.stop(); this.spreek = null; S.kling.baan = S.kling.kijkt = null; if (over) { if (S.praat.nu) S.praat.weg(); if (this.cam) this.cam.zin = null; } this.camRust(); klaar(over); } });
  }
  naarShot(n) { if (n && n !== this.shot) { this.shot = n; this.shotT = 0; } }
  regels(L) { return L.map(([z, shot, kling, meer, na]) => { const cam = !Array.isArray(z), doe = () => { this.naarShot(shot); if (kling) this.klingBij = kling; if (!cam && this.cam) this.cam.doe({ kijk: null }); meer?.(); }; return cam ? { wie: 'kameleon', t: z.t, cam: z, doe, na: na ?? .32, shot, kling } : { wie: HELD.has(z[0]) ? 'held' : 'kling', t: z[1], soort: z[2], naar: z[3], doe, na: na ?? .30, shot, kling }; }); }
  kader(P, L, p, l) { const o = this.OFF; P.set(p[0] + o.x, p[1] + o.y, p[2] + o.z); L.set(l[0] + o.x, l[1] + o.y, l[2] + o.z); }
  camRust() { if (this.cam) { this.cam.doe({ ...RUST, prooi: null, kijk: null }); this.idT = 3; } }
  stil() { return false; }

  // ---------------- uit de lift: rook, een deur die klemt, en Cam die het al zag aankomen ----------------
  uitDeLift() {
    const K = KENNIS, L = this.regels([[K.ding, 'camver', 'uitlift'], [K.alles, 'cammidden', 'uitlift'], [TERUG.some, 'samenlift', 'uitlift', () => this.S.kling.voel('stiekem', 3)], [K.deur, 'cammidden', 'uitlift']]); /* eerst slaat hij zelf op zijn belletje, en dan pas zegt hij iets */ L[0].wacht = BELDUUR; L.unshift({ doe: () => { this.naarShot('camver'); this.klingBij = 'uitlift'; this.cam?.doe({ gez: 'strak', L: 'balie', R: 'balie', kop: [.10, -.10, -.10], lijf: [.09, 0, 0] }); this.toonbel.sla(); } }); L[0].shot = 'lift'; this.deurStand(0); this.liftT = 0; this.kwam = false;
    this.gesprek('winkelin', L, { voor: 4.5, start: () => { this.S.kling.p.copy(this.wer(v3(-3.2, 1.2, -5.6))); this.kp.set(-3.2, 1.2, -5.6); this.klingBij = 'inlift'; }, loop: () => this.loopEruit(), klaar: over => { this.fase = 'vrij'; this.cam?.tafel?.stopBel(); this.deurStand(1); this.S.held.wereld; const p = this.p; if (over || Math.hypot(p.x - UIT.x, p.z - UIT.z) > .8) this.zetHeld({ ...UIT, yaw: 1.75 }); this.rook.sterk = this.rook0.sterk; this.rook.v = this.rook0.v; this.tipT = 6; } });
  }
  loopEruit() { const t = this.liftT, p = this.p, kijk = Math.atan2(CAM.x - p.x, CAM.z - p.z), uit = p.z > -3.0, doel = uit ? UIT : { x: -3.42, z: -2.7 }, dx = doel.x - p.x, dz = doel.z - p.z, l = Math.hypot(dx, dz); if (t < 2.35 || this.kwam) return { ...NIETS, blokY: t < 2.35 ? 0 : kijk, blik: t < 2.35 ? 0 : kijk }; if (l < .18 && uit || t > 9) { this.kwam = true; return { ...NIETS, blokY: kijk, blik: kijk }; } const k = uit ? klem(l * 1.1, .26, .42) : .42; return { x: dx / l * k, z: dz / l * k, blokY: Math.atan2(dx, dz) }; }
  liftDeur(dt) {
    const { S } = this, G = S.geluid, was = this.liftT, t = this.liftT += dt, op = q => was < q && t >= q, spring = u => 1 - Math.exp(-u * 5) * Math.cos(u * 13); let u = 0, tril = 0; if (t > .95) u = .16 * glad(.95, 1.25, t); if (t > 1.25 && t < 1.95) tril = .6 + .4 * Math.sin(t * 24); if (t > 1.95) { u = .16 + .84 * spring((t - 1.95) * 1.25); tril = .5 * Math.exp(-(t - 1.95) * 4); } if (this.du < 1 || t < 4) this.deurStand(Math.min(1.04, u), tril);
    const nu = S.klank?.kan('Y22'); if (op(.35)) kl(S, 'Y03', .28, { toon: .8, wissel: 0 }, () => ding(S, 1, 1)); if (op(.95)) kl(S, 'Y22', .48, { wissel: 0 }, () => G.slip(.25, .3)); if (op(1.25) && !nu) G.kraak(.4); if (op(1.95)) { if (!nu) { G.klap(.55); G.blik(.5); } this.schud(.14); } if (op(2.05)) kl(S, 'Y23', .30, { wissel: 0 }); if (op(2.35) && !nu) boing(S, .5); if (op(2.7)) S.kling.voel('rol', 1.2); this.rook.sterk = this.rook0.sterk + .55 * glad(1.9, 2.2, t) * (1 - glad(3.4, 6.5, t)); this.rook.v = this.rook0.v + .30 * glad(1.9, 2.1, t) * (1 - glad(2.6, 5, t));
  }

  // ---------------- het klusje ----------------
  klus() {
    const K = KENNIS, { S } = this; this.zetHeld(BIJ); this.gesprek('klus', this.regels([[TERUG.werk, 'samenbij', 'naast'], [K.werk, 'camoog', 'testR'], [K.naam, 'camoog', 'testL', null, .5], [TERUG.bloem, 'camkling', 'om', () => S.kling.voel('gewoon', 3)], [K.roos, 'camdicht', 'naast', null, .7], [K.tuin, 'camlinks', 'om'], [TERUG.wie, 'heldbij', 'naast', null, .9], [K.dochter, 'camstil', 'naast', () => S.kling.voel('ernst', 5), 1.5], [K.spin, 'camkling', 'omsnel', () => S.kling.voel('stiekem', 5)], [TERUG.tel, 'camkling', 'achter', () => S.kling.voel('ernst', 3)], [K.tel, 'camdicht', 'om'], [K.klus, 'camlinks', 'omsnel'], [K.schommel, 'camdicht', 'naast', null, .7], [TERUG.held, 'heldbij', 'naast', null, .5], [TERUG.blijft, 'heldbij', 'naast', null, .6], [K.tomaat, 'camdicht', 'omsnel', () => this.cam?.doe({ actie: 'schud' })]]),
      { voor: .5, klaar: over => { S.plekken.bewaar({ klus: true }); this.fase = 'vrij'; S.kling.p.copy(this.wer(v3(.1, 1.7, -.6))); if (!over) this.zegLos(TERUG.weg, { voor: 1 }); this.tipT = 9; } });
  }
  // ---------------- 's avonds: zijn tuin is veilig, en hij betaalt ----------------
  // hij wist het van de grote spin. Dan vertelt de held wat er in de webben hing, en is het even echt. Daarna telt hij je geld uit
  verslag() {
    const V = VERSLAG, H = HELDZEGT, { S } = this, zei = z => [0, ...z.k], bij = () => this.klingPlek(this.kp); /* bij een ander beeld staat Kling meteen op zijn plek: hij vliegt nooit voor de camera langs */ this.zetHeld(BIJ); this.telT = null; this.gesprek('verslag', [...this.regels([[V.groot, 'camdicht', 'langs', () => bij()], [zei(V.groot), 'klingbij', 'naast', () => { bij(); S.kling.voel('schrik', 3); S.kling.schud = .8; }, .4], [H.spin, 'samenbij', 'naast', null, .4], [V.nooit, 'camoog', 'testkort', null, .45], [H.webben, 'heldbij', 'naast', () => { bij(); S.kling.voel('ernst', 14); }, 1.1], [V.radio, 'camstil', 'naast', null, 1.5], [H.stil, 'heldbij', 'naast', null, .7], [V.schommel, 'camdicht', 'naast', null, .5], [zei(V.schommel), 'klingbij', 'naast', null, .6], [V.tomaat, 'camlinks', 'langs', () => bij()], [V.geld, 'camdicht', 'langs', null, .35]]), { doe: () => this.telUit() }, { ...this.regels([[REGELS.betaald[0], 'geef', 'achter', () => { kl(S, 'Y27', .34, {}, () => kassa(S, 1)); }, 1.1]])[0], wacht: 3.05 }],
      { voor: .5, klaar: over => { const c = this.cam; this.telT = null; S.fig.filmKijk = null; if (c) { c.acts = []; c.mun = { hand: -1, stapel: 0 }; } if (S.kijkje) { S.plekken.menu(); return; } if (!S.plekken.s.cam) { S.plekken.bewaar({ cam: true }); S.geld.verdien(LOON); } this.barGezegd = false; this.fase = 'vrij'; this.stilT = this.tipT = this.groet = 0; S.kling.p.copy(this.wer(v3(.1, 1.7, -.6))); } });
  }
  telUit() { const { S } = this, c = this.cam; this.naarShot('munt'); this.klingBij = 'achter'; this.telT = 0; if (c) { c.zin = null; c.rammel(1.2); c.deal('munten', 3); } kl(S, 'Y25', .32, {}, () => S.geluid.blik(.16)); }
  // elke munt die in zijn hand valt, op dezelfde tellen als deal() in kameleon.js
  tel(dt) { if (this.telT === null || this.telT === undefined) return; const { S } = this, was = this.telT, t = this.telT += dt; for (let i = 0; i < 3; i++) { const q = .88 + .72 * i + (i === 2 ? .30 : 0); if (was < q && t >= q) kl(S, 'Y26', .30, { toon: 1 + .04 * i }, () => { noot(S, 2300 + 90 * i, .35, .04, { soort: 'sine', los: .95, op: .002 }); noot(S, 3650 + 70 * i, .22, .022, { soort: 'sine', los: .95, op: .002, na: .015 }); }); } }
  // waar Kling hangt tijdens een gesprek, in maten van de winkel
  klingPlek(uit) {
    const t = this.t, b = this.klingBij, w = v => v * .04, p = this.p; if (this.oogtest.aan) return this.oogtest.plek(uit); if (b === 'inlift') { const a = this.liftT; if (a < 3.0) uit.set(-3.05, 1.25 + w(Math.sin(t * 3)), -5.55); else { const u = glad(3.0, 4.6, a); uit.set(mix(-3.05, -2.95, u) + .16 * Math.sin(a * 5.2) * (1 - u * .8), mix(1.25, 1.66, u) + .08 * Math.sin(a * 4), mix(-5.55, -1.75, u)); } }
    else if (b === 'uitlift') uit.set(-2.62 + w(Math.sin(t * 1.3)), 1.68 + w(Math.sin(t * 2.1)), -2.42 + w(Math.sin(t * 1.7))); else if (b === 'naast') uit.set(.42 + w(Math.sin(t * 1.3)), 1.66 + w(Math.sin(t * 2.1)), -.92 + w(Math.sin(t * 1.7))); else if (b === 'achter') uit.set(2.02 + w(Math.sin(t * 1.1)), 1.62 + w(Math.sin(t * 1.9)), -2.92 + w(Math.sin(t * 1.4))); else if (b === 'langs') { /* achter Cam langs, van de ene kant naar de andere: nooit voor zijn gezicht */ const a = 1.42 * Math.sin(t * .95 - 1.2); uit.set(CAM.x - .04 + .74 * Math.sin(a), 1.68 + .20 * Math.cos(a) + w(Math.sin(t * 2.1)), CAM.z + .06 - .44 * Math.cos(a)); }
    else if (b === 'om' || b === 'omsnel') { /* met opzet om Cams hoofd: vlak langs zijn neus (langzaam), achterlangs (vlug), en af en toe over hem heen. Een van zijn ogen gaat steeds mee */ const H = this.omH ??= v3(); if (this.cam) this.lok(this.camHoofd, H); else H.set(CAM.x, 1.47, CAM.z); const a = this.rondA = (this.rondA ?? 2.6) - this.dt_ * mix(1.05, 2.5, glad(.5, -.7, Math.cos(this.rondA ?? 2.6))) * (b === 'omsnel' ? 1.7 : 1), voor = klem(Math.cos(a), 0, 1), op = .03 + .15 * Math.sin(a * .73 + .6), over = glad(.55, .95, Math.sin(a / 3 + .4)) * (1 - voor * .4), r = mix(.62, .50, voor) * (1 - .55 * over); uit.set(H.x + Math.sin(a) * r, H.y + op + .36 * over + .05 * (1 - voor), H.z + .06 + Math.cos(a) * r * .96); } else if (b === 'rond') { this.rondA = (this.rondA ?? 2.6) - this.dt_ * 1.15; const a = this.rondA; uit.set(CAM.x + Math.sin(a) * .80, 1.62 + .16 * Math.sin(a * 1.7), CAM.z + .18 + Math.cos(a) * .66); } else uit.set(p.x - .7, 1.7, p.z); return uit;
  }

  // ---------------- wat je kunt doen ----------------
  punten() {
    const { S } = this, bied = (id, tekst, x, y, z, r, doe) => S.doen.bied({ id, tekst, p: this.wer(v3(x, y, z)), r, doe: () => { this.stilT = 0; doe(); } }), klus = S.plekken.s.klus, schuld = this.schuld, [mx, my, mz] = W.machine;
    bied('balie', klus && !schuld ? 'Sell' : 'Talk', 1.25, 1.35, -1.6, 1.55, () => !klus ? this.klus() : schuld ? this.verslag() : this.verkoop()); bied('lapje', S.geld.geld >= PRIJS && !S.plekken.s.lapje ? 'Buy the eyepatch' : 'Look at the eyepatch', W.lapje[0], 1.35, W.lapje[2], 2.1, () => this.lapje()); bied('was', 'Clean Kling', mx - .5, my + .45, mz, 1.75, () => this.wasKling());
    bied('cel', 'Ask about the fuel cells', 3.3, 1.4, -1.7, 1.25, () => this.zegt(kies('cellen'))); bied('mes', 'Ask about the blades', -.55, 1.4, -1.7, 1.25, () => this.zegt(kies('messen'))); bied('booster', 'Ask about the boosters', 3.75, 1.0, 2.4, 1.6, () => this.zegt(kies('booster'))); bied('lift', 'Look at the lift', W.lift.x, 1.45, W.lift.z + .1, 1.5, () => this.zegLos(KLINGS.lift)); bied('weg', 'Leave', .1, 1.35, 4.45, 1.55, () => this.weg());
    if (this.klantAan) { const h = this.klant.hoofd; bied('klant', 'Talk to the customer', h.x, h.y + .15, h.z, 1.7, () => { this.klantT = 4.5; this.klant.praat(true); S.kling.blik.wie.mens = uit => { const k = this.aan && this.klant?.hoofd; return k ? this.wer(uit.set(k.x, k.y, k.z), uit) : null; }; S.praat.zeg(this.klant.zin(), 'mens', { wie: 'mens', voor: 4 }); this.klantZei = true; }); }
  }
  verkoop() { if (!this.koop.iets) { this.zegt(kies('niets')); return; } this.koop.begin(); }
  naKoop(g, over) { this.zetHeld({ ...BIJ }); if (over) this.zegt(kies('betaald'), false); }
  // het ooglapje: hij kost belachelijk veel. Heb je het toch, dan is het van jou (S.plekken.s.lapje)
  lapje() {
    const { S } = this, z = S.geld.geld >= PRIJS && !S.plekken.s.lapje ? kies('koop') : kies('lapje'), koop = z.id === 'W54'; if (koop && S.geld.betaal(PRIJS)) S.plekken.bewaar({ lapje: true }); if (!koop && this.gezienLap) { this.zegt(z); return; } this.gezienLap = true; const L = this.regels([[z, 'lapje', 'lapje'], ...(koop ? [[KENNIS.verkocht, 'camver', null]] : []), ...(z.k ? [[[0, z.k[0], z.k[1], z.k[2]], 'lapje', null]] : [])]); this.gesprek('lapje', L, { voor: .35, loop: () => { const p = this.p, a = Math.atan2(W.lapje[0] - p.x, W.lapje[2] - p.z); return { ...NIETS, blokY: a, blik: a }; }, klaar: () => { this.stilT = 0; } });
  }
  wasKling() {
    const { S } = this, eerst = this.was.keer === 0; if (this.glans.aan) { this.zegt(kies('alglans')); return; } if (!eerst) { if (S.geld.aantal('bout') >= 5) { S.geld.verkoop('bout', 5); S.geld.betaal(5); } else if (!S.geld.betaal(5)) { this.zegt(kies('geenbout')); return; } } this.was.begin(eerst);
  }
  naWas(n, over) { this.stilT = 0; this.wacht = [{ t: over ? .6 : 1.0, f: () => this.zegt(n === 1 ? kies('schoon') : kies(n % 2 ? 'schoon' : 'was')) }]; if (n === 1) this.wacht.push({ t: 6.5, f: () => { if (!this.S.praat.nu) this.zegLos(KLINGS.was2, { voor: 0 }); } }); }
  weg() {
    const { S } = this, P = S.plekken, s = P.s, nacht = this.nachts; if (this.naarBuiten) return; if (!s.klus || this.schuld) { this.raad(); return; } this.naarBuiten = true; this.bel(); if (!S.praat.nu) this.zegt(kies('weg')); if (!s.spin) { this.verder(); return; }
    /* de eerste keer naar buiten na je geld: 'cam', dan zeggen ze dat het nu tijd is voor de bar (staddeur.js) */ const bar = nacht && !this.barGezegd && !s.kroeg && !(s.geweest || []).includes('kroeg'); this.barGezegd = true;
    P.over(() => { this.uit(); /* stoppen en verder spelen: buiten, en niet weer in de winkel */ if (P.reeks) P.bewaar({ waar: !s.kooi ? 'stadavond' : !s.plan ? 'uitkooi' : !s.dak ? 'missie' : !s.schot ? 'kanon' : 'wrak' }); S.stad.begin(nacht ? 'avond' : 'middag', S.stad.bijWinkel(), bar ? 'cam' : undefined); }, S.stad.g ? '' : 'Loading');
  }
  raad() { const { S } = this, k = !S.plekken.s.klus ? 'raad0' : this.schuld ? 'raad4' : this.koop.iets && (this.raadN = (this.raadN || 0) + 1) % 2 ? 'raad2' : !S.plekken.s.spin && !this.gezien.has('raad1') ? 'raad1' : 'raad3'; this.gezien.add(k); this.zegLos(KLINGS[k]); if (k === 'raad0' || k === 'raad2' || k === 'raad4') this.wijs(v3(CAM.x, 1.4, -1.9), 3, .5); else if (k === 'raad1') this.wijs(v3(.1, 1.3, 4.2), 3, .5); return true; }

  // ---------------- elk beeld ----------------
  held(e) { if ((e.t === 'slag' || e.t === 'steek' || e.t === 'stoot' || e.t === 'klap') && !this.f) { this.stilT = 0; if (this.klantAan && Math.hypot(this.p.x + 4.38, this.p.z + 1.05) < 3) this.klant.schrik(2.5); if (this.zwaardT <= 0 && this.S.praat.nu?.wie !== 'kameleon') { this.zwaardT = 7; this.zegt(kies('zwaard')); } } }
  beeld(dt) {
    this.dt_ = dt; const { S } = this, h = S.held.pos(), p = this.p, c = this.cam, f = this.f; this.hoofd.set(h.x, h.y + .62, h.z); this.camHoofd.set(CAM.x + this.OFF.x, 1.52, CAM.z + this.OFF.z + .1); this.wk.stap(dt); this.shotT += dt; if (f?.naam === 'winkelin') this.liftDeur(dt); lu(S, 'Y20', .24, {}); this.was.stap(dt); this.koop.stap(dt); this.tel(dt); this.toonbel.stap(dt);
    /* het gesprek begint als Cam er is (hoogstens een paar tellen wachten) */ const q = this.spreek; if (q && !q.bezig && f && f.t > q.na && (this.cam || f.t > q.na + 6)) { q.bezig = true; S.praten.begin(q.L, { klaar: () => { if (this.f) this.f.t = this.f.T; } }); } if (this.cam) this.cam.zicht = f && q && !/^(samen|held|kling|lift|lapje|camstil|munt)/.test(this.shot) ? this.zichtC ??= () => S.camera.position : null; const z = S.praten.zin, pq = S.praten.q; if (z?.cam && pq && pq !== this.qq) { this.qq = pq; if (c) meepraten(c, z.cam, pq); } this.oogtest.stap(dt); const test = this.oogtest.aan; if (f && q && this.f === f) { const d = this.klingD ??= v3(); if (this.klingBij === 'lapje') d.set(W.lapje[0] + .47, 1.36 + .03 * Math.sin(this.t * 2), W.lapje[2] - .52); else this.klingPlek(d); this.kp.lerp(d, 1 - Math.exp(-(test ? 16 : /^om/.test(this.klingBij) ? 11 : this.klingBij === 'rond' ? 6 : 4) * dt)); S.kling.baan = { p: this.wer(this.kp, this.kw ??= v3()), tol: 0, rug: test ? this.oogtest.rug : 0 }; /* hij kijkt naar Cam, naar de held als hij het tegen hem heeft, en nooit naar ons (klingblik.js) */ S.kling.kijkt = test ? this.oogtest.w[0] : this.klingBij === 'lapje' && z?.wie !== 'kling' ? this.wer(this.lp_ ??= v3(W.lapje[0], 1.3, W.lapje[2]), this.lw_ ??= v3()) : z || this.klingBij === 'inlift' ? null : this.camHoofd; }
    /* 's avonds kijkt de held wie er praat echt aan */ if (f?.naam === 'verslag' && S.fig) S.fig.filmKijk = z?.wie === 'kling' ? S.kling.p : this.camHoofd;
    if (c) { const a = Math.atan2(p.x - CAM.x, p.z - CAM.z), wil = f?.naam === 'was' ? .42 : klem(Math.abs(a) > 2 ? 0 : a * .45, -.36, .36); this.cy = mix(this.cy ?? 0, wil, 1 - Math.exp(-2.2 * dt)); c.zet(this.wer(CAM, this.cw ??= v3()), this.cy, 0); if (!f) this.camVrij(c, dt); c.stap(dt, S.camera); }
    if (this.klantAan) { this.klantT -= dt; if (this.klantT < 0 && this.klant.praten) this.klant.praat(false); this.klant.stap(dt, p); }
    /* de rook bij de lift trekt weg zodra je vrij rondloopt, anders hangt hij voor de camera */ if (!f) this.rook.sterk += (this.rook0.sterk * .3 - this.rook.sterk) * (1 - Math.exp(-.5 * dt)); if (f || S.praten.bezig) return; this.punten(); this.vrij(dt, p);
  }
  // zolang er niets is, doet Cam kleine dingen: krabben, trommelen, een tong die even naar buiten schiet
  camVrij(c, dt) {
    if (c.zin || (this.idT -= dt) > 0) return; const L = [{ L: 'balie', R: 'trommel', gez: 'strak' }, { L: 'balie', R: 'pet', gez: 'denk', kop: [-.04, .05, .10] }, { actie: 'lik', gez: 'lach' }, { L: 'wrijf', R: 'wrijf', gez: 'sluw', kop: [.04, 0, .06] }, { gez: 'sluw', actie: 'knipoog', lijf: [.14, 0, 0] }, { L: 'balie', R: 'geld', gez: 'denk', kop: [.02, -.05, -.08] }, { actie: 'rammel', L: 'bak', R: 'bak', gez: 'keur', kop: [.12, 0, .05] }, { actie: 'zucht', gez: 'zucht', L: 'balie', R: 'balie' }]; if (this.idRust) { this.idRust = false; c.doe(RUST); this.idT = 2.5 + Math.random() * 3.5; } else { c.doe(L[this.idN++ % L.length]); this.idRust = true; this.idT = 1.8 + Math.random() * 1.6; }
  }
  // wat Cam uit zichzelf zegt als je rondloopt
  vrij(dt, p) {
    const { S } = this, stil = !S.praat.nu && !S.praat.rij.length, s = S.plekken.s; this.zwaardT -= dt; this.achterT -= dt; if (this.wacht.length && (this.wacht[0].t -= dt) <= 0) this.wacht.shift().f();
    /* je komt vertellen dat zijn tuin veilig is: vlak bij de toonbank begint het vanzelf, en tot dan zegt Cam niets uit zichzelf */ if (this.schuld) { if (Math.hypot(p.x - BIJ.x, p.z - BIJ.z) < 1.9 && (this.cam || this.t > 6) && S.held.opGrond) { this.verslag(); return; } if (this.tipT > 0 && (this.tipT -= dt) <= 0 && stil) { this.tipT = 14; this.raad(); } return; }
    if (this.groet > 0 && (this.groet -= dt) <= 0) { const n = this.begroet = (this.begroet || 0) + 1; this.zegt(kies(this.nachts && n % 3 ? 'avond' : 'binnen')); return; }
    if (this.tipT > 0 && (this.tipT -= dt) <= 0 && stil) { if (!s.klus) this.zegLos(KLINGS.raad0, { voor: 0 }); return; }
    if (!stil) { this.stilT = 0; return; } const achter = p.z < -2.25 && p.x > -.6; if (achter && this.achterT <= 0) { this.achterT = 14; this.zegt(kies('achter')); return; }
    /* hij houdt je in de gaten: loop je naar een rek of een hoek, dan schiet er een oog naar je toe */ if (Math.hypot(p.x - CAM.x, p.z - CAM.z) > 4.1 && !achter && this.groet <= 0) { this.loerT = (this.loerT ?? 26) + dt; this.loerN = (this.loerN || 0) + dt; if (this.loerN > 2.2 && this.loerT > 34) { this.loerT = this.loerN = 0; this.zegt(kies('loer')); return; } } else this.loerN = 0;
    if (this.klantAan && this.klantZei && this.klantT < -.6) { this.klantZei = false; if (!this.gezien.has('klant')) { this.gezien.add('klant'); this.zegt(kies('klant')); return; } }
    this.stilT += dt; if (this.stilT > 38) { this.stilT = 0; this.zegt(kies('lang')); }
  }
}
