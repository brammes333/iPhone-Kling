// Het zitten in het testscherm: gaan zitten na 1 seconde, wegrennen vanuit zitten en opspringen met een knop (ZI). De metingen zijn dezelfde als in de test zonder scherm.
import * as T from 'three';
const v3 = () => new T.Vector3(), Gr = 180 / Math.PI, PLEK = [20, 0, -60], n1 = x => (Math.abs(x) < .05 ? 0 : x).toFixed(1);
const zit = (duur, inv = () => ({})) => ({ at: PLEK, duur, doe: (t, sp) => { if (sp.op('wapen', true) && sp.s < 0) sp.h.wapen = 'vuisten'; return { ...(sp.op('zit', t >= 1) ? { zit1: true } : {}), ...inv(t, sp) }; } });
const P = (g, rij) => rij.map(([nr, naam, hoe, sc, meer]) => ({ nr, g, naam, hoe, stick: [], wacht: ['zit'], bron: 'own poses', cam: 60, kanten: ['Sword', 'Fists'], ...sc, ...meer }));
export const GROEP7 = ['Sitting down'];
export const PROEF7 = g => P(g, [
  ['ZI1', 'Sits down when nothing happens', 'In the game after a minute, here after one second. He leans back on both hands.', zit(12), { cam: 75 }],
  ['ZI2', 'Gets up and walks away', 'Push the stick: he pushes off with his hands and runs in the same movement.', zit(6.2, t => t > 4 ? { x: 0, z: 1 } : {}), { cam: 90, wacht: ['zit', 'start'] }],
  ['ZI3', 'Jumps up right away', 'Any button works while he sits: he springs up and does it at once.', zit(5.6, (t, sp) => sp.op('spring', t >= 4) ? { spring1: true } : {}), { cam: 60, wacht: ['zit', 'sprong'] }]
]);
const meet7 = (M, c) => {
  const L = c.fig.L, h = c.held, vloer = h.pos().y - .975; for (const e of c.ev) (M.E ??= []).push({ ...e, T: c.t }); const pl = b => L.plek(b, v3());
  if (h.zit && !h.zit.op && h.zit.u >= 1 && c.t > 3.4) { const k = { kont: pl('Hips'), links: pl('LeftPalm'), rechts: pl('RightPalm') }; for (const n in k) { const o = (M.van ??= {})[n] ??= k[n].clone(); (M.weg ??= {})[n] = Math.max(M.weg?.[n] || 0, o.distanceTo(k[n])); } M.heup = 100 * (k.kont.y - vloer); M.hand = 100 * (k.links.y - vloer); for (const s of ['Left', 'Right']) c.fig.vrij.zool(s, q => { M.voet = Math.min(M.voet ?? 9, 100 * (q.y - vloer)); }); }
  for (const b of ['Hips', 'Chest', 'Head']) { const q = L.b[b].getWorldQuaternion(new T.Quaternion()), o = (M.o ??= {})[b]; if (o && c.t > .9 && c.t < 4) M.draai = Math.max(M.draai || 0, o.angleTo(q) * Gr); M.o[b] = q; } M.v = Math.hypot(h.snel().x, h.snel().z); M.zitNog = !!h.zit;
}, van = (M, t, deel) => M.E?.find(e => e.t === t && (!deel || e.deel === deel));
const rust = M => [[M.heup > 9 && M.heup < 13, `hips ${n1(M.heup)} cm up`], [M.voet > -1 && M.hand < 5, `hands and feet on the ground`], [M.draai < 16, `at most ${n1(M.draai)} degrees per frame`]], weg = M => 100 * Math.max(...Object.values(M.weg || { x: 9 }));
export const KEUR7 = {
  ZI1: { meet: meet7, goed: M => [...rust(M), [weg(M) < 1.2, `hands and hips stay within ${n1(weg(M))} cm`], [M.zitNog, 'stays down']] },
  ZI2: { meet: meet7, goed: M => { const e = M.E?.filter(e => e.t === 'zit' && e.deel === 'op').at(-1); return [...rust(M), [e && e.T - 4 < .75, `on his feet in ${n1((e?.T ?? 9) - 4)} seconds`], [M.v > 6.5, `runs ${n1(M.v)} m/s`]]; } },
  ZI3: { meet: meet7, goed: M => { const e = van(M, 'sprong'); return [...rust(M), [e && e.T - 4 < .34, `jumps after ${((e?.T ?? 9) - 4).toFixed(2)} seconds`]]; } }
};
