/**
 * Übungsaufgaben: 10 Arten, die ersten fünf auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Art 10 lässt Quicksort reparieren; geprüft wird durch Ausführen im Interpreter.
 */
import { seededRandom } from '../../../sim-core';
import { traceCalls, txt, type Txt } from '../../../sim-core/info';
import { makeMergeTask, mergeCount, pairs, quickTrace, shuffled, valuesOf } from './model';

export const TASK_COUNT = 10;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['p', 'p - 1', 'hi'],
  ['p', 'p + 1', 'lo'],
  ['<', '>', '=='],
] as const;
export type Parts = [number, number, number];
/** Richtige Fassung. */
export const FIXED: Parts = [1, 1, 0];

export interface SortTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  code: string | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  /** Reparieren: fehlerhafte Fassung zu Beginn. */
  fix: Parts | null;
  solution: Txt;
}

const same = (s: string): Txt => txt(s, s);
const show = (a: readonly number[]) => `[${a.join(', ')}]`;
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
    q: txt('Was heißt „Teile und herrsche“?', 'What does “divide and conquer” mean?'),
    items: [
      txt('Aufgabe teilen, Teile lösen, Lösungen zusammensetzen.', 'Split the task, solve the parts, combine the solutions.'),
      txt('Die Aufgabe auf zwei Rechner verteilen.', 'Distribute the task to two computers.'),
      txt('Die Hälfte der Daten weglassen.', 'Leave out half of the data.'),
    ],
    why: txt('Die Teile werden nach demselben Verfahren gelöst, bis sie ganz klein sind.', 'The parts are solved in the same way until they are very small.'),
  },
  {
    q: txt('Wo wird bei Merge Sort wirklich geordnet?', 'Where does Merge Sort really put things in order?'),
    items: [txt('Beim Mischen der sortierten Teile.', 'When the sorted parts are merged.'), txt('Beim Halbieren.', 'When the list is halved.'), txt('Nur ganz am Ende.', 'Only at the very end.')],
    why: txt('Das Halbieren ändert keine Reihenfolge. Jedes Mischen ergibt einen größeren sortierten Teil.', 'Halving changes no order. Every merge produces a larger sorted part.'),
  },
  {
    q: txt('Was steht nach dem Zerlegen bei Quicksort sicher fest?', 'What is certain after partitioning in Quicksort?'),
    items: [
      txt('Der endgültige Platz des Pivots.', 'The final position of the pivot.'),
      txt('Die Reihenfolge der kleineren Werte.', 'The order of the smaller values.'),
      txt('Dass beide Teile gleich groß sind.', 'That both parts have the same size.'),
    ],
    why: txt('Links stehen nur kleinere Werte, rechts die anderen. Sortiert sind die Teile noch nicht.', 'Only smaller values are on the left, the others on the right. The parts are not sorted yet.'),
  },
  {
    q: txt('Wann hören Merge Sort und Quicksort auf zu teilen?', 'When do Merge Sort and Quicksort stop splitting?'),
    items: [
      txt('Wenn ein Teil höchstens einen Wert hat.', 'When a part has at most one value.'),
      txt('Wenn ein Teil genau vier Werte hat.', 'When a part has exactly four values.'),
      txt('Wenn der Pivot gefunden ist.', 'When the pivot has been found.'),
    ],
    why: txt('Ein einzelner Wert ist immer sortiert. Das ist die Abbruchbedingung.', 'A single value is always sorted. That is the base case.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Alle Werte sind gleich. Wie arbeitet unser Quicksort?', 'All values are equal. How does our Quicksort work?'),
    items: [
      txt('So langsam wie im schlechtesten Fall.', 'As slowly as in the worst case.'),
      txt('Besonders schnell, denn alles ist schon sortiert.', 'Especially fast because everything is already sorted.'),
      txt('Er hört nie auf.', 'It never stops.'),
    ],
    why: txt('Kein Wert ist kleiner als der Pivot. Also liegt der linke Teil immer leer und der rechte schrumpft nur um eins.', 'No value is smaller than the pivot. So the left part is always empty and the right one shrinks only by one.'),
  },
  {
    q: txt('Ein Sortierverfahren heißt stabil, wenn …', 'A sorting algorithm is called stable if …'),
    items: [
      txt('gleiche Werte ihre Reihenfolge behalten.', 'equal values keep their order.'),
      txt('es nie abstürzt.', 'it never crashes.'),
      txt('es immer gleich viele Vergleiche braucht.', 'it always needs the same number of comparisons.'),
    ],
    why: txt('Merge Sort ist hier stabil, weil er bei Gleichheit den linken Wert nimmt. Unser Quicksort ist es nicht.', 'Merge Sort is stable here because it takes the left value for ties. Our Quicksort is not.'),
  },
  {
    q: txt('Eine Liste ist schon sortiert. Welches Verfahren braucht am wenigsten Vergleiche?', 'A list is already sorted. Which algorithm needs the fewest comparisons?'),
    items: [same('Insertion Sort'), same('Merge Sort'), same('Selection Sort')],
    why: txt('Insertion Sort vergleicht jeden Wert nur mit seinem linken Nachbarn: n − 1 Vergleiche.', 'Insertion Sort compares every value only with its left neighbour: n − 1 comparisons.'),
  },
  {
    q: txt('Warum wählt man den Pivot oft zufällig?', 'Why is the pivot often chosen at random?'),
    items: [
      txt('Dann löst keine bestimmte Eingabe sicher den schlechtesten Fall aus.', 'Then no particular input is certain to cause the worst case.'),
      txt('Dann ist der schlechteste Fall unmöglich.', 'Then the worst case is impossible.'),
      txt('Dann wird Quicksort stabil.', 'Then Quicksort becomes stable.'),
    ],
    why: txt('Der schlechteste Fall bleibt möglich, ist bei vielen verschiedenen Werten aber sehr unwahrscheinlich.', 'The worst case stays possible but is very unlikely for many different values.'),
  },
];

