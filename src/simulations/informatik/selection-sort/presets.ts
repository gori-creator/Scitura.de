import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'self', label: L('Minimum suchen: 5 verdeckte Karten', 'Find the minimum: 5 covered cards'), values: val({ mode: 'selbst', hn: 5, hs: 1, hc: true, hz: '' }) },
  { id: 'steps', label: L('Schritt für Schritt: 5 Werte umgekehrt', 'Step by step: 5 values in reverse'), values: val({ mode: 'schritt', inp: 'reversed', n: 5, st: '0' }) },
  { id: 'steps-sorted', label: L('Schon sortiert: kein Tausch', 'Already sorted: no swap'), values: val({ mode: 'schritt', inp: 'sorted', n: 6, st: '0' }) },
  { id: 'few', label: L('Viele Vergleiche, wenige Tausche', 'Many comparisons, few swaps'), values: val({ mode: 'wenig', ak: 'reversed', an: 12 }) },
  { id: 'few-sorted', label: L('Sortiert: gleich viele Vergleiche', 'Sorted: just as many comparisons'), values: val({ mode: 'wenig', ak: 'sorted', an: 12 }) },
  { id: 'unstable', label: L('Drei Werte genügen: nicht stabil', 'Three values are enough: not stable'), values: val({ mode: 'stabil', sb: 'klein', sh: false, sv: '' }) },
  { id: 'unstable5', label: L('Der Sprung über den Zwilling', 'The jump over the twin'), values: val({ mode: 'stabil', sb: 'fuenf', sh: false, sv: '' }) },
  { id: 'shift', label: L('Einschieben: stabil, aber mehr Bewegung', 'Inserting: stable but more moves'), values: val({ mode: 'stabil', sb: 'fuenf', sh: true, sv: '' }) },
  { id: 'bug-zero', label: L('Fehler: Start mit m = 0', 'Fault: start with m = 0'), values: val({ mode: 'fehler', fb: 'null', fv: '' }) },
  { id: 'bug-level', label: L('Fehler: Tausch in der Schleife', 'Fault: swap inside the loop'), values: val({ mode: 'fehler', fb: 'ebene', fv: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
