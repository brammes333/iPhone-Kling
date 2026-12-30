// De stad in het spel (S.stad): als eigen level vanuit het hoofdmenu, 's middags of 's avonds. Hier staat alles eromheen: waar de stad in de wereld ligt, licht en smog, de veilige plek waar je terugkomt, waar de haak pakt, Kling, en het geluid.
// De stad zelf staat in stad.js en stadkaart.js, de trein en de auto's (meerijden, geraakt worden) in stadrit.js. Geluid: voor nu alleen wat geluid.js zelf maakt.
import * as T from 'three';
import { v3, klem } from './rioolbak.js';
import { Klus, moe, nieuw, stuks } from './knip.js';
import { CFG, V } from './fysica.js';
import { Stad } from './stad.js';
import { StadRit } from './stadrit.js';
import { HAKEN, KLIM, POORTEN, START, TREIN, WINKEL } from './stadkaart.js';
import { LICHT } from './stadbak.js';
import { WANDEN } from './wereld.js';
import { ladderWand } from './ladder.js';
import { STADSDELEN } from './plekken.js';
import { Gids } from './stadgids.js';
import { StadKlank } from './stadklank.js';
import { VOEL } from './trillen.js';
export const OFF = v3(0, 0, -850); // hier ligt de stad in de wereld, zo ver weg dat de rest nooit in beeld is. Binnen de stad telt alles vanaf het midden
const NIETS = new Proxy({}, { get: () => () => {} }); /* geen gemaakt geluid als de opname er is */
const VER = 600, BEGINT = 8; /* zo ver zie je in de stad, en op welke tel van de dienstregeling je begint */
const $id = i => document.getElementById(i), los = p => ({ x: p.x - OFF.x, y: p.y - OFF.y, z: p.z - OFF.z }), wereld = p => ({ x: p.x + OFF.x, y: p.y + OFF.y, z: p.z + OFF.z });

// de shaders van de stad rekenen in maten van de stad (smog, scanlijnen, lampen). Staat de stad ergens anders in de wereld, dan moet alles wat van de camera en van de wereld komt daarheen terug
export function verplaats(groep, weg) {
  const G = [weg.x, weg.y, weg.z].map(v => v.toFixed(1)), W = `vec3(${G.join(', ')})`, tr = k => `mat4(1., 0., 0., 0., 0., 1., 0., 0., 0., 0., 1., 0., ${G.map(v => (k * v).toFixed(1)).join(', ')}, 1.)`, gezien = new Set(); let n = 0; const om = s => s.replace(/\bcameraPosition\b/g, () => (n++, `(cameraPosition - ${W})`)).replace(/\bviewMatrix \* /g, () => (n++, `viewMatrix * ${tr(1)} * `)).replace(/\bmodelMatrix \* /g, () => (n++, `${tr(-1)} * modelMatrix * `)).replace(/directionalShadowMatrix\[(\d)\] \* q/g, (_, i) => (n++, `directionalShadowMatrix[${i}] * (q + vec4(${W}, 0.))`));
  groep.traverse(o => { for (const m of [o.material, o.customDepthMaterial].flat()) if (m?.isShaderMaterial && !gezien.has(m)) { gezien.add(m); m.vertexShader = om(m.vertexShader); m.fragmentShader = om(m.fragmentShader); m.needsUpdate = true; } }); return { stoffen: gezien.size, plekken: n };
}

