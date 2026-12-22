/**
 * Übungsaufgaben: 10 Arten, die ersten fünf auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Art 10 lässt Insertion Sort reparieren; geprüft wird durch Ausführen im Interpreter.
 */
import { seededRandom } from '../../../sim-core';
import { pairs, runSort, traceCalls, txt, type Txt } from '../../../sim-core/info';
import { field } from './model';

export const TASK_COUNT = 10;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['j > 0', 'j >= 0', 'j > 1'],
  ['<', '==', '>'],
  ['f[j]', 'f[i]', 'f[j + 1]'],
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
    q: txt('Was gilt immer für die Werte links von Platz i?', 'What is always true of the values to the left of position i?'),
    items: [
      txt('Sie sind untereinander sortiert.', 'They are sorted among themselves.'),
      txt('Sie stehen schon auf ihrem endgültigen Platz.', 'They are already in their final places.'),
      txt('Sie sind die kleinsten der Liste.', 'They are the smallest of the list.'),
    ],
    why: txt('Die Hand links ist sortiert. Ein kleinerer Wert, der später kommt, kann sie noch verschieben.', 'The hand on the left is sorted. A smaller value that comes later can still shift it.'),
  },
  {
    q: txt('Wozu dient die Variable x?', 'What is the variable x for?'),
    items: [
      txt('Sie bewahrt den Wert auf, während andere seinen Platz überschreiben.', 'It keeps the value while others overwrite its position.'),
      txt('Sie zählt die Vergleiche.', 'It counts the comparisons.'),
      txt('Sie merkt sich den kleinsten Wert der Liste.', 'It remembers the smallest value of the list.'),
    ],
    why: txt('Beim Verschieben wird f[i] überschrieben. Ohne x wäre der Wert weg.', 'Shifting overwrites f[i]. Without x the value would be gone.'),
  },
  {
    q: txt('Warum beginnt die äußere Schleife bei i = 1?', 'Why does the outer loop start at i = 1?'),
    items: [
      txt('Weil ein einzelner Wert schon sortiert ist.', 'Because a single value is already sorted.'),
      txt('Weil der erste Wert der kleinste ist.', 'Because the first value is the smallest.'),
      txt('Weil die Liste erst bei Index 1 beginnt.', 'Because the list only starts at index 1.'),
    ],
    why: txt('Der Wert auf Platz 0 bildet die erste sortierte Hand. Einsortiert wird ab dem zweiten.', 'The value at position 0 is the first sorted hand. Sorting in starts with the second.'),
  },
  {
    q: txt('Wann hört das Verschieben auf?', 'When does the shifting stop?'),
    items: [
      txt('Wenn links ein Wert steht, der nicht größer als x ist, oder der Anfang erreicht ist.', 'When the value on the left is not larger than x, or the start is reached.'),
      txt('Immer erst am Anfang der Liste.', 'Only ever at the start of the list.'),
      txt('Nach genau einer Verschiebung.', 'After exactly one shift.'),
    ],
    why: txt('Links davon ist alles noch kleiner oder gleich. Weitere Vergleiche sind unnötig.', 'Everything further left is smaller or equal. More comparisons are unnecessary.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Welche Liste sortiert Insertion Sort am schnellsten?', 'Which list does Insertion Sort sort fastest?'),
    items: [txt('Eine fast sortierte Liste.', 'An almost sorted list.'), txt('Eine umgekehrt sortierte Liste.', 'A list sorted in reverse.'), txt('Alle gleich schnell.', 'All equally fast.')],
    why: txt('Die Zahl der Verschiebungen ist die Zahl der Fehlstände. Fast sortierte Listen haben nur wenige.', 'The number of shifts is the number of inversions. Almost sorted lists have only a few.'),
  },
  {
    q: txt('Ist Insertion Sort stabil?', 'Is Insertion Sort stable?'),
    items: [
      txt('Ja, mit > bleibt ein gleicher Wert links stehen.', 'Yes, with > an equal value stays on the left.'),
      txt('Nein, gleiche Werte tauschen immer.', 'No, equal values always swap.'),
      txt('Nur wenn die Liste schon sortiert ist.', 'Only if the list is already sorted.'),
    ],
    why: txt('x landet direkt hinter dem gleichen Wert. Erst mit >= würde x ihn überholen.', 'x ends up right behind the equal value. Only with >= would x overtake it.'),
  },
  {
    q: txt('Wozu dient die Prüfung j >= 0?', 'What is the check j >= 0 for?'),
    items: [
      txt('Sie hält an, wenn x ganz nach vorn gehört.', 'It stops when x belongs at the very front.'),
      txt('Sie sorgt dafür, dass das Verfahren stabil ist.', 'It makes the algorithm stable.'),
      txt('Sie spart Vergleiche bei sortierten Listen.', 'It saves comparisons for sorted lists.'),
    ],
    why: txt(
      'Ist x kleiner als alle anderen, läuft j über den Anfang hinaus: −1, −2 und so weiter. Dort steht nichts Passendes.',
      'If x is smaller than all others, j runs past the start: −1, −2 and so on. There is nothing suitable there.',
    ),
  },
  {
    q: txt('Zu einer sortierten Liste kommt hinten ein neuer Wert dazu. Was ist am günstigsten?', 'A new value is added at the end of a sorted list. What is cheapest?'),
    items: [
      txt('Nur diesen einen Wert einsortieren.', 'Sort in just this one value.'),
      txt('Alles mit Selection Sort neu sortieren.', 'Sort everything again with Selection Sort.'),
      txt('Die Liste umdrehen und dann sortieren.', 'Reverse the list and then sort.'),
    ],
    why: txt('Insertion Sort braucht dafür höchstens so viele Vergleiche, wie Werte da sind.', 'Insertion Sort needs at most as many comparisons as there are values.'),
  },
];

