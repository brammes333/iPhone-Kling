// Kling laat je iets zien (je vraagt om een tip, of een les wijst iets aan): eerst gloeit hij naast je op, dan vliegt hij ernaartoe met een lichtspoor achter zich, en daar draait hij rondjes omheen tot de zin voorbij is.
// Alleen getallen en rekenwerk, zonder three.js. Hoe het eruitziet staat in kling.js, waar hij heen vliegt in raad.js en bij de lessen in verhaal.js.
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const WIJS = {
  op: .30,                     // zo lang gloeit hij eerst naast je op
  snel: 17, reis: [.45, 1.2],  // zo hard vliegt hij, en hoe lang dat minstens en hooguit duurt
  rond: 4.6,                   // hoe vlug hij rondjes draait (rad/s): een rondje in 1,4 tel
  ver: 22,                     // verder weg dan dit vliegt hij niet: dan zie je hem niet meer
  langs: [2.4, 3.6],           // ben je er zo dichtbij geweest en weer zo ver vandaan, dan is hij klaar
  staart: 1.05, stap: .05, punten: 72, breed: .085, // het spoor: zo lang blijft het hangen, om de zoveel meter een punt, hoeveel punten hooguit, en hoe breed het vooraan is (half)
  licht: .17, lichtVer: 8      // de lamp die hij bij zich heeft: hoe sterk en hoe ver
};
export const SCHUIN = .85; /* 'dwars' staat zo schuin, anders zie je dat rondje precies van opzij: een streepje */
export const reisT = l => klem(l / WIJS.snel, ...WIJS.reis);
// hoe ver hij onderweg is, t tellen nadat je het vroeg: 0 = naast je, 1 = erbij
export const onderweg = (t, l) => glad(WIJS.op, WIJS.op + reisT(l), t);
// zijn plek op de kring, vanaf het midden. vlak: 'plat' = eromheen, 'op' = rechtop, naar je toe gekeerd, 'dwars' = eroverheen en eronderdoor. yaw = de kant op waar je heen kijkt
export function kring(t, r, vlak, yaw, uit = {}) {
  const h = t * WIJS.rond, s = Math.sin(yaw), c = Math.cos(yaw), a = Math.cos(h) * r, b = Math.sin(h) * r; if (vlak === 'plat') { uit.x = -s * a + c * b; uit.y = .30 * (r - a) + .04; /* schuin: achter het ding langs vliegt hij hoger, dan blijf je hem zien */ uit.z = -c * a - s * b; } else if (vlak === 'dwars') { uit.x = -Math.sin(yaw + SCHUIN) * a; uit.y = b; uit.z = -Math.cos(yaw + SCHUIN) * a; } else { uit.x = c * a - s * .3; uit.y = b; uit.z = -s * a - c * .3; } return uit;
}
