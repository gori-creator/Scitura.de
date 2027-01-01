/**
 * Aufgaben der Ansicht „Üben: Aufgaben“: Grundniveau und erhöhtes Niveau. Nummer
 * und Art hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { num as n, sumText, type Lang } from '../../../sim-core/math';
import { archA, archY } from './views';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['vertex', 'opening', 'value', 'stretch', 'factored', 'axis', 'match', 'brake', 'truth'] as const;
export const ADVANCED_TYPES = ['pq', 'count', 'toVertex', 'toGeneral', 'arch', 'archA', 'touch', 'line', 'brakeSpeed', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. */
export type Sketch =
  | {
      kind: 'plot';
      /** Parabeln y = a(x − d)² + e. */
      curves: readonly { a: number; d: number; e: number; name?: string }[];
      line?: { m: number; t: number };
      x: [number, number];
      y: [number, number];
      points?: readonly { x: number; y: number; name: string }[];
      /** Symmetrieachse mit Beschriftung „x = ?“. */
      axis?: number;
      ask?: string;
      /** Ohne Gitter und Zahlen: Die Lösung ließe sich sonst ablesen. */
      bare?: boolean;
      /** Gitter in ganzen Zahlen: zum genauen Ablesen. */
      fine?: boolean;
    }
  | { kind: 'arch'; w: number; h: number; x?: number; ask: string }
  | { kind: 'brake'; v: number; brake: number; hide: 'v' | 's' };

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
const NONE = T('', '');
const pt = (x: number, y: number, l: Lang) => (l === 'de' ? `(${n(x, l)} | ${n(y, l)})` : `(${n(x, l)}, ${n(y, l)})`);
/** Negative Zahl in Klammern. */
const q = (x: number, l: Lang) => (x < 0 ? `(${n(x, l)})` : n(x, l));

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;

const poly = (a: number, b: number, c: number, l: Lang) => sumText([[a, 'x²'], [b, 'x'], [c, '']], l);
const lin = (d: number, l: Lang) => sumText([[1, 'x'], [-d, '']], l);
/** „2(x − 3)² + 1“. */
export const vertexText = (a: number, d: number, e: number, l: Lang): string => {
  const sq = d === 0 ? 'x²' : `(${lin(d, l)})²`;
  const k = a === 1 ? '' : a === -1 ? '−' : n(a, l);
  return `${k}${sq}${e === 0 ? '' : ` ${e < 0 ? '−' : '+'} ${n(Math.abs(e), l)}`}`;
};

/** Ausschnitt um den Scheitel, der Ursprung ist immer dabei. */
function frame(a: number, d: number, e: number): { x: [number, number]; y: [number, number] } {
  const far = e + a * 4;
  return { x: [Math.min(0, d) - 3, Math.max(0, d) + 3], y: [Math.min(0, e, far) - 1, Math.max(0, e, far) + 1] };
}

const claims = (list: readonly [string, string, boolean, string, string][]) => list;

export const BASIC_CLAIMS = claims([
  ['y = (x − 3)² ist um 3 nach links verschoben.', 'y = (x − 3)² is shifted 3 to the left.', false, 'Die Klammer wird null bei x = 3: nach rechts.', 'The bracket is zero at x = 3: to the right.'],
  ['y = −x² + 2 ist nach unten geöffnet.', 'y = −x² + 2 opens downwards.', true, 'Vor x² steht ein Minus.', 'There is a minus in front of x².'],
  ['y = 3x² ist enger als die Normalparabel.', 'y = 3x² is narrower than the standard parabola.', true, 'Alle Werte sind dreimal so groß, die Äste steigen steiler.', 'All values are three times as large, the branches are steeper.'],
  ['Jede Parabel hat zwei Nullstellen.', 'Every parabola has two zeros.', false, 'y = x² + 1 hat zum Beispiel keine.', 'For example, y = x² + 1 has none.'],
  ['y = x² + 4 hat den Scheitel (0 | 4).', 'y = x² + 4 has the vertex (0, 4).', true, 'Die Normalparabel ist um 4 nach oben verschoben.', 'The standard parabola is shifted up by 4.'],
  ['y = (x − 2)(x + 5) hat die Nullstellen −2 und 5.', 'y = (x − 2)(x + 5) has the zeros −2 and 5.', false, 'Jede Klammer null setzen: x = 2 und x = −5.', 'Set each bracket to zero: x = 2 and x = −5.'],
  ['Eine Parabel ist symmetrisch zur senkrechten Achse durch den Scheitel.', 'A parabola is symmetric about the vertical line through its vertex.', true, 'Gleich weit links und rechts davon sind die Werte gleich.', 'At equal distances left and right the values are equal.'],
  ['Für x = −3 ist x² gleich −9.', 'For x = −3, x² equals −9.', false, '(−3) · (−3) = 9. Quadrate sind nie negativ.', '(−3) × (−3) = 9. Squares are never negative.'],
]);

