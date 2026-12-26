// Levens en schade. Alles wat leven heeft is een doel om mee te vechten: nu de oefenpoppen, later ook echte vijanden.
// Een nieuw soort vijand hoeft alleen leven te krijgen (geefLeven, met zijn eigen o.vol) en, als hij anders valt dan een pop, een eigen valt(richting, kracht) en wankelt(richting, kracht). De robots regelen dat zelf in robots.js.
import { BLOK, KWAK, NEUSHOORN, PRIK, STUN, WORP } from './robotwaarden.js';
import { TANDSTOOT } from './woest.js';
export const LEVEN = { vol: 100, herstel: 4, ligt: 2.5 };                    // zo lang zonder klap en het is weer vol, en zo lang ligt een pop na een kill
export const SCHADE = { slag: 34, doorboor: 50, rugsteek: NEUSHOORN.rugsteek, touwsteek: PRIK.schade, touwstoot: PRIK.vuist, kwak: KWAK.schade, midden: 50, rand: 25, stoot: 20, vliegstoot: 40, worp: 50, dingKlein: WORP.klein, dingMiddel: WORP.middel, bol: BLOK.bolTerug, stun: STUN.schade };
export const geefLeven = o => { const vol = o.vol ?? LEVEN.vol; o.leven = { nu: vol, vol, rust: 9 }; return o; };
export const leeft = o => !!o?.leven && o.leven.nu > 0 && !(o.stuk > 0);
// kapot, of een vijand zonder leven: daar valt niets meer aan te haken, en er hoort ook geen teken meer op te staan
export const isWeg = o => !!o && (o.stuk > 0 || !!o.leven && o.leven.nu <= 0);

export const LevenRegels = {
  // een rake klap. soort = een van de namen in SCHADE. Geeft terug of het een kill is
  tref(o, soort, richting, kracht = 1) {
    if (!leeft(o)) return false; const S = o.robot?.S; if (S?.dicht?.(o)) { this.ev.push({ t: 'ketst', o, soort, pos: { ...o.rb.translation() } }); return false; } /* zijn pantser is dicht: het zwaard ketst af */ const L = o.leven, n = Math.min(S?.dreun?.[soort] ?? (soort === 'stoot' && this.held?.tandvuist ? TANDSTOOT : SCHADE[soort]), S?.maxSchade?.(o) ?? Infinity); /* dreun: de krokodil heeft zijn eigen getallen voor de klap */ L.nu = Math.max(o.robot?.vliegt ? 1 : 0, L.nu - n); /* wat vliegt, gaat niet dood */ L.rust = 0; const kill = L.nu <= 0; this.ev.push({ t: 'geraakt', o, soort, schade: n, over: L.nu, kill });
    if (o.pop) this.popKlap(o, richting, kracht, kill); else if (o.robot) this.vijanden.geraakt(o, soort, richting, kracht, kill); else if (kill) o.valt?.(richting, kracht); else o.wankelt?.(richting, kracht); return kill;
  },
  levenStap(o, dt) { const L = o.leven; L.rust += dt; if (L.nu > 0 && L.nu < L.vol && L.rust > LEVEN.herstel) L.nu = L.vol; }
};
