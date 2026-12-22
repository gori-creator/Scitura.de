/**
 * Übungsaufgaben: 10 Arten, die ersten fünf auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Art 10 lässt Selection Sort reparieren; geprüft wird durch Ausführen im Interpreter.
 */
import { seededRandom } from '../../../sim-core';
import { pairs, runSort, traceCalls, txt, type Txt } from '../../../sim-core/info';
import { field, stabTable } from './model';

export const TASK_COUNT = 10;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['0', 'i', 'n - 1'],
  ['n - 1', 'n', 'i'],
  ['>', '==', '<'],
] as const;
export type Parts = [number, number, number];
/** Richtige Fassung. */
export const FIXED: Parts = [1, 1, 2];

export interface SortTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  code: string | null;
  /** Reihung, die als Karten gezeigt wird. */
  cards: readonly number[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  /** Reparieren: fehlerhafte Fassung zu Beginn. */
  fix: Parts | null;
  solution: Txt;
}

export const show = (a: readonly number[]) => `[${a.join(', ')}]`;
const same = (s: string): Txt => txt(s, s);
function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffled(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}
export const WORDS: readonly Fact[] = [
  {
    q: txt('Was steht nach dem ersten Durchlauf sicher richtig?', 'What is certainly in the right place after the first pass?'),
    items: [txt('Der kleinste Wert ganz vorn.', 'The smallest value at the very front.'), txt('Der größte Wert ganz hinten.', 'The largest value at the very end.'), txt('Alle Werte.', 'All values.')],
    why: txt('Das Minimum der ganzen Liste wird gesucht und auf Platz 0 getauscht.', 'The minimum of the whole list is found and swapped to position 0.'),
  },
  {
    q: txt('Was merkt sich die Variable m?', 'What does the variable m remember?'),
    items: [
      txt('Den Platz des kleinsten Werts, der bisher gefunden wurde.', 'The position of the smallest value found so far.'),
      txt('Den kleinsten Wert selbst.', 'The smallest value itself.'),
      txt('Die Zahl der Vertauschungen.', 'The number of swaps.'),
    ],
    why: txt('m ist ein Index. Den Wert liest man mit f[m]. Den Platz braucht man später zum Tauschen.', 'm is an index. The value is f[m]. The position is needed later for the swap.'),
  },
  {
    q: txt('Wann wird getauscht?', 'When are values swapped?'),
    items: [txt('Höchstens einmal, am Ende eines Durchlaufs.', 'At most once, at the end of a pass.'), txt('Bei jedem neuen Minimum.', 'At every new minimum.'), txt('Nach jedem Vergleich.', 'After every comparison.')],
    why: txt('Während der Suche ändert sich nur m. Erst wenn die Suche fertig ist, wird getauscht.', 'During the search only m changes. The swap comes when the search is finished.'),
  },
  {
    q: txt('Warum beginnt die Suche in jedem Durchlauf einen Platz weiter rechts?', 'Why does the search start one position further right in every pass?'),
    items: [
      txt('Weil vorn schon ein Wert mehr endgültig steht.', 'Because one more value at the front is in its final place.'),
      txt('Weil der erste Wert gelöscht wird.', 'Because the first value is deleted.'),
      txt('Weil der größte Wert hinten steht.', 'Because the largest value is at the end.'),
    ],
    why: txt('Nach i Durchläufen stehen die i kleinsten Werte vorn. Sie werden nicht mehr angesehen.', 'After i passes the i smallest values are at the front. They are not looked at again.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Wird [2a, 2b, 1] mit Selection Sort stabil sortiert?', 'Does Selection Sort sort [2a, 2b, 1] in a stable way?'),
    items: [
      txt('Nein, 2a springt beim Tausch hinter 2b.', 'No, the swap makes 2a jump behind 2b.'),
      txt('Ja, gleiche Werte werden nie bewegt.', 'Yes, equal values are never moved.'),
      txt('Ja, denn verglichen wird mit <.', 'Yes, because it compares with <.'),
    ],
    why: txt('Die 1 tauscht mit 2a. Danach steht [1, 2b, 2a]: Die beiden Zweien haben ihre Reihenfolge verloren.', 'The 1 swaps with 2a. The result is [1, 2b, 2a]: the two twos have lost their order.'),
  },
  {
    q: txt('Wann lohnt sich Selection Sort am ehesten?', 'When is Selection Sort most worthwhile?'),
    items: [
      txt('Wenn Vergleichen billig, Bewegen aber teuer ist.', 'When comparing is cheap but moving is expensive.'),
      txt('Wenn die Liste schon sortiert ist.', 'When the list is already sorted.'),
      txt('Wenn die Liste sehr lang ist.', 'When the list is very long.'),
    ],
    why: txt('Es tauscht höchstens (n − 1)-mal. Bei den Vergleichen spart es nie etwas.', 'It swaps at most n − 1 times. It never saves any comparisons.'),
  },
  {
    q: txt('Könnte ein vorzeitiger Abbruch wie bei Bubble Sort helfen: „Kein Tausch, also fertig“?', 'Would an early exit as in Bubble Sort help: “no swap, so finished”?'),
    items: [
      txt('Nein, ohne Tausch steht nur das Minimum schon vorn.', 'No, without a swap only the minimum is already at the front.'),
      txt('Ja, dann ist die ganze Liste sortiert.', 'Yes, then the whole list is sorted.'),
      txt('Ja, aber nur bei gleichen Werten.', 'Yes, but only for equal values.'),
    ],
    why: txt('Beispiel [1, 3, 2]: Der erste Durchlauf tauscht nicht, trotzdem ist die Liste noch nicht sortiert.', 'Example [1, 3, 2]: the first pass does not swap, yet the list is not sorted.'),
  },
  {
    q: txt('Die Suche vergleicht mit <. Was ändert sich mit <=?', 'The search compares with <. What changes with <=?'),
    items: [
      txt('Bei gleichen Werten wird der letzte genommen, das führt zu unnötigen Tauschen.', 'For equal values the last one is taken, which causes unnecessary swaps.'),
      txt('Es sortiert absteigend.', 'It sorts in descending order.'),
      txt('Es braucht weniger Vergleiche.', 'It needs fewer comparisons.'),
    ],
    why: txt('[1, 1] wird mit < nicht verändert. Mit <= tauschen die beiden Einsen die Plätze.', '[1, 1] is left alone with <. With <= the two ones swap places.'),
  },
];

