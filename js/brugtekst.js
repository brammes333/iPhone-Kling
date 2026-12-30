// Alles wat er gezegd wordt in het kanaal en in het huis onder de brug (stadthuis.js). De film zelf heeft geen woorden.
// Losse zinnen: [tekst, soort]. In een gesprek: { wie, t, soort, stem = hoe Kling erbij kijkt, om = hij kijkt achterom, rustig = valt weg als hij sprint, na = stilte erna, wacht = stilte ervoor, shot = welke camera, zie = Kling kijkt eerst naar de vlag op de muur, kijk / hand / zwaar = wat de held doet, kling = waar Kling hangt }. Kling zegt nooit "I'm" of "don't", altijd voluit.
const h = 4.5 /* de vloer van het huis */;
export const TEKST = {
  // ---- het kanaal ----
  ren1: ['RUN! Don and Pinch are right behind us!', 'schrik'],
  /* z = vanaf hier zegt hij het (meters tot het huis), nu = ook als hij nog praat */
  langs: [
    { id: 'puin', z: 227, t: 'Rubble! Over it!', s: 'schrik', nu: true },
    { id: 'kar', z: 208.5, t: 'A cart! Around it!', s: 'schrik', nu: true }],
  /* de rode buis op hoofdhoogte: met de knop erbij, en dat blijft staan tot hij erdoor is. Dezelfde opname als in de eerste pijp van het riool (kling-1) */
  buis: ['Roll!', 'schrik'],
  sta: [['Why are you standing still? RUN!', 'schrik'], ['This is not a good moment for a break!', 'schrik']],
  pijp: ['Not back in there! That is where the crocodile lives!', 'schrik'],
  /* onderweg, zodra hij de rode buis voorbij is. Dit is altijd af voor hij bij het huis is, ook als hij sprint: dan vallen de zinnen met rustig weg */
  luister: [
    { wie: 'kling', t: 'Wait. Listen.', soort: 'ernst', na: .35, om: true, rustig: true },
    { wie: 'kling', t: 'I hear nothing. There is nobody there.', soort: 'gewoon', na: .25, om: true },
    { wie: 'kling', t: 'They are not even following us. How rude!', soort: 'grap', stem: 'rol', rustig: true },
    { wie: 'held', t: 'Good.', na: .25, rustig: true },
    { wie: 'kling', t: 'So, where do you live?', soort: 'gewoon', stem: 'gewoon' },
    { wie: 'held', t: 'Under the bridge.', na: .35 },
    { wie: 'kling', t: 'Under the... of course you do.', soort: 'grap', stem: 'rol' }],
  poort: ['The gate is down. Nobody can follow us now.', 'gewoon'],
  // ---- het platform ----
  thuis: ['Is that it? That pile of trash on a pillar?', 'grap'],
  ring: ['See the green ring? Shoot it with your hook. It is your doorbell.', 'gewoon'],
  ring2: ['The green ring under the house. Shoot it with your hook!', 'gewoon'],
  zakt: ['The lift! Get on, quick! When the lights are out, it goes back up!', 'schrik'],
  omhoog: ['Going up! Do not touch anything. It is all rust.', 'grap'],
  onder: ['Step aside! It wants to land on your head.', 'grap'],
  gemist: [['Too slow! It went home without you. Shoot the ring again!', 'grap'], ['Again? It is a lift, not a racehorse. Shoot the ring!', 'grap'], ['First the ring. Then run to the lift. You can do this!', 'gewoon']],
  // ---- het huis ----
  binnen: ['So this is where you sleep. It smells like a wet foot.', 'grap'],
  spullen: ['That stone can sharpen your sword. And the generator can charge your cells.', 'gewoon'],
  uitzicht: ['Nice view. Rust, trash and green water. You have taste.', 'grap'],
  muurzie: ['Hey. What is that, on the wall?', 'ernst'],
  bed: [['Something in that bed just moved. I am not joking.', 'grap'], ['I would not sleep in that. And I do not even sleep.', 'grap']],
  slijp: ['I am a genius alien machine. And I turn the wheel.', 'grap'],
  scherp: ['Ooh, shiny! I can see myself in it. Wow. Handsome.', 'blij'],
  scherp2: ['Sharp again! Careful where you point that.', 'gewoon'],
  laad: ['Pull it. Harder! It is old, it does not mind.', 'gewoon'],
  vol: ['All cells full! You almost look alive again.', 'blij'],
  vol2: ['Full again! You eat more power than a casino.', 'grap'],
  // ---- voor de muurschildering ----
  muur: [
    { wie: 'kling', t: 'That sign on the wall. It is the same one as on your back.', soort: 'gewoon', zie: true, stem: 'gewoon', shot: 0, kling: [-7.5, h + 1.72, 1.75], kijk: 'muur', na: .7 },
    { wie: 'held', t: 'It was our flag. It hung on our balcony.', kijk: 'muur', na: .5 },
    { wie: 'kling', t: 'Our balcony?', soort: 'ernst', stem: 'gewoon', shot: 2, kling: [-7.05, h + .95, 1.35], kijk: 'neer', na: .7 },
    { wie: 'held', t: 'My mother. My father. Me.', shot: 6, kijk: 'neer', hand: 1, zwaar: .6, kling: [-7.3, h + 1.55, 2.0], na: .9 },
    { wie: 'held', t: 'She made it herself. She said a house without a flag is only a box with people in it.', shot: 1, kijk: 'muur', zwaar: .4, na: .5 },
    { wie: 'kling', t: 'I think I would have liked her.', soort: 'ernst', stem: 'gewoon', shot: 3, na: .4 },
    { wie: 'held', t: 'She would have fed you. She fed everybody.', shot: 4, kijk: 'kling', zwaar: .2, na: .3 },
    { wie: 'kling', t: 'I do not eat.', soort: 'gewoon', stem: 'gewoon', shot: 5, na: .3 },
    { wie: 'held', t: 'She would not have cared.', shot: 1, kijk: 'muur', na: .8 },
    { wie: 'kling', t: 'And your father?', soort: 'ernst', stem: 'gewoon', shot: 2, kling: [-7.05, h + .95, 1.35], kijk: 'neer', na: .5 },
    { wie: 'held', t: 'He fixed boats. And he sang while he did it. Badly. The whole street knew his songs.', shot: 6, kijk: 'neer', zwaar: .7, kling: [-7.3, h + 1.55, 2.0], na: 1.1 },
    { wie: 'kling', t: 'What happened?', soort: 'ernst', stem: 'ernst', shot: 5, na: 1.4 },
    { wie: 'held', t: 'It was a normal day.', shot: 1, kijk: 'muur', zwaar: 1, na: .9 },
    { wie: 'held', t: 'I was late for dinner.', shot: 6, kijk: 'neer', zwaar: 1, na: 1.4 }],
  /* later nog eens kijken */ muurweer: [['Your flag. It belongs there.', 'ernst'], ['Your mother. Your father. You.', 'ernst']],
  // ---- terug uit de film ----
  na: [
    { wie: 'held', wacht: 4.3, t: 'When I woke up, it was dark. And I had this.', shot: 5, kijk: 'muur', zwaar: 1, raak: 'litteken', na: 1.1 },
    { wie: 'held', t: 'And my hair was never the same.', kijk: 'muur', zwaar: .7, raak: 'haar', na: .9 },
    { wie: 'kling', t: 'You were so small.', soort: 'ernst', stem: 'ernst', shot: 1, kijk: 'neer', zwaar: 1, raak: '', na: .8 },
    { wie: 'held', t: 'I screamed. Nobody came.', kijk: 'neer', na: .7 },
    { wie: 'held', t: 'So I took the flag. And I ran. I think I never stopped.', kijk: 'muur', na: 1.2 },
    { wie: 'kling', t: 'I know where that monster came from.', soort: 'ernst', stem: 'ernst', shot: 2, na: .7 },
    { wie: 'kling', t: 'There is an intelligence up there, in the ship. It makes the monsters.', soort: 'ernst', stem: 'ernst', kijk: 'kling', na: .7 },
    { wie: 'kling', t: 'It made me too.', soort: 'ernst', stem: 'stiekem', shot: 2, zwaar: .7, na: 1.2 },
    { wie: 'held', t: 'You?', shot: 4, kijk: 'kling', na: .9 },
    { wie: 'kling', t: 'I woke up in a row. A hundred little robots, all the same. And a voice said: go down, and find the people who hide.', soort: 'ernst', stem: 'ernst', shot: 2, na: .7 },
    { wie: 'kling', t: 'One day I found a family. In a cellar. There was a little girl. She waved at me.', soort: 'ernst', stem: 'stiekem', na: .6 },
    { wie: 'kling', t: 'Nobody had ever waved at me.', soort: 'ernst', stem: 'gewoon', shot: 3, na: .8 },
    { wie: 'kling', t: 'So I told the voice the cellar was empty. It was my very first lie. And then I ran away.', soort: 'ernst', stem: 'ernst', shot: 2, na: .6 },
    { wie: 'kling', t: 'That is why everyone is looking for me.', soort: 'ernst', stem: 'bang', na: 1.1 },
    { wie: 'kling', t: 'You are not angry with me?', soort: 'ernst', stem: 'stiekem', kijk: 'kling', na: .8 },
    { wie: 'held', t: 'That girl is alive because of you.', shot: 4, kijk: 'kling', hand: 0, zwaar: .3, na: .7 },
    { wie: 'held', t: 'You ran. So did I. You can stay here.', shot: 3, kijk: 'kling', zwaar: 0, na: .9 },
    { wie: 'kling', t: 'In this stinking hole? ...I would love to.', soort: 'blij', stem: 'blij', shot: 2, na: .9 },
    { wie: 'held', t: 'One day I go up there, Kling. To that voice. And I am going to ask it why.', shot: 1, kijk: 'muur', zwaar: .2, na: .7 },
    { wie: 'kling', t: 'Then I go with you. Far behind you. But with you.', soort: 'gewoon', stem: 'gewoon', shot: 2, kijk: 'kling', na: .7 },
    { wie: 'kling', t: 'But first we need money. And I know an address! A lizard, with a lift on his roof.', soort: 'blij', stem: 'blij', shot: 3, na: .3 }],
  weg: ['Come. The lift is outside.', 'gewoon'],
  weg2: ['Just step on the lift. It goes down by itself.', 'gewoon'],
  buiten: ['Up the stairs, into the city. Follow me!', 'gewoon'],
  // ---- je vraagt Kling om raad ----
  raad: { ren: ['Follow the green water, away from the pipe. RUN!', 'schrik'], luister: ['Shh! I am listening.', 'ernst'], kanaal: ['Just follow the water to the bridge. Nobody is chasing us.', 'gewoon'], balkon: ['Go inside, through the pink rags. Yes, that is your door.', 'grap'], slijp: ['Go to the round stone and sharpen your sword.', 'gewoon'], laad: ['The generator is on the balcony. Charge your cells!', 'gewoon'], muur: ['I want to know what that sign on the wall is. Go and stand in front of it.', 'gewoon'], weg: ['Take the lift outside, and then the stairs up to the street. The lizard has work for us.', 'gewoon'] }
};
