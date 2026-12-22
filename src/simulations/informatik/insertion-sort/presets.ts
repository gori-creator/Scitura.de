import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'self', label: L('Einsortieren: 5 Karten', 'Sorting in: 5 cards'), values: val({ mode: 'selbst', hn: 5, hs: 1, hz: '' }) },
  { id: 'self-twin', label: L('Mit zwei gleichen Karten', 'With two equal cards'), values: val({ mode: 'selbst', hn: 6, hs: 3, hz: '' }) },
  { id: 'steps', label: L('Schritt für Schritt: 5 Werte umgekehrt', 'Step by step: 5 values in reverse'), values: val({ mode: 'schritt', inp: 'reversed', n: 5, st: '0' }) },
  { id: 'steps-sorted', label: L('Schon sortiert: nichts wird verschoben', 'Already sorted: nothing is shifted'), values: val({ mode: 'schritt', inp: 'sorted', n: 6, st: '0' }) },
  { id: 'almost', label: L('Fast sortiert: 10 % Unordnung', 'Almost sorted: 10% disorder'), values: val({ mode: 'fast', fd: 10, fn: 12, fs: 1 }) },
  { id: 'messy', label: L('Große Unordnung: 80 %', 'Great disorder: 80%'), values: val({ mode: 'fast', fd: 80, fn: 12, fs: 1 }) },
  { id: 'best', label: L('Günstigster Fall: sortiert', 'Best case: sorted'), values: val({ mode: 'aufwand', ak: 'sorted', an: 12 }) },
  { id: 'worst', label: L('Ungünstigster Fall: umgekehrt', 'Worst case: reversed'), values: val({ mode: 'aufwand', ak: 'reversed', an: 12 }) },
  { id: 'bug-edge', label: L('Fehler: über den Rand', 'Fault: over the edge'), values: val({ mode: 'fehler', fb: 'grenze', fv: '' }) },
  { id: 'bug-endless', label: L('Fehler: Schleife ohne Ende', 'Fault: loop without end'), values: val({ mode: 'fehler', fb: 'endlos', fv: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
