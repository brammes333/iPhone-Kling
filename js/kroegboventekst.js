// Wat Vinnie, jij en Kling zeggen als je na de neushoorn terugkomt in de kroeg en hij je naar boven brengt (kroegboven.js). Dezelfde vorm als kroegtekst.js: [wie, zin, spel, meer]. De ids (VM173 tot VM193) staan ook in docs/delen/missie.md, onder "Met Vinnie naar boven". VM194, boven in de klas, staat in plantekst.js.
// Extra in meer: snij = [[woord, camera], ...], vanaf dat woord een ander beeld. doe = een naam uit DOET (kroegboven.js), op het moment dat de zin begint.
// Er zijn nog geen opnames. Wijzig je een zin, wijzig hem dan ook in de docs.
export const RUST = { /* terwijl hij op je wacht */ poetst: { gez: 'kalm', L: 'glas', R: 'poets', nader: 0, om: 0, kop: [0, 0, 0], lijf: [0, 0, 0], kijk: 'glas' }, /* met lege handen: netjes op zijn rug */ rug: { gez: 'beleefd', L: 'rug', R: 'rug', nader: 0, om: 0, slinger: 0, kop: [0, 0, 0], lijf: [0, 0, 0] } };
// je komt binnen: hij roept over de hele bar
export const ROEPT = [
  ['vinnie', 'Ah. The champion. And sssstill in one piece.', [['Ah', { gez: 'beleefd', kijk: 'held', L: 'glas', R: 'poets', kop: [0, 0, .10] }], ['The champion', { gez: 'sluw', R: 'wijs', kop: [-.05, 0, -.08] }], ['And', { gez: 'benieuwd', nader: .20, R: 'poets' }], ['one piece', { gez: 'beleefd', nader: 0, kop: [.08, 0, .10] }]], { na: .45 }],
  ['kling', 'Where is everybody? I do not like an empty bar.', null, { soort: 'ernst' }]
];
// het gesprek
export const PRAAT = [
  ['vinnie', 'I mopped the pit for nothing. I wasss sssure I would be mopping you.', [['I mopped', { gez: 'verveeld', kijk: 'glas', L: 'glas', R: 'poets', kop: [.04, 0, -.06] }], ['for nothing', { gez: 'twijfel', kijk: 'held', kop: [0, 0, .08] }], ['I wasss', { gez: 'sluw', R: 'rust', nader: .25 }], ['mopping you', { gez: 'beleefd', R: 'wijs', nader: .40, kop: [0, 0, .12] }]], { shot: 'bsamen', snij: [['I wasss', 'bvinnie']], na: .4 }],
  ['held', 'Nice to see you too, Vinnie.', null, { shot: 'bheld', na: .35 }],
  ['held', 'Where is Don?', null, { shot: 'bheld' }],
  ['vinnie', 'Upssstairs, with the othersss. The bosss doesss not like to wait.', [['Upssstairs', { gez: 'kalm', kijk: 'voor', R: 'vinger', nader: 0, kop: [-.20, .10, 0] }], ['with the', { gez: 'beleefd', kijk: 'held', R: 'rust' }], ['The bosss', { gez: 'dreig', nader: .35, R: 'vinger' }], ['to wait', { gez: 'sluw', nader: .15, R: 'rust', kop: [0, 0, -.10] }]], { shot: 'bvinnie2' }],
  ['held', 'There is an upstairs?', null, { shot: 'bheld2', na: .4 }],
  ['vinnie', 'There isss a door. Nobody asksss about the door. I like that about people.', [['There', { gez: 'beleefd', kijk: 'rechts', R: 'wijs', nader: 0, lijf: [0, 0, -.30] }], ['Nobody', { gez: 'sluw', kijk: 'held', R: 'rust', lijf: [0, 0, 0] }], ['I like', { gez: 'proeft', kop: [.05, 0, .12] }]], { shot: 'bdeur', snij: [['Nobody', 'bvinnie']], na: .4 }],
  ['kling', 'That is two secret doors. In one bar.', null, { shot: 'bult', soort: 'ernst', na: .5 }],
  ['vinnie', 'Your cape hasss opinions.', [['Your', { gez: 'benieuwd', kijk: 'held', nader: .55, slinger: .3, kop: [0, 0, .06] }], ['opinions', { gez: 'dreig', om: .30, nader: .70 }]], { shot: 'bvinnie2', na: .6 }],
  ['held', 'That is... still my cough.', null, { shot: 'bheld', na: .5 }],
  ['vinnie', 'Mm. You should sssee sssomeone about that.', [['Mm', { gez: 'twijfel', nader: .30, om: 0, slinger: 0 }], ['You', { gez: 'sluw', R: 'vinger' }], ['about', { gez: 'beleefd', R: 'rust', nader: 0, kop: [0, 0, .10] }]], { shot: 'bvinnie', na: .5 }],
  ['vinnie', 'Come. Walk with me, my friend.', [['Come', { gez: 'beleefd', kijk: 'held', L: 'rug', R: 'wenk', nader: 0, kop: [0, 0, 0] }], ['Walk', { R: 'bied', kop: [.04, 0, .12] }], ['my friend', { gez: 'sluw', R: 'rug' }]], { shot: 'bmee', doe: 'glasWeg', na: .25 }]
];
// je blijft achter, of je staat zelf al aan de dichte deur te trekken
export const KOM = ['vinnie', 'Thisss way. I do not bite. Not before dinner.', [['Thisss', { gez: 'beleefd', kijk: 'held', R: 'wenk', kop: [0, 0, .08] }], ['I do', { gez: 'sluw' }], ['Not before', { gez: 'proeft', kop: [.05, 0, .12] }]]];
// bij de deur. De zesde trede is echt kapot (kroegtrap.js)
export const TREDE = [['vinnie', "Mind the sssixth ssstep. It hasss eaten two of Pinch'sss shoes.", [['Mind', { gez: 'kalm', kijk: 'held', R: 'vinger' }], ['It hasss', { gez: 'verveeld', R: 'rug' }], ['shoes', { gez: 'sluw', kop: [0, 0, .10] }]], {}]];
// bij het bordje STAIRS. JUST STAIRS.
export const BORDJE = [['held', 'Let me guess. Just stairs?', null, { na: .3 }], ['vinnie', 'Jussst ssstairs. The pipesss are downssstairs.', [['Jussst', { gez: 'beleefd', kijk: 'held', kop: [0, 0, .08] }], ['The pipesss', { gez: 'sluw', kop: [.05, 0, -.10] }]], {}]];
// halverwege blijft hij staan, onder de lamp, en draait zich om
export const WIST = [
  ['held', 'You knew. About the rhino.', null, { shot: 'theld', na: .5 }],
  ['vinnie', 'Knew? My friend, I sssold the ticketsss.', [['Knew', { gez: 'verbaasd', kijk: 'held', nader: .10, L: 'rug', R: 'rug', kop: [0, 0, .10] }], ['My friend', { gez: 'beleefd', R: 'borst' }], ['I sssold', { gez: 'sluw', nader: .45, R: 'rug', kop: [0, 0, -.08] }]], { shot: 'tvinnie', na: .45 }],
  ['held', 'I could have died down there!', null, { shot: 'theldboos', na: .5 }],
  ['vinnie', 'And yet here you are. He likesss that. Do not make him ssstop liking it.', [['And', { gez: 'kalm', kijk: 'held', nader: .20, kop: [0, 0, 0] }], ['He', { gez: 'beleefd', R: 'vinger' }], ['Do not', { gez: 'dreig', nader: .85, slinger: .20, R: 'rug', kop: [0, 0, .08] }], ['liking', { gez: 'sluw' }]], { shot: 'tsamen', snij: [['He likesss', 'tvinnie2']], na: .7 }]
];
// Kling onder je cape, als je om raad vraagt. Allebei van eerder ingesproken: praat met hem, en loop met hem mee
export const RAAD = { praat: 'He means you. Walk slowly. Smile. ...Not like that.', mee: 'Keep walking. Please. Standing still is worse.' };
