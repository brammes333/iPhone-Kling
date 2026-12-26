// Waar je was in het riool, bewaard in deze browser. Start in het hoofdmenu begint daar weer. Wat het riool ermee doet staat in riool.js (vanaf).
// Een plek is { fase, punt, tijd }: hoe ver het verhaal is, waar hij terugkomt, en hoe lang hij al bezig was.
const NAAM = 'kling-plek-1';
// de naam onder Start, per fase en punt. Wat hier niet in staat is geen geldige plek
export const PLEKKEN = { ren: { begin: 'First tunnel' }, muis: { muis: 'Rat room' }, gang: { gang: 'Tunnel to the lock hall', gat: 'Lock hall, past the gap', dam: 'Lock hall, on the dam', kast: 'Lock hall, past the gate' }, vleermuis: { vleermuis: 'Bat room' }, baasgang: { vleermuis: 'Bat room, bats beaten' }, baas: { baas: 'Robo Croc' } };
export const plekNaam = p => p && Object.hasOwn(PLEKKEN, p.fase) && Object.hasOwn(PLEKKEN[p.fase], p.punt) ? PLEKKEN[p.fase][p.punt] : null;
export function plek() { try { const p = JSON.parse(localStorage.getItem(NAAM)); return plekNaam(p) ? { fase: p.fase, punt: p.punt, tijd: Math.max(0, +p.tijd || 0) } : null; } catch { return null; } }
export function bewaarPlek(riool) { const p = { fase: riool.fase, punt: riool.punt, tijd: Math.round(riool.tijd) }; if (!plekNaam(p)) return; try { localStorage.setItem(NAAM, JSON.stringify(p)); } catch {} }
export function wisPlek() { try { localStorage.removeItem(NAAM); } catch {} }