/* ---------------- Selection Sort reparieren ---------------- */
export function fixSource(p: Parts, input?: readonly number[]): string {
  return [
    'def selection_sort(f):',
    '    n = len(f)',
    '    for i in range(n - 1):',
    `        m = ${SLOTS[0][p[0]]!}`,
    `        for j in range(i + 1, ${SLOTS[1][p[1]]!}):`,
    `            if f[j] ${SLOTS[2][p[2]]!} f[m]:`,
    '                m = j',
    '        if m != i:',
    '            f[i], f[m] = f[m], f[i]',
    ...(input ? [`f = ${show(input)}`, 'selection_sort(f)', 'print(f)'] : []),
  ].join('\n');
}
const TESTS: readonly number[][] = [
  [2, 1],
  [3, 1, 2],
  [3, 2, 1],
  [1, 2, 3],
  [4, 2, 5, 1, 3],
  [2, 1, 2, 1],
];
export interface FixFault {
  input: readonly number[];
  got: string;
}
/** Erste Eingabe, bei der die Fassung scheitert; `null` heißt: Sie sortiert alles. */
export function judgeFix(p: Parts): FixFault | null {
  for (const input of TESTS) {
    const t = traceCalls(fixSource(p, input));
    const got = t.output[0] ?? '';
    if (got !== show([...input].sort((x, y) => x - y))) return { input, got };
  }
  return null;
}
/** Antwort „2 2 3“ lesen (Nummern ab 1). */
export function parseFix(raw: string): Parts | null {
  const s = raw.trim().split(/[\s,;]+/);
  if (s.length !== SLOTS.length) return null;
  const p = s.map((x) => (/^\d$/.test(x) ? Number(x) - 1 : -1));
  return p.every((k, i) => k >= 0 && k < SLOTS[i]!.length) ? (p as Parts) : null;
}
export const fixCode = (p: Parts): string => p.map((k) => k + 1).join(' ');

