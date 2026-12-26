// Proeven voor deel K tot en met M: korter zwaard, dash van de trap, haakknop, ringen, ronddraaien, kogelslingeren, klimmen en gewone muren.
// doe(t, sp) geeft de invoer; sp.op(naam, wanneer) is een keer waar. ding = welk los voorwerp waar klaarligt.
const V = [20, 0, -60], TAU = 2 * Math.PI, duim = (rps, k = 1, m = 1) => t => ({ x: Math.sin(k * t * rps * TAU) * m, z: Math.cos(k * t * rps * TAU) * m }), KRAT = { k: 'Kratje' }, BAL = { k: 'Houten bal' }, GROOT = { k: 'Krat', min: 80, max: 100 }, DOEL = { x: 20, y: .5, z: -32 };
const pak = sp => { const o = sp.ding; return { haak1: true, doel: { punt: { ...o.rb.translation() }, lijf: o.rb, half: o.half } }; };
// eerst pakken, dan rondjes met de stick (rps per seconde), dan een tik op Haak
const draai = (q, { rps = 1.9, van = 1.9, tot = 5, gooi = true, doel = DOEL, stick, at = V, ver = 6, duur = 7, T0 = .3 } = {}) => ({ at, duur, ding: { ...q, p: [at[0], null, at[2] + ver] }, doe: (t, sp) => { const o = {}; if (sp.op('pak', t >= T0)) Object.assign(o, pak(sp)); if (t > van && t < tot + .25) Object.assign(o, stick ? stick(t - van, sp.s) : duim(rps, sp.s)(t - van)); if (gooi) { if (sp.op('gooi', t >= tot)) { o.haak1 = true; o.doel = { punt: doel }; } o.haak = t >= tot && t < tot + .08; } return o; } });
const R1 = { x: 0, y: 10, z: -16 }, R2 = { x: 0, y: 11, z: -28 }, ring = (los = 4.17, met = 'haak1', twee = true, duur = 7) => ({ at: [0, 0, -4], yaw: 180, duur, doe: (t, sp) => { const o = { x: 0, z: -1 }; if (sp.op('a', t >= .2)) { o.haak1 = true; o.doel = { punt: R1 }; } if (los && sp.op('b', t >= los)) o[met] = true; if (los && twee && sp.op('c', t >= los + .1)) { o.haak1 = true; o.doel = { punt: R2 }; } return o; } });
const trap = rol => ({ at: [-62, 8, 18.5], yaw: 180, duur: 3.6, doe: (t, sp) => { const o = { x: 0, z: -1 }; if (sp.op('d', sp.h.pos().z < 13.9)) { o.dash1 = true; sp.td = t; } const w = typeof rol === 'function' ? rol(sp.s) : rol; if (w && sp.td !== undefined && sp.op('r', t > sp.td + w)) o.rol1 = true; return o; } });
const steen = (extra = () => ({}), duur = 3.4) => ({ at: V, duur, ding: { k: 'Steenblok', p: [20, .31, -48] }, doe: (t, sp) => ({ ...(sp.op('pak', t >= .3) ? pak(sp) : {}), ...extra(t, sp) }) });
const klim = (u, inv, duur = 6, kijk = {}) => ({ at: [-6.5 - u, 0, 7.8], duur, doe: inv, ...kijk }), hoog = (sp, y) => sp.h.pos().y > y;
const muur = (inv = () => ({}), duur = 3.4, tot = 1.1) => ({ at: [50, 0, -7], yaw: 180, duur, doe: (t, sp) => ({ x: 0, z: t < tot ? -1 : 0, ...inv(t, sp), ...(sp.op('s', t >= .2) ? { spring1: true } : {}), spring: t >= .2 && t < .5 || !!sp.nog && t < sp.nog }) });
const schacht = { at: [22, 0, -26], yaw: 90, duur: 4.6, doe: (t, sp) => { const k = sp.h.klim; if (k?.af) sp.r = -Math.sign(k.n.x) || -1; const s = k ? -k.n.x : sp.rr || 1; if (k) sp.rr = k.n.x; return { x: k ? 0 : s, z: 0, spring1: sp.op('s', t >= .2) || !!(k && k.t > .12 && !k.af), spring: true }; } };
const REN = { at: [0, 0, -60], duur: 3, stick: [[.1, 0, 1]] };
const P = (g, rij) => rij.map(([nr, naam, hoe, sc, meer]) => ({ nr, g, naam, hoe, stick: [], wacht: [], bron: 'own poses', ...sc, ...meer }));
export const GROEP4 = ['Shorter sword', 'Dash off the stairs', 'Hook button', 'Swinging on rings', 'Spinning it yourself', 'Light above the head', 'Hammer spin', 'Toward something heavy', 'Climbing', 'Ordinary walls'];
export const NAAM4 = { haak: 'hook fires', 'haak:mis': 'misses, hook comes back', mis: 'misses, hook comes back', 'vast:punt': 'hangs from the ring', 'vast:krat': 'hook is attached', 'vast:zwaar': 'too heavy, he goes to it', 'vast:muur': 'hook is in the wall', 'vast:rand': 'hook is at the edge', ruk: 'yank', haal: 'reels in', 'houd:licht': 'holds it with one hand', 'houd:zwaar': 'holds it with two hands', zwaait: 'starts to spin', draait: 'whole body spins along', uithaal: 'winds up', 'gooi:licht': 'throws', 'gooi:zwaar': 'slings it away', neer: 'puts it down', botst: 'hits something', voettegen: 'plants his feet against it', opveren: 'bounces up', los: 'lets go', klim: 'grabs the wall', dyno: 'leaps to a rock', dynoaf: 'jumps off the wall', muur: 'catches himself', afzet: 'pushes off', neerzet: 'stands again' };
export const PROEF4 = g => {
  const licht = draai(KRAT), lichtB = draai(BAL), zwaar = draai(GROOT, { ver: 7, van: 2.6, tot: 7.4, duur: 9.6 });
  return [
    ...P(g, [
      ['K1', '80 cm blade', 'Was 98. Grip and shape stay as on the model sheet.', REN, { cam: 270 }],
      ['K2', 'Diagonal in front of his chest', 'In front the blade goes from lower right to upper left.', REN, { cam: 0 }],
      ['K3', 'Same way back', 'Ends behind him, in line with his arm.', REN, { cam: 270 }],
      ['K4', 'Not far outward', 'The blade stays close along him.', REN, { cam: 180, klein: 'very briefly up to about 48 degrees instead of 35, otherwise the blade hits his thigh' }],
      ['K5', 'Touches nothing', 'Not the ground, his knees, scarf, cape or face.', REN, { cam: 315 }],
      ['K6', 'Calm jogging', 'The swing grows with his speed.', { ...REN, stick: [[.1, 0, .5]] }, { cam: 300 }]]),
    ...P(g + 1, [
      ['T1', 'No more fall roll', "Dash off the stairs without Roll: he doesn't fall over.", trap(0), { cam: 90, wacht: ['dash', 'dashdoor'] }],
      ['T2', 'Roll during or after the dash', 'He dives over the steps and rolls through.', trap(s => s > 0 ? .12 : .42), { cam: 90, kanten: ['During', 'After'], wacht: ['duik', 'rol'] }],
      ['T3', 'Keeps his speed', 'At least 85% until he stands.', trap(.12), { cam: 60, wacht: ['rol'] }],
      ['T4', 'Comes out running', 'Comes up in his first stride and flows back into running.', trap(.12), { cam: 120, wacht: ['rol'] }],
      ['T5', 'Pressing nothing', 'Lands on his feet, sinks deep and runs on.', trap(0), { cam: 60, wacht: ['dashdoor'] }],
      ['T6', 'Fall roll only after a fall', 'From 7 meters up he rolls through to absorb the impact.', { at: [48, 7, -19], duur: 3, stick: [[.2, 1, 0]] }, { cam: 75, wacht: ['rol:val'] }],
      ['T7', 'Calm camera', 'Not through the steps and no jolt.', trap(.12), { spelcam: true, wacht: ['rol'] }]]),
    ...P(g + 2, [
      ['H1', 'One tap fires', 'The hook goes to the aim dot.', ring(0, '', false, 2), { cam: 60, wacht: ['vast'] }],
      ['H2', 'Second tap lets go', 'Always at once. If something is spinning, he throws it.', ring(3.4, 'haak1', false, 5), { cam: 90, wacht: ['vast', 'los'] }],
      ['H3', 'Holding aims first', 'Body turns along with the aim dot, releasing fires.', { at: [3, 0, -27], duur: 2.6, blik: t => [t < .4 ? 0 : Math.min(40, (t - .4) * 90), 22], mik: [.3, 1.5], doe: (t, sp) => sp.op('a', t >= 1.5) ? { haak1: true, doel: { punt: R1 } } : {} }, { cam: 60, wacht: ['vast'] }],
      ['H4', 'What the button does', 'The button says Hook, Let go or Throw.', draai(KRAT), { cam: 60, wacht: ['vast', 'houd', 'gooi'] }],
      ['H5', 'Rings are easy to hit', 'Up to 10 degrees off still counts. The ring lights up.', ring(0, '', false, 2.4), { spelcam: true, wacht: ['vast'] }],
      ['H6', 'Nothing to hook', 'The hook shoots out and quickly rolls back.', { at: V, duur: 1.8, doe: (t, sp) => sp.op('a', t >= .3) ? { haak1: true, doel: { mis: true, punt: { x: 20, y: 3, z: -48 } } } : {} }, { cam: 60, wacht: ['mis'] }],
      ['H7', 'Weight decides what happens', 'Light: comes to him. Heavy: he goes to it.', { ...licht, ding: s => ({ ...(s > 0 ? KRAT : { k: 'Steenblok' }), p: [20, null, -50] }), duur: 3, doe: (t, sp) => sp.op('p', t >= .3) ? pak(sp) : {} }, { cam: 80, kanten: ['Light', 'Very heavy'], wacht: ['vast'] }]]),
    ...P(g + 3, [
      ['S1', 'Real pendulum', 'He takes his speed into the swing.', ring(), { cam: 90, wacht: ['vast:punt'] }],
      ['S2', 'From the ground', "Two steps, push off and go. His feet don't drag.", ring(0, '', false, 2.6), { cam: 90, wacht: ['vast', 'sprong'] }],
      ['S3', 'Pose per phase', 'Legs back on the way down, straight at the bottom, legs up and forward.', ring(0, '', false, 7), { cam: 90, wacht: ['vast'] }],
      ['S4', 'Left hand on the rope', 'The sword arm keeps balance.', ring(0, '', false, 5), { cam: 40, wacht: ['vast'] }],
      ['S5', 'More speed and steering', 'Stick along gives speed, sideways bends the path.', { ...ring(0, '', false, 7), doe: (t, sp) => { const o = { x: t > 2.2 ? sp.s * .8 : 0, z: t > 2.2 ? -.6 : -1 }; if (sp.op('a', t >= .2)) { o.haak1 = true; o.doel = { punt: R1 }; } return o; } }, { cam: 130, kant: true, wacht: ['vast'] }],
      ['S6', 'Never higher than the ring', 'No matter how long he swings.', { ...ring(0, '', false, 9), doe: (t, sp) => { const v = sp.h.snel(), o = { x: 0, z: t < 1.5 ? -1 : v.z > 0 ? 1 : -1 }; if (sp.op('a', t >= .2)) { o.haak1 = true; o.doel = { punt: R1 }; } return o; } }, { cam: 90, wacht: ['vast'] }],
      ['S7', 'Letting go keeps all speed', 'He flies on in the same direction.', ring(4.17, 'haak1', false, 6), { cam: 90, wacht: ['los'] }],
      ['S8', 'Letting go with Jump', 'A small extra push upward.', ring(4.17, 'spring1', false, 6), { cam: 90, wacht: ['los'] }],
      ['S9', 'From ring to ring', 'The next hook attaches within a few moments.', ring(), { cam: 90, wacht: ['vast', 'los'] }],
      ['S10', 'Rope, cape and hair', 'The rope hangs slack or is tight. Cape and hair blow along.', ring(), { cam: 60, wacht: ['vast'] }],
      ['S11', 'Calm camera', 'No jolt when grabbing and letting go.', ring(), { spelcam: true, wacht: ['vast', 'los'] }]]),
    ...P(g + 4, [
      ['J1', 'Nothing spins by itself', 'He holds the crate and waits for you.', draai(KRAT, { van: 99, gooi: false, duur: 4 }), { cam: 60, wacht: ['houd'] }],
      ['J2', 'Circles with the stick', 'He turns on the spot and the crate rises.', licht, { cam: 60, wacht: ['houd', 'zwaait'] }],
      ['J3', 'Same way as your thumb', 'Counterclockwise is counterclockwise, clockwise is clockwise.', licht, { cam: 30, kant: true, wacht: ['zwaait'] }],
      ['J4', 'Slow or fast', 'The number of circles counts, not how fast your thumb goes.', draai(KRAT, { stick: (t, s) => duim(s > 0 ? .8 : 1.9)(t) }), { cam: 60, kanten: ['Slow', 'Fast'], wacht: ['zwaait'] }],
      ['J5', 'Weight makes it slower', 'A small ball 2.2 rounds per second, a 91 kg crate about 1.1.', { ...zwaar, ding: s => ({ ...(s > 0 ? BAL : GROOT), p: [20, null, -53] }) }, { cam: 60, kanten: ['Ball', 'Big crate'], wacht: ['zwaait'] }],
      ['J6', 'Only after half a circle', "Just walking or a sharp turn doesn't start a spin.", draai(KRAT, { gooi: false, stick: t => ({ x: 0, z: Math.floor(t / .6) % 2 ? -1 : 1 }), duur: 5 }), { cam: 60, wacht: ['houd'] }],
      ['J7', 'Sloppy circles are fine', 'The stick only needs to be half out.', draai(KRAT, { stick: (t, s) => { const a = t * 1.7 * TAU + Math.sin(t * 9) * .35, m = .72 + .2 * Math.sin(t * 7); return { x: Math.sin(a) * m, z: Math.cos(a) * m }; } }), { cam: 60, wacht: ['zwaait', 'gooi'] }],
      ['J8', 'Hesitating and stopping', 'A short pause is fine. Once the bar is full, it spins on until you throw.', draai(KRAT, { gooi: false, duur: 8.5, stick: t => t < 1.5 || t > 1.75 && t < 3 ? duim(1.9)(t) : { x: 0, z: 0 } }), { cam: 60, wacht: ['zwaait'] }],
      ['J9', 'The other way', 'First he slows down, then he spins the other way.', draai(KRAT, { tot: 7, duur: 9, stick: t => duim(1.9, t < 2 ? 1 : -1)(t < 2 ? t : t - 2) }), { cam: 60, wacht: ['zwaait'] }],
      ['J10', "Camera doesn't spin along", "You keep seeing where you'll throw.", licht, { spelcam: true, wacht: ['zwaait'] }],
      ['J11', 'Tap on Hook throws', 'To the aim dot. Full always goes equally far.', draai(KRAT, { stick: (t, s) => duim(s > 0 ? .8 : 1.9)(t) }), { cam: 60, kanten: ['Slow', 'Fast'], wacht: ['gooi'] }],
      ['J12', 'Ring around the button', 'Fills up with the power of the throw.', licht, { cam: 60, wacht: ['zwaait'] }],
      ['J13', 'Pushing one way is walking', 'He only walks after pushing for 0.8 second. Small spins on, medium winds down and drags.', { ...draai(KRAT, { gooi: false, duur: 7.5 }), ding: s => ({ ...(s > 0 ? KRAT : GROOT), p: [20, null, -54] }), doe: (t, sp) => ({ ...(sp.op('p', t >= .3) ? pak(sp) : {}), ...(t > 2.4 && t < 4.6 ? duim(1.9)(t - 2.4) : t >= 4.6 ? { x: 0, z: 1 } : {}) }) }, { cam: 70, kanten: ['Light', 'Heavy'], wacht: ['zwaait'] }],
      ['J14', 'Real steps', 'Starts and ends smoothly.', licht, { cam: 200, wacht: ['zwaait'] }]]),
    ...P(g + 5, [
      ['W1', 'Yank backward', 'He pulls and the thing flies to him.', licht, { cam: 90, duur: 2.2, wacht: ['ruk'] }],
      ['W2', 'Stays on the rope', 'Comes to hang beside him and goes into the circle like that.', licht, { cam: 60, wacht: ['houd', 'zwaait'] }],
      ['W3', 'Straight arm', 'His hand points at the thing at shoulder height.', lichtB, { cam: 30, wacht: ['zwaait'] }],
      ['W4', 'Body gives along', 'He turns along and leans back a little against the weight.', licht, { cam: 200, wacht: ['zwaait'] }],
      ['W5', 'Circle at chest height', 'Slightly tilted. Only when he walks it goes above his head.', licht, { cam: 90, wacht: ['zwaait'] }],
      ['W6', 'Small is small', 'Within one class everything goes equally fast and far.', { ...licht, ding: s => ({ ...(s > 0 ? BAL : KRAT), p: [20, null, -54] }) }, { cam: 60, kanten: ['Ball', 'Crate'], wacht: ['zwaait'] }],
      ['W7', 'Sword low on the right', 'Out of the way of the rope.', licht, { cam: 330, wacht: ['zwaait'] }],
      ['W8', 'Throw from foot to wrist', 'Step, hip, shoulder, arm, wrist.', licht, { cam: 90, wacht: ['uithaal', 'gooi'] }],
      ['W9', 'Quick release', 'Within half a second after the tap.', licht, { cam: 130, wacht: ['gooi'] }],
      ['W10', 'Far', 'With a full bar it flies about 40 meters.', draai(KRAT, { duur: 9 }), { cam: 200, wacht: ['gooi'] }],
      ['W11', 'Arm swings through', 'And he steps along.', licht, { cam: 90, wacht: ['gooi'] }],
      ['W12', 'Putting it down', 'Hold Hook for half a second.', { ...licht, doe: (t, sp) => ({ ...(sp.op('p', t >= .3) ? pak(sp) : {}), ...(t > 1.9 && t < 4 ? duim(1.9)(t - 1.9) : {}), ...(sp.op('n', t >= 4) ? { haak1: true } : {}), haak: t >= 4 && t < 4.8 }) }, { cam: 60, wacht: ['neer'] }],
      ['W13', 'Real collision', 'If it hits a wall, it bounces back.', { ...draai(BAL, { at: [50, 0, -10.85], ver: 5, gooi: false, duur: 5 }) }, { cam: 120, wacht: ['zwaait', 'botst'] }]]),
    ...P(g + 6, [
      ['O1', 'Bracing', 'Both hands on the rope.', zwaar, { cam: 90, duur: 2, wacht: ['vast'] }],
      ['O2', 'In a few hauls', 'He pulls it toward him and waits.', zwaar, { cam: 60, duur: 3, wacht: ['haal', 'houd'] }],
      ['O3', 'Sword in his fist', 'It goes up and tilts along with the rope.', zwaar, { cam: 330, wacht: ['houd', 'gooi'] }],
      ['O4', 'Building up', 'The first rounds with his feet planted.', zwaar, { cam: 60, wacht: ['zwaait'] }],
      ['O5', 'His whole body spins along', 'One foot stays and pivots, the other steps around. Clockwise is mirrored.', zwaar, { cam: 30, kant: true, wacht: ['zwaait'] }],
      ['O6', 'Tilted path', 'Steeper at higher speed.', zwaar, { cam: 90, wacht: ['zwaait'] }],
      ['O7', 'On his spot', 'After one round the power is full.', zwaar, { cam: 60, wacht: ['zwaait'] }],
      ['O8', 'Letting go', 'Legs straighten, arms over his shoulder.', zwaar, { cam: 90, wacht: ['gooi:zwaar'] }],
      ['O9', 'Within 0.7 second', 'As soon as the thing passes in front of him, he lets go.', zwaar, { cam: 130, wacht: ['gooi'] }],
      ['O10', 'About 13 meters', 'So heavy that it soon comes down, with dust and a short thud.', { ...zwaar, duur: 11 }, { cam: 200, wacht: ['gooi'] }],
      ['O11', 'Spins on', "Half a turn, switches feet and doesn't fall.", zwaar, { cam: 60, wacht: ['gooi'] }],
      ['O12', 'Long things', 'One end is on the rope.', { ...zwaar, ding: { k: 'Stam', lig: true, p: [20, .34, -53] } }, { cam: 60, wacht: ['zwaait', 'gooi'] }],
      ['O13', 'Setting it down', 'Hold Hook: wind down and put it down.', { ...zwaar, duur: 8, doe: (t, sp) => ({ ...(sp.op('p', t >= .3) ? pak(sp) : {}), ...(t > 2.6 && t < 5 ? duim(1.9)(t - 2.6) : {}), ...(sp.op('n', t >= 5) ? { haak1: true } : {}), haak: t >= 5 && t < 5.9 }) }, { cam: 60, wacht: ['neer'] }],
      ['O14', 'Real collision', 'If it hits a wall, he staggers.', { ...draai(GROOT, { at: [50, 0, -10.0], ver: 6, van: 2.6, gooi: false, duur: 6.5 }) }, { cam: 120, wacht: ['zwaait', 'botst', 'wankel'] }],
      ['O15', 'Both hands on the rope', 'Nothing goes through his body.', zwaar, { cam: 10, wacht: ['zwaait'] }]]),
    ...P(g + 7, [
      ['G1', 'Feels the weight', 'He gives and is then pulled away.', steen(), { cam: 90, wacht: ['vast:zwaar'] }],
      ['G2', 'Low and long', 'Arm straight, legs trailing behind.', steen(), { cam: 90, wacht: ['vast'] }],
      ['G3', 'Smoothly up to speed', 'Up to about 14 meters per second.', steen(), { cam: 120, wacht: ['vast'] }],
      ['G4', 'Feet against it', 'Knees in, feet forward, and he ends up on it or next to it.', steen(), { cam: 90, wacht: ['voettegen'] }],
      ['G5', 'Tap lets go', 'He keeps his speed.', steen((t, sp) => sp.op('l', t >= 1.15) ? { haak1: true } : {}), { cam: 90, wacht: ['vast', 'los'] }],
      ['G6', 'Edge or smooth wall', 'At the edge he goes up in one go. On a wall he catches himself.', { at: [50, 0, -4], yaw: 180, duur: 3.4, doe: (t, sp) => sp.op('a', t >= .3) ? { haak1: true, doel: { punt: { x: 50, y: sp.s > 0 ? 9.4 : 5.5, z: -11.5 }, n: { x: 0, y: 0, z: 1 }, vlak: true } } : {} }, { cam: 120, kanten: ['Edge', 'Wall'], wacht: ['vast'] }]]),
    ...P(g + 8, [
      ['B1', 'Only on climbing objects', 'The wall near the start and a lane on the tower.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 215, wacht: ['klim', 'greep'] }],
      ['B2', 'Three kinds of rocks', 'Big holds, ledges and small pebbles.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 160, wacht: ['greep'] }],
      ['B3', 'Reachable and staggered', 'His feet use the same rocks.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 180, wacht: ['greep', 'voet'] }],
      ['B4', 'Three routes', 'Straight up, sideways and a 1.5 meter gap.', klim(2.3, (t, sp) => { const k = sp.h.klim; return { x: 0, z: 1, spring1: !!(k?.vol && !k.dyno && !k.vlieg) }; }, 12), { cam: 205, wacht: ['dyno'] }],
      ['B5', "Ordinary wall doesn't climb", 'He stops with his hand against it.', { at: [50, 0, -9.5], yaw: 180, duur: 2.4, stick: [[.2, 0, -1]] }, { cam: 120 }],
      ['B6', 'Grabs a rock by himself', 'Walk or jump into it.', klim(-2.15, (t, sp) => sp.s > 0 ? { x: 0, z: 1 } : { x: 0, z: t < 1.2 ? 1 : 0, spring1: sp.op('s', t >= .1), spring: t < .4 }, 2.6), { cam: 215, kanten: ['Walking', 'Jumping'], wacht: ['klim'] }],
      ['B7', 'Stick picks the direction', 'Let go and he stays hanging.', klim(-2.15, t => ({ x: 0, z: t < 2.6 || t > 4.4 ? 1 : 0 })), { cam: 215, wacht: ['greep'] }],
      ['B8', 'Quick from hold to hold', 'About half a second per hold.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 235, wacht: ['greep'] }],
      ['B9', 'Jump, let go and hook', 'Jump with a direction leaps to a rock, without one he jumps off.', klim(2.3, (t, sp) => { const k = sp.h.klim; return sp.s > 0 ? { x: 0, z: 1, spring1: !!(k?.vol && !k.dyno && !k.vlieg) } : { x: 0, z: t < 2.4 ? 1 : 0, spring1: sp.op('s', t >= 2.7), spring: t > 2.7 }; }, 8), { cam: 215, kanten: ['To a rock', 'Away'], wacht: ['greep'] }],
      ['B10', 'Looks first', 'Head and eyes lead his hand.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 250, wacht: ['reik'] }],
      ['B11', 'Hip over the standing leg', 'Before he lifts a foot.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 180, wacht: ['voet'] }],
      ['B12', 'Front of his foot', 'The knee goes outward.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 225, wacht: ['voet'] }],
      ['B13', 'Leg pushes him up', 'The arm only assists.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 265, wacht: ['greep'] }],
      ['B14', 'Hip to the wall', 'On the side he reaches with.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 270, wacht: ['reik'] }],
      ['B15', 'Hand closes around the rock', 'Open while reaching, then the fingers close.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 215, wacht: ['greep'] }],
      ['B16', 'Always three points on', 'Only one hand or foot moves at a time.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 180, wacht: ['greep'] }],
      ['B17', 'Holding arm long', 'Hips close to the wall.', klim(-2.15, t => ({ x: 0, z: t < 3 ? 1 : 0 })), { cam: 265, wacht: ['greep'], klein: 'during a hold that arm sometimes bends a lot, because his arms are short' }],
      ['B18', 'No rock for his foot', 'Then he puts it flat against the wall or sticks the leg out.', klim(.55, (t, sp) => hoog(sp, 1.9) ? { x: -1, z: 0 } : { x: 0, z: 1 }, 7), { cam: 200, wacht: ['greep'] }],
      ['B19', 'Pose matches the rocks', 'No fixed animation.', klim(-.55, () => ({ x: 0, z: 1 })), { cam: 215, wacht: ['greep'] }],
      ['B20', 'Sideways', 'Hands and feet close up one after the other.', klim(-.55, (t, sp) => hoog(sp, 1.9) ? { x: -1, z: 0 } : { x: 0, z: 1 }, 7), { cam: 200, wacht: ['greep'], klein: 'very briefly a hand or foot is 6 to 8 cm off the rock' }],
      ['B21', 'Down', 'Looks down, first a foot and then a hand.', klim(-2.15, t => ({ x: 0, z: t < 3 ? 1 : -1 }), 7), { cam: 235, wacht: ['greep'] }],
      ['B22', 'Leap to a distant rock', 'Sinks in, leaps and catches himself.', klim(2.3, (t, sp) => { const k = sp.h.klim; return { x: 0, z: 1, spring1: !!(k?.vol && !k.dyno && !k.vlieg) }; }, 8), { cam: 235, wacht: ['dyno'] }],
      ['B23', 'Resting for a moment', 'After hanging for 3 seconds he shakes out an arm.', klim(-2.15, t => ({ x: 0, z: t < 2.2 ? 1 : 0 }), 8), { cam: 215, wacht: ['greep'] }],
      ['B24', 'Over the edge', 'Pulls himself up and stands on top.', klim(-2.15, (t, sp) => ({ x: 0, z: sp.h.mantel || sp.klaar_ ? (sp.klaar_ = true, 0) : 1 }), 15), { cam: 215, wacht: ['optrekken'] }],
      ['B25', 'Sword on his belt', 'The cape hangs straight down.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 180, wacht: ['klim'] }],
      ['B26', 'Nothing through the wall', 'Hands and feet are on the rocks.', klim(-2.15, () => ({ x: 0, z: 1 })), { cam: 270, wacht: ['greep'], klein: 'hand at most 2 and foot 3 cm off the rock, very briefly more after a leap or sideways. A bent knee sometimes goes 5 to 8 cm into the wall' }],
      ['B27', 'If he misses the rocks', 'Then he slides until one is within reach.', { at: [-4.35, 0, 5.2], duur: 3.2, doe: (t, sp) => ({ x: 0, z: 1, spring1: sp.op('s', t >= .35), spring: t > .35 && t < .8 }) }, { cam: 215, wacht: ['klim'] }]]),
    ...P(g + 9, [
      ['M1', 'Catches himself', 'First his feet, then his left hand flat.', muur(), { cam: 120, wacht: ['muur'] }],
      ['M2', 'Only from the air', 'When walking he stops with his hand against it.', { at: [50, 0, -9.5], yaw: 180, duur: 2.4, stick: [[.2, 0, -1]] }, { cam: 90 }],
      ['M3', 'Calm slide', 'Still for a moment, then at most 1.5 meters per second.', muur(), { cam: 90, wacht: ['muur'] }],
      ['M4', 'Posture', 'One knee high, the other leg lower, looks over his shoulder.', muur(), { cam: 150, wacht: ['muur'] }],
      ['M5', 'Sword away from the wall', 'In his right hand.', muur(), { cam: 240, wacht: ['muur'] }],
      ['M6', 'Dust and wind', 'Cape and hair rise a little, his legs stay still.', muur(), { cam: 120, wacht: ['muur'] }],
      ['M7', 'Stick down is faster', "Up to 4 meters per second. Pushing forward doesn't climb.", muur((t, sp) => t > .9 ? { x: 0, z: sp.s > 0 ? 1 : -1 } : {}), { cam: 90, kanten: ['Down', 'Forward'], wacht: ['muur'] }],
      ['M8', 'Jumping off', 'Sinks in, pushes off and turns in the air.', muur((t, sp) => sp.op('t', t >= 1.6) ? (sp.nog = 1.9, { spring1: true }) : {}), { cam: 90, wacht: ['muur', 'afzet'] }],
      ['M9', 'You choose the direction', 'Up to 60 degrees sideways.', muur((t, sp) => ({ ...(t > 1.4 ? { x: sp.s, z: .2 } : {}), ...(sp.op('t', t >= 1.6) ? (sp.nog = 1.9, { spring1: true }) : {}) })), { cam: 90, kant: true, wacht: ['afzet'] }],
      ['M10', 'Up between two walls', 'On the same wall again and again you gain no height.', schacht, { cam: 270, wacht: ['muur', 'afzet'] }],
      ['M11', 'Jumping off right away', 'Jump just before the wall counts too.', muur((t, sp) => ({ z: -1, ...(sp.op('t', t >= .2 && sp.h.pos().z < -10.45 && !sp.h.opGrond) ? (sp.nog = t + .3, { spring1: true }) : {}) }), 2.6), { cam: 90, wacht: ['muur', 'afzet'] }],
      ['M12', 'Dash, Roll and Hook', 'Dash is a flip off the wall, Roll lets go.', muur((t, sp) => sp.op('t', t >= 1.6) ? { [sp.s > 0 ? 'dash1' : 'rol1']: true } : {}), { cam: 90, kanten: ['Dash', 'Roll'], wacht: ['muur'] }],
      ['M13', 'Grabs the edge', 'If it is just above him, he pulls himself up.', { at: [60, 0, 4.6], duur: 2.8, doe: (t, sp) => ({ x: 0, z: t < 1.35 ? 1 : 0, spring1: sp.op('s', t >= .25), spring: t > .25 && t < .6 }) }, { cam: 120, wacht: ['hang', 'optrekken'] }],
      ['M14', 'Setting down calmly', 'At the bottom he simply stands again.', muur(undefined, 4), { cam: 90, wacht: ['muur', 'neerzet'] }],
      ['M15', 'Nothing through the wall', 'And everything flows into the next.', muur(), { cam: 95, wacht: ['muur'] }]])
  ];
};
