/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';
import type { Diagram } from './draw';
import { sourceOf } from './programs';
import { traceOf, type Trace } from './trace';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Algorithmus zur Aufgabe (Pseudocode mit Eingabezeile), als Diagramm gezeigt. */
  source: Txt | null;
  diagram: Diagram;
  /** Zeile, deren Text im Diagramm durch ??? ersetzt ist. */
  masked: number;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
const same = (s: string): Txt => txt(s, s);
/** Mischt eine Liste, ohne sie zu verändern. */
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const program = (inputs: readonly string[], code: string): Txt => {
  const of = (lang: Lang) => sourceOf({ inputs, code }, lang);
  return txt(of('de'), of('en'));
};
const run = (source: Txt, values: readonly number[]): Trace => traceOf(source.de, values);
const result = (t: Trace): number => Number(t.output[t.output.length - 1]);
/** Werte einer Variablen nacheinander, zum Beispiel „12 → 6 → 3“. */
export const history = (t: Trace, name: string): string[] => t.steps.filter((s) => s.changed.includes(name)).map((s) => s.vars[name]!);
const chain = (t: Trace, name: string): string => history(t, name).join(' → ').replace(/-/g, '−');

/* ---------------- Grundniveau ---------------- */
function kindSequence(rand: Rand, round: number): Draft {
  const [a, b] = [int(rand, 3, 9), int(rand, 2, 8)];
  const k = int(rand, 2, 4);
  const source = program(['a', 'b'], [`x = a + b\ny = ${k} * x\nx = y - b\nprint(x)`, `x = a * b\nx = x + ${k}\ny = x - a\nprint(y)`, `x = ${k} * a\ny = x + b\nx = x + y\nprint(x)`][round % 3]!);
  const t = run(source, [a, b]);
  const steps = t.steps
    .filter((s) => s.kind === 'set')
    .map((s) => `${s.changed[0]} = ${s.vars[s.changed[0]!]}`)
    .join(', ');
  return {
    source,
    question: txt(`Eingabe: a = ${a}, b = ${b}. Was gibt das Struktogramm aus?`, `Input: a = ${a}, b = ${b}. What does the structure diagram print?`),
    answer: result(t),
    solution: txt(`Der Reihe nach: ${steps}. Ausgabe ${result(t)}.`, `One after the other: ${steps}. Output ${result(t)}.`),
  };
}
const FACTS: readonly { q: Txt; o: readonly Txt[]; s: Txt }[] = [
  {
    q: txt('Woran erkennst du im Programmablaufplan eine Verzweigung?', 'How do you recognise a branch in a flowchart?'),
    o: [txt('an der Raute mit zwei Ausgängen', 'by the diamond with two exits'), txt('am Parallelogramm', 'by the parallelogram'), txt('am Rechteck', 'by the rectangle'), txt('am abgerundeten Kasten', 'by the rounded box')],
    s: txt('Die Raute enthält eine Bedingung. Von ihr gehen „ja“ und „nein“ ab.', 'The diamond contains a condition. “Yes” and “no” leave from it.'),
  },
  {
    q: txt('Wofür steht das Parallelogramm im Programmablaufplan?', 'What does the parallelogram stand for in a flowchart?'),
    o: [txt('Eingabe oder Ausgabe', 'input or output'), txt('eine Bedingung', 'a condition'), txt('eine Schleife', 'a loop'), txt('Anfang oder Ende', 'start or end')],
    s: txt('Eingabe und Ausgabe stehen im Parallelogramm, Rechnungen im Rechteck.', 'Input and output are in a parallelogram, calculations in a rectangle.'),
  },
  {
    q: txt('Woran erkennst du im Struktogramm, was zur Schleife gehört?', 'How do you see in a structure diagram what belongs to the loop?'),
    o: [
      txt('Es ist eingerückt, links läuft ein Balken mit.', 'It is indented, with a bar along the left.'),
      txt('Es steht direkt unter der Schleife.', 'It is directly below the loop.'),
      txt('Ein Pfeil führt zurück nach oben.', 'An arrow leads back up.'),
      txt('Es steht in einer Raute.', 'It is inside a diamond.'),
    ],
    s: txt('Der Balken links umfasst den ganzen Schleifenkörper. Pfeile gibt es im Struktogramm nicht.', 'The bar on the left covers the whole loop body. There are no arrows in a structure diagram.'),
  },
  {
    q: txt('Wie zeigt ein Programmablaufplan eine Schleife?', 'How does a flowchart show a loop?'),
    o: [
      txt('mit einer Raute und einem Pfeil zurück', 'with a diamond and an arrow back'),
      txt('mit einem Balken links', 'with a bar on the left'),
      txt('mit zwei Parallelogrammen', 'with two parallelograms'),
      txt('gar nicht', 'not at all'),
    ],
    s: txt('Nach dem Körper führt der Pfeil zurück zur Raute. Dort wird neu geprüft.', 'After the body the arrow leads back to the diamond. There the condition is tested again.'),
  },
  {
    q: txt('Welche Zweige einer Verzweigung werden ausgeführt?', 'Which branches of a selection are carried out?'),
    o: [txt('genau einer', 'exactly one'), txt('beide nacheinander', 'both, one after the other'), txt('immer der linke', 'always the left one'), txt('keiner, wenn die Bedingung falsch ist', 'none if the condition is false')],
    s: txt('Die Bedingung entscheidet: ja oder nein. Der andere Zweig wird übersprungen.', 'The condition decides: yes or no. The other branch is skipped.'),
  },
  {
    q: txt('Wie liest man ein Struktogramm?', 'How do you read a structure diagram?'),
    o: [txt('von oben nach unten', 'from top to bottom'), txt('den Pfeilen nach', 'following the arrows'), txt('von links nach rechts', 'from left to right'), txt('von innen nach außen', 'from the inside out')],
    s: txt('Ein Struktogramm hat keine Pfeile. Es geht von oben nach unten, bei einer Verzweigung in genau einer Spalte.', 'A structure diagram has no arrows. You go from top to bottom, at a branch in exactly one column.'),
  },
  {
    q: txt('Welchen Vorteil hat ein Struktogramm gegenüber einem Programmablaufplan?', 'What is an advantage of a structure diagram over a flowchart?'),
    o: [
      txt('Man sieht sofort, welche Blöcke ineinander liegen.', 'You see at once which blocks are nested.'),
      txt('Man kann an jede Stelle springen.', 'You can jump anywhere.'),
      txt('Es läuft schneller.', 'It runs faster.'),
      txt('Es braucht keine Bedingungen.', 'It needs no conditions.'),
    ],
    s: txt('Jeder Block umschließt seinen Inhalt. Beliebige Sprünge lassen sich gar nicht zeichnen.', 'Every block encloses its contents. Arbitrary jumps cannot even be drawn.'),
  },
];
function kindFacts(rand: Rand, round: number): Draft {
  const f = FACTS[round % FACTS.length]!;
  return { question: f.q, ...choice(f.o, rand), solution: f.s };
}
function kindBranch(rand: Rand, round: number): Draft {
  const limit = [12, 14, 16, 18][round % 4]!;
  // Jedes dritte Mal genau die Grenze
  const age = round % 3 === 0 ? limit : round % 3 === 1 ? limit - int(rand, 1, 4) : limit + int(rand, 1, 9);
  const [low, high] = [int(rand, 2, 5), int(rand, 6, 9)];
  const source = program(['alter'], `if alter < ${limit}:\n    preis = ${low}\nelse:\n    preis = ${high}\nprint(preis)`);
  const yes = age < limit;
  return {
    source,
    diagram: round % 2 ? 'struktogramm' : 'pap',
    question: txt(`Eingabe: alter = ${age}. Was wird ausgegeben?`, `Input: age = ${age}. What is printed?`),
    answer: yes ? low : high,
    solution: txt(
      `${age} < ${limit} ist ${yes ? 'wahr, also läuft der Ja-Zweig' : 'falsch, also läuft der Nein-Zweig'}: Ausgabe ${yes ? low : high}.`,
      `${age} < ${limit} is ${yes ? 'true, so the yes branch runs' : 'false, so the no branch runs'}: output ${yes ? low : high}.`,
    ),
  };
}
function kindRounds(rand: Rand, round: number): Draft {
  const step = [2, 3, 4][round % 3]!;
  const n = int(rand, 9, 20);
  const source = program(['n'], `while n > 0:\n    n = n - ${step}\nprint(n)`);
  const t = run(source, [n]);
  return {
    source,
    diagram: round % 2 ? 'pap' : 'struktogramm',
    question: txt(`Eingabe: n = ${n}. Wie oft läuft der Schleifenkörper?`, `Input: n = ${n}. How often does the loop body run?`),
    answer: t.rounds,
    solution: txt(`n: ${chain(t, 'n')}. Das sind ${t.rounds} Durchläufe.`, `n: ${chain(t, 'n')}. That is ${t.rounds} runs.`),
  };
}
function kindGap(rand: Rand, round: number): Draft {
  const jobs = [
    {
      inputs: ['n'],
      code: 's = 0\nfor i in range(1, n + 1):\n    s = s + i\nprint(s)',
      line: 4,
      goal: txt('Das Struktogramm soll alle Zahlen von 1 bis n addieren.', 'The structure diagram should add all numbers from 1 to n.'),
      o: ['s = s + i', 's = i', 's = s + 1', 'i = i + s'],
      s: txt('In s sammelt sich die Summe: alter Wert plus nächste Zahl.', 'The sum collects in s: old value plus the next number.'),
    },
    {
      inputs: ['a', 'b'],
      code: 'h = a\na = b\nb = h\nprint(a)\nprint(b)',
      line: 2,
      goal: txt('Das Struktogramm soll a und b tauschen.', 'The structure diagram should swap a and b.'),
      o: ['h = a', 'a = h', 'h = 0', 'b = a'],
      s: txt('Der alte Wert von a muss gerettet werden, bevor a = b ihn überschreibt.', 'The old value of a must be saved before a = b overwrites it.'),
    },
    {
      inputs: ['n'],
      code: 'while n > 0:\n    print(n)\n    n = n - 1\nprint(0)',
      line: 4,
      goal: txt('Das Struktogramm soll von n bis 0 rückwärts zählen.', 'The structure diagram should count down from n to 0.'),
      o: ['n = n - 1', 'n = n + 1', 'n = 1', 'print(n - 1)'],
      s: txt('Nur wenn n kleiner wird, endet die Schleife.', 'The loop only ends if n gets smaller.'),
    },
    {
      inputs: ['a', 'b'],
      code: 'm = a\nif b > m:\n    m = b\nprint(m)',
      line: 4,
      goal: txt('Das Struktogramm soll die größere der beiden Zahlen ausgeben.', 'The structure diagram should print the larger of the two numbers.'),
      o: ['m = b', 'b = m', 'm = a', 'm = m + b'],
      s: txt('Ist b größer als der bisher beste Wert m, dann wird b zum neuen m.', 'If b is larger than the best value m so far, b becomes the new m.'),
    },
  ];
  const j = jobs[round % jobs.length]!;
  return { source: program(j.inputs, j.code), masked: j.line, question: txt(`${j.goal.de} Was gehört an die Stelle ???`, `${j.goal.en} What belongs in the place of ???`), ...choice(j.o.map(same), rand), solution: j.s };
}
function kindFlow(rand: Rand, round: number): Draft {
  const n = int(rand, 3, 5);
  const k = int(rand, 2, 4);
  const source = program(['n'], round % 2 ? `s = ${k}\nfor i in range(1, n + 1):\n    s = s + 2\nprint(s)` : `s = 0\nfor i in range(1, n + 1):\n    s = s + ${k} * i\nprint(s)`);
  const t = run(source, [n]);
  return {
    source,
    diagram: 'pap',
    question: txt(`Eingabe: n = ${n}. Was gibt der Programmablaufplan aus?`, `Input: n = ${n}. What does the flowchart print?`),
    answer: result(t),
    solution: txt(`i läuft von 1 bis ${n}. s: ${chain(t, 's')}.`, `i runs from 1 to ${n}. s: ${chain(t, 's')}.`),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
const COLLATZ = 'z = 0\nwhile n > 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1\n    z = z + 1\nprint(z)';
function kindInside(rand: Rand, round: number): Draft {
  const source = program(['n'], COLLATZ);
  const n = [7, 11, 13, 17, 14, 22, 26, 15][round % 8]!;
  const k = int(rand, 3, 5);
  const t = run(source, [n]);
  const list = history(t, 'n').slice(0, k + 1);
  return {
    source,
    diagram: round % 2 ? 'struktogramm' : 'pap',
    question: txt(`Eingabe: n = ${n}. Welchen Wert hat n nach ${k} Durchläufen der Schleife?`, `Input: n = ${n}. What is the value of n after ${k} runs of the loop?`),
    answer: Number(list[k]),
    solution: txt(`Gerade Zahl halbieren, ungerade mal 3 plus 1: ${list.join(' → ')}.`, `Halve an even number, triple an odd one and add 1: ${list.join(' → ')}.`),
  };
}
const EUCLID = 'while b != 0:\n    r = a % b\n    a = b\n    b = r\nprint(a)';
function kindChecks(rand: Rand, round: number): Draft {
  const source = program(['a', 'b'], EUCLID);
  const [a, b] = (
    [
      [30, 18],
      [28, 12],
      [27, 15],
      [26, 10],
      [30, 22],
      [25, 7],
    ] as const
  )[round % 6]!;
  const t = run(source, [a, b]);
  return {
    source,
    diagram: rand() < 0.5 ? 'pap' : 'struktogramm',
    question: txt(`Eingabe: a = ${a}, b = ${b}. Wie oft wird die Bedingung geprüft?`, `Input: a = ${a}, b = ${b}. How often is the condition tested?`),
    answer: t.checks,
    solution: txt(
      `b: ${chain(t, 'b')}. Der Körper läuft ${t.rounds}-mal. Dazu kommt die letzte Prüfung, die falsch ergibt: ${t.checks}.`,
      `b: ${chain(t, 'b')}. The body runs ${t.rounds} times. The last test, which is false, comes on top: ${t.checks}.`,
    ),
  };
}
function kindPath(rand: Rand, round: number): Draft {
  const low = int(rand, 3, 8);
  const high = low + int(rand, 8, 14);
  const source = program(['x'], `if x < ${low}:\n    print(1)\nelse:\n    if x < ${high}:\n        print(2)\n    else:\n        print(3)`);
  // Die richtige Zahl ist oft die Grenze selbst
  const good = round % 2 ? low : high - 1;
  const o = [good, low - 1, high, high + int(rand, 2, 6)].map((x) => same(String(x)));
  return {
    source,
    question: txt('Für welche Eingabe x wird 2 ausgegeben?', 'For which input x is 2 printed?'),
    ...choice(o, rand),
    solution: txt(`Die erste Bedingung muss falsch sein (x ≥ ${low}), die zweite wahr (x < ${high}). Das passt nur zu ${good}.`, `The first condition must be false (x ≥ ${low}), the second true (x < ${high}). Only ${good} fits.`),
  };
}
function kindFault(rand: Rand, round: number): Draft {
  const jobs = [
    {
      code: 's = 0\nfor i in range(1, n + 1):\n    s = s + i\n    print(s)',
      goal: txt('Das Struktogramm soll nur die fertige Summe ausgeben.', 'The structure diagram should print only the final sum.'),
      o: [
        txt('print(s) gehört unter die Schleife.', 'print(s) belongs below the loop.'),
        txt('s = 0 gehört in die Schleife.', 's = 0 belongs in the loop.'),
        txt('Es fehlt i = i + 1.', 'i = i + 1 is missing.'),
        txt('range muss bei n enden.', 'range must end at n.'),
      ],
      s: txt('Im Schleifenkörper wird jede Zwischensumme ausgegeben.', 'Inside the loop body every subtotal is printed.'),
    },
    {
      code: 'z = 0\nwhile n > 0:\n    z = z + n\nprint(z)',
      goal: txt('Das Programm hört bei n = 3 nicht auf.', 'With n = 3 the program does not stop.'),
      o: [
        txt('In der Schleife ändert sich n nicht.', 'n does not change in the loop.'),
        txt('z beginnt mit dem falschen Wert.', 'z starts with the wrong value.'),
        txt('print(z) steht an der falschen Stelle.', 'print(z) is in the wrong place.'),
        txt('n > 0 müsste n >= 0 heißen.', 'n > 0 should be n >= 0.'),
      ],
      s: txt('Die Bedingung bleibt immer wahr. In den Körper gehört zum Beispiel n = n − 1.', 'The condition stays true for ever. For example n = n − 1 belongs in the body.'),
    },
    {
      code: 's = 0\nfor i in range(1, n):\n    s = s + i\nprint(s)',
      goal: txt('Für n = 4 soll 10 herauskommen, es ist aber 6.', 'For n = 4 the result should be 10, but it is 6.'),
      o: [
        txt('range endet zu früh, richtig ist n + 1.', 'range ends too early, n + 1 is right.'),
        txt('s muss mit 1 beginnen.', 's must start with 1.'),
        txt('print(s) gehört in die Schleife.', 'print(s) belongs in the loop.'),
        txt('Es muss s = i heißen.', 'It must be s = i.'),
      ],
      s: txt('range(1, 4) liefert 1, 2, 3. Die obere Grenze gehört nicht dazu.', 'range(1, 4) gives 1, 2, 3. The upper bound is not included.'),
    },
    {
      code: 'm = 1\nfor i in range(1, n + 1):\n    m = 1\n    m = m * 2\nprint(m)',
      goal: txt('Das Struktogramm soll n-mal verdoppeln, für n ≥ 1 kommt aber immer 2 heraus.', 'The structure diagram should double n times, but for n ≥ 1 the result is always 2.'),
      o: [
        txt('m = 1 im Körper setzt m jedes Mal zurück.', 'm = 1 in the body resets m every time.'),
        txt('Die Schleife läuft nur einmal.', 'The loop runs only once.'),
        txt('m = m * 2 gehört vor die Schleife.', 'm = m * 2 belongs before the loop.'),
        txt('print(m) kommt zu früh.', 'print(m) comes too early.'),
      ],
      s: txt('Startwerte gehören vor die Schleife, sonst gehen die Zwischenergebnisse verloren.', 'Starting values belong before the loop, otherwise intermediate results are lost.'),
    },
  ];
  const j = jobs[round % jobs.length]!;
  return { source: program(['n'], j.code), question: txt(`${j.goal.de} Wo steckt der Fehler?`, `${j.goal.en} Where is the mistake?`), ...choice(j.o, rand), solution: j.s };
}
function kindPurpose(rand: Rand, round: number): Draft {
  const goals = {
    max: txt('die größere der beiden Zahlen', 'the larger of the two numbers'),
    min: txt('die kleinere der beiden Zahlen', 'the smaller of the two numbers'),
    diff: txt('den Abstand der beiden Zahlen', 'the distance between the two numbers'),
    mul: txt('das Produkt der beiden Zahlen', 'the product of the two numbers'),
    rest: txt('den Rest beim Teilen von a durch b', 'the remainder when dividing a by b'),
    quot: txt('wie oft b ganz in a passt', 'how often b fits completely into a'),
    sum: txt('die Summe der beiden Zahlen', 'the sum of the two numbers'),
  };
  type Key = keyof typeof goals;
  const jobs: readonly { code: string; o: readonly [Key, Key, Key, Key]; s: Txt }[] = [
    { code: 'if a > b:\n    a = b\nprint(a)', o: ['min', 'max', 'diff', 'sum'], s: txt('Ist a größer, wird es durch b ersetzt. Übrig bleibt die kleinere Zahl.', 'If a is larger, it is replaced by b. The smaller number is left.') },
    { code: 's = 0\nwhile b > 0:\n    s = s + a\n    b = b - 1\nprint(s)', o: ['mul', 'sum', 'quot', 'max'], s: txt('a wird b-mal addiert, das ist a · b.', 'a is added b times, that is a · b.') },
    { code: 'while a >= b:\n    a = a - b\nprint(a)', o: ['rest', 'quot', 'diff', 'min'], s: txt('b wird so oft abgezogen, wie es geht. Übrig bleibt der Rest.', 'b is subtracted as often as possible. The remainder is left.') },
    { code: 'z = 0\nwhile a >= b:\n    a = a - b\n    z = z + 1\nprint(z)', o: ['quot', 'rest', 'mul', 'sum'], s: txt('z zählt, wie oft b abgezogen werden kann.', 'z counts how often b can be subtracted.') },
    { code: 'if a > b:\n    d = a - b\nelse:\n    d = b - a\nprint(d)', o: ['diff', 'max', 'rest', 'sum'], s: txt('Immer wird die kleinere von der größeren Zahl abgezogen.', 'The smaller number is always subtracted from the larger one.') },
  ];
  const j = jobs[round % jobs.length]!;
  return {
    source: program(['a', 'b'], j.code),
    diagram: round % 2 ? 'pap' : 'struktogramm',
    question: txt('Was gibt der Algorithmus für positive Zahlen a und b aus?', 'What does the algorithm print for positive numbers a and b?'),
    ...choice(
      j.o.map((k) => goals[k]),
      rand,
    ),
    solution: j.s,
  };
}
function kindNested(rand: Rand, round: number): Draft {
  const n = int(rand, 3, 5);
  const m = int(rand, 2, 4);
  const triangle = round % 2 === 1;
  const source = program(['n'], `z = 0\nfor i in range(1, n + 1):\n    for k in range(${triangle ? '0, i' : `0, ${m}`}):\n        z = z + 1\nprint(z)`);
  const t = run(source, [n]);
  const sum = Array.from({ length: n }, (_, i) => (triangle ? i + 1 : m)).join(' + ');
  return {
    source,
    question: txt(`Eingabe: n = ${n}. Was wird ausgegeben?`, `Input: n = ${n}. What is printed?`),
    answer: result(t),
    solution: txt(`Für jedes i läuft die innere Schleife ganz durch: ${sum} = ${result(t)}.`, `For every i the inner loop runs completely: ${sum} = ${result(t)}.`),
  };
}

const MAKERS: readonly Maker[] = [kindSequence, kindFacts, kindBranch, kindRounds, kindGap, kindFlow, kindInside, kindChecks, kindPath, kindFault, kindPurpose, kindNested];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7331 + 41);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', source: null, diagram: 'struktogramm', masked: 0, options: null, ...MAKERS[kind - 1]!(rand, round) };
}
export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Ganze Zahl; Tausender nur in Dreiergruppen (Leerzeichen, DE Punkt, EN Komma). */
const WHOLE = { de: /^(\d+|[1-9]\d{0,2}([.\s]\d{3})+)$/, en: /^(\d+|[1-9]\d{0,2}([,\s]\d{3})+)$/ };
/** Prüft die Eingabe: Nummer der Antwort oder eine ganze Zahl. */
export function checkTask(task: Task, raw: string, lang: 'de' | 'en' = 'de'): Verdict {
  const t = raw.trim();
  const s = WHOLE[lang].test(t) ? t.replace(/\D/g, '') : '';
  if (!/^\d{1,8}$/.test(s)) return 'invalid';
  const k = Number(s);
  if (!task.options) return k === task.answer ? 'ok' : 'wrong';
  if (k < 1 || k > task.options.length) return 'invalid';
  return k - 1 === task.answer ? 'ok' : 'wrong';
}
