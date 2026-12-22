/**
 * Sprachen der Chomsky-Hierarchie mit Grammatiken, erkennender Maschine und
 * Begründung. Der Typ einer Sprache ist der höchste (engste) Typ, für den es
 * eine Grammatik gibt; er kann höher sein als der Typ einer bestimmten
 * Grammatik.
 */
import { grammarOf, txt, type Grammar, type Txt } from './model';
import { balanced } from './grammars';

export type LanguageId = 'astarbstar' | 'gerade' | 'anbn' | 'klammern' | 'palindrom' | 'anbncn' | 'ww' | 'halt';

export type MachineId = 'dea' | 'keller' | 'lba' | 'turing';

export const MACHINES: Record<MachineId, { name: Txt; memory: Txt }> = {
  dea: { name: txt('endlicher Automat', 'finite automaton'), memory: txt('nur Zustände', 'states only') },
  keller: { name: txt('Kellerautomat', 'pushdown automaton'), memory: txt('ein Stapel', 'one stack') },
  lba: { name: txt('linear beschränkte Turingmaschine', 'linear bounded Turing machine'), memory: txt('Band so lang wie das Wort', 'tape as long as the word') },
  turing: { name: txt('Turingmaschine', 'Turing machine'), memory: txt('unbegrenztes Band', 'unlimited tape') },
};

/** Maschine zum Typ. */
export const MACHINE_OF: Record<0 | 1 | 2 | 3, MachineId> = { 0: 'turing', 1: 'lba', 2: 'keller', 3: 'dea' };

export interface LanguageDef {
  id: LanguageId;
  title: Txt;
  /** Mengenschreibweise. */
  set: Txt;
  /** Typ der Sprache. */
  type: 0 | 1 | 2 | 3;
  /** Eine oder zwei Grammatiken (die zweite zeigt: Grammatiktyp ≠ Sprachtyp). */
  grammars: Grammar[];
  /** Begründung: warum dieser Typ, und warum nicht der nächsthöhere. */
  why: Txt;
  /** Zugehörigkeit; `null`, wenn sie sich nicht berechnen lässt. */
  has: ((w: string) => boolean) | null;
  alphabet: string;
  /** Wörter zum Antippen. */
  samples: string[];
  picture: string;
}

const same = (w: string) => [...w].reverse().join('') === w;
const blocks = (w: string, letters: string) => {
  const n = w.length / letters.length;
  if (!Number.isInteger(n)) return false;
  return w === [...letters].map((c) => c.repeat(n)).join('');
};

