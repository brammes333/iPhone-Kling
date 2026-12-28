// Blokken met R1: eerst een korte tik voor zich langs, en vasthouden is blijven blokken. Precies op tijd is beter. Getallen in robotwaarden.js.
import { V } from './fysica.js';
import { BLOK } from './robotwaarden.js';
const G = Math.PI / 180, kort = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
export const BlokRegels = {
  blokKan() { const h = this.haak; return this.opGrond && this.rolT <= 0 && this.dashT <= 0 && !this.duik && !this.mantel && !this.klim && !this.laag && !this.hurk && !this.sliding && this.omverT <= 0 && this.wankelT <= 0 && !this.aanval && !this.klap && !this.flauw && !this.zit && !this.slag && !this.steekBezig() && !(h && h.st !== 'mis'); },
  // i.blok = de knop is ingedrukt, i.blok1 = net nu. Tijdens een slag wacht het blok tot die klaar is
  blokInvoer(i, dt) {
    this.blokT = (this.blokT ?? 9) + dt; if (i.blok1) { this.blokNa = this.blokT > .35 ? 1 : 2; this.blokT = 0; } let b = this.blok; if (this.blokNa && !b && this.blokT > (this.slag ? .8 : .18)) this.blokNa = 0; // te lang geleden gedrukt en niets gebeurd: dan telt die tik niet meer
    if (b && !this.blokKan()) b = this.blok = null; if (!b && this.blokKan() && (i.blok || this.blokNa)) { const nieuw = !!this.blokNa; b = this.blok = { t: 0, tik: nieuw ? [] : null, tijd: this.blokNa === 1 && this.blokT < .8, yaw: Math.atan2(this.kijk.x, this.kijk.z), sinds: 0, kant: 1 }; this.sprintAan = false; if (nieuw) this.ev.push({ t: 'blok', deel: 'in', vuist: this.wapen === 'vuisten' }); }
    if (!b) return i; if (this.blokNa && b.t > 0) { b.t = 0; b.tik = []; b.sinds = 0; b.tijd = this.blokNa === 1; this.ev.push({ t: 'blok', deel: 'in', vuist: this.wapen === 'vuisten' }); } this.blokNa = 0; b.t += dt; b.sinds += dt; if (!i.blok && b.t > BLOK.slag) { this.blok = null; return i; }
    // hij draait naar wat eraan komt, als dat ongeveer voor de speler is. Anders kijkt hij waar de camera heen kijkt
    const k = i.blokY ?? b.yaw, g = this.wereld.vijanden?.gevaar(this); b.yaw = g !== null && g !== undefined && Math.abs(kort(g - k)) < BLOK.draai * G ? g : k; if (b.tik && b.t > .05 && b.t < .17) this.blokTik(b); return { ...i, mik: b.yaw, sprint1: false };
  },
  // de korte slag: losse lichte dingen voor hem vliegen weg
  blokTik(b) {
    const p = this.pos(), T = BLOK.tik, d = { x: Math.sin(b.yaw), z: Math.cos(b.yaw) }; for (const o of this.wereld.los) { if (o.stuk > 0 || o.leven || o.wip || o.robot || o.m > T.kg || b.tik.includes(o)) continue; const q = o.rb.translation(), x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z); if (l - o.half > T.ver || Math.abs(q.y - p.y + .15) > 1.0 + o.hy || l > .25 && Math.abs(kort(Math.atan2(x, z) - b.yaw)) > T.hoek * G) continue; b.tik.push(o); o.rb.setLinvel({ x: d.x * T.snel, y: T.op, z: d.z * T.snel }, true); o.rb.setAngvel({ x: d.z * 7, y: 2, z: -d.x * 7 }, true); this.ev.push({ t: 'blok', deel: 'tik', pos: { ...q }, k: o.k, stof: o.stof }); }
  },
  // beschermt hij aan die kant? Tegen een kogel is dat ruimer. 0 = nee, 1 = ja, 2 = precies op tijd
  blokt(van, soort) { const b = this.blok, W = soort === 'bol' ? BLOK.bol : BLOK; if (!b || Math.abs(kort(Math.atan2(van.x, van.z) - b.yaw)) > W.hoek * G) return 0; return b.tijd && b.sinds <= W.optijd ? 2 : 1; },
  blokRaak(soort, tijd, q) { const b = this.blok, W = BLOK[soort]; b.schok = 0; b.hard = { beet: .5, bol: .45, hoorn: 1, storm: 1.2, hoef: 1.1, poot: 1.1 }[soort]; if (W?.schuif && !(tijd && soort !== 'storm')) this.schuif = { d: { x: q.richt.x, z: q.richt.z }, v: 2 * W.schuif / W.T, T: W.T, t: 0 }; this.ev.push({ t: 'blok', deel: 'raak', soort, tijd: tijd && soort !== 'storm', pos: q.pos, van: { ...q.van }, vuist: this.wapen === 'vuisten' }); },
  // achteruit schuiven na een zware klap: zijn voeten blijven aan de grond en hij komt vanzelf tot stilstand
  blokSchuif(v, dt) { const s = this.schuif; if (!s) return v; s.t += dt; if (s.t >= s.T || !this.opGrond || this.omverT > 0 || this.dashT > 0 || this.rolT > 0) { this.schuif = null; return s.t >= s.T ? { x: 0, y: v.y, z: 0 } : v; } const n = s.v * (1 - s.t / s.T); return { x: s.d.x * n, y: v.y, z: s.d.z * n }; }
};
