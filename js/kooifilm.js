// De twee filmpjes van de vechtkuil: wakker worden (tot het hek opengaat en de neushoorn brult) en het einde (hij wordt gespaard, en Don maakt van de held zijn hulpje).
// Een film is hier een rij stukken: { s: camera (SHOT), z: zin, T: minstens zo lang, na: stilte erna, doe: bij het begin, bij: elk beeld }. Een stuk is klaar als zijn zin echt uitgesproken is, dus met de opnames erbij schuift alles vanzelf mee. Overslaan kan op elk moment: klaar() zet alles zoals het daarna hoort.
import { v3, klem, glad } from './rioolbak.js';
import { mix } from './plek.js';
import { KOOI as K, PLAATS } from './kooi.js';
import { STAAT } from './kooiloge.js';
import { Z } from './kooitekst.js';
import { naZin } from './reactie.js';
/* wie welke stem heeft */ const STEM = { vinnie: 'slang', sledge: 'hamerhaai', don: 'smolder', pinch: 'pinch', kling: 'kling', held: 'held' };
import { klink } from './paniek.js';
import { ligStand } from './lighouding.js';
import { klok, uitslag } from './woest.js';
import { Regie } from './regie.js';
import { nog } from './gezichtja.js';
const PI = Math.PI, LY = K.loge.y, KOP = { don: [STAAT.don.x, LY + 2.12, STAAT.don.z], pinch: [PLAATS.pinch.x, PLAATS.pinch.y + .80, PLAATS.pinch.z], sledge: [PLAATS.sledge.x, LY + 2.0, PLAATS.sledge.z], vinnie: [PLAATS.vinnie.x, LY + 2.2, PLAATS.vinnie.z] };
// waar de camera staat, waar hij heen kijkt en zijn beeldhoek, in maten van de kuil. u = tellen sinds de camera daar staat
export const SHOT = {
  zwart: () => [[0, .5, 8], [0, .3, 6], 40],
  gezicht: u => [[-.98 + .03 * u, .22, 4.98], [-.10, .19, 5.62], 34],
  rug: u => [[1.55, .62 - .02 * u, 7.05], [.02, .30, 6.20], 40],
  opkijk: u => [[.40, .20, 4.55 - .02 * u], [0, .30, 6.0], 40],
  lampen: u => [[-.9 + .06 * u, .42, 8.75], [.1, 4.9 - .25 * glad(0, 3, u), -5], 66],
  sta: u => [[-1.15 - .04 * u, .85, 4.15], [0, 1.0, 6.45], 43],
  wijd: u => [[mix(6.7, 6.2, glad(0, 5, u)), 6.6, 7.0], [-.4, 2.2, -3.4], 64],
  don: u => [[1.55 - .10 * u, LY + .95, -7.9], [.12, LY + 1.52, -12], 43],
  dondicht: u => [[-.62 + .03 * u, LY + 1.92, -9.95 - .03 * u], [KOP.don[0] - .02, KOP.don[1] - .06, KOP.don[2]], 29],
  donlaag: u => [[.75, LY - .15, -9.3], [KOP.don[0], KOP.don[1] - .35, KOP.don[2]], 37],
  loge: u => [[.10, LY + 1.7, -6.9 + .05 * u], [-.10, LY + 1.35, -12.4], 48],
  pinch: u => [[-1.02, LY + 1.36, -10.25], [KOP.pinch[0] + .03, KOP.pinch[1] - .10, KOP.pinch[2]], 27],
  /* zijn kop zit hoger dan die van de anderen, en zijn hand gaat er nog bovenop: alles moet in beeld */ sledge: u => [[-1.95 - .04 * u, LY + 1.95, -9.55], [KOP.sledge[0] - .08, KOP.sledge[1] + .30, KOP.sledge[2]], 47],
  /* hij hoort wat de held zegt: zijn kop en zijn handen */ sledgehoort: u => [[-1.95 + .03 * u, LY + 1.70, -9.75], [KOP.sledge[0] - .02, KOP.sledge[1] + .20, KOP.sledge[2]], 37],
  /* zijn kop en zijn hand op zijn hart, van iets lager: hij kijkt omlaag en je wilt zijn ogen zien */ sledgedank: u => [[-1.78 - .03 * u, LY + 1.62, -10.05 - .04 * u], [KOP.sledge[0] + .02, KOP.sledge[1] + .32, KOP.sledge[2]], 32],
  held: u => [[-.50, 1.62, 4.72 + .03 * u], [0, 1.27, 6.4], 27],
  /* 'And if I win?': dichterbij dan alle andere beelden van hem */ als: u => [[-.40 + .012 * u, 1.53, 5.06 + .05 * u], [-.01, 1.43, 6.4], 25],
  heldlaag: u => [[.74, 1.02, 4.62 + .02 * u], [0, 1.27, 6.4], 29],
  schouder: u => [[.92 - .02 * u, 1.62, 8.25 - .05 * u], [-.12, 1.22, 3.2], 42],
  snuit: u => [[-2.25, .85, -.25 - .06 * u], [.02, 1.80, -3.7], 39],
  hek: u => [[1.9, .55, -6.1], [-.05, 1.85, -11.9], 50],
  ogen: u => [[.62, 1.66 - .01 * u, 9.6 - .06 * u], [.10, 1.62, -9.5], 21],
  tunnel: u => [[-.35, 1.0, -7.3 + .12 * u], [0, 1.95, -14], 41],
  uit: u => [[2.7, .38, -5.0 + .16 * u], [0, 1.75, -9.4 + .9 * u], 54],
  brul: u => [[-2.45, .85, 1.35 - .22 * u], [.05, 2.25, -4.0], 50]
};
const SLEDGELICHT = 1.9;
export class KooiFilm {
  constructor(spel) { this.sp = spel; this.S = spel.S; this.L = null; }
  get r() { return this.sp.neus.robot; }
  uit() { this.L = null; this.licht(); this.rg.uit(); this.hou = null; this.inTunnel = false; this.S.fig && (this.S.fig.filmKijk = null); this.sp.tempo = 1; this.sp.stilte = 1; this.botsNeus(true); if (this.wapen_) { this.S.held.wapen = this.wapen_; this.wapen_ = null; } }
  botsNeus(aan) { const rb = this.sp.neus.rb, d = this.r.st === 'dood'; for (let i = 0; i < rb.numColliders(); i++) rb.collider(i).setEnabled(aan && !(d && i === 1)); }
  robot() { return !!this.L; } // tijdens een film regelt de film zelf wat je hoort
  get ligt() { return this.ligT < 1.7; }
  kijkt(p) { const { S, sp } = this; if (!S.fig) return; S.fig.filmKijk = p ? sp.wer(v3(...p), this.kp ??= v3()) : null; }
  // de regie op een woord of in de stilte na een zin (regie.js): regie: [[wanneer, wat], ...] in een stuk hieronder. Waar iemand heen kan kijken: een naam uit KOP, 'beest' (de kop van de neushoorn), of een punt in maten van de kuil
  get rg() { const { sp } = this; return this.rg_ ??= new Regie(this.S, { shot: n => this.naarShot(n), doe: (n, g) => { delete sp.loge.terug[n]; sp.loge.doe(n, g); }, klank: v => { sp.stilte = v ?? 1; }, punt: w => { const p = w === 'beest' ? this.beest : KOP[w] || (Array.isArray(w) ? w : null); return p ? sp.wer(v3(...p)) : null; } }); }
  lijf(o) { this.S.fig?.toneel?.zet(o); }
  // Sledge staat achter in de loge, ver van de lamp: zolang alleen hij in beeld is brandt die harder
  licht() { const { kooi } = this.sp, w = !!this.L && this.shot.startsWith('sledge'); if (w === !!this.fel) return; this.fel = w; kooi.logeK *= w ? SLEDGELICHT : 1 / SLEDGELICHT; kooi.dim(); }
  // ---------------- de rij afspelen ----------------
  speel(naam, L, klaar) { const { S, sp } = this; this.L = L; this.i = -1; this.shot = L[0].s; this.shotT = 0; this.klaar_ = klaar; this.loopt = null; S.praat.wis?.(); const Y = Math.atan2(S.held.kijk.x, S.held.kijk.z); this.f = sp.film(naam, 900, { na: .01, wat: () => ({ x: this.loopt?.x || 0, z: this.loopt?.z || 0, wacht: true, blokY: this.Y ?? Y, blik: this.Y ?? Y, ...(this.wapen1 ? { wapen1: this.wapen1 } : {}) }), klaar: over => { this.L = null; this.licht(); this.rg.uit(); this.wapen1 = null; if (S.praat.nu) S.praat.weg(); S.praat.wis?.(); klaar(over); } }); this.volgende(); }
  volgende() { const { sp } = this, b = this.b = this.L[++this.i]; if (!b) { this.f.t = this.f.T; return; } this.bT = this.naT = 0; this.gedaan = new Set(); if (b.s && b.s !== this.shot) { this.shot = b.s; this.shotT = 0; this.licht(); } this.q = b.z ? sp.loge.zeg(b.z, 4, 'zeker') : null; if (this.q && b.z[0] === 'K') sp.bultK = 1; b.doe?.(this.q); if (this.q) this.rg.begin(Z[b.z][1], b.regie, this.q); /* een stuk zonder zin: de regie van de vorige zin telt gewoon door */ }
  op(t, id, f) { if (this.bT >= t && !this.gedaan.has(id)) { this.gedaan.add(id); f(); } }
  naarShot(n) { if (n !== this.shot) { this.shot = n; this.shotT = 0; this.licht(); } }
  stap(dt) { if (!this.L || !this.sp.f) return; this.bT += dt; this.shotT += dt; const b = this.b; if (this.inTunnel) this.neus(dt); this.hou?.(); b?.bij?.(this.bT, dt); if (!this.L || !b) return; this.rg.stap(dt); if (this.q && !this.uitgesproken(this.q)) { this.naT = 0; return; } this.naT += dt; if (this.bT >= (b.T || 0) && (!b.tot || b.tot() || this.bT > 9) && this.naT >= naZin(this.S.stem, b, this.L[this.i + 1], b => b.z && [STEM[Z[b.z][0]], Z[b.z][1]])) this.volgende(); }
  // is hij uitgesproken? Met een opname telt wat je hoort
  uitgesproken(q) { const { stem, praat } = this.S; return q.stem && praat.heeft(q) ? stem.stilNa(q) >= 0 : this.sp.loge.klaar(q); }
  erna() { const w = this.nogKlaar; if (w) { this.nogKlaar = null; w(); } }
  camera(t, P, L) { const { sp } = this, [p, l, f] = SHOT[this.shot]?.(this.shotT) || this.eigen(this.shot, this.shotT); P.set(p[0] + sp.OFF.x, p[1] + sp.OFF.y, p[2] + sp.OFF.z); L.set(l[0] + sp.OFF.x, l[1] + sp.OFF.y, l[2] + sp.OFF.z); return f; }

