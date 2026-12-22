import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'self', label: L('Einmal aufteilen', 'Split once'), values: val({ mode: 'selbst', hw: 'teil', hn: 7, hs: 1, hz: '' }) },
  { id: 'self-twin', label: L('Karte so groß wie der Pivot', 'Card equal to the pivot'), values: val({ mode: 'selbst', hw: 'teil', hn: 7, hs: 3, hz: '' }) },
  { id: 'self-all', label: L('Ganze Liste von Hand', 'Whole list by hand'), values: val({ mode: 'selbst', hw: 'ganz', hn: 6, hs: 2, hz: '' }) },
  { id: 'steps', label: L('Schritt für Schritt: 8 Werte', 'Step by step: 8 values'), values: val({ mode: 'schritt', inp: 'random', n: 8, sd: 2, rl: 'letztes', st: '0' }) },
  { id: 'steps-stable', label: L('Gleiche Werte: nicht stabil', 'Equal values: not stable'), values: val({ mode: 'schritt', inp: 'eigene', ew: '3 3 1 2', rl: 'letztes', st: '0' }) },
  { id: 'tree', label: L('Baum mit 8 Werten', 'Tree with 8 values'), values: val({ mode: 'baum', ti: 'random', tn: 8, ts: 1, tp: 'letztes', tv: 'vor', tk: 1 }) },
  { id: 'tree-worst', label: L('Baum einer sortierten Liste', 'Tree of a sorted list'), values: val({ mode: 'baum', ti: 'sorted', tn: 7, tp: 'letztes', tv: 'teil', tk: 1 }) },
  { id: 'pivot-worst', label: L('Schlechtester Fall: schon sortiert', 'Worst case: already sorted'), values: val({ mode: 'pivot', pi: 'sorted', pn: '31', pr: 'letztes' }) },
  { id: 'pivot-best', label: L('Bester Fall: mittleres Element', 'Best case: middle element'), values: val({ mode: 'pivot', pi: 'sorted', pn: '31', pr: 'mitte' }) },
  { id: 'pivot-equal', label: L('Viele gleiche Werte', 'Many equal values'), values: val({ mode: 'pivot', pi: 'duplicates', pn: '63', ps: 1, pr: 'median' }) },
  { id: 'bug-half', label: L('Fehler: eine Seite bleibt liegen', 'Fault: one side is left out'), values: val({ mode: 'fehler', fb: 'haelfte', fv: '' }) },
  { id: 'bug-endless', label: L('Fehler: Teile ohne Ende', 'Fault: parts without end'), values: val({ mode: 'fehler', fb: 'endlos', fv: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
