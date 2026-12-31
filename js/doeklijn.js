// De kant van het spel van de derde kern (doekkern.js): zijn cape, haar, sjaal en riem. Samen was dat een zevende van al het rekenwerk.
// Per stap gaat er een rij getallen heen: waar zijn lijf is, de kapsels waar het doek tegenaan ligt, de wind, en wat de natuurkunde zei over grond en muren (dat blijft hier, die is maar op een plek). De botten gaan van daar meteen naar de kern die tekent: die plakt ze op zijn lijf (doekErin in tekenaar.js) en wacht er zo nodig op. Het beeld is dus precies hetzelfde, niet een beeld later.
// Hier komt alleen zijn stand terug. Daarmee kan het spel elk moment zelf verder: in het menu, bij een sprong naar een andere plek, zonder tweede kern, of als de derde te laat is.
import * as T from 'three';
const NIETS = [0, 0, 0], DICHT = 3;
export class Doeklijn {
  static kan() { return (navigator.hardwareConcurrency || 2) >= 4; }
  constructor(S, werker) {
    this.S = S; this.fig = S.fig; this.klaar = false; this.stuk = false; /* rekent de derde kern nu? */ this.los = false; this.open = 0; this.ronde = this.nr = 0; this.tel = { heen: 0, zelf: 0 };
    werker().then(w => { if (this.stuk) { w.terminate(); return; } this.w = w; w.onerror = e => this.mis(e.message || 'the third core did not start'); w.onmessage = ({ data: q }) => this.hoor(q); this.begin(); }).catch(e => this.mis(e.message || String(e)));
  }
  mis(t) { if (this.stuk) return; this.hier(); this.stuk = true; this.klaar = false; this.fout = String(t); console.warn('doeklijn', t); this.w?.terminate(); this.w = null; this.kern = null; }
  // wat er maar een keer heen hoeft: zijn botten in rust, welke los zijn, en de cape
  begin() {
    const F = this.fig, { L, cape: c, sling: s } = F, los = s.l.map(k => k.n), eigen = new Set(los), vast = new Set(['Head', 'Neck', 'Chest', 'LeftHand', 'RightHand', 'LeftLowerArm', 'RightLowerArm', 'LeftUpperArm', 'RightUpperArm']); for (const k of s.l) if (!eigen.has(k.o)) vast.add(k.o);
    F.wortel.traverse(o => { if (o.isSkinnedMesh) this.skelet ??= o.skeleton; }); const B = this.skelet.bones, nr = n => B.indexOf(L.b[n]), inv = i => this.skelet.boneInverses[i].toArray(); this.in_ = [...vast].map(n => L.b[n]); this.ouders = [...new Set(s.l.filter(k => !eigen.has(k.o)).map(k => k.o))].map(n => L.b[n]);
    const bot = n => { const b = L.b[n], k = eigen.has(n); return { n, los: k, o: b.parent.name, s: b.scale.toArray(), inv: L.inv[n].toArray(), rust: L.rust[n].toArray(), plek: L.plek0[n].toArray(), lok: L.lok0[n].toArray(), top: k ? s.top[n] : null }; };
    /* voor de kern die tekent: op welke plek in het skelet elk bot hoort, en aan wie een los bot vastzit (onder nul = aan een bot van zijn lijf) */ this.kaart = { cape: c.b.map(b => B.indexOf(b)), los: s.l.map(k => ({ i: nr(k.n), o: eigen.has(k.o) ? los.indexOf(k.o) : -1 - this.ouders.indexOf(L.b[k.o]), inv: inv(nr(k.n)) })) };
    this.nC = F.kapLijst.length; this.nS = F.vrij.c.length; this.groot = s.groot() + c.groot(this.nC); this.vol = 27 + this.in_.length * 16 + this.nC * 7 + 280 + 1;
    this.w.postMessage({ s: 'doek', begin: { g: s.g, botten: [...vast, ...los].map(bot), los, nS: this.nS, caps: F.kapLijst.map(k => ({ A: k.A, been: !!k.been })), cape: { borst: c.rust0.borst, b: c.rust0.b, namen: c.b.map(b => b.name), inv: c.b.map(b => inv(B.indexOf(b))) } } }); this.klaar = true;
  }
  // een eigen lijntje van de derde kern naar de kern die tekent
  poort(k) { if (this.kern === k) return; if (this.kern) this.w.postMessage({ s: 'doek', q: { s: 'poortweg', naar: this.naar } }); this.kern = k; this.naar = (this.naar || 0) + 1; const M = new MessageChannel(); this.w.postMessage({ s: 'doek', q: { s: 'poort', naar: this.naar, poort: M.port1 } }, [M.port1]); k.w.postMessage({ s: 'doek', poort: M.port2, kaart: this.kaart, sk: k.nrVan(this.skelet) }, [M.port2]); }
  // mag deze stap erheen? Alleen als de tweede kern het beeld laat zien, en niet in de stap waarin hij ergens anders neergezet wordt
  mag() {
    const { S, fig: F } = this, K = S.kernen, k = K.k; if (!this.klaar || !k?.toont || k.weg || k.stand !== 'aan' || F.capeWis > 0 || !F.cape.start || S.les.aan || K.waar() !== k.plek || F.vrij.c.length !== this.nS) return false;
    /* komt er te lang niets terug (een film die in een keer doorgespoeld wordt, een telefoon die even iets anders doet), dan rekent het spel zelf tot alles er weer is */ if (this.open >= DICHT) this.vol_ = true; if (this.vol_ && this.open) return false; this.vol_ = false; return true;
  }
  stuur(dt, sl, ca, trap) {
    const { fig: F } = this, c = F.cape, vl = c.vlammen, d = new Float64Array(this.vol + vl.length * 8); let i = 0; const zet = v => { d[i++] = v.x; d[i++] = v.y; d[i++] = v.z; }; if (this.kern !== this.S.kernen.k) this.poort(this.S.kernen.k);
    d[i++] = dt; d[i++] = sl.vloer; d[i++] = sl.kop; d[i++] = sl.yaw; zet(sl.wind); d[i++] = c.vloer; d[i++] = c.water === null ? 0 : 1; d[i++] = c.water ?? 0; d[i++] = c.spreid; zet(ca.rug); d[i++] = ca.op; d[i++] = ca.vrij ? 1 : 0; zet(ca.snel); zet(c.wind);
    { const B = c.bult; if (B) { B.nr_ ??= this.bn = (this.bn || 0) + 1; d[i++] = this.bultS = B.nr_; zet(B.p); d[i++] = B.r; } else i += 5; } for (const b of this.in_) { const e = b.matrixWorld.elements; for (let j = 0; j < 16; j++) d[i + j] = e[j]; i += 16; } for (const k of ca.caps) { zet(k.a); zet(k.b); d[i++] = k.r; }
    /* zijn stand van net, als het spel zelf rekende */ let stand = null; const over = []; if (!this.los) { this.ronde++; const w = { a: new Float64Array(this.groot), i: 0 }; F.sling.bewaar(w); c.bewaar(w); stand = w.a; over.push(stand.buffer); }
    c.vlakken(ca.midden, dt); for (let k = 7; k < 63; k++) { const p = c.pl[k]; d[i++] = p.aan; d[i++] = p.x; d[i++] = p.y; d[i++] = p.z; d[i++] = p.c; } d[i++] = vl.length; for (const q of vl) { d[i++] = q.x; d[i++] = q.y; d[i++] = q.z; d[i++] = q.dx; d[i++] = q.dy; d[i++] = q.dz; d[i++] = q.l; d[i++] = q.k; }
    over.push(d.buffer); this.los = true; this.open++; this.tel.heen++; this.w.postMessage({ s: 'doek', q: { s: 'stap', nr: ++this.nr, ronde: this.ronde, naar: this.naar, groot: this.groot, d, stand, mis: c.mis?.source || null, trap: trap && { x: trap.d.x, z: trap.d.z, s: trap.r.map(r => r.s), h: [trap.y0, ...trap.r.map(r => r.y)] } } }, over);
  }
  hoor(q) { if (q.s === 'fout') { this.mis(q.t); return; } if (q.s !== 'doek') return; this.open--; if (!this.los || q.ronde !== this.ronde) return; const w = { a: q.stand, i: 0 }; this.fig.sling.herstel(w); this.fig.cape.herstel(w, this.fig.kapLijst); }
  // het spel tekent dit beeld zelf, of gaat zelf verder rekenen: de botten staan er dan weer zoals de laatste stand ze heeft
  hier(botten = true) { if (!this.los) return; this.los = false; this.ronde++; const { sling: s, cape: c } = this.fig; if (c.bult && c.bult.nr_ === this.bultS) c.bult.was = c.bultWas ? new T.Vector3().copy(c.bultWas) : null; if (botten) { s.botten(); c.botten(0); } s.vast(); }
  /* wat er met zijn botten mee moet naar de kern die tekent: welke stap, en waar de botten zijn waar de losse aan vastzitten */ mee() { const o = new Float64Array(this.ouders.length * 16); this.ouders.forEach((b, i) => o.set(b.matrixWorld.elements, i * 16)); return { doek: this.nr, o }; }
}
