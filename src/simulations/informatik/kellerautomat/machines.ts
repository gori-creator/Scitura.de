/**
 * Beispielautomaten, die Versuche für aⁿbⁿcⁿ und die Aufgaben zum Selbstbauen.
 * Jeder Automat wird im Test für alle Wörter bis zu einer Länge mit seiner
 * Referenzfunktion verglichen.
 */
import { balanced, BOTTOM, isAnB2n, isAnBn, isMirror, sameCount, type OwnRules, type Pda, type Rule } from './model';

const L = (de: string, en: string) => ({ de, en });
export type Txt = { de: string; en: string };

/** Regeln als Kurztext: `0 a # 1 A#; …` (`_` = ε bzw. leeres Wort). */
export function rules(spec: string): Rule[] {
  return spec
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const [q, a, X, p, push] = s.split(/\s+/) as [string, string, string, string, string];
      return { q: Number(q), a: a === '_' ? '' : a, X, p: Number(p), push: push === '_' ? '' : push };
    });
}

export interface Example {
  id: ExampleId;
  title: Txt;
  /** Sprache in einem Satz. */
  language: Txt;
  /** Schreibweise der Sprache für das Tupel. */
  set: Txt;
  machine: Pda;
  /** Lage der Zustände im Diagramm (Raster 24 × 16). */
  at: readonly (readonly [number, number])[];
  /** Was die Zustände bedeuten. */
  roles: Txt[];
  /** Startwort und Wörter zum Einsetzen. */
  word: string;
  samples: readonly string[];
  reference: (w: string) => boolean;
}

export const EXAMPLE_IDS = ['klammer', 'zwei', 'anbn', 'spiegel', 'gleich'] as const;
export type ExampleId = (typeof EXAMPLE_IDS)[number];

