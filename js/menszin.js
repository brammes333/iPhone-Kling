// Wat de mensen in de stad zeggen (gebruikt door stadmens.js). Altijd bang of verdrietig, klein en menselijk, nooit uitleg en nooit iets verklappen. Kling praat snel en droog, en nooit met 'I'm' of 'don't'.
// wie = de soort uit SOORT in mensvorm.js, m = wanneer: '' altijd, 'middag', 'avond', of 'na' (na de robotspin). hoe = zo zegt hij het (voor de stem later). g = zijn gebaren. k = wat Kling erachteraan zegt, met zijn stemming ks (tegen die mens, of met kn: 'held' tegen de held). t2 = een tweede zin van dezelfde of van het kind (wie2).
export const ZIN = [
  { id: 'lang1', wie: 'lang', m: '', t: 'Keep your voice down. They listen at the windows.', hoe: 'fluistert, kijkt omhoog', g: ['mond', null], kop: -.35 },
  { id: 'lang2', wie: 'lang', m: '', t: 'My whole street left in one night. I was in the bath.', hoe: 'vlak, nog steeds verbaasd', g: ['wring', 'wring'], k: 'Saved by soap. I respect that.', ks: 'grap' },
  { id: 'lang3', wie: 'lang', m: '', t: 'I still put out two plates. I know. I know.', hoe: 'zacht, schaamt zich', g: ['wring', 'wring'], k: 'I would eat with him. I cannot eat. But I would sit there.', kn: 'held', ks: 'ernst' },
  { id: 'lang4', wie: 'lang', m: 'middag', t: 'Those ships never look down. We used to wave. Nobody waves now.', hoe: 'moe, kijkt naar de lucht', g: [null, 'wijs'], kop: -.6 },
  { id: 'lang5', wie: 'lang', m: 'avond', t: 'Forty flats in this block. I count three lights.', hoe: 'fluistert, telt', g: [null, 'wijs'], kop: -.45 },
  { id: 'lang6', wie: 'lang', m: 'na', t: 'Two nights without screaming. I don\'t trust it. I sleep in my shoes.', hoe: 'argwanend, doodmoe', g: ['wring', 'wring'] },
  { id: 'rond1', wie: 'rond', m: '', t: 'It\'s mostly sawdust, this bread. Take a bit, you look thin.', hoe: 'lief, haar stem breekt', g: [null, 'pak'], k: 'Sawdust. That explains the crunch.', ks: 'grap' },
  { id: 'rond2', wie: 'rond', m: '', t: 'Have you seen a dog? Brown, one ear. He answers to Biscuit. He used to.', hoe: 'hoopvol, en dan niet meer', g: [null, 'mond'], k: 'Biscuit is a very good name. I hope he is somewhere warm.', ks: 'ernst' },
  { id: 'rond3', wie: 'rond', m: '', t: 'I still cook for six. There\'s one of me.', hoe: 'probeert te lachen, lukt niet', g: [null, 'oog'] },
  { id: 'rond4', wie: 'rond', m: 'middag', t: 'Don\'t stand so close, dear. One they leave alone. Two, they notice.', hoe: 'gehaast, bang', g: [null, 'weer'], k: 'We are three. I will hover a bit further away.', ks: 'schrik' },
  { id: 'rond5', wie: 'rond', m: 'avond', t: 'The lamp\'s nearly empty. After that it\'s just me and the stairs.', hoe: 'heel klein stemmetje', g: [null, 'dicht'] },
  { id: 'rond6', wie: 'rond', m: 'na', t: 'I heard a child laugh yesterday. I had to sit down for a while.', hoe: 'snikt bijna', g: [null, 'oog'], k: 'Laughing is allowed again? Good. I have material.', ks: 'blij' },
  { id: 'zak1', wie: 'zak', m: '', t: 'It\'s not stealing. They\'re not coming back for it. They\'re not coming back.', hoe: 'verdedigt zich, en hoort dan wat hij zegt', g: ['touw', 'weer'], k: 'He is carrying a whole street on his back.', kn: 'held', ks: 'ernst' },
  { id: 'zak2', wie: 'zak', m: '', t: 'There\'s a footprint in my kitchen. It\'s bigger than my kitchen.', hoe: 'trilt, kijkt om', g: ['touw', 'wijs'], k: 'I did not need to know that. Did you need to know that?', kn: 'held', ks: 'schrik' },
  { id: 'zak3', wie: 'zak', m: '', t: 'I called the police. They asked for the address, and then they hung up.', hoe: 'bitter, zacht', g: ['touw', null], k: 'Rude. And I know rude.', ks: 'gewoon' },
  { id: 'zak4', wie: 'zak', m: 'middag', t: 'Every door I knock on is open. That\'s the worst part.', hoe: 'fluistert', g: ['touw', 'mond'] },
  { id: 'zak5', wie: 'zak', m: 'avond', t: 'Not in the dark. Whatever you want, not in the dark. Please.', hoe: 'smeekt', g: ['weer', 'weer'] },
  { id: 'zak6', wie: 'zak', m: 'na', t: 'I found my neighbour\'s keys. I\'m keeping them for him. You never know.', hoe: 'durft bijna te hopen', g: ['touw', 'dicht'], k: 'Keep them. I like that plan.', ks: 'blij' },
  { id: 'stok1', wie: 'stok', m: '', t: 'The train used to stop here. Now it doesn\'t even slow down.', hoe: 'oud, schudt zijn hoofd', g: [null, null], k: 'A train that does not stop is just a very loud wall.', ks: 'grap' },
  { id: 'stok2', wie: 'stok', m: '', t: 'I was born in that house. The one with no front.', hoe: 'kijkt ernaar, slikt', g: ['wijs', null] },
  { id: 'stok3', wie: 'stok', m: '', t: 'My son said he\'d be back on Thursday. He didn\'t say which one.', hoe: 'droog, en dan stil', g: ['dicht', null], k: 'I count days very well. I will not tell him the number.', kn: 'held', ks: 'ernst' },
  { id: 'stok4', wie: 'stok', m: 'middag', t: 'These knees can\'t run, boy. So I stand still and hope.', hoe: 'hijgt, trilt', g: ['dicht', null] },
  { id: 'stok5', wie: 'stok', m: 'avond', t: 'Go home, lad. If you\'ve still got one, go home.', hoe: 'dringend, hees', g: ['weer', null], k: 'We are working on the home part.', ks: 'gewoon' },
  { id: 'stok6', wie: 'stok', m: 'na', t: 'The ground stopped shaking. I can hear my clock again. It\'s lonely, a clock.', hoe: 'zacht', g: ['mond', null] },
  { id: 'ouder1', wie: 'ouder', m: '', t: 'We\'re not here. Please. You never saw us.', hoe: 'smeekt, trekt het kind dichterbij', g: [null, 'weer'], k: 'Saw who? I am very good at this.', ks: 'gewoon' },
  { id: 'ouder2', wie: 'ouder', m: '', t: 'She asks when school starts again. What am I supposed to tell her?', hoe: 'fluistert, zodat het kind het niet hoort', g: [null, 'mond'], k: 'I could teach her. I know nine ways to explode.', ks: 'grap' },
  { id: 'ouder3', wie: 'ouder', m: '', t: 'We\'re leaving tomorrow. We\'ve been leaving since spring.', hoe: 'uitgeput', g: [null, 'oog'] },
  { id: 'ouder4', wie: 'ouder', m: 'middag', t: 'Come on, sweetheart. Don\'t stare at the sword.', hoe: 'gespannen, probeert rustig te klinken', g: [null, 'weer'], t2: 'Is he a bad one?', wie2: 'kind', hoe2: 'het kind, nieuwsgierig', k: 'He is a good one. Mostly. Eat your vegetables.', ks: 'blij' },
  { id: 'ouder5', wie: 'ouder', m: 'avond', t: 'Don\'t look at it, love. Look at your shoes. Just your shoes.', hoe: 'fluistert snel', g: [null, null] },
  { id: 'ouder6', wie: 'ouder', m: 'na', t: 'She slept all night. I sat there waiting for it to go wrong.', hoe: 'opgelucht, maar gelooft het niet', g: [null, 'oog'] }
];
// wat ze roepen als ze ervandoor gaan. Kort, en niet elke keer
/* v = een vrouw (rond, ouder): elke kreet hoort bij een stem, want een opname wordt op de tekst opgezocht */ export const GIL = [{ id: 'gil1', t: 'Please! I have nothing!' }, { id: 'gil2', t: 'No, no, no, no!', v: true }, { id: 'gil3', t: 'Not again!' }, { id: 'gil4', t: 'Stay back! Please!', v: true }];
// wat Kling zegt als hij ze ziet, een keer per bezoek aan de stad
export const KLING = { zien: ['Look, a person! Walk slowly. They break easily.', 'gewoon'], weg: ['And gone. You have a very scary walk.', 'grap'], slaan: ['Do not swing at people! There are only about nine left!', 'schrik'], avond: ['Somebody with a lamp. Brave. Or out of milk.', 'grap'] };
