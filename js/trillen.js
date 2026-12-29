// Trillen door elkaar: loopt er al een sterke klap, dan kapt een zwakker trillen die niet af. Van alles wat nu loopt telt per motor het sterkste. Zonder scherm, besturing.js stuurt het naar de controller.
// VOEL: de hele lijst van wat er trilt, [zware motor, lichte motor, duizendsten]. De speler heeft hem zelf gekozen: alleen hevige dingen. Wat hier niet in staat trilt niet (tests/trillijst.mjs). Deel twee koos hij op 28 december 2026 (docs/prompt-trillen-deel-2.md): op zijn rug landen, de kooi in de mijn en planken die breken horen er niet in. Muizen, vleermuizen, water, gerommel, brullen, lopen, glijden, gewone slagen en het wapenwiel horen er met opzet niet in. De klap op de grond is trilDreun in besturing.js, het spartelen aan het eind komt uit spartel.js.
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const VOEL = {
  haak: () => [0, .28, 40], // het tikje als de haak wegschiet
  doorboor: () => [.85, .7, 160], vlucht: () => [.25, .5, 90], neer: () => [.6, .3, 110], // dwars erdoorheen, en de start en landing van die aanval
  blok: () => [0, .30, 45], blokZwaar: tijd => [.9, tijd ? 1 : .55, tijd ? 190 : 110], // alles wat hij blokt een klein beetje, de neushoorn echt
  tegen: v => { const k = klem((v - 12) / 12, 0, 1); return v >= 12 ? [.5 + .5 * k, .4 + .4 * k, 120 + 80 * k] : null; }, // zelf hard ergens tegenaan, v = hoe hard (m/s). Rennen en springen is te zacht
  ding: k => { k = klem(k / 5, .3, 1); return [.45 + .5 * k, .6, 110 + 120 * k]; }, brok: () => [.8, .7, 220], // er knalt iets tegen hem aan, en op de golf
  bom: () => [1, .8, 260], bomBek: k => [k, .8 * k, 320], stun: ver => [.75 * ver, .5 * ver, 170], // de bommen van de buis, en de klap van de stunbom. ver = hoe dichtbij
  au: schade => { const k = klem(schade / 25, .3, 1.1); return [.45 + .5 * k, .6, 110 + 120 * k]; }, // de neushoorn of de krokodil raakt hem
  neushoornMuur: () => [1, 1, 420], neushoornBotst: () => [.8, .4, 160], neushoornStuk: () => [.64, .7, 260], neushoornStamp: k => [k, .7 * k, 300], // k = hoe dichtbij
  golf: () => [.6, .3, 300], sprongLand: () => [1, 1, 320],
  krokoSmak: k => [k, .5 * k, 200], krokoPlof: k => [.9 * k, .5 * k, 260], // hij slaat op het water of op het platform. k = hoe dichtbij
  /* in zijn bek: golven van sterk naar bijna niets, rest = tellen tot hij je weggooit. Daar is het meteen stil */ bek: (t, T) => { const rest = (T - t) * 1000; if (rest < 12) return null; const k = .5 + .5 * Math.cos(t / T * 2 * Math.PI * 3); return [.10 + .90 * k, .06 + .64 * k, Math.min(70, rest)]; },
  vloedPlof: () => [1, .7, 380], tanden: () => [1, 1, 520], stunRaak: () => [.9, .8, 260], // de Enraged: zijn plons voor de vloedgolf, en zijn tanden die eruit klappen. En een treffer met je stunbom op de krokodil
  eindKlap: () => [1, .8, 260], eindNeer: () => [.9, .6, 260], eindZwiep: () => [1, .7, 240], eindSteek: () => [1, 1, 400], eindNa: () => [.75, .65, 640],
  /* de robotspin. k = hoe dichtbij (.25 ver weg, 1 vlakbij): zijn diepe steek in de grond, hij komt van het plafond, hij blijft haken, hij klapt om. Dan de laatste keer omvallen, en zijn klauw die jou raakt */ spinDiep: k => [.8 * k, .5 * k, 200], spinVal: k => [Math.max(.35, k), .7 * k, 300], spinHapert: k => [.4 * k, .3 * k, 120], spinOm: k => [Math.max(.35, .9 * k), .6 * k, 300], spinEind: () => [1, .8, 450], /* de dreun waarmee hij in het begin voor je neerkomt: even hard als zijn laatste val */ spinDreun: () => [1, .8, 450], /* de held schreeuwt terug (u van 0 naar 1, elke .07 tel): het zwelt vlug aan, siddert en zakt weg met zijn stem. En de knal uit zijn arm als hij in zijn woede de haak schiet */ kreet: u => { const k = Math.min(1, u / .15) * (1 - .8 * klem((u - .72) / .28, 0, 1)), b = .5 + .5 * Math.sin(u * 57); return [.25 + .55 * k + .05 * b, .40 + .40 * k + .10 * b, 90]; }, armKnal: () => [.65, .8, 130], spinRaak: diep => [diep ? .95 : .8, .6, 200],
  /* zijn einde. n = de hoeveelste: een poot afhakken (0 tot 6), een haal van het zagen (0 tot 8), en het steken (0 tot 16, daarna blijft het zo) */ pootAf: n => [.75 + .025 * n, .8, 140], zaag: n => [.35 + .25 * n / 8, .5 + .2 * n / 8, 350], zaagLos: () => [1, .9, 350], woede: n => { const k = Math.min(1, n / 16); return [.6 + .4 * k, .5 + .4 * k, 120]; }, spinStuk: () => [1, 1, 500],
  trein: () => [1, 1, 400], treinZij: () => [.5, .4, 150], auto: () => [.9, .7, 250], // de stad
  liftKnap: () => [.7, .8, 150], liftVal: v => [.10 + .05 * v, .10 + .30 * v, 90], liftKlap: () => [1, 1, 600], // de kabel, onderweg (v = hoe hard hij valt), en beneden
  grondKraak: () => [.4, .5, 250], grondWeg: () => [.8, .6, 400], glijLand: () => [.9, .7, 280], // de tuin zakt weg, en uit de glijbaan op de grond
  trapDuw: () => [.6, .5, 120], trapTree: () => [.45, .4, 80], trapNeer: () => [.9, .7, 250], kroegDreun: groot => groot ? [.55, .15, 300] : [.3, 0, 180], // de kroeg: van de trap af, en het bonzen onder de vloer
  kooiRam: () => [.95, .8, 320], ring: laatste => [laatste ? .6 : .45, .25, 120], ringRaak: () => [1, .7, 300], // het kooigevecht: hij ramt de wand waar jij aan hangt, elke kring die bij je aankomt (ook als je veilig hangt), en een die je raakt
  flatKlap: () => [1, .9, 500], flatPuin: u => [.5 * (1 - u), .4 * (1 - u), 70] // de film van vroeger: de hagedis slaat de flat kapot, en het puin zakt weg (u van 0 naar 1)
};
export class Trillen {
  constructor() { this.L = []; }
  bij(zwaar, licht, ms, nu) { this.L.push({ z: zwaar, l: licht, tot: nu + ms }); return this.nu(nu); }
  /* wat er nu moet trillen en hoe lang nog tot er iets verandert, of null */
  nu(nu) { this.L = this.L.filter(q => q.tot > nu + 1); if (!this.L.length) return null; const z = Math.max(...this.L.map(q => q.z)), l = Math.max(...this.L.map(q => q.l)); /* hoe lang de sterkste nog doorgaan */ const tot = Math.min(Math.max(...this.L.filter(q => q.z === z).map(q => q.tot)), Math.max(...this.L.filter(q => q.l === l).map(q => q.tot))); return { z, l, ms: tot - nu, meer: this.L.some(q => q.tot > tot + 1) }; }
  uit() { this.L = []; }
}