export const EXAMPLES: readonly Example[] = [
  {
    id: 'klammer',
    title: L('Klammerausdrücke', 'Bracket expressions'),
    language: L('Jede Klammer wird in richtiger Reihenfolge wieder geschlossen.', 'Every bracket is closed again in the right order.'),
    set: L('L = { korrekt geklammerte Wörter aus ( und ) }', 'L = { correctly bracketed words of ( and ) }'),
    machine: { states: 2, finals: [0], inputs: ['(', ')'], rules: rules('0 ( # 1 A#; 1 ( A 1 AA; 1 ) A 1 _; 1 _ # 0 #') },
    at: [
      [4, 8],
      [18, 8],
    ],
    roles: [L('Alles ist geschlossen.', 'Everything is closed.'), L('Mindestens eine Klammer ist offen.', 'At least one bracket is open.')],
    word: '(())()',
    samples: ['(())()', '()()', ')(', '(()', '())(', ''],
    reference: balanced,
  },
  {
    id: 'zwei',
    title: L('Zwei Klammerarten', 'Two kinds of brackets'),
    language: L('Runde und eckige Klammern dürfen sich nicht überkreuzen.', 'Round and square brackets must not cross.'),
    set: L('L = { korrekt geklammerte Wörter aus ( ) [ ] }', 'L = { correctly bracketed words of ( ) [ ] }'),
    machine: {
      states: 2,
      finals: [0],
      inputs: ['(', ')', '[', ']'],
      rules: rules('0 ( # 1 A#; 0 [ # 1 B#; 1 ( A 1 AA; 1 ( B 1 AB; 1 [ A 1 BA; 1 [ B 1 BB; 1 ) A 1 _; 1 ] B 1 _; 1 _ # 0 #'),
    },
    at: [
      [4, 8],
      [18, 8],
    ],
    roles: [L('Alles ist geschlossen.', 'Everything is closed.'), L('Oben im Keller steht, welche Klammer zuerst zu muss.', 'The top of the stack says which bracket has to be closed first.')],
    word: '([])',
    samples: ['([])', '[()()]', '([)]', '[(])', '(]', '[['],
    reference: balanced,
  },
  {
    id: 'anbn',
    title: L('aⁿbⁿ', 'aⁿbⁿ'),
    language: L('Erst n mal a, dann genau n mal b (n ≥ 0).', 'First n times a, then exactly n times b (n ≥ 0).'),
    set: L('L = { aⁿbⁿ | n ≥ 0 }', 'L = { aⁿbⁿ | n ≥ 0 }'),
    machine: { states: 4, finals: [0, 3], inputs: ['a', 'b'], rules: rules('0 a # 1 A#; 1 a A 1 AA; 1 b A 2 _; 2 b A 2 _; 2 _ # 3 #') },
    at: [
      [2, 12],
      [6, 4],
      [18, 4],
      [22, 12],
    ],
    roles: [L('Noch nichts gelesen.', 'Nothing read yet.'), L('a lesen: je a ein A ablegen.', 'Reading a: put one A down per a.'), L('b lesen: je b ein A wegnehmen.', 'Reading b: take one A away per b.'), L('Jedes a hat sein b.', 'Every a has its b.')],
    word: 'aaabbb',
    samples: ['aaabbb', 'ab', 'aab', 'abb', 'abab', ''],
    reference: isAnBn,
  },
  {
    id: 'spiegel',
    title: L('Spiegelwort w c wᴿ', 'Mirrored word w c wᴿ'),
    language: L('Nach dem c steht das Wort vor dem c rückwärts.', 'After the c comes the word before the c, backwards.'),
    set: L('L = { w c wᴿ | w ∈ {a, b}* }', 'L = { w c wᴿ | w ∈ {a, b}* }'),
    machine: {
      states: 3,
      finals: [2],
      inputs: ['a', 'b', 'c'],
      rules: rules('0 a # 0 A#; 0 a A 0 AA; 0 a B 0 AB; 0 b # 0 B#; 0 b A 0 BA; 0 b B 0 BB; 0 c # 1 #; 0 c A 1 A; 0 c B 1 B; 1 a A 1 _; 1 b B 1 _; 1 _ # 2 #'),
    },
    at: [
      [3, 8],
      [13, 8],
      [22, 8],
    ],
    roles: [L('Vor der Mitte: Zeichen merken.', 'Before the middle: remember symbols.'), L('Nach dem c: rückwärts vergleichen.', 'After the c: compare backwards.'), L('Alles hat gepasst.', 'Everything matched.')],
    word: 'abcba',
    samples: ['abcba', 'aacaa', 'c', 'abcab', 'abba', 'acaa'],
    reference: isMirror,
  },
  {
    id: 'gleich',
    title: L('Gleich viele a und b', 'As many a as b'),
    language: L('Gleich viele a und b in beliebiger Reihenfolge.', 'As many a as b, in any order.'),
    set: L('L = { w ∈ {a, b}* | |w|ₐ = |w|ᵦ }', 'L = { w ∈ {a, b}* | #a(w) = #b(w) }'),
    machine: { states: 2, finals: [0], inputs: ['a', 'b'], rules: rules('0 a # 1 A#; 0 b # 1 B#; 1 a A 1 AA; 1 b B 1 BB; 1 a B 1 _; 1 b A 1 _; 1 _ # 0 #') },
    at: [
      [4, 8],
      [18, 8],
    ],
    roles: [L('Ausgeglichen.', 'Balanced.'), L('Im Keller liegt der Überschuss.', 'The stack holds the surplus.')],
    word: 'abbaba',
    samples: ['abbaba', 'ab', 'bbaa', 'aab', 'abbb', ''],
    reference: sameCount,
  },
];

export const exampleById = (id: string): Example => EXAMPLES.find((e) => e.id === id) ?? EXAMPLES[0]!;

/* ------------------------------------------------------------------ */
/* aⁿbⁿcⁿ: zwei Versuche, die scheitern                              */
/* ------------------------------------------------------------------ */

export const ATTEMPTS = [
  {
    id: 'ceg',
    title: L('a mit b vergleichen', 'compare a with b'),
    idea: L('Je b ein A wegnehmen, die c werden nur gelesen.', 'Take one A away per b; the c are only read.'),
    machine: { states: 4, finals: [0, 3], inputs: ['a', 'b', 'c'], rules: rules('0 a # 1 A#; 1 a A 1 AA; 1 b A 2 _; 2 b A 2 _; 2 _ # 3 #; 3 c # 3 #') } as Pda,
    at: [
      [2, 12],
      [6, 4],
      [17, 4],
      [22, 12],
    ] as const,
  },
  {
    id: 'beg',
    title: L('a mit c vergleichen', 'compare a with c'),
    idea: L('Die b werden nur gelesen, je c ein A wegnehmen.', 'The b are only read; take one A away per c.'),
    machine: { states: 5, finals: [0, 4], inputs: ['a', 'b', 'c'], rules: rules('0 a # 1 A#; 1 a A 1 AA; 1 b A 2 A; 2 b A 2 A; 2 c A 3 _; 3 c A 3 _; 3 _ # 4 #') } as Pda,
    at: [
      [2, 13],
      [4, 4],
      [12, 4],
      [20, 4],
      [22, 13],
    ] as const,
  },
] as const;