/* ---------------- Quicksort reparieren ---------------- */
export function fixSource(p: Parts, input?: readonly number[]): string {
  return [
    'def quicksort(f, lo, hi):',
    '    if lo >= hi:',
    '        return',
    '    p = partition(f, lo, hi)',
    `    quicksort(f, lo, ${SLOTS[0][p[0]]!})`,
    `    quicksort(f, ${SLOTS[1][p[1]]!}, hi)`,
    'def partition(f, lo, hi):',
    '    pivot = f[hi]',
    '    k = lo',
    '    for i in range(lo, hi):',
    `        if f[i] ${SLOTS[2][p[2]]!} pivot:`,
    '            f[i], f[k] = f[k], f[i]',
    '            k = k + 1',
    '    f[k], f[hi] = f[hi], f[k]',
    '    return k',
    ...(input ? [`f = ${show(input)}`, `quicksort(f, 0, ${input.length - 1})`, 'print(f)'] : []),
  ].join('\n');
}
const TESTS: readonly number[][] = [
  [2, 1],
  [1, 2],
  [3, 1, 2],
  [2, 3, 1],
  [4, 1, 3, 5, 2],
  [2, 1, 2, 1],
];
export interface FixFault {
  input: readonly number[];
  /** Ausgabe; `null`, wenn die Funktion nicht fertig wird. */
  got: string | null;
}
/** Erste Eingabe, bei der die Fassung scheitert; `null` heißt: Sie sortiert alles. */
export function judgeFix(p: Parts): FixFault | null {
  for (const input of TESTS) {
    const t = traceCalls(fixSource(p, input), { maxDepth: 40 });
    const got = t.outcome === 'ok' ? t.output[0]! : null;
    if (got !== show([...input].sort((x, y) => x - y))) return { input, got };
  }
  return null;
}
/** Antwort „2 2 1“ lesen (Nummern ab 1). */
export function parseFix(raw: string): Parts | null {
  const s = raw.trim().split(/[\s,;]+/);
  if (s.length !== SLOTS.length) return null;
  const p = s.map((x) => (/^\d$/.test(x) ? Number(x) - 1 : -1));
  return p.every((k, i) => k >= 0 && k < SLOTS[i]!.length) ? (p as Parts) : null;
}
export const fixCode = (p: Parts): string => p.map((k) => k + 1).join(' ');

