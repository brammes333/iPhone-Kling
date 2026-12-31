// Android maakt de videochip soms leeg: na een andere app, een slapend scherm of te weinig geheugen. three.js zet daarna alles er opnieuw op, maar wat het spel zelf tekende (de vloer van het oefenveld, borden, posters, bordjes) stond alleen op die chip en was dan weg: zwart, of niet meer te zien (de eigenaar zag een zwarte vloer, 31 december 2026).
// Hierom blijven alle getekende doeken in het gewone geheugen. Alleen wie zelf iets anders vraagt niet: het pauzescherm (klingtv.js), dat tekent zich steeds opnieuw.
// Dit bestand moet in spel.js als allereerste staan: voor het eerste doek gemaakt wordt.
const gewoon = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (soort, keuze) { return gewoon.call(this, soort, soort === '2d' ? { willReadFrequently: true, ...keuze } : keuze); };

/* wat er verder opnieuw moet als hij terug is: schaduwen die maar een keer getekend worden, en alles wat vooruit klaargezet was. De tweede kern begint vanzelf opnieuw (leegGelopen in tweekern.js) */
export function letOpChip(S) {
  const { ren } = S, doek = ren.domElement; doek.addEventListener('webglcontextlost', () => { S.kernen?.leegGelopen(); });
  doek.addEventListener('webglcontextrestored', () => { S.achter?.herstel(); S.stad?.stad?.schaduw?.(); for (const sc of [S.scene, S.menubeeld?.scene]) sc?.traverse(l => { if (l.isLight && l.castShadow && !l.shadow.autoUpdate) l.shadow.needsUpdate = true; }); });
}
