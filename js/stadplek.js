// Een plek die echt in de stad staat (het kanaal met het huis, de tuin): je loopt er zo naartoe, zonder zwart beeld of laadscherm. Werkt als PlekSpel (plekspel.js: dezelfde maak, beeld, erna, held, wereld, film, zeg, doos, bol, paal, net, vloer), maar hangt als stukje aan de stad (STADSDELEN in plekken.js).
// Alles in de plek telt vanaf zijn eigen midden, en mag gedraaid in de stad liggen (yaw). lok en wer rekenen heen en terug, hoek(yaw) maakt van een kijkrichting in de plek een richting in de wereld. De stad blijft gewoon doorlopen: licht, smog, trein, mensen, drones, de veilige plek en de ringen zijn van de stad.
// Licht: maak hier NOOIT een zon, een lucht of een losse lamp bij. Een lamp erbij laat alle stoffen opnieuw maken en dan hapert het beeld. Gebruik lamp(): dat leent een van de vier lampen van de stad als hij dichtbij is.
import * as T from 'three';
import { v3 } from './rioolbak.js';
import { CFG } from './fysica.js';
import { heel, moe } from './knip.js';
import { PlekSpel } from './plekspel.js';
const OP = v3(0, 1, 0), _p = v3();
export class StadPlek extends PlekSpel {
  // x, y, z, yaw = waar hij in de stad ligt (maten van de stad). straal = zo dicht bij het midden ben je 'in' de plek, zie = van zo ver zie je hem (daarbuiten wordt hij niet getekend)
  constructor(stad, id, { x = 0, y = 0, z = 0, yaw = 0, straal = 20, zie = 90 } = {}) { super(stad.S, id, { off: v3(stad.OFF.x + x, stad.OFF.y + y, stad.OFF.z + z) }); this.stad = stad; this.plek = v3(x, y, z); this.yaw = yaw; this.straal = straal; this.zie = zie; this.binnenZone = false; this.c_ = Math.cos(yaw); this.s_ = Math.sin(yaw); }

  // ---- zelf invullen, naast wat in plekspel.js staat ----
  begint(moment, van) {}                                      // de stad begint (opnieuw). van = welk stuk van het verhaal ('kanaal', 'thuis', ...) of undefined. Zet hier alles goed voor waar je bent in het verhaal (S.plekken.s)
  in(p) { return Math.hypot(p.x, p.z) < this.straal; }        // ben je hier? p in maten van de plek. Erin en eruit roepen erin() en eruit() aan
  altijd(dt, p, l) {}                                         // elk beeld zolang je hem kunt zien, ook als je er niet in bent. l = hoe ver weg

