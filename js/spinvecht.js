// Het gevecht met de robotspin: alleen de regels en de getallen. Hoe hij beweegt staat in spinloop.js, wat je ervan ziet en de filmpjes in spinspel.js, de touwen in spintouw.js (het schot) en spinband.js (tussen twee poten).
// Zo gaat het: eerst laat hij zien wat hij kan (toon): steken, web, vallen en de kleintjes roepen, met lucht ertussen. Daarna doet hij elke ronde eerst een paar gewone aanvallen, en dan een diepe steek: mist die, dan zit hij met die poot even vast in de grond.
// Dan schiet je je grapple om die poot. Het touw knapt meteen van je arm, en de haak slaat om de poot ernaast: er zit een touw tussen die twee (`paren`). Met elk touw loopt hij moeilijker en struikelt hij vaker en heviger. Gewoon: vier touwen, twee aan twee. Enraged: nog vier, tussen de paren.
// Alleen als hij omgevallen is kun je hem slaan, en alleen dan gaat zijn leven omlaag, tot de grens van deze ronde: elk touw haalt er een stuk af.
// Het laatste stukje leven (slot): er is nog een touw nodig. Dan loopt hij naar het midden van de kuil en blijft daar aanvallen. Zit het laatste touw erom, dan valt hij op die plek en komt hij niet meer overeind: dan spring je zelf op zijn rug.
// Alle plekken tellen vanaf het midden van de kuil. zeg(soort, gegevens) vertelt wat er gebeurt.
import { v3, klem, glad, TAU } from './rioolbak.js';
import { LOOP } from './spinloop.js';
import { KLIMHOEK, KLIMPAD } from './grot.js';
const G = Math.PI / 180, kort = a => a - TAU * Math.round(a / TAU), kies = L => L[Math.floor(Math.random() * L.length)], tus = (a, b) => a + (b - a) * Math.random();

export const VECHT = {
  start: { x: 0, z: 33.2 }, ligt: v3(0, 0, -1), /* hier valt hij de laatste keer */ midden: 2.4, /* het laatste stuk van het gevecht blijft hij zo dicht bij het midden */ ruim: 29.5, /* verder van het midden komt zijn lijf niet */ rand: 36.2, /* en zijn steek en zijn web niet */ vlug: [9, 20, .6], /* ben je ver weg, dan rent hij tot zoveel harder */
  /* waar hij nog mag komen bij zoveel touwen: 3 = ook over het plafond, 2 = nog over de muur, 1 = alleen nog de voet van de muur, 0 = alleen de grond */
  normaal: { naam: 'Robo Spider', poten: 4, waar: [3, 3, 2, 1, 0], snel: [9.5, 10.2, 11.0, 11.8], rust: [1.25, 1.05, .90, .75], vast: [2.8, 2.4, 2.2, 2.1], ballen: 3, plak: 3, klein: [5, 6, 8, 9], steek: 18, val: 22, plet: 12, voor: [0, 0, .04, .07],
    /* klappen = zoveel klappen kan hij in het hele gevecht hebben. Per vierde van de touwen: lig = hoe lang hij ligt, valt = hoe lang het duurt tot hij weer omvalt, hapert = tot hij weer even blijft haken, krap = hoe dicht zijn poten met een touw bij elkaar staan */ klappen: 20, lig: [3.5, 3.8, 4.1, 4.5], valt: [10, 9, 7.5, 5.5], hapert: [5.4, 4.4, 3.4, 2.8], krap: [.95, .90, .85, .80],
    /* toon = wat hij laat zien, toonrust = de tijd ertussen, uit = hoeveel langer hij een poot omhoog houdt (dat is je waarschuwing), laad = hetzelfde bij een diepe steek: dan verzamelt hij eerst kracht */ toon: ['steek', 'web', 'val', 'roep'], toonrust: 1.4, uit: [.24, .16, .10, .05], laad: [1.40, 1.30, 1.22, 1.15], /* per touw: eerst dit, en de laatste is de diepe steek */ rij: [['web', 'steek', 'diep'], ['steek', 'val', 'roep', 'diep'], ['web', 'muur', 'steek', 'diep'], ['steek', 'roep', 'web', 'diep']], /* ontsnapt hij, dan duurt het minder lang tot de volgende */ weer: ['web', 'steek', 'diep'], /* het laatste stuk, in het midden */ slot: ['web', 'steek', 'diep'] },
  woest: { naam: 'Enraged Robo Spider', poten: 8, waar: [3, 3, 3, 3, 2, 2, 1, 0, 0], snel: [12.2, 12.8, 13.4, 13.8], rust: [.50, .44, .38, .32], vast: [1.75, 1.65, 1.6, 1.6], ballen: 5, plak: 4, klein: [8, 10, 12, 14], steek: 24, val: 28, plet: 16, voor: [.05, .08, .10, .12],
    klappen: 26, lig: [2.6, 2.8, 3.0, 3.4], valt: [8, 7, 6, 4.8], hapert: [4.6, 3.8, 3.0, 2.4], krap: [.95, .90, .84, .78],
    toon: ['steek', 'web', 'val', 'roep'], toonrust: .8, uit: [.06, .03, 0, 0], laad: [.95, .90, .85, .80], rij: [['steek', 'diep'], ['web', 'val', 'diep'], ['steek', 'roep', 'diep'], ['web', 'muur', 'diep'], ['steek', 'muur', 'diep'], ['roep', 'web', 'diep'], ['steek', 'web', 'diep'], ['roep', 'steek', 'diep']], weer: ['steek', 'diep'], slot: ['steek', 'web', 'steek', 'diep'] },
  raak: 1.0, /* zo dicht bij zijn klauw raakt een steek je */ hoog: 1.5, /* sta je hoger, dan ga je eroverheen */ les: 1.4, /* de allereerste poot zit zoveel langer vast: dan kan Kling het uitleggen */ valver: 3.1, valT: [.8, 1.6], herstel: 15, /* leven erbij als er een touw om zit */ smash: 2, /* een klap uit de lucht telt voor twee */
  web: { raak: .80, plek: 1.35, schade: 4, plakkerig: 1.25, traag: .5, blijft: [9, 14] }, /* een gewone steek gaat maar een stukje de grond in, een diepe tot aan zijn enkel. los = zo lang hangt hij dan toch even vast (eerste keer: hint) */ diep: { gewoon: .17, echt: .58, los: .46, hint: 1.05, /* een diepe raakt je iets verder weg en harder: je zag hem dan ook lang aankomen */ raak: 1.3, hard: 1.35 },
  /* na deze aanval duurt de rust maar zoveel keer zo lang: hij was al even bezig met neerkomen of teruglopen */ na: { val: .35, muur: .35, roep: .8, web: .85 }, plafond: [.12, 5.0, 2.2], /* boven je hoofd laat hij zich vallen zodra hij zo dichtbij is, en uiterlijk na zoveel tellen */
  klein_: { leeft: 16, /* een beet kost 1 leven, samen niet vaker dan eens per halve tel, en nooit je laatste */ bijt: 1, om_: .5, elk: [1.3, 2.4], op: .62, max: 9, traag: .085, minst: .36, dreun: 4.2, leven: 2, rug: 2.4 }, rug: 7
};
/* de poten waarmee hij kan steken, en hoe ver hij zich daarvoor van je wegdraait: een achterpoot steekt niet recht vooruit */
const HOEK = [0, .60, 1.20, 1.85];
// de weg naar boven, het dichtst bij deze plek. n = hoeveel punten (alles: tot boven het plafond)
export const klimpad = (P, n = 99, naar = null) => { const af = a => Math.abs(kort(a - Math.atan2(P.x, P.z))) * Math.max(6, Math.hypot(P.x, P.z)) + (naar ? .4 * Math.abs(kort(a - Math.atan2(naar.x, naar.z))) * 12 : 0), a = [...KLIMHOEK].sort((p, q) => af(p) - af(q))[0]; return KLIMPAD.slice(0, n).map(([r, y]) => v3(Math.sin(a) * r, y, Math.cos(a) * r)); };