export const ADVANCED_CLAIMS = claims([
  ['Ist die Diskriminante 0, liegt der Scheitel auf der x-Achse.', 'If the discriminant is 0, the vertex lies on the x-axis.', true, 'Dann gibt es genau eine doppelte Nullstelle.', 'Then there is exactly one double zero.'],
  ['Der Scheitel liegt immer genau zwischen den Nullstellen.', 'The vertex always lies exactly midway between the zeros.', true, 'Seine x-Koordinate ist der Mittelwert der Nullstellen.', 'Its x-coordinate is the mean of the zeros.'],
  ['y = ax² + bx + c schneidet die y-Achse bei b.', 'y = ax² + bx + c crosses the y-axis at b.', false, 'Für x = 0 bleibt c übrig.', 'For x = 0 only c is left.'],
  ['Doppeltes Tempo heißt doppelter Bremsweg.', 'Twice the speed means twice the braking distance.', false, 'Der Bremsweg wächst mit dem Quadrat: viermal so lang.', 'The braking distance grows with the square: four times as long.'],
  ['Zwei Parabeln mit gleichem a sind nur gegeneinander verschoben.', 'Two parabolas with the same a are just shifted copies of each other.', true, 'Öffnung und Weite hängen nur von a ab.', 'Direction and width depend only on a.'],
  ['Eine Gerade kann eine Parabel in drei Punkten schneiden.', 'A line can meet a parabola in three points.', false, 'Gleichsetzen ergibt eine quadratische Gleichung: höchstens zwei Lösungen.', 'Setting equal gives a quadratic equation: at most two solutions.'],
  ['y = −2(x + 1)² + 8 hat den größten Wert 8.', 'y = −2(x + 1)² + 8 has the greatest value 8.', true, 'Nach unten geöffnet: Der Scheitel (−1 | 8) ist der höchste Punkt.', 'It opens downwards: the vertex (−1, 8) is the highest point.'],
  ['x² = 5 hat keine Lösung, weil 5 keine Quadratzahl ist.', 'x² = 5 has no solution because 5 is not a square number.', false, 'x = √5 und x = −√5, ungefähr ±2,24.', 'x = √5 and x = −√5, about ±2.24.'],
]);

const EXAMPLE: Sketch = { kind: 'plot', curves: [{ a: 1, d: 1, e: -2 }], x: [-3, 5], y: [-3, 6], points: [{ x: 1, y: -2, name: 'S' }], bare: true };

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
    hint: T('Denk an ein Beispiel oder skizziere die Parabel.', 'Think of an example or sketch the parabola.'),
    sketch: EXAMPLE,
  };
}

/** Auswahl mit der richtigen Antwort an zufälliger Stelle. */
function shuffled(r: Rnd, right: Txt, wrong: readonly Txt[]): { choices: Txt[]; answer: number } {
  const list = wrong.filter((w, i) => w.de !== right.de && wrong.findIndex((x) => x.de === w.de) === i);
  const at = Math.floor(r() * (list.length + 1));
  return { choices: [...list.slice(0, at), right, ...list.slice(at)], answer: at + 1 };
}

