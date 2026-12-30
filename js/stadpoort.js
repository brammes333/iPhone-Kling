// De poort naar de tuin van Cam Leon, achter in Laundry Alley (PLEKKEN.tuin in stadkaart.js). Hangt als stukje aan de stad (STADSDELEN in plekken.js, wat elk stukje mag hebben staat in stadspel.js).
// Erachter ligt de tuin zelf (stadtuin.js): staat de poort open, dan loop je er zo in. Drie standen (S.stad.tuin.stand): op slot met een ketting en een bordje van Cam, open als Cam je de klus gaf, en na de robotspin afgezet: er is alleen nog een gat dat rookt. Vraag je Kling om raad, dan wijst hij de weg van de winkel naar de poort langs WEG.
import * as T from 'three';
import { TUINPLEK } from './stadkaart.js';
import { Korf, STOF, glad, klem, mix, plaats } from './stadbak.js';
import { Stof, houtbord } from './tuinstof.js';
import { kl } from './deelgeluid.js';
import { knip, moe } from './knip.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), GROEP = 0x0008ffff;
// van de deur van Cells & Blades: naar Bridge Street, omhoog, en dan Laundry Alley in tot het einde
export const WEG = [[22.4, -21], [10.5, -26.5], [11, -54.6], [-38, -57], [-60.9, -56.6]];
// het hek staat achter in de open strook tussen de huizen: midden, hoogte en waar het naartoe kijkt
const [E, E2] = TUINPLEK.muren.poort, YAW = Math.atan2(-(E2[1] - E[1]), E2[0] - E[0]), BREED = Math.hypot(E2[0] - E[0], E2[1] - E[1]);
export const POORT = { x: (E[0] + E2[0]) / 2, y: TUINPLEK.y, z: (E[1] + E2[1]) / 2, yaw: YAW };
// twee deuren van planken die de steeg in opengaan. b = een deur breed, x = waar de scharnieren zitten (links en rechts), open = hoe ver
const DEUR = { b: 1.12, h: 2.34, z: .20, x: 1.13, open: 1.95 };
// alles wat er gezegd wordt (nummers staan in docs/delen/tuin.md)
const SLOT = [['kling', 'It says there is no garden. So there is a garden.', 'grap'], ['held', 'Locked.', 'held'], ['kling', 'You rattled it. It is still locked. Rattle more?', 'grap']], NA = [['kling', 'He is selling the hole. Of course he is selling the hole.', 'grap'], ['held', 'I am not going back in there.', 'held'], ['kling', 'We made that. Not everybody can say that about a hole.', 'grap']];

