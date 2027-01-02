/**
 * Aufgaben der Ansicht „Üben: Aufgaben“: Grundniveau und erhöhtes Niveau. Nummer
 * und Art hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { clean } from './model';
import { num as n, type Lang } from '../../../sim-core/math';
import { lineText, pointText } from './views';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['value', 'slope', 'intercept', 'table', 'kind', 'percent', 'cost', 'point', 'truth'] as const;
export const ADVANCED_TYPES = ['twoPoints', 'findT', 'zero', 'inverse', 'cross', 'perp', 'chase', 'tariff', 'equation', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. */
export type Sketch =
  | {
      kind: 'graph';
      lines: readonly (readonly [number, number])[];
      points?: readonly (readonly [number, number, string])[];
      /** Gleich lange Einheiten im Ausschnitt −5…5 (Ableseaufgaben). */
      grid?: boolean;
      x?: readonly [number, number];
      y?: readonly [number, number];
      xName?: string;
      yName?: string;
      /** „?“ an dieser Stelle. */
      ask?: readonly [number, number, string];
      /** Gerade nur andeuten (gestrichelt), weil sie gesucht ist. */
      faint?: boolean;
    }
  | { kind: 'table'; x: readonly number[]; y: readonly (number | null)[] }
  | { kind: 'tables'; list: readonly { x: readonly number[]; y: readonly number[] }[] }
  | { kind: 'slope'; p: number; ask: boolean };

export interface Task {
  type: TaskType;
  level: 1 | 2;
  question: Txt;
  /** Sollwert; bei Auswahlaufgaben die Nummer ab 1. */
  answer: number;
  tolerance: number;
  unit: Txt;
  choices?: Txt[];
  solution: Txt;
  hint: Txt;
  sketch: Sketch;
}

