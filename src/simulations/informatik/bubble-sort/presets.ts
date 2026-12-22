import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'self', label: L('Selbst tauschen: 5 Werte', 'Swap yourself: 5 values'), values: val({ mode: 'selbst', hn: 5, hs: 1, hz: '' }) },
  { id: 'steps', label: L('Schritt für Schritt: 5 Werte umgekehrt', 'Step by step: 5 values in reverse'), values: val({ mode: 'schritt', inp: 'reversed', n: 5, ab: false, st: '0' }) },
  { id: 'steps-stop', label: L('Schon sortiert, mit Abbruch', 'Already sorted, early exit'), values: val({ mode: 'schritt', inp: 'sorted', n: 6, ab: true, st: '0' }) },
  { id: 'equal', label: L('Gleiche Werte bleiben in Reihenfolge', 'Equal values keep their order'), values: val({ mode: 'schritt', inp: 'duplicates', n: 7, sd: 7, ab: false, vs: 'cards', st: '999' }) },
  { id: 'path-max', label: L('Weg des größten Werts', 'Path of the largest value'), values: val({ mode: 'lauf', inp: 'eigene', ew: '9 4 7 2 8 5 3 1', ab: false, fo: '0' }) },
  { id: 'path-min', label: L('Weg des kleinsten Werts', 'Path of the smallest value'), values: val({ mode: 'lauf', inp: 'eigene', ew: '2 3 4 5 6 7 8 1', ab: true, fo: '7' }) },
  { id: 'cost', label: L('Aufwand ohne Abbruch', 'Cost without early exit'), values: val({ mode: 'aufwand', ak: 'sorted', an: 10, ab: false }) },
  { id: 'cost-stop', label: L('Aufwand mit Abbruch', 'Cost with early exit'), values: val({ mode: 'aufwand', ak: 'nearly', an: 10, as: 1, ab: true }) },
  { id: 'cost-worst', label: L('Umgekehrt: Abbruch hilft nicht', 'Reversed: early exit does not help'), values: val({ mode: 'aufwand', ak: 'reversed', an: 10, ab: true }) },
  { id: 'bug-swap', label: L('Fehler beim Tauschen', 'Fault in swapping'), values: val({ mode: 'fehler', fb: 'tausch', fv: '' }) },
  { id: 'bug-index', label: L('Fehler in der Schleife', 'Fault in the loop'), values: val({ mode: 'fehler', fb: 'grenze', fv: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
