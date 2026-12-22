import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'three', label: L('Euclidean Algorithm dreimal', 'Euclidean algorithm three times'), values: val({ mode: 'formen', fa: 'euclid', fp: '0' }) },
  { id: 'branch', label: L('Eine Verzweigung', 'A branch'), values: val({ mode: 'formen', fa: 'fahrkarte', fp: '2' }) },
  { id: 'loop', label: L('Eine Schleife', 'A loop'), values: val({ mode: 'formen', fa: 'countdown', fp: '2' }) },
  { id: 'run', label: L('Größter gemeinsamer Teiler', 'Greatest common divisor'), values: val({ mode: 'ablauf', fa: 'euclid', ea: 12, eb: 8, as: '0', fd: 'struktogramm' }) },
  { id: 'border', label: L('Fahrkarte mit genau 14', 'Ticket at exactly 14'), values: val({ mode: 'ablauf', fa: 'fahrkarte', ea: 14, as: '2', fd: 'pap' }) },
  { id: 'collatz', label: L('Collatz-Folge ab 6', 'Collatz sequence from 6'), values: val({ mode: 'ablauf', fa: 'collatz', ea: 6, as: '0', fd: 'pap' }) },
  { id: 'build', label: L('Bauen: Fahrkarte', 'Building: ticket'), values: val({ mode: 'bauen', bn: 2, bb: '', bm: '0', bt: '' }) },
  { id: 'subtotals', label: L('Fehler: Zwischensummen', 'Mistake: subtotals'), values: val({ mode: 'bauen', bn: 4, bb: 'dc(ab)', bm: '4', bt: '1' }) },
  { id: 'swap', label: L('Fehler beim Tauschen', 'Mistake when swapping'), values: val({ mode: 'bauen', bn: 3, bb: 'adceb', bm: '5', bt: '1' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
