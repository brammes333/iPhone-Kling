// Alles wat er in en om de winkel gezegd wordt: Cam Leon (louche, traag, droog, een handelaar), Kling (snel, brutaal, nooit I'm of don't) en de held. Alleen tekst en gebaren, geen spelregels.
// Wat zijn handen erbij doen staat in winkelhand.js (GEBAAR), per nummer: hier dus alleen zijn gezicht, hoofd en lijf.
// Een regel van Cam: { id, t = de tekst, g = [[vanaf dit woord, wat hij doet (kameleon.js, doe)], ...], na = daarna, k = wat Kling terugzegt [tekst, soort] }. kies(naam) geeft er steeds een andere, tot ze allemaal geweest zijn. De nummers staan ook in docs/delen/winkel.md.
const RUST = { gez: 'rust', L: 'balie', R: 'balie', schouder: 0, kop: [0, 0, 0], lijf: [.06, 0, 0], nek: 0, oogL: null, oogR: null, hebberig: 0 };
const c = (id, t, g = [], k = null, na = RUST) => ({ id, t, g, na, k });
// ---------------- de eerste keer, letterlijk zoals het in het verhaal staat ----------------
export const KENNIS = {
  ding: c('W01', 'Ground floor. Scrap metal, spare parts... and two idiots.', [['Ground', { gez: 'strak', kop: [-.04, 0, .06], lijf: [.10, 0, 0] }], ['Scrap', { gez: 'verkoop', kop: [0, -.06, .06] }], ['...', { gez: 'denk', kop: [.06, .04, -.10] }], ['two', { gez: 'sluw', kop: [.04, .06, .08], lijf: [.16, 0, 0] }]]),
  alles: c('W02', "Y'all pressed every last one of 'em again, didn't ya?", [["Y'all", { gez: 'sluw', lijf: [.18, 0, 0], kop: [.02, .04, .10] }], ['every', { gez: 'strak', kop: [-.04, 0, -.08] }], ["didn't", { gez: 'sluw', kop: [.06, .06, .12] }]]),
  deur: c('W04', "There's a front door, partner. It's got a handle and everything.", [["There's", { gez: 'zucht', kop: [.02, 0, .06], actie: 'zucht' }], ['partner', { gez: 'strak' }], ["It's", { gez: 'verkoop' }], ['handle', { kop: [.02, -.04, .08] }], ['everything', { gez: 'sluw', schouder: .6 }]]),
  werk: c('W06', "Work. Huh. Now ain't it funny you should ask.", [['Work', { gez: 'denk', kop: [-.04, .08, .06] }], ['Huh', { gez: 'sluw' }], ["Now ain't", { gez: 'geheim', lijf: [.20, 0, 0], kop: [.06, .04, .10] }]]),
  tuin: c('W07', "I still got my garden. Roses. Tomatoes. And a swing in the back. Real peaceful.", [['I still', { gez: 'verkoop', kop: [0, 0, .06], lijf: [.10, 0, 0] }], ['Roses', { gez: 'trots' }], ['And a', { gez: 'sip', kop: [.04, 0, -.04] }], ['Real', { gez: 'liegen', kop: [-.04, 0, -.08] }]]),
  spin: c('W08', "Anyway! Few spiders in it! ...Small ones. Small-ish.", [['Anyway', { gez: 'schrik', oogL: null, oogR: null, kop: [.02, .06, .04], actie: 'schrik' }], ['spiders', { gez: 'liegen', kop: [0, 0, 0] }], ['Small ones', { gez: 'keur' }], ['Small-ish', { gez: 'bang', kop: [-.04, .08, -.06] }]]),
  tel: c('W10', "I stopped counting. They didn't.", [['I', { gez: 'zucht' }], ["They", { gez: 'strak', kop: [.08, 0, 0], lijf: [.18, 0, 0] }]]),
  klus: c('W11', "Clear 'em out, and we talk business. No questions.", [['Clear', { gez: 'boos', lijf: [.12, 0, 0], kop: [.04, 0, 0] }], ['we talk', { gez: 'sluw', kop: [0, .04, .10] }], ['No', { gez: 'strak', kop: [0, 0, 0] }]]),
  naam: c('W100', "Name's Cam Leon. I was on this street before them ships, partner. Sold flowers. Can y'all believe that? Flowers.", [["Name's", { gez: 'trots', kop: [-.02, 0, .06], lijf: [.08, 0, 0] }], ['I was', { gez: 'denk', kop: [-.06, .06, .04] }], ['Sold', { gez: 'verkoop', kop: [.04, 0, -.06] }], ['Can', { gez: 'zucht', schouder: .6, kop: [.02, .04, .10] }], ['Flowers.', { gez: 'sip', schouder: 0 }]]),
  roos: c('W102', "Nobody buys a rose when the sky's on fire. ...So now I sell blades.", [['Nobody', { gez: 'sip', kop: [.08, 0, -.06], lijf: [.04, 0, 0] }], ['sky', { kop: [-.08, 0, 0] }], ['...', { gez: 'zucht', actie: 'zucht' }], ['So now', { gez: 'verkoop', kop: [0, 0, .08] }]]),
  dochter: c('W104', "...My little girl. She used to go so high, I couldn't look.", [['...', { gez: 'sip', kop: [.14, 0, .04], lijf: [.02, 0, 0], oogL: [0, -.45], oogR: [0, -.45] }], ['She', { gez: 'sip', kop: [-.04, .04, .08], oogL: [0, .35], oogR: [0, .35] }], ["I couldn't", { gez: 'sip', kop: [.16, -.04, -.04], oogL: [0, -.45], oogR: [0, -.45] }]]), /* zijn twee ogen kijken hier samen dezelfde kant op: dat doet hij anders nooit */
  straat: c('W117', "Then every kid on the street came to play. ...Been real quiet lately.", [['Then', { gez: 'verkoop', schouder: 0, kop: [-.05, .06, .07], lijf: [.05, 0, 0], oogL: [.20, .30], oogR: [.20, .30] }], ['...', { gez: 'sip', kop: [.08, .02, -.03], lijf: [.02, 0, 0], oogL: [0, -.25], oogR: [0, -.25] }], ['Been', { gez: 'bang', kop: [.09, -.10, -.05], oogL: [-.45, -.12], oogR: [-.45, -.12] }]]), /* de speeltuin van de hele straat (de eigenaar, 31 december 2026): zo snap je in de webkamer en bij de spin wie daar hangen. Eerst ziet hij het voor zich, dan wordt het ongemakkelijk: hij hoort elke nacht iets onder die tuin */
  schommel: c('W107', "And partner... Don't break the swing.", [['And', { gez: 'strak', kop: [.04, 0, 0], lijf: [.16, 0, 0] }], ["Don't", { gez: 'sip', kop: [.08, 0, .06] }]]),
  tomaat: c('W13', "Beautiful. And if the ground makes a noise... that's the tomatoes.", [['Beautiful', { gez: 'verkoop', kop: [.04, 0, .06], lijf: [.10, 0, 0] }], ['And if', { gez: 'geheim', lijf: [.20, 0, 0], kop: [.06, .06, .12] }], ['...', { gez: 'liegen', kop: [-.04, -.06, 0] }], ['tomatoes', { gez: 'liegen', schouder: .8, kop: [-.04, 0, .12] }]])
};
KENNIS.verkocht = c('W48', 'Sold. It stays in the case, though. For its own safety.', [['Sold', { gez: 'verkoop' }], ['It stays', { gez: 'liegen' }], ['For its', { gez: 'sluw' }]]);
/* de vierde (en bij een antwoord de derde) zegt tegen wie Kling het heeft: 'kameleon' is Cam. Staat er niets, dan is het tegen de held */
export const TERUG = { some: ['W03', '...I pressed SOME of them.', 'gewoon', 'kameleon'], werk: ['W05', 'We are looking for work. He swings the sword. I do the thinking.', 'grap', 'kameleon'], tel: ['W09', 'How many is a few?', 'ernst', 'kameleon'], bloem: ['W101', 'What happened to the flowers?', 'ernst', 'kameleon'], wie: ['W103', 'Who is the swing for?', 'gewoon'], held: ['W12', 'Spiders. Fine. We will take care of it.', 'gewoon'], blijft: ['W108', 'The swing stays.', 'gewoon'], weg: ['W14', 'Did he just say the ground makes a noise?', 'ernst'] };
// ---------------- 's avonds, na de robotspin: jullie vertellen Cam dat zijn tuin veilig is, en hij betaalt (verslag in winkelspel.js). Hij wist het, en dan is het even echt ----------------
export const VERSLAG = {
  groot: c('W28', "Y'all got rid of 'em? Even the big one? ...What big one? I never said nothin'!", [["Y'all", { gez: 'verbaasd' }], ['Even', { gez: 'geheim', lijf: [.18, 0, 0] }], ['...', { gez: 'schrik' }], ['What big', { gez: 'liegen', schouder: 1 }]], ['You KNEW?', 'schrik', 'kameleon']),
  nooit: c('W30', "A robot spider? No sir, never, first I hear of it! ...Huh. Under my garden.", [['A robot', { gez: 'verbaasd' }], ['No sir', { gez: 'liegen', kop: [-.04, 0, .12] }], ['Huh', { gez: 'denk' }], ['Under', { gez: 'liegen' }]]),
  radio: c('W112', "...I heard it, partner. Every night. I just kept turnin' the radio up.", [['...', { gez: 'sip', schouder: 0, kop: [.15, 0, .04], lijf: [.02, 0, 0], oogL: [0, -.45], oogR: [0, -.45] }], ['Every', { gez: 'sip', kop: [.09, .04, -.05], oogL: [0, .35], oogR: [0, .35] }], ['I just', { gez: 'sip', kop: [.17, -.04, .03], oogL: [0, -.45], oogR: [0, -.45] }]], null, { gez: 'sip', kop: [.17, -.04, .03] }), /* zijn twee ogen kijken hier samen dezelfde kant op, net als bij zijn dochtertje */
  schommel: c('W109', "The swing's still there. I checked. ...First thing.", [['The', { gez: 'verbaasd', kop: [0, 0, 0], oogL: null, oogR: null }], ['I checked', { gez: 'sip', kop: [.10, 0, .04] }], ['First', { gez: 'zucht', kop: [.12, 0, -.04] }]], ['We never touched it.', 'gewoon', 'kameleon']),
  tomaat: c('W29', "My tomatoes say thanks. What's left of 'em.", [['My', { gez: 'sip' }], ["What's", { gez: 'zucht', actie: 'zucht' }]]),
  geld: c('W114', "And a deal's a deal. Sixty bolts. ...Don't tell nobody I'm honest.", [['And', { gez: 'strak', kop: [-.02, 0, .06], lijf: [.08, 0, 0] }], ['Sixty', { gez: 'zucht', kop: [.04, 0, -.06], actie: 'zucht' }], ['...', { gez: 'geheim', lijf: [.20, 0, 0], kop: [.06, .06, .12] }]], null, null) /* daarna telt hij het geld uit */
};
/* wat de held hem vertelt */ export const HELDZEGT = { spin: ['W110', 'A robot spider, Cam. The size of your shop.', 'gewoon'], webben: ['W111', 'There were people in those webs, Cam. Kids.', 'gewoon'], stil: ['W113', 'Turn it off tonight. It is quiet down there now.', 'gewoon'] };