export class StadSpel {
  constructor(S) { this.S = S; this.aan = false; this.gezien = new Set(); this.ringen = []; this.moment = 'middag'; this.keer = {}; this.id = 'stad'; this.OFF = OFF; this.delen = []; this.tempo = 1; this.gids = new Gids(this); this.sfeer = new StadKlank(this); }
  // ---- de stukjes die in de stad leven (mensen, drones, monsters, deuren: STADSDELEN in plekken.js) ----
  // elk stukje mag hebben: begin(moment), uit(), natuur(DT), stap(dt, p), na(dt, dtEcht), held(e), wereld(e), raad() (true = hij zei al iets), stil() (true = knoppen doen niets), camera(t, P, L) in zijn eigen film. Gaat er een stuk, dan doet de rest het nog
  elk(f, ...a) { let r; for (const q of this.delen) if (typeof q[f] === 'function') try { r = q[f](...a) || r; } catch (e) { if (!q.fout_) { q.fout_ = true; console.error('stadsdeel ' + q.constructor.name + '.' + f, e); } } return r; }
  // wat je nu moet doen: naar de lift op het dak, naar de winkel, naar de tuin, terug naar Cam, of niets
  get taak() { const s = this.S.plekken?.s; return !s ? 'lift' : !s.brug && this.S.plekken.reeks ? 'thuis' : !s.lift ? 'lift' : !s.klus ? 'winkel' : !s.spin ? 'tuin' : !s.cam && !s.kroeg ? 'cam' /* terug naar Cam Leon voor je geld */ : 'vrij'; }
  // voor de deur van Cells & Blades, met je rug ernaartoe
  bijWinkel() { const d = WINKEL.deur, n = WINKEL.n; return { x: d.x + n[0] * 1.6, y: d.y, z: d.z + n[1] * 1.6, yaw: Math.atan2(n[0], n[1]) }; }
  lok(p, uit = v3()) { return uit.set(p.x - OFF.x, p.y - OFF.y, p.z - OFF.z); }
  wer(p, uit = v3()) { return uit.set(p.x + OFF.x, p.y + OFF.y, p.z + OFF.z); }
  get p() { const q = this.S.held.pos(); return v3(q.x - OFF.x, q.y - OFF.y - CFG.zweefhoogte, q.z - OFF.z); }
  stil() { return !!this.elk('stil'); }
  wat(w) { return this.stil() ? { x: 0, z: 0, wacht: true, blokY: w.blokY, blik: w.blik } : w; }
  natuur(DT) { this.elk('natuur', DT); }
  held(e) { this.elk('held', e); this.sfeer.held(e); }
  // waar hij op loopt, voor zijn voetstappen (heldgeluid.js): eerst mag elk stadsdeel het zeggen (het huis: planken), dan de stad zelf
  looptOp(v) { return this.elk('looptOp', v) || this.sfeer.looptOp(v); }
  wereld(e) { this.elk('wereld', e); }
  // de tijd van een film in de stad (S.stad.film)
  voor(dt) { const f = this.f; if (!this.aan || !f || this.S.riool.film !== f) return; f.t += dt; this.S.held.vrijT = Math.max(this.S.held.vrijT, .3); if (f.t >= f.T) this.S.riool.filmUit(this.S.held, false); }
  // een film in de stad, van een van de stukjes: deel.camera(t, P, L) in WERELDmaten geeft de beeldhoek. Verder net als film() in plekspel.js
  film(deel, naam, T, { klaar, wat, na = .8, ...meer } = {}) { const { S } = this; this.f = { t: 0, soort: 'plek-' + naam, naam, T, nat: na, baas: { cam: (t, P, L) => deel.camera(t, P, L), naamAan: false }, wat: wat || (() => ({ x: 0, z: 0, wacht: true, blokY: S.cam.yaw + Math.PI })), klaar: (h, over) => { this.f = null; this.tempo = 1; klaar?.(over); }, ...meer }; S.riool.film = this.f; S.lock.nu = null; S.film.schud = 0; S.doen.weg(); return this.f; }

