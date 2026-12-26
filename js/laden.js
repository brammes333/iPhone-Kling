// Model en animaties uit held.json: het model als glb, de clips als 16-bits getallen op 30 beelden per seconde
import * as T from 'three';
const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
export const glbVan = d => bytes(d.glb).buffer;
export function clipsVan(d) {
  const u = bytes(d.anim.bin), w = new Int16Array(u.buffer, 0, u.length >> 1), M = { q: [4, 32767, T.QuaternionKeyframeTrack, 'quaternion'], p: [3, 16384, T.VectorKeyframeTrack, 'position'], s: [3, 16384, T.VectorKeyframeTrack, 'scale'] };
  return d.anim.clips.map(c => new T.AnimationClip(c.n, c.d, c.k.map(([bot, t, van, n]) => { const [g, k, K, pad] = M[t], v = new Float32Array(n * g), tijd = new Float32Array(n); for (let i = 0; i < v.length; i++) v[i] = w[van + i] / k; if (g === 4) for (let i = 0; i < n; i++) { const l = Math.hypot(v[4 * i], v[4 * i + 1], v[4 * i + 2], v[4 * i + 3]) || 1; for (let j = 0; j < 4; j++) v[4 * i + j] /= l; } for (let i = 0; i < n; i++) tijd[i] = i / 30; return new K(bot + '.' + pad, tijd, v); })));
}
// Spiegelbeeld van een clip (over de andere schouder, met het andere been). Vingers en zwaard blijven van hun eigen hand
export const SPIEGEL = ['Draai', 'Keer', 'Dash', 'DashTerug', 'DashZij', 'VangZij', 'VangVoor', 'VangTerug', 'AfzetZij', 'AfzetVoor', 'UitZij', 'SprVer', 'SprLoop', 'RolVoor', 'RolDoor', 'RolVal', 'RolDuik', 'RolTerug', 'RolZij', 'KWorp'];
export function spiegelClip(clip, L) {
  const eigen = /(F[1-4]_[123]|Thumb[123]|Palm)$|^Weapon$/, ander = n => n.startsWith('Left') ? 'Right' + n.slice(4) : n.startsWith('Right') ? 'Left' + n.slice(5) : /^TabLeft$/.test(n) ? 'TabRight' : /^TabRight$/.test(n) ? 'TabLeft' : n, q = new T.Quaternion(), a = new T.Quaternion(), p = new T.Vector3();
  return new T.AnimationClip(clip.name + '_S', clip.duration, clip.tracks.map(t => { const [n, wat] = t.name.split('.'); if (eigen.test(n)) return t.clone(); const m = ander(n), v = Float32Array.from(t.values), ro = L.rust[L.b[n].parent.name], rn = L.rust[n], so = L.rust[L.b[m].parent.name], sn = L.rust[m];
    if (wat === 'quaternion') for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).premultiply(ro).multiply(a.copy(rn).invert()); q.set(q.x, -q.y, -q.z, q.w).premultiply(a.copy(so).invert()).multiply(sn).toArray(v, i); }
    else if (wat === 'position') for (let i = 0; i < v.length; i += 3) { p.fromArray(v, i).applyQuaternion(ro); p.x = -p.x; p.applyQuaternion(a.copy(so).invert()).toArray(v, i); }
    return new t.constructor(m + '.' + wat, t.times, v); }));
}
