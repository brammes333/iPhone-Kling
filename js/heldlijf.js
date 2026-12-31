// Het lijf van de held doet mee met wat hij voelt en zegt: borst, schouders, gewicht, hoofd, handen en adem (docs/toneel.md). Zijn gezicht staat in heldgevoel.js en heldgezicht.js.
// Twee lagen. 1: vanzelf, uit het gevoel dat heldgevoel.js bij een zin geeft (klein). 2: wat de regie van een scène zegt, met  lijf:  in regie.js of met  S.fig.toneel.zet(...):
//   zet('trots')                                    een houding uit STAND
//   zet({ stand: 'trots', k: .8, L: 'borst', R: 'open', beweeg: 'zucht', kop: [6, 0, 0], vuist: 1, laat: 1.5 })
//     k = hoe sterk (1 = gewoon), L en R = zijn handen (ARM; rechts alleen als hij zijn zwaard niet vast heeft), beweeg = een korte beweging erbij (BEWEEG), kop = [knik (+ omlaag), kantel (+ naar zijn linkerschouder), draai (+ naar links)] in graden erbij,
//     vuist = hoe hard zijn handen knijpen (0 tot 1), laat = na zoveel tellen vanzelf weer weg. Wat je niet noemt blijft zoals het was; stand: null, L: null, vuist: null = weer gewoon
//   zet(null)                                       alles weer gewoon (Regie.uit doet dat)
// Het werkt alleen als hij stilstaat (lopend half), en in houdingen die vastliggen (h.vlucht) alleen als die  toneel: true  heeft: dan buigen zijn rug en hoofd mee.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, G = Math.PI / 180, _q = new T.Quaternion(), _r = new T.Quaternion(), XA = v3(1, 0, 0), ZA = v3(0, 0, 1);
/* de delen: borst (graden, + zakt in), romp (graden, + buigt voorover), rol (graden, + leunt naar links), draai (graden, + naar links), sch (schouders, graden, + omhoog), schV (schouders naar voren), kop, kopR, kopY (graden), voor, zij, zak (cm: waar zijn gewicht heen gaat), diep en vlug (zijn adem: hoe diep en hoe snel, 0 = gewoon), vuist (0 tot 1) */
const DEEL = ['borst', 'romp', 'rol', 'draai', 'sch', 'schV', 'kop', 'kopR', 'kopY', 'voor', 'zij', 'zak', 'diep', 'vlug', 'vuist'], /* hoe vlug elk deel erheen gaat: eerst zijn adem en borst, dan zijn hoofd, dan de rest */ VLUG = { borst: 5.5, romp: 4.2, rol: 3.6, draai: 3.6, sch: 6.5, schV: 5, kop: 5, kopR: 4, kopY: 5, voor: 3.2, zij: 2.6, zak: 3.2, diep: 4, vlug: 4, vuist: 9 };
export const STAND = {
  /* verdriet: zijn borst zakt in, gewicht op een been, hoofd omlaag */ verdriet: { borst: 10, romp: 3, sch: -6, schV: 8, kop: 11, kopR: 4, zij: 3, zak: 1, diep: .7, vlug: -.2 },
  /* boos, en hij houdt het binnen: heel stil, iets naar voren, zijn hand knijpt */ ingehouden: { borst: 1, romp: 4, sch: 4, voor: 2.5, kop: 6, diep: .2, vlug: -.25, vuist: 1 },
  /* boos, en het moet eruit */ woede: { borst: -5, romp: 8, sch: 8, schV: 3, voor: 4.5, kop: -2, diep: 1.1, vlug: .9, vuist: 1 },
  angst: { borst: 5, romp: -5, sch: 13, schV: 8, voor: -4, zak: 2, kop: 2, diep: -.4, vlug: 1.3, vuist: .5 },
  /* betrapt, schaamte: kleiner, en iets weggedraaid */ betrapt: { borst: 8, romp: 2, sch: 6, schV: 10, draai: -9, kop: 12, kopR: 4, zij: 2.4, diep: -.3, vlug: .5 },
  trots: { borst: -10, romp: -2, sch: 1, schV: -9, voor: -1.6, kop: -4, diep: .5, vlug: -.2 },
  opluchting: { borst: 4, sch: -9, zak: 1.2, zij: 1.5, kop: -3, diep: 1.1, vlug: -.3 },
  vertedering: { borst: 2, romp: 6, sch: -4, voor: 2, kop: 5, kopR: 10, diep: .2, vlug: -.2 },
  twijfel: { zij: 3.6, draai: 7, sch: 4, kopR: 8, kop: 2, romp: -1 },
  walging: { borst: 5, romp: -6, sch: 6, voor: -3.6, kop: 6, kopY: 8, diep: -.6 },
  blij: { borst: -6, sch: 2, schV: -4, kop: -3, zij: 1, diep: .4, vlug: .3 },
  moe: { borst: 12, romp: 5, sch: -7, schV: 6, zij: 3, zak: 2.5, kop: 10, diep: 1.6, vlug: .9 },
  vast: { borst: -7, romp: 2, schV: -5, voor: 2.6, kop: 3, diep: .3, vlug: -.2, vuist: .8 }
};
/* een korte beweging erbovenop: [hoe lang, u (0 tot 1) => delen] */ const op = (a, b, c, d, u) => glad(a, b, u) * (1 - glad(c, d, u));
export const BEWEEG = {
  /* eerst in, dan valt alles */ zucht: [2.3, u => { const i = op(0, .26, .30, .50, u), a = op(.32, .56, .72, 1, u); return { borst: -8 * i + 7 * a, sch: 8 * i - 7 * a, kop: -3 * i + 5 * a }; }],
  /* een teug adem voor hij iets zegt */ haal: [.9, u => { const i = op(0, .40, .55, 1, u); return { borst: -7 * i, sch: 6 * i, kop: -2 * i }; }],
  schok: [1.0, u => { const i = op(0, .08, .22, 1, u); return { sch: 16 * i, borst: 3 * i, romp: -7 * i, voor: -4 * i, kop: -4 * i, zak: 1.6 * i }; }],
  knik: [.62, u => ({ kop: -2 * op(0, .15, .15, .3, u) + 10 * op(.15, .5, .5, 1, u) })],
  schud: [1.15, u => ({ kopY: 13 * Math.sin(u * Math.PI * 4) * (1 - .45 * u) * op(0, .08, .88, 1, u) })],
  slik: [.55, u => ({ kop: 4 * op(0, .35, .45, 1, u), sch: 2 * op(0, .35, .45, 1, u) })],
  /* schouders op: weet ik veel */ schouders: [1.25, u => { const i = op(0, .22, .52, 1, u); return { sch: 15 * i, kopR: 6 * i, borst: -2 * i, schV: 4 * i }; }],
  /* hij lacht in zichzelf */ lach: [1.3, u => { const i = op(0, .1, .6, 1, u); return { sch: i * (4 + 5 * Math.abs(Math.sin(u * 17))), borst: -4 * i, kop: -3 * i + 3 * i * Math.sin(u * 17) }; }],
  /* zijn hele lijf zet een woord kracht bij */ stoot: [.7, u => { const i = op(0, .22, .3, 1, u); return { romp: 7 * i, voor: 3 * i, kop: 3 * i }; }]
};
// zijn handen: p = zijn handpalm vanaf zijn schouder [naar buiten, omhoog, naar voren] in m, f = waar zijn vingers heen wijzen, h = waar zijn handpalm heen kijkt, e = waar zijn elleboog heen wil, k = hoe krom zijn vingers (graden), wijs = zijn wijsvinger blijft recht
export const ARM = {
  borst: { p: [-.085, -.115, .125], f: [-.88, .42, .05], h: [0, -.05, -1], e: [.75, -.65, -.1], k: 14 },
  buik: { p: [-.10, -.27, .135], f: [-.95, -.05, .1], h: [0, 0, -1], e: [.8, -.5, -.3], k: 18 },
  open: { p: [.15, -.235, .235], f: [.35, .10, .95], h: [-.10, 1, .05], e: [.5, -.7, -.6], k: 20 },
  stop: { p: [.03, -.03, .33], f: [-.05, .95, .12], h: [0, -.05, 1], e: [.6, -.8, -.1], k: 8 },
  wijs: { p: [.03, -.03, .37], f: [0, .03, 1], h: [-.25, -1, 0], e: [.5, -.85, -.1], k: 78, wijs: true },
  vuist: { p: [.06, -.21, .24], f: [-.15, .30, .95], h: [-1, 0, 0], e: [.45, -.75, -.6], k: 86 },
  heup: { p: [.075, -.355, .055], f: [-.35, -.75, .55], h: [-1, .1, -.25], e: [1, .05, -.55], k: 30 },
  nek: { p: [-.035, .105, -.075], f: [-.62, .25, -.74], h: [-.55, -.35, -.75], e: [.75, .25, .6], k: 32 },
  hoofd: { p: [-.03, .235, -.02], f: [-.62, .62, -.45], h: [-.72, -.45, -.5], e: [.95, .20, .3], k: 26 },
  hals: { p: [-.075, .02, .115], f: [-.72, .66, -.1], h: [-.1, -.1, -1], e: [.7, -.7, 0], k: 24 }
};
/* een tandje groter dan in het echt: je ziet hem vaak van ver */ const GROOT = 1.35;
const BINNEN = new Set(['kroeg', 'plan', 'winkel']);
export class HeldLijf {
  constructor(S, fig) { this.S = S; this.fig = fig; this.nu = Object.fromEntries(DEEL.map(d => [d, 0])); this.vv = { ...this.nu }; this.uit = { ...this.nu }; this.w = 0; this.rg = {}; this.bw = null; this.t = 0; this.h = { Left: this.leeg(), Right: this.leeg() }; }
  leeg() { return { naam: null, w: 0, p: v3(), f: v3(), h: v3(), e: v3(), k: 0, wijs: 0 }; }
  zet(o) { if (o === null) { this.rg = {}; this.bw = null; return; } if (typeof o === 'string') o = { stand: o }; const { beweeg, laat, ...r } = o; Object.assign(this.rg, r); if (beweeg) this.bw = { b: BEWEEG[beweeg], t: 0 }; this.rg.tot = laat ? this.t + laat : null; }
  // zijn lijf doet mee in heel deel twee (de eigenaar, 31 december 2026: "Doe deel 2"), niet in het riool en niet in het gevecht met de spin: daar liggen zijn houdingen vast
  get lijfAan() { const { S } = this; return !!S.hier && S.hier !== S.spin && !S.riool?.aan; }
  // Zijn schede hangt er in het hele spel (de eigenaar, 31 december 2026: "Ja, overal"). Binnen (winkel, bar, klas, en waar een plek zwaardIn zegt) en in elk gesprek van deel twee hangt zijn zwaard erin
  // in een film: meteen, want het beeld springt toch. Lopend op straat: zijn hand gaat er rustig heen, en slaat hij, dan heeft hij het vanzelf weer vast (stapWapen in wapens.js, praatWeg). In het riool en bij de spin regelen de films het zelf
  bergop() {
    if (this.houd) { if (this.houd()) { this.zwaardWeg(); return; } this.zwaardUit(); }
    const { S } = this, h = this.fig.held, hier = S.hier, bin = BINNEN.has(hier?.id) || !!hier?.zwaardIn, nu = (hier?.id || '') + (bin ? '+' : ''), film = !!S.riool?.film, praat = !!S.praten?.bezig && !S.praten.zwaard && this.lijfAan, was = this.was_; this.was_ = nu;
    if (!film && !bin) { /* een gesprek terwijl je zelf rondloopt */
      if (!praat) { this.zelf = false; if (this.zacht) { this.zacht = h.praatWeg = false; if (this.hadZwaard && h.wapen === 'vuisten' && !h.bomWapen) h.wapenWil = 'zwaard'; else if (h.wapenWil === 'vuisten') h.wapenWil = null; this.hadZwaard = false; } else this.zwaardTerug(was === nu); return; }
      if (this.zacht) { if (!h.praatWeg) { this.zacht = this.hadZwaard = false; this.zelf = true; } return; } if (this.zelf || this.hadZwaard || h.wapen !== 'zwaard' || h.wapenWil || h.bomWapen || h.vlucht || !h.opGrond || S.robots?.onrust?.(h)) return; this.zacht = this.hadZwaard = h.praatWeg = true; h.wapenWil = 'vuisten'; return; }
    if (this.zacht) { this.zacht = h.praatWeg = false; if (h.wapen === 'zwaard') { h.wapenWil = null; this.hadZwaard = false; } } if (bin ? film || was !== nu : praat) this.zwaardWeg(); else if (!bin && !(this.hadZwaard && was === nu)) this.zwaardTerug();
  }
  // een scène houdt het zelf in de schede (het riool): tot zolang() niet meer waar is, of tot zwaardUit(). Daarna pakt hij het rustig weer; met nu = true zit het er meteen
  zwaardIn(zolang) { this.houd = zolang; this.zwaardWeg(); }
  zwaardUit(nu) { const h = this.fig.held; this.houd = null; if (nu) return this.zwaardTerug(); if (this.hadZwaard && h.wapen === 'vuisten' && !h.bomWapen) h.wapenWil = 'zwaard'; this.hadZwaard = false; }
  zwaardWeg() { const h = this.fig.held; if (h.wapen === 'zwaard' && !h.bomWapen) { h.wapen = 'vuisten'; h.wapenWil = null; this.hadZwaard = true; this.fig.zs = null; this.fig.riemW = 1; } }
  zwaardTerug(rustig) { const h = this.fig.held; if (this.hadZwaard && h.wapen === 'vuisten') { if (rustig && !h.bomWapen) h.wapenWil = 'zwaard'; else { h.wapen = 'zwaard'; h.wapenWil = null; this.fig.zs = null; this.fig.riemW = 0; } } this.hadZwaard = false; }
  // elk beeld een keer, voor zijn voeten neergezet worden. stil = hij staat, half = hij loopt rustig
  stap(dt, stil, half) {
    this.bergop();
    const { nu, vv, uit, rg } = this; this.t += dt; if (rg.tot && this.t > rg.tot) { this.rg = {}; } const aan = this.lijfAan; this.vast = !!this.fig.held.vlucht; const wil = !aan ? 0 : this.vast ? this.fig.held.vlucht.toneel ? 1 : 0 : stil ? 1 : half ? .45 : 0; this.w += (wil - this.w) * (1 - Math.exp(-(wil > this.w ? 5 : 8) * dt)); if (this.w < .004) { this.w = 0; if (!aan) return; }
    const [sip = 0, boos = 0, blij = 0, bang = 0] = this.fig.gevoel?.v || [], doel = {}; for (const d of DEEL) doel[d] = 0; const bij = (S_, k) => { if (S_ && k) for (const d in S_) if (d in doel) doel[d] += S_[d] * k; }, R = rg.stand ? STAND[rg.stand] : null, zelf = R ? .25 : 1;
    /* vanzelf: klein, want zijn gezicht vertelt het al */ bij(STAND.verdriet, .60 * klem(sip, 0, 1.2) * zelf); bij(STAND.ingehouden, .75 * klem(boos / .8, 0, 1) * (1 - glad(.95, 1.35, boos)) * zelf); bij(STAND.woede, .85 * glad(.95, 1.35, boos) * zelf); bij(STAND.blij, .65 * klem(blij, 0, 1.2) * zelf); bij(STAND.angst, .70 * klem(bang, 0, 1.1) * zelf); bij(R, (rg.k ?? 1) * GROOT);
    if (rg.kop) { doel.kop += rg.kop[0] || 0; doel.kopR += rg.kop[1] || 0; doel.kopY += rg.kop[2] || 0; } if (rg.vuist != null) doel.vuist = rg.vuist; const n = Math.max(1, Math.ceil(dt / .02)), dd = dt / n;
    for (const d of DEEL) { const o = VLUG[d] * (rg.snel || 1); for (let i = 0; i < n; i++) { vv[d] += (o * o * (doel[d] - nu[d]) - 1.7 * o * vv[d]) * dd; nu[d] += vv[d] * dd; } uit[d] = nu[d]; }
    if (this.bw) { const [T_, f] = this.bw.b; this.bw.t += dt; const u = this.bw.t / T_; if (u >= 1) this.bw = null; else { const x = f(u); for (const d in x) uit[d] += x[d]; } } for (const d of DEEL) uit[d] *= this.w;
  }
  // hoe diep en hoe vlug hij ademt
  get diep() { return Math.max(.1, 1 + this.uit.diep); } get vlug() { return Math.max(.35, 1 + this.uit.vlug); }
  // zijn gewicht: zijn heupen schuiven, zijn voeten blijven staan (dat doet figuur.js erna)
  gewicht(wortel, yaw) { const u = this.uit; if (!this.w || this.vast) return; const s = Math.sin(yaw), c = Math.cos(yaw), v = u.voor / 100, z = u.zij / 100; wortel.position.x += s * v + c * z; wortel.position.z += c * v - s * z; wortel.position.y -= Math.max(0, u.zak) / 100; }
  // rug, schouders, hoofd, handen: na alles wat zijn gewone houding doet
  romp(dt) {
    const F = this.fig, { L } = F, u = this.uit; if (!this.w || this.vast) return; /* hangt zijn zwaard aan zijn riem, dan blijft het daar, wat zijn hand ook doet (het bot van het zwaard zit aan zijn hand) */ const Z = F.held.wapen === 'zwaard' ? null : L.b.Weapon; let zp, zq; if (Z) { Z.updateWorldMatrix(true, false); zp = v3().setFromMatrixPosition(Z.matrixWorld); zq = Z.getWorldQuaternion(new T.Quaternion()); } const x = (n, a, b, c) => { F.extra(n, a, b, c); L.klem(n); };
    x('Spine', u.romp * .35, u.rol * .3, u.draai * .2); x('Spine2', u.romp * .30 + u.borst * .15, u.rol * .3, u.draai * .25); x('Spine3', u.romp * .20 + u.borst * .40, u.rol * .25, u.draai * .3); x('Chest', u.romp * .15 + u.borst * .45, u.rol * .15, u.draai * .25);
    /* zijn hoofd gaat niet vanzelf mee omlaag als zijn borst inzakt: hij blijft kijken waar hij keek, min wat kop zegt */ const m = -(u.romp + u.borst) * .85 + u.kop; for (const [n, k] of [['Neck', .34], ['Neck2', .30], ['Head', .36]]) x(n, m * k, (u.kopR - u.rol * .8) * k, (u.kopY - u.draai * .8) * k);
    for (const [k, s] of [['Left', 1], ['Right', -1]]) { x(k + 'Shoulder', u.schV * .35, s * u.schV * .7, s * u.sch); x(k + 'Scapula', 0, s * u.schV * .5, 0); /* zijn armen hangen gewoon omlaag, hoe zijn romp ook staat */ const n = k + 'UpperArm'; L.zetD(n, L.D(n, _q).premultiply(_r.setFromAxisAngle(XA, -(u.romp + u.borst * .9) * .9 * G))); if (u.rol || u.sch) L.zetD(n, L.D(n, _q).premultiply(_r.setFromAxisAngle(ZA, (-u.rol + s * Math.min(0, u.sch) * .5) * G))); L.klem(n); }
    L.b.Spine.updateWorldMatrix(true, true); for (const [k, s] of [['Left', 1], ['Right', -1]]) this.arm(k, s, dt);
    if (Z) { const o = Z.parent; o.updateWorldMatrix(true, false); Z.position.copy(o.worldToLocal(zp)); Z.quaternion.copy(o.getWorldQuaternion(_q).invert().multiply(zq)); Z.updateWorldMatrix(false, true); }
  }
  arm(k, s, dt) {
    const F = this.fig, { L } = F, h = this.h[k], zwaard = k === 'Right' && F.held.wapen === 'zwaard', naam = zwaard ? null : this.rg[k[0]] || null, a = ARM[naam], o = 7.5 * (this.rg.snel || 1), z = 1 - Math.exp(-o * dt); if (a) { const vers = h.w < .02; for (const q of ['p', 'f', 'h', 'e']) { const d = this._d ??= v3(); d.set(...a[q]); if (vers) h[q].copy(d); else h[q].lerp(d, z); } h.k = vers ? a.k : h.k + (a.k - h.k) * z; h.wijs = a.wijs ? 1 : 0; } h.u = klem((h.u || 0) + (a ? dt : -dt) * (this.rg.snel || 1) / .48, 0, 1); h.w = glad(0, 1, h.u) * this.w;
    const vuist = zwaard ? 0 : this.uit.vuist * (1 - h.w); if (vuist > .02) this.vingers(k, s, 82, vuist, 0); if (h.w < .004) return;
    /* hij gaat er in een boog heen: halverwege iets verder van zijn lijf */ const boog = 4 * h.u * (1 - h.u) * .05, C = L.b.Chest, Qb = C.getWorldQuaternion(new T.Quaternion()).multiply(L.inv.Chest), in_ = p => v3(s * p.x, p.y, p.z).applyQuaternion(Qb), S0 = L.plek('Chest', v3()).add(v3(s * .113, .122, 0).applyQuaternion(Qb)), doel = S0.add(in_(h.p)).add(v3(0, 0, boog).applyQuaternion(Qb)), f = in_(h.f).normalize(), p = in_(h.h).normalize(), pool = in_(h.e).normalize();
    const van = L.plek(k + 'Palm', v3()); doel.lerpVectors(van, doel, h.w); for (let i = 0; i < 4; i++) { F.zetHand(k, f, p, h.w); if (F.reik(k, 'Palm', doel, 1, pool) < .003) break; } this.vingers(k, s, h.k, h.w, h.wijs);
  }
  vingers(k, s, c, w, wijs) { const { L } = this.fig; for (let i = 0; i < 5; i++) for (let j = 1; j < 4; j++) { const n = i ? `${k}F${i}_${j}` : `${k}Thumb${j}`; if (!L.t[n]) continue; const b = L.b[n], oud = b.quaternion.clone(), c_ = i === 1 && wijs ? 6 : c; L.zetD(n, L.maak(n, i ? [c_ * (j === 1 ? .8 : 1.05), j === 1 ? s * (i - 2.5) * -3 * (1 - c_ / 90) : 0, 0] : j === 1 ? [8 + c * .1, s * -c * .35, s * 12] : [10 + c * .3, 0, 0])); L.klem(n); if (w < .999) b.quaternion.copy(oud.slerp(b.quaternion, w)); } L.b[k + 'Hand'].updateWorldMatrix(false, true); }
  // een houding die vastligt (vluchthouding.js) met  toneel: true: zijn rug en hoofd buigen mee
  vlucht(W, O) { const u = this.uit; if (!W.toneel || !this.w || !O?.rug) return O; const a = O.rug, k = O.kop; return { ...O, rug: [a[0] + u.borst + u.romp * .6, a[1] + u.rol, a[2] + u.draai], kop: [k[0] + u.kopY, k[1] - u.kop, k[2] + u.kopR] }; }
}
