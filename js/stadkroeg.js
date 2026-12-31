// De deur van de kroeg van de mobsters in Claw Street (DEFINITELY NOT HERE). Pas na de robotspin, als het avond is en je bij Cam Leon je geld hebt gehaald, kun je naar binnen: daarvoor zit hij dicht en klop je alleen. Hoort bij de stad (stadspel.js), binnen gaat het verder in kroegspel.js. Hoe de gevel, het bord en de deurbladen eruitzien staat in stadkroeggevel.js, de maten in KROEGPUI (stadklim.js).
// 's Avonds bedenken jij en Kling onderweg waarom je hierheen gaat en waar hij zich verstopt (PLAN). Kling weet alleen dat ze ergens in Claw Street een kroeg hebben, hoe die heet weet hij niet. Ziet hij het bord, dan maakt hij er een grap over (BORD). Vraag je om raad, dan wijst hij de weg langs WEG.
// De knop staat er ook als jullie nog praten: ga je naar binnen, dan stopt het gesprek netjes. De deur gaat dan echt open (een filmpje van ruim anderhalve tel): licht en rook erachter, en hij loopt naar binnen.
import { nog } from './gezichtja.js';
import { Regie } from './regie.js';
import * as T from 'three';
import { huisBij } from './stadkaart.js';
import { KROEGPUI, op } from './stadklim.js';
import { deurblad } from './stadkroeggevel.js';
import { Stof, rond } from './tuinstof.js';
import { kl, lu } from './deelgeluid.js';
import { glad, v3 } from './rioolbak.js';
import { SCHUIL, schuilPlek } from './kling.js';
const P = KROEGPUI, HUIS = huisBij('kroeg'), Y = HUIS.y + P.grond, bij = (u, v) => op(HUIS, u, v), [DX, DZ] = bij(P.u, P.diep + .06), [SX, SZ] = bij(P.bord.u, P.bord.v), IN = Math.atan2(-HUIS.n[0], -HUIS.n[1]);
// de plek van de knop: precies op de deur die je ziet
export const DEUR = { x: +DX.toFixed(2), y: +(Y + 1.25).toFixed(2), z: +DZ.toFixed(2) };
// waar je staat als je de kroeg uit komt: op de stoep, met je rug naar de deur
export const BUITEN = (([x, z]) => ({ x, y: Y + .1, z, yaw: IN + Math.PI }))(bij(P.u, P.diep + 1.7));
// van de brug omhoog, Nobody Lane door, naar Claw Street. En van het luik van de mijn: door de opening in het hek, Track Street in en dan Claw Street af (dezelfde punten als WEG in stadluik.js)
export const WEG = [[4, 36], [6, 5], [34, 5.5], [59, 5.5], [+(DX - 1.1).toFixed(2), DEUR.z]], LUIKWEG = [[55, -59.7], [45, -45], [34.1, -37.5], [33.8, -31], [58, -31], [62, -12], [+(DX - 1.1).toFixed(2), DEUR.z]];
const PLAN = [
  { wie: 'kling', t: 'The mobsters work for the aliens. So they know things. Dangerous things.', soort: 'ernst' }, { wie: 'held', t: 'Good. Then we go and ask them.' },
  { wie: 'kling', t: 'Ask them? They are looking for a little robot! I am a little robot!', soort: 'schrik' }, { wie: 'held', t: 'Then you hide under my cape.', wacht: .3 },
  { wie: 'kling', t: 'If they find me, they will send me back up there. Back to the row.', soort: nog('kling', 'verdriet', 'ernst'), wacht: .7, /* de ene zin komt hierna: hij kijkt eerst naar Kling, en zegt het dan pas */ regie: [['Back', { held: 'kling' }], [.25, { lijf: { stand: 'vertedering', k: .6 } }]] }, { wie: 'held', t: 'Nobody is taking you back to any row.', wacht: .4, regie: [['Nobody', { held: 'kling', lijf: { stand: 'vast', k: .7 } }], [.5, { held: null, lijf: null }]] }, { wie: 'kling', t: '...Good. Then I will hold my breath. I do not have any breath. But I will hold it.', soort: 'gewoon', wacht: .5 },
  { wie: 'kling', t: 'Is it clean under there?', soort: 'ernst', wacht: .5 }, { wie: 'held', t: 'No.', wacht: .4 },
  { wie: 'held', t: 'So where are they?', wacht: .6 }, { wie: 'kling', t: 'In a bar, somewhere in Claw Street. That is all I know.', soort: 'gewoon' }
], BORD = [{ wie: 'kling', t: 'A giant sign that says they are not here. Very secret.', soort: 'grap' }, { wie: 'held', t: 'I almost missed it.', wacht: .4 }];
// het filmpje van de deur: open = de deuren klappen open, loop = hij stapt naar binnen, weg = het beeld gaat dicht
const F = { open: .42, loop: .72, weg: 1.75 }, HOEK = [1.40, 1.22];
export class StadKroeg {
  constructor(stad) {
    this.stad = stad; this.S = stad.S; this.w = new T.Vector3(); this.t = this.ruk = 0; this.film = null; const g = this.g = new T.Group(), [x, z] = bij(P.u, 0); g.position.set(x, Y, z); g.rotation.y = HUIS.yaw; stad.g.add(g); const stof = stad.stad.stof || stad.stad.winkel.cabine.material;
    /* de twee deurbladen, met het scharnier aan de buitenkant */ this.blad = [1, 0].map(links => { const q = new T.Group(), m = new T.Mesh(deurblad(!!links), stof); q.position.set((links ? -1 : 1) * P.b, 0, P.diep); q.add(m); g.add(q); return q; });
    /* wat je erachter ziet: geschilderd. Een lange bar in rook, lampen, en mannen die net omkijken */ const c = document.createElement('canvas'); c.width = 192; c.height = 336; this.schilder(c.getContext('2d'), 192, 336); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const b = this.binnen = new T.Mesh(new T.PlaneGeometry(P.b * 2, P.h), new T.MeshBasicMaterial({ map: t, fog: false })); b.position.set(0, P.h / 2, .20) /* net voor de planken van de oude pui */; g.add(b);
    /* het licht dat naar buiten valt: een gloed in de opening en een baan over de stoep */ const licht = (geo, kl) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: rond(), color: kl, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.visible = false; g.add(m); return m; }; this.gloed = licht(new T.PlaneGeometry(2.6, 3.4), '#ff9d4a'); this.gloed.position.set(0, P.h * .5, .26); this.baan = licht(new T.PlaneGeometry(3.2, 5.2).rotateX(-Math.PI / 2), '#ff9a44'); this.baan.position.set(0, .03, P.uit + 1.1);
    this.rook = new Stof(g, 16); this.zetDeur(0, 0);
  }
  schilder(x, w, h) {
    const q = x.createRadialGradient(w * .5, h * .42, 6, w * .5, h * .5, h * .62); q.addColorStop(0, '#ffd694'); q.addColorStop(.28, '#e8934a'); q.addColorStop(.62, '#8a3f22'); q.addColorStop(1, '#2a120d'); x.fillStyle = q; x.fillRect(0, 0, w, h); /* de vloer en de bar in de diepte */ x.fillStyle = 'rgba(44,18,12,.75)'; x.beginPath(); x.moveTo(0, h); x.lineTo(w * .30, h * .70); x.lineTo(w * .72, h * .70); x.lineTo(w, h); x.fill(); x.fillStyle = 'rgba(60,24,14,.9)'; x.beginPath(); x.moveTo(0, h * .86); x.lineTo(0, h * .56); x.lineTo(w * .34, h * .58); x.lineTo(w * .34, h * .72); x.fill();
    /* flessen op een plank, met licht erdoorheen */ for (let i = 0; i < 9; i++) { x.fillStyle = ['#ffb45c', '#7fae6a', '#d2562e'][i % 3]; x.globalAlpha = .75; x.fillRect(4 + i * 6.6, h * (.47 + .012 * (i % 2)), 4, h * .07); } x.globalAlpha = 1; /* de mannen: alleen vormen, met een randje licht */ const man = (a, y, s, kl, hoed) => { x.fillStyle = kl; x.beginPath(); x.ellipse(a, y + 46 * s, 24 * s, 44 * s, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(a, y - 6 * s, 11 * s, 14 * s, 0, 0, 7); x.fill(); if (hoed) { x.fillRect(a - 18 * s, y - 15 * s, 36 * s, 4 * s); x.fillRect(a - 10 * s, y - 27 * s, 20 * s, 14 * s); } x.fillStyle = 'rgba(255,220,150,.9)'; x.fillRect(a - 6 * s, y - 8 * s, 3 * s, 2.4 * s); x.fillRect(a + 3 * s, y - 8 * s, 3 * s, 2.4 * s); }; man(w * .66, h * .50, .62, '#3a1a12', true); man(w * .43, h * .53, .50, '#4a2216'); man(w * .84, h * .56, 1.02, '#1f0d0a', true);
    /* lampen in een rij, en rook in lagen */ for (const [a, b, r] of [[.5, .16, 20], [.40, .27, 12], [.60, .29, 11]]) { const l = x.createRadialGradient(w * a, h * b, 1, w * a, h * b, r * 2.4); l.addColorStop(0, 'rgba(255,244,214,1)'); l.addColorStop(.25, 'rgba(255,206,130,.8)'); l.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h * .6); } for (let i = 0; i < 12; i++) { const a = (i * 71) % w, b = h * (.30 + ((i * 37) % 50) / 100), l = x.createRadialGradient(a, b, 2, a, b, 58); l.addColorStop(0, 'rgba(255,214,160,.17)'); l.addColorStop(1, 'rgba(255,214,160,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h); }
  }
  // l en r = hoe ver de bladen openstaan (0 tot 1). Dicht zie je er niets achter, en houden ze je tegen
  zetDeur(l, r) { this.blad[0].rotation.y = l * HOEK[0]; this.blad[1].rotation.y = -r * HOEK[1]; const o = Math.max(l, r); this.binnen.visible = this.gloed.visible = this.baan.visible = o > .001; this.gloed.material.opacity = .55 * o; this.baan.material.opacity = .55 * o; this.vast(o < .05); }
  vast(aan) { if (this.vast_ === aan) return; const L = this.stad.lijf?.userData.delen?.kroegdeur; if (!L) return; this.vast_ = aan; for (const c of L) c.setEnabled(aan); }
  get open() { const s = this.S.plekken?.s; return !!(s?.brug && s.lift && s.klus && s.spin && (s.cam || s.kroeg)) && (this.stad.moment === 'avond' || this.boven); } /* nooit eerder: eerst de lift, Cam Leon, de spin, en dan je geld halen bij Cam */
  // na de neushoorn: Don wacht boven. Dan gaat de deur ook overdag open. Binnen is alleen Vinnie, en die brengt je de trap op (kroegboven.js)
  get boven() { const s = this.S.plekken?.s; return !!s?.kooi && !s.plan; }
  // van = waar je vandaan komt. Kom je net uit de kroeg, dan ken je het plannetje en de grap over het bord al: die hoor je maar een keer. Uit de mijn ('luik'), en vanuit het menu, begint de avond opnieuw
  get rg() { return this.rg_ ??= new Regie(this.S, { punt: n => n === 'kling' ? this.S.kling.w.position : null }); }
  /* kom je bij Cam de winkel uit, dan begint staddeur.js ermee: "So. The mobsters.", en dan dit in een adem */ plannetje(voor = []) { this.gezegd = this.regie_ = true; this.S.praten.begin([...voor, ...PLAN].map(z => ({ ...z })), { over: false }); }
  begin(moment, van) { const al = moment === 'avond' && van !== 'luik'; this.t = this.ruk = 0; this.gezegd = al && (van === 'kroeg' || !!this.gezegd); this.gezien = al && (van === 'kroeg' || !!this.gezien); this.vertrek = false; this.film = null; this.laatKling(); this.vast_ = undefined; this.rook.leeg(); this.zetDeur(0, 0); }
  uit() { this.film = null; this.laatKling(); }
  // Kling schiet onder zijn cape voordat ze naar binnen gaan. Binnen blijft hij daar (schuil in kroegspel.js)
  duik(t) { const { S } = this, C = S.fig.L?.b?.Chest; if (!C || !this.k0) return; S.kling.verstop(); /* eerst krimpt hij met drie schokjes, dan schiet hij eronder */ const u = glad(.26, .84, t), y = S.held.front ? Math.atan2(S.held.front.x, S.held.front.z) : IN, p = schuilPlek(S.fig, this.kp ??= v3()), ver = .45 * Math.sin(Math.PI * Math.min(1, u)); p.set(p.x - Math.sin(y) * ver, p.y - .60 * Math.sin(Math.PI * u) /* van onderen, tussen zijn rug en de stof */, p.z - Math.cos(y) * ver).lerp(this.k0, (1 - u) ** 2); S.kling.baan = { p, tol: 0 }; if (u > .6) { const B = S.fig.bultF ??= { p: v3(), r: .02 }; B.p.copy(p); B.r = SCHUIL.bult * glad(.60, 1.0, t); } this.verstopt = true; }
  laatKling() { if (!this.verstopt) return; const { S } = this; this.verstopt = false; S.kling.baan = null; S.fig.bultF = null; }
  stap(dt, p) {
    if (this.regie_) { if (this.S.praten.bezig) this.rg.volg(dt); else { this.regie_ = false; this.rg.uit(); } }
    const { S } = this, l = Math.hypot(p.x - DEUR.x, p.z - DEUR.z); if (l < 40) { this.rook.stap(dt); lu(S, 'J18', .30, { pos: this.stad.wer((this.bordP ??= v3()).set(SX, Y + 4, SZ), this.bordW ??= v3()), ver: 9 }); } if (this.ruk > 0) { this.ruk = Math.max(0, this.ruk - dt); const k = .035 * Math.abs(Math.sin(this.ruk * 42)) * glad(0, .2, this.ruk); this.zetDeur(k / HOEK[0], k * .6 / HOEK[1]); }
    if (S.riool.film) return; if (l < 5 && Math.abs(p.y - Y) < 2.5) S.doen.bied({ id: 'kroeg', tekst: this.open ? 'Go in' : 'Knock', p: this.stad.wer(DEUR, this.w), r: 2.4, praat: true, doe: () => this.doe() });
    if (S.praten.bezig) return; this.t += dt; if (!this.open || S.plekken.s.kroeg || S.praat.nu || S.held.flauw) return;
    if (!this.gezegd && this.t > 5) { this.plannetje(); return; }
    if (this.gezegd && !this.gezien && this.ziet(p)) { this.gezien = true; S.praten.begin(BORD.map(z => ({ ...z })), { over: false }); }
  }
  // ziet hij het bord? Vanuit Nobody Lane of in Claw Street zelf, en alleen als het in beeld is
  ziet(p) { const x = SX - p.x, z = SZ - p.z, l = Math.hypot(x, z); if (l > 30 || l < 1 || !(p.x > 57.5 && p.x < 66 || p.z > 3 && p.z < 8.6 && p.x < 60 && p.x > 30)) return false; const y = this.S.cam.yaw + Math.PI; return (x * Math.sin(y) + z * Math.cos(y)) / l > .80; }
  doe() {
    const { S } = this, G = S.geluid; if (!this.open) { this.ruk = .55; kl(S, 'J17', .46, {}, () => { G.tok(.8); G.blik(.25); }); /* je werkt al voor Don: dan is hij gewoon op slot */ if (S.plekken?.s?.plan) return; if (!S.praten.bezig) S.praten.begin([{ wie: 'held', t: 'Nobody opens. The sign says they are not here.' }, { wie: 'kling', t: 'Good! Because we are not ready for that door. Not yet.', soort: 'ernst', wacht: .3 }], { over: false, klaar: () => this.stad.gids.reden(true) }); return; }
    if (this.film || this.vertrek) return; S.praten.stop(); S.praat.wis(); S.held.los?.(); this.toe = 0; this.ruk = 0; if (!S.klank?.kan('J16')) G.tok(.7); const naar = () => { if (this.vertrek) return; this.vertrek = true; S.plekken.naar('kroeg'); }, [ax, az] = bij(P.u, P.diep + 1.0), [bx, bz] = bij(P.u, .52); this.naar = naar;
    this.film = this.stad.film(this, 'kroegdeur', F.weg + 1.2 /* tot het echt zwart is */, { wat: () => { const p = this.stad.p, t = this.film?.t ?? 0, [x, z] = t < F.loop ? [ax, az] : [bx, bz], X = x - p.x, Z = z - p.z, l = Math.hypot(X, Z), k = l < .10 ? 0 : Math.min(t < F.loop ? .5 : .40, l * 1.2) / l; return { x: X * k, z: Z * k, wacht: true, blokY: IN }; }, klaar: () => { this.film = null; this.laatKling(); naar(); } }); this.k0 = S.kling.p.clone();
  }
  // de film loopt op echte tijd: de deuren klappen open, er komt licht en rook uit
  na() {
    const f = this.film; if (!f) return; const { S } = this, G = S.geluid, t = f.t, bij_ = q => this.toe < q && t >= q; if (bij_(F.open)) { kl(S, 'J16', .62, { wissel: 0 }, () => { G.kraak(.6); G.klap(.35); }); this.rook.pof(v3(0, .5, P.uit), { n: 7, maat: .5, groei: 3.2, v: 1.1, op: .35, T: 2.6, kleur: '#d99a62', sterk: .26, wijd: .5 }); } if (bij_(F.open + .22)) { if (!S.klank?.kan('J16')) G.blik(.5); S.film.schud = Math.max(S.film.schud || 0, .02); this.rook.pof(v3(0, 1.5, P.uit), { n: 7, maat: .5, groei: 3.4, v: .8, op: .9, T: 2.8, kleur: '#c98a5a', sterk: .28, wijd: .5 }); } this.duik(t); if (t >= F.weg) this.naar(); this.toe = t;
    /* ze veren een keer terug tegen de zijkant */ const veer = u => { if (u <= 0) return 0; const q = u / .24; return q < 1 ? q * q * (3 - 2 * q) : 1 - .16 * Math.exp(-(u - .24) * 7) * Math.abs(Math.sin((u - .24) * 11)); }; this.zetDeur(veer(t - F.open), veer(t - F.open - .07));
  }
  camera(t, C, L) { const u = glad(0, F.weg + .3, t), m = (a, b) => a + (b - a) * u, [cx, cz] = bij(P.u - m(1.95, .62), m(5.9, 4.3)), [lx, lz] = bij(P.u + m(.28, .05), m(.9, .5)); this.stad.wer({ x: cx, y: Y + m(1.05, 1.25), z: cz }, C); this.stad.wer({ x: lx, y: Y + m(2.55, 1.62), z: lz }, L); return m(57, 47); }
  // raad: het eerstvolgende punt van de weg, vanaf waar hij het dichtst bij is
  raad() {
    if (!this.open || this.S.plekken.s.kroeg && !this.boven) return false; const { S, stad } = this, h = S.held.pos(), p = stad.lok(h), wijs = (x, z, y) => S.kling.wijs(stad.wer({ x, y, z }, new T.Vector3()), 3, .9, 'plat'); if (this.boven && Math.hypot(p.x - DEUR.x, p.z - DEUR.z) >= 9) return false; /* verder weg wijst de gids */ if (Math.hypot(p.x - DEUR.x, p.z - DEUR.z) < 9) { stad.zeg(this.boven ? 'Don is upstairs. In we go. And I am not here!' : 'There it is. Just walk in like you own the place. And I am not here!', 'ernst', { voor: 3 }); wijs(DEUR.x - .7, DEUR.z, DEUR.y); return true; }
    let b = 1e9, W = WEG, n = 1; for (const L of [WEG, LUIKWEG]) for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], l = (bx - ax) ** 2 + (bz - az) ** 2, u = Math.max(0, Math.min(1, ((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / l)), d = Math.hypot(ax + (bx - ax) * u - p.x, az + (bz - az) * u - p.z) - i * .01; if (d < b) { b = d; W = L; n = u > .93 && i < L.length - 1 ? i + 1 : i; } }
    const [x, z] = W[n], l = Math.hypot(x - p.x, z - p.z), k = Math.min(1, 14 / l), q = { x: p.x + (x - p.x) * k, z: p.z + (z - p.z) * k }; stad.zeg(this.gezien ? 'It is the big round sign. The one that says they are not here.' : 'They have a bar, somewhere in Claw Street. This way!', 'gewoon', { voor: 3 }); wijs(q.x, q.z, stad.vloer({ x: q.x, y: p.y + 2, z: q.z }) + 1.2); return true;
  }
}