  // ---- bouwen: de stad roept dit aan als hij zelf staat ----
  bouwIn() { heel(this.bouwIn_()); }
  *bouwIn_() { /* in hapjes (knip.js). Een plek met *maak(g) gaat ook van binnen in hapjes */
    if (this.g) return; const { S } = this, g = this.g = new T.Group(); g.position.copy(this.OFF); g.rotation.y = this.yaw; S.scene.add(g); const q = new T.Quaternion().setFromAxisAngle(OP, this.yaw);
    this.lijf = S.world.createRigidBody(S.RAP.RigidBodyDesc.fixed().setTranslation(this.OFF.x, this.OFF.y, this.OFF.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })); { const m = this.maak(g); if (m?.next) yield* m; } g.traverse(o => { if (o.isLight) console.warn('stadplek ' + this.id + ': geen eigen lampen, gebruik lamp()'); }); g.updateMatrixWorld(true); g.visible = false; for (const r of this.ringen) if (!this.stad.ringen.includes(r)) this.stad.ringen.push(r);
  }
  bouw() { this.bouwIn(); }
  // een lijf dat zelf beweegt, in maten van de plek neergezet. Verplaatsen gaat in WERELDmaten (wer)
  bewegend(x, y, z) { const p = this.wer({ x, y, z }), q = new T.Quaternion().setFromAxisAngle(OP, this.yaw); return this.S.world.createRigidBody(this.S.RAP.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, p.y, p.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })); }
  // een groene ring om aan te haken, in maten van de plek
  ringBij(x, y, z, yaw = 0) { const w = this.wer({ x, y, z }), r = { p: { x: w.x, y: w.y, z: w.z }, yaw: yaw + this.yaw }; this.ringen.push(r); if (this.g && !this.stad.ringen.includes(r)) this.stad.ringen.push(r); return r; }
  // een lamp die van de stad geleend wordt als je dichtbij bent. sterk 1 is een gewone lantaarn. Je mag r.k (rood, groen, blauw) later veranderen, rood nooit nul
  lamp(kleur, sterk, bereik, x, y, z) { const c = new T.Color(kleur), w = this.wer({ x, y, z }), r = { x: w.x - this.stad.OFF.x, y: w.y - this.stad.OFF.y, z: w.z - this.stad.OFF.z, k: [Math.max(.05, c.r * sterk), c.g * sterk, c.b * sterk], r: bereik, plek: this }; this.stad.stad.lampenlijst.push(r); return r; }

  // ---- maten ----
  lok(p, uit = v3()) { const x = p.x - this.OFF.x, z = p.z - this.OFF.z; return uit.set(x * this.c_ - z * this.s_, p.y - this.OFF.y, x * this.s_ + z * this.c_); }
  wer(p, uit = v3()) { const { x, y, z } = p; return uit.set(x * this.c_ + z * this.s_ + this.OFF.x, y + this.OFF.y, -x * this.s_ + z * this.c_ + this.OFF.z); }
  hoek(yaw) { return yaw + this.yaw; }
  get p() { const q = this.S.held.pos(); return this.lok({ x: q.x, y: q.y - CFG.zweefhoogte, z: q.z }); }
  grondOnder(x, y, z, l = 6) { const { S } = this, w = this.wer({ x, y: y + 1.2, z }), r = S.world.castRay(new S.RAP.Ray({ x: w.x, y: w.y, z: w.z }, { x: 0, y: -1, z: 0 }), l, true, undefined, undefined, undefined, S.held.lijf); return r ? y + 1.2 - r.timeOfImpact : y; }

  // ---- wat de stad doet en niet de plek ----
  get tempo() { return this.stad?.tempo ?? 1; } set tempo(v) { if (this.stad) this.stad.tempo = v; }
  get aan() { return !!this.stad?.aan && this.binnenZone; } set aan(v) {}
  zetHeld({ x, y, z, yaw = 0 }) { const w = this.wer({ x, y, z }), s = this.stad, q = { x: w.x - s.OFF.x, y: w.y - s.OFF.y, z: w.z - s.OFF.z, yaw: this.hoek(yaw) }; s.veilig = q; s.neer(this.S.held); }
  film(naam, T_, { klaar, t = 0, ...meer } = {}) { const f = this.f = this.stad.film(this, naam, T_, { ...meer, klaar: over => { this.f = null; klaar?.(over); } }); f.t = t; return f; }
  veiligStap() {} zet() {} warm() {} verder() {} opnieuw() {}

  // ---- wat de stad elk beeld aanroept (elk() in stadspel.js) ----
  begin(moment, van) { this.gezien.clear(); this.keer = {}; this.f = null; this.t = 0; if (this.binnenZone) { this.binnenZone = false; this.eruit(); } this.begint(moment, van); this.kijkZone(); }
  uit() { if (this.binnenZone) { this.binnenZone = false; this.eruit(); } this.f = null; if (this.g) this.g.visible = false; }
  kijkZone() { if (!this.g) return; const p = this.p, l = Math.hypot(p.x, p.z), c = this.S.camera.position, lc = Math.hypot(c.x - this.OFF.x, c.z - this.OFF.z); this.g.visible = Math.min(l, lc) < this.zie; const nu = !!this.in(p); if (nu !== this.binnenZone) { this.binnenZone = nu; if (nu) this.erin(); else this.eruit(); } return l; }
  stap(dt) { const l = this.kijkZone(); this.t += dt; if (this.g?.visible) this.altijd(dt, this.p, l); if (this.binnenZone) this.beeld(dt); }
  na(dt, dtEcht) { if (this.binnenZone) this.erna(dt, dtEcht); }
}
