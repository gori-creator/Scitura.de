/**
 * Übungsaufgaben: 10 Arten, die ersten fünf auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Art 10 lässt Quicksort reparieren; geprüft wird durch Ausführen im Interpreter.
 */
import { seededRandom } from '../../../sim-core';
import { pairs, quickCount, quickTrace, traceCalls, txt, valuesOf, type Txt } from '../../../sim-core/info';
import { GOOD, SPLIT } from './model';

export const TASK_COUNT = 10;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['p', 'p + 1', 'p - 1'],
  ['==', '>', '<'],
  ['lo', 'hi', 'k'],
] as const;
export type Parts = [number, number, number];
/** Richtige Fassung. */
export const FIXED: Parts = [2, 2, 2];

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
    q: txt('Was ist der Pivot?', 'What is the pivot?'),
    items: [
      txt('Der Wert, mit dem alle anderen des Teils verglichen werden.', 'The value with which all others in the part are compared.'),
      txt('Immer der mittlere Wert der Liste.', 'Always the middle value of the list.'),
      txt('Immer der größte Wert der Liste.', 'Always the largest value of the list.'),
    ],
    why: txt(
      'Welcher Wert Pivot wird, legt eine Regel fest, zum Beispiel „der letzte Wert“. Er kann klein, mittel oder groß sein.',
      'A rule decides which value becomes the pivot, for example “the last value”. It can be small, medium or large.',
    ),
  },
  {
    q: txt('Eine Liste wurde einmal um den Pivot aufgeteilt. Was ist sicher?', 'A list has been split once around the pivot. What is certain?'),
    items: [
      txt('Der Pivot liegt auf seinem endgültigen Platz.', 'The pivot is in its final place.'),
      txt('Die ganze Liste ist sortiert.', 'The whole list is sorted.'),
      txt('Beide Teile sind gleich groß.', 'Both parts have the same size.'),
    ],
    why: txt(
      'Links liegt alles Kleinere, rechts der Rest. In beiden Teilen kann noch Unordnung sein, und sie können verschieden groß sein.',
      'Everything smaller is on the left, the rest on the right. Both parts can still be unordered and can have different sizes.',
    ),
  },
  {
    q: txt('Warum muss Quicksort am Ende nichts zusammensetzen?', 'Why does Quicksort not have to combine anything at the end?'),
    items: [
      txt('Weil links vom Pivot schon alles kleiner ist als rechts.', 'Because everything left of the pivot is already smaller than on the right.'),
      txt('Weil beide Teile gleich groß sind.', 'Because both parts have the same size.'),
      txt('Weil eine zweite Liste benutzt wird.', 'Because a second list is used.'),
    ],
    why: txt('Sind beide Teile für sich sortiert, ist die ganze Liste sortiert. Die Arbeit steckt im Aufteilen.', 'Once both parts are sorted on their own, the whole list is sorted. The work is in splitting.'),
  },
  {
    q: txt('Ein Wert ist genauso groß wie der Pivot. Wohin kommt er in unserem Programm?', 'A value is equal to the pivot. Where does it go in our program?'),
    items: [txt('In den hinteren Bereich „nicht kleiner“.', 'Into the back area “not smaller”.'), txt('In den vorderen Bereich „kleiner“.', 'Into the front area “smaller”.'), txt('Er wird gelöscht.', 'It is deleted.')],
    why: txt('Nach vorn kommt nur, was f[i] < pivot erfüllt. Bei Gleichstand ist das falsch.', 'Only values with f[i] < pivot go to the front. For a tie this is false.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Ist dieses Quicksort stabil?', 'Is this Quicksort stable?'),
    items: [
      txt('Nein, beim Tauschen können gleiche Werte die Reihenfolge wechseln.', 'No, swapping can change the order of equal values.'),
      txt('Ja, weil mit < verglichen wird.', 'Yes, because it compares with <.'),
      txt('Ja, wenn der letzte Wert Pivot ist.', 'Yes, if the last value is the pivot.'),
    ],
    why: txt('Der Tausch bringt Werte über weite Strecken an andere Plätze, auch an ihren Zwillingen vorbei.', 'Swapping moves values over long distances, even past their twins.'),
  },
  {
    q: txt('Welchen Vorteil hat Quicksort beim Speicher gegenüber Merge Sort?', 'What advantage does Quicksort have over Merge Sort regarding memory?'),
    items: [
      txt('Es braucht keine zweite Liste, nur die wartenden Aufrufe.', 'It needs no second list, only the waiting calls.'),
      txt('Es braucht überhaupt keinen zusätzlichen Speicher.', 'It needs no extra memory at all.'),
      txt('Es löscht Werte, die schon richtig liegen.', 'It deletes values that are already in place.'),
    ],
    why: txt('Aufgeteilt wird durch Tauschen in der Liste selbst („in place“). Die wartenden Aufrufe brauchen aber Platz.', 'Splitting works by swapping inside the list itself (“in place”). But the waiting calls need space.'),
  },
  {
    q: txt('Alle Werte einer Liste sind gleich. Was passiert mit der Regel „mittleres Element“?', 'All values in a list are equal. What happens with the rule “middle element”?'),
    items: [
      txt('Es ist der schlechteste Fall: Kein Wert ist kleiner als der Pivot.', 'It is the worst case: no value is smaller than the pivot.'),
      txt('Es ist der beste Fall: Alles ist schon sortiert.', 'It is the best case: everything is already sorted.'),
      txt('Das Programm hört nach einem Vergleich auf.', 'The program stops after one comparison.'),
    ],
    why: txt('Der Teil „kleiner“ ist immer leer. Jeder Aufruf bringt nur einen Wert an seinen Platz.', 'The part “smaller” is always empty. Each call puts only one value in its place.'),
  },
  {
    q: txt('Was bringt es, den Pivot zufällig zu wählen?', 'What is the benefit of choosing the pivot at random?'),
    items: [
      txt('Bei verschiedenen Werten ist keine bestimmte Reihenfolge, etwa eine sortierte Liste, von vornherein ungünstig.', 'With different values, no particular order, such as a sorted list, is bad from the start.'),
      txt('Der Pivot landet dann immer genau in der Mitte.', 'The pivot then always lands exactly in the middle.'),
      txt('Der schlechteste Fall ist damit unmöglich.', 'This makes the worst case impossible.'),
    ],
    why: txt('Bei verschiedenen Werten wird der schlechteste Fall sehr unwahrscheinlich, aber nicht unmöglich.', 'For different values the worst case becomes very unlikely, but not impossible.'),
  },
];

