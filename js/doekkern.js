// Zijn cape, haar, sjaal en riem op een derde kern. Dit is de kant die rekent: dezelfde Cape en Slingers als altijd (cape.js, slinger.js), met botten die er alleen als getallen zijn. Wat er in komt en uit gaat staat in doeklijn.js.
// Per stap komt er een rij getallen binnen, en gaan er twee uit: de botten meteen naar de kern die tekent (die wacht erop, dus het beeld is precies hetzelfde als toen het spel het zelf deed), en zijn hele stand naar het spel. Zo kan het spel elk moment zelf verder rekenen.
import * as T from 'three';
import { Cape } from './cape.js';
import { Slingers } from './slinger.js';
const v3 = () => new T.Vector3(), _m = new T.Matrix4();
export class Doekwerk {
  // q.namen = zijn botten (eerst die van zijn lijf, dan de losse), q.los = de losse op volgorde, q.cape = de cape in rust
  constructor(q) {
    const b = this.b = {}, L = { b, inv: {}, rust: {}, lok0: {}, plek0: {} }; this.poorten = new Map(); this.bult = { p: v3() }; this.doos = new T.Matrix4();
    for (const z of q.botten) { const k = b[z.n] = new T.Bone(); k.name = z.n; if (z.los) { k.scale.fromArray(z.s); b[z.o].add(k); } else k.matrixAutoUpdate = k.matrixWorldAutoUpdate = false; L.inv[z.n] = new T.Quaternion().fromArray(z.inv); L.rust[z.n] = new T.Quaternion().fromArray(z.rust); L.plek0[z.n] = v3().fromArray(z.plek); L.lok0[z.n] = v3().fromArray(z.lok); }
    this.in_ = q.botten.filter(z => !z.los).map(z => b[z.n]); const top = {}; for (const z of q.botten) if (z.los) top[z.n] = z.top; const S = this.sling = new Slingers(L, top, q.g); S.l = q.los.map(n => S.l.find(s => s.n === n));
    b.Chest.matrixWorld.fromArray(q.cape.borst); q.cape.b.forEach((m, i) => { const k = b[q.cape.namen[i]] = new T.Bone(); k.matrixWorld.fromArray(m); }); const c = this.cape = new Cape(n => b[n], { g: q.g }); this.inv = q.cape.inv.map(m => new T.Matrix4().fromArray(m));
    this.caps = q.caps.map(k => ({ A: k.A, been: k.been, r: 0, a: v3(), b: v3() })); this.capsS = this.caps.slice(0, q.nS); this.rug = v3(); this.snel = v3(); this.windS = v3(); this.midden = v3();
    /* de vlakken (grond, muur) heeft het spel al afgetast: die komen met het bericht mee */ c.vlakken = () => { const d = this.d; let i = this.pi; for (let k = 7; k < 63; k++) { const p = c.pl[k]; p.aan = d[i++]; p.x = d[i++]; p.y = d[i++]; p.z = d[i++]; p.c = d[i++]; p.raakt = false; } };
  }
  stap(q) {
    const { cape: c, sling: s } = this, d = this.d = q.d; let i = 0; const lees3 = v => { v.set(d[i], d[i + 1], d[i + 2]); i += 3; return v; };
    if (q.stand) { const w = { a: q.stand, i: 0 }; s.herstel(w); c.herstel(w, this.caps); }
    const dt = d[i++], laag = d[i++], kop = d[i++], yaw = d[i++]; lees3(this.windS); c.vloer = d[i++]; c.water = d[i++] ? d[i] : null; i++; c.spreid = d[i++]; lees3(this.rug); const op = d[i++], vrij = d[i++] > 0; lees3(this.snel); lees3(c.wind);
    /* de bult op zijn rug (Kling onder zijn cape). Is het een andere dan net, dan weet hij niet meer waar de vorige was */ { const nr = d[i++]; if (!nr) { c.bult = null; i += 4; } else { const B = this.bult; if (nr !== this.bultNr && !q.stand) B.was = null; if (q.stand && c.bultWas) (B.was ??= v3()).copy(c.bultWas); else if (q.stand) B.was = null; lees3(B.p); B.r = d[i++]; c.bult = B; } this.bultNr = nr; }
    for (const k of this.in_) { const e = k.matrixWorld.elements; for (let j = 0; j < 16; j++) e[j] = d[i + j]; i += 16; } for (const k of this.caps) { lees3(k.a); lees3(k.b); k.r = d[i++]; } this.pi = i; i += 280;
    { const n = d[i++], V = []; for (let k = 0; k < n; k++, i += 8) V.push({ x: d[i], y: d[i + 1], z: d[i + 2], dx: d[i + 3], dy: d[i + 4], dz: d[i + 5], l: d[i + 6], k: d[i + 7] }); c.vlammen = V; } if (q.mis !== this.misT) { this.misT = q.mis; c.mis = q.mis ? new RegExp(q.mis) : null; }
    const R = q.trap; s.stap(dt, { caps: this.capsS, vloer: laag, kop, hoogte: R ? (x, z) => { const u = x * R.x + z * R.z; let k = 0; while (k < R.s.length && u >= R.s[k]) k++; return R.h[k]; } : null, wind: this.windS, yaw }); c.stap(dt, { rug: this.rug, caps: this.caps, op, vrij, snel: this.snel, midden: this.midden });
    const uit = new Float32Array((63 + s.l.length) * 16); c.b.forEach((k, j) => _m.multiplyMatrices(k.matrixWorld, this.inv[j]).toArray(uit, j * 16)); s.l.forEach((k, j) => k.bot.matrix.toArray(uit, (63 + j) * 16)); this.poorten.get(q.naar)?.postMessage({ nr: q.nr, b: uit }, [uit.buffer]);
    const w = { a: new Float64Array(q.groot), i: 0 }; s.bewaar(w); c.bewaar(w); postMessage({ s: 'doek', nr: q.nr, ronde: q.ronde, stand: w.a }, [w.a.buffer]);
  }
  bericht(q) { if (q.s === 'stap') this.stap(q); else if (q.s === 'poort') this.poorten.set(q.naar, q.poort); else if (q.s === 'poortweg') { this.poorten.get(q.naar)?.close(); this.poorten.delete(q.naar); } }
}
