/**
 * Übungsaufgaben: 10 Arten, die ersten fünf auf dem Grundniveau, die anderen auf
 * erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Art 10 lässt Bubble Sort reparieren; geprüft wird durch Ausführen im Interpreter.
 */
import { seededRandom } from '../../../sim-core';
import { inversions, makeInput, pairs, traceCalls, txt, type Txt } from '../../../sim-core/info';
import { neededPasses, passTable } from './model';

export const TASK_COUNT = 10;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['n', 'n - 1', 'n - 1 - i', 'i'],
  ['<', '>', '=='],
  ['f[j], f[j]', 'f[j + 1], f[j]', 'f[j], f[j + 1]'],
] as const;
export type Parts = [number, number, number];
/** Richtige Fassung. */
export const FIXED: Parts = [2, 1, 1];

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
    items: [txt('Der größte Wert ganz hinten.', 'The largest value at the very end.'), txt('Der kleinste Wert ganz vorn.', 'The smallest value at the very front.'), txt('Alle Werte.', 'All values.')],
    why: txt('Der größte Wert gewinnt jeden Vergleich und wird bis ans Ende weitergetauscht.', 'The largest value wins every comparison and is swapped all the way to the end.'),
  },
  {
    q: txt('Welche Werte vergleicht Bubble Sort miteinander?', 'Which values does Bubble Sort compare?'),
    items: [txt('Immer zwei Nachbarn.', 'Always two neighbours.'), txt('Den ersten mit dem letzten.', 'The first with the last.'), txt('Zwei zufällige Werte.', 'Two random values.')],
    why: txt('Verglichen werden f[j] und f[j + 1], also direkte Nachbarn.', 'It compares f[j] and f[j + 1], direct neighbours.'),
  },
  {
    q: txt('Wann wird getauscht?', 'When are two values swapped?'),
    items: [
      txt('Wenn der linke Wert größer ist als der rechte.', 'When the left value is larger than the right one.'),
      txt('Bei jedem Vergleich.', 'At every comparison.'),
      txt('Wenn beide Werte gleich sind.', 'When both values are equal.'),
    ],
    why: txt('f[j] > f[j + 1] heißt: Das Paar steht falsch herum. Gleiche Werte bleiben stehen.', 'f[j] > f[j + 1] means: the pair is the wrong way round. Equal values stay.'),
  },
  {
    q: txt('Warum wird der Bereich in jedem Durchlauf um einen Platz kürzer?', 'Why does the range get shorter by one position with every pass?'),
    items: [
      txt('Weil hinten schon ein Wert mehr endgültig steht.', 'Because one more value at the end is in its final place.'),
      txt('Weil ein Wert gelöscht wird.', 'Because a value is deleted.'),
      txt('Weil der kleinste Wert vorn steht.', 'Because the smallest value is at the front.'),
    ],
    why: txt('Nach i Durchläufen stehen die i größten Werte hinten richtig. Mit ihnen muss man nichts mehr vergleichen.', 'After i passes the i largest values are in place at the end. They need no more comparisons.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Bubble Sort vergleicht mit >. Was ändert sich mit >=?', 'Bubble Sort compares with >. What changes with >=?'),
    items: [
      txt('Gleiche Werte tauschen die Plätze: Es ist nicht mehr stabil.', 'Equal values swap places: it is no longer stable.'),
      txt('Es sortiert absteigend.', 'It sorts in descending order.'),
      txt('Es braucht weniger Vertauschungen.', 'It needs fewer swaps.'),
    ],
    why: txt('Die Zahlen sind am Ende sortiert, aber gleiche Werte haben ihre Reihenfolge verloren.', 'The numbers are sorted in the end, but equal values have lost their order.'),
  },
  {
    q: txt('Der kleinste Wert steht ganz hinten. Wie viele Plätze rückt er je Durchlauf nach vorn?', 'The smallest value is at the very end. How many positions does it move forward per pass?'),
    items: [txt('Genau einen.', 'Exactly one.'), txt('Alle auf einmal.', 'All at once.'), txt('Die Hälfte des Wegs.', 'Half of the way.')],
    why: txt('Der Vergleich wandert nach rechts weiter. Der kleine Wert wird nur einmal je Durchlauf getauscht.', 'The comparison moves on to the right. The small value is swapped only once per pass.'),
  },
  {
    q: txt('Eine Vertauschung von zwei Nachbarn mit falscher Reihenfolge ändert die Zahl der Fehlstände um …', 'Swapping two neighbours in the wrong order changes the number of inversions by …'),
    items: [txt('genau −1.', 'exactly −1.'), txt('mindestens −2.', 'at least −2.'), txt('0.', '0.')],
    why: txt('Nur dieses eine Paar ändert seine Reihenfolge. Darum gilt: Zahl der Vertauschungen = Zahl der Fehlstände.', 'Only this one pair changes its order. Hence the number of swaps equals the number of inversions.'),
  },
  {
    q: txt('n wird verdoppelt. Wie wachsen die Vergleiche ohne Abbruch bei großem n ungefähr?', 'n is doubled. Roughly how do the comparisons without early exit grow for large n?'),
    items: [txt('Auf das Vierfache.', 'To four times as many.'), txt('Auf das Doppelte.', 'To twice as many.'), txt('Um n mehr.', 'By n more.')],
    why: txt('n(n − 1)/2 ist etwa n²/2. Doppeltes n ergibt also etwa das Vierfache: quadratisches Wachstum.', 'n(n − 1)/2 is about n²/2. So doubling n gives about four times as many: quadratic growth.'),
  },
];

