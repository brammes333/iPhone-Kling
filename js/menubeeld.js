// Het beeld achter het hoofdmenu: de donkere steeg in de regen, met af en toe zwaailicht en drones in de straat, en de held die daar onder een afdakje tegen de muur leunt (leunhouding.js).
// Het is een eigen wereldje naast het spel: een eigen tafereel, eigen licht en een tweede held die alleen staat. Het spel zelf staat stil en verandert er niet van, dus verder spelen begint precies waar je was.
import * as T from 'three';
import { Steeg, STEEG as H } from './steeg.js';
import { Figuur } from './figuur.js';
import { CFG, Held } from './fysica.js';
import { gloedTextuur } from './effecten.js';
import { vfov } from './kijk.js';
import { Klus, moe, nieuw } from './knip.js';
import { LEUN } from './leunhouding.js';
import { v3, klem, glad, TAU, MIST, NACHT } from './rioolbak.js';
// muur: waar hij leunt (de rechtermuur, zoveel meter langs de steeg), yaw: hoe zijn lijf staat, blik: waar hij heen kijkt als er niets is, waar de camera staat en heen kijkt (midden van de steeg is 0, de straat ligt aan de kant van -z), en de beeldhoek. rond: om de zoveel tellen komt de politie langs, van en tot, en eerst: zoveel tellen na het openen
export const MENU = { muur: -1.20, yaw: -1.32, blik: -1.0, oog: [.80, 1.06, 2.72], kijk: [1.90, 1.20, -2.17], hoek: 62, rond: 19, van: 8, tot: 15.5, eerst: 4.5 };
// een tweede held met dezelfde vormen maar eigen botten
export function kloon(bron) {
  const uit = bron.clone(), M = new Map(); (function bij(a, b) { M.set(a, b); a.children.forEach((c, i) => bij(c, b.children[i])); })(bron, uit);
  for (const [a, b] of M) if (a.isSkinnedMesh) { const s = a.skeleton; b.bind(new T.Skeleton(s.bones.map(o => M.get(o)), s.boneInverses.map(m => m.clone())), a.bindMatrix); } return uit;
}
export class MenuBeeld {
  // d: { gltf: { scene, animations }, gew }, de tweede held en zijn bewegingen
  constructor(S, d) { this.S = S; this.d = d; this.aan = false; }
  // in hapjes (knip.js), zodat de balk door kan lopen
  bouwwerk() { return this.bouw_K ??= new Klus(this.bouwen()); }
  maak() { this.bouwwerk().alles(); }
  *bouwen() {
    const { S, d } = this, sc = this.scene = new T.Scene(), cam = this.camera = new T.PerspectiveCamera(50, 1, .08, 400), W = this.W = { x: H.x + H.half, z: H.z + MENU.muur, n: { x: -1, z: 0 }, yaw: MENU.yaw }, P = this.P = v3(W.x - .30, CFG.zweefhoogte, W.z); if (moe()) yield; sc.background = NACHT; sc.fog = new T.Fog(NACHT, ...MIST.buis);
    // evenveel lampen als in het riool: dan staat alles wat hier getekend is ook meteen klaar voor het filmpje
    let n = 0; { const g = S.rbeeld.g, was = g.visible; g.visible = true; S.scene.traverseVisible(o => { if (o.isPointLight) n++; }); g.visible = was; }
    if (moe()) yield; sc.add(new T.HemisphereLight('#8fb4e6', '#1f3b44', .50)); const /* zon is het licht dat zijn schaduw werpt. Het komt van de kant van de straat en de kapotte lamp */ zon = this.zon = new T.DirectionalLight('#8fb4e6', .62); if (moe()) yield; zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); Object.assign(zon.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 24 }); if (moe()) yield; zon.shadow.bias = -.0006; zon.shadow.normalBias = .03; zon.target.position.copy(P); zon.position.copy(P).add(v3(-6.2, 4.0, -6.0)); const tegen = new T.DirectionalLight('#8fb4e6', .5); if (moe()) yield; tegen.position.set(4, 5, -9); sc.add(zon, zon.target, tegen);
    // de lampen die op hem schijnen, elk uit de richting van een echte lamp in de steeg: rood en blauw van de straat, de kapotte lamp links, de lantaarns achter hem, en het neonbord OPEN aan zijn eigen muur
    this.L = Array.from({ length: Math.max(6, n) }, () => { const l = new T.PointLight('#ffffff', 0, 16, 1.5); sc.add(l); return l; }); if (moe()) yield; const zet = (l, x, y, z, kl, r) => { l.position.set(P.x + x, y, P.z + z); l.color.set(kl); l.distance = r; }; const [r, b, lamp, rand, vul] = this.L; zet(r, -2.9, 2.9, -3.6, '#ff2a20', 15); if (moe()) yield; zet(b, -1.7, 3.0, -4.2, '#2a6bff', 15); zet(lamp, -3.6, 2.3, -3.3, '#ffc98a', 12); zet(rand, -.9, 2.0, -2.9, '#8fb4e6', 6); if (moe()) yield; zet(vul, -.9, 2.7, 3.4, '#ff8fb8', 7);
    yield; this.steeg = yield* nieuw(Steeg, { scene: sc, camera: cam, rbeeld: { M: S.rbeeld.M } }, true); if (moe()) yield; yield; this.steeg.taxi.visible = false; this.steeg.taxi.position.set(60, .7, -27);
    // de held: gewoon zijn eigen lijf, maar met een nagemaakte natuurkunde die altijd stilstaat op een vlakke grond
    const h = this.held = Object.assign(Object.create(Held.prototype), S.held), nul = { x: 0, y: 0, z: 0 }, k = { x: Math.sin(MENU.yaw), z: Math.cos(MENU.yaw) }; if (moe()) yield; Object.assign(h, { ev: [], pos: () => ({ x: P.x, y: P.y, z: P.z }), snel: () => ({ ...nul }), /* alleen de muur achter hem telt, met onderaan de plint, voor zijn cape */ raak: (o, r, l) => { if (r.x < .001) return null; let t = (W.x - .030 - o.x) / r.x; if (o.y + r.y * t < .45) t = Math.max(.02, (W.x - .100 - o.x) / r.x); return t > 0 && t <= l ? { t, n: { x: -1, y: 0, z: 0 } } : null; }, leunt: W, opGrond: true, luchtT: 0, kijk: { ...k }, front: { ...k }, grond: { afst: CFG.zweefhoogte, n: { x: 0, y: 1, z: 0 }, punt: { x: P.x, y: 0, z: P.z }, lijf: null, v: { ...nul } } });
    if (moe()) yield; const fig = this.fig = new Figuur(d.gltf, d.gew, h, (x, y) => ({ y: 0, n: { x: 0, y: 1, z: 0 }, lijf: null })); if (moe()) yield; sc.add(fig.wortel); fig.schede.steil = 1; /* zijn schede hangt langs de muur waar hij tegenaan leunt */ fig.herstart(P, MENU.yaw); yield;
    this.vlekken(); const glT = gloedTextuur(); this.glim = ['BoostLeftKnee', 'BoostRightKnee', 'BoostLeftHeel', 'BoostRightHeel', 'BoostLeftArm', 'BoostRightArm'].map((q, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glT, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: .24 })); s.scale.setScalar((i > 3 ? .5 : 1) * .15); sc.add(s); return { s, b: fig.bot(q) }; });
    if (moe()) yield; this.t = 0; for (let i = 0; i < 60; i++) { if (moe()) yield; /* na een tel hangt zijn cape stil */ this.stap(1 / 60); yield; } if (!S.achter) this.warm();
  }
  // donkere randen waar hij iets raakt: onder zijn voet, waar zijn voet, zijn rug en zijn zwaard de muur raken, en onder de punt
  vlekken() { const W = this.W, C = LEUN, vlek = (m, w, h, sterk) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: this.steeg.zacht(), color: '#000000', transparent: true, opacity: sterk, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); q.applyMatrix4(m); q.renderOrder = 2; this.scene.add(q); return q; }, grond = (af, zij, w, l, yaw, k) => vlek(new T.Matrix4().makeTranslation(W.x - af, .012, W.z + zij).multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2)), w, l, k), muur = (y, zij, w, h, k, af = .024) => vlek(new T.Matrix4().makeTranslation(W.x - af, y, W.z + zij).multiply(new T.Matrix4().makeRotationY(-Math.PI / 2)), w, h, k); grond(C.staat.ver + .03, C.staat.zij, .26, .46, MENU.yaw + C.staat.uit, .85); grond(.34, -.02, .75, .75, 0, .45); grond(.27, C.zwaard.zij, .14, .14, 0, .7); muur(.21, C.muur.zij, .30, .40, .8, C.muur.af - .003); muur(1.12, 0, .62, .95, .62); muur(.80, C.zwaard.zij, .10, .22, .5); }
  // alles een keer tekenen, ook de drones die nog niet in beeld zijn
  warm() { const was = []; this.scene.traverse(o => { if (o.isLight || o === this.steeg.taxi) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); this.maat(); this.S.gloed.teken(this.scene, this.camera, true); for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } }
  maat() { const w = this.S.camera.aspect; if (this.camera.aspect !== w) { this.camera.aspect = w; } }
  open() { this.maak(); this.aan = true; this.t = MENU.rond + MENU.van - MENU.eerst; }
  dicht() { this.aan = false; }
  stap(dt) {
    const t = this.t += dt, st = this.steeg, M = MENU, P = this.P, q = t % M.rond, beurt = Math.floor(t / M.rond) % 2;
    // het zwaailicht komt van de straat, trekt even de steeg in, en is weer weg
    const op = (a, b) => glad(M.van + a, M.van + a + 1.4, q) * (1 - glad(M.tot - b - 1.8, M.tot - b, q)), z = [.95 * op(0, 0), .70 * op(.7, .5), .42 * op(1.3, 1.1)]; st.lichten(t, z, 0, 0); st.stap(dt, t, 0); st.katStap(-1, t);
    // de drones vliegen door de straat. Om de beurt blijft de voorste even in de steeg kijken
    const u = klem((q - M.van - .2) / (M.tot - M.van - .8), 0, 1), weg = q < M.van - .5 || q > M.tot + 1.5; if (weg) for (const d of st.drones) { d.p.set(34, 5, -27); d.v.set(0, 0, 0); d.mik.set(26, 0, -27); d.g.visible = false; } else for (const d of st.drones) d.g.visible = true;
    st.dronesStap(dt, t, (d, i) => { const s = klem(u * 1.5 - i * .16, 0, 1), x = 32 - 64 * s; if (!i && beurt) { const w = glad(.18, .36, u) * (1 - glad(.66, .86, u)); d.set(32 * (1 - glad(0, .34, u)) - 34 * glad(.68, 1, u) - .5, 4.6 - .9 * w, -27 + 5.2 * w); } else d.set(x, 4.4 + i * .7, -26.6 - i * 1.3); }, (m, i) => { if (!i && beurt && u > .24 && u < .72) m.set(1.7 * Math.sin(t * 1.1), 0, -14 + 3 * Math.sin(t * .8)); else m.set(st.drones[i].p.x - 5, 0, -25 + 1.5 * Math.sin(t * 1.4 + i)); }, weg ? 0 : .8, 5);
    // de held staat. Hij kijkt rustig rond, en naar de straat als daar licht is
    const kijkt = op(.5, .4), fig = this.fig; fig.blik = { yaw: M.blik + .34 * Math.sin(t * .23) + .16 * Math.sin(t * .61 + 1) - 1.0 * kijkt, pitch: .04 * Math.sin(t * .37) + .05 * kijkt }; fig.stap(dt, P, null); for (const g of this.glim) { g.b.updateWorldMatrix(true, false); g.s.position.setFromMatrixPosition(g.b.matrixWorld); }
    // rood en blauw op zijn schouders, precies in de maat van het zwaailicht in de steeg
    const zw = f => Math.max(0, Math.sin(TAU * (t * 1.05 + f))) ** 2.2, [r, b, lamp, rand, vul] = this.L, br = st.kan.value[7], R_ = z[1] * zw(-.14), B_ = z[1] * zw(.36), K_ = klem(br.r, 0, 1); r.intensity = 34 * R_; b.intensity = 44 * B_; lamp.intensity = 15 * K_; rand.intensity = 3.4; vul.intensity = 4.2; /* zijn schaduw wordt harder als er een lamp aan gaat */ this.zon.color.setRGB(.30 + .75 * K_ + .9 * R_, .40 + .52 * K_ + .10 * R_ + .16 * B_, .58 + .22 * K_ + .06 * R_ + 1.0 * B_); this.zon.intensity = .55 + .45 * K_; st.hard.value = Math.min(.88, .60 + .20 * K_ + .40 * (R_ + B_));
    // de camera beweegt heel langzaam. zij = de instellingen staan open, dan schuift het beeld op zodat hij ernaast blijft staan
    this.zij = (this.zij || 0) + ((this.opzij ? 1 : 0) - (this.zij || 0)) * (1 - Math.exp(-4 * dt)); const c = this.camera, o = M.oog, k = M.kijk, s = this.zij; c.position.set(H.x + o[0] + .16 * Math.sin(t * .13), o[1] + .05 * Math.sin(t * .19 + 1), H.z + o[2] + .14 * Math.sin(t * .10 + 2)); c.lookAt(H.x + k[0] + .10 * Math.sin(t * .11 + .5) + 1.7 * s, k[1] + .03 * Math.sin(t * .17), H.z + k[2]); this.maat(); const f = vfov(M.hoek); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  beeld(dt) { this.stap(dt); this.S.gloed.teken(this.scene, this.camera, true); }
}
