/**
 * Aufgaben der Ansicht „Üben: Aufgaben“: Grundniveau und erhöhtes Niveau. Nummer
 * und Art hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { num as n, sumText, type Lang } from '../../../sim-core/math';
import { squares } from './views';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['width', 'height', 'table', 'edge', 'gap', 'sign', 'way', 'inflow', 'truth'] as const;
export const ADVANCED_TYPES = ['lower', 'upper', 'mid', 'trapez', 'strips', 'limit', 'squares', 'signed', 'readings', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];
export type Kind = 'lower' | 'upper' | 'left' | 'right' | 'mid' | 'trapez';

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. */
export type Sketch =
  | {
      kind: 'graph';
      /** f(x) = c₂x² + c₁x + c₀ */
      c: readonly [number, number, number];
      a: number;
      b: number;
      n: number;
      sum?: Kind;
      /** Fläche unter dem Graphen einfärben. */
      shade?: boolean;
      ask?: string;
      /** Zahlen an den Achsen weglassen, weil sie die Antwort zeigen. */
      bare?: boolean;
    }
  | { kind: 'bars'; dt: number; v: readonly number[]; unit: string; line?: boolean };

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
const iv = (a: number, b: number, l: Lang) => `[${n(a, l)}${l === 'de' ? ';' : ','} ${n(b, l)}]`;

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;
type Poly = readonly [number, number, number];
const at = (c: Poly, x: number) => c[0] * x * x + c[1] * x + c[2];
const poly = (c: Poly, l: Lang) => sumText([[c[0], 'x²'], [c[1], 'x'], [c[2], '']], l);
const exact = (x: number, d = 2) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-9;
const rel = (x: number, l: Lang, d = 2) => `${exact(x, d) ? '=' : '≈'} ${n(x, l, d)}`;

/** Höhen der Rechtecke (Trapez: Werte an allen Rändern). */
export function heights(c: Poly, a: number, b: number, count: number, kind: Kind): number[] {
  const dx = (b - a) / count;
  if (kind === 'trapez') return Array.from({ length: count + 1 }, (_, i) => at(c, a + i * dx));
  return Array.from({ length: count }, (_, i) => {
    const [x0, x1] = [a + i * dx, a + (i + 1) * dx];
    const [f0, f1] = [at(c, x0), at(c, x1)];
    return kind === 'left' ? f0 : kind === 'right' ? f1 : kind === 'mid' ? at(c, (x0 + x1) / 2) : kind === 'lower' ? Math.min(f0, f1) : Math.max(f0, f1);
  });
}
export const total = (c: Poly, a: number, b: number, count: number, kind: Kind): number => {
  const h = heights(c, a, b, count, kind);
  const s = h.reduce((x, y) => x + y, 0) - (kind === 'trapez' ? (h[0]! + h.at(-1)!) / 2 : 0);
  return ((b - a) / count) * s;
};
const NAMES: Record<Kind, Txt> = {
  lower: T('Untersumme', 'lower sum'),
  upper: T('Obersumme', 'upper sum'),
  left: T('Linkssumme', 'left sum'),
  right: T('Rechtssumme', 'right sum'),
  mid: T('Mittelsumme', 'midpoint sum'),
  trapez: T('Trapezsumme', 'trapezoidal sum'),
};