/* ---------------- Insertion Sort reparieren ---------------- */
export function fixSource(p: Parts, input?: readonly number[]): string {
  return [
    'def insertion_sort(f):',
    '    for i in range(1, len(f)):',
    '        x = f[i]',
    '        j = i - 1',
    `        while ${SLOTS[0][p[0]]!} and f[j] ${SLOTS[1][p[1]]!} x:`,
    '            f[j + 1] = f[j]',
    '            j = j - 1',
    `        ${SLOTS[2][p[2]]!} = x`,
    ...(input ? [`f = ${show(input)}`, 'insertion_sort(f)', 'print(f)'] : []),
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
/** Liste, nachdem k Werte einsortiert sind, als Auswahl zwischen drei verschiedenen Listen. */
function passChoice(rand: () => number, n: number, k: number): { f: number[]; opts: { options: Txt[]; answer: number }; right: string; passes: number[][] } {
  for (;;) {
    const f = numbers(rand, n);
    const { passes } = runSort('insertion', f);
    // Falsch: das Minimum nach vorn getauscht (Selection Sort) oder das Maximum nach hinten (Bubble Sort)
    const items = [passes[k - 1]!, runSort('selection', f).passes[k - 1]!, runSort('bubble', f).passes[k - 1]!].map(show);
    const up = show([...f].sort((x, y) => x - y));
    if (new Set([...items, up, show(f)]).size === 5) return { f, opts: choice(items.map(same), rand), right: items[0]!, passes };
  }
}

/** 1: Liste, nachdem der Wert auf Platz 2 einsortiert ist. */
const kindFirst: Maker = (rand) => {
  const { f, opts, right } = passChoice(rand, 5, 2);
  return {
    question: txt('Insertion Sort hat die Werte auf Platz 1 und 2 einsortiert. Wie sieht die Liste aus?', 'Insertion Sort has sorted in the values at positions 1 and 2. What does the list look like?'),
    cards: f,
    ...opts,
    solution: txt(`${right}: Die ersten drei Werte sind untereinander sortiert. ${f[3]} und ${f[4]} sind noch nicht dran.`, `${right}: the first three values are sorted among themselves. ${f[3]} and ${f[4]} have not been dealt with yet.`),
  };
};
/** 2: Verschiebungen für eine Karte. */
const kindOne: Maker = (rand) => {
  const n = int(rand, 5, 6);
  const all = numbers(rand, n + 1);
  const hand = all.slice(0, n).sort((a, b) => a - b);
  const x = all[n]!;
  const k = hand.filter((y) => y > x).length;
  return {
    question: txt(`Die ersten ${n} Werte sind sortiert. Jetzt kommt die ${x} dran. Wie viele Werte rücken nach rechts?`, `The first ${n} values are sorted. Now it is the turn of ${x}. How many values move to the right?`),
    cards: [...hand, x],
    answer: k,
    solution: txt(
      k ? `Größer als ${x}: ${hand.filter((y) => y > x).join(', ')}. Jeder davon rückt einen Platz weiter: ${k}.` : `Kein Wert ist größer als ${x}. Die Karte bleibt, wo sie ist: 0.`,
      k ? `Larger than ${x}: ${hand.filter((y) => y > x).join(', ')}. Each of them moves one position: ${k}.` : `No value is larger than ${x}. The card stays where it is: 0.`,
    ),
  };
};
/** Anteil jedes Werts: so viele größere stehen in der Eingabe links von ihm. */
const parts = (f: readonly number[]) => f.map((x, i) => f.slice(0, i).filter((y) => y > x).length);
/** 3: Verschiebungen für eine kurze Liste. */
const kindShifts: Maker = (rand) => {
  let f = numbers(rand, 5);
  while (field(f).shifts < 2) f = numbers(rand, 5);
  const k = field(f).shifts;
  return {
    question: txt('Wie viele Verschiebungen braucht Insertion Sort für diese Liste insgesamt?', 'How many shifts does Insertion Sort need for this list in total?'),
    cards: f,
    answer: k,
    solution: txt(`Zähle für jeden Wert die größeren links davon: ${parts(f).join(' + ')} = ${k}.`, `For each value count the larger ones to its left: ${parts(f).join(' + ')} = ${k}.`),
  };
};
/** 5: Vergleiche bei sortierter Liste. */
const kindBest: Maker = (rand) => {
  const n = int(rand, 6, 60);
  return {
    question: txt(`Eine Liste mit ${n} Werten ist schon sortiert. Wie viele Vergleiche macht Insertion Sort?`, `A list of ${n} values is already sorted. How many comparisons does Insertion Sort make?`),
    answer: n - 1,
    solution: txt(`Ab dem zweiten Wert je ein Vergleich mit dem linken Nachbarn: ${n} − 1 = ${n - 1}.`, `From the second value on, one comparison each with the left neighbour: ${n} − 1 = ${n - 1}.`),
  };
};
/** 6: Vergleiche bei umgekehrter Liste. */
const kindWorst: Maker = (rand) => {
  const n = int(rand, 6, 20);
  return {
    question: txt(`Eine Liste mit ${n} verschiedenen Werten ist umgekehrt sortiert. Wie viele Vergleiche macht Insertion Sort?`, `A list of ${n} different values is sorted in reverse. How many comparisons does Insertion Sort make?`),
    answer: pairs(n),
    solution: txt(`Jeder Wert muss ganz nach vorn: 1 + 2 + … + ${n - 1} = ${n} · ${n - 1} / 2 = ${pairs(n)}.`, `Every value has to go to the very front: 1 + 2 + … + ${n - 1} = ${n} · ${n - 1} / 2 = ${pairs(n)}.`),
  };
};
/** 7: Liste, nachdem drei Werte einsortiert sind. */
const kindThird: Maker = (rand) => {
  const { f, opts, right, passes } = passChoice(rand, 6, 3);
  return {
    question: txt('Wie sieht die Liste aus, nachdem i = 3 fertig ist?', 'What does the list look like after i = 3 is finished?'),
    cards: f,
    ...opts,
    solution: txt(`Nach i = 1: ${show(passes[0]!)}, nach i = 2: ${show(passes[1]!)}, nach i = 3: ${right}.`, `After i = 1: ${show(passes[0]!)}, after i = 2: ${show(passes[1]!)}, after i = 3: ${right}.`),
  };
};
/** 8: Vergleiche für eine kurze Liste. */
const kindCmp: Maker = (rand) => {
  let f = numbers(rand, 5);
  while (field(f).cmp === pairs(5) || field(f).cmp === 4) f = numbers(rand, 5);
  const { rows, cmp } = field(f);
  return {
    question: txt('Wie viele Vergleiche macht Insertion Sort bei dieser Liste insgesamt?', 'How many comparisons does Insertion Sort make for this list in total?'),
    cards: f,
    answer: cmp,
    solution: txt(
      `Für ${f.slice(1).join(', ')} nacheinander: ${rows.map((r) => r.length).join(' + ')} = ${cmp}. Je Wert die Verschiebungen und ein Vergleich zum Anhalten, außer er landet ganz vorn.`,
      `For ${f.slice(1).join(', ')} in turn: ${rows.map((r) => r.length).join(' + ')} = ${cmp}. For each value the shifts plus one comparison to stop, unless it ends up at the very front.`,
    ),
  };
};
/** 10: Insertion Sort reparieren. */
const STARTS: readonly Parts[] = [
  [0, 2, 0],
  [0, 0, 2],
  [2, 2, 1],
  [1, 0, 1],
  [2, 1, 2],
];
const kindFix: Maker = (_rand, round) => ({
  question: txt('Dieses Insertion Sort soll aufsteigend sortieren, hat aber Fehler. Repariere es: Tippe die Teile an.', 'This Insertion Sort should sort in ascending order but has faults. Repair it: tap the parts.'),
  answer: 0,
  fix: STARTS[round % STARTS.length]!,
  solution: txt('Geschoben wird, solange j >= 0 gilt und f[j] größer als x ist. Die Lücke liegt danach bei f[j + 1].', 'Values are shifted while j >= 0 and f[j] is larger than x. The gap is then at f[j + 1].'),
});
const MAKERS: readonly Maker[] = [kindFirst, kindOne, kindShifts, factTask(WORDS), kindBest, kindWorst, kindThird, kindCmp, factTask(DEEP), kindFix];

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
