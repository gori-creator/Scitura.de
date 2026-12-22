/**
 * Reguläre Grammatik ↔ endlicher Automat: Jedes Nichtterminal ist ein
 * Zustand, A → aB ein Pfeil, A → ε macht A zum Endzustand, A → a führt in
 * einen zusätzlichen Endzustand E. Nur Grammatiken, bei denen so ein
 * deterministischer Automat entsteht, werden gezeigt.
 */
import { makeDfa, type Dfa } from '../../../sim-core/info';
import { grammarOf, txt, type Grammar, type Txt } from './model';

export type RegularId = 'endet-ab' | 'gerade' | 'astarbstar' | 'name' | 'a-plus-b' | 'dreier';

export interface RegularDef {
  id: RegularId;
  title: Txt;
  grammar: Grammar;
  /** Lage der Zustände (Rastereinheiten), je Nichtterminal, E zuletzt. */
  at: [number, number][];
  has: (w: string) => boolean;
  samples: string[];
  /** Was sich der jeweilige Zustand merkt. */
  memory: Txt[];
  picture: string;
}

export const REGULARS: readonly RegularDef[] = [
  {
    id: 'endet-ab',
    title: txt('endet auf ab', 'ends with ab'),
    grammar: grammarOf(['S>aA', 'S>bS', 'A>aA', 'A>bB', 'B>aA', 'B>bS', 'B>']),
    at: [
      [3, 8],
      [12, 4],
      [20, 12],
    ],
    has: (w) => w.endsWith('ab') && /^[ab]*$/.test(w),
    samples: ['ab', 'baab', 'aba', 'bbab'],
    memory: [txt('noch nichts Passendes', 'nothing useful yet'), txt('zuletzt ein a', 'last was a'), txt('zuletzt ab', 'last was ab')],
    picture: 'weiche',
  },
  {
    id: 'gerade',
    title: txt('gerade viele a', 'even number of a'),
    grammar: grammarOf(['S>bS', 'S>aA', 'S>', 'A>bA', 'A>aS']),
    at: [
      [5, 8],
      [18, 8],
    ],
    has: (w) => /^[ab]*$/.test(w) && [...w].filter((c) => c === 'a').length % 2 === 0,
    samples: ['abab', 'bbb', 'aab', 'ab'],
    memory: [txt('gerade viele a', 'even number of a'), txt('ungerade viele a', 'odd number of a')],
    picture: 'muenzen',
  },
  {
    id: 'astarbstar',
    title: txt('a*b*', 'a*b*'),
    grammar: grammarOf(['S>aS', 'S>bB', 'S>', 'B>bB', 'B>']),
    at: [
      [5, 8],
      [18, 8],
    ],
    has: (w) => /^a*b*$/.test(w),
    samples: ['aabb', 'bbb', 'aba', 'a'],
    memory: [txt('noch kein b', 'no b yet'), txt('schon ein b', 'a b was read')],
    picture: 'dominos',
  },
  {
    id: 'name',
    title: txt('Bezeichner (a, b, 1)', 'identifier (a, b, 1)'),
    grammar: grammarOf(['S>aR', 'S>bR', 'R>aR', 'R>bR', 'R>1R', 'R>']),
    at: [
      [5, 8],
      [18, 8],
    ],
    has: (w) => /^[ab][ab1]*$/.test(w),
    samples: ['a1b', 'b11', '1ab', 'ab'],
    memory: [txt('noch kein Zeichen', 'no symbol yet'), txt('Name beginnt richtig', 'name started correctly')],
    picture: 'etiketten',
  },
  {
    id: 'a-plus-b',
    title: txt('mindestens ein a, dann ein b', 'at least one a, then one b'),
    grammar: grammarOf(['S>aA', 'A>aA', 'A>b']),
    at: [
      [3, 8],
      [11, 8],
      [20, 8],
    ],
    has: (w) => /^a+b$/.test(w),
    samples: ['ab', 'aaab', 'aba', 'b'],
    memory: [txt('noch nichts', 'nothing yet'), txt('mindestens ein a', 'at least one a'), txt('fertig', 'done')],
    picture: 'bloecke',
  },
  {
    id: 'dreier',
    title: txt('Länge durch 3 teilbar', 'length divisible by 3'),
    grammar: grammarOf(['S>aA', 'S>', 'A>aB', 'B>aS']),
    at: [
      [4, 12],
      [12, 3],
      [20, 12],
    ],
    has: (w) => /^a*$/.test(w) && w.length % 3 === 0,
    samples: ['aaa', 'aaaaaa', 'aaaa', 'a'],
    memory: [txt('Rest 0', 'remainder 0'), txt('Rest 1', 'remainder 1'), txt('Rest 2', 'remainder 2')],
    picture: 'muenzen',
  },
];

export const regularById = (id: string): RegularDef => REGULARS.find((r) => r.id === id) ?? REGULARS[0]!;

export interface Automaton {
  dfa: Dfa;
  /** Name je Zustand (Nichtterminal bzw. „E“ für den Zusatzzustand). */
  names: string[];
  /** Zu jeder Regel der Pfeil (`sym` = -1: Regel A → ε macht den Zustand zum Endzustand). */
  arrows: { from: number; sym: number; to: number }[];
}

/** Aus der rechtslinearen Grammatik einen Automaten bauen. */
export function automatonOf(g: Grammar, at: readonly (readonly [number, number])[]): Automaton {
  const terminals = [...g.t].sort();
  const names = [...g.n];
  const needsExtra = g.rules.some((r) => r.r.length === 1 && g.t.includes(r.r[0]!));
  if (needsExtra) names.push('E');
  const extra = names.length - 1;
  const delta: string[][] = names.map(() => terminals.map(() => '-'));
  const accept: number[] = needsExtra ? [extra] : [];
  const arrows = g.rules.map((rule) => {
    const from = names.indexOf(rule.l[0]!);
    if (!rule.r.length) {
      accept.push(from);
      return { from, sym: -1, to: from };
    }
    const sym = terminals.indexOf(rule.r[0]!);
    const to = rule.r.length === 2 ? names.indexOf(rule.r[1]!) : extra;
    delta[from]![sym] = String(to);
    return { from, sym, to };
  });
  const dfa = makeDfa(
    terminals.join(''),
    0,
    accept,
    delta.map((row) => row.join('')),
    at,
  );
  return { dfa, names, arrows };
}

/**
 * Und zurück: aus dem Automaten die Grammatik. Endzustände bekommen A → ε
 * (außer dem Zusatzzustand E, für ihn entsteht A → a).
 */
export function grammarFromAutomaton(a: Automaton): Grammar {
  const rules: string[] = [];
  const { dfa, names } = a;
  dfa.states.forEach((s, i) => {
    if (names[i] === 'E') return;
    dfa.alphabet.forEach((ch, k) => {
      const t = dfa.delta[i]![k];
      if (t === null || t === undefined) return;
      rules.push(`${names[i]}>${ch}${names[t] === 'E' ? '' : names[t]}`);
    });
    if (s.accept) rules.push(`${names[i]}>`);
  });
  return grammarOf(rules);
}

/** Satzform nach `k` gelesenen Zeichen: gelesener Teil und das Nichtterminal. */
export function formAfter(a: Automaton, path: readonly (number | null)[], word: string, k: number): string {
  const q = path[k];
  if (q === null || q === undefined) return `${word.slice(0, k)} …`;
  return `${word.slice(0, k)}${a.names[q] === 'E' ? '' : a.names[q]}`;
}
