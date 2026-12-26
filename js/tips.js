// Wat Kling zegt als je het pauzemenu opent (klingtv.js): elke keer iets anders, om en om een geheugensteuntje voor een move en een feitje over een personage. Los van three.js.
// Alleen wat je al kent: ken(c) zegt of je zover bent. Nooit iets verklappen over wie of wat nog komt, en nooit iets over de verborgen grap van Don Smolder. Feitjes horen bij het verhaal (geen grappen over het oog van Pinch).
const NAAM = 'kling-tips-1', KENT = 'kling-kent-1';
// zo heet een knop op de controller, het toetsenbord en het scherm. In een zin: {spring}, {slaan}, ...
const WOORD = { spring: ['Cross', 'Space', 'Jump'], slaan: ['R2', 'right-click', 'Attack'] }, NR = { pad: 0, toets: 1, touch: 2 };
const FASE = ['ren', 'muis', 'gang', 'vleermuis', 'baasgang', 'baas', 'klaar'];
// c: ver = de hoeveelste fase, weet(id) = die uitleg van Kling heb je gehad, m = hoeveel meter je al gehad hebt (kaart.js), kent(wie) = die ben je tegengekomen
const na = f => c => c.ver > FASE.indexOf(f), of = (...L) => c => L.some(f => f(c)), weet = id => c => c.weet(id), kent = w => c => c.kent(w), verder = m => c => c.m > m;
// een tekst, of een per soort besturing: [controller, toetsenbord, vingers]
export const MOVES = [
  ['dubbel', of(weet('dubbel'), verder(150)), ['Too far to jump? Cross, and Cross again in the air.', 'Too far to jump? Space, and Space again in the air.', 'Too far to jump? Press Jump again while you are in the air.']],
  ['dreun', of(weet('dreun'), na('muis')), 'Surrounded? {spring}, {spring}, {slaan}. The slam hits everything around you.'],
  ['dash', of(weet('dash'), verder(44)), ['Keep hitting Square and even the water cannot keep up with you.', 'Keep hitting Shift and even the water cannot keep up with you.', 'Keep dashing and even the water cannot keep up with you.']],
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
  ['zink', kent('kroko'), 'Do not stand on one heap too long. It sinks. And then so do you.'],
  ['mond', kent('kroko'), 'Mouth shut? Keep the bomb. Mouth open? Throw. Then hit him while he is lying there.'],
  ['pakket', kent('kroko'), 'Less than half your life left with Robo Croc? Look for the med kit. You only get one.'],
  ['stunrol', of(weet('stun'), kent('stunbom')), 'Aim the stun bomb at the floor and it rolls. Aim higher and it flies.'],
  ['stunaf', of(weet('stun'), kent('stunbom')), ['Press L2 while the stun bomb is on its way, and it goes off right there.', 'Press E while the stun bomb is on its way, and it goes off right there.', 'Tap the stun bomb while it is on its way, and it goes off right there.']],
  ['stunna', of(weet('stun'), kent('stunbom')), 'The stun bomb hardly hurts. It buys you time. Hitting them is still your job.'],
  ['wiel', of(weet('stun'), kent('stunbom')), ['Hold Triangle for your weapons. Time almost stands still, so no rush.', 'Hold Tab for your weapons. Time almost stands still, so no rush.', 'Hold Attack for your weapons. Time almost stands still, so no rush.']],
  ['stunwoest', kent('woest'), 'Enraged Robo Croc does not open up for just anyone. Stun him first, then you get your big bomb.'],
  ['vloed', kent('woest'), 'That ring of water is higher than one jump. So use two.'],
  ['zwaardmuur', kent('don'), ['Hooked to a smooth wall? R2, and your sword holds you there.', 'Hooked to a smooth wall? Right-click, and your sword holds you there.', 'Hooked to a smooth wall? Attack, and your sword holds you there.']],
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
  ['betty', kent('buis'), 'Don Smolder lost his pet. He forgot to mention the teeth.'], ['betty2', kent('buis'), 'Betty comes when you call her. That is exactly the problem.'], ['kastdon', kent('buis'), 'That little box of Don beeps when I am close. It must be broken. Please let it be broken.'], ['lang', kent('buis'), 'How do I know Don? Long story. Oh look, a map!'], ['deur', kent('buis'), 'Don says "watch it" after he pushes you. That is how he says hello.'],
  ['pinch1', kent('buis'), 'Pinch repeats everything Don says. Don never noticed.'], ['pinch2', kent('buis'), 'Pinch walked straight into Don. Don did not move. Pinch did.'], ['pinch3', kent('buis'), 'Pinch almost remembered who I am. Almost is my favourite word now.'], ['pinch4', kent('buis'), 'Pinch is second in command. There are two of them.']
];
const lees = n => { try { const L = JSON.parse(localStorage.getItem(n) || '[]'); return Array.isArray(L) ? L.filter(s => typeof s === 'string') : []; } catch { return []; } }, bewaar = (n, L) => { try { localStorage.setItem(n, JSON.stringify([...L])); } catch {} };
export class Tips {
  constructor() { try { this.eerst = localStorage.getItem(KENT) === null; } catch {} /* nog nooit iets bewaard */ this.kent = new Set(lees(KENT)); const [soort, ...L] = lees(NAAM); this.vorig = soort || ''; this.gehad = new Set(L); }
  // je bent iemand tegengekomen, of je hebt iets gekregen
  leer(...L) { let n = 0; for (const w of L) if (!this.kent.has(w)) { this.kent.add(w); n++; } if (n) bewaar(KENT, this.kent); }
  // na New story kent hij niemand meer uit het verhaal. Don Smolder in de training ground wel: die staat in donfilm.js
  vergeet() { this.kent.clear(); this.gehad.clear(); this.vorig = ''; bewaar(KENT, []); bewaar(NAAM, []); }
  // r = het riool (fase, film), weet = de uitleg die je gehad hebt, m = hoeveel meter je al gehad hebt, don = je hebt hem in de training ground ontmoet
  stand({ r, weet, m, don }) { const ver = r.soort === 'verhaal' ? Math.max(0, FASE.indexOf(r.fase)) : 5, meer = new Set(this.kent); if (ver > 0) meer.add('rat'); if (ver > 3 || r.fase === 'vleermuis') meer.add('vleer'); if (ver > 2) meer.add('kast'); if (ver > 4) meer.add('kroko'); if (don) meer.add('don'); if (meer.has('buis')) meer.add('don'); return { ver, m, weet: id => weet.has(id), kent: w => meer.has(w) }; }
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
