// Wat je op het gezicht van de held ziet als hij iets zegt of hoort dat hem raakt. Het hangt aan de zin zelf, dus het werkt in elk gesprek, elke film en elk gevecht. heldgezicht.js maakt er een gezicht van.
// Een gevoel is vier getallen: [verdriet, woede, blij, schrik]. Verdriet 0 tot 1: hij vecht tegen zijn tranen, boven .85 loopt er een traan. Woede: .6 geirriteerd, 1.2 boos, 1.7 woedend, en boven 1.1 gaat zijn mond bij een harde klinker wijd open: alleen voor wat hij schreeuwt. Blij: 0 tot 1 een scheve glimlach, 1.6 lachen met tanden. Schrik: .45 verrast, 1 doodsbang. Een vijfde getal mag: pijn, 0 tot 1.
// Halverwege een zin veranderen: wissel('zin', gevoel, 'woord', gevoel, 'woord', gevoel). Vanaf dat woord, in de maat van zijn stem, is het het volgende gevoel. Zeggen twee plekken dezelfde zin met een ander gevoel, dan mag de plek ervoor: 'kooi|No.'.
// Elke nieuwe zin van de held hoort in GEVOEL, of in NEUTRAAL als zijn gezicht met opzet niets doet. HOORT is wat hij voelt bij wat een ander zegt (alleen waar je hem dan ziet).
const vier = g => [0, 1, 2, 3, 4].map(i => g[i] || 0), sip = (k, ...L) => L.map(t => [t, [k]]), boos = (k, ...L) => L.map(t => [t, [0, k]]), blij = (k, ...L) => L.map(t => [t, [0, 0, k]]), schrik = (k, ...L) => L.map(t => [t, [0, 0, 0, k]]), wissel = (t, ...L) => [t, ...L];
/* van [zin, gevoel, woord, gevoel, ...] naar [[vanaf welke letter, gevoel], ...] */ const maak = L => new Map(L.map(([t, g, ...W]) => { const z = t.slice(t.indexOf('|') + 1), R = [[0, vier(g)]]; for (let i = 0; i < W.length; i += 2) R.push([z.indexOf(W[i], R.at(-1)[0] + 1), vier(W[i + 1])]); return [t, R]; }));
export const GEVOEL = maak([
  // ---- de ontsnapping en het riool ----
  ...boos(1.0, 'Come on, come on!'), ...boos(1.5, 'Shit!'), ...schrik(.4, 'There!', 'Is that safe?'), ...schrik(.35, "Maybe they won't find me down here."), ...schrik(.6, 'Tell me that was your stomach.'),
  wissel('And where do I keep this? It is huge.', [0, .4], 'It is huge', [0, 0, 0, .4]), wissel('Huh. Handy.', [0, 0, 0, .4], 'Handy', [0, 0, .9]),
  ...schrik(.4, 'You lived up there?'), ...schrik(.55, 'What? Who is that?'), wissel('You know those guys?', [0, 0, 0, .45], 'guys', [0, .5]),
  /* de woedende krokodil */ wissel('Oh shit. He remembers me.', [0, 0, 0, .9], 'He remembers', [0, 0, 0, .6]), ...boos(1.05, "That's it. I am done with you.", 'No. More.'), wissel('Oh. I like these.', [0, 0, 0, .45], 'I like', [0, 0, 1.35]),
  // ---- het huis onder de brug: hij begint met een lachje om wie ze waren, en dat zakt weg ----
  ...blij(.6, 'Good.'), wissel('It was our flag. It hung on our balcony.', [.5], 'It hung', [.8]), ...sip(.84, 'My mother. My father. Me.'), wissel('She made it herself. She said a house without a flag is only a box with people in it.', [.3], 'She said', [.15, 0, .9], 'a box', [.8]),
  wissel('She would have fed you. She fed everybody.', [.1, 0, .9], 'everybody', [.6]), wissel('She would not have cared.', [.1, 0, .9], 'cared', [.7]), wissel('He fixed boats. And he sang while he did it. Badly. The whole street knew his songs.', [.3], 'And he sang', [.1, 0, .8], 'Badly', [0, 0, 1.1], 'The whole', [.5], 'his songs', [.84]),
  ...sip(.84, 'It was a normal day.'), ...sip(1, 'I was late for dinner.', 'I screamed. Nobody came.'), wissel('So I took the flag. And I ran. I think I never stopped.', [.8], 'I think', [1]), ...schrik(.5, 'You?'),
  wissel('That girl is alive because of you.', [.5], 'because', [.1, 0, .8]), wissel('You ran. So did I. You can stay here.', [.6], 'You can', [.1, 0, .9]), wissel('One day I go up there, Kling. To that voice. And I am going to ask it why.', [.3, .3], 'To that', [0, .7], 'And I am', [0, .95]),
  // ---- over de daken ----
  wissel('Loud. Everybody was always shouting about something. Soup. Football. Love.', [.1, 0, .6], 'Soup', [0, 0, 1.05], 'Love', [.6]), ...sip(.84, 'Now I miss the shouting.'), ...blij(.9, 'I noticed.'), ...boos(.35, 'Up here, they look down. Nobody ever looks under a bridge.'), ...blij(1.05, 'Best thing that hit me all year.'),
  // ---- de lift, de winkel, de tuin ----
  ...boos(1.7, 'WHAT DID YOU PRESS?!'), ...schrik(1, 'AAAAAAAAAAH!'), wissel('...Are we dead?', [0, 0, 0, .3, .8], 'we dead', [0, 0, 0, .5]), ...sip(.5, 'Who is the swing for?'), ...sip(.6, 'The swing stays.'), wissel('Spiders. Fine. We will take care of it.', [0, .5], 'We will', [0, 0, .9]),
  ...boos(.5, 'Locked.', 'Something in there is awake.'), ...boos(.7, 'I am not going back in there.'),
  // ---- het donker en de webben ----
  ...sip(.35, 'Can we climb back up?'), ...schrik(.45, 'Is that a robot?', 'Did you say something?'), ...schrik(.6, 'What made all this?'), ...sip(.3, 'From where?'), ...blij(.9, 'Better than the taxi.'), wissel('Then where is the mother?', [0, .3], 'the mother', [0, 0, 0, .65]),
  // ---- het gevecht met de robotspin ----
  ['This is for EVERYONE in those cocoons!', [.35, 1.6]], ...boos(.8, 'So you can feel it.', 'Good. Let him drag it.'), ...boos(1.3, 'Not again!'), ...boos(1.7, 'Stay DOWN!', 'Hold STILL!', 'FALL! Why will you not FALL?!', 'Come ON! Is that all you have?!', 'Get OFF me!', 'They were PEOPLE!', 'How many did you take?! HOW MANY?!', 'For ALL of them!', 'AAAAARGH!'),
  /* de robotspin: zijn woede om de kinderen (woederegie.js) */ ...boos(1.7, 'AAAAAAAAARGH!', 'HAAH!', 'RAAAH!', 'GRAAH!', 'HYAAH!', 'AGAIN!', 'MONSTER!', 'They were just KIDS!', 'Do you hear them?! I DO!', 'They only wanted to PLAY!', 'I will tear you APART!'), ...sip(1, 'No... no, no, no.', 'What kind of monster does this?', "It doesn't matter. ...It doesn't matter.", "Let's leave. I want to get out of here."), ['He ate those children from the playground.', [.35, .5]], ['How could you?', [.5, .9]], ['How could you?! Get OUT here!', [0, 1.7]], ["I'm gonna KILL YOU!", [0, 1.8]],
  // ---- omhoog door de mijn ----
  ...blij(1, 'You screamed.', 'He will not like what we did to it.'), wissel('Don. That is what he wanted down here. The spider.', [0, 0, 0, .4], 'That is', [0, .7]), ...boos(.4, 'And if he asks about a spider?'), ...sip(.45, 'Yes.'), wissel('My father used to say: being brave is being scared, and singing anyway.', [.5], 'being brave', [.2, 0, .7], 'and singing', [.1, 0, 1]), wissel('Nobody needs to hear that. I sing like him.', [0, 0, .95], 'I sing', [.6]),
  ...boos(.5, 'It is stuck.', 'Stuck. For good.'), ...boos(.6, 'So. The mobsters.'),
  // ---- 's avonds, op weg naar de bar ----
  ...boos(.8, 'Good. Then we go and ask them.'), ...blij(.9, 'Then you hide under my cape.', 'No.'), ...boos(1.0, 'Nobody is taking you back to any row.'), ...boos(.4, 'Nobody opens. The sign says they are not here.'),
  // ---- de bar ----
  ...boos(.6, 'Capes do not talk.'), ...blij(.9, 'Maybe they like it that way.'), wissel('I will have... nothing. A big glass of nothing.', [0, .5], 'nothing', [0, .3], 'A big', [0, 0, .95]), ...schrik(.35, 'What happened?', 'What is behind it?'), ...boos(1.05, 'Shh, Kling!'),
  wissel('That is... my cough.', [0, 0, 0, .75], 'my cough', [0, 0, 1.1]), wissel('It is a cough. I have a very modern cough.', [0, 0, 0, .5], 'I have', [0, 0, 1.1]), ...schrik(.4, 'Ahem.'), ...schrik(.8, 'Beep. I mean, cough.'), ...schrik(.45, 'And he let you go?'), wissel('Nope. Never. What is a robot?', [0, 0, 0, .55], 'What is', [0, 0, 1.05]),
  ...boos(.5, 'That hole looks like a horn made it.'), ...blij(.9, 'Is this your job? Standing here?'), ...boos(.6, 'The pipes cry?'), wissel('I heard somebody scream once. Nobody came.', [.7], 'Nobody came', [.84]), ...sip(1, 'Everybody.'), wissel('Terrible. Who would do that?', [.5], 'Who would', [0, 0, 0, .55]),
  wissel('A spider? No. Not any more.', [0, 0, 0, .55], 'No.', [0, .2], 'Not any', [0, 0, .9]), ...boos(.8, 'Seriously. What is really behind that door?'), ...schrik(.7, 'I do not know anything about pipes.'), ...schrik(.45, 'What step?'), ...schrik(1, 'AAAAAH!'),
  // ---- de vechtkuil ----
  wissel('...Ow.', [0, .4, 0, 0, 1]), ...boos(.5, 'kooi|Yes.'), wissel('And if I win?', [0, .8], 'I win', [0, .2, 1]), wissel('He is not angry at me. He is angry at all of them.', [.1, 0, 0, .4], 'He is angry', [.6]), ...boos(.9, 'Come on, big guy. One more time.'), ...boos(.8, 'kooi|No.'), wissel('You locked him in a cellar and you laughed at him. He is done. And so am I.', [0, 1.1], 'He is done', [0, .8], 'And so', [.3, .6]), ...blij(1.05, 'I think we did.'),
  ...boos(1.3, 'Not the floor again!'), wissel('Hold on. Hold on. HOLD ON!', [0, 1.05], 'HOLD ON', [0, 1.7]), ...boos(1.7, 'Let me OUT of here!', 'I am not your SHOW!', 'Come ON! Hit me again!')
]);
// met opzet niets: hij zegt het alsof het heel gewoon is, of juist bloedserieus
export const NEUTRAAL = new Set(['Under the bridge.', 'So where are they?', 'I almost missed it.', 'Cough. Cough cough.']);
// wat een ander zegt, en wat dat met hem doet. Alleen waar je dan zijn gezicht ziet, of waar hij er meteen op antwoordt
export const HOORT = maak([
  /* huis */ ...sip(.5, 'And your father?', 'You are not angry with me?'), ...sip(.84, 'You were so small.'), ...sip(.7, 'What happened?'), ...boos(.5, 'There is an intelligence up there, in the ship. It makes the monsters.'), ...blij(1, 'In this stinking hole? ...I would love to.'),
  /* lift en winkel */ ...schrik(1, 'AAAAAAAAAAH!', 'EVERYTHING! I PRESSED EVERYTHING!'), ...boos(.7, 'That one. That one is the fast one.'), ...sip(.6, '...My little girl. She used to go so high, I couldn\'t look.'), ...schrik(.6, 'Nope.'),
  /* tuin: de grond zakt weg */ ...blij(.8, 'See? Clean. Nobody got hurt.'), ...schrik(.45, '...Do not move.'), ...schrik(.7, 'I said do not MOVE!'), ...schrik(1, 'I can fly! Why am I FALLING?!'),
  /* bar en kuil */ ...sip(.84, '...Who did you lose, kid?'), ...sip(.7, '...Yeah. Me too. That is why I buy pets.'), wissel('That is the rhino from the training ground! They made him bigger! WHY would they make him BIGGER?!', [0, 0, 0, .45], 'WHY', [0, 0, 0, .7]), ...boos(.9, 'Well? Finish it!'), wissel('...Thank you.', [.3], 'you', [0, 0, .8]),
  /* de woedende krokodil: eerst zet hij zich schrap, daarna vertrouwt hij het niet */ ...boos(.9, 'Too much?'), ...boos(.5, 'Give me your hands.', 'Trust me.')
]);
const NA = 1.8, NIKS = [0, 0, 0, 0, 0], klem = (x, a, b) => Math.max(a, Math.min(b, x)), /* hoe snel het opkomt, en hoe snel het wegzakt */ OP = [3.6, 5, 6, 15], AF = [3.2, 3.2, 4, 5];
export class HeldGevoel {
  constructor(S) { this.S = S; this.v = [0, 0, 0, 0]; this.wil = NIKS; this.na = 0; this.q = null; this.L = null; }
  // wat hoort er bij deze zin?
  zoek(q) { const t = q.tekst || q.t; return q.wie === 'held' ? GEVOEL.get(this.S.hier?.id + '|' + t) || GEVOEL.get(t) : HOORT.get(t); }
  // een gezicht begint net voor de woorden: de volgende zin van het gesprek (gesprek.js), een halve tel van tevoren. De stilte voor de eerste zin hoort er helemaal bij
  straks() { const G = this.S.praten; if (!G?.L || G.q && G.uit_ === undefined) return null; const na = G.uit_ !== undefined, z = na ? G.L[G.i + 1] : G.zin; return z?.t && (G.i === 0 && !na || (na ? G.uit_ + (z.wacht || 0) : G.rust) < .45) ? this.zoek(z) : null; }
  // elk beeld een keer. Geeft [verdriet, woede, blij, schrik]. Na de laatste zin blijft het nog even op zijn gezicht staan, alleen verbaasd kijkt niemand zo lang
  stap(dt) {
    const P = this.S.praat, s = this.straks(); let q = P?.van?.('held') || null; if (!q && P?.nu && P.nu.wie !== 'held' && HOORT.has(P.nu.tekst)) q = P.nu;
    if (s) { this.wil = s[0][1]; this.na = NA; this.q = this.L = null; }
    else if (q) { if (q !== this.q) { this.q = q; this.L = this.zoek(q); } this.wil = NIKS; if (this.L) for (const [i, g] of this.L) if (q.n >= i) this.wil = g; this.na = NA; if (this.wil[4] && this.S.fig) /* pijn: zoals bij een klap (figuur.js) */ this.S.fig.au = Math.max(this.S.fig.au || 0, .22 * this.wil[4]); }
    else if (this.na > 0) { this.na -= dt; if (this.na <= 0) { this.wil = NIKS; this.q = this.L = null; } }
    const d = klem(dt, 0, .1); for (let i = 0; i < 4; i++) { const w = !q && !s && i === 3 && this.na < NA - .5 ? 0 : this.wil[i], op = w > this.v[i]; this.v[i] += (w - this.v[i]) * (1 - Math.exp(-(op ? i === 1 ? OP[1] + 9 * klem(w / 1.2, 0, 1) : OP[i] : AF[i]) * d)); if (!w && this.v[i] < .002) this.v[i] = 0; } return this.v;
  }
}