  // ---- bouwen: een keer, de eerste keer dat je hierheen gaat ----
  // in hapjes (knip.js): op de achtergrond gaat er elk beeld een hapje door, bouw() doet de rest in een keer
  bouwwerk() { return this.bouw_K ??= new Klus(this.bouwen()); }
  get gebouwd() { return !!this.bouw_K?.klaar; }
  bouw() { this.bouwwerk().alles(); }
  *bouwen() {
    const { S } = this, g = this.g = new T.Group(); g.visible = false; g.position.copy(OFF); g.fog = new T.FogExp2('#c98f68', .0062); S.scene.add(g); if (moe()) yield; const st = this.stad = yield* nieuw(Stad, g); st.licht('middag'); g.updateMatrixWorld(true); this.shaders = verplaats(g, OFF);
    if (moe()) yield; this.lijf = yield* st.botsing_(S.RAP, S.world, [OFF.x, OFF.y, OFF.z]); const { delen } = this.lijf.userData; this.glad = new Set(['rand', 'randhek', 'poortmuur'].flatMap(k => (delen[k] || []).map(c => c.handle))); /* de rand van de wijk: daar pakt de haak niet */
    if (moe()) yield; this.rit = new StadRit({ held: S.held, R: S.RAP, world: S.world, af: OFF, auto: () => st.verkeer.stand(), zag: (w, e) => this.zag(w, e) }); if (moe()) yield; st.verkeer.zag = (w, e) => this.verkeer(w, e);
    this.ringen = HAKEN.map(h => ({ p: wereld(h), naam: h.naam, yaw: Math.atan2(-(h.z - h.voet[2]), h.x - h.voet[0]) + Math.PI / 2 }));
    /* de ring waar je op richt licht op */ if (moe()) yield; this.ring = new T.Mesh(new T.TorusGeometry(.27, .05, 8, 28), new T.MeshBasicMaterial({ color: new T.Color('#8dffa0').multiplyScalar(1.8), toneMapped: false, fog: false })); if (moe()) yield; this.ring.visible = false; this.ringS = 0; S.scene.add(this.ring);
    /* voor zijn voeten: een voet die op de trein of op een auto staat, blijft daarop staan */ this.voeten = new Map(); yield* stuks(this.rit.trein, (v, i) => { const m = st.trein.w[i], p = v3(); this.voeten.set(v.lijf.handle, { beeld: { get p() { return p.copy(m.position).add(OFF); }, get q() { return m.quaternion; } } }); }); if (moe()) yield; { const p = v3(), q = new T.Quaternion(), op = v3(0, 1, 0); this.voeten.set(this.rit.wagen.lijf.handle, { beeld: { get p() { const a = st.verkeer.stand(); return a ? p.set(a.x, a.y, a.z).add(OFF) : p; }, get q() { const a = st.verkeer.stand(); return a ? q.setFromAxisAngle(op, a.yaw) : q; } } }); }
    if (moe()) yield; for (const D of STADSDELEN) { if (moe()) yield; if (D) try { this.delen.push(yield* nieuw(D, this)); } catch (e) { console.error('stadsdeel ' + D.name, e); } } if (moe()) yield; for (const q of this.delen) { if (moe()) yield; try { if (q.bouwIn_) yield* q.bouwIn_(); else q.bouwIn?.(); } catch (e) { q.fout_ = true; console.error('stadsdeel ' + q.constructor.name + '.bouwIn', e); } } /* plekken die echt in de stad staan (stadplek.js) */ if (moe()) yield; g.updateMatrixWorld(true);
  }
  beeld(lijf) { return this.aan && lijf ? this.voeten.get(lijf.handle) : undefined; }

