// De maten van de krokodil die zijn regels delen (krokodil.js en krokowond.js). Zijn midden is het midden van de romp, +z is vooruit.
import { BAAN, KAMERS, KROKODIL, WATER } from './rioolkaart.js';
export const K = KAMERS.baas, M = KROKODIL.maat; // M = hoeveel keer zo groot als de vorm in krokodilvorm.js
export const DRIJF = WATER.y - .20 * M, DIEP = WATER.y - 2.3, OP = .75 * (1 + (M - 1) * .75); // hoe hoog hij drijft, hoe diep hij duikt, en hoe ver hij omhoog komt
export const ARM = 3.3 * M, BEK = { x: 0, y: .12 * M, z: 3.05 * M }, SNUIT = 3.6 * M, LIJF = { x: .42 * M, y: [-.05 * M, .34 * M], z: [-1.6 * M, 3.9 * M] };
export const NEK = { x: 0, y: .04 * M, z: 1.72 * M }; // hier scharniert zijn kop
// zijn botsing, zo breed als wat je ziet: romp, achterkop, snuit, staart (twee stukken) en de twee voorpoten. m = halve maat, p = plek. De kop hangt aan NEK en draait mee (kopBots in krokodil.js), de poten tellen alleen als hij op de hoop ligt
export const BOTS = [{ m: [.93, .45, 1.9], p: [0, 0, 0] }, { m: [.59, .34, .46], p: [0, .06, .44], kop: true }, { m: [.46, .26, .92], p: [0, .02, 1.80], kop: true }, { m: [.56, .30, .75], p: [0, 0, -2.6] }, { m: [.34, .24, 1.0], p: [0, 0, -4.3] }, { m: [.36, .28, .44], p: [1.04, -.22, 1.56], poot: true }, { m: [.36, .28, .44], p: [-1.04, -.22, 1.56], poot: true }];
// hoe breed hij daar is: tot hier komt je zwaard. z = plek langs zijn lijf
export const breed = (z, ligt) => z > 2.95 ? .42 * M : ligt && z > 1.6 ? 1.15 * M : .72 * M;
export const draaiQ = (y, p) => { const sy = Math.sin(y / 2), cy = Math.cos(y / 2), sx = -Math.sin(p / 2), cx = Math.cos(p / 2); return { x: cy * sx, y: sy * cx, z: -sy * sx, w: cy * cx }; };
export const baan = (h, y = DRIJF, r = BAAN) => ({ x: K.x + Math.sin(h) * r, y, z: K.z + Math.cos(h) * r });
