/** Beispiele: je Ansicht typische Fälle. */
const L = (de: string, en: string) => ({ de, en });
type Values = Record<string, string | number | boolean>;
const val = (values: Values) => values;
export const PRESETS = [
  { id: 'gleiter', label: L('Gleiter wandert', 'Glider on the move'), values: val({ mode: 'leben', mu: 'gleiter', ra: 'ring', n: 0 }) },
  { id: 'pulsar', label: L('Pulsar: Periode 3', 'Pulsar: period 3'), values: val({ mode: 'leben', mu: 'pulsar', ra: 'tot', n: 0 }) },
  { id: 'kanone', label: L('Gleiterkanone', 'Glider gun'), values: val({ mode: 'leben', mu: 'kanone', ra: 'tot', n: 0 }) },
  { id: 'fuenfer', label: L('Fünf Zellen, viel Unruhe', 'Five cells, a lot of turmoil'), values: val({ mode: 'leben', mu: 'fuenfer', ra: 'ring', n: 60 }) },
  { id: 'zelle', label: L('Lebt die Zelle weiter?', 'Does the cell stay alive?'), values: val({ mode: 'regel', nb: '010110010', gb: '3', gs: '23', rn: 0 }) },
  { id: 'saat', label: L('Andere Regel: Saat', 'Another rule: Seeds'), values: val({ mode: 'regel', nb: '010000010', gb: '2', gs: '', rn: 12 }) },
  { id: 'eigen', label: L('Sieben in einer Reihe', 'Seven in a row'), values: val({ mode: 'zeichnen', mz: '0000007f000000', zn: 0 }) },
  { id: 'r90', label: L('Regel 90: Dreiecke', 'Rule 90: triangles'), values: val({ mode: 'reihe', rr: 90, ls: 'eine', ln: 31 }) },
  { id: 'r30', label: L('Regel 30: sieht zufällig aus', 'Rule 30: looks random'), values: val({ mode: 'reihe', rr: 30, ls: 'eine', ln: 31 }) },
  { id: 'r110', label: L('Regel 110, zufälliger Start', 'Rule 110, random start'), values: val({ mode: 'reihe', rr: 110, ls: 'zufall', ln: 31 }) },
  { id: 'frei', label: L('Wenig Verkehr', 'Light traffic'), values: val({ mode: 'stau', sd: 40, st: 0 }) },
  { id: 'stau', label: L('Dichter Verkehr', 'Heavy traffic'), values: val({ mode: 'stau', sd: 70, st: 0 }) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
