/**
 * Beispielmaschinen mit Aufgabe, Idee je Zustand und einer unabhängigen
 * Referenzfunktion. Die Tests vergleichen jede Maschine für alle Wörter bis
 * zur Länge 8 mit ihrer Referenz.
 */
import { buildMachine, txt, type Machine, type Txt } from './model';

export interface Expected {
  /** Wird das Wort akzeptiert? */
  accept: boolean;
  /** Erwartetes Band ohne Randleerzeichen (nur bei Rechenmaschinen). */
  tape?: string;
}

export interface Example {
  id: ExampleId;
  title: Txt;
  /** Was die Maschine leisten soll. */
  task: Txt;
  /** Erlaubte Zeichen der Eingabe. */
  input: readonly string[];
  /** Startwort. */
  word: string;
  machine: Machine;
  /** Aufgabe jedes Zustands, ein kurzer Satz. */
  roles: readonly Txt[];
  /** Rechnet (Band ist das Ergebnis) oder entscheidet (akzeptiert oder nicht). */
  kind: 'compute' | 'decide';
  /** `null`: Die Maschine soll für dieses Wort nicht halten. */
  reference: (word: string) => Expected | null;
}

export const EXAMPLE_IDS = ['inc', 'flip', 'even', 'add', 'double', 'copy', 'anbn', 'abc', 'pal', 'pendel'] as const;
export type ExampleId = (typeof EXAMPLE_IDS)[number];

const count = (w: string, c: string) => [...w].filter((x) => x === c).length;

export const DOUBLE_FAST: Machine = buildMachine(
  9,
  '1XY',
  [8],
  `0 1 X R 1; 0 Y Y N 6; 0 _ _ N 8;
   1 1 X R 2; 1 Y Y R 4; 1 _ Y L 5;
   2 1 1 R 2; 2 Y Y R 2; 2 _ Y R 3;
   3 _ Y L 5;
   4 Y Y R 4; 4 _ Y L 5;
   5 1 1 L 5; 5 Y Y L 5; 5 X X R 0;
   6 Y 1 R 6; 6 _ _ L 7;
   7 1 1 L 7; 7 X 1 L 7; 7 _ _ R 8`,
);

/** Gerade Anzahl von Einsen mit doppelt so vielen Zuständen (gleiche Schrittzahl). */
export const EVEN_BIG: Machine = buildMachine(4, '1', [0, 2], `0 1 1 R 1; 1 1 1 R 2; 2 1 1 R 3; 3 1 1 R 0`);

