// De levensbalk van een baas, bovenin beeld, en een groot kort bericht in het midden. Allebei alleen beeld: spel.js geeft door wat er moet staan.
const STIJL = `
#baasbalk{position:fixed;left:50%;top:14px;width:46cqw;max-width:640px;transform:translate(-50%,-14px);opacity:0;transition:opacity .45s,transform .45s cubic-bezier(.2,.8,.2,1);pointer-events:none;z-index:3;filter:drop-shadow(0 1px 5px #1c1826cc);text-align:center}
#baasbalk.aan{opacity:1;transform:translate(-50%,0)}
#baasbalk b{display:block;font:400 23px/1 var(--titel);color:var(--perzik);letter-spacing:.02em;margin-bottom:5px}html body[data-invoer=touch] #baasbalk b{font-family:var(--titel);font-weight:400}
#baasbalk .rij{display:flex;align-items:center;gap:7px}#baasbalk i{width:11px;height:11px;flex:none;transform:rotate(45deg);background:var(--rood);box-shadow:inset 0 0 0 2px var(--perzik)}
#baasbalk .bak{position:relative;flex:1;height:15px;background:#2a2836e0;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%);overflow:hidden}
#baasbalk .bak span{position:absolute;inset:2px 4px;transform-origin:0 50%;clip-path:polygon(6px 0,calc(100% - 6px) 0,100% 50%,calc(100% - 6px) 100%,6px 100%,0 50%)}
#baasbalk .na{background:var(--creme);opacity:.8}#baasbalk .vol{background:linear-gradient(90deg,#1f8f63,#46cf86 55%,#a8f2b4);transition:transform .1s ease-out}
.woest #baasbalk .vol{background:linear-gradient(90deg,#8f1c1c,#e23a28 55%,#ffb48f)}#baasbalk .bak u{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:var(--nacht);transform:skewX(-14deg)}
#baasbalk.tik .bak{animation:baastik .26s}@keyframes baastik{0%{filter:brightness(1.9)}35%{transform:translateX(4px)}70%{transform:translateX(-3px)}100%{filter:none}}
/* de laatste klap: groot boven in beeld. Het laatste stukje gloeit, en is twee keer zo breed getekend: anders zie je het nauwelijks leeglopen */
.film.laatste #baasbalk{display:block!important;top:0;height:12.5%;width:66cqw;max-width:1180px;z-index:6;display:flex!important;flex-direction:column;justify-content:center;transform:translate(-50%,0);animation:baaslaatst .5s cubic-bezier(.2,1.3,.3,1)}@keyframes baaslaatst{from{opacity:0;transform:translate(-50%,-30px) scale(1.25)}}
.film.laatste #baasbalk .klok{display:none}.film.laatste #baasbalk .bak{height:22px}.film.laatste #baasbalk .na{opacity:0}.film.laatste #baasbalk .vol{background:linear-gradient(90deg,#ff3a1e,#ff8a3a 60%,#fff0c8);transition:none;clip-path:none;box-shadow:0 0 14px #ff5a1e;animation:baasgloei .5s infinite alternate}@keyframes baasgloei{from{filter:brightness(1)}to{filter:brightness(1.7)}}
.film.laatste #baasbalk .bak::after{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(26px + var(--rest,0) * 100%);background:linear-gradient(90deg,#ff5a1eb0,#ff5a1e00);opacity:var(--gloed,0)}
/* de klok: zo lang ligt hij nog op de hoop */
#baasbalk .klok{position:relative;height:14px;width:70%;margin:8px auto 0;background:#2a2836e0;border-radius:7px;opacity:0;transform:scaleY(.2);transition:opacity .2s,transform .2s;overflow:hidden}#baasbalk .klok.aan{opacity:1;transform:none}
#baasbalk .klok span{position:absolute;inset:2px;border-radius:5px;background:linear-gradient(90deg,#ff8a1e,#ffd24a);transform-origin:50% 50%}#baasbalk .klok.kort span{background:#ff4a2e;animation:baasklok .3s infinite alternate}@keyframes baasklok{to{filter:brightness(1.7)}}
.teller{position:fixed;left:50%;top:14px;display:flex;align-items:center;gap:9px;transform:translate(-50%,-14px);opacity:0;transition:opacity .35s,transform .35s cubic-bezier(.2,.8,.2,1);pointer-events:none;z-index:3;filter:drop-shadow(0 1px 5px #1c1826cc)}.teller.aan{opacity:1;transform:translate(-50%,0)}
.teller span{font:italic 700 23px/1 Alegreya,Palatino,serif;color:var(--perzik);letter-spacing:.02em}.teller b{font:700 32px/1 Alegreya,Palatino,serif;color:var(--creme);min-width:1.1em;text-align:center;font-variant-numeric:lining-nums tabular-nums}.teller i{width:9px;height:9px;flex:none;transform:rotate(45deg);background:var(--rood);box-shadow:inset 0 0 0 2px var(--perzik)}
.teller.tik b{animation:telpop .3s}@keyframes telpop{0%{transform:scale(1.55);color:var(--goud)}100%{transform:none}}
body.baasaan #tip{display:none!important}
.les .teller,.meldt .teller,.instelt .teller,.bewerkt .teller,.les #baasbalk,.meldt #baasbalk,.instelt #baasbalk,.bewerkt #baasbalk,.les #bericht,.meldt #bericht,.instelt #bericht,.bewerkt #bericht{display:none!important}
#bericht{position:fixed;left:50%;top:15%;transform:translate(-50%,10px) scale(.94);opacity:0;transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.2,1);pointer-events:none;z-index:4;text-align:center;white-space:nowrap;filter:drop-shadow(0 2px 9px #1c1826e6)}
#bericht.aan{opacity:1;transform:translate(-50%,0)}#bericht.weg{transform:translate(-50%,-8px)}
#bericht h2{font:italic 700 clamp(28px,4.2cqw,50px)/1 Alegreya,Palatino,serif;color:var(--creme);margin:0}
#bericht p{font:500 clamp(16px,1.8cqw,22px)/1.25 Alegreya,Palatino,serif;color:var(--perzik);margin:6px 0 0;font-variant-numeric:lining-nums tabular-nums}
#bericht p:empty{display:none}#bericht hr{border:0;height:3px;width:120px;margin:10px auto 0;background:linear-gradient(90deg,transparent,var(--goud),transparent)}
@container app (max-width:1000px){#baasbalk,.teller{top:56px}#baasbalk b{font-size:19px;margin-bottom:3px}#baasbalk .bak{height:13px}#bericht{top:22%}}`; /* op de telefoon is alles boven in beeld veel kleiner: zie index.html, bij #leven */
let stijl = false; const metStijl = () => { if (stijl) return; stijl = true; const s = document.createElement('style'); s.textContent = STIJL; document.head.append(s); }, maak = (n, ouder, c) => { const e = document.createElement(n); if (c) e.className = c; ouder.append(e); return e; };

