// Zijn eigen leven: wat een klap kost, hoe hij erop reageert, en wat er gebeurt als het op is. Getallen in robotwaarden.js.
import { CFG } from './fysica.js';
import { BLOK, MIJ } from './robotwaarden.js';
import { KROKODIL } from './rioolkaart.js';
export const LevenHeld = {
  levenVol() { this.glasIn = 0; this.verdoofT = this.verdoofNa = 0; this.leven = MIJ.leven; this.vrijT = 0; this.flauw = null; this.schuif = null; },
  // ligt hij, dan doen de knoppen niets. Na twee tellen staat hij weer net buiten de cirkel, met vol leven
  // glas in mijn rug (octopusglas.js): bij elke lading loop ik trager, en kan ik minder. Eerst niet meer rennen, dan niet meer dashen en rollen, en dan alleen nog lopen
  strompelt(i, dt) { const n = this.glasIn; this.glasT -= dt; if (this.glasT <= 0 || this.flauw) { this.glasIn = 0; return i; } const k = 1 - .10 * n; this.sprintAan = false; if (n > 2) this.zweeft = false; return { ...i, x: (i.x || 0) * k, z: (i.z || 0) * k, sprint1: false, ...(n > 1 ? { dash1: false, rol1: false } : {}), ...(n > 2 ? { spring: false, spring1: false, slaan: false, slaan1: false, haak: false, haak1: false, blok: false } : {}) }; },
  levenInvoer(i, dt) {
    if (this.glasIn) i = this.strompelt(i, dt); this.vrijT = Math.max(0, (this.vrijT || 0) - dt); this.verdoofNa = Math.max(0, (this.verdoofNa || 0) - dt); const f = this.flauw; if (!f) { if (!(this.verdoofT > 0)) return i; /* verdoofd: hij staat, maar de knoppen doen niets */ this.verdoofT = Math.max(0, this.verdoofT - dt); return { x: 0, z: 0, doel: i.doel }; } this.verdoofT = 0; f.t += dt; this.omverT = Math.max(this.omverT, .5); if (f.t < MIJ.neer) return { x: 0, z: 0, doel: i.doel }; const R = this.wereld.vijanden, sp = this.wereld.hier || null, rio = sp ? sp.terugPlek() : this.wereld.riool?.terugPlek?.(), q = rio || R?.buiten(this.pos(), MIJ.buiten); this.bomTerug(true); this.bomLaad = 0; this.wereld.stun?.weg(); /* weer op de been: dan is de bom ook vol */ this.los(); this.reset(q ? { x: q.x, y: q.y, z: q.z } : this.start); if (q) { this.kijk = { x: Math.sin(q.yaw), z: Math.cos(q.yaw) }; this.front = { ...this.kijk }; if (rio) (sp || this.wereld.riool).opnieuw(this); else R.cirkelTerug(q.C); } this.ev.push({ t: 'herstart', x: this.pos().x, y: this.pos().y - CFG.zweefhoogte, z: this.pos().z, yaw: Math.atan2(this.kijk.x, this.kijk.z) }); return { x: 0, z: 0, doel: i.doel };
  },
  // er komt een klap aan. q = { o, pos, van: richting naar de aanvaller, richt: kant waar de klap heen gaat }. Geeft terug wat het werd: mij, blok, tijd of niets
  krijg(soort, q) {
    const a = this.aanval; if (this.flauw || a && a.fase !== 'vlucht' && a.fase !== 'stap') return 'niets'; let b = this.blokt(q.van, soort); const storm = soort === 'storm' || soort === 'kroko'; if (b === 2 && (soort === 'hoef' || soort === 'poot') && this.blokT > BLOK.optijd) b = 1; /* bij de trap telt wanneer je echt drukte, ook als zijn slag nog liep */ if (b) { this.blokRaak(soort === 'kroko' ? 'storm' : soort, b === 2, q); if (!storm) return b === 2 ? 'tijd' : 'blok'; } if (this.vrijT > 0 || this.omverT > 0) return 'niets';
    const n = (q.schade ?? (soort === 'kroko' ? KROKODIL.schade : MIJ.schade[soort])) * (b ? BLOK.storm.deel : 1); this.leven = Math.max(0, this.leven - n); this.vrijT = MIJ.vrij; const dood = this.leven <= 0; this.ev.push({ t: 'au', soort, schade: n, over: this.leven, pos: q.pos, richt: { ...q.richt }, blok: !!b, dood }); if (b && !dood) return 'blok';
    if (dood) this.flauw = { t: 0 }; if (dood || q.om || MIJ.om.includes(soort)) this.valOm(q.richt, ...(q.weg || MIJ.weg[soort] || [3.5, 2.4])); return 'mij';
  },
  // de schokgolf van de neushoorn (stamp.js) komt onder zijn voeten door. Blokken, dashen en rollen helpt niet, alleen springen. Hij valt niet om, maar kan even niets
  krijgGolf(q) {
    const a = this.aanval; if (this.flauw || this.omverT > 0 || this.vrijT > 0 || a && a.fase !== 'vlucht' && a.fase !== 'stap') return 'niets'; const n = q.schade ?? MIJ.schade.golf; /* in de vechtkuil doen de kringen meer pijn */ this.leven = Math.max(0, this.leven - n); this.vrijT = MIJ.vrij; const dood = this.leven <= 0; this.ev.push({ t: 'au', soort: 'golf', schade: n, over: this.leven, pos: q.pos, richt: { ...q.richt }, blok: false, dood }); if (dood) { this.flauw = { t: 0 }; this.valOm(q.richt, 2.5, 2.4); return 'dood'; } if (this.verdoofNa > 0) return 'mij';
    this.los(); this.aanvalWeg?.(); this.slag = this.steek = this.klap = this.blok = this.sliding = null; this.dashT = this.zijT = 0; if (this.rolT > 0 || this.laag) this.stopRol(); this.verdoofT = MIJ.verdoofd; this.verdoofNa = MIJ.verdoofd + MIJ.verdoofNa; this.ev.push({ t: 'verdoofd', T: MIJ.verdoofd }); return 'verdoofd';
  },
  // schade van water en andere dingen die je niet kunt blokken. Geeft terug of het op is
  kost(n, soort, pos, richt) { if (this.flauw || this.vrijT > 0) return !!this.flauw; this.leven = Math.max(0, this.leven - n); this.vrijT = MIJ.vrij; const dood = this.leven <= 0; this.ev.push({ t: 'au', soort, schade: n, over: this.leven, pos, richt: { ...richt }, blok: false, dood }); if (dood) { this.flauw = { t: 0 }; this.valOm(richt, 2, 2.4); } return dood; },
  // achteruit de lucht in en vallen, met de val die er al was
  valOm(d, hard, hoog) {
    this.verdoofT = 0; this.los(); this.aanvalWeg?.(); this.slag = this.steek = this.klap = this.blok = null; this.klim = this.vl = this.boog = this.duik = this.vastP = this.sliding = this.mantel = null; this.dashT = this.zijT = 0; this.zweeft = false; if (this.rolT > 0 || this.laag) this.stopRol(); this.kijk = { x: -d.x, z: -d.z }; this.front = { ...this.kijk }; this.kijkSlot = this.omverT = CFG.omverDuur; this.wankelT = 0; this.sprongT = 0; this.wens = this.wens3 = null; this.zetSnel({ x: d.x * hard, y: hoog, z: d.z * hard }); this.ev.push({ t: 'omver', klap: hard, wie: null });
  },
  genees(n, pos) { if (this.flauw) return; const v = this.leven; this.leven = Math.min(MIJ.leven, this.leven + n); this.ev.push({ t: 'genees', n: this.leven - v, pos }); }
};
