// Het kapotte kastje op zijn paal in de sluishal: het schiet om de twee tellen een langzame bol. Blok je die precies op tijd, dan vliegt hij terug. Erheen rennen en slaan mag ook.
import * as T from 'three';
import { KAST as W } from './robotwaarden.js';
import { V } from './fysica.js';
import { draai, glad, yawQ } from './robotgang.js';
import { STAAL, bol, deel, groep, gloei, huid, kegel, klem, plaat, samen, v3 } from './robotvorm.js';
import { HAL, langsHal } from './rioolkaart.js';
const LOOP = { x: 0, y: .02, z: .42 };
export const Kast = {
  W, soort: 'middel', maat: [.6, .6, .6], half: .36, hy: .5, plek: 0, actief: 'wacht', zweeft: true, vast: true, groepen: 0xffffffff, blijft: { wacht: 1, laad: 1, schiet: 1 },
  botsvorm: R => [R.ColliderDesc.cuboid(.30, .28, .30)],
  begin(o) { const r = o.robot, C = r.C; Object.assign(r, { yaw: HAL.yaw + Math.PI, schokT: 0, tel: 0 }); o.hy = C.y + W.hoog; o.p = [C.x, o.hy, C.z]; o.rb.lockTranslations(true, true); },
  mond(o) { return V.add(o.rb.translation(), V.rot(yawQ(o.robot.yaw), LOOP)); },
  stap(o, dt, R, held) {
    const r = o.robot, C = r.C, p = held.pos(), q = o.rb.translation(), t = r.t; o.hy = .5; r.schokT = Math.max(0, r.schokT - dt); o.rb.setRotation(yawQ(r.yaw), true); if (r.st === 'rust') { r.oog = 0; if (r.wakker >= 1) { r.naT = .5; R.naar(o, 'wacht'); } return; }
    if (r.stun > 0) { r.oog = 0; r.naT = Math.max(r.naT, .4); if (r.st !== 'wacht') { C.beurt = null; R.naar(o, 'wacht'); } return; } /* verdoofd: hij schiet niet */
    const boven = p.y > C.y - .2 && langsHal(p).l > HAL.poort.l - .4, /* pas als hij door het hek komt */ ziet = boven && !R.muurTussen(this.mond(o), { x: p.x, y: p.y + .1, z: p.z }); if (ziet) draai(o, Math.atan2(p.x - q.x, p.z - q.z), 3, dt);
    if (r.st === 'wacht') { r.oog = Math.max(0, r.oog - 3 * dt); if (ziet && C.binnen && r.naT <= 0 && !held.flauw && held.omverT <= 0) { C.beurt = o; R.naar(o, 'laad'); R.zeg(o, 'laad'); } return; }
    if (r.st === 'laad') { r.oog = glad(0, W.laad, t); if (!ziet) { C.beurt = null; R.naar(o, 'wacht'); return; } if (t >= W.laad) { r.schokT = .16; r.tel++; R.schiet(o, this.mond(o), { x: p.x, y: p.y + .1, z: p.z }); r.naT = W.om - W.laad; R.naar(o, 'wacht'); } }
  },
  geraakt(o) { o.robot.schokT = .2; },
  verdoof(o) { o.robot.schokT = .2; },
  // ---------------- hoe het eruitziet ----------------
  stukken() { const S = STAAL; return [[plaat(.52, .10, .5, S.mid, [0, 0, 0]), [0, .22, 0], .2], [plaat(.5, .10, .46, S.donker, [0, 0, 0]), [0, -.2, 0], .2], [plaat(.09, .4, .5, S.licht, [0, 0, 0]), [.26, 0, 0], .15, .3], [plaat(.09, .4, .5, S.licht, [0, 0, 0]), [-.26, 0, 0], .15, -.3], [kegel(.10, .13, .34, S.rand, [0, 0, 0], [Math.PI / 2, 0, 0], 8), [0, 0, .3], .1]]; },
  bouw(kleur) {
    const S = STAAL, s2 = f => [1, -1].flatMap(f), H = huid(kleur), w = new T.Group(), M = { w, ...H, vlak: .75, romp: groep(w) };
    deel(samen([plaat(.56, .46, .50, S.donker, [0, 0, -.02], { top: [.86, .92], voor: [.86, .84] }), plaat(.60, .08, .54, S.licht, [.02, .245, -.02], { r: [.05, 0, .07] }), plaat(.46, .06, .46, S.mid, [0, -.25, -.02]), plaat(.16, .30, .22, S.mid, [0, .02, -.32]), ...s2(s => [plaat(.06, .34, .40, S.mid, [s * .29, 0, -.02], { top: [1, .8] }), plaat(.03, .10, .30, S.rand, [s * .325, .08, -.02])]), kegel(.17, .15, .10, S.rand, [0, .02, .27], [Math.PI / 2, 0, 0], 8), kegel(.115, .135, .20, S.mid, [0, .02, .36], [Math.PI / 2, 0, 0], 8), kegel(.012, .006, .34, S.rand, [.20, .42, -.14], [.1, 0, -.25], 5), plaat(.10, .10, .16, S.diep, [0, -.30, 0])]), H.m, M.romp);
    deel(samen([...s2(s => [plaat(.02, .03, .34, '#ffffff', [s * .345, -.05, -.02]), plaat(.13, .025, .02, '#ffffff', [s * .15, .165, .232], { r: [0, 0, s * .3] })]), bol(.03, '#ffffff', [.245, .59, -.16])]), H.g, M.romp, null, false); M.oog = new T.MeshBasicMaterial({ color: kleur, toneMapped: false }); M.oog.basis = new T.Color(kleur); M.kern = deel(samen([bol(.085, '#ffffff', [0, 0, 0], [1, 1, .6], 1)]), M.oog, M.romp, [0, .02, .40], false);
    /* een open luikje met losse draden: het ding is kapot */ M.luik = groep(M.romp, [-.31, .10, .16]); deel(samen([plaat(.02, .20, .24, S.licht, [0, -.10, -.12])]), H.m, M.luik); M.draad = [0, 1, 2].map(i => { const g = groep(M.romp, [-.30, -.04 + i * .05, .02 + i * .04]); deel(samen([kegel(.010, .010, .26, ['#8b3a2a', '#c98d30', '#2b6a58'][i], [0, -.13, 0], [0, 0, 0], 5)]), H.m, g, null, false); return g; }); return M;
  },
  beeld(o, M, dt, tijd) {
    const r = o.robot, st = r.schokT / .16, schud = Math.sin(tijd * 47) * .02 * (r.oog || 0); M.romp.position.set(schud, 0, -.10 * st); M.romp.rotation.set(-.14 * st + .05 * Math.sin(tijd * 1.3), 0, .05 + .03 * Math.sin(tijd * 2.1)); M.kern.scale.setScalar(.75 + .7 * (r.oog || 0)); M.luik.rotation.z = -.9 - .15 * Math.sin(tijd * 2.7) - .5 * st; M.draad.forEach((g, i) => { g.rotation.z = -.5 - i * .25 + .12 * Math.sin(tijd * (2 + i) + i); g.rotation.x = .1 * Math.sin(tijd * 1.7 + i * 2); });
    const hik = Math.max(0, Math.sin(tijd * 23) * Math.sin(tijd * 5.3)) > .55 ? .3 : 1; gloei(M.g, (r.st === 'rust' ? .15 + .6 * r.wakker : .9) * hik); gloei(M.oog, .25 + 2.2 * (r.oog || 0)); M.vonk = (M.vonk ?? 1) - dt; r.vonk = M.vonk <= 0; if (r.vonk) M.vonk = .5 + Math.random() * 1.6;
  }
};
