/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar). Die Antwort wird immer aus den Daten der Aufgabe berechnet.
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { atanShift, DEG, G, naiveAtanDeg, petals, round, TAU, toPolar } from './model';
import type { ImageKey } from './tiles';
import type { SketchId } from './sketch';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen (Formelsatz) */
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Schemazeichnung; verrät die Lösung nicht */
  sketch: SketchId;
  /** Daten der Aufgabe, für Prüfungen */
  data: Record<string, number>;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles' | 'sketch'> & Partial<Task>;
type Maker = (rand: Rand, turn: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const nonzero = (rand: Rand, n: number): number => (rand() < 0.5 ? -1 : 1) * int(rand, 1, n);

const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
/** Text mit Zahlen in beiden Sprachen. */
const t = (f: (n: (x: number, d?: number) => string) => [string, string]): Txt => ({
  de: f((x, d) => num(x, 'de', d))[0],
  en: f((x, d) => num(x, 'en', d))[1],
});
const same = (s: string): Txt => L(s, s);

/** Summand mit Vorzeichen. */
const signed = (n: (x: number) => string, x: number, tail = ''): string => (x === 0 ? '' : ` ${x < 0 ? '−' : '+'} ${Math.abs(x) === 1 && tail ? '' : n(Math.abs(x))}${tail}`);
const paren = (n: (x: number) => string, x: number): string => (x < 0 ? `(${n(x)})` : n(x));
/** Erste Zahl eines Terms (Faktor 1 weggelassen). */
const lead = (n: (x: number) => string, k: number, tail: string): string => `${k === 1 ? '' : k === -1 ? '−' : n(k)}${tail}`;

/** Passende Zahl der Stellen für eine verlangte Antwort: 0, 1 oder 2. */
export function precision(x: number): number {
  for (let d = 0; d < 2; d++) if (Math.abs(x - round(x, d)) < 1e-9) return d;
  return 2;
}
const ask = (d: number, lang: Lang) => (lang === 'de' ? `(auf ${d === 1 ? 'eine Nachkommastelle' : `${d} Nachkommastellen`})` : `(to ${d === 1 ? 'one decimal place' : `${d} decimal places`})`);
const askTail = (d: number): Txt => (d ? L(` ${ask(d, 'de')}`, ` ${ask(d, 'en')}`) : L('', ''));
const eqSign = (value: number, shown: number) => (Math.abs(value - shown) < 1e-9 ? '=' : '≈');

/* ---------------- Grundniveau ---------------- */

const valueAt: Maker = (rand) => {
  const a = nonzero(rand, 4);
  const b = nonzero(rand, 6);
  const c = pick(rand, [-2, -1, 1, 2, 3]);
  const d = nonzero(rand, 6);
  const k = int(rand, 2, 5) * (rand() < 0.3 ? -1 : 1);
  const ofX = rand() < 0.5;
  const answer = ofX ? a * k + b : c * k * k + d;
  return {
    question: L(`Welche ${ofX ? 'x' : 'y'}-Koordinate hat der Punkt für t = ${num(k, 'de')}?`, `What is the ${ofX ? 'x' : 'y'} coordinate of the point for t = ${num(k, 'en')}?`),
    figure: [t((n) => [`$x(t) = ${lead(n, a, 't')}${signed(n, b)}$`, `$x(t) = ${lead(n, a, 't')}${signed(n, b)}$`]), t((n) => [`$y(t) = ${lead(n, c, 't^{2}')}${signed(n, d)}$`, `$y(t) = ${lead(n, c, 't^{2}')}${signed(n, d)}$`])],
    answer,
    decimals: 0,
    sketch: 'value',
    data: { a, b, c, d, k, x: ofX ? 1 : 0 },
    solution: t((n) => {
      const s = ofX ? `$x = ${paren(n, a)}·${paren(n, k)}${signed(n, b)} = ${n(answer)}$` : `$y = ${paren(n, c)}·${paren(n, k)}^{2}${signed(n, d)} = ${n(answer)}$`;
      return [`Setze t = ${n(k)} ein: ${s}. Das Quadrat bezieht sich nur auf t.`, `Substitute t = ${n(k)}: ${s}. The square applies to t only.`];
    }),
    tiles: ['stoppuhr', 'ballon'],
  };
};

const equationChoice: Maker = (rand) => {
  const a = int(rand, 2, 6);
  let b = int(rand, 2, 6);
  if (b === a) b = a === 6 ? 3 : a + 1;
  const eqs: ((n: (x: number) => string) => string)[] = [
    (n) => `$\\f{x^{2}}{${n(a * a)}} + \\f{y^{2}}{${n(b * b)}} = 1$`,
    (n) => `$\\f{x^{2}}{${n(b * b)}} + \\f{y^{2}}{${n(a * a)}} = 1$`,
    (n) => `$\\f{x}{${n(a)}} + \\f{y}{${n(b)}} = 1$`,
    (n) => `$x^{2} + y^{2} = ${n(a * b)}$`,
  ];
  const order = [0, 1, 2, 3].sort(() => rand() - 0.5);
  return {
    question: L('Welche Gleichung beschreibt die Bahn? (Parameter eliminieren)', 'Which equation describes the path? (eliminate the parameter)'),
    figure: [t((n) => [`$x = ${n(a)}·cos t$`, `$x = ${n(a)}·cos t$`]), t((n) => [`$y = ${n(b)}·sin t$`, `$y = ${n(b)}·sin t$`])],
    options: order.map((i) => t((n) => [eqs[i]!(n), eqs[i]!(n)])),
    answer: order.indexOf(0),
    sketch: 'elim',
    data: { a, b },
    solution: t((n) => [
      `$cos t = \\f{x}{${n(a)}}$ und $sin t = \\f{y}{${n(b)}}$. Mit $cos^{2} t + sin^{2} t = 1$ folgt $\\f{x^{2}}{${n(a * a)}} + \\f{y^{2}}{${n(b * b)}} = 1$.`,
      `$cos t = \\f{x}{${n(a)}}$ and $sin t = \\f{y}{${n(b)}}$. With $cos^{2} t + sin^{2} t = 1$ this gives $\\f{x^{2}}{${n(a * a)}} + \\f{y^{2}}{${n(b * b)}} = 1$.`,
    ]),
    tiles: ['satellit', 'cd'],
  };
};

const polarToCartesian: Maker = (rand) => {
  const r = int(rand, 2, 9);
  const phi = pick(rand, [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]);
  const ofX = rand() < 0.5;
  const value = r * (ofX ? Math.cos(phi * DEG) : Math.sin(phi * DEG));
  const d = precision(value);
  const answer = round(value, d);
  const tail = askTail(d);
  return {
    question: L(`Gib die ${ofX ? 'x' : 'y'}-Koordinate an${tail.de}.`, `Give the ${ofX ? 'x' : 'y'} coordinate${tail.en}.`),
    figure: [t((n) => [`r = ${n(r)}, φ = ${n(phi)}°`, `r = ${n(r)}, φ = ${n(phi)}°`])],
    answer,
    decimals: d,
    sketch: 'tocart',
    data: { r, phi, x: ofX ? 1 : 0 },
    solution: t((n) => {
      const s = `$${ofX ? 'x = r·cos φ' : 'y = r·sin φ'} = ${n(r)}·${ofX ? 'cos' : 'sin'} ${n(phi)}° ${eqSign(value, answer)} ${n(answer, 2)}$`;
      return [`${s}. Achte auf das Vorzeichen: Es hängt vom Quadranten ab.`, `${s}. Watch the sign: it depends on the quadrant.`];
    }),
    tiles: ['radar', 'leuchtturm'],
  };
};

const radiusOf: Maker = (rand, turn) => {
  const nice = turn % 2 === 0;
  const [bx, by] = nice ? pick(rand, [[3, 4], [6, 8], [5, 12], [8, 15]] as const) : [int(rand, 2, 8), int(rand, 1, 7)];
  const x = bx * (rand() < 0.5 ? -1 : 1);
  const y = by * (rand() < 0.5 ? -1 : 1);
  const value = Math.hypot(x, y);
  const d = precision(value);
  const answer = round(value, d);
  const tail = askTail(d);
  return {
    question: L(`Wie groß ist r in Polarkoordinaten${tail.de}?`, `What is r in polar coordinates${tail.en}?`),
    figure: [t((n) => [`P(${n(x)} | ${n(y)})`, `P(${n(x)} | ${n(y)})`])],
    answer,
    decimals: d,
    sketch: 'topolar',
    data: { x, y },
    solution: t((n) => [
      `$r = \\r{${paren(n, x)}^{2} + ${paren(n, y)}^{2}} = \\r{${n(x * x + y * y)}} ${eqSign(value, answer)} ${n(answer, 2)}$. r ist nie negativ.`,
      `$r = \\r{${paren(n, x)}^{2} + ${paren(n, y)}^{2}} = \\r{${n(x * x + y * y)}} ${eqSign(value, answer)} ${n(answer, 2)}$. r is never negative.`,
    ]),
    tiles: ['kompass', 'erde'],
  };
};

const angleOf: Maker = (rand, turn) => {
  const quadrant = [2, 3, 4, 2, 3, 1][turn % 6]!;
  const bx = int(rand, 1, 6);
  let by = int(rand, 1, 6);
  if (by === bx && rand() < 0.5) by = bx + 1;
  const x = quadrant === 2 || quadrant === 3 ? -bx : bx;
  const y = quadrant === 3 || quadrant === 4 ? -by : by;
  const answer = round(toPolar(x, y).phiDeg!, 1);
  return {
    question: L('Welchen Winkel φ (0° bis 360°) hat der Punkt? (auf eine Nachkommastelle)', 'What is the angle φ (0° to 360°) of the point? (to one decimal place)'),
    figure: [t((n) => [`P(${n(x)} | ${n(y)})`, `P(${n(x)} | ${n(y)})`])],
    answer,
    decimals: 1,
    unit: '°',
    sketch: 'quadrant',
    data: { x, y },
    solution: t((n) => {
      const a = round(naiveAtanDeg(x, y)!, 1);
      const shift = atanShift(x, y);
      const add = shift ? ` + ${n(shift)}° = ${n(answer, 1)}°` : '';
      const where = ['I', 'II', 'III', 'IV'][quadrant - 1]!;
      return [
        `$arctan \\f{${n(y)}}{${n(x)}} ≈ ${n(a, 1)}°$. P liegt im Quadranten ${where}, also φ ≈ ${n(a, 1)}°${add}.`,
        `$arctan \\f{${n(y)}}{${n(x)}} ≈ ${n(a, 1)}°$. P is in quadrant ${where}, so φ ≈ ${n(a, 1)}°${add}.`,
      ];
    }),
    tiles: ['geodreieck', 'kompass'],
  };
};

const petalCount: Maker = (rand, turn) => {
  const k = 2 + ((turn + int(rand, 0, 1)) % 6);
  const a = int(rand, 2, 6);
  return {
    question: L('Wie viele Blätter hat diese Rosette?', 'How many petals does this rose curve have?'),
    figure: [t((n) => [`$r = ${n(a)}·cos(${n(k)}φ)$`, `$r = ${n(a)}·cos(${n(k)}φ)$`])],
    answer: petals(k),
    decimals: 0,
    sketch: 'rose',
    data: { a, k },
    solution: t((n) => [
      `k = ${n(k)} ist ${k % 2 ? 'ungerade: k Blätter' : 'gerade: 2k Blätter'}, also ${n(petals(k))}. Bei ungeradem k wiederholen die negativen r nur die vorhandenen Blätter.`,
      `k = ${n(k)} is ${k % 2 ? 'odd: k petals' : 'even: 2k petals'}, so ${n(petals(k))}. For odd k the negative r only repeat existing petals.`,
    ]),
    tiles: ['sonnenblume', 'zielscheibe'],
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

const range: Maker = (rand) => {
  const v0 = int(rand, 10, 25);
  const al = pick(rand, [25, 30, 40, 45, 50, 60, 70]);
  const value = (v0 * v0 * Math.sin(2 * al * DEG)) / G;
  const answer = round(value, 1);
  return {
    question: L(`Ein Ball wird vom Boden aus mit v₀ = ${v0} m/s unter α = ${al}° geworfen. Wie weit fliegt er ohne Luftwiderstand (g = 9,81 m/s²), in m auf eine Nachkommastelle?`, `A ball is thrown from the ground with v₀ = ${v0} m/s at α = ${al}°. How far does it fly without air resistance (g = 9.81 m/s²), in m to one decimal place?`),
    answer,
    decimals: 1,
    unit: 'm',
    sketch: 'throw',
    data: { v0, al },
    solution: t((n) => [
      `$y(t) = 0$ ergibt $t = \\f{2v_{0}·sin α}{g}$. Damit ist die Weite $W = \\f{v_{0}^{2}·sin 2α}{g} ≈ ${n(answer, 1)}$ m.`,
      `$y(t) = 0$ gives $t = \\f{2v_{0}·sin α}{g}$. So the range is $W = \\f{v_{0}^{2}·sin 2α}{g} ≈ ${n(answer, 1)}$ m.`,
    ]),
    tiles: ['basketball', 'kugel'],
  };
};

interface DomainCase {
  figure: (n: (x: number) => string) => string[];
  right: [string, string];
  wrong: [string, string][];
  why: [string, string];
}

const domain: Maker = (rand, turn) => {
  const c = int(rand, 1, 5);
  const cases: DomainCase[] = [
    {
      figure: (n) => ['$x = t^{2}$', `$y = t^{2} + ${n(c)}$`],
      right: ['Nur der Teil mit x ≥ 0', 'Only the part with x ≥ 0'],
      wrong: [['Die ganze Gerade', 'The whole line'], ['Nur der Teil mit x ≤ 0', 'Only the part with x ≤ 0'], [`Nur der Teil mit x ≥ ${c}`, `Only the part with x ≥ ${c}`]],
      why: ['$t^{2} = x$ kann nie negativ sein. Also entsteht nur die Halbgerade mit x ≥ 0.', '$t^{2} = x$ is never negative. Only the ray with x ≥ 0 appears.'],
    },
    {
      figure: () => ['$x = sin t$', '$y = sin^{2} t$'],
      right: ['Das Stück mit −1 ≤ x ≤ 1', 'The part with −1 ≤ x ≤ 1'],
      wrong: [['Die ganze Parabel y = x²', 'The whole parabola y = x²'], ['Nur die rechte Hälfte (x ≥ 0)', 'Only the right half (x ≥ 0)'], ['Das Stück mit 0 ≤ x ≤ 2', 'The part with 0 ≤ x ≤ 2']],
      why: ['$y = x^{2}$, aber $x = sin t$ liegt immer zwischen −1 und 1.', '$y = x^{2}$, but $x = sin t$ always lies between −1 and 1.'],
    },
    {
      figure: () => ['$x = cos t$', '$y = sin t$', '0 ≤ t ≤ π/2'],
      right: ['Der Viertelkreis mit x ≥ 0 und y ≥ 0', 'The quarter circle with x ≥ 0 and y ≥ 0'],
      wrong: [['Der ganze Kreis', 'The whole circle'], ['Die obere Hälfte', 'The upper half'], ['Die linke Hälfte', 'The left half']],
      why: ['Für 0 ≤ t ≤ π/2 sind cos t und sin t nicht negativ.', 'For 0 ≤ t ≤ π/2 both cos t and sin t are not negative.'],
    },
  ];
  const which = turn % cases.length;
  const k = cases[which]!;
  const titles: [string, string][] = [['Welcher Teil der Geraden', 'Which part of the line'], ['Welcher Teil der Parabel', 'Which part of the parabola'], ['Welcher Teil des Einheitskreises', 'Which part of the unit circle']];
  const order = [0, 1, 2, 3].sort(() => rand() - 0.5);
  const all = [k.right, ...k.wrong];
  return {
    question: L(`${titles[which]![0]} wird durchlaufen?`, `${titles[which]![1]} is traced?`),
    figure: k.figure((x) => String(x)).map((s) => same(s)),
    options: order.map((i) => L(all[i]![0], all[i]![1])),
    answer: order.indexOf(0),
    sketch: 'domain',
    data: { which, c },
    solution: L(k.why[0], k.why[1]),
    tiles: ['stimmgabel', 'lautsprecher'],
  };
};

const speed: Maker = (rand) => {
  const a = int(rand, 1, 6);
  const b = int(rand, 1, 4);
  const k = int(rand, 1, 3);
  const value = Math.hypot(a, 2 * b * k);
  const answer = round(value, 2);
  return {
    question: L(`Wie groß ist das Tempo |v| zur Zeit t = ${k} s? (in m/s, auf 2 Nachkommastellen)`, `What is the speed |v| at time t = ${k} s? (in m/s, to 2 decimal places)`),
    figure: [t((n) => [`$x(t) = ${lead(n, a, 't')}$ (m)`, `$x(t) = ${lead(n, a, 't')}$ (m)`]), t((n) => [`$y(t) = ${lead(n, b, 't^{2}')}$ (m)`, `$y(t) = ${lead(n, b, 't^{2}')}$ (m)`])],
    answer,
    decimals: 2,
    unit: 'm/s',
    sketch: 'speed',
    data: { a, b, k },
    solution: t((n) => [
      `$x′ = ${n(a)}$, $y′ = ${n(2 * b)}t = ${n(2 * b * k)}$. $|v| = \\r{${n(a)}^{2} + ${n(2 * b * k)}^{2}} ≈ ${n(answer, 2)}$ m/s.`,
      `$x′ = ${n(a)}$, $y′ = ${n(2 * b)}t = ${n(2 * b * k)}$. $|v| = \\r{${n(a)}^{2} + ${n(2 * b * k)}^{2}} ≈ ${n(answer, 2)}$ m/s.`,
    ]),
    tiles: ['roboter', 'stoppuhr'],
  };
};

const slope: Maker = (rand) => {
  const c = nonzero(rand, 6);
  const k = int(rand, 1, 4) * (rand() < 0.3 ? -1 : 1);
  const value = (3 * k * k + c) / (2 * k);
  const d = precision(value);
  const answer = round(value, d);
  const tail = askTail(d);
  return {
    question: L(`Welche Steigung dy/dx hat die Tangente bei t = ${num(k, 'de')}${tail.de}?`, `What is the slope dy/dx of the tangent at t = ${num(k, 'en')}${tail.en}?`),
    figure: [t(() => ['$x = t^{2}$', '$x = t^{2}$']), t((n) => [`$y = t^{3}${signed(n, c, 't')}$`, `$y = t^{3}${signed(n, c, 't')}$`])],
    answer,
    decimals: d,
    sketch: 'slope',
    data: { c, k },
    solution: t((n) => [
      `$\\f{dy}{dx} = \\f{y′(t)}{x′(t)} = \\f{3t^{2}${signed(n, c)}}{2t}$, bei t = ${n(k)}: $\\f{${n(3 * k * k + c)}}{${n(2 * k)}} ${eqSign(value, answer)} ${n(answer, 2)}$.`,
      `$\\f{dy}{dx} = \\f{y′(t)}{x′(t)} = \\f{3t^{2}${signed(n, c)}}{2t}$, at t = ${n(k)}: $\\f{${n(3 * k * k + c)}}{${n(2 * k)}} ${eqSign(value, answer)} ${n(answer, 2)}$.`,
    ]),
    tiles: ['geodreieck', 'wagenrad'],
  };
};

const arc: Maker = (rand, turn): Draft => {
  if (turn % 2 === 0) {
    const r = int(rand, 1, 8) / 2;
    return {
      question: L('Wie lang ist ein Bogen der Zykloide (von Spitze zu Spitze)?', 'How long is one arch of the cycloid (cusp to cusp)?'),
      figure: [t((n) => [`$x = ${n(r)}·(t − sin t)$`, `$x = ${n(r)}·(t − sin t)$`]), t((n) => [`$y = ${n(r)}·(1 − cos t)$`, `$y = ${n(r)}·(1 − cos t)$`])],
      answer: 8 * r,
      decimals: 0,
      sketch: 'arc',
      data: { r, circle: 0 } as Record<string, number>,
      solution: t((n) => [
        `Das Integral $\\i{0}{2π} |v| dt$ ergibt 8r = ${n(8 * r)}. Ein Bogen ist also länger als die Strecke 2πr ≈ ${n(TAU * r, 2)} am Boden.`,
        `The integral $\\i{0}{2π} |v| dt$ gives 8r = ${n(8 * r)}. So one arch is longer than the distance 2πr ≈ ${n(TAU * r, 2)} on the ground.`,
      ]),
      tiles: ['reflektor', 'rad'],
    };
  }
  const R = int(rand, 2, 9);
  const part = pick(rand, [[1, 3], [2, 3], [1, 4], [3, 4], [1, 6]] as const);
  const angle = part[0] * (360 / part[1]);
  const value = R * angle * DEG;
  const answer = round(value, 2);
  return {
    question: L(`Wie lang ist der Kreisbogen für 0 ≤ t ≤ ${angle}° (im Bogenmaß rechnen, auf 2 Nachkommastellen)?`, `How long is the circular arc for 0 ≤ t ≤ ${angle}° (calculate in radians, to 2 decimal places)?`),
    figure: [t((n) => [`$x = ${n(R)}·cos t$, $y = ${n(R)}·sin t$`, `$x = ${n(R)}·cos t$, $y = ${n(R)}·sin t$`])],
    answer,
    decimals: 2,
    sketch: 'arc',
    data: { R, angle, circle: 1 },
    solution: t((n) => [
      `$|v| = ${n(R)}$, die Länge ist $${n(R)}·Δt$ mit Δt im Bogenmaß: $Δt = ${n(angle)}°·\\f{π}{180°} ≈ ${n(angle * DEG, 3)}$, also ≈ ${n(answer, 2)}.`,
      `$|v| = ${n(R)}$, the length is $${n(R)}·Δt$ with Δt in radians: $Δt = ${n(angle)}°·\\f{π}{180°} ≈ ${n(angle * DEG, 3)}$, so ≈ ${n(answer, 2)}.`,
    ]),
    tiles: ['uhr', 'windrad'],
  };
};

export const CURVE_NAMES: readonly Txt[] = [
  L('Kreis um den Ursprung', 'Circle about the origin'),
  L('Archimedische Spirale', 'Archimedean spiral'),
  L('Logarithmische Spirale', 'Logarithmic spiral'),
  L('Rosette', 'Rose curve'),
  L('Kardioide', 'Cardioid'),
  L('Lemniskate', 'Lemniscate'),
];

const whichCurve: Maker = (rand, turn) => {
  const want = turn % CURVE_NAMES.length;
  const a = int(rand, 2, 6);
  const k = int(rand, 2, 5);
  const formula: ((n: (x: number) => string) => string)[] = [
    (n) => `$r = ${n(a)}$`,
    (n) => `$r = ${n(a)}·φ$`,
    (n) => `$r = ${n(a)}·e^{φ/10}$`,
    (n) => `$r = ${n(a)}·cos(${n(k)}φ)$`,
    (n) => `$r = ${n(a)}·(1 + cos φ)$`,
    (n) => `$r^{2} = ${n(a * a)}·cos 2φ$`,
  ];
  const others = CURVE_NAMES.map((_, i) => i).filter((i) => i !== want).sort(() => rand() - 0.5);
  const list = [want, ...others.slice(0, 3)].sort(() => rand() - 0.5);
  const why: [string, string][] = [
    ['r ist fest: alle Punkte haben denselben Abstand.', 'r is fixed: all points have the same distance.'],
    ['r wächst gleichmäßig mit φ.', 'r grows uniformly with φ.'],
    ['r wird bei gleichem Winkelschritt mit demselben Faktor multipliziert.', 'For equal angle steps r is multiplied by the same factor.'],
    ['r schwingt mit cos(kφ) zwischen −a und a: Blätter.', 'r oscillates with cos(kφ) between −a and a: petals.'],
    ['r ist nie negativ und wird bei φ = 180° null: eine Herzform.', 'r is never negative and vanishes at φ = 180°: a heart shape.'],
    ['r² = a²·cos 2φ ist nur bei cos 2φ ≥ 0 möglich: zwei Schleifen.', 'r² = a²·cos 2φ is only possible where cos 2φ ≥ 0: two loops.'],
  ];
  return {
    question: L('Welche Kurve beschreibt diese Gleichung in Polarkoordinaten?', 'Which curve does this equation in polar coordinates describe?'),
    figure: [t((n) => [formula[want]!(n), formula[want]!(n)])],
    options: list.map((i) => CURVE_NAMES[i]!),
    answer: list.indexOf(want),
    sketch: 'whichcurve',
    data: { want, a, k },
    solution: L(`${CURVE_NAMES[want]!.de}: ${why[want]![0]}`, `${CURVE_NAMES[want]!.en}: ${why[want]![1]}`),
    tiles: ['nautilus', 'mikrofon'],
  };
};

const MAKERS: readonly Maker[] = [valueAt, equationChoice, polarToCartesian, radiusOf, angleOf, petalCount, range, domain, speed, slope, arc, whichCurve];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const turn = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, turn);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, decimals: 0, unit: '', data: {}, ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Bruch a/b, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(m\/s|km|cm|m|°)\s*$/u, '')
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
  // Halbe Einheit der letzten verlangten Stelle (mit etwas Spielraum); ganze Zahlen genau
  const tol = task.decimals === 0 ? 1e-9 : 0.51 * 10 ** -task.decimals;
  return Math.abs(x - task.answer) <= tol ? 'ok' : 'wrong';
}
