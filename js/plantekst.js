// Alles wat er in de klas van Don gezegd wordt (plek 'plan'). Een zin: [wie, zin, gebaren]. gebaren = [vanaf welk woord, wat hij dan doet], met dezelfde namen als in kooitekst.js en kroegtekst.js.
// De nummers en hoe de zinnen klinken staan in docs/delen/missie.md: DM, PM, SM, VM, HM en KM 1 tot 39, en 122. Verander je hier een zin, dan verliest hij straks zijn stem.
// kijk = een naam uit PUNT in planspel.js: held, don, pinch, sledge, vinnie, bord (waar het om gaat op het plan), kaart, deur. Dons rechterhand houdt een hengel vast: 'stokwijs' wijst ermee, 'stokgrond' zet hem als een staf op de grond, 'stokrust' legt hem over zijn schouder. Die houdingen, en 'vraag' (Pinch), 'schrijf', 'vinger' en 'tafel' (Sledge) en 'over' (Vinnie), staan in EIGEN in planspel.js.
import { nog } from './gezichtja.js';
const NUL = [0, 0, 0];
export const RUST = {
  don: { gez: 'gemeen', L: 'sigrust', R: 'stokgrond', kop: [.06, 0, 0], lijf: 0, kijk: 'held' },
  pinch: { gez: 'trots', L: 'blad', R: 'blad', kop: [-.05, 0, 0], lijf: [.05, 0], stoer: 0, kijk: 'don' },
  sledge: { gez: 'denkt', L: 'tafel', R: 'schrijf', kop: [.24, 0, .06], lijf: [.12, 0, 0], kijk: 'papier' },
  vinnie: { gez: 'verveeld', L: 'over', R: 'horloge', nader: 0, om: 0, lijf: [-.24, 0, .12], kop: [0, 0, .06], kijk: 'don' }
};
export const Z = {
  // ---------------- de les ----------------
  /* zijn eigen begin (30 december): Don wijst met zijn stok naar jou, en Pinch moet de lichten doen */ DM161: ['don', 'So youuu wanted a job.', [['So', { gez: 'gemeen', R: 'stokwijs', wijs: 'held', L: 'sigrust', lijf: .06, kop: [.04, 0, .04], kijk: 'held' }], ['wanted', { gez: 'trots', lijf: .12, kop: [.06, 0, -.05] }]]],
  DM162: ['don', 'Listen closely. Vinnie, do the blinds.', [['Listen', { gez: 'gemeen', R: 'stokgrond', L: 'sigrust', lijf: .18, kop: [.08, 0, 0], kijk: 'held' }], ['closely', { gez: 'wantrouwig', lijf: .22, kop: [.10, 0, .05] }], ['Vinnie', { gez: 'verveeld', R: 'stokwijs', wijs: 'vinnie', lijf: .04, kop: [0, 0, 0], kijk: 'vinnie' }]]],
  DM172: ['don', 'Pinch! Lights!', [['Pinch', { gez: 'woest', R: 'stokwijs', wijs: 'pinch', L: 'vuist', lijf: .14, kop: [-.02, 0, 0], kijk: 'pinch', rood: .5 }], ['Lights', { gez: 'woest', lijf: .22, kop: [.05, 0, 0], rood: .8, tril: .3 }]]],
  /* hij schrikt wakker, en salueert (planpinch.js) */ PM240: ['pinch', 'Yes, boss!', [['Yes', { gez: 'stoer', L: 'blad', R: 'groet', kop: [-.12, 0, -.06], lijf: [-.12, 0], kijk: 'don', stoer: 1, snel: 2 }], ['boss', { gez: 'trots', kop: [-.16, 0, -.04], lijf: [-.04, 0] }]]],
  /* en af en toe een harde tik op het bord */ DM163: ['don', 'This is veeery important.', [['This', { gez: 'woest', R: 'stokwijs', L: 'sigrust', lijf: .02, kop: [0, 0, 0], kijk: 'bord' }], ['important', { gez: 'gemeen', lijf: .16, kop: [.06, 0, .06], kijk: 'held' }]]],
  DM164: ['don', 'And this is veeery important. It is not a potato.', [['And this', { gez: 'woest', R: 'stokwijs', L: 'sigrust', kop: [.02, 0, 0], kijk: 'bord' }], ['It is not', { gez: 'wantrouwig', R: 'stokgrond', lijf: .18, kop: [.10, 0, -.06], kijk: 'held' }], ['potato', { gez: 'gemeen', lijf: .22, kop: [.12, 0, .05] }]]],
  /* ---------------- voor de les: je loopt nog rond ---------------- */ DM170: ['don', 'Sit down, kid. You are late.', [['Sit', { gez: 'verveeld', L: 'sigrust', R: 'stokwijs', wijs: 'bank', kijk: 'held', kop: [.06, 0, 0] }], ['You are', { gez: 'wantrouwig', kop: [.08, 0, .08] }]]],
  SM165: ['sledge', 'Look at him. The boss is sooo good at these things.', [['Look', { gez: 'lach', L: 'tafel', R: 'tafel', lijf: [.04, 0, 0], kop: [-.06, 0, .06], kijk: 'don' }], ['The boss', { gez: 'trots', R: 'duimweg', lijf: [-.08, 0, 0], kop: [-.12, 0, 0], kijk: 'held' }]]],
  HM166: ['held', 'At what things?'],
  SM167: ['sledge', '...Standing in front of a board.', [['...', { gez: 'denkt', R: 'tafel', kop: [.02, 0, .12], kijk: 'don' }], ['Standing', { gez: 'trots', lijf: [-.10, 0, 0], kop: [-.14, 0, 0], kijk: 'don' }]]],
  /* je komt samen met Vinnie boven (kroegboven.js), en hij meldt je aan */ VM194: ['vinnie', 'Here he isss, bosss. Only ssslightly dented.', [['Here', { gez: 'beleefd', L: 'rug', R: 'bied', kijk: 'don', nader: 0, kop: [.06, 0, .08] }], ['Only', { gez: 'sluw', kijk: 'held', R: 'rug', kop: [0, 0, -.10] }]]],
  VM168: ['vinnie', 'Sssit, my friend. The sssooner he ssstarts, the sssooner it isss over.', [['Sssit', { gez: 'verveeld', R: 'schouder', kijk: 'held', kop: [0, 0, .08] }], ['The sssooner', { gez: 'walging', R: 'das', kijk: 'don', kop: [-.04, 0, -.08] }]]],
  PM169: ['pinch', 'I got a job today! A big one! Nobody wants to tell me what it is!', [['I got', { gez: 'wauw', L: 'loop', R: 'loop', kop: [-.12, 0, 0], kijk: 'held' }], ['A big', { gez: 'trots', L: 'hap', R: 'hap', stoer: 1 }], ['Nobody', { gez: 'stoer', L: 'klein', R: 'klein', kop: [-.06, 0, .12], stoer: 0 }], /* heel even twijfelt hij: hij is het aas */ ['what it', { gez: nog('pinch', 'denkt', 'dom'), kop: [.02, 0, .16] }]]],
  KM171: ['kling', 'Psst. Sit down. The tiny one is yours.'],
  HM02: ['held', 'Is that supposed to be me?'],
  VM03: ['vinnie', 'I drew the cape. The foldsss took me an hour.', [['I drew', { gez: 'beleefd', R: 'borst', kijk: 'held', kop: [0, 0, .10] }], ['The foldsss', { gez: 'proeft', R: 'toppen', kijk: 'bord', kop: [-.06, 0, -.10], nader: .15 }]]],
  DM04: ['don', 'Step one. Pinch walks up to the police drones, and he does something stupid.', [['Step', { gez: 'gemeen', R: 'stokrust', L: 'sigwijs', lijf: .16, kop: [.06, 0, .03], kijk: 'held', rood: 0, tril: 0 }], ['Pinch', { gez: 'vies', R: 'stokwijs', L: 'sigrust', lijf: 0, kop: [0, 0, .05], kijk: 'bord' }], ['and he', { gez: 'gemeen', lijf: .12, kop: [.08, 0, -.05], kijk: 'pinch' }], ['stupid', { gez: 'lach', lijf: .18, kop: [.05, 0, .06] }]]],
  PM05: ['pinch', 'I been training for this my whole life, boss!', [['I been', { gez: 'wauw', L: 'loop', R: 'loop', kop: [-.08, 0, 0], kijk: 'don' }], ['my whole', { gez: 'trots', L: 'wijs', R: 'hap', /* de camera staat rechts van hem: met die schaar omhoog zie je zijn gezicht niet */ kop: [-.12, 0, .08], stoer: 1 }]]],
  DM06: ['don', 'Step two. The drones grab him. Step three. They call the ship, and the ship comes to pick him up.', [['Step two', { gez: 'kwaad', R: 'stokwijs', L: 'sigrust', kop: NUL, lijf: 0, kijk: 'bord' }], ['Step three', { gez: 'verbaasd', L: 'open', lijf: .14, kop: [-.02, 0, .04], kijk: 'held' }], ['They call', { gez: 'wantrouwig', lijf: .20, kop: [.08, 0, -.05] }], ['and the', { gez: 'gemeen', L: 'sigrust', lijf: 0, kop: NUL, kijk: 'bord' }], ['pick him', { gez: 'lach', lijf: .10, kop: [.05, 0, 0], kijk: 'pinch' }]]],
  PM07: ['pinch', 'Question, boss. It says "bait" on my head. What is bait?', [['Question', { gez: 'dom', L: 'vraag', R: 'rust', kop: [-.10, 0, .06], kijk: 'don', stoer: 0 }], ['It says', { gez: 'dom', L: 'wijs', kijk: 'bord', kop: [-.14, 0, 0] }], ['What is', { gez: 'wauw', L: 'wrijf', kijk: 'don', kop: [-.06, 0, .16] }]]],
  DM08: ['don', 'That is the most important part, Pinch.', [['That', { gez: 'trots', R: 'stokgrond', L: 'borst', lijf: .04, kop: [.12, 0, .12], kijk: 'pinch' }], ['Pinch', { gez: 'gemeen', kop: [.12, 0, .05] }]]],
  PM09: ['pinch', 'I am the most important part!', [['I am', { gez: 'wauw', L: 'klein', R: 'klein', kop: [-.12, 0, 0], kijk: 'don' }], ['important', { gez: 'trots', L: 'hap', R: 'hap', kop: [-.16, 0, .08], stoer: 1 }]]],
  SM10: ['sledge', 'Boss. Is this on the test?', [['Boss', { gez: 'denkt', L: 'tafel', R: 'vinger', lijf: [0, 0, .04], kop: [.04, 0, 0], kijk: 'don' }], ['test', { gez: 'bot', kop: [.05, 0, .10] }]]],
  DM11: ['don', 'There is no test, Sledge!', [['There', { gez: 'woest', R: 'stokrust', L: 'vuist', lijf: .12, kop: [.08, 0, 0], kijk: 'sledge', rood: .8, tril: .5 }], ['Sledge', { gez: 'woest', lijf: .16, rood: 1 }]]],
  SM12: ['sledge', '...I studied.', [['I studied', { gez: nog('sledge', 'gekwetst', 'sip'), L: 'tafel', R: 'laagneer', lijf: [.12, 0, 0], kop: [.12, 0, .10], kijk: null }]]],
  DM13: ['don', 'Step four. You, kid. You shoot that ship out of the sky.', [['Step', { gez: 'wantrouwig', R: 'stokrust', L: 'sigrust', lijf: .12, kop: [.04, 0, 0], kijk: 'held', rood: 0, tril: 0 }], ['You, kid', { gez: 'gemeen', R: 'stokwijs', wijs: 'held', lijf: .20, kop: [.06, 0, .05], kijk: 'held' }], ['You shoot', { gez: 'woest', R: 'stokwijs', lijf: 0, kop: NUL, kijk: 'bord' }]]],
  HM14: ['held', 'With what?'],
  DM15: ['don', 'With the biggest gun on this side of the canal. We built it ourselves. It is already up there, on a roof.', [['With', { gez: 'trots', R: 'stokwijs', L: 'open', lijf: -.05, kop: [-.10, 0, 0], kijk: 'bord' }], ['We built', { gez: 'trots', L: 'borst', kop: [-.12, 0, .06], kijk: 'held' }], ['It is', { gez: 'lach', R: 'stokgrond', L: 'hoog', kop: [-.14, 0, 0], kijk: 'held' }], ['on a roof', { gez: 'trots', L: 'sigrust', kop: [-.06, 0, 0] }]]],
  HM16: ['held', 'Which roof?'],
  DM17: ['don', '...Sledge. Which roof?', [['...Sledge', { gez: 'wantrouwig', lijf: .06, kop: [.12, 0, 0], kijk: 'sledge' }], ['Which', { gez: 'wantrouwig', lijf: .12, kop: [.10, 0, .10] }]]],
  SM18: ['sledge', 'The one with the gun on it.', [['The one', { gez: 'trots', L: 'tafel', R: 'duimweg', lijf: [-.10, 0, 0], kop: [-.14, 0, 0], kijk: 'don' }], ['gun', { gez: 'grijns', kop: [-.12, 0, .08] }]]],
  /* het idee van de eigenaar: Pinch heeft het gebouw gekozen. Het is niet het hoogste, hij stond er alleen vlak voor (hij ziet geen diepte: dat komt terug bij het neerstorten) */
  PM159: ['pinch', 'I picked the building, boss! The tallest one in the whole city!', [['I picked', { gez: 'wauw', L: 'vraag', R: 'loop', kop: [-.10, 0, 0], kijk: 'don', stoer: 0 }], ['The tallest', { gez: 'trots', L: 'wijs', R: 'hap', kop: [-.18, 0, .08], stoer: 1 }]]],
  DM160: ['don', 'It is not the tallest one, Pinch. You were just standing very close to it.', [['It is not', { gez: 'verveeld', R: 'stokgrond', L: 'sigrust', lijf: .04, kop: [.12, 0, .06], kijk: 'pinch' }], ['You were', { gez: 'wantrouwig', lijf: .08, kop: [.10, 0, -.08] }]]],
  VM19: ['vinnie', 'There isss a map, my friend. I did not draw the map.', [['There', { gez: 'verveeld', R: 'schouder', kijk: 'held', kop: [0, 0, .06] }], ['I did not', { gez: 'walging', R: 'das', kijk: 'kaart', kop: [0, 0, -.14] }]]],
  HM20: ['held', 'You work for them. Why do you want their ship down?'],
  SM21: ['sledge', 'The boss calls them every night. They never call back.', [['The boss', { gez: 'sip', L: 'tafel', R: 'laagneer', lijf: [.06, -.12, 0], kop: [-.14, 0, .08], kijk: 'held' }], ['They never', { gez: 'sip', kop: [-.08, 0, .14] }]]],
  DM22: ['don', 'SLEDGE!', [['SLEDGE', { gez: 'woest', R: 'stokwijs', wijs: 'sledge', L: 'vuist', lijf: .20, kop: [.05, 0, 0], kijk: 'sledge', rood: 1, tril: 1 }]]],
  DM23: ['don', 'That is my business, kid. Yours is a bucket of bolts. A full one.', [['That', { gez: 'sip', L: 'sigrust', R: 'zak', lijf: .05, kop: [.16, 0, 0], kijk: 'neer', rood: 0, tril: 0 }], ['kid', { gez: 'rust', kijk: 'held', kop: [.12, 0, .04] }], ['Yours', { gez: 'gemeen', L: 'sigwijs', lijf: .14, kop: [.10, 0, -.04] }], ['A full', { gez: 'trots', L: 'sigrust', lijf: .10, kop: [.10, 0, .08] }]]],
  HM24: ['held', 'Full to the top.'],
  DM25: ['don', 'To the top. Don Smolder never breaks a deal.', [['To the', { gez: 'trots', lijf: .30, kop: [.04, 0, 0], kijk: 'held' }], ['never', { gez: 'lach', L: 'borst', kop: [-.04, 0, .10] }]]],
  DM26: ['don', 'Class dismissed. Pinch, go be bait.', [['Class', { gez: 'verveeld', L: 'sigrust', R: 'wuif', lijf: 0, kop: [-.06, 0, 0], kijk: 'held' }], ['Pinch', { gez: 'gemeen', R: 'wuif', L: 'sigwijs', kop: [.05, 0, 0], kijk: 'pinch' }]]],
  PM27: ['pinch', 'On it, boss!', [['On it', { gez: 'trots', L: 'hap', R: 'loop', kop: [-.10, 0, 0], lijf: [-.04, 0], kijk: 'don', stoer: 1 }]]],
  /* tegen de deurpost (planpinch.js) */ PM241: ['pinch', 'Ow!', [['Ow', { gez: 'sip', L: 'kopwrijf', R: 'loop', kijk: null, stoer: 0, snel: 1 }]]],
  /* de kaart hangt achterin: Study the map (leesKaart) */ DM242: ['don', 'And you, kid. Study the map. My gun is on there. Somewhere.', [['And you', { gez: 'gemeen', L: 'sigrust', R: 'laag', lijf: .10, kop: [.06, 0, .04], kijk: 'held', rood: 0, tril: 0 }], ['Study', { gez: 'verveeld', R: 'wijs', lijf: .06, kop: [0, 0, 0], kijk: 'kaart' }], ['Somewhere', { gez: 'wantrouwig', kop: [.08, 0, .10] }]]],
  // ---------------- alleen met Kling, en de slechte kaart ----------------
  KM28: ['kling', 'Are they gone? I heard everything. That is the worst plan I ever heard.'],
  HM29: ['held', 'It is a full bucket of bolts, Kling. That is half a house.'],
  KM30: ['kling', 'It is one of theirs, you know. From up there.'],
  HM31: ['held', 'Then we bring one down here. So they can see how it feels.'],
  KM32: ['kling', 'Is this the map? Or did somebody sneeze?'],
  HM33: ['held', 'That is the canal. I think. And that is... a potato?'],
  KM34: ['kling', 'That is us. Look, X marks the spot! And there. And there. There are eleven.'],
  HM35: ['held', 'What does it say under it?'],
  KM36: ['kling', 'It says: on one of the roofs.'],
  HM37: ['held', 'How many roofs are there?'],
  KM38: ['kling', 'All of them.'],
  KM39: ['kling', 'Do not worry. I have a very good nose for roofs. Follow me!'],
  KM122: ['kling', 'Look at the other board. There has to be a map.']
};
// hoe Kling en de held het zeggen (de soort van praat.js). De mobsters hebben hun eigen soort
export const HOE = { KM171: 'ernst', KM28: 'ernst', KM30: 'ernst', KM32: 'grap', KM34: 'blij', KM36: 'ernst', KM38: 'ernst', KM39: 'blij' };
// de twee gesprekken nadat de mobsters weg zijn
export const SAMEN = ['KM28', 'HM29', 'KM30', 'HM31'];
export const KAART = ['KM32', 'HM33', 'KM34', 'HM35', 'KM36', 'HM37', 'KM38', 'KM39'];
