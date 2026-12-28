// Alles wat er in en om de winkel gezegd wordt: Cam Leon (louche, traag, droog, een handelaar), Kling (snel, brutaal, nooit I'm of don't) en de held. Alleen tekst en gebaren, geen spelregels.
// Een regel van Cam: { id, t = de tekst, g = [[vanaf dit woord, wat hij doet (kameleon.js, doe)], ...], na = daarna, k = wat Kling terugzegt [tekst, soort] }. kies(naam) geeft er steeds een andere, tot ze allemaal geweest zijn. De nummers staan ook in docs/delen/winkel.md.
const RUST = { gez: 'rust', L: 'balie', R: 'balie', schouder: 0, kop: [0, 0, 0], lijf: [.06, 0, 0], nek: 0, oogL: null, oogR: null, hebberig: 0 };
const c = (id, t, g = [], k = null, na = RUST) => ({ id, t, g, na, k });
// ---------------- de eerste keer, letterlijk zoals het in het verhaal staat ----------------
export const KENNIS = {
  ding: c('W01', 'Ding! Ground floor. Scrap metal, spare parts... and two idiots.', [['Ding', { gez: 'strak', L: 'balie', R: 'wijsop', kop: [-.04, 0, .06], lijf: [.10, 0, 0] }], ['Ground', { R: 'balie' }], ['Scrap', { gez: 'verkoop', R: 'aanbied', kop: [0, -.06, .06] }], ['spare', { R: 'schouders' }], ['...', { gez: 'denk', R: 'balie', kop: [.06, .04, -.10] }], ['two', { gez: 'sluw', kop: [.04, .06, .08], lijf: [.16, 0, 0] }]]),
  alles: c('W02', "Y'all pressed every last one of 'em again, didn't ya?", [["Y'all", { gez: 'sluw', L: 'balie', R: 'balie', lijf: [.18, 0, 0], kop: [.02, .04, .10] }], ['every', { gez: 'strak', kop: [-.04, 0, -.08] }], ["didn't", { gez: 'sluw', kop: [.06, .06, .12] }]]),
  deur: c('W04', "There's a front door, partner. It's got a handle and everything.", [["There's", { gez: 'zucht', L: 'balie', R: 'wijs', kop: [.02, 0, .06], actie: 'zucht' }], ['partner', { gez: 'strak' }], ["It's", { R: 'aanbied', gez: 'verkoop' }], ['handle', { R: 'keur', kop: [.02, -.04, .08] }], ['everything', { gez: 'sluw', R: 'schouders', schouder: .6 }]]),
  werk: c('W06', "Work. Huh. Now ain't it funny you should ask.", [['Work', { gez: 'denk', L: 'balie', R: 'geld', kop: [-.04, .08, .06] }], ['Huh', { gez: 'sluw', R: 'balie' }], ["Now ain't", { gez: 'geheim', lijf: [.20, 0, 0], kop: [.06, .04, .10] }]]),
  tuin: c('W07', "Now, I got me a little garden. Tomatoes. A swing. Real peaceful.", [['Now', { gez: 'verkoop', L: 'balie', R: 'borst', kop: [0, 0, .06], lijf: [.10, 0, 0] }], ['Tomatoes', { R: 'keur', gez: 'trots' }], ['A swing', { R: 'schouders' }], ['Real', { gez: 'liegen', R: 'aanbied', kop: [-.04, 0, -.08] }]]),
  spin: c('W08', "Anyway! Few spiders in it! ...Small ones. Small-ish.", [['Anyway', { gez: 'schrik', oogL: null, oogR: null, L: 'balie', R: 'stop', kop: [.02, .06, .04], actie: 'schrik' }], ['spiders', { gez: 'liegen', L: 'spin', R: 'spin', kop: [0, 0, 0] }], ['Small ones', { R: 'keur', L: 'balie', gez: 'keur' }], ['Small-ish', { gez: 'bang', L: 'aanbied', R: 'aanbied', kop: [-.04, .08, -.06] }]]),
  tel: c('W10', "I stopped counting. They didn't.", [['I', { gez: 'zucht', L: 'balie', R: 'geld' }], ["They", { gez: 'strak', R: 'balie', kop: [.08, 0, 0], lijf: [.18, 0, 0] }]]),
  klus: c('W11', "Clear 'em out, and we talk business. No questions.", [['Clear', { gez: 'boos', L: 'balie', R: 'wijs', lijf: [.12, 0, 0], kop: [.04, 0, 0] }], ['we talk', { gez: 'sluw', R: 'geld', kop: [0, .04, .10] }], ['No', { gez: 'strak', R: 'stop', kop: [0, 0, 0] }]]),
  naam: c('W100', "Name's Cam Leon. I was on this street before them ships, partner. Sold flowers. Can y'all believe that? Flowers.", [["Name's", { gez: 'trots', L: 'balie', R: 'borst', kop: [-.02, 0, .06], lijf: [.08, 0, 0] }], ['I was', { gez: 'denk', R: 'wijsop', kop: [-.06, .06, .04] }], ['Sold', { gez: 'verkoop', R: 'keur', kop: [.04, 0, -.06] }], ['Can', { gez: 'zucht', R: 'schouders', schouder: .6, kop: [.02, .04, .10] }], ['Flowers.', { gez: 'sip', R: 'balie', schouder: 0 }]]),
  roos: c('W102', "Nobody buys a rose when the sky's on fire. ...So now I sell blades.", [['Nobody', { gez: 'sip', L: 'balie', R: 'balie', kop: [.08, 0, -.06], lijf: [.04, 0, 0] }], ['sky', { R: 'wijsop', kop: [-.08, 0, 0] }], ['...', { gez: 'zucht', R: 'balie', actie: 'zucht' }], ['So now', { gez: 'verkoop', R: 'wijs', kop: [0, 0, .08] }]]),
  dochter: c('W104', "...My little girl. She used to go so high, I couldn't look.", [['...', { gez: 'sip', L: 'balie', R: 'balie', kop: [.14, 0, .04], lijf: [.02, 0, 0], oogL: [0, -.45], oogR: [0, -.45] }], ['She', { gez: 'sip', R: 'borst', kop: [-.04, .04, .08], oogL: [0, .35], oogR: [0, .35] }], ["I couldn't", { gez: 'sip', kop: [.16, -.04, -.04], oogL: [0, -.45], oogR: [0, -.45] }]]), /* zijn twee ogen kijken hier samen dezelfde kant op: dat doet hij anders nooit */
  schommel: c('W107', "And partner... Don't break the swing.", [['And', { gez: 'strak', L: 'balie', R: 'stop', kop: [.04, 0, 0], lijf: [.16, 0, 0] }], ["Don't", { gez: 'sip', R: 'borst', kop: [.08, 0, .06] }]]),
  tomaat: c('W13', "Beautiful. And if the ground makes a noise... that's the tomatoes.", [['Beautiful', { gez: 'verkoop', L: 'wrijf', R: 'wrijf', kop: [.04, 0, .06], lijf: [.10, 0, 0] }], ['And if', { gez: 'geheim', L: 'balie', R: 'fluister', lijf: [.20, 0, 0], kop: [.06, .06, .12] }], ['...', { gez: 'liegen', R: 'balie', kop: [-.04, -.06, 0] }], ['tomatoes', { gez: 'liegen', R: 'schouders', schouder: .8, kop: [-.04, 0, .12] }]])
};
KENNIS.verkocht = c('W48', 'Sold. It stays in the case, though. For its own safety.', [['Sold', { gez: 'verkoop', L: 'wrijf', R: 'wrijf' }], ['It stays', { gez: 'liegen', L: 'balie', R: 'stop' }], ['For its', { gez: 'sluw', R: 'borst' }]]);
/* de vierde (en bij een antwoord de derde) zegt tegen wie Kling het heeft: 'kameleon' is Cam. Staat er niets, dan is het tegen de held */
export const TERUG = { some: ['W03', '...I pressed SOME of them.', 'gewoon', 'kameleon'], werk: ['W05', 'We are looking for work. He swings the sword. I do the thinking.', 'grap', 'kameleon'], tel: ['W09', 'How many is a few?', 'ernst', 'kameleon'], bloem: ['W101', 'What happened to the flowers?', 'ernst', 'kameleon'], wie: ['W103', 'Who is the swing for?', 'gewoon'], held: ['W12', 'Spiders. Fine. We will take care of it.', 'gewoon'], blijft: ['W108', 'The swing stays.', 'gewoon'], weg: ['W14', 'Did he just say the ground makes a noise?', 'ernst'] };

