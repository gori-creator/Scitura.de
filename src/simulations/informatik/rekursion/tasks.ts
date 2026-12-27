/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Alle Ergebnisse stammen aus dem Interpreter, der auch den Code ausführt.
 * Art 12 lässt eine Funktion reparieren; die Antwort ist dann „1 2 1 3“.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { traceCalls } from '../../../sim-core/info';
import { fibCalls, lineCount, minMoves, STACK_LIMIT } from './model';
import { txt, type FigureId, type Txt } from './programs';

export const TASK_COUNT = 12;

/** Lücken der Reparatur-Aufgabe in der Reihenfolge der Antwort. */
export const SLOTS = [
  ['0', '1'],
  ['n', '2', '3'],
  ['+', '*'],
  ['n - 1', 'n', 'n + 1'],
] as const;
export type Parts = [number, number, number, number];
export interface FixGoal {
  /** Was soll f(n) liefern? */
  want: (n: number) => number;
  /** Fehlerhafte Fassung zu Beginn. */
  start: Parts;
  model: Parts;
}
export interface RecTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  code: string | null;
  /** Grafik mit dieser Tiefe als Hilfe. */
  figure: { id: FigureId; depth: number } | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  fix: FixGoal | null;
  solution: Txt;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
const same = (s: string): Txt => txt(s, s);
const code = (...l: string[]) => l.join('\n');
/** Erste Ausgabe eines Programms als Zahl. */
const result = (source: string): number => Number(traceCalls(source).output[0]);

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}
export const WORDS: readonly Fact[] = [
  {
    q: txt('Wann heißt eine Funktion rekursiv?', 'When is a function called recursive?'),
    items: [txt('Wenn sie sich selbst aufruft.', 'When it calls itself.'), txt('Wenn sie eine Schleife enthält.', 'When it contains a loop.'), txt('Wenn sie mehrere Werte ausgibt.', 'When it prints several values.')],
    why: txt('Rekursiv heißt: In der Funktion steht ein Aufruf derselben Funktion, meist mit einer kleineren Aufgabe.', 'Recursive means: the function contains a call of the same function, usually with a smaller task.'),
  },
  {
    q: txt('Wozu dient die Abbruchbedingung?', 'What is the base case for?'),
    items: [
      txt('Sie löst den kleinsten Fall ohne weiteren Aufruf.', 'It solves the smallest case without another call.'),
      txt('Sie bricht das ganze Programm mit einem Fehler ab.', 'It stops the whole program with an error.'),
      txt('Sie zählt, wie oft die Funktion aufgerufen wurde.', 'It counts how often the function was called.'),
    ],
    why: txt('Beim kleinsten Fall steht die Antwort sofort fest. Danach kehren alle wartenden Aufrufe zurück.', 'In the smallest case the answer is known at once. Then all waiting calls return.'),
  },
  {
    q: txt('factorial(3) ruft factorial(2) auf. Was passiert mit dem n von factorial(3)?', 'factorial(3) calls factorial(2). What happens to the n of factorial(3)?'),
    items: [
      txt('Es bleibt 3. Der neue Aufruf hat ein eigenes n.', 'It stays 3. The new call has its own n.'),
      txt('Es wird mit 2 überschrieben.', 'It is overwritten with 2.'),
      txt('Es wird gelöscht und später neu berechnet.', 'It is deleted and computed again later.'),
    ],
    why: txt('Jeder Aufruf hat seinen eigenen Kasten auf dem Aufrufstapel, mit eigenen Variablen.', 'Every call has its own box on the call stack, with its own variables.'),
  },
  {
    q: txt('factorial(4) läuft. Welcher Aufruf ist als Erster fertig?', 'factorial(4) is running. Which call finishes first?'),
    items: [txt('Der zuletzt gestartete.', 'The one started last.'), txt('Der zuerst gestartete.', 'The one started first.'), txt('Alle zur gleichen Zeit.', 'All at the same time.')],
    why: txt('Alle anderen warten auf ihn. Auf dem Stapel wird immer der oberste Kasten zuerst weggenommen.', 'All others wait for it. The top box of the stack is always removed first.'),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Warum ist die einfache rekursive Fibonacci-Funktion für n = 40 so langsam?', 'Why is the simple recursive Fibonacci function so slow for n = 40?'),
    items: [
      txt('Sie berechnet dieselben Werte immer wieder neu.', 'It computes the same values again and again.'),
      txt('Der Stapel wird dabei über eine Million Aufrufe hoch.', 'The stack grows more than a million calls high.'),
      txt('Große Zahlen lassen sich nur langsam addieren.', 'Large numbers can only be added slowly.'),
    ],
    why: txt('Es sind über 300 Millionen Aufrufe, aber nur 41 verschiedene. Gleichzeitig offen sind höchstens 40.', 'There are over 300 million calls, but only 41 different ones. At most 40 are open at the same time.'),
  },
  {
    q: txt('Was gilt für Rekursion und Schleifen?', 'What is true for recursion and loops?'),
    items: [
      txt('Jede Rekursion lässt sich auch ohne Rekursion schreiben.', 'Every recursion can also be written without recursion.'),
      txt('Rekursion ist immer schneller als eine Schleife.', 'Recursion is always faster than a loop.'),
      txt('Rekursion kann mehr berechnen als Schleifen.', 'Recursion can compute more than loops.'),
    ],
    why: txt(
      'Notfalls verwaltet man den Stapel selbst in einer Liste. Rekursion ist oft kürzer und klarer, aber nicht mächtiger.',
      'If need be you manage the stack yourself in a list. Recursion is often shorter and clearer, but not more powerful.',
    ),
  },
  {
    q: txt('Ein Programm meldet „maximum recursion depth exceeded“. Was ist die wahrscheinlichste Ursache?', 'A program reports “maximum recursion depth exceeded”. What is the most likely cause?'),
    items: [
      txt('Die Abbruchbedingung wird nie erreicht.', 'The base case is never reached.'),
      txt('Das Ergebnis ist eine zu große Zahl.', 'The result is too large a number.'),
      txt('Die Funktion hat zu viele Zeilen.', 'The function has too many lines.'),
    ],
    why: txt('Zu viele Aufrufe sind gleichzeitig offen. Python hält normalerweise bei etwa 1000 an.', 'Too many calls are open at the same time. Python normally stops at about 1000.'),
  },
  {
    q: txt('Wie lassen sich n Scheiben beim Tower of Hanoi bewegen, wenn man n − 1 Scheiben bewegen kann?', 'How can n discs be moved in the Tower of Hanoi if you can move n − 1 discs?'),
    items: [
      txt('Kleineren Turm weg, größte Scheibe ans Ziel, kleineren Turm darauf.', 'Smaller tower away, largest disc to the target, smaller tower on top.'),
      txt('Größte Scheibe ans Ziel, dann den kleineren Turm darauf.', 'Largest disc to the target, then the smaller tower on top.'),
      txt('Jede Scheibe einzeln direkt ans Ziel.', 'Every disc directly to the target one by one.'),
    ],
    why: txt('Die größte Scheibe ist erst frei, wenn die anderen auf dem dritten Stab liegen.', 'The largest disc is only free when the others lie on the third peg.'),
  },
];

