import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'merge', label: L('Merge Sort: 8 Werte', 'Merge Sort: 8 values'), values: val({ mode: 'merge', ei: 'zufall', en: 8, se: 1, ms: '0' }) },
  { id: 'merge-last', label: L('Merge Sort: letztes Mischen', 'Merge Sort: last merge'), values: val({ mode: 'merge', ei: 'zufall', en: 8, se: 1, ms: '40' }) },
  { id: 'merge-stable', label: L('Merge Sort: gleiche Werte', 'Merge Sort: equal values'), values: val({ mode: 'merge', ei: 'gleich', en: 6, se: 2, ms: '0' }) },
  { id: 'quick', label: L('Quicksort: 8 Werte', 'Quicksort: 8 values'), values: val({ mode: 'quick', ei: 'zufall', en: 8, se: 1, pv: 'letztes', qs: '0' }) },
  { id: 'quick-sorted', label: L('Quicksort: schon sortiert', 'Quicksort: already sorted'), values: val({ mode: 'quick', ei: 'sortiert', en: 8, pv: 'letztes', qs: '9999' }) },
  { id: 'quick-middle', label: L('Quicksort: Pivot in der Mitte', 'Quicksort: pivot in the middle'), values: val({ mode: 'quick', ei: 'sortiert', en: 7, pv: 'mitte', qs: '9999' }) },
  { id: 'shape-bad', label: L('Schlechtester Fall', 'Worst case'), values: val({ mode: 'pivot', pi: 'sortiert', pn: '63', pv: 'letztes' }) },
  { id: 'shape-random', label: L('Zufälliger Pivot', 'Random pivot'), values: val({ mode: 'pivot', pi: 'sortiert', pn: '63', pv: 'zufall' }) },
  { id: 'shape-equal', label: L('Viele gleiche Werte', 'Many equal values'), values: val({ mode: 'pivot', pi: 'gleich', pn: '63', pv: 'median' }) },
  { id: 'race', label: L('Rennen: zufällige Werte', 'Race: random values'), values: val({ mode: 'vergleich', vi: 'zufall', vn: '1024', pv: 'letztes', vt: '1000' }) },
  { id: 'race-sorted', label: L('Rennen: schon sortiert', 'Race: already sorted'), values: val({ mode: 'vergleich', vi: 'sortiert', vn: '1024', pv: 'letztes', vt: '1000' }) },
  { id: 'hand-merge', label: L('Selbst mischen', 'Merge yourself'), values: val({ mode: 'hand', hw: 'mischen', hn: 8, hs: 1, hz: '' }) },
  { id: 'hand-split', label: L('Selbst zerlegen', 'Partition yourself'), values: val({ mode: 'hand', hw: 'zerlegen', hn: 8, hs: 1, hz: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
