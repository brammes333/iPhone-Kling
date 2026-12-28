// Ladders die hij echt beklimt, hand voor hand en voet voor voet. Een ladder is een klimwand (WANDEN in wereld.js) met op elke sport twee grepen: klim.js en grijp.js doen dan vanzelf de rest, ook zijn vingers en tenen op de sporten.
// Lopen tegen een ladder = hij pakt hem. Omhoog, omlaag, springen = eraf. Boven stapt hij op de rand. Loopt hij boven rustig over de rand, dan pakt hij de ladder om omlaag te gaan (vanBoven).
// Puur rekenwerk, zonder three.js.
export const LADDER = { sport: .30 /* tussen twee sporten */, b: .46 /* tussen de stijlen */, dik: .017 /* sport */, stijl: .024, af: .04 /* het hart van de sporten ligt zo ver voor de wand */, tempo: .70 /* sneller dan op rotsen */, vrij: .36 /* hij hangt zo hoog boven de grond */ };
// de sporten, gerekend vanaf de voet: van onder naar boven, de bovenste ligt vlak onder de rand
export function sporten(h, onder = LADDER.vrij) { const n = Math.floor((h - .24 - onder) / LADDER.sport), L = []; for (let i = n; i >= 0; i--) L.push(h - .24 - i * LADDER.sport); return L; }
// x, z = het hart van de ladder, y = de grond eronder, h = van de grond tot de rand waar je op stapt, yaw = waar de ladder naartoe kijkt (daar hangt hij). mis = sporten die eruit zijn (nummers)
export function ladderWand({ x, y, z, yaw, h, onder, mis = [] }) {
  const n = { x: Math.sin(yaw), z: Math.cos(yaw) }, W = { p: [x - n.x * LADDER.af, y, z - n.z * LADDER.af], n, e: { x: n.z, z: -n.x }, b: LADDER.b, top: y + h, g: [], ladder: true, tempo: LADDER.tempo };
  sporten(h, onder).forEach((q, i) => { if (mis.includes(i)) return; for (const u of [-.15, .15]) W.g.push({ u, y: y + q, dy: LADDER.dik, s: 'klein', d: 0 }); }); return W;
}
