import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'read', label: L('Lesen mit Index', 'Reading with an index'), values: val({ mode: 'feld', fp: 'lesen', fn: 6, fe: '', fi: 2, fs: '0' }) },
  { id: 'error', label: L('Index zu groß', 'Index too large'), values: val({ mode: 'feld', fp: 'lesen', fn: 6, fe: '', fi: 6, fs: '0' }) },
  { id: 'sum', label: L('Summe', 'Sum'), values: val({ mode: 'feld', fp: 'summe', fe: '4, 7, 1, 5', fs: '0' }) },
  { id: 'min', label: L('Minimum', 'Minimum'), values: val({ mode: 'feld', fp: 'minimum', fe: '31, 18, 42, 9, 27, 14', fs: '0' }) },
  { id: 'search', label: L('Linear Search', 'Linear Search'), values: val({ mode: 'feld', fp: 'suche', fe: '31, 18, 42, 9, 27, 14', fw: 9, fs: '0' }) },
  { id: 'insert', label: L('Im Feld einfügen', 'Insert into the array'), values: val({ mode: 'schieben', so: 'ein', sn: 6, sp: 2, sg: '', sm: '' }) },
  { id: 'delete', label: L('Im Feld löschen', 'Delete from the array'), values: val({ mode: 'schieben', so: 'aus', sn: 6, sp: 2, sg: '', sm: '' }) },
  { id: 'link', label: L('Knoten einfügen', 'Insert a node'), values: val({ mode: 'zeiger', zo: 'mitte', zn: 4, zk: 1, zm: '' }) },
  { id: 'lost', label: L('Rest der Liste verloren', 'Rest of the list lost'), values: val({ mode: 'zeiger', zo: 'mitte', zn: 4, zk: 1, zm: 'a' }) },
  { id: 'unlink', label: L('Knoten löschen', 'Delete a node'), values: val({ mode: 'zeiger', zo: 'weg', zn: 4, zk: 1, zm: '' }) },
  { id: 'memory-field', label: L('Feld im Speicher', 'Array in memory'), values: val({ mode: 'speicher', mv: 'feld', mn: 7, mi: 5, mt: '', mk: '0' }) },
  { id: 'memory-list', label: L('Liste im Speicher', 'List in memory'), values: val({ mode: 'speicher', mv: 'liste', mn: 6, mi: 3, mt: '', mk: '0' }) },
  { id: 'compare', label: L('Feld gegen Liste, n = 1000', 'Array against list, n = 1000'), values: val({ mode: 'vergleich', vj: 'lesen', vn: '1000', vg: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
