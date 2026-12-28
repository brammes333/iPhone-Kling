// De uitleg van het zwaard in het hout, in de vechtkuil (kooispel.js): glijd je langs goede planken naar beneden en druk je niet op slaan, dan komt de knop groot in beeld en zegt Kling wat je moet doen. De allereerste keer staat alles daarbij heel even bijna stil, net als bij de lessen in verhaal.js, daarna is het alleen de knop.
// Twee keer gelukt, dan is het geleerd en komt hij niet meer (bewaard bij de andere lessen: hout1 en hout2 in verhaal.geleerd, dus New story laat hem weer zien). Speel je het gevecht los na, dan alleen als het nog nooit lukte.
import { I } from './instellingen.js';
import { STEEK } from './steek.js';
import { HG } from './heldgeluid.js';
import { KOOI, vakVan } from './kooi.js';
/* traag = zo snel gaat de tijd bij de eerste keer, duur = hooguit zoveel echte tellen, van = zo lang moet hij al glijden, los = zoveel tellen van de muur af en de knop gaat weg, rust = zo lang daarna komt hij niet opnieuw, elk = zoveel tellen tussen twee keer zeggen waarom het misging */
export const LES = { traag: .045, duur: 3.2, van: .04, los: .45, rust: .5, elk: 5 };
const KLING = .80, PLAT = Math.sin(4 * Math.PI / 180);
export class HoutLes {
  constructor(spel) { this.sp = spel; this.S = spel.S; this.wis(); }
  // een nieuw gevecht: traagN = zo vaak stond de tijd al stil
  wis() { this.weg(); if (this.toonT > 0) this.S.verhaal.toon('slaan', false); this.toonT = 0; this.t = this.losT = this.rustT = 0; this.traagN = 0; this.k = 1; this.goedT = this.glijT = this.zeiT = -99; }
  weet(id) { return !!this.S.verhaal?.geleerd.has(id); }
  // is er niets meer uit te leggen
  get klaar() { return !I.uitleg || this.weet('hout2') || this.sp.apart && this.weet('hout1'); }
  // hij glijdt langs de wand, zonder zwaard erin
  get glijdt() { const h = this.S.held, k = h.klim; return !!k?.glij && !k.steek && !k.hang && !k.af && h.wapen !== 'vuisten' && !h.flauw; }
  // waar de punt van zijn zwaard de wand raakt als hij nu drukt (dezelfde som als steekGlij in steek.js)
  punt() { const h = this.S.held, k = h.klim, n = k.n, p = h.pos(), vy = Math.max(-9, Math.min(3.5, k.vy)); return { x: p.x + n.z * STEEK.zij - n.x * .6, y: p.y + vy * (.045 + (STEEK.stop - .045) / 2) + STEEK.onder - (KLING - STEEK.diep) * PLAT, z: p.z - n.x * STEEK.zij - n.z * .6 }; }
  get stilt() { return this.aan && this.traag && this.t < LES.duur; }
  // de knop, met een ander woord eronder dan gewoon slaan. Met vingers licht de aanvalsknop op
  get knop() { return this.S.verhaal.teken('slaan', { naam: 'Stab' }); }
  begin() { const { S } = this; this.aan = true; this.t = this.losT = 0; this.traag = !this.weet('hout1') && !this.traagN; if (this.traag) this.traagN++; S.klank?.speel('I03', HG.knop); S.verhaal.toon('slaan', true); this.zeg(); }
  // staat de knop nog in beeld? Zegt Kling net zelf al iets, dan komt hij daarnaast te staan, en anders zegt hij het nu
  zeg() { const { S, sp } = this, nu = S.praat.nu; if (this.q && (nu === this.q || S.praat.bij === this.q)) return; if (nu?.wie === 'kling' && !sp.loge.klaar(nu)) { this.q = nu; nu.knop = this.knop; S.praat.knop(nu.knop); } else { this.q = sp.loge.zeg('KX26', 5, 0, { knop: this.knop, T: 2.2, dring: true }); if (this.q) sp.bultK = 1; } if (this.q) this.q.blijf = true; }
  // klaar met laten zien: de tekst mag nog even blijven staan
  weg(goed) { const { S, q } = this; if (!this.aan) return; this.aan = false; this.rustT = LES.rust; S.verhaal.toon('slaan', false); if (q) { q.blijf = false; q.T = Math.min(q.T, q.t + (goed ? .5 : 1)); if (S.praat.nu === q && q.stem && q.stem.d - q.t > .8) { q.knop = null; S.praat.knop(null); } } this.q = null; if (goed) S.klank?.speel('I04', HG.goed); }
  // zijn zwaard zit in het hout
  gelukt() { this.weg(true); if (this.sp.t - this.goedT < 1.5) return; this.goedT = this.sp.t; const { verhaal } = this.S; if (this.weet('hout1')) verhaal.leer('hout2'); else verhaal.leer('hout1'); }
  // een kring heeft hem geraakt: waarom. Gleed hij net nog naar beneden, dan altijd, en anders niet te vaak
  geraakt() { const { sp } = this, gleed = sp.t - this.glijT < 1.6; if (this.klaar || this.aan || sp.t - this.zeiT < (gleed ? 2.5 : LES.elk)) return false; this.zeiT = sp.t; sp.zin('KX27', 5, { keer: 4, tot: 1.5, knop: true, dring: true }); this.S.verhaal.toon('slaan', true); this.toonT = 3; return true; }
  // vlak voor de natuurkunde: staat alles stil, dan doet een verkeerde knop niets, en de goede springt nog een keer op
  wat(w) { if (!this.stilt) return w; if (w.spring1 || w.dash1 || w.rol1 || w.haak1 || w.blok1 || w.wapen1) this.S.praat.knipper(); return { ...w, spring1: false, dash1: false, rol1: false, sprint1: false, haak1: false, blok1: false, blok: false, wapen1: undefined }; }
  // elk beeld, in echte tijd. Geeft terug hoe snel de tijd gaat
  stap(dt) {
    const { sp } = this, g = this.glijdt, goed = g && sp.steekMag(this.punt()); this.rustT -= dt; if (g) this.glijT = sp.t; if (this.toonT > 0 && (this.toonT -= dt) <= 0 && !this.aan) this.S.verhaal.toon('slaan', false);
    if (this.aan) { this.t += dt; this.losT = goed ? 0 : this.losT + dt; if (this.S.held.klim?.steek) this.losT = 0; else if (this.losT > LES.los || this.klaar) this.weg(false); else this.zeg(); }
    else if (goed && this.S.held.klim.t > LES.van && this.rustT <= 0 && !this.klaar && !['schraap', 'storm', 'hef', 'hoef'].includes(sp.neus.robot.st)) this.begin();
    /* hij glijdt waar het zwaard niet in kan. Te laag: daar zit het staal. Of de planken zijn daar kapot */ if (g && !goed && !this.klaar && this.S.held.klim.t > .15 && sp.t - sp.laatMis > 3) { const q = sp.lok(this.punt()); if (q.y < KOOI.staal + .03) { if (sp.reeks || sp.golf.druk) { sp.laatMis = sp.t; sp.zin('KX07', 5, { keer: 5, dring: true }); } } else if (q.y < KOOI.hout && !sp.goed(vakVan(Math.atan2(q.x, q.z)))) { sp.laatMis = sp.t; sp.zin('KX28', 5, { keer: 4, tot: 1.2 }); } }
    const wil = this.stilt && goed ? LES.traag : 1; this.k += (wil - this.k) * (1 - Math.exp(-(wil < 1 ? 16 : 14) * dt)); if (this.k > .97 && wil === 1) this.k = 1; return this.k;
  }
}