export class SpinVecht {
  // o = de SpinLoop, kl = de Kleintjes, held = de held, af = waar het midden van de kuil in de wereld ligt
  // nesten = waar de eieren liggen, hinder = wat er in de weg staat [x, z, straal]
  constructor({ held, kl, af, hoog, zeg, nesten, hinder }) { Object.assign(this, { held, kl, af, hoog, zeg, nesten, hinder }); this.p = v3(); this.hv = v3(); this.plekken = []; this.fase = 'uit'; this.hp = 1; this.n = 0; this.wacht = false; }
  begin(o, soort) {
    this.o = o; this.soort = soort; this.W = VECHT[soort]; this.fase = 'vecht'; this.n = 0; this.hp = 1; this.tijd = 0; this.vastgezet = []; this.paren = []; this.bind = null; this.getoond = false; this.gevallen = 0; this.slotZei = false; this.eerst(); this.rust = 1.1; o.woest = soort === 'woest' ? 1 : 0;
  }
  // alles van een aanval vergeten: na doodgaan of bij een nieuw begin
  eerst() { this.nu = this.vast = null; this.rij = []; this.opn = false; this.bijtT = 0; this.rust = 1.8; this.kleinT = 0; this.kl.leeg(); this.plekken.length = 0; this.vrij(); this.held.traagK = 1; this.zoekT = 0; this.steekN = 0; this.valT = 4; this.hapT = 3; this.ligtT = 0; const a = this.o?.actie; if (a?.naam === 'omval') a.op = true; }
  get ronde() { return Math.min(3, Math.floor(this.n * 4 / this.W.poten)); }
  // hoe erg hij in de knoop zit: 0 tot 3
  get knoei() { return Math.max(0, Math.min(3, Math.ceil(this.n * 4 / this.W.poten) - 1)); }
  get waar() { return this.W.waar[Math.min(this.n, this.W.waar.length - 1)]; }
  get deel() { return this.hp; }
  // verder dan dit gaat zijn leven niet omlaag: eerst nog een touw
  get grens() { return Math.max(0, 1 - this.n / this.W.poten); }
  // hij laat nog zien wat hij kan: zijn poot blijft nog niet vastzitten
  get toont() { return !this.getoond && this.n === 0; }
  // op de vloer?
  get beneden() { return this.o.P.y < .9 && !this.o.val; }
  // er valt nog leven af te halen, dus hij kan echt omvallen
  get kanVallen() { return this.n > 0 && this.hp > this.grens + 1e-4; }
  // het laatste stukje: nog een touw, en meer leven gaat er met slaan niet af. Dan blijft hij in het midden
  get slot() { return this.fase === 'vecht' && this.n === this.W.poten - 1 && this.n > 0 && !this.kanVallen; }
  get inMidden() { return Math.hypot(this.o.P.x, this.o.P.z) < VECHT.midden + .8; }
  // hij ligt open: alleen nu raakt je zwaard hem echt. over = hoeveel tijd er nog is, 1 tot 0
  get open() { const a = this.o?.actie; return this.fase === 'vecht' && a?.naam === 'omval' && !!a.dreun && !a.op && (a.D === undefined || a.t < a.D + .30) && this.hp > this.grens + 1e-4; }
  get openT() { const a = this.o?.actie; return this.open ? klem(1 - (a.t - a.C) / (a.T + .30), 0, 1) : 0; }
  // hij ligt of hij is bezig met vallen of opstaan
  get valt() { const n = this.o?.actie?.naam; return n === 'omval' || n === 'eindval'; }

