// De eigen verbinding met de DualSense (WebHID, alleen Chrome en Edge op een computer): sticks en knoppen lezen, trillen, en de weerstand in L2. Alles gaat over een verbinding, anders zit het elkaar in de weg (zie controller.js).
// De browser vraagt een keer welke controller het is (vraag, alleen na een klik). Daarna komt hij vanzelf terug, als de browser dat toelaat. Lukt er iets niet, dan speelt alles zoals zonder.
import { BLUETOOTH, KABEL, LICHT, Trekker, leesRapport, padVorm, rapport } from './dualsense.js';
const SONY = 0x054C, SOORT = [0x0CE6, 0x0DF2], L2 = 1, TRIL = 2, STIL = 1.5, OPNIEUW = .1; // de gewone en de Edge. STIL: zoveel tellen niets gehoord, dan is er niets ingedrukt. OPNIEUW: kwam een bericht niet aan, dan na zoveel tellen nog eens
const uitgaand = (d, id) => { for (const c of d.collections || []) for (const r of c.outputReports || []) if (r.reportId === id) return r; return null; }, nu = () => performance.now() / 1000;
export class DualSense {
  // hid = navigator.hid, of een nagemaakte in de proeven
  constructor(hid = globalThis.navigator?.hid) {
    this.hid = hid; this.d = null; this.bt = false; this.lang = 47; this.nr = 0; this.st = hid ? 'los' : 'kan'; this.trekker = new Trekker(b => { this.l2 = b; this.vuil |= L2; this.stuur(); }); this.anders = null; this.t0 = 0; this.hoor = e => this.binnen(e); this.schoon();
  }
  schoon() { this.g = padVorm(); this.rust = padVorm(); this.taal = null; this.gehoord = -1e9; this.l2 = LICHT; this.m = [0, 0]; this.vuil = 0; this.bezig = false; this.mis = 0; this.missT = -1e9; this.stom = false; clearTimeout(this.klok); }
  get aan() { return !!this.d; }
  zet(st) { this.st = st; this.anders?.(); }
  // wat er op de knop in Settings staat
  get tekst() { return { kan: 'Needs Chrome or Edge on a computer', los: 'Not connected. Do you feel nothing, or do the buttons not work? Click here with the mouse', bezig: 'Pick the controller in the window of the browser', aan: 'Connected with ' + (this.bt ? 'Bluetooth' : 'the cable') + (this.stom ? '. Buttons work, rumble and L2 do not. Turn the controller off and on' : '. Buttons, rumble and L2 work'), geen: 'Nothing chosen. No window? Open the game in Chrome or Edge', muis: 'Click this button with the mouse', dicht: 'Could not open it. Close Steam and try again' }[this.st]; }
  // heeft de browser hem al een keer toegestaan, dan gaat het vanzelf
  async begin() {
    if (!this.hid) return; try { this.hid.addEventListener?.('connect', e => { if (!this.d) this.open([e.device]); }); this.hid.addEventListener?.('disconnect', async e => { if (e.device !== this.d) return; this.weg(); /* misschien hangt hij ook nog aan de kabel */ try { await this.open((await this.hid.getDevices()).filter(d => d !== e.device), true); } catch {} }); await this.open(await this.hid.getDevices(), true); } catch {}
  }
  // de knop. Geeft terug of het gelukt is
  async vraag() {
    if (!this.hid) return false; if (this.d) return true; this.zet('bezig'); let L; try { L = await this.hid.requestDevice({ filters: SOORT.map(productId => ({ vendorId: SONY, productId })) }); } catch (e) { this.zet(e?.name === 'SecurityError' ? 'muis' : 'geen'); return false; }
    if (!L?.length) { this.zet('geen'); return false; } return this.open(L);
  }
  // stil = vanzelf geprobeerd: lukt het niet, dan zeggen we niets
  async open(L, stil) {
    const d = L.find(d => d.vendorId === SONY && SOORT.includes(d.productId) && (uitgaand(d, BLUETOOTH) || uitgaand(d, KABEL))); if (!d) { if (!stil && this.st !== 'los') this.zet('geen'); return false; }
    try { if (!d.opened) await d.open(); } catch { this.zet(stil ? 'los' : 'dicht'); return false; } if (this.d) return true; /* intussen al gelukt */
    this.schoon(); this.bt = !!uitgaand(d, BLUETOOTH); const r = uitgaand(d, KABEL); this.lang = (r?.items || []).reduce((n, i) => n + (i.reportSize || 0) * (i.reportCount || 0) / 8, 0) || 47; this.d = d; d.addEventListener?.('inputreport', this.hoor); this.trekker.nieuw(); this.vuil = L2 | TRIL; this.stuur(); /* meteen iets sturen: dan praat hij via bluetooth voluit */ this.zet('aan'); return true;
  }
  weg() { const d = this.d; this.d = null; this.schoon(); this.trekker.nieuw(); this.trekker.hoog = false; if (d) { d.removeEventListener?.('inputreport', this.hoor); try { d.close?.()?.catch?.(() => {}); } catch {} } this.zet('los'); }
  // ---- wat hij ons stuurt ----
  binnen(e) { if (!this.d || e.device && e.device !== this.d) return; const v = e.data, t = leesRapport(this.bt, e.reportId, new Uint8Array(v.buffer, v.byteOffset, v.byteLength), this.g); if (!t) return; this.taal = t; this.gehoord = nu(); }
  // de controller zoals de browser hem ook geeft, of niets als we hem nog niet gehoord hebben. Zwijgt hij ineens, dan is er niets ingedrukt (kort: dan vragen we het liever aan de browser, die verstaat hem dan nog)
  get pad() { if (!this.d || !this.taal) return null; return nu() - this.gehoord < STIL ? this.g : this.taal === 'lang' ? this.rust : null; }
  // ---- wat wij hem sturen ----
  // steeds een bericht tegelijk, met alleen wat er veranderd is. Verandert er onderweg weer iets, dan gaat daarna meteen het nieuwste: er komt nooit een rij te staan
  bericht() { const v = this.vuil; this.vuil = 0; return rapport(this.bt, { trigger: v & L2 ? this.l2 : null, tril: v & TRIL ? this.m : null }, { nr: this.nr++, lang: this.lang }); }
  async stuur() {
    const d = this.d; if (!d || this.bezig || !this.vuil || this.t0 - this.missT < OPNIEUW && this.t0 >= this.missT) return; this.bezig = true;
    while (this.d === d && this.vuil) { try { await d.sendReport(this.bt ? BLUETOOTH : KABEL, this.bericht()); if (this.d === d) { this.mis = 0; if (this.stom) { this.stom = false; this.anders?.(); } } } catch { if (this.d !== d) return; this.vuil = L2 | TRIL; this.missT = this.t0; if (++this.mis > 2) { if (nu() - this.gehoord > STIL) { this.weg(); return; } if (!this.stom) { this.stom = true; this.anders?.(); } /* de knoppen doen het nog: die houden we */ } break; } }
    if (this.d === d) this.bezig = false;
  }
  zetM(z, l) { if (this.m[0] === z && this.m[1] === l) return; this.m = [z, l]; this.vuil |= TRIL; this.stuur(); }
  // trillen, zoals playEffect van de browser: z = de zware motor, l = de lichte. Geeft terug of dit onze controller is
  tril(z, l, ms) { if (!this.d) return false; clearTimeout(this.klok); this.zetM(z, l); this.klok = setTimeout(() => this.zetM(0, 0), ms); return true; }
  stil() { if (!this.d) return; clearTimeout(this.klok); this.zetM(0, 0); }
  // elk beeld. t = tellen, v = hoe diep L2 is, mag = de haak kan nu
  stap(t, v, mag) { const dt = Math.min(.1, Math.max(0, t - this.t0)); this.t0 = t; if (!this.d) return; this.trekker.stap(dt, v, mag); if (this.vuil) this.stuur(); }
  // waar de haak schiet, of niets als L2 gewoon is
  get grens() { return this.d && !this.stom ? this.trekker.grens : null; }
  proef() { this.trekker.proef(); }
  // het spel stopt of de pagina gaat dicht: alles meteen stil en L2 weer gewoon, zonder op iets te wachten
  uit() { const d = this.d; if (!d) return; clearTimeout(this.klok); this.trekker.proefT = 0; this.trekker.st = 'licht'; this.l2 = LICHT; this.m = [0, 0]; this.vuil = L2 | TRIL; try { d.sendReport(this.bt ? BLUETOOTH : KABEL, this.bericht())?.catch?.(() => {}); } catch {} }
}
