/**
 * Übungsaufgaben: 10 Arten, die ersten fünf auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Art 10 lässt Merge Sort reparieren; geprüft wird durch Ausführen im Interpreter.
 */
import { seededRandom } from '../../../sim-core';
import { mergeBounds, mergeCount, traceCalls, txt, type Txt } from '../../../sim-core/info';
import { GOOD, makeCards } from './model';

export const TASK_COUNT = 10;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['mid', 'mid + 1', 'hi'],
  ['==', '>=', '<='],
  ['f[t]', 'f[mid + t]', 'f[lo + t]'],
] as const;
export type Parts = [number, number, number];
/** Richtige Fassung. */
export const FIXED: Parts = [1, 2, 2];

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
    items: [txt('Beim Mischen der sortierten Teile.', 'When the sorted parts are merged.'), txt('Beim Halbieren.', 'When the list is halved.'), txt('Nur beim allerletzten Schritt.', 'Only in the very last step.')],
    why: txt('Das Halbieren ändert keine Reihenfolge. Jedes Mischen ergibt einen größeren sortierten Teil.', 'Halving changes no order. Every merge produces a larger sorted part.'),
  },
  {
    q: txt('Wann hört Merge Sort auf zu teilen?', 'When does Merge Sort stop splitting?'),
    items: [
      txt('Wenn ein Teil höchstens einen Wert hat.', 'When a part has at most one value.'),
      txt('Wenn ein Teil genau zwei Werte hat.', 'When a part has exactly two values.'),
      txt('Wenn ein Teil schon sortiert ist.', 'When a part is already sorted.'),
    ],
    why: txt('Ein einzelner Wert ist immer sortiert. Ob ein größerer Teil schon sortiert ist, prüft das Programm nicht.', 'A single value is always sorted. The program does not check whether a larger part is already sorted.'),
  },
  {
    q: txt('Wozu braucht merge die neue Liste c?', 'Why does merge need the new list c?'),
    items: [
      txt('Damit kein Wert überschrieben wird, der noch gebraucht wird.', 'So that no value is overwritten that is still needed.'),
      txt('Damit weniger Vergleiche nötig sind.', 'So that fewer comparisons are needed.'),
      txt('Damit das Original unverändert bleibt.', 'So that the original stays unchanged.'),
    ],
    why: txt('Schriebe man direkt nach f, gingen Werte aus dem linken Teil verloren. Am Ende wird c nach f zurückkopiert.', 'Writing directly into f would lose values from the left part. At the end c is copied back into f.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Warum steht beim Mischen <= und nicht <?', 'Why does merging use <= and not <?'),
    items: [
      txt('Damit gleiche Werte ihre Reihenfolge behalten.', 'So that equal values keep their order.'),
      txt('Damit das Programm überhaupt aufhört.', 'So that the program stops at all.'),
      txt('Damit kein Wert verloren geht.', 'So that no value gets lost.'),
    ],
    why: txt('Bei Gleichstand kommt der linke Wert zuerst. Mit < wäre das Ergebnis auch sortiert, aber nicht mehr stabil.', 'For a tie the left value comes first. With < the result would be sorted too, but no longer stable.'),
  },
  {
    q: txt('Eine Liste ist schon sortiert. Was macht Merge Sort?', 'A list is already sorted. What does Merge Sort do?'),
    items: [
      txt('Trotzdem alles teilen und mischen, mit etwa halb so vielen Vergleichen.', 'Still split and merge everything, with about half as many comparisons.'),
      txt('Nach dem ersten Vergleich aufhören.', 'Stop after the first comparison.'),
      txt('Genau so viele Vergleiche wie im schlechtesten Fall.', 'Exactly as many comparisons as in the worst case.'),
    ],
    why: txt('Bei jedem Mischen ist der linke Teil zuerst leer. Der rechte wandert dann ohne Vergleich.', 'In every merge the left part is empty first. The right one then moves without a comparison.'),
  },
  {
    q: txt('Was braucht Merge Sort zusätzlich zur Liste mit n Werten?', 'What does Merge Sort need in addition to the list of n values?'),
    items: [txt('Platz für bis zu n weitere Werte.', 'Space for up to n more values.'), txt('Nur Platz für einen einzigen Wert.', 'Only space for a single value.'), txt('Platz für n · n Werte.', 'Space for n · n values.')],
    why: txt('Beim letzten Mischen stehen alle n Werte noch einmal in der neuen Liste c.', 'In the last merge all n values are in the new list c once more.'),
  },
  {
    q: txt('Statt 1000 Werten sind es 2000. Wie wächst die Zahl der Vergleiche ungefähr?', 'There are 2000 values instead of 1000. Roughly how does the number of comparisons grow?'),
    items: [txt('Etwas mehr als aufs Doppelte.', 'To a little more than double.'), txt('Aufs Vierfache.', 'To four times as many.'), txt('Um genau einen Vergleich.', 'By exactly one comparison.')],
    why: txt('Es gibt eine Ebene mehr, und jede ist doppelt so breit: höchstens 19 953 statt 8977.', 'There is one more level and each is twice as wide: at most 19,953 instead of 8977.'),
  },
];