export class StadPoort {
  constructor(stad) {
    knip(this.bouw_StadPoort(...arguments));
  }
  *bouw_StadPoort(stad) {
    this.stad = stad; const S = this.S = stad.S, g = this.g = new T.Group(); g.position.set(POORT.x, POORT.y, POORT.z); g.rotation.y = YAW; stad.g.add(g); this.t = 0; this.w = v3(); if (moe()) yield; this.keer = {}; this.gezegd = new Set(); const stof = stad.stad.stof || stad.stad.winkel.cabine.material, los = (ouder, f) => { const k = new Korf(91); f(k); const m = new T.Mesh(k.los(), stof); m.castShadow = m.receiveShadow = false; ouder.add(m); return m; }, h = { stof: STOF.hout }, ijzer = { stof: STOF.plaat }, { b: B, h: L, z: Z, x: X } = DEUR;
    /* de deuren in het hek: het kozijn blijft, de deuren draaien. Erachter ligt de tuin */ if (moe()) yield; los(g, k => { for (const s of [-1, 1]) k.doos(s * (X + .06) - .06, -.05, .10, s * (X + .06) + .06, L + .14, .27, '#4d3626', h); k.doos(-X - .24, L + .02, .09, X + .24, L + .20, .29, '#553c2a', h); });
    if (moe()) yield; this.deuren = [-1, 1].map(s => { const d = new T.Group(); d.position.set(s * X, 0, Z); g.add(d); /* e = van het scharnier af naar het midden */ los(d, k => { const e = (a, b) => s < 0 ? [a, b] : [-b, -a], bak = (a, y0, z0, b, y1, z1, kl, o) => { const [p, q] = e(a, b); k.doos(p, y0, z0, q, y1, z1, kl, o); }, st = (a, y0, b, y1, z, r, kl, n, o) => k.staaf([-s * a, y0, z], [-s * b, y1, z], r, kl, n, o); for (let i = 0; i < 4; i++) { const x = .02 + i * (B - .04) / 4; bak(x + .012, .05 + .03 * Math.sin(i * 2.3 + s), 0, x + (B - .04) / 4 - .012, L - .02 - .05 * Math.abs(Math.sin(i * 1.7 + s)), .05, ['#7d583b', '#6d4c34', '#8b6646'][(i * 5 + (s > 0 ? 1 : 0)) % 3], h); } for (const y of [.42, 1.72]) bak(.05, y, .05, B - .05, y + .15, .10, '#5a4030', h); st(.12, .58, B - .12, 1.74, .075, .05, '#5a4030', 4, h); for (const y of [.49, 1.79]) bak(-.04, y - .035, .10, .36, y + .035, .125, '#3a3431', ijzer); st(B - .16, .98, B - .16, 1.24, .13, .018, '#2e2a28', 6, ijzer); }); return d; });
    /* op slot: een ketting met een slot, en het bordje van Cam */ if (moe()) yield; const s = this.slot = new T.Group(); g.add(s); los(s, k => { const P = [[-.42, 1.30, .33], [-.10, 1.13, .345], [.12, 1.12, .345], [.44, 1.26, .33]]; for (let i = 0; i < 3; i++) { const p = P[i], q = P[i + 1], n = 7; for (let j = 0; j < n; j++) { const e = (j + .12) / n, f = (j + .88) / n, m = u => [mix(p[0], q[0], u), mix(p[1], q[1], u) - .05 * Math.sin(Math.PI * u), mix(p[2], q[2], u) + (j % 2 ? .008 : 0)]; k.staaf(m(e), m(f), .016, j % 2 ? '#8c8378' : '#6f675e', 4, ijzer); } } k.doos(-.09, .86, .325, .10, 1.06, .385, '#b08a3c', ijzer); k.staaf([-.05, 1.06, .355], [-.05, 1.13, .355], .014, '#9a948c', 5, ijzer); k.staaf([.06, 1.06, .355], [.06, 1.13, .355], .014, '#9a948c', 5, ijzer); });
    if (moe()) yield; const bord = (regels, br, ho, p, rol, o) => { const m = houtbord(regels, br, ho, o); m.traverse(q => { if (q.material?.map) { q.material.emissive = new T.Color('#ffffff'); q.material.emissiveMap = q.material.map; q.material.emissiveIntensity = .30; } }); m.position.set(...p); m.rotation.z = rol; return m; };
    if (moe()) yield; this.bordSlot = bord([['THERE IS', 1], ['NO GARDEN', 1.7], ['KEEP OUT OF IT', 1.05]], 1.12, .70, [.02, 1.72, .345], -.05, { hout: '#8f7046' }); if (moe()) yield; s.add(this.bordSlot);
    /* na de robotspin: planken en lint kriskras voor het gat, en Cam verkoopt het */ const n = this.na_ = new T.Group(); g.add(n); los(n, k => { for (const [x, y, r, l, kl] of [[.02, .66, .13, 2.75, '#8a6238'], [-.03, 1.96, -.15, 2.7, '#7a5632'], [.0, 1.16, -.04, 2.6, '#83603c']]) k.op(plaats(x, y, .33 + (r < 0 ? .045 : 0), 0, 0, r), () => { k.doos(-l / 2, -.09, -.02, l / 2, .09, .02, kl, h); for (const q of [-1, 1]) k.kist(q * (l / 2 - .08), 0, .024, .025, .025, .012, '#c9b8a0'); }); /* rood en wit lint van paal naar paal */ for (const [p, q] of [[[-BREED / 2 + .22, 1.18, .52], [BREED / 2 - .22, .92, .52]], [[-BREED / 2 + .22, .72, .54], [BREED / 2 - .22, 1.32, .54]]]) { const m = 18; for (let i = 0; i < m; i++) { const e = i / m, f = (i + 1) / m, y = u => mix(p[1], q[1], u) - .13 * Math.sin(Math.PI * u), zz = u => p[2] + .03 * Math.sin(u * 17); k.vier([mix(p[0], q[0], e), y(e), zz(e)], [mix(p[0], q[0], f), y(f), zz(f)], [mix(p[0], q[0], f), y(f) + .085, zz(f)], [mix(p[0], q[0], e), y(e) + .085, zz(e)], i % 2 ? '#efe6d6' : '#c2342a', { gloed: .12 }); } } });
    if (moe()) yield; this.bordNa = bord([['HOLE FOR SALE', 1.5], ['ONE OWNER. LIKE NEW.', .9]], 1.62, .60, [.04, 1.44, .60], .06, { hout: '#a8854f' }); if (moe()) yield; n.add(this.bordNa);
    this.rook = new Stof(g, 12); this.rookT = 0;
    /* de open deuren staan de steeg in: daar loop je niet doorheen. Zijn ze dicht, dan houdt een plaat je tegen */ const { RAP, world } = S, C = RAP.CoefficientCombineRule, O = stad.OFF, plaat = (x, y, z, hx, hy, hz, yaw) => { const c = Math.cos(YAW), n = Math.sin(YAW), q = new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), YAW + yaw), lijf = world.createRigidBody(RAP.RigidBodyDesc.fixed().setTranslation(O.x + POORT.x + x * c + z * n, O.y + POORT.y + y, O.z + POORT.z - x * n + z * c).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })), k = world.createCollider(RAP.ColliderDesc.cuboid(hx, hy, hz).setFriction(.9).setFrictionCombineRule(C.Min).setRestitution(0).setCollisionGroups(GROEP), lijf); k.doorkijk = true; return k; };
    if (moe()) yield; this.botsOpen = [-1, 1].map(s => { const h = s * DEUR.open, a = -s * B / 2; return plaat(s * X + Math.cos(h) * a, L / 2, Z - Math.sin(h) * a, B / 2, L / 2, .06, h); }); if (moe()) yield; this.botsDicht = [plaat(0, L / 2 + .3, Z, X + .1, L / 2 + .3, .09, 0)]; for (const c of this.botsDicht) { if (moe()) yield; c.rijdt = true; } if (moe()) yield; this.zet();
  }
  get stand() { const t = this.stad.tuin?.stand, s = this.S.plekken?.s; return t ? t === 'dicht' ? 'slot' : t : s?.spin ? 'na' : this.stad.taak === 'tuin' ? 'open' : 'slot'; }
  // zet alles zoals het hoort bij waar je bent in het verhaal
  zet() { const s = this.nu = this.stand; this.slot.visible = s === 'slot'; this.na_.visible = s === 'na'; this.deuren.forEach((d, i) => { d.visible = s !== 'na'; d.rotation.y = s === 'open' ? (i ? 1 : -1) * DEUR.open : 0; }); for (const c of this.botsOpen) c.setEnabled(s === 'open' && this.stad.aan !== false); for (const c of this.botsDicht) c.setEnabled(s !== 'open' && this.stad.aan !== false); }
  begin() { this.t = 0; this.keer = {}; this.gezegd.clear(); this.ruk = 0; this.rook.leeg(); this.zet(); }
  uit() { for (const c of [...this.botsOpen, ...this.botsDicht]) c.setEnabled(false); }

  // ---- elk beeld ----
  stap(dt, p) {
    const { S, stad } = this; this.t += dt; const l = Math.hypot(p.x - POORT.x, p.z - POORT.z); if (l > 75) return; if (this.stand !== this.nu) this.zet(); const film = !!S.riool.film;
    /* de open deuren bewegen een beetje in de wind, de dichte rammelen als je eraan trekt */ const [d0, d1] = this.deuren; if (this.nu === 'open') { d0.rotation.y = -DEUR.open + .035 * Math.sin(this.t * .9) + .015 * Math.sin(this.t * 2.3); d1.rotation.y = DEUR.open + .03 * Math.sin(this.t * .8 + 1); } else if (this.nu === 'slot') { this.ruk = Math.max(0, (this.ruk || 0) - dt); const k = .012 * Math.abs(Math.sin(this.ruk * 40)) * glad(0, .2, this.ruk); d0.rotation.y = -k; d1.rotation.y = k; this.bordSlot.rotation.z = -.05 + .10 * Math.sin(this.ruk * 15) * this.ruk; }
    if (this.nu === 'na') { if ((this.rookT -= dt) <= 0) { this.rookT = .42; this.rook.pof(v3((Math.random() - .5) * 1.2, .5 + Math.random() * 1.7, .55), { n: 1, maat: .8, groei: 3.2, v: .3, op: 1.25, T: 4.6, kleur: this.stad.moment === 'avond' ? '#8f8a94' : '#a89a90', sterk: .62, wijd: .12 }); } this.rook.stap(dt); }
    if (film || l > 15 || Math.abs(p.y - POORT.y) > 5) return; if (!S.praat.nu && !S.praten.bezig && l < 11 && !stad.tuin?.binnenZone /* ben je er al doorheen, dan hoeft het niet meer */) this.eerst(l); const q = stad.wer(this.w.set(POORT.x + Math.sin(YAW) * .5, POORT.y + .72, POORT.z + Math.cos(YAW) * .5), this.w);
    if (this.nu !== 'open') S.doen.bied({ id: 'tuinpoort', tekst: this.nu === 'na' ? 'Look at the hole' : 'Try the gate', p: q, r: 2.7, doe: () => this.doe() });
  }
  // de eerste keer dat je in de buurt komt
  eerst(l) { const s = this.nu; if (this.gezegd.has(s)) return; this.gezegd.add(s); if (s === 'open') this.stad.zeg('That is the gate. It is open. Open is worse.', 'ernst', { voor: 2 }); else if (s === 'na') this.stad.zeg('Still smoking. We are very thorough.', 'grap', { voor: 2 }); }
  doe() {
    const { S } = this, A = S.geluid; const L = this.nu === 'na' ? NA : SLOT, k = this.nu + 'n', [wie, t, soort] = L[(this.keer[k] = (this.keer[k] ?? -1) + 1) % L.length]; if (this.nu === 'slot') { this.ruk = .7; kl(S, 'G04', .42, {}, () => { A.blik(.3); A.tok(.4); }); } S.praat.zeg(t, soort, { voor: 3, ...(wie === 'held' ? { wie } : {}) });
  }

  // ---- raad: de weg erheen ----
  raad() {
    const { S, stad } = this, p = stad.p, l = Math.hypot(p.x - POORT.x, p.z - POORT.z), wijs = (x, y, z, r = .9) => S.kling.wijs(stad.wer({ x, y, z }, v3()), 3, r, 'plat'); if (stad.taak !== 'tuin') { if (l > 8 || this.nu !== 'na') return false; stad.zeg('Nothing left in there. Only smoke, and a very big hole.', 'gewoon', { voor: 3 }); wijs(POORT.x, POORT.y + 1.3, POORT.z + .5); return true; }
    if (l < 10) { stad.zeg('In there. Around the corner, and through the gate. You first.', 'grap', { voor: 3 }); wijs(POORT.x, POORT.y + 1.3, POORT.z - .8); return true; }
    let best = 1e9, n = 1; for (let i = 1; i < WEG.length; i++) { const [ax, az] = WEG[i - 1], [bx, bz] = WEG[i], u = klem(((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)), d = Math.hypot(ax + (bx - ax) * u - p.x, az + (bz - az) * u - p.z) - i * .01; if (d < best) { best = d; n = u > .93 && i < WEG.length - 1 ? i + 1 : i; } }
    const [x, z] = WEG[n], a = Math.hypot(x - p.x, z - p.z), k = Math.min(1, 14 / (a || 1)), q = { x: p.x + (x - p.x) * k, z: p.z + (z - p.z) * k }; stad.zeg(n <= 2 ? 'The garden is up Bridge Street, then left. You nodded, so now we are gardeners.' : n === 3 ? (p.x > 3 ? 'Left here. Laundry Alley. All the way down.' : 'Straight on. This alley smells like soap and trouble.') : 'At the end of this alley. Where the green stuff grows.', 'gewoon', { voor: 3 }); wijs(q.x, stad.vloer({ x: q.x, y: p.y + 2, z: q.z }) + 1.2, q.z); return true;
  }
}
