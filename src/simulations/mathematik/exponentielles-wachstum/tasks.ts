/**
 * Aufgaben der Ansicht „Üben“ in den Stufen 1 (Grundlagen) und 2 (erweitert),
 * je sieben Arten. Aufgabennummer und Art hängen fest zusammen; jede Lösung
 * wird aus denselben Werten berechnet, die in der Aufgabe stehen. Die frühere
 * Reihe (Stufe 0: Wert, Prozent, Zeit) bleibt in `growthTask`.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { characteristicTime, exponential, fromTwoPoints, growthFactor, growthTask, parseNumber, solveTarget, totalChange, type SequenceKind } from './model';
import { SITUATIONS, type PictureId } from './situations';

export interface Txt {
  de: string;
  en: string;
}

export type TaskType =
  | 'factor'
  | 'percent'
  | 'value'
  | 'kind'
  | 'chain'
  | 'halving'
  | 'graph'
  | 'start'
  | 'logtime'
  | 'target'
  | 'points'
  | 'error'
  | 'rate'
  | 'period';

export const BASIC_TYPES: readonly TaskType[] = ['factor', 'percent', 'value', 'kind', 'chain', 'halving', 'graph'];
export const ADVANCED_TYPES: readonly TaskType[] = ['start', 'logtime', 'target', 'points', 'error', 'rate', 'period'];

export interface GraphSpec {
  /** Kurven f(t) = a · bᵗ oder a + m·t, nacheinander A, B, C. */
  curves: { a: number; b?: number; m?: number }[];
  span: number;
}

export interface Task {
  type: TaskType;
  level: 1 | 2;
  question: Txt;
  /** Sollwert; bei Auswahlaufgaben die Nummer ab 1. */
  answer: number;
  tolerance: number;
  unit: Txt;
  options?: Txt[];
  solution: Txt[];
  hint: Txt;
  graph?: GraphSpec;
  table?: { x: Txt; y: Txt; values: readonly number[] };
  /** Bild zur Situation */
  picture?: PictureId;
  /** Skizze „vorher → nachher“ aus den Angaben der Aufgabe; „?“ steht für das Gesuchte. */
  sketch?: { from: Txt; to: Txt; over: Txt; dir: 1 | 0 | -1 };
}

const T = (de: string, en: string): Txt => ({ de, en });
const n2 = (x: number, d = 2): Txt => ({ de: formatNumber(x, 'de', { decimals: d }), en: formatNumber(x, 'en', { decimals: d }) });
const signedPct = (p: number, d = 2): Txt => ({
  de: `${formatNumber(p, 'de', { decimals: d, signed: true })} %`,
  en: `${formatNumber(p, 'en', { decimals: d, signed: true })} %`,
});

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;

function choices(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: T('', '') };
}

const Q = T('?', '?');
const HUNDRED = T('100 %', '100 %');
const dirOf = (p: number): 1 | -1 => (p > 0 ? 1 : -1);

type Built = Omit<Task, 'type' | 'level'>;
type Builder = (r: Rnd) => Built;

const PERCENTS = [3, 5, 8, 12, 15, 20, 25, 40, -4, -8, -10, -15, -20, -30] as const;