  stap(dt) {
    const { o, held: h } = this; if (!o) return; const q = h.pos(), w = h.snel(); this.p.set(q.x, q.y, q.z).sub(this.af); this.hv.set(w.x, w.y, w.z); this.voet = this.p.y - this.hoog(this.p.x, this.p.z) - .9; if (this.fase === 'uit') return; this.kleinStap(dt); this.webStap(dt); if (!o.actie || o.actie.naam === 'bijkom') o.oog = (this.oogp ??= v3()).copy(this.p).setY(this.p.y + .6);
    { const k = this.n ? this.W.krap[this.knoei] : 1; o.krap += (k - o.krap) * (1 - Math.exp(-2.5 * dt)); }
    if (this.fase === 'af') { this.afStap(dt); return; } if (this.fase !== 'vecht') return; if (!h.flauw) this.tijd += dt;
    if (this.bind) { this.bindStap(); return; } if (this.knoeiStap(dt)) return; if (this.slot && !this.slotZei && !o.actie && !this.nu) { this.slotZei = true; this.rij = []; this.zoekT = 0; this.zeg('slot', {}); }
    if (this.nu) { this.nu.t += dt; if (DOET[this.nu.naam](this, this.nu, dt)) { const was = this.nu.naam; this.nu = null; this.rust = (this.toont ? this.W.toonrust : this.W.rust[this.ronde]) * tus(.85, 1.2) * (this.toont ? 1 : VECHT.na[was] ?? 1); if (!this.rij.length && this.toont) { this.getoond = true; this.opn = false; this.zeg('getoond', {}); } } return; }
    this.wandel(dt); if (h.flauw || !this.beneden || this.opHem) return; /* sta je op zijn rug, dan schudt hij je er eerst af */ this.rust -= dt; if (this.rust <= 0 && !o.actie && !(this.slot && !this.inMidden) && !(this.kanVallen && this.valT < 1.0 && this.ver < 14)) { /* valt hij zo om, dan begint hij nergens meer aan. Maar dat doet hij alleen als je in de buurt bent: ben je dat niet, dan valt hij gewoon aan */ const naam = this.volgende(); this.nu = { naam: naam === 'diep' ? 'steek' : naam, diep: naam === 'diep', t: 0, n: 0 }; }
  }
  // wat hij hierna doet: eerst alles laten zien, dan de rij van deze ronde. Wat niet meer kan door de knoop wordt iets anders
  volgende() {
    const { W } = this; if (!this.rij.length) { this.rij = [...(this.toont ? W.toon : this.slot ? W.slot : this.opn ? W.weer : W.rij[Math.min(this.n, W.rij.length - 1)])]; this.opn = true; } let a = this.rij.shift(); /* het laatste touw komt pas als zijn leven bijna op is */ if (a === 'diep' && this.n === W.poten - 1 && !this.slot) a = 'steek'; if (this.slot && (a === 'val' || a === 'muur')) a = 'web'; if (a === 'val' && this.waar < 3) a = 'muur'; if (a === 'muur' && this.waar < 1) a = 'web'; if (a === 'roep' && this.kl.r.filter(r => r.dood === undefined).length > 5) a = 'steek'; if ((a === 'steek' || a === 'diep') && !this.poot(a === 'diep')) a = 'web';
    /* mag hij alleen nog tot de voet van de muur, dan loopt hij daar niet de hele kuil voor door */ if (a === 'muur' && this.waar < 2 && Math.hypot(this.o.P.x, this.o.P.z) < 21) a = 'web';
    /* ben je ver weg, dan komt hij al schietend dichterbij. De steek komt daarna */ if ((a === 'steek' || a === 'diep') && !this.toont && !this.schoot && this.ver > 15) { this.rij.unshift(a); a = 'web'; } this.schoot = a === 'web'; return a;
  }
  // hoe ver je van hem af bent
  get ver() { return Math.hypot(this.p.x - this.o.P.x, this.p.z - this.o.P.z); }
  // met welke poot hij steekt: een die nog los is, de voorste eerst, om en om links en rechts. diep = er mag nog geen touw om zitten
  poot(diep = false) { const mag = f => !f.vast && !f.q.af, voor = (a, b) => a.q.i - b.q.i; let L = this.o.f.filter(f => mag(f) && !f.touw && !f.mee).sort(voor); /* Enraged: zitten ze allemaal twee aan twee, dan zijn de poten aan de beurt waar jij nog niet op geschoten hebt */ if (!L.length) L = this.o.f.filter(f => mag(f) && !f.touw).sort(voor); if (!L.length && !diep) L = this.o.f.filter(f => !f.vast && !f.q.af && f.q.i < 2); if (!L.length) return null; const i = L[0].q.i, R = L.filter(f => f.q.i === i || f.q.i === i + 1 && this.W.poten > 4 && this.steekN % 3 === 2); return R[this.steekN++ % R.length]; }