export class BaasBalk {
  constructor(ouder) { metStijl(); this.el = maak('div', ouder); this.el.id = 'baasbalk'; this.el.setAttribute('role', 'img'); this.naam = maak('b', this.el); const r = maak('div', this.el, 'rij'); maak('i', r); this.bak = maak('div', r, 'bak'); maak('i', r); this.na = maak('span', this.bak, 'na'); this.vol = maak('span', this.bak, 'vol'); this.strepen = []; this.klok = maak('div', this.el, 'klok'); this.tijd = maak('span', this.klok); this.wis(); }
  wis() { document.body.classList.remove('laatste'); this.aan = false; this.deel = this.wit = 1; this.wacht = 0; this.zien = {}; this.el.classList.remove('aan', 'tik'); document.body.classList.remove('baasaan'); }
  // deel = hoeveel leven er nog is (0 tot 1). wit = zelf de witte naloop bepalen, anders loopt die vanzelf achter het leven aan
  // klok = hoeveel tijd er nog is om hem te raken (1 tot 0), null = geen klok
  // laatste = het filmpje van de laatste klap: de balk staat groot in beeld en loopt langzaam leeg
  stap(dt, { aan = false, naam = '', deel = 0, wit, rondes = 1, klok = null, laatste = false } = {}) {
    const z = this.zien, zet = (k, v, doe) => { if (z[k] !== v) { z[k] = v; doe(v); } }; zet('aan', !!aan, v => { this.el.classList.toggle('aan', v); document.body.classList.toggle('baasaan', v); if (v) this.wit = this.deel = deel; }); zet('laatste', !!(aan && laatste), v => { document.body.classList.toggle('laatste', v); }); if (!aan) return; if (laatste) { zet('rest', Math.round(deel * 10000) / 5000, v => { this.vol.style.transform = `scaleX(${v})`; this.el.style.setProperty('--rest', v); this.el.style.setProperty('--gloed', v > 0 ? 1 : 0); }); this.deel = this.wit = deel; zet('naam', naam, v => { this.naam.textContent = v; }); return; } zet('klok', klok !== null, v => this.klok.classList.toggle('aan', v)); if (klok !== null) { zet('kort', klok < .34, v => this.klok.classList.toggle('kort', v)); zet('tijd', Math.round(klok * 250) / 250, v => { this.tijd.style.transform = `scaleX(${v})`; }); }
    if (deel < this.deel - 1e-4) { this.wacht = .45; this.el.classList.remove('tik'); void this.el.offsetWidth; this.el.classList.add('tik'); } this.deel = deel; this.wacht = Math.max(0, this.wacht - dt); if (wit !== undefined) this.wit = wit; else this.wit = this.wit <= deel ? deel : this.wacht > 0 ? this.wit : Math.max(deel, this.wit - dt * .45);
    zet('naam', naam, v => { this.naam.textContent = v; }); zet('rondes', rondes, n => { for (const s of this.strepen) s.remove(); this.strepen = []; for (let i = 1; i < n; i++) { const s = maak('u', this.bak); s.style.left = `${100 * i / n}%`; this.strepen.push(s); } }); zet('vol', Math.round(deel * 500) / 500, v => { this.vol.style.transform = `scaleX(${v})`; this.el.setAttribute('aria-label', `${naam}: ${Math.round(v * 100)}%`); }); zet('wit', Math.round(this.wit * 500) / 500, v => { this.na.style.transform = `scaleX(${v})`; });
  }
}
// hoeveel er nog zijn, bovenin beeld. Hij springt even op als er een af gaat
export class Teller {
  constructor(ouder, naam) { metStijl(); this.el = maak('div', ouder, 'teller'); this.el.setAttribute('role', 'status'); maak('i', this.el); maak('span', this.el).textContent = naam; this.n = maak('b', this.el); maak('i', this.el); this.aan = false; this.nu = null; }
  stap(aan, n = 0) { if (aan !== this.aan) { this.aan = aan; this.el.classList.toggle('aan', aan); if (aan) this.nu = null; } if (!aan || n === this.nu) return; const min = this.nu !== null && n < this.nu; this.nu = n; this.n.textContent = n; if (min) { this.el.classList.remove('tik'); void this.el.offsetWidth; this.el.classList.add('tik'); } }
}
// een grote korte tekst, bijvoorbeeld "Run!" of "Sewer cleared" met de tijd eronder. Gaat na `tijd` seconden vanzelf weg
export class Bericht {
  constructor(ouder) { metStijl(); this.el = maak('div', ouder); this.el.id = 'bericht'; this.el.setAttribute('aria-live', 'polite'); this.kop = maak('h2', this.el); this.regel = maak('p', this.el); maak('hr', this.el); }
  toon(kop, regel = '', tijd = 2.2) { clearTimeout(this.klok); this.kop.textContent = kop; this.regel.textContent = regel; this.el.classList.remove('weg', 'aan'); void this.el.offsetWidth; this.el.classList.add('aan'); this.klok = setTimeout(() => this.weg(), tijd * 1000); }
  weg() { clearTimeout(this.klok); this.el.classList.add('weg'); this.el.classList.remove('aan'); }
}