const builders: Record<TaskType, Builder> = {
  factor: (r) => {
    const p = pick(r, [...PERCENTS, 100, -50, 2.5, -0.5]);
    const b = growthFactor(p);
    const [p1, b1] = [n2(Math.abs(p)), n2(b, 4)];
    return {
      question: p > 0
        ? T(`Ein Bestand wächst jedes Jahr um ${p1.de} %. Mit welchem Faktor b wird er jedes Jahr multipliziert?`, `A quantity grows by ${p1.en} % every year. By which factor b is it multiplied each year?`)
        : T(`Ein Bestand nimmt jedes Jahr um ${p1.de} % ab. Mit welchem Faktor b wird er jedes Jahr multipliziert?`, `A quantity decreases by ${p1.en} % every year. By which factor b is it multiplied each year?`),
      answer: b,
      tolerance: 0.0005,
      unit: T('', ''),
      solution: [
        p > 0 ? T(`b = 1 + ${p1.de}/100`, `b = 1 + ${p1.en}/100`) : T(`b = 1 − ${p1.de}/100`, `b = 1 − ${p1.en}/100`),
        T(`b = ${b1.de}`, `b = ${b1.en}`),
      ],
      sketch: { from: HUNDRED, to: Q, over: signedPct(p), dir: dirOf(p) },
      hint: T('Es bleiben 100 % plus bzw. minus die Änderung.', 'What remains is 100 % plus or minus the change.'),
    };
  },
  percent: (r) => {
    const b = pick(r, [1.05, 0.92, 1.25, 0.7, 2, 0.5, 1.004, 1.5, 0.99, 3, 1.18, 0.8]);
    const p = Math.round((b - 1) * 1000) / 10;
    const bt = n2(b, 4);
    return {
      question: T(`Der Wachstumsfaktor ist b = ${bt.de}. Um wie viel Prozent ändert sich der Bestand pro Schritt? (Abnahme mit Minus)`, `The growth factor is b = ${bt.en}. By what percentage does the quantity change per step? (decrease with a minus sign)`),
      answer: p,
      tolerance: 0.05,
      unit: T('%', '%'),
      solution: [T(`p = (b − 1) · 100 %`, `p = (b − 1) × 100 %`), T(`p = (${bt.de} − 1) · 100 % = ${signedPct(p, 1).de}`, `p = (${bt.en} − 1) × 100 % = ${signedPct(p, 1).en}`)],
      sketch: { from: HUNDRED, to: Q, over: T(`· ${bt.de}`, `× ${bt.en}`), dir: dirOf(p) },
      hint: T('Zieh von b die 1 ab und rechne in Prozent um.', 'Subtract 1 from b and convert to percent.'),
    };
  },
  value: (r) => {
    const a = pick(r, [50, 200, 500, 800, 2000, 5000]);
    const p = pick(r, PERCENTS);
    const t = 2 + Math.floor(r() * 5);
    const v = exponential(a, p, t);
    const b = n2(growthFactor(p), 4);
    return {
      question: T(`Anfangswert ${n2(a).de}, Änderung ${signedPct(p).de} pro Jahr. Wie groß ist der Bestand nach ${t} Jahren? (auf zwei Stellen)`, `Initial value ${n2(a).en}, change ${signedPct(p).en} per year. How large is the quantity after ${t} years? (two decimals)`),
      answer: v,
      tolerance: Math.max(0.011, 0.0005 * v),
      unit: T('', ''),
      solution: [T(`b = ${b.de}`, `b = ${b.en}`), T(`f(${t}) = ${n2(a).de} · ${b.de}^${t}`, `f(${t}) = ${n2(a).en} × ${b.en}^${t}`), T(`f(${t}) ≈ ${n2(v).de}`, `f(${t}) ≈ ${n2(v).en}`)],
      sketch: { from: n2(a), to: Q, over: T(`${t} Jahre, je ${signedPct(p).de}`, `${t} years, ${signedPct(p).en} each`), dir: dirOf(p) },
      hint: T('f(t) = a · bᵗ: erst b bestimmen, dann t-mal multiplizieren.', 'f(t) = a × bᵗ: find b first, then multiply t times.'),
    };
  },
  kind: (r) => {
    const s = pick(r, SITUATIONS);
    const order: SequenceKind[] = ['linear', 'exp', 'neither'];
    const options = [T('linear', 'linear'), T('exponentiell', 'exponential'), T('weder noch', 'neither')];
    const why =
      s.kind === 'linear'
        ? T('Die Differenzen aufeinanderfolgender Werte sind gleich.', 'The differences of successive values are equal.')
        : s.kind === 'exp'
          ? T('Die Quotienten aufeinanderfolgender Werte sind gleich.', 'The quotients of successive values are equal.')
          : T('Weder die Differenzen noch die Quotienten sind gleich.', 'Neither the differences nor the quotients are equal.');
    return {
      question: T(`${s.text.de} Ist der Zusammenhang linear, exponentiell oder keines von beidem?`, `${s.text.en} Is the relationship linear, exponential or neither?`),
      options,
      answer: order.indexOf(s.kind) + 1,
      tolerance: 0,
      unit: T('', ''),
      solution: [why, T(`Also: ${options[order.indexOf(s.kind)]!.de}.`, `So: ${options[order.indexOf(s.kind)]!.en}.`)],
      hint: T('Vergleiche Differenzen und Quotienten benachbarter Werte.', 'Compare differences and quotients of neighbouring values.'),
      table: { x: s.x, y: s.y, values: s.values },
      picture: s.picture,
    };
  },
  chain: (r) => {
    const a = pick(r, [10, 20, 25, 30, 50]);
    const p1 = pick(r, [a, a, 20, 40]);
    const p2 = pick(r, [-p1, -p1, -10, 30]);
    const total = totalChange([p1, p2]);
    const f1 = n2(growthFactor(p1), 4);
    const f2 = n2(growthFactor(p2), 4);
    return {
      question: T(`Ein Preis ändert sich erst um ${signedPct(p1).de} und danach um ${signedPct(p2).de}. Um wie viel Prozent hat er sich insgesamt geändert? (Abnahme mit Minus)`, `A price first changes by ${signedPct(p1).en} and then by ${signedPct(p2).en}. By what percentage has it changed altogether? (decrease with a minus sign)`),
      answer: Math.round(total * 100) / 100,
      tolerance: 0.011,
      unit: T('%', '%'),
      solution: [
        T(`Gesamtfaktor = ${f1.de} · ${f2.de}`, `overall factor = ${f1.en} × ${f2.en}`),
        T(`= ${n2(growthFactor(p1) * growthFactor(p2), 4).de}`, `= ${n2(growthFactor(p1) * growthFactor(p2), 4).en}`),
        T(`Änderung: ${signedPct(total).de}`, `change: ${signedPct(total).en}`),
      ],
      sketch: { from: HUNDRED, to: Q, over: T(`erst ${signedPct(p1).de}, dann ${signedPct(p2).de}`, `first ${signedPct(p1).en}, then ${signedPct(p2).en}`), dir: 0 },
      hint: T('Multipliziere die beiden Faktoren. Prozentsätze darf man nicht addieren.', 'Multiply the two factors. You must not add the percentages.'),
    };
  },
  halving: (r) => {
    const a = pick(r, [400, 800, 1200, 1600, 3200]);
    const half = pick(r, [2, 3, 4, 8]);
    const k = 2 + Math.floor(r() * 3);
    const v = a / 2 ** k;
    return {
      question: T(`Von einem Stoff sind ${n2(a).de} mg da. Seine Halbwertszeit ist ${half} h. Wie viel ist nach ${k * half} h noch übrig?`, `There are ${n2(a).en} mg of a substance. Its half-life is ${half} h. How much is left after ${k * half} h?`),
      answer: v,
      tolerance: 0.011,
      unit: T('mg', 'mg'),
      solution: [
        T(`${k * half} h sind ${k} Halbwertszeiten.`, `${k * half} h are ${k} half-lives.`),
        T(`${n2(a).de} · (1/2)^${k} = ${n2(v).de} mg`, `${n2(a).en} × (1/2)^${k} = ${n2(v).en} mg`),
      ],
      sketch: { from: T(`${n2(a).de} mg`, `${n2(a).en} mg`), to: Q, over: T(`${k * half} h`, `${k * half} h`), dir: -1 },
      hint: T('Wie oft passt die Halbwertszeit in die Zeit? So oft wird halbiert.', 'How often does the half-life fit into the time? That is how often you halve.'),
    };
  },
  graph: (r) => {
    const a = pick(r, [2, 3, 4]);
    const span = 5;
    const right = pick(r, [1.5, 1.25, 0.6, 0.5]);
    const other = right > 1 ? (right === 1.5 ? 1.25 : 1.5) : right === 0.5 ? 0.6 : 0.5;
    const curves = [
      { a, b: right },
      { a, b: other },
      { a, m: right > 1 ? a * (right - 1) : -a / 6 },
    ];
    const order = [0, 1, 2];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    const bt = n2(right);
    const answer = order.indexOf(0) + 1;
    return {
      question: T(`Welcher Graph gehört zu f(t) = ${a} · ${bt.de}^t?`, `Which graph belongs to f(t) = ${a} × ${bt.en}^t?`),
      options: [T('Graph A', 'graph A'), T('Graph B', 'graph B'), T('Graph C', 'graph C')],
      answer,
      tolerance: 0,
      unit: T('', ''),
      solution: [
        T(`f(0) = ${a}, f(1) = ${n2(a * right).de}, f(2) = ${n2(a * right ** 2).de}`, `f(0) = ${a}, f(1) = ${n2(a * right).en}, f(2) = ${n2(a * right ** 2).en}`),
        T(`Das passt zu Graph ${'ABC'[answer - 1]}.`, `This fits graph ${'ABC'[answer - 1]}.`),
      ],
      hint: T('Lies f(0) und f(1) ab. Ist der Graph gekrümmt?', 'Read off f(0) and f(1). Is the graph curved?'),
      graph: { curves: order.map((i) => curves[i]!), span },
    };
  },
  start: (r) => {
    const p = pick(r, [5, 8, 10, 20, 25, -10, -20]);
    const t = 2 + Math.floor(r() * 3);
    const a = pick(r, [200, 500, 800, 1000, 1500]);
    const v = Math.round(exponential(a, p, t) * 100) / 100;
    const got = v / growthFactor(p) ** t;
    const b = n2(growthFactor(p), 4);
    return {
      question: T(`Nach ${t} Jahren mit ${signedPct(p).de} pro Jahr sind es ${n2(v).de}. Wie groß war der Anfangswert? (auf ganze Zahl)`, `After ${t} years at ${signedPct(p).en} per year the value is ${n2(v).en}. What was the initial value? (nearest whole number)`),
      answer: Math.round(got),
      tolerance: 0.6,
      unit: T('', ''),
      solution: [T(`a · ${b.de}^${t} = ${n2(v).de}`, `a × ${b.en}^${t} = ${n2(v).en}`), T(`a = ${n2(v).de} : ${b.de}^${t}`, `a = ${n2(v).en} : ${b.en}^${t}`), T(`a ≈ ${n2(got, 0).de}`, `a ≈ ${n2(got, 0).en}`)],
      sketch: { from: Q, to: n2(v), over: T(`${t} Jahre, je ${signedPct(p).de}`, `${t} years, ${signedPct(p).en} each`), dir: dirOf(p) },
      hint: T('Teile durch bᵗ. Die Prozente nicht wieder abziehen.', 'Divide by bᵗ. Do not just subtract the percentages again.'),
    };
  },
  logtime: (r) => {
    const p = pick(r, [3, 4, 6, 7, 12, 15, -5, -12, -25]);
    const t = characteristicTime(p);
    const b = n2(growthFactor(p), 4);
    const two = p > 0 ? '2' : '0,5';
    return {
      question: p > 0
        ? T(`Ein Bestand wächst um ${p} % pro Jahr. Berechne die Verdopplungszeit in Jahren (auf zwei Stellen).`, `A quantity grows by ${p} % a year. Calculate the doubling time in years (two decimals).`)
        : T(`Ein Bestand nimmt um ${-p} % pro Jahr ab. Berechne die Halbwertszeit in Jahren (auf zwei Stellen).`, `A quantity decreases by ${-p} % a year. Calculate the half-life in years (two decimals).`),
      answer: t,
      tolerance: 0.011,
      unit: T('Jahre', 'years'),
      solution: [
        T(`${b.de}^T = ${two}`, `${b.en}^T = ${two.replace(',', '.')}`),
        T(`T = lg ${two} : lg ${b.de}`, `T = lg ${two.replace(',', '.')} : lg ${b.en}`),
        T(`T ≈ ${n2(t).de} Jahre`, `T ≈ ${n2(t).en} years`),
      ],
      sketch: { from: HUNDRED, to: p > 0 ? T('200 %', '200 %') : T('50 %', '50 %'), over: T(`? Jahre, je ${signedPct(p).de}`, `? years, ${signedPct(p).en} each`), dir: dirOf(p) },
      hint: T('Löse bᵀ = 2 bzw. bᵀ = 0,5 mit dem Logarithmus.', 'Solve bᵀ = 2 or bᵀ = 0.5 with the logarithm.'),
    };
  },
  target: (r) => {
    const a = pick(r, [100, 200, 500, 1000]);
    const p = pick(r, [4, 6, 9, 14, -8, -15]);
    const factor = p > 0 ? pick(r, [1.5, 2.5, 3, 4]) : pick(r, [0.4, 0.3, 0.2]);
    const z = Math.round(a * factor);
    const s = solveTarget(a, p, z);
    const b = n2(growthFactor(p), 4);
    const q = n2(z / a, 4);
    return {
      question: T(`Ein Bestand beginnt bei ${n2(a).de} und ändert sich um ${signedPct(p).de} pro Jahr. Nach wie vielen Jahren erreicht er ${n2(z).de}? (auf zwei Stellen)`, `A quantity starts at ${n2(a).en} and changes by ${signedPct(p).en} a year. After how many years does it reach ${n2(z).en}? (two decimals)`),
      answer: s.t,
      tolerance: 0.011,
      unit: T('Jahre', 'years'),
      solution: [
        T(`${n2(a).de} · ${b.de}^t = ${n2(z).de}`, `${n2(a).en} × ${b.en}^t = ${n2(z).en}`),
        T(`${b.de}^t = ${q.de}`, `${b.en}^t = ${q.en}`),
        T(`t = lg ${q.de} : lg ${b.de} ≈ ${n2(s.t).de}`, `t = lg ${q.en} : lg ${b.en} ≈ ${n2(s.t).en}`),
      ],
      sketch: { from: n2(a), to: n2(z), over: T(`? Jahre, je ${signedPct(p).de}`, `? years, ${signedPct(p).en} each`), dir: dirOf(p) },
      hint: T('Erst durch a teilen, dann beide Seiten logarithmieren.', 'First divide by a, then take the logarithm of both sides.'),
    };
  },
  points: (r) => {
    const a = pick(r, [5, 20, 40, 100, 300]);
    const p = pick(r, [10, 20, 25, 50, -10, -20, -50]);
    const t1 = pick(r, [0, 1, 2]);
    const t2 = t1 + pick(r, [2, 3, 4]);
    const v1 = Math.round(exponential(a, p, t1) * 1000) / 1000;
    const v2 = Math.round(exponential(a, p, t2) * 1000) / 1000;
    const got = fromTwoPoints(t1, v1, t2, v2);
    const [x1, x2] = [n2(v1, 3), n2(v2, 3)];
    return {
      question: T(`Eine Exponentialfunktion geht durch (${t1} | ${x1.de}) und (${t2} | ${x2.de}). Um wie viel Prozent ändert sich der Wert pro Schritt? (Abnahme mit Minus)`, `An exponential function passes through (${t1} | ${x1.en}) and (${t2} | ${x2.en}). By what percentage does the value change per step? (decrease with a minus sign)`),
      answer: p,
      tolerance: 0.11,
      unit: T('%', '%'),
      solution: [
        T(`b = (${x2.de} : ${x1.de})^(1/${t2 - t1})`, `b = (${x2.en} : ${x1.en})^(1/${t2 - t1})`),
        T(`b ≈ ${n2(got.b, 3).de}, a = f(0) ≈ ${n2(got.a).de}`, `b ≈ ${n2(got.b, 3).en}, a = f(0) ≈ ${n2(got.a).en}`),
        T(`p = (b − 1) · 100 % ≈ ${signedPct(got.p, 1).de}`, `p = (b − 1) × 100 % ≈ ${signedPct(got.p, 1).en}`),
      ],
      sketch: { from: x1, to: x2, over: T(`${t2 - t1} Schritte, je ? %`, `${t2 - t1} steps, ? % each`), dir: dirOf(p) },
      hint: T('Quotient der Werte bilden und die Wurzel mit dem Zeitabstand ziehen.', 'Form the quotient of the values and take the root of the time difference.'),
    };
  },
  error: (r) => {
    const items = [
      {
        q: T('„10 % Zinsen im Jahr, also sind es nach 10 Jahren genau 100 % mehr.“ Was stimmt?', '“10 % interest a year, so after 10 years there is exactly 100 % more.” What is correct?'),
        right: T('Falsch: 1,1^10 ≈ 2,59, also etwa 159 % mehr', 'Wrong: 1.1^10 ≈ 2.59, so about 159 % more'),
        wrong: [T('Richtig, denn 10 · 10 % = 100 %', 'Right, because 10 × 10 % = 100 %'), T('Falsch: Es sind nur 90 % mehr', 'Wrong: it is only 90 % more')],
        hint: T('Jedes Jahr wird vom neuen Stand gerechnet.', 'Each year counts from the new amount.'),
      },
      {
        q: T('Ein Teich verdoppelt täglich die bedeckte Fläche und ist nach 20 Tagen voll. „Nach 10 Tagen ist er halb voll.“ Was stimmt?', 'A pond doubles its covered area daily and is full after 20 days. “After 10 days it is half full.” What is correct?'),
        right: T('Er ist erst nach 19 Tagen halb voll', 'It is half full only after 19 days'),
        wrong: [T('Das stimmt', 'That is right'), T('Er ist nach 15 Tagen halb voll', 'It is half full after 15 days')],
        hint: T('Was passiert am letzten Tag?', 'What happens on the last day?'),
      },
      {
        q: T('„Erst +10 %, dann −10 %, also ist alles wie vorher.“ Was stimmt?', '“First +10 %, then −10 %, so nothing has changed.” What is correct?'),
        right: T('Es sind 1 % weniger als am Anfang', 'It is 1 % less than at the start'),
        wrong: [T('Das stimmt', 'That is right'), T('Es sind 1 % mehr als am Anfang', 'It is 1 % more than at the start')],
        hint: T('Rechne 100 · 1,1 · 0,9.', 'Work out 100 × 1.1 × 0.9.'),
      },
      {
        q: T('„Exponentielles Wachstum ist immer sehr schnell.“ Was stimmt?', '“Exponential growth is always very fast.” What is correct?'),
        right: T('Falsch: Bei 0,1 % pro Jahr dauert das Verdoppeln rund 693 Jahre', 'Wrong: at 0.1 % a year doubling takes about 693 years'),
        wrong: [T('Richtig, es explodiert immer sofort', 'Right, it always explodes at once'), T('Falsch: Es wird mit der Zeit langsamer', 'Wrong: it slows down over time')],
        hint: T('Denk an einen sehr kleinen Prozentsatz.', 'Think of a very small percentage.'),
      },
      {
        q: T('„Nach zwei Halbwertszeiten ist nichts mehr vorhanden.“ Was stimmt?', '“After two half-lives nothing is left.” What is correct?'),
        right: T('Es ist noch ein Viertel vorhanden', 'A quarter is still there'),
        wrong: [T('Das stimmt, 50 % + 50 % = 100 %', 'That is right, 50 % + 50 % = 100 %'), T('Es ist noch die Hälfte vorhanden', 'Half is still there')],
        hint: T('Die zweite Halbwertszeit halbiert nur den Rest.', 'The second half-life halves only what is left.'),
      },
    ];
    const m = pick(r, items);
    return {
      question: m.q,
      ...choices(r, m.right, m.wrong),
      solution: [T(`Die passende Antwort ist: „${m.right.de}“`, `The right answer is: “${m.right.en}”`)],
      hint: m.hint,
    };
  },
  rate: (r) => {
    const p = pick(r, [4, 6, 8, 12, 15, -6, -10, -18]);
    const n = pick(r, [3, 4, 5, 6]);
    const a = pick(r, [200, 1000, 5000]);
    const v = Math.round(exponential(a, p, n));
    const got = ((v / a) ** (1 / n) - 1) * 100;
    return {
      question: T(`Ein Bestand ändert sich in ${n} Jahren exponentiell von ${n2(a).de} auf ${n2(v).de}. Wie viel Prozent sind das pro Jahr? (auf eine Stelle)`, `A quantity changes exponentially from ${n2(a).en} to ${n2(v).en} in ${n} years. What percentage is that per year? (one decimal)`),
      answer: Math.round(got * 10) / 10,
      tolerance: 0.11,
      unit: T('%', '%'),
      solution: [
        T(`b^${n} = ${n2(v).de} : ${n2(a).de}`, `b^${n} = ${n2(v).en} : ${n2(a).en}`),
        T(`b = (${n2(v / a, 4).de})^(1/${n}) ≈ ${n2(1 + got / 100, 4).de}`, `b = (${n2(v / a, 4).en})^(1/${n}) ≈ ${n2(1 + got / 100, 4).en}`),
        T(`p ≈ ${signedPct(got, 1).de}`, `p ≈ ${signedPct(got, 1).en}`),
      ],
      sketch: { from: n2(a), to: n2(v), over: T(`${n} Jahre, je ? %`, `${n} years, ? % each`), dir: dirOf(p) },
      hint: T('Nicht die Gesamtänderung durch die Jahre teilen: Zieh die n-te Wurzel.', 'Do not divide the total change by the years: take the n-th root.'),
    };
  },
  period: (r) => {
    const p = pick(r, [2, 3, 5, 10, -3, -5, -10]);
    const k = pick(r, [7, 12, 24]);
    const unit = k === 7 ? T('Tag', 'day') : k === 12 ? T('Monat', 'month') : T('Stunde', 'hour');
    const long = k === 7 ? T('Woche', 'week') : k === 12 ? T('Jahr', 'year') : T('Tag', 'day');
    const got = (growthFactor(p) ** k - 1) * 100;
    const b = n2(growthFactor(p), 4);
    return {
      question: T(`Pro ${unit.de} ändert sich ein Bestand um ${signedPct(p).de}. Wie viel Prozent sind es pro ${long.de} (${k}-mal)? (auf eine Stelle)`, `Per ${unit.en} a quantity changes by ${signedPct(p).en}. What percentage is it per ${long.en} (${k} times)? (one decimal)`),
      answer: Math.round(got * 10) / 10,
      tolerance: Math.max(0.11, Math.abs(got) * 0.001),
      unit: T('%', '%'),
      solution: [T(`Faktor pro ${long.de}: ${b.de}^${k}`, `factor per ${long.en}: ${b.en}^${k}`), T(`≈ ${n2(growthFactor(p) ** k, 4).de}`, `≈ ${n2(growthFactor(p) ** k, 4).en}`), T(`also ${signedPct(got, 1).de}`, `so ${signedPct(got, 1).en}`)],
      sketch: { from: HUNDRED, to: Q, over: T(`${k}-mal ${signedPct(p).de}`, `${k} times ${signedPct(p).en}`), dir: dirOf(p) },
      hint: T(`Potenziere den Faktor mit ${k}.`, `Raise the factor to the power of ${k}.`),
    };
  },
};