  // ---- in de knoop ----
  // struikelen en omvallen. Geeft true terug zolang hij daarmee bezig is
  knoeiStap(dt) {
    const { o, W } = this, a = o.actie, bezig = a && (a.naam === 'omval' || a.naam === 'hapert' || a.naam === 'losruk'); if (bezig) { this.wasBezig = a.naam; if (a.naam === 'omval') { if (a.dreun) this.ligtT += dt; /* hij ligt, en je doet niets */ if (this.open && this.ligtT > 1.7 && !this.geslagen && !this.haast) { this.haast = true; this.zeg('haast', {}); } if (a.D !== undefined && !this.staatOp) { this.staatOp = true; this.vast = null; this.zeg('op', { leeg: !!a.op }); } } return true; }
    if (this.wasBezig) { const was = this.wasBezig; this.wasBezig = null; const r = this.knoei; if (was === 'omval') { this.zeg('staat', {}); this.valT = W.valt[r] * tus(.85, 1.15); this.hapT = W.hapert[r] * tus(.7, 1.1); this.rust = Math.max(this.rust, .6); this.nu = null; } else if (was === 'hapert') { this.hapT = W.hapert[r] * tus(.85, 1.2); } o.pad = []; this.zoekT = 0; }
    if (!this.n || this.nu || !this.beneden || a || this.held.flauw) return false; this.valT -= dt; this.hapT -= dt;
    if (this.kanVallen && this.valT <= 0) { const ruim = this.ruimte(), dichtbij = Math.hypot(this.p.x - o.P.x, this.p.z - o.P.z) < 14; if ((ruim && dichtbij) || this.valT < -3.5) { this.omval(ruim ? { s: ruim } : { soort: 'door' }); return true; } }
    else if (this.hapT <= 0 && o.v.length() > 3 && !(this.kanVallen && this.valT < 1.6)) { const f = kies(this.vastgezet); o.doe('hapert', { f, k: .75 + .20 * this.knoei }); this.zeg('hapert', { f }); return true; }
    return false;
  }
  // aan welke kant is er plaats om opzij te vallen (1 = links, -1 = rechts, 0 = nergens)
  ruimte() { const { o } = this, vrij = s => { const X = o.P.x + o.X.x * s * 4.2 + o.v.x * .4, Z = o.P.z + o.X.z * s * 4.2 + o.v.z * .4; let m = 38 - Math.hypot(X, Z) - 4; for (const [x, z, r] of this.hinder) for (const u of [0, .5, 1]) m = Math.min(m, Math.hypot(o.P.x + (X - o.P.x) * u - x, o.P.z + (Z - o.P.z) * u - z) - r - 3.2); return m; }, l = vrij(1), r = vrij(-1); if (Math.max(l, r) < 0) return 0; /* het liefst de kant van een poot die vastzit in de knoop */ const wil = Math.sign(this.vastgezet.reduce((n, f) => n + f.q.s, 0) + (Math.random() - .5)) || 1; return (wil > 0 ? l : r) >= 0 ? wil : -wil; }
  // hij gaat om. lucht = hij komt net neer van de muur of het plafond
  omval(wat = {}) { const { o, W } = this, k = this.knoei, soort = wat.soort || (Math.random() < .30 ? 'door' : 'zij'), s = wat.s || (Math.random() < .5 ? 1 : -1), L = this.vastgezet.filter(f => f.q.s === s), f = kies(L.length ? L : this.vastgezet); o.pad = []; o.kijk = null; o.doe('omval', this.valWat({ soort, s, f })); this.nu = null; }
  valWat(o) { const { W } = this, k = this.knoei; this.gevallen++; this.ligtT = 0; this.geslagen = 0; this.haast = false; this.staatOp = false; return { naam: 'omval', T: W.lig[k], k: 1 + .16 * k, zwaar: k > 0, wankel: LOOP.omval.wankel + .10 * k, f: kies(this.vastgezet), ...o }; }
  // je slaat hem. k = hoe hard (1 = een gewone slag). Geeft terug: 'raak' (zijn leven gaat omlaag) of 'af' (het ketst af)
  slaat(k = 1) {
    if (!this.open) return 'af'; const { o, W } = this, a = o.actie, eerst = !this.ooit; this.ooit = true; this.geslagen++; this.hp = Math.max(this.grens, this.hp - k / W.klappen); if (this.hp < 1e-4) this.hp = 0; const leeg = this.hp <= this.grens + 1e-4; o.prik = 1; o.schrik({ hoog: 1.4 * k, rol: (a.s || 1) * 1.6 * k, gier: tus(-1, 1), achter: 3, kaak: 7, kopx: -3 }); if (leeg) a.op = true; this.zeg('geraakt', { eerst, leeg, op: leeg && this.n >= W.poten, k }); return 'raak';
  }
  // het laatste touw zit: de touwen rukken aan al zijn poten, hij wankelt nog een paar passen en gaat dan voor het laatst neer. Hij komt altijd op dezelfde plek terecht, midden in de kuil met zijn kop naar +z: de laatste film gaat daar verder, en dan hoeft er niets te verspringen
  laatste() { const { o } = this; this.fase = 'af'; this.afT = 0; this.rustig = false; this.wank = 0; this.nu = this.vast = null; this.vrij(); o.actie = null; o.loop([VECHT.ligt], 7.5, v3(VECHT.ligt.x, 0, VECHT.ligt.z + 40), 0); this.zeg('af', {}); }
  afStap(dt) {
    const { o } = this; this.afT += dt; if (this.wank !== null) { /* ruk na ruk */ if (this.afT > this.wank) { this.wank = this.afT + tus(.24, .36); const z = Math.random() < .5 ? 1 : -1; o.schrik({ hoog: -2.4, rol: z * 1.8, hel: tus(-.4, 1.1), gier: z * .6, achter: 4, kaak: 6 }); o.zag?.('ruk', {}); } if ((Math.hypot(o.P.x - VECHT.ligt.x, o.P.z - VECHT.ligt.z) < .4 && Math.abs(Math.atan2(o.H.x, o.H.z)) < .16) || this.afT > 2.6) { this.wank = null; o.pad = []; o.kijk = null; o.doe('eindval', { naar: VECHT.ligt }); } return; }
    if (this.rustig || o.actie?.naam === 'eindval') return; this.rustig = true; for (const f of o.f) if (!f.q.af) { f.stuur = null; f.los = false; f.vast = true; } o.v.set(0, 0, 0); o.draai = 0; o.doe('geketend', { laag: LOOP.eindval.laag }); this.zeg('rustig', {}); }

