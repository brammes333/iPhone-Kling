// Hoe laat het is in de stad: warme late middag, of de avond als hij terugkomt van de spin. Er wordt niets opnieuw gebouwd: alles hangt aan dezelfde uniforms, dus wisselen kost niets en er staat nooit een tweede stad in het geheugen.
// 's Avonds is de lucht pruimkleurig en donker, hangt er warme smog laag in de straten, branden de lantaarns en meer ramen, en zwaaien drie drones met een zoeklicht. Nooit echt blauw: dat wil de eigenaar niet.
import * as T from 'three';
import { LICHT, LUCHT, SMOG, klem, mix } from './stadbak.js';
const C = (k, f = 1) => new T.Color(k).multiplyScalar(f);
// elke regel: middag, avond
const KLEUR = [[LUCHT.warm, C('#ffc284'), C('#8f5a48', .95)], [LUCHT.laag, C('#d29468'), C('#744e4c', .92)], [LUCHT.roze, C('#b27c69'), C('#564058', .88)], [LUCHT.hoogL, C('#87604f'), C('#33283a', .85)], [LUCHT.gloed, C('#000000'), C('#b0653a', .34)], [LICHT.zonK, C('#ffad63', 3.1), C('#9a6672', .80)], [LICHT.boven, C('#dfb09c', 1.02), C('#80657a', .98)], [LICHT.onder, C('#9a6c5e', .62), C('#7e5341', .92)], [LICHT.tegen, C('#d08a80', .30), C('#6c5a76', .34)]];
export const MIST = { kleur: [C('#c98f68'), C('#3b2a2d')], dicht: [.0062, .0085] };
export const HELD = { zon: [3.6, .55], zonKl: [C('#ffb673'), C('#a8707a')], rond: [1.7, .76], boven: [C('#eebd98'), C('#6f5768')], onder: [C('#8d5f4c'), C('#5e3f34')], vul: [.5, .22] };
// u = 0 middag, 1 avond
export function zetTijd(u) { for (const [q, a, b] of KLEUR) q.value.copy(a).lerp(b, u); LUCHT.dicht.value = mix(.0078, .0098, u); LICHT.avond.value = u; }

// drie zoeklichten onder de drones. De lichtplek op de straat rekent stadstof zelf uit (zoekP, zoekD), hier staat alleen de bundel in de smog
export class Zoeklicht {
  constructor(ouder) {
    const N = 16, P = [], S = []; for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) for (const [q, t] of [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]) { P.push(q / N * Math.PI * 2, t, j); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...LUCHT, zoekP: LICHT.zoekP, zoekD: LICHT.zoekD, avond: LICHT.avond }, vertexShader: `uniform vec3 zoekP[3], zoekD[3]; varying float t, m; varying vec3 n, z; ${SMOG}
void main() { int i = int(position.z + .5); vec3 a = zoekP[0], d = zoekD[0]; if (i == 1) { a = zoekP[1]; d = zoekD[1]; } if (i == 2) { a = zoekP[2]; d = zoekD[2]; } t = position.y; float l = -(a.y + 1.) / min(d.y, -.2); vec3 x = normalize(cross(d, vec3(0., 0., 1.))), y = cross(d, x); n = x * cos(position.x) + y * sin(position.x); vec3 p = a + d * l * t + n * mix(.16, l * .150, t); z = cameraPosition - p; m = 1. - smogVeel(length(z), p.y, cameraPosition.y) * .75; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: `uniform float avond; varying float t, m; varying vec3 n, z; void main() { float r = abs(dot(normalize(n), normalize(z))); gl_FragColor = vec4(vec3(1., .90, .70) * pow(r, 2.6) * m * avond * .30 * pow(max(1. - t, 0.), 1.4) * smoothstep(0., .02, t), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; ouder.add(this.m);
  }
  // j = welke van de drie, p = waar de drone hangt, h = waar hij heen kijkt. De bundel zwaait langzaam voor hem uit
  zet(j, p, h, t) { const a = h + .55 * Math.sin(t * .31 + j * 2.1), k = .34 + .20 * Math.sin(t * .23 + j * 1.3); LICHT.zoekP.value[j].set(p.x, p.y - .35, p.z); LICHT.zoekD.value[j].set(Math.sin(a) * k, -1, Math.cos(a) * k).normalize(); }
  stap() { this.m.visible = LICHT.avond.value > .02; }
}
