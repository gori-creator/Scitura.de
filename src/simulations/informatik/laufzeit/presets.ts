import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'loop', label: L('Eine Schleife', 'One loop'), values: val({ mode: 'zaehlen', zp: 'schleife', zn: 8, zg: '' }) },
  { id: 'two', label: L('Zwei Schleifen hintereinander', 'Two loops in a row'), values: val({ mode: 'zaehlen', zp: 'zwei', zn: 8, zg: '' }) },
  { id: 'nested', label: L('Schleife in der Schleife', 'Loop inside a loop'), values: val({ mode: 'zaehlen', zp: 'doppelt', zn: 8, zg: '' }) },
  { id: 'halving', label: L('Immer wieder halbieren', 'Halving again and again'), values: val({ mode: 'zaehlen', zp: 'halb', zn: 16, zg: '' }) },
  { id: 'choices', label: L('Alle Auswahlen', 'All selections'), values: val({ mode: 'zaehlen', zp: 'auswahl', zk: 6, zg: '' }) },
  { id: 'timing', label: L('Zeit messen: Paare', 'Measure time: pairs'), values: val({ mode: 'messen', mp: 'paare' }) },
  { id: 'cross', label: L('100 · n gegen n²', '100 · n against n²'), values: val({ mode: 'wachstum', wa: 'n', wf: 100, wb: 'n2', wg: 1, ws: '200', wn: 50, wl: false }) },
  { id: 'explode', label: L('n² gegen 2ⁿ', 'n² against 2ⁿ'), values: val({ mode: 'wachstum', wa: 'n2', wf: 1, wb: '2n', wg: 1, ws: '10', wn: 8, wl: false }) },
  { id: 'second', label: L('Was geht in einer Sekunde?', 'What fits into one second?'), values: val({ mode: 'sekunde', sv: 'groesse', sp: '9', st: 's', sf: '1' }) },
  { id: 'faster', label: L('1000-mal so schneller Rechner', 'Computer 1000 times as fast'), values: val({ mode: 'sekunde', sv: 'groesse', sp: '9', st: 's', sf: '1000' }) },
  { id: 'wait', label: L('Wie lange bei n = 100?', 'How long for n = 100?'), values: val({ mode: 'sekunde', sv: 'dauer', sp: '9', sn: '100', sf: '1' }) },
  { id: 'case-linear', label: L('Drei Fälle: Linear Search', 'Three cases: Linear Search'), values: val({ mode: 'faelle', fa: 'linear', fn: 8, fk: '0' }) },
  { id: 'case-insertion', label: L('Drei Fälle: Insertion Sort', 'Three cases: Insertion Sort'), values: val({ mode: 'faelle', fa: 'insertion', fs: 5, fk: '0' }) },
  { id: 'bound-ok', label: L('3 · n² + 5 · n + 10 ist O(n²)', '3 · n² + 5 · n + 10 is O(n²)'), values: val({ mode: 'schranke', oa: 3, ob: 5, oc: 10, og: 'n2', of: 4, om: 7 }) },
  { id: 'bound-no', label: L('n² ist nicht O(n)', 'n² is not O(n)'), values: val({ mode: 'schranke', oa: 1, ob: 0, oc: 0, og: 'n', of: 20, om: 1 }) },
  { id: 'boxes', label: L('Kisten auswählen', 'Choose boxes'), values: val({ mode: 'pnp', pn: 6, ps: 1, pl: true, pz: '0' }) },
  { id: 'boxes-none', label: L('Gibt es keine Lösung?', 'Is there no solution?'), values: val({ mode: 'pnp', pn: 6, ps: 2, pl: false, pz: '0' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
