// De regie van een gesprek of een film: op een woord, of in de stilte na een zin, gebeurt er iets. Een beeld, een gebaar, een blik, het lijf van de held. Gemaakt voor het gesprek met Don (kroegspel.js), nu voor elke plek.
// Bij een zin staat: regie: [[wanneer, wat], ...]
//   wanneer = een woord uit de zin, ['woord', -.3] = zoveel tellen voor (of na) dat woord, of een getal = zoveel tellen in de stilte na de zin (te tellen vanaf het laatste dat je hoort)
//   wat = { shot: beeld van die plek,
//           don / pinch / vinnie / sledge / gier / ...: wat die doet (doe van dat personage; ook als een ander praat),
//           held: waar de held naar kijkt: een naam die de plek kent, een punt [x, y, z], of null = weer gewoon,
//           lijf: hoe het lijf van de held meedoet (heldlijf.js): 'trots', { stand, L, R, beweeg, ... } of null,
//           gezicht: een nieuw gezicht van de held ('teder', of { naam, w: hoe sterk }) of null; schrijf het als nog('held', 'teder', null) zolang de eigenaar het niet goedgekeurd heeft (gezichtja.js),
//           staar: true = de held knippert niet, kling: { voel: ['bang', 2], kijkt: een naam of null }, klank: [hoe hard de plek klinkt (0 tot 1), hoe snel], doe: functie }
// De plek zegt hoe dat bij haar gaat:  this.rg = new Regie(S, { shot: n => .., doe: (wie, wat) => .., punt: naam => plek in de wereld of null, klank: v => .. })
//   gesprek met S.praten:  elk beeld  this.rg.volg(dt)   (de regel in de rij heeft zelf regie, of z.m.regie)
//   film met eigen rij:    bij een nieuwe zin  this.rg.begin(tekst, regie, q)  en elk beeld  this.rg.stap(dt)
//   klaar of overgeslagen: this.rg.uit()   (altijd, ook bij overslaan: anders blijft er iets hangen)
import * as T from 'three';
export class Regie {
  constructor(S, haken = {}) { this.S = S; this.h = haken; this.r = null; this.pq = null; }
  // t = de zin, L = de rij van hierboven, q = wat praat.zeg teruggaf. Met een opname telt het echte moment van het woord, zonder opname de letters op het scherm
  begin(t, L, q) { const W = q?.stem?.w; this.r = L && q ? { q, t, praten: this.S.praten.q === q, na: 0, L: L.map(([w, d]) => { if (typeof w === 'number') return { stil: w, d }; const [woord, er] = Array.isArray(w) ? w : [w, 0], n = Math.max(0, t.indexOf(woord)), p = W?.[t.slice(0, n).split(' ').length - 1]; return p ? { op: Math.max(.01, p[0] + er), d } : { n, d }; }) } : null; }
  // voor een gesprek met S.praten: begint de regie van elke zin vanzelf
  volg(dt = 1 / 60) { const { praten } = this.S, q = praten.q; if (q && q !== this.pq) { this.pq = q; const z = praten.zin; this.begin(z.t, z.regie || z.m?.regie, q); } this.stap(dt); }
  stil(r, dt) { const { S } = this, { q } = r; if (!q.stem) return q.n >= r.t.length ? 9 : -1; if (q.t <= .3) return -1; if (r.praten) return S.praten.stil_; return r.na = S.praat.heeft(q) ? S.stem.stilNa(q) : Math.max(0, r.na) + dt; }
  stap(dt = 1 / 60) { const { S } = this, r = this.r; if (!r) return; if (r.praten && S.praten.q !== r.q) { this.r = null; return; } const { q } = r, stil = this.stil(r, dt); for (const e of r.L) if (!e.af && (e.stil !== undefined ? stil >= e.stil : e.op !== undefined ? q.t >= e.op : q.n >= e.n)) { e.af = true; this.doe(e.d); } }
  doe(d) {
    const { S, h } = this, { fig } = S; for (const k in d) { const w = d[k]; if (k === 'shot') h.shot?.(w); else if (k === 'klank') h.klank?.(w); else if (k === 'staar') { if (fig?.gelaat) fig.gelaat.staar = w; } else if (k === 'held') { if (fig) fig.filmKijk = this.plek(w); this.kijkt = !!w; } else if (k === 'lijf') fig?.toneel?.zet(w); else if (k === 'gezicht') { const G = fig?.gelaat; if (G) { if (w) G.eigen = typeof w === 'string' ? { naam: w } : { ...w }; else if (G.eigen) G.eigen.weg = true; } } else if (k === 'kling') { if (w.voel) S.kling.voel(...w.voel); if (w.kijkt !== undefined) S.kling.kijkt = this.plek(w.kijkt); } else if (k === 'doe') w(); else h.doe?.(k, w); }
  }
  plek(w) { if (!w) return null; const p = this.h.punt?.(w); return p || (Array.isArray(w) ? new T.Vector3(...w) : null); }
  // alles weer gewoon
  uit() { this.r = null; this.pq = null; this.kijkt = false; this.h.klank?.(null); const { fig } = this.S; if (!fig) return; fig.filmKijk = null; if (fig.gelaat) fig.gelaat.staar = false; if (fig.gelaat?.eigen) fig.gelaat.eigen.weg = true; fig.toneel?.zet(null); }
}
