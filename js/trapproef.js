// Proeven TR1 tot en met TR39: trappen op en af, treden overslaan en steensprong.
// Elke trap: [x, z onderaan, z bovenaan, hoogte]. dir -1 is omlaag, 1 is omhoog.
export const TRAP5 = { gewoon: [-45, 0, 3.48, 2.04], lang: [-62, 0, 13.6, 8], begin: [12, 13.79, 18.83, 3], steil: [-52, 0, 3, 3], diep: [-70, 0, 8.1, 1.8], heel: [-77, 0, 10.5, 1.75], wissel: [-77, -26, -18.16, 2.2] };
const G = Math.PI / 180, voor = (k, dir, l) => { const [x, a, b, h] = TRAP5[k]; return dir < 0 ? [x, h, b + l] : [x, 0, a - l]; };
// recht de trap af of op. m = hoe ver de stick uit staat, of een lijst [tijd, stand]
const recht = (k, m, duur, { l = 2.6, dir, extra } = {}) => ({ at: s => voor(k, dir ?? -s, l), duur, stick: s => { const d = dir ?? -s; return (Array.isArray(m) ? m : [[.1, m]]).map(([t, q]) => [t, 0, d * q]); }, ...(extra ? { doe: extra } : {}) });
const half = (k, u = .7) => { const [x, a, b, h] = TRAP5[k], n = { gewoon: 12, lang: 40, begin: 12, steil: 12 }[k], i = Math.floor(n * u), t = (b - a) / n; return [x, (i + 1) * h / n, a + (i + .5) * t]; };
const knop = (k, dir, naam, S) => (t, sp) => { const [, a, b] = TRAP5[k], z = sp.h.pos().z, q = dir < 0 ? b - z : z - a, o = {}; if (sp.op(naam, q > S)) { o[naam] = true; sp.kt = t; } if (naam === 'spring1' && sp.kt !== undefined && t < sp.kt + .3) o.spring = true; return o; };
const P = (g, rij) => rij.map(([nr, naam, hoe, sc, meer]) => ({ nr, g, naam, hoe, stick: [], wacht: [], bron: 'own poses, feet computed per step', cam: 90, ...sc, ...meer }));
const AFOP = { kanten: ['Down', 'Up'] };
export const GROEP5 = ['Stairs: choosing steps', 'Stairs: speed', 'Stairs: stone leap', 'Stairs: posture', 'Stairs: feet', 'Stairs: dash, Jump and camera'];
export const PROEF5 = g => [
  ...P(g, [
    ['TR1', 'Chooses again every stride', 'First walking, then medium, then running: more and more steps per stride.', recht('lang', [[.1, .25], [4.4, .5], [6.6, 1]], 9, { l: 1.4 }), AFOP],
    ['TR2', 'Walking 1, medium 2, running 3', 'Never more than that.', recht('gewoon', 1, 2.2), AFOP],
    ['TR3', 'Never further than his legs', 'Walking 70 cm, medium 1.1 meters, running 1.9 meters.', recht('begin', 1, 2.6), AFOP],
    ['TR4', 'Not too high per stride', 'Down at most 60 cm, up 50 cm.', recht('steil', 1, 2.4), { ...AFOP, klein: 'on the long stairs he takes 3 steps when running up, which is 60 cm instead of 50' }],
    ['TR5', 'Chooses before takeoff', 'His spot no longer changes in the air.', recht('wissel', 1, 2.4), AFOP],
    ['TR6', 'Run-up adapts', 'His last strides before the stairs get shorter or longer, without shuffling.', recht('gewoon', 1, 1.7, { l: 4.4 }), AFOP],
    ['TR7', 'Last steps', "At the bottom and top he takes what's left and keeps walking.", recht('gewoon', 1, 2.4), AFOP],
    ['TR8', 'Smoothly from 1 to 3', 'And no flipping back and forth.', recht('lang', [[.1, .25], [2.6, .4], [3.6, .6], [4.6, .8], [5.6, 1]], 7.6, { l: 1.4 }), AFOP]]),
  ...P(g + 1, [
    ['TR9', 'Rhythm', 'Walking about 2.5 strides per second, running 4 to 5.', recht('lang', [[.1, .25], [4.4, 1]], 6.8, { l: 1.4 }), AFOP],
    ['TR10', 'Speed follows from the stride', 'Running down the ordinary stairs 4.4 and on the long ones 5 meters per second.', { ...recht('gewoon', 1, 2.4, { dir: -1 }), at: s => voor(s > 0 ? 'gewoon' : 'lang', -1, 2.6), kanten: ['Normal', 'Long'] }],
    ['TR11', 'Down just as briskly', 'Not much slower than up.', recht('begin', 1, 2.6), AFOP],
    ['TR12', 'Braking and off again', 'At the top he slows over a few strides, at the bottom he flows back to full speed.', recht('gewoon', 1, 2.7, { l: 5, dir: -1 })],
    ['TR13', 'Diagonally over the stairs', "The speed doesn't jump.", { at: s => { const a = voor('lang', -1, -2); return [a[0] + s * 2.4, 7, a[2]]; }, duur: 2.4, stick: s => [[.1, -s * Math.sin(50 * G), -Math.cos(50 * G)]] }, { kant: true, cam: 60 }]]),
  ...P(g + 2, [
    ['TR14', 'From step to step', 'If a normal stride is too short, he leaps.', recht('diep', 1, 2), AFOP],
    ['TR15', 'One foot per step', 'Left and right alternating, no skipping.', recht('heel', 1, 2.6), AFOP],
    ['TR16', 'Push-off', 'Back leg straightens, front knee up, arms opposite.', recht('diep', 1, 2), { ...AFOP, cam: 70 }],
    ['TR17', 'Real arc', 'In the air he falls with the same gravity as everywhere.', recht('heel', 1, 2.6), AFOP],
    ['TR18', 'Landing is the next takeoff', 'On his forefoot, his knee gives and pushes off again right away.', recht('diep', 1, 2, { dir: -1 }), { cam: 75 }],
    ['TR19', 'More powerful going up', 'Going up his knee comes higher, going down he sinks deeper.', recht('heel', 1, 2.6), { ...AFOP, cam: 75 }],
    ['TR20', 'Very wide steps', 'Then he just runs on and steps or leaps at the edge.', recht('heel', 1, 2.6), { ...AFOP, klein: 'steps deeper than 2.2 meters count as ordinary floor. No stairs in the test world are that deep yet' }],
    ['TR21', 'Calm on deep steps', 'Normal strides, with one foot near the edge.', recht('heel', .25, 6.4, { l: 1.4 }), AFOP],
    ['TR22', 'Varying steps', "Every leap fits the step that's coming.", recht('wissel', 1, 2.4), AFOP]]),
  ...P(g + 3, [
    ['TR23', 'Never leaning back', 'His hips stay above his front foot or just behind it.', { ...recht('steil', 1, 2.6, { dir: -1 }), stick: s => [[.1, 0, s > 0 ? -1 : -.25]], duur: 4.4 }, { kanten: ['Running', 'Walking'] }],
    ['TR24', 'Slightly forward going down', 'Walking 3 to 8 degrees, running 10 to 15.', { ...recht('lang', 1, 4, { dir: -1 }), stick: s => [[.1, 0, s > 0 ? -1 : -.25]] }, { kanten: ['Running', 'Walking'] }],
    ['TR25', 'Up as it was', 'Further forward than down.', recht('gewoon', 1, 2.2, { dir: 1 })],
    ['TR26', 'Calm transition', 'From running to stair posture in about 0.4 second.', recht('lang', 1, 3.8, { l: 7.4, dir: -1 }), { cam: 75 }],
    ['TR27', 'Starting and turning around', 'No more than about 15 degrees at low speed.', { at: half('lang'), duur: 3, stick: s => s > 0 ? [[.4, 0, 0], [.5, .27, 0]] : [[.2, 0, -.5], [1.6, 0, .27]] }, { kanten: ['Across', 'Turning around'], cam: 60 }],
    ['TR28', 'Sword clear', 'The blade hits no step and no leg.', recht('gewoon', 1, 2.2), { ...AFOP, cam: 250 }]]),
  ...P(g + 4, [
    ['TR29', 'Every foot really lands', 'When walking there is always one foot on the stairs.', recht('gewoon', .25, 7, { l: 1.4 }), AFOP],
    ['TR30', 'Only steps he can reach', 'His leg is never too short.', recht('gewoon', 1, 2.2), AFOP],
    ['TR31', 'Forefoot, then heel', 'Going down his toes stick out a little over the edge.', recht('begin', .25, 6.2, { l: 1.4 }), { ...AFOP, cam: 80 }],
    ['TR32', 'No sliding', 'A foot that stands stays put.', recht('lang', .5, 4.4), { ...AFOP, cam: 80 }]]),
  ...P(g + 5, [
    ['TR33', 'Dash downward', 'At most 65 degrees forward, his head higher than his hips.', recht('lang', 1, 2.4, { dir: -1, extra: knop('lang', -1, 'dash1', 1.5) }), { wacht: ['dash'] }],
    ['TR34', 'On his feet after the dash', 'And right on with big strides. With Roll added he rolls.', { ...recht('lang', 1, 3, { dir: -1 }), doe: (t, sp) => { const o = knop('lang', -1, 'dash1', 1.5)(t, sp); if (sp.s < 0 && sp.kt !== undefined && sp.op('r', t > sp.kt + .12)) o.rol1 = true; return o; } }, { kanten: ['Without Roll', 'With Roll'], wacht: ['dash'] }],
    ['TR35', 'Jump', 'An extra big stone leap, exactly onto a step, and he keeps going.', { ...recht('lang', .6, 3.2), doe: (t, sp) => knop('lang', -sp.s, 'spring1', 1)(t, sp) }, { ...AFOP, wacht: ['sprong:ver', 'land'], klein: 'at full speed he takes 5 or 6 steps on short stairs instead of 3 or 4, otherwise he almost stops in the air' }],
    ['TR36', 'No fall roll after a jump', 'He only rolls after a really hard fall.', { at: s => s > 0 ? voor('lang', -1, 4) : [-62, 13.5, 14.6], duur: 3.4, stick: [[.1, 0, -1]], doe: (t, sp) => sp.s > 0 ? knop('lang', -1, 'spring1', .8)(t, sp) : {} }, { kanten: ['Jump', 'Hard fall'], cam: 105 }],
    ['TR37', 'Camera looks down along', 'A bit higher and a bit further down, smoothly.', recht('lang', 1, 4, { dir: -1 }), { spelcam: true }],
    ['TR38', "Camera doesn't jolt", 'It follows the slope and not the steps. If you touch the camera, your thumb takes over.', recht('gewoon', 1, 2.2), { ...AFOP, spelcam: true }],
    ['TR39', 'Three new stairs', 'Steps of 90 cm, of 1.5 meters and stairs with varying steps.', { ...recht('diep', 1, 2.4, { dir: -1 }), at: s => voor(s > 0 ? 'diep' : 'heel', -1, 2.6) }, { kanten: ['90 cm', '1.5 meters'] }]])
];
