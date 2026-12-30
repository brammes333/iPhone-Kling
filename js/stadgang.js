// De uitgang van de tunnel van de neushoorn (kooigang.js): een lage opening onderin de schuine noordwand van het grote kanaal, met een klein traliehek op scharnieren. Expres onopvallend: de eigenaar vond de eerste, met een hoge stelling en kettingen, veel te groot. Hangt als stadplek aan de stad (stadplek.js).
// Kom je uit de vechtkuil (begin 'uitkooi'), dan staat het hek open en begin je binnen. Loop je eruit, dan klapt het achter je dicht (een filmpje van bijna vier tellen), en moet je zelf terug naar de bar: Don wacht boven. Je kent de weg, dus Kling gaat alleen voor als je het vraagt (stadgids.js). Op elk ander moment is het gewoon dicht.
// Maten van de plek: z = 0 is de voorkant, z naar buiten (het water toe), binnen is min z. De wand van het kanaal komt bij z = 0,9 uit de grond; het gat erin (GANGGAT) zit in stadkaart.js (botsen) en stadstraat.js (beeld).
import * as T from 'three';
import { StadPlek } from './stadplek.js';
import { Korf, STOF, glad, klem, mix, plaats } from './stadbak.js';
import { BODEM, GANGGAT } from './stadkaart.js';
import { Stof } from './tuinstof.js';
import { kl } from './deelgeluid.js';
import { moe } from './knip.js';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), B = .95 /* half zo breed als de opening */, H = 2.36, SCH = -.93 /* het scharnier */, ZH = .07, OPEN = 1.60 /* zo ver staat het hek open (rad) */, HEL = .7631 /* hoe schuin de wand is */;
export const GANGPLEK = { x: (GANGGAT.x0 + GANGGAT.x1) / 2, y: BODEM, z: 54.6 };
// waar je begint: binnen, met je gezicht naar het daglicht
export const BEGIN = { x: GANGPLEK.x, y: BODEM + .05, z: GANGPLEK.z - 2.7, yaw: 0 };
// wanneer: ruk = het hek begint piepend te bewegen, val = hij zwaait dicht, dicht = de klap, om = de held heeft zich omgedraaid, T = klaar
const F = { ruk: .30, val: .72, dicht: 1.42, T: 3.7 }, UIT = { x: -.75, z: 5.0 }, VERRAST = { oog: 'verrast', mond: 'verrast', w: 1 };
const NA = [{ t: 'Well. We are not going back that way.', soort: 'grap' }, { wie: 'held', t: 'Good.', wacht: .3 }, { t: 'Look, it is morning! We were down there all night.', soort: 'blij', wacht: .4 }, { t: 'He said upstairs. So, back to the bar. You know the way! And if not, just ask me.', soort: 'gewoon', wacht: .2 }];
export class StadGang extends StadPlek {
  constructor(stad) { super(stad, 'gang', { ...GANGPLEK, straal: 12, zie: 130 }); this.st = 'dicht'; }
  *maak(g) {
    const { stad } = this, stof = stad.stad.stof || stad.stad.winkel.cabine.material, los = (ouder, f, zaad = 41) => { const k = new Korf(zaad); f(k); const m = new T.Mesh(k.los(), stof); m.castShadow = m.receiveShadow = true; ouder.add(m); return m; }, beton = { stof: STOF.beton }, ijzer = { stof: STOF.plaat }, C = ['#a08f7b', '#94846f', '#a99882', '#8a7b69'], R = ['#6e5342', '#5f4738', '#755a47', '#54402f'];
    /* de bak: twee wanden, een dak en een vloer, voor het grootste deel onder de schuine wand */ los(g, k => { for (const s of [-1, 1]) { const x = s * (B + .19); k.doos(x - .19, -.4, -6.2, x + .19, H + .44, 0, C[s > 0 ? 0 : 1], beton); } k.doos(-B, H, -6.2, B, H + .44, 0, C[1], beton); k.doos(-B, -.3, -6.2, B, .02, .95, '#83776a', beton); /* een randje erop, met een hap eruit */ k.doos(-B - .44, H + .44, -1.1, .62, H + .55, .10, C[2], beton); k.doos(.84, H + .44, -1.1, B + .44, H + .55, .10, C[2], beton);
      /* de wangen: twee schuine randen naast het paadje */ for (const s of [-1, 1]) k.op(plaats(s * (B + .19), .43, .45, 0, HEL), q => q.doos(-.16, -.5, -.95, .16, .07, .78, C[s > 0 ? 3 : 0], beton));
      /* ribben binnen, en smalle lekstrepen op de voorkant */ for (const z of [-4.6, -2.4]) for (const s of [-1, 1]) k.doos(s * B - (s > 0 ? .08 : 0), 0, z - .1, s * B + (s > 0 ? 0 : .08), H, z + .1, '#6b6257', beton); for (const [x, y, b, h] of [[-1.16, 1.5, .16, 1.2], [1.12, 1.15, .12, 1.4]]) k.vier([x - b * .18, y, .006], [x + b * .12, y, .006], [x + b / 2, y + h, .006], [x - b / 2, y + h, .006], '#7d6f61', beton);
      /* brokjes en vuil ervoor */ for (const [x, z, s] of [[1.35, 1.5, .17], [1.62, 1.15, .11], [-1.5, 1.7, .13], [.72, .4, .08]]) k.op(plaats(x, 0, z, x * 2, .3, .2), q => q.kist(0, -.03, 0, s, s * .7, s * .8, C[1], { ...beton, t: .8 })); });
    /* het hek: een lijst met zes tralies, de tralies in het midden een beetje bol van binnenuit. Links zit hij vast */ if (moe()) yield; const h = this.hek = new T.Group(); h.position.set(SCH, 0, ZH); g.add(h); los(h, k => { const W = 1.86, y0 = .07, y1 = 2.30; for (const x of [.035, W - .035]) k.doos(x - .035, y0, -.03, x + .035, y1, .03, R[1], ijzer); for (const y of [y0, 1.18, y1 - .07]) k.doos(0, y, -.03, W, y + .07, .03, R[0], ijzer); for (let i = 1; i <= 6; i++) { const x = i * W / 7, d = .055 * Math.max(0, 1 - Math.abs(i - 3.8) / 3); k.staaf([x, y0, 0], [x, .75, d], .022, R[i % 4], 5, ijzer); k.staaf([x, .75, d], [x, 1.62, d], .022, R[i % 4], 5, ijzer); k.staaf([x, 1.62, d], [x, y1, 0], .022, R[i % 4], 5, ijzer); } k.doos(W - .24, 1.02, -.045, W - .02, 1.40, .045, R[3], ijzer); for (const y of [.36, 1.94]) { k.staaf([-.012, y, 0], [-.012, y + .2, 0], .04, R[3], 7, ijzer); k.doos(0, y + .05, -.04, .34, y + .15, .04, R[3], ijzer); } }); los(g, k => { /* wat aan de muur vastzit: de scharnieren en de sluitplaat */ for (const y of [.33, 1.91]) k.doos(-B - .10, y, -.02, SCH + .01, y + .26, .10, R[3], ijzer); k.doos(B - .03, .98, -.02, B + .10, 1.44, .09, R[3], ijzer); });
    /* wat je achterin ziet: geschilderd. De tunnel die om de hoek verdwijnt, met een lampje */ if (moe()) yield; const c = document.createElement('canvas'); c.width = 256; c.height = 256; this.schilder(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const d = new T.Mesh(new T.PlaneGeometry(2 * B, H), new T.MeshBasicMaterial({ map: t, fog: false })); d.position.set(0, H / 2, -5.9); g.add(d);
    this.lampL = this.lamp('#ff9d55', .8, 6, 0, 1.95, -2.6); this.lampK = [...this.lampL.k];
    /* waar je tegenaan loopt */ if (moe()) yield; const o = { klim: false }; for (const s of [-1, 1]) { this.doos(s * (B + .20), 1.2, -3.0, [.4, 3.2, 6.1], 0, o); this.doos(s * (B + .19), .2, .45, [.32, 1.0, .8], 0, o); } this.doos(0, H + .25, -3.0, [2 * B + .8, .5, 6.1], 0, o); this.doos(0, 1.3, -5.95, [3, 3.4, .3], 0, o); this.doos(0, -.24, -2.4, [2.8, .52, 7.2], 0, o); if (moe()) yield; this.dichtBot = this.doos(0, 1.18, ZH, [1.9, 2.36, .12], 0, { ...o, doorkijk: true }); this.openBot = this.doos(SCH - .03, 1.18, .98, [.08, 2.3, 1.84], 0, { ...o, doorkijk: true });
    this.wolk = new Stof(g, 24); this.zetHek(0);
  }
  schilder(x) {
    x.fillStyle = '#0a0706'; x.fillRect(0, 0, 256, 256); const tint = (r, g, b, u) => { const f = (1 - u) ** 1.5 * .92 + .03; return `rgb(${r * f | 0},${g * f | 0},${b * f | 0})`; }, boog = (cx, cy, s, kl) => { x.fillStyle = kl; x.beginPath(); x.moveTo(cx - 128 * s, cy + 128 * s); x.lineTo(cx - 128 * s, cy - 40 * s); x.quadraticCurveTo(cx - 118 * s, cy - 128 * s, cx, cy - 128 * s); x.quadraticCurveTo(cx + 118 * s, cy - 128 * s, cx + 128 * s, cy - 40 * s); x.lineTo(cx + 128 * s, cy + 128 * s); x.fill(); }; const n = 9; for (let i = 0; i < n; i++) { const u = i / (n - 1), s = 1.25 * (1 - u) ** 1.3 + .20, cx = 128 - 34 * u * u, cy = 128 + 14 * u; boog(cx, cy, s, i % 2 ? tint(74, 58, 46, u) : tint(112, 92, 74, u)); /* de vloer is lichter dan de wand */ x.fillStyle = i % 2 ? tint(96, 80, 64, u) : tint(104, 88, 72, u); x.fillRect(cx - 128 * s, cy + 100 * s, 256 * s, 30 * s); }
    /* de vloer, en ver weg een lampje met zijn schijnsel */ const l = x.createRadialGradient(94, 112, 1, 94, 118, 46); l.addColorStop(0, 'rgba(255,190,110,.95)'); l.addColorStop(.12, 'rgba(255,150,70,.5)'); l.addColorStop(1, 'rgba(255,120,50,0)'); x.fillStyle = l; x.fillRect(0, 0, 256, 256);
  }
  // u = hoe ver het hek openstaat, 0 tot 1
  zetHek(u) { this.u = u; this.hek.rotation.y = -OPEN * u; }
  begint(moment, van) {
    if (this.bezig) this.klaarF(false); this.wolk.leeg(); this.gedaan = new Set(); this.bezig = false; const open = van === 'uitkooi'; this.st = open ? 'open' : 'dicht'; this.zetHek(open ? 1 : 0); this.dichtBot.setEnabled(!open); this.openBot.setEnabled(open); if (open) this.stad.gidsStil = true;
  }
  uit() { super.uit(); if (this.bezig || this.st === 'open') this.klaarF(false); }
  altijd(dt, p) {
    const { S } = this, open = this.st !== 'dicht', f = .85 + .12 * Math.sin(this.t * 9) * Math.sin(this.t * 3.1); this.wolk.stap(dt); if (this.praat_ && !S.praten.bezig) { /* ook als iets anders het gesprek afbreekt */ this.praat_ = false; S.stad.gidsStil = false; } const k = open ? f : .12; this.lampL.k = [Math.max(.05, this.lampK[0] * k), this.lampK[1] * k, this.lampK[2] * k];
    if (this.st === 'open' && !this.bezig && !S.riool.film && !S.held.flauw && p.z > 2.5) this.film_();
  }
  // ---- eruit, en het hek klapt dicht ----
  film_() {
    const { S } = this; this.bezig = true; this.gedaan.clear(); S.held.los?.(); this.film('poort', F.T, { na: .9, wat: () => { const p = this.p, t = this.f?.t ?? 0, X = UIT.x - p.x, Z = UIT.z - p.z, l = Math.hypot(X, Z), k = t > F.dicht + .05 || l < .15 ? 0 : Math.min(.62, l * .8) / l; return { x: X * k, z: Z * k, wacht: true, blokY: t > F.dicht + .75 ? 2.5 : 0 }; }, klaar: () => this.klaarF(true) }); this.k0 = this.lok(S.kling.p);
  }
  klaarF(praten) {
    const { S } = this; this.bezig = false; this.st = 'dicht'; this.zetHek(0); this.dichtBot.setEnabled(true); this.openBot.setEnabled(false); S.kling.baan = S.kling.kijkt = null; if (S.fig) { S.fig.filmKijk = null; if (S.fig.gelaat) S.fig.gelaat.film = null; } const vrij = () => { this.praat_ = false; S.stad.gidsStil = false; }; if (!praten || !this.stad.aan) { vrij(); return; }
    /* overgeslagen terwijl hij nog binnen stond: dan staat hij nu buiten */ if (this.p.z < 2.2) this.zetHeld({ x: UIT.x, y: .02, z: UIT.z, yaw: Math.PI }); /* daarna kijk je mee naar de trap, daar ga je heen */ this.kamNa = 3; this.praat_ = true; S.praten.begin(NA.map(q => ({ ...q })), { over: false, klaar: vrij });
  }
  op(t0, naam, fn) { if (this.f.t >= t0 && !this.gedaan.has(naam)) { this.gedaan.add(naam); fn(); } }
  erna(dt, dtEcht) { super.erna?.(dt, dtEcht); if (this.kamNa > 0) { this.kamNa--; this.S.cam.yaw = -.95; this.S.cam.pitch = .14; } }
  na(dt, dtEcht) { if (this.f && this.bezig) this.filmStap(); super.na(dt, dtEcht); }
  filmStap() {
    const { S } = this, t = this.f.t, A = S.geluid, p = this.p, u = klem((t - F.val) / (F.dicht - F.val), 0, 1), stuit = t > F.dicht ? .05 * Math.max(0, Math.sin((t - F.dicht) * 17)) * Math.exp(-(t - F.dicht) * 8) : 0, zak = .10 * glad(F.ruk, F.val, t); this.zetHek(t < F.val ? 1 - zak : t < F.dicht ? (1 - zak) * (1 - u ** 2.2) : stuit);
    this.op(F.ruk, 'ruk', () => { this.openBot.setEnabled(false); A.kraak(.6); }); /* in de opname valt de klap na .30 */ this.op(F.dicht - .28, 'klap', () => kl(S, 'M42', .95, { pos: this.wer(v3(0, 1, ZH)), ver: 30, wissel: 0 }, () => {})); this.op(F.dicht, 'dicht', () => { this.dichtBot.setEnabled(true); this.st = 'klapt'; if (!S.klank?.kan('M42')) { A.klap(.9); A.blik(1); } this.schud(.10); for (const x of [-.7, -.2, .3, .8]) this.wolk.pof(v3(x, .10, ZH + .15), { n: 1, maat: .22, groei: 2.6, v: .8, op: .3, T: 1.3, wijd: .1, kleur: '#c2a283', sterk: .5 }); this.wolk.pof(v3(.9, 1.9, ZH + .1), { n: 2, maat: .12, groei: 2.2, v: .3, op: -.5, T: 1.0, wijd: .2, kleur: '#a88f74', sterk: .4 }); });
    /* de held schrikt en kijkt om, Kling schiet omhoog */ if (S.fig) { S.fig.filmKijk = t > F.dicht + .42 ? this.wer({ x: 0, y: 1.7, z: 0 }, this.kp ??= v3()) : null; if (S.fig.gelaat) S.fig.gelaat.film = t > F.dicht && t < F.dicht + 1.15 ? VERRAST : null; } const s = t - F.dicht, w = glad(0, .5, t), sprong = s > 0 ? .75 * Math.sin(Math.min(1, s / .55) * Math.PI) : 0, b = this.kb ??= { p: v3(), tol: 0 }; this.wer({ x: mix(this.k0.x, p.x + .85, w), y: mix(this.k0.y, 1.72, w) + sprong + .03 * Math.sin(t * 5), z: mix(this.k0.z, p.z + .25, w) }, b.p); S.kling.baan = b; S.kling.kijkt = s > 0 ? this.wer({ x: 0, y: 1.6, z: 0 }, this.kk ??= v3()) : this.wer({ x: p.x, y: 1.5, z: p.z + 9 }, this.kk ??= v3());
  }
  // van buiten: laag, de donkere opening in de wand. Terwijl het hek dichtzwaait gaat hij naar de held toe, zodat je bij de klap zijn gezicht ziet, met het dichte hek erachter
  camera(t, P, L) { const u = glad(0, F.T, t), v = glad(F.ruk, F.dicht - .02, t); this.wer({ x: mix(2.3, .95, v) - .12 * u, y: mix(.75, 1.36, v), z: mix(8.4, 7.75, v) - .25 * u }, P); this.wer({ x: mix(-.1, -.06, v), y: mix(1.25, 1.50, v), z: mix(.8, 2.1, v) }, L); return mix(48, 44, v); }
  raad() { if (this.st !== 'open') return false; this.stad.zeg('Out! Before somebody shuts it!', 'gewoon', { voor: 3 }); this.S.kling.wijs(this.wer({ x: 0, y: 1.6, z: 3.5 }, v3()), 2.6, .7, 'op'); return true; }
}