// ---------------- losse regels ----------------
const SOORTEN = {
  binnen: [
    c('W20', "Well, look at that. They found the door.", [['Well', { gez: 'verkoop' }], ['door', { gez: 'sluw' }]], ['It has a handle. And everything.', 'grap', 'kameleon']),
    c('W21', "Well, look who's back. Don't touch nothin'! ...Touchin's extra.", [['Well', { gez: 'verkoop' }], ["Don't", { gez: 'strak' }], ['extra', { gez: 'sluw' }]]),
    c('W22', 'Welcome to Cells and Blades. Everything in here is legal after six.', [['Welcome', { gez: 'verkoop' }], ['Everything', { gez: 'liegen' }], ['after', { gez: 'geheim' }]]),
    c('W23', "Ah. My favorite customers. I say that to anybody who's armed.", [['Ah', { gez: 'verkoop' }], ['I say', { gez: 'sluw', kop: [.06, .04, .08] }], ['armed', { gez: 'strak' }]]),
    c('W24', "Wipe your feet. Not on the rug. The rug's for sale.", [['Wipe', { gez: 'vies', kop: [.10, 0, 0] }], ['Not', { gez: 'schrik' }], ['for sale', { gez: 'verkoop' }]])
  ],
  avond: [
    c('W25', "We're closed. ...Nah. We're never closed. Come in.", [["We're closed", { gez: 'strak' }], ['...', { gez: 'denk' }], ['Nah', { gez: 'verkoop' }]]),
    c('W26', "Night prices. Same as the day prices, but I whisper 'em.", [['Night', { gez: 'geheim', lijf: [.18, 0, 0] }], ['whisper', { gez: 'sluw' }]]),
    c('W27', "Evening. That was a lot of noise from under my garden.", [['Evening', { gez: 'strak' }], ['That was', { gez: 'keur' }], ['garden', { gez: 'liegen' }]], ['That was the tomatoes.', 'grap', 'kameleon'])
  ],
  weinig: [
    c('W31', "That's it? My lunch is worth more. And it's flies.", [["That's", { gez: 'beledigd' }], ['My lunch', { gez: 'strak' }], ['flies', { gez: 'vies', actie: 'lik' }]]),
    c('W32', "I'm gonna need a smaller scale.", [["I'm", { gez: 'keur' }], ['smaller', { gez: 'zucht', actie: 'zucht' }]]),
    c('W33', "Small haul, big sword. Somebody ain't bendin' down enough.", [['Small', { gez: 'vies' }], ['big', { gez: 'verbaasd' }], ['Somebody', { gez: 'sluw', kop: [.06, .06, .08] }]], ['I tell him that ALL the time.', 'grap', 'kameleon']),
    c('W34', "Rust. Dents. Sadness. I'll take it. As a favor.", [['Rust', { gez: 'vies', kop: [.04, -.12, -.06] }], ['Dents', { kop: [.04, .10, .06] }], ['Sadness', { gez: 'sip' }], ["I'll", { gez: 'strak', kop: [0, 0, 0] }], ['favor', { gez: 'sluw' }]])
  ],
  veel: [
    c('W35', "Well, well. Where'd you find all that? No. Don't tell me.", [['Well', { gez: 'verbaasd' }], ["Where'd", { gez: 'hebberig', hebberig: 1, lijf: [.16, 0, 0] }], ['No', { gez: 'strak', hebberig: 0 }]]),
    c('W36', "That's a lot of parts. You leave any robots standing?", [["That's", { gez: 'hebberig', hebberig: 1 }], ['You leave', { gez: 'keur', hebberig: 0, kop: [.02, .06, .08] }]], ['Two. They were very polite.', 'grap', 'kameleon']),
    c('W37', "Junk. Worthless junk. I'll take all of it.", [['Junk', { gez: 'strak', kop: [-.10, .10, 0] }], ['Worth', { gez: 'beledigd', kop: [-.12, -.10, .06] }], ["I'll", { gez: 'hebberig', hebberig: 1, lijf: [.16, 0, 0], kop: [.04, 0, 0] }]])
  ],
  cel: [
    c('W38', "A fuel cell. Still warm. ...I mean, worthless. Twenty five.", [['A fuel', { gez: 'hebberig', hebberig: 1 }], ['...', { gez: 'schrik', hebberig: 0 }], ['I mean', { gez: 'strak' }], ['Twenty', { gez: 'sluw' }]])
  ],
  niets: [
    c('W40', "Empty pockets. I know that look. I see it in the mirror.", [['Empty', { gez: 'zucht', actie: 'zucht' }], ['I see', { gez: 'sip' }]]),
    c('W41', "You wanna sell me air, partner? I got air. It's included.", [['You wanna', { gez: 'beledigd', schouder: .8 }], ['I got', { gez: 'strak', schouder: 0 }]]),
    c('W42', 'Come back when you rattle.', [['Come', { gez: 'strak' }], ['rattle', { gez: 'sluw', actie: 'rammel' }]]),
    c('W43', "Nothing? Go hit something. Then come back with the pieces.", [['Nothing', { gez: 'verbaasd' }], ['Go hit', { gez: 'verkoop' }], ['pieces', { gez: 'sluw' }]], ['Finally. Good advice.', 'blij', 'kameleon'])
  ],
  betaald: [
    c('W44', 'There. Count it. Slowly. Somewhere else.', [['There', { gez: 'verkoop' }], ['Slowly', { gez: 'strak' }], ['Somewhere', { gez: 'sluw' }]]),
    c('W45', "Pleasure robbin' you. ...Runnin'! Runnin' a business with you!", [['Pleasure', { gez: 'verkoop' }], ['...', { gez: 'schrik' }], ["Runnin' a", { gez: 'liegen', kop: [0, 0, .12] }]], ['He said robbing.', 'ernst']),
    c('W46', "All yours. Minus the counter fee. ...It's already off.", [['All', { gez: 'verkoop' }], ['Minus', { gez: 'denk' }], ["It's", { gez: 'sluw' }]]),
    c('W47', "Don't spend it all in one place. ...Spend it all in this place.", [["Don't", { gez: 'strak' }], ['...', { gez: 'denk' }], ['Spend it all in this', { gez: 'verkoop', lijf: [.18, 0, 0] }]])
  ],
  lapje: [
    c('W50', "Ah. The eyepatch. Ain't a scanner in this city can read you with that on. Ninety nine million. And change.", [['Ah', { gez: 'verkoop' }], ["Ain't", { gez: 'geheim' }], ['Ninety', { gez: 'strak' }], ['And change', { gez: 'sluw' }]], ['Ninety nine MILLION? For half a pair of glasses?', 'schrik', 'kameleon']),
    c('W51', "You can look. Looking's free till noon.", [['You can', { gez: 'strak' }], ["Looking's", { gez: 'sluw' }]], ['I have one eye. That thing was MADE for me.', 'grap']),
    c('W52', "No discount. I've got two eyes, and I can see you're broke with both of 'em.", [['No', { gez: 'strak' }], ["I've", { gez: 'keur' }], ['broke', { gez: 'sluw', kop: [.06, .04, .10] }]]),
    c('W53', "Real leather. Real tech. At that price, I lose money.", [['Real', { gez: 'verkoop' }], ['At that', { gez: 'sip' }]], ['He is not even blinking. ...Oh. One of them is.', 'gewoon'])
  ],
  koop: [
    c('W54', "...You're serious. Nobody's ever been serious.", [['...', { gez: 'verbaasd' }], ['Nobody', { gez: 'hebberig', hebberig: 1 }]])
  ],
  was: [
    c('W55', "The Shine-O-Matic. For bolts, pans, and... sure. Him too. First spin's free.", [['The Shine', { gez: 'verkoop' }], ['...', { gez: 'keur' }], ['First', { gez: 'sluw' }]]),
    c('W56', "Five bolts a spin. The giggling's free.", [['Five', { gez: 'strak' }], ['giggling', { gez: 'zucht' }]]),
    c('W57', "Relax. It's mostly a microwave.", [['Relax', { gez: 'verkoop' }], ['mostly', { gez: 'liegen' }]])
  ],
  schoon: [
    c('W58', "Look at that. I can see my face in him. Both sides.", [['Look', { gez: 'verbaasd' }], ['Both', { gez: 'trots' }]]),
    c('W59', "Clean. That'll last about as long as my patience.", [['Clean', { gez: 'keur' }], ["That'll", { gez: 'strak' }]])
  ],
  geenbout: [
    c('W60', "Five bolts a spin. You've got less than five. That's just math.", [['Five', { gez: 'strak' }], ["You've", { gez: 'sluw' }], ["That's", { gez: 'zucht' }]])
  ],
  alglans: [
    c('W61', "Any shinier and he's a mirror. Let him get dirty first.", [['Any', { gez: 'keur' }], ['Let him', { gez: 'strak' }]], ['It is called GLOWING. Look it up.', 'grap', 'kameleon'])
  ],
  zwaard: [
    c('W62', "Hey hey hey! ...Blades are for sale, partner. The swingin' ain't.", [['Hey', { gez: 'schrik', actie: 'schrik' }], ['Blades', { gez: 'beledigd' }]]),
    c('W63', "You scratch it, you own it! ...That's how I got the counter.", [['You scratch', { gez: 'boos' }], ["That's", { gez: 'zucht' }]]),
    c('W64', "Put that away! ...You're scarin' the merchandise.", [['Put', { gez: 'beledigd' }], ['scarin', { gez: 'sip' }]]),
    c('W65', "Go ahead, hit the wall. It's only holding up nine floors.", [['Go', { gez: 'strak' }], ["It's only", { gez: 'sluw' }]])
  ],
  lang: [
    c('W66', "You buyin', partner? Or are you furniture?", [['You', { gez: 'strak' }], ['furniture', { gez: 'sluw' }]]),
    c('W67', "Take your time. I charge rent by the hour.", [['Take', { gez: 'verkoop' }], ['I charge', { gez: 'sluw' }]]),
    c('W68', "I got an eye on you, partner. Other one's on a break.", [['I got', { gez: 'strak' }], ['Other', { gez: 'rust' }]]),
    c('W69', "Stand there any longer and I'll put a price on you.", [['Stand', { gez: 'keur' }], ['price', { gez: 'verkoop' }]], ['He is worth at LEAST twelve bolts.', 'grap', 'kameleon']),
    c('W70', "That creaking? The lift. It does that now. Thanks for that.", [['That', { gez: 'denk' }], ['Thanks', { gez: 'strak' }]], ['You are welcome!', 'blij', 'kameleon'])
  ],
  cellen: [
    c('W71', "Sold out. That's the display model. The display's sold too.", [['Sold', { gez: 'strak', schouder: .6 }], ['The display', { gez: 'liegen' }]]),
    c('W72', "Reserved. Don't ask for who. I asked once.", [['Reserved', { gez: 'strak' }], ['I asked', { gez: 'bang' }]])
  ],
  messen: [
    c('W73', "Not for amateurs. No offense. You've got amateur elbows.", [['Not', { gez: 'strak' }], ["You've", { gez: 'keur', kop: [.04, .06, .08] }]], ['I have been saying that for WEEKS.', 'grap', 'kameleon']),
    c('W74', "Reserved. For a guy. Big guy. Cries a lot.", [['Reserved', { gez: 'strak' }], ['Big', { gez: 'verbaasd' }], ['Cries', { gez: 'sip' }]])
  ],
  booster: [
    c('W75', "Not stolen! ...Says so. Right there on the sign.", [['Not', { gez: 'liegen', schouder: .7 }], ['Right', { gez: 'verkoop' }]], ['Well. If the sign says so.', 'gewoon']),
    c('W76', "Fell off a truck. Truck was flyin', sold out, next!", [['Fell', { gez: 'liegen' }], ['sold', { gez: 'strak' }]])
  ],
  achter: [
    c('W77', "Whoa, other side of the counter! ...It's there for a reason, partner. The reason's you.", [['Whoa', { gez: 'schrik' }], ["The reason's", { gez: 'strak' }]])
  ],
  loer: [
    c('W83', "Hey, whatcha doin' back there?! ...Take your time, partner.", [['Hey', { gez: 'schrik', kop: [-.04, 0, .06] }], ['Take', { gez: 'verkoop', kop: [0, 0, .08] }]]),
    c('W84', "I saw that! ...Didn't see what it was. But I saw it.", [['I saw', { gez: 'schrik', kop: [-.04, 0, 0] }], ["Didn't", { gez: 'denk' }], ['But', { gez: 'sluw' }]]),
    c('W85', 'Hands, hands, hands! ...There we go. Lovely hands.', [['Hands', { gez: 'schrik' }], ['There', { gez: 'verkoop' }]], ['He has two. I have none. I am very trustworthy.', 'grap', 'kameleon']),
    c('W86', 'That one bites! ...Used to. Might still.', [['That', { gez: 'schrik' }], ['Used', { gez: 'denk' }], ['Might', { gez: 'sluw' }]])
  ],
  klant: [
    c('W78', "Don't stare at him. He's shy. He pays in coins and apologies.", [["Don't", { gez: 'geheim', lijf: [.18, 0, 0] }], ['He pays', { gez: 'sluw' }]])
  ],
  weg: [
    c('W80', "Mind the step. There isn't one. People still fall.", [['Mind', { gez: 'strak' }], ['People', { gez: 'zucht' }]]),
    c('W81', 'Come back richer.', [['Come', { gez: 'verkoop' }]]),
    c('W82', "Door. Handle. See? You're learning.", [['Door', { gez: 'strak' }], ["You're", { gez: 'sluw' }]])
  ]
};
for (const n of ['weinig', 'veel', 'cel']) for (const z of SOORTEN[n]) z.na = null; for (const z of SOORTEN.betaald) z.na = null; /* daar gaat hij zelf verder met geld uittellen */
export const REGELS = SOORTEN;
// ---------------- Kling, los ----------------
export const KLINGS = { was1: ['W90', 'In there? Me? ...Yes. Yes. YES.', 'blij'], was2: ['W91', 'Do NOT tell Don about this.', 'stiekem'], was3: ['W92', 'I am SO shiny. Look at me. LOOK at me!', 'blij'], was4: ['W93', 'Again! Do it again!', 'blij'], lift: ['W94', 'We do not talk about the lift.', 'gewoon'], raad0: ['W95', 'Talk to the lizard. He has work.', 'gewoon'], raad1: ['W96', 'The front door. Then the garden. Then the spiders. I hate this list.', 'gewoon'], raad2: ['W97', 'Sell him the bolts. My pockets are full, and I do not even have pockets.', 'grap'], raad3: ['W98', 'We could look around. Slowly. It annoys him.', 'stiekem'], raad4: ['W115', 'Talk to the lizard.', 'gewoon'] /* het begin van W95 (STUKJE in stemmen.js) */, glans: ['W99', 'My shine is gone. It was beautiful. It was mine.', 'ernst'] };
// een regel van een soort: steeds een andere, tot ze allemaal geweest zijn
const pot = {};
export function kies(soort) { const L = SOORTEN[soort]; if (!pot[soort]?.length) { const laatste = pot[soort + '_']; pot[soort] = L.slice(); if (L.length > 1 && laatste) pot[soort] = pot[soort].filter(z => z !== laatste).concat(laatste); /* de laatste van de vorige ronde komt achteraan */ } const p = pot[soort], i = p.length > 2 ? Math.floor(Math.random() * (p.length - 1)) : 0; return pot[soort + '_'] = p.splice(i, 1)[0]; }
export { RUST };
