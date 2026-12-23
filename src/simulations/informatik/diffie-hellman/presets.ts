import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Jedes Beispiel setzt alle Werte, die es zeigt (kein Rest aus dem vorigen Zustand). */
const base = { p: '23', g: 5, a: 6, b: 15, st: '1' } as const;

export const PRESETS = [
  { id: 'paint', label: L('Farben mischen: gemeinsame Farbe entsteht', 'Mixing paint: a shared colour appears'), values: val({ mode: 'farben', st: '1', fc: 'orange', fa: 'pink', fb: 'blau' }) },
  { id: 'paint-eve', label: L('Farben: Eve schüttet die Mischungen zusammen', 'Paint: Eve pours the mixtures together'), values: val({ mode: 'farben', st: '6', fc: 'tuerkis', fa: 'lila', fb: 'orange' }) },
  { id: 'calc', label: L('Rechnen: p = 23, g = 5 Schritt für Schritt', 'Calculating: p = 23, g = 5 step by step'), values: val({ ...base, mode: 'rechnen', pn: 'A' }) },
  { id: 'calc-end', label: L('Beide Seiten erhalten K = 2', 'Both sides get K = 2'), values: val({ ...base, mode: 'rechnen', st: '6', pn: 'KA' }) },
  { id: 'calc-big', label: L('Größere Zahlen: p = 97, g = 5', 'Larger numbers: p = 97, g = 5'), values: val({ mode: 'rechnen', p: '97', g: 5, a: 58, b: 73, st: '6', pn: 'B' }) },
  { id: 'clock-gen', label: L('Uhr: g = 5 ist ein Erzeuger', 'Clock: g = 5 is a generator'), values: val({ mode: 'kreis', p: '23', g: 5, st: '99', y: '0' }) },
  { id: 'clock-nongen', label: L('Uhr: g = 2 erreicht nur 11 Zahlen', 'Clock: g = 2 reaches only 11 numbers'), values: val({ mode: 'kreis', p: '23', g: 2, st: '99', y: '0' }) },
  { id: 'clock-small', label: L('Uhr: sehr klein, p = 7', 'Clock: very small, p = 7'), values: val({ mode: 'kreis', p: '7', g: 3, st: '6', y: '0' }) },
  { id: 'attack', label: L('Angriff: Eve probiert bei p = 23', 'Attack: Eve tries out with p = 23'), values: val({ ...base, mode: 'angriff', ap: 'eigen' }) },
  { id: 'attack-big', label: L('Angriff: bei p = 10007 sind es Tausende', 'Attack: with p = 10007 it takes thousands'), values: val({ mode: 'angriff', ap: '10007', st: '12' }) },
  { id: 'mitm', label: L('Mallory in der Mitte, ohne Prüfung', 'Mallory in the middle, without checking'), values: val({ ...base, mode: 'mitm', ck: 'ohne', c: 13, d: 3 }) },
  { id: 'mitm-check', label: L('Mit Vergleich am Telefon: Angriff fällt auf', 'With a phone check: the attack is noticed'), values: val({ ...base, mode: 'mitm', ck: 'mit', c: 13, d: 3, st: '6' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
