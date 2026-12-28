// Alle getallen van de robots, de cirkels, zijn eigen leven en het blokken bij elkaar. Afstanden in meters, tijden in seconden, snelheden in m/s.
// Een vierde robot erbij: een cirkel in CIRKELS, een blok met getallen hieronder, en een eigen bestand zoals muis.js dat je in robots.js aan SOORTEN toevoegt.

import { BUIZEN, HAL, inHal, KAMERS } from './rioolkaart.js';
// ---------------- de cirkels ----------------
export const CIRKELS = [
  { id: 'muis', x: 32, z: 58, r: 25, kleur: '#ff9a3c', aantal: 3 },
  { id: 'vleermuis', x: -48, z: 52, r: 28, kleur: '#b06bff', aantal: 2 },
  { id: 'neushoorn', x: -55, z: -55, r: 28, kleur: '#ff4a3d', aantal: 1 },
  // het riool: deze doen alleen mee als het riool aan is (riool.js), en komen niet vanzelf terug
  { id: 'rioolmuis', soort: 'muis', riool: true, x: KAMERS.muis.x, z: KAMERS.muis.z, r: 12.4, kleur: '#ff9a3c', aantal: 15, herstel: 4, zwerm: true }, // de zwerm (zwerm.js): ze komen in drie gulpen uit de buis, en er vallen er hooguit twee tegelijk aan. herstel = zoveel leven krijg ik hier per rat
  { id: 'rioolvleer', soort: 'vleermuis', riool: true, x: KAMERS.vleermuis.x, z: KAMERS.vleermuis.z, r: 12.4, kleur: '#b06bff', aantal: 2, hoog: 4.6, ver: [6.5, 9.5], plafond: 8.36, balk: 135 * Math.PI / 180 },
  { id: 'rioolrat', soort: 'muis', riool: true, x: BUIZEN[3].p.x, z: BUIZEN[3].p.z + 6, r: 10.6, kleur: '#ff9a3c', aantal: 3, later: true, rond: [1.9, 2.9] }, // drie ratten in de uitgangsbuis, na de scene met de stunbom. later = ze komen pas als riool.js dat zegt
  { id: 'rioolkast', soort: 'kast', riool: true, ...(q => ({ x: q.x, z: q.z }))(inHal(HAL.kast.l, 0, HAL.kast.zij)), y: HAL.dam.y, r: HAL.kast.r, kleur: '#ff6a2e', aantal: 1 }, // y = de vloer waar hij op staat
  { id: 'krokodil', soort: 'krokodil', riool: true, x: KAMERS.baas.x, z: KAMERS.baas.z, r: 27, kleur: '#62ff2e', aantal: 1 },
  // de stad (plek: 'stad'): de NESTEN uit stadkaart.js, in maten van de wereld (de stad ligt op z -850). y = de grond daar, dus hier hoeft de grond niet op 0 te liggen en ook niet vlak te zijn. terug, ver_ = zoveel tellen blijven ze weg, en pas als je zo ver weg bent. Geen lijn op de grond
  { id: 'stadpuin', soort: 'muis', plek: 'stad', nest: 'puin', x: 47.6, y: 4.33, z: -895.5, r: 9, kleur: '#ff9a3c', aantal: 3, herstel: 6, rond: [3, 4.8], terug: 50, ver_: 42 },
  { id: 'stadspoor', soort: 'vleermuis', plek: 'stad', nest: 'spoor', x: -52.2, y: 3.02, z: -874.93, r: 13, kleur: '#b06bff', aantal: 2, herstel: 15, hoog: 7.4, ver: [5, 8], plafond: 11.36, balk: Math.PI / 2, terug: 60, ver_: 46 },
  { id: 'stadkanaal', soort: 'muis', plek: 'stad', nest: 'kanaal', x: -14, y: -10.3, z: -780, r: 10, kleur: '#ff9a3c', aantal: 3, herstel: 6, rond: [3.5, 5.5], terug: 50, ver_: 42 },
  { id: 'stadriool', soort: 'muis', plek: 'stad', nest: 'riool', x: -72, y: -10.3, z: -781, r: 10, kleur: '#ff9a3c', aantal: 4, herstel: 6, rond: [3.5, 5.5], terug: 50, ver_: 42 },
  // de vechtkuil onder de bar (kooispel.js): de grote neushoorn. plafond = hij blijft wakker als jij hoog aan de wand hangt
  { id: 'kooi', soort: 'kooineus', plek: 'kooi', x: 1700, y: 0, z: -1000, r: 13, kleur: '#ff3a1e', aantal: 1, herstel: 0, terug: 1e9, plafond: 8.5 }
];
export const GEBIED = {
  wakker: .8,            // zo lang duurt wakker worden
  uit: 1,                // zoveel voorbij de lijn ben ik er pas uit
  heel: 5,               // zo lang eruit en hun leven is weer vol
  terug: 10, afstand: 10, // allemaal dood: na zoveel seconden staan ze er weer, en minstens zo ver bij mij vandaan
  rand: .7               // zo ver blijven ze zelf van de lijn af
};

