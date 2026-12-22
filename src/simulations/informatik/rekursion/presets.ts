import { txt as L } from './programs';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'stack', label: L('Fakultät: voller Stapel', 'Factorial: full stack'), values: val({ mode: 'stapel', pr: 'fakt', pn: 4, ab: 'ok', st: '8' }) },
  { id: 'wave', label: L('Ausgabe vor und nach dem Aufruf', 'Output before and after the call'), values: val({ mode: 'stapel', pr: 'welle', pn: 4, ab: 'ok', st: '0' }) },
  { id: 'no-base', label: L('Ohne Abbruchbedingung', 'Without a base case'), values: val({ mode: 'stapel', pr: 'fakt', pn: 4, ab: 'ohne', st: '9999' }) },
  { id: 'gcd', label: L('Euclidean Algorithm', 'Euclidean Algorithm'), values: val({ mode: 'stapel', pr: 'ggt', pa: 48, pb: 18, st: '0' }) },
  { id: 'word', label: L('Wort umdrehen', 'Reverse a word'), values: val({ mode: 'stapel', pr: 'wort', pt: 'REGAL', st: '0' }) },
  { id: 'fib', label: L('Fibonacci: Aufrufbaum', 'Fibonacci: call tree'), values: val({ mode: 'baum', bp: 'fib', bn: 5, mm: false, bs: '9999' }) },
  { id: 'fib-memo', label: L('Fibonacci mit Merken', 'Fibonacci with memory'), values: val({ mode: 'baum', bp: 'fib', bn: 7, mm: true, bs: '9999' }) },
  { id: 'paths', label: L('Wege im Gitter', 'Paths in a grid'), values: val({ mode: 'baum', bp: 'wege', ba: 3, bb: 2, mm: false, bs: '9999' }) },
  { id: 'hanoi', label: L('Tower of Hanoi: 3 Scheiben', 'Tower of Hanoi: 3 discs'), values: val({ mode: 'hanoi', hm: 'zeigen', hn: 3, hs: '4' }) },
  { id: 'hanoi-self', label: L('Tower of Hanoi: selbst spielen', 'Tower of Hanoi: play yourself'), values: val({ mode: 'hanoi', hm: 'selbst', hn: 3, hz: '' }) },
  { id: 'tree', label: L('Grafik: Baum', 'Drawing: tree'), values: val({ mode: 'grafik', gf: 'baum', gt: 7, gw: 25, gq: 0.7, gc: 'tiefe', gs: '100' }) },
  { id: 'flake', label: L('Grafik: Koch-Schneeflocke', 'Drawing: Koch snowflake'), values: val({ mode: 'grafik', gf: 'flocke', gt: 3, gc: 'teil', gs: '100' }) },
  { id: 'sierpinski', label: L('Grafik: Sierpinski-Dreieck', 'Drawing: Sierpinski triangle'), values: val({ mode: 'grafik', gf: 'dreieck', gt: 4, gc: 'teil', gs: '100' }) },
  { id: 'compare', label: L('Fakultät mit Schleife', 'Factorial with a loop'), values: val({ mode: 'vergleich', ip: 'fakt', in: 5, is: '9999' }) },
  { id: 'compare-fib', label: L('Fibonacci mit Schleife', 'Fibonacci with a loop'), values: val({ mode: 'vergleich', ip: 'fib', in: 5, is: '0' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
