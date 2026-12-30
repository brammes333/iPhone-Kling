// "Look up." Het eind van het gesprek bij het kippenhok (stadmissie.js, TEKST.echt in missietekst.js): Kling draait zich als eerste om en kijkt omhoog naar de loop van het kanon op het hoogste dak. De held draait mee, en dan pas zien wij wat zij zien. Vraagt de held of hij het al die tijd zag, dan staart Kling nog steeds naar boven, en draait hij zich betrapt terug.
// Alles telt in maten van de stad. m = de missie (StadMissie), m.flat = de klok van dit stuk: t loopt vanaf het moment dat Kling zich omdraait, nog vanaf het laatste beeld. De regel uit klingblik.js blijft: eerst het ding, dan degene met wie hij praat.
import { v3 } from './rioolbak.js';
import { glad, mix } from './stadbak.js';
import { KIP } from './missiehok.js';
export const FLAT = { om: .15 /* Kling draait zich om */, held: .42 /* de held kijkt mee, en draait zijn lijf erachteraan */, vlieg: [.05, 1.30], over: 2.20 /* over hun schouders: "The tallest flat" */, dicht: 3.95 /* vlak bij het kanon: "You can see the barrel" */, terug: .55 /* bij het laatste beeld: zo lang kijkt hij nog omhoog, dan pas naar de held */, hoger: 9 /* van voren zie je het kanon niet: daar kijkt Kling zoveel meter hoger, anders lijkt het rechtuit */, held_: [30, 14] /* de held staat met zijn kin omlaag: hij moet zoveel meter hoger kijken (van voren, en daarna) voor je ziet dat hij omhoog kijkt */ };
const VAN = [KIP.x + .72, KIP.y + 1.58, KIP.z - 1.75], NAAR = [KIP.x + .45, KIP.y + 1.74, KIP.z - 3.6];
const mond = m => m.kanon.mond(m._fm ??= v3());
// een beeldhoek vanaf plek c: yaw = graden naar rechts van recht over het kanaal, op = graden omhoog
const kijkt = (c, yaw, op) => { const g = Math.PI / 180; return [c[0] + 60 * Math.sin(yaw * g), c[1] + 60 * Math.tan(op * g), c[2] - 60 * Math.cos(yaw * g)]; };
export function flatBegin(m) { m.flat = { t: 0, nog: -1 }; m.S.kling.voel('gewoon', 9); }
export function flatNog(m) { if (m.flat) m.flat.nog = 0; }
// daarna staat de camera achter hem: dan kijk je naar de flat, en daar moet je heen
export function flatUit(m) { if (!m.flat) return; m.flat = null; m.blikY = undefined; m.S.kling.kijkt = null; m.kamNa = 3; m.shotNa = 0; }
// waar ze naar kijken: de punt van de loop
export function flatLoop(m, wie = 'held') { const p = mond(m), voor = m.shot === 'opflat'; return [p.x, p.y + (wie === 'held' ? FLAT.held_[voor ? 0 : 1] : voor ? FLAT.hoger : 0), p.z]; }
// elk beeld: waar Kling hangt (q) en waar hij en de held heen kijken
export function flatStap(m, q, dt) {
  const f = m.flat, k = m.S.kling, F = FLAT, u = glad(...F.vlieg, f.t += dt); q.set(mix(VAN[0], NAAR[0], u), mix(VAN[1], NAAR[1], u) + .10 * Math.sin(Math.PI * u) + .012 * Math.sin(m.t * 2), mix(VAN[2], NAAR[2], u)); if (f.nog >= 0) f.nog += dt;
  if (f.t > F.om && f.nog < F.terug) { const l = flatLoop(m, 'kling'); k.kijkt = m.wer((f.l ??= v3()).set(l[0], l[1], l[2]), f.p ??= v3()); } else k.kijkt = null;
  if (f.t > F.held && m.blikY === undefined) { const p = m.p, a = mond(m); m.blikY = m.kijkY = Math.atan2(a.x - p.x, a.z - p.z); }
  if (m.shot === 'opflat') { m.kijkNaar = f.t > F.held ? 'loop' : 'kling'; if (f.t > F.over) m.shotZet('flat'); } else if (m.shot === 'flat' && f.t > F.dicht) m.shotZet('flatdicht');
}
export const FLATSHOT = {
  /* van voren, laag: Kling zwaait om en kijkt over de camera heen omhoog, de held erachter doet hetzelfde */ opflat: (m, u) => [[KIP.x - .16, KIP.y + 1.24, KIP.z - 5.62 + .05 * u], [KIP.x + .10, KIP.y + 1.56, KIP.z - 2.8], 34],
  /* over hun schouders: links de held, in het midden Kling, en waar zij heen kijken het kanon op de hoogste flat */ flat: (m, u) => { const c = [KIP.x + .10, KIP.y + 1.74, KIP.z + .10 - .06 * u], k = glad(.1, 1.7, u); return [c, kijkt(c, mix(-1.5, 0, k), mix(1.5, 3.4, k)), mix(40, 29, k)]; },
  /* boven het kanaal, schuin ervoor: de loop steekt over de rand van het dak */ flatdicht: (m, u) => { const a = mond(m); return [[a.x + 9.6 - .35 * u, a.y - 4.7 + .10 * u, a.z + 10.2 - .3 * u], [a.x + .9, a.y - .75, a.z - 1.6], 36 - 1.4 * u]; },
  /* Kling van dichtbij, en in de verte waar hij nog steeds naar kijkt */ klingflat: (m, u) => { const c = [KIP.x + .66, KIP.y + 1.52, KIP.z - 2.20 - .02 * u]; return [c, kijkt(c, 1, 9.5), 29]; }
};
