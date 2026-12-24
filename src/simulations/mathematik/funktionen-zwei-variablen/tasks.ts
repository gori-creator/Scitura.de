/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar). Jede Aufgabe bringt mit `probe` eine zweite, unabhängige
 * Berechnung der Lösung mit (Differenzenquotienten, Gittersuche, Abtasten);
 * die Tests vergleichen beide.
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { numericPartial, type Fn2 } from './model';
import type { Sketch } from './sketch';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Bild zur Aufgabe; verrät die Lösung nicht */
  sketch: Sketch;
  after?: Sketch;
  /** Unabhängige Nachrechnung */
  probe: () => number;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles' | 'sketch' | 'probe'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const nz = (rand: Rand, a: number, b: number): number => {
  const x = int(rand, a, b);
  return x === 0 ? b : x;
};
const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
type N = (x: number, d?: number) => string;
const t = (f: (n: N) => [string, string]): Txt => ({ de: f((x, d) => num(x, 'de', d))[0], en: f((x, d) => num(x, 'en', d))[1] });
const same = (s: string): Txt => L(s, s);
const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;
/** Zahl in Klammern, wenn negativ */
const par = (n: N, x: number): string => (x < 0 ? `(${n(x)})` : n(x));

function shuffle<T>(rand: Rand, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Summe aus Gliedern „Faktor · Rest“, z. B. `terms(n, [[2,'x^{2}'],[-1,'y']])` → „2x² − y“. */
export function terms(n: N, list: readonly (readonly [number, string])[]): string {
  let out = '';
  for (const [a, rest] of list) {
    if (a === 0) continue;
    const mag = Math.abs(a) === 1 && rest !== '' ? '' : n(Math.abs(a));
    out += out === '' ? `${a < 0 ? '−' : ''}${mag}${rest}` : ` ${a < 0 ? '−' : '+'} ${mag}${rest}`;
  }
  return out || '0';
}
const def = (body: (n: N) => string): Txt => t((n) => [`$f(x, y) = ${body(n)}$`, `$f(x, y) = ${body(n)}$`]);
const pointQ = (x: number, y: number): Txt => t((n) => [`P(${n(x)} | ${n(y)})`, `P(${n(x)} | ${n(y)})`]);

const mapSketch = (f: Fn2, x: number, y: number, extra: Partial<Extract<Sketch, { type: 'map' }>> = {}): Sketch => ({ type: 'map', f, point: [x, y], numbers: false, ...extra });
const range = (x: number, y: number): number => Math.max(2, Math.ceil(Math.max(Math.abs(x), Math.abs(y)) + 0.5));

/* ---------------- Grundniveau ---------------- */

const valueTask: Maker = (rand, r) => {
  const a = nz(rand, -3, 3);
  const b = nz(rand, -3, 3);
  const c = int(rand, -5, 5);
  const x = nz(rand, -3, 3);
  const y = nz(rand, -3, 3);
  const f: Fn2 = r % 2 === 0 ? (u, v) => a * u * u * v + b * v + c : (u, v) => a * u * u + b * u * v + c * v;
  const body = (n: N) => (r % 2 === 0 ? terms(n, [[a, 'x^{2}y'], [b, 'y'], [c, '']]) : terms(n, [[a, 'x^{2}'], [b, 'xy'], [c, 'y']]));
  const answer = f(x, y);
  return {
    question: t((n) => [`Berechne den Funktionswert f(${n(x)} | ${n(y)}).`, `Compute the function value f(${n(x)} | ${n(y)}).`]),
    figure: [def(body)],
    answer,
    solution: t((n) => [
      `Setze x = ${n(x)} und y = ${n(y)} ein: ${r % 2 === 0 ? `${par(n, a)}·${par(n, x)}²·${par(n, y)} + ${par(n, b)}·${par(n, y)} + ${par(n, c)}` : `${par(n, a)}·${par(n, x)}² + ${par(n, b)}·${par(n, x)}·${par(n, y)} + ${par(n, c)}·${par(n, y)}`} = ${n(answer)}.`,
      `Substitute x = ${n(x)} and y = ${n(y)}: ${r % 2 === 0 ? `${par(n, a)}·${par(n, x)}²·${par(n, y)} + ${par(n, b)}·${par(n, y)} + ${par(n, c)}` : `${par(n, a)}·${par(n, x)}² + ${par(n, b)}·${par(n, x)}·${par(n, y)} + ${par(n, c)}·${par(n, y)}`} = ${n(answer)}.`,
    ]),
    sketch: mapSketch(f, x, y, { box: range(x, y) }),
    tiles: ['notizblock', 'ballon'],
    probe: () => [a * x * x * (r % 2 === 0 ? y : 1), b * (r % 2 === 0 ? y : x * y), c * (r % 2 === 0 ? 1 : y)].reduce((s, q) => s + q, 0),
  };
};

/** f = a·x²y + b·y² + c·x */
const partialTask = (dir: 'x' | 'y'): Maker => (rand) => {
  const a = nz(rand, -3, 3);
  const b = nz(rand, -3, 3);
  const c = nz(rand, -5, 5);
  const x = nz(rand, -3, 3);
  const y = nz(rand, -3, 3);
  const f: Fn2 = (u, v) => a * u * u * v + b * v * v + c * u;
  const answer = dir === 'x' ? 2 * a * x * y + c : a * x * x + 2 * b * y;
  return {
    question: t((n) => [
      `Wie groß ist die partielle Ableitung ${dir === 'x' ? 'nach x' : 'nach y'} im Punkt P(${n(x)} | ${n(y)})?`,
      `What is the partial derivative with respect to ${dir} at P(${n(x)} | ${n(y)})?`,
    ]),
    figure: [def((n) => terms(n, [[a, 'x^{2}y'], [b, 'y^{2}'], [c, 'x']]))],
    answer,
    solution: t((n) => {
      const d = dir === 'x' ? terms(n, [[2 * a, 'xy'], [c, '']]) : terms(n, [[a, 'x^{2}'], [2 * b, 'y']]);
      return [
        `${dir === 'x' ? 'y wie eine Zahl behandeln' : 'x wie eine Zahl behandeln'}: $f_{${dir}} = ${d}$. Einsetzen ergibt ${n(answer)}.`,
        `Treat ${dir === 'x' ? 'y' : 'x'} as a number: $f_{${dir}} = ${d}$. Substituting gives ${n(answer)}.`,
      ];
    }),
    sketch: mapSketch(f, x, y, { box: range(x, y), cut: dir }),
    after: { type: 'cut', f, point: [x, y], dir },
    tiles: dir === 'x' ? ['lineal', 'messbecher'] : ['thermometer', 'notizblock'],
    probe: () => Math.round(numericPartial(f, dir, x, y) * 1000) / 1000,
  };
};

const termTask: Maker = (rand) => {
  const a = pick(rand, [2, 3, 4, -2, -3]);
  const b = pick(rand, [1, 2, -1, -2]);
  const c = pick(rand, [3, 5, -4, 7]);
  const f: Fn2 = (u, v) => a * u * u * v + b * v * v * v + c * u;
  const fx = (n: N) => terms(n, [[2 * a, 'xy'], [c, '']]);
  const list = [
    fx,
    (n: N) => terms(n, [[2 * a, 'x'], [c, '']]),
    (n: N) => terms(n, [[2 * a, 'xy'], [3 * b, 'y^{2}'], [c, '']]),
    (n: N) => terms(n, [[a, 'x^{2}'], [3 * b, 'y^{2}']]),
  ];
  const order = shuffle(rand, [0, 1, 2, 3]);
  const probeAt: [number, number] = [1.3, 0.7];
  return {
    question: L('Welcher Term ist die partielle Ableitung nach x?', 'Which term is the partial derivative with respect to x?'),
    figure: [def((n) => terms(n, [[a, 'x^{2}y'], [b, 'y^{3}'], [c, 'x']]))],
    options: order.map((i) => t((n) => [`$${list[i]!(n)}$`, `$${list[i]!(n)}$`])),
    answer: order.indexOf(0),
    solution: t((n) => [
      `y ist hier eine feste Zahl: Das Glied mit $y^{3}$ fällt weg, y bleibt als Faktor stehen. $f_{x} = ${fx(n)}$.`,
      `y is a fixed number here: the term with $y^{3}$ drops out and y stays as a factor. $f_{x} = ${fx(n)}$.`,
    ]),
    sketch: mapSketch(f, 1, 1, { cut: 'x' }),
    tiles: ['notizblock', 'laptop'],
    probe: () => {
      const [u, v] = probeAt;
      const d = numericPartial(f, 'x', u, v);
      const values = [2 * a * u * v + c, 2 * a * u + c, 2 * a * u * v + 3 * b * v * v + c, a * u * u + 3 * b * v * v];
      return order.findIndex((i) => Math.abs(values[i]! - d) < 1e-4);
    },
  };
};

export const SHAPES = [
  L('Kreise um den Ursprung', 'circles about the origin'),
  L('parallele Geraden', 'parallel straight lines'),
  L('Hyperbeln', 'hyperbolas'),
  L('Ellipsen (keine Kreise)', 'ellipses (not circles)'),
];

const levelTask: Maker = (rand, r) => {
  if (r % 2 === 0) {
    const rad = int(rand, 2, 9);
    const c = rad * rad;
    const f: Fn2 = (x, y) => x * x + y * y;
    return {
      question: t((n) => [`Die Höhenlinie zum Wert c = ${n(c)} ist ein Kreis um den Ursprung. Wie groß ist sein Radius?`, `The contour line for the value c = ${n(c)} is a circle about the origin. What is its radius?`]),
      figure: [same('$f(x, y) = x^{2} + y^{2}$')],
      answer: rad,
      solution: t((n) => [`Auf der Höhenlinie gilt $x^{2} + y^{2} = ${n(c)}$, also Radius $\\r{${n(c)}}$ = ${n(rad)}.`, `On the contour line $x^{2} + y^{2} = ${n(c)}$, so the radius is $\\r{${n(c)}}$ = ${n(rad)}.`]),
      sketch: mapSketch(f, 0, 0, { box: rad + 1 }),
      tiles: ['terrassen', 'relief'],
      probe: () => {
        // Radius durch Halbieren suchen: f(r, 0) = c
        let lo = 0;
        let hi = 20;
        for (let i = 0; i < 60; i++) {
          const mid = (lo + hi) / 2;
          if (f(mid, 0) < c) lo = mid;
          else hi = mid;
        }
        return Math.round(lo * 1e6) / 1e6;
      },
    };
  }
  const k = pick(rand, [2, 3, 4]);
  const cases: { f: Fn2; body: string; shape: number; why: Txt }[] = [
    { f: (x, y) => k * x * x + k * y * y, body: `${k}x^{2} + ${k}y^{2}`, shape: 0, why: L(`Teilt man durch ${k}, bleibt $x^{2} + y^{2}$ = fest: ein Kreis.`, `Dividing by ${k} leaves $x^{2} + y^{2}$ = constant: a circle.`) },
    { f: (x, y) => k * x + 2 * y, body: `${k}x + 2y`, shape: 1, why: L('Die Gleichung mit festem Wert ist eine Geradengleichung. Für jeden Wert entsteht eine Gerade mit derselben Steigung.', 'The equation with a fixed value is the equation of a line. Every value gives a line with the same slope.') },
    { f: (x, y) => k * x * y, body: `${k}xy`, shape: 2, why: L('Aus x·y = fest folgt y = fest : x. Das sind Hyperbeln.', 'x·y = constant gives y = constant : x. These are hyperbolas.') },
    { f: (x, y) => x * x + k * y * y, body: `x^{2} + ${k}y^{2}`, shape: 3, why: L('Die beiden Quadrate haben verschiedene Faktoren: Die Kreise werden in einer Richtung gestaucht.', 'The two squares have different factors: the circles are squeezed in one direction.') },
  ];
  const c = cases[Math.floor(r / 2) % cases.length]!;
  return {
    question: L('Welche Gestalt haben die Höhenlinien zu positiven Werten?', 'What shape do the contour lines for positive values have?'),
    figure: [same(`$f(x, y) = ${c.body}$`)],
    options: [...SHAPES],
    answer: c.shape,
    solution: c.why,
    sketch: { type: 'grid', f: c.f },
    after: { type: 'map', f: c.f, point: null, numbers: false },
    tiles: ['terrassen', 'vulkan'],
    probe: () => {
      // Krümmung der Linie durch Abtasten der Werte bestimmen
      const f = c.f;
      if (Math.abs(f(1, 1) + f(-1, -1) - 2 * f(0, 0)) < 1e-9 && Math.abs(f(2, 0) - 2 * f(1, 0)) < 1e-9) return 1;
      if (Math.abs(f(1, 0)) < 1e-9 && Math.abs(f(0, 1)) < 1e-9) return 2;
      return Math.abs(f(1, 0) - f(0, 1)) < 1e-9 ? 0 : 3;
    },
  };
};

const slopeTask: Maker = (rand) => {
  const dh = pick(rand, [10, 20, 25, 50]);
  const ds = pick(rand, [50, 100, 200, 250, 400, 500]);
  const answer = round((dh / ds) * 100, 2);
  return {
    question: t((n) => [
      `Auf einer Wanderkarte liegen zwei Höhenlinien mit ${n(dh)} m Höhenunterschied. Senkrecht gemessen sind sie in Wirklichkeit ${n(ds)} m voneinander entfernt. Wie groß ist die mittlere Steigung in Prozent?`,
      `On a hiking map two contour lines differ by ${n(dh)} m in height. Measured perpendicular to them, they are ${n(ds)} m apart in reality. What is the average gradient in per cent?`,
    ]),
    answer,
    unit: '%',
    decimals: 2,
    solution: t((n) => [`Steigung = Höhenunterschied : waagerechte Strecke = ${n(dh)} : ${n(ds)} = ${n(dh / ds, 4)} = ${n(answer)} %.`, `Gradient = height difference : horizontal distance = ${n(dh)} : ${n(ds)} = ${n(dh / ds, 4)} = ${n(answer)} %.`]),
    sketch: { type: 'slope', dh, ds },
    tiles: ['wanderschuhe', 'huegel'],
    probe: () => Math.round(Math.tan(Math.atan2(dh, ds)) * 10000) / 100,
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 6, 10],
  [4, 3, 5],
  [12, 5, 13],
];

const normTask: Maker = (rand, r) => {
  const [p, q, len] = pick(rand, TRIPLES);
  const sx = pick(rand, [1, -1]);
  const sy = pick(rand, [1, -1]);
  const gx = sx * p;
  const gy = sy * q;
  const sq = r % 2 === 0;
  const x = sq ? gx / 2 : gy;
  const y = sq ? gy / 2 : gx;
  const f: Fn2 = sq ? (u, v) => u * u + v * v : (u, v) => u * v;
  return {
    question: t((n) => [`Wie groß ist die größte Steigung der Fläche im Punkt P(${n(x)} | ${n(y)}), also der Betrag des Gradienten?`, `What is the largest slope of the surface at P(${n(x)} | ${n(y)}), that is, the length of the gradient?`]),
    figure: [def(() => (sq ? 'x^{2} + y^{2}' : 'x·y'))],
    answer: len,
    solution: t((n) => [
      `∇f = (${sq ? '2x | 2y' : 'y | x'}) = (${n(gx)} | ${n(gy)}). Betrag: $\\r{${par(n, gx)}^{2} + ${par(n, gy)}^{2}}$ = ${n(len)}.`,
      `∇f = (${sq ? '2x | 2y' : 'y | x'}) = (${n(gx)} | ${n(gy)}). Length: $\\r{${par(n, gx)}^{2} + ${par(n, gy)}^{2}}$ = ${n(len)}.`,
    ]),
    sketch: mapSketch(f, x, y, { box: range(x, y) }),
    after: mapSketch(f, x, y, { box: range(x, y), gradient: [gx, gy] }),
    tiles: ['kompass', 'duene'],
    probe: () => Math.round(Math.hypot(numericPartial(f, 'x', x, y), numericPartial(f, 'y', x, y)) * 1000) / 1000,
  };
};

const directionTask: Maker = (rand) => {
  const [p, q] = pick(rand, [
    [3, 4],
    [4, 3],
    [-3, 4],
    [3, -4],
    [-4, -3],
  ] as const);
  const a = nz(rand, -3, 3);
  const b = nz(rand, -3, 3);
  const x = nz(rand, -2, 2);
  const y = nz(rand, -2, 2);
  const f: Fn2 = (u, v) => a * u * u + b * v * v;
  const gx = 2 * a * x;
  const gy = 2 * b * y;
  const answer = round((gx * p + gy * q) / 5, 2);
  return {
    question: t((n) => [
      `Wie groß ist die Steigung im Punkt P(${n(x)} | ${n(y)}), wenn man in Richtung des Vektors v = (${n(p)} | ${n(q)}) geht?`,
      `What is the slope at P(${n(x)} | ${n(y)}) when walking in the direction of the vector v = (${n(p)} | ${n(q)})?`,
    ]),
    figure: [def((n) => terms(n, [[a, 'x^{2}'], [b, 'y^{2}']]))],
    answer,
    decimals: 2,
    solution: t((n) => [
      `Der Richtungsvektor muss die Länge 1 haben: u = v : 5 = (${n(p / 5)} | ${n(q / 5)}). ∇f = (${n(gx)} | ${n(gy)}). Steigung ∇f · u = ${par(n, gx)}·${par(n, p / 5)} + ${par(n, gy)}·${par(n, q / 5)} = ${n(answer, 2)}.`,
      `The direction vector must have length 1: u = v : 5 = (${n(p / 5)} | ${n(q / 5)}). ∇f = (${n(gx)} | ${n(gy)}). Slope ∇f · u = ${par(n, gx)}·${par(n, p / 5)} + ${par(n, gy)}·${par(n, q / 5)} = ${n(answer, 2)}.`,
    ]),
    sketch: mapSketch(f, x, y, { box: 3, direction: [p, q] }),
    after: mapSketch(f, x, y, { box: 3, direction: [p, q], gradient: [gx, gy] }),
    tiles: ['kompass', 'wanderschuhe'],
    probe: () => {
      const h = 1e-5;
      return Math.round(((f(x + (h * p) / 5, y + (h * q) / 5) - f(x - (h * p) / 5, y - (h * q) / 5)) / (2 * h)) * 100) / 100;
    },
  };
};

const linearTask: Maker = (rand, r) => {
  const x = pick(rand, [1, 2, 3, -1, -2]);
  const y = pick(rand, [1, 2, 3, -1]);
  const dx = pick(rand, [0.1, -0.1, 0.2]);
  const dy = pick(rand, [0.1, -0.2, -0.1]);
  const sq = r % 2 === 0;
  const f: Fn2 = sq ? (u, v) => u * u + 3 * v * v : (u, v) => u * u * v;
  const z = f(x, y);
  const gx = sq ? 2 * x : 2 * x * y;
  const gy = sq ? 6 * y : x * x;
  const answer = round(z + gx * dx + gy * dy, 2);
  const x1 = round(x + dx, 2);
  const y1 = round(y + dy, 2);
  return {
    question: t((n) => [`Schätze f(${n(x1)} | ${n(y1)}) mit der Tangentialebene im Punkt P(${n(x)} | ${n(y)}).`, `Estimate f(${n(x1)} | ${n(y1)}) with the tangent plane at P(${n(x)} | ${n(y)}).`]),
    figure: [def(() => (sq ? 'x^{2} + 3y^{2}' : 'x^{2}·y'))],
    answer,
    decimals: 2,
    solution: t((n) => [
      `f(${n(x)} | ${n(y)}) = ${n(z)}, $f_{x}$ = ${n(gx)}, $f_{y}$ = ${n(gy)}. L = ${n(z)} + ${par(n, gx)}·${par(n, dx)} + ${par(n, gy)}·${par(n, dy)} = ${n(answer, 2)}. Der genaue Wert ist ${n(f(x1, y1), 4)}.`,
      `f(${n(x)} | ${n(y)}) = ${n(z)}, $f_{x}$ = ${n(gx)}, $f_{y}$ = ${n(gy)}. L = ${n(z)} + ${par(n, gx)}·${par(n, dx)} + ${par(n, gy)}·${par(n, dy)} = ${n(answer, 2)}. The exact value is ${n(f(x1, y1), 4)}.`,
    ]),
    sketch: mapSketch(f, x, y, { box: range(x, y), target: [x1, y1] }),
    tiles: ['lineal', 'ballon'],
    probe: () => Math.round((f(x, y) + numericPartial(f, 'x', x, y) * (x1 - x) + numericPartial(f, 'y', x, y) * (y1 - y)) * 100) / 100,
  };
};

export const CLASSES = [L('Tiefpunkt', 'minimum'), L('Hochpunkt', 'maximum'), L('Sattelpunkt', 'saddle point'), L('keine Aussage mit dem Kriterium', 'the test is inconclusive')];

const HESSE_CASES: readonly (readonly [number, number, number])[] = [
  [2, 3, 1],
  [-2, -3, 1],
  [2, 2, 3],
  [2, 2, 2],
  [-4, -1, 0],
  [3, -2, 0],
  [1, 4, -2],
  [-1, -4, 3],
  [5, 2, 1],
];

const hesseTask: Maker = (_rand, r) => {
  const [a, c, b] = HESSE_CASES[r % HESSE_CASES.length]!;
  const D = a * c - b * b;
  const cls = D > 0 ? (a > 0 ? 0 : 1) : D < 0 ? 2 : 3;
  return {
    question: L('An einer Stelle sind beide partiellen Ableitungen null. Was sagt das Kriterium mit der Hesse-Matrix?', 'At some point both partial derivatives are zero. What does the Hessian test say?'),
    figure: [t((n) => [`$f_{xx}$ = ${n(a)},   $f_{yy}$ = ${n(c)},   $f_{xy}$ = ${n(b)}`, `$f_{xx}$ = ${n(a)},   $f_{yy}$ = ${n(c)},   $f_{xy}$ = ${n(b)}`])],
    options: [...CLASSES],
    answer: cls,
    solution: t((n) => [
      `D = $f_{xx}$·$f_{yy}$ − $f_{xy}^{2}$ = ${par(n, a)}·${par(n, c)} − ${par(n, b)}² = ${n(D)}. ${D > 0 ? `D > 0 und $f_{xx}$ ${a > 0 ? '> 0: Tiefpunkt' : '< 0: Hochpunkt'}.` : D < 0 ? 'D < 0: Sattelpunkt.' : 'D = 0: Das Kriterium macht keine Aussage.'}`,
      `D = $f_{xx}$·$f_{yy}$ − $f_{xy}^{2}$ = ${par(n, a)}·${par(n, c)} − ${par(n, b)}² = ${n(D)}. ${D > 0 ? `D > 0 and $f_{xx}$ ${a > 0 ? '> 0: minimum' : '< 0: maximum'}.` : D < 0 ? 'D < 0: saddle point.' : 'D = 0: the test is inconclusive.'}`,
    ]),
    sketch: { type: 'shapes' },
    tiles: ['pass', 'trichter'],
    probe: () => {
      // quadratische Form in vielen Richtungen abtasten
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0; i < 3600; i++) {
        const w = (i * Math.PI) / 3600;
        const q = a * Math.cos(w) ** 2 + 2 * b * Math.cos(w) * Math.sin(w) + c * Math.sin(w) ** 2;
        lo = Math.min(lo, q);
        hi = Math.max(hi, q);
      }
      return lo > 1e-4 ? 0 : hi < -1e-4 ? 1 : lo < -1e-4 && hi > 1e-4 ? 2 : 3;
    },
  };
};