export const attemptById = (id: string) => ATTEMPTS.find((a) => a.id === id) ?? ATTEMPTS[0];

/* ------------------------------------------------------------------ */
/* Aufgaben für eigene Regeln                                          */
/* ------------------------------------------------------------------ */

export interface Goal {
  id: GoalId;
  title: Txt;
  text: Txt;
  inputs: readonly string[];
  /** Länge, bis zu der alle Wörter geprüft werden. */
  length: number;
  reference: ((w: string) => boolean) | null;
  solution: OwnRules | null;
}

export const GOAL_IDS = ['anbn', 'anb2n', 'klammer', 'spiegel', 'gleich', 'frei'] as const;
export type GoalId = (typeof GOAL_IDS)[number];

const sol = (finals: number[], spec: string): OwnRules => ({ finals, rules: rules(spec) });

export const GOALS: readonly Goal[] = [
  {
    id: 'anbn',
    title: L('aⁿbⁿ', 'aⁿbⁿ'),
    text: L('Akzeptiere genau aⁿbⁿ (n ≥ 0).', 'Accept exactly aⁿbⁿ (n ≥ 0).'),
    inputs: ['a', 'b'],
    length: 8,
    reference: isAnBn,
    solution: sol([0, 3], '0 a # 1 A#; 1 a A 1 AA; 1 b A 2 _; 2 b A 2 _; 2 _ # 3 #'),
  },
  {
    id: 'anb2n',
    title: L('aⁿb²ⁿ', 'aⁿb²ⁿ'),
    text: L('Akzeptiere aⁿ und dann doppelt so viele b.', 'Accept aⁿ followed by twice as many b.'),
    inputs: ['a', 'b'],
    length: 9,
    reference: isAnB2n,
    solution: sol([0, 3], '0 a # 1 AA#; 1 a A 1 AAA; 1 b A 2 _; 2 b A 2 _; 2 _ # 3 #'),
  },
  {
    id: 'klammer',
    title: L('Klammern', 'Brackets'),
    text: L('Akzeptiere genau die korrekt geklammerten Wörter.', 'Accept exactly the correctly bracketed words.'),
    inputs: ['(', ')'],
    length: 8,
    reference: balanced,
    solution: sol([0], '0 ( # 1 A#; 1 ( A 1 AA; 1 ) A 1 _; 1 _ # 0 #'),
  },
  {
    id: 'spiegel',
    title: L('w c wᴿ', 'w c wᴿ'),
    text: L('Akzeptiere w c wᴿ: nach dem c steht w rückwärts.', 'Accept w c wᴿ: after the c comes w backwards.'),
    inputs: ['a', 'b', 'c'],
    length: 7,
    reference: isMirror,
    solution: sol([2], '0 a # 0 A#; 0 a A 0 AA; 0 a B 0 AB; 0 b # 0 B#; 0 b A 0 BA; 0 b B 0 BB; 0 c # 1 #; 0 c A 1 A; 0 c B 1 B; 1 a A 1 _; 1 b B 1 _; 1 _ # 2 #'),
  },
  {
    id: 'gleich',
    title: L('gleich viele a und b', 'as many a as b'),
    text: L('Akzeptiere alle Wörter mit gleich vielen a und b.', 'Accept all words with as many a as b.'),
    inputs: ['a', 'b'],
    length: 8,
    reference: sameCount,
    solution: sol([0], '0 a # 1 A#; 0 b # 1 B#; 1 a A 1 AA; 1 b B 1 BB; 1 a B 1 _; 1 b A 1 _; 1 _ # 0 #'),
  },
  {
    id: 'frei',
    title: L('frei bauen', 'build freely'),
    text: L('Baue einen eigenen Automaten und probiere Wörter aus.', 'Build your own machine and try words.'),
    inputs: ['a', 'b'],
    length: 6,
    reference: null,
    solution: null,
  },
];

export const goalById = (id: string): Goal => GOALS.find((g) => g.id === id) ?? GOALS[0]!;

export { BOTTOM };