export const LANGUAGES: readonly LanguageDef[] = [
  {
    id: 'astarbstar',
    title: txt('a*b*: erst a, dann b', 'a*b*: first a, then b'),
    set: txt('{ aⁱbʲ | i, j ≥ 0 }', '{ aⁱbʲ | i, j ≥ 0 }'),
    type: 3,
    grammars: [grammarOf(['S>aS', 'S>bB', 'S>', 'B>bB', 'B>']), grammarOf(['S>AB', 'A>aA', 'A>', 'B>bB', 'B>'])],
    why: txt('Es muss nur gemerkt werden, ob schon ein b kam. Dafür reichen zwei Zustände: regulär.', 'Only one thing must be remembered: whether a b has occurred. Two states are enough: regular.'),
    has: (w) => /^a*b*$/.test(w),
    alphabet: 'ab',
    samples: ['aabbb', 'b', 'abab', 'ba'],
    picture: 'dominos',
  },
  {
    id: 'gerade',
    title: txt('gerade Anzahl von a', 'even number of a'),
    set: txt('{ w ∈ {a,b}* | Anzahl der a gerade }', '{ w ∈ {a,b}* | number of a is even }'),
    type: 3,
    grammars: [grammarOf(['S>bS', 'S>aA', 'S>', 'A>bA', 'A>aS'])],
    why: txt('Zwei Zustände merken sich „gerade“ oder „ungerade“. Mehr muss man nicht zählen: regulär.', 'Two states remember “even” or “odd”. Nothing more must be counted: regular.'),
    has: (w) => [...w].every((c) => c === 'a' || c === 'b') && [...w].filter((c) => c === 'a').length % 2 === 0,
    alphabet: 'ab',
    samples: ['abab', 'bbb', 'ab', 'aaaa'],
    picture: 'muenzen',
  },
  {
    id: 'anbn',
    title: txt('aⁿbⁿ: gleich viele', 'aⁿbⁿ: equally many'),
    set: txt('{ aⁿbⁿ | n ≥ 0 }', '{ aⁿbⁿ | n ≥ 0 }'),
    type: 2,
    grammars: [grammarOf(['S>aSb', 'S>'])],
    why: txt('n kann beliebig groß sein, endlich viele Zustände reichen nicht (nicht regulär). Ein Stapel merkt sich die a: kontextfrei.', 'n can be arbitrarily large, finitely many states are not enough (not regular). A stack remembers the a: context-free.'),
    has: (w) => blocks(w, 'ab'),
    alphabet: 'ab',
    samples: ['aabb', 'aab', 'abab', 'aaabbb'],
    picture: 'bloecke',
  },
  {
    id: 'klammern',
    title: txt('Klammerausdrücke', 'Bracket words'),
    set: txt('{ richtig geklammerte Wörter über ( ) }', '{ correctly nested words over ( ) }'),
    type: 2,
    grammars: [grammarOf(['S>(S)S', 'S>'])],
    why: txt('Die Tiefe der Klammern ist unbegrenzt. Ein Stapel zählt die offenen Klammern: kontextfrei, nicht regulär.', 'The nesting depth is unlimited. A stack counts the open brackets: context-free, not regular.'),
    has: (w) => balanced([...w]),
    alphabet: '()',
    samples: ['(()())', '()()', '(()', ')('],
    picture: 'matrjoschka',
  },
  {
    id: 'palindrom',
    title: txt('Palindrome', 'Palindromes'),
    set: txt('{ w ∈ {a,b}* | w gleich rückwärts }', '{ w ∈ {a,b}* | w equals its reverse }'),
    type: 2,
    grammars: [grammarOf(['S>aSa', 'S>bSb', 'S>a', 'S>b', 'S>'])],
    why: txt('Die erste Hälfte muss komplett gemerkt werden: nicht regulär. Ein Stapel liest sie rückwärts wieder aus: kontextfrei.', 'The first half must be remembered completely: not regular. A stack gives it back in reverse: context-free.'),
    has: (w) => [...w].every((c) => c === 'a' || c === 'b') && same(w),
    alphabet: 'ab',
    samples: ['abba', 'aba', 'ab', 'aabaa'],
    picture: 'spiegel',
  },
  {
    id: 'anbncn',
    title: txt('aⁿbⁿcⁿ', 'aⁿbⁿcⁿ'),
    set: txt('{ aⁿbⁿcⁿ | n ≥ 1 }', '{ aⁿbⁿcⁿ | n ≥ 1 }'),
    type: 1,
    grammars: [grammarOf(['S>aSBC', 'S>aBC', 'CB>BC', 'aB>ab', 'bB>bb', 'bC>bc', 'cC>cc'])],
    why: txt('Ein Stapel kann nicht zugleich a mit b und b mit c vergleichen: nicht kontextfrei. Mit dem Band so lang wie das Wort geht es: kontextsensitiv.', 'One stack cannot compare a with b and b with c at the same time: not context-free. A tape as long as the word can do it: context-sensitive.'),
    has: (w) => w.length >= 3 && blocks(w, 'abc'),
    alphabet: 'abc',
    samples: ['aabbcc', 'abc', 'aabbc', 'acb'],
    picture: 'murmeln',
  },
  {
    id: 'ww',
    title: txt('zweimal dasselbe Wort', 'the same word twice'),
    set: txt('{ ww | w ∈ {a,b}* }', '{ ww | w ∈ {a,b}* }'),
    type: 1,
    grammars: [],
    why: txt('Der Stapel gibt nur rückwärts zurück, hier braucht man vorwärts: nicht kontextfrei. Auf dem begrenzten Band lässt es sich prüfen: kontextsensitiv.', 'A stack only gives back in reverse, here you need the same order: not context-free. It can be checked on a limited tape: context-sensitive.'),
    has: (w) => [...w].every((c) => c === 'a' || c === 'b') && w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2),
    alphabet: 'ab',
    samples: ['abab', 'aa', 'abba', 'aabaab'],
    picture: 'zwillinge',
  },
  {
    id: 'halt',
    title: txt('Halteproblem', 'Halting problem'),
    set: txt('{ Programm#Eingabe | das Programm hält }', '{ program#input | the program halts }'),
    type: 0,
    grammars: [],
    why: txt('Man kann die Programme laufen lassen und bei „hält“ Ja sagen. Ein „Nein“ lässt sich nie sicher feststellen. Es gibt eine Grammatik vom Typ 0, aber keine vom Typ 1.', 'You can run the program and answer yes if it halts. A “no” can never be established for certain. There is a type 0 grammar but no type 1 grammar.'),
    has: null,
    alphabet: 'ab',
    samples: [],
    picture: 'lupe',
  },
];

export const languageById = (id: string): LanguageDef => LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]!;

/** Vereinbarung zu ε-Regeln, wortgleich in Ansicht und Lernmaterial. */
export const EPS_NOTE: Txt = txt(
  'ε-Regeln: Bei Typ 1 ist nur S → ε erlaubt (S steht dann auf keiner rechten Seite). Bei Typ 2 und 3 erlaubt man A → ε überall, weil man solche Regeln umformen kann.',
  'ε rules: for type 1 only S → ε is allowed (S then appears on no right side). For types 2 and 3, A → ε is allowed everywhere because such rules can be rewritten.',
);

export const TYPE_NAMES: Record<0 | 1 | 2 | 3, Txt> = {
  0: txt('Typ 0: allgemein', 'Type 0: unrestricted'),
  1: txt('Typ 1: kontextsensitiv', 'Type 1: context-sensitive'),
  2: txt('Typ 2: kontextfrei', 'Type 2: context-free'),
  3: txt('Typ 3: regulär', 'Type 3: regular'),
};
