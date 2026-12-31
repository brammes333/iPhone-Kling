// De basis van elke nieuwe plek waar je kunt spelen (S.plek = de plek waar je nu bent, of null): het huis onder de brug, de lift, de winkel, de tuin en de grot. Net als de stad (stadspel.js) en de kuil (spinspel.js) ligt zo'n plek ver weg in de wereld (OFF).
// Binnen de plek telt alles vanaf het eigen midden. Een plek maakt zelf: maak(g) het beeld en de botsvormen, start waar je begint, en verder wat hij nodig heeft (stap, na, held, raad, film). De volgorde van de plekken staat in plekken.js.
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { CFG, V } from './fysica.js';
import { gloedTextuur } from './effecten.js';
import { Klus } from './knip.js';
import { invoer } from './besturing.js';
import { Vastnet } from './vastnet.js';
const GROEP = 0x0008ffff, $id = i => document.getElementById(i), nul = () => ({ x: 0, z: 0, wacht: true });

export class PlekSpel {
  // id = de naam in plekken.js. off = waar hij in de wereld ligt, ver = hoe ver je er kunt kijken
  constructor(S, id, { off, ver = 400 }) { this.S = S; this.id = id; this.OFF = off; this.ver = ver; this.aan = false; this.tempo = 1; this.ringen = []; this.gezien = new Set(); this.keer = {}; this.f = null; this.t = 0; this.rustT = 0; this.losNet = new Vastnet(); }

  // ---- zelf invullen ----
  get start() { return { x: 0, y: 0, z: 0, yaw: 0 }; }      // waar je begint, in maten van de plek (y = de grond)
  maak(g) {}                                                 // een keer: het beeld in g en de botsvormen (doos, bol, paal, net, vloer). Liefst in hapjes: *maak(g) met yield tussen de stukken (knip.js), dan kan het tijdens het spelen (achtergrond.js). Komt er later nog iets uit een bestand, zet die belofte dan in this.halen
  erin(van) {}                                               // elke keer als je hier begint. van = 'film' als er alleen naar een film gekeken wordt
  eruit() {}                                                 // elke keer als je weggaat: alles terugzetten wat je aan de held, Kling of de lampen veranderde
  beeld(dt) {}                                               // elk beeld, na de natuurkunde en voor de houding van de held. dt in slow motion
  erna(dt, dtEcht) {}                                        // elk beeld, na de houding van de held
  raad() {}                                                  // je vraagt Kling om raad
  held(e) {}                                                 // wat de held doet (held.ev)
  wereld(e) {}                                               // wat er in de wereld gebeurt (wereld.ev)
  stil() { return false; }                                   // true = de stick en de knoppen doen even niets (een gesprek)
  camera(t, P, L) { return 50; }                             // in een film: zet P (de camera) en L (waar hij heen kijkt) in WERELDmaten, geef de beeldhoek terug