  // waar hij heen loopt: het liefst schuin om je heen, en binnen de kuil
  zoek(ver, om = 0, voor = 0) { /* voor = zoveel tellen kijkt hij vooruit: waar je dan bent */
    const { o } = this, p = (this.zp ??= v3()).copy(this.p).addScaledVector(this.hv, voor), a0 = Math.atan2(o.P.x - p.x, o.P.z - p.z); let best = null, s0 = 1e9; for (let i = 0; i < 18; i++) { const a = a0 + om + (i - 8.5) / 9 * 2.6, r = ver * tus(.9, 1.12), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, q = v3(x, 0, z), l = Math.hypot(x, z), R = this.slot ? VECHT.midden : VECHT.ruim; if (l > R) q.multiplyScalar(R / l); const d = Math.hypot(q.x - p.x, q.z - p.z); let s = Math.abs(d - ver) * 1.6 + Math.abs(kort(a - a0 - om)) * .5; /* niet met zijn lijf of zijn achterlijf in een zuil, en er liever niet dwars doorheen */ const ex = q.x - p.x, ez = q.z - p.z, el = Math.hypot(ex, ez) || 1; for (const [hx, hz, hr] of this.hinder) { s += Math.max(0, hr + 2.0 - Math.hypot(q.x - hx, q.z - hz)) * 3; for (const u of [3.4, 6.0]) s += Math.max(0, hr + 2.0 - Math.hypot(q.x + ex / el * u - hx, q.z + ez / el * u - hz)) * 1.6; for (const u of [.25, .5, .75]) s += Math.max(0, hr + 1.3 - Math.hypot(q.x + (o.P.x - q.x) * u - hx, q.z + (o.P.z - q.z) * u - hz)) * 1.5; } if (s < s0) { s0 = s; best = q; } } return best;
  }
  // de weg naar het midden, om de zuilen heen: steeds een stukje
  naarMidden() { const { P } = this.o, l = Math.hypot(P.x, P.z), a0 = Math.atan2(-P.x, -P.z), r = Math.min(7, l); let best = null, s0 = 1e9; for (let i = -7; i < 8; i++) { const a = a0 + i * .17, x = Math.sin(a) * r, z = Math.cos(a) * r, q = v3(P.x + x, 0, P.z + z); let s = Math.hypot(q.x, q.z); for (const [hx, hz, hr] of this.hinder) for (const u of [.3, .6, .9, 1.2]) s += Math.max(0, hr + 2.6 - Math.hypot(P.x + x * u - hx, P.z + z * u - hz)) * 4; if (s < s0) { s0 = s; best = q; } } return best; }
  // hoe hard hij loopt: ben je ver weg, dan steekt hij snel over
  vaart(k = 1) { const { o, p } = this, [a, b, u] = VECHT.vlug; return Math.min(15, this.W.snel[this.ronde] * k * (1 + u * glad(a, b, Math.hypot(o.P.x - p.x, o.P.z - p.z)))); }
  wandel(dt) {
    const { o } = this; this.zoekT -= dt; if (!this.beneden) { if (!o.pad.length && !o.actie) { const L = klimpad(o.P); /* langs dezelfde weg weer naar beneden */ while (L.length && L.at(-1).y > o.P.y + .5) L.pop(); const v = L[0] || klimpad(o.P, 1)[0]; L.reverse(); o.loop([...L, v3(v.x * .72, 0, v.z * .72)], this.vaart(1.1)); } return; } if (this.zoekT > 0 && o.pad.length) return; this.zoekT = tus(.55, 1.0); const q = this.slot && !this.inMidden ? this.naarMidden() : this.zoek(this.held.flauw ? 11 : this.toont ? 7.6 : 6.6, (Math.random() < .5 ? -1 : 1) * tus(.35, .9)); o.loop([q], this.vaart(), this.kijkp ??= v3()); this.kijkNaar();
  }
  // naar de held kijken, of er `hoek` naast
  kijkNaar(hoek = 0) { const { o, p } = this, a = Math.atan2(p.x - o.P.x, p.z - o.P.z) - hoek; (this.kijkp ??= v3()).set(o.P.x + Math.sin(a) * 6, 0, o.P.z + Math.cos(a) * 6); o.kijk = this.kijkp; return Math.abs(kort(Math.atan2(o.H.x, o.H.z) - a)); }
  // waar een steek of een webbal heen gaat. voor = hoeveel tellen hij vooruit kijkt
  mik(voor = 0) { const x = this.p.x + this.hv.x * voor, z = this.p.z + this.hv.z * voor, l = Math.hypot(x, z), k = l > VECHT.rand ? VECHT.rand / l : 1; return (this.mikp ??= v3()).set(x * k, this.hoog(x * k, z * k), z * k); }

  // ---- de steek ----
  // zijn klauw slaat in de grond bij p
  steekt(e) {
    const { o, held: h, p } = this, a = o.actie, dx = p.x - e.p.x, dz = p.z - e.p.z, l = Math.hypot(dx, dz), b = this.nu; if (!a || !b || b.naam !== 'steek') return; let uit = 'mis'; if (l < (b.diep ? VECHT.diep.raak : VECHT.raak) && this.voet < VECHT.hoog && !h.flauw) { const d = v3(p.x - o.P.x, 0, p.z - o.P.z).normalize(), was = !!h.plak; if (was) this.vrij(); uit = h.krijg('poot', { o: null, pos: { x: e.p.x + this.af.x, y: e.p.y + 1.1 + this.af.y, z: e.p.z + this.af.z }, van: { x: -d.x, y: 0, z: -d.z }, richt: { x: d.x, y: 0, z: d.z }, schade: Math.round(this.W.steek * (b.diep ? VECHT.diep.hard : 1)), weg: b.diep ? [8, 4.2] : [6.2, 3.4] }); }
    if (uit === 'mij') { a.vast = .32; this.zeg('raak', { p: e.p }); return; }
    /* een gewone steek: hij rukt hem zo weer los. De eerste keer duurt dat even, dan merkt Kling het */ if (!b.diep) { const eerst = !this.gehint; this.gehint = true; a.vast = eerst ? VECHT.diep.hint : VECHT.diep.los; this.zeg('even', { f: a.f, eerst, blok: uit === 'blok' || uit === 'tijd' }); return; }
    /* gemist, of je hebt hem weggeslagen: nu zit hij vast */ const T_ = this.W.vast[this.ronde] + (this.n || this.soort === 'woest' ? 0 : VECHT.les); a.vast = T_; this.vast = { f: a.f, T: T_, p: v3() }; this.zeg('vast', { f: a.f, blok: uit === 'blok' || uit === 'tijd' });
  }
  // waar je op moet mikken: een stuk boven zijn enkel. u = hoeveel tijd er nog is, 1 tot 0
  mikpunt() { const w = this.vast; if (!w) return null; const q = w.f.q; w.p.subVectors(q.knie_, q.en).normalize().multiplyScalar(.9).add(q.en); return w; }
  get over() { const a = this.o?.actie; return this.vast && a?.naam === 'steek' ? klem(1 - ((a.tt ?? a.t) - LOOP.steek.raak) / this.vast.T, 0, 1) : 0; }
  // de haak gaat naar deze poot: hij kan niet meer weg
  vang() { if (!this.vast || this.bind || this.fase !== 'vecht' || this.held.flauw) return false; const f = this.vast.f; this.o.actie.houd = true; this.vast = null; this.bind = { f, st: 'schot' }; this.vrij(); this.zeg('vang', { f }); return true; }
  // het touw zit eromheen en de haak zit in de grond. H = waar de haak zit
  vastgebonden(H) { const b = this.bind; if (!b || b.st !== 'schot') return; b.st = 'rukt'; b.H = H.clone(); this.o.doe('gebonden', { f: b.f }); this.n++; this.nu = null; this.held.genees?.(VECHT.herstel, this.held.pos()); this.zeg('gebonden', { f: b.f, n: this.n }); }
  // hij rukt en rukt, en dan komt zijn klauw uit de grond. Het touw blijft om zijn poot. wacht = er loopt nog een filmpje: dan wacht hij daar even op
  bindStap() {
    const b = this.bind, { o, W } = this, a = o.actie; if (b.st === 'rukt') { if (a?.naam === 'gebonden' || this.wacht) return; /* het laatste touw: nu valt hij, hier */ if (this.n >= W.poten) { const f = b.f; this.bind = null; this.samen(f); f.vast = null; f.stuur = null; o.zwaai(f, .26, 1.1); f.lood = 0; this.wasBezig = null; this.zeg('ronde', { n: this.n }); this.laatste(); return; } b.st = 'los'; o.doe('losruk', { f: b.f, H: b.H }); return; } if (b.st !== 'los' || a?.naam === 'losruk') return;
    this.bind = null; this.samen(b.f); b.f.vast = null; this.getoond = true; this.opn = false; this.rij = []; this.rust = W.rust[this.ronde] * 1.1; /* en dan ligt hij er al snel */ this.valT = tus(1.5, 2.6); this.hapT = this.n === 1 ? .5 : 9; this.wasBezig = null; o.pad = []; this.zoekT = 0; this.zeg('ronde', { n: this.n });
  }