const claims = (list: readonly [string, string, boolean, string, string][]) => list;
export const BASIC_CLAIMS = claims([
  ['Die Untersumme ist nie größer als die Obersumme.', 'The lower sum is never greater than the upper sum.', true, 'In jedem Streifen ist die kleinste Höhe höchstens so groß wie die größte.', 'In each strip the smallest height is at most as large as the largest.'],
  ['Mit mehr Streifen wird die Näherung in der Regel genauer.', 'With more strips the approximation usually gets better.', true, 'Die Rechtecke schmiegen sich besser an den Graphen an.', 'The rectangles follow the graph more closely.'],
  ['Flächen unter der x-Achse zählen beim Integral positiv.', 'Areas below the x-axis count as positive in the integral.', false, 'Sie zählen negativ: Flächenbilanz.', 'They count as negative: signed area.'],
  ['Bei einer steigenden Funktion ist die Linkssumme die Untersumme.', 'For an increasing function the left sum is the lower sum.', true, 'Der kleinste Wert liegt dann immer am linken Rand.', 'The smallest value is then always at the left edge.'],
  ['Bei doppelt so vielen Streifen ist jeder Streifen doppelt so breit.', 'With twice as many strips, each strip is twice as wide.', false, 'Jeder Streifen ist nur noch halb so breit.', 'Each strip is only half as wide.'],
  ['Ein Integral ist immer genau der Flächeninhalt.', 'An integral is always exactly the area.', false, 'Nur wenn der Graph nirgends unter der x-Achse liegt.', 'Only if the graph is nowhere below the x-axis.'],
  ['Für eine konstante Funktion sind Ober- und Untersumme gleich.', 'For a constant function, upper and lower sum are equal.', true, 'Kleinster und größter Wert sind in jedem Streifen gleich.', 'Smallest and largest value are the same in every strip.'],
  ['Die Obersumme nimmt immer den Wert am rechten Rand.', 'The upper sum always uses the value at the right edge.', false, 'Das gilt nur, wenn die Funktion steigt.', 'This is only true if the function increases.'],
]);
export const ADVANCED_CLAIMS = claims([
  ['Haben Ober- und Untersumme denselben Grenzwert, ist er das Integral.', 'If upper and lower sum have the same limit, it is the integral.', true, 'So ist das Integral festgelegt.', 'That is how the integral is defined.'],
  ['Das Integral von sin x über eine volle Periode ist null.', 'The integral of sin x over a full period is zero.', true, 'Der Teil über und der Teil unter der Achse heben sich auf.', 'The part above and the part below the axis cancel.'],
  ['Vertauscht man die Grenzen, bleibt das Integral gleich.', 'Swapping the limits leaves the integral unchanged.', false, 'Es wechselt das Vorzeichen.', 'It changes its sign.'],
  ['Bei x² auf [0; 2] liegt die Trapezsumme über dem Integral.', 'For x² on [0, 2] the trapezoidal sum is above the integral.', true, 'Der Graph ist linksgekrümmt, die Sehnen liegen darüber.', 'The graph curves upwards, so the chords lie above it.'],
  ['Für steigende Funktionen gilt: Oₙ − Uₙ halbiert sich, wenn n verdoppelt wird.', 'For increasing functions: Oₙ − Uₙ halves when n is doubled.', true, 'Der Abstand ist Δx · (f(b) − f(a)), und Δx halbiert sich.', 'The gap is Δx · (f(b) − f(a)), and Δx halves.'],
  ['Die Mittelsumme ist immer der Mittelwert von Ober- und Untersumme.', 'The midpoint sum is always the mean of upper and lower sum.', false, 'Das ist bei monotonen Funktionen die Trapezsumme.', 'For monotonic functions that is the trapezoidal sum.'],
  ['Ist ∫ f(x) dx = 0, muss f überall null sein.', 'If ∫ f(x) dx = 0, then f must be zero everywhere.', false, 'Positive und negative Teile können sich aufheben.', 'Positive and negative parts can cancel.'],
  ['Das Integral einer Geschwindigkeit über die Zeit ist der zurückgelegte Weg, wenn sie nie negativ ist.', 'The integral of a speed over time is the distance covered, if it is never negative.', true, 'Jedes schmale Rechteck ist Tempo mal Zeit.', 'Each narrow rectangle is speed times time.'],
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
    solution: T(`${c[2] ? 'Stimmt.' : 'Stimmt nicht.'} ${c[3]}`, `${c[2] ? 'True.' : 'False.'} ${c[4].replace(/ · /g, ' × ')}`),
    hint: T('Skizziere einen Graphen mit wenigen Streifen.', 'Sketch a graph with a few strips.'),
    sketch: { kind: 'graph', c: [0.25, 0, 1], a: 0, b: 4, n: 4, bare: true },
  };
}

/** Summe von Hand: Frage, Rechnung und Skizze. */
function sumTask(c: Poly, a: number, b: number, count: number, kind: Kind, hint: Txt): Built {
  const h = heights(c, a, b, count, kind);
  const dx = (b - a) / count;
  const A = total(c, a, b, count, kind);
  return {
    question: both((l) => (l === 'de' ? `Berechne die ${NAMES[kind].de} für f(x) = ${poly(c, l)} auf ${iv(a, b, l)} mit n = ${count} Streifen.` : `Work out the ${NAMES[kind].en} for f(x) = ${poly(c, l)} on ${iv(a, b, l)} with n = ${count} strips.`)),
    answer: A,
    tolerance: 0.0101,
    unit: NONE,
    solution: both((l) => `${n(dx, l)} ${mul(l)} (${h.map((x, i) => (kind === 'trapez' && (i === 0 || i === count) ? `${n(x, l)}/2` : n(x, l, 4))).join(' + ')}) ${rel(A, l)}`),
    hint,
    sketch: { kind: 'graph', c, a, b, n: count, ask: '?' },
  };
}

