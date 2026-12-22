/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { polyText, smallestN0, TERM, type Growth, type Poly } from './growth';
import { DOUBLE_OF, DOUBLINGS, PROGRAM, programCode, type Doubling, type ProgramId } from './model';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  code: string | null;
  /** Gezählte Zeile im Programm (1-basiert), 0 = keine. */
  mark: number;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
const same = (s: string): Txt => txt(s, s);
/** Zahl in deutscher und englischer Schreibweise. */
const num = (x: number): Txt => txt(formatNumber(x, 'de'), formatNumber(x, 'en'));
const int = (rand: Rand, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
function shuffled<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffled(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

/* ---------------- Grundniveau ---------------- */

/** 1: Wie oft läuft die markierte Zeile? */
const kindCount: Maker = (rand, round) => {
  const id = (['doppelt', 'zwei', 'paare', 'halb'] as const)[round % 4]!;
  const n = id === 'halb' ? pick(rand, [16, 32, 64, 128]) : int(rand, 5, 12);
  const k = PROGRAM[id].count(n);
  const why: Record<typeof id, Txt> = {
    doppelt: txt(`Die innere Schleife läuft ${n}-mal, und das bei jedem der ${n} äußeren Durchläufe: ${n} · ${n} = ${k}.`, `The inner loop runs ${n} times in each of the ${n} outer rounds: ${n} · ${n} = ${k}.`),
    zwei: txt(`Die Schleifen laufen nacheinander: ${n} + ${n} = ${k}. Beide markierten Zeilen zählen.`, `The loops run one after the other: ${n} + ${n} = ${k}. Both marked lines count.`),
    paare: txt(`${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${k}.`, `${n - 1} + ${n - 2} + … + 1 = ${n} · ${n - 1} / 2 = ${k}.`),
    halb: txt(`${n} wird halbiert, bis 1 übrig ist. ${n} = 2 hoch ${k}, also ${k}-mal.`, `${n} is halved until 1 is left. ${n} = 2 to the power of ${k}, so ${k} times.`),
  };
  return {
    question: txt('Wie oft werden die mit „# zählt“ markierten Zeilen insgesamt ausgeführt?', 'How many times in total are the lines marked “# counts” executed?'),
    code: programCode(id, n),
    mark: PROGRAM[id].marks[0]!,
    answer: k,
    solution: why[id],
  };
};

const DOUBLE_TEXT: Record<Doubling, Txt> = {
  gleich: txt('Sie bleibt gleich.', 'It stays the same.'),
  eins: txt('Sie wird um 1 größer.', 'It grows by 1.'),
  doppelt: txt('Sie verdoppelt sich.', 'It doubles.'),
  mehr: txt('Etwas mehr als das Doppelte.', 'Slightly more than double.'),
  vier: txt('Sie wird etwa viermal so groß.', 'It becomes about four times as large.'),
  quadrat: txt('Sie wird quadriert.', 'It is squared.'),
};
/** 2: Verdopplungstest am Programm. */
const kindDouble: Maker = (rand, round) => {
  const id: ProgramId = (['zwei', 'paare', 'halb', 'schleife', 'doppelt', 'formel'] as const)[round % 6]!;
  const p = PROGRAM[id];
  const right = DOUBLE_OF[p.growth];
  const wrong = shuffled(
    DOUBLINGS.filter((d) => d !== right && d !== 'mehr'),
    rand,
  ).slice(0, 3);
  return {
    question: txt('n wird verdoppelt. Was passiert mit der Zahl der Schritte (markierte Zeilen)?', 'n is doubled. What happens to the number of steps (marked lines)?'),
    code: programCode(id, 8),
    mark: p.marks[0]!,
    ...choice(
      [right, ...wrong].map((d) => DOUBLE_TEXT[d]),
      rand,
    ),
    solution: txt(`Die Zahl der Schritte ist ${p.formula}. Bei n = 8 sind es ${p.count(8)}, bei n = 16 sind es ${p.count(16)}.`, `The number of steps is ${p.formula}. For n = 8 it is ${p.count(8)}, for n = 16 it is ${p.count(16)}.`),
  };
};
/** 3: Was wächst am schnellsten? */
const kindFastest: Maker = (rand, round) => {
  const sets: Growth[][] = [
    ['2n', 'n2', 'nlog', 'log'],
    ['n2', 'nlog', 'n', 'log'],
    ['nlog', 'n', 'log', 'eins'],
    ['2n', 'n2', 'n', 'eins'],
  ];
  const set = sets[round % sets.length]!;
  return {
    question: txt('Vier Laufzeiten: Welche wächst für große n am schnellsten?', 'Four running times: which one grows fastest for large n?'),
    ...choice(
      set.map((c) => same(TERM[c])),
      rand,
    ),
    solution: txt(
      `Von langsam nach schnell: ${[...set]
        .reverse()
        .map((c) => TERM[c])
        .join(', ')}.`,
      `From slow to fast: ${[...set]
        .reverse()
        .map((c) => TERM[c])
        .join(', ')}.`,
    ),
  };
};

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}
export const WORDS: readonly Fact[] = [
  {
    q: txt('Warum zählt man Schritte, statt nur die Zeit zu stoppen?', 'Why do we count steps instead of only timing the program?'),
    items: [
      txt('Die Zahl der Schritte hängt nicht vom Gerät ab.', 'The number of steps does not depend on the device.'),
      txt('Zeiten kann man am Rechner nicht messen.', 'Times cannot be measured on a computer.'),
      txt('Jeder Schritt dauert genau eine Sekunde.', 'Every step takes exactly one second.'),
    ],
    why: txt(
      'Dasselbe Programm mit derselben Eingabe macht immer dieselben Schritte. Die Zeit hängt vom Gerät und von anderen Programmen ab.',
      'The same program with the same input always makes the same steps. The time depends on the device and on other programs.',
    ),
  },
  {
    q: txt('Ein Programm hat zwei Schleifen hintereinander, jede läuft n-mal. Wie wächst die Schrittzahl?', 'A program has two loops one after the other, each runs n times. How does the number of steps grow?'),
    items: [txt('linear, also wie n', 'linearly, like n'), txt('quadratisch, also wie n²', 'quadratically, like n²'), txt('gar nicht', 'not at all')],
    why: txt('Die Schritte werden addiert: n + n = 2 · n. Nur bei Schleifen ineinander wird multipliziert.', 'The steps are added: n + n = 2 · n. Only nested loops multiply.'),
  },
  {
    q: txt('Was ist der schlechteste Fall?', 'What is the worst case?'),
    items: [
      txt('Die Eingabe der Größe n, die am meisten Schritte braucht.', 'The input of size n that needs the most steps.'),
      txt('Eine sehr große Eingabe.', 'A very large input.'),
      txt('Ein Programm mit einem Fehler.', 'A program with a fault.'),
    ],
    why: txt('Alle drei Fälle vergleichen Eingaben derselben Größe n. Ein größeres n ist kein schlechterer Fall.', 'All three cases compare inputs of the same size n. A larger n is not a worse case.'),
  },
  {
    q: txt('Zwei Messungen desselben Programms ergeben verschiedene Zeiten. Woran liegt das?', 'Two measurements of the same program give different times. Why?'),
    items: [
      txt('Der Rechner erledigt nebenbei andere Aufgaben.', 'The computer handles other jobs at the same time.'),
      txt('Das Programm macht jedes Mal andere Schritte.', 'The program makes different steps every time.'),
      txt('Die Uhr des Rechners ist kaputt.', 'The clock of the computer is broken.'),
    ],
    why: txt(
      'Die Schritte sind gleich, aber der Rechner teilt seine Zeit auf mehrere Programme auf. Darum misst man mehrmals.',
      'The steps are the same, but the computer shares its time between several programs. That is why we measure several times.',
    ),
  },
];
export const DEEP: readonly Fact[] = [
  {
    q: txt('Was heißt „f ist O(n²)“?', 'What does “f is O(n²)” mean?'),
    items: [
      txt('Ab einem n₀ ist f(n) höchstens C · n², mit festem C.', 'From some n₀ on, f(n) is at most C · n², with a fixed C.'),
      txt('f(n) ist immer genau n².', 'f(n) is always exactly n².'),
      txt('f(n) ist immer größer als n².', 'f(n) is always larger than n².'),
    ],
    why: txt('O(…) ist eine obere Schranke für das Wachstum. Feste Faktoren und kleine n spielen keine Rolle.', 'O(…) is an upper bound for the growth. Constant factors and small n do not matter.'),
  },
  {
    q: txt('f(n) = 5 · n. Welche Aussage stimmt?', 'f(n) = 5 · n. Which statement is true?'),
    items: [txt('f ist O(n) und auch O(n²).', 'f is O(n) and also O(n²).'), txt('f ist O(n), aber nicht O(n²).', 'f is O(n) but not O(n²).'), txt('f ist O(5), weil 5 der Faktor ist.', 'f is O(5) because 5 is the factor.')],
    why: txt('Was unter C · n bleibt, bleibt erst recht unter C · n². Man gibt aber meist die kleinste passende Schranke an.', 'What stays below C · n certainly stays below C · n². But we usually give the smallest fitting bound.'),
  },
  {
    q: txt('Was bedeutet NP?', 'What does NP mean?'),
    items: [
      txt('Eine vorgelegte Lösung lässt sich schnell prüfen.', 'A given solution can be checked quickly.'),
      txt('Das Problem ist nicht in Polynomzeit lösbar.', 'The problem cannot be solved in polynomial time.'),
      txt('Das Problem hat keine Lösung.', 'The problem has no solution.'),
    ],
    why: txt('„Schnell“ heißt: in Polynomzeit, zum Beispiel n² Schritte. NP steht für „nichtdeterministisch polynomiell“.', '“Quickly” means in polynomial time, for example n² steps. NP stands for “nondeterministic polynomial”.'),
  },
  {
    q: txt('Ist P gleich NP?', 'Is P equal to NP?'),
    items: [txt('Das ist bis heute nicht bewiesen.', 'It has not been proved to this day.'), txt('Ja, das ist bewiesen.', 'Yes, this has been proved.'), txt('Nein, das ist bewiesen.', 'No, this has been proved.')],
    why: txt(
      'Sicher ist: Was man schnell lösen kann, kann man auch schnell prüfen, also liegt P in NP. Viele vermuten, dass P und NP verschieden sind.',
      'What is certain: whatever can be solved quickly can be checked quickly, so P lies in NP. Many suspect that P and NP are different.',
    ),
  },
];
const factTask =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.items, rand), solution: f.why };
  };

