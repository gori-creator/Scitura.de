/**
 * Prüfungen ohne Zeichnen: eigene Maschinen gegen einen Auftrag, eigene
 * Biber gegen die Rekorde, zwei Maschinen im Vergleich.
 */
import { DOUBLE_FAST, EVEN_BIG, exampleById, increment, RECORDS, type Expected } from './machines';
import { allWords, BLANK, simulate, stateCount, txt, type Machine, type Txt } from './model';

export const GOAL_IDS = ['flip', 'append', 'even', 'inc', 'anbn', 'frei'] as const;
export type GoalId = (typeof GOAL_IDS)[number];

export interface Goal {
  id: GoalId;
  title: Txt;
  task: Txt;
  /** Zeichen der Tabelle (ohne Leerzeichen). */
  symbols: string;
  input: readonly string[];
  /** Zustände am Anfang. */
  states: number;
  kind: 'compute' | 'decide';
  reference: ((word: string) => Expected) | null;
  solution: Machine | null;
}

/** Musterlösung aus den Beispielen. */
const example = (id: string) => exampleById(id).machine;

export const GOALS: readonly Goal[] = [
  {
    id: 'flip',
    title: txt('Bits umdrehen', 'Flip the bits'),
    task: txt('Mache aus jeder 0 eine 1 und aus jeder 1 eine 0.', 'Turn every 0 into 1 and every 1 into 0.'),
    symbols: '01',
    input: ['0', '1'],
    states: 2,
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: [...w].map((c) => (c === '0' ? '1' : '0')).join('') }),
    solution: example('flip'),
  },
  {
    id: 'append',
    title: txt('Eine 1 anhängen', 'Append a 1'),
    task: txt('Hänge rechts an die Einserreihe eine weitere 1 an.', 'Append one more 1 to the right of the row of ones.'),
    symbols: '1',
    input: ['1'],
    states: 2,
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: `${w}1` }),
    solution: { symbols: ['1'], rules: [[{ write: '1', move: 'N', next: 1 }, { write: '1', move: 'R', next: 0 }], [null, null]], ends: [1] },
  },
  {
    id: 'even',
    title: txt('Gerade Anzahl von Einsen', 'Even number of ones'),
    task: txt('Akzeptiere genau die Wörter mit gerade vielen Einsen.', 'Accept exactly the words with an even number of ones.'),
    symbols: '1',
    input: ['1'],
    states: 2,
    kind: 'decide',
    reference: (w) => ({ accept: w.length % 2 === 0 }),
    solution: example('even'),
  },
  {
    id: 'inc',
    title: txt('Binärzahl plus 1', 'Binary number plus 1'),
    task: txt('Zähle zur Binärzahl auf dem Band 1 dazu.', 'Add 1 to the binary number on the tape.'),
    symbols: '01',
    input: ['0', '1'],
    states: 3,
    kind: 'compute',
    reference: (w) => ({ accept: true, tape: increment(w) }),
    solution: example('inc'),
  },
  {
    id: 'anbn',
    title: txt('aⁿbⁿ erkennen', 'Recognise aⁿbⁿ'),
    task: txt('Akzeptiere erst lauter a, dann genauso viele b.', 'Accept some a followed by equally many b.'),
    symbols: 'abXY',
    input: ['a', 'b'],
    states: 5,
    kind: 'decide',
    reference: exampleById('anbn').reference as (w: string) => Expected,
    solution: example('anbn'),
  },
  {
    id: 'frei',
    title: txt('frei bauen', 'build freely'),
    task: txt('Baue, was du willst, und probiere Wörter aus.', 'Build anything and try words on it.'),
    symbols: '01',
    input: ['0', '1'],
    states: 2,
    kind: 'compute',
    reference: null,
    solution: null,
  },
];

export function goalById(id: string): Goal {
  return GOALS.find((g) => g.id === id) ?? GOALS[0]!;
}

/** Schrittgrenze und größte Wortlänge beim Prüfen eigener Maschinen. */
export const CHECK_LIMIT = 500;
export const CHECK_LENGTH = 6;

export type Verdict =
  | { kind: 'empty' }
  | { kind: 'free' }
  | { kind: 'ok'; words: number }
  | { kind: 'wrong'; word: string; expected: Expected; got: Expected }
  | { kind: 'limit'; word: string };

export const isEmpty = (m: Machine): boolean => m.rules.every((row) => row.every((r) => !r));

