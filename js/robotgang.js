// Wat alle robots delen om te bewegen: draaien, sturen en weer overeind komen. En of ze nu aanvallen.
import { V } from './fysica.js';
const klem = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = 2 * Math.PI;
export const kort = a => a - TAU * Math.round(a / TAU), yawQ = y => ({ x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) }), glad = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const draai = (o, wil, snel, dt) => { const r = o.robot, d = kort(wil - r.yaw); r.yaw += klem(d, -snel * dt, snel * dt); return Math.abs(kort(wil - r.yaw)); };
// soepel sturen over de grond: draaien met een grens, en dan pas vooruit. Geeft de nieuwe snelheid
export function loop(o, dt, doel, snel, W) {
  const r = o.robot, q = o.rb.translation(), v = o.rb.linvel(), dx = doel.x - q.x, dz = doel.z - q.z, l = Math.hypot(dx, dz), d = l > .05 ? kort(Math.atan2(dx, dz) - r.yaw) : 0, s = Math.hypot(v.x, v.z); r.yaw += klem(d, -W.draai * dt, W.draai * dt); const top = Math.min(snel * Math.max(.2, Math.cos(klem(d, -1.4, 1.4))), l * 6), a = W.optrek || 12, n = s + klem(top - s, -a * 1.4 * dt, a * dt); return [Math.sin(r.yaw) * n, Math.cos(r.yaw) * n];
}
export const zetV = (o, x, z, y) => { const v = o.rb.linvel(); o.rb.setLinvel({ x, y: y ?? v.y, z }, true); };
export const rem = (o, k, dt) => { const v = o.rb.linvel(), f = Math.exp(-k * dt); o.rb.setLinvel({ x: v.x * f, y: v.y, z: v.z * f }, true); };
// weer overeind: rustig naar rechtop, met de neus waar hij al heen wees
export function overeind(o, dt, snel = 12) { const q = o.rb.rotation(), a = V.rot(q, { x: 0, y: 0, z: 1 }), r = o.robot; if (Math.hypot(a.x, a.z) > .3) r.yaw = Math.atan2(a.x, a.z); const w = yawQ(r.yaw), s = q.x * w.x + q.y * w.y + q.z * w.z + q.w * w.w < 0 ? -1 : 1, k = 1 - Math.exp(-snel * dt), n = { x: q.x + (w.x * s - q.x) * k, y: q.y + (w.y * s - q.y) * k, z: q.z + (w.z * s - q.z) * k, w: q.w + (w.w * s - q.w) * k }, l = Math.hypot(n.x, n.y, n.z, n.w); o.rb.setRotation({ x: n.x / l, y: n.y / l, z: n.z / l, w: n.w / l }, true); o.rb.setAngvel({ x: 0, y: 0, z: 0 }, true); }
// is dit monster nu echt met een aanval bezig? Van de waarschuwing tot de klap: in elkaar duiken en springen, opladen en schieten, schrapen, stormen, stoten, trappen en stampen. De krokodil: zijn kop richten en happen
const AANVAL = new Set(['duik', 'sprong', 'laad', 'schiet', 'schraap', 'storm', 'kop', 'stoot', 'hef', 'hoef', 'steiger', 'pak', /* de octopus-baas */ 'zweep', 'klap', 'zwiep', 'steek', 'roffel', 'draai', 'schok', 'gooi', 'puin', 'glas', 'greep', 'glij']), HAP = new Set(['richt', 'hap']);
export const valtAan = b => b.robot.S.slik ? HAP.has(b.robot.st) : AANVAL.has(b.robot.st) && !(b.robot.st === 'sprong' && b.robot.raak) && !b.robot.over; /* over = zijn klap is al geweest */
// waar de held is, gezien vanuit de robot: z is recht voor zijn neus, x is naar zijn linkerkant
export function gezien(o, p) { const q = o.rb.translation(), y = o.robot.yaw, x = p.x - q.x, z = p.z - q.z; return { x: x * Math.cos(y) - z * Math.sin(y), y: p.y - q.y, z: x * Math.sin(y) + z * Math.cos(y), l: Math.hypot(x, z), yaw: Math.atan2(x, z) }; }
