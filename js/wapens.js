// Zijn wapens. Een nieuw wapen erbij is een regel in deze lijst: het wiel verdeelt de vakken vanzelf, de eerste ligt links en de rest volgt met de klok mee.
// De plaatjes zijn neonbuizen, zoals de borden in de steeg: buis = [pad, dikte], in een vak van -60 tot 60. Een dicht pad (Z) is van binnen donker glas en dekt wat eronder ligt. kleur = het licht, glas = licht en donker van het glas
// maat = hoe groot, lang = het ligt schuin langs de rand van het wiel in plaats van rechtop, vonk = een lichtend bolletje. Hoe het getekend wordt staat in wiel.js
export const WAPENS = [
  { id: 'vuisten', naam: 'Fists', kleur: '#ff8a3c', glas: ['#6a3312', '#1c0c05'], maat: 1.14, buis: [['M-15 17-17 36H16L15 17Z', 3.4], ['M-26-3C-27 8-24 16-15 21H14C22 16 26 8 26-6V-14H-26Z', 3.8], ['M-26-18Q-26-28-20-28-13-28-13-19V-3Q-13 3-19.500 3-26 3-26-3Z', 3.8], ['M-13-23Q-13-34-6.500-34 0-34 0-24V-3Q0 3-6.500 3-13 3-13-3Z', 3.8], ['M0-23Q0-33 6.500-33 13-33 13-23V-3Q13 3 6.500 3 0 3 0-3Z', 3.8], ['M13-18Q13-28 19.500-28 26-28 26-18V-4Q26 2 19.500 2 13 2 13-4Z', 3.8], ['M-27 2C-20-1-8 2 2 3Q9 4 8 10 7 15 0 14.500C-7 14-12 14-15 18-22 17-27 11-27 2Z', 3.8], ['M-17 27H16', 2.6]] }, /* pols, hand, vier vingers, zijn duim eroverheen, en de band van zijn handschoen */
  { id: 'zwaard', naam: 'Sword', kleur: '#ffc53d', glas: ['#5a420f', '#1a1206'], maat: 1.04, lang: true, buis: [['M0-62 8-49V20H-8V-49Z', 3.8], ['M0-50V14', 2.2], ['M-25 13-20 25Q0 30 20 25L25 13Q12 19 0 19-12 19-25 13Z', 3.8], ['M-4.500 28H4.500V46H-4.500Z', 3.4], ['M0 45 7 52 0 59-7 52Z', 3.4]] },
  { id: 'bom', naam: 'Stun bomb', kleur: '#35f0d8', glas: ['#12695d', '#051512'], maat: 1.08, vonk: [16, -44], buis: [['M-29 7A29 29 0 1 0 29 7 29 29 0 1 0-29 7Z', 4], ['M-28.500 1Q0 15 28.500 1V13Q0 28-28.500 13Z', 3.6], ['M-10-21Q0-15 10-21L9-31Q0-26-9-31Z', 3.4], ['M-9-31Q0-36 9-31 0-26-9-31Z', 2.6], ['M1-33Q4-44 14-44', 3], ['M-20-6Q-15-15-6-18', 2.6]] } /* de band en de hals lopen rond, en links boven glimt hij: zo is het een bol. Geen echt wapen in zijn hand maar iets wat hij even pakt: stunbom.js. Staat er alleen als hij hem heeft */
];
export const WISSEL = { T: .34, pak: .15 }; // zo lang duurt het wisselen, en dan is zijn hand bij zijn riem
export const WapenRegels = {
  // midden in een aanval, hangend aan het zwaard of met iets aan het touw: dan wacht hij tot dat klaar is. Aan een ring kan het wel
  wapenVrij() { const h = this.haak; return !this.slag && !this.steek && !this.aanval && !this.klap && (!h || h.st === 'mis' || h.st === 'vast' && h.soort === 'punt'); },
  stapWapen(dt, i) {
    this.wapenT = Math.max(0, (this.wapenT || 0) - dt); if (i.wapen1 && !this.bomKies(i.wapen1)) { const nu = this.wapenWil || this.wapen, wil = i.wapen1 === 'vorig' ? (nu !== this.wapen ? this.wapen : this.wapenVorig && this.wapenVorig !== this.wapen ? this.wapenVorig : WAPENS.find(w => w.id !== this.wapen).id) : i.wapen1; this.wapenWil = wil === this.wapen ? null : wil; }
    if (this.wapenWil && this.wapenT <= 0 && this.wapenVrij()) { this.wapenVorig = this.wapen; this.wapen = this.wapenWil; this.wapenWil = null; this.wapenT = WISSEL.T; this.ev.push({ t: 'wapen', naar: this.wapen }); }
  }
};