export const EXAMPLES: readonly Example[] = [
  {
    id: 'inc',
    title: txt('Binärzahl plus 1', 'Binary number plus 1'),
    task: txt('Auf dem Band steht eine Binärzahl. Am Ende steht dort die Zahl plus 1.', 'The tape holds a binary number. At the end it holds that number plus 1.'),
    input: ['0', '1'],
    word: '1011',
    machine: buildMachine(3, '01', [2], `0 0 0 R 0; 0 1 1 R 0; 0 _ _ L 1; 1 1 0 L 1; 1 0 1 N 2; 1 _ 1 N 2`),
    roles: [
      txt('läuft nach rechts bis zum Ende der Zahl', 'runs right to the end of the number'),
      txt('Übertrag: aus 1 wird 0, die erste 0 wird 1', 'carry: 1 becomes 0, the first 0 becomes 1'),
      txt('fertig', 'done'),
    ],
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: increment(w) }),
  },
  {
    id: 'flip',
    title: txt('Bits umdrehen', 'Flip the bits'),
    task: txt('Jede 0 wird 1, jede 1 wird 0.', 'Every 0 becomes 1 and every 1 becomes 0.'),
    input: ['0', '1'],
    word: '1001',
    machine: buildMachine(2, '01', [1], `0 0 1 R 0; 0 1 0 R 0; 0 _ _ N 1`),
    roles: [txt('dreht Zeichen für Zeichen um', 'flips one symbol after the other'), txt('fertig', 'done')],
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: [...w].map((c) => (c === '0' ? '1' : '0')).join('') }),
  },
  {
    id: 'even',
    title: txt('Gerade Anzahl von Einsen', 'Even number of ones'),
    task: txt('Akzeptiere, wenn die Anzahl der Einsen gerade ist.', 'Accept if the number of ones is even.'),
    input: ['1'],
    word: '1111',
    machine: buildMachine(2, '1', [0], `0 1 1 R 1; 1 1 1 R 0`),
    roles: [txt('bisher gerade viele Einsen', 'an even number of ones so far'), txt('bisher ungerade viele Einsen', 'an odd number of ones so far')],
    kind: 'decide',
    reference: (w) => ({ accept: w.length % 2 === 0 }),
  },
  {
    id: 'add',
    title: txt('Unär addieren', 'Unary addition'),
    task: txt('Zahlen als Einserreihen: aus 111+11 wird 11111.', 'Numbers as rows of ones: 111+11 becomes 11111.'),
    input: ['1', '+'],
    word: '111+11',
    machine: buildMachine(4, '1+', [3], `0 1 1 R 0; 0 + 1 R 1; 1 1 1 R 1; 1 _ _ L 2; 2 1 _ N 3`),
    roles: [
      txt('sucht das Pluszeichen und macht daraus eine 1', 'looks for the plus sign and turns it into a 1'),
      txt('läuft zum rechten Ende', 'runs to the right end'),
      txt('löscht dort eine 1', 'erases one 1 there'),
      txt('fertig', 'done'),
    ],
    kind: 'compute',
    reference: (w) => (count(w, '+') === 1 ? { accept: true, tape: '1'.repeat(count(w, '1')) } : { accept: false }),
  },
  {
    id: 'double',
    title: txt('Einsen verdoppeln', 'Double the ones'),
    task: txt('Aus n Einsen werden 2n Einsen.', 'n ones become 2n ones.'),
    input: ['1'],
    word: '111',
    machine: buildMachine(
      6,
      '1XY',
      [5],
      `0 1 X R 1; 0 Y Y N 3; 0 _ _ N 5;
       1 1 1 R 1; 1 Y Y R 1; 1 _ Y L 2;
       2 1 1 L 2; 2 Y Y L 2; 2 X X R 0;
       3 Y 1 R 3; 3 _ _ L 4;
       4 1 1 L 4; 4 X 1 L 4; 4 _ _ R 5`,
    ),
    roles: [
      txt('markiert die nächste 1 mit X', 'marks the next 1 with X'),
      txt('läuft nach rechts und hängt ein Y an', 'runs right and appends a Y'),
      txt('läuft zurück bis zur Marke X', 'runs back to the mark X'),
      txt('macht aus jedem Y eine 1', 'turns every Y into a 1'),
      txt('macht aus jedem X wieder eine 1', 'turns every X back into a 1'),
      txt('fertig', 'done'),
    ],
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: '1'.repeat(2 * w.length) }),
  },
  {
    id: 'copy',
    title: txt('Wort kopieren', 'Copy a word'),
    task: txt('Aus dem Wort w wird w#w.', 'The word w becomes w#w.'),
    input: ['a', 'b'],
    word: 'abb',
    machine: buildMachine(
      8,
      'ab#AB',
      [7],
      `0 a a R 0; 0 b b R 0; 0 _ # L 1;
       1 a a L 1; 1 b b L 1; 1 _ _ R 2;
       2 a A R 3; 2 b B R 4; 2 # # L 6;
       3 a a R 3; 3 b b R 3; 3 # # R 3; 3 _ a L 5;
       4 a a R 4; 4 b b R 4; 4 # # R 4; 4 _ b L 5;
       5 a a L 5; 5 b b L 5; 5 # # L 5; 5 A A R 2; 5 B B R 2;
       6 A a L 6; 6 B b L 6; 6 _ _ R 7`,
    ),
    roles: [
      txt('läuft ans Ende und schreibt #', 'runs to the end and writes #'),
      txt('läuft zurück an den Anfang', 'runs back to the start'),
      txt('merkt sich den nächsten Buchstaben', 'remembers the next letter'),
      txt('trägt ein gemerktes a nach rechts', 'carries a remembered a to the right'),
      txt('trägt ein gemerktes b nach rechts', 'carries a remembered b to the right'),
      txt('läuft zurück bis zur letzten Marke', 'runs back to the last mark'),
      txt('macht aus A und B wieder a und b', 'turns A and B back into a and b'),
      txt('fertig', 'done'),
    ],
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: `${w}#${w}` }),
  },
  {
    id: 'anbn',
    title: txt('aⁿbⁿ erkennen', 'Recognise aⁿbⁿ'),
    task: txt('Akzeptiere erst lauter a, dann genauso viele b.', 'Accept some a followed by equally many b.'),
    input: ['a', 'b'],
    word: 'aaabbb',
    machine: buildMachine(
      5,
      'abXY',
      [4],
      `0 a X R 1; 0 Y Y R 3; 0 _ _ N 4;
       1 a a R 1; 1 Y Y R 1; 1 b Y L 2;
       2 a a L 2; 2 Y Y L 2; 2 X X R 0;
       3 Y Y R 3; 3 _ _ N 4`,
    ),
    roles: [
      txt('streicht das nächste a (X)', 'crosses off the next a (X)'),
      txt('sucht das nächste b und streicht es (Y)', 'looks for the next b and crosses it off (Y)'),
      txt('läuft zurück bis zum letzten X', 'runs back to the last X'),
      txt('prüft, ob nur noch Y folgen', 'checks that only Y remain'),
      txt('akzeptiert', 'accepts'),
    ],
    kind: 'decide',
    reference: (w) => ({ accept: w === 'a'.repeat(w.length / 2) + 'b'.repeat(w.length / 2) }),
  },
  {
    id: 'abc',
    title: txt('aⁿbⁿcⁿ erkennen', 'Recognise aⁿbⁿcⁿ'),
    task: txt('Gleich viele a, b und c in dieser Reihenfolge. Das kann kein Kellerautomat.', 'Equally many a, b and c in this order. No pushdown automaton can do this.'),
    input: ['a', 'b', 'c'],
    word: 'aabbcc',
    machine: buildMachine(
      6,
      'abcXYZ',
      [5],
      `0 a X R 1; 0 Y Y R 4; 0 _ _ N 5;
       1 a a R 1; 1 Y Y R 1; 1 b Y R 2;
       2 b b R 2; 2 Z Z R 2; 2 c Z L 3;
       3 a a L 3; 3 b b L 3; 3 Y Y L 3; 3 Z Z L 3; 3 X X R 0;
       4 Y Y R 4; 4 Z Z R 4; 4 _ _ N 5`,
    ),
    roles: [
      txt('streicht das nächste a (X)', 'crosses off the next a (X)'),
      txt('streicht das nächste b (Y)', 'crosses off the next b (Y)'),
      txt('streicht das nächste c (Z)', 'crosses off the next c (Z)'),
      txt('läuft zurück bis zum letzten X', 'runs back to the last X'),
      txt('prüft, ob alles gestrichen ist', 'checks that everything is crossed off'),
      txt('akzeptiert', 'accepts'),
    ],
    kind: 'decide',
    reference: (w) => ({ accept: w === 'a'.repeat(w.length / 3) + 'b'.repeat(w.length / 3) + 'c'.repeat(w.length / 3) }),
  },
  {
    id: 'pal',
    title: txt('Palindrom erkennen', 'Recognise a palindrome'),
    task: txt('Akzeptiere Wörter, die vorwärts und rückwärts gleich sind.', 'Accept words that read the same forwards and backwards.'),
    input: ['a', 'b'],
    word: 'abba',
    machine: buildMachine(
      7,
      'ab',
      [6],
      `0 a _ R 1; 0 b _ R 3; 0 _ _ N 6;
       1 a a R 1; 1 b b R 1; 1 _ _ L 2;
       2 a _ L 5; 2 _ _ N 6;
       3 a a R 3; 3 b b R 3; 3 _ _ L 4;
       4 b _ L 5; 4 _ _ N 6;
       5 a a L 5; 5 b b L 5; 5 _ _ R 0`,
    ),
    roles: [
      txt('löscht den ersten Buchstaben und merkt ihn sich', 'erases the first letter and remembers it'),
      txt('gemerkt a: läuft ans rechte Ende', 'remembered a: runs to the right end'),
      txt('steht dort ein a, wird es gelöscht', 'if there is an a, it is erased'),
      txt('gemerkt b: läuft ans rechte Ende', 'remembered b: runs to the right end'),
      txt('steht dort ein b, wird es gelöscht', 'if there is a b, it is erased'),
      txt('läuft zurück an den Anfang', 'runs back to the start'),
      txt('akzeptiert', 'accepts'),
    ],
    kind: 'decide',
    reference: (w) => ({ accept: w === [...w].reverse().join('') }),
  },
  {
    id: 'pendel',
    title: txt('Pendel ohne Ende', 'Endless pendulum'),
    task: txt('Sucht eine 1. Findet sie eine, pendelt sie dort hin und her.', 'Looks for a 1. If it finds one, it swings back and forth there.'),
    input: ['0', '1'],
    word: '0010',
    machine: buildMachine(3, '01', [2], `0 0 0 R 0; 0 _ _ N 2; 0 1 1 L 1; 1 0 0 L 1; 1 1 1 R 0; 1 _ _ R 0`),
    roles: [
      txt('sucht nach rechts eine 1', 'searches to the right for a 1'),
      txt('geht ein Feld zurück und kehrt um', 'steps back and turns around'),
      txt('keine 1 gefunden', 'no 1 found'),
    ],
    kind: 'decide',
    reference: (w) => (w.includes('1') ? null : { accept: true }),
  },
];