/* ---------------- Aufgaben ---------------- */
type Draft = Pick<SortTask, 'question' | 'answer' | 'solution'> & Partial<Pick<SortTask, 'code' | 'options' | 'fix' | 'cards'>>;
type Maker = (rand: () => number, round: number) => Draft;
const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const factTask =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.items, rand), solution: f.why };
  };
/** Verschiedene Zahlen von 1 bis 20. */
const numbers = (rand: () => number, n: number): number[] =>
  shuffled(
    Array.from({ length: 20 }, (_, i) => i + 1),
    rand,
  ).slice(0, n);
/** Liste nach k Durchläufen als Auswahl zwischen drei verschiedenen Listen. */
function passChoice(rand: () => number, n: number, k: number): { f: number[]; opts: { options: Txt[]; answer: number }; right: string; passes: number[][] } {
  for (;;) {
    const f = numbers(rand, n);
    const { passes } = runSort('selection', f);
    // Falsch: das Minimum eingeschoben statt getauscht, oder Nachbarn getauscht wie bei Bubble Sort
    const items = [passes[k - 1]!, stabTable(f, true).rows[k]!.f, runSort('bubble', f).passes[k - 1]!].map(show);
    const up = show([...f].sort((x, y) => x - y));
    if (new Set([...items, up]).size === 4) return { f, opts: choice(items.map(same), rand), right: items[0]!, passes };
  }
}

