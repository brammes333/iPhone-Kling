// Waar je niet kunt staan: in de octopus-baas (wens van de eigenaar, 2 januari 2027: "soms kan je in het midden van de alien staan" en "dan vlieg je in een keer de lucht in").
// Zijn lijf is geen vloer en geen muur voor de natuurkunde (groepen en geenVloer in octopus.js): daar klom de held vanzelf op, en dan schoot hij omhoog of gleed hij over hem heen. In plaats daarvan heeft hij een omtrek die met zijn houding meegaat: een lijn met een dikte, in zijn eigen assen (z = vooruit). Kom je daarin, dan schuif je er opzij weer uit, nooit omhoog.
// Ook de vormen die jouw zwaard en je touw raken liggen op de plek waar je hem ziet (VORM).
import { CFG } from './fysica.js';
/* [van z, tot z, dikte, hoe hoog hij dan is] */ export const OMTREK = { staat: [0, .05, .92, 4.9], buigt: [-.05, .70, .78, 3.9], handen: [-.55, 1.15, .66, 2.5], ligt: [-1.75, .30, .60, 1.35], achter: [-.75, .10, .80, 3.2] };
/* waar zijn drie bovenste vormen dan zitten: heup, borst en kop [y, z] vanuit zijn midden */ const VORM = { staat: [[0, 0], [.60, 0], [1.80, 0]], buigt: [[-.55, .10], [-.05, .55], [.75, 1.05]], handen: [[-1.05, .10], [-.75, .75], [-.85, 1.35]], ligt: [[-1.95, -.10], [-1.90, -.85], [-1.85, -1.65]], achter: [[-.75, -.30], [-.30, -.75], [.55, -1.15]] };
const SNEL = 9 /* zo hard schuif je eruit als je er diep in zit, in m/s */, klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const BotsRegels = {
  geenVloer: true, groepen: 0xfffffffd,
  // hoe ligt of staat hij nu? Hoort bij clipNu in octopusbeeld.js
  standNu(r) {
    const u = r.t / (r.wankelD || 1); if (r.st === 'wankel') { if (r.suf === 'ruglig') return u < .70 ? 'ligt' : 'handen'; if (r.suf === 'kristal') return r.t > .45 ? 'handen' : 'buigt'; if (r.suf === 'plaat') return u > .16 && u < .68 ? 'achter' : 'staat'; return r.suf === 'vast' || r.suf === 'buis' ? 'buigt' : 'staat'; }
    return (r.st === 'glij' && (r.plan === 'greep' || r.razend) || r.st === 'greep' && r.fase === 'haal' || this.beest(r) && ['glij', 'loop', 'terug', 'rem', 'laad'].includes(r.st)) ? 'handen' : 'staat';
  },
  vormNaar(o, n) { const r = o.robot; if (r.vorm === n) return; r.vorm = n; [0, 2, 3].forEach((i, j) => { const c = i < o.rb.numColliders() ? o.rb.collider(i) : null; c?.setTranslationWrtParent?.({ x: 0, y: VORM[n][j][0], z: VORM[n][j][1] }); }); },
  // elke stap: zit je in hem, dan schuif je opzij
  houdWeg(o, dt, held) {
    const r = o.robot, n = this.standNu(r); this.vormNaar(o, n); if (held.flauw || held.gepakt || held.aanval?.o === o || held.vlucht || r.st === 'dood' || r.st === 'regen' || r.lift > .35 || o.stuk > 0) return; const [a, b, dik, top] = OMTREK[n], p = held.pos(), q = o.rb.translation(), voet = p.y - CFG.zweefhoogte - (r.y0 || 0); if (voet > top || voet < -2) return;
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), dx = p.x - q.x, dz = p.z - q.z, vz = dx * s + dz * c, z = klem(vz, a, b), ox = dx - s * z, oz = dz - c * z, l = Math.hypot(ox, oz), R_ = dik + CFG.straal, diep = R_ - l; if (diep <= 0) return;
    let x, zz; if (l > .06) { x = ox / l; zz = oz / l; } else { /* precies in zijn midden: opzij van zijn lijf */ x = c; zz = -s; }
    /* staat daar een wand of een buis, dan erlangs */ const k = held.world?.castRayAndGetNormal?.(new held.R.Ray({ x: p.x, y: p.y - .3, z: p.z }, { x, y: 0, z: zz }), CFG.straal + .10 + diep, true, undefined, undefined, undefined, held.lijf, e => !e.parent()?.isDynamic?.()); if (k) { const m = k.normal, in_ = x * m.x + zz * m.z; if (in_ < 0) { x -= in_ * m.x; zz -= in_ * m.z; const e = Math.hypot(x, zz); if (e < .25) { x = -m.z; zz = m.x; if (x * ox + zz * oz < 0) { x = -x; zz = -zz; } } else { x /= e; zz /= e; } } }
    const stap = diep < .30 ? diep : Math.max(.10, SNEL * (1 + diep) * dt), v = held.snel(), naar = v.x * x + v.z * zz; held.lijf.setTranslation({ x: p.x + x * stap, y: p.y, z: p.z + zz * stap }, true); if (naar < 0) held.zetSnel({ x: v.x - x * naar, y: v.y, z: v.z - zz * naar });
  }
};
