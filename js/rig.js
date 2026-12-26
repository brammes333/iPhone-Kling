// Botten van een Blender-model sturen vanuit de code. Alles in de maten van het model: grond = 0, z = vooruit, x = zijn linkerkant.
// De rusthouding is hoe hij in Blender staat. D is steeds de hele draai van een bot ten opzichte van die rust.
import * as T from 'three';
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), _a = v3(), _b = v3(), _q = Q();
export class Rig {
  constructor(g) { this.b = {}; g.updateMatrixWorld(true); g.traverse(o => { if (o.isBone) this.b[o.name] = { naam: o.name, o, p0: o.getWorldPosition(v3()), q0: o.getWorldQuaternion(Q()), l0: o.position.clone(), D: Q(), p: v3(), ouder: null }; }); for (const n in this.b) { const b = this.b[n]; b.ouder = this.b[b.o.parent?.name] || null; b.p.copy(b.p0); } }
  lang(a, b) { return this.b[a].p0.distanceTo(this.b[b].p0); }
  // zet een bot op een hele draai D, en desnoods op een eigen plek
  zet(n, D, plek = null) { const b = this.b[n], O = b.ouder; if (O) _q.copy(O.D).multiply(O.q0); else _q.identity(); b.D.copy(D); b.o.quaternion.copy(_q).invert().multiply(D).multiply(b.q0); if (plek) { b.p.copy(plek); b.o.position.copy(plek); if (O) b.o.position.sub(O.p); b.o.position.applyQuaternion(_q.invert()); } else { b.o.position.copy(b.l0); b.p.copy(b.l0).applyQuaternion(_q); if (O) b.p.add(O.p); } return b; }
  // draai een bot E mee bovenop zijn ouder. schuif = een stukje van zijn plek, in de richtingen van zijn ouder
  mee(n, E, schuif = null) { const b = this.b[n], O = b.ouder, D = (O ? O.D.clone() : Q()).multiply(E); if (!schuif) return this.zet(n, D); const p = b.p0.clone(); if (O) p.sub(O.p0); p.add(schuif); if (O) p.applyQuaternion(O.D).add(O.p); return this.zet(n, D, p); }
  // draai een bot zo dat het bot eronder naar een punt wijst, zonder om zijn as te rollen
  mik(n, kind, doel) { const b = this.b[n], O = b.ouder, D0 = O ? O.D : _q.identity(); this.zet(n, D0.clone()); _a.copy(this.b[kind].p0).sub(b.p0).normalize().applyQuaternion(D0); _b.copy(doel).sub(b.p).normalize(); return this.zet(n, Q().setFromUnitVectors(_a, _b).multiply(D0)); }
  // een punt dat aan een bot vastzit
  punt(n, p, uit = v3()) { const b = this.b[n]; return uit.copy(p).sub(b.p0).applyQuaternion(b.D).add(b.p); }
}
