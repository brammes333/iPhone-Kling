// Op een telefoon altijd liggend. Blijft het scherm staand, dan draait de hele pagina (beeld, knoppen en aanrakingen) een kwartslag.
// Op een computer (met een muis) draait er nooit iets, ook niet als het venster smaller is dan hoog.
const $ = i => document.getElementById(i);
export const scherm = { w: 800, h: 360, rot: 0, kant: 1, veilig: { l: 0, r: 0, b: 0, t: 0 }, W: 800, H: 360, bij: [] };
let voel;
export const opTelefoon = () => matchMedia('(pointer: coarse)').matches;
export function meetScherm() {
  const W = scherm.W = innerWidth, H = scherm.H = innerHeight, staand = H > W * 1.02 && opTelefoon(), a = $('app'), r = scherm.rot = staand ? scherm.kant : 0, w = scherm.w = staand ? H : W, h = scherm.h = staand ? W : H;
  a.style.width = w + 'px'; a.style.height = h + 'px'; a.style.transform = r === 0 ? 'translate(0,0)' : r > 0 ? `translate(${W}px,0) rotate(90deg)` : `translate(0,${H}px) rotate(-90deg)`; document.body.classList.toggle('gedraaid', r !== 0);
  // randen die de telefoon zelf nodig heeft (cameragat, ronde hoeken), omgerekend naar hoe hij hem vasthoudt
  if (!voel) { voel = document.createElement('i'); voel.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(voel); }
  const c = getComputedStyle(voel), app = (window.KlingApp?.rand?.() || '').split(','), /* in de Android-app zegt de telefoon zelf waar het cameragat zit: links, boven, rechts, onder */ n = k => Math.max(parseFloat(c['padding' + k]) || 0, +app[['Left', 'Top', 'Right', 'Bottom'].indexOf(k)] || 0), [t, re, b, l] = [n('Top'), n('Right'), n('Bottom'), n('Left')], v = scherm.veilig = r === 0 ? { l, r: re, t, b } : r > 0 ? { l: t, r: b, t: re, b: l } : { l: b, r: t, t: l, b: re };
  for (const k in v) a.style.setProperty('--v' + k, v[k] + 'px'); for (const f of scherm.bij) f();
}
// plek van een aanraking in het liggende beeld
export const punt = e => scherm.rot === 0 ? { x: e.clientX, y: e.clientY } : scherm.rot > 0 ? { x: e.clientY, y: scherm.W - e.clientX } : { x: scherm.H - e.clientY, y: e.clientX };
export function vak(el) { const r = el.getBoundingClientRect(), a = punt({ clientX: r.left, clientY: r.top }), b = punt({ clientX: r.right, clientY: r.bottom }), l = Math.min(a.x, b.x), t = Math.min(a.y, b.y), w = Math.abs(a.x - b.x), h = Math.abs(a.y - b.y); return { left: l, top: t, right: l + w, bottom: t + h, width: w, height: h }; }
// volledig scherm en vast op liggend, als de app dat toelaat
export async function volledig() { let vol = false; try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); vol = !!document.fullscreenElement; } catch {} try { await screen.orientation?.lock?.('landscape'); } catch {} setTimeout(meetScherm, 60); return vol; }
export function koppelScherm() { addEventListener('resize', meetScherm); screen.orientation?.addEventListener?.('change', () => setTimeout(meetScherm, 80)); document.addEventListener('fullscreenchange', () => setTimeout(meetScherm, 60)); meetScherm(); }

// Schuif en keuzelijst die ook goed werken als het beeld gedraaid is (de ingebouwde van de browser denken dan nog rechtop)
export function schuif(inp) {
  let id = null; const zet = e => { const r = vak(inp), min = +inp.min, max = +inp.max, st = +inp.step || 1, u = Math.max(0, Math.min(1, (punt(e).x - r.left - 13) / (r.width - 26))), x = Math.round((min + u * (max - min) - min) / st) * st + min; if (+inp.value !== x) { inp.value = x; inp.dispatchEvent(new Event('input', { bubbles: true })); } };
  // op en neer vegen over een schuif scrolt de lijst en verandert niets. Opzij vegen of tikken verzet de schuif
  let p0 = null, doet = '', bak = null, top0 = 0; const los = e => { if (e.pointerId !== id) return; if (!doet && e.type === 'pointerup') zet(e); id = null; };
  inp.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; p0 = punt(e); doet = e.pointerType === 'mouse' ? 'zet' : ''; bak = inp.closest('#inst-lijst,.schuifbak'); top0 = bak?.scrollTop || 0; try { inp.setPointerCapture(id); } catch {} if (doet) zet(e); });
  inp.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const p = punt(e), dx = Math.abs(p.x - p0.x), dy = Math.abs(p.y - p0.y); if (!doet && Math.max(dx, dy) > 7) doet = bak && dy > dx ? 'rol' : 'zet'; if (doet === 'zet') zet(e); else if (doet === 'rol') bak.scrollTop = top0 - (p.y - p0.y); });
  for (const n of ['pointerup', 'pointercancel']) inp.addEventListener(n, los); inp.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
}
export function keuzelijst(sel) { // de <select> blijft bestaan voor de waarde, de knop en de lijst zijn van onszelf
  const k = document.createElement('button'); k.type = 'button'; k.className = sel.className + ' kiesknop'; k.setAttribute('aria-haspopup', 'listbox'); k.setAttribute('aria-label', sel.getAttribute('aria-label') || ''); sel.hidden = true; sel.after(k);
  const toon = () => { k.textContent = sel.selectedOptions[0]?.textContent || ''; }; k.onclick = () => { const l = $('keuze'); l.replaceChildren(...[...sel.options].map(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.textContent; b.setAttribute('aria-pressed', o.selected); b.onclick = () => { l.hidden = true; sel.value = o.value; toon(); sel.dispatchEvent(new Event('change')); }; return b; })); l.hidden = false; l.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' }); };
  const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value'); Object.defineProperty(sel, 'value', { get() { return d.get.call(sel); }, set(v) { d.set.call(sel, v); toon(); } }); toon(); return toon;
}
