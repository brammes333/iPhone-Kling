// Wat iedereen zegt in de kroeg van de mobsters, met wat hij er intussen bij doet. Alleen tekst en spel: wanneer het komt staat in kroegspel.js, de ids (VJ, PJ, SJ, DJ, KJ, HJ) staan ook in docs/delen/kroeg.md.
// Een regel: [wie, zin, spel, meer]. spel = [[woord, { gez, L, R, kop, lijf, ... }], ...] zoals speel() in persoon.js: bij dat woord verandert hij. meer = { shot, dreun, wacht, na, soort }: het camerastandpunt, een dreun van beneden vlak voor de zin, stilte ervoor en erna.
// Kling en de held gebruiken geen spel. Wijzig je een zin, dan is zijn opname weg.
export const RUST = { vinnie: { gez: 'kalm', L: 'glas', R: 'poets', nader: 0, om: 0, kop: [0, 0, 0], kijk: 'glas' }, sledge: { gez: 'bot', L: 'over', R: 'over', kop: [0, 0, 0], lijf: [0, 0, 0], keur: null }, pinch: { gez: 'dom', L: 'klaar', R: 'rust', kop: [0, 0, 0], lijf: [0, 0] }, don: { gez: 'verveeld', kop: [0, 0, 0], lijf: 0 } };
const GESPREK = {
  vinnie: [
    ['vinnie', 'Sit, my friend. The stools are safe. Mossst of the stools are safe.', [['Sit', { gez: 'beleefd', kijk: 'held', L: 'glas', R: 'poets', kop: [0, 0, .08] }], ['Mossst', { gez: 'sluw', kop: [.05, 0, -.10] }]], { shot: 'vinnie' }],
    ['vinnie', 'We serve fish water, old fish water, and the special. The special is also fish water.', [['We', { R: 'wijs', gez: 'kalm' }], ['old', { R: 'poets' }], ['the special', { gez: 'proeft', R: 'licht' }], ['The special', { gez: 'beleefd', R: 'rust', nader: .3 }]], { shot: 'vinniedicht' }],
    ['held', 'I will have... nothing. A big glass of nothing.', null, { shot: 'heldvinnie' }],
    ['vinnie', 'I used to sssing, you know. Big rooms. Red curtains. Grown men wept into their soup.', [['I used', { gez: 'proeft', L: 'glas', R: 'licht', kijk: 'glas', kop: [0, 0, .10] }], ['Big', { gez: 'beleefd', R: 'wijs', nader: .15, kop: [-.06, 0, 0] }], ['Grown', { gez: 'sluw', R: 'rust', kijk: 'held', kop: [0, 0, -.08] }]], { shot: 'vinniedicht', wacht: .4 }],
    ['held', 'What happened?', null, { shot: 'heldvinnie' }],
    ['vinnie', 'The ships came. And nobody wanted a sssong any more. So now I lisssten. I hear everything, my friend. Every coin. Every lie. Every little heart.', [['The ships', { gez: 'verveeld', kijk: 'glas', L: 'glas', R: 'poets', nader: 0, kop: [.06, 0, .04] }], ['So now', { gez: 'benieuwd', kijk: 'held', R: 'vinger', nader: .30 }], ['Every coin', { gez: 'sluw', nader: .5 }], ['Every little', { gez: 'dreig', nader: .7, slinger: .15, kop: [0, 0, .10] }]], { shot: 'vinniedicht', na: .5 }],
    ['vinnie', 'That? Pipes. This building has such passionate pipes.', [['That', { gez: 'kalm', kijk: 'glas', L: 'glas', R: 'poets', nader: 0 }], ['This', { gez: 'beleefd', kijk: 'held', kop: [0, 0, .12] }]], { shot: 'vinnie', dreun: 1, wacht: .9 }],
    ['kling', 'Psst. Maybe you should ask about that suspicious door.', null, { shot: 'bult', soort: 'ernst', na: .15 }],
    ['held', 'Shh, Kling!', null, { shot: 'heldvinnie', na: .5 }],
    ['vinnie', 'I told you, I hear everything. Who isss Kling?', [['I told', { gez: 'benieuwd', kijk: 'held', L: 'rust', R: 'leun', nader: .45 }], ['Who', { gez: 'dreig', nader: .75, kop: [0, 0, .12] }]], { shot: 'vinniedicht', na: .55 }],
    ['held', 'That is... my cough.', null, { shot: 'heldvinnie', na: .5 }],
    ['vinnie', 'Such a lovely cape. It jussst beeped.', [['Such', { gez: 'benieuwd', L: 'rust', R: 'leun', nader: .55, vlug: .8 }], ['beeped', { gez: 'dreig', nader: .95, om: .35, slinger: .3 }]], { shot: 'vinniedicht', piep: 1, wacht: .7 }],
    ['held', 'It is a cough. I have a very modern cough.', null, { shot: 'heldvinnie' }],
    ['vinnie', 'How sad. You should see someone about that. Someone who is not here. Like us.', [['How', { gez: 'verbaasd', nader: .5, om: 0 }], ['You', { gez: 'sluw', R: 'vinger' }], ['Someone', { gez: 'dreig', nader: .2 }], ['Like', { gez: 'beleefd', nader: 0, R: 'rust', kop: [.08, 0, .10] }]], { shot: 'vinniedicht', na: .6 }]
  ],
  pinch: [
    ['pinch', 'I never lose at pool. The balls lose.', [['I', { gez: 'stoer', L: 'heup', R: 'heup', kijk: 'held', stoer: 1 }], ['The', { R: 'wijs', gez: 'trots' }]], { shot: 'pinch' }],
    ['pinch', 'The boss found me in a bucket, you know. I was gonna be soup!', [['The boss', { gez: 'trots', L: 'heup', R: 'wijs', stoer: .6, kijk: 'held' }], ['I was', { gez: 'schrik', L: 'klaar', R: 'klaar', stoer: 0 }]], { shot: 'pinchdicht' }],
    ['held', 'And he let you go?', null, { shot: 'heldpinch' }],
    ['pinch', 'He looked at me and he said: this one has good hands. Nobody ever told me I had hands!', [['He looked', { gez: 'wauw', L: 'rust', R: 'oog' }], ['this one', { gez: 'stoer', R: 'wijs' }], ['Nobody', { gez: 'wauw', L: 'klaar', R: 'klaar', kop: [-.06, 0, .08] }]], { shot: 'pinchdicht', na: .4 }],
    ['pinch', 'So I do everything he says. Everything! Even the stuff I do not get. That is all of it.', [['So I', { gez: 'stoer', L: 'heup', R: 'heup', stoer: 1 }], ['Even', { gez: 'dom', R: 'wrijf', stoer: 0 }], ['That is', { gez: 'sip', L: 'rust', kop: [.08, 0, .06] }]], { shot: 'pinchdicht' }],
    ['pinch', 'You seen a little robot? Round, glowy, looks scared? The boss wants it real bad.', [['You', { gez: 'dom', R: 'oog', L: 'rust', stoer: 0 }], ['Round', { L: 'klaar', R: 'klaar' }], ['looks', { gez: 'schrik' }], ['The boss', { gez: 'stoer', R: 'hap', L: 'rust' }]], { shot: 'pinch' }],
    ['kling', 'Uh oh.', null, { shot: 'bult', soort: 'ernst', na: .5 }],
    ['held', 'Nope. Never. What is a robot?', null, { shot: 'heldpinch' }],
    ['pinch', 'Yeah, that is what I said! Then he hit me with a fish.', [['Yeah', { gez: 'wauw', L: 'klaar', R: 'klaar' }], ['Then', { gez: 'sip', R: 'wrijf', L: 'rust', kop: [.12, 0, .10] }]], { shot: 'pinchdicht' }],
    ['pinch', 'Pipes! It is pipes! Nobody told me to say pipes!', [['Pipes', { gez: 'schrik', L: 'hap', R: 'hap', kop: [-.1, 0, 0] }], ['Nobody', { gez: 'stoer', L: 'heup', R: 'wijs' }]], { shot: 'pinch', dreun: 1, wacht: .5, na: .6 }]
  ],
  sledge: [
    ['sledge', 'Door is closed.', [['Door', { gez: 'bot', kijk: 'held', L: 'over', R: 'over', kop: [.06, 0, 0] }]], { shot: 'sledge', wacht: 1.5 }],
    ['held', 'What is behind it?', null, { shot: 'heldsledge' }],
    ['sledge', 'Pipes.', [['Pipes', { gez: 'trots', kop: [-.14, 0, 0], L: 'heup', R: 'heup' }]], { shot: 'sledgedicht', na: .7 }],
    ['held', 'That hole looks like a horn made it.', null, { shot: 'gat' }],
    ['sledge', '...Pointy pipes.', [['...', { gez: 'denkt', R: 'krab', kop: [.05, .05, .14] }], ['Pointy', { gez: 'kwartje', R: 'heup', kop: [-.08, 0, 0] }]], { shot: 'sledgedicht', wacht: 1.9, na: .5 }],
    ['held', 'Is this your job? Standing here?', null, { shot: 'heldsledge' }],
    ['sledge', 'Ma said I am too big for inside. So I stand at doors. Doors are never too small to stand at.', [['Ma', { gez: 'denkt', L: 'hang', R: 'krab', kop: [.08, 0, .08] }], ['So I', { gez: 'bot', L: 'over', R: 'over', kop: [0, 0, 0] }], ['Doors', { gez: 'trots', kop: [-.12, 0, 0] }]], { shot: 'sledgedicht', wacht: .8, na: .4 }],
    ['sledge', 'It cries at night. Down there. Then I sing to it.', [['It', { gez: 'denkt', kop: [.12, .10, 0], R: 'borst' }], ['Then', { gez: 'grijns', kop: [.04, 0, .10] }]], { shot: 'sledgedicht', wacht: .6, na: .9 }],
    ['held', 'The pipes cry?', null, { shot: 'heldsledge' }],
    ['sledge', '...Yes. Pipes. Pipes cry.', [['...', { gez: 'kwartje', R: 'krab', kop: [-.06, 0, .10] }], ['Pipes', { gez: 'trots', R: 'over', kop: [-.10, 0, 0] }]], { shot: 'sledgedicht', wacht: 1.4, na: .4 }],
    ['sledge', 'Five locks. Five keys. I know which one is which. It is one of these.', [['Five', { gez: 'bot', R: 'tel' }], ['Five keys', { R: 'twee' }], ['I know', { gez: 'trots', R: 'borst' }], ['It is', { gez: 'leeg', R: 'laag', kop: [.12, .1, .08] }]], { shot: 'sledge', dreun: .7, wacht: .8 }],
    ['kling', 'He is guarding a door, and the door is winning.', null, { shot: 'bult', soort: 'ernst', na: .5 }]
  ],
  don: [
    ['don', 'Take a seat, kid. Not that one. The small one. Smaller.', [['Take', { gez: 'gemeen', kijk: 'held', R: 'open' }], ['Not', { R: 'wijs' }], ['The', { gez: 'trots', R: 'laag' }], ['Smaller', { gez: 'gemeen', lijf: .12 }]], { shot: 'don' }],
    ['don', 'See that sign outside? Definitely Not Here. Since we put it up, not one cop came by. Not one!', [['See', { gez: 'trots', R: 'wijs', lijf: 0 }], ['Definitely', { R: 'hoog' }], ['Since', { R: 'toon', gez: 'gemeen' }], ['Not one!', { doe: 'lach', R: 'dij' }]], { shot: 'dondicht', na: .06 }],
    /* en dan lacht hij keihard: de eigenaar vroeg dat */ ['don', 'HAAA HA HA HA HA HA HA HA!', [['HAAA', { doe: 'schater', R: 'buik', lijf: -.10, kop: [-.03, 0, .07] }], ['HA HA HA HA!', { R: 'dij', lijf: .02, kop: [.05, 0, -.07] }]], { shot: 'donlacht', na: .3 }],
    ['don', 'I came off that ship with nothing but this coat, kid. Now look around. My bar. My street. You know what you never hear on my street? Screaming.', [['I came', { doe: 'stil', gez: 'trots', R: 'borst', kijk: 'held', lijf: 0, kop: [0, 0, 0] }], ['Now', { gez: 'trots', R: 'wijs' }], ['You know', { gez: 'gemeen', R: 'laag', lijf: .12 }], ['Screaming', { gez: 'gemeen', R: 'zak' }]], { shot: 'dondicht' }],
    ['held', 'I heard somebody scream once. Nobody came.', null, { shot: 'helddon', wacht: .8, na: .9 }],
    ['don', '...Who did you lose, kid?', [['...', { gez: 'verveeld', R: 'laag', lijf: .06, kop: [.04, 0, .06] }]], { shot: 'dondicht', wacht: .5 }],
    ['held', 'Everybody.', null, { shot: 'helddon', wacht: .5, na: .9 }],
    ['don', '...Yeah. Me too. That is why I buy pets.', [['...', { gez: 'sip', kijk: 'neer', R: 'borst', kop: [.10, 0, .04] }], ['That', { gez: 'sip', kijk: 'held', kop: [0, 0, 0] }]], { shot: 'dondicht', wacht: .6, na: .6 }],
    ['don', 'Somebody hurt my Betty. Sweetest croc in the sewer. She only bit people she liked.', [['Somebody', { doe: 'stil', gez: 'sip', R: 'borst', kijk: 'neer', kop: [.08, 0, .08] }], ['She', { gez: 'huil', doe: 'traan' }]], { shot: 'dondicht' }],
    ['held', 'Terrible. Who would do that?', null, { shot: 'helddon' }],
    ['don', 'When I find him, I will feed him to... uh... the pipes.', [['When', { gez: 'kwaad', R: 'vuist', kijk: 'held', kop: [0, 0, 0], lijf: .10 }], ['uh', { gez: 'wantrouwig', R: 'open' }], ['the pipes', { gez: 'trots', R: 'wuif' }]], { shot: 'dondicht', dreun: .8, wacht: .8 }],
    ['don', 'So I want a new pet. A big metal spider. We looked everywhere. You seen one?', [['So', { gez: 'verveeld', R: 'open', lijf: 0 }], ['A big', { gez: 'gemeen', R: 'schouders' }], ['You', { gez: 'wantrouwig', R: 'wijs', lijf: .14 }]], { shot: 'dondicht' }],
    ['held', 'A spider? No. Not any more.', null, { shot: 'helddon', na: .7 }],
    ['kling', 'Please stop talking. Please, please stop talking.', null, { shot: 'bult', soort: 'ernst' }],
    ['don', 'I like you, kid. Do not make it a habit.', [['I', { gez: 'lach', R: 'buik' }], ['Do', { gez: 'gemeen', R: 'zak' }]], { shot: 'don', na: .5 }]
  ]
};
// als je er nog een keer heen gaat: los, zonder filmpje
export const NOG = {
  vinnie: [['vinnie', 'Still thirsssty? I do love a brave customer. They never complain for long.', [['Still', { gez: 'verbaasd', kijk: 'held' }], ['They', { gez: 'sluw', kop: [0, 0, .12] }]]], ['vinnie', 'Such a lovely neck you have. I notice necksss.', [['Such', { gez: 'benieuwd', kijk: 'held', nader: .35 }], ['I notice', { gez: 'sluw', nader: .1, kop: [0, 0, -.10] }]]], ['vinnie', 'The glasss is clean. It was the cloth that wasss dirty.', [['The', { kijk: 'glas', L: 'glas', R: 'licht', gez: 'kalm' }], ['It', { gez: 'walging', R: 'poets' }]]]],
  pinch: [['pinch', 'Shh. I am winning.', [['Shh', { gez: 'stoer', R: 'wijs' }]]], ['pinch', 'Do not touch the white one. The white one is mine.', [['Do', { gez: 'schrik', L: 'hap' }], ['The', { gez: 'trots', L: 'heup' }]]]],
  sledge: [['sledge', 'Door is still closed.', [['Door', { gez: 'trots', kop: [-.12, 0, 0] }]]], ['sledge', 'I counted the locks. There is some.', [['I', { gez: 'denkt', R: 'tel' }], ['There', { gez: 'trots', R: 'over' }]]]],
  don: [['don', 'You still here? Good. Most of them run.', [['You', { gez: 'wantrouwig', kijk: 'held' }], ['Good', { gez: 'gemeen' }]]]]
};
export const PRAAT = GESPREK;
export const BINNEN = [['kling', 'I am not here. I am a very quiet cape.', null, { soort: 'ernst', na: .4 }], ['held', 'Capes do not talk.', null, { na: .9 }], ['kling', 'Why is everything crooked?', null, { soort: 'ernst' }], ['held', 'Maybe they like it that way.', null, {}]];
// Kling piept per ongeluk, en jij hoest eroverheen: elke keer slechter
export const HOEST = ['Ahem.', 'Cough. Cough cough.', 'Beep. I mean, cough.'];
// je haalt met je zwaard uit, of je loopt op de bar
export const NIET = { zwaard: ['vinnie', 'What a beautiful blade. Put it away, pleassse, before I have to hold it for you.', [['What', { gez: 'beleefd', kijk: 'held', nader: .1 }], ['Put', { gez: 'dreig', nader: .5 }]]], bar: ['vinnie', 'Off the bar, pleassse. It is the cleanest thing in here. That is the sssad part.', [['Off', { gez: 'verveeld', kijk: 'held' }], ['That', { gez: 'walging' }]]] };
/* wie je ook als laatste spreekt (Vinnie, Pinch of Sledge): jij vraagt wat er echt achter die deur zit, de hele kroeg valt stil, en Sledge schreeuwt het naar zijn baas. Een regel zonder wie is een stil beeld: wat = wat er dan gebeurt (kroegspel.js) */
export const EIND = n => [
  ['held', 'Seriously. What is really behind that door?', null, { shot: 'held' + n, wacht: .5, na: .45 }],
  [null, null, null, { shot: 'allen', wat: 'verstijf', na: 1.5 }],
  ['sledge', 'HEY, BOSS! The kid wants to check on the pipes!', [['HEY', { gez: 'schrik', kijk: 'don', L: 'heup', R: 'heup', kop: [-.14, 0, 0], lijf: [.10, -.18, 0] }], ['The kid', { gez: 'trots', R: 'wijs', L: 'heup', kop: [-.06, 0, .06], lijf: [0, 0, 0] }]], { shot: 'roept', na: .4 }],
  ['don', 'The pipes? What a good kid. Pinch! Open it up.', [['The', { gez: 'wantrouwig', kijk: 'held', R: 'laag', lijf: .06 }], ['What', { gez: 'gemeen', R: 'open' }], ['Pinch', { gez: 'trots', R: 'wijs', lijf: 0 }]], { shot: 'donroept', na: .25 }],
  ['pinch', 'On it, boss!', [['On', { gez: 'stoer', L: 'klaar', R: 'bots', kijk: 'don', kop: [-.06, 0, 0] }]], { shot: 'pinchlint', na: .3 }],
  [null, null, null, { shot: 'sledge', wat: 'pinchLoopt', na: .1 }],
  ['sledge', 'Go speak to the boss. You are free to go now.', [['Go', { gez: 'bot', kijk: 'held', L: 'over', R: 'over', kop: [.04, 0, 0], lijf: [0, 0, 0] }], ['You', { gez: 'trots', kop: [-.10, 0, 0] }]], { shot: 'sledge', na: .5 }]
];
// Pinch moet het lint losmaken. Er zit een haakje aan
export const KNIPT = [
  ['pinch', 'Step back, kid. I am a professional.', [['Step', { gez: 'stoer', L: 'heup', R: 'wijs', kijk: 'held', stoer: 1 }], ['I am', { gez: 'trots', L: 'klaar', R: 'klaar', stoer: 0, kijk: 'lint' }]], { shot: 'lint', na: .15 }],
  [null, null, null, { shot: 'lintdicht', wat: 'knipt', na: 1.75 }],
  ['pinch', '...Oops.', [['...', { gez: 'schrik', L: 'rust', R: 'oog', kijk: 'lint', kop: [.06, 0, .08] }], ['Oops', { gez: 'sip', kijk: 'don' }]], { shot: 'pinchlint', na: .35 }],
  ['don', 'It has a HOOK, you idiot! A hook!', [['It', { gez: 'woest', R: 'vuist', kijk: 'held', lijf: .14 }], ['A hook', { R: 'wijs', gez: 'kwaad' }]], { shot: 'donroept', na: .4 }],
  ['pinch', '...It is open, boss.', [['...', { gez: 'sip', L: 'rust', R: 'rust', kijk: 'don', kop: [.12, 0, .12] }], ['It is', { gez: 'trots', L: 'heup', R: 'klaar', kop: [-.04, 0, -.06] }]], { shot: 'pinchlint', wacht: .25, na: .5 }]
];
// het lint hangt er nog: eerst de anderen
export const VIP = ['don', 'VIPs only, kid. You are barely a P.', [['VIPs', { gez: 'gemeen', kijk: 'held', R: 'wuif' }], ['You', { gez: 'trots', R: 'laag' }]]];
export const RAAD = { eerst: 'Talk to them, one by one. And please, not about me.', don: 'The big one in the back is waiting. Do not say spider. Do not say Betty. Maybe just nod.', rest: 'Somebody here knows something. Keep talking. I will keep beeping. Sorry, I mean keep quiet.' };
// het einde: de grote dreun, en Don vindt je handig
export const KLUS = [['don', 'You look handy, kid. Go take a look at my pipes.', [['You', { gez: 'gemeen', kijk: 'held', R: 'open' }], ['Go', { R: 'wijs', gez: 'trots' }]], { shot: 'dondonker' }], ['held', 'I do not know anything about pipes.', null, { shot: 'helddon' }], ['don', 'Perfect. Neither did the last guy.', [['Perfect', { gez: 'lach' }], ['Neither', { gez: 'gemeen', R: 'zak' }]], { shot: 'dondonker', na: .7 }]];
export const SLOT = { sleutels: ['sledge', 'Wrong key. Wrong key. Wrong key. That is my house key.', []], los: ['sledge', '...Found it.', []], stap: ['sledge', 'Watch your step.', [['Watch', { gez: 'grijns' }]]], welke: ['held', 'What step?', null], val: ['held', 'AAAAAH!', null], pijp: ['kling', 'That was not a pipe! That was NOT a pipe!', null], cape: ['vinnie', 'Such a nice cape. Shame.', [['Such', { gez: 'kalm', kijk: 'glas', L: 'glas', R: 'poets' }], ['Shame', { gez: 'beleefd', kop: [0, 0, .12] }]]] };
