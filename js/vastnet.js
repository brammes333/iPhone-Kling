// Nooit vastzitten in deel twee, ook niet als je ergens op klimt waar je niet hoort (het riool heeft zijn eigen vangnet: vast.js). Alleen regels, dus zonder three.js.
// Twee gevallen. Hij hangt stil zonder grond onder zijn voeten (tussen een pilaar en een steen). Of je probeert van alles, allerlei kanten op, en hij komt niet van zijn plek. Dan staat hij weer op de laatste goede plek die een stukje verderop ligt.
// Tegen een muur lopen telt niet: dan duw je steeds dezelfde kant op.
export const NET = { hang: .9 /* zoveel tellen stil hangen */, wrik: 1.7 /* zoveel tellen proberen */, stil: .15, weg: .45 /* zoveel meter telt als van je plek komen */, rond: 2.2 /* zover uit elkaar liggen de kanten die je probeerde, in rad */, ver: 2.5 /* zo ver ligt de plek waar hij terugkomt, op zijn minst */ };
const BEZIG = ['klim', 'mantel', 'haak', 'aanval', 'klap', 'steek', 'prik', 'kwak', 'vlucht', 'sleur', 'flauw', 'gepakt', 'smak', 'zwem', 'zit', 'plak', 'rand', 'balk', 'vastP', 'leunt'];
export class Vastnet {
  constructor() { this.L = []; this.wis(); }
  wis(p) { this.h = 0; this.w = 0; this.a = p ? { ...p } : null; this.k = []; }
  leeg() { this.L.length = 0; this.wis(); }
  // p = waar zijn voeten zijn (maten van de plek), x en y = de stick, mag = hij kan nu gewoon lopen. Geeft de plek waar hij heen moet, of null
  stap(dt, held, p, x, y, mag) {
    const h = held, g = h.grond, v = h.snel(); if (!mag || BEZIG.some(n => h[n]) || h.omverT > 0 || h.verdoofT > 0 || h.mee) { this.wis(); return null; }
    const vlak = h.opGrond && g && g.n.y > .92; if (vlak && !g.lijf && Math.hypot(v.x, v.z) < 8) { const l = this.L.at(-1); if (!l || Math.hypot(p.x - l.x, p.z - l.z) > 1.6) { this.L.push({ x: p.x, y: p.y, z: p.z, yaw: Math.atan2(h.kijk.x, h.kijk.z) }); if (this.L.length > 14) this.L.shift(); } }
    const a = this.a; if (!a || Math.hypot(p.x - a.x, p.z - a.z) > NET.weg) { this.wis({ x: p.x, y: p.y, z: p.z }); this.b = null; return null; }
    /* hangt hij stil in de lucht? */ const b = this.b; if (h.opGrond || !b || Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) > NET.stil) { this.h = 0; this.b = { x: p.x, y: p.y, z: p.z }; } else this.h += dt;
    /* welke kanten je al probeerde, vanaf de camera: genoeg om te zien dat je niet alleen tegen een muur duwt */ if (Math.hypot(x, y) > .5) { this.w += dt; const r = Math.atan2(x, y); if (!this.k.some(q => Math.abs(Math.atan2(Math.sin(r - q), Math.cos(r - q))) < .3)) this.k.push(r); }
    const rond = this.k.some(r => this.k.some(q => Math.abs(Math.atan2(Math.sin(r - q), Math.cos(r - q))) > NET.rond)); if (this.h < NET.hang && !(this.w > NET.wrik && rond)) return null;
    while (this.L.length && Math.hypot(this.L.at(-1).x - p.x, this.L.at(-1).z - p.z) < NET.ver) this.L.pop(); const q = this.L.pop() || 'begin'; this.wis(); return q;
  }
}
