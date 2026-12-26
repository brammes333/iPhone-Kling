// De taal van de DualSense: wat hij ons stuurt (sticks en knoppen), wat wij hem sturen (trillen en de weerstand in L2), en wanneer L2 zwaar of licht is. Zonder scherm en zonder browser: de verbinding zit in dualhid.js.
// De indeling komt van hobbyisten en uit de Linux-driver, niet van Sony: Nielk1 (TriggerEffectGenerator), hid-playstation.c en controllers.fandom.com.
// ---- zo voelt L2. Een getal veranderen is genoeg ----
export const TREKKER = {
  klik: 5,      // waar hij wegklikt, in tienden van de weg (5 = op de helft). Daar schiet ook de haak
  kracht: 7,    // hoe zwaar hij vlak voor de klik is, 1 tot 8
  van: 1,       // vanaf welk tiende hij zwaar begint te worden
  over: .02,    // de haak schiet net voorbij de klik, nooit ervoor
  los: .10,     // zo ver moet je loslaten voor de weerstand terugkomt
  proef: 8      // zoveel tellen voel je het voorbeeld in Settings
};
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
// een trigger is elf bytes: de soort, en dan de getallen
const elf = (...b) => Uint8Array.from({ length: 11 }, (_, i) => b[i] || 0);
export const LICHT = elf(0x05);
// kracht per tiende van de weg, 0 (niets) tot 8. Per stukje drie bits, en een bit of er iets zit
export function weerstand(L) {
  let zit = 0, f = 0; for (let i = 0; i < 10; i++) { const k = klem(Math.round(L[i] || 0), 0, 8); if (k) { zit |= 1 << i; f += (k - 1) * 8 ** i; } }
  return zit ? elf(0x21, zit & 255, zit >> 8, f % 256, Math.floor(f / 256) % 256, Math.floor(f / 65536) % 256, Math.floor(f / 16777216) % 256) : LICHT;
}
// steeds zwaarder, en voorbij het klikpunt in een keer niets meer
export function oploop({ klik, kracht, van } = TREKKER) { const tot = klem(Math.round(klik), 1, 9), a = klem(Math.round(van), 0, tot - 1); return Array.from({ length: 10 }, (_, i) => i < a || i >= tot ? 0 : Math.max(1, Math.round(kracht * (i - a + 1) / (tot - a)))); }
// ---- het rapport naar de controller ----
export const KABEL = 0x02, BLUETOOTH = 0x31; const TRIL_MAG = 0x03, L2_MAG = 0x08, LICHT_PLEK = 2, ZWAAR_PLEK = 3, L2_PLEK = 21; // alleen de bitjes van wat we echt sturen: de rest (en de lampjes en R2) blijft zoals het was
export function crc32(L) { let c = 0xFFFFFFFF; for (const b of L) { c ^= b; for (let i = 0; i < 8; i++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; }
// wat er na het nummer van het rapport komt. trigger = de elf bytes van L2, tril = [zware motor, lichte motor] van 0 tot 1, allebei mag je weglaten. lang = hoeveel bytes de controller zelf zegt dat het er zijn (alleen kabel), nr = telt op bij bluetooth
export function rapport(bt, { trigger, tril } = {}, { nr = 0, lang = 47 } = {}) {
  const b = new Uint8Array(bt ? 77 : Math.max(47, lang)), o = bt ? 2 : 0; if (trigger) { b[o] |= L2_MAG; b.set(trigger, o + L2_PLEK); } if (tril) { b[o] |= TRIL_MAG; b[o + ZWAAR_PLEK] = Math.round(255 * klem(tril[0], 0, 1)); b[o + LICHT_PLEK] = Math.round(255 * klem(tril[1], 0, 1)); } if (!bt) return b;
  b[0] = (nr & 15) << 4; b[1] = 0x10; const c = crc32([0xA2, BLUETOOTH, ...b.subarray(0, 73)]); for (let i = 0; i < 4; i++) b[73 + i] = c >>> 8 * i & 255; return b;
}
// ---- het rapport van de controller ----
// dezelfde vorm als een controller van de browser (standard mapping): 0 kruis, 1 rond, 2 vierkant, 3 driehoek, 4 L1, 5 R1, 6 L2, 7 R2, 8 create, 9 options, 10 L3, 11 R3, 12 tot 15 het kruisje op, neer, links, rechts, 16 PS, 17 touchpad
export const padVorm = () => ({ id: 'DualSense', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })) });
const KNOP0 = [[2, 0x10], [0, 0x20], [1, 0x40], [3, 0x80]], KNOP1 = [[4, 0x01], [5, 0x02], [8, 0x10], [9, 0x20], [10, 0x40], [11, 0x80]], KNOP2 = [[16, 0x01], [17, 0x02]], KRUIS = [[12, 7, 0, 1], [15, 1, 2, 3], [13, 3, 4, 5], [14, 5, 6, 7]];
// b = de bytes zonder het nummer. Via bluetooth praat hij eerst kort (0x01), en lang (0x31) zodra wij hem iets gestuurd hebben. Via de kabel altijd lang. Geeft terug of er iets in stond: 'kort', 'lang' of niets
export function leesRapport(bt, id, b, g) {
  const kort = bt && id === 0x01, o = bt && id === BLUETOOTH ? 1 : 0; if (id !== 0x01 && !o || b.length < (kort ? 9 : o + 10) || o && (b[0] & 3) === 2) return null; /* via bluetooth kan er ook geluid van de microfoon langskomen */
  const zet = (i, v) => { const k = g.buttons[i]; k.value = v; k.pressed = k.touched = v > .12; }, [k0, k1, k2] = kort ? [b[4], b[5], b[6]] : [b[o + 7], b[o + 8], b[o + 9]], hoed = k0 & 15;
  for (let i = 0; i < 4; i++) g.axes[i] = b[o + i] / 127.5 - 1; for (const [i, m] of KNOP0) zet(i, k0 & m ? 1 : 0); for (const [i, m] of KNOP1) zet(i, k1 & m ? 1 : 0); for (const [i, m] of KNOP2) zet(i, k2 & m ? 1 : 0); for (const [i, x, y, z] of KRUIS) zet(i, hoed === x || hoed === y || hoed === z ? 1 : 0);
  zet(6, b[o + (kort ? 7 : 4)] / 255); zet(7, b[o + (kort ? 8 : 5)] / 255); return kort ? 'kort' : 'lang';
}
// ---- zwaar of licht ----
// zend(bytes) stuurt het weg. Zwaar tot je erdoorheen klikt, dan licht tot je hem loslaat
export class Trekker {
  constructor(zend) { this.zend = zend; this.st = null; this.hoog = false; this.proefT = 0; this.kliks = 0; }
  zet(st) { if (this.st === st) return; this.st = st; this.zend(st === 'zwaar' ? weerstand(oploop()) : LICHT); }
  // waar de haak schiet: op het klikpunt, zolang deze druk met weerstand begon. Anders niets, dan geldt de gewone grens van besturing.js
  get grens() { return this.hoog ? TREKKER.klik / 10 + TREKKER.over : null; }
  // v = hoe diep L2 is (0 tot 1), mag = hij kan de haak nu gebruiken
  stap(dt, v, mag) {
    this.proefT = Math.max(0, this.proefT - dt); mag ||= this.proefT > 0;
    if (!mag) this.zet('licht'); else if (this.st === 'zwaar') { if (v > TREKKER.klik / 10 + TREKKER.over) { this.kliks++; this.zet('licht'); } } else if (v < TREKKER.los) this.zet('zwaar'); else this.zet('licht');
    if (this.st === 'zwaar') this.hoog = true; else if (v < TREKKER.los) this.hoog = false;
  }
  // even voelen, ook in het menu
  proef() { this.proefT = TREKKER.proef; }
  // een nieuwe verbinding: we weten niet hoe L2 staat
  nieuw() { this.st = null; }
}