  // ---- erin en eruit ----
  begin(moment = 'middag', plek = START, van) {
    this.bouw(); const { S } = this; if (S.riool.film) S.riool.filmUit(S.held, true); this.moment = moment; this.stad.licht(moment); this.zet(true); S.held.levenVol(); this.gezien.clear(); this.keer = {}; this.rustT = 0; this.gids.wis(); const y = this.vloer(plek); this.veilig = { x: plek.x, y, z: plek.z, yaw: plek.yaw ?? 0 }; this.stad.trein.tijd = this.vt = BEGINT; this.rit.begin(BEGINT); this.neer(S.held); this.stad.stap(0, los(S.held.pos())); this.elk('begin', moment, van); if (this.warm_ !== moment) { this.warm_ = moment; if (!S.achter?.klaar('stad')) this.warm(); }
    if (!this.missie?.bezig && !this.tuin?.f /* een film in de tuin uit Scenes: daar hoort dit niet doorheen */ && van !== 'cam' && (moment === 'avond' || this.taak === 'lift' || !S.plekken.reeks)) this.zeg(moment === 'avond' ? 'Back in the city. It is getting dark, stay close to me.' : 'I know my way around here. Well... mostly the parts that still stand.', 'gewoon', { een: 'begin' });
  }
  vloer(q) { const r = this.S.world.castRay(new this.S.RAP.Ray({ x: q.x + OFF.x, y: q.y + 1.2 + OFF.y, z: q.z + OFF.z }, { x: 0, y: -1, z: 0 }), 5, true, undefined, undefined, undefined, this.S.held.lijf); return r ? q.y + 1.2 - r.timeOfImpact : q.y; }
  terugPlek() { const q = this.veilig; return { ...wereld(q), yaw: q.yaw }; }
  neer(held) { const q = this.terugPlek(); held.start = { x: q.x, y: q.y, z: q.z }; this.rit.los(); this.rit.uit = 0; held.los(); held.reset({ x: q.x, y: q.y, z: q.z }); held.vrijT = 1.5; held.kijk = { x: Math.sin(q.yaw), z: Math.cos(q.yaw) }; held.front = { ...held.kijk }; held.wereld.ev.push({ t: 'herstart', x: q.x, y: q.y, z: q.z, yaw: q.yaw }); this.S.kling.zet(true, v3(q.x + 1.1, q.y + 1.9, q.z + .4)); }
  // na doodgaan (heldleven.js) sta je weer op de laatste veilige plek
  opnieuw(held) { held.vrijT = 1.5; this.rit.los(); this.zeg(['Up, up! You are still in one piece. Mostly.', 'Up, up! I kept your spot warm.', 'Up, up! Nobody saw that. Well, I did.'][(this.keer.dood = (this.keer.dood || 0) + 1) % 3], 'schrik'); }
  zet(aan) {
    if (aan === this.aan) return; this.aan = aan; /* de ladders: klimwanden, alleen zolang hij in de stad is */ this.ladders ??= KLIM.LADDERS.map(l => ladderWand({ ...l, x: l.x + OFF.x, y: l.y + OFF.y, z: l.z + OFF.z })); for (const W of this.ladders) { const i = WANDEN.indexOf(W); if (aan && i < 0) WANDEN.push(W); else if (!aan && i >= 0) WANDEN.splice(i, 1); } if (!aan && this.S.held.klim?.W?.ladder) this.S.held.klim = null; const { S } = this, { scene, camera } = S; S.held.wereld.stad = this; document.body.classList.toggle('riool', aan || S.riool.aan); $id('tip') && ($id('tip').hidden = aan); S.lock.nu = null; S.baas.wis(); S.verhaal.wis(); S.robWil = undefined; this.g.visible = aan;
    if (aan) { const bol = scene.children.filter(o => o.isMesh && o.renderOrder === -1 && o.geometry?.type === 'SphereGeometry'), licht = scene.children.filter(o => (o.isHemisphereLight || o.isDirectionalLight) && o.visible); this.oud = { start: S.held.start, fog: scene.fog, bg: scene.background, far: camera.far, ringen: S.lock.ringen, uit: [...bol, ...licht].filter(o => o.visible) }; for (const o of this.oud.uit) o.visible = false; scene.fog = this.g.fog; scene.background = this.g.fog.color; camera.far = VER; S.lock.ringen = this.ringen; }
    else { const o = this.oud; S.held.start = o.start; scene.fog = o.fog; scene.background = o.bg; camera.far = o.far; S.lock.ringen = o.ringen; for (const q of o.uit) q.visible = true; this.oud = null; this.ring.visible = false; this.rit.weg(); S.geluid.stil(); }
    camera.updateProjectionMatrix();
  }
  uit() { if (!this.aan) return; if (this.f && this.S.riool.film === this.f) this.S.riool.film = null; this.f = null; this.tempo = 1; this.elk('uit'); this.gids.wis(); this.S.doen.weg(); this.S.praten.stop(); this.S.kling.zet(false); this.zet(false); }
  // alles een keer tekenen, ook wat pas later komt: dan hapert het niet halverwege
  warm() {
    const { S } = this, was = [], weg = [], bak = new T.Box3(); /* wat ver weg ligt (de testwereld, het riool) hoeft nu niet klaar te staan: dat scheelt een derde van de tijd */ for (const o of [...S.scene.children]) { if (o === this.g || o.isLight) continue; bak.makeEmpty().setFromObject(o); if (!bak.isEmpty() && bak.distanceToPoint(OFF) > VER) { weg.push(o); S.scene.remove(o); } } this.ring.visible = true; for (const g of [this.g, this.ring]) g.traverse(o => { if (o.isLight) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); S.gloed.klaarzetten(S.scene, S.camera); S.gloed.teken(S.scene, S.camera, true); for (const [o, a, f] of was) { o.visible = a; o.frustumCulled = f; } for (const o of weg) S.scene.add(o); this.ring.visible = false;
  }

  // ---- de haak ----
  // het richtpunt raakt iets hards. null = hier pakt hij niet, undefined = een gewone muur
  vlak(h, q, p, l) { if (this.glad.has(h.collider.handle) || h.collider.gladde) return null; /* de laatste ladder naar het kanon (dakspul.js) */ const m = this.missie?.dak?.haakHulp?.(h, q, p, l); if (m !== undefined) return m; const v = h.collider.rijdt; if (v && v !== true) return l > 2.5 && l < CFG.haakBereik ? this.rit.haakPunt(v, q, p) : null; return h.normal.y >= .7 && q.y < p.y + .5 ? null : undefined; }

  // ---- elk beeld ----
  // na de natuurkunde, voor de houding van de held. dt is al in slow motion
  stap(dt) {
    if (!this.aan) return; const { S, rit, stad } = this, t = rit.tk + S.rest - 1 / 120, d = Math.max(0, t - this.vt), p = los(S.p); this.vt = t; stad.trein.tijd = t - d; stad.stap(d, p); LICHT.gat.value += ((S.riool.film || S.film.aan ? 0 : 1) - LICHT.gat.value) * Math.min(1, dt * 8); rit.autoT = t; this.veiligStap(dt, p); this.poort(p); this.klank(p, dt); S.praten.stap(dt); this.elk('stap', dt, p); this.gids.stap(dt);
  }
  // de laatste plek waar hij rustig op iets stevigs stond, niet op het spoor en niet op iets wat rijdt
  veiligStap(dt, p) { const h = this.S.held, v = h.snel(), g = h.grond; this.rustT = h.opGrond && g && !g.lijf && g.n.y > .92 && !this.rit.op && !h.mee && !h.rand && !h.balk && !h.flauw && !(h.omverT > 0) && !(h.klap) && Math.hypot(v.x, v.z) < 8 && this.rit.over(h.pos()) === null ? this.rustT + dt : 0; if (this.rustT > .5) { this.rustT = .2; const q = { x: p.x, y: p.y - CFG.zweefhoogte, z: p.z, yaw: Math.atan2(h.kijk.x, h.kijk.z) }; if (q.y > -12) { this.veilig = q; h.start = wereld(q); } } }
  // meerijden tot de rand van de wijk: Kling waarschuwt voor de flappen
  poort(p) { if (this.rit.op?.soort !== 'trein' || this.S.held.flauw) { this.gewaar = false; return; } const x = POORTEN[1].x - p.x; if (!this.gewaar && x < TREIN.snel * 3.2) { this.gewaar = true; this.keer.poort = (this.keer.poort || 0) + 1; this.zeg(this.keer.poort === 1 ? 'Rubber flaps ahead! They will wipe you right off the roof!' : 'Flaps! Get off, or get wiped!', 'schrik', { voor: 3 }); } }
  na(dt, dtEcht) {
    if (!this.aan) return; const { S } = this; if (!S.don) S.praat.stap(dtEcht); this.elk('na', dt, dtEcht); S.kling.stap(Math.max(dt, dtEcht * .4), S.camera, !!S.praat.nu);
    const a = S.doel?.a || (S.held.haak?.soort === 'punt' ? this.ringen.find(r => V.len(V.sub(r.p, S.held.haak.vastPunt)) < .1) : null), r = this.ringen.includes(a) ? a : null; if (r) { this.ring.position.set(r.p.x, r.p.y, r.p.z); this.ring.rotation.y = r.yaw; } this.ringS += ((r ? 1 : 0) - this.ringS) * (1 - Math.exp(-16 * dtEcht)); this.ring.visible = this.ringS > .03; this.ring.scale.setScalar(Math.max(.01, this.ringS * (1.1 + .08 * Math.sin(S.tijd * 9))));
  }
  // de stad zelf en de trein die eraan komt. Je hoort hem voor je hem ziet, het hardst als je op het spoor staat
  klank(p, dt) { const { S, stad } = this, G = S.geluid, k = stad.komst.dreun(p), op = this.rit.op?.soort === 'trein' ? 1 : 0; this.dr = (this.dr || 0) + (Math.max(k, op * .55) - (this.dr || 0)) * (1 - Math.exp(-6 * Math.max(dt, 1 / 240))); const nu = this.sfeer.kan; if (nu) { G.rommel(.22 * this.dr * this.dr, 90); this.sfeer.stap(p, dt, k, !!op, stad.verkeer.stand()); } else { G.stad(.10 + .05 * klem(p.y / 14, 0, 1), 700); G.rommel(.75 * this.dr, 110 + 160 * this.dr); G.motor(op * .10 + .16 * this.dr * this.dr, 420); } if (k > .25 && !op) S.cam.schud = Math.max(S.cam.schud, .035 * k * k); const a = stad.verkeer.stand(), l = a ? Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) : 99; G.zoem(a ? (nu ? .10 : .22) * klem(1 - l / 30, 0, 1) ** 2 : 0, 74 + 3 * (a?.v || 0)); }

