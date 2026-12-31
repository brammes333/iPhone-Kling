// Alle getallen van de robots, de cirkels, zijn eigen leven en het blokken bij elkaar. Afstanden in meters, tijden in seconden, snelheden in m/s.
// Een vierde robot erbij: een cirkel in CIRKELS, een blok met getallen hieronder, en een eigen bestand zoals muis.js dat je in robots.js aan SOORTEN toevoegt.

import { BUIZEN, HAL, inHal, KAMERS } from './rioolkaart.js';
// ---------------- de cirkels ----------------
export const CIRKELS = [
  { id: 'muis', x: 32, z: 58, r: 25, kleur: '#ff9a3c', aantal: 3 },
  { id: 'vleermuis', x: -48, z: 52, r: 28, kleur: '#b06bff', aantal: 2 },
  { id: 'neushoorn', x: -55, z: -55, r: 28, kleur: '#ff4a3d', aantal: 1 },
  { id: 'octopus', x: 58, z: -60, r: 23, kleur: '#38e0ff', aantal: 1 }, // de octopus-baas (octopus.js): de lege hoek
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
// de octopus-baas (octopus.js). Hij komt uit Blender en is vijf meter hoog. Tijden zijn die van zijn clips (blender/octopus_beweeg.py)
export const OCTOPUS = {
  naam: 'Octopus', gewicht: 2600, leven: 1000, herstel: 60, stuk: 99,
  // zijn vier rondes (wens van de eigenaar, 31 december 2026), elk met een eigen setje aanvallen. tot = op dit deel van zijn leven stopt de ronde: verder zakt hij niet. zwiep = de lage en de hoge zweep samen. De laatste is langer, want dan ben jij razend en sla je harder
  rondes: [{ tot: .80, doet: ['zweep', 'schok'] }, { tot: .60, doet: ['zwiep', 'klap'] }, { tot: .40, doet: ['puin', 'greep', 'zweep'] }, { tot: 0, doet: ['zwiep', 'schok', 'klap'] }],
  // tussen twee rondes schiet hij zijn kristallen, en dan is hij leeg. hooguit = zoveel van zijn leven kun je er dan af slaan, daarna komt hij weer op gang. kort = zo lang is hij dan nog van slag. adem = zoveel tellen tot de eerste aanval van een ronde, en als Kling eerst nog zegt wat er komt
  tussen: { hooguit: .08, kort: .35, adem: [.5, 1.5], glas: 2.2 },
  tempo: 1.15,                                             // zo snel gaan al zijn aanvallen (1 = zoals ze in Blender staan). Hoe lang je ze ziet aankomen staat per aanval in octopus.js
  snel: 5, draai: 8, optrek: 18, bij: 4.2,                 // rustig glijden tussen twee aanvallen, draaien (rad/s), optrekken, en tot hoe dichtbij hij dan komt
  // laag op je af glibberen om te slaan of te omhelzen: hoe snel (jij rent 7,4 en sprint 13), hoe scherp hij bijstuurt, hoe lang hooguit, vanaf welke afstand, en hoe ver hij daarbij heen en weer slingert (in rad)
  storm: { snel: 21, optrek: 90, draai: 10, duur: 2.6, tot: 46, slinger: .50, aanloop: { ver: 17, opzij: .5, max: 1.2, soms: .4 } /* razend neemt hij soms eerst een aanloop, op zijn handen: hij rent in een boog voor je langs weg, draait om, en komt dan recht op je af. Hoe ver van je af, hoe schuin, hoe lang hoogstens, en hoe vaak */ },
  om: 4.2, door: 5, grijp: 55, naslag: 8,              // hij staat nooit stil: zo hard glijdt hij dichtbij om je heen, zo hard gaat hij nog vooruit als hij slaat, zo snel verandert hij van richting, en zo snel draait hij na een klap weer naar je toe
  // achter je aan met een tentakel in de lucht: zo dicht komt hij achter je, zo hard glijdt hij opzij, zo snel draait hij mee, en zoveel tellen voor de knal ligt de plek vast. marge = zoveel meter achter je slaat het in als je dasht. min, max = hoe ver zijn punt komt, breed en diep = hoe groot de plek is, na = zo lang duurt het uitzwaaien
  zweep: { bij: 4.9, om: 4.5, keer: 10, vast: .07, marge: 2.3, min: 2.6, max: 8.6, breed: .75, diep: 1.3, na: .45 },
  // de klap van boven: om en om, elke keer opnieuw op jou gemikt. Dezelfde getallen als bij de zweep, maar breder en dieper
  klap: { bij: 4.3, om: 3, keer: 11, vast: .09, marge: 2.6, min: 2.6, max: 9.4, breed: 1.15, diep: 1.7, na: .42 },
  weer: { geest: 4.2, schade: 16, weg: [9, 4] }, // vlieg je aan je touw op hem af terwijl hij niet leeg of versuft is, dan duwt hij je met zijn geest van zich af: zo dichtbij, wat het je kost, en hoe hard je wegvliegt
  // de sprong naar je toe: voor = zoveel meter voor je wil hij landen, vast = zoveel tellen voor hij neerkomt ligt de plek vast, snel = hoe hard hooguit (m/s), raak = sta je zo dichtbij, dan komt hij op je neer, keer = hoe snel hij draait
  sprong: { voor: 1.3, vast: .34, snel: 38, raak: 2.1, keer: 9 },
  golf: { snel: 15, ver: 24, hoog: 2.5, laag: .9, groei: 8, dik: 1.0 }, // de kring die daar vandaan rolt: hoe hard, hoe ver, hoe hoog en hoe dik. Vlak bij hem is hij laag, en na groei meter is hij op zijn hoogst. Een gewone sprong komt 2,2 m hoog en een dubbele minstens 2,8: verderop moet je dus dubbel springen
  volg: 12,                                                // terwijl hij uithaalt glijdt hij hooguit zo hard met je mee, tot vlak voor de klap. Wegrennen is dus niet genoeg
  // na een reeks aanvallen is hij even buiten adem, en dan kun je hem raken: na hoeveel (n, en als hij boos is), hoe lang (kans), en hoeveel korter dat is als hij boos is
  reeks: { n: [2, 3], boos: [3, 4], kans: .95, korter: .8 },
  // de platen uit de vloer (octopuspuin.js). kans = zo lang staat hij daarna buiten adem, buig = van wanneer tot wanneer voor de worp hij een plaat verbuigt, klaar = zoveel tellen voor de worp hangt hij voor hem. snel = zo hard vliegt een paneel (m/s), straal en hoog = zo dichtbij en zo laag moet je zijn om geraakt te worden, stuur = zo snel stuurt hij bij als je dasht, boog = zoveel meter opzij vliegt hij om, weg = zo zuiver opzij moet je dash zijn (1 = precies opzij, 0 = recht naar voren of naar achteren)
  puin: { van: 3, tussen: 6, kans: 1.1, klaar: .50, buig: [.92, .34], snel: 50, straal: 1.4, hoog: 1.9, stuur: 46, boog: 2.8, weg: .42 },
  // zijn grote aanval met glas, een keer per gevecht (octopusglas.js). over = zoveel leven houd je altijd over, kans = zo lang is hij daarna buiten adem
  glas: { vloer: .27 /* lager kun je hem niet slaan tot hij zelf razend is geworden: dat stuk van het gevecht komt altijd */, over: 5, kans: 2.5 /* waarvan je de eerste tel nog overeind komt */, woest: 1.5 /* zoveel harder sla je daarna, in je razernij (net als bij de robotspin) */ },
  pauze: [.08, .25], boos: { pauze: .5, tempo: 1.12 }, // rust tussen twee aanvallen. Is hij razend: kortere rust, en zijn aanvallen gaan zoveel sneller
  schade: { zweep: 13, klap: 20, zwiep: 12, hoogzwiep: 12, schok: 18, kristal: 14, knijp: 4, smijt: 15, puin: 15, glas: 50 /* de helft van je leven */ },
  weg: { zweep: [5.5, 3], klap: [5.5, 3.2], zwiep: [4.5, 2.8], hoogzwiep: [5, 2.8], schok: [8, 4], kristal: [5, 3.6], smijt: [9.5, 3.4], puin: [6.5, 3.4], glas: [-3.2, 0] /* naar voren, en niet de lucht in */ }, // hoe hard je dan weg vliegt en hoe hoog
  wankel: 1.3, na: .7,                                     // zo lang is hij van slag als je precies op tijd blokt, en zo lang wacht hij nadat je van hem af sprong
  // de kristallen: hij wijst naar je en schiet ze achter elkaar op je af, en ze ontploffen meteen. mik = zo lang volgt de schaduw je al voor de eerste inslag. jaag = zo hard komt die achter je aan (m/s). Hij mikt op raak, ook als je rent. Alleen na een dash (na = zo lang telt die nog) of in je sprint (harder dan vlug) is hij net te laat: dan slaat het vlak achter je hielen in, net = zoveel meter buiten de rand van de knal, buig = zo hard stuurt een kristal in de lucht nog bij.
  // raam = zoveel tellen voor de inslag staat de plek vast, en hij rekent erop dat je zoveel van je vaart houdt (voor, m/s). snel = hoe hard ze vliegen (m/s), vlucht = hoe lang minstens en hooguit, straal en hoog = hoe wijd ze ontploffen
  kristal: { mik: .75, jaag: 30, voor: 5, na: .42, vlug: 10, net: .45, buig: 40, raam: .30, snel: 60, vlucht: [.08, .22], straal: 2.0, hoog: 2.6 },
  praat: 3.2, razend: [2.36, 4.76],                        // zo lang staat hij trots voor je als je binnenkomt. Wordt hij razend (nadat jij razend werd): vanaf wanneer hij om zich heen slaat, en tot wanneer. De eerste klap valt .92 later, precies op "ENOUGH!"
  // de omhelzing: twee tentakels zwaaien van buiten naar binnen om je heen. aan, in = zo dichtbij stormt hij, en daar begint dan de clip. mik = tot dan draait hij nog mee. Tussen zijn tentakels ben je gepakt: breed = opzij, diep = voor hem uit, hoog = tot zo hoog. sluit = hoe snel ze dichtgaan
  // Wegrennen, springen en dashen helpen niet: tot ze dicht zijn glijdt hij met je mee (volg = hoe snel hooguit, keer = hoe snel hij dan draait, bij = zo dichtbij wil hij je). Alleen rollen: dan ga je eronderdoor. onder = zo lang staat hij daarna met lege armen
  // druk = zo vaak drukken om los te komen (op de helft laat een tentakel los, op het eind de andere), zak = zoveel tikken per tel zakt het weer. rondes = zo vaak knijpt hij heen en weer voor hij je wegsmijt, los = schade als je jezelf lossnijdt, suf = zo lang is hij dan versuft
  greep: { tot: 4.4, aan: 7, in: .16, mik: .74, zwaai: [1.04, 1.72] /* dan komt eerst zijn linker en dan zijn rechter tentakel over je heen (VT in octopus_beweeg.py) */, T: 2.6, breed: 1.9, diep: 4.0, hoog: 4, tempo: .74, sluit: .70, volg: 20, keer: 8, bij: 1.8, onder: 1.0, mis: .30, tussen: 6, druk: 13, zak: .9, rondes: 3, los: 34, suf: 2.8 },
  // na het gooien is zijn geest leeg: zo lang laadt hij op (duur), en zolang zweeft er een kristal los bij zijn hoofd (open). Heb jij het te pakken, dan komt hij hooguit zo lang niet op gang (na)
  laad: { duur: 3.5, open: [.25, 3.2], na: 5 },
  // het gestolen kristal. plek = waar het zweeft (naast zijn hoofd). Op de grond geslagen: schade, hoe ver de knal komt en hoe lang hij versuft is. worp = als je het gooit. breekt = zo hard moet het ergens tegenaan komen (m/s), ligt = zo lang blijft het liggen
  buit: { gewicht: 12, plek: [1.25, 3.75, .95], schade: 70, straal: 5.6, suf: 3.4, worp: 20 /* en de botsing zelf telt ook nog */, worpStraal: 2.8, worpSuf: 1.3, breekt: 5.5, ligt: 5 }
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
  plat: .8, wak: .45,                                      // zo lang blijft het plat liggen voor het uit elkaar valt, en zo snel veert het weer op als het nog leeft
  // met het kristal van de octopus: hetzelfde, maar met een lang touw en al zijn kracht. De eerste rij is dezelfde als hierboven. naar = zo dicht bij de baas slaat hij hem naar de baas toe
  zwaar: { op: .60, neer: .17, vast: .32, terug: .44, ver: 4.6, min: 1.3, snel: 150, naar: 14 }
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
