// De plattegrond van het riool: alle maten en getallen bij elkaar. Regels staan in riool.js, krokodil.js en bom.js, het beeld in rioolbeeld.js en krokodilvorm.js.
// Het riool ligt ver van de testwereld, met de loopvloer op y = 0. Alleen de eerste buis ligt hoger (HOOG): die komt hoog in de muur van de rattenkamer uit. yaw 0 kijkt naar +z, yaw 90 graden naar +x.
const D = Math.PI / 180, op = (p, yaw, l) => ({ x: p.x + Math.sin(yaw) * l, z: p.z + Math.cos(yaw) * l });
export const HOOG = 7;                                                      // zoveel meter ligt de eerste buis hoger dan de rest
export const BUIS = { R: 4.4, cy: 4.2, half: 3.2, water: .12 };             // een echte ronde buis: straal, hoogte van het midden (dus onderin y = -.2), hoe ver opzij je nog kunt lopen, en waar het stroompje staat
export const bodemY = zij => BUIS.cy - Math.sqrt(Math.max(0, BUIS.R ** 2 - zij * zij)); // hoogte van de ronde bodem, zoveel meter naast het midden
export const ONDIEP = .16;                                                  // zo hoog staat het water op de vloer van kamer 1 en 2 (vloer op y = 0): je waadt erdoor
// de eerste buis, waar hij wegrent voor de golf: op hoeveel meter langs de buis alles ligt. Ertussen zit steeds zo'n 20 tot 25 meter gewoon rennen, om op adem te komen
export const REN = { gat1: [44, 48], dash: 20, laag: 93.2, krat: 118, gat2: [145, 149.5], l: 153.5 };
// vlak voor een gat, de lage buis en de kisten houdt de golf even afstand (GOLF.nauw). Zo is een sprong of een rol moeilijk maar eerlijk. Overal daartussen haalt hij je in als je alleen maar rent
export const NAUW = [[REN.gat1[0] - 9, REN.gat1[1] + 1.5], [REN.laag - 8, REN.laag + 2.5], [REN.krat - 9, REN.krat + 3.5], [REN.gat2[0] - 9, REN.gat2[1] + 1.5]];
const HL = 72; /* zo lang is de sluishal: maak je hem langer, dan schuift alles erachter mee */
const K1 = { x: 300, z: REN.l + 1.5, r: 14, hoog: 17 }, y2 = 45 * D, K2 = { ...op(K1, y2, HL + 45), r: 14, hoog: 9 }, KB = { x: K2.x, z: K2.z + 75, r: 27, hoog: 15 };
export const KAMERS = { muis: K1, vleermuis: K2, baas: KB };
// buizen: van een punt, een kant op, zo lang. y = hoeveel hoger hij ligt, gaten = stukken zonder vloer [van, tot] langs de buis
export const BUIZEN = [
  { id: 'A', p: { x: 300, z: -12 }, y: HOOG, yaw: 0, l: REN.l, gaten: [REN.gat1, REN.gat2] },   // begin tot kamer 1
  { id: 'B', p: op(K1, y2, 13.5), yaw: y2, l: 9.5, gaten: [] },                          // kamer 1 tot de sluishal
  { id: 'C', p: op(K2, 0, 13.5), yaw: 0, l: 35, gaten: [] },                             // kamer 2 tot de krokodil
  { id: 'D', p: op(KB, 0, 26.5), yaw: 0, l: 52, gaten: [] },                             // de uitgang: een lange buis, waar je Kling achterna loopt naar het licht (buisscene.js)
  { id: 'E', p: op(K1, y2, HL + 22), yaw: y2, l: 9.5, gaten: [] }                             // de sluishal tot kamer 2
].map(B => ({ y: 0, ...B }));
// de sluishal tussen kamer 1 en 2: hier leer je slingeren, muursprongen, gooien en terugkaatsen. Alles in meters langs de hal (l), opzij (zij) en omhoog (y)
export const HAL = {
  p: op(K1, y2, 22.5), yaw: y2, l: HL, half: 6, hoog: 17,
  gat: [5, 19], ring: [12, 9.6],                                            // het brede gat met water, en de haakring erboven: [langs, hoogte]
  dam: { van: 24, sleuf: 29, tot: 58, y: 9, half: 1.5 },                    // de dam: voorkant, achterkant van de schacht, einde van de bovenvloer, hoe hoog, en hoe breed de schacht (half)
  poort: { l: 40, half: 2.2, hoog: 4 },                                     // het hek op de dam
  knop: { l: 39.45, y: 14.6, zij: 0, r: 1.0 },                              // de schakelaar boven dat hek, en hoe groot. Hoe goed je moet mikken staat in schakelaar.js
  kast: { l: 56, zij: 2.4, r: 26 },                                         // het kapotte kastje op zijn paal, 16 m achter het hek, en vanaf hoe ver het wakker is. Schieten doet het pas als hij door het hek is
  spul: [[32.2, -2.6], [33.1, -3.4], [32.4, -4.2], [34.2, -2.9]],           // hier liggen de dingen om mee te gooien
  punten: [[20, 0], [30.6, 9], [42, 9]]                                     // voorbij deze plekken ga je daar verder als je dood bent: [langs, hoogte]
};
export const inHal = (l, y = 0, zij = 0) => ({ x: HAL.p.x + Math.sin(HAL.yaw) * l + Math.cos(HAL.yaw) * zij, y, z: HAL.p.z + Math.cos(HAL.yaw) * l - Math.sin(HAL.yaw) * zij });
export const langsHal = p => { const x = p.x - HAL.p.x, z = p.z - HAL.p.z; return { l: x * Math.sin(HAL.yaw) + z * Math.cos(HAL.yaw), zij: x * Math.cos(HAL.yaw) - z * Math.sin(HAL.yaw) }; };
export const GAT = { diep: 3.2, water: -1.4 };                              // hoe diep een gat is, en waar het water staat
export const LAAG = { langs: REN.laag, onder: 1.12, dik: 1.1 };                   // de lage buis in buis A: langs = meters vanaf het begin van de buis
export const KRATTEN = [[0, -1.4], [0, 0], [.2, 1.4], [2, .6], [2, -.8]].map(([l, zij]) => [REN.krat + l, zij]); // in buis A: [langs, opzij]. Deze zijn broos: een gewone slag of stoot is genoeg (breekt in slag.js)
// hekken: midden op de vloer, kant waar ze heen kijken, en of ze in het begin dicht zijn. nat = geen echt hek maar de waterval: je ziet het niet, maar je kunt er niet door terug
export const HEKKEN = [
  { id: 'achter1', p: op(K1, 180 * D, 13.8), y: HOOG, nat: true, yaw: 0, dicht: false }, { id: 'uit1', p: op(K1, y2, 14.6), yaw: y2, dicht: true },
  { id: 'achter2', p: op(K2, y2 + 180 * D, 14.6), yaw: y2, dicht: false }, { id: 'uit2', p: op(K2, 0, 14.6), yaw: 0, dicht: true },
  { id: 'achterB', p: op(KB, 180 * D, 27.6), yaw: 0, dicht: false }, { id: 'uitB', p: op(KB, 0, 27.6), yaw: 0, dicht: true }
];
export const RINGEN = [(q => [q.x, q.y, q.z])(inHal(...HAL.ring))];
// plekken waar hij opnieuw begint: positie, kijkrichting
export const PUNTEN = { begin: { x: 300, y: HOOG, z: 0, yaw: 0 }, muis: { x: 300, z: K1.z - 5.5, yaw: 0 }, gang: { ...op(K1, y2, 11), yaw: y2 }, ...Object.fromEntries(['gat', 'dam', 'kast'].map((n, i) => [n, { ...inHal(...HAL.punten[i]), yaw: y2 }])), vleermuis: { ...op(K2, y2 + 180 * D, 11), yaw: y2 }, baas: { ...op(KB, 180 * D, 24.6), yaw: 0 } };
// de golf in buis A. langs = meters vanaf het begin van de buis (hij begint zelf op 12)
// het water door de eerste buis. snel = zijn vaart (rennen is 7,4, steeds dashen bijna 12, sprinten 13): wie alleen rent wordt gepakt. bij = ligt hij verder achter dan dit, dan haalt hij in met `trek` erbij per meter, hooguit `top`: zo zit hij je altijd op de hielen. adem = zoveel ruimte laat hij je helemaal aan het begin, nauw = en vlak voor een hindernis (NAUW). Sta je daar langer dan `stil` tellen, dan komt hij toch
// wacht = zo lang geeft het hem aan het begin om weg te rennen als hij nog stilstaat, op zoveel meter (na het filmpje op `adem` meter). duw = vanaf zoveel meter duwt het hem al vooruit, hooguit zoveel m/s erbij. na = [zo lang loopt het na het meesleuren niet door, zo hard gaat het dan]. zwem = zo lang laat het hem met rust als hij in een gat zwemt
export const GOLF = { start: 0, na: 2.2, snel: 10.5, bij: 6.4, trek: 6, top: 22, adem: 5, nauw: 3, stil: .7, wacht: [2, 3], duw: [5, 1.3, 1.2], hoog: 2.6, schade: 15, rust: [1.4, 3.5], zwem: 3, eind: REN.l - 1.5 };
// de brokstukken op de golf (brokken.js): [meters langs de eerste buis, opzij (+ = links), soort]. Niet bij de lage buis en de kisten: daar heb je je handen al vol
export const BROKKEN = [[29, .5, 'plank'], [36, -.7, 'hang'], [53, .9, 'vat'], [54, -1.5, 'vat'], [62, .2, 'hang'], [70, -.7, 'buis'], [77, .8, 'vat'], [78, -2, 'vat'], [83, -.3, 'plank'], [102, .8, 'buis'], [109, -.8, 'hang'], [127, .4, 'vat'], [128, 1.9, 'vat'], [134, -.5, 'plank'], [140, .7, 'hang']];
// de grote ruimte. h = hoek vanaf het midden (0 = +z, de uitgang), r = afstand, s = straal, y = bovenkant
export const WATER = { y: -1.0, bodem: -5, golf: .085 };
// een hoop afval: geen cirkel, maar een rand van losse punten. Elk punt heeft een hoek (a), afstand (r) en hoogte (y), en halverwege nog een punt (r1, y1). Het midden is 0. Zo loopt hij af naar het water. Verder dan s vanaf het midden is er altijd nog vloer
const hoop = (zaad, s, n = 12) => { let z = zaad * 7919 + 13; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, k = rnd() * Math.PI, L = []; rnd(); for (let i = 0; i < n; i++) { const a = (i + .5 + (rnd() - .5) * .62) / n * 2 * Math.PI - Math.PI, lang = 1.12 + .10 * Math.cos(2 * (a - k)), r = s * Math.max(1, Math.min(1.27, lang + (rnd() - .5) * .30)); L.push({ a, r, y: -(.10 + rnd() * .15), r1: r * (.50 + rnd() * .14), y1: (rnd() - .42) * .15 }); } return L; };
export const PLATFORMS = (() => {
  /* tien drijvende hopen, ruim uit elkaar. s = binnenstraal, y = hoogte in het midden. vlot.js zet elke stap x, y, z, h en yaw (mee met de stroming, en omlaag als je er te lang op staat) */
  const L = [{ id: 'midden', x: KB.x, z: KB.z, s: 3.3, y: -.70, r: 0, yaw: 0, rand: hoop(3, 3.3, 15) }]; for (let i = 0; i < 3; i++) { const h = (i + .5) / 3 * 2 * Math.PI, q = op(KB, h, 10.2); L.push({ id: 'in' + i, ...q, h, r: 10.2, s: 2.2, y: [.05, .25, -.05][i], yaw: i * .7, rand: hoop(11 + i, 2.2) }); }
  for (let i = 0; i < 6; i++) { const h = (i + .5) / 6 * 2 * Math.PI, q = op(KB, h, 18.7); L.push({ id: 'uit' + i, ...q, h, r: 18.7, s: 2.3, y: [0, .3, .15][i % 3], yaw: i * .9, rand: hoop(21 + i, 2.3) }); } return L;
})();
// een hoop zakt als je erop blijft staan. na = zo lang houdt hij het vol, lang = in zoveel tellen staat hij dan onder water, loop = zo veel telt het mee als je beweegt, open = als de krokodil zijn bek open heeft, diep = zo ver onder water, weg = zo lang blijft hij weg, op = zo lang doet hij over het bovenkomen
export const ZINK = { na: 3.4, lang: 3.4, loop: .5, open: .5, diep: 1.5, weg: 2.6, op: 1.9 };
export const STROOMING = 1.7;                                               // zo hard neemt het water een zwemmer mee, in m/s, dezelfde kant op als het afval
export const RANDEN = [{ h: 180 * D, r0: 22.6, r1: 27.5, b: 9 }, { h: 0, r0: 22.6, r1: 27.5, b: 9 }]; // de kade bij de ingang en bij de uitgang (y = 0): van r0 tot r1, b breed
export const BAAN = 14.4;                                                   // op deze afstand van het midden zwemt de krokodil rond, tussen de twee ringen door
export const KROKODIL = {
  naam: 'Krokodil', gewicht: 6000, leven: 600, herstel: 100, maat: 1.5, rondes: 3,  // maat 1.5 is ongeveer 12 meter lang
  // in de laatste ronde (onder een derde van zijn leven) is hij razend: een derde sneller, minder waarschuwing, minder rust, en zijn bek is korter open terwijl hij heen en weer zwemt
  zwem: [6.5, 7.8, 12], draai: 2.4,                                          // m/s langs de baan, per ronde
  onder: [8.5, 10, 15], bocht: 2.7, bijtVer: 2.9,                         // onder water: m/s per ronde, hoe scherp hij draait (rad/s), en hoe ver zijn neus van je af is als hij bovenkomt
  richt: [1.25, 1.25, .8], hap: .22, blijf: .75, terug: .8, hapStraal: 2.1, happen: [1, 2, 2], rust: [2.0, 1.6, .6], // hij komt boven, ogen rood, en wacht; uithalen, liggen, terug, hoe groot de hap is, hoeveel happen voor zijn bek opengaat, en hoe lang hij daarna rustig rondzwemt
  open: [7, 6, 4], zwaai: { weg: 3.6, ver: 3.4, T: 3.2 }, brul: .9, /* razend: met open bek zwemt hij zo ver heen en weer (iets van je vandaan), in zoveel tellen, en als het begint brult hij zo veel langer */ suf: [6, 6, 6], per: 200, genade: 24,                    // zo lang staat zijn bek open, zo lang ligt hij op de hoop in het midden (de klok bij zijn levensbalk), en zoveel leven kan er per keer af. genade = in de laatste ronde blijft er zoveel over: dan is de genadeklap aan jou
  wond: { snel: 4.6, duizelt: 1.1, minst: 2.8, ver: 9.0, T: 1.9, lig: 3.3, hoog: .60, neus: .02, nek: .15, terug: 1.7 }, // gewond naar het midden: m/s, hoe lang hij eerst op zijn plek ligt te tollen, hoe lang hij minstens over het zwemmen doet, vanaf hoe ver van het midden hij zich eraan optrekt en in hoeveel tellen, hoe ver zijn midden dan van het midden van de hoop ligt en hoe hoog erboven, hoe zijn lijf en zijn nek staan, en hoe lang hij over terugschuiven doet
  jaag: [4.6, 5.1, 6.1], jaagOnder: 13, jaagVer: 14, jaagRaak: 1.35, schud: 1.15, schadeWater: 20, // achter een zwemmer aan: m/s per ronde, m/s onder water, hoe ver hij van je bovenkomt, hoe dichtbij hij je grijpt, hoe lang hij schudt, en wat dat kost
  schade: 22, weg: [8.5, 4.4],
  dreun: { midden: 100, rand: 50 }                                           // de klap na de dubbele sprong doet bij hem veel meer dan een gewone slag (34)
};
// het filmpje bij de krokodil, in tellen: hij komt boven, brult, valt terug, en dan is het klaar. na = zo lang glijdt de camera nog terug
// brul tot stil = de brul, spuug = een buis (pijp) spuugt een bom uit, hap = hij hapt hem uit de lucht, knal = de bom gaat af in zijn bek, wakker = hij schudt het van zich af
export const FILM = { op: 1.7, brul: 2.75, stil: 4.35, pijp: 2, spuug: 5.15, hap: 6.40, knal: 6.75, wakker: 8.35, val: 9.35, T: 10.5, na: .9 };
// de laatste klap: ook een filmpje, in tellen. neer = zijn kop valt neer, klim = de held legt zijn hand op de kop en klimt erop, hef = hij staat op de snuit en zijn armen gaan langzaam omhoog, hoog = ze zijn boven, prik = de eerste steek, oog = net voor hij raakt gaan de ogen ineens weer aan, zwiep = de kop zwiept omhoog, los = hij zet zich af en vliegt (lancering.js), top = het hoogste punt, stoot = het zwaard gaat omlaag (steekT lang, bij steek is het erdoor: de tweede steek), lang = zo lang spartelt hij en zo lang loopt zijn balk leeg (spartel.js), stil = in een keer klaar, trek = het zwaard gaat eruit, af = hij springt ernaast, weg = de krokodil vergaat, zegt = Kling zegt iets, T = klaar (Tweer als je hem opnieuw speelt), na = zo lang glijdt de camera terug
export const GENADE = { neer: .60, loop: .42, klim: 1.30, hef: 3.45, hoog: 5.36, prik: 5.50, oog: 5.66, zwiep: 5.76, los: 6.26, top: 7.10, steek: 8.06, steekT: .12, lang: 8, trekT: .42, T3: .56, wegT: 2.1, na: 1.1, ver: 4.6 }; // ver = hoe dicht bij hem je klap moet zijn
{ const G = GENADE; G.stoot = G.steek - G.steekT; G.stil = G.steek + G.lang; G.trek = G.stil + 1; G.af = G.trek + .52; G.weg = G.af + .73; G.zegt = G.weg + .50; G.T = G.weg + 4.70; /* tot really brutal helemaal gezegd is */ G.Tweer = G.weg + 3.85; /* speel je hem nog een keer, dan zegt Kling iets korters */ }
// de bommen. n = zoveel zijn er tegelijk in het spel, eerst/terug/tussen = na hoeveel tellen er een valt (de eerste, na een die op is, tussen twee), rommel = zo lang rommelt en gloeit de buis eerst, baan = zo ver van het midden drijven ze, stroom = m/s, pak = zo dichtbij moet je zijn om er een te haken en om hem met L1 vast te zetten
// bij = zo veel sneller of langzamer drijven ze om bij jouw hoop te komen (1 = twee keer zo hard als ze achter je liggen, stil als ze voor je liggen)
// vlucht = vliegtijd naar de bek, zoek = hoeveel graden ernaast nog telt (per ronde van de krokodil: in de laatste moet je echt op zijn bek mikken), ver = hoe ver, lont = na zoveel tellen gaat een gegooide bom vanzelf af
export const BOM = { straal: .19, gewicht: 6, n: 3, eerst: 1.4, terug: 2, tussen: 3, rommel: 1.0, baan: 21.95, stroom: 1.15, bij: .95, pak: 14, vlucht: .75, zoek: [34, 34, 14], ver: 30, lont: 4 };
// het pakketje met leven bij de krokodil: onder welk deel van je leven het komt, hoeveel het geeft, hoe breed het gat tot die hoop mag zijn, na hoeveel tellen een verdere hoop ook goed is, van hoe hoog en in hoeveel tellen het valt, hoe hoog het boven de hoop hangt, en hoe dicht je erbij moet zijn
export const PAKKET = { onder: .5, leven: 50, gat: 7, geduld: 7, hoog: 11, val: .95, boven: .55, pak: 1.35 };
// de rioolbuizen in de muur van de grote ruimte waar water en bommen uit komen: plek van de mond, h = hoek vanaf het midden
/* de oude buis in het plafond, recht boven de middelste hoop: hij hangt er altijd, en na de krokodil valt er een bom uit. x en z vanaf het midden, mond = hoogte van de onderkant */
export const PLAFONDPIJP = { x: .08, z: .62, mond: 11.6, r: .55 };
// de leiding die rond onder het plafond hangt bij de krokodil: op deze afstand van het midden, zo hoog, zo dik, en op zes plekken een stuk van `gat` meter dat bij de Enraged knapt. In deze volgorde (graden)
export const PLAFOND = { r: 13.6, y: 13.3, dik: .30, gat: 1.5, gaten: [325, 85, 25, 145, 265, 205].map(g => g * D) };
export const PIJPEN = [45, 90, 135, 225, 270, 315].map((g, i) => ({ i, h: g * D, y: g % 90 ? 4.4 : 7.2, ...op(KB, g * D, KB.r - 1.9) }));
