/**
 * „Üben“, Reihen 1 (Grundlagen) und 2 (erweitert). Die Reihe 0 bleibt unverändert
 * (`galtonTask` in model.ts). Jede Lösung wird aus denselben Werten berechnet,
 * die in der Aufgabe stehen; die Skizze zeigt genau diese Angaben.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { binomialCoefficient, binomialMean, binomialPmf, binomialSd, nthPath, pathProbability, pathText, rangeProbability, rights, sigmaBins } from './model';
import { sup } from './ui';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['pathbin', 'paths', 'missing', 'rowsum', 'pathprob', 'expect', 'symmetry', 'life', 'truefalse'] as const;
export const ADVANCED_TYPES = ['binprob', 'atmost', 'atleast', 'mu', 'sigma', 'estimate', 'mirror', 'between', 'lifeatleast', 'truefalse2'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

export type Figure =
  /** Brett mit Weg; die Spur erscheint erst nach der Lösung */
  | { kind: 'path'; path: number[] }
  /** Brett mit markiertem Fach (bzw. Fächern) */
  | { kind: 'board'; n: number; p: number; marked: number[]; balls?: number }
  /** Pascal-Dreieck; `hole` = gesuchte Zahl, sonst ganze Zeile markiert */
  | { kind: 'triangle'; row: number; hole: number | null }
  /** Säulen B(n; p) ohne Angabe von p */
  | { kind: 'hist'; n: number; p: number }
  | { kind: 'items'; sc: 'coin' | 'test' | 'throw'; n: number };

export interface Task {
  type: TaskType;
  level: 1 | 2;
  question: Txt;
  kind: 'prob' | 'num' | 'choice';
  /** Wert, Anteil 0–1 oder Nummer der richtigen Antwort ab 1 */
  answer: number;
  tolerance: number;
  options?: Txt[];
  solution: Txt;
  figure: Figure;
  /** nur „Stimmt das?“: ob die Aussage wahr ist */
  truth?: boolean;
}

const T = (de: string, en: string): Txt => ({ de, en });
const num = (x: number, d = 4): Txt => T(formatNumber(x, 'de', { decimals: d }), formatNumber(x, 'en', { decimals: d }));
/** „= 0,375“ oder „≈ 0,219“ */
const eq = (x: number, d = 4): Txt => {
  const rel = Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7 ? '=' : '≈';
  return T(`${rel} ${num(x, d).de}`, `${rel} ${num(x, d).en}`);
};
const pc = (x: number): Txt => {
  const e = eq(x * 100, 1);
  return T(`${e.de} %`, `${e.en} %`);
};
const P_TEXT = (p: number) => num(p, 2);

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
type Built = Omit<Task, 'type' | 'level'>;

const value = (answer: number, tolerance = 0.005) => ({ kind: 'num' as const, answer, tolerance });
const prob = (answer: number) => ({ kind: 'prob' as const, answer, tolerance: Math.max(0.0006, 0.01 * answer) });
const HOW = T('(Prozent, Bruch oder Dezimalzahl)', '(percent, fraction or decimal)');

/** Ein Fach, dessen Wahrscheinlichkeit nicht winzig ist (mindestens 3 %). */
function likelyBin(r: Rnd, n: number, p: number): number {
  const good = Array.from({ length: n + 1 }, (_, k) => k).filter((k) => binomialPmf(n, k, p) >= 0.03);
  return pick(r, good);
}

interface Claim {
  text: Txt;
  truth: boolean;
  why: Txt;
  figure: Figure;
}

const board = (n: number, p: number, marked: number[] = [], balls?: number): Figure => ({ kind: 'board', n, p, marked, ...(balls === undefined ? {} : { balls }) });

