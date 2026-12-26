// Proeven voor klein slingeren, de balk, loslaten, twee handen, zwaard, touw, haakschot en de muur (GW, KL, RB, LO, TW, ZW, TO, SC, MU).
const PLEK = [8, 0, -60], TAU = 2 * Math.PI, pak = sp => { const o = sp.ding; return { haak1: true, doel: { punt: { ...o.rb.translation() }, lijf: o.rb, half: o.half } }; }, KRATJE = { k: 'Kratje' }, KRAT = { k: 'Krat', min: 30, max: 40 }, GROOT = { k: 'Krat', min: 80, max: 100 }, VAT = { k: 'Vat' };
// pakken, rondjes met je duim (rond = hoeveel, rps = per seconde), en dan een tik op Haak
const sl = (q, { van, rond, rps = 1.7, na = .15, gooi = true, ver = 20.5, duur, kant = 1, los, stick, tik } = {}) => {
  const D = s => typeof q === 'function' ? q(s) : q, klein = s => !/^(Krat|Vat|Band|Stam|Bal|Zak)$/.test(D(s).k), V = s => van ?? (klein(s) ? 2 : 2.7), K = s => typeof kant === 'function' ? kant(s) : kant, R = s => typeof rps === 'function' ? rps(s) : rps, vanzelf = s => klein(s) ? 2.1 : D(s).min > 60 ? 8.2 : 6, N = s => rond ?? vanzelf(s), extra = rond === undefined ? Math.max(...(typeof q === 'function' ? [1, -1] : [1]).map(s => vanzelf(s) - 2.1)) / 1.7 : 0; /* hoe zwaarder, hoe langer hij moet draaien voor een volle balk */
  return { at: PLEK, duur: (duur ?? 7) + extra, ding: s => ({ ...D(s), p: [8, null, klein(s) ? -54.5 : -52.5] }), doe: (t, sp) => { const o = {}, v = V(sp.s), t1 = v + N(sp.s) / R(sp.s); if (sp.op('pak', t >= .3)) Object.assign(o, pak(sp)); if (t > v && t < t1) { const a = (t - v) * R(sp.s) * TAU; o.x = -K(sp.s) * Math.sin(a); o.z = Math.cos(a); } if (stick) Object.assign(o, stick(t - t1, sp) || {}); const T = tik ? tik + extra : t1 + na; if (gooi && sp.op('gooi', t >= T)) { sp.tik = T; o.haak1 = true; o.doel = { punt: { x: 8, y: 1, z: -60 + (typeof ver === 'function' ? ver(sp.s) : ver) }, vlak: true }; } if (los) Object.assign(o, los(t, sp, T) || {}); return o; } };
};
const rust = (q, duur = 3) => sl(q, { gooi: false, rond: 0, duur, van: 99 }), schot = (duur = 1.4) => ({ at: PLEK, duur, doe: (t, sp) => sp.op('a', t >= .4) ? { haak1: true, doel: { punt: { x: 7, y: 1.4, z: -34 }, vlak: true, n: { x: 0, y: 0, z: -1 }, mis: false } } : {} });
const muur = (inv = () => ({}), duur = 3.6) => ({ at: [50, 0, -7], yaw: 180, duur, doe: (t, sp) => ({ x: 0, z: t < 1.1 ? -1 : 0, ...inv(t, sp), ...(sp.op('s', t >= .2) ? { spring1: true } : {}), spring: t >= .2 && t < .5 }) });
const ring = duur => ({ at: [0, 0, -4], yaw: 180, duur, doe: (t, sp) => { const o = { x: 0, z: -1 }; if (sp.op('a', t >= .2)) { o.haak1 = true; o.doel = { punt: { x: 0, y: 10, z: -16 } }; } if (duur > 3 && sp.op('b', t >= 2.6)) o.haak1 = true; return o; } });
const P = (g, rij) => rij.map(([nr, naam, hoe, sc, meer]) => ({ nr, g, naam, hoe, stick: [], wacht: [], bron: 'own poses, rope and throw computed', cam: 60, ...sc, ...meer }));
export const GROEP6 = ['Size and weight', 'Slinging a small object', 'Rounds and bar', 'Letting go and throwing', 'Two hands on the rope', 'Sword with two hands', 'Rope', 'Firing the hook', 'Along a wall'];
export const NAAM6 = { opzwaai: 'swings up', 'vol:licht': 'bar full', 'vol:zwaar': 'bar full' };
export const PROEF6 = g => [
  ...P(g, [
    ['GW1', 'Size and weight match', 'Small is light and he slings it with one hand. Big he grabs with two hands.', sl(s => s > 0 ? KRATJE : KRAT, { duur: 5 }), { kanten: ['Small', 'Big'], wacht: ['houd', 'gooi'] }],
    ['GW2', 'Three classes', 'Small up to 20 kg, medium up to 110 kg. With anything heavier he gets pulled to it.', { ...rust(s => s > 0 ? VAT : { k: 'Steenblok' }, 2.6) }, { kanten: ['Medium', 'Heavy'], cam: 80, wacht: ['vast'] }],
    ['GW3', 'Six small objects', 'Wooden ball, rubber ball, small crate, sandbag, stone and small barrel.', { at: [-5.7, 0, 1.2], yaw: 180, duur: 2 }, { cam: 180, bord: true }],
    ['GW4', 'Big weighs more now', 'A one-meter crate 33 kg, a barrel 29 kg, a tire 44 kg.', { at: [9.6, 0, 1.6], duur: 2 }, { cam: 180, bord: true }],
    ['GW5', 'Close to the start', 'With two boards to aim at, at 16 and 31 meters.', { at: [-5, 0, 1.5], yaw: 180, duur: 2.4 }, { cam: 180, bord: true }],
    ['GW6', 'Heavier flies less far', 'With a full bar a 29 kg barrel gets past 30 meters. A 91 kg crate comes down at about 13.', sl(s => s > 0 ? VAT : GROOT, { ver: 32, duur: 8 }), { kanten: ['29 kg', '91 kg'], wacht: ['vol', 'gooi'] }],
    ['GW7', 'Label with weight', 'Only in the test world, from close by. Can be turned off in the settings.', { at: [-5.7, 0, .8], yaw: 180, duur: 2 }, { cam: 180, bord: true }]]),
  ...P(g + 1, [
    ['KL1', 'Wide stance', 'Feet 70 to 80 cm apart, knees slightly bent.', rust(KRATJE, 2.4), { cam: 20, wacht: ['vast', 'ruk'] }],
    ['KL2', 'Yank backward', 'From straight to elbow behind his ribs, in about 0.2 second.', rust(KRATJE, 1.5), { cam: 75, wacht: ['ruk'] }],
    ['KL3', 'Comes to hang beside him', 'On the left, on a short rope under his hand.', rust(KRATJE, 2.6), { cam: 45, wacht: ['houd'] }],
    ['KL4', 'Swings on', "Once or twice, then it hangs still. It doesn't touch his leg or the ground.", rust({ k: 'Tonnetje' }, 3.6), { cam: 80, wacht: ['houd'] }],
    ['KL5', 'Walking with it', 'It swings along with his steps.', { ...rust(KRATJE, 5), doe: (t, sp) => ({ ...(sp.op('pak', t >= .3) ? pak(sp) : {}), x: 0, z: t > 2 ? t < 3.4 ? -.5 : -1 : 0 }) }, { cam: 70, wacht: ['houd'] }],
    ['KL6', 'Swinging out', 'From his left side outward and up to chest height, and he starts turning along.', sl(KRATJE, { duur: 3.4, gooi: false }), { cam: 60, wacht: ['opzwaai'] }],
    ['KL7', 'Into the circle without a hitch', 'Within half a second it is at chest height.', sl({ k: 'Houten bal' }, { duur: 4, gooi: false }), { cam: 30, wacht: ['opzwaai'] }],
    ['KL8', 'Clockwise', 'Seen from above. If your thumb goes the other way, everything is mirrored.', sl(KRATJE, { kant: s => s, duur: 4.6, gooi: false }), { kanten: ['Clockwise', 'Counterclockwise'], cam: 0, wacht: ['opzwaai'] }],
    ['KL9', 'Around him at chest height', 'A slightly tilted circle, he is the axis himself.', sl(KRATJE, { duur: 5, gooi: false }), { cam: 90, wacht: ['vol'] }],
    ['KL10', 'One straight arm', 'His left arm points at the thing at shoulder height.', sl({ k: 'Zandzak' }, { duur: 5, gooi: false }), { cam: 25, wacht: ['vol'] }],
    ['KL11', 'He turns along', 'One foot is the pivot, the other takes one clear step per round. Knees bent.', sl(KRATJE, { duur: 5, gooi: false }), { cam: 0, wacht: ['vol'] }]]),
  ...P(g + 2, [
    ['RB1', 'One round or three', 'Small is full after one round. Medium has to come up to speed first: about three rounds.', sl(s => s > 0 ? KRATJE : KRAT, { duur: 6, gooi: false }), { kanten: ['Small', 'Medium'], wacht: ['vol'] }],
    ['RB2', 'Slow or fast', 'The bar counts rounds, not how fast you spin.', sl(KRATJE, { rps: s => s > 0 ? .6 : 1.9, duur: 6.4, gooi: false }), { kanten: ['Slow', 'Fast'], wacht: ['vol'] }],
    ['RB3', 'Sloppy circles are fine', 'The stick only needs to be half out.', { ...sl(KRATJE, { duur: 5, gooi: false }), doe: (t, sp) => { const a = (t - 2) * 1.5 * TAU + Math.sin(t * 9) * .35, m = .66 + .2 * Math.sin(t * 7); return { ...(sp.op('pak', t >= .3) ? pak(sp) : {}), ...(t > 2 && t < 3.6 ? { x: -Math.sin(a) * m, z: Math.cos(a) * m } : {}) }; } }, { wacht: ['vol'] }],
    ['RB4', 'You lose nothing', 'Letting go halfway: the bar stays for 3 seconds and then drains slowly.', sl(KRAT, { rond: 3.6, duur: 10.4, gooi: false }), { wacht: ['zwaait'] }],
    ['RB5', 'Full stays full', 'He keeps spinning until you throw.', sl(s => s > 0 ? KRATJE : KRAT, { duur: 10, tik: 8.6 }), { kanten: ['Small', 'Medium'], wacht: ['vol', 'gooi'] }],
    ['RB6', 'Briefly pushing one way is fine', 'Only after 0.8 second in the same direction he starts walking.', sl(KRATJE, { duur: 7, gooi: false, stick: t => t > .3 && t < .9 || t > 1.8 ? { x: 0, z: -1 } : null }), { cam: 75, wacht: ['vol'] }],
    ['RB7', 'Fuller is faster', 'At full, small spins about 2.2 and a 33 kg crate about 1.4 times per second.', sl(s => s > 0 ? KRATJE : KRAT, { duur: 6.5, gooi: false }), { kanten: ['Small', 'Medium'], wacht: ['vol'] }]]),
  ...P(g + 3, [
    ['LO1', 'Releasing in front of him', 'He whips it round until the thing is in front of him and heading for your aim dot.', sl(KRATJE, { duur: 4.6 }), { cam: 40, wacht: ['gooi'] }],
    ['LO2', 'Never behind him', 'Whenever you tap.', sl(KRATJE, { na: .42, kant: s => s, duur: 4.6 }), { kanten: ['Clockwise', 'Counterclockwise'], cam: 0, wacht: ['gooi'] }],
    ['LO3', 'Almost right away', 'Small 0.15 and medium 0.22 second after your tap.', sl(s => s > 0 ? KRATJE : KRAT, { na: .3, duur: 6 }), { kanten: ['Small', 'Medium'], wacht: ['gooi'] }],
    ['LO4', 'Chest and arm to the target', 'He steps in and swings his arm through.', sl({ k: 'Steen' }, { duur: 5 }), { cam: 75, wacht: ['gooi'] }],
    ['LO5', 'Full is always far', 'Small lands on your aim dot at 40 meters, a 91 kg crate at 12. If you aim at the floor, the bar decides how far.', sl(s => s > 0 ? { k: 'Steen' } : GROOT, { ver: s => s > 0 ? 39 : 12, duur: 8 }), { kanten: ['Small', 'Medium'], cam: 200, wacht: ['gooi'] }],
    ['LO6', 'Half bar, half distance', 'About 40 meters with a small object.', sl(KRATJE, { rond: .6, ver: 75, duur: 6 }), { cam: 200, wacht: ['gooi'] }],
    ['LO7', 'Putting it down', 'Hold Hook for half a second.', sl(KRATJE, { duur: 6, los: (t, sp, T) => ({ haak: t >= T && t < T + .9 }) }), { wacht: ['neer'] }]]),
  ...P(g + 4, [
    ['TW1', 'Two hands', 'Left in front, right just behind it, fingers around the rope.', sl(KRAT, { duur: 6, gooi: false }), { cam: 40, wacht: ['houd', 'zwaait'] }],
    ['TW2', 'Through both fists', 'Behind them it loops back to his left wrist.', rust(KRAT, 3), { cam: 70, wacht: ['houd'] }],
    ['TW3', 'Hand over hand', 'While reeling in, his hands take turns.', rust(KRAT, 2.2), { cam: 75, wacht: ['haal'] }],
    ['TW4', 'Hangs against it', 'Arms almost straight, knees bent.', sl(GROOT, { duur: 7, gooi: false }), { cam: 90, wacht: ['vol'] }],
    ['TW5', 'Letting go', 'Both hands open, arms swing on upward.', sl(KRAT, { duur: 6 }), { cam: 75, wacht: ['gooi:zwaar'] }]]),
  ...P(g + 5, [
    ['ZW1', 'Sword in the same fist', 'It no longer goes to his belt.', sl(KRAT, { duur: 6 }), { cam: 320, wacht: ['houd', 'gooi'] }],
    ['ZW2', 'Up and forward', 'Tilted 30 degrees when still, 50 at full speed.', sl(KRAT, { duur: 7, gooi: false }), { cam: 90, wacht: ['vol'] }],
    ['ZW3', 'Lags a little', 'The blade follows his hand as if it has weight.', sl(KRAT, { duur: 6, gooi: false }), { cam: 30, wacht: ['zwaait'] }],
    ['ZW4', 'Touches nothing', 'Not his face, hair, left arm or the rope.', sl(KRAT, { duur: 6.5, gooi: false }), { cam: 330, wacht: ['vol'] }],
    ['ZW5', 'With small objects low on the right', 'As it was.', sl(KRATJE, { duur: 5, gooi: false }), { cam: 320, wacht: ['vol'] }]]),
  ...P(g + 6, [
    ['TO1', 'From his wrist', 'Over the back of his hand, through his fist and then to the object.', rust(KRATJE, 2.6), { cam: 100, wacht: ['houd'] }],
    ['TO2', 'Clear of his fist', 'His hand turns along with the pull.', sl(KRATJE, { duur: 5, gooi: false }), { cam: 60, wacht: ['vol'] }],
    ['TO3', 'Never through his arm', 'Not through head, hair or body either.', sl(s => s > 0 ? KRATJE : KRAT, { duur: 6 }), { kanten: ['Small', 'Medium'], cam: 20, wacht: ['vol', 'gooi'] }],
    ['TO4', 'Real rope', 'Sags when slack, tight on a yank.', rust(KRAT, 3), { cam: 80, wacht: ['houd'] }],
    ['TO5', 'Loose spiral', 'While firing, narrower toward the hook.', schot(1.2), { cam: 75, wacht: ['haak'] }],
    ['TO6', 'Pulls tight', 'In about 0.3 second, with a small wave.', ring(2.4), { cam: 90, wacht: ['vast'] }],
    ['TO7', 'Rolls back', 'The end whips after and the rope rolls up to his wrist.', ring(3.6), { cam: 90, wacht: ['los'] }],
    ['TO8', 'Subtle', 'As you see it in the game.', ring(3), { spelcam: true, wacht: ['vast'] }]]),
  ...P(g + 7, [
    ['SC1', 'Small boost', 'A short blue flash at his wrist.', schot(), { cam: 70, wacht: ['haak'] }],
    ['SC2', 'Puff', 'Seven small puffs in a ring, gone after 0.4 second.', schot(), { cam: 40, wacht: ['haak'] }],
    ['SC3', 'Recoil', 'His arm kicks back 4 to 6 cm.', schot(), { cam: 90, wacht: ['haak'] }],
    ['SC4', 'Cape and hair', 'Get a light nudge.', schot(), { cam: 130, wacht: ['haak'] }],
    ['SC5', 'Aim dot stays clear', 'The puffs hang below left of the center.', schot(), { spelcam: true, wacht: ['haak'] }]]),
  ...P(g + 8, [
    ['MU1', "Lower leg doesn't tremble", 'Legs and hands stay calm against the wall.', muur(), { cam: 95, wacht: ['muur'] }],
    ['MU2', 'Knee stays bent', 'At least 25 degrees.', muur(), { cam: 120, wacht: ['muur'] }],
    ['MU3', 'At most a few millimeters', "That's how little his knee moves per frame.", muur(), { cam: 80, wacht: ['muur'] }],
    ['MU4', 'Dust shows the sliding', 'And his cape and hair blowing upward.', muur((t) => t > 1.3 ? { x: 0, z: 1 } : {}), { cam: 140, wacht: ['muur'] }],
    ['MU5', 'Calm while climbing too', 'The same mistake was in his legs there.', { at: [-4.35, 0, 7.8], duur: 5, stick: [[.1, 0, 1]] }, { cam: 215, wacht: ['greep'] }]])
];