  // deze poot zit nu aan de poot ernaast vast
  samen(f) { const g = this.maat(f); if (g) { this.paren.push([f.k, g.k]); if (!f.mee && !g.mee && !g.touw) { f.maat = g; g.maat = f; } g.mee = true; } this.vastgezet.push(f); f.touw = { n: this.n }; return g; }
  // naar welke poot de haak doorzwiept: de poot ernaast. Zit die al vast, dan de dichtstbijzijnde die nog niet aan deze zit
  maat(f) { const om = g => this.paren.filter(p => p.includes(g.k)).length, t = f.q.thuis; let b = null, s0 = 1e9; for (const g of this.o.f) { if (g === f || g.q.af || this.paren.some(p => p.includes(f.k) && p.includes(g.k))) continue; const s = 100 * om(g) + Math.hypot(g.q.thuis.x - t.x, g.q.thuis.z - t.z) - (g.q.s === f.q.s && g.q.i === (f.q.i ^ 1) ? 50 : 0); if (s < s0) { s0 = s; b = g; } } return b; }

  // ---- het web ----
  // een bal in de lucht: p = waar hij is. Geeft terug of hij jou raakt
  balRaakt(q) { const { p, held: h } = this; return !h.plak && !h.flauw && !(h.vrijT > 1) && h.dashT <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < VECHT.web.raak && Math.abs(q.y - p.y) < 1.15; }
  // een bal komt neer bij q: er blijft een plakkerige plek liggen
  balNeer(q) { this.plekken.push({ p: q.clone(), t: 0, T: VECHT.web.blijft[this.soort === 'woest' ? 1 : 0] }); if (!this.held.plak && this.voet < 1.1 && Math.hypot(q.x - this.p.x, q.z - this.p.z) < VECHT.web.plek && !this.held.flauw) this.plak(q); }
  plak(q) { const h = this.held; if (h.plak || h.flauw || this.bind) return; h.los(); h.dashT = 0; h.plak = { n: this.W.plak, N: this.W.plak, t: 0 }; if (h.leven > VECHT.web.schade) h.kost(VECHT.web.schade, 'web', h.pos(), { x: 0, y: 0, z: 1 }); this.zeg('plak', { p: q }); }
  vrij() { if (this.held.plak) { this.held.plak = null; this.zeg?.('vrij', {}); } }
  webStap(dt) { for (const q of this.plekken) q.t += dt; this.plekken = this.plekken.filter(q => q.t < q.T); this.kleeft = this.voet < .5 && this.plekken.some(q => q.t < q.T - .6 && Math.hypot(q.p.x - this.p.x, q.p.z - this.p.z) < VECHT.web.plakkerig); const k = this.kl.r.reduce((n, r) => n + (r.op ? 1 : 0), 0), D = VECHT.klein_; this.op = k; this.held.traagK = Math.max(D.minst, 1 - D.traag * k) * (this.kleeft ? VECHT.web.traag : 1); }

  // ---- de kleintjes ----
  kleinStap(dt) {
    const D = VECHT.klein_, { p } = this, vol = this.kl.r.filter(r => r.op).length; let n = vol; if (this.kl.r.length) { this.kleinT -= dt; if (this.kleinT <= 0) for (const r of this.kl.r) if (r.dood === undefined) this.val(r, 2); }
    this.bijtT = Math.max(0, this.bijtT - dt); for (const r of this.kl.r) { if (r.t < 0 || r.dood !== undefined) continue; if (r.rug > 0) { r.rug -= dt; r.rust = Math.max(r.rust || 0, r.rug); if (r.rug <= 0) r.rug = 0; continue; } if (r.op) { r.opT += dt; r.bijtT = (r.bijtT ?? tus(.7, 1.6)) - dt; if (r.bijtT <= 0 && this.bijtT <= 0 && this.fase === 'vecht' && !this.bind && !this.held.flauw) { r.bijtT = tus(...D.elk); this.bijtT = D.om_; const h = this.held; if (h.leven > 1) { h.leven = Math.max(1, h.leven - D.bijt); this.zeg('bijt', { r }); } } continue; } r.ver = -1.6; if (r.lucht || this.held.flauw || this.fase !== 'vecht' || this.bind || n >= D.max) continue; if (Math.hypot(r.p.x - p.x, r.p.z - p.z) < D.op && this.voet < 1.2) { n++; r.op = { nr: [...Array(D.max).keys()].find(i => !this.kl.r.some(q => q.op?.nr === i)) }; r.opT = 0; r.van = r.p.clone(); this.zeg('opklim', { r, n }); } }
  }
  // eentje eraf. hard = hoe ver hij vliegt
  val(r, hard = 3) { const a = Math.random() * TAU; r.op = null; r.Q = null; r.bijtT = undefined; r.lucht = true; r.v.set(Math.sin(a) * hard, tus(3, 4.6), Math.cos(a) * hard); }
  // je springt, dasht of slaat op de grond: ze vliegen er allemaal af. dreun = ook alles vlakbij gaat stuk
  schud(dreun) { let n = 0, k = 0; const D = VECHT.klein_; for (const r of this.kl.r) { if (r.t < 0 || r.dood !== undefined) continue; const op = !!r.op, bij = dreun && Math.hypot(r.p.x - this.p.x, r.p.z - this.p.z) < D.dreun; if (!op && !bij) continue; this.val(r, tus(2.5, 5)); if (op) n++; if (dreun) { r.dood = 0; k++; } else r.rug = D.rug; } if (k) this.held.genees?.(k * D.leven, this.held.pos()); if (n || k) this.zeg('schud', { n, k, dreun }); }
  roept() { this.kleinT = VECHT.klein_.leeft; /* de drie nesten het dichtst bij jou gaan open */ const E = [...this.nesten].sort((a, b) => Math.hypot(a[0] - this.p.x, a[1] - this.p.z) - Math.hypot(b[0] - this.p.x, b[1] - this.p.z)), n = this.W.klein[this.ronde]; for (let i = 0; i < n; i++) { const e = E[i % 3]; this.kl.uit(v3(e[0], this.hoog(...e) + .9, e[1]), this.p, i * .09); } }

