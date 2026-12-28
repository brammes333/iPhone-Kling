// Alle teksten, balken en meters een keer laten tekenen achter het laadscherm. De eerste keer dat Chrome een schaduw, een schuine rand of een vervaging tekent, maakt hij daar een eigen programma voor op de videokaart, en dat duurt soms een halve tel of langer. Midden in het spel staat het beeld dan stil: bij de eerste zin van Kling, de eerste klap. Chrome onthoudt ze daarna, dus een speler merkt het alleen de eerste keren.
// Er worden kopieen getekend: aan de echte teksten en balken verandert niets, en na het laden zijn de kopieen weg. Een nieuw stukje scherm in #app komt er vanzelf bij; heeft het standen die er heel anders uitzien, zet die dan in STAND.
const NIET = new Set(['beeld', 'laden', 'zwart', 'menu', 'meting', 'inst', 'bewerk', 'keuze', 'lesweg', 'les', 'sheet', 'prfout', 'prweg', 'proef', 'meld', 'leslijst', 'knoppen', 'stokL', 'stokR']), VINGER = new Set(['knoppen', 'stokL', 'stokR']);
/* standen waarin iets anders getekend wordt: de klassen die het spel zelf ook zet, en na een @ wie er praat (elk zijn eigen plaatje) */
const STAND = { praat: ['aan praat', 'aan praat hint', 'aan', 'aan praat@held', 'aan praat@smolder', 'aan praat@pinch'], leven: ['', 'au', 'laag', 'heel'], doen: ['aan'], buit: ['aan'], wiel: ['aan'], baasbalk: ['', 'aan'] };
const beeldje = () => new Promise(r => { let k = false; const f = () => { if (!k) { k = true; r(); } }; requestAnimationFrame(f); setTimeout(f, 120); /* een pagina die je niet ziet krijgt geen beelden: dan toch door */ });

export async function warmScherm(app) {
  const vinger = document.body.dataset.invoer === 'touch', L = []; for (const e of [...app.children]) { if (/^(STYLE|SCRIPT|CANVAS)$/.test(e.tagName) || NIET.has(e.id) && !(vinger && VINGER.has(e.id))) continue; for (const stand of STAND[e.id] || [null]) L.push([e, stand]); }
  /* een paar tegelijk: dan duurt het laden niet langer dan nodig */ for (let g = 0; g < L.length; g += 8) { const M = []; for (const [e, stand] of L.slice(g, g + 8)) {
    const k = e.cloneNode(true); if (stand !== null) { const [klas, wie] = stand.split('@'); k.className = klas; if (wie) k.dataset.w = wie; } k.inert = true; k.setAttribute('aria-hidden', 'true'); for (const q of [k, ...k.querySelectorAll('[hidden]')]) q.hidden = false; for (const q of k.querySelectorAll('[role]')) q.removeAttribute('role');
    for (const q of k.querySelectorAll('b,p,span,em,h2,small')) if (!q.firstElementChild && !q.textContent.trim()) q.textContent = 'Kling 0123'; for (const [n, w] of [['visibility', 'visible'], ['transition', 'none'], ['pointer-events', 'none']]) k.style.setProperty(n, w, 'important'); k.style.opacity = 1;
    app.append(k); if (getComputedStyle(k).display === 'none') k.style.setProperty('display', 'flex', 'important'); M.push(k);
    } for (let i = 0; i < 2; i++) await beeldje(); /* langzaam weggaan, zoals het praatvak na een zin: dan tekent Chrome het in een eigen laag, met weer andere programma's */ for (const k of M) k.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 60, fill: 'forwards' }); for (let i = 0; i < 6; i++) await beeldje(); for (const k of M) k.remove();
  }
}