const T = (de: string, en: string): Txt => ({ de, en });
const both = (f: (l: Lang) => string): Txt => ({ de: f('de'), en: f('en') });
const mul = (l: Lang) => (l === 'de' ? '·' : '×');
const div = (l: Lang) => (l === 'de' ? ':' : '÷');
const NONE = T('', '');
const par = (x: number, l: Lang) => (x < 0 ? `(${n(x, l)})` : n(x, l));
/** Geldbetrag: „3,50 €“, aber „4 €“; die Einheit bleibt an der Zahl. */
const eur = (x: number, l: Lang) => `${Number.isInteger(x) ? n(x, l) : formatNumber(x, l, { decimals: 2, fixed: true })}\u00a0€`;
const pm = (x: number, l: Lang) => `${x < 0 ? '−' : '+'} ${n(Math.abs(x), l)}`;
/** „y-Achsenabschnitt“ heißt deutsch t, englisch c. */
const tc = (l: Lang) => (l === 'de' ? 't' : 'c');

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
function shuffle<X>(r: Rnd, list: readonly X[]): X[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
type Built = Omit<Task, 'type' | 'level'>;
const rel = (x: number, l: Lang) => `${Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? '=' : '≈'} ${n(x, l, 2)}`;
const M = [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3] as const;
const INTERCEPTS = [-3, -2, -1, 1, 2, 3] as const;

const claims = (list: readonly [string, string, boolean, string, string][]) => list;
export const BASIC_CLAIMS = claims([
  ['Je größer die Steigung m, desto steiler steigt die Gerade.', 'The greater the slope m, the more steeply the line rises.', true, 'Für positive m geht es bei jedem Schritt nach rechts weiter nach oben.', 'For positive m each step to the right goes up further.'],
  ['Bei negativer Steigung fällt die Gerade.', 'With a negative slope the line goes down.', true, 'Ein Schritt nach rechts führt nach unten.', 'One step to the right leads down.'],
  ['Die Gerade zu f(x) = 3 ist senkrecht.', 'The line of f(x) = 3 is vertical.', false, 'Sie ist waagerecht: Jedes x hat den Wert 3.', 'It is horizontal: every x has the value 3.'],
  ['Der Graph von f(x) = 2x geht durch den Ursprung.', 'The graph of f(x) = 2x passes through the origin.', true, 'f(0) = 0.', 'f(0) = 0.'],
  ['Jede lineare Funktion ist proportional.', 'Every linear function is proportional.', false, 'Nur wenn sie durch den Ursprung geht.', 'Only if it passes through the origin.'],
  ['Eine Steigung von 100 % bedeutet eine senkrechte Wand.', 'A slope of 100% means a vertical wall.', false, '100 % sind 45°: 100 m weit und 100 m hoch.', '100% is 45°: 100 m along and 100 m up.'],
  ['Der y-Achsenabschnitt ist der Funktionswert bei x = 0.', 'The y-intercept is the function value at x = 0.', true, 'Dort schneidet die Gerade die y-Achse.', 'That is where the line crosses the y-axis.'],
  ['Zwei Geraden mit gleicher Steigung schneiden sich immer.', 'Two lines with the same slope always intersect.', false, 'Sie sind parallel oder identisch.', 'They are parallel or identical.'],
]);
export const ADVANCED_CLAIMS = claims([
  ['Sind zwei Geraden senkrecht zueinander, ist das Produkt ihrer Steigungen −1.', 'If two lines are perpendicular, the product of their slopes is −1.', true, 'Das gilt, wenn keine der Geraden parallel zur y-Achse ist.', 'This holds if neither line is parallel to the y-axis.'],
  ['Jede Gerade im Koordinatensystem gehört zu einer linearen Funktion.', 'Every line in the coordinate system belongs to a linear function.', false, 'Senkrechte Geraden nicht: Zu einem x gehören dort viele y.', 'Vertical lines do not: one x has many y there.'],
  ['Zwei verschiedene Punkte mit verschiedenen x-Werten legen genau eine lineare Funktion fest.', 'Two different points with different x-values determine exactly one linear function.', true, 'Aus ihnen folgen m und der y-Achsenabschnitt.', 'They give m and the y-intercept.'],
  ['Verdoppelt man x bei f(x) = 2x + 3, verdoppelt sich auch f(x).', 'If you double x in f(x) = 2x + 3, f(x) doubles as well.', false, 'Das gilt nur ohne den Summanden 3.', 'This is only true without the 3.'],
  ['Eine lineare Funktion mit m ≠ 0 hat genau eine Nullstelle.', 'A linear function with m ≠ 0 has exactly one zero.', true, 'Die Gerade schneidet die x-Achse genau einmal.', 'The line crosses the x-axis exactly once.'],
  ['Verschiebt man eine Gerade nach oben, ändert sich ihre Steigung.', 'Shifting a line upwards changes its slope.', false, 'Nur der y-Achsenabschnitt ändert sich.', 'Only the y-intercept changes.'],
  ['Bei einer linearen Funktion führen gleiche Schritte in x zu gleichen Schritten in y.', 'For a linear function, equal steps in x lead to equal steps in y.', true, 'Der Schritt in y ist m mal der Schritt in x.', 'The step in y is m times the step in x.'],
  ['Zwei Geraden können sich in genau zwei Punkten schneiden.', 'Two lines can intersect in exactly two points.', false, 'Mit zwei gemeinsamen Punkten sind sie identisch.', 'With two common points they are identical.'],
]);

function truthTask(r: Rnd, list: typeof BASIC_CLAIMS): Built {
  // erst wählen, ob wahr oder falsch: so kommen beide gleich oft vor
  const want = r() < 0.5;
  const c = pick(r, list.filter((x) => x[2] === want));
  return {
    question: T(`Stimmt das? ${c[0]}`, `True or false? ${c[1]}`),
    choices: [T('Stimmt', 'True'), T('Stimmt nicht', 'False')],
    answer: c[2] ? 1 : 2,
    tolerance: 0,
    unit: NONE,
    solution: T(`${c[2] ? 'Stimmt.' : 'Stimmt nicht.'} ${c[3]}`, `${c[2] ? 'True.' : 'False.'} ${c[4]}`),
    hint: T('Zeichne eine passende Gerade und prüfe die Aussage daran.', 'Draw a suitable line and test the statement with it.'),
    sketch: { kind: 'graph', lines: [[1, 1]], grid: true },
  };
}

const builders: Record<TaskType, (r: Rnd) => Built> = {
  value: (r) => {
    const m = pick(r, M);
    const t = pick(r, INTERCEPTS);
    const x = pick(r, [-4, -2, 2, 4, 6]);
    const y = clean(m * x + t);
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${lineText(m, t, l)}. Berechne f(${n(x, l)}).` : `f(x) = ${lineText(m, t, l)}. Work out f(${n(x, l)}).`)),
      answer: y,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${n(m, l)} ${mul(l)} ${par(x, l)} ${pm(t, l)} = ${n(y, l)}`),
      hint: T('Setz die Zahl für x ein. Punkt vor Strich.', 'Substitute the number for x. Multiply first.'),
      sketch: { kind: 'table', x: [x], y: [null] },
    };
  },
  slope: (r) => {
    const m = pick(r, M);
    const t = pick(r, [-1, 0, 1, 2]);
    return {
      question: T('Lies die Steigung m der Geraden ab.', 'Read off the slope m of the line.'),
      answer: m,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => {
        const k = Number.isInteger(m) ? 1 : 2;
        const up = Math.abs(m * k);
        return l === 'de' ? `${k} nach rechts, ${n(up, l)} nach ${m > 0 ? 'oben' : 'unten'}: m = ${n(m, l)}` : `${k} to the right, ${n(up, l)} ${m > 0 ? 'up' : 'down'}: m = ${n(m, l)}`;
      }),
      hint: T('Such zwei Gitterpunkte auf der Geraden. Geh vom einen zum anderen erst nach rechts, dann hoch oder runter.', 'Find two grid points on the line. From one to the other go right first, then up or down.'),
      sketch: { kind: 'graph', lines: [[m, t]], grid: true },
    };
  },
  intercept: (r) => {
    const m = pick(r, M);
    const t = pick(r, INTERCEPTS);
    return {
      question: T('Lies den y-Achsenabschnitt t der Geraden ab.', 'Read off the y-intercept c of the line.'),
      answer: t,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `Die Gerade schneidet die y-Achse in ${pointText(0, t, l)}, also t = ${n(t, l)}.` : `The line crosses the y-axis at ${pointText(0, t, l)}, so c = ${n(t, l)}.`)),
      hint: T('Wo trifft die Gerade die y-Achse?', 'Where does the line meet the y-axis?'),
      sketch: { kind: 'graph', lines: [[m, t]], grid: true },
    };
  },
  table: (r) => {
    const dx = pick(r, [1, 1, 2, 5]);
    const step = pick(r, [-4, -3, -2, 2, 3, 4, 5, 1.5]);
    const y0 = pick(r, [-5, 0, 2, 6, 10, 20]);
    const x = [0, 1, 2, 3, 4].map((k) => k * dx);
    const y = x.map((_, k) => clean(y0 + k * step));
    const gap = pick(r, [2, 3, 4]);
    return {
      question: both((l) => (l === 'de' ? `Die Tabelle gehört zu einer linearen Funktion. Welcher Wert fehlt bei x = ${x[gap]}?` : `The table belongs to a linear function. Which value is missing at x = ${x[gap]}?`)),
      answer: y[gap]!,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `Der Schritt ist immer ${step < 0 ? '−' : '+'}${n(Math.abs(step), l)}: ${n(y[gap - 1]!, l)} ${pm(step, l)} = ${n(y[gap]!, l)}` : `The step is always ${step < 0 ? '−' : '+'}${n(Math.abs(step), l)}: ${n(y[gap - 1]!, l)} ${pm(step, l)} = ${n(y[gap]!, l)}`)),
      hint: T('Um wie viel ändert sich y von Spalte zu Spalte?', 'By how much does y change from column to column?'),
      sketch: { kind: 'table', x, y: y.map((v, k) => (k === gap ? null : v)) },
    };
  },
  kind: (r) => {
    const x = [0, 1, 2, 3];
    const a = pick(r, [2, 3, 4]);
    const lin = { x, y: x.map((k) => a * k + 1) };
    const wrong = shuffle(r, [
      { x, y: x.map((k) => k * k + a) },
      { x, y: x.map((k) => a * 2 ** k) },
      { x, y: [a, a + 2, a + 3, a + 7] },
    ]).slice(0, 2);
    const list = shuffle(r, [lin, ...wrong]);
    const k = list.indexOf(lin);
    return {
      question: T('Welche Tabelle gehört zu einer linearen Funktion?', 'Which table belongs to a linear function?'),
      choices: list.map((_, i) => T(`Tabelle ${i + 1}`, `Table ${i + 1}`)),
      answer: k + 1,
      tolerance: 0,
      unit: NONE,
      solution: T(`In Tabelle ${k + 1} wächst y immer um ${a}.`, `In table ${k + 1}, y always grows by ${a}.`),
      hint: T('Vergleiche die Schritte von y.', 'Compare the steps of y.'),
      sketch: { kind: 'tables', list },
    };
  },
  percent: (r) => {
    const p = pick(r, [4, 5, 6, 8, 10, 12, 15, 20, 25]);
    const far = pick(r, [50, 200, 300, 400, 500]);
    return {
      question: T(`Eine Straße hat ${p} % Steigung. Wie viele Meter geht es auf ${far} m waagerechter Strecke nach oben?`, `A road has a slope of ${p}%. How many metres does it go up over a horizontal distance of ${far} m?`),
      answer: (p * far) / 100,
      tolerance: 0.001,
      unit: T('m', 'm'),
      solution: both((l) => `${n(p / 100, l)} ${mul(l)} ${far} = ${n((p * far) / 100, l)} m`),
      hint: T(`${p} % heißt: ${p} m auf 100 m.`, `${p}% means ${p} m for every 100 m.`),
      sketch: { kind: 'slope', p, ask: true },
    };
  },
  cost: (r) => {
    const t = pick(r, [3, 3.5, 4, 5]);
    const m = pick(r, [1.5, 2, 2.5, 3]);
    const x = pick(r, [4, 5, 6, 8, 10]);
    const y = clean(m * x + t);
    return {
      question: both((l) => (l === 'de' ? `Ein Taxi kostet ${eur(t, l)} Grundpreis und ${eur(m, l)} pro Kilometer. Was kosten ${x} km?` : `A taxi costs a flat fee of ${eur(t, l)} plus ${eur(m, l)} per kilometre. How much do ${x} km cost?`)),
      answer: y,
      tolerance: 0.001,
      unit: T('€', '€'),
      solution: both((l) => `${n(m, l)} ${mul(l)} ${x} + ${n(t, l)} = ${eur(y, l)}`),
      hint: T('Preis pro Kilometer mal Strecke, dann den Grundpreis dazu.', 'Price per kilometre times distance, then add the flat fee.'),
      sketch: { kind: 'graph', lines: [[m, t]], x: [0, 12], y: [0, m * 12 + t], xName: 'km', yName: '€', ask: [x, y, '?'] },
    };
  },
  point: (r) => {
    const m = pick(r, M);
    const t = pick(r, INTERCEPTS);
    const x = pick(r, [-2, 2, 4]);
    const on = r() < 0.5;
    const y = clean(m * x + t + (on ? 0 : pick(r, [-2, -1, 1, 2])));
    return {
      question: both((l) => (l === 'de' ? `Liegt der Punkt P${pointText(x, y, l)} auf der Geraden zu f(x) = ${lineText(m, t, l)}?` : `Is the point P${pointText(x, y, l)} on the line of f(x) = ${lineText(m, t, l)}?`)),
      choices: [T('Ja, er liegt auf der Geraden.', 'Yes, it is on the line.'), T('Nein, er liegt darüber.', 'No, it is above it.'), T('Nein, er liegt darunter.', 'No, it is below it.')],
      answer: on ? 1 : y > m * x + t ? 2 : 3,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `f(${n(x, l)}) = ${n(clean(m * x + t), l)}, ${l === 'de' ? 'der Punkt hat' : 'the point has'} y = ${n(y, l)}.`),
      hint: T('Setz den x-Wert ein und vergleiche mit dem y-Wert.', 'Substitute the x-value and compare with the y-value.'),
      sketch: { kind: 'table', x: [x], y: [null] },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  twoPoints: (r) => {
    const m = pick(r, M);
    const t = pick(r, [-3, -1, 0, 2, 4]);
    const x1 = pick(r, [-4, -2, 0]);
    const x2 = x1 + pick(r, [2, 4, 6]);
    const [y1, y2] = [clean(m * x1 + t), clean(m * x2 + t)];
    return {
      question: both((l) => (l === 'de' ? `Eine Gerade geht durch P${pointText(x1, y1, l)} und Q${pointText(x2, y2, l)}. Berechne die Steigung\u00a0m.` : `A line passes through P${pointText(x1, y1, l)} and Q${pointText(x2, y2, l)}. Work out the slope\u00a0m.`)),
      answer: m,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `m = (${n(y2, l)} − ${par(y1, l)}) ${div(l)} (${n(x2, l)} − ${par(x1, l)}) = ${n(clean(y2 - y1), l)} ${div(l)} ${n(x2 - x1, l)} = ${n(m, l)}`),
      hint: T('Unterschied der y-Werte durch Unterschied der x-Werte.', 'Difference of the y-values divided by difference of the x-values.'),
      sketch: { kind: 'graph', lines: [[m, t]], x: [Math.min(x1, 0) - 2, Math.max(x2, 0) + 2], points: [[x1, y1, 'P'], [x2, y2, 'Q']], faint: true },
    };
  },
  findT: (r) => {
    const m = pick(r, M);
    const t = pick(r, [-5, -4, -2, 1, 3, 5, 6]);
    const x = pick(r, [-4, -2, 2, 4, 6]);
    const y = clean(m * x + t);
    return {
      question: both((l) => (l === 'de' ? `Eine Gerade hat die Steigung m = ${n(m, l)} und geht durch P${pointText(x, y, l)}. Berechne den y-Achsenabschnitt\u00a0t.` : `A line has the slope m = ${n(m, l)} and passes through P${pointText(x, y, l)}. Work out the y-intercept\u00a0c.`)),
      answer: t,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${tc(l)} = y − m ${mul(l)} x = ${n(y, l)} − ${par(m, l)} ${mul(l)} ${par(x, l)} = ${n(t, l)}`),
      hint: T('Setz den Punkt in y = m · x + t ein und löse nach t auf.', 'Substitute the point into y = m × x + c and solve for c.'),
      sketch: { kind: 'graph', lines: [[m, t]], x: [Math.min(x, 0) - 2, Math.max(x, 0) + 2], points: [[x, y, 'P']], faint: true, ask: [0, t, '?'] },
    };
  },
  zero: (r) => {
    const m = pick(r, [-4, -3, -2, -0.5, 0.5, 2, 3, 4, 5]);
    const x0 = pick(r, [-4, -3, -2, 1, 2, 3, 4, 1.5]);
    const t = clean(-m * x0);
    return {
      question: both((l) => (l === 'de' ? `Berechne die Nullstelle von f(x) = ${lineText(m, t, l)}.` : `Work out the zero of f(x) = ${lineText(m, t, l)}.`)),
      answer: x0,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${lineText(m, 0, l)} = ${n(-t, l)}, x = ${n(-t, l)} ${div(l)} ${par(m, l)} = ${n(x0, l)}`),
      hint: T('Setz f(x) = 0 und löse nach x auf.', 'Set f(x) = 0 and solve for x.'),
      sketch: { kind: 'graph', lines: [[m, t]], x: [Math.min(x0, 0) - 2, Math.max(x0, 0) + 2], ask: [x0, 0, 'x = ?'] },
    };
  },
  inverse: (r) => {
    const m = pick(r, [-3, -2, 0.5, 1.5, 2, 3, 4]);
    const t = pick(r, [-5, -3, 1, 4, 7]);
    const x = pick(r, [-2, 2, 3, 4, 5, 6]);
    const y = clean(m * x + t);
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${lineText(m, t, l)}. Für welches x gilt f(x) = ${n(y, l)}?` : `f(x) = ${lineText(m, t, l)}. For which x is f(x) = ${n(y, l)}?`)),
      answer: x,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${lineText(m, 0, l)} = ${n(y, l)} ${pm(-t, l)} = ${n(clean(y - t), l)}, x = ${n(x, l)}`),
      hint: T('Stell eine Gleichung auf und löse nach x auf.', 'Set up an equation and solve for x.'),
      sketch: { kind: 'graph', lines: [[m, t]], x: [Math.min(x, 0) - 1.5, Math.max(x, 0) + 2], ask: [x, y, 'x = ?'] },
    };
  },
  cross: (r) => {
    const x = pick(r, [-3, -2, 1, 2, 3, 4]);
    const m1 = pick(r, [1, 2, 3, 0.5]);
    const m2 = pick(r, [-2, -1, -0.5, -3]);
    const t1 = pick(r, [-4, -2, 1, 3]);
    const t2 = clean((m1 - m2) * x + t1);
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${lineText(m1, t1, l)} und g(x) = ${lineText(m2, t2, l)}. An welcher Stelle x schneiden sich die Geraden?` : `f(x) = ${lineText(m1, t1, l)} and g(x) = ${lineText(m2, t2, l)}. At which x do the lines intersect?`)),
      answer: x,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${lineText(clean(m1 - m2), 0, l)} = ${n(clean(t2 - t1), l)}, x = ${n(x, l)}`),
      hint: T('Setz beide Terme gleich. Bring x auf eine Seite.', 'Set both terms equal. Bring x to one side.'),
      sketch: { kind: 'graph', lines: [[m1, t1], [m2, t2]], x: [Math.min(x, 0) - 2, Math.max(x, 0) + 2], ask: [x, clean(m1 * x + t1), 'x = ?'] },
    };
  },
  perp: (r) => {
    const m = pick(r, [-5, -4, -2, -1, -0.5, 0.5, 1, 2, 4, 5]);
    const t = pick(r, INTERCEPTS);
    const perp = r() < 0.7;
    return {
      question: both((l) => (l === 'de' ? `Eine Gerade soll ${perp ? 'senkrecht' : 'parallel'} zu f(x) = ${lineText(m, t, l)} sein. Welche Steigung hat sie?` : `A line should be ${perp ? 'perpendicular' : 'parallel'} to f(x) = ${lineText(m, t, l)}. What is its slope?`)),
      answer: perp ? -1 / m : m,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => (perp ? `m₂ = −1 ${div(l)} ${par(m, l)} = ${n(-1 / m, l)}` : l === 'de' ? `Parallele Geraden haben dieselbe Steigung: ${n(m, l)}.` : `Parallel lines have the same slope: ${n(m, l)}.`)),
      hint: perp ? T('Das Produkt der beiden Steigungen ist −1.', 'The product of the two slopes is −1.') : T('Wann laufen zwei Geraden immer im gleichen Abstand?', 'When do two lines always keep the same distance?'),
      sketch: { kind: 'graph', lines: [[m, t]], grid: true },
    };
  },
  chase: (r) => {
    const v1 = pick(r, [3, 4, 5, 6]);
    const dv = pick(r, [2, 3, 4, 5]);
    const t = pick(r, [5, 10, 12, 15, 20]);
    const d = dv * t;
    const v2 = v1 + dv;
    return {
      question: T(`Ein Fahrrad fährt mit ${v1} m/s und hat ${d} m Vorsprung. Ein Auto folgt mit ${v2} m/s. Nach wie vielen Sekunden hat es das Fahrrad eingeholt?`, `A bicycle rides at ${v1} m/s and has a head start of ${d} m. A car follows at ${v2} m/s. After how many seconds has it caught up?`),
      answer: t,
      tolerance: 0.001,
      unit: T('s', 's'),
      solution: both((l) => `${v2}x = ${v1}x + ${d}, ${dv}x = ${d}, x = ${d} ${div(l)} ${dv} = ${t} s`),
      hint: T('Um wie viele Meter kommt das Auto pro Sekunde näher?', 'By how many metres does the car get closer every second?'),
      sketch: { kind: 'graph', lines: [[v1, d], [v2, 0]], x: [0, t * 1.5], y: [0, v2 * t * 1.5], xName: 's', yName: 'm', ask: [t, v2 * t, 'x = ?'] },
    };
  },
  tariff: (r) => {
    const [m1, m2] = pick(r, [[3, 1], [2, 1], [4, 2], [2.5, 0.5], [3, 1.5]] as const);
    const x = pick(r, [4, 5, 6, 8, 10]);
    const t1 = pick(r, [2, 5, 8]);
    const t2 = clean(t1 + (m1 - m2) * x);
    return {
      question: both((l) => (l === 'de' ? `Tarif A kostet ${eur(t1, l)} im Monat und ${eur(m1, l)} pro GB, Tarif B ${eur(t2, l)} im Monat und ${eur(m2, l)} pro GB. Bei wie vielen GB kosten beide gleich viel?` : `Plan A costs ${eur(t1, l)} a month plus ${eur(m1, l)} per GB, plan B ${eur(t2, l)} a month plus ${eur(m2, l)} per GB. At how many GB do both cost the same?`)),
      answer: x,
      tolerance: 0.001,
      unit: T('GB', 'GB'),
      solution: both((l) => `${n(m1, l)}x + ${n(t1, l)} = ${lineText(m2, t2, l)}, ${lineText(clean(m1 - m2), 0, l)} = ${n(clean(t2 - t1), l)}, x = ${n(x, l)}`),
      hint: T('Setz die beiden Kosten gleich.', 'Set the two costs equal.'),
      sketch: { kind: 'graph', lines: [[m1, t1], [m2, t2]], x: [0, x * 1.5], y: [0, m1 * x * 1.5 + t1], xName: 'GB', yName: '€', ask: [x, clean(m1 * x + t1), 'x = ?'] },
    };
  },
  equation: (r) => {
    const m = pick(r, [-2, -1.5, -0.5, 0.5, 1.5, 2]);
    // m und t dürfen nicht denselben Betrag haben, sonst gleichen sich zwei Antworten
    const t = pick(r, [-3, -1, 1, 3]);
    const list = shuffle(r, [[m, t], [-m, t], [m, -t], [t, m]] as const);
    return {
      question: T('Welche Gleichung gehört zu dieser Geraden?', 'Which equation belongs to this line?'),
      choices: list.map(([a, b]) => both((l) => `f(x) = ${lineText(a, b, l)}`)),
      answer: list.findIndex((q) => q[0] === m && q[1] === t) + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `y-Achse bei ${n(t, l)}, Steigung ${n(m, l)}: f(x) = ${lineText(m, t, l)}` : `y-axis at ${n(t, l)}, slope ${n(m, l)}: f(x) = ${lineText(m, t, l)}`)),
      hint: T('Lies zuerst den Schnittpunkt mit der y-Achse ab.', 'Read off the point on the y-axis first.'),
      sketch: { kind: 'graph', lines: [[m, t]], grid: true },
    };
  },
  truthAdv: (r) => truthTask(r, ADVANCED_CLAIMS),
};

export function typeOf(nr: number, level: 1 | 2): TaskType {
  const list = level === 2 ? ADVANCED_TYPES : BASIC_TYPES;
  return list[(Math.max(1, Math.round(nr)) - 1) % list.length]!;
}

export function makeTask(nr: number, level: 1 | 2): Task {
  const type = typeOf(nr, level);
  const rnd = seededRandom(Math.round(nr) * 7919 + level * 137);
  rnd();
  return { type, level, ...builders[type](rnd) };
}

/** Zahl lesen, auch mit Bruch, Einheit und „x = …“: „−1/2“, „0,25“, „64 m“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/(m|km|gb|€|euro|euros|s|sekunden|seconds|%)$/i, '');
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(?:[/:]([+-]?(?:\d+\.?\d*|\.\d+)))?$/.exec(s);
  if (!m) return null;
  const den = m[2] === undefined ? 1 : Number(m[2]);
  return den === 0 ? null : Number(m[1]) / den;
}

export interface Verdict {
  ok: boolean;
  /** null: keine lesbare Eingabe */
  got: number | null;
}

export function checkTask(task: Task, raw: string): Verdict {
  const got = parseAnswer(joinThousands(raw, task.answer));
  if (got === null) return { ok: false, got: null };
  return { ok: Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}