const INCREASING: readonly { c: Poly; a: number; b: number; n: number }[] = [
  { c: [1, 0, 0], a: 0, b: 2, n: 4 },
  { c: [1, 0, 0], a: 0, b: 4, n: 4 },
  { c: [1, 0, 1], a: 0, b: 3, n: 3 },
  { c: [0.5, 0, 0], a: 0, b: 4, n: 4 },
  { c: [1, 0, 0], a: 1, b: 4, n: 3 },
  { c: [0.5, 1, 0], a: 0, b: 4, n: 4 },
];
const FALLING: typeof INCREASING = [
  { c: [-1, 0, 4], a: 0, b: 2, n: 4 },
  { c: [-1, 0, 9], a: 0, b: 3, n: 3 },
  { c: [-0.5, 0, 8], a: 0, b: 4, n: 4 },
];

const builders: Record<TaskType, (r: Rnd) => Built> = {
  width: (r) => {
    const a = pick(r, [0, 1, 2, -1, -2]);
    const count = pick(r, [4, 5, 8, 10]);
    const w = pick(r, [2, 3, 4, 6]);
    const b = a + w;
    return {
      question: both((l) => (l === 'de' ? `Das Intervall ${iv(a, b, l)} wird in n = ${count} gleich breite Streifen geteilt. Wie breit ist ein Streifen?` : `The interval ${iv(a, b, l)} is divided into n = ${count} strips of equal width. How wide is one strip?`)),
      answer: w / count,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `Δx = (${n(b, l)} − ${a < 0 ? `(${n(a, l)})` : n(a, l)}) ${l === 'de' ? ':' : '÷'} ${count} = ${n(w / count, l)}`),
      hint: T('Länge des Intervalls durch die Anzahl der Streifen.', 'Length of the interval divided by the number of strips.'),
      sketch: { kind: 'graph', c: [0, 0, 2], a, b, n: count, ask: 'Δx = ?', bare: true },
    };
  },
  height: (r) => {
    const c = pick(r, [[1, 0, 0], [0, 2, 1], [1, 0, 1], [0.5, 0, 0]] as const);
    const count = 4;
    const b = pick(r, [2, 4]);
    const k = pick(r, [2, 3, 4]);
    const right = r() < 0.5;
    const x = ((right ? k : k - 1) * b) / count;
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${poly(c, l)} auf ${iv(0, b, l)}, n = ${count}. Wie hoch ist das ${k}. Rechteck der ${right ? 'Rechtssumme' : 'Linkssumme'}?` : `f(x) = ${poly(c, l)} on ${iv(0, b, l)}, n = ${count}. How high is rectangle no. ${k} of the ${right ? 'right sum' : 'left sum'}?`)),
      answer: at(c, x),
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `f(${n(x, l)}) = ${n(at(c, x), l, 4)}`),
      hint: T('Bestimme zuerst die Ränder des Streifens, dann den Funktionswert.', 'First find the edges of the strip, then the function value.'),
      sketch: { kind: 'graph', c, a: 0, b, n: count, ask: '?' },
    };
  },
  table: (r) => {
    const dt = pick(r, [1, 2, 0.5]);
    const h = Array.from({ length: 4 }, () => pick(r, [1, 2, 3, 4, 5, 6]));
    const s = h.reduce((x, y) => x + y, 0);
    return {
      question: both((l) => (l === 'de' ? `Vier Rechtecke sind je ${n(dt, l)} breit und ${h.slice(0, 3).join(', ')} und ${h[3]} hoch. Wie groß ist ihre Summe?` : `Four rectangles are each ${n(dt, l)} wide and ${h.slice(0, 3).join(', ')} and ${h[3]} high. What is their sum?`)),
      answer: dt * s,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${n(dt, l)} ${mul(l)} (${h.join(' + ')}) = ${n(dt, l)} ${mul(l)} ${s} = ${n(dt * s, l)}`),
      hint: T('Erst alle Höhen addieren, dann einmal mit der Breite malnehmen.', 'Add all heights first, then multiply once by the width.'),
      sketch: { kind: 'bars', dt, v: h, unit: '' },
    };
  },
  edge: (r) => {
    const up = r() < 0.5;
    const low = r() < 0.5;
    const f = pick(r, up ? INCREASING : FALLING);
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${poly(f.c, l)} ${up ? 'steigt' : 'fällt'} auf ${iv(f.a, f.b, l)}. An welchem Rand liest du die Höhen für die ${low ? 'Untersumme' : 'Obersumme'} ab?` : `f(x) = ${poly(f.c, l)} ${up ? 'increases' : 'decreases'} on ${iv(f.a, f.b, l)}. At which edge do you read off the heights for the ${low ? 'lower sum' : 'upper sum'}?`)),
      choices: [T('am linken Rand', 'at the left edge'), T('am rechten Rand', 'at the right edge'), T('immer in der Mitte', 'always in the middle')],
      answer: up === low ? 1 : 2,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `Der ${low ? 'kleinste' : 'größte'} Wert liegt in jedem Streifen ${up === low ? 'links' : 'rechts'}.` : `In each strip the ${low ? 'smallest' : 'largest'} value is on the ${up === low ? 'left' : 'right'}.`)),
      hint: T('Sieh dir einen einzelnen Streifen an: Auf welcher Seite ist der Graph niedriger?', 'Look at a single strip: on which side is the graph lower?'),
      sketch: { kind: 'graph', c: f.c, a: f.a, b: f.b, n: f.n },
    };
  },
  gap: (r) => {
    const f = pick(r, [...INCREASING, ...FALLING]);
    const dx = (f.b - f.a) / f.n;
    const [fa, fb] = [at(f.c, f.a), at(f.c, f.b)];
    const g = dx * Math.abs(fb - fa);
    return {
      question: both((l) => (l === 'de' ? `f ist auf ${iv(f.a, f.b, l)} monoton, f(${n(f.a, l)}) = ${n(fa, l)} und f(${n(f.b, l)}) = ${n(fb, l)}. Wie groß ist Obersumme minus Untersumme bei n = ${f.n}?` : `f is monotonic on ${iv(f.a, f.b, l)}, f(${n(f.a, l)}) = ${n(fa, l)} and f(${n(f.b, l)}) = ${n(fb, l)}. What is upper sum minus lower sum for n = ${f.n}?`)),
      answer: g,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `Δx ${mul(l)} |f(${n(f.b, l)}) − f(${n(f.a, l)})| = ${n(dx, l)} ${mul(l)} ${n(Math.abs(fb - fa), l)} = ${n(g, l)}`),
      hint: T('Alle Unterschiede passen in einen Stapel: so breit wie ein Streifen.', 'All differences fit into one stack, as wide as one strip.'),
      sketch: { kind: 'graph', c: f.c, a: f.a, b: f.b, n: f.n, sum: 'upper' },
    };
  },
  sign: (r) => {
    const k = pick(r, [0, 1, 2]);
    const c = ([[0, 1, 1], [0, 1, -4], [0, 1, -2]] as const)[k]!;
    const b = 4;
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${poly(c, l)} auf ${iv(0, b, l)}. Welches Vorzeichen hat das Integral?` : `f(x) = ${poly(c, l)} on ${iv(0, b, l)}. What is the sign of the integral?`)),
      choices: [T('positiv', 'positive'), T('negativ', 'negative'), T('genau null', 'exactly zero')],
      answer: k + 1,
      tolerance: 0,
      unit: NONE,
      solution: [T('Der Graph liegt über der x-Achse.', 'The graph lies above the x-axis.'), T('Der Graph liegt unter der x-Achse.', 'The graph lies below the x-axis.'), T('Die Dreiecke über und unter der Achse sind gleich groß.', 'The triangles above and below the axis are the same size.')][k]!,
      hint: T('Was liegt über, was unter der x-Achse?', 'What lies above and what below the x-axis?'),
      sketch: { kind: 'graph', c, a: 0, b, n: 1, shade: true },
    };
  },
  way: (r) => {
    const v = pick(r, [10, 15, 20, 25, 30]);
    const t = pick(r, [5, 10, 20, 30]);
    return {
      question: T(`Ein Auto fährt ${t} s lang gleichmäßig mit ${v} m/s. Wie groß ist die Fläche unter dem Graphen von v, also der Weg?`, `A car drives at a steady ${v} m/s for ${t} s. What is the area under the graph of v, that is, the distance?`),
      answer: v * t,
      tolerance: 0.001,
      unit: T('m', 'm'),
      solution: both((l) => `${v} m/s ${mul(l)} ${t} s = ${v * t} m`),
      hint: T('Ein Rechteck: Tempo mal Zeit.', 'One rectangle: speed times time.'),
      sketch: { kind: 'bars', dt: t, v: [v], unit: 'm/s' },
    };
  },
  inflow: (r) => {
    const v0 = pick(r, [0, 10, 20, 30]);
    const a = pick(r, [3, 4, 5, 6]);
    const t1 = pick(r, [2, 4, 5]);
    const b = pick(r, [1, 2]);
    const t2 = pick(r, [2, 3, 5]);
    return {
      question: T(`In einem Becken sind ${v0} l Wasser. ${t1} min lang fließen ${a} l/min zu, dann ${t2} min lang ${b} l/min ab. Wie viel Wasser ist jetzt darin?`, `A tank holds ${v0} l of water. For ${t1} min, ${a} l/min flow in, then for ${t2} min, ${b} l/min flow out. How much water is in it now?`),
      answer: v0 + a * t1 - b * t2,
      tolerance: 0.001,
      unit: T('l', 'l'),
      solution: both((l) => `${v0} + ${a} ${mul(l)} ${t1} − ${b} ${mul(l)} ${t2} = ${v0 + a * t1 - b * t2} l`),
      hint: T('Abfluss liegt unter der Achse und zählt negativ.', 'Outflow lies below the axis and counts as negative.'),
      sketch: { kind: 'bars', dt: 1, v: [...Array.from({ length: t1 }, () => a), ...Array.from({ length: t2 }, () => -b)], unit: 'l/min' },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  lower: (r) => {
    const f = pick(r, r() < 0.65 ? INCREASING : FALLING);
    return sumTask(f.c, f.a, f.b, f.n, 'lower', T('Steigt f, liegt der kleinste Wert links, sonst rechts.', 'If f increases, the smallest value is on the left, otherwise on the right.'));
  },
  upper: (r) => {
    const f = pick(r, r() < 0.65 ? INCREASING : FALLING);
    return sumTask(f.c, f.a, f.b, f.n, 'upper', T('Steigt f, liegt der größte Wert rechts, sonst links.', 'If f increases, the largest value is on the right, otherwise on the left.'));
  },
  mid: (r) => {
    const f = pick(r, [...INCREASING, ...FALLING].filter((x) => x.b - x.a === x.n || x.c[0] === 1));
    return sumTask(f.c, f.a, f.b, f.n, 'mid', T('Setz die Mitte jedes Streifens ein.', 'Use the middle of each strip.'));
  },
  trapez: (r) => {
    const f = pick(r, [...INCREASING, ...FALLING]);
    return sumTask(f.c, f.a, f.b, f.n, 'trapez', T('Alle Ränder zählen, der erste und der letzte nur halb.', 'All edges count, the first and the last only half.'));
  },
  strips: (r) => {
    const b = pick(r, [1, 2, 3]);
    const inv = pick(r, [10, 20, 50, 100]);
    const gap = b ** 3;
    return {
      question: both((l) => (l === 'de' ? `f(x) = x² auf ${iv(0, b, l)}. Wie viele Streifen braucht man mindestens, damit Obersumme minus Untersumme höchstens ${n(1 / inv, l)} ist?` : `f(x) = x² on ${iv(0, b, l)}. What is the smallest number of strips so that upper sum minus lower sum is at most ${n(1 / inv, l)}?`)),
      answer: gap * inv,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${b}/n ${mul(l)} ${b * b} = ${gap}/n ≤ ${n(1 / inv, l)}, n ≥ ${n(gap * inv, l)}`),
      hint: T('Der Abstand ist Δx · (f(b) − f(0)).', 'The gap is Δx × (f(b) − f(0)).'),
      sketch: { kind: 'graph', c: [1, 0, 0], a: 0, b, n: 6, sum: 'upper', ask: 'n = ?' },
    };
  },
  limit: (r) => {
    const b = pick(r, [1, 2, 3, 4, 6]);
    return {
      question: both((l) => (l === 'de' ? `Für f(x) = x² auf ${iv(0, b, l)} gilt Oₙ = ${b === 1 ? '' : `${b}³ · `}(1 + 1/n)(2 + 1/n)/6. Welchen Wert erreicht Oₙ im Grenzwert?` : `For f(x) = x² on ${iv(0, b, l)}: Oₙ = ${b === 1 ? '' : `${b}³ × `}(1 + 1/n)(2 + 1/n)/6. What is the limit of Oₙ?`)),
      answer: b ** 3 / 3,
      tolerance: 0.0101,
      unit: NONE,
      solution: both((l) => `${b ** 3} ${mul(l)} 1 ${mul(l)} 2 ${l === 'de' ? ':' : '÷'} 6 ${rel(b ** 3 / 3, l)}`),
      hint: T('1/n geht gegen null.', '1/n tends to zero.'),
      sketch: { kind: 'graph', c: [1, 0, 0], a: 0, b, n: 12, sum: 'upper', shade: true, ask: '?' },
    };
  },
  squares: (r) => {
    const k = pick(r, [4, 5, 6, 8, 10, 12, 20]);
    return {
      question: T(`Berechne 1² + 2² + … + ${k}² mit der Formel n(n + 1)(2n + 1)/6.`, `Work out 1² + 2² + … + ${k}² with the formula n(n + 1)(2n + 1)/6.`),
      answer: squares(k),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${k} ${mul(l)} ${k + 1} ${mul(l)} ${2 * k + 1} ${l === 'de' ? ':' : '÷'} 6 = ${n(squares(k), l)}`),
      hint: T(`Setz n = ${k} ein.`, `Use n = ${k}.`),
      sketch: { kind: 'graph', c: [1, 0, 0], a: 0, b: 6, n: 6, sum: 'upper', bare: true },
    };
  },
  signed: (r) => {
    const z = pick(r, [1, 2, 3]);
    const b = z + pick(r, [1, 2, 3, 4]);
    const m = pick(r, [1, 2]);
    const A = (m * (b - z) ** 2) / 2 - (m * z * z) / 2;
    return {
      question: both((l) => (l === 'de' ? `Berechne das Integral von f(x) = ${poly([0, m, -m * z], l)} über ${iv(0, b, l)} mit Dreiecksflächen.` : `Work out the integral of f(x) = ${poly([0, m, -m * z], l)} over ${iv(0, b, l)} using areas of triangles.`)),
      answer: A,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${n((m * (b - z) ** 2) / 2, l)} − ${n((m * z * z) / 2, l)} = ${n(A, l)}`),
      hint: T(`Nullstelle bei x = ${z}. Das Dreieck unter der Achse zählt negativ.`, `Zero at x = ${z}. The triangle below the axis counts as negative.`),
      sketch: { kind: 'graph', c: [0, m, -m * z], a: 0, b, n: 1, shade: true },
    };
  },
  readings: (r) => {
    const dt = pick(r, [5, 10]);
    const v = [pick(r, [8, 10, 12])];
    for (let i = 0; i < 3; i++) v.push(v[i]! + pick(r, [-4, 2, 4, 6]));
    const low = r() < 0.5;
    const s = v.slice(0, 3).map((x, i) => (low ? Math.min(x, v[i + 1]!) : Math.max(x, v[i + 1]!)));
    const A = dt * s.reduce((x, y) => x + y, 0);
    return {
      question: both((l) => (l === 'de' ? `Der Tacho wird alle ${dt} s abgelesen: ${v.join('; ')} m/s. Schätze den Weg ${low ? 'nach unten ab (Untersumme)' : 'nach oben ab (Obersumme)'}.` : `The speedometer is read every ${dt} s: ${v.join('; ')} m/s. Estimate the distance ${low ? 'from below (lower sum)' : 'from above (upper sum)'}.`)),
      answer: A,
      tolerance: 0.001,
      unit: T('m', 'm'),
      solution: both((l) => `${dt} ${mul(l)} (${s.join(' + ')}) = ${A} m`),
      hint: T(`Nimm aus je zwei Nachbarwerten den ${low ? 'kleineren' : 'größeren'}.`, `Of each pair of neighbouring values take the ${low ? 'smaller' : 'larger'} one.`),
      sketch: { kind: 'bars', dt, v, unit: 'm/s', line: true },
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

/** Zahl lesen, auch mit Bruch, Einheit und „x = …“: „−1/2“, „0,25“, „64 m²“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/(m²|m|l|liter|litres|liters|streifen|strips)$/i, '');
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