// ---------------- losse regels ----------------
const SOORTEN = {
  binnen: [
    c('W20', "Well, look at that. They found the door.", [['Well', { gez: 'verkoop', R: 'wijs' }], ['door', { gez: 'sluw', R: 'balie' }]], ['It has a handle. And everything.', 'grap', 'kameleon']),
    c('W21', "Well, look who's back. Don't touch nothin'! ...Touchin's extra.", [['Well', { gez: 'verkoop', R: 'aanbied' }], ["Don't", { gez: 'strak', R: 'stop' }], ['extra', { gez: 'sluw', R: 'geld' }]]),
    c('W22', 'Welcome to Cells and Blades. Everything in here is legal after six.', [['Welcome', { gez: 'verkoop', L: 'aanbied', R: 'aanbied' }], ['Everything', { gez: 'liegen', L: 'balie', R: 'borst' }], ['after', { gez: 'geheim', R: 'fluister' }]]),
    c('W23', "Ah. My favorite customers. I say that to anybody who's armed.", [['Ah', { gez: 'verkoop', R: 'aanbied' }], ['I say', { gez: 'sluw', R: 'balie', kop: [.06, .04, .08] }], ['armed', { gez: 'strak', R: 'wijs' }]]),
    c('W24', "Wipe your feet. Not on the rug. The rug's for sale.", [['Wipe', { gez: 'vies', R: 'wijs', kop: [.10, 0, 0] }], ['Not', { gez: 'schrik', R: 'stop' }], ['for sale', { gez: 'verkoop', R: 'geld' }]])
  ],
  avond: [
    c('W25', "We're closed. ...Nah. We're never closed. Come in.", [["We're closed", { gez: 'strak', R: 'stop' }], ['...', { gez: 'denk' }], ['Nah', { gez: 'verkoop', R: 'aanbied' }]]),
    c('W26', "Night prices. Same as the day prices, but I whisper 'em.", [['Night', { gez: 'geheim', R: 'fluister', lijf: [.18, 0, 0] }], ['Same', { R: 'geld' }], ['whisper', { gez: 'sluw', R: 'fluister' }]]),
    c('W27', "Evening. That was a lot of noise from under my garden.", [['Evening', { gez: 'strak' }], ['That was', { gez: 'keur', R: 'pet' }], ['garden', { gez: 'liegen', R: 'schouders' }]], ['That was the tomatoes.', 'grap', 'kameleon'])
  ],
  naspin: [
    c('W28', "Y'all got rid of 'em? Even the big one? ...What big one? I never said nothin'!", [["Y'all", { gez: 'verbaasd', R: 'aanbied' }], ['Even', { gez: 'geheim', R: 'fluister', lijf: [.18, 0, 0] }], ['...', { gez: 'schrik', R: 'stop' }], ['What big', { gez: 'liegen', R: 'schouders', schouder: 1 }]], ['You KNEW?', 'schrik', 'kameleon']),
    c('W109', "The swing's still there. I checked. ...First thing.", [['The', { gez: 'verbaasd', L: 'balie', R: 'borst' }], ['I checked', { gez: 'sip', kop: [.10, 0, .04] }], ['First', { gez: 'zucht', R: 'balie', kop: [.12, 0, -.04] }]], ['We never touched it.', 'gewoon', 'kameleon']),
    c('W29', "My tomatoes say thanks. What's left of 'em.", [['My', { gez: 'sip', R: 'borst' }], ["What's", { gez: 'zucht', R: 'balie', actie: 'zucht' }]]),
    c('W30', "A robot spider? No sir, never, first I hear of it! ...Huh. Under my garden.", [['A robot', { gez: 'verbaasd', L: 'spin', R: 'spin' }], ['No sir', { gez: 'liegen', L: 'balie', R: 'stop', kop: [-.04, 0, .12] }], ['Huh', { gez: 'denk', R: 'pet' }], ['Under', { gez: 'liegen', R: 'schouders' }]])
  ],
  weinig: [
    c('W31', "That's it? My lunch is worth more. And it's flies.", [["That's", { gez: 'beledigd', L: 'bak', R: 'houd' }], ['My lunch', { gez: 'strak', L: 'aanbied' }], ['flies', { gez: 'vies', L: 'bak', actie: 'lik' }]]),
    c('W32', "I'm gonna need a smaller scale.", [["I'm", { gez: 'keur', R: 'keur', L: 'bak' }], ['smaller', { gez: 'zucht', R: 'houd', actie: 'zucht' }]]),
    c('W33', "Small haul, big sword. Somebody ain't bendin' down enough.", [['Small', { gez: 'vies', R: 'houd', L: 'bak' }], ['big', { gez: 'verbaasd', L: 'wijs' }], ['Somebody', { gez: 'sluw', L: 'bak', kop: [.06, .06, .08] }]], ['I tell him that ALL the time.', 'grap', 'kameleon']),
    c('W34', "Rust. Dents. Sadness. I'll take it. As a favor.", [['Rust', { gez: 'vies', R: 'houd', L: 'bak', kop: [.04, -.12, -.06] }], ['Dents', { kop: [.04, .10, .06] }], ['Sadness', { gez: 'sip', L: 'borst' }], ["I'll", { gez: 'strak', L: 'bak', kop: [0, 0, 0] }], ['favor', { gez: 'sluw' }]])
  ],
  veel: [
    c('W35', "Well, well. Where'd you find all that? No. Don't tell me.", [['Well', { gez: 'verbaasd', R: 'houd', L: 'bak' }], ["Where'd", { gez: 'hebberig', hebberig: 1, lijf: [.16, 0, 0] }], ['No', { gez: 'strak', hebberig: 0, L: 'stop' }]]),
    c('W36', "That's a lot of parts. You leave any robots standing?", [["That's", { gez: 'hebberig', hebberig: 1, L: 'bak', R: 'houd' }], ['You leave', { gez: 'keur', hebberig: 0, kop: [.02, .06, .08] }]], ['Two. They were very polite.', 'grap', 'kameleon']),
    c('W37', "Junk. Worthless junk. I'll take all of it.", [['Junk', { gez: 'strak', L: 'bak', R: 'houd', kop: [-.10, .10, 0] }], ['Worth', { gez: 'beledigd', L: 'schouders', kop: [-.12, -.10, .06] }], ["I'll", { gez: 'hebberig', hebberig: 1, L: 'bak', lijf: [.16, 0, 0], kop: [.04, 0, 0] }]])
  ],
  cel: [
    c('W38', "A fuel cell. Still warm. ...I mean, worthless. Twenty five.", [['A fuel', { gez: 'hebberig', hebberig: 1, L: 'bak', R: 'houd' }], ['...', { gez: 'schrik', hebberig: 0, L: 'stop' }], ['I mean', { gez: 'strak', L: 'bak' }], ['Twenty', { gez: 'sluw', L: 'geld' }]])
  ],
  niets: [
    c('W40', "Empty pockets. I know that look. I see it in the mirror.", [['Empty', { gez: 'zucht', R: 'aanbied', actie: 'zucht' }], ['I see', { gez: 'sip', R: 'borst' }]]),
    c('W41', "You wanna sell me air, partner? I got air. It's included.", [['You wanna', { gez: 'beledigd', L: 'schouders', R: 'schouders', schouder: .8 }], ['I got', { gez: 'strak', L: 'balie', R: 'wijsop', schouder: 0 }]]),
    c('W42', 'Come back when you rattle.', [['Come', { gez: 'strak', R: 'wijs' }], ['rattle', { gez: 'sluw', R: 'balie', actie: 'rammel' }]]),
    c('W43', "Nothing? Go hit something. Then come back with the pieces.", [['Nothing', { gez: 'verbaasd', R: 'aanbied' }], ['Go hit', { gez: 'verkoop', R: 'wijs' }], ['pieces', { gez: 'sluw', R: 'geld' }]], ['Finally. Good advice.', 'blij', 'kameleon'])
  ],
  betaald: [
    c('W44', 'There. Count it. Slowly. Somewhere else.', [['There', { gez: 'verkoop' }], ['Slowly', { gez: 'strak' }], ['Somewhere', { gez: 'sluw' }]]),
    c('W45', "Pleasure robbin' you. ...Runnin'! Runnin' a business with you!", [['Pleasure', { gez: 'verkoop' }], ['...', { gez: 'schrik' }], ["Runnin' a", { gez: 'liegen', kop: [0, 0, .12] }]], ['He said robbing.', 'ernst']),
    c('W46', "All yours. Minus the counter fee. ...It's already off.", [['All', { gez: 'verkoop' }], ['Minus', { gez: 'denk' }], ["It's", { gez: 'sluw' }]]),
    c('W47', "Don't spend it all in one place. ...Spend it all in this place.", [["Don't", { gez: 'strak' }], ['...', { gez: 'denk' }], ['Spend it all in this', { gez: 'verkoop', lijf: [.18, 0, 0] }]])
  ],
  lapje: [
    c('W50', "Ah. The eyepatch. Ain't a scanner in this city can read you with that on. Ninety nine million. And change.", [['Ah', { gez: 'verkoop', R: 'aanbied' }], ["Ain't", { gez: 'geheim', R: 'fluister' }], ['Ninety', { gez: 'strak', R: 'wijsop' }], ['And change', { gez: 'sluw', R: 'geld' }]], ['Ninety nine MILLION? For half a pair of glasses?', 'schrik', 'kameleon']),
    c('W51', "You can look. Looking's free till noon.", [['You can', { gez: 'strak', R: 'wijs' }], ["Looking's", { gez: 'sluw', R: 'balie' }]], ['I have one eye. That thing was MADE for me.', 'grap']),
    c('W52', "No discount. I've got two eyes, and I can see you're broke with both of 'em.", [['No', { gez: 'strak', R: 'stop' }], ["I've", { gez: 'keur', R: 'balie' }], ['broke', { gez: 'sluw', kop: [.06, .04, .10] }]]),
    c('W53', "Real leather. Real tech. At that price, I lose money.", [['Real', { gez: 'verkoop', R: 'aanbied' }], ['At that', { gez: 'sip', R: 'borst' }]], ['He is not even blinking. ...Oh. One of them is.', 'gewoon'])
  ],
  koop: [
    c('W54', "...You're serious. Nobody's ever been serious.", [['...', { gez: 'verbaasd' }], ['Nobody', { gez: 'hebberig', hebberig: 1, L: 'wrijf', R: 'wrijf' }]])
  ],
  was: [
    c('W55', "The Shine-O-Matic. For bolts, pans, and... sure. Him too. First spin's free.", [['The Shine', { gez: 'verkoop', R: 'wijs' }], ['...', { gez: 'keur' }], ['First', { gez: 'sluw', R: 'geld' }]]),
    c('W56', "Five bolts a spin. The giggling's free.", [['Five', { gez: 'strak', R: 'geld' }], ['giggling', { gez: 'zucht' }]]),
    c('W57', "Relax. It's mostly a microwave.", [['Relax', { gez: 'verkoop', R: 'aanbied' }], ['mostly', { gez: 'liegen', R: 'schouders' }]])
  ],
  schoon: [
    c('W58', "Look at that. I can see my face in him. Both sides.", [['Look', { gez: 'verbaasd', R: 'wijs' }], ['Both', { gez: 'trots', R: 'pet' }]]),
    c('W59', "Clean. That'll last about as long as my patience.", [['Clean', { gez: 'keur', R: 'keur' }], ["That'll", { gez: 'strak', R: 'balie' }]])
  ],
  geenbout: [
    c('W60', "Five bolts a spin. You've got less than five. That's just math.", [['Five', { gez: 'strak', R: 'geld' }], ["You've", { gez: 'sluw', R: 'wijs' }], ["That's", { gez: 'zucht', R: 'schouders' }]])
  ],
  alglans: [
    c('W61', "Any shinier and he's a mirror. Let him get dirty first.", [['Any', { gez: 'keur', R: 'stop' }], ['Let him', { gez: 'strak', R: 'balie' }]], ['It is called GLOWING. Look it up.', 'grap', 'kameleon'])
  ],
  zwaard: [
    c('W62', "Hey hey hey! ...Blades are for sale, partner. The swingin' ain't.", [['Hey', { gez: 'schrik', L: 'stop', R: 'stop', actie: 'schrik' }], ['Blades', { gez: 'beledigd', L: 'balie', R: 'wijsop' }]]),
    c('W63', "You scratch it, you own it! ...That's how I got the counter.", [['You scratch', { gez: 'boos', R: 'wijs' }], ["That's", { gez: 'zucht', R: 'balie' }]]),
    c('W64', "Put that away! ...You're scarin' the merchandise.", [['Put', { gez: 'beledigd', R: 'stop' }], ['scarin', { gez: 'sip', R: 'borst' }]]),
    c('W65', "Go ahead, hit the wall. It's only holding up nine floors.", [['Go', { gez: 'strak', R: 'aanbied' }], ["It's only", { gez: 'sluw', R: 'wijsop' }]])
  ],
  lang: [
    c('W66', "You buyin', partner? Or are you furniture?", [['You', { gez: 'strak' }], ['furniture', { gez: 'sluw', R: 'wijs' }]]),
    c('W67', "Take your time. I charge rent by the hour.", [['Take', { gez: 'verkoop', R: 'aanbied' }], ['I charge', { gez: 'sluw', R: 'geld' }]]),
    c('W68', "I got an eye on you, partner. Other one's on a break.", [['I got', { gez: 'strak', R: 'wijs' }], ['Other', { gez: 'rust', R: 'balie' }]]),
    c('W69', "Stand there any longer and I'll put a price on you.", [['Stand', { gez: 'keur', R: 'balie' }], ['price', { gez: 'verkoop', R: 'geld' }]], ['He is worth at LEAST twelve bolts.', 'grap', 'kameleon']),
    c('W70', "That creaking? The lift. It does that now. Thanks for that.", [['That', { gez: 'denk', R: 'pet' }], ['Thanks', { gez: 'strak', R: 'balie' }]], ['You are welcome!', 'blij', 'kameleon'])
  ],
  cellen: [
    c('W71', "Sold out. That's the display model. The display's sold too.", [['Sold', { gez: 'strak', R: 'schouders', schouder: .6 }], ['The display', { gez: 'liegen', R: 'balie' }]]),
    c('W72', "Reserved. Don't ask for who. I asked once.", [['Reserved', { gez: 'strak', R: 'stop' }], ['I asked', { gez: 'bang', R: 'pet' }]])
  ],
  messen: [
    c('W73', "Not for amateurs. No offense. You've got amateur elbows.", [['Not', { gez: 'strak', R: 'stop' }], ["You've", { gez: 'keur', R: 'wijs', kop: [.04, .06, .08] }]], ['I have been saying that for WEEKS.', 'grap', 'kameleon']),
    c('W74', "Reserved. For a guy. Big guy. Cries a lot.", [['Reserved', { gez: 'strak' }], ['Big', { gez: 'verbaasd', R: 'wijsop' }], ['Cries', { gez: 'sip', R: 'borst' }]])
  ],
  booster: [
    c('W75', "Not stolen! ...Says so. Right there on the sign.", [['Not', { gez: 'liegen', R: 'schouders', schouder: .7 }], ['Right', { gez: 'verkoop', R: 'wijs' }]], ['Well. If the sign says so.', 'gewoon']),
    c('W76', "Fell off a truck. Truck was flyin', sold out, next!", [['Fell', { gez: 'liegen', R: 'pet' }], ['sold', { gez: 'strak', R: 'stop' }]])
  ],
  achter: [
    c('W77', "Whoa, other side of the counter! ...It's there for a reason, partner. The reason's you.", [['Whoa', { gez: 'schrik', L: 'stop', R: 'stop' }], ["The reason's", { gez: 'strak', L: 'balie', R: 'wijs' }]])
  ],
  loer: [
    c('W83', "Hey, whatcha doin' back there?! ...Take your time, partner.", [['Hey', { gez: 'schrik', L: 'stop', R: 'wijs', kop: [-.04, 0, .06] }], ['Take', { gez: 'verkoop', L: 'balie', R: 'aanbied', kop: [0, 0, .08] }]]),
    c('W84', "I saw that! ...Didn't see what it was. But I saw it.", [['I saw', { gez: 'schrik', R: 'wijs', kop: [-.04, 0, 0] }], ["Didn't", { gez: 'denk', R: 'pet' }], ['But', { gez: 'sluw', R: 'balie' }]]),
    c('W85', 'Hands, hands, hands! ...There we go. Lovely hands.', [['Hands', { gez: 'schrik', L: 'stop', R: 'stop' }], ['There', { gez: 'verkoop', L: 'balie', R: 'aanbied' }]], ['He has two. I have none. I am very trustworthy.', 'grap', 'kameleon']),
    c('W86', 'That one bites! ...Used to. Might still.', [['That', { gez: 'schrik', R: 'stop' }], ['Used', { gez: 'denk', R: 'schouders' }], ['Might', { gez: 'sluw', R: 'balie' }]])
  ],
  klant: [
    c('W78', "Don't stare at him. He's shy. He pays in coins and apologies.", [["Don't", { gez: 'geheim', R: 'fluister', lijf: [.18, 0, 0] }], ['He pays', { gez: 'sluw', R: 'geld' }]])
  ],
  weg: [
    c('W80', "Mind the step. There isn't one. People still fall.", [['Mind', { gez: 'strak', R: 'wijs' }], ['People', { gez: 'zucht', R: 'balie' }]]),
    c('W81', 'Come back richer.', [['Come', { gez: 'verkoop', R: 'aanbied' }]]),
    c('W82', "Door. Handle. See? You're learning.", [['Door', { gez: 'strak', R: 'wijs' }], ["You're", { gez: 'sluw', R: 'balie' }]])
  ]
};
for (const n of ['weinig', 'veel', 'cel']) for (const z of SOORTEN[n]) z.na = null; for (const z of SOORTEN.betaald) z.na = null; /* daar gaat hij zelf verder met geld uittellen */
export const REGELS = SOORTEN;
// ---------------- Kling, los ----------------
export const KLINGS = { was1: ['W90', 'In there? Me? ...Yes. Yes. YES.', 'blij'], was2: ['W91', 'Do NOT tell Don about this.', 'stiekem'], was3: ['W92', 'I am SO shiny. Look at me. LOOK at me!', 'blij'], was4: ['W93', 'Again! Do it again!', 'blij'], lift: ['W94', 'We do not talk about the lift.', 'gewoon'], raad0: ['W95', 'Talk to the lizard. He has work.', 'gewoon'], raad1: ['W96', 'The front door. Then the garden. Then the spiders. I hate this list.', 'gewoon'], raad2: ['W97', 'Sell him the bolts. My pockets are full, and I do not even have pockets.', 'grap'], raad3: ['W98', 'We could look around. Slowly. It annoys him.', 'stiekem'], glans: ['W99', 'My shine is gone. It was beautiful. It was mine.', 'ernst'] };
// een regel van een soort: steeds een andere, tot ze allemaal geweest zijn
const pot = {};
export function kies(soort) { const L = SOORTEN[soort]; if (!pot[soort]?.length) { const laatste = pot[soort + '_']; pot[soort] = L.slice(); if (L.length > 1 && laatste) pot[soort] = pot[soort].filter(z => z !== laatste).concat(laatste); /* de laatste van de vorige ronde komt achteraan */ } const p = pot[soort], i = p.length > 2 ? Math.floor(Math.random() * (p.length - 1)) : 0; return pot[soort + '_'] = p.splice(i, 1)[0]; }
export { RUST };