/* ---------------- Merge Sort reparieren ---------------- */
/** Zeilen der richtigen Fassung (ab 1), in denen eine Lücke steckt. */
const GAPS: Record<number, (p: Parts) => string> = {
  6: (p) => `    merge_sort(f, ${SLOTS[0][p[0]]!}, hi)`,
  13: (p) => `        if f[i] ${SLOTS[1][p[1]]!} f[k]:`,
  26: (p) => `        ${SLOTS[2][p[2]]!} = c[t]`,
};
const line = (p: Parts, no: number): string => GAPS[no]?.(p) ?? GOOD[no - 1]!;
export function fixSource(p: Parts, input?: readonly number[]): string {
  return [...GOOD.map((_, i) => line(p, i + 1)), ...(input ? [`f = ${show(input)}`, `merge_sort(f, 0, ${input.length - 1})`, 'print(f)'] : [])].join('\n');
}
/** Gekürzte Fassung für die Anzeige; „…“ steht für richtige, weggelassene Zeilen. */
export const fixView = (p: Parts): string => [line(p, 1), '    …', line(p, 5), line(p, 6), line(p, 7), line(p, 8), '    …', line(p, 13), '        …', line(p, 26)].join('\n');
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
/** Antwort „2 3 3“ lesen (Nummern ab 1). */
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
const up = (x: number, y: number) => x - y;

