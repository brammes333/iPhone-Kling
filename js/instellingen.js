// Alles wat je zelf kunt afstellen. Beginwaarden, bewaren op de telefoon, en als tekst kopieren.
// REN is wat het lichaam gebruikt: dat werkt ook in de tests, zonder scherm.
import { REN } from './rennen.js';
export const GROEP = ['Camera', 'Sticks', 'Running', 'Controller'];
const pct = '%', aanuit = [[true, 'On'], [false, 'Off']];
const VINGERS = globalThis.matchMedia?.('(pointer: coarse)').matches === true; /* op een telefoon draait de camera standaard met hem mee: dan hoef je minder te vegen */
export const LIJST = [
  { k: 'hoek', g: 0, naam: 'View angle', min: 70, max: 100, stap: 1, een: '\u00b0', begin: 80 },
  { k: 'afstand', g: 0, naam: 'Distance', min: 2.5, max: 6, stap: .1, een: ' m', begin: 4 },
  { k: 'hoogte', g: 0, naam: 'Camera height', min: 1, max: 2.2, stap: .05, een: ' m', begin: 1.5 },
  { k: 'schouder', g: 0, naam: 'Shoulder', opties: [[-1, 'Left'], [0, 'Center'], [1, 'Right']], begin: 1 },
  { k: 'opzij', g: 0, naam: 'How far to the side', min: 0, max: 80, stap: 5, een: ' cm', begin: 50 },
  { k: 'wijder', g: 0, naam: 'Wider at high speed', opties: aanuit, begin: true },
  { k: 'schud', g: 0, naam: 'Shaking', opties: aanuit, begin: false },
  { k: 'mee', g: 0, naam: 'Turn along automatically', opties: aanuit, begin: VINGERS },
  { k: 'geluid', g: 0, naam: 'Sound', opties: aanuit, begin: true },
  { k: 'muziek', g: 0, naam: 'Music', min: 0, max: 100, stap: 5, een: pct, begin: 60 },
  { k: 'uitleg', g: 0, naam: 'Hints from Kling', opties: aanuit, begin: true },
  { k: 'gewicht', g: 0, naam: 'Weight above objects', opties: aanuit, begin: true },
  { k: 'kijken', g: 1, naam: 'Look with', opties: [['stick', 'Joystick'], ['veeg', 'Swiping']], begin: 'stick' },
  { k: 'vx', g: 1, naam: 'Look speed sideways', min: 1, max: 100, stap: 1, een: pct, begin: 45 },
  { k: 'vy', g: 1, naam: 'Look speed up and down', min: 1, max: 100, stap: 1, een: pct, begin: 45 },
  { k: 'veeg', g: 1, naam: 'Swipe speed', min: 1, max: 100, stap: 1, een: pct, begin: 45 },
  { k: 'mik', g: 1, naam: 'Aiming speed', min: 10, max: 100, stap: 5, een: pct, begin: 50 },
  { k: 'extra', g: 1, naam: 'Extra turn speed at full stick', min: 0, max: 100, stap: 5, een: pct, begin: 0 },
  { k: 'extraT', g: 1, naam: 'Build-up time of that extra speed', min: 0, max: 1, stap: .05, een: ' s', begin: .2 },
  { k: 'kromme', g: 1, naam: 'Stick response', opties: [['recht', 'Linear'], ['op', 'Curved']], begin: 'op' },
  { k: 'zacht', g: 1, naam: 'Soft start', min: 0, max: .3, stap: .01, een: ' s', begin: 0 },
  { k: 'dodeL', g: 1, naam: 'Left dead zone', min: 0, max: 30, stap: 1, een: pct, begin: 8 },
  { k: 'dodeR', g: 1, naam: 'Right dead zone', min: 0, max: 30, stap: 1, een: pct, begin: 8 },
  { k: 'omY', g: 1, naam: 'Invert up and down', opties: aanuit, begin: false },
  { k: 'omX', g: 1, naam: 'Invert left and right', opties: aanuit, begin: false },
  { k: 'stokL', g: 1, naam: 'Left joystick', opties: [['duim', 'Under my thumb'], ['vast', 'Fixed spot']], begin: 'duim' },
  { k: 'slot', g: 1, naam: 'Run lock', opties: aanuit, begin: true },
  { k: 'zicht', g: 1, naam: 'Button visibility', min: 20, max: 100, stap: 5, een: pct, begin: 85, stil: true },
  { k: 'voorover', g: 2, naam: 'Forward lean', min: 20, max: 50, stap: 1, een: '\u00b0', begin: 38 },
  { k: 'pas', g: 2, naam: 'Stride length', min: 70, max: 130, stap: 5, een: pct, begin: 100 },
  { k: 'armL', g: 2, naam: 'Left arm swing', min: 0, max: 140, stap: 5, een: pct, begin: 100 },
  { k: 'armR', g: 2, naam: 'Sword arm swing', min: 0, max: 140, stap: 5, een: pct, begin: 100 },
  { k: 'deint', g: 2, naam: 'Up and down', min: 0, max: 180, stap: 5, een: pct, begin: 100 },
  { k: 'veren', g: 2, naam: 'Bounce', min: 0, max: 200, stap: 5, een: pct, begin: 100 },
  { k: 'zwaard', g: 2, naam: 'Sword while running', opties: [['mee', 'Swinging along'], ['laag', 'Low behind him']], begin: 'mee' },
  { k: 'trillen', g: 3, naam: 'Haptic feedback', opties: aanuit, begin: true },
  { k: 'weerstand', g: 3, naam: 'Trigger resistance', opties: aanuit, begin: true }
];
export const I = { plek: null, kantel: 1 }; const NAAM = 'held-instellingen-1', bij = [];
for (const q of LIJST) I[q.k] = q.begin;
const naarRen = () => { for (const q of LIJST) if (q.g === 2) REN[q.k] = typeof q.begin === 'number' && q.k !== 'voorover' ? I[q.k] / 100 : I[q.k]; }; naarRen();
export const veranderd = f => bij.push(f);
const goed = (q, x) => q.opties ? q.opties.some(o => o[0] === x) : typeof x === 'number' && x >= q.min - 1e-6 && x <= q.max + 1e-6;
/* v = 3: Slash en Dash staan op elkaars plek. Wie zijn knoppen eerder zelf verplaatste (v = 2), krijgt die twee ook omgewisseld, elk met zijn eigen grootte */
const omgewisseld = p => { const { slaan: s, dash: d, ...q } = p; q.v = 3; if (d) q.slaan = [d[0], d[1], s?.[2] ?? 1]; if (s) q.dash = [s[0], s[1], d?.[2] ?? 1]; return q; };
export function neem(o) { if (o?.plek?.v === 2) o = { ...o, plek: omgewisseld(o.plek) }; /* plek van voor de ronde knoppen (zonder v) past niet meer */ if (o?.plek && o.plek.v !== 3) o = { ...o, plek: null }; for (const q of LIJST) if (o && goed(q, o[q.k])) I[q.k] = o[q.k]; if (o && 'plek' in o) I.plek = o.plek && typeof o.plek === 'object' ? o.plek : null; if (o?.kantel === 1 || o?.kantel === -1) I.kantel = o.kantel; naarRen(); for (const f of bij) f(); }
export const pak = () => { const o = {}; for (const q of LIJST) if (I[q.k] !== q.begin) o[q.k] = I[q.k]; if (I.plek) o.plek = I.plek; if (I.kantel !== 1) o.kantel = I.kantel; return o; };
export function bewaar() { try { localStorage.setItem(NAAM, JSON.stringify(pak())); } catch {} }
export function laad() { try { neem(JSON.parse(localStorage.getItem(NAAM) || '{}')); } catch {} }
export function zet(k, x) { I[k] = x; naarRen(); for (const f of bij) f(k); bewaar(); }
export function begin(g) { for (const q of LIJST) if (g === undefined || q.g === g) I[q.k] = q.begin; if (g === undefined || g === 1) I.plek = null; naarRen(); for (const f of bij) f(); bewaar(); }
export const toon = q => { const x = I[q.k]; if (q.opties) return q.opties.find(o => o[0] === x)?.[1] ?? ''; const d = q.stap < .1 ? 2 : q.stap < 1 ? 1 : 0; return x.toFixed(d) + q.een; };
// leesbaar om na te kijken, met onderaan de regel waarmee ik het precies terug kan zetten
export function alsTekst() { let u = 'Settings Kling\n'; for (let g = 0; g < GROEP.length; g++) { u += `\n${GROEP[g]}\n`; for (const q of LIJST) if (q.g === g) u += `${q.naam}: ${toon(q)}${I[q.k] !== q.begin ? ' (changed)' : ''}\n`; } if (I.plek) u += '\nButtons moved\n'; return u + `\nINST1 ${JSON.stringify(pak())}`; }