const builders: Record<TaskType, (r: Rnd) => Built> = {
  vertex: (r) => {
    const a = pick(r, [1, 2, -1, 0.5, -2]);
    const d = pick(r, [1, 2, 3, 4, -1, -2, -3]);
    const e = pick(r, [1, 2, 5, -4, -3, -2]);
    const s = (x: number, y: number) => both((l) => pt(x, y, l));
    return {
      question: both((l) => `y = ${vertexText(a, d, e, l)}. ${l === 'de' ? 'Wo liegt der Scheitel?' : 'Where is the vertex?'}`),
      ...shuffled(r, s(d, e), [s(-d, e), s(d, -e), s(-d, -e)]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${lin(d, l)} = 0 ${l === 'de' ? 'bei' : 'at'} x = ${n(d, l)}. S${pt(d, e, l)}`),
      hint: T('Für welches x wird die Klammer null?', 'For which x is the bracket zero?'),
      sketch: { kind: 'plot', curves: [{ a, d: 0, e: 0 }], x: [-4, 4], y: a > 0 ? [-2, 6] : [-6, 2], bare: true, points: [{ x: 0, y: 0, name: 'S(? | ?)' }] },
    };
  },
  opening: (r) => {
    const a = pick(r, [2, 3, 0.5, 0.25, -2, -3, -0.5, -0.25]);
    const c = pick(r, [1, -2, 3, -4]);
    const o = (up: boolean, narrow: boolean) => T(`nach ${up ? 'oben' : 'unten'} geöffnet, ${narrow ? 'enger' : 'weiter'}`, `opens ${up ? 'upwards' : 'downwards'}, ${narrow ? 'narrower' : 'wider'}`);
    const [up, narrow] = [a > 0, Math.abs(a) > 1];
    return {
      question: both((l) => `y = ${poly(a, 0, c, l)}. ${l === 'de' ? 'Wie sieht die Parabel im Vergleich zu y = x² aus?' : 'What does the parabola look like compared with y = x²?'}`),
      ...shuffled(r, o(up, narrow), [o(up, !narrow), o(!up, narrow), o(!up, !narrow)]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `a = ${n(a, l)}: ${o(up, narrow)[l]}`),
      hint: T('Das Vorzeichen von a zeigt die Richtung, der Betrag die Weite.', 'The sign of a shows the direction, its size the width.'),
      sketch: { kind: 'plot', curves: [{ a: 1, d: 0, e: 0, name: 'y = x²' }], x: [-3, 3], y: [-3, 7], ask: 'a = ?' },
    };
  },
  value: (r) => {
    const a = pick(r, [1, 2, -1, 3]);
    const b = pick(r, [0, 2, -3, 4]);
    const c = pick(r, [1, -5, 4, -2]);
    const x = pick(r, [-1, -2, -3, 2, 3]);
    const y = a * x * x + b * x + c;
    return {
      question: both((l) => `f(x) = ${poly(a, b, c, l)}. ${l === 'de' ? 'Berechne' : 'Work out'} f(${n(x, l)}).`),
      answer: y,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `f(${n(x, l)}) = ${a === 1 ? '' : a === -1 ? '−' : `${n(a, l)} ${mul(l)} `}${q(x, l)}²${b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${n(Math.abs(b), l)} ${mul(l)} ${q(x, l)}`} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${n(y, l)}`),
      hint: T('Zuerst quadrieren. Das Quadrat einer negativen Zahl ist positiv.', 'Square first. The square of a negative number is positive.'),
      sketch: { kind: 'plot', curves: [{ a, d: -b / (2 * a), e: c - (b * b) / (4 * a) }], x: [-4, 4], y: a > 0 ? [-8, 14] : [-14, 8], bare: true, points: [{ x, y, name: 'f(x) = ?' }] },
    };
  },
  stretch: (r) => {
    const a = pick(r, [2, 3, -1, -2, 0.5, -0.5, 1]);
    const d = pick(r, [0, 1, -1, 2]);
    const e = a > 0 ? pick(r, [-2, 0, -3]) : pick(r, [2, 3, 1]);
    return {
      question: T('Lies den Streckfaktor a ab.', 'Read off the stretch factor a.'),
      answer: a,
      tolerance: 0.051,
      unit: NONE,
      solution: both((l) => `${l === 'de' ? 'Vom Scheitel' : 'From the vertex'} ${pt(d, e, l)} ${l === 'de' ? '1 nach rechts und' : '1 to the right and'} ${n(Math.abs(a), l)} ${a > 0 ? (l === 'de' ? 'nach oben' : 'up') : l === 'de' ? 'nach unten' : 'down'}: a = ${n(a, l)}`),
      hint: T('Geh vom Scheitel 1 nach rechts. Wie weit geht es nach oben oder unten?', 'Go 1 to the right of the vertex. How far up or down is it?'),
      sketch: { kind: 'plot', curves: [{ a, d, e }], x: [d - 3, d + 3], y: a > 0 ? [Math.min(0, e) - 1, e + 5] : [e - 5, Math.max(0, e) + 1], fine: true, points: [{ x: d, y: e, name: 'S' }, { x: d + 1, y: e + a, name: '' }] },
    };
  },
  factored: (r) => {
    const x1 = pick(r, [-5, -4, -3, -2, -1]);
    const x2 = pick(r, [1, 2, 3, 4, 5]);
    const big = r() < 0.5;
    const k = pick(r, [1, 2, -1]);
    return {
      question: both((l) => `y = ${k === 1 ? '' : k === -1 ? '−' : n(k, l)}(${lin(x2, l)})(${lin(x1, l)}). ${l === 'de' ? `Wie heißt die ${big ? 'größere' : 'kleinere'} Nullstelle?` : `What is the ${big ? 'larger' : 'smaller'} zero?`}`),
      answer: big ? x2 : x1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${lin(x2, l)} = 0 ${l === 'de' ? 'oder' : 'or'} ${lin(x1, l)} = 0: x = ${n(x2, l)} ${l === 'de' ? 'oder' : 'or'} x = ${n(x1, l)}`),
      hint: T('Ein Produkt ist null, wenn ein Faktor null ist.', 'A product is zero when one factor is zero.'),
      sketch: { kind: 'plot', curves: [{ a: k, d: (x1 + x2) / 2, e: -k * ((x2 - x1) / 2) ** 2 }], x: [x1 - 2, x2 + 2], y: k > 0 ? [-k * ((x2 - x1) / 2) ** 2 - 1, 5] : [-5, ((x2 - x1) / 2) ** 2 + 1], bare: true, points: [{ x: big ? x2 : x1, y: 0, name: '?' }] },
    };
  },
  axis: (r) => {
    const d = pick(r, [-2, -1, 0.5, 1, 1.5, 2, 3]);
    const g = pick(r, [1, 2, 3, 4].map((k) => (Number.isInteger(d) ? k : k + 0.5)).filter((k) => Math.abs(d) !== k));
    return {
      question: both((l) => (l === 'de' ? `Eine Parabel hat die Nullstellen ${n(d - g, l)} und ${n(d + g, l)}. Bei welchem x liegt der Scheitel?` : `A parabola has the zeros ${n(d - g, l)} and ${n(d + g, l)}. At which x is the vertex?`)),
      answer: d,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `(${n(d - g, l)} + ${q(d + g, l)}) ${l === 'de' ? ':' : '÷'} 2 = ${n(d, l)}`),
      hint: T('Der Scheitel liegt genau in der Mitte.', 'The vertex is exactly in the middle.'),
      sketch: { kind: 'plot', curves: [{ a: 1, d, e: -g * g }], x: [d - g - 1.5, d + g + 1.5], y: [-g * g - 1.5, g * g * 0.6 + 1.5], bare: true, axis: d, points: [{ x: d - g, y: 0, name: '' }, { x: d + g, y: 0, name: '' }] },
    };
  },
  match: (r) => {
    const a = pick(r, [1, -1, 2, 0.5]);
    const d = pick(r, [1, 2, -1, -2]);
    const e = a > 0 ? pick(r, [-1, -2, 1]) : pick(r, [1, 2, 3]);
    const s = (A: number, D: number, E: number) => both((l) => `y = ${vertexText(A, D, E, l)}`);
    return {
      question: T('Welche Gleichung passt zur Parabel?', 'Which equation matches the parabola?'),
      ...shuffled(r, s(a, d, e), [s(a, -d, e), s(-a, d, e), s(a, d, -e)]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `S${pt(d, e, l)}, a = ${n(a, l)}: y = ${vertexText(a, d, e, l)}`),
      hint: T('Lies zuerst den Scheitel ab. In der Klammer steht x minus seine x-Koordinate.', 'Read off the vertex first. The bracket contains x minus its x-coordinate.'),
      sketch: { kind: 'plot', curves: [{ a, d, e }], ...frame(a, d, e), fine: true },
    };
  },
  brake: (r) => {
    const v = pick(r, [30, 40, 50, 60, 70, 80, 90, 100, 120]);
    const s = (v / 10) ** 2;
    return {
      question: both((l) => (l === 'de' ? `Faustformel für den Bremsweg in Metern: (Tempo : 10)². Wie lang ist er bei ${v} km/h?` : `Rule of thumb for the braking distance in metres: (speed ÷ 10)². How long is it at ${v} km/h?`)),
      answer: s,
      tolerance: 0.001,
      unit: T('m', 'm'),
      solution: both(() => `${v / 10}² = ${s} m`),
      hint: T('Erst durch 10 teilen, dann quadrieren.', 'Divide by 10 first, then square.'),
      sketch: { kind: 'brake', v, brake: s, hide: 's' },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  pq: (r) => {
    const x1 = pick(r, [-6, -4, -3, -1, 1]);
    const x2 = pick(r, [2, 3, 5, 7]);
    const b = -(x1 + x2);
    const c = x1 * x2;
    const h = (x1 + x2) / 2;
    const g = (x2 - x1) / 2;
    return {
      question: both((l) => `${poly(1, b, c, l)} = 0. ${l === 'de' ? 'Wie heißt die größere Lösung?' : 'What is the larger solution?'}`),
      answer: x2,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `x = ${h === 0 ? '' : `${n(h, l)} `}±${h === 0 ? '' : ' '}√${n(g * g, l)}${h === 0 ? '' : ` = ${n(h, l)} ± ${n(g, l)}`}: x₁ = ${n(x1, l)}, x₂ = ${n(x2, l)}`),
      hint: T('Mitte: −p/2. Abstand: √((p/2)² − q).', 'Middle: −p/2. Distance: √((p/2)² − q).'),
      sketch: { kind: 'plot', curves: [{ a: 1, d: h, e: -g * g }], x: [x1 - 2, x2 + 2], y: [-g * g * 1.15 - 1, g * g * 0.6 + 2], bare: true, points: [{ x: x2, y: 0, name: '?' }] },
    };
  },
  count: (r) => {
    const a = pick(r, [1, 2, -1]);
    const kind = pick(r, [0, 1, 2]);
    const d = pick(r, [1, 2, -1, -2, 3]);
    const e = kind === 1 ? 0 : (kind === 2 ? -1 : 1) * a * pick(r, [1, 2, 3]);
    const b = -2 * a * d;
    const c = a * d * d + e;
    const D = b * b - 4 * a * c;
    return {
      question: both((l) => `${l === 'de' ? 'Wie viele Nullstellen hat' : 'How many zeros does'} f(x) = ${poly(a, b, c, l)}${l === 'de' ? '?' : ' have?'}`),
      choices: [T('keine', 'none'), T('genau eine', 'exactly one'), T('zwei', 'two')],
      answer: kind + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `D = ${q(b, l)}² − 4 ${mul(l)} ${q(a, l)} ${mul(l)} ${q(c, l)} = ${n(D, l)}: ${[T('negativ, keine Nullstelle', 'negative, no zero'), T('null, genau eine Nullstelle', 'zero, exactly one zero'), T('positiv, zwei Nullstellen', 'positive, two zeros')][kind]![l]}`),
      hint: T('Berechne die Diskriminante b² − 4ac.', 'Work out the discriminant b² − 4ac.'),
      sketch: { kind: 'plot', curves: [{ a: 1, d: -3, e: 1.5 }, { a: 1, d: 0, e: 0 }, { a: 1, d: 3, e: -1.5 }], x: [-5, 5], y: [-2.5, 5], bare: true },
    };
  },
  toVertex: (r) => {
    const d = pick(r, [1, 2, 3, -1, -2, -3, 4]);
    const e = pick(r, [-5, -2, 1, 3, -7]);
    const c = d * d + e;
    return {
      question: both((l) => `f(x) = ${poly(1, -2 * d, c, l)}. ${l === 'de' ? 'Wie groß ist der kleinste Wert von f?' : 'What is the smallest value of f?'}`),
      answer: e,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `f(x) = ${vertexText(1, d, e, l)}, S${pt(d, e, l)}`),
      hint: T('Ergänze quadratisch. Der kleinste Wert steht beim Scheitel.', 'Complete the square. The smallest value is at the vertex.'),
      sketch: { kind: 'plot', curves: [{ a: 1, d, e }], ...frame(1, d, e), bare: true, points: [{ x: d, y: e, name: 'y = ?' }] },
    };
  },
  toGeneral: (r) => {
    const a = pick(r, [2, 3, -1, -2, 0.5]);
    const d = a === 0.5 ? pick(r, [2, -2, 4]) : pick(r, [1, 2, 3, -1, -2]);
    const e = pick(r, [1, -3, 4, -5]);
    const c = a * d * d + e;
    return {
      question: both((l) => `y = ${vertexText(a, d, e, l)}. ${l === 'de' ? 'Wo schneidet die Parabel die y-Achse?' : 'Where does the parabola cross the y-axis?'} y = ?`),
      answer: c,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `x = 0: ${a === -1 ? '−' : `${n(a, l)} ${mul(l)} `}${d > 0 ? `(${n(-d, l)})` : n(-d, l)}² ${e < 0 ? '−' : '+'} ${Math.abs(e)} = ${n(c, l)}`),
      hint: T('Auf der y-Achse ist x = 0.', 'On the y-axis, x = 0.'),
      sketch: { kind: 'plot', curves: [{ a, d, e }], x: [Math.min(0, d) - 2, Math.max(0, d) + 2], y: [Math.min(0, e, c) - 2, Math.max(0, e, c) + 2], bare: true, points: [{ x: 0, y: c, name: '?' }] },
    };
  },
  arch: (r) => {
    const w = pick(r, [40, 60, 80, 100]);
    const h = pick(r, [10, 15, 20, 25]);
    const x = (w / 10) * pick(r, [1, 2, 3, 4]);
    const a = archA(w, h);
    const y = archY(w, h, x);
    return {
      question: T(`Ein Brückenbogen ist eine Parabel, ${w} m breit und ${h} m hoch. Wie hoch ist er ${n(x, 'de')} m vom linken Fuß entfernt?`, `A bridge arch is a parabola, ${w} m wide and ${h} m high. How high is it ${n(x, 'en')} m from the left foot?`),
      answer: y,
      tolerance: 0.051,
      unit: T('m', 'm'),
      solution: both((l) => `a = ${h} ${l === 'de' ? ':' : '÷'} ${w / 2}² = ${n(a, l, 5)}, y = ${n(a, l, 5)} ${mul(l)} ${n(x, l)} ${mul(l)} (${w} − ${n(x, l)}) = ${n(y, l)} m`.replace(/= (\d[.,]\d{5})/, '≈ $1')),
      hint: T('y = a · x · (Breite − x). In der Mitte ist y die Höhe, daraus folgt a.', 'y = a × x × (width − x). In the middle y is the height, which gives a.'),
      sketch: { kind: 'arch', w, h, x, ask: '? m' },
    };
  },
  archA: (r) => {
    const w = pick(r, [20, 40, 100]);
    const k = pick(r, [5, 8, 10, 12, 16]);
    const h = w === 100 ? 2 * k : k;
    const a = h / (w / 2) ** 2;
    return {
      question: both((l) => (l === 'de' ? `Ein Bogen ist ${w} m breit und ${h} m hoch. Der Ursprung liegt am Boden in der Mitte: y = −a · x² + ${h}. Wie groß ist a?` : `An arch is ${w} m wide and ${h} m high. The origin is on the ground in the middle: y = −a × x² + ${h}. What is a?`)),
      answer: a,
      tolerance: a * 0.006,
      unit: NONE,
      solution: both((l) => `x = ${w / 2}: 0 = −a ${mul(l)} ${n((w / 2) ** 2, l)} + ${h}, a = ${h} ${l === 'de' ? ':' : '÷'} ${n((w / 2) ** 2, l)} = ${n(a, l, 5)}`),
      hint: T('Setz den rechten Fuß ein: x ist die halbe Breite, y = 0.', 'Use the right foot: x is half the width, y = 0.'),
      sketch: { kind: 'arch', w, h, ask: 'a = ?' },
    };
  },
  touch: (r) => {
    const b = pick(r, [4, 6, 8, -4, -10, 3, 5, -2]);
    return {
      question: both((l) => `f(x) = ${sumText([[1, 'x²'], [b, 'x']], l)} + c. ${l === 'de' ? 'Für welches c gibt es genau eine Nullstelle?' : 'For which c is there exactly one zero?'}`),
      answer: (b * b) / 4,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `D = ${q(b, l)}² − 4c = 0, c = ${b * b} ${l === 'de' ? ':' : '÷'} 4 = ${n((b * b) / 4, l)}`),
      hint: T('Die Diskriminante muss null sein.', 'The discriminant must be zero.'),
      sketch: { kind: 'plot', curves: [{ a: 1, d: -b / 2, e: 0 }], x: [-b / 2 - 3, -b / 2 + 3], y: [-1.5, 6], bare: true, points: [{ x: -b / 2, y: 0, name: 'c = ?' }] },
    };
  },
  line: (r) => {
    const x1 = pick(r, [-3, -2, -1]);
    const x2 = pick(r, [1, 2, 3, 4]);
    const m = x1 + x2;
    const t = -x1 * x2;
    return {
      question: both((l) => `${l === 'de' ? 'Wo schneiden sich' : 'Where do'} y = x² ${l === 'de' ? 'und' : 'and'} y = ${sumText([[m, 'x'], [t, '']], l)}${l === 'de' ? '? Nenne das größere x.' : ' intersect? Give the larger x.'}`),
      answer: x2,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${poly(1, -m, -t, l)} = 0: x₁ = ${n(x1, l)}, x₂ = ${n(x2, l)}`),
      hint: T('Setz beide Terme gleich und bring alles auf eine Seite.', 'Set both expressions equal and move everything to one side.'),
      sketch: { kind: 'plot', curves: [{ a: 1, d: 0, e: 0 }], line: { m, t }, x: [x1 - 1.5, x2 + 1.5], y: [-2, Math.max(x1 * x1, x2 * x2) * 1.25 + 1], bare: true, points: [{ x: x2, y: x2 * x2, name: 'x = ?' }] },
    };
  },
  brakeSpeed: (r) => {
    const v = pick(r, [40, 50, 60, 70, 80, 90, 110]);
    const s = (v / 10) ** 2;
    return {
      question: both((l) => (l === 'de' ? `Bremsspuren sind ${s} m lang. Wie schnell war das Auto nach der Faustformel (Tempo : 10)²?` : `Skid marks are ${s} m long. How fast was the car according to the rule of thumb (speed ÷ 10)²?`)),
      answer: v,
      tolerance: 0.5,
      unit: T('km/h', 'km/h'),
      solution: both((l) => `√${s} = ${v / 10}, ${v / 10} ${mul(l)} 10 = ${v} km/h`),
      hint: T('Rechne rückwärts: erst die Wurzel, dann mal 10.', 'Work backwards: square root first, then times 10.'),
      sketch: { kind: 'brake', v, brake: s, hide: 'v' },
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
    .replace(/(km\/h|m)$/i, '');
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
