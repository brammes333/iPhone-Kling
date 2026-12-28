// De weg naar huis: alleen getallen, zonder three.js. De plek van het huis in de stad, en de lijn door het kanaal van het riool tot aan het huis: 240 meter, eerst recht, dan een bocht, en dan de 80 meter kanaal die al in de stad ligt.
// z = hoeveel meter het nog is tot het huis, u = hoe ver opzij (0 = de lijn, + = zijn rechterkant als hij naar huis rent). Tot Z1 is dat precies hetzelfde als x en z in maten van de plek (brughuis.js). Daarna buigt het kanaal naar het zuiden.
const G = Math.PI / 180;
// waar het midden van de plek in de stad ligt: tegen de oostkant van de zuidelijke pijler onder de brug. Gedraaid: +z van de plek is oost, +x is noord
export const PLEK = { x: 4.9, y: -10.3, z: 70.8, yaw: Math.PI / 2 };
// z1 = hier begint de bocht (x = 126 in de stad), R = hoe wijd, hoek = hoeveel hij draait, eind = de mond van het riool, start = waar hij staat als hij eruit komt, poort = de rand van de stad, u0 en u1 = de vloer, h = hoe hoog de kade erboven ligt
export const LIJN = { z1: 121.1, R: 75, hoek: 60 * G, eind: 249, start: [1.3, 250.2], poort: 78.2, u0: -12.7, u1: 15.3, mid: 1.3, wand: 9.2, h: 10.3 };
const { z1, R, hoek: A } = LIJN, cA = Math.cos(A), sA = Math.sin(A);
// van de lijn naar maten van de plek: [x, y, z]
export function punt(u, z, y = 0) { if (z <= z1) return [u, y, z]; const a = Math.min((z - z1) / R, A), t = Math.max(0, z - z1 - R * A), c = Math.cos(a), s = Math.sin(a); return [-R + c * (R + u) - t * s, y, z1 + s * (R + u) + t * c]; }
// en terug: { u, z }
export function langs(x, z) { if (z <= z1) return { u: x, z }; const dx = x + R, dz = z - z1, a = Math.atan2(dz, dx); if (a <= A) return { u: Math.hypot(dx, dz) - R, z: z1 + R * a }; return { u: dx * cA + dz * sA - R, z: z1 + R * A - dx * sA + dz * cA }; }
// de kant die de lijn op gaat (van huis af), als yaw in maten van de plek
export const draai = z => -Math.max(0, Math.min((z - z1) / R, A));
// en hetzelfde in maten van de stad
export const inStad = ([x, y, z]) => [PLEK.x + z, PLEK.y + y, PLEK.z - x], stadPunt = (u, z, y = 0) => inStad(punt(u, z, y)), stadYaw = z => PLEK.yaw + draai(z);
// ligt een plek van de stad (met r eromheen) in de weg van het nieuwe stuk kanaal? Daar staan geen torens
export function bijLoop(x, z, r = 0) { for (let q = 84; q < LIJN.eind + 30; q += 6) { const [a, , b] = stadPunt(LIJN.mid, q); if (Math.hypot(a - x, b - z) < 47 + r) return true; } return false; }
// het water: tot waar het loopt, op meter z. Bij het huis ligt de zuidkant verder weg, dan staat het platform droog
export const water = (z, s) => { const i = (z + 130.9) / 3.6, x = z + PLEK.x, weg = s > 0 ? 2.5 * Math.max(0, Math.min(1, (x + 8) / 5, (28 - x) / 7)) : 0; return PLEK.z - (69.4 + s * (3.7 + .55 * Math.sin(i * .83 + s) + .35 * Math.sin(i * 2.1 + s * 2)) - weg); };
// zo zeggen ze in plekken.js en stadgids.js waar je begint en waar je heen moet, in maten van de stad
const naarStad = (u, z, y, yaw) => { const p = stadPunt(u, z, y); return { x: +p[0].toFixed(2), y: +p[1].toFixed(2), z: +p[2].toFixed(2), yaw }; };
export const BEGIN = { kanaal: naarStad(LIJN.start[0], LIJN.start[1], 0, stadYaw(LIJN.start[1]) + Math.PI), na: naarStad(-6.05, 2.12, 4.5, PLEK.yaw + Math.PI) };
