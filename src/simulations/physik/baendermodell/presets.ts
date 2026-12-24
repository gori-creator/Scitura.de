const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'atom', label: L('Ein einzelnes Atom', 'A single atom'), values: val({ mode: 'bildung', na: 1, d: 1, z: '1' }) },
  { id: 'six', label: L('Sechs Atome: sechs Niveaus', 'Six atoms: six levels'), values: val({ mode: 'bildung', na: 6, d: 1, z: '1' }) },
  { id: 'crystal', label: L('40 Atome, Band 1 halb voll', '40 atoms, band 1 half full'), values: val({ mode: 'bildung', na: 40, d: 1, z: '1' }) },
  { id: 'fullgap', label: L('Zwei Elektronen je Atom: Lücke', 'Two electrons per atom: gap'), values: val({ mode: 'bildung', na: 20, d: 1.3, z: '2' }) },
  { id: 'overlap', label: L('Zusammendrücken: Bänder überlappen', 'Squeezing: bands overlap'), values: val({ mode: 'bildung', na: 20, d: 0.8, z: '2' }) },
  { id: 'mg', label: L('Magnesium leitet trotzdem', 'Magnesium conducts anyway'), values: val({ mode: 'stoffe', st: 'mg', grenze: true }) },
  { id: 'silicon', label: L('Silizium: kleine Lücke', 'Silicon: small gap'), values: val({ mode: 'stoffe', st: 'si', grenze: true }) },
  { id: 'diamond', label: L('Diamant: große Lücke', 'Diamond: large gap'), values: val({ mode: 'stoffe', st: 'diamant', grenze: true }) },
  { id: 'fermimetal', label: L('Fermi-Stufe bei 300 K', 'Fermi step at 300 K'), values: val({ mode: 'besetzung', bm: 'metall', t: 300, de: 0.05 }) },
  { id: 'fermizero', label: L('0 K: scharfe Stufe', '0 K: sharp step'), values: val({ mode: 'besetzung', bm: 'metall', t: 0, de: 0 }) },
  { id: 'sipairs', label: L('Silizium bei 600 K', 'Silicon at 600 K'), values: val({ mode: 'besetzung', bm: 'halb', sm: 'si', t: 600 }) },
  { id: 'gecold', label: L('Germanium bei 300 K', 'Germanium at 300 K'), values: val({ mode: 'besetzung', bm: 'halb', sm: 'ge', t: 300 }) },
  { id: 'warm', label: L('Warm: Metall rauf, Silizium runter', 'Warm: metal up, silicon down'), values: val({ mode: 'widerstand', wm: 'stoffe', t: 350, gitter: false }) },
  { id: 'lattice', label: L('Gitterbild: gleich viele Elektronen', 'Lattice picture: same number of electrons'), values: val({ mode: 'widerstand', wm: 'stoffe', t: 550, gitter: true }) },
  { id: 'sensors', label: L('Messfühler Pt100 und NTC', 'Sensors Pt100 and NTC'), values: val({ mode: 'widerstand', wm: 'fuehler', th: 60, gitter: false }) },
  { id: 'glass', label: L('Sichtbares Licht durch Diamant', 'Visible light through diamond'), values: val({ mode: 'licht', lr: 'absorb', lm: 'diamant', nm: 550 }) },
  { id: 'sisun', label: L('Sonnenlicht in Silizium', 'Sunlight in silicon'), values: val({ mode: 'licht', lr: 'absorb', lm: 'si', nm: 600 }) },
  { id: 'cds', label: L('Gelbes Cadmiumsulfid', 'Yellow cadmium sulfide'), values: val({ mode: 'licht', lr: 'absorb', lm: 'cds', nm: 450 }) },
  { id: 'blueled', label: L('Blaue Leuchtdiode', 'Blue LED'), values: val({ mode: 'licht', lr: 'led', ld: 'blue' }) },
  { id: 'remote', label: L('Infrarot-LED der Fernbedienung', 'Infrared LED of a remote'), values: val({ mode: 'licht', lr: 'led', ld: 'ir' }) },
  { id: 'lead', label: L('Blei unter 7,2 K', 'Lead below 7.2 K'), values: val({ mode: 'supra', sv: 'kurve', sl: 'pb', ts: 5 }) },
  { id: 'meissner', label: L('Meißner gegen idealen Leiter', 'Meissner versus ideal conductor'), values: val({ mode: 'supra', sv: 'feld', sl: 'nb', ts: 4, vg: true }) },
  { id: 'float', label: L('YBCO im Stickstoffbad', 'YBCO in a nitrogen bath'), values: val({ mode: 'supra', sv: 'schweben', sl: 'ybco', th: 77 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
