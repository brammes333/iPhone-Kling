// Wat je op het gezicht van de held ziet als hij iets zegt dat hem raakt: verdriet (de binnenkant van zijn wenkbrauwen omhoog, zijn ogen half dicht, zijn mondhoeken omlaag) of woede (een diepe frons).
// Het hangt aan de zin zelf, dus het werkt in elk gesprek en in elk gevecht. Een zin die hier niet staat laat zijn gezicht zoals het was. figuur.js zet het op zijn botten.
const sip = (k, ...L) => L.map(t => [t, [k, 0]]), boos = (k, ...L) => L.map(t => [t, [0, k]]);
export const GEVOEL = new Map([
  ...sip(1, 'My mother. My father. Me.', 'I was late for dinner.', 'I screamed. Nobody came.', 'Everybody.', '...I know.', 'I heard somebody scream once. Nobody came.', 'Now I miss the shouting.'),
  ...sip(.8, 'It was our flag. It hung on our balcony.', 'It was a normal day.', 'So I took the flag. And I ran. I think I never stopped.', 'She would have fed you. She fed everybody.', 'He fixed boats. And he sang while he did it. Badly. The whole street knew his songs.', 'She made it herself. She said a house without a flag is only a box with people in it.'),
  ...sip(.6, 'She would not have cared.', 'You ran. So did I. You can stay here.', 'That girl is alive because of you.', 'My father used to say: being brave is being scared, and singing anyway.', 'Nobody needs to hear that. I sing like him.', 'You screamed.', 'The swing stays.', 'He is not angry at me. He is angry at all of them.', 'Nobody is taking you back to any row.', 'Loud. Everybody was always shouting about something. Soup. Football. Love.'),
  ...boos(.8, 'One day I go up there, Kling. To that voice. And I am going to ask it why.', 'This is for everyone in those cocoons.', 'Good. Then we go and ask them.', 'So you can feel it.', 'No.'),
  ...boos(1.3, 'You locked him in a cellar and you laughed at him. He is done. And so am I.', 'Not the floor again!', 'Not again!', 'Hold on. Hold on. HOLD ON!'),
  ...boos(1.7, 'WHAT DID YOU PRESS?!', 'Let me OUT of here!', 'I am not your SHOW!', 'Come ON! Hit me again!', 'Stay DOWN!', 'Hold STILL!', 'FALL! Why will you not FALL?!', 'Come ON! Is that all you have?!', 'Get OFF me!', 'They were PEOPLE!', 'How many did you take?! HOW MANY?!', 'For my street! For ALL of them!', 'AAAAARGH!')
]);
const NA = 1.8, NIKS = [0, 0], klem = (x, a, b) => Math.max(a, Math.min(b, x));
export class HeldGevoel {
  constructor(S) { this.S = S; this.v = [0, 0]; this.wil = NIKS; this.na = 0; this.q = null; }
  // elk beeld een keer. Geeft [verdriet, woede]. Na de laatste zin blijft het nog even op zijn gezicht staan
  stap(dt) {
    const nu = this.S.praat?.nu; if (nu && nu.wie === 'held') { if (nu !== this.q) { this.q = nu; this.wil = GEVOEL.get(nu.tekst) || NIKS; } this.na = NA; } else if (this.na > 0 && (this.na -= dt) <= 0) { this.wil = NIKS; this.q = null; }
    const k = 1 - Math.exp(-(this.wil[1] > this.v[1] ? 14 : 3.2) * klem(dt, 0, .1)); for (let i = 0; i < 2; i++) this.v[i] += (this.wil[i] - this.v[i]) * k; return this.v;
  }
}