// ---------------- de robots ----------------
export const MUIS = {
  naam: 'Muis', gewicht: 12, leven: 20, herstel: 10,       // herstel = zoveel leven krijg ik als ik hem dood
  snel: 8, draai: 10, optrek: 34,                          // rennen, draaien (radialen per seconde) en optrekken
  rond: [5, 8], ver: 2.2,                                  // zo ver lopen de anderen om me heen, en vanaf hier duikt hij in elkaar
  duik: .5, sprong: 8.6, hoog: .42, mis: 1, pauze: .9,     // in elkaar duiken, de sprong (snelheid en hoogte), omdraaien na een misser, rust tussen twee aanvallen
  duizelig: 1, worpSchade: 50, stuk: 4                     // duizelig na loslaten, schade aan een andere robot, en vanaf welke klap hij stuk is
};
export const VLEERMUIS = {
  naam: 'Vleermuis', gewicht: 45, leven: 100, herstel: 25,
  hoog: 5, ver: [10, 14], snel: 6, zweef: 1.7,             // hoogte, afstand tot mij, hoe hard hij hooguit vliegt en hoe rustig hij opzij gaat
  om: 3, laad: .7, bollen: 3, tussen: .4, bol: 14, bolT: 2.5, bolStraal: .17, // om de 3 s, opladen, aantal bollen, tijd ertussen, hoe hard, hoe lang en hoe dik
  boven: { om: 3, T: [2, 3], oog: .5, na: .35, val: .38, zoek: 4 }, // alleen in een cirkel met een plafond: na zoveel beurten hangt hij weer even op zijn kop, hoe lang, ogen aan voor hij loslaat, zoveel later de volgende, de val, en zo lang zoekt hij hooguit zijn plek
  schud: 1, stil: 3, worpSchade: 50, stuk: 5               // niet schieten na een klap, verdoofd op de grond, schade van een worp, en vanaf welke klap die telt
};
export const KAST = { naam: 'Kastje', gewicht: 300, leven: 20, herstel: 10, hoog: 1.38, laad: .8, om: 2.2, bol: 8, bolT: 4, stuk: 99 }; // het kapotte kastje: hoe hoog het hangt, opladen, om de zoveel tellen een bol, hoe hard en hoe lang die vliegt
export const NEUSHOORN = {
  naam: 'Neushoorn', gewicht: 900, leven: 300, herstel: 50,
  snel: 2.5, draai: 1.15,
  stormVer: 6, schraap: .9, storm: 14, stormMax: 20, rem: 1.5, // vanaf hoe ver hij stormt, schrapen, hoe hard, hoe ver, en remmen en draaien
  stootVer: 3.7, stootOp: .6, stoot: .22,                  // hoornstoot: vanaf hoe dichtbij (vanaf zijn midden), kop zakken, stoten
  pauze: 1.5, naSprong: 1, wankel: 1.5,
  // de trap met zijn achterpoot: na zoveel seconden dichtbij hem en meer dan zoveel graden naast zijn neus, of na zoveel klappen binnen zoveel seconden
  hoef: {
    na: 2, recht: 174, rondjes: .5, terug: .5, hoek: 60, rand: 8, traag: .5, klappen: 3, binnen: 4, // recht = meer graden dan dit van zijn neus is recht achter hem: dan trapt hij om en om links en rechts, rondjes = zoveel eerder begint hij als je rent, terug = zo snel loopt de teller weer leeg als je er niet staat, traag en rand = zoveel langzamer draait hij zolang de teller loopt, en zoveel graden voor zijn trapgebied houdt hij op
    op: .4, slag: .15, uit: .38, draai: 1.8, wankel: 1,                    // optillen, trappen, terug
    ver: 2.85, reik: 1.3, extra: .60, hop: .95, breed: .85, voor: .13, lijf: .30, rol: { extra: .30, breed: .52 } // ver = tot hoe ver van zijn heup hij trapt, reik = zijn poot, extra = zoveel verder raakt hij nog, hop = zoveel springt zijn achterlijf hooguit mee, breed = zoveel naast de trap raakt hij je nog, voor = zoveel tellen na het optillen raakt hij, daar mikt hij op als je rondjes loopt, lijf = zo ver voor je midden raakt zijn hoef je, rol = zover raakt hij als je net wegrolt of wegdasht
  },
  // de stamp: hoe ver van zijn midden je dan staat en hoeveel graden naast zijn neus, en zoveel tellen tussen twee stampen. op = op zijn achterpoten, val = neerkomen, open = zo lang staat hij daarna stil. voor = zijn hoeven, vanaf zijn midden
  // golf: hoe hard, hoe ver, hoe hoog en hoe dik. Raakt hij je dichterbij dan pak, dan draait hij zich om (keer, rad/s), stapt naar je toe (stap, m/s, tot bij) en raakt hij je raak tellen na de golf. Verder weg krijg je adem tellen de tijd nadat je weer kunt bewegen
  stamp: { van: 2, tot: 9, hoek: 60, tussen: 5, op: .7, val: .12, open: .8, voor: 1.1, golf: { snel: 9, ver: 10, hoog: .35, dik: .5 }, pak: 4.5, raak: 1, keer: 5, stap: 5, bij: 2.1, adem: .5 },
  // tegen een muur gerend
  suf: { T: 3, snel: 7, zak: .15, schud: .5, uitloop: 6.5, max: 30 }, // zo lang versuft, vanaf welke snelheid, hoe ver hij door zijn poten zakt, wakker schudden. En sta ik zo dicht voor een muur, dan rent hij door tot die muur
  rugsteek: 100                                            // zoveel leven kost het zwaard in zijn rug
};
// slinger je iets kleins rond terwijl er een wakkere muis in de buurt is, dan gaat het wijd en laag rond en blijven ze erbuiten
export const RING = {
  bij: 10, straal: 2.2, hoog: .42, in: .45, traag: .30,    // vanaf hoe dichtbij, hoe wijd en hoe hoog het draait, hoe lang de overgang duurt, en hoeveel trager het dan draait
  aanloop: 1.35, weg: 4, duizelig: 1, rust: 2.4            // waar een muis zijn sprong waagt, hoe ver hij wegvliegt, hoe lang hij duizelig is, en hoe lang tot de volgende het probeert
};
// steken met R2 naar een monster aan het touw: links trekt het touw aan, rechts wacht en steekt recht vooruit
export const PRIK = {
  schade: 50, vuist: 40,                                   // met het zwaard, en met zijn vuist
  stand: .15, over: 2.9, max: 8,                           // zo snel staat hij klaar, vanaf hier haalt hij het monster zelf naar de punt toe, en zo lang wacht hij hooguit
  stoot: .16, vast: .14, terug: .24, los: .12,             // steken, even diep in de stap blijven staan, en terug. los = zo lang duurt het tot de kling eruit is: vanaf dan telt de stick weer
  uitval: .55, bij: .30, voet: .50,                        // zo ver komt zijn lijf naar voren in de stap, zo ver nog bij het bijzetten van zijn achterste voet, en zo ver staat zijn voorste voet voor zijn lijf
  hoog: 1.06, wacht: .70, snel: 9                          // hoe hoog het monster hangt, hoe ver voor de punt het wacht, en hoe snel het komt
};
// de grondklap: een licht monster dat aan het touw hangt slaat hij met zijn linkerarm plat op de grond (kwak.js)
export const KWAK = {
  schade: 50, op: .20, neer: .14, vast: .14, terug: .26,   // uithalen, slaan, blijven zitten en overeind
  ver: 1.02, min: .45, snel: 60,                           // zo ver voor zijn voeten komt het neer, minstens zo ver, en zo hard mag het hooguit gaan
  plat: .8, wak: .45                                       // zo lang blijft het plat liggen voor het uit elkaar valt, en zo snel veert het weer op als het nog leeft
};
export const MUUR = { p: [-55, 2, -69], s: [8, 4, 1.2] };  // de muur in zijn cirkel: midden en maten
export const WORP = { klein: 20, middel: 50, snel: 6 };    // een los voorwerp tegen een robot: schade per soort, en vanaf welke snelheid