const stationaryTask: Maker = (rand, r) => {
  const p = nz(rand, -3, 3);
  const q = nz(rand, -3, 3);
  const coord = r % 2;
  const d = -(2 * p + q);
  const e = -(p + 2 * q);
  const f: Fn2 = (x, y) => x * x + x * y + y * y + d * x + e * y;
  return {
    question: t(() => [
      `Die Funktion hat genau einen Punkt mit $f_{x}$ = 0 und $f_{y}$ = 0, und dort liegt ein Tiefpunkt. Wie groß ist seine ${coord === 0 ? 'x' : 'y'}-Koordinate?`,
      `The function has exactly one point with $f_{x}$ = 0 and $f_{y}$ = 0, and it is a minimum. What is its ${coord === 0 ? 'x' : 'y'}-coordinate?`,
    ]),
    figure: [def((n) => `x^{2} + xy + y^{2} ${d < 0 ? '−' : '+'} ${n(Math.abs(d))}x ${e < 0 ? '−' : '+'} ${n(Math.abs(e))}y`.replace(/ [+−] 0[xy]/g, ''))],
    answer: coord === 0 ? p : q,
    solution: t((n) => [
      `$f_{x}$ = 2x + y ${d < 0 ? '−' : '+'} ${n(Math.abs(d))} = 0 und $f_{y}$ = x + 2y ${e < 0 ? '−' : '+'} ${n(Math.abs(e))} = 0. Das Gleichungssystem hat die Lösung x = ${n(p)}, y = ${n(q)}. D = 2·2 − 1² = 3 > 0 und $f_{xx}$ > 0: Tiefpunkt.`,
      `$f_{x}$ = 2x + y ${d < 0 ? '−' : '+'} ${n(Math.abs(d))} = 0 and $f_{y}$ = x + 2y ${e < 0 ? '−' : '+'} ${n(Math.abs(e))} = 0. The system has the solution x = ${n(p)}, y = ${n(q)}. D = 2·2 − 1² = 3 > 0 and $f_{xx}$ > 0: minimum.`,
    ]),
    sketch: { type: 'shapes' },
    after: mapSketch(f, p, q, { box: range(p, q) }),
    tiles: ['trichter', 'schale'],
    probe: () => {
      // Gittersuche nach dem kleinsten Wert
      let best = [0, 0, Infinity];
      for (let i = -100; i <= 100; i++)
        for (let j = -100; j <= 100; j++) {
          const z = f(i / 20, j / 20);
          if (z < best[2]!) best = [i / 20, j / 20, z];
        }
      return best[coord]!;
    },
  };
};