export const CLAIMS: Record<'truefalse' | 'truefalse2', Claim[]> = {
  truefalse: [
    { text: T('Die Kugel wird an den Nägeln zur Mitte gelenkt.', 'The pegs steer the ball towards the middle.'), truth: false, why: T('An jedem Nagel entscheidet allein der Zufall. In die Mitte führen nur mehr Wege.', 'At every peg only chance decides. There are just more paths into the middle.'), figure: board(6, 0.5) },
    { text: T('Nach dreimal links muss die Kugel jetzt nach rechts springen.', 'After bouncing left three times the ball now has to go right.'), truth: false, why: T('Die Nägel haben kein Gedächtnis: Bei p = 0,5 sind links und rechts wieder gleich wahrscheinlich.', 'The pegs have no memory: with p = 0.5 left and right are equally likely again.'), figure: { kind: 'path', path: [0, 0, 0] } },
    { text: T('Bei p = 0,5 ist jeder einzelne Weg gleich wahrscheinlich.', 'With p = 0.5 every single path is equally likely.'), truth: true, why: T('Jeder Weg hat n Schritte mit je 0,5, also die Wahrscheinlichkeit 0,5 hoch n.', 'Every path has n steps with 0.5 each, so its probability is 0.5 to the power of n.'), figure: board(5, 0.5) },
    { text: T('Bei p = 0,5 landet eine Kugel in jedem Fach gleich wahrscheinlich.', 'With p = 0.5 a ball is equally likely to land in every bin.'), truth: false, why: T('Die Wege sind gleich wahrscheinlich, aber in die mittleren Fächer führen mehr Wege.', 'The paths are equally likely, but more paths lead into the middle bins.'), figure: board(6, 0.5) },
    { text: T('Bei 6 Reihen führt in Fach 0 genau ein Weg.', 'With 6 rows exactly one path leads into bin 0.'), truth: true, why: T('Nur der Weg LLLLLL.', 'Only the path LLLLLL.'), figure: board(6, 0.5, [0]) },
    { text: T('Das Fach gibt an, wie oft die Kugel nach rechts gesprungen ist.', 'The bin number tells how often the ball bounced to the right.'), truth: true, why: T('Fach k bedeutet k-mal rechts und n − k-mal links.', 'Bin k means k times right and n − k times left.'), figure: { kind: 'path', path: [1, 0, 1, 1] } },
  ],
  truefalse2: [
    { text: T('Mit 100 Kugeln landen in jedem Fach genau so viele, wie die Rechnung erwartet.', 'With 100 balls every bin gets exactly the number the calculation expects.'), truth: false, why: T('Erwartete Anzahlen sind Mittelwerte. Jeder Versuch schwankt darum.', 'Expected counts are averages. Every experiment varies around them.'), figure: board(6, 0.5, [], 100) },
    { text: T('Die Verteilungen für p = 0,3 und p = 0,7 sind Spiegelbilder.', 'The distributions for p = 0.3 and p = 0.7 are mirror images.'), truth: true, why: T('Vertauscht man links und rechts, wird aus Fach k das Fach n − k.', 'Swapping left and right turns bin k into bin n − k.'), figure: { kind: 'hist', n: 8, p: 0.3 } },
    { text: T('Bei doppelt so vielen Reihen ist auch σ doppelt so groß.', 'With twice as many rows σ is twice as large.'), truth: false, why: T('σ = √(n · p · (1 − p)) wächst nur mit √n, also um den Faktor √2.', 'σ = √(n × p × (1 − p)) grows only with √n, by a factor of √2.'), figure: board(8, 0.5) },
    { text: T('Für p = 0,5 gilt: P(X = k) = P(X = n − k).', 'For p = 0.5: P(X = k) = P(X = n − k).'), truth: true, why: T('„n über k“ und „n über n − k“ sind gleich, und p = 1 − p.', '“n choose k” equals “n choose n − k”, and p = 1 − p.'), figure: { kind: 'hist', n: 7, p: 0.5 } },
    { text: T('Zwischen μ − σ und μ + σ landen immer genau 68 % der Kugeln.', 'Exactly 68 % of the balls always land between μ − σ and μ + σ.'), truth: false, why: T('68 % ist nur eine Faustregel für die Glockenkurve. Beim Brett zählen ganze Fächer, und der Zufall schwankt.', '68 % is only a rule of thumb for the bell curve. On the board whole bins count, and chance varies.'), figure: board(8, 0.5, [3, 4, 5]) },
    { text: T('Bei p = 0,7 liegt der Erwartungswert näher am rechten Rand als am linken.', 'With p = 0.7 the expected value is closer to the right edge than to the left.'), truth: true, why: T('μ = 0,7 · n ist größer als n : 2.', 'μ = 0.7 × n is larger than n ÷ 2.'), figure: { kind: 'hist', n: 10, p: 0.7 } },
  ],
};