/* ---------------- Bubble Sort reparieren ---------------- */
export function fixSource(p: Parts, input?: readonly number[]): string {
  return [
    'def bubble_sort(f):',
    '    n = len(f)',
    '    for i in range(n - 1):',
    `        for j in range(${SLOTS[0][p[0]]!}):`,
    `            if f[j] ${SLOTS[1][p[1]]!} f[j + 1]:`,
    `                f[j], f[j + 1] = ${SLOTS[2][p[2]]!}`,
    ...(input ? [`f = ${show(input)}`, 'bubble_sort(f)', 'print(f)'] : []),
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
  /** Ausgabe; `null`, wenn das Programm mit einer Fehlermeldung abbricht. */
  got: string | null;
}
/** Erste Eingabe, bei der die Fassung scheitert; `null` heißt: Sie sortiert alles. */
export function judgeFix(p: Parts): FixFault | null {
  for (const input of TESTS) {
    const t = traceCalls(fixSource(p, input));
    const got = t.outcome === 'ok' ? t.output[0]! : null;
    if (got !== show([...input].sort((x, y) => x - y))) return { input, got };
  }
  return null;
}
/** Antwort „3 2 2“ lesen (Nummern ab 1). */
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
/** Die drei Antworten zur Liste `f`; `null`, wenn sie sich nicht klar unterscheiden. */
type PassChoice = { f: number[]; opts: { options: Txt[]; answer: number }; right: string };
function choiceFor(rand: () => number, f: number[], k: number): PassChoice | null {
  const n = f.length;
  const { rows } = passTable(f);
  const up = [...f].sort((x, y) => x - y);
  // Falsch: der kleinste Wert ist nach vorn gerückt, oder die Werte sind vertauscht statt weitergeschoben
  const top = up.slice(n - k);
  const jump = [...f];
  for (let t = 0; t < k; t++) {
    const m = jump.indexOf(up[n - 1 - t]!);
    [jump[m], jump[n - 1 - t]] = [jump[n - 1 - t]!, jump[m]!];
  }
  const front = [...up.slice(0, k), ...f.filter((x) => !up.slice(0, k).includes(x))];
  const items = [rows[k]!.f, jump, front].map(show);
  // Die richtige Liste soll noch nicht ganz sortiert sein
  return new Set([...items, show(up)]).size === 4 && top.length === k ? { f, opts: choice(items.map(same), rand), right: items[0]! } : null;
}
/** Liste nach k Durchläufen als Auswahl zwischen drei verschiedenen Listen. */
function passChoice(rand: () => number, n: number, k: number): PassChoice {
  for (;;) {
    const c = choiceFor(rand, numbers(rand, n), k);
    if (c) return c;
  }
}

/** 1: Liste nach dem ersten Durchlauf. */
const kindFirst: Maker = (rand) => {
  // Steht das Maximum schon hinten, wandert nichts ans Ende: neu ziehen, notfalls feste Liste
  const lastIsMax = (c: PassChoice) => c.f[c.f.length - 1] === Math.max(...c.f);
  let drawn = passChoice(rand, 5, 1);
  for (let t = 0; t < 40 && lastIsMax(drawn); t++) drawn = passChoice(rand, 5, 1);
  if (lastIsMax(drawn)) drawn = choiceFor(rand, [4, 2, 5, 1, 3], 1)!;
  const { f, opts, right } = drawn;
  return {
    question: txt('Bubble Sort läuft einmal von links nach rechts durch die Liste. Wie sieht sie danach aus?', 'Bubble Sort goes through the list once from left to right. What does it look like afterwards?'),
    cards: f,
    ...opts,
    solution: txt(
      `${right}: Die ${Math.max(...f)} wandert Platz für Platz ans Ende. Alle anderen rücken dabei höchstens einen Platz vor.`,
      `${right}: ${Math.max(...f)} moves to the end position by position. All others move forward by at most one position.`,
    ),
  };
};
/** 2: Vergleiche in einem Durchlauf. */
const kindPass: Maker = (rand) => {
  const n = int(rand, 6, 12);
  const k = int(rand, 1, 4);
  return {
    question: txt(`Eine Liste hat ${n} Werte. Wie viele Vergleiche macht Bubble Sort im ${k}. Durchlauf?`, `A list has ${n} values. How many comparisons does Bubble Sort make in pass ${k}?`),
    code: ['for i in range(n - 1):', '    for j in range(n - 1 - i):', '        if f[j] > f[j + 1]:'].join('\n'),
    answer: n - k,
    solution: txt(`Im ersten Durchlauf sind es ${n - 1}, danach je einer weniger. Im ${k}. Durchlauf also ${n} − ${k} = ${n - k}.`, `The first pass has ${n - 1}, then one fewer each time. So pass ${k} has ${n} − ${k} = ${n - k}.`),
  };
};
/** 3: Vertauschungen in einer kurzen Liste. */
const kindSwaps: Maker = (rand) => {
  let f = numbers(rand, 4);
  while (inversions(f) < 2) f = numbers(rand, 4);
  const k = inversions(f);
  const list = f.flatMap((x, i) => f.slice(i + 1).flatMap((y) => (x > y ? [`${x}–${y}`] : []))).join(', ');
  return {
    question: txt('Wie viele Vertauschungen braucht Bubble Sort für diese Liste insgesamt?', 'How many swaps does Bubble Sort need for this list in total?'),
    cards: f,
    answer: k,
    solution: txt(`So viele, wie es Paare in falscher Reihenfolge gibt: ${list}. Das sind ${k}.`, `As many as there are pairs in the wrong order: ${list}. That is ${k}.`),
  };
};
/** 5: sortierte Liste mit Abbruch. */
const kindSorted: Maker = (rand) => {
  const n = int(rand, 6, 30);
  return {
    question: txt(`Eine Liste mit ${n} Werten ist schon sortiert. Wie viele Vergleiche macht Bubble Sort mit vorzeitigem Abbruch?`, `A list of ${n} values is already sorted. How many comparisons does Bubble Sort with early exit make?`),
    answer: n - 1,
    solution: txt(`Ein Durchlauf mit ${n - 1} Vergleichen genügt. Er tauscht nichts, also ist Schluss.`, `One pass with ${n - 1} comparisons is enough. It swaps nothing, so it stops.`),
  };
};
/** 6: alle Vergleiche ohne Abbruch. */
const kindTotal: Maker = (rand) => {
  const n = int(rand, 6, 20);
  return {
    question: txt(`Wie viele Vergleiche macht Bubble Sort ohne Abbruch bei ${n} Werten insgesamt?`, `How many comparisons does Bubble Sort without early exit make for ${n} values in total?`),
    answer: pairs(n),
    solution: txt(`${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}. Die Reihenfolge der Werte ist egal.`, `${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${pairs(n)}. The order of the values does not matter.`),
  };
};
/** 7: Liste nach zwei Durchläufen. */
const kindSecond: Maker = (rand) => {
  const { f, opts, right } = passChoice(rand, 6, 2);
  const { rows } = passTable(f);
  return {
    question: txt('Wie sieht die Liste nach dem zweiten Durchlauf aus?', 'What does the list look like after the second pass?'),
    cards: f,
    ...opts,
    solution: txt(
      `Nach dem ersten: ${show(rows[1]!.f)}. Nach dem zweiten: ${right}. Die zwei größten Werte stehen hinten richtig.`,
      `After the first: ${show(rows[1]!.f)}. After the second: ${right}. The two largest values are in place at the end.`,
    ),
  };
};
/** 8: Zahl der Durchläufe mit Abbruch. */
const kindNeeded: Maker = (rand) => {
  let f = numbers(rand, 6);
  while (neededPasses(f) > 4) f = numbers(rand, 6);
  const k = neededPasses(f);
  return {
    question: txt('Bubble Sort mit vorzeitigem Abbruch: Wie viele Durchläufe gibt es? Der letzte ohne Tausch zählt mit.', 'Bubble Sort with early exit: how many passes are there? The last one without a swap counts too.'),
    cards: f,
    answer: k,
    solution: txt(
      `${passTable(f)
        .rows.slice(1, k + 1)
        .map((r) => show(r.f))
        .join(' → ')}. Das sind ${k} Durchläufe.`,
      `${passTable(f)
        .rows.slice(1, k + 1)
        .map((r) => show(r.f))
        .join(' → ')}. That is ${k} passes.`,
    ),
  };
};
/** 10: Bubble Sort reparieren. */
const STARTS: readonly Parts[] = [
  [0, 1, 1],
  [2, 0, 1],
  [2, 1, 0],
  [3, 1, 1],
  [1, 2, 2],
];
const kindFix: Maker = (_rand, round) => ({
  question: txt('Dieses Bubble Sort soll aufsteigend sortieren, hat aber Fehler. Repariere es: Tippe die Teile an.', 'This Bubble Sort should sort in ascending order but has faults. Repair it: tap the parts.'),
  answer: 0,
  fix: STARTS[round % STARTS.length]!,
  solution: txt(
    'Innen bis n - 1 - i (auch n - 1 sortiert richtig, vergleicht aber zu viel), tauschen bei f[j] > f[j + 1], und zwar beide Werte zugleich.',
    'The inner loop runs up to n - 1 - i (n - 1 also sorts correctly but compares too much), swap if f[j] > f[j + 1], and both values at once.',
  ),
});
const MAKERS: readonly Maker[] = [kindFirst, kindPass, kindSwaps, factTask(WORDS), kindSorted, kindTotal, kindSecond, kindNeeded, factTask(DEEP), kindFix];

export function makeTask(n: number): SortTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 61), round);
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
