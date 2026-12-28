// Klein gereedschap voor de opgenomen geluiden van deel twee (B kanaal en huis, L de film met de vlag, U de stad, Y lift en winkel, G tuin, X grot en mijn, Q robotspin, J kroeg en kooi). De lijst met wat elk geluid is staat in docs/delen/, het afspelen doet klank.js.
// Er is van elk geluid een opname: daarom verschilt hij elke keer vanzelf een beetje in toon (wissel).
import { klink } from './paniek.js';
// een los geluid. oud = het oude, gemaakte geluid: alleen als de opname nog niet geladen is. rust = zoveel tellen klinkt hetzelfde niet nog eens
export const kl = (S, id, hard, o, oud, rust) => hard > 0 ? klink(S, id, hard, { wissel: .07, ...o }, oud, rust) : null;
// een geluid dat doorloopt: elk beeld roepen
export const lu = (S, id, hard, o, oud) => { if (hard > 0 && !S.klank?.lus(id, hard, o)) oud?.(); };
// waar hij op loopt. Elke plek mag zelf iets zeggen: looptOp(p) geeft null (gewone steen) of { id, k } (welke opname, en hoeveel harder dan een gewone stap)
export function vloer(S, p) { const P = S.stad?.aan ? S.stad : S.plek?.aan ? S.plek : null, v = P?.looptOp?.(p); return v && S.klank?.kan(v.id) ? v : null; }