  // ---- bouwen ----
  // het bouwen is een klus in hapjes (knip.js): op de achtergrond gaat er elk beeld een hapje door, bouw() doet de rest in een keer
  bouwwerk() { return this.bouw_K ??= new Klus(this.bouwen()); }
  get gebouwd() { return !!this.bouw_K?.klaar; }
  bouw() { this.bouwwerk().alles(); }
  *bouwen() {
    const { S } = this, g = this.g = new T.Group(); g.visible = false; g.position.copy(this.OFF); S.scene.add(g); this.lijf = S.world.createRigidBody(S.RAP.RigidBodyDesc.fixed().setTranslation(this.OFF.x, this.OFF.y, this.OFF.z)); { const m = this.maak(g); if (m?.next) yield* m; } yield; g.traverse(o => { if (o.isDirectionalLight && o.castShadow && o.shadow.mapSize.x > 2048) o.shadow.mapSize.set(2048, 2048); }); g.updateMatrixWorld(true);
    this.ring = new T.Group(); const groen = new T.MeshBasicMaterial({ color: new T.Color('#8dffa0').multiplyScalar(1.8), toneMapped: false, fog: false }); this.ring.add(new T.Mesh(new T.TorusGeometry(.27, .05, 8, 28), groen)); this.ring.visible = false; this.ringS = 0; S.scene.add(this.ring);
  }
  // botsvormen, in maten van de plek. doorkijk = de camera gaat erdoorheen, glad = de haak pakt hem niet, klim: false = daar klimt hij niet tegenop (voor binnen: anders trekt hij zich langs een muur door het plafond heen; een plek met this.binnen heeft dat overal), lijf = op een eigen (bewegend) lijf in plaats van de vaste grond
  bots(d, { doorkijk = false, glad = false, klim = !this.binnen, lijf = this.lijf, wrijving = .9 } = {}) { const { RAP, world } = this.S, C = RAP.CoefficientCombineRule, c = world.createCollider(d.setFriction(wrijving).setFrictionCombineRule(C.Min).setRestitution(0).setRestitutionCombineRule(C.Max).setCollisionGroups(GROEP), lijf); if (doorkijk) c.doorkijk = true; if (glad) c.gladde = true; if (!klim) c.rijdt = true; return c; }
  doos(x, y, z, [b, h, d], yaw = 0, o = {}) { const q = new T.Quaternion().setFromEuler(new T.Euler(o.ex || 0, yaw, o.ez || 0, 'YXZ')); return this.bots(this.S.RAP.ColliderDesc.cuboid(b / 2, h / 2, d / 2).setTranslation(x, y, z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }), o); }
  bol(x, y, z, r, o) { return this.bots(this.S.RAP.ColliderDesc.ball(r).setTranslation(x, y, z), o); }
  paal(x, y, z, r, h, o) { return this.bots(this.S.RAP.ColliderDesc.cylinder(h / 2, r).setTranslation(x, y, z), o); }
  net(p, ix, o) { return this.bots(this.S.RAP.ColliderDesc.trimesh(new Float32Array(p), new Uint32Array(ix)), o); }
  // een vloer met bobbels: een rooster van n bij m over hoog(x, z)
  vloer(x0, z0, x1, z1, n, m, hoog, o) { const p = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * j / m; p.push(x, hoog(x, z), z); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ix.push(a, c, b, b, c, c + 1); } return this.net(p, ix, o); }
  // iets wat zelf beweegt (een platform, een deur): zet hem elke natuurkundestap met lijf.setNextKinematicTranslation, in WERELDmaten
  bewegend(x, y, z) { return this.S.world.createRigidBody(this.S.RAP.RigidBodyDesc.kinematicPositionBased().setTranslation(x + this.OFF.x, y + this.OFF.y, z + this.OFF.z)); }

  // ---- maten ----
  lok(p, uit = v3()) { return uit.set(p.x - this.OFF.x, p.y - this.OFF.y, p.z - this.OFF.z); }
  wer(p, uit = v3()) { return uit.set(p.x + this.OFF.x, p.y + this.OFF.y, p.z + this.OFF.z); }
  // waar de held staat (zijn voeten), in maten van de plek
  get p() { const q = this.S.held.pos(); return v3(q.x - this.OFF.x, q.y - this.OFF.y - CFG.zweefhoogte, q.z - this.OFF.z); }
  grondOnder(x, y, z, l = 6) { const { S } = this, r = S.world.castRay(new S.RAP.Ray({ x: x + this.OFF.x, y: y + 1.2 + this.OFF.y, z: z + this.OFF.z }, { x: 0, y: -1, z: 0 }), l, true, undefined, undefined, undefined, S.held.lijf); return r ? y + 1.2 - r.timeOfImpact : y; }

  // ---- erin en eruit ----
  begin(van) {
    this.bouw(); const { S } = this; if (S.riool.film) S.riool.filmUit(S.held, true); S.plek = this; this.losNet.leeg(); this.gezien.clear(); this.keer = {}; this.t = this.rustT = 0; this.tempo = 1; this.zet(true); S.held.levenVol(); this.zetHeld(this.start); if (!this.warm_) { this.warm_ = true; if (!S.achter?.klaar(this.id)) this.warm(); } this.erin(van);
  }
  // zet de held ergens neer, in maten van de plek. Dat is meteen de plek waar hij terugkomt
  zetHeld({ x, y, z, yaw = 0 }) { const { S, OFF } = this, h = S.held, q = { x: x + OFF.x, y: y + OFF.y, z: z + OFF.z }; this.veilig = { x, y, z, yaw }; h.start = { ...q }; h.los(); h.reset(q); h.vrijT = 1; h.kijk = { x: Math.sin(yaw), z: Math.cos(yaw) }; h.front = { ...h.kijk }; h.wereld.ev.push({ t: 'herstart', ...q, yaw }); S.kling.zet(true, v3(q.x + 1.1, q.y + 1.9, q.z + .4)); }
  terugPlek() { const q = this.veilig, w = this.wer(q); return { x: w.x, y: w.y, z: w.z, yaw: q.yaw }; }
  opnieuw(held) { held.vrijT = 1.5; }
  zet(aan) {
    if (aan === this.aan) return; this.aan = aan; const { S } = this, { scene, camera } = S; document.body.classList.toggle('riool', aan || S.riool.aan); $id('tip') && ($id('tip').hidden = aan); S.lock.nu = null; S.baas.wis(); S.verhaal.wis(); S.robWil = undefined; this.g.visible = aan;
    if (aan) { const bol = scene.children.filter(o => o.isMesh && o.renderOrder === -1 && o.geometry?.type === 'SphereGeometry'), licht = scene.children.filter(o => (o.isHemisphereLight || o.isDirectionalLight) && o.visible); this.oud = { start: S.held.start, fog: scene.fog, bg: scene.background, far: camera.far, ringen: S.lock.ringen, uit: [...bol, ...licht].filter(o => o.visible) }; for (const o of this.oud.uit) o.visible = false; scene.fog = this.g.fog || null; scene.background = this.g.fog?.color || null; camera.far = this.ver; S.lock.ringen = this.ringen; }
    else { const o = this.oud; S.held.start = o.start; scene.fog = o.fog; scene.background = o.bg; camera.far = o.far; S.lock.ringen = o.ringen; for (const q of o.uit) q.visible = true; this.oud = null; this.ring.visible = false; S.geluid.stil(); }
    camera.updateProjectionMatrix();
  }
  uit() { if (!this.aan) return; const { S } = this; if (S.riool.film && S.riool.film === this.f) S.riool.film = null; this.f = null; this.tempo = 1; this.eruit(); S.doen.weg(); S.praten.stop(); S.kling.zet(false); this.zet(false); if (S.plek === this) S.plek = null; }
  // klaar hier: door naar de volgende plek van het verhaal (plekken.js)
  verder() { this.S.plekken.verder(this.id); }
  // alles een keer tekenen, ook wat pas later komt: dan hapert het niet halverwege
  warm() { const { S, g } = this, was = [], weg = [], bak = new T.Box3(); for (const o of [...S.scene.children]) { if (o === g || o.isLight) continue; bak.makeEmpty().setFromObject(o); if (!bak.isEmpty() && bak.distanceToPoint(this.OFF) > this.ver) { weg.push(o); S.scene.remove(o); } } g.traverse(o => { if (o.isLight) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); S.gloed.klaarzetten(S.scene, S.camera); S.gloed.teken(S.scene, S.camera, true); for (const [o, a, f] of was) { o.visible = a; o.frustumCulled = f; } for (const o of weg) S.scene.add(o); }

  // ---- de haak ----
  // het richtpunt raakt iets hards. null = hier pakt hij niet, undefined = een gewone muur
  vlak(h) { return h.collider.gladde ? null : undefined; }

  // ---- elk beeld (spel.js roept dit aan) ----
  voor(dt) { if (this.f && this.S.riool.film === this.f) { const f = this.f; f.t += dt; this.S.held.vrijT = Math.max(this.S.held.vrijT, .3); if (f.t >= f.T) this.S.riool.filmUit(this.S.held, false); } }
  // elke natuurkundestap, voor de held: hier beweeg je platforms
  natuur(DT) {}
  stap(dt) { if (!this.aan) return; this.t += dt; this.veiligStap(dt); this.netStap(dt); this.S.praten.stap(dt); this.beeld(dt); }
  // zit hij ergens klem, dan staat hij even later weer op een goede plek (vastnet.js). netMag = mag dat hier nu
  get netMag() { return true; }
  netStap(dt) { const { S } = this, i = invoer, q = this.losNet.stap(dt, S.held, this.p, i.x, i.y, this.netMag && !this.f && !S.riool.film && !S.film.aan && !S.praten.bezig && !S.pauze); if (q) this.zetHeld(q === 'begin' ? this.start : q); }
  na(dt, dtEcht) {
    if (!this.aan) return; const { S } = this; if (!S.don) S.praat.stap(dtEcht); this.erna(dt, dtEcht); S.kling.stap(Math.max(dt, dtEcht * .4), S.camera, !!S.praat.nu && S.praat.nu.wie === 'kling');
    const a = S.doel?.a || (S.held.haak?.soort === 'punt' ? this.ringen.find(r => V.len(V.sub(r.p, S.held.haak.vastPunt)) < .1) : null), r = this.ringen.includes(a) ? a : null; if (r) { this.ring.position.set(r.p.x, r.p.y, r.p.z); this.ring.rotation.y = r.yaw || 0; } this.ringS += ((r ? 1 : 0) - this.ringS) * (1 - Math.exp(-16 * dtEcht)); this.ring.visible = this.ringS > .03; this.ring.scale.setScalar(Math.max(.01, this.ringS * (1.1 + .08 * Math.sin(S.tijd * 9))));
  }
  // de laatste plek waar hij rustig op iets stevigs stond: daar komt hij terug
  veiligStap(dt) { const h = this.S.held, v = h.snel(), g = h.grond; this.rustT = h.opGrond && g && !g.lijf && g.n.y > .92 && !h.flauw && !(h.omverT > 0) && !h.klap && Math.hypot(v.x, v.z) < 8 && !this.f ? this.rustT + dt : 0; if (this.rustT > .5) { this.rustT = .2; const p = this.p, q = this.wer(p); this.veilig = { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(h.kijk.x, h.kijk.z) }; h.start = { x: q.x, y: q.y, z: q.z }; } }
  wat(w) { return this.stil() ? { ...nul(), blokY: w.blokY, blik: w.blik } : w; }

  // ---- films ----
  // begin een film van T tellen. wat() = wat de held dan doet (zoals een speler), klaar(over) = wat er daarna gebeurt, ook bij overslaan. na = in hoeveel tellen de camera teruggaat naar de held
  film(naam, T, { klaar, wat, na = .8, t = 0, ...meer } = {}) { const { S } = this; this.f = { t, soort: 'plek-' + naam, naam, T, nat: na, baas: { cam: (t, P, L) => this.camera(t, P, L), naamAan: false }, wat: wat || (() => ({ ...nul(), blokY: S.cam.yaw + Math.PI })), klaar: (held, over) => { this.f = null; this.tempo = 1; klaar?.(over); }, ...meer }; S.riool.film = this.f; S.lock.nu = null; S.film.schud = 0; S.doen.weg(); return this.f; }

  // ---- praten ----
  zeg(t, soort = 'gewoon', { een = null, voor, wie } = {}) { if (een) { if (this.gezien.has(een)) return null; this.gezien.add(een); } return this.S.praat.zeg(t, soort, { ...(voor === undefined ? {} : { voor }), ...(wie ? { wie } : {}) }); }
  // Kling wijst iets aan, in maten van de plek
  wijs(p, T_ = 3, straal = .8, hoe = 'op', volg = null) { this.S.kling.wijs(p ? this.wer(p) : null, T_, straal, hoe, volg); }
  schud(k) { const { S } = this; if (S.riool.film) S.film.schud = Math.max(S.film.schud, k * 1.5); else S.cam.schud = Math.max(S.cam.schud, k); }
  static gloed() { return gloedTextuur(); }
}
