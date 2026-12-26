// Het wapenwiel: driehoek (of Tab) vasthouden. De tijd gaat bijna stilstaan, met de linker stick, de muis of WASD wijst hij een vak aan, loslaten kiest.
// Op de telefoon hou je de aanvalsknop vast: die sleep je dan, en je duim wijst het vak aan (besturing.js, invoer.wielNu).
// Kort tikken wisselt met zijn vorige wapen, zonder wiel. Welke wapens er zijn staat in wapens.js.
import { WAPENS } from './wapens.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), G = Math.PI / 180, kort = a => a - 360 * Math.round(a / 360);
export const WIEL = { tik: .2, tijd: .06, na: .25, wijs: .30, muis: 80 }; // tot hier is het een tik, hoe snel de tijd loopt, hoe lang de stick daarna nog niet telt, en hoe ver hij opzij moet
const punt = (h, r) => `${(Math.sin(h * G) * r).toFixed(1)} ${(-Math.cos(h * G) * r).toFixed(1)}`, UIT = 24, MIDDEN = 122; // zo ver schuift het vak dat je aanwijst naar buiten, en zo ver van het midden zit het plaatje
// een plaatje van neonbuizen: eerst de gloed in drie lagen, dan het glas met de gekleurde buis, en in elke buis een wit hart
const neon = (w, i) => { const lijn = (d, b, k, o, v = 'none') => `<path d="${d}" fill="${v}" stroke="${k}" stroke-width="${b.toFixed(1)}" opacity="${o}"/>`; return `<g class="gloed">${w.buis.map(([d, b]) => lijn(d, b * 5, w.kleur, .07) + lijn(d, b * 3.4, w.kleur, .12) + lijn(d, b * 2.1, w.kleur, .28)).join('')}</g>${w.buis.map(([d, b]) => lijn(d, b, w.kleur, 1, d.endsWith('Z') ? `url(#wglas${i})` : 'none') + lijn(d, b * .36, '#ffffff', .92)).join('')}${w.vonk ? `<circle cx="${w.vonk[0]}" cy="${w.vonk[1]}" r="9" fill="${w.kleur}" opacity=".35"/><circle cx="${w.vonk[0]}" cy="${w.vonk[1]}" r="4.200" fill="#ffffff"/>` : ''}`; };
const schuin = h => [h + 68, h + 112, h - 68, h - 112].map(kort).sort((a, b) => Math.abs(a) - Math.abs(b) - Math.sign(a - b) * .1)[0]; // een lang ding ligt schuin langs de rand, met de punt zo ver mogelijk omhoog
export class Wiel {
  constructor(app) {
    this.t = 0; this.was = this.open = false; this.nu = -1; this.tijd = 1; this.naT = 0; this.loop = { x: 0, y: 0 };
    const e = this.e = document.createElement('div'); e.id = 'wiel'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<style>
#wiel{position:fixed;inset:0;display:grid;place-items:center;background:#1c182680;opacity:0;visibility:hidden;transition:opacity .10s,visibility 0s .10s;pointer-events:none;z-index:4}#wiel.open{opacity:1;visibility:visible;transition:opacity .08s}
#wiel svg{width:min(420px,70cqh,70cqw);aspect-ratio:1;overflow:visible;transform:scale(.9);transition:transform .12s ease-out}#wiel.open svg{transform:none}[data-invoer=touch] #wiel svg{width:min(440px,82cqh,60cqw)}
#wiel .vak,#wiel .plaat>g{transition:transform .13s cubic-bezier(.2,1.3,.4,1),opacity .12s}#wiel .vak>path:first-child{fill:#1c2328f2;stroke:#3d484e;stroke-width:1.6;transition:fill .1s,stroke .1s}
#wiel .plaat>g{transform-box:fill-box;transform-origin:center;opacity:.78;stroke-linejoin:round;stroke-linecap:round}#wiel .gloed{opacity:.55;transition:opacity .12s}
#wiel .nu>path:first-child{stroke:var(--k);stroke-opacity:.6;stroke-width:2.4}
#wiel .wijst{transform:translate(var(--dx),var(--dy)) scale(1.07)}#wiel .wijst>path:first-child{fill:var(--v);stroke:var(--k);stroke-opacity:1;stroke-width:3.6}#wiel .wijst .plaat>g{transform:scale(1.2);opacity:1}#wiel .wijst .gloed{opacity:1}
#wiel .leeg .plaat{opacity:.26}#wiel .leeg.wijst>path:first-child{fill:#2a2f33;stroke:#8a979d}#wiel .tel{display:none;font-size:34px;fill:#35f0d8}#wiel .leeg .tel{display:block}
#wiel .bak{fill:#12181bd9;stroke:#56646b;stroke-width:7}#wiel .rand{fill:none;stroke:#8b99a0;stroke-width:1.2;opacity:.6}#wiel .naaf{fill:#1a2125;stroke:#56646b;stroke-width:6}
#wiel text{fill:#f3e2d3;text-anchor:middle;font:700 24px/1 var(--strak)}#wiel .naam.lang{font-size:19px}#wiel .onder{font:600 12.5px/1 var(--strak);fill:#f0c79e}
</style><svg viewBox="-205 -205 410 410"></svg>`; app.append(e); this.teken(WAPENS.filter(w => w.id !== 'bom'));
  }
  // de vakken. L = de wapens die hij nu heeft, met de klok mee. Bij drie ligt het middelste bovenaan, bij twee liggen ze links en rechts
  teken(L) {
    this.L = L; const n = L.length, stap = 360 / n; this.hoek = L.map((_, i) => (n % 2 ? 360 - stap * (n - 1) / 2 : 270) + i * stap); const vak = h => { const a = h - stap / 2, b = h + stap / 2, g = 1.8, G2 = 4, om = stap - 2 * g > 180 ? 1 : 0; return `M${punt(a + g, 170)}A170 170 0 ${om} 1 ${punt(b - g, 170)}L${punt(b - G2, 76)}A76 76 0 ${om} 0 ${punt(a + G2, 76)}Z`; };
    this.e.querySelector('svg').innerHTML = `<defs>${L.map((w, i) => `<radialGradient id="wglas${i}" gradientUnits="userSpaceOnUse" cx="-9" cy="-12" r="46"><stop offset="0" stop-color="${w.glas[0]}"/><stop offset="1" stop-color="${w.glas[1]}"/></radialGradient>`).join('')}</defs><circle class="bak" r="179"/><circle class="rand" r="183"/><circle class="naaf" r="62"/>${L.map((w, i) => { const h = this.hoek[i], [x, y] = punt(h, MIDDEN).split(' '), [dx, dy] = punt(h, UIT).split(' '); return `<g class="vak" style="--k:${w.kleur};--v:${w.glas[1]};--dx:${dx}px;--dy:${dy}px"><path d="${vak(h)}"/><g class="plaat" transform="translate(${x} ${y}) rotate(${w.lang ? schuin(h) : 0}) scale(${w.maat})"><g>${neon(w, i)}</g></g><text class="tel" x="${x}" y="${+y + 12}"></text></g>`; }).join('')}<text class="naam" y="3"></text><text class="onder" y="24"></text>`;
    this.vak = [...this.e.querySelectorAll('.vak')]; this.naam = this.e.querySelector('.naam'); this.onder = this.e.querySelector('.onder');
  }
  heeft(held) { return held.bomHand ? 'bom' : held.wapenWil || held.wapen; }
  leeg(w, held) { return w.id === 'bom' && held.bomLaad > 0 ? Math.ceil(held.bomLaad) : 0; } /* zoveel tellen moet hij nog opladen */
  toon(held) { const heeft = this.heeft(held), i = this.nu; this.vak.forEach((v, j) => { const n = this.leeg(this.L[j], held), t = v.querySelector('.tel'); v.classList.toggle('wijst', j === i); v.classList.toggle('nu', this.L[j].id === heeft); v.classList.toggle('leeg', n > 0); if (t.textContent !== String(n || '')) t.textContent = n || ''; }); const w = i >= 0 ? this.L[i] : this.L.find(q => q.id === heeft); this.naam.textContent = w.naam; this.naam.classList.toggle('lang', w.naam.length > 7); this.onder.textContent = this.leeg(w, held) ? 'Charging' : w.id === heeft ? 'In hand' : 'Let go to switch'; }
  dicht() { this.open = false; this.nu = -1; this.e.classList.remove('open'); }
  // elk beeld, voor de invoer de natuurkunde in gaat. mag = false: een test, een venster of een herhaling
  stap(dt, invoer, held, mag) {
    const in_ = !!invoer.wiel_ && mag && !invoer.wielAf, sx = invoer.x, sy = invoer.y, l = Math.hypot(sx, sy);
    if (in_ && !this.was) this.t = 0; if (in_) { this.t += dt; if (!this.open && (this.t >= WIEL.tik || invoer.wielNu)) { this.open = true; { const L = WAPENS.filter(w => w.id !== 'bom' || held.bomHeeft); if (L.length !== this.L.length) this.teken(L); } this.nu = -1; this.loop = this.naT > 0 ? this.loop : { x: sx, y: sy }; this.vast = l > WIEL.wijs ? Math.atan2(sx, -sy) / G : null; invoer.wx = invoer.wy = 0; this.toon(held); this.e.classList.add('open'); } }
    else if (this.was) { if (!this.open) { if (mag && !invoer.wielAf && this.t < WIEL.tik) invoer.rand.wapen = 'vorig'; } else { if (mag && !invoer.wielAf && this.nu >= 0 && !this.leeg(this.L[this.nu], held)) { invoer.rand.wapen = this.L[this.nu].id; } invoer.wielNu = false; this.dicht(); this.naT = WIEL.na; } }
    if (!invoer.wiel_) invoer.wielAf = false; this.was = in_; invoer.wielOpen = this.open; this.tijd = klem(this.tijd + (this.open ? -dt / .08 : dt / .12), WIEL.tijd, 1);
    if (this.open) {
      let x = sx, y = sy, k = l; if (invoer.wielNu) { x = invoer.wx || 0; y = invoer.wy || 0; k = Math.hypot(x, y); this.vast = null; if (k < WIEL.wijs && this.nu >= 0) { this.nu = -1; this.toon(held); } } /* de duim op de aanvalsknop: in het midden kiest hij niets */ else { if (this.vast !== null && (l < WIEL.wijs * .7 || Math.abs(kort(Math.atan2(sx, -sy) / G - this.vast)) > 30)) this.vast = null; if (this.vast !== null || k < WIEL.wijs) { x = invoer.wx || 0; y = invoer.wy || 0; k = Math.hypot(x, y); } } /* duwde hij de stick al om te lopen, dan wijst die pas als hij beweegt */ if (held.bomLaad > 0) this.toon(held);
      if (k > WIEL.wijs) { const h = Math.atan2(x, -y) / G, af = this.hoek.map(q => Math.abs(kort(h - q))), b = af.indexOf(Math.min(...af)), rand = 180 / this.L.length; if (b !== this.nu && af[b] < rand - 7) { this.nu = b; this.toon(held); } }
      for (const n of ['spring', 'dash', 'rol', 'haak', 'haakIn', 'slaan', 'sprint']) delete invoer.rand[n]; invoer.lock1 = false; invoer.cx = invoer.cy = invoer.rx = invoer.ry = 0; invoer.x = this.loop.x; invoer.y = this.loop.y;
    } else if (this.naT > 0) { this.naT -= dt; if (l < .06) this.naT = 0; else { invoer.x = this.loop.x; invoer.y = this.loop.y; } }
  }
}
