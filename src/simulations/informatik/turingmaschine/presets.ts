import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'increment', label: L('Binär plus 1: 1011', 'Binary plus 1: 1011'), values: val({ mode: 'lauf', m: 'inc', w: '1011', k: 0 }) },
  { id: 'add', label: L('Unär addieren: 111+11', 'Unary addition: 111+11'), values: val({ mode: 'lauf', m: 'add', w: '111+11', k: 0 }) },
  { id: 'double', label: L('Einsen verdoppeln', 'Double the ones'), values: val({ mode: 'lauf', m: 'double', w: '111', k: 0 }) },
  { id: 'copy', label: L('Wort kopieren: abb', 'Copy a word: abb'), values: val({ mode: 'verstehen', m: 'copy', w: 'abb' }) },
  { id: 'anbn', label: L('aⁿbⁿ: aaabbb', 'aⁿbⁿ: aaabbb'), values: val({ mode: 'lauf', m: 'anbn', w: 'aaabbb', k: 0 }) },
  { id: 'abc', label: L('aⁿbⁿcⁿ: aabbcc', 'aⁿbⁿcⁿ: aabbcc'), values: val({ mode: 'verstehen', m: 'abc', w: 'aabbcc' }) },
  { id: 'palindrome', label: L('Palindrom: abba', 'Palindrome: abba'), values: val({ mode: 'lauf', m: 'pal', w: 'abba', k: 0 }) },
  { id: 'endless', label: L('Pendel ohne Ende', 'Endless pendulum'), values: val({ mode: 'lauf', m: 'pendel', w: '0010', k: 6, lim: 200 }) },
  { id: 'more-states', label: L('Mehr Zustände, weniger Schritte', 'More states, fewer steps'), values: val({ mode: 'vergleich', pr: 'double', cn: 6 }) },
  { id: 'beaver3', label: L('Biber mit 3 Zuständen: 21 Schritte', 'Beaver with 3 states: 21 steps'), values: val({ mode: 'biber', bm: '3t', k: 21, lim: 1000 }) },
  { id: 'beaver-limit', label: L('Biber 4 an der Grenze 50', 'Beaver 4 at the limit 50'), values: val({ mode: 'biber', bm: '4', k: 50, lim: 50 }) },
  { id: 'beaver4', label: L('Biber 4: 107 Schritte, 13 Einsen', 'Beaver 4: 107 steps, 13 ones'), values: val({ mode: 'biber', bm: '4', k: 107, lim: 1000 }) },
  { id: 'build-append', label: L('Eigene Maschine: eine 1 anhängen', 'Own machine: append a 1'), values: val({ mode: 'eigen', zl: 'append', tm: '', w: '111' }) },
  { id: 'find-bug', label: L('Fehler suchen: Bits umdrehen', 'Find the bug: flip the bits'), values: val({ mode: 'eigen', zl: 'flip', tm: '2.01.1.-2R02R0---', w: '1010' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
