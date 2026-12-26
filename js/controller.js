// De ene plek die zegt wat er op de controller is ingedrukt en die hem laat trillen. Besturing, hoofdmenu en de weerstand van L2 vragen het allemaal hier.
// Is de DualSense verbonden (dualhid.js), dan lezen we hem zelf: Chrome kan hem niet laten trillen, en via bluetooth verstaat Chrome hem niet meer zodra wij hem iets sturen. Anders komt alles van de browser, zoals bij elke andere controller.
import { padVorm } from './dualsense.js';
let D = null; const RUST = padVorm();
export const viaDual = d => { D = d; };
const browser = () => { try { return [...(navigator.getGamepads?.() || [])].find(p => p?.connected) || null; } catch { return null; } };
export const controller = () => D?.pad || browser();
// hetzelfde, maar valt hij weg, dan een keer een controller waar niets op is ingedrukt: zo blijft er geen knop hangen
let was = false; export function controllerLos() { const g = controller(), w = was; was = !!g; return g || (w ? RUST : null); }
// een DualSense die het wel doet, maar die nog niet verbonden is: dan voel je niets
export const kanVoelen = () => { if (!D?.hid || D.aan) return false; const g = browser(); return !!g && /0ce6|0df2|dualsense/i.test(g.id || ''); };
// zwaar is de grote motor, licht de kleine (0 tot 1), ms = hoe lang
export function motor(zwaar, licht, ms) { if (D?.tril(zwaar, licht, ms)) return; try { browser()?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: licht, strongMagnitude: zwaar })?.catch?.(() => {}); } catch {} }
export const dualStil = () => D?.stil();
export function motorStil() { dualStil(); try { for (const g of navigator.getGamepads?.() || []) g?.vibrationActuator?.reset?.()?.catch?.(() => {}); } catch {} }
