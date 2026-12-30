// Besturing: twee joysticks, knoppen in een boog, muis, toetsen en controller. Links lopen, rechts kijken.
import { boutjes } from './boutbeeld.js';
import { Trillen } from './trillen.js';
import { controller, controllerLos, dualStil, motor, motorStil } from './controller.js';
import { scherm, punt } from './scherm.js';
import { I } from './instellingen.js';
const $ = i => document.getElementById(i), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, RAD = Math.PI / 180;
export const KNOPPEN = ['spring', 'dash', 'rol', 'haak', 'slaan', 'blok'];
// kant, afstand tot die kant, afstand tot onder, grootte als je hem nodig hebt. Alles in een boog rond je duim, rechtsonder: het midden van het beeld blijft vrij om te mikken en te tikken. Welke groot zijn staat in vinger.js
// RAAK = het raakvlak: zo ver rond het midden telt een vinger mee, ook als de knop maar een stipje is. STIP = zo groot is dat stipje. SPRINT = zo lang Dash vasthouden is sprinten (een dash terwijl hij rent is ook al genoeg: dashRen in vinger.js). TIK = korter dan dit (ms) en minder ver geschoven (pixels) is een tik
export const RAAK = 33, STIP = 15, SPRINT = .35, TIK = [280, 14], HOUD = [.30, 42]; // HOUD = zo lang de aanvalsknop vasthouden opent het wapenwiel, en zoveel pixels slepen is een vak helemaal aanwijzen
export const PLEK = { stokL: ['l', 128, 116, 104], stokR: ['r', 268, 96, 104], spring: ['r', 60, 63, 60], slaan: ['r', 122, 125, 64], haak: ['r', 56, 151, 62], dash: ['r', 141, 50, 52], blok: ['r', 205, 92, 54], rol: ['r', 178, 169, 52] };
export const invoer = { x: 0, y: 0, cx: 0, cy: 0, lx: 0, ly: 0, kx: 0, ky: 0, slot: false, mik: false, rand: {}, soort: matchMedia('(pointer: coarse)').matches ? 'touch' : 'toets', t: new Set(), pad: {}, direct: () => false, breed: () => scherm.w, proef: false, haakT: 0 };
export const schaal = () => klem(scherm.h / 360, .76, 1.18);
// midden en grootte van een joystick of knop in het liggende beeld. Altijd minstens 24 pixels van de rand
export function plek(n) { const q = PLEK[n], f = schaal(), e = I.plek?.[n], a = (e ? e[0] : q[1]) * f, b = (e ? e[1] : q[2]) * f, s = q[3] * f * (e?.[2] || 1), v = scherm.veilig, x = q[0] === 'l' ? v.l + a : scherm.w - v.r - a, r = s / 2 + 24; return { x: klem(x, v.l + r, scherm.w - v.r - r), y: klem(scherm.h - v.b - b, v.t + s / 2 + 4, scherm.h - v.b - s / 2 - 6), s }; }
// welke knop ligt er onder deze vinger? De dichtste telt. extra = zoveel pixels ruimer
export function knopBij(p, extra = 0) { let b = null; for (const n of KNOPPEN) { const q = plek(n), r = Math.max(q.s / 2 + 8, RAAK * schaal(), 28) + extra, d = Math.hypot(q.x - p.x, q.y - p.y); if (d < r && (!b || d - q.s / 2 < b.d)) b = { n, d: d - q.s / 2 }; } return b?.n; }
export function leg() {
  for (const n of KNOPPEN) { const p = plek(n), e = $('k-' + n); e.style.setProperty('--st', STIP * schaal() / p.s); e.style.transform = `translate(${p.x - p.s / 2}px,${p.y - p.s / 2}px)`; e.style.width = e.style.height = p.s + 'px'; }
  for (const n of ['stokL', 'stokR']) { const p = plek(n), e = $(n); e.style.setProperty('--r', p.s / 2 + 'px'); if (!e.classList.contains('aan')) e.style.transform = `translate(${p.x}px,${p.y}px)`; } $('app').style.setProperty('--zicht', I.zicht / 100); $('stokR').hidden = I.kijken !== 'stick';
}
/* de bouten zelf zijn plaatjes, een keer getekend tijdens het laden (boutbeeld.js) */ export const knopBeeld = () => boutjes(n => plek(n).s, n => STIP * schaal() / plek(n).s);
export const druk = (n, aan, af = false) => {
  const was = !!invoer[n + '_']; if (n === 'haak') { if (aan && !was) { const bom = invoer.soort !== 'touch' && invoer.bomIn?.(); /* met de bom in zijn hand is dit mikken: er schiet geen haak, ook niet bij het loslaten */ invoer.haakT = 0; invoer.haakAf = bom || invoer.direct() || invoer.soort !== 'touch' && !!invoer.bomWeg?.(); if (invoer.haakAf && !bom) invoer.rand.haak = true; } else if (!aan && was) { if (!invoer.haakAf && !af) invoer.rand.haak = true; invoer.mik = false; } } else if (aan && !was) { invoer.rand[n] = true; if (n === 'dash') invoer.dashT = 0; }
  invoer[n + '_'] = !!aan; $('k-' + n)?.classList.toggle('in', !!aan);
};
const TOETS = { Space: 'spring', ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'rol', ControlLeft: 'rol', KeyQ: 'rol', KeyE: 'haak', KeyF: 'haak', KeyV: 'sprint', KeyG: 'blok', KeyH: 'raad', Tab: 'wiel' }, vingers = new Map();
const stand = (n, x, y, dx, dy) => { const e = $(n); e.style.transform = `translate(${x}px,${y}px)`; e.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; e.classList.add('aan'); }, rust = n => { const e = $(n); e.classList.remove('aan', 'bijna'); e.firstElementChild.style.transform = ''; const p = plek(n); e.style.transform = `translate(${p.x}px,${p.y}px)`; };
const zetSlot = a => { if (invoer.slot === a) return; invoer.slot = a; $('stokL').classList.toggle('slot', a); };
// alles loslaten: andere app, gedraaid scherm, paneel open
export function losAlles() { trilUit(); vingers.clear(); invoer.t.clear(); invoer.lx = invoer.ly = invoer.kx = invoer.ky = 0; invoer.sleep = false; invoer.wielAf = !!invoer.wiel_; invoer.wielNu = false; if (invoer.wiel_ || $('k-slaan').classList.contains('in')) leg(); invoer.bomMik = false; $('k-slaan').classList.remove('in', 'mikt'); for (const n of [...KNOPPEN, 'sprint', 'wiel', 'raad']) druk(n, false, true); invoer.rand = {}; zetSlot(false); rust('stokL'); rust('stokR'); }
export function koppel(doek, { opSoort, terug }) {
  const soort = s => { if (invoer.soort !== s) { invoer.soort = s; document.body.dataset.invoer = s; opSoort(); } }; document.body.dataset.invoer = invoer.soort;
  addEventListener('keydown', e => { if (document.body.classList.contains('menuaan')) return; /* het hoofdmenu heeft zijn eigen toetsen */ invoer.pad_ = false; if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.code === 'Tab' && (e.altKey || e.target.closest?.('.paneel'))) return; if (e.target.closest?.('button') && e.code !== 'Space' && !TOETS[e.code] && !/^(Key|Arrow)/.test(e.code)) return; if (TOETS[e.code] || /^(Key[WASD]|Arrow)/.test(e.code)) { soort('toets'); e.preventDefault(); } if (e.repeat) return; if (TOETS[e.code]) druk(TOETS[e.code], true); if (e.code === 'KeyR') terug(); invoer.t.add(e.code); });
  addEventListener('keyup', e => { if (TOETS[e.code]) druk(TOETS[e.code], false); invoer.t.delete(e.code); });
  addEventListener('blur', losAlles); document.addEventListener('visibilitychange', () => { if (document.hidden) losAlles(); }); scherm.bij.push(() => { losAlles(); leg(); });
  addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['gesturestart', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!e.target.closest?.('textarea')) e.preventDefault(); });
  // muis
  doek.addEventListener('mousedown', e => { if (invoer.soort === 'touch') return; if (e.button === 1) { e.preventDefault(); invoer.lock1 = true; return; } if (e.button === 2 && document.pointerLockElement === doek) { druk('slaan', true); return; } if (document.pointerLockElement !== doek) { try { doek.requestPointerLock()?.catch?.(() => {}); } catch {} } else druk('haak', true); invoer.sleep = true; });
  addEventListener('mouseup', e => { if (e.button === 1) return; if (e.button === 2) { druk('slaan', false); return; } invoer.sleep = false; if (!invoer.pad.haak) druk('haak', false); });
  /* de muis komt los uit het spel (Esc, een venster eroverheen): dan komt het loslaten van de knop hier nooit aan, en bleef hij met zijn arm vooruit staan mikken */ document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement === doek) return; invoer.sleep = false; if (!invoer.pad.haak) druk('haak', false, true); if (!invoer.pad.slaan) druk('slaan', false); });
  addEventListener('mousemove', e => { if (invoer.wielOpen) { let x = (invoer.wx || 0) + e.movementX / 80, y = (invoer.wy || 0) + e.movementY / 80; const l = Math.max(1, Math.hypot(x, y)); invoer.wx = x / l; invoer.wy = y / l; return; } if (document.pointerLockElement === doek || invoer.sleep) { const k = I.veeg / 45; invoer.cx += e.movementX * .0026 * k * (I.omX ? -1 : 1); invoer.cy += e.movementY * .0022 * k * (I.omY ? -1 : 1); } });
  // vingers
  const start = (e, actie) => {
    if (e.pointerType === 'mouse' && !actie) return; if (e.pointerType !== 'mouse') { soort('touch'); invoer.pad_ = false; } e.preventDefault(); const p = punt(e); if (!actie && !invoer.proef) actie = knopBij(p); /* de knoppen zelf vangen geen vingers: hier wint de dichtste */ const al = s => [...vingers.values()].some(f => f.s === s), links = !actie && !invoer.proef && p.x < invoer.breed() * .45, s0 = actie ? 'knop' : invoer.proef ? 'veeg' : links ? 'loop' : I.kijken === 'veeg' ? 'veeg' : 'kijk', s = !actie && s0 !== 'veeg' && al(s0) ? 'los' : s0; /* los = daar ligt al een vinger: deze kan nog wel tikken */ const L = s === 'loop' && I.stokL === 'vast' && plek('stokL'); const f = { s, actie, x: p.x, y: p.y, px: p.x, py: p.y, m: plek(links ? 'stokL' : 'stokR').s / 2, tik: !actie && !invoer.proef && !(L && Math.hypot(p.x - L.x, p.y - L.y) < L.s * .95) ? { x: p.x, y: p.y, t: e.timeStamp } : null }; vingers.set(e.pointerId, f); if (actie === 'slaan' && e.pointerType !== 'mouse' && invoer.bomNu?.()) { f.bom = true; $('k-slaan').classList.add('in'); } /* de bom in zijn hand: deze knop is nu een joystick om te mikken */ else if (actie === 'slaan' && e.pointerType !== 'mouse' && !invoer.slaNu?.()) { f.later = true; $('k-slaan').classList.add('in'); } /* niets om te raken: hij slaat pas als je loslaat, dan kun je de knop ook vasthouden voor het wapenwiel */ else if (actie) druk(actie, true);
    if (s === 'loop') { zetSlot(false); if (I.stokL === 'vast') { const q = plek('stokL'); if (Math.hypot(p.x - q.x, p.y - q.y) < f.m * 1.9) { f.x = q.x; f.y = q.y; } } zetLoop(f, p); } /* de rechterstick komt pas als je duim schuift: een tik is kiezen */ try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  };
  // het wapenwiel is open: de aanvalsknop gaat met je duim mee, en waar je heen sleept wijst het vak aan
  const wielSleep = (f, p) => { let dx = p.x - f.wx, dy = p.y - f.wy; const l = Math.hypot(dx, dy), m = HOUD[1], k = l > m ? m / l : 1; dx *= k; dy *= k; invoer.wx = dx / m; invoer.wy = dy / m; const q = plek('slaan'); $('k-slaan').style.transform = `translate(${q.x - q.s / 2 + dx}px,${q.y - q.s / 2 + dy}px)`; };
  // mikken met de bom: de knop gaat met je duim mee, de camera draait mee, en loslaten gooit. Blijf je kort op je plek, dan is het een tik: de bom gaat weer weg
  const bomSleep = (f, p) => { let dx = p.x - f.x, dy = p.y - f.y; const l = Math.hypot(dx, dy), m = HOUD[1]; if (!f.mikt && l < 9) return; f.mikt = invoer.bomMik = true; if (l > m) { const v = m * 1.5; if (l > v) { f.x += dx * (1 - v / l); f.y += dy * (1 - v / l); } dx *= m / l; dy *= m / l; } invoer.kx = dx / m; invoer.ky = dy / m; const q = plek('slaan'); $('k-slaan').style.transform = `translate(${q.x - q.s / 2 + dx}px,${q.y - q.s / 2 + dy}px)`; };
  const bomLos = (f, weg) => { invoer.kx = invoer.ky = 0; invoer.bomMik = false; $('k-slaan').classList.remove('in', 'mikt'); leg(); if (weg || !invoer.bomNu?.()) return; if (f.mikt || f.duur > HOUD[0]) invoer.rand.slaan = true; else invoer.rand.wapen = 'vorig'; };
  invoer.houdStap = dt => { invoer.bomHoud = false; for (const f of vingers.values()) if (f.bom) { f.duur = (f.duur || 0) + dt; invoer.bomHoud = !!f.mikt || f.duur > HOUD[0]; $('k-slaan').classList.toggle('mikt', invoer.bomHoud); } else if (f.actie === 'slaan' && !f.wiel && !f.kijkt && (f.duur = (f.duur || 0) + dt) > HOUD[0] && invoer.wielMag?.()) { f.wiel = true; f.later = false; f.wx = f.px; f.wy = f.py; invoer.wx = invoer.wy = 0; invoer.wielNu = true; druk('wiel', true); } };
  const zetLoop = (f, p) => {
    let dx = p.x - f.x, dy = p.y - f.y, l = Math.hypot(dx, dy); const m = f.m, hoog = I.slot && -dy > Math.abs(dx) * 1.3; $('stokL').classList.toggle('bijna', hoog && l > m * 1.12 && !f.vast); if (hoog && l > m * 1.95) f.vast = true; else if (f.vast && l < m * 1.45) f.vast = false;
    if (l > m) { if (!hoog && I.stokL !== 'vast') { f.x += dx * (1 - m / l); f.y += dy * (1 - m / l); } dx *= m / l; dy *= m / l; } invoer.lx = dx / m; invoer.ly = dy / m; stand('stokL', f.x, f.y, dx, dy); $('stokL').classList.toggle('slot', !!f.vast);
  };
  const zetKijk = (f, p) => { let dx = p.x - f.x, dy = p.y - f.y; const l = Math.hypot(dx, dy), m = f.m; if (l > m) { const v = m * 1.5; if (l > v) { f.x += dx * (1 - v / l); f.y += dy * (1 - v / l); } dx *= m / l; dy *= m / l; } invoer.kx = dx / m; invoer.ky = dy / m; stand('stokR', f.x, f.y, dx, dy); };
  const beweeg = e => {
    const f = vingers.get(e.pointerId); if (!f) return; const p = punt(e); if (f.wiel) { wielSleep(f, p); return; } if (f.bom) { bomSleep(f, p); return; } if (f.s === 'loop') zetLoop(f, p); else if (f.s === 'kijk') { if (f.schoof || Math.hypot(p.x - f.x, p.y - f.y) > 7) { f.schoof = true; zetKijk(f, p); } }
    else if (f.s === 'veeg' || I.kijken === 'veeg') { const k = I.veeg / 45; invoer.cx += (p.x - f.px) * .0062 * k * (I.omX ? -1 : 1) * (invoer.mik ? I.mik / 100 : 1); invoer.cy += (p.y - f.py) * .005 * k * (I.omY ? -1 : 1) * (invoer.mik ? I.mik / 100 : 1); }
    else if (f.kijkt || Math.hypot(p.x - f.x, p.y - f.y) > 9) { if (!f.kijkt && [...vingers.values()].some(q => q !== f && (q.s === 'kijk' || q.kijkt))) return; f.kijkt = true; if (f.later) { f.later = false; druk('slaan', true); } zetKijk(f, p); } /* van een knop af schuiven: dezelfde vinger wordt de camerastick */
    f.px = p.x; f.py = p.y;
  };
  const eind = e => { const f = vingers.get(e.pointerId); if (!f) return; vingers.delete(e.pointerId); if (f.bom) { bomLos(f, e.type === 'pointercancel'); return; } if (f.wiel) { if (e.type === 'pointercancel') invoer.wielAf = true; druk('wiel', false); druk('slaan', false, true); leg(); return; } if (f.later && e.type === 'pointerup') druk('slaan', true); if (f.tik && e.type === 'pointerup' && e.timeStamp - f.tik.t < TIK[0] && Math.hypot(f.px - f.tik.x, f.py - f.tik.y) < TIK[1]) invoer.opTik?.(f.tik, f.s === 'loop'); /* een korte tik: kiezen wat daar is, of Kling om raad vragen (vinger.js) */ if (f.s === 'loop') { invoer.lx = invoer.ly = 0; rust('stokL'); if (f.vast) zetSlot(true); } if (f.s === 'kijk' || f.kijkt) { invoer.kx = invoer.ky = 0; rust('stokR'); } if (f.actie) druk(f.actie, false, e.type === 'pointercancel'); };
  doek.addEventListener('pointerdown', e => start(e)); for (const n of KNOPPEN) $('k-' + n).addEventListener('pointerdown', e => start(e, n));
  addEventListener('pointermove', beweeg); addEventListener('pointerup', eind); addEventListener('pointercancel', eind); document.addEventListener('touchmove', e => { if (!e.target.closest?.('.paneel,.schuif')) e.preventDefault(); }, { passive: false }); document.addEventListener('touchstart', e => { if (!e.target.closest?.('.paneel,button')) e.preventDefault(); }, { passive: false }); leg();
}
// stick naar draaisnelheid (radialen per seconde), met dode zone, reactie, zachte start en extra snelheid bij een volle stick
let opT = 0, exT = 0; export const VOL = { x: 4, y: 120 / 45 }; // graden per seconde per procent: 45% is 180 opzij en 120 op en neer
export function kijkStick(x, y, dt) {
  const l = Math.hypot(x, y), d = I.dodeR / 100; if (l <= d) { opT = exT = 0; return [0, 0]; } const u = klem((l - d) / (1 - d), 0, 1), m = I.kromme === 'op' ? .22 * u + .78 * u * u * u : u; opT = I.zacht > 0 ? Math.min(1, opT + dt / I.zacht) : 1; exT = u > .96 ? I.extraT > 0 ? Math.min(1, exT + dt / I.extraT) : 1 : 0;
  const k = m * opT * (1 + I.extra / 100 * exT) * (invoer.mik || invoer.bomMikt ? I.mik / 100 : 1) * RAD; return [x / l * k * I.vx * VOL.x * (I.omX ? -1 : 1), y / l * k * I.vy * VOL.y * (I.omY ? -1 : 1)];
}
// linker stick naar loopsnelheid: licht duwen is wandelen, half is joggen, vol is rennen
export const gang = u => u <= 0 ? 0 : u < .40 ? .13 + .12 * u / .40 : u < .52 ? .25 + .25 * glad(.40, .52, u) : u < .78 ? .50 + .07 * (u - .52) / .26 : .57 + .43 * glad(.78, .90, u);
// controller: kruisje springen, rondje rol, vierkant dash, L1 lock, L2 haak, R2 slaan, L3 sprint, driehoek het wapenwiel, R1 blokken, pijltje omhoog Kling om raad vragen (de andere pijltjes doen niets)
const PAD = [['spring', 0], ['rol', 1], ['dash', 2], ['wiel', 3], ['blok', 5], ['raad', 12]];
// de haak op de controller: indrukken schiet meteen, vasthouden houdt vast, loslaten laat los of gooit
function padHaak(aan) { invoer.pad.haak = aan; invoer.haak_ = aan; invoer.haakAf = true; invoer.mik = false; if (aan) { invoer.rand.haakIn = true; invoer.haakUit = false; } else invoer.haakUit = true; $('k-haak')?.classList.toggle('in', aan); }
// een korte tik in de controller: zwaar is de grote motor, licht de kleine (0 tot 1). Kan hij niet trillen, dan gebeurt er niets
let trilK = 0, trilW = null; const TR = new Trillen(); /* TR: een zwakker trillen kapt een sterker niet af (trillen.js) */
export function tril(zwaar, licht, ms) { trilRij([[zwaar, licht, ms]]); }
// een regel uit de lijst VOEL (trillen.js), of null: dan trilt er niets
export function voel(q) { if (q) tril(...q); }
function trilRij(L) { if (!invoer.padTelt || !I.trillen) return; const nu = performance.now(); let q; for (const [z, l, ms] of L) q = TR.bij(z, l, ms, nu); trilNu(q); }
// de klap op de grond: eerst een harde dreun, dan een korte natrilling die wegzakt. k = hoe hard (0 tot 1). Wat er in hetzelfde moment ook trilt komt er niet overheen: de sterkste wint
export function trilDreun(k = 1) { trilRij([[1, 1, 150 + 70 * k], [.60 * k, .55, 340 + 90 * k], [.22, .30, 520 + 120 * k]]); }
// het voorbeeld in Settings: daar telt een controller ook als er nog niets op gedrukt is
let proefK = 0; export function trilProef() { invoer.padTelt ||= !!controller(); trilDreun(1); clearTimeout(proefK); proefK = setTimeout(() => tril(0, .55, 450), 1100); } /* eerst een harde dreun, dan een zachte trilling */
function trilNu(q) { { const e = q ? performance.now() + q.ms : 0, w = trilW; if (q && w && w.z === q.z && w.l === q.l && w.meer === q.meer && Math.abs(w.e - e) < 8) return; /* er verandert niets: dan ook niets sturen */ trilW = q && { z: q.z, l: q.l, meer: q.meer, e }; } clearTimeout(trilK); if (!q) return; motor(q.z, q.l, q.ms + (q.meer ? 30 : 0)); if (q.meer) trilK = setTimeout(() => trilNu(TR.nu(performance.now())), q.ms); }
// meteen stil: bij pauze, het menu en een filmpje dat je overslaat
export function trilUit() { clearTimeout(trilK); clearTimeout(proefK); trilW = null; dualStil(); if (!TR.L.length) return; TR.uit(); motorStil(); }
export function lees(dt) {
  invoer.houdStap?.(dt);
  let x = 0, y = 0; const t = invoer.t; if (invoer.slot) y = -1; else { const l = Math.hypot(invoer.lx, invoer.ly), d = I.dodeL / 100; if (l > d) { const g = gang(klem((l - d) / (1 - d), 0, 1)); x = invoer.lx / l * g; y = invoer.ly / l * g; } }
  if (t.has('KeyA') || t.has('ArrowLeft')) x -= 1; if (t.has('KeyD') || t.has('ArrowRight')) x += 1; if (t.has('KeyW') || t.has('ArrowUp')) y -= 1; if (t.has('KeyS') || t.has('ArrowDown')) y += 1;
  let kx = invoer.kx, ky = invoer.ky;
  const g = controllerLos(); if (g) { { const nu = g.buttons.some(b => b.pressed) || Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > .4; if (nu) { invoer.pad_ = true; if (invoer.haak_ && !invoer.pad.haak && invoer.soort !== 'touch') druk('haak', false, true); } } /* de controller is het laatst gebruikt: dan laat Kling die knoppen zien */ invoer.padTelt = invoer.padTelt || g.buttons.some(b => b.pressed); const l = Math.hypot(g.axes[0] || 0, g.axes[1] || 0), d = I.dodeL / 100; if (l > d) { const k = gang(klem((l - d) / (1 - d), 0, 1)); x += g.axes[0] / l * k; y += g.axes[1] / l * k; } if (Math.hypot(g.axes[2] || 0, g.axes[3] || 0) > I.dodeR / 100) { kx = g.axes[2]; ky = g.axes[3]; } const weg = invoer.paneel?.(g) || 0; /* staan de instellingen open, dan zijn deze knoppen daarvoor (hoofdmenu.js) */ PAD.forEach(([n, k]) => { const aan = !!g.buttons[k]?.pressed && !(weg & 1 << k); if (aan !== !!invoer.pad[n]) { druk(n, aan); invoer.pad[n] = aan; } });
    { const diep = i => Math.max(g.buttons[i]?.value || 0, g.buttons[i]?.pressed && !g.buttons[i].value ? 1 : 0), aan = diep(6) > (invoer.pad.haak ? .2 : invoer.haakGrens || .33), slaat = diep(7) > (invoer.pad.slaan ? .2 : .33); if (aan !== !!invoer.pad.haak) padHaak(aan); if (slaat !== !!invoer.pad.slaan) { druk('slaan', slaat); invoer.pad.slaan = slaat; } } /* L2 haak, R2 slaan. haakGrens: met de weerstand aan schiet hij pas op het klikpunt (dualsense.js) */
    { const aan = !!g.buttons[10]?.pressed; if (aan !== !!invoer.pad.sprint) { druk('sprint', aan); invoer.pad.sprint = aan; } }
    { const aan = !!g.buttons[4]?.pressed; if (aan && !invoer.pad.lock) invoer.lock1 = true; invoer.pad.lock = aan; }
    { const aan = !!g.buttons[9]?.pressed; if (aan && !invoer.pad.menu) invoer.menu1 = true; invoer.pad.menu = aan; } } /* Options: het hoofdmenu */
  const [vx, vy] = kijkStick(kx, ky, dt); invoer.cx += vx * dt; invoer.cy += vy * dt; invoer.rx = kx; invoer.ry = ky;
  if (invoer.haak_ && !invoer.haakAf) { invoer.haakT += dt; if (invoer.haakT > .2) invoer.mik = true; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } invoer.x = x; invoer.y = y;
  /* met vingers: Dash vasthouden is sprinten, tot je de linkerstick loslaat */ if (invoer.dash_ && invoer.soort === 'touch' && !invoer.pad.dash) { const was = invoer.dashT; invoer.dashT += dt; if (was <= SPRINT && invoer.dashT > SPRINT && Math.min(1, l) > .3 && !invoer.sprint?.()) invoer.rand.sprint = true; }
}