  // ---------------- wakker worden ----------------
  // kort = je speelt het gevecht los na (Fights): hij staat al, alleen het hek gaat open en de neushoorn komt binnen
  begin(kort = false) {
    const { S, sp } = this, { kooi, loge } = sp, G = S.geluid, h = S.held, r = this.r, zw = k => { sp.zwart.style.opacity = klem(k, 0, 1); }; sp.fase = 'film'; this.ligT = 1.0; kooi.alleLampen(.15); kooi.logeK = .05; kooi.tunnelK = 0; sp.wild = .1; zw(1); sp.stilte = .25; this.neusZ = -16.6; this.neusV = 0; this.inTunnel = true; r.eigenK = 0; r.oogK = 0; this.Y = PI;
    /* hij ligt met zijn gezicht in het zand (lighouding.js), en staat straks zelf op */ h.vlucht = { kooi: true, af: { get x() { return S.p.x; }, get y() { return sp.OFF.y; }, get z() { return S.p.z; } }, tijd: () => this.ligT, stand: t => ligStand(t, Math.sin(sp.t * 2.6), PI) }; const lig = (tot, snel) => (t, dt) => { this.ligT = Math.min(tot, this.ligT + dt * snel); };
    const slaan = i => { kooi.lampK[i] = 1; kooi.dim(); klink(S, 'J34', .8, { toon: .94 + .03 * i }, () => { G.klap(.45); G.blik(.25); }); sp.schud(.03); };
    const L = [
      { s: 'zwart', T: 1.5, na: 0, doe: () => { G.klap(.25); }, bij: t => { zw(1); } },
      { s: 'gezicht', z: 'HX01', na: .7, bij: t => { /* zijn ogen gaan open, vallen nog een keer dicht */ zw(1 - glad(.25, .75, t) + .85 * glad(1.0, 1.25, t) * (1 - glad(1.35, 1.8, t))); } },
      { s: 'gezicht', z: 'KX01', na: .35, doe: () => zw(0), bij: t => { if (t > 1.6) this.naarShot('rug'); } },
      { s: 'gezicht', z: 'HX02', na: .4 },
      { s: 'rug', z: 'KX02', na: .5 },
      { s: 'opkijk', T: 1.5, na: 0, bij: lig(1.62, .55) },
      { s: 'lampen', T: 4.3, na: 0, bij: (t, dt) => { this.ligT = Math.min(1.93, this.ligT + dt * .075); /* hij komt langzaam op een knie */ [4, 0, 2, 5, 1, 3].forEach((i, n) => this.op(.45 + n * .42, 'l' + n, () => slaan(i))); this.op(2.75, 'loge', () => { kooi.logeK = 1; kooi.dim(); klink(S, 'J34', .9, { toon: 1.15 }, () => { G.klap(.5); G.ping?.(.4); }); }); this.op(2.95, 'juich', () => { sp.wild = 1.4; sp.stilte = 1; klink(S, 'J31', .8, {}, () => G.stem(210, 260, 1.8, .13, { hz: 23, diep: .8, toon: 900, ruis: .95, op: .3 })); loge.juich(); }); } },
      { s: 'sta', T: 2.2, na: 0, doe: () => { this.kijkt(KOP.don); /* zijn ribben doen pijn, tot hij iets terug te zeggen heeft */ this.lijf({ stand: 'moe', k: .35, L: 'buik', kop: [-7, 0, 0], snel: 1.8 }); }, bij: (t, dt) => { this.ligT += dt * .78; if (this.ligT > 2.73 && h.vlucht?.kooi) h.vlucht = null; } },
      { s: 'don', z: 'DX01', na: .3, bij: t => { this.ligT += 1 / 60; if (this.ligT > 2.73 && h.vlucht?.kooi) h.vlucht = null; this.op(.1, 'w', () => { sp.wild = 1; }); }, regie: [['Welcome', { shot: 'wijd' }], [['pipes', -.1], { shot: 'loge' }]] },
      { s: 'pinch', z: 'PX01', na: .3 },
      { s: 'dondicht', z: 'DX02', na: .15, doe: () => { sp.wild = .3; }, bij: () => { if ((this.q?.n || 0) > 58) this.naarShot('donlaag'); } },
      /* de ene zin van het begin. Hij haalt adem, zijn hand gaat van zijn ribben, en dan zegt hij het. De kuil valt stil */ { s: 'als', T: .32, na: 0, doe: () => { sp.stilte = .12; sp.wild = .1; loge.trekT = 6; this.lijf({ stand: 'trots', k: .55, L: null, kop: [-3, 0, 0], vuist: 0, snel: 1, beweeg: 'haal' }); } },
      { s: 'als', z: 'HX03', na: .5, regie: [['win', { don: { gez: 'verbaasd', L: 'mond', traag: .25, lijf: .07, kop: [.14, 0, 0], kijk: 'held' } }]] },
      /* Don bevriest: zijn sigaar blijft halverwege steken */ { s: 'dondicht', T: .55, na: 0, doe: () => this.rg.doe({ don: { stop: true } }) },
      { s: 'dondicht', z: 'DX03', na: .7, regie: [['You hear', { klank: .4 }], [['He wants', -.06], { shot: 'loge' }], [['if he wins', .1], { klank: 1, doe: () => { sp.wild = 1.4; loge.allen([['pinch', { gez: 'trots', L: 'loop', R: 'loop' }], ['vinnie', { gez: 'lach', R: 'toppen', nader: .3 }], ['sledge', { gez: 'lach', L: 'buik', R: 'buik' }]], 3); klink(S, 'J31', .55, {}, () => G.stem(200, 230, 1.4, .10, { hz: 9, diep: .9, toon: 900, ruis: .9, op: .1 })); } }]] },
      /* heel even is hij het kwijt: de lach zakt weg, en hij kijkt naar niemand tot 'Fine' */ { s: 'dondicht', z: 'DX04', na: .5, tempo: 'eigen', doe: () => { sp.wild = .1; sp.stilte = .25; }, regie: [['Fine', { klank: 1, doe: () => { sp.wild = .6; } }]] },
      { s: 'sledge', z: 'SX01', na: .1, doe: () => { this.lijf(null); sp.wild = .5; loge.doe('sledge', { L: 'deur', R: 'deur', lijf: [.2, -.1, 0] }); }, bij: t => { kooi.wiel.rotation.z += .012; } },
      { s: 'hek', T: 3.2, na: 0, doe: () => { klink(S, 'J35', .9, {}, () => { G.kraak(.7); G.blik(.4); }); kooi.tunnelK = .18; kooi.dim(); }, bij: (t, dt) => { const u = glad(.2, 2.6, t), stap = u + .012 * Math.sin(t * 19) * (t < 2.6 ? 1 : 0); kooi.zetHek(klem(stap, 0, 1), t < 2.6 ? 1 : 0); kooi.wiel.rotation.z += dt * 2.4 * (t < 2.6 ? 1 : 0); this.op(.9, 'k1', () => { if (!S.klank?.kan('J35')) G.blik(.25); }); this.op(1.7, 'k2', () => { if (!S.klank?.kan('J35')) G.kraak(.5); }); this.op(2.62, 'dicht', () => { sp.schud(.08); if (!S.klank?.kan('J35')) G.klap(.8); }); } },
      { s: 'sledge', z: 'SX02', na: .3 },
      { s: 'ogen', z: 'KX03', na: .25, doe: () => { this.botsNeus(false); this.neusV = 0; r.oogK = 0; sp.stilte = .3; this.kijkt([0, 1.8, -13]); kooi.tunnelK = 0; kooi.dim(); }, bij: (t, dt) => { r.oogK = .8 * (t < .5 ? 0 : t < .62 ? 1 : t < .8 ? .2 : 1); r.oogG = r.oogK * 1.15; this.op(.5, 'o', () => { klink(S, 'J36', .35, { toon: .7 }, () => G.grom(.9)); }); if (t > .9) this.neusV = .55; if (t > 2.4) this.naarShot('tunnel'); } },
      { s: 'uit', T: 2, na: 0, tot: () => this.neusZ >= -4.45, bij: (t, dt) => { this.neusV = mix(this.neusV, 3.6, 1 - Math.exp(-2 * dt)); kooi.tunnelK = .35 * glad(0, 1, t); kooi.dim(); r.oogG = .9 * (1 - glad(-13, -9.5, this.neusZ)); r.eigenK = glad(-13, -9.5, this.neusZ); sp.stilte = .7; } },
      { s: 'brul', T: 2.5, na: 0, bij: (t, dt) => { r.eigenK = 1; r.oogG = 0; const u = glad(.35, .6, t) * (1 - glad(2.1, 2.5, t)); r.oog = u; r.oogK = 1; r.pose = { y: -.06 * glad(.0, .35, t) + .10 * u, p: .12 * glad(0, .35, t) - .24 * u, ro: 0, z: -.1 * glad(0, .35, t) + .18 * u, kx: .38 * glad(0, .35, t) - .86 * u, ky: .22 * Math.sin(t * 3.1) * u, kz: .08 * Math.sin(t * 5) * u, tr: 1.1 * u }; this.op(.38, 'brul', () => { klink(S, 'J36', 1, {}, () => G.brul(1.25)); sp.schud(.26); sp.wild = 1.5; sp.stilte = 1; loge.juich(); }); if (t > .4 && t < 1.9) sp.schud(.10); } },
      { s: 'schouder', z: 'KX04', na: .25, doe: () => { this.kijkt([0, 2.0, -4.4]); r.pose = null; loge.donStaat(false); }, bij: (t, dt) => { const n = this.q?.n || 0; if (n > 18 && n < 41) this.naarShot('snuit'); else if (n >= 41) { this.naarShot('heldlaag'); this.op(t, 'schrikt', () => this.lijf({ beweeg: 'schok' })); /* nu pas ziet hij hoe groot hij is */ } if (t > 1.2) kooi.zetHek(1 - glad(1.2, 1.9, t), t < 1.9 ? .6 : 0); this.op(1.9, 'dicht', () => { G.klap(.5); sp.schud(.04); }); } }
    ];
    const K_ = [
      { s: 'hek', z: 'SX01', T: 2.9, na: 0, doe: () => { this.ligT = 3; kooi.alleLampen(1); kooi.logeK = 1; sp.wild = .8; sp.stilte = .8; this.neusZ = -15.4; this.botsNeus(false); loge.doe('sledge', { L: 'deur', R: 'deur', lijf: [.2, -.1, 0] }); klink(S, 'J35', .9, {}, () => { G.kraak(.7); G.blik(.4); }); kooi.tunnelK = .18; kooi.dim(); this.kijkt([0, 1.9, -12]); }, bij: (t, dt) => { zw(1 - glad(0, .45, t)); kooi.zetHek(klem(glad(.1, 2.2, t) + .012 * Math.sin(t * 19) * (t < 2.2 ? 1 : 0), 0, 1), t < 2.2 ? 1 : 0); kooi.wiel.rotation.z += dt * 2.4 * (t < 2.2 ? 1 : 0); r.oogK = .8 * glad(.5, .7, t); r.oogG = r.oogK * 1.15; if (t > 1.5) this.neusV = .8; this.op(2.22, 'dicht', () => { sp.schud(.08); if (!S.klank?.kan('J35')) G.klap(.8); }); } },
      ...L.filter(b => b.s === 'uit' || b.s === 'brul')
    ]; if (kort) { h.vlucht = null; this.ligT = 3; }
    this.speel('kooibegin', kort ? K_ : L, over => { zw(0); this.inTunnel = false; if (h.vlucht?.kooi) h.vlucht = null; this.Y = null; this.kijkt(null); r.pose = null; r.oogK = 1; r.eigenK = 1; r.oogG = 0; sp.stilte = 1; this.botsNeus(true); if (over) { sp.zetHeld(sp.start); h.vlucht = null; } if (S.kijkje) { S.plekken.verder('kooi'); return; } sp.vecht(); });
  }
  // de neushoorn loopt langs een vaste lijn uit de tunnel
  neus(dt, tot = -4.4) { const { sp } = this, o = sp.neus, r = o.robot; if (this.neusZ >= tot) { this.neusZ = tot; this.neusV = 0; } this.neusZ += this.neusV * dt; r.yaw = 0; r.y0 = .02; o.rb.setTranslation({ x: sp.OFF.x, y: .02 + o.hy, z: sp.OFF.z + this.neusZ }, true); o.rb.setLinvel({ x: 0, y: 0, z: this.neusV }, true); o.rb.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); }

  // waar zijn goede oog is, in maten van de kuil
  oogPlek() { const M = this.sp.neus.vorm3, q = this.op_ ??= v3(); if (!M?.kop) return q.set(1, .6, 0); M.kop.updateWorldMatrix(true, false); return this.sp.lok(M.kop.localToWorld(q.set(.30, .125, .52)), q); }

  // ---------------- het einde ----------------
  // los = hij komt uit Scenes: dan ligt de neushoorn er meteen
  einde(los = false) {
    const { S, sp } = this, { kooi, loge } = sp, G = S.geluid, h = S.held, o = sp.neus, r = this.r, R = S.robots, zw = k => { sp.zwart.style.opacity = klem(k, 0, 1); }; sp.fase = 'einde'; sp.tempo = 1; S.baas.wis(); zw(0); kooi.logeK = 1; kooi.lampK.forEach((k, i) => { kooi.lampK[i] = Math.max(k, .55); }); /* de gebroken lampen komen half terug: je moet gezichten zien */ kooi.dim(); if (los) { r.ronde = 3; kooi.herstel([]); for (let i = 0; i < K.N; i++) if (i !== 12 && ![2, 6, 9, 15, 18, 22].includes(i)) kooi.breek(i); }
    const Q = this.eindQ = sp.lok(o.rb.translation(), v3()), a0 = r.yaw; let ligt = !los; const N = { x: .2, z: -1.6, yaw: .42 }, H = { x: 0, z: 0 }, leg = () => { /* hij blijft daar liggen, ook als de cirkel net opnieuw begon */ if (r.st !== 'dood') { o.leven.nu = 0; R.naar(o, 'dood'); r.S.valt(o); } if (r.t < 5) { r.t = 5; r.val1 = true; } const q = o.rb.translation(); if (Math.hypot(q.x - sp.OFF.x - N.x, q.z - sp.OFF.z - N.z) > .05 || Math.abs(r.yaw - N.yaw) > .01) sp.zetNeus(N.x, N.z, N.yaw); }, neer = () => { /* tijdens een ander beeld: hij ligt voor de rest in het midden, de held bij zijn kop */ sp.zetNeus(N.x, N.z, N.yaw); leg(); this.hou = leg; const vx = Math.sin(N.yaw), vz = Math.cos(N.yaw); H.x = N.x + vx * 3.9 - vz * .55; H.z = N.z + vz * 3.9 + vx * .55; const yaw = Math.atan2(N.x + vx * 1.6 - H.x, N.z + vz * 1.6 - H.z); sp.zetHeld({ x: H.x, y: .02, z: H.z, yaw }); h.vlucht = null; this.Y = yaw; this.Hy = yaw; this.kijkt([N.x + vx * 1.7, .9, N.z + vz * 1.7]); };
    this.eigen = (n, u) => { const vx = Math.sin(N.yaw), vz = Math.cos(N.yaw), kx = N.x + vx * 1.75, kz = N.z + vz * 1.75; switch (n) {
      case 'neer': { const p = this.eindP ??= sp.p; const dx = Q.x - p.x, dz = Q.z - p.z, l = Math.hypot(dx, dz) || 1, zx = -dz / l, zz = dx / l, m = [(Q.x + p.x) / 2, (Q.z + p.z) / 2], s = Math.hypot(m[0] + zx * 6, m[1] + zz * 6) < Math.hypot(m[0] - zx * 6, m[1] - zz * 6) ? 1 : -1; return [[klem(m[0] + zx * 6.4 * s, -9.5, 9.5), 1.5 + .06 * u, klem(m[1] + zz * 6.4 * s, -9.5, 9.5)], [m[0], .9, m[1]], 48]; }
      case 'erbij': return [[H.x + 2.4 - .06 * u, 1.0, H.z + 2.2], [mix(H.x, kx, .5), .95, mix(H.z, kz, .5)], 47];
      case 'nee': return [[kx * .35 + H.x * .65 - .75, 1.22, kz * .55 + H.z * .45], [H.x, 1.47, H.z], 25];
      case 'zegdicht': return [[H.x - .50 + .015 * u, 1.51, H.z - 1.12 + .035 * u], [H.x, 1.46, H.z], 28.5]; /* zijn gezicht: hier zegt hij het echt */
      case 'zeg': return [[H.x - .92 + .03 * u, 1.60, H.z - 1.62], [H.x, 1.43, H.z], 27];
      case 'over': return [[H.x + 1.0, 1.12, H.z + 1.95 + .05 * u], [-.25, 3.7, -12], 50];
      case 'oog': { const e = this.oogPlek(); return [[e.x + vx * 1.05 + vz * .85 - .03 * u, e.y + .55, e.z + vz * 1.05 - vx * .85], [e.x - .04, e.y + .02, e.z - .04], 32]; }
      case 'twee': { const s = Math.sin(this.Hy ?? 0), c = Math.cos(this.Hy ?? 0); return [[H.x - s * 1.55 + c * .75, 1.75, H.z - c * 1.55 - s * .75], [H.x + s * .3, 1.32, H.z + c * .3], 38]; }
      case 'hoog': return [[-.6, 8.3 + .05 * u, 8.0], [.1, .6, -2.2], 58]; default: return SHOT.wijd(u); } };
    const stil = () => { sp.stilte = .12; }, L = [
      ...(los ? [] : [{ s: 'neer', T: 2.6, na: 0, doe: () => { this.eindP = sp.p; sp.wild = .1; sp.stilte = .1; klink(S, 'J33', .7, {}, null); }, bij: t => { this.op(.1, 'zak', () => klink(S, 'J47', .8, { pos: { ...o.rb.translation() } }, () => { G.grom(.8); G.sis?.(0); })); this.kijkt([Q.x, .8, Q.z]); } }]),
      { s: 'don', z: 'DX11', na: .9, doe: () => { loge.donStaat(true); loge.allen([['pinch', { gez: 'schrik', L: 'hap', R: 'hap' }], ['vinnie', { gez: 'benieuwd', R: 'keel' }], ['sledge', { gez: 'sip', L: 'vuisten', R: 'vuisten' }]], 6); neer(); stil(); }, bij: () => { if ((this.q?.n || 0) > 5) this.naarShot('dondicht'); } },
      { s: 'erbij', T: 1.4, na: 0, bij: t => { this.op(.5, 'weg', () => { this.wapen_ = 'zwaard'; this.wapen1 = 'vuisten'; }); this.op(.6, 'een', () => { this.wapen1 = null; }); } },
      /* eerst kijkt hij op, dan pas het woord. Eén keer kort nee schudden */ { s: 'nee', T: .4, na: 0, doe: () => { this.kijkt(KOP.don); this.lijf('vast'); } },
      { s: 'nee', z: 'HX06', na: .8, regie: [['No', { lijf: { beweeg: 'schud' } }]] },
      /* drie beelden: hij laag en Don hoog, dan Sledge die het hoort, dan zijn gezicht tot het eind. Pas na zijn laatste woord ademt hij uit en zakken zijn schouders */
      { s: 'over', z: 'HX07', na: .8, doe: () => { const y = Math.atan2(-H.x, -12 - H.z); this.Y = this.Hy = y; /* zijn snuit: lager, en je ziet alleen nog haar */ this.beest = [N.x + Math.sin(N.yaw) * 1.7, 1.15, N.z + Math.cos(N.yaw) * 1.7]; }, regie: [
        ['You', { lijf: { stand: 'vast', L: 'open' }, sledge: { gez: 'sip', L: 'vuisten', R: 'vuisten', kop: [.06, 0, 0], kijk: 'held' } }],
        [['and you', -.08], { shot: 'sledgehoort' }], ['laughed', { sledge: { gez: 'sip', L: 'hang', R: 'hang', kop: [.34, -.16, .05], kijk: null } }],
        [['He is done', -.14], { shot: 'zegdicht', held: 'beest', lijf: { stand: 'ingehouden', k: .3, L: null, vuist: 0 } }], [['And so', -.3], { held: 'don', lijf: { stand: 'vast', beweeg: 'haal' } }], [.0, { lijf: { stand: 'opluchting', k: 1.15, vuist: 0 } }]] },
      { s: 'oog', T: 2.0, na: 0, bij: t => { r.oogG = .55 * (r.oogOp || 0); r.oogOp = .42 * glad(.7, 1.0, t) * (t > 1.15 && t < 1.27 ? .2 : 1) * (.9 + .1 * Math.sin(t * 5)); this.op(.7, 'z', () => klink(S, 'J36', .16, { toon: .6 }, () => G.grom(.35))); this.op(1.1, 'hart', () => this.rg.doe({ sledge: { gez: 'sip', L: 'vuisten', R: 'borst', kop: [.30, 0, .03], kijk: null } })); } },
      /* zijn hand ligt al op zijn hart als je hem ziet */ { s: 'sledgedank', T: .4, na: 0, id: 'dank' },
      { s: 'sledgedank', z: 'SX05', na: .7, id: 'dank' },
      /* Don praat eroverheen, en Sledge laat meteen zijn hand zakken: betrapt */
      { s: 'sledgedank', z: 'DX12', na: .5, doe: () => { this.kijkt(KOP.don); }, regie: [['You', { sledge: { gez: nog('sledge', 'betrapt', 'schrik'), L: 'hang', R: 'hang', kop: [.04, .5, 0], kijk: null, snel: 1.8 } }], [['broke', .42], { shot: 'dondicht' }], ['You broke my rhino', { shot: 'donlaag' }], ['You broke my evening', { shot: 'dondicht' }]] },
      { s: 'loge', T: 1.15, na: 0 },
      { s: 'dondicht', z: 'DX13', na: .7 },
      { s: 'don', z: 'DX14', na: .6 },
      { s: 'twee', z: 'KX20', na: .35, doe: () => { this.kijkt([H.x * .5, 1.4, -6]); } },
      /* voor zijn eerste woord zit 1.1 tel adem in de opname: daar zakken zijn schouders */ { s: 'zeg', z: 'HX08', na: .5, regie: [[['I', -1.06], { lijf: { stand: 'opluchting', k: .8, beweeg: 'zucht' } }], ['think', { lijf: { stand: 'blij', k: .8 } }], ['did', { lijf: { beweeg: 'lach' } }]] },
      { s: 'hoog', T: 4.4, na: 0, doe: () => { this.kijkt([N.x, .8, N.z]); }, bij: t => { [3, 0, 5, 1, 2, 4].forEach((i, n) => this.op(.7 + n * .42, 'l' + n, () => { kooi.lampK[i] = 0; r.eigenK = 1 - (n + 1) / 6.5; if (n === 5) kooi.logeK = 0; kooi.dim(); klink(S, 'J34', .6, { toon: .8 }, () => { G.klap(.35); G.tik(.7, 500); }); })); r.oogOp = .42; zw(glad(3.5, 4.2, t)); } }
    ];
    /* in het verhaal zelf wordt het niet zwart: het hek gaat open, de lampen van de kuil vallen een voor een uit, en alleen in de tunnel brandt nog licht. Daar loop je zelf doorheen (kooispel.js, fase 'gang') */ const echt = !sp.apart && !S.kijkje && !los, W = { x: 2.5, z: -4.4 }, wy = Math.atan2(-W.x, -K.R - 1 - W.z), lampUit = i => { kooi.lampK[i] = 0; kooi.dim(); kooi.gangLoop(-20); }; if (echt) L.splice(-1, 1,
      { s: 'hek', T: 3.3, na: 0, doe: () => { this.lijf(null); sp.zetHeld({ x: W.x, y: .02, z: W.z, yaw: wy }); this.Y = this.Hy = wy; this.kijkt([0, 1.8, -13]); kooi.zetGang(true); kooi.tunnelK = 1; kooi.dim(); kooi.gangLoop(-20); loge.doe('sledge', { L: 'deur', R: 'deur', lijf: [.2, -.1, 0] }); klink(S, 'J35', .9, {}, () => { G.kraak(.7); G.blik(.4); }); }, bij: (t, dt) => { const nog = t < 2.6; kooi.zetHek(klem(glad(.2, 2.6, t) + (nog ? .012 * Math.sin(t * 19) : 0), 0, 1), nog ? 1 : 0); if (nog) kooi.wiel.rotation.z += dt * 2.4; this.op(2.62, 'open', () => { sp.schud(.08); if (!S.klank?.kan('J35')) G.klap(.8); }); } },
      { s: 'weg', T: 3.5, na: 0, doe: () => { this.f.nat = 1.1; sp.klingLos = true; S.kling.baan = S.kling.kijkt = null; }, bij: t => { [3, 0, 5, 1, 2, 4].forEach((i, n) => this.op(.5 + n * .42, 'u' + n, () => { r.eigenK = 1 - (n + 1) / 8; if (n === 5) kooi.logeK = 0; lampUit(i); klink(S, 'J34', .6, { toon: .8 }, () => { G.klap(.35); G.tik(.7, 500); }); })); r.oogOp = .42; if (t > 2.9) this.loopt = { x: Math.sin(wy) * .55, z: Math.cos(wy) * .55 }; } });
    const eigen = this.eigen; this.eigen = (n, u) => n === 'weg' ? [[W.x - Math.sin(wy) * (3.9 - .10 * u) + .75, 1.95, W.z - Math.cos(wy) * (3.9 - .10 * u)], [W.x + Math.sin(wy) * 3 - .15, 1.45, W.z + Math.cos(wy) * 3], 52] : eigen(n, u);
    /* los nagespeeld: alleen dat hij hem spaart, zonder het gesprek over het werk */ const kort = sp.apart && !los, K_ = kort ? L.filter(b => ['neer', 'erbij', 'nee', 'oog', 'hoog'].includes(b.s) || b.id === 'dank' || b.z === 'DX11') : L; this.speel('kooieinde', K_, over => { this.kijkt(null); if (this.wapen_) { h.wapen = this.wapen_; this.wapen_ = null; } if (echt) { this.loopt = null; this.Y = null; zw(0); sp.stilte = .12; if (over) { neer(); sp.zetHeld({ x: W.x, y: .02, z: W.z, yaw: wy }); } kooi.zetHek(1); kooi.lampK.fill(0); kooi.logeK = 0; kooi.tunnelK = 1; r.eigenK = .25; r.oogOp = .42; loge.donStaat(false); if (sp.klokT > 0) klok('kooi', sp.klokT); S.plekken.bewaar({ kooi: true }); sp.gangIn(); kooi.dim(); kooi.gangLoop(-20); return; } zw(1); this.hou = null; sp.fase = 'klaar'; if (kort) { S.plekken.menu(uitslag('kooi', 'Robo Rhino beaten', sp.klokT)); return; } if (!S.kijkje) { if (sp.klokT > 0) klok('kooi', sp.klokT); S.plekken.bewaar({ kooi: true }); } S.plekken.verder('kooi'); });
  }
}