/** „b^10“, „b^t“ als echte Hochzahlen schreiben. */
const raise = (s: string): string => s.replace(/\^t/g, 'ᵗ').replace(/\^T/g, 'ᵀ').replace(/\^(\d+)/g, (_, d: string) => [...d].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join(''));
const pretty = (t: Txt): Txt => T(raise(t.de), raise(t.en));
function tidy<X extends Task>(task: X): X {
  return { ...task, question: pretty(task.question), solution: task.solution.map(pretty), hint: pretty(task.hint), options: task.options?.map(pretty) };
}

/** Aufgabe Nr. q der Stufe 1 oder 2. */
export function makeTask(q: number, level: 1 | 2): Task {
  const nr = Math.max(1, Math.min(999, Math.round(q) || 1));
  const list = level === 1 ? BASIC_TYPES : ADVANCED_TYPES;
  const type = list[(nr - 1) % list.length]!;
  const r = seededRandom(nr * 92821 + level * 17);
  r();
  return tidy({ type, level, ...builders[type](r) });
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

export function checkTask(task: Task, raw: string): Verdict {
  const got = parseNumber(joinThousands(raw, task.answer));
  if (got === null) return { ok: false, got: null };
  return { ok: Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}

/** Frühere Aufgabenreihe (Stufe 0): gleiche Nummer, gleiche Aufgabe wie bisher. */
export function classicTask(q: number): Task & { classic: ReturnType<typeof growthTask> } {
  return tidy(buildClassic(q));
}

function buildClassic(q: number): Task & { classic: ReturnType<typeof growthTask> } {
  const c = growthTask(q, seededRandom(q * 7919 + 41));
  const a = n2(c.a, 0);
  const p = signedPct(c.p, 0);
  const pAbs = n2(Math.abs(c.p), 0);
  const round = T('Runde auf zwei Nachkommastellen.', 'Round to two decimal places.');
  const base = { classic: c, level: 1 as const, answer: c.answer, tolerance: Math.max(0.011, 0.005 * Math.abs(c.answer)) };
  if (c.kind === 'value') {
    const b = n2(growthFactor(c.p), 4);
    return {
      ...base,
      type: 'value',
      unit: T('', ''),
      question: T(`Ein Bestand beträgt anfangs ${a.de} und ändert sich um ${p.de} pro Schritt. Wie groß ist er nach ${c.t} Schritten? ${round.de}`, `An amount starts at ${a.en} and changes by ${p.en} per step. How large is it after ${c.t} steps? ${round.en}`),
      hint: T('f(t) = a · bᵗ mit b = 1 + p/100.', 'f(t) = a · bᵗ with b = 1 + p/100.'),
      solution: [T(`b = ${b.de}`, `b = ${b.en}`), T(`f(${c.t}) = ${a.de} · ${b.de}^${c.t} ≈ ${n2(c.answer).de}`, `f(${c.t}) = ${a.en} × ${b.en}^${c.t} ≈ ${n2(c.answer).en}`)],
      graph: { curves: [{ a: c.a, b: growthFactor(c.p) }], span: Math.max(c.t + 2, 6) },
    };
  }
  if (c.kind === 'percent') {
    const v = n2(exponential(c.a, c.p, 1));
    return {
      ...base,
      type: 'percent',
      unit: T('%', '%'),
      question: T(`Ein Bestand ändert sich exponentiell in einem Schritt von ${a.de} auf ${v.de}. Um wie viel Prozent ändert er sich pro Schritt? (Abnahme mit Minus)`, `An amount changes exponentially from ${a.en} to ${v.en} in one step. By what percentage does it change per step? (decrease with a minus sign)`),
      hint: T('b = neuer Wert : alter Wert, dann p = (b − 1) · 100.', 'b = new value : old value, then p = (b − 1) · 100.'),
      solution: [T(`b = ${v.de} : ${a.de}`, `b = ${v.en} : ${a.en}`), T(`p = (b − 1) · 100 = ${p.de}`, `p = (b − 1) × 100 = ${p.en}`)],
      graph: { curves: [{ a: c.a, b: growthFactor(c.p) }], span: 4 },
    };
  }
  const two = c.p > 0 ? '2' : '0,5';
  const b = n2(growthFactor(c.p), 4);
  return {
    ...base,
    type: 'logtime',
    unit: T('Schritte', 'steps'),
    question:
      c.p > 0
        ? T(`Ein Bestand wächst um ${pAbs.de} % pro Schritt. Berechne die Verdopplungszeit. ${round.de}`, `An amount grows by ${pAbs.en} % per step. Calculate the doubling time. ${round.en}`)
        : T(`Ein Bestand nimmt um ${pAbs.de} % pro Schritt ab. Berechne die Halbwertszeit. ${round.de}`, `An amount decreases by ${pAbs.en} % per step. Calculate the half-life. ${round.en}`),
    hint: c.p > 0 ? T('Löse bᵀ = 2: T = log(2) : log(b).', 'Solve bᵀ = 2: T = log(2) : log(b).') : T('Löse bᵀ = 0,5: T = log(0,5) : log(b).', 'Solve bᵀ = 0.5: T = log(0.5) : log(b).'),
    solution: [T(`T = lg ${two} : lg ${b.de}`, `T = lg ${two.replace(',', '.')} : lg ${b.en}`), T(`T ≈ ${n2(c.answer).de} Schritte`, `T ≈ ${n2(c.answer).en} steps`)],
  };
}