/** 1: Vergleiche beim Mischen zählen. */
const kindMerge: Maker = (rand) => {
  const n = int(rand, 5, 7);
  const cards = makeCards(n, int(rand, 1, 90), 'stapel');
  const [a, b] = [cards.slice(0, Math.ceil(n / 2)), cards.slice(Math.ceil(n / 2))];
  let [i, k] = [0, 0];
  while (i < a.length && k < b.length) {
    if (a[i]! <= b[k]!) i++;
    else k++;
  }
  const rest = n - i - k;
  return {
    question: txt(`Mische die sortierten Teile ${show(a)} und ${show(b)}. Wie viele Vergleiche brauchst du?`, `Merge the sorted parts ${show(a)} and ${show(b)}. How many comparisons do you need?`),
    answer: i + k,
    solution: txt(
      `Nach ${i + k} Vergleichen ist ein Teil leer. ${rest === 1 ? 'Der letzte Wert wandert' : `Die letzten ${rest} Werte wandern`} ohne Vergleich.`,
      `After ${i + k} comparisons one part is empty. The last ${rest === 1 ? 'value moves' : `${rest} values move`} without a comparison.`,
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
/** 3: Liste vor dem letzten Mischen. */
const kindBefore: Maker = (rand) => {
  for (;;) {
    const f = numbers(rand, 6);
    const right = [...f.slice(0, 3).sort(up), ...f.slice(3).sort(up)];
    // Falsch: nur Paare geordnet; schon ganz sortiert
    const items = [right, [0, 2, 4].flatMap((i) => f.slice(i, i + 2).sort(up)), [...f].sort(up)].map(show);
    if (new Set([...items, show(f)]).size < 4) continue;
    return {
      question: txt('Merge Sort hat beide Hälften sortiert. Das letzte Mischen fehlt noch. Wie sieht die Liste aus?', 'Merge Sort has sorted both halves. The last merge is still missing. What does the list look like?'),
      cards: f,
      ...choice(items.map(same), rand),
      solution: txt(
        `Links ${show(right.slice(0, 3))}, rechts ${show(right.slice(3))}. Erst das letzte Mischen ordnet beide Teile zusammen.`,
        `Left ${show(right.slice(0, 3))}, right ${show(right.slice(3))}. Only the last merge puts both parts in order together.`,
      ),
    };
  }
};
/** 5: Mitte berechnen. */
const kindMid: Maker = (rand) => {
  const lo = int(rand, 0, 9);
  const hi = lo + int(rand, 3, 10);
  const mid = Math.floor((lo + hi) / 2);
  const odd = (lo + hi) % 2;
  return {
    question: txt(`Der Aufruf merge_sort(f, ${lo}, ${hi}) teilt seinen Teil. Welchen Wert hat mid?`, `The call merge_sort(f, ${lo}, ${hi}) splits its part. What is the value of mid?`),
    code: ['mid = (lo + hi) // 2', 'merge_sort(f, lo, mid)', 'merge_sort(f, mid + 1, hi)'].join('\n'),
    answer: mid,
    solution: txt(
      `(${lo} + ${hi}) // 2 = ${lo + hi} // 2 = ${mid}${odd ? ' (abgerundet)' : ''}. Links ${lo} bis ${mid}, rechts ${mid + 1} bis ${hi}.`,
      `(${lo} + ${hi}) // 2 = ${lo + hi} // 2 = ${mid}${odd ? ' (rounded down)' : ''}. Left ${lo} to ${mid}, right ${mid + 1} to ${hi}.`,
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
/** 7: Zahl der Aufrufe. */
const kindCalls: Maker = (rand) => {
  const n = int(rand, 5, 40);
  return {
    question: txt(`Wie oft wird merge_sort bei ${n} Werten insgesamt aufgerufen? Zähle den ersten Aufruf mit.`, `How often is merge_sort called in total for ${n} values? Include the first call.`),
    answer: 2 * n - 1,
    solution: txt(`${n} Aufrufe für einzelne Werte und ${n - 1} Aufrufe, die mischen: ${n} + ${n - 1} = ${2 * n - 1}.`, `${n} calls for single values and ${n - 1} calls that merge: ${n} + ${n - 1} = ${2 * n - 1}.`),
  };
};
/** 8: Merge Sort ganz von Hand. */
const kindTotal: Maker = (rand) => {
  const f = numbers(rand, 5);
  const [a, b, all] = [mergeCount(f.slice(0, 3)), mergeCount(f.slice(3)), mergeCount(f)];
  return {
    question: txt('Merge Sort sortiert diese Liste. Wie viele Vergleiche sind es insgesamt?', 'Merge Sort sorts this list. How many comparisons are there in total?'),
    cards: f,
    answer: all,
    solution: txt(
      `Linker Teil ${show(f.slice(0, 3))}: ${a}. Rechter Teil ${show(f.slice(3))}: ${b}. Letztes Mischen: ${all - a - b}. Zusammen ${all} (höchstens ${mergeBounds(5).max}).`,
      `Left part ${show(f.slice(0, 3))}: ${a}. Right part ${show(f.slice(3))}: ${b}. Last merge: ${all - a - b}. Together ${all} (at most ${mergeBounds(5).max}).`,
    ),
  };
};
/** 10: Merge Sort reparieren. */
const STARTS: readonly Parts[] = [
  [2, 2, 0],
  [1, 0, 0],
  [0, 1, 2],
  [2, 0, 2],
  [1, 1, 1],
];
const kindFix: Maker = (_rand, round) => ({
  question: txt(
    'Dieses Merge Sort soll aufsteigend sortieren, hat aber Fehler („…“: richtige Zeilen). Repariere es: Tippe die Teile an.',
    'This Merge Sort should sort in ascending order but has faults (“…”: correct lines). Repair it: tap the parts.',
  ),
  answer: 0,
  fix: STARTS[round % STARTS.length]!,
  solution: txt('Rechts geht es ab mid + 1 weiter. Der kleinere Wert kommt zuerst (<=). c gehört ab Platz lo zurück nach f.', 'The right part starts at mid + 1. The smaller value comes first (<=). c goes back into f from position lo.'),
});
const MAKERS: readonly Maker[] = [kindMerge, kindHalve, kindBefore, factTask(WORDS), kindMid, kindMergeMax, kindCalls, kindTotal, factTask(DEEP), kindFix];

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