const constraintTask: Maker = (rand, r) => {
  const s = pick(rand, [4, 6, 8, 10, 12, 14, 16, 20]);
  if (r % 2 === 0) {
    const f: Fn2 = (x, y) => x * y;
    return {
      question: t((n) => [`Gesucht ist der größte Wert von x·y unter der Nebenbedingung x + y = ${n(s)}.`, `Find the largest value of x·y subject to x + y = ${n(s)}.`]),
      figure: [same('$f(x, y) = x·y$'), t((n) => [`x + y = ${n(s)}`, `x + y = ${n(s)}`])],
      answer: (s * s) / 4,
      solution: t((n) => [`y = ${n(s)} − x einsetzen: f = x·(${n(s)} − x). Ableitung ${n(s)} − 2x = 0 gibt x = y = ${n(s / 2)}. Wert ${n((s * s) / 4)}.`, `Substitute y = ${n(s)} − x: f = x·(${n(s)} − x). The derivative ${n(s)} − 2x = 0 gives x = y = ${n(s / 2)}. Value ${n((s * s) / 4)}.`]),
      sketch: { type: 'line', f, s },
      after: { type: 'line', f, s, mark: [s / 2, s / 2] },
      tiles: ['zelt', 'notizblock'],
      probe: () => {
        let best = -Infinity;
        for (let i = 0; i <= 2000; i++) best = Math.max(best, f((s * i) / 2000, s - (s * i) / 2000));
        return best;
      },
    };
  }
  const f: Fn2 = (x, y) => x * x + y * y;
  return {
    question: t((n) => [`Gesucht ist der kleinste Wert von $x^{2} + y^{2}$ unter der Nebenbedingung x + y = ${n(s)}.`, `Find the smallest value of $x^{2} + y^{2}$ subject to x + y = ${n(s)}.`]),
    figure: [same('$f(x, y) = x^{2} + y^{2}$'), t((n) => [`x + y = ${n(s)}`, `x + y = ${n(s)}`])],
    answer: (s * s) / 2,
    solution: t((n) => [`y = ${n(s)} − x einsetzen: f = $x^{2} + (${n(s)} − x)^{2}$. Ableitung 4x − ${n(2 * s)} = 0 gibt x = y = ${n(s / 2)}. Wert ${n((s * s) / 2)}.`, `Substitute y = ${n(s)} − x: f = $x^{2} + (${n(s)} − x)^{2}$. The derivative 4x − ${n(2 * s)} = 0 gives x = y = ${n(s / 2)}. Value ${n((s * s) / 2)}.`]),
    sketch: { type: 'line', f, s },
    after: { type: 'line', f, s, mark: [s / 2, s / 2] },
    tiles: ['lineal', 'satellit'],
    probe: () => {
      let best = Infinity;
      for (let i = 0; i <= 2000; i++) best = Math.min(best, f((s * i) / 2000, s - (s * i) / 2000));
      return best;
    },
  };
};

const MAKERS: readonly Maker[] = [valueTask, partialTask('x'), partialTask('y'), termTask, levelTask, slopeTask, normTask, directionTask, linearTask, hesseTask, stationaryTask, constraintTask];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const r = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, r);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, decimals: 0, unit: '', ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Bruch a/b, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(m|cm|%)\s*$/u, '')
    .replace(/\s/g, '')
    .replace(/,/g, '.');
  const dec = '-?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  const m = new RegExp(`^(${dec})(?:/(${dec}))?$`).exec(s);
  if (!m) return null;
  const x = m[2] === undefined ? Number(m[1]) : Number(m[1]) / Number(m[2]);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  const tol = task.decimals === 0 ? 1e-6 : 0.51 * 10 ** -task.decimals;
  return Math.abs(x - task.answer) <= tol ? 'ok' : 'wrong';
}
