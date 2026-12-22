const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'brackets', label: L('Klammern: (())()', 'Brackets: (())()'), values: val({ mode: 'lauf', m: 'klammer', w: '(())()', k: 0 }) },
  { id: 'wrong-order', label: L('Gleich viele, trotzdem falsch: )(', 'Equal numbers, still wrong: )('), values: val({ mode: 'lauf', m: 'klammer', w: ')(', k: 1 }) },
  { id: 'two-kinds', label: L('Zwei Klammerarten: ([)]', 'Two kinds of brackets: ([)]'), values: val({ mode: 'lauf', m: 'zwei', w: '([)]', k: 2 }) },
  { id: 'anbn', label: L('aⁿbⁿ: aaabbb', 'aⁿbⁿ: aaabbb'), values: val({ mode: 'lauf', m: 'anbn', w: 'aaabbb', k: 3 }) },
  { id: 'mirror', label: L('Spiegelwort: abcba', 'Mirrored word: abcba'), values: val({ mode: 'lauf', m: 'spiegel', w: 'abcba', k: 3 }) },
  { id: 'equal', label: L('Gleich viele a und b', 'As many a as b'), values: val({ mode: 'lauf', m: 'gleich', w: 'abbaba', k: 0 }) },
  { id: 'self', label: L('Selbst bedienen: ([])', 'Operate it yourself: ([])'), values: val({ mode: 'selbst', m: 'zwei', w: '([])', k: 0 }) },
  { id: 'dea', label: L('Endlicher Automat mit 4 Zuständen', 'Finite automaton with 4 states'), values: val({ mode: 'grenze', gz: 'dea', zk: 4, ds: 'genau' }) },
  { id: 'dea-ring', label: L('Im Kreis zählen mit 3 Zuständen', 'Counting in a circle with 3 states'), values: val({ mode: 'grenze', gz: 'dea', zk: 3, ds: 'kreis' }) },
  { id: 'abc', label: L('aⁿbⁿcⁿ: der Keller scheitert', 'aⁿbⁿcⁿ: the stack fails'), values: val({ mode: 'grenze', gz: 'keller', tv: 'ceg', w: 'aabbc', k: 0 }) },
  { id: 'build', label: L('Eigene Regeln: aⁿb²ⁿ', 'Own rules: aⁿb²ⁿ'), values: val({ mode: 'eigen', zl: 'anb2n', tm: '' }) },
  { id: 'bug', label: L('Fehler suchen in den Regeln', 'Find the bug in the rules'), values: val({ mode: 'eigen', zl: 'anbn', tm: '03~0a#1A#.1aA1AA.1bA2.2bA2A.2_#3#' }) },
  { id: 'define', label: L('Aufbau als Sieben-Tupel', 'Structure as a seven-tuple'), values: val({ mode: 'aufbau', m: 'anbn' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