/* ------------------------------------------------------------------ */
/* Funktion reparieren                                                  */
/* ------------------------------------------------------------------ */

interface Goal {
  text: Txt;
  want: (n: number) => number;
  start: Parts;
  model: Parts;
}
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));
export const GOALS: readonly Goal[] = [
  { text: txt('die Summe 1 + 2 + … + n liefern, bei n = 0 also 0', 'return the sum 1 + 2 + … + n, so 0 for n = 0'), want: (n) => (n * (n + 1)) / 2, start: [1, 0, 0, 1], model: [0, 0, 0, 0] },
  { text: txt('die Fakultät n! liefern (0! = 1)', 'return the factorial n! (0! = 1)'), want: fact, start: [0, 0, 1, 0], model: [1, 0, 1, 0] },
  { text: txt('die Zweierpotenz 2ⁿ liefern (2⁰ = 1)', 'return the power of two 2ⁿ (2⁰ = 1)'), want: (n) => 2 ** n, start: [1, 1, 0, 0], model: [1, 1, 1, 0] },
  { text: txt('das Dreifache 3 · n liefern', 'return three times n, 3 · n'), want: (n) => 3 * n, start: [0, 1, 0, 2], model: [0, 2, 0, 0] },
  { text: txt('1 + 2 · n liefern, also 1, 3, 5, 7, …', 'return 1 + 2 · n, so 1, 3, 5, 7, …'), want: (n) => 1 + 2 * n, start: [0, 1, 1, 0], model: [1, 1, 0, 0] },
];
/** Programm mit den gewählten Teilen; ohne n fehlt die Zeile mit dem Aufruf. */
export function fixSource(p: Parts, n?: number): string {
  const [base, term, op, arg] = p.map((k, i) => SLOTS[i]![k]!);
  const l = ['def f(n):', '    if n == 0:', `        return ${base}`, `    return ${term} ${op} f(${arg})`];
  return code(...l, ...(n === undefined ? [] : ['', `print(f(${n}))`]));
}
export interface FixFault {
  n: number;
  /** `null`: hält nicht von selbst an. */
  got: number | null;
  want: number;
}
/** Erste Eingabe von 0 bis 6, bei der die Funktion nicht das Gesuchte liefert; `null` = alles richtig. */
export function judgeFix(goal: Pick<FixGoal, 'want'>, p: Parts): FixFault | null {
  for (let n = 0; n <= 6; n++) {
    const t = traceCalls(fixSource(p, n), { maxDepth: STACK_LIMIT });
    const got = t.outcome === 'ok' ? Number(t.output[0]) : null;
    if (got !== goal.want(n)) return { n, got, want: goal.want(n) };
  }
  return null;
}
/** Antwort „1 2 1 3“ lesen (Nummern ab 1). */
export function parseFix(raw: string): Parts | null {
  const s = raw.trim().split(/[\s,;]+/);
  if (s.length !== SLOTS.length) return null;
  const p = s.map((x) => (/^\d$/.test(x) ? Number(x) - 1 : -1));
  return p.every((k, i) => k >= 0 && k < SLOTS[i]!.length) ? (p as Parts) : null;
}
export const fixCode = (p: Parts): string => p.map((k) => k + 1).join(' ');

