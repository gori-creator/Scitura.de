import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'self', label: L('Zwei Stapel mischen', 'Merge two piles'), values: val({ mode: 'selbst', hw: 'stapel', hn: 6, hs: 1, hz: '' }) },
  { id: 'self-twin', label: L('Stapel mit gleichen Karten', 'Piles with equal cards'), values: val({ mode: 'selbst', hw: 'stapel', hn: 6, hs: 3, hz: '' }) },
  { id: 'self-all', label: L('Ganze Liste von Hand', 'Whole list by hand'), values: val({ mode: 'selbst', hw: 'ganz', hn: 7, hs: 1, hz: '' }) },
  { id: 'steps', label: L('Schritt für Schritt: 8 Werte', 'Step by step: 8 values'), values: val({ mode: 'schritt', inp: 'random', n: 8, sd: 2, st: '0' }) },
  { id: 'steps-reversed', label: L('Umgekehrt sortiert', 'Sorted in reverse'), values: val({ mode: 'schritt', inp: 'reversed', n: 6, st: '0' }) },
  { id: 'tree', label: L('Baum mit 8 Werten', 'Tree with 8 values'), values: val({ mode: 'baum', tn: 8, ts: 1, tv: 'vor', tk: 1 }) },
  { id: 'tree-odd', label: L('Baum mit 11 Werten, nach dem Mischen', 'Tree with 11 values, after merging'), values: val({ mode: 'baum', tn: 11, ts: 2, tv: 'nach', tk: 5 }) },
  { id: 'cost', label: L('Aufwand: 16 zufällige Werte', 'Cost: 16 random values'), values: val({ mode: 'aufwand', ak: 'random', an: 16, as: 1 }) },
  { id: 'cost-sorted', label: L('Aufwand: schon sortiert', 'Cost: already sorted'), values: val({ mode: 'aufwand', ak: 'sorted', an: 16 }) },
  { id: 'bug-merge', label: L('Fehler: ein Rest geht verloren', 'Fault: a rest gets lost'), values: val({ mode: 'fehler', fb: 'rest', fv: '' }) },
  { id: 'bug-endless', label: L('Fehler: Teile ohne Ende', 'Fault: parts without end'), values: val({ mode: 'fehler', fb: 'endlos', fv: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