// ---------------- mijn eigen leven ----------------
export const MIJ = {
  leven: 100, vrij: .8, neer: 2,                           // zo lang niet nog eens geraakt, en zo lang lig ik als het op is
  schade: { beet: 8, bol: 12, hoorn: 20, storm: 35, hoef: 15, kroko: 22, golf: 10 }, om: ['hoorn', 'storm', 'hoef', 'kroko', 'poot' /* van de robotspin */], // bij deze val ik om
  weg: { hoorn: [7, 3.6], storm: [10.5, 4.4], hoef: [7.8, 3.6], kroko: [4.5, 3.8] },            // hoe hard ik dan achteruit en omhoog vlieg
  verdoofd: 1.4, verdoofNa: 3,                              // zo lang kan ik niets na de schokgolf van de neushoorn, en zo lang daarna niet nog eens
  buiten: 3                                                // zo ver buiten de lijn sta ik daarna weer
};

// ---------------- blokken met R1 ----------------
export const BLOK = {
  hoek: 60, draai: 75, optijd: .2, slag: .24, snel: 3,                // graden links en rechts, zo ver opzij van waar je kijkt draait hij er vanzelf heen, precies op tijd, hoe lang de korte slag duurt, en hoe hard hij dan loopt
  bolTerug: 25, bolSnel: 20,                               // schade van een teruggeslagen bol, en hoe hard die teruggaat
  bol: { hoek: 110, optijd: .45, ver: 1.25 },              // tegen kogels is het veel ruimer dan tegen een monster: graden links en rechts, hoe lang het nog op tijd is, en zo ver voor hem slaat hij ze al weg
  muis: { ver: 3, duizelig: 1, optijd: 2 },
  hoorn: { schuif: .5, T: .22 }, hoef: { schuif: 2, T: .40 }, poot: { schuif: 2, T: .40 }, storm: { deel: .5, schuif: 4, T: .55 },
  tik: { kg: 11, ver: 1.5, hoek: 75, snel: 13, op: 4.2 }   // losse dingen wegslaan: tot zoveel kilo, zo ver, en hoe hard
};
// de stunbom (stunbom.js). hand = waar hij loskomt uit zijn rechterhand: naar links (min is rechts), boven zijn voeten, naar voren. los = zoveel tellen na het drukken, T = de hele worp, loop = zo hard kan hij ondertussen lopen
export const STUN = {
  mikTijd: .6, /* zo snel gaat de tijd terwijl je mikt */ schade: 5, tijd: 3, grond: 3.5, lucht: 4.5, duw: 60, laad: 30, oefen: 5, // oefen = opladen in de testwereld
  straal: .13, gewicht: 4, drijf: 5, zink: 1.2, terug: .6,
  hand: { rol: [-.24, .24, .52], gooi: [-.26, 1.72, .36], hoog: [-.20, 1.80, .24] },
  klein: .42, // zo klein (keer zijn volle maat) hangt hij achter op zijn riem
  pak: { riem: .17, heup: .37, groei: [.50, .57], klaar: .66, weg: .58, rust: .95, klik: .87 }, // zijn zwaard zit weg, de kleine bom is los van zijn riem, de schokjes waarmee hij voor hem groot wordt, hij kan gooien. weg = zo lang duurt wegstoppen in een gevecht, rust = zonder monsters erbij, klik = op dit deel daarvan zit hij vast
  rol: { los: .34, T: .80, loop: .45, ver: 20, snel: 11, traag: 8.5, draai: 1.8 }, gooi: { los: .26, T: .62, loop: .7, ver: 18 }, hoog: { los: .30, T: .74, loop: .5, top: 9, min: 3.5, ver: 9, traag: 2, hang: .8, hoek: 24 } // traag/hang: rond het hoogste punt, zolang hij langzamer gaat dan dit, hangt hij zoveel tellen. hoek = zo steil moet je omhoog kijken
};
