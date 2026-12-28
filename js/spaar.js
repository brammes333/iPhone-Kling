// Minder werk bij het tekenen, met precies hetzelfde beeld.
// three.js zoekt bij elke stof uit welk programma erbij hoort, en onthoudt dat zolang er niets aan de stof verandert. Maar iets doorzichtigs met twee kanten tekent hij in twee keer (eerst de achterkant, dan de voorkant) en daarvoor draait hij de stof steeds om; en een en dezelfde stof voor de schaduw gebruikt hij om en om voor gewone dingen en voor figuren die bewegen. Dan begint hij elke keer opnieuw met uitzoeken, tientallen keren per beeld, en er komt altijd hetzelfde uit.
// Hier krijgt elk gebruik van een stof zijn eigen schaduwstof (Object.create: alles wat je aan de echte stof verandert geldt meteen ook daar). Dan onthoudt three het voor elk gebruik apart. De programma's zijn dezelfde, dus er verandert geen beeldpunt.
import * as T from 'three';
const ACHTER = 8, VOOR = 16; /* alles waar three een ander programma voor neemt: botten, herhaald, een vorm die vervormt (een mond), en doorzichtige hoekpunten */
const soort = (o, g, stof) => { const M = g.morphAttributes, m = M.position || M.normal || M.color; return (o.isSkinnedMesh ? 1 : 0) | (o.isInstancedMesh ? 2 | (o.instanceColor ? 4 : 0) : 0) | (m ? (M.position ? 32 : 0) | (M.normal ? 64 : 0) | (M.color ? 128 : 0) | m.length << 9 : 0) | (stof.vertexColors === true && g.attributes.color?.itemSize === 4 ? 256 : 0); };
let dubbel = null, nr = -1;
function schaduw(stof) {
  const q = Object.create(stof); Object.defineProperty(q, 'id', { value: nr-- }); q._listeners = undefined; Object.defineProperty(q, 'uniformsNeedUpdate', { get: () => stof.uniformsNeedUpdate, set: a => { stof.uniformsNeedUpdate = a; } });
  stof.addEventListener('dispose', () => q.dispatchEvent({ type: 'dispose' })); return q;
}
export function bespaar(ren) {
  const teken = ren.renderBufferDirect, V = new WeakMap(); /* vlak voor een ding getekend wordt roept three dit aan: dan staat de kant nog goed */ T.Material.prototype.onBeforeRender = function () { dubbel = this.transparent === true && this.side === T.DoubleSide && this.forceSinglePass === false ? this : null; };
  ren.renderBufferDirect = function (oog, tafereel, vorm, stof, ding, groep) {
    const om = stof === dubbel; if (om) stof.version--; /* three draait hem om en zegt dan dat hij veranderd is. Dat is niet zo: elke kant heeft hier zijn eigen */
    const wat = soort(ding, vorm, stof) | (om ? stof.side === T.BackSide ? ACHTER : VOOR : 0); let L = V.get(stof); if (L === undefined) V.set(stof, L = { eerst: om ? -1 : wat, m: [] }); if (wat !== L.eerst) { const q = L.m[wat] ??= schaduw(stof); if (stof.isMeshDistanceMaterial) ren.properties.get(q).light = ren.properties.get(stof).light; /* de lamp van deze schaduw */ stof = q; }
    teken.call(this, oog, tafereel, vorm, stof, ding, groep);
  };
  ren.renderBufferDirect.gewoon = teken; /* voor de proef: zoals three het zelf doet */
}
