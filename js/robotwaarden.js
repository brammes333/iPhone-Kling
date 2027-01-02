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
  { id: 'kooi', soort: 'kooineus', plek: 'kooi', x: 1700, y: 0, z: -1000, r: 13, kleur: '#ff3a1e', aantal: 1, herstel: 0, terug: 1e9, plafond: 8.5 },
  // de zaal in het ruimteschip (zaalspel.js): de octopus-baas (octopus.js). overal = waar je in die zaal ook bent, je bent in zijn kring
  { id: 'octopus', plek: 'zaal', x: 2050, y: 0, z: -500, r: 29, vak: { x: 19.5, z: 20.5 } /* geen kring maar een lang vak, tussen de rijen buizen: zoveel meter opzij en naar voren en achteren */, kleur: '#38e0ff', aantal: 1, herstel: 0, terug: 1e9, overal: true }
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
// de testbuizen in de zaal van de octopus-baas (octopusbuizen.js): twee rechte rijen van zeven, langs de lange kanten (wens van de eigenaar, 1 januari 2027: in rijen, niet in een cirkel om hem heen). plek = [x, z, a] vanuit het midden van de zaal, a = de kant van de wand (zijn voorkant kijkt de zaal in)
// r, h = hoe breed en hoe hoog het glas, voet = zo hoog begint het, per = zoveel scherven per buis
export const BUIS = { n: 14, plek: [-1, 1].flatMap(k => [-15, -10, -5, 0, 5, 10, 15].map(z => [k * 20.5, z, k * Math.PI / 2])), r: .92, h: 4.1, voet: .34, per: 17 };
// de octopus-baas (octopus.js). Hij komt uit Blender en is vijf meter hoog. Tijden zijn die van zijn clips (blender/octopus_beweeg.py)
export const OCTOPUS = {
  naam: 'Octopus', gewicht: 2600, leven: 1500 /* anderhalf keer zoveel als eerst (wens van de eigenaar, 1 januari 2027) */, herstel: 60, stuk: 99,
  // zijn vier fases (wens van de eigenaar, 1 januari 2027), elk met een eigen setje aanvallen. tot = op dit deel van zijn leven stopt de fase: verder zakt hij niet. na = wat er dan komt: de kristalregen of het glas. zwiep = de lage en de hoge zweep samen, greep = de wolfsprong, ban = je boosters uit
  // 1: trots en rechtop. 2: het beest, op handen en tentakels. Dan op de helft van zijn leven het glas: jij wordt razend en daarna hij. 3: alles door elkaar, in het donker met het alarm. 4: kort en fel. fel = zoveel korter zijn zijn pauzes dan
  rondes: [{ tot: .80, na: 'regen', doet: ['zwiep', 'schok', 'puin'] }, { tot: .50, na: 'glas', doet: ['greep', 'klap', 'zwiep', 'ban', 'schok', 'puin'] }, { tot: .26, na: 'regen', doet: ['greep', 'klap', 'zwiep', 'ban', 'schok', 'puin'] }, { tot: 0, fel: .7, tempo: 1.15 /* op het eind doet hij alles 15% sneller (wens van de eigenaar, 2 januari 2027) */, doet: ['greep', 'klap', 'zwiep', 'schok'] }],
  // hangt hij leeg op zijn tentakels, dan kun je hem nog een beetje slaan: hooguit = zoveel van zijn leven, tot je zijn kristal tegen zijn hoofd gooit. kort = zo lang is hij minstens van slag. adem = zoveel tellen tot de eerste aanval van een fase
  slot: { laatst: 6 /* zoveel leven houdt hij over: dan slaat hij nog een keer met alles wat hij heeft, zit hij muurvast, en hak jij de tentakel af (wens van de eigenaar, 1 januari 2027) */, hak: 6 /* om de zoveel tellen roept Kling het nog eens */, tot: .08, na: 2 } /* in de laatste fase gaat hij pas dood als je zoveel verschillende aanvallen hebt gezien. Tot dan stopt zijn leven hier: anders is het slot na een paar tellen voorbij */,
  tussen: { hooguit: .03, kort: .35, adem: .5 },
  // vlak voor de glasaanval springt hij zo vaak dwars door de zaal (wens van de eigenaar, 2 januari 2027). Waar hij neerkomt ligt vast: [x, z] vanaf het midden. Elke dreun breekt een deel van de buizen, na de laatste ligt al het glas op de grond. door = dan begint hij al aan de volgende
  drie: { plek: [[-12.5, 8], [12.5, 0], [-2, -11]], door: 2.98, in: .34 },
  // kan hij je niet te pakken krijgen, dan gooit hij platen of springt hij: ben je zo ver weg (l), ren je zo lang van hem weg (T), of miste hij zo vaak achter elkaar (mis)
  // schuil = zoveel tellen kruip je hooguit ergens achter weg, dan komt hij er toch
  ver: { l: 11, T: 2.2, mis: 3, schuil: .9 },
  // de kristalregen (octopusregen.js). op = zo lang zweeft hij omhoog, zin = en zo lang wacht hij hooguit tot zijn zin af is, hoog = zoveel meter, drijf = zo hard drijft hij naar het midden. duur = zo lang regent het, tegelijk = zoveel schaduwen in het begin en aan het eind, T = zo lang zie je een schaduw voor het kristal er is
  // straal en hoogte = zo ver komt een knal, tussen = zo ver liggen ze minstens uit elkaar, mik = zoveel tellen tussen twee die op jou mikken, dicht = zo'n deel valt rond jou, tot om meter. laatste = zo lang valt het kristal dat in de vloer blijft steken. zwaar = de tweede bui
  regen: { op: 1.5, zin: 3.4, hoog: 4.3, drijf: 13, duur: 8, vak: { x: 21.8, z: 26.2, hok: 4.9 } /* de HELE zaal, tot aan de buizen: de vloer is verdeeld in hokjes en elk hokje komt aan de beurt */, zij: -14 /* hij zweeft achterin: in het midden hangt de alarmlamp, en vanaf hier zie je zijn hoofd er altijd onderdoor */, tegelijk: [46, 50] /* meteen vol (wens van de eigenaar, 2 januari 2027). Meer dan 72 tekent regenbeeld.js er niet */, T: 1.55, straal: 1.55, hoogte: 2.3, tussen: 2.9, mik: .85, dicht: .36, om: 9.5, laatste: 1.15, zwaar: { tegelijk: [50, 56], T: 1.30, mik: .62 } },
  // zijn boosteraanval: aanvallen = zoveel aanvallen lang minstens kun je niet dashen, duur = en zoveel tellen, tussen = zoveel tellen tot hij het weer kan, na = zo kort erna komt zijn eerste aanval. mag = alleen waar je onderdoor kunt rollen of overheen kunt springen
  ban: { aanvallen: 2, duur: 7, tussen: 20, na: .35, mag: ['schok', 'puin'] },
  // de aanval die hij dan altijd eerst doet (maait in octopus.js). slagen = zo vaak slaat hij, tempo = zoveel sneller dan de gewone zwepen, traag = zo snel gaat het stuk waar hij zijn tentakel gespannen houdt, door = vanaf hier in zijn clip begint hij al aan de volgende, weg = zo hard vlieg je naar achteren, kans = zo lang is hij daarna buiten adem
  maai: { slagen: 6, tempo: 1.2, traag: .75, door: 1.52, weg: [7.5, 3.4], kans: 1.25 },
  mep: { straal: [2.3, 2.8], hoog: 1.7, golf: { snel: 12, ver: 7, hoog: 1.2, laag: .8, groei: 5, dik: .8 } },                  // slaat hij van woede om zich heen op de grond, dan raakt elke klap je van zo dichtbij (gewoon en zwaar). Een zware geeft ook een golf: spring eroverheen
  tempo: 1.15,                                             // zo snel gaan al zijn aanvallen (1 = zoals ze in Blender staan). Hoe lang je ze ziet aankomen staat per aanval in octopus.js
  snel: 5, draai: 8, optrek: 18, bij: 4.2,                 // rustig glijden tussen twee aanvallen, draaien (rad/s), optrekken, en tot hoe dichtbij hij dan komt
  // laag op je af glibberen om te slaan of te omhelzen: hoe snel (jij rent 7,4 en sprint 13), hoe scherp hij bijstuurt, hoe lang hooguit, vanaf welke afstand, en hoe ver hij daarbij heen en weer slingert (in rad)
  storm: { snel: 16 /* was 21 (wens van de eigenaar, 1 januari 2027: het rennen naar je toe was soms te snel) */, optrek: 90, draai: 10, duur: 2.6, tot: 46, slinger: .50, aanloop: { ver: 17, opzij: .5, max: 1.2, soms: .4 } /* razend neemt hij soms eerst een aanloop, op zijn handen: hij rent in een boog voor je langs weg, draait om, en komt dan recht op je af. Hoe ver van je af, hoe schuin, hoe lang hoogstens, en hoe vaak */ },
  om: 4.2, door: 5, grijp: 55, naslag: 8,              // hij staat nooit stil: zo hard glijdt hij dichtbij om je heen, zo hard gaat hij nog vooruit als hij slaat, zo snel verandert hij van richting, en zo snel draait hij na een klap weer naar je toe
  // achter je aan met een tentakel in de lucht: zo dicht komt hij achter je, zo hard glijdt hij opzij, zo snel draait hij mee, en zoveel tellen voor de knal ligt de plek vast: dan blijft de schaduw liggen. langer = zoveel tellen houdt hij zijn tentakel extra lang omhoog. marge = zoveel meter achter je slaat het in als je dasht. min, max = hoe ver zijn punt komt, breed en diep = hoe groot de plek is, na = zo lang duurt het uitzwaaien
  zweep: { langer: .22, bij: 4.9, om: 4.5, keer: 10, vast: .26, marge: 2.3, min: 2.6, max: 8.6, breed: .75, diep: 1.3, na: .45 },
  // de klap van boven: om en om, elke keer opnieuw op jou gemikt, terwijl hij achter je aan rent. Er loopt eerst een rilling door zijn tentakel omhoog (RIL in octopus.js): is die bij de punt, dan slaat hij. langer = zoveel tellen duurt het opladen per tentakel extra, zolang die rilling loopt (wens van de eigenaar, 1 januari 2027). Dezelfde getallen als bij de zweep, maar breder en dieper
  klap: { langer: .55, bij: 4.3, om: 3, keer: 11, vast: .34, marge: 2.6, min: 2.6, max: 9.4, breed: 1.15, diep: 1.7, na: .42 },
  wijk: { bij: 4.4, T: .42, van: 1.22, duw: 7 }, // haal je uit terwijl je hem niet kunt raken, dan slaat hij je zwaard met zijn tentakel weg (wens van de eigenaar, 2 januari 2027): van zo dichtbij, zo lang, vanaf waar in de clip Hoogzwiep, en zo hard stuit je terug
  weer: { geest: 4.2, schade: 16, weg: [9, 4] }, // vlieg je aan je touw op hem af terwijl hij niet leeg of versuft is, dan duwt hij je met zijn geest van zich af: zo dichtbij, wat het je kost, en hoe hard je wegvliegt
  // de sprong naar je toe: voor = zoveel meter voor je wil hij landen, vast = zoveel tellen voor hij neerkomt ligt de plek vast, snel = hoe hard hooguit (m/s), raak = sta je zo dichtbij, dan komt hij op je neer, keer = hoe snel hij draait. tussen = zoveel andere aanvallen doet hij er minstens tussen (wens van de eigenaar, 1 januari 2027: niet te vaak)
  sprong: { voor: 1.3, vast: .50, snel: 38, raak: 2.1, keer: 9, tussen: 2 },
  golf: { snel: 15, ver: 24, hoog: 2.5, laag: .9, groei: 8, dik: 1.0 }, // de kring die daar vandaan rolt: hoe hard, hoe ver, hoe hoog en hoe dik. Vlak bij hem is hij laag, en na groei meter is hij op zijn hoogst. Een gewone sprong komt 2,2 m hoog en een dubbele minstens 2,8: verderop moet je dus dubbel springen
  rem: 12, /* ligt de plek vast, dan gaat hij zo vlug over van achter je aan naar die plek toe */ volg: 12,                                                // terwijl hij uithaalt glijdt hij hooguit zo hard met je mee, tot vlak voor de klap. Wegrennen is dus niet genoeg
  // na een reeks aanvallen is hij even buiten adem, en dan kun je hem raken: na hoeveel (n, en als hij boos is), hoe lang (kans), en hoeveel korter dat is als hij boos is
  reeks: { n: [2, 3], boos: [3, 4], kans: .95, korter: .8 },
  // de kansen die je zelf afdwingt (octopuskans.js, wens van de eigenaar, 1 januari 2027): zo lang is hij open als zijn zuignap vastzit na zijn tweede klap, als hij in een buis knalt, en als hij zijn eigen paneel tegen zijn kop krijgt. boos = zoveel korter als hij razend is, hooguit = zoveel van zijn leven kun je er dan af slaan (greepHooguit = als je je uit zijn greep losrukt), en dan breekt hij los
  // zit zijn zuignap vast, dan kun je hem een keer slaan: ruk = zoveel tellen daarna rukt hij zich los, los = zo lang schiet hij dan achteruit, en terug = hoe hard
  // bij en zij = zo dicht voor een buis moet je staan, en zo recht. lok = dash je in zoveel tellen voor hij neerkomt, dan gaat hij erin. snel = zo hard schiet hij door, voor = zo ver voor het midden van de buis blijft hij steken. heel = zoveel buizen blijven er zeker staan tot zijn glasaanval: dan knappen ze allemaal (octopusbuizen.js)
  // ruglig = zo lang duurt het als zijn wolfsprong mist: hij valt op zijn rug en krabbelt overeind (schuif = zo vlug remt hij dan af, opNa = vanaf dan mag hij eerder op). kristal = zo lang zit hij op zijn handen als jij zijn kristal tegen zijn hoofd gooide (kristalHooguit = zoveel kun je er dan af slaan, kristalMin = zo lang duurt het minstens)
  kansen: { vast: .9 /* was 1,8: hij moet twee keer zo snel loskomen (wens van de eigenaar, 1 januari 2027) */, ruk: .20, los: .5, terug: 12, ruglig: 3.5, schuif: 1.45 /* was 3,2: hij schuift veel verder door */, op: { na: .45, neer: 6, op: 2.4 } /* kun je hem niet meer raken, dan komt hij meteen overeind: na zoveel tellen, en zoveel keer zo snel (wens van de eigenaar, 2 januari 2027) */, kristal: 4.6, kristalHooguit: .08, kristalMin: 1.5, greepHooguit: .09, buis: 2.4, plaat: 1.9, boos: .82, hooguit: .12, bij: 5.4, zij: 2.6, lok: .62, snel: 24, voor: 1.75, heel: 6, sprong: 2 /* zoveel buizen breekt een sprong hooguit: er moet genoeg glas blijven staan voor zijn glasaanval */ },
  // de platen uit de vloer (octopuspuin.js). kans = zo lang staat hij daarna buiten adem, Je moet zien welke er komt en van welke kant (wens van de eigenaar, 1 januari 2027). Daarom hangen ze eerst donker achter hem, en komt alleen de plaat die aan de beurt is naar voren, aan zijn eigen kant. klaar = van wanneer tot wanneer voor de worp dat gebeurt, buig = en dan verbuigt hij hem, langer = zoveel tellen extra houdt hij hem daar, wacht = zoveel tellen extra wacht hij eerst tot de vorige voorbij is. opzij = zo ver opzij hooguit. snel = zo hard vliegt een paneel (m/s), vlucht = zo kort en zo lang duurt dat, boog = zoveel meter opzij zwaait hij om, kop = op deze hoogte komt hij aan: op je hoofd. Wie rolt (net = of net gerold heeft) laat hem over zich heen gaan. Dash je ervan weg, ook al vroeg tellen voor de worp, dan is hij je kwijt. door = zo lang vliegt hij dan nog verder. straal en hoog = zo dichtbij en zo laag moet je zijn om geraakt te worden, stuur = zo snel stuurt hij bij, weg = zo zuiver opzij moet je dash zijn (1 = precies opzij, 0 = recht naar voren of naar achteren)
  puin: { van: 3, tussen: 6, kans: 1.1, klaar: [.50, .32], buig: [.50, .24], langer: .30, wacht: .26, opzij: 4.2, snel: 31, vlucht: [.36, .64], straal: 1.4, hoog: 1.9, stuur: 46, boog: 3.8, kop: 1.5, net: .24, rol: .8 /* rol je vaker dan dit achter elkaar, dan helpt het niet: een goed getimede rol wel, blijven rollen niet (wens van de eigenaar, 2 januari 2027) */, vroeg: .25, door: .30, ver: 7.5 /* zo ver haalt hij een los vloerpaneel vandaan */, knop: .34, weg: .42,
    /* het laatste paneel houdt hij langer vast, en dat kun je vangen met je touw (octopuskans.js): van en tot zoveel tellen voor de worp, en hoe langzaam zijn clip dan gaat. terug = zo hard vliegt het dan naar zijn kop, kost = wat hem dat kost */ hang: [.60, .18, .40], gewicht: 11, terug: 34, kost: 30 },
  // zijn grote aanval met glas, op de helft van zijn leven (octopusglas.js). over = zoveel leven houd je altijd over, kans = zo lang is hij daarna buiten adem
  glas: { vloer: .44 /* lager kun je hem niet slaan tot hij zelf razend is geworden: dat stuk van het gevecht komt altijd */, over: 5, deel: 3 /* zoveel kost elk van de zeven ladingen voor de laatste */, kans: 1.1 /* zo lang staat hij te tollen van jouw bliksem: dan kom jij net overeind */, vast: .20 /* zo lang houdt het kristal je zwaard tegen voor het breekt */, schild: 7 /* zo lang wacht hij hooguit op jouw klap, voor hij zelf razend wordt */, raas: .55 /* zoveel harder ren je zolang */, woest: 1.5 /* zoveel harder sla je daarna, in je razernij (net als bij de robotspin) */ },
  pauze: [.35, .60], boos: { pauze: .55, tempo: 1.12 }, // (1 januari 2027, was .08 tot .25: hij mocht ietsje minder snel achter elkaar) rust tussen twee aanvallen. Is hij razend: kortere rust, en zijn aanvallen gaan zoveel sneller
  schade: { zweep: 13, klap: 20, zwiep: 12, hoogzwiep: 12, schok: 18, kristal: 14, knijp: 4, mep: 12, smijt: 18, puin: 15, glas: 9 /* de laatste lading. Samen met de zeven ervoor 30% van je leven */ },
  weg: { zweep: [5.5, 3], klap: [5.5, 3.2], zwiep: [4.5, 2.8], hoogzwiep: [5, 2.8], schok: [8, 4], kristal: [5, 3.6], smijt: [4.2, 2.6] /* terug van de buis of de muur af */, puin: [6.5, 3.4], glas: [-3.2, 0] /* naar voren, en niet de lucht in */ }, // hoe hard je dan weg vliegt en hoe hoog
  wankel: 1.3, na: .7,                                     // zo lang is hij van slag als je precies op tijd blokt, en zo lang wacht hij nadat je van hem af sprong
  // waar hij mikt (mikpunt in octopus.js). Hij rekent erop dat je zoveel van je vaart houdt (voor, m/s). Dash je (na = zo lang telt die nog) of sprint je (harder dan vlug), dan is hij net te laat: dan slaat het vlak achter je hielen in
  mik: { voor: 5, na: .42, vlug: 10 },
  praat: 3.2, razend: [2.36, 4.76],                        // zo lang staat hij trots voor je als je binnenkomt. Wordt hij razend (nadat jij razend werd): vanaf wanneer hij om zich heen slaat, en tot wanneer. De eerste klap valt .92 later, precies op "ENOUGH!"
  // de wolfsprong (octopusgreep.js). aan = zo dichtbij duikt hij in elkaar, en bij = tot hier kruipt hij dan nog. buk = van wanneer tot wanneer in de clip houdt hij dat vast, en zoveel tellen langer. volg en keer = zo hard en zo snel volgt hij je dan
  // arm = zo ver voor hem grijpt zijn hand, ver = zo ver springt hij minstens en hooguit, marge = zo ver achter je landt hij na een dash. raam = zoveel voor en na het dichtklappen kan hij je pakken. breed, diep en hoog = binnen dit vak. net = zo kort na het rollen telt het nog. knop = zoveel tellen ervoor komt de rolknop in beeld
  // druk = zo vaak drukken om los te komen (op de helft laat een tentakel los, op het eind de andere), zak = zoveel tikken per tel zakt het weer. rondes = zo vaak knijpt hij heen en weer voor hij je wegsmijt (smijt = hoe hard, m/s), los = schade als je jezelf lossnijdt, suf = zo lang is hij dan versuft
  // ren = sta je verder weg dan aan, dan komt hij eerst achter je aan rennen. Minstens min tellen, en vanaf van (meter) zakt hij in volle galop steeds lager tot hij springt. bij = zo ver van je af zet hij zich dan het liefst af: hij kiest zijn vaart zo dat hij daar precies op tijd is. vloer = langzamer dan dit gaat hij niet, rem = zo rustig mindert hij vaart, buk = zoveel tellen langer zie je hem gebukt
  greep: { aan: 5.2, tot: 9.5, bij: 5.6, ren: { van: 16, min: 2.3 /* eerst echt achter je aan, zeker twee tot drie tellen (wens van de eigenaar, 2 januari 2027) */, rond: 8.6, om: 9.5 /* ben je dichterbij dan rond, dan rent hij zolang om je heen, zo hard (m/s) */, bij: 6.4, vloer: 4.8, rem: 30, buk: .12 }, sprongen: 3 /* zo vaak probeert hij het. De eerste keren grijpt hij kort onder het galopperen, en rent hij je meteen weer achterna. Pas de laatste keer springt hij voluit, en glijdt hij door als hij mist (wens van de eigenaar, 2 januari 2027) */, kort: { in: .12 /* hier begint het in zijn clip */, van: 9, bij: 4.2, ver: [.5, 2.6], diep: 2.7, lift: .4 }, weer: .9 /* zo lang rent hij daarna minstens weer achter je aan */, laatst: 1.25 /* en de laatste keer zoveel harder */, kristal: .9 /* wil hij zijn kristal terug, dan rent hij maar zo kort */, spoed: 1.5 /* zoveel sneller gaat de sprong zelf */, glij: [20, 27] /* zo hard schuift hij daarna op zijn rug door */, buk: [.30, .52, .22], volg: 15, keer: 8, arm: 2.35, ver: [.8, 9.5], marge: 1.9, raam: [.06, .19], breed: 1.7, diep: 3.6, hoog: 3.2, net: .18, dash: .20 /* je dash moet nog zo vers zijn */, knop: .70, tussen: 6, druk: 13, zak: .9, rondes: 3, smijt: 34, los: 34, suf: 2.8 },
  // na de regen is zijn geest leeg en hangt hij op zijn tentakels: zo lang wacht hij op jou (duur), en zo ver van je af steekt het kristal in de vloer (ver)
  laad: { ziet: 1 /* zo lang hangt hij uitgeput, dan ziet hij zijn kristal in de vloer en stormt hij eropaf (wens van de eigenaar, 2 januari 2027) */, rent: [1.7, 2.6, 11] /* zo kort en zo lang doet hij daarover, en zo hard gaat hij daartussen (m/s) */, pak: 2.2, duur: 9 /* zo lang heb je om zijn kristal kapot te slaan of los te trekken */, ver: 9.5, hak: 2.3 /* van zo dichtbij raakt je zwaard het */, heel: 2.0 /* ben je te laat, dan geneest hij: zo lang duurt dat */ },
  // het kristal dat in de vloer bleef steken (kristalbuit.js). hoog = zo ver steekt het eruit, ruk = zo lang trek je eraan voor het losschiet, touw = zoveel keer zo lang is je touw als je het rondslingert, haalt = zoveel tellen nadat je het hebt komt hij het halen, pak = wat het je kost als dat lukt. terug = zo hard vliegt het naar zijn hoofd (m/s), schade = wat hem dat kost
  buit: { gewicht: 12, hoog: .42, ruk: .40, touw: 1.9, haalt: .30, pak: 8, terug: 34, schade: 70, stuk: 35 /* sla je het kapot, dan doet dat hem half zoveel pijn als tegen zijn hoofd */ }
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
