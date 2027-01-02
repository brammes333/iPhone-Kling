// Hoe de alien speelt wat hij zegt: per zin op welk woord zijn blik, zijn gezicht en zijn houding omslaan. Los van three.js: octopusbeeld.js zet het op zijn botten, octopustekst.js laat hem praten.
// De regels komen uit docs/toneel.md en docs/dialoog.md: eerst zijn ogen, dan zijn hoofd, dan pas de zin. Het gevoel zit in zijn romp, een ding per moment, en het slaat om op het woord zelf. Midden in een aanval vecht zijn lijf, dan spelen alleen zijn gezicht en zijn hoofd.
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
// de houdingen (octopus_beweeg.py, nummer 16): [zoveel tellen vloeit hij erin, de kant van zijn kleine tegenbeweging vooraf: 1 = hij gaat naar voren, -1 = naar achteren]
export const HOUDING = { Trots: [.85, -1], Hemel: [1.15, -1], Vuist: [.65, 1], Walging: [.60, -1], Buig: [1.05, 1], Stil: [.80, 1], Schrik: [.16, 0], Verwijt: [.42, 1], Wijs: [.34, 1], Weg: [.75, -1], DoodOp: [.95, 0], DoodWijs: [.80, 0], Dood: [.45, 0] };
// de gezichten, bovenop zijn mond die praat. brauw: 1 = boos, -1 = verdrietig. oog = hoe groot zijn ogen. snel = hoe vlug het erop staat
export const GEZICHT = {
  niets: {}, trots: { lachL: .30, lachR: .12, brauw: -.15 },
  minachting: { snauwR: .55, lachL: .30, knijpR: .45, brauw: .25 }, /* scheef: de ene kant lacht, de andere trekt op */
  walging: { snauwL: .95, snauwR: .70, neus: .9, knijpL: .75, knijpR: .25, sipL: .35, sipR: .35, brauw: .55 },
  kwaad: { snauwL: .45, snauwR: .45, knijpL: .45, knijpR: .45, brauw: .9 },
  genot: { lachL: .75, lachR: .55, knijpL: .40, knijpR: .40, brauw: .55 },
  woest: { snauwL: 1, snauwR: 1, neus: .7, brauw: 1.0, snel: 22 },
  schrik: { sipL: .55, sipR: .55, breed: .35, kaak: .25, brauw: -1, oog: .16, snel: 40 },
  smart: { sipL: .75, sipR: .75, knijpL: .35, knijpR: .35, brauw: -.6 },
  pijn: { snauwL: .9, snauwR: .9, knijpL: .85, knijpR: .85, neus: .8, kaak: .30, brauw: -.5, snel: 34 }
};
// [wanneer, wat]. Wanneer = een woord uit de zin (dan begint het net iets voor dat woord), [woord, zoveel eerder of later], of tellen vanaf het begin van de zin: onder nul is de stilte ervoor. blik = [opzij (plus is zijn linkerkant), omlaag], bovenop hoe zijn hoofd in die houding al staat
const STUK = {
  /* hij kijkt niet naar jou maar naar de sterren. Dan komt alleen zijn blik omlaag, en op "broke" sluit zijn hand zich */ 'Ten thousand stars, my ship has crossed. And you broke it.': [[-.9, { lijf: 'Trots', gez: 'trots' }], [-.65, { blik: [-.35, -.55] }], [-.40, { lijf: 'Hemel', blik: [0, 0] }], ['And', { gez: 'niets', blik: [.26, .55] }], [['broke', -.45], { lijf: 'Vuist', gez: 'kwaad', blik: [0, 0] }]],
  /* hij kijkt uit over de wereld, en dan walgt hij ervan */ 'This world was magnificent once, and your species made it a sewer.': [[-.45, { blik: [.55, -.40], gez: 'niets' }], [-.20, { lijf: 'Trots' }], ['magnificent', { gez: 'trots' }], [['and', -.20], { blik: [0, 0], gez: 'minachting' }], ['made', { lijf: 'Walging' }], [['sewer.', -.15], { gez: 'walging' }]],
  /* de zin waar het om gaat. Eerst stilte: hij komt overeind, zijn handen komen van zijn rug en worden vuisten, en alles staat stil op een tentakelpunt na. Dan wijst hij je aan: jij krijgt de schuld (wens van de eigenaar). Op het laatste woord priemt zijn vinger nog eens */ 'Human. You have a debt to pay.': [[-1.10, { gez: 'niets', blik: [0, 0] }], [-.95, { lijf: 'Stil', gez: 'kwaad' }], [['You', -.10], { lijf: 'Wijs' }], [['pay.', .04], { gez: 'woest', priem: 1 }]],
  /* de intro: hij kijkt naar zijn buizen zoals een ander naar zijn kinderen kijkt */ 'Humans and animals. Soon, machines.': [[-.7, { gez: 'niets' }], ['Humans', { gez: 'trots' }], [['machines.', -.25], { gez: 'genot' }]],
  /* heel kalm, als een dokter. Voor "of you" staat alles stil, en dan pas buigt hij zich over je heen */ 'I am restoring the balance. I am healing this world... of you.': [[-.9, { lijf: 'Trots', gez: 'niets', blik: [0, 0] }], ['balance.', { gez: 'trots' }], [['of', -1.15], { gez: 'niets', lijf: 'Buig' }], [['of', -.05], { gez: 'minachting' }]],
  'You return. Filth is remarkably persistent.': [[-.5, { lijf: 'Trots', gez: 'minachting' }], [['Filth', -.45], { blik: [.45, -.1] }], [['Filth', -.15], { lijf: 'Weg', gez: 'walging', blik: [0, 0] }], ['persistent.', { blik: [-.60, .10], gez: 'minachting' }]],
  'Still alive? How untidy.': [[-.5, { lijf: 'Trots', gez: 'niets', blik: [0, .12] }], [['How', -.25], { lijf: 'Walging', gez: 'walging', blik: [0, 0] }]],
  /* hij zucht, draait zijn hoofd half weg, en valt dan vanuit die draai aan */ 'Again. How tedious.': [[-.55, { lijf: 'Trots', gez: 'niets', blik: [0, .30] }], [['How', -.25], { lijf: 'Weg', gez: 'walging', blik: [.35, -.1] }], [['tedious.', .30], { gez: 'kwaad', blik: [0, 0] }]],
  /* de aanvallen van ronde 13 */ 'Dance for me, little human.': [[0, { gez: 'trots', blik: [.22, 0] }], ['little', { gez: 'minachting', blik: [0, 0] }]], 'Down. Where you belong.': [[0, { gez: 'kwaad' }], ['Where', { gez: 'minachting', blik: [0, .2] }]], 'Still beneath me.': [[0, { gez: 'kwaad' }], ['beneath', { gez: 'minachting' }]], 'You broke my ship. Catch it.': [[0, { gez: 'kwaad' }], ['Catch', { gez: 'minachting' }]], 'You cannot outrun a mind.': [[0, { gez: 'kwaad' }], ['mind.', { gez: 'minachting' }]], 'Run, then. It changes nothing.': [[0, { gez: 'minachting' }]],
  'Look up, human. Your sky is falling.': [[0, { gez: 'trots' }], ['Your', { gez: 'minachting' }]], 'Your sky is FALLING!': [[0, { gez: 'woest' }]], 'Now run without your toys.': [[0, { gez: 'genot' }], ['toys.', { gez: 'minachting' }]], 'No more TOYS!': [[0, { gez: 'woest' }]], 'MINE!': [[0, { gez: 'woest' }]], 'You are PREY!': [[0, { gez: 'woest' }]], 'Run, little animal!': [[0, { gez: 'genot' }], ['animal!', { gez: 'woest' }]], 'I can smell your FEAR!': [[0, { gez: 'genot' }], ['FEAR!', { gez: 'woest' }]], 'Nowhere left to hide!': [[0, { gez: 'woest' }]], 'I will drag you DOWN!': [[0, { gez: 'woest' }]],
  "Give that back, human! That's mine.": [[0, { gez: 'kwaad' }], ["That's", { gez: 'woest' }]], "Give that BACK! That's MINE!": [[0, { gez: 'woest' }]],
  /* hij zegt het tegen de vloer, buiten adem */ 'Huh... You vermin.': [[0, { gez: 'smart' }], ['You', { gez: 'walging' }]], /* hij herkent Kling */ 'Number eight.': [[-.4, { gez: 'niets' }], [0, { gez: 'genot' }]],
  'Observe. This is how one sterilizes a planet.': [[0, { gez: 'trots' }], ['sterilizes', { gez: 'minachting' }]], 'I have extinguished civilizations with less effort.': [[0, { gez: 'trots' }], ['less', { gez: 'minachting' }]], 'Even gravity obeys me. So will you.': [[0, { gez: 'trots' }], ['So', { gez: 'kwaad' }]],
  /* zijn sprong miste: pure woede */ 'NO! Get BACK here!': [[0, { gez: 'woest' }]], 'You slippery little VERMIN!': [[0, { gez: 'kwaad' }], ['VERMIN!', { gez: 'woest' }]], 'Stop RUNNING from me!': [[0, { gez: 'woest' }]], 'I will rip you APART!': [[0, { gez: 'kwaad' }], ['APART!', { gez: 'woest' }]],
  'Come here, human!': [[0, { gez: 'kwaad' }], ['human!', { gez: 'walging' }]], 'COME HERE!': [[0, { gez: 'woest' }]],
  'Confound it!': [[0, { gez: 'schrik' }], [.28, { gez: 'kwaad' }]], 'Curse this floor!': [[0, { gez: 'kwaad' }], ['floor!', { gez: 'walging' }]], 'Let GO!': [[0, { gez: 'woest' }]],
  'You dodge like an insect.': [[0, { gez: 'kwaad' }], ['insect.', { gez: 'walging' }]],
  'You are beneath me.': [[0, { gez: 'trots' }], ['beneath', { gez: 'minachting' }]], 'Every shard shows the same vermin.': [[0, { gez: 'minachting' }], ['same', { gez: 'walging' }]],
  'You squeezed this planet dry. Now you feel it.': [[0, { gez: 'kwaad' }], ['Now', { gez: 'genot' }]], 'Remarkable. So fragile, and yet so arrogant.': [[0, { gez: 'minachting' }], ['arrogant.', { gez: 'walging' }]], 'So small. So breakable.': [[0, { gez: 'genot' }]],
  /* zacht en doodernstig: hoe stiller, hoe erger */ 'Dare to take another one, and you will die.': [[.25, { lijf: 'Stil', gez: 'kwaad' }], ['die.', { gez: 'woest', blik: [0, .10] }]], 'I warned you.': [[.15, { lijf: 'Stil', gez: 'kwaad' }]],
  /* schrik: alles tegelijk. Pas daarna komt het verwijt */ "No, you fool! You don't know what you did!": [[0, { lijf: 'Schrik', gez: 'schrik' }], [['You', -.12], { lijf: 'Verwijt', gez: 'smart' }], ['did!', { gez: 'kwaad' }]], 'Not AGAIN! You fool!': [[0, { lijf: 'Schrik', gez: 'schrik' }], ['You', { lijf: 'Stil', gez: 'woest' }]],
  /* ijzig stil, en op ENOUGH! alles eruit (octopus.js, razend) */ 'Your impertinence is... ENOUGH!': [[-.3, { lijf: 'Stil', gez: 'kwaad' }], [['ENOUGH!', -.30], { gez: 'woest' }]],
  'One human less. The planet can breathe.': [[-.6, { lijf: 'Trots', gez: 'niets', blik: [0, .15] }], [['The', -.35], { lijf: 'Hemel', gez: 'trots', blik: [0, 0] }]],
  'Insignificant.': [[-.6, { lijf: 'Buig', gez: 'minachting' }]], 'As expected.': [[-.5, { lijf: 'Weg', gez: 'trots' }]], 'Finally!': [[0, { lijf: 'Hemel', gez: 'woest' }]], 'Stay DOWN!': [[0, { lijf: 'Buig', gez: 'woest' }]],
  /* het slot (zaalfilm.js): van bevelen naar smeken */ 'RAAAAAAAAAAH!': [[0, { gez: 'pijn' }]], 'Answer me. Somebody ANSWER me!': [[-.25, { gez: 'kwaad' }], ['Somebody', { gez: 'smart' }], ['ANSWER', { gez: 'schrik' }]], 'Wait. Please.': [[-.55, { gez: 'schrik' }], [['Please.', -.2], { gez: 'smart' }]], 'Keep it AWAY from me!': [[0, { gez: 'schrik' }]]

};
/* zonder eigen regie: alleen zijn gezicht, bij hoe boos hij is */ const GEWOON = ['minachting', 'kwaad', 'woest'], NET = .16 /* zo lang voor een woord begint wat erbij hoort */, UITZAK = .45 /* zo lang blijft de laatste houding na zijn zin nog staan */;
export const regie = Object.keys(STUK);
// zoveel tellen speelt hij al voor hij deze zin zegt: eerst zijn ogen, dan zijn lijf, dan pas zijn stem
export const aanloop = t => { const k = STUK[t]?.[0][0]; return typeof k === 'number' && k < 0 ? -k : 0; };
export class Spel {
  constructor() { this.L = []; this.i = 0; this.t = 0; this.eind = 0; this.lijf = null; this.gez = 'niets'; this.blik = [0, 0]; this.kop = [0, 0]; this.oog = [0, 0]; this.g = {}; this.priem = 9; }
  // hij gaat deze zin zeggen. w = wanneer elk woord valt, d = hoe lang de zin duurt, voor = zoveel tellen tot hij begint
  begin(tekst, { w = null, d = 2, voor = 0, humeur = 0 } = {}) {
    const W = tekst.match(/\S+/g), op = n => w?.[n]?.[0] ?? d * W.slice(0, n).join(' ').length / tekst.length; let van = 0; this.L = (STUK[tekst] || [[0, { gez: GEWOON[humeur] }]]).map(([k, wat]) => { if (typeof k === 'number') return [k, wat]; const [s, na] = Array.isArray(k) ? k : [k, 0], n = W.indexOf(s, van); if (n < 0) { console.warn('octopusspel: woord niet gevonden:', s, '/', tekst); return [0, wat]; } van = n; return [op(n) - NET + na, wat]; });
    this.i = 0; this.t = -voor; this.d = d; this.eind = Math.max(d, this.L.at(-1)[0]) + UITZAK; this.bezig = true; this.lijf_ = false;
  }
  // hij houdt op: midden in een aanval, of je slaat hem
  uit() { this.L = []; this.bezig = false; this.lijf = null; this.gez = 'niets'; this.blik = [0, 0]; }
  // t = waar zijn stem is, als die loopt
  stap(dt, t = null) {
    this.priem += dt; /* zo lang geleden priemde zijn vinger */
    if (this.bezig) { this.t = t ?? this.t + dt; while (this.i < this.L.length && this.t >= this.L[this.i][0]) { const w = this.L[this.i++][1]; if (w.lijf) this.lijf = w.lijf; if (w.gez) this.gez = w.gez; if (w.blik) this.blik = w.blik; if (w.priem) this.priem = 0; } if (this.t > this.eind && this.i >= this.L.length) this.uit(); }
    /* zijn ogen zijn er meteen, zijn hoofd komt erachteraan. Is dat er ook, dan staan zijn ogen weer recht */ for (const k of [0, 1]) { this.kop[k] += (this.blik[k] - this.kop[k]) * (1 - Math.exp(-4.2 * dt)); this.oog[k] += (klem(this.blik[k] - this.kop[k], -.42, .42) - this.oog[k]) * (1 - Math.exp(-26 * dt)); }
    const G = GEZICHT[this.gez], e = 1 - Math.exp(-(G.snel || 9) * dt); for (const n of NAMEN) this.g[n] = (this.g[n] || 0) + ((G[n] || 0) - (this.g[n] || 0)) * e;
  }
}
const NAMEN = [...new Set(Object.values(GEZICHT).flatMap(Object.keys))].filter(n => n !== 'snel');
