import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'drink', label: L('Getränk mit zwei Münzen', 'A drink with two coins'), values: val({ mode: 'getraenk', pr: '150', ev: 'ba' }) },
  { id: 'change', label: L('Rückgeld: 2 € für 1,50 €', 'Change: €2 for €1.50'), values: val({ mode: 'getraenk', pr: '150', ev: 'c' }) },
  { id: 'cancel', label: L('Abbruch gibt das Guthaben zurück', 'Cancel returns the credit'), values: val({ mode: 'getraenk', pr: '200', ev: 'abr' }) },
  { id: 'same-state', label: L('Gleicher Zustand, andere Münzen', 'Same state, different coins'), values: val({ mode: 'getraenk', pr: '150', ev: 'aaaaa' }) },
  { id: 'lights', label: L('Ampel: Taster und drei Takte', 'Lights: button and three ticks'), values: val({ mode: 'ampel', ae: 'TZZZ', mr: false }) },
  { id: 'moore', label: L('Ampel als Moore-Automat', 'Lights as a Moore machine'), values: val({ mode: 'ampel', ae: 'TZ', mr: true }) },
  { id: 'parity', label: L('Paritätsbit zu 1101', 'Parity bit for 1101'), values: val({ mode: 'tafel', bm: 'paritaet', w: '1101' }) },
  { id: 'inverter', label: L('Bit-Invertierer', 'Bit inverter'), values: val({ mode: 'tafel', bm: 'invert', w: '10110' }) },
  { id: 'second', label: L('Jedes zweite Zeichen', 'Every second symbol'), values: val({ mode: 'tafel', bm: 'zweite', w: 'abbaab' }) },
  { id: 'delay', label: L('Verzögerung um einen Takt', 'Delay by one step'), values: val({ mode: 'tafel', bm: 'schieben', w: '1101' }) },
  { id: 'adder', label: L('Serienaddierer: 3 + 1', 'Serial adder: 3 + 1'), values: val({ mode: 'tafel', bm: 'addierer', w: '320' }) },
  { id: 'build-parity', label: L('Entwerfen: Paritätsbit', 'Design: parity bit'), values: val({ mode: 'bauen', zl: 'paritaet', cb: '', w: '1101' }) },
  { id: 'find-bug', label: L('Fehler suchen: zwei gleiche melden', 'Find the mistake: report a repeat'), values: val({ mode: 'bauen', zl: 'doppelt', cb: '05b1020c41120jb1121', w: '0110' }) },
  { id: 'free', label: L('Frei bauen mit a und b', 'Build freely with a and b'), values: val({ mode: 'bauen', zl: 'frei', al: 'ab', cb: '068100-i81-01', w: 'abab' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
