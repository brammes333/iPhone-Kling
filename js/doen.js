// "Doe iets" (S.doen): sta je bij een deur, iemand om mee te praten of iets om op te pakken, dan staat er in beeld wat je kunt doen. Dezelfde knop als Kling om raad vragen: pijltje omhoog, H, of een tik op de tekst.
// Een plek biedt het elk beeld opnieuw aan zolang het kan: S.doen.bied({ id: 'deur', tekst: 'Open door', p: plek in de wereld, r: 2.2, doe: () => ... }). De dichtstbijzijnde wint. Tijdens een gesprek (S.praten) staat er niets, behalve wat praat: true heeft: dan stopt doe() het gesprek zelf.
import { invoer } from './besturing.js';
import * as T from 'three';
import { CFG } from './fysica.js';
const STIJL = '#doen{position:fixed;left:0;top:0;z-index:5;display:flex;align-items:center;gap:9px;padding:7px 15px 7px 8px;border:0;background:#151922f0;border-bottom:3px solid #8dff4a;color:#f4f7f8;font:700 clamp(15px,1.5cqw,19px)/1 var(--strak);clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%);opacity:0;pointer-events:none;transition:opacity .15s;touch-action:none;white-space:nowrap}#doen.aan{opacity:1;pointer-events:auto}#doen em{font-style:normal;min-width:30px;height:30px;padding:0 6px;box-sizing:border-box;display:grid;place-items:center;border:2px solid #8dff4a;border-radius:8px}#doen em:empty{display:none}[data-invoer=touch] #doen{padding-top:11px;padding-bottom:12px}.film #doen,.menuaan #doen,.instelt #doen{display:none}', _p = new T.Vector3();
export class Doen {
  constructor(S, app) { this.S = S; const s = document.createElement('style'); s.textContent = STIJL; document.head.append(s); const e = this.el = document.createElement('button'); e.id = 'doen'; e.type = 'button'; e.innerHTML = '<em></em><span></span>'; e.addEventListener('pointerdown', x => { x.preventDefault(); x.stopPropagation(); this.doe(); }); app.append(e); this.L = []; this.nu = null; }
  bied(q) { this.L.push(q); }
  weg() { this.L.length = 0; this.nu = null; this.el.classList.remove('aan'); }
  // geeft terug of er iets te doen was
  doe() { const q = this.nu; if (!q || this.S.pauze || this.S.riool.film) return false; this.weg(); q.doe(); return true; }
  stap(camera, breed, hoog) {
    const { S } = this, h = S.held, p = h.pos(); let b = null, l0 = 1e9; for (const q of this.L) { if (S.praten.bezig && !q.praat) continue; /* praat: true = dit kan ook terwijl er gepraat wordt */ const l = Math.hypot(q.p.x - p.x, (q.p.y - p.y + CFG.zweefhoogte * .5) * .6, q.p.z - p.z); if (l < (q.r ?? 2.2) && l < l0) { l0 = l; b = q; } } this.L.length = 0; if (S.riool.film || h.flauw) b = null; this.nu = b; this.el.classList.toggle('aan', !!b); if (!b) return;
    const t = invoer.soort === 'touch' ? '' : invoer.pad_ ? '\u2191' : 'H'; if (this.el.firstChild.textContent !== t) this.el.firstChild.textContent = t; if (this.el.lastChild.textContent !== b.tekst) this.el.lastChild.textContent = b.tekst; _p.set(b.p.x, b.p.y, b.p.z).project(camera); const w = this.el.offsetWidth, x = _p.z > 1 ? breed / 2 : (_p.x * .5 + .5) * breed, y = _p.z > 1 ? hoog * .4 : (-.5 * _p.y + .5) * hoog; this.el.style.transform = `translate(${Math.round(Math.max(12, Math.min(breed - w - 12, x - w / 2)))}px,${Math.round(Math.max(hoog * .20, Math.min(hoog * .66, y - 20)))}px)`;
  }
}
