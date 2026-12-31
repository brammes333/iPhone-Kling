// Wat Kling zegt als je het pauzemenu opent (klingtv.js): elke keer iets anders, om en om een geheugensteuntje voor een move en een feitje over een personage. Los van three.js.
// Alleen wat je al kent: ken(c) zegt of je zover bent. Nooit iets verklappen over wie of wat nog komt, en nooit iets over de verborgen grap van Don Smolder. Feitjes horen bij het verhaal (geen grappen over het oog van Pinch).
const NAAM = 'kling-tips-1', KENT = 'kling-kent-1';
// zo heet een knop op de controller, het toetsenbord en het scherm. In een zin: {spring}, {slaan}, ...
const WOORD = { spring: ['Cross', 'Space', 'Jump'], slaan: ['R2', 'right-click', 'Attack'] }, NR = { pad: 0, toets: 1, touch: 2 };
const FASE = ['ren', 'muis', 'gang', 'vleermuis', 'baasgang', 'baas', 'klaar'];
// c: ver = de hoeveelste fase, weet(id) = die uitleg van Kling heb je gehad, m = hoeveel meter je al gehad hebt (kaart.js), kent(wie) = die ben je tegengekomen
const na = f => c => c.ver > FASE.indexOf(f), of = (...L) => c => L.some(f => f(c)), weet = id => c => c.weet(id), kent = w => c => c.kent(w), verder = m => c => c.m > m, stad = c => c.kent('stad'), riool = f => c => !stad(c) && f(c); /* wat alleen in het riool helpt, zegt hij in de stad niet meer */
// een tekst, of een per soort besturing: [controller, toetsenbord, vingers]
export const MOVES = [
  ['dubbel', of(weet('dubbel'), verder(150)), ['Too far to jump? Cross, and Cross again in the air.', 'Too far to jump? Space, and Space again in the air.', 'Too far to jump? Press Jump again while you are in the air.']],
  ['dreun', of(weet('dreun'), na('muis')), 'Surrounded? {spring}, {spring}, {slaan}. The slam hits everything around you.'],
  ['dash', riool(of(weet('dash'), verder(44))), ['Keep hitting Square and even the water cannot keep up with you.', 'Keep hitting Shift and even the water cannot keep up with you.', 'Keep dashing and even the water cannot keep up with you.']],
  ['sprint', of(weet('sprint'), na('baasgang')), ['Press L3 while you run and you sprint. Every dash makes you faster, up to three.', 'Press V while you run and you sprint. Every dash makes you faster, up to three.', 'One dash while you run and you sprint. Every dash after that makes you faster, up to three.']],
  ['stop', of(weet('sprint'), na('baasgang')), 'Let go of everything in a sprint and you slide to a stop. Very stylish.'],
  ['rol', of(weet('rol'), verder(100)), ['Low pipe ahead? Press Circle and roll right under it.', 'Low pipe ahead? Press C and roll right under it.', 'Low pipe ahead? Press Roll. Your head will thank you.']],
  ['ruim', of(weet('slaan'), verder(125)), '{slaan} while you run at full speed: one flat swing, and the way is clear.'],
  ['ring', of(weet('ring'), c => c.ver > 2), ['On a green ring, swing with the left stick. Jump when you fly up.', 'On a green ring, swing with W, A, S and D. Jump when you fly up.', 'Tap a green ring to swing on it. Jump when you fly up.']],
  ['muur', of(weet('afzet'), c => c.ver > 2), 'Narrow shaft? Jump at one wall, then push off to the other. All the way up.'],
  ['rondje', of(weet('gooi'), c => c.ver > 2), ['Before you throw, spin it once. Big circles with the left stick. Or it just drops on your toes.', 'Before you throw, spin it once. Circle with W, D, S, A. Or it just drops on your toes.', 'Before you throw, spin it once. Circle your left thumb. Or it just drops on your toes.']],
  ['blok', of(weet('blok'), c => c.ver > 2), ['Press R1 at the very last moment and a shot flies right back.', 'Press G at the very last moment and a shot flies right back.', 'Block at the very last moment and a shot flies right back.']],
  ['kant', of(weet('blok'), c => c.ver > 2), 'Blocking only works on the side you are looking at. So look at the angry thing.'],
  ['focus', of(weet('vang'), na('vleermuis')), ['Focus first, then hook. L1, then L2. You will miss a lot less.', 'Focus first, then hook. Click the wheel, then E. You will miss a lot less.', 'Tap a monster and your eyes stay on it. Tap it again and you hook it.']],
  ['vang', of(weet('vang'), na('vleermuis')), 'Hook a bat, then {slaan} when it gets close. It comes to your sword by itself.'],
  ['plat', of(weet('vang'), na('vleermuis')), 'Hook a rat or a bat, let it hang next to you, then {slaan}. Flat as a coin.'],
  ['zink', riool(kent('kroko')), 'Do not stand on one heap too long. It sinks. And then so do you.'],
  ['mond', riool(kent('kroko')), 'Mouth shut? Keep the bomb. Mouth open? Throw. Then hit him while he is lying there.'],
  ['pakket', riool(kent('kroko')), 'Less than half your life left with Robo Croc? Look for the med kit. You only get one.'],
  ['stunrol', of(weet('stun'), kent('stunbom')), 'Aim the stun bomb at the floor and it rolls. Aim higher and it flies.'],
  ['stunaf', of(weet('stun'), kent('stunbom')), ['Press L2 while the stun bomb is on its way, and it goes off right there.', 'Press E while the stun bomb is on its way, and it goes off right there.', 'Tap the stun bomb while it is on its way, and it goes off right there.']],
  ['stunna', of(weet('stun'), kent('stunbom')), 'The stun bomb hardly hurts. It buys you time. Hitting them is still your job.'],
  ['wiel', of(weet('stun'), kent('stunbom')), ['Hold Triangle for your weapons. Time almost stands still, so no rush.', 'Hold Tab for your weapons. Time almost stands still, so no rush.', 'Hold Attack for your weapons. Time almost stands still, so no rush.']],
  ['stunwoest', kent('woest'), 'Enraged Robo Croc does not open up for just anyone. Stun him first, then you get your big bomb.'],
  ['vloed', kent('woest'), 'That ring of water is higher than one jump. So use two.'],
  ['zwaardmuur', kent('don'), ['Hooked to a smooth wall? R2, and your sword holds you there.', 'Hooked to a smooth wall? Right-click, and your sword holds you there.', 'Hooked to a smooth wall? Attack, and your sword holds you there.']],
  /* deel twee: de stad en verder */
  ['kaart', stad, 'Lost? Open the map, tick a place, and I fly ahead. I am much better than a sign.'],
  ['ladder', stad, 'Yellow rungs? You can climb those. Walk into the ladder. Jump to let go.'],
  ['trein', stad, 'You can ride on the roof of the train. Standing in front of it works less well.'],
  ['drone2', stad, 'Stay out of the light of a police drone. I can zap one, but then I need a nap.'],
  ['daken', stad, 'Green arrows on the walls point to the roofs. Up there, nobody looks down.'],
  ['geld', kent('cam'), 'Pick up everything that shines. Cam pays for anything that used to be something.'],
  ['donker', kent('donker'), 'In the dark, red at the edge means something is there. No red is the way.'],
  ['spintouw', kent('spin'), 'Spider standing? More rope around its legs. Spider down? Now hit it.'],
  ['kooihout', kent('kooi'), 'Rings in the sand? Up the wall, sword in the wood, and wait. The steel does not count.'],
  ['kooibom', kent('kooi'), 'That rhino only cools down from a stun bomb. Save it for when he glows red.'],
  ['raad', c => c.ver > 0, ['Stuck? D-pad up, and I tell you what to do. I love telling people what to do.', 'Stuck? Press H, and I tell you what to do. I love telling people what to do.', 'Stuck? Tap me while you play, and I tell you what to do. I love telling people what to do.']]
];
const altijd = () => true;
export const FEITJES = [
  ['bal', altijd, 'When I am scared, I am just a ball. It works every time.'], ['antenne', altijd, 'My antenna gets nine hundred channels. All of them are static. I still watch.'], ['schop', altijd, 'You kicked me down a street and dropped me in a hole. We are basically best friends.'], ['samen', altijd, 'I fly. You climb. I call that teamwork.'], ['taxi', altijd, 'You never paid for that taxi. To be fair, it never really stopped either.'], ['buit', altijd, 'Your bag of loot tore wide open. Crime does not pay. It leaks.'], ['drone', altijd, 'The police drones are still pulling at that manhole. Nobody told them about the sewer.'], ['cape', altijd, 'Your cape does absolutely nothing. It looks great, though.'], ['zit', altijd, 'Stand still for one minute and you sit down. Hero of the year.'],
  ['kaas', kent('rat'), 'Metal rats do not eat cheese. They eat ankles.'], ['vijftien', na('muis'), 'There were fifteen rats. They never agreed on who goes first. That saved you.'], ['kat', kent('rat'), 'There is a poster up there: lost cat, last seen chasing a metal rat. I hope the cat won.'],
  ['kastje', kent('kast'), 'That turret in the lock hall has been broken for years. Its aim was never better.'], ['kastje2', c => c.ver > 2, 'The gate had a switch. Up high. Where nobody can reach it. I would like to meet that builder.'],
  ['vleer', kent('vleer'), 'To a bat, you are the one hanging upside down.'], ['vleer2', kent('vleer'), 'Bats sleep all day and scream all night. They would do great in the city.'],
  ['tanden', kent('kroko'), 'Robo Croc loses 15 teeth per bomb. He is counting.'], ['terror', kent('kroko'), 'They call him the Terror of the lower tunnels. He came up with that himself.'], ['zout', kent('kroko'), 'The first thing he did was eat a bomb. He still says it needed salt.'], ['rondjes', kent('kroko'), 'Robo Croc swims the same circle all day. Like a goldfish with a grudge.'], ['tandarts', kent('kroko'), 'Robo Croc had a dentist once. Once.'],
  ['steek', kent('genade'), 'First stab: nothing. Second stab: from seven metres up. You do learn.'], ['krimp', kent('stunbom'), 'I shrank that bomb so it fits on your belt. I can shrink more than bombs. Be nice to me.'], ['vuist', kent('vuisten'), 'Your croc fists are made of his real teeth. He would like them back.'], ['woest1', kent('woest'), 'Enraged Robo Croc is just Robo Croc who heard you were coming back.'],
  ['casino', kent('don'), 'Don Smolder was promised a casino. He got crates, a rhino and you.'], ['troon', kent('don'), 'Don Smolder built his own throne. Out of crates. Nobody dared to laugh.'], ['spelling', kent('don'), 'Don Smolder writes his own signs. The spelling is his biggest crime so far.'], ['traan', kent('don'), 'Don Smolder cried once. He says it was the cigar.'], ['jas', kent('don'), 'Don Smolder never takes off that coat. We think the coat is in charge.'], ['groot', kent('don'), 'Don Smolder is two and a half metres tall. Two of those are opinion.'],
  ['betty', kent('buis'), 'Don Smolder lost his pet. He forgot to mention the teeth.'], ['betty2', kent('buis'), 'Betty comes when you call her. That is exactly the problem.'], ['kastdon', kent('buis'), 'That little box of Don beeps when I am close. It must be broken. Please let it be broken.'], ['lang', kent('buis'), 'How do I know Don? Long story. Oh look, a map!'],
  ['pinch1', kent('buis'), 'Pinch repeats everything Don says. Don never noticed.'], ['pinch2', kent('buis'), 'Pinch walked straight into Don. Don did not move. Pinch did.'], ['pinch3', kent('buis'), 'Pinch almost remembered who I am. Almost is my favourite word now.'], ['pinch4', kent('buis'), 'Pinch is second in command. There are two of them.'],
  /* deel twee */ ['stad1', stad, 'Nobody opens a door in this city. I knocked once. The door knocked back.'], ['stad2', stad, 'The train is still on time. Nobody told it that the passengers left.'], ['stad3', stad, 'Someone stole the boosters off every car in town. That someone must be very fast now.'], ['stad4', stad, 'The police drones scan my face and write down: ball. Rude, but it keeps me safe.'],
  ['huis1', kent('huis'), 'Our house is under a bridge. It has a lovely view of the other side of the bridge.'], ['huis2', kent('huis'), 'Your generator makes more noise than light. We have that in common.'], ['huis3', kent('huis'), 'I looked at the flag your mother made. Every stitch. Not one of them is crooked.'], ['huis4', kent('huis'), 'A little girl waved at me once. I saved it. In three places, to be sure.'],
  ['lift1', kent('lift'), 'For the record: I did not press every button in that lift. I missed one.'], ['cam1', kent('cam'), 'Cam Leon looks at you and at me at the same time. We never know who should be nervous.'], ['cam2', kent('cam'), 'Cam Leon talks slowly. He charges by the hour.'], ['cam3', kent('cam'), 'That eyepatch costs more than the whole shop. I asked if it comes with an eye.'], ['cam4', kent('cam'), 'Cam sells blades now. He used to sell flowers. I think he misses the smell.'],
  ['spin1', kent('spinweg'), 'The spider had eight eyes. Not one of them saw you coming.'], ['spin2', kent('spinweg'), 'You beat a giant spider by tying its shoelaces together. I am still proud.'], ['spin3', kent('spinweg'), 'I was not hiding from that spider. I was being a ball for tactical reasons.'], ['mijn', kent('spinweg'), 'The sign at the mine said closed. It is a lot more closed now.'],
  ['bar1', kent('mobs'), 'The bar is called Definitely Not Here. We found it in one minute.'], ['bar2', kent('mobs'), 'Every time I beep in that bar, you cough. You should really see a doctor.'], ['bar3', kent('mobs'), 'The fish in that bar have seen everything. They are not talking. Professionals.'], ['vin1', kent('mobs'), 'Never stand close when Vinnie Venom says "sausages". Bring a towel.'], ['vin2', kent('mobs'), 'Vinnie Venom used to be a singer. Now he only takes requests for drinks.'], ['sledge1', kent('mobs'), 'Someone told Sledge to count to three. He is still working on it.'], ['sledge2', kent('mobs'), 'Sledge held the door open for us. He was not being polite. He had pulled it off.'],
  ['neus1', kent('kooiweg'), 'They painted a number on that rhino. Nobody ever asked him his name.'], ['neus2', kent('kooiweg'), 'Don bet his good coat on that rhino. He is still wearing it. Typical.'], ['neus3', kent('kooiweg'), 'You broke his floor, his rhino and his evening. And he gave you a job. Bosses are strange.'],
  /* de missie van Don */ ['plan1', kent('plan'), 'On the plan of Don it says bait on the head of Pinch. Pinch is very proud of it.'], ['plan2', kent('plan'), 'Somebody sneezed on that second board. Don calls it a map.'], ['kip1', kent('dak'), 'That chicken coop was a very good roof. Until one more chicken sat on it.'],
  ['gier1', kent('gier'), 'Scraps wants money for his roof. Only the edge is free. Think about that.'], ['gier2', kent('gier'), 'Scraps can fix anything. He can also bill anything. That goes faster.'], ['schip1', kent('schip'), 'Three shots, one ship. And one taxi door. We are never getting that taxi back.'],
];
const lees = n => { try { const L = JSON.parse(localStorage.getItem(n) || '[]'); return Array.isArray(L) ? L.filter(s => typeof s === 'string') : []; } catch { return []; } }, bewaar = (n, L) => { try { localStorage.setItem(n, JSON.stringify([...L])); } catch {} };
export class Tips {
  constructor() { try { this.eerst = localStorage.getItem(KENT) === null; } catch {} /* nog nooit iets bewaard */ this.kent = new Set(lees(KENT)); const [soort, ...L] = lees(NAAM); this.vorig = soort || ''; this.gehad = new Set(L); }
  // je bent iemand tegengekomen, of je hebt iets gekregen
  leer(...L) { let n = 0; for (const w of L) if (!this.kent.has(w)) { this.kent.add(w); n++; } if (n) bewaar(KENT, this.kent); }
  // na New story kent hij niemand meer uit het verhaal. Don Smolder in de training ground wel: die staat in donfilm.js
  vergeet() { this.kent.clear(); this.gehad.clear(); this.vorig = ''; bewaar(KENT, []); bewaar(NAAM, []); }
  // r = het riool (fase, film), weet = de uitleg die je gehad hebt, m = hoeveel meter je al gehad hebt, don = je hebt hem in de training ground ontmoet
  stand({ r, weet, m, don, deel2 }) { const ver = r.soort === 'verhaal' ? Math.max(0, FASE.indexOf(r.fase)) : 5, meer = new Set(this.kent); if (ver > 0) meer.add('rat'); if (ver > 3 || r.fase === 'vleermuis') meer.add('vleer'); if (ver > 2) meer.add('kast'); if (ver > 4) meer.add('kroko'); if (don) meer.add('don'); if (meer.has('buis')) meer.add('don'); if (deel2) for (const w of ['rat', 'vleer', 'kast', 'kroko', 'genade', 'stunbom', 'buis', 'don', ...deel2]) meer.add(w); return { ver: deel2 ? 6 : ver, m, weet: id => weet.has(id), kent: w => meer.has(w) }; }
  // wat er nu gezegd mag worden
  kan(L, c) { return L.filter(([, ken]) => ken(c)); }
  // de volgende: om en om een move en een feitje, en geen enkele twee keer voor je ze allemaal gehad hebt. rnd = tussen 0 en 1
  volgende(c, rnd = Math.random()) {
    const kies = soort => { const alle = this.kan(soort === 'move' ? MOVES : FEITJES, c); if (!alle.length) return null; let vrij = alle.filter(([id]) => !this.gehad.has(id)); if (!vrij.length) { const laatst = [...this.gehad].at(-1); for (const [id] of alle) this.gehad.delete(id); vrij = alle.filter(([id]) => alle.length < 2 || id !== laatst); } return { soort, id: vrij[Math.min(vrij.length - 1, Math.floor(rnd * vrij.length))][0] }; };
    const q = kies(this.vorig === 'move' ? 'feit' : 'move') || kies('feit'); this.vorig = q.soort; this.gehad.delete(q.id); this.gehad.add(q.id); bewaar(NAAM, [this.vorig, ...this.gehad]); return q;
  }
}
// de zin, met de knoppen van wat je gebruikt: pad, toets of touch
export function zin(q, wie) { const t = (q.soort === 'move' ? MOVES : FEITJES).find(([id]) => id === q.id)[2], n = NR[wie] ?? 1, s = (Array.isArray(t) ? t[n] : t).replace(/\{(\w+)\}/g, (_, w) => WOORD[w][n]); return s.replace(/(^|[.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase()); }
