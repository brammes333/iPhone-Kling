// Alleen voor vingers (telefoon en tablet): tikken op wat je wilt, en welke knoppen je nu nodig hebt.
// Een korte tik kiest (een monster = lock, een ring, bom of los ding = haken), schuiven draait de camera (besturing.js). Wat je nu niet nodig hebt is een stipje op zijn vaste plek: dat stipje werkt gewoon, het raakvlak wordt niet kleiner.
// Met muis, toetsenbord of controller doet dit bestand niets.
import * as T from 'three';
import { V, CFG } from './fysica.js';
import { invoer, KNOPPEN, knopBij, schaal } from './besturing.js';
import { scherm } from './scherm.js';
import { isWeg } from './leven.js';
import { BOM, BUIZEN, LAAG, WATER } from './rioolkaart.js';
import { langsBuis } from './riool.js';
import { BLOKKEN } from './wereld.js';
import { kort, valtAan } from './robotgang.js';
import { BLOK, STUN } from './robotwaarden.js';
// raak = zoveel pixels naast het ding telt je tik nog mee (keer schaal), kling = en zo dicht bij Kling is het een vraag aan hem. na = zo lang blijft een knop groot als je hem niet meer nodig hebt, dan flikkert er niets. naBlok = bij Block veel korter: die hoort alleen bij de aanval zelf
// bom = een bom, ring of schakelaar is klein: zoveel pixels ruimer
// vecht = vanaf zoveel meter hoort een wakker monster bij het gevecht, slaan = zo dichtbij slaat hij meteen, stun = zoveel pixels mag je naast de stunbom tikken, bol = zo dichtbij wordt Block groot voor een bol. buis = zoveel meter voor de lage buis wordt Roll groot. rent = zo hard moet hij al lopen (m/s), dan gaat hij na een dash door in de sprint. volgend = is je monster kapot, dan springt de lock naar het dichtste monster in beeld, hooguit zo ver
export const VINGER = { raak: 44, bom: 16, kling: 46, na: .7, naBlok: .15, vecht: 13, slaan: 4.5, stun: 30, pop: 6, bol: 15, buis: 15, volgend: 10, rent: 4 };
const LAAGTE = BLOKKEN.filter(b => b.k === 'laag'), $ = i => document.getElementById(i), leeft = o => !!o.leven && !isWeg(o), _v = new T.Vector3();
export class Vinger {
  constructor(S) { this.S = S; this.na = {}; this.groot = {}; this.mik = this.kans = null; this.kansT = 0; this.laatst = null; this.vecht = false; this.el = $('tikje'); this.worp = null; this.misT = 0; this.draai = $('draai'); this.hier = $('tikhier'); }
  get aan() { const { S } = this; return invoer.soort === 'touch' && !S.test?.aan && !S.les?.aan && !S.naspeler && !S.proef && !S.riool.film; }
  // waar staat dit in beeld (pixels)? null = achter je
  beeld(q) { _v.set(q.x, q.y, q.z).project(this.S.camera); return _v.z > 1 ? null : { x: (_v.x * .5 + .5) * scherm.w, y: (-_v.y * .5 + .5) * scherm.h }; }
  // hoeveel pixels zit punt p naast een ding met straal r (meter)?
  naast(p, q, r) { const b = this.beeld(q); if (!b) return 1e9; const c = this.S.camera, d = Math.max(.5, Math.hypot(q.x - c.position.x, q.y - c.position.y, q.z - c.position.z)); return Math.hypot(b.x - p.x, b.y - p.y) - r / d / Math.tan(c.fov * Math.PI / 360) * scherm.h / 2; }
  // wat hij in zijn hand heeft (een bom of een los ding, geen monster)
  get hand() { const h = this.S.held.haak, o = h?.lijf && h.st === 'sling' && !h.neer && !h.werp ? this.S.wereld.van(h.lijf) : null; return o && !o.robot ? o : null; }
  // wat er ook aan zijn touw hangt, ook een monster. Net binnengehaald telt nog niet: anders gooit de tik waarmee je het haakte het meteen weer weg
  get touw() { const h = this.S.held.haak, o = h?.lijf && h.st === 'sling' && !h.neer && !h.werp && !this.S.held.kwak && h.reelT > .10 ? this.S.wereld.van(h.lijf) : null; return o || null; }
  // welke plek in de wereld ligt er onder deze vinger? Niets geraakt is ver weg in die richting
  plek(p, niet) {
    const { S } = this, c = S.camera, d = c.position.clone().set(p.x / scherm.w * 2 - 1, 1 - p.y / scherm.h * 2, .5).unproject(c).sub(c.position).normalize(), P = S.held.pos(), t0 = Math.max(0, (P.x - c.position.x) * d.x + (P.y - c.position.y) * d.y + (P.z - c.position.z) * d.z) * .5, o = c.position.clone().addScaledVector(d, t0), h = S.world.castRay(new S.RAP.Ray(o, d), 60, true, undefined, undefined, undefined, S.held.lijf, k => k.parent()?.handle !== niet?.rb.handle); const q = o.addScaledVector(d, h ? h.timeOfImpact : 40); return { x: q.x, y: q.y, z: q.z };
  }
  // moet dit ding eerst nog een heel rondje? Zoveel is hij al rond (0 tot 1), of niets als het niet hoeft
  rond(o = this.hand) { return o?.eerstRond && this.S.riool.aan && !this.S.riool.hal.open ? Math.min(1, this.S.held.haak.rondes / o.eerstRond) : null; }
  // te vroeg: hij laat het niet vallen, maar laat zien dat je eerst moet draaien
  eerst() { this.misT = .7; const e = this.draai; e.classList.remove('mis'); void e.offsetWidth; e.classList.add('mis'); }
  // heeft hij iets vast, dan is tikken gooien: op de schakelaar, een monster of een bord, en anders gewoon naar de plek waar je tikt. Alleen een bom en een ding dat eerst rond moet gooi je zo niet zomaar weg. Geeft terug of de tik daarvoor was
  gooiTik(p, o) {
    const { S } = this, P = S.held.pos(), r = S.riool, kan = [], erbij = (s, doe) => { if (s < VINGER.raak * Math.max(.9, schaal()) + VINGER.bom) kan.push({ s, doe }); };
    if (r.aan && !r.hal.open && V.len(V.sub(r.hal.knop, P)) < 24) erbij(Math.min(this.naast(p, r.hal.knop, .9), this.bijTeken(p, r.hal.knop)), () => { this.worp = { t: 1.8, q: () => r.hal.knop }; });
    for (const m of S.los) { if (!leeft(m) || m.stuk > 0 || m === o) continue; const c = m.rb.translation(), R = m.robot?.S; if (V.len(V.sub(c, P)) > CFG.haakBereik) continue; const kop = () => R?.bekPunt?.(m) || m.rb.translation(); erbij(Math.min(this.naast(p, c, Math.max(m.half, m.hy || 0)), this.naast(p, kop(), .8), this.bijTeken(p, kop())), () => {
      if (S.lock.nu?.lijf?.handle !== m.rb.handle) S.lock.zet({ lijf: m.rb, half: m.half, vijand: true, vinger: true }); const open = () => m.robot.st === 'open' && m.robot.bek > .45;
      if (R?.slik && o.bom) { if (m.robot.st !== 'open') { S.verhaal.zeg('nogniet', ['Not yet! Wait until he opens his mouth.', 'Keep it. His mouth is still shut.'], 'schrik', 99); return false; } this.worp = { t: 2, q: kop, klaar: open }; } else this.worp = { t: 1.8, q: kop }; }); }
    if (!r.aan) for (const b of S.lock.borden) if (V.len(V.sub(b.p, P)) < 45) erbij(this.naast(p, b.p, .6), () => { this.worp = { t: 1.8, q: () => b.p }; });
    if (!kan.length) { if (o.bom || o.eerstRond) return false; const q = this.plek(p, o); if (S.lock.nu) S.lock.uit(); this.laatst = null; this.worp = { t: 1.8, q: () => q }; this.wijs(p, true); return true; } kan.sort((a, b) => a.s - b.s); if ((this.rond(o) ?? 1) < 1) { this.wijs(p, false); this.eerst(); return true; } this.wijs(p, kan[0].doe() !== false); return true;
  }
  // hoeveel pixels naast het gouden teken, als dat bij dit ding hoort
  bijTeken(p, q) { const h = this.hierP; return h && V.len(V.sub(h.q, q)) < .8 ? Math.hypot(h.x - p.x, h.y - p.y) - 24 : 1e9; }
  worpDoel() { return this.worp ? { punt: { ...this.worp.q() }, precies: true } : null; /* precies: het gaat naar deze plek, ook als hij nog niet rondgedraaid heeft */ }
  mikYaw() { if (!this.worp) return null; const q = this.worp.q(), P = this.S.held.pos(); return Math.atan2(q.x - P.x, q.z - P.z); } /* waar hij heen gooit telt als waar je kijkt: de camera hoeft er nog niet te zijn */
  worpStap(dt) {
    const o = this.hand, w = this.worp; if (w) { w.t -= dt; if (!w.los && this.touw && (!w.klaar || w.klaar())) { w.los = true; invoer.rand.haak = true; } if (w.t <= 0 || w.los && !this.S.held.haak && (w.na = (w.na || 0) + dt) > .25) this.worp = null; return; }
    if (o && invoer.rand.haak && (this.rond(o) ?? 1) < 1) { delete invoer.rand.haak; this.eerst(); } /* ook met de knop laat hij het niet meer te vroeg vallen */
  }
  // groot in beeld: eerst draaien (een ring om hem heen die volloopt), en waar je daarna op moet tikken
  borden(dt) {
    const { S } = this, o = this.aan ? this.hand : null, u = this.rond(o), P = S.held.pos(), d = this.draai, draai = u !== null && u < 1; this.misT = Math.max(0, this.misT - dt); if (d.hidden === draai) d.hidden = !draai; $('stokL').classList.toggle('moet', draai);
    if (draai) { const b = this.beeld({ x: P.x, y: P.y + .1, z: P.z }); if (b) d.style.transform = `translate(${b.x}px,${b.y}px)`; const v = Math.round(u * 60) / 60; if (v !== this.uv) { this.uv = v; d.style.setProperty('--u', v); } const t = this.misT > 0 ? 'Spin first!' : u > .02 ? 'Keep going!' : 'Spin it!'; if (d.lastElementChild.textContent !== t) d.lastElementChild.textContent = t; }
    const les = S.verhaal.nu?.L, k = this.aan && S.robots.cirkels.find(C => C.id === 'krokodil')?.robots[0]; let q = null, t = 'Tap'; const stun = S.wereld.stun; if (this.aan && stun.vliegt && stun.st === 'hoog' && stun.t > .25) q = stun.p; else if (this.aan && stun.st === 'drijft') { q = stun.p; t = 'Tap to grab'; } else if (u === 1) { q = S.riool.hal.knop; t = 'Tap to throw'; } else if (o?.bom && k && leeft(k) && k.robot.st === 'open' && S.riool.fase === 'baas') { q = k.robot.S.bekPunt(k); t = 'Tap to throw'; } else if (this.aan && les?.tik && !draai) q = (les.hier || les.wijs || les.richt)?.(S.verhaal.c);
    const e = this.hier, b = q && this.beeld(q), aan = !!q && !(this.worp?.los); if (e.hidden === aan) e.hidden = !aan; this.hierP = null;
    if (aan) {
      let x = b ? b.x : scherm.w / 2, y = b ? b.y : 62; const X = Math.max(40, Math.min(scherm.w - 40, x)), Y = Math.max(62, Math.min(scherm.h - 40, y)), uit = !b || X !== x || Y !== y; x = X; y = Y; if (this.hand || q === stun.p) this.hierP = { x, y, q }; /* ook als het ding zelf net buiten beeld is kun je op dit teken tikken */
      /* staat het buiten beeld, dan draait de camera er rustig naartoe, tot jij veegt */ if (uit && (this.hand || q === stun.p && stun.st === 'hoog') && S.cam.stil > .25 && !S.lock.nu) { const c = S.camera.position, dx = q.x - c.x, dz = q.z - c.z, k = 1 - Math.exp(-3.2 * dt); let a = Math.atan2(-dx, -dz) - S.cam.yaw; a -= 2 * Math.PI * Math.round(a / (2 * Math.PI)); S.cam.yaw += a * k; S.cam.pitch += (Math.max(-1, Math.min(.8, -Math.atan2(q.y - c.y, Math.hypot(dx, dz)) + .12)) - S.cam.pitch) * k; }
 e.style.transform = `translate(${x}px,${y}px)`; if (e.lastElementChild.textContent !== t) e.lastElementChild.textContent = t;
    }
  }
  // de poot van de robotspin die vastzit (spinspel.js): een tik ernaast telt ruim mee, want hij is dun en je hebt maar twee tellen
  poot() { const { S } = this, w = S.spin.aan && S.spin.V.mikpunt() && S.spin.doel(S.held.pos(), () => true, () => 0); return w || null; }
  // een korte tik op een lege plek van het scherm
  tik(p, loop = false) {
    const { S } = this, { held: h, lock } = S; if (!this.aan) return; if (S.spin.aan && !h.haak) { const w = this.poot(); if (w && this.naast(p, w.punt, 1.2) < VINGER.raak * Math.max(.9, schaal()) + VINGER.bom) { this.wijs(p, true); this.mik = { t: .2, doel: w }; S.doel = w; invoer.rand.haak = true; return; } const k = this.beeld(S.kling.p); if (k && Math.hypot(k.x - p.x, k.y - p.y) < VINGER.kling) { invoer.rand.raad = true; return; } } if (h.bomHand) { if (!loop && !h.bomWorp && h.bomT > .12) this.bomTik(p); return; } { const o = this.touw; if (o && !(loop && o.robot) && this.gooiTik(p, o)) return; if (h.haak && h.haak.st !== 'mis' && h.haak.lijf && S.wereld.van(h.haak.lijf)?.robot) return; /* een monster dat nog onderweg is: deze tik doet niets */ } const max = VINGER.raak * Math.max(.9, schaal()), los = !h.zwem && !h.gepakt && (!h.haak || h.haak.st === 'mis'), P = h.pos(), kan = [], ver = q => V.len(V.sub(q, P));
    const erbij = (s, q, doe) => { if (s < max) kan.push({ s: Math.max(0, s), q, doe }); };
    for (const o of S.los) {
      if (o.stuk > 0 || isWeg(o)) continue; const c = o.rb.translation(), l = ver(c), hier = { lijf: o.rb, half: o.half };
      if (leeft(o)) { if (l > CFG.haakBereik) continue; const r = o.robot?.S, L = [c, r?.mikPunt?.(o), r?.bekPunt?.(o)].filter(Boolean); erbij(Math.min(...L.map(q => this.naast(p, q, Math.max(o.half, o.hy || 0)))) - 6, { ...hier, vijand: true, vinger: true }, 'lock'); }
      else if (o.stunbom) { if (los && l > .4 && l < CFG.haakBereik) erbij(Math.min(this.naast(p, c, o.half) - VINGER.stun, this.bijTeken(p, S.wereld.stun.p)), hier, 'haak'); } /* de stunbom in de lucht of in het water: hij is klein, dus een ruime tik telt */
      else if (los && l > .4 && l < (o.bom ? BOM.pak : CFG.haakBereik) && !o.robot) erbij(this.naast(p, c, o.half) - (o.bom ? VINGER.bom : o.kristal || o.plaat ? VINGER.stun : 0), { ...hier, ...(o.bom ? { bom: true } : {}) }, 'haak'); }
    if (los) for (const a of lock.ringen) { const l = ver(a.p); if (l > 2.5 && l < CFG.haakBereik) erbij(this.naast(p, a.p, .5) - VINGER.bom, { p: a.p, a, ring: a }, 'haak'); }
    kan.sort((a, b) => a.s - b.s); const b = kan.find(k => lock.zicht(k.q)); if (S.riool.aan && S.kling.aan && !(b && (b.s <= 4 || this.vecht && b.doe === 'lock'))) { const k = this.beeld(S.kling.p); if (k && Math.hypot(k.x - p.x, k.y - p.y) < VINGER.kling) { invoer.rand.raad = true; return; } }
    if (!b) { /* naast alles: de lock gaat los, maar niet als je net een knop miste, en niet door een klein duwtje van je loopduim */ if (!loop && !knopBij(p, 26)) { this.wijs(p, false); this.laatst = null; lock.uit(); } return; }
    this.wijs(p, true); if (b.doe === 'lock') { if (los && S.wereld.van(b.q.lijf)?.robot?.buit && (S.doel?.kristal || S.rob.octo.tik(p))) { invoer.rand.haak = true; return; } /* zweeft er een kristal los bij de octopus, dan is een tik op hem genoeg */ if (lock.nu?.lijf?.handle !== b.q.lijf.handle) { lock.zet(b.q); return; } /* nog een tik op het monster waar je lock al op staat: haken. Precies hetzelfde als de Hook-knop */ if (los && S.doel?.lijf?.handle === b.q.lijf.handle) invoer.rand.haak = true; return; }
    const q = b.q, a = lock.plek(q); this.mik = { t: .2, doel: { punt: { x: a.x, y: a.y, z: a.z }, a: q.a, lijf: q.lijf, half: q.half, bom: !!q.bom, nabij: !!q.lijf && h.opGrond && Math.hypot(a.x - P.x, a.z - P.z) - q.half < 1.3 && Math.abs(a.y - P.y) < 1.1 } }; S.doel = this.mik.doel; invoer.rand.haak = true;
  }
  // de stunbom in zijn hand: hij gaat naar waar je tikt. Op een monster daarheen, op de grond rollen, in de lucht omhoog
  bomTik(p) {
    const { S } = this, P = S.held.pos(); let b = null, s0 = VINGER.raak * Math.max(.9, schaal()); for (const o of S.los) if (leeft(o) && (!o.robot?.S.slik || S.lock.weer && o.robot.S.stunbaar(o, S.robots))) { const c = o.robot?.S.slik ? { ...o.rb.translation(), y: WATER.y + .3 } : o.rb.translation(); if (V.len(V.sub(c, P)) > (o.robot?.S.slik ? 50 : 24)) continue; const s = this.naast(p, c, Math.max(o.half, o.hy || 0)); if (s < s0) { s0 = s; b = o; } }
    const c = S.camera, d = c.position.clone().set(p.x / scherm.w * 2 - 1, 1 - p.y / scherm.h * 2, .5).unproject(c).sub(c.position).normalize(); S.stunb.tikD = b ? S.stunb.naar(b, P.y - CFG.zweefhoogte, true) : S.stunb.doel({ o: c.position, d }); this.wijs(p, true); invoer.rand.slaan = true;
  }
  // stond je lock al op een monster toen je de bom pakte, dan gooit hij vanzelf: zodra de bom vol in zijn hand is, en een keer per bom. Ook als het ver weg is of achter een muur zit
  bomVanzelf() {
    const { S } = this, h = S.held; if (!h.bomHand || h.bomWorp) { this.bomGoed = false; return; } if (this.bomGoed || h.bomT < STUN.pak.klaar || S.wiel.open || S.riool.film) return; const q = S.lock.nu, o = q?.vijand && q.lijf && S.wereld.van(q.lijf); if (!o || !leeft(o) || o.robot?.S.slik && !(S.lock.weer && o.robot.S.stunbaar(o, S.robots))) return;
    this.bomGoed = true; S.stunb.tikD = S.stunb.naar(o, h.pos().y - CFG.zweefhoogte, true); invoer.rand.slaan = true;
  }
  // een kringetje waar je tikte: goud als het iets koos
  wijs(p, raak) { const e = this.el; e.style.transform = `translate(${p.x}px,${p.y}px)`; e.classList.toggle('raak', raak); e.animate?.([{ opacity: raak ? 1 : .45, scale: raak ? 1.5 : .7 }, { opacity: 0, scale: raak ? .8 : 1.1 }], { duration: raak ? 340 : 240, easing: 'ease-out' }); }
  doel() { return this.mik?.doel || null; }
  // geen mikpunt nodig: hangt er een ring of drijft er een bom in beeld waar hij bij kan, dan pakt Hook de dichtste bij het midden. Zoekt een paar keer per tel
  zoek() {
    const { S } = this, h = S.held, P = h.pos(); this.kans = null; if (!this.aan || h.haak || h.zwem || h.gepakt || h.sleur) return; let s0 = 1; if (S.spin.aan) { const w = this.poot(), b = w && this.beeld(w.punt); if (b && b.x > scherm.w * .1 && b.x < scherm.w * .9 && b.y > 0 && b.y < scherm.h) this.kans = w; return; } const kijk = (q, ver, doel) => { const l = V.len(V.sub(q, P)); if (l < 2.5 || l > ver) return; const b = this.beeld(q); if (!b) return; const x = b.x / scherm.w * 2 - 1, y = b.y / scherm.h * 2 - 1, s = Math.hypot(x, y * .6); if (Math.abs(x) > .8 || Math.abs(y) > .97 || s > s0) return; const z = { p: q, ...doel }; if (!S.lock.zicht(z)) return; s0 = s; this.kans = { punt: { ...q }, a: doel.a, lijf: doel.lijf, half: doel.half, bom: !!doel.bom }; };
    for (const a of S.lock.ringen) kijk(a.p, CFG.haakBereik, { a, ring: a }); for (const o of S.los) if (o.bom && !(o.stuk > 0) && !isWeg(o)) kijk({ ...o.rb.translation() }, BOM.pak, { lijf: o.rb, half: o.half, bom: true });
  }
  kansDoel() { const k = this.kans; if (k?.poot && !this.S.spin.V.mikpunt()) return this.kans = null; if (k?.lijf) { const o = this.S.wereld.van(k.lijf); if (!o || isWeg(o)) return null; k.punt = { ...k.lijf.translation() }; } return k; }
  // een dash terwijl hij rent: daarna rent hij door met zijn armen naar achteren, tot je de linkerstick loslaat. Elke dash daarna maakt hem sneller (vaartN in fysica.js). Niet op de eilanden bij de krokodil: daar rent hij zo het water in, dus daar moet je Dash vasthouden
  dashRen(dt) {
    const { S } = this, h = S.held, v = h.snel(), r = S.riool; this.dashT = Math.max(0, (this.dashT || 0) - dt); if (!this.aan) return; if (invoer.rand.dash && !h.sprintAan && Math.hypot(v.x, v.z) > VINGER.rent) this.dashT = .30;
    if (this.dashT > 0 && h.dashT > 0 && h.dash?.soort !== 'terug' && !h.sprintAan && Math.hypot(invoer.x, invoer.y) > .3 && !(r.aan && r.fase === 'baas') && !h.zwem && !h.klim && !h.sleur && !h.blok) { this.dashT = 0; invoer.rand.sprint = true; }
  }
  // elk beeld, net nadat de lock de camera stuurde
  stap(dt) {
    const { S } = this; if (this.mik && ((this.mik.t -= dt) <= 0 || S.held.haak && S.held.haak.st !== 'mis')) this.mik = null; if (invoer.soort !== 'touch') { this.vecht = false; this.kans = this.worp = null; return; } if (invoer.bomMik && S.lock.nu) { S.lock.uit(); this.laatst = null; } /* zelf mikken met de bom gaat voor de lock */ this.worpStap(dt); if (this.aan) this.bomVanzelf(); this.dashRen(dt); this.borden(dt); if ((this.kansT -= dt) <= 0) { this.kansT = .12; this.zoek(); }
    const P = S.held.pos(), bij = q => Math.hypot(q.x - P.x, q.z - P.z), monster = o => leeft(o) && (o.robot ? o.robot.C.aan && o.robot.C.binnen : true); let l0 = 99, dichtst = null, baas = false;
    for (const o of S.los) if (monster(o)) { const q = o.rb.translation(), l = bij(q) - o.half; if (o.robot?.S.slik) baas = true; /* de krokodil raak je alleen als hij ligt, zie nodig */ else if (l < (o.robot ? VINGER.vecht : VINGER.pop)) l0 = Math.min(l0, l); }
    this.vecht = l0 < 99 || baas || !!S.lock.nu?.vijand; const nu = S.lock.nu;
    // je monster is kapot: door naar het volgende dat je ziet
    if (nu?.vinger) this.laatst = nu.lijf; else if (nu) this.laatst = null; else if (this.laatst) { const o = S.wereld.van(this.laatst); this.laatst = null; if (this.aan && (!o || isWeg(o))) { let l1 = VINGER.volgend; for (const o of S.los) if (o.robot && monster(o)) { const q = o.rb.translation(), l = bij(q), b = this.beeld(q); if (l < l1 && b && b.x > scherm.w * .06 && b.x < scherm.w * .94 && b.y > 0 && b.y < scherm.h) { l1 = l; dichtst = o; } } if (dichtst) S.lock.zet({ lijf: dichtst.rb, half: dichtst.half, vijand: true, vinger: true }); } }
    { const h = S.held, r = S.riool, o = h.haak?.lijf && S.wereld.van(h.haak.lijf), k = baas && S.robots.cirkels.find(C => C.id === 'krokodil')?.robots[0]; this.raakNu = !h.bomHand && (S.spin.aan || l0 < VINGER.slaan || !h.opGrond && l0 < VINGER.vecht || !!o?.robot || !!h.steekBezig?.() || S.verhaal.nu?.L.knop === 'slaan' || r.aan && r.fase === 'ren' && r.kratten.some(q => !(q.stuk > 0) && bij(q.rb.translation()) < 6) || !!k && k.robot.st === 'suf' && leeft(k)); } /* er is nu iets te raken: dan slaat hij al als je de knop raakt, en anders pas als je loslaat */
    const nodig = this.nodig(P, bij, l0); for (const n of KNOPPEN) { this.na[n] = nodig[n] ? n === 'blok' ? VINGER.naBlok : VINGER.na : Math.max(0, (this.na[n] || 0) - dt); const g = this.na[n] > 0; if (g !== this.groot[n]) { this.groot[n] = g; $('k-' + n).classList.toggle('stip', !g); } } $('k-dash').classList.toggle('sprint', !!S.held.sprintAan); { const uit = !!S.rob.octo?.dashUit; if (uit !== this.dashUit) { this.dashUit = uit; $('k-dash').classList.toggle('uit', uit); } } /* de octopus heeft je boosters uitgezet: de knop wordt grijs */
  }
  // een knop is alleen groot als je er nu echt iets aan hebt. Tikken kan altijd: dan hoeft de knop niet. De aanvalsknop is altijd groot, en wordt doffer als slaan even niet kan (spel.js)
  nodig(P, bij, l0) {
    const { S } = this, { held: h, riool: r, lock, doel: d } = S, les = S.verhaal.nu?.L, wijst = [les?.tik ? '' : les?.knop, S.verhaal.raadT > 0 ? S.verhaal.raadKnop : '', les?.knop === 'sprint' ? 'dash' : ''];
    const u = Object.fromEntries(KNOPPEN.map(n => [n, wijst.includes(n)])); u.slaan = true; if (h.sleur) { u.spring = true; return u; } if (h.gepakt) return u; if (h.zwem) { u.dash = true; u.spring ||= !!h.zwem.rand; return u; }
    const vast = h.haak && h.haak.st !== 'mis', o = vast && h.haak.lijf && S.wereld.van(h.haak.lijf), ren = r.aan && r.fase === 'ren', l = ren ? langsBuis(BUIZEN[0], P).langs : 0;
    u.spring = u.dash = true; { const k = S.rob.octo?.knopNu; if (k) u[k] = true; if (S.rob.octo?.rolOok) u.rol = true; } /* de octopus: rollen of haken, precies als het nodig is. Onder een plaat kun je ook door rollen */
    /* Block: er begint nu een aanval die je kunt blokken, of er is een bol onderweg. Blokken helpt alleen aan de kant waar je heen kijkt: komt het van achteren, dan blijft hij klein */
    const voor = (q, g) => Math.abs(kort(Math.atan2(q.x - P.x, q.z - P.z) - S.cam.yaw - Math.PI)) < g / 57.3; u.blok ||= !!h.blok || S.spin.aan && S.spin.prikKomt() !== null && voor(S.spin.L.p, BLOK.draai) || S.robots.bollen.some(b => b.st === 'heen' && bij(b.p) < VINGER.bol && voor(b.p, BLOK.bol.hoek)) || S.robots.cirkels.some(C => C.aan && C.binnen && C.robots.some(b => leeft(b) && !b.robot.S.slik && b.robot.st !== 'steiger' /* over de stamp spring je heen, blokken helpt niet */ && valtAan(b) && voor(b.rb.translation(), BLOK.draai)));
    /* Hook: alleen bij een ring om aan te slingeren, en zolang hij eraan hangt. Monsters en dingen haak en gooi je door te tikken */
    u.haak ||= vast ? h.haak.soort === 'punt' : !!(d?.a || d?.ring || this.kans?.a);
    /* Roll: alleen waar je er anders niet onderdoor komt */
    u.rol ||= ren && l > LAAG.langs - VINGER.buis && l < LAAG.langs + 1 || !r.aan && LAAGTE.some(b => Math.abs(P.x - b.p[0]) < b.s[0] / 2 + .5 && Math.abs(P.z - b.p[2]) < b.s[2] / 2 + 6 && P.y < b.p[1] + 1); return u;
  }
}