  // wat de knoppen nog doen. Vastgeplakt: alleen lossnijden (R2) en blokken. Met kleintjes op je lijf of in een plakplek ga je langzamer
  invoer(i) {
    const h = this.held; if (this.fase === 'uit') return i; const f = h.plak; if (f && !h.flauw) { if (i.slaan1 && (f.snij || 0) <= 0) { f.n--; f.snij = .16; this.zeg('snij', { n: f.n }); if (f.n <= 0) this.vrij(); } f.snij = (f.snij || 0) - 1 / 120; const v = h.snel(); h.lijf.setLinvel({ x: 0, y: Math.min(0, v.y), z: 0 }, true); return { ...i, x: 0, z: 0, spring: false, spring1: false, dash1: false, rol1: false, sprint1: false, haak: false, haak1: false, wek: true }; }
    /* hij ligt: spring, en je komt op zijn rug terecht. Slaan mag ook */ if (this.fase === 'af' && (i.spring1 || i.slaan1) && !h.flauw && this.bijRug()) { this.zeg('rug', {}); return { ...i, slaan1: false, spring: true, spring1: true }; }
    const k = h.traagK ?? 1; if (k >= .999) return i; if (k < .8) h.sprintAan = false; return { ...i, x: i.x * k, z: i.z * k, sprint1: k < .8 ? false : i.sprint1 };
  }
  bijRug() { return this.rustig && Math.hypot(this.p.x - this.o.P.x, this.p.z - this.o.P.z) < VECHT.rug; }
}