/** 5: Hochrechnen mit linearem oder quadratischem Wachstum. */
const kindScale: Maker = (rand, round) => {
  const square = round % 2 === 1;
  const n = pick(rand, [100, 200, 500, 1000]);
  const k = pick(rand, square ? [2, 3, 4, 10] : [3, 5, 8, 10]);
  const t = int(rand, 2, 9);
  const f = square ? k * k : k;
  const [a, b] = [num(n), num(n * k)];
  const [fd, fe] = square ? ['quadratisch (wie n²)', 'quadratically (like n²)'] : ['linear (wie n)', 'linearly (like n)'];
  return {
    question: txt(
      `Ein Programm braucht für n = ${a.de} Werte ${t} ms. Seine Laufzeit wächst ${fd}. Wie viele ms braucht es für n = ${b.de}?`,
      `A program needs ${t} ms for n = ${a.en} values. Its running time grows ${fe}. How many ms does it need for n = ${b.en}?`,
    ),
    answer: t * f,
    solution: square
      ? txt(`n ist ${k}-mal so groß, die Laufzeit also ${k}² = ${f}-mal: ${t} · ${f} = ${t * f} ms.`, `n is ${k} times as large, so the running time is ${k}² = ${f} times as long: ${t} · ${f} = ${t * f} ms.`)
      : txt(`n ist ${k}-mal so groß, die Laufzeit auch: ${t} · ${k} = ${t * f} ms.`, `n is ${k} times as large, and so is the running time: ${t} · ${k} = ${t * f} ms.`),
  };
};
/** 6: Linear Search, schlechtester und mittlerer Fall. */
const kindCase: Maker = (rand, round) => {
  const n = int(rand, 5, 15) * 2 + 1;
  const mean = round % 2 === 1;
  return {
    question: mean
      ? txt(
          `Linear Search geht eine Liste mit ${n} Werten von vorn durch. Jeder Wert wird gleich oft gesucht. Wie viele Vergleiche sind es im Mittel?`,
          `Linear Search goes through a list of ${n} values from the front. Every value is searched for equally often. How many comparisons are there on average?`,
        )
      : txt(
          `Linear Search geht eine Liste mit ${n} Werten von vorn durch. Wie viele Vergleiche sind es im schlechtesten Fall?`,
          `Linear Search goes through a list of ${n} values from the front. How many comparisons are there in the worst case?`,
        ),
    answer: mean ? (n + 1) / 2 : n,
    solution: mean
      ? txt(`Das Mittel von 1, 2, …, ${n} ist (1 + ${n}) / 2 = ${(n + 1) / 2}.`, `The mean of 1, 2, …, ${n} is (1 + ${n}) / 2 = ${(n + 1) / 2}.`)
      : txt(`Der gesuchte Wert steht ganz hinten oder fehlt: Alle ${n} Werte werden verglichen.`, `The value is at the very end or missing: all ${n} values are compared.`),
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

const POLYS: readonly Poly[] = [
  { a: 3, b: 5, c: 10 },
  { a: 0, b: 7, c: 90 },
  { a: 1, b: 20, c: 0 },
  { a: 0, b: 12, c: 5 },
  { a: 2, b: 0, c: 100 },
];
const O = (c: Growth) => same(`O(${TERM[c]})`);
/** 7: Kleinste passende Schranke eines Terms. */
const kindOrder: Maker = (rand, round) => {
  const p = POLYS[round % POLYS.length]!;
  const right: Growth = p.a ? 'n2' : 'n';
  const wrong = (['log', 'n', 'nlog', 'n2', '2n'] as const).filter((c) => c !== right);
  return {
    question: txt(`Die Schrittzahl ist ${polyText(p)}. Welche Schranke ist die kleinste passende?`, `The number of steps is ${polyText(p)}. Which bound is the smallest that fits?`),
    ...choice([right, ...shuffled(wrong, rand).slice(0, 3)].map(O), rand),
    solution: txt(`Für große n entscheidet das am schnellsten wachsende Glied. Den Faktor davor lässt man weg: O(${TERM[right]}).`, `For large n the fastest-growing term decides. The factor in front of it is dropped: O(${TERM[right]}).`),
  };
};
/** 8: Schranke eines Programms. */
const kindProgram: Maker = (rand, round) => {
  const id = (['nhalb', 'auswahl', 'paare', 'zwei', 'halb', 'formel'] as const)[round % 6]!;
  const p = PROGRAM[id];
  const wrong = (['eins', 'log', 'n', 'nlog', 'n2', '2n'] as const).filter((c) => c !== p.growth);
  return {
    question: txt('Wie wächst die Zahl der Schritte? Gezählt werden die markierten Zeilen.', 'How does the number of steps grow? The marked lines are counted.'),
    code: programCode(id, 8),
    mark: p.marks[0]!,
    ...choice([p.growth, ...shuffled(wrong, rand).slice(0, 3)].map(O), rand),
    solution: txt(`Die Zahl der Schritte ist ${p.formula}, also O(${TERM[p.growth]}).`, `The number of steps is ${p.formula}, so O(${TERM[p.growth]}).`),
  };
};
/** 10: Schnittpunkt k · n gegen n². */
const kindCross: Maker = (rand, round) => {
  const m = pick(rand, [1, 2, 4, 5]);
  const k = m * pick(rand, [12, 15, 20, 30, 40]) + (round % 2 ? m : 0);
  const at = k / m;
  const sq = m === 1 ? 'n²' : `${m} · n²`;
  return {
    question: txt(
      `Verfahren A braucht ${k} · n Schritte, Verfahren B braucht ${sq} Schritte. Bei welchem n > 0 sind beide gleich schnell?`,
      `Algorithm A needs ${k} · n steps, algorithm B needs ${sq} steps. For which n > 0 are both equally fast?`,
    ),
    answer: at,
    solution: txt(`${k} · n = ${sq} gilt für n = ${m === 1 ? '' : `${k} / ${m} = `}${at}. Darunter ist B schneller, darüber A.`, `${k} · n = ${sq} holds for n = ${m === 1 ? '' : `${k} / ${m} = `}${at}. Below that B is faster, above it A.`),
  };
};
/** 11: Kleinstes n₀ zu gegebenem C. */
const BOUND_TASKS: readonly { p: Poly; g: 'n' | 'n2'; k: number }[] = [
  { p: { a: 0, b: 3, c: 20 }, g: 'n', k: 5 },
  { p: { a: 1, b: 6, c: 0 }, g: 'n2', k: 2 },
  { p: { a: 0, b: 2, c: 24 }, g: 'n', k: 5 },
  { p: { a: 2, b: 9, c: 0 }, g: 'n2', k: 3 },
  { p: { a: 0, b: 4, c: 35 }, g: 'n', k: 9 },
];
const kindN0: Maker = (_rand, round) => {
  const { p, g, k } = BOUND_TASKS[round % BOUND_TASKS.length]!;
  const n0 = smallestN0(p, g, k)!;
  const lead = g === 'n2' ? p.a : p.b;
  const d = k - lead;
  const f = polyText(p);
  const t = `${k} · ${TERM[g]}`;
  const cut = g === 'n2' ? `${p.b} · n ≤ ${d === 1 ? '' : `${d} · `}n²` : `${p.c} ≤ ${d === 1 ? '' : `${d} · `}n`;
  return {
    question: txt(`Ab welchem kleinsten ganzen n₀ ≥ 1 gilt ${f} ≤ ${t} für alle n ≥ n₀?`, `From which smallest whole number n₀ ≥ 1 does ${f} ≤ ${t} hold for all n ≥ n₀?`),
    answer: n0,
    solution: txt(`Umgeformt: ${cut}. Das gilt ab n₀ = ${n0}.`, `Rearranged: ${cut}. This holds from n₀ = ${n0} on.`),
  };
};
/** 12: Schnellerer Rechner bei 2ⁿ oder n². */
const kindFaster: Maker = (rand, round) => {
  if (round % 2 === 0) {
    const e = pick(rand, [3, 4, 5, 6, 10]);
    const n = int(rand, 20, 40);
    return {
      question: txt(
        `Ein Rechner schafft in einer Stunde alle 2ⁿ Möglichkeiten bis n = ${n}. Der neue Rechner ist ${formatNumber(2 ** e, 'de')}-mal so schnell. Bis zu welchem n kommt er in einer Stunde?`,
        `A computer gets through all 2ⁿ possibilities up to n = ${n} in one hour. The new computer is ${formatNumber(2 ** e, 'en')} times as fast. Up to which n does it get in one hour?`,
      ),
      answer: n + e,
      solution: txt(`Jedes weitere n verdoppelt die Arbeit. ${2 ** e} = 2 hoch ${e}, also nur ${e} mehr: ${n + e}.`, `Every additional n doubles the work. ${2 ** e} = 2 to the power of ${e}, so only ${e} more: ${n + e}.`),
    };
  }
  const k = pick(rand, [4, 9, 16, 25, 100]);
  const n = int(rand, 2, 9) * 100;
  return {
    question: txt(
      `Ein Verfahren mit n² Schritten schafft in einer Sekunde n = ${n}. Der neue Rechner ist ${k}-mal so schnell. Welches n schafft er in einer Sekunde?`,
      `An algorithm with n² steps manages n = ${n} in one second. The new computer is ${k} times as fast. Which n does it manage in one second?`,
    ),
    answer: n * Math.sqrt(k),
    solution: txt(
      `${k}-mal so viele Schritte reichen für ein √${k} = ${Math.sqrt(k)}-mal so großes n: ${num(n * Math.sqrt(k)).de}.`,
      `${k} times as many steps are enough for an n that is √${k} = ${Math.sqrt(k)} times as large: ${num(n * Math.sqrt(k)).en}.`,
    ),
  };
};

const MAKERS: readonly Maker[] = [kindCount, kindDouble, kindFastest, factTask(WORDS), kindScale, kindCase, kindOrder, kindProgram, factTask(DEEP), kindCross, kindN0, kindFaster];

export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const draft = MAKERS[kind - 1]!(seededRandom(n * 7919 + 61), round);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', code: null, mark: 0, options: null, ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, raw: string): Verdict {
  // Tausenderpunkte und Leerzeichen sind erlaubt: „1 200“, „1.200“
  const s = raw
    .trim()
    .replace(/[\s\u202f\u00a0]/g, '')
    .replace(/^(\d{1,3})((?:[.,]\d{3})+)$/, (_m, a: string, b: string) => a + b.replace(/[.,]/g, ''));
  if (!/^\d+$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) return x < 1 || x > task.options.length ? 'invalid' : x - 1 === task.answer ? 'ok' : 'wrong';
  return x === task.answer ? 'ok' : 'wrong';
}
