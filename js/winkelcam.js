// Cam Leon ophalen: een keer laden, en daarna altijd dezelfde. De lift begint er alvast mee (liftspel.js), zodat hij klaarstaat als de deuren opengaan. Lukt het niet, dan komt er null uit en werkt de winkel zonder hem.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { laadPersoon } from './persoon.js';
import { Kameleon } from './kameleon.js';
let bezig = null;
export const haalCam = S => bezig ??= laadPersoon(GLTFLoader, 'kameleon.json').then(b => { if (!b) return null; const c = new Kameleon(S, b); c.toon(false); /* achter zijn balie: de hand met de munten moet boven het blad blijven */ for (const [n, y, z] of [['palm', .065, .02], ['geef', .085, .05], ['muntop', .06, .02], ['muntneer', .065, .02]]) { const a = c.o.arm[n]; c.o.arm[n] = { ...a, p: [a.p[0], a.p[1] + y, a.p[2] + z] }; } return c; }).catch(e => { console.warn('kameleon', e); return null; });
// een zin die een ander (gesprek.js) al in beeld zette: Cam beweegt mee vanaf het eerste woord. z = een regel uit winkeltekst.js, q = de zin in praat.js
export function meepraten(cam, z, q) { let van = 0; cam.zin = { z, q, i: 0, na: .25, plek: (z.g || []).map(([w]) => { const i = z.t.indexOf(w, van); if (i < 0) return van; van = i + 1; return i; }) }; }