/* ---------------- Aufgaben ---------------- */
type Draft = Pick<SortTask, 'question' | 'answer' | 'solution'> & Partial<Pick<SortTask, 'code' | 'options' | 'fix'>>;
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

/** 1: Vergleiche beim Mischen zählen. */
const kindMerge: Maker = (rand) => {
  const { a, b } = makeMergeTask(int(rand, 5, 7), int(rand, 1, 500));
  let [i, k, cmp] = [0, 0, 0];
  while (i < a.length && k < b.length) {
    cmp++;
    if (a[i]! <= b[k]!) i++;
    else k++;
  }
  const rest = a.length + b.length - i - k;
  return {
    question: txt(`Mische die sortierten Teile ${show(a)} und ${show(b)}. Wie viele Vergleiche brauchst du?`, `Merge the sorted parts ${show(a)} and ${show(b)}. How many comparisons do you need?`),
    answer: cmp,
    solution: txt(
      `${cmp} Vergleiche. Danach ist ein Teil leer, und ${rest === 1 ? 'der letzte Wert wandert' : `die letzten ${rest} Werte wandern`} ohne Vergleich.`,
      `${cmp} comparisons. Then one part is empty, and the last ${rest === 1 ? 'value moves' : `${rest} values move`} without a comparison.`,
    ),
  };
};
/** 2: Wie oft lässt sich halbieren? */
const kindHalve: Maker = (rand) => {
  const e = int(rand, 3, 7);
  const n = 2 ** e;
  return {
    question: txt(
      `Merge Sort halbiert eine Liste mit ${n} Werten immer weiter. Nach wie vielen Halbierungen haben alle Teile nur noch einen Wert?`,
      `Merge Sort keeps halving a list of ${n} values. After how many halvings does every part have only one value?`,
    ),
    code: ['mid = (lo + hi) // 2', 'merge_sort(f, lo, mid)', 'merge_sort(f, mid + 1, hi)'].join('\n'),
    answer: e,
    solution: txt(`2 hoch ${e} = ${n}, also ${e} Halbierungen (log₂ ${n} = ${e}).`, `2 to the power of ${e} = ${n}, so ${e} halvings (log₂ ${n} = ${e}).`),
  };
};
/** 3: Endplatz des Pivots. */
const kindPlace: Maker = (rand) => {
  const f = numbers(rand, int(rand, 6, 8));
  const pivot = f[f.length - 1]!;
  const k = f.filter((x) => x < pivot).length;
  return {
    question: txt(
      `Quicksort zerlegt ${show(f)}. Pivot ist der letzte Wert, die ${pivot}. Auf welchem Index steht der Pivot danach? (Der erste Index ist 0.)`,
      `Quicksort partitions ${show(f)}. The pivot is the last value, ${pivot}. At which index is the pivot afterwards? (The first index is 0.)`,
    ),
    answer: k,
    solution: txt(`${k} Werte sind kleiner als ${pivot}. Sie belegen die Plätze davor, also steht der Pivot auf Index ${k}.`, `${k} values are smaller than ${pivot}. They take the places before it, so the pivot is at index ${k}.`),
  };
};
/** 5: Liste nach einem Zerlegen. */
const kindPartition: Maker = (rand) => {
  let f: number[];
  let items: string[];
  do {
    f = numbers(rand, 5);
    const t = quickTrace(f, 'letztes');
    const after = valuesOf(t.steps.find((s) => s.kind === 'place')!.f);
    const pivot = f[4]!;
    const loose = [...f.slice(0, 4), pivot];
    // Falsch: schon fertig sortiert; Reihenfolge nur nach „größer“ zerlegt
    const flipped = [...f.slice(0, 4).filter((x) => x > pivot), pivot, ...f.slice(0, 4).filter((x) => x < pivot)];
    const sorted = [...f].sort((x, y) => x - y);
    items = [after, sorted, flipped].map(show);
    if (after.join() === loose.join()) items = [items[0]!, items[0]!, ''];
  } while (new Set(items).size < 3);
  const pivot = f[4]!;
  return {
    question: txt(
      `Quicksort zerlegt ${show(f)} mit dem letzten Wert ${pivot} als Pivot. Wie sieht die Liste nach diesem einen Zerlegen aus?`,
      `Quicksort partitions ${show(f)} with the last value ${pivot} as the pivot. What does the list look like after this single partitioning?`,
    ),
    code: ['for i in range(lo, hi):', '    if f[i] < pivot:', '        f[i], f[k] = f[k], f[i]', '        k = k + 1', 'f[k], f[hi] = f[hi], f[k]'].join('\n'),
    ...choice(items.map(same), rand),
    solution: txt(
      `Links stehen die Werte unter ${pivot}, dann der Pivot, dann der Rest: ${items[0]!}. Ganz sortiert ist die Liste noch nicht.`,
      `The values below ${pivot} are on the left, then the pivot, then the rest: ${items[0]!}. The list is not fully sorted yet.`,
    ),
  };
};
/** 6: höchstens beim Mischen. */
const kindMergeMax: Maker = (rand) => {
  const [a, b] = [int(rand, 4, 30), int(rand, 4, 30)];
  return {
    question: txt(`Zwei sortierte Teile mit ${a} und ${b} Werten werden gemischt. Wie viele Vergleiche sind es höchstens?`, `Two sorted parts with ${a} and ${b} values are merged. What is the largest possible number of comparisons?`),
    answer: a + b - 1,
    solution: txt(`Jeder Vergleich legt einen Wert ab. Der letzte Wert braucht keinen: ${a} + ${b} − 1 = ${a + b - 1}.`, `Every comparison places one value. The last value needs none: ${a} + ${b} − 1 = ${a + b - 1}.`),
  };
};
/** 7: schlechtester Fall. */
const kindWorst: Maker = (rand) => {
  const n = int(rand, 6, 20);
  return {
    question: txt(
      `Eine Liste mit ${n} verschiedenen Werten ist schon sortiert. Quicksort nimmt immer den letzten Wert als Pivot. Wie viele Vergleiche sind es?`,
      `A list of ${n} different values is already sorted. Quicksort always takes the last value as the pivot. How many comparisons are there?`,
    ),
    answer: pairs(n),
    solution: txt(`Jeder Teil verliert nur den Pivot: ${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}.`, `Every part loses only the pivot: ${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}.`),
  };
};
/** 8: Merge Sort ganz von Hand. */
const kindTotal: Maker = (rand) => {
  const f = numbers(rand, 4);
  const total = mergeCount(f);
  return {
    question: txt(`Merge Sort sortiert ${show(f)}. Wie viele Vergleiche sind es insgesamt?`, `Merge Sort sorts ${show(f)}. How many comparisons are there in total?`),
    answer: total,
    solution: txt(`Die beiden Paare brauchen je 1 Vergleich, das Mischen am Ende ${total - 2}. Zusammen ${total}.`, `The two pairs need 1 comparison each, the merge at the end ${total - 2}. Together ${total}.`),
  };
};
/** 10: Quicksort reparieren. */
const STARTS: readonly Parts[] = [
  [0, 1, 0],
  [1, 0, 1],
  [1, 1, 1],
  [2, 1, 2],
  [1, 2, 0],
];
const kindFix: Maker = (_rand, round) => ({
  question: txt('Dieser Quicksort soll aufsteigend sortieren, hat aber Fehler. Repariere ihn: Tippe die Teile an.', 'This Quicksort should sort in ascending order but has faults. Repair it: tap the parts.'),
  answer: 0,
  fix: STARTS[round % STARTS.length]!,
  solution: txt('Links bis p - 1, rechts ab p + 1, nach vorn kommt f[i] < pivot. Der Pivot selbst steht schon richtig.', 'Left up to p - 1, right from p + 1, and f[i] < pivot moves to the front. The pivot itself is already in place.'),
});
const MAKERS: readonly Maker[] = [kindMerge, kindHalve, kindPlace, factTask(WORDS), kindPartition, kindMergeMax, kindWorst, kindTotal, factTask(DEEP), kindFix];

export function makeTask(n: number): SortTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 19), round);
  return { n, kind, level: kind <= 5 ? 'basic' : 'advanced', code: null, options: null, fix: null, ...draft };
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