/** 1: Liste nach dem ersten Durchlauf. */
const kindFirst: Maker = (rand) => {
  const { f, opts, right } = passChoice(rand, 5, 1);
  const min = Math.min(...f);
  return {
    question: txt('Selection Sort macht einen Durchlauf. Wie sieht die Liste danach aus?', 'Selection Sort makes one pass. What does the list look like afterwards?'),
    cards: f,
    ...opts,
    solution: txt(`${right}: Das Minimum ${min} tauscht mit der ${f[0]} auf Platz 0. Alle anderen bleiben stehen.`, `${right}: the minimum ${min} swaps with ${f[0]} at position 0. All others stay.`),
  };
};
/** 2: Vergleiche in einem Durchlauf. */
const kindPass: Maker = (rand) => {
  const n = int(rand, 6, 12);
  const k = int(rand, 1, 4);
  return {
    question: txt(`Eine Liste hat ${n} Werte. Wie viele Vergleiche macht Selection Sort im ${k}. Durchlauf?`, `A list has ${n} values. How many comparisons does Selection Sort make in pass ${k}?`),
    code: ['for i in range(n - 1):', '    m = i', '    for j in range(i + 1, n):', '        if f[j] < f[m]:'].join('\n'),
    answer: n - k,
    solution: txt(`Im ersten Durchlauf sind es ${n - 1}, danach je einer weniger. Im ${k}. Durchlauf also ${n} − ${k} = ${n - k}.`, `The first pass has ${n - 1}, then one fewer each time. So pass ${k} has ${n} − ${k} = ${n - k}.`),
  };
};
/** 3: Vertauschungen für eine kurze Liste. */
const kindSwaps: Maker = (rand) => {
  let f = numbers(rand, 5);
  while (field(f).swaps < 2) f = numbers(rand, 5);
  const k = field(f).swaps;
  const path = [f, ...runSort('selection', f).passes].map(show).filter((x, i, a) => x !== a[i - 1]);
  return {
    question: txt('Wie viele Vertauschungen braucht Selection Sort für diese Liste insgesamt?', 'How many swaps does Selection Sort need for this list in total?'),
    cards: f,
    answer: k,
    solution: txt(`${path.join(' → ')}. Das sind ${k} Vertauschungen.`, `${path.join(' → ')}. That is ${k} swaps.`),
  };
};
/** 5: höchste Zahl der Vertauschungen. */
const kindMost: Maker = (rand) => {
  const n = int(rand, 6, 40);
  return {
    question: txt(`Eine Liste hat ${n} Werte. Wie oft tauscht Selection Sort höchstens?`, `A list has ${n} values. At most how many swaps does Selection Sort make?`),
    answer: n - 1,
    solution: txt(`Es gibt ${n} − 1 = ${n - 1} Durchläufe mit je höchstens einem Tausch.`, `There are ${n} − 1 = ${n - 1} passes with at most one swap each.`),
  };
};
/** 6: Vergleiche bei sortierter Liste. */
const kindTotal: Maker = (rand) => {
  const n = int(rand, 6, 20);
  return {
    question: txt(`Eine Liste mit ${n} Werten ist schon sortiert. Wie viele Vergleiche macht Selection Sort trotzdem?`, `A list of ${n} values is already sorted. How many comparisons does Selection Sort still make?`),
    answer: pairs(n),
    solution: txt(`${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}. Die Reihenfolge der Werte ist egal.`, `${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}. The order of the values does not matter.`),
  };
};
/** 7: Liste nach zwei Durchläufen. */
const kindSecond: Maker = (rand) => {
  const { f, opts, right, passes } = passChoice(rand, 6, 2);
  return {
    question: txt('Wie sieht die Liste nach dem zweiten Durchlauf aus?', 'What does the list look like after the second pass?'),
    cards: f,
    ...opts,
    solution: txt(`Nach dem ersten: ${show(passes[0]!)}. Nach dem zweiten: ${right}. Die zwei kleinsten Werte stehen vorn.`, `After the first: ${show(passes[0]!)}. After the second: ${right}. The two smallest values are at the front.`),
  };
};
/** 8: wie oft sich das Minimum im ersten Durchlauf ändert. */
const kindMinima: Maker = (rand) => {
  let f = numbers(rand, 7);
  const count = () => field(f).rows[0]!.cells.filter((c) => c === 'min').length;
  while (count() < 1) f = numbers(rand, 7);
  const lows = f.filter((x, i) => i > 0 && f.slice(0, i).every((y) => y > x));
  return {
    question: txt('Wie oft wird im ersten Durchlauf m = j ausgeführt?', 'How often is m = j carried out in the first pass?'),
    cards: f,
    answer: count(),
    solution: txt(
      `Start mit m = 0, also ${f[0]}. Kleiner als alles davor: ${lows.join(', ')}. Das Minimum ändert sich ${lows.length}-mal.`,
      `Start with m = 0, so ${f[0]}. Smaller than everything before: ${lows.join(', ')}. The minimum changes ${lows.length === 1 ? 'once' : `${lows.length} times`}.`,
    ),
  };
};
/** 10: Selection Sort reparieren. */
const STARTS: readonly Parts[] = [
  [0, 0, 2],
  [2, 1, 0],
  [1, 0, 0],
  [0, 1, 0],
  [2, 0, 2],
];
const kindFix: Maker = (_rand, round) => ({
  question: txt('Dieses Selection Sort soll aufsteigend sortieren, hat aber Fehler. Repariere es: Tippe die Teile an.', 'This Selection Sort should sort in ascending order but has faults. Repair it: tap the parts.'),
  answer: 0,
  fix: STARTS[round % STARTS.length]!,
  solution: txt('Die Suche startet mit m = i, geht bis zum letzten Platz (range bis n) und sucht mit < den kleinsten Wert.', 'The search starts with m = i, goes to the last position (range up to n) and uses < to find the smallest value.'),
});
const MAKERS: readonly Maker[] = [kindFirst, kindPass, kindSwaps, factTask(WORDS), kindMost, kindTotal, kindSecond, kindMinima, factTask(DEEP), kindFix];

export function makeTask(n: number): SortTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 67), round);
  return { n, kind, level: kind <= 5 ? 'basic' : 'advanced', code: null, cards: null, options: null, fix: null, ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: SortTask, raw: string): Verdict {
  if (task.fix) {
    const p = parseFix(raw);
    return p ? (judgeFix(p) ? 'wrong' : 'ok') : 'invalid';
  }
  const s = raw.trim();
  if (!/^\d+$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) return x < 1 || x > task.options.length ? 'invalid' : x - 1 === task.answer ? 'ok' : 'wrong';
  return x === task.answer ? 'ok' : 'wrong';
}