// Wat hij doet. V = het gevecht, b = { t, n (de stap) }. Klaar = true
const DOET = {
  steek(V, b, dt) {
    const { o, p } = V; if (!b.f) { b.f = V.poot(b.diep); if (!b.f) return true; b.hoek = HOEK[b.f.q.i] * b.f.q.s; b.z = 0; }
    const ver = b.f.q.i ? 4.9 : 5.7; if (b.n === 0) { const d = V.ver, af = V.kijkNaar(b.hoek), diepste = b.diep && V.slot, /* in het midden steekt hij diep zo ver hij kan, hoe ver je ook staat: hij komt niet meer naar je toe, en zonder die steek kan het laatste touw er nooit om */ kan = d > 3.1 && (diepste || d < (b.diep ? 7.2 : 7.9)) && af < .32; b.z -= dt; if (b.z <= 0) { b.z = .15; o.loop([V.zoek(ver, 0, .35)], V.vaart(1.2), V.kijkp, 0); } if (V.held.flauw) return true;
      /* je bent hem te snel af: dan steekt hij niet in de lege lucht, maar schiet hij web. Een diepe steek houdt hij tegoed */ if (!kan && !diepste && !V.toont && d > 9 && b.t > (b.diep ? 2.4 : 1.5)) { if (b.diep) V.rij.unshift('diep'); V.schoot = true; Object.assign(b, { naam: 'web', diep: false, n: 0, t: 0, f: null, vlot: true }); return false; }
      if ((kan || b.t > 3.4) && b.t > .10) { b.n = 1; b.z = 0; o.pad = []; const v = V.W.voor[V.ronde], D = VECHT.diep, r = V.toont ? 0 : V.ronde; if (b.diep) V.zeg('diep', { f: b.f }); /* bij een gewone steek loopt hij nog met je mee terwijl zijn poot al omhoog gaat, bij een diepe zet hij zich schrap */ o.doe('steek', { s: b.f.q.s, f: b.f, doel: () => V.mik(v), vast: b.diep ? V.W.vast[V.ronde] : D.los, diep: b.diep ? D.echt : D.gewoon, zwaar: !!b.diep, mee: !b.diep, extra: (b.diep ? V.W.laad : V.W.uit)[r] }); } return false; }
    { const a = o.actie; if (a?.naam === 'steek' && (a.tt ?? 0) < LOOP.steek.los && !V.held.flauw) { V.kijkNaar(b.hoek); if (a.mee && (b.z -= dt) <= 0) { b.z = .12; if (V.ver > 6.3) o.loop([V.zoek(ver, 0, .3)], V.vaart(.95), V.kijkp, 0); else o.pad = []; } } else if (a?.mee) { a.mee = false; o.pad = []; } }
    if (o.actie?.naam === 'steek') return false; if (V.vast) { V.vast = null; V.zeg('telaat', {}); } return true;
  },
  web(V, b, dt) {
    const { o } = V; if (b.n === 0) { V.kijkNaar(); if (!o.pad.length && b.t < .1) o.loop([V.zoek(7.4)], V.vaart(), V.kijkp, 0); if (b.t < .1 && !b.zei) { b.zei = true; V.zeg('web', {}); } if (b.t > (V.toont ? .80 : b.vlot ? .12 : .42)) { b.n = 1; b.z = 0; /* ben je ver weg, dan loopt hij door terwijl hij schiet */ b.mee = !V.toont && V.ver > 9.5; o.pad = []; V.schiet(V.W.ballen, b.mee); } return false; }
    if (b.mee && o.actie?.naam === 'schiet') { V.kijkNaar(); if ((b.z -= dt) <= 0) { b.z = .25; o.loop([V.zoek(6.4, 0, .3)], V.vaart(.85), V.kijkp, 0); } } return !o.actie;
  },
  roep(V, b) { const { o } = V; if (b.n === 0) { b.n = 1; o.pad = []; V.kijkNaar(); o.doe('roep'); } return !o.actie; },
  // over de muur: omhoog, web van boven, en weer naar beneden. Sleept er een knoop mee, dan houdt hij het niet en valt hij eraf. Mag hij niet meer klimmen, dan komt hij niet verder dan de voet van de muur
  muur(V, b) {
    const { o } = V, s = V.vaart(1.45); if (b.n === 0) { const L = klimpad(o.P, 3, V.p); b.L = V.waar > 1 ? [L[0], L[1], L[1].clone().lerp(L[2], .5)] : [L[0].setY(.9).multiplyScalar(.955)]; b.L[0].y = V.waar > 1 ? 1.4 : .9; o.loop(b.L, s, null, 0); b.n = 1; } else if (b.n === 1 && o.pad.length && b.t <= 6) o.snel = V.ver < 7.5 ? V.vaart(1.05) : s; else if (b.n === 1) { o.pad = []; o.kijk = null; b.n = 2; b.t = 0; b.glijdt = V.kanVallen && V.waar > 1 && o.P.y > 5; }
    else if (b.n === 2 && b.t > .12) { if (b.glijdt) { b.n = 5; b.t = 0; const l = Math.hypot(o.P.x, o.P.z) || 1, d = V.vrijVloer(o.P.x / l * 30.5, o.P.z / l * 30.5, 2.2, 31.5); V.glipte = true; o.doe('val', { glipt: true, doel: d, na: V.valWat({ soort: 'zij', s: Math.random() < .5 ? 1 : -1, k: 1.35 }) }); V.zeg('glipt', {}); } else { V.schiet(); b.n = 3; } } else if (b.n === 3 && !o.actie) { const L = [...b.L].reverse().slice(1); o.loop([...L, v3(b.L[0].x * .70, 0, b.L[0].z * .70)], s); b.n = 4; b.t = 0; } /* weer op de vloer: dan begint de volgende aanval al */ return b.n === 4 && (!o.pad.length || b.t > .3 && V.beneden || b.t > 5) || b.n === 5 && !o.actie;
  },
  // over het plafond tot boven je hoofd, en dan laat hij zich vallen. Zijn schaduw wijst aan waar. Met touwen om zijn poten zakt hij bij het neerkomen door zijn poten
  val(V, b, dt) {
    const { o, p, hv } = V, s = Math.min(16, V.W.snel[V.ronde] * 1.65), boven = (R, voor = 0) => { const x = p.x + hv.x * voor, z = p.z + hv.z * voor, l = Math.hypot(x, z), k = l > R ? R / l : 1; return [x * k, z * k]; }; if (b.n === 0) { /* in een ren naar boven, zonder tussendoor stil te staan */ o.loop(klimpad(o.P, 99, p), s, null, 0); b.n = 1; V.zeg('klimt', {}); } else if (b.n === 1) { /* vlak naast je draait hij om zoals altijd, anders zwiept zijn achterlijf door je heen. Is hij bij je weg, dan gaat hij pas echt hard */ o.snel = V.ver < 7.5 ? V.vaart(1.3) : s; if (o.P.y > 18.5 && Math.hypot(o.P.x, o.P.z) < 29) { b.n = 2; b.t = 0; b.z = 0; b.web = V.soort === 'woest' && V.n > 0; } else if (b.t > 12) return true; }
    else if (b.n === 2) { const [T0, dichtbij, T1] = VECHT.plafond, [x, z] = boven(23, .45); if ((b.z -= dt) <= 0) { b.z = .1; o.loop([v3(x, 23.6, z)], s, null, 0); } if (b.web) { b.web = false; o.pad = []; V.schiet(3); } /* hij hoeft niet precies boven je te hangen: tijdens het loslaten schuift zijn schaduw nog met je mee */ if (!o.actie && (Math.hypot(o.P.x - x, o.P.z - z) < dichtbij && b.t > T0 || b.t > T1)) { b.n = 3; o.pad = []; b.d = v3(); V.glipte = false; o.doe('val', { doel: b.d, na: V.kanVallen ? V.valWat({ soort: 'door', k: 1.2 }) : null }); V.zeg('hangt', {}); } }
    if (b.n === 3) { const a = o.actie; if (a?.naam === 'val' && !a.los) { const [x, z] = boven(28), dx = x - o.P.x, dz = z - o.P.z, l = Math.hypot(dx, dz), k = l > 6.5 ? 6.5 / l : 1; b.d.copy(V.vrijVloer(o.P.x + dx * k, o.P.z + dz * k, 2.4, 28.5)); } return !a; } return false;
  }
};
SpinVecht.prototype.schiet = function (n = this.W.ballen, lopen = false) { const { o } = this; o.doe('schiet', { n, lopen, doel: () => this.mik(o.actie?.d % 2 ? .55 : 0).clone() }); };
// een plek op de vloer waar niets in de weg staat: bij een rots of een zuil een stukje opzij
SpinVecht.prototype.vrijVloer = function (x, z, r = 2.4, R = VECHT.ruim) { const q = v3(x, 0, z); for (let i = 0; i < 6; i++) { for (const [hx, hz, hr] of this.hinder) { const dx = q.x - hx, dz = q.z - hz, l = Math.hypot(dx, dz) || 1, m = hr + r; if (l < m) { q.x = hx + dx / l * m; q.z = hz + dz / l * m; } } const l = Math.hypot(q.x, q.z); if (l > R) q.multiplyScalar(R / l); } return q; };
// hij komt neer: sta je eronder, dan ben je te laat
SpinVecht.prototype.neer = function (e) { const h = this.held, dx = this.p.x - e.p.x, dz = this.p.z - e.p.z, l = Math.hypot(dx, dz) || 1; if (this.o.actie?.na) this.zeg(this.glipte ? 'vanmuur' : 'mislukt', {}); if (l < VECHT.valver && this.voet < 2.2 && !h.flauw) this.plet(dx / l, dz / l, this.W.val); };
SpinVecht.prototype.plet = function (x, z, schade) { const h = this.held; this.vrij(); h.blok = null; h.krijg('poot', { o: null, pos: h.pos(), van: { x: -x, y: 0, z: -z }, richt: { x, y: 0, z }, schade, weg: [8, 4.2] }); };
// hij valt om: sta je aan die kant, dan krijg je hem op je. p = waar zijn lijf nu is
SpinVecht.prototype.smak = function (p, s) { const { o, held: h } = this, dx = this.p.x - p.x, dz = this.p.z - p.z, l = Math.hypot(dx, dz) || 1; if (this.fase === 'vecht' && l < 2.5 && this.voet < 1.6 && !h.flauw && !(h.vrijT > 0)) this.plet(dx / l, dz / l, this.W.plet); };