/** Prüft alle Wörter bis zur Länge `CHECK_LENGTH`, die kürzesten zuerst. */
export function judge(m: Machine, goal: Goal): Verdict {
  if (!goal.reference) return { kind: 'free' };
  if (isEmpty(m)) return { kind: 'empty' };
  const list = allWords(goal.input, CHECK_LENGTH);
  for (const word of list) {
    const want = goal.reference(word);
    const r = simulate(m, word, CHECK_LIMIT);
    if (!r.halted) return { kind: 'limit', word };
    const got: Expected = goal.kind === 'compute' ? { accept: true, tape: r.last.tape } : { accept: r.accepted };
    if (goal.kind === 'compute' ? got.tape !== want.tape : got.accept !== want.accept) return { kind: 'wrong', word, expected: want, got };
  }
  return { kind: 'ok', words: list.length };
}

/* ------------------------------------------------------------------ */
/* Eigener Biber                                                        */
/* ------------------------------------------------------------------ */

export type BeaverScore =
  | { kind: 'shape' }
  | { kind: 'limit'; limit: number; n: number }
  | { kind: 'score'; n: number; steps: number; ones: number; record: { steps: number; ones: number } | null };

/**
 * Wertet eine eigene Maschine als Biber: Zeichen nur 1, jeder Arbeitszustand
 * hat beide Regeln, höchstens ein Haltezustand ohne Regeln.
 */
export function scoreBeaver(m: Machine, limit: number): BeaverScore {
  if (m.symbols.length !== 1 || m.symbols[0] !== '1') return { kind: 'shape' };
  const full = m.rules.filter((row) => row.every((r) => r)).length;
  const none = m.rules.filter((row) => row.every((r) => !r)).length;
  if (full < 1 || none > 1 || full + none !== stateCount(m) || m.rules[0]!.some((r) => !r)) return { kind: 'shape' };
  const r = simulate(m, '', limit);
  if (!r.halted) return { kind: 'limit', limit: r.count, n: full };
  const ones = [...r.last.tape].filter((c) => c !== BLANK).length;
  return { kind: 'score', n: full, steps: r.count, ones, record: RECORDS[full] ?? null };
}

/* ------------------------------------------------------------------ */
/* Zwei Maschinen für dieselbe Aufgabe                                  */
/* ------------------------------------------------------------------ */

export type PairId = 'double' | 'even';
export const PAIR_IDS: readonly PairId[] = ['double', 'even'];

export interface Pair {
  id: PairId;
  title: Txt;
  a: { name: Txt; machine: Machine };
  b: { name: Txt; machine: Machine };
  note: Txt;
}

export const PAIRS: readonly Pair[] = [
  {
    id: 'double',
    title: txt('Einsen verdoppeln', 'Double the ones'),
    a: { name: txt('eine 1 je Gang', 'one 1 per trip'), machine: exampleById('double').machine },
    b: { name: txt('zwei 1 je Gang', 'two 1s per trip'), machine: DOUBLE_FAST },
    note: txt('Die größere Maschine merkt sich eine zweite 1 und spart so Wege. Mehr Zustände, weniger Schritte.', 'The larger machine remembers a second 1 and saves trips. More states, fewer steps.'),
  },
  {
    id: 'even',
    title: txt('Gerade Anzahl von Einsen', 'Even number of ones'),
    a: { name: txt('zählt bis 2', 'counts to 2'), machine: exampleById('even').machine },
    b: { name: txt('zählt bis 4', 'counts to 4'), machine: EVEN_BIG },
    note: txt('Doppelt so viele Zustände, genau gleich viele Schritte. Die Zahl der Zustände sagt nichts über das Tempo.', 'Twice as many states, exactly as many steps. The number of states says nothing about speed.'),
  },
];

export function pairById(id: string): Pair {
  return PAIRS.find((p) => p.id === id) ?? PAIRS[0]!;
}

/** Schrittzahlen beider Maschinen für 0 bis `maxN` Einsen. */
export function compareSteps(p: Pair, maxN = 10): { n: number; a: number; b: number }[] {
  return Array.from({ length: maxN + 1 }, (_, n) => ({
    n,
    a: simulate(p.a.machine, '1'.repeat(n), 5000).count,
    b: simulate(p.b.machine, '1'.repeat(n), 5000).count,
  }));
}
