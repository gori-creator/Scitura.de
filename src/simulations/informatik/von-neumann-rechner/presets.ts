import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;
const own = { pr: '', ei: '', st: '0' } as const;

export const PRESETS = [
  { id: 'build', label: L('Bauplan: Steuerwerk', 'Plan: control unit'), values: val({ mode: 'aufbau', tl: 'sw' }) },
  { id: 'build-bus', label: L('Bauplan: der Bus', 'Plan: the bus'), values: val({ mode: 'aufbau', tl: 'bus' }) },
  { id: 'cycle', label: L('Ein Befehl in Teilschritten', 'One instruction in small steps'), values: val({ ...own, mode: 'zyklus', bs: 'p1', st: '1' }) },
  { id: 'cycle-store', label: L('STORE: in den Speicher schreiben', 'STORE: write to memory'), values: val({ ...own, mode: 'zyklus', bs: 'p1', st: '19' }) },
  { id: 'cycle-jump', label: L('Ein Sprung ändert den Befehlszähler', 'A jump changes the program counter'), values: val({ ...own, mode: 'zyklus', bs: 'p2', st: '26' }) },
  { id: 'program', label: L('Zwei Zahlen addieren', 'Add two numbers'), values: val({ ...own, mode: 'programm', bs: 'p1', ed: false }) },
  { id: 'program-loop', label: L('Schleife: Summe 1 bis 5', 'Loop: sum of 1 to 5'), values: val({ ...own, mode: 'programm', bs: 'p4', ed: false }) },
  { id: 'program-branch', label: L('Verzweigung: die größere Zahl', 'Branch: the larger number'), values: val({ ...own, mode: 'programm', bs: 'p3', ed: false }) },
  { id: 'program-times', label: L('Malnehmen durch Addieren', 'Multiply by adding'), values: val({ ...own, mode: 'programm', bs: 'p5', ed: false }) },
  { id: 'program-edit', label: L('Programm selbst ändern', 'Change the program yourself'), values: val({ ...own, mode: 'programm', bs: 'p1', ed: true, zl: '1' }) },
  { id: 'program-endless', label: L('Endlosschleife', 'Endless loop'), values: val({ ...own, mode: 'programm', bs: 'p1', pr: 'LOAD #1 / a: ADD #1 / JMP a', ed: false }) },
  { id: 'program-error', label: L('Programm mit Fehler', 'Program with a mistake'), values: val({ ...own, mode: 'programm', bs: 'p1', pr: 'LOAD #5 / STORE #6 / HALT', ed: false }) },
  { id: 'memory', label: L('Eine Zelle, vier Lesarten', 'One cell, four readings'), values: val({ ...own, mode: 'speicher', bs: 'p1', ze: '0', nl: false }) },
  { id: 'memory-run', label: L('Daten werden als Befehl ausgeführt', 'Data are executed as an instruction'), values: val({ ...own, mode: 'speicher', bs: 'p6', ze: '3', nl: true }) },
  { id: 'memory-self', label: L('Ein Programm ändert sich selbst', 'A program changes itself'), values: val({ ...own, mode: 'speicher', bs: 'p7', ze: '0', nl: true }) },
  { id: 'race', label: L('Langsamer Speicher: der Flaschenhals', 'Slow memory: the bottleneck'), values: val({ ...own, mode: 'flaschenhals', bs: 'p4', zm: 4, zr: 1 }) },
  { id: 'race-same', label: L('Schneller Speicher: kein Unterschied', 'Fast memory: no difference'), values: val({ ...own, mode: 'flaschenhals', bs: 'p4', zm: 1, zr: 2 }) },
  { id: 'practice', label: L('Üben: Programm selbst schreiben', 'Practice: write a program yourself'), values: val({ mode: 'ueben', qn: 5, qa: '' }) },
];