/* ---------------- Quicksort reparieren ---------------- */
/** Zeilen der richtigen Fassung (ab 1), in denen eine Lücke steckt. */
const GAPS: Record<number, (p: Parts) => string> = {
  5: (p) => `    quicksort(f, lo, ${SLOTS[0][p[0]]!})`,
  [SPLIT + 4]: (p) => `        if f[i] ${SLOTS[1][p[1]]!} pivot:`,
  [SPLIT + 8]: (p) => `    return ${SLOTS[2][p[2]]!}`,
};
const line = (p: Parts, no: number): string => GAPS[no]?.(p) ?? GOOD[no - 1]!;
export function fixSource(p: Parts, input?: readonly number[]): string {
  return [...GOOD.map((_, i) => line(p, i + 1)), ...(input ? [`f = ${show(input)}`, `quicksort(f, 0, ${input.length - 1})`, 'print(f)'] : [])].join('\n');
}
/** Gekürzte Fassung für die Anzeige; „…“ steht für richtige, weggelassene Zeilen. */
export const fixView = (p: Parts): string => [line(p, 1), '    …', line(p, 5), line(p, 6), line(p, SPLIT), '    …', line(p, SPLIT + 4), '            …', line(p, SPLIT + 7), line(p, SPLIT + 8)].join('\n');
const TESTS: readonly number[][] = [
  [2, 1],
  [3, 1, 2],
  [2, 3, 1],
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
/** Programmteil, der aufteilt. */
const PART_CODE = GOOD.slice(SPLIT, SPLIT + 7)
  .map((ln) => ln.slice(4))
  .join('\n');

/** 1: Liste nach dem ersten Aufteilen. */
const kindPartition: Maker = (rand) => {
  for (;;) {
    const f = numbers(rand, 5);
    const pivot = f[4]!;
    const after = valuesOf(quickTrace(f, 'letztes').steps.find((s) => s.kind === 'place')!.f);
    // Falsch: schon ganz sortiert; die größeren Werte vorn
    const items = [after, [...f].sort((x, y) => x - y), [...f.filter((x) => x > pivot), pivot, ...f.filter((x) => x < pivot)]].map(show);
    if (new Set([...items, show(f)]).size < 4) continue;
    return {
      question: txt(
        `Quicksort teilt diese Liste einmal auf. Pivot ist der letzte Wert, die ${pivot}. Wie sieht die Liste danach aus?`,
        `Quicksort splits this list once. The pivot is the last value, ${pivot}. What does the list look like afterwards?`,
      ),
      cards: f,
      ...choice(items.map(same), rand),
      solution: txt(
        `Vorn stehen die Werte unter ${pivot}, dann der Pivot, dann der Rest: ${items[0]!}. Ganz sortiert ist die Liste noch nicht.`,
        `The values below ${pivot} are at the front, then the pivot, then the rest: ${items[0]!}. The list is not fully sorted yet.`,
      ),
    };
  }
};
/** 2: Vergleiche beim ersten Aufteilen. */
const kindFirst: Maker = (rand) => {
  const n = int(rand, 8, 60);
  return {
    question: txt(`Eine Liste mit ${n} Werten wird einmal um den letzten Wert als Pivot aufgeteilt. Wie viele Vergleiche sind das?`, `A list of ${n} values is split once around the last value as the pivot. How many comparisons is that?`),
    code: PART_CODE,
    answer: n - 1,
    solution: txt(`Jeder andere Wert wird genau einmal mit dem Pivot verglichen: ${n} − 1 = ${n - 1}.`, `Every other value is compared with the pivot exactly once: ${n} − 1 = ${n - 1}.`),
  };
};
/** 3: Endplatz des Pivots. */
const kindPlace: Maker = (rand) => {
  const f = numbers(rand, int(rand, 6, 8));
  const pivot = f[f.length - 1]!;
  const k = f.filter((x) => x < pivot).length;
  return {
    question: txt(
      `Quicksort teilt diese Liste auf. Pivot ist der letzte Wert, die ${pivot}. Auf welchem Platz liegt der Pivot danach? (Der erste Platz ist 0.)`,
      `Quicksort splits this list. The pivot is the last value, ${pivot}. At which position is the pivot afterwards? (The first position is 0.)`,
    ),
    cards: f,
    answer: k,
    solution: txt(`Kleiner als ${pivot}: ${k}. So viele Plätze sind davor belegt, also liegt der Pivot auf Platz ${k}.`, `Smaller than ${pivot}: ${k}. That many places before it are taken, so the pivot is at position ${k}.`),
  };
};
/** 5: Median aus drei. */
const kindMedian: Maker = (rand) => {
  const f = numbers(rand, [5, 7, 9][int(rand, 0, 2)]!);
  const three = [f[0]!, f[(f.length - 1) / 2]!, f[f.length - 1]!];
  const m = [...three].sort((x, y) => x - y)[1]!;
  return {
    question: txt(
      'Die Regel heißt „Median aus drei“: Sieh dir den ersten, den mittleren und den letzten Wert an. Welcher Wert wird Pivot?',
      'The rule is “median of three”: look at the first, the middle and the last value. Which value becomes the pivot?',
    ),
    cards: f,
    answer: m,
    solution: txt(`Zur Wahl stehen ${three.join(', ')}. Der Größe nach in der Mitte liegt die ${m}.`, `The candidates are ${three.join(', ')}. In order of size, ${m} is in the middle.`),
  };
};
/** 6: schlechtester Fall. */
const kindWorst: Maker = (rand) => {
  const n = int(rand, 6, 20);
  return {
    question: txt(
      `Eine Liste mit ${n} verschiedenen Werten ist schon sortiert. Quicksort nimmt immer den letzten Wert als Pivot. Wie viele Vergleiche sind es insgesamt?`,
      `A list of ${n} different values is already sorted. Quicksort always takes the last value as the pivot. How many comparisons are there in total?`,
    ),
    answer: pairs(n),
    solution: txt(`Jeder Teil verliert nur den Pivot: ${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}.`, `Every part loses only the pivot: ${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}.`),
  };
};
/** 7: Quicksort ganz von Hand. */
const kindTotal: Maker = (rand) => {
  const f = numbers(rand, 5);
  const after = valuesOf(quickTrace(f, 'letztes').steps.find((s) => s.kind === 'place')!.f);
  const p = after.indexOf(f[4]!);
  const [left, right] = [after.slice(0, p), after.slice(p + 1)];
  const [a, b, all] = [left, right, f].map((x) => quickCount(x, 'letztes').cmp) as [number, number, number];
  return {
    question: txt('Quicksort sortiert diese Liste, Pivot ist immer der letzte Wert. Wie viele Vergleiche sind es insgesamt?', 'Quicksort sorts this list; the pivot is always the last value. How many comparisons are there in total?'),
    cards: f,
    answer: all,
    solution: txt(
      `Erstes Aufteilen: 4, danach ${show(after)}. Links ${show(left)}: ${a}. Rechts ${show(right)}: ${b}. Zusammen ${all}.`,
      `First split: 4, then ${show(after)}. Left ${show(left)}: ${a}. Right ${show(right)}: ${b}. Together ${all}.`,
    ),
  };
};
/** 8: Ebenen, wenn der Pivot immer in der Mitte landet. */
const kindLevels: Maker = (rand) => {
  const e = int(rand, 3, 8);
  const n = 2 ** e - 1;
  return {
    question: txt(
      `Bei ${n} Werten landet der Pivot jedes Mal genau in der Mitte. Wie viele Ebenen hat der Baum der Aufrufe?`,
      `For ${n} values the pivot lands exactly in the middle every time. How many levels does the tree of calls have?`,
    ),
    answer: e,
    solution: txt(
      `Aus ${n} werden zwei Teile mit ${(n - 1) / 2} Werten, und so weiter bis 1. ${n} = 2 hoch ${e} − 1, also ${e} Ebenen.`,
      `${n} becomes two parts with ${(n - 1) / 2} values, and so on down to 1. ${n} = 2 to the power of ${e} − 1, so ${e} levels.`,
    ),
  };
};
/** 10: Quicksort reparieren. */
const STARTS: readonly Parts[] = [
  [0, 1, 2],
  [1, 0, 0],
  [2, 1, 0],
  [0, 2, 1],
  [1, 1, 1],
];
const kindFix: Maker = (_rand, round) => ({
  question: txt(
    'Dieses Quicksort soll aufsteigend sortieren, hat aber Fehler („…“: richtige Zeilen). Repariere es: Tippe die Teile an.',
    'This Quicksort should sort in ascending order but has faults (“…”: correct lines). Repair it: tap the parts.',
  ),
  answer: 0,
  fix: STARTS[round % STARTS.length]!,
  solution: txt(
    'Der Pivot liegt richtig, also links nur bis p - 1. Kleinere (<) kommen nach vorn. Zurück kommt sein Platz k.',
    'The pivot is in place, so the left part ends at p - 1. Smaller ones (<) go to the front. Its place k is returned.',
  ),
});
const MAKERS: readonly Maker[] = [kindPartition, kindFirst, kindPlace, factTask(WORDS), kindMedian, kindWorst, kindTotal, kindLevels, factTask(DEEP), kindFix];

export function makeTask(n: number): SortTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 41), round);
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
