// De telefoonknoppen als plaatje. Ze waren getekend met kleurverlopen, zeshoekige randen, een schaduw en een filter, en bij elke nieuwe stand (klein, groeien, ingedrukt) moest Chrome daar midden in het spel een nieuw programma voor maken: het beeld stond dan 0,2 tot 0,7 tel stil, vaak vlak voor je eerste schot op de robotspin. Nu wordt elke stand een keer getekend terwijl het spel laadt, met precies dezelfde maten en kleuren als in index.html. Alleen een knop die volloopt (laadt) gaat nog op de oude manier.
const KLEUR = { haak: '#5dcaa5', rol: '#e07a35', dash: '#4fc9f5', spring: '#e0524a', slaan: '#e8a83f', blok: '#a9bccd' }, LICHT = '#ffe9a8', BOM = '#35f0d8';
const RUIM = .2, MAAT = 256; /* zoveel ruimte om de bout heen, voor zijn schaduw, en hoeveel beeldpunten */
const kleur = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(255, v * k) | 0).join()})`; };
const ZES = [[.5, 0], [.933, .25], [.933, .75], [.5, 1], [.067, .75], [.067, .25]];
/* een bout: k = de kleur, rand = de kleur van het randje, stip = klein (dan is hij van binnen gekleurd), fel = hoeveel lichter, px = hoe groot de knop op het scherm is, st = hoe klein een stip is */
function bout({ k, rand = k, stip = false, fel = 1, px, st }) {
  const c = document.createElement('canvas'); c.width = c.height = MAAT; const x = c.getContext('2d'), a = MAAT / (1 + 2 * RUIM), o = a * RUIM, p = a / (px * 1.1) / (stip ? st : 1); /* p = beeldpunten per pixel op het scherm */
  const zes = in_ => { const b = a * (1 - 2 * in_), q = o + a * in_; x.beginPath(); ZES.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](q + u * b, q + v * b)); x.closePath(); }, verloop = (graden, in_, S) => { const h = graden * Math.PI / 180, b = a * (1 - 2 * in_), L = b * (Math.abs(Math.sin(h)) + Math.abs(Math.cos(h))) / 2, m = MAAT / 2, g = x.createLinearGradient(m - Math.sin(h) * L, m + Math.cos(h) * L, m + Math.sin(h) * L, m - Math.cos(h) * L); for (const [t, kl] of S) g.addColorStop(t, kleur(kl, fel)); return g; };
  x.save(); x.shadowColor = '#07090ca0'; x.shadowBlur = Math.min(3 * 2 * p, o * 1.5); x.shadowOffsetY = Math.min(p, o * .4); zes(0); x.fillStyle = verloop(165, 0, [[0, '#87959c'], [.45, '#55636a'], [1, '#39444a']]); x.fill(); x.restore();
  zes(.1); x.fillStyle = kleur(stip ? '#171d21' : rand, fel); x.fill(); zes(.15); x.fillStyle = stip ? kleur(k, fel) : verloop(170, .15, [[0, '#262f35'], [1, '#171d21']]); x.fill(); return `url(${c.toDataURL()})`;
}
let L = null;
/* alle plaatjes maken, en de regels die ze op hun plek zetten. px(n) = hoe groot knop n is, st(n) = hoe klein zijn stip is */
export function boutjes(px, st) {
  if (L) return; L = document.createElement('style'); const A = '#app.bout #knoppen button:not(.laadt)', R = [`${A}{filter:none}${A} i{clip-path:none;background:none;filter:none!important}${A} i::after{display:none}${A} i::before{inset:${-RUIM * 100}%;clip-path:none;background:center/100% 100% no-repeat}`];
  const zet = (n, bij, q) => R.push(`#app.bout #knoppen #k-${n}${bij}:not(.laadt) i::before{background-image:${bout({ px: px(n), st: st(n), ...q })}}`);
  for (const [n, k] of Object.entries(KLEUR)) { zet(n, '', { k }); if (n === 'spring' || n === 'dash') zet(n, n === 'dash' ? '.sprint' : '.heet', { k, rand: LICHT }); zet(n, '.in', { k, fel: 1.45 }); if (n === 'slaan') { zet(n, '.bom', { k: BOM }); zet(n, '.bom.mikt', { k: BOM, fel: 1.35 }); } zet(n, '.stip', { k, stip: true }); zet(n, '.stip.in', { k, stip: true, fel: 1.45 }); }
  L.textContent = R.join('\n'); document.head.append(L); document.getElementById('app').classList.add('bout');
}
