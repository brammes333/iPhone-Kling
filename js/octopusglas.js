// De grote aanval van de octopus-baas, een keer in het gevecht: aan het begin van zijn laatste ronde (octopus.js, rondeStap). Eerst word jij er razend van, en daarna hij zelf (octopus.js). Al het glas in de zaal komt omhoog (van de testbuizen, octopusbuizen.js), ook je eigen beeld barst, je ziet jezelf en de ruimte erin, en dan schiet alles met een enorm geweld op je af.
// Deze kun je niet ontwijken en niet blokken. Hij kost de helft van je leven, maar je gaat er nooit dood aan. Je zakt op je handen en knieën, met al het glas in je rug (octopusknie.js). Dan gaat je litteken aan en word je razend (octopusrazernij.js): de bliksem breekt het glas terwijl je nog op de grond zit, en blaast de octopus van je af. Vanaf dan ben je sneller en sla je harder.
// Hier staan de regels, wat je ziet staat in glasbeeld.js.
import { OCTOPUS as W } from './robotwaarden.js';
import { draai, glad, yawQ } from './robotgang.js';
// in de tijd van de clip Glas (octopus_beweeg.py). op = het glas komt los, barst = je beeld barst (eerst in de hoeken, dan verder), spiegel = van en tot wanneer een grote scherf vlak langs je beeld draait, mik = alle scherven kijken naar jou, raak = ze zijn er, T = zijn beweging is klaar
// licht = het licht loopt door je litteken, los = je schreeuwt en de bliksem breekt al het glas in je rug, sta = zoveel tellen daarna begin je op te staan, vrij = en dan doen de knoppen het weer
export const GLAS = { op: .55, barst: [1.70, 3.32], spiegel: [2.05, 3.30], mik: 3.40, raak: 3.85, T: 5.4, licht: 5.10, los: 6.85, sta: .42, vrij: 1.04 };

export const GlasRegels = {
  glasStap(o, dt, R, held, g, staan) {
    const r = o.robot, was = r.kt, t = r.kt = was + dt, q = o.rb.translation(), nu = T => was < T && t >= T, pos = { x: q.x, y: r.y0 || 0, z: q.z }; staan(30); draai(o, g.yaw, t < GLAS.raak ? 3 : 1, dt); o.rb.setRotation(yawQ(r.yaw), true); r.oog = glad(0, .8, t) * (1 - glad(GLAS.raak, GLAS.raak + .6, t)); r.over = t > GLAS.raak + .1;
    if (nu(GLAS.op)) R.zeg(o, 'glasop', { pos }); GLAS.barst.forEach((T, i) => { if (nu(T)) R.zeg(o, 'glasbarst', { pos: { ...held.pos() }, i }); }); if (nu(GLAS.mik)) R.zeg(o, 'glasmik', { pos: { ...held.pos() } });
    if (t >= GLAS.raak && !r.glasRaak && !held.flauw) { r.glasRaak = true; this.glasRaakt(o, R, held, g); }
    const ligt = r.glasRaak && !held.flauw; if (ligt) { /* je ligt: de knoppen doen niets, en niets kan je nu raken */ this.houdt(held); }
    if (ligt && nu(GLAS.los)) { r.woest = this.woest = true; r.knieT = GLAS.vrij; R.zeg(o, 'glaslos', { pos: { ...held.pos() } }); this.vanSlag(o, R, W.glas.kans); return; }
    if (t >= GLAS.T && !ligt) this.klaar(o, R, W.glas.kans);
  },
  houdt(held) { held.vrijT = Math.max(held.vrijT, .3); held.omverT = Math.max(held.omverT, .9); held.kijkSlot = Math.max(held.kijkSlot || 0, .1); },
  /* het glas is gebroken: nog heel even op je knieën, en dan sta je op */ knieStap(o, dt, held) { const r = o.robot; if (!(r.knieT > 0)) return; r.knieT -= dt; if (held.flauw || !r.woest) { r.knieT = 0; return; } if (r.knieT > 0) this.houdt(held); else held.omverT = held.kijkSlot = 0; },
  glasRaakt(o, R, held, g) {
    const r = o.robot, p = held.pos(), d = { x: Math.sin(g.yaw), z: Math.cos(g.yaw) }, n = Math.max(0, Math.min(W.schade.glas, held.leven - W.glas.over)); /* wat je ook aan het doen was: dat houdt op */ held.los(); held.aanvalWeg?.(); r.woest = this.woest = false; if (held.rolT > 0 || held.laag) held.stopRol?.(); held.vrijT = 0;
    R.zeg(o, 'glasraak', { pos: { ...p }, richt: d }); if (n > 0) held.kost(n, 'kristal', { x: p.x - d.x * .3, y: p.y, z: p.z - d.z * .3 }, d); /* van achteren: hij klapt voorover, naar de octopus toe */ if (!held.flauw) held.valOm(d, ...W.weg.glas);
  }
};
