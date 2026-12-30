// De witte punten in zijn haar en het litteken door zijn linkeroog (Held_Gloei in held.json, blender/nieuwhoofd.py). Gewoon zijn ze licht en mat; bij de robotspin gaan ze gloeien (de wens van de eigenaar): eerst loopt het licht van boven naar beneden door zijn litteken, dan gaan de punten aan.
// Twee kleine kaartjes van 64 vakjes breed: kleur en licht. Alleen als er iets verandert worden ze opnieuw ingekleurd, dus het kost verder niets. Rij 0 zijn de punten, het litteken loopt over een kwart van de hoogte (v = 0 tot .25).
import * as T from 'three';
const B = 64, H = 64, STERK = 2.6, klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), PUNT = new T.Color().setRGB(.36, .74, 1), RAND = new T.Color().setRGB(.06, .38, .95), LITRAND = new T.Color('#1a86ff'), LIT = new T.Color('#a9e2ff');
export class HeldGloei {
  constructor(model, kop) {
    this.K = kop.gloei.map(([h, soort, sterk]) => ({ c: new T.Color(h), soort, sterk })); let m = null; model.traverse(o => { if (o.name === 'Held_Gloei') m = o; }); this.m = m; const kaart = () => { const t = new T.DataTexture(new Uint8Array(B * H * 4).fill(255), B, H); t.colorSpace = T.SRGBColorSpace; return t; }; this.a = kaart(); this.b = kaart(); this.lit = this.punt = -1;
    this.mat = new T.MeshStandardMaterial({ map: this.a, emissiveMap: this.b, emissive: '#ffffff', emissiveIntensity: STERK, flatShading: true, roughness: .82, metalness: 0 }); if (m) { m.material = this.mat; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } this.zet(0, 0);
  }
  // zacht = hoe fel het litteken gloeit, 0 tot 1 (in het gesprek over vroeger maar een beetje)
  zet(lit, punt, zacht = 1) {
    lit = Math.round(klem(lit) * 60) / 60; punt = Math.round(klem(punt) * 60) / 60; zacht = Math.round(klem(zacht) * 40) / 40; if (lit === this.lit && punt === this.punt && zacht === this.zacht) return; this.lit = lit; this.punt = punt; this.zacht = zacht; const { a, b } = this, A = a.image.data, E = b.image.data, c = new T.Color(), e = new T.Color(), byte = (D, o, q) => { D[o] = klem(q.r) * 255 + .5; D[o + 1] = klem(q.g) * 255 + .5; D[o + 2] = klem(q.b) * 255 + .5; D[o + 3] = 255; };
    for (const [i, k] of this.K.entries()) for (let r = 0; r < H; r++) { const L = k.soort.startsWith('lit'), v = r / H * 4, aan = L ? klem((lit * 1.06 - v) / .05) * zacht : punt, g = k.soort === 'punt' ? PUNT : k.soort === 'rand' ? RAND : k.soort === 'lit' ? LIT : LITRAND; c.copy(k.c).lerp(g, L ? aan : .72 * aan); e.copy(k.c).multiplyScalar(.13 / STERK).lerp(new T.Color().copy(g).multiplyScalar(Math.min(1, k.sterk / STERK)), aan); byte(A, (r * B + i) * 4, c.convertLinearToSRGB()); byte(E, (r * B + i) * 4, e.convertLinearToSRGB()); } a.needsUpdate = b.needsUpdate = true;
  }
}