  // ---- wat de trein en de auto's doen (stadrit.js) ----
  zag(w, e) {
    const { S, keer } = this, stil = this.sfeer.zag(w, e.pos), A = stil ? NIETS : S.geluid, n = keer[w] = (keer[w] || 0) + 1, schud = k => { S.cam.schud = Math.max(S.cam.schud, k); }, p = e.pos ? v3(e.pos.x, e.pos.y, e.pos.z) : null;
    if (w === 'komt') this.zeg(n === 1 ? 'Train! Jump at the right moment, and you land on its roof!' : ['TRAIN! Get ready to jump!', 'Here it comes again! Jump or run!', 'Train! Behind you, in front of you, just JUMP!'][n % 3], 'schrik', { voor: 4 });
    else if (w === 'nu') { if (n < 5) this.zeg('NOW! Jump!', 'schrik', { voor: 5 }); }
    else if (w === 'schep') { schud(.14); A.blik(.55); A.zoef(.6, .3); if (p) S.vonk.spat(p, v3(0, .8, 0), 14, 1); }
    else if (w === 'op' && e.v.soort === 'trein') { A.blik(.3); this.zeg('We are on the train! Woohoo! Hold on to something!', 'blij', { een: 'op', voor: 3 }); }
    else if (w === 'op') this.zeg('Free ride! He did not even notice!', 'blij', { een: 'auto', voor: 2 });
    else if (w === 'klap') { schud(.42); S.voel(VOEL.trein()); S.hap = Math.max(S.hap, .09); A.klap(1); A.blik(.9); if (p) S.vonk.spat(p, v3(0, .6, 0), 26, 1.2); if (!e.dood) this.zeg(['Ouch! That was a train! Trains always win!', 'That hurt just from looking at it!', 'Next time, jump a bit earlier!'][(n - 1) % 3], 'schrik', { voor: 5 }); }
    else if (w === 'tik') { schud(.18); S.voel(VOEL.treinZij()); A.klap(.55); A.blik(.4); this.zeg('Do not lean on a moving train!', 'schrik', { een: 'tik' }); }
    else if (w === 'auto') { schud(.20); S.voel(VOEL.auto()); A.klap(.7); A.blik(.4); this.zeg('Hey! Look where you drive! He did not even slow down!', 'schrik', { een: 'autoraak' }); }
    else if (w === 'veeg') { schud(.12); A.klap(.35); A.zoef(.5, .3); this.zeg('End of the line! Everybody off!', 'blij', { een: 'veeg', voor: 4 }); }
  }
  verkeer(w, e) { const { S } = this, p = e?.x !== undefined ? klem(1 - Math.hypot(e.x - (S.p.x - OFF.x), e.z - (S.p.z - OFF.z)) / 34, 0, 1) : 0; if (p <= 0) return; if (this.sfeer.zag(w, e)) return; if (w === 'toeter') { S.geluid.stem(392, 388, .34, .16 * p, { diep: 0, toon: 1500, ruis: 0, op: .01 }); S.geluid.stem(494, 489, .34, .12 * p, { diep: 0, toon: 1500, ruis: 0, op: .01 }); } else if (w === 'stop') S.geluid.slip?.(.12 * p); }

  // ---- praten en raad ----
  zeg(t, soort = 'gewoon', { een = null, voor } = {}) { if (een) { if (this.gezien.has(een)) return; this.gezien.add(een); } this.S.praat.zeg(t, soort, voor === undefined ? {} : { voor }); }
  // pijltje omhoog: Kling zegt waar jullie heen gaan (stadgids.js)
  raad() {
    const { S } = this, h = S.held, naar = this.gids.doel; if (!h.flauw && !this.rit.op && (!naar || this.S.plekken.s.wil !== naar) && this.missie?.tip()) return; /* in de missie van Don weet stadmissie.js het beter */ if (!h.flauw && !this.rit.op && this.gids.reden()) return; if (h.flauw || (!naar || this.S.plekken.s.wil !== naar) && this.elk('raad')) return; if (this.rit.op) { this.zeg('Enjoy the ride! Jump off anywhere you like, but do it before the rubber flaps.', 'blij', { voor: 3 }); S.kling.licht(1.6); return; }
    this.gids.raad();
  }
}