/* ------------------------------------------------------------------ */
/* Aufgaben                                                             */
/* ------------------------------------------------------------------ */

type Draft = Pick<RecTask, 'question' | 'answer' | 'solution'> & Partial<Pick<RecTask, 'code' | 'figure' | 'options' | 'fix'>>;
type Maker = (rand: () => number, round: number) => Draft;
const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const factTask =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.items, rand), solution: f.why };
  };

/** 1: Rückgabewert einer einfachen Funktion. */
const kindValue: Maker = (rand, round) => {
  const n = int(rand, 3, 4);
  const c = int(rand, 1, 5);
  const k = int(rand, 2, 4);
  const times = round % 2 === 1;
  const src = code('def f(n):', '    if n == 0:', `        return ${c}`, times ? '    return 2 * f(n - 1)' : `    return ${k} + f(n - 1)`, '', `print(f(${n}))`);
  const values = Array.from({ length: n + 1 }, (_, i) => (times ? c * 2 ** i : c + k * i));
  const chain = values.map((x, i) => `f(${i}) = ${x}`).join(', ');
  return { code: src, question: txt('Was gibt das Programm aus?', 'What does the program print?'), answer: result(src), solution: same(`${chain}`) };
};
/** 2: Abbruchbedingung finden. */
const kindBase: Maker = (rand, round) => {
  const v = [
    { src: ['def f(n):', '    if n == 0:', '        return 0', '    return n + f(n - 1)', '', 'print(f(5))'], step: 'return n + f(n - 1)', call: 'print(f(5))', base: ['if n == 0:', 'return 0'], why: ['n == 0', '0'] },
    { src: ['def f(n):', '    if n < 10:', '        return 1', '    return 1 + f(n // 10)', '', 'print(f(4085))'], step: 'return 1 + f(n // 10)', call: 'print(f(4085))', base: ['if n < 10:', 'return 1'], why: ['n < 10', '1'] },
    { src: ['def f(a, b):', '    if b == 0:', '        return a', '    return f(b, a % b)', '', 'print(f(12, 8))'], step: 'return f(b, a % b)', call: 'print(f(12, 8))', base: ['if b == 0:', 'return a'], why: ['b == 0', 'a'] },
  ][round % 3]!;
  return {
    code: code(...v.src),
    question: txt('Welcher Teil ist die Abbruchbedingung?', 'Which part is the base case?'),
    ...choice([same(v.base.join(' ')), same(v.step), same(v.call)], rand),
    solution: txt(`Bei ${v.why[0]} steht die Antwort ${v.why[1]} sofort fest. Hier ruft sich die Funktion nicht noch einmal auf.`, `For ${v.why[0]} the answer ${v.why[1]} is known at once. Here the function does not call itself again.`),
  };
};
/** 3: Höhe des Stapels. */
const kindHeight: Maker = (rand, round) => {
  const n = int(rand, 4, 9);
  const zero = round % 2 === 0;
  const src = zero ? code('def f(n):', '    if n == 0:', '        return 0', '    return n + f(n - 1)', '', `print(f(${n}))`) : code('def f(n):', '    if n <= 1:', '        return 1', '    return n * f(n - 1)', '', `print(f(${n}))`);
  const last = zero ? 0 : 1;
  const answer = traceCalls(src).maxStack;
  return {
    code: src,
    question: txt('Wie viele Aufrufe von f sind höchstens gleichzeitig offen?', 'What is the largest number of calls of f that are open at the same time?'),
    answer,
    solution: txt(`Offen sind f(${n}), f(${n - 1}), … bis f(${last}). Das sind ${answer} Aufrufe.`, `The open calls are f(${n}), f(${n - 1}), … down to f(${last}). That makes ${answer} calls.`),
  };
};
/** 4: Reihenfolge der Ausgaben. */
const kindOrder: Maker = (rand, round) => {
  const n = int(rand, 3, 4);
  const make = (before: boolean, after: boolean) => code('def f(n):', '    if n == 0:', '        return', ...(before ? ['    print(n)'] : []), '    f(n - 1)', ...(after ? ['    print(n)'] : []), '', `f(${n})`);
  const out = (src: string) => traceCalls(src).output.join(', ');
  const kinds = [
    [false, true],
    [true, false],
    [true, true],
  ] as const;
  const at = round % 3;
  const src = make(kinds[at]![0], kinds[at]![1]);
  const why = [
    txt('Die Zeile steht nach dem Aufruf. Sie läuft erst auf dem Rückweg, beim innersten Aufruf zuerst.', 'The line is after the call. It only runs on the way back, first in the innermost call.'),
    txt('Die Zeile steht vor dem Aufruf. Sie läuft auf dem Hinweg, also absteigend.', 'The line is before the call. It runs on the way down, so in descending order.'),
    txt('Das erste print läuft auf dem Hinweg, das zweite erst auf dem Rückweg.', 'The first print runs on the way down, the second only on the way back.'),
  ][at]!;
  const all = kinds.map((k) => same(out(make(k[0], k[1]))));
  return { code: src, question: txt('In welcher Reihenfolge werden die Zahlen ausgegeben?', 'In which order are the numbers printed?'), ...choice([all[at]!, ...all.filter((_, i) => i !== at)], rand), solution: why };
};
/** 5: Züge beim Tower of Hanoi. */
const kindHanoi: Maker = (rand) => {
  const n = int(rand, 3, 7);
  const [a, b] = [minMoves(n - 1), minMoves(n)];
  return {
    question: txt(`Tower of Hanoi: Für ${n - 1} Scheiben braucht man mindestens ${a} Züge. Wie viele sind es für ${n} Scheiben?`, `Tower of Hanoi: ${n - 1} discs need at least ${a} moves. How many moves do ${n} discs need?`),
    answer: b,
    solution: txt(`Kleiner Turm weg, größte Scheibe, kleiner Turm darauf: ${a} + 1 + ${a} = ${b}.`, `Small tower away, largest disc, small tower on top: ${a} + 1 + ${a} = ${b}.`),
  };
};
/** 7: Funktion auf den Ziffern. */
const kindDigits: Maker = (rand, round) => {
  const k = round % 3;
  const z = k === 2 ? int(rand, 9, 30) : int(rand, 1000, k === 1 ? 8999 : 9999);
  const src = [
    code('def f(n):', '    if n < 10:', '        return n', '    return n % 10 + f(n // 10)', '', `print(f(${z}))`),
    code('def f(n):', '    if n == 0:', '        return 0', '    return f(n // 10) * 10 + 9 - n % 10', '', `print(f(${z}))`),
    code('def f(n):', '    if n == 0:', '        return 0', '    return n % 2 + f(n // 2)', '', `print(f(${z}))`),
  ][k]!;
  const answer = result(src);
  const digits = [...String(z)];
  const why = [
    txt(`Die Funktion addiert die Ziffern: ${digits.join(' + ')} = ${answer}.`, `The function adds the digits: ${digits.join(' + ')} = ${answer}.`),
    txt(`Jede Ziffer d wird durch 9 − d ersetzt. Aus ${z} wird ${answer}.`, `Every digit d is replaced by 9 − d. ${z} becomes ${answer}.`),
    txt(`Die Funktion zählt die Einsen der Dualzahl: ${z} ist ${z.toString(2)} im Dualsystem.`, `The function counts the ones of the binary number: ${z} is ${z.toString(2)} in binary.`),
  ][k]!;
  return { code: src, question: txt('Was gibt das Programm aus?', 'What does the program print?'), answer, solution: why };
};
/** 8: Aufrufe der Fibonacci-Funktion. */
const kindFib: Maker = (rand) => {
  const n = int(rand, 4, 8);
  const [a, b, c] = [fibCalls(n - 1), fibCalls(n - 2), fibCalls(n)];
  return {
    code: code('def fib(n):', '    if n < 2:', '        return n', '    return fib(n - 1) + fib(n - 2)'),
    question: txt(
      `fib(${n - 2}) braucht insgesamt ${b} Aufrufe, fib(${n - 1}) braucht ${a}. Wie viele Aufrufe braucht fib(${n})? Zähle den ersten mit.`,
      `fib(${n - 2}) needs ${b} calls in total, fib(${n - 1}) needs ${a}. How many calls does fib(${n}) need? Count the first one too.`,
    ),
    answer: c,
    solution: txt(`Der Aufruf selbst und die beiden Teilbäume: 1 + ${a} + ${b} = ${c}.`, `The call itself and the two subtrees: 1 + ${a} + ${b} = ${c}.`),
  };
};
/** 9: Strecken einer Grafik. */
const kindLines: Maker = (rand, round) => {
  const id = (['koch', 'dreieck', 'baum'] as const)[round % 3]!;
  const t = int(rand, 3, 4);
  const answer = lineCount(id, t);
  const q = {
    koch: [
      txt(
        `Das Bild zeigt die Koch-Kurve mit Tiefe 1: vier Strecken. Bei jeder weiteren Tiefe wird jede Strecke wieder durch vier ersetzt. Wie viele Strecken sind es bei Tiefe ${t}?`,
        `The picture shows the Koch curve with depth 1: four lines. With every further depth each line is again replaced by four. How many lines are there at depth ${t}?`,
      ),
      txt(`4 hoch ${t} = ${answer}.`, `4 to the power of ${t} = ${answer}.`),
    ],
    dreieck: [
      txt(
        `Das Bild zeigt das Sierpinski-Dreieck mit Tiefe 1: 3 kleine Dreiecke, also 9 Strecken. Jedes Dreieck wird bei der nächsten Tiefe durch drei ersetzt. Wie viele Strecken sind es bei Tiefe ${t}?`,
        `The picture shows the Sierpinski triangle with depth 1: 3 small triangles, so 9 lines. With the next depth every triangle is replaced by three. How many lines are there at depth ${t}?`,
      ),
      txt(`Das sind 3 hoch ${t} = ${3 ** t} Dreiecke mit je 3 Strecken: ${answer}.`, `That is 3 to the power of ${t} = ${3 ** t} triangles with 3 lines each: ${answer}.`),
    ],
    baum: [
      txt(
        `Das Bild zeigt den Baum mit Tiefe 2: 3 Äste. An jede Spitze kommen bei der nächsten Tiefe zwei neue Äste. Wie viele Äste sind es bei Tiefe ${t}?`,
        `The picture shows the tree with depth 2: 3 branches. With the next depth two new branches grow at every tip. How many branches are there at depth ${t}?`,
      ),
      txt(`${Array.from({ length: t }, (_, i) => 2 ** i).join(' + ')} = ${answer}.`, `${Array.from({ length: t }, (_, i) => 2 ** i).join(' + ')} = ${answer}.`),
    ],
  }[id];
  return { figure: { id, depth: id === 'baum' ? 2 : 1 }, question: q[0]!, answer, solution: q[1]! };
};
const PAIRS_GCD = [
  [48, 18],
  [60, 25],
  [35, 14],
  [81, 30],
  [100, 36],
  [72, 27],
  [55, 34],
] as const;
/** 10: Aufrufe beim Euclidean Algorithm. */
const kindGcd: Maker = (rand) => {
  const [a, b] = PAIRS_GCD[int(rand, 0, PAIRS_GCD.length - 1)]!;
  const src = code('def gcd(a, b):', '    if b == 0:', '        return a', '    return gcd(b, a % b)', '', `print(gcd(${a}, ${b}))`);
  const t = traceCalls(src);
  return {
    code: src,
    question: txt('Wie oft wird gcd insgesamt aufgerufen? Zähle den ersten Aufruf mit.', 'How often is gcd called in total? Count the first call too.'),
    answer: t.nodes.length,
    solution: txt(`${t.nodes.map((x) => x.label).join(' → ')}: ${t.nodes.length} Aufrufe.`, `${t.nodes.map((x) => x.label).join(' → ')}: ${t.nodes.length} calls.`),
  };
};
/** 12: Funktion reparieren. */
const kindFix: Maker = (_, round) => {
  const g = GOALS[round % GOALS.length]!;
  return {
    question: txt(`Die Funktion f soll ${g.text.de}. Sie hat Fehler. Repariere sie: Tippe die Teile an.`, `The function f should ${g.text.en}. It has faults. Repair it: tap the parts.`),
    answer: 0,
    fix: { want: g.want, start: g.start, model: g.model },
    solution: txt(
      `Eine Lösung: ${fixSource(g.model)
        .split('\n')
        .slice(2)
        .map((s) => s.trim())
        .join(' und ')}`,
      `One solution: ${fixSource(g.model)
        .split('\n')
        .slice(2)
        .map((s) => s.trim())
        .join(' and ')}`,
    ),
  };
};
const MAKERS: readonly Maker[] = [kindValue, kindBase, kindHeight, kindOrder, kindHanoi, factTask(WORDS), kindDigits, kindFib, kindLines, kindGcd, factTask(DEEP), kindFix];

export function makeTask(n: number): RecTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 18), round);
  return { n, kind, level: kind <= 6 ? 'basic' : 'advanced', code: null, figure: null, options: null, fix: null, ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: RecTask, raw: string): Verdict {
  if (task.fix) {
    const p = parseFix(raw);
    return p ? (judgeFix(task.fix, p) ? 'wrong' : 'ok') : 'invalid';
  }
  // Tausenderpunkt oder Leerzeichen stören nicht, sonst nur ganze Zahlen
  const s = joinThousands(raw, task.answer).trim().replace(/^(\d{1,3})[. ](\d{3})$/, '$1$2');
  if (!/^\d+$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) return x < 1 || x > task.options.length ? 'invalid' : x - 1 === task.answer ? 'ok' : 'wrong';
  return x === task.answer ? 'ok' : 'wrong';
}