const trueFalse = (r: Rnd, nr: number, list: Claim[]): Built => {
  const claim = list[nr % list.length]!;
  r();
  return {
    question: T(`Stimmt das? „${claim.text.de}“`, `Is this true? “${claim.text.en}”`),
    kind: 'choice',
    options: [T('Stimmt', 'True'), T('Stimmt nicht', 'False')],
    answer: claim.truth ? 1 : 2,
    tolerance: 0,
    solution: T(`${claim.truth ? 'Stimmt.' : 'Stimmt nicht.'} ${claim.why.de}`, `${claim.truth ? 'True.' : 'False.'} ${claim.why.en}`),
    figure: claim.figure,
    truth: claim.truth,
  };
};

const builders: Record<TaskType, (r: Rnd, nr: number) => Built> = {
  pathbin: (r) => {
    const n = int(r, 4, 8);
    const k = int(r, 1, n - 1);
    const path = nthPath(n, k, int(r, 0, binomialCoefficient(n, k) - 1));
    const seq = pathText(path, 'R', 'L').split('').join('\u00a0');
    return {
      question: T(`Eine Kugel springt nacheinander: ${seq}. In welchem Fach landet sie?`, `A ball bounces like this: ${seq}. Which bin does it land in?`),
      ...value(rights(path)),
      solution: T(`Die Fachnummer zählt die R: ${k}-mal R, also Fach ${k}.`, `The bin number counts the R: R appears ${k} times, so bin ${k}.`),
      figure: { kind: 'path', path },
    };
  },
  paths: (r) => {
    const n = int(r, 4, 9);
    const k = int(r, 1, n - 1);
    const c = binomialCoefficient(n, k);
    return {
      question: T(`Das Brett hat ${n} Nagelreihen. Wie viele Wege führen in Fach ${k}?`, `The board has ${n} rows. How many paths lead into bin ${k}?`),
      ...value(c),
      solution: T(`„${n} über ${k}“ = ${c}. So viele Folgen aus ${k}-mal R und ${n - k}-mal L gibt es.`, `“${n} choose ${k}” = ${c}. That many sequences have ${k} times R and ${n - k} times L.`),
      figure: board(n, 0.5, [k]),
    };
  },
  missing: (r) => {
    const row = int(r, 3, 7);
    const k = int(r, 1, row - 1);
    const a = binomialCoefficient(row - 1, k - 1);
    const b = binomialCoefficient(row - 1, k);
    return {
      question: T('Welche Zahl fehlt im Pascal’schen Dreieck?', 'Which number is missing in Pascal’s triangle?'),
      ...value(a + b),
      solution: T(`Jede Zahl ist die Summe der beiden darüber: ${a} + ${b} = ${a + b}.`, `Each number is the sum of the two above: ${a} + ${b} = ${a + b}.`),
      figure: { kind: 'triangle', row, hole: k },
    };
  },
  rowsum: (r) => {
    // höchstens 7: so zeigt die Skizze genau die gefragte Zeile
    const n = int(r, 3, 7);
    return {
      question: T(`Wie viele verschiedene Wege gibt es insgesamt durch ${n} Nagelreihen?`, `How many different paths are there through ${n} rows of pegs?`),
      ...value(2 ** n),
      solution: T(`An jedem Nagel 2 Möglichkeiten: 2${sup(n)} = ${2 ** n}. Das ist auch die Summe der Zeile ${n} im Pascal’schen Dreieck.`, `2 choices at every peg: 2${sup(n)} = ${2 ** n}. It is also the sum of row ${n} in Pascal’s triangle.`),
      figure: { kind: 'triangle', row: n, hole: null },
    };
  },
  pathprob: (r) => {
    const n = int(r, 3, 4);
    const p = pick(r, [0.5, 0.6, 0.7]);
    const k = int(r, 1, n - 1);
    const path = nthPath(n, k, int(r, 0, binomialCoefficient(n, k) - 1));
    const answer = pathProbability(path, p);
    const factors = path.map((v) => (v ? p : 1 - p));
    return {
      question: T(`p = ${P_TEXT(p).de} für „rechts“. Wie wahrscheinlich ist genau der Weg ${pathText(path)}? ${HOW.de}`, `p = ${P_TEXT(p).en} for “right”. How likely is exactly the path ${pathText(path)}? ${HOW.en}`),
      ...prob(answer),
      solution: T(`Entlang des Weges multiplizieren: ${factors.map((f) => num(f, 2).de).join(' · ')} ${eq(answer).de} (${pc(answer).de.slice(2)})`, `Multiply along the path: ${factors.map((f) => num(f, 2).en).join(' × ')} ${eq(answer).en} (${pc(answer).en.slice(2)})`),
      figure: { kind: 'path', path },
    };
  },
  expect: (r) => {
    const n = pick(r, [4, 6]);
    const k = int(r, 1, n - 1);
    const balls = 2 ** n * pick(r, [5, 10, 20]);
    const c = binomialCoefficient(n, k);
    const answer = (balls * c) / 2 ** n;
    return {
      question: T(`${balls} Kugeln fallen durch ${n} Reihen (p = 0,5). Wie viele erwartest du in Fach ${k}?`, `${balls} balls fall through ${n} rows (p = 0.5). How many do you expect in bin ${k}?`),
      ...value(answer, 0.5),
      solution: T(`P(X = ${k}) = ${c} : ${2 ** n}. Erwartet: ${balls} · ${c} : ${2 ** n} = ${answer}.`, `P(X = ${k}) = ${c} ÷ ${2 ** n}. Expected: ${balls} × ${c} ÷ ${2 ** n} = ${answer}.`),
      figure: board(n, 0.5, [k], balls),
    };
  },
  symmetry: (r) => {
    const n = int(r, 6, 10);
    const k = int(r, 1, Math.floor((n - 1) / 2));
    return {
      question: T(`Bei ${n} Reihen und p = 0,5: Welches andere Fach ist genauso wahrscheinlich wie Fach ${k}?`, `With ${n} rows and p = 0.5: which other bin is just as likely as bin ${k}?`),
      ...value(n - k),
      solution: T(`Spiegeln: Fach ${k} und Fach ${n} − ${k} = ${n - k} haben gleich viele Wege.`, `Mirroring: bin ${k} and bin ${n} − ${k} = ${n - k} have the same number of paths.`),
      figure: board(n, 0.5, [k]),
    };
  },
  life: (r) => {
    const n = int(r, 3, 6);
    const k = int(r, 1, n - 1);
    const c = binomialCoefficient(n, k);
    const answer = c / 2 ** n;
    return {
      question: T(`Eine faire Münze wird ${n}-mal geworfen. Wie wahrscheinlich ist genau ${k}-mal Kopf? ${HOW.de}`, `A fair coin is tossed ${n} times. How likely are exactly ${k} heads? ${HOW.en}`),
      ...prob(answer),
      solution: T(`„${n} über ${k}“ = ${c} Folgen von insgesamt 2${sup(n)} = ${2 ** n}: ${c}/${2 ** n} ${eq(answer).de}`, `“${n} choose ${k}” = ${c} sequences out of 2${sup(n)} = ${2 ** n}: ${c}/${2 ** n} ${eq(answer).en}`),
      figure: { kind: 'items', sc: 'coin', n },
    };
  },
  truefalse: (r, nr) => trueFalse(r, nr, CLAIMS.truefalse),

  binprob: (r) => {
    const n = int(r, 4, 9);
    const p = pick(r, [0.3, 0.4, 0.6, 0.7]);
    const k = likelyBin(r, n, p);
    const answer = binomialPmf(n, k, p);
    return {
      question: T(`n = ${n}, p = ${P_TEXT(p).de}. Mit welcher Wahrscheinlichkeit landet eine Kugel in Fach ${k}? ${HOW.de}`, `n = ${n}, p = ${P_TEXT(p).en}. What is the probability that a ball lands in bin ${k}? ${HOW.en}`),
      ...prob(answer),
      solution: T(`P(X = ${k}) = ${binomialCoefficient(n, k)} · ${P_TEXT(p).de}${sup(k)} · ${P_TEXT(1 - p).de}${sup(n - k)} ${eq(answer).de} (${pc(answer).de.slice(2)})`, `P(X = ${k}) = ${binomialCoefficient(n, k)} × ${P_TEXT(p).en}${sup(k)} × ${P_TEXT(1 - p).en}${sup(n - k)} ${eq(answer).en} (${pc(answer).en.slice(2)})`),
      figure: board(n, p, [k]),
    };
  },
  atmost: (r) => {
    const n = int(r, 4, 7);
    const k = int(r, 1, 2);
    const answer = rangeProbability(n, 0.5, 0, k);
    const list = Array.from({ length: k + 1 }, (_, i) => binomialCoefficient(n, i));
    const s = list.reduce((a, b) => a + b, 0);
    return {
      question: T(`${n} Reihen, p = 0,5. Wie wahrscheinlich landet eine Kugel höchstens in Fach ${k} (also in Fach 0 bis ${k})? ${HOW.de}`, `${n} rows, p = 0.5. How likely does a ball land in bin ${k} at most (bin 0 to ${k})? ${HOW.en}`),
      ...prob(answer),
      solution: T(`Fächer addieren: (${list.join(' + ')}) : ${2 ** n} = ${s} : ${2 ** n} ${eq(answer).de}`, `Add the bins: (${list.join(' + ')}) ÷ ${2 ** n} = ${s} ÷ ${2 ** n} ${eq(answer).en}`),
      figure: board(n, 0.5, Array.from({ length: k + 1 }, (_, i) => i)),
    };
  },
  atleast: (r) => {
    const n = int(r, 3, 7);
    const p = pick(r, [0.2, 0.3, 0.4, 0.5]);
    const answer = 1 - (1 - p) ** n;
    return {
      question: T(`n = ${n}, p = ${P_TEXT(p).de}. Wie wahrscheinlich springt eine Kugel mindestens einmal nach rechts? ${HOW.de}`, `n = ${n}, p = ${P_TEXT(p).en}. How likely does a ball bounce right at least once? ${HOW.en}`),
      ...prob(answer),
      solution: T(`Gegenereignis: immer links. 1 − ${P_TEXT(1 - p).de}${sup(n)} ${eq(answer).de} (${pc(answer).de.slice(2)})`, `Complement: always left. 1 − ${P_TEXT(1 - p).en}${sup(n)} ${eq(answer).en} (${pc(answer).en.slice(2)})`),
      figure: board(n, p, Array.from({ length: n }, (_, i) => i + 1)),
    };
  },
  mu: (r) => {
    const n = int(r, 6, 16);
    const p = pick(r, [0.2, 0.3, 0.4, 0.6, 0.7, 0.8]);
    const mu = binomialMean(n, p);
    return {
      question: T(`Das Brett hat n = ${n} Reihen, p = ${P_TEXT(p).de}. Wie groß ist der Erwartungswert μ?`, `The board has n = ${n} rows, p = ${P_TEXT(p).en}. What is the expected value μ?`),
      ...value(mu, 0.005),
      solution: T(`μ = n · p = ${n} · ${P_TEXT(p).de} = ${num(mu, 2).de}`, `μ = n × p = ${n} × ${P_TEXT(p).en} = ${num(mu, 2).en}`),
      figure: board(n, p),
    };
  },
  sigma: (r) => {
    const n = pick(r, [8, 10, 12, 14, 16]);
    const p = pick(r, [0.2, 0.3, 0.5, 0.7]);
    const sd = binomialSd(n, p);
    return {
      question: T(`n = ${n}, p = ${P_TEXT(p).de}. Berechne die Standardabweichung σ (auf zwei Stellen).`, `n = ${n}, p = ${P_TEXT(p).en}. Calculate the standard deviation σ (two decimal places).`),
      ...value(sd, 0.011),
      solution: T(`σ = √(n · p · (1 − p)) = √(${n} · ${P_TEXT(p).de} · ${P_TEXT(1 - p).de}) ${eq(sd, 2).de}`, `σ = √(n × p × (1 − p)) = √(${n} × ${P_TEXT(p).en} × ${P_TEXT(1 - p).en}) ${eq(sd, 2).en}`),
      figure: board(n, p),
    };
  },
  estimate: (r) => {
    const n = pick(r, [10, 12]);
    const p = pick(r, [0.2, 0.3, 0.7, 0.8]);
    return {
      question: T(`Das Bild zeigt die Wahrscheinlichkeiten der Fächer 0 bis ${n}. Wie groß ist p ungefähr?`, `The picture shows the probabilities of bins 0 to ${n}. What is p, roughly?`),
      ...value(p, 0.051),
      solution: T(`Die höchste Säule liegt nahe μ = n · p. Hier ist μ = ${num(n * p, 1).de}, also p ≈ ${num(n * p, 1).de} : ${n} = ${num(p, 2).de}.`, `The tallest column is near μ = n × p. Here μ = ${num(n * p, 1).en}, so p ≈ ${num(n * p, 1).en} ÷ ${n} = ${num(p, 2).en}.`),
      figure: { kind: 'hist', n, p },
    };
  },
  mirror: (r) => {
    const n = int(r, 6, 10);
    const k = int(r, 1, 3);
    const p = pick(r, [0.2, 0.3, 0.4]);
    return {
      question: T(`${n} Reihen: Welches Fach ist bei p = ${P_TEXT(1 - p).de} genauso wahrscheinlich wie Fach ${k} bei p = ${P_TEXT(p).de}?`, `${n} rows: with p = ${P_TEXT(1 - p).en}, which bin is as likely as bin ${k} with p = ${P_TEXT(p).en}?`),
      ...value(n - k),
      solution: T(`Spiegelbild: aus k-mal rechts wird k-mal links, also Fach ${n} − ${k} = ${n - k}.`, `Mirror image: k times right becomes k times left, so bin ${n} − ${k} = ${n - k}.`),
      figure: board(n, p, [k]),
    };
  },
  between: (r) => {
    const n = pick(r, [6, 8, 10]);
    const [lo, hi] = sigmaBins(n, 0.5, 1);
    const answer = rangeProbability(n, 0.5, lo, hi);
    const list = Array.from({ length: hi - lo + 1 }, (_, i) => binomialCoefficient(n, lo + i));
    const s = list.reduce((a, b) => a + b, 0);
    return {
      question: T(`${n} Reihen, p = 0,5. Wie wahrscheinlich landet eine Kugel in den Fächern ${lo} bis ${hi}? ${HOW.de}`, `${n} rows, p = 0.5. How likely does a ball land in bins ${lo} to ${hi}? ${HOW.en}`),
      ...prob(answer),
      solution: T(`(${list.join(' + ')}) : ${2 ** n} = ${s} : ${2 ** n} ${eq(answer).de}. Das ist die σ-Umgebung von μ = ${n / 2}.`, `(${list.join(' + ')}) ÷ ${2 ** n} = ${s} ÷ ${2 ** n} ${eq(answer).en}. This is the σ-interval around μ = ${n / 2}.`),
      figure: board(n, 0.5, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)),
    };
  },
  lifeatleast: (r) => {
    const sc = pick(r, ['test', 'throw'] as const);
    const n = sc === 'test' ? int(r, 3, 4) : int(r, 2, 5);
    const p = sc === 'test' ? 0.25 : pick(r, [0.6, 0.7, 0.8]);
    const k = n - 1;
    const answer = rangeProbability(n, p, k, n);
    const calc = (l: 'de' | 'en') => `${n} ${l === 'de' ? '·' : '×'} ${num(p, 2)[l]}${sup(k)} ${l === 'de' ? '·' : '×'} ${num(1 - p, 2)[l]} + ${num(p, 2)[l]}${sup(n)} ${eq(answer)[l]} (${pc(answer)[l].slice(2)})`;
    return {
      question:
        sc === 'test'
          ? T(`Ein Test hat ${n} Fragen mit je 4 Antworten, eine ist richtig. Du rätst. Wie wahrscheinlich sind mindestens ${k} richtig? ${HOW.de}`, `A test has ${n} questions with 4 answers each, one is right. You guess. How likely are at least ${k} right? ${HOW.en}`)
          : T(`Jemand trifft beim Freiwurf mit p = ${P_TEXT(p).de}. Wie wahrscheinlich sind bei ${n} Würfen mindestens ${k} Treffer? ${HOW.de}`, `Someone hits a free throw with p = ${P_TEXT(p).en}. How likely are at least ${k} hits in ${n} shots? ${HOW.en}`),
      ...prob(answer),
      solution: T(`P(X ≥ ${k}) = P(X = ${k}) + P(X = ${n}) = ${calc('de')}`, `P(X ≥ ${k}) = P(X = ${k}) + P(X = ${n}) = ${calc('en')}`),
      figure: { kind: 'items', sc, n },
    };
  },
  truefalse2: (r, nr) => trueFalse(r, nr, CLAIMS.truefalse2),
};