export function exampleById(id: string): Example {
  return EXAMPLES.find((e) => e.id === id) ?? EXAMPLES[0]!;
}

/** Binärzahl plus 1; führende Nullen bleiben, das leere Band zählt als 0. */
export function increment(w: string): string {
  const i = w.lastIndexOf('0');
  return i < 0 ? `1${'0'.repeat(w.length)}` : w.slice(0, i) + '1' + '0'.repeat(w.length - i - 1);
}

/* ------------------------------------------------------------------ */
/* Busy Beaver                                                          */
/* ------------------------------------------------------------------ */

export type BeaverId = '2' | '3s' | '3t' | '4';
export const BEAVER_IDS: readonly BeaverId[] = ['2', '3s', '3t', '4'];

export interface Beaver {
  id: BeaverId;
  title: Txt;
  /** Zahl der Arbeitszustände (ohne Haltezustand H). */
  n: number;
  machine: Machine;
  steps: number;
  ones: number;
  /** Welchen Rekord diese Maschine hält. */
  record: Txt;
}

export const BEAVERS: readonly Beaver[] = [
  {
    id: '2',
    title: txt('2 Zustände', '2 states'),
    n: 2,
    machine: buildMachine(3, '1', [2], `0 _ 1 R 1; 0 1 1 L 1; 1 _ 1 L 0; 1 1 1 R 2`, ['A', 'B', 'H']),
    steps: 6,
    ones: 4,
    record: txt('meiste Einsen und meiste Schritte mit 2 Zuständen', 'most ones and most steps with 2 states'),
  },
  {
    id: '3s',
    title: txt('3 Zustände, meiste Einsen', '3 states, most ones'),
    n: 3,
    machine: buildMachine(4, '1', [3], `0 _ 1 R 1; 0 1 1 R 3; 1 _ _ R 2; 1 1 1 R 1; 2 _ 1 L 2; 2 1 1 L 0`, ['A', 'B', 'C', 'H']),
    steps: 14,
    ones: 6,
    record: txt('meiste Einsen mit 3 Zuständen (Σ = 6)', 'most ones with 3 states (Σ = 6)'),
  },
  {
    id: '3t',
    title: txt('3 Zustände, meiste Schritte', '3 states, most steps'),
    n: 3,
    machine: buildMachine(4, '1', [3], `0 _ 1 R 1; 0 1 1 R 3; 1 _ 1 L 1; 1 1 _ R 2; 2 _ 1 L 2; 2 1 1 L 0`, ['A', 'B', 'C', 'H']),
    steps: 21,
    ones: 5,
    record: txt('meiste Schritte mit 3 Zuständen (S = 21)', 'most steps with 3 states (S = 21)'),
  },
  {
    id: '4',
    title: txt('4 Zustände', '4 states'),
    n: 4,
    machine: buildMachine(5, '1', [4], `0 _ 1 R 1; 0 1 1 L 1; 1 _ 1 L 0; 1 1 _ L 2; 2 _ 1 R 4; 2 1 1 L 3; 3 _ 1 R 3; 3 1 _ R 0`, ['A', 'B', 'C', 'D', 'H']),
    steps: 107,
    ones: 13,
    record: txt('meiste Einsen und meiste Schritte mit 4 Zuständen', 'most ones and most steps with 4 states'),
  },
];

export function beaverById(id: string): Beaver {
  return BEAVERS.find((b) => b.id === id) ?? BEAVERS[0]!;
}

/** Bekannte Höchstwerte für n Arbeitszustände und zwei Zeichen. */
export const RECORDS: Readonly<Record<number, { steps: number; ones: number }>> = {
  2: { steps: 6, ones: 4 },
  3: { steps: 21, ones: 6 },
  4: { steps: 107, ones: 13 },
};