export const typeOf = (nr: number, level: 1 | 2): TaskType => {
  const list = level === 1 ? BASIC_TYPES : ADVANCED_TYPES;
  return list[(nr - 1) % list.length]!;
};

export function makeTask(nr: number, level: 1 | 2): Task {
  const q = Math.max(1, Math.min(999, Math.round(nr) || 1));
  const type = typeOf(q, level);
  const r = seededRandom(q * 92821 + level * 31);
  r();
  const list = level === 1 ? BASIC_TYPES : ADVANCED_TYPES;
  // Bei „Stimmt das?“ läuft die Aussage mit jedem Durchgang weiter (wahr und falsch gemischt)
  return { type, level, ...builders[type](r, Math.floor((q - 1) / list.length)) };
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

const toNumber = (s: string): number | null => (/^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : null);

/** Bruch „3/8“, Dezimalzahl „0,375“ oder Prozent „37,5 %“. */
export function parseAnswer(raw: string, kind: Task['kind']): number | null {
  const s = raw.replace(/\s/g, '').replace(/,/g, '.').replace('−', '-');
  const percent = s.endsWith('%');
  const body = percent ? s.slice(0, -1) : s;
  const parts = body.split('/');
  if (parts.length === 2) {
    const a = toNumber(parts[0]!);
    const b = toNumber(parts[1]!);
    return a === null || b === null || b === 0 || percent ? null : a / b;
  }
  const v = parts.length === 1 ? toNumber(body) : null;
  if (v === null) return null;
  if (kind !== 'prob') return percent ? null : v;
  return percent || v > 1 ? v / 100 : v;
}

export function checkTask(task: Task, raw: string): Verdict {
  const got = parseAnswer(joinThousands(raw, task.answer), task.kind);
  if (got === null) return { ok: false, got: null };
  return { ok: Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}
