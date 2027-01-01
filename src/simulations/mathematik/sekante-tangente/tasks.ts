/**
 * Aufgaben der Ansicht „Üben“: Grundniveau und erhöhtes Niveau. Nummer und Art
 * hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';

export interface Txt {
  de: string;
  en: string;
}
type Lang = 'de' | 'en';

export const BASIC_TYPES = ['secRead', 'quotient', 'avgSpeed', 'sign', 'table', 'tanRead', 'percent', 'truth', 'interceptB'] as const;
export const ADVANCED_TYPES = ['simplify', 'derivAt', 'instSpeed', 'flatSpot', 'kink', 'tangentB', 'normal', 'angle', 'parallel', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Parabel y = a x² + b x + c oder Betrag y = a |x − s| + c. */
export type Curve = { kind: 'quad'; a: number; b: number; c: number } | { kind: 'abs'; a: number; s: number; c: number };

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. */
export type Sketch =
  | {
      kind: 'plot';
      curve?: Curve;
      x: [number, number];
      y: [number, number];
      /** Beschriftete Punkte. */
      points?: readonly { x: number; y: number; name: string }[];
      /** Geraden: Sekante (durchgezogen) oder Tangente/Normale. */
      lines?: readonly { x: number; y: number; m: number; role: 'sec' | 'tan' | 'nor' }[];
      xName?: string;
      yName?: string;
      /** Term links oben. */
      term?: Txt;
      ask?: string;
      /** Ohne Gitter und Zahlen: Die Lösung ließe sich sonst ablesen. */
      bare?: boolean;
      /** Gleiche Einheiten auf beiden Achsen: Winkel stimmen. */
      equal?: boolean;
    }
  | { kind: 'ramp'; rise: string; run: string; percent: number };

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
const n = (x: number, l: Lang, d = 3) => formatNumber(x, l, { decimals: d });
/** Negative Zahl in Klammern. */
const q = (x: number, l: Lang) => (x < 0 ? `(${n(x, l)})` : n(x, l));
const mul = (l: Lang) => (l === 'de' ? '·' : '×');
const div = (l: Lang) => (l === 'de' ? ':' : '÷');
const pt = (x: number, y: number, l: Lang) => (l === 'de' ? `(${n(x, l)} | ${n(y, l)})` : `(${n(x, l)}, ${n(y, l)})`);
const NONE = T('', '');

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;

/** Term ax² + bx + c mit üblicher Schreibweise; `v` ist der Name der Veränderlichen. */
export function quadText(a: number, b: number, c: number, l: Lang, v = 'x'): string {
  const parts: [number, string][] = [
    [a, `${v}²`],
    [b, v],
    [c, ''],
  ];
  let out = '';
  for (const [k, name] of parts) {
    if (k === 0) continue;
    const abs = Math.abs(k);
    const num = abs === 1 && name ? '' : n(abs, l);
    out += out ? ` ${k < 0 ? '−' : '+'} ${num}${name}` : `${k < 0 ? '−' : ''}${num}${name}`;
  }
  return out || '0';
}
const quadAt = (a: number, b: number, c: number, x: number) => a * x * x + b * x + c;

/** Ausschnitt um die wichtigen Punkte, der Ursprung ist immer dabei. */
function frame(xs: readonly number[], ys: readonly number[]): { x: [number, number]; y: [number, number] } {
  const x0 = Math.min(0, ...xs);
  const x1 = Math.max(0, ...xs);
  const y0 = Math.min(0, ...ys);
  const y1 = Math.max(0, ...ys);
  const px = Math.max(1, (x1 - x0) * 0.28);
  const py = Math.max(1, (y1 - y0) * 0.22);
  return { x: [x0 - px, x1 + px], y: [y0 - py, y1 + py] };
}

const claims = (list: readonly [string, string, boolean, string, string][]) => list;

export const BASIC_CLAIMS = claims([
  ['Die Sekante geht durch zwei Punkte des Graphen.', 'The secant passes through two points of the graph.', true, 'Genau so ist sie festgelegt: durch P und Q.', 'That is its definition: through P and Q.'],
  ['Die Steigung der Sekante ist die mittlere Änderungsrate.', 'The slope of the secant is the average rate of change.', true, 'Δy : Δx gibt die Änderung im Mittel an.', 'Δy ÷ Δx is the change on average.'],
  ['Im Differenzenquotienten darf man h = 0 einsetzen.', 'You may put h = 0 into the difference quotient.', false, 'Dann stünde 0 : 0 da. Man lässt h nur gegen 0 gehen.', 'That would give 0 ÷ 0. We only let h tend to 0.'],
  ['Die Tangente darf den Graphen an einer anderen Stelle schneiden.', 'The tangent may cross the graph somewhere else.', true, 'Sie muss nur in P dieselbe Richtung wie der Graph haben.', 'It only has to match the direction of the graph at P.'],
  ['Der Tacho zeigt die mittlere Geschwindigkeit der ganzen Fahrt.', 'The speedometer shows the average speed of the whole trip.', false, 'Er zeigt die momentane Geschwindigkeit, also die Steigung der Tangente.', 'It shows the instantaneous speed, the slope of the tangent.'],
  ['Fällt der Graph in P, so ist die Steigung der Tangente negativ.', 'If the graph falls at P, the slope of the tangent is negative.', true, 'Nach rechts geht es abwärts, also m < 0.', 'Going right means going down, so m < 0.'],
  ['Bei einer Geraden sind Sekante und Tangente gleich.', 'For a straight line, secant and tangent are the same.', true, 'Jede Sekante ist die Gerade selbst.', 'Every secant is the line itself.'],
  ['Der Abstand h muss immer positiv sein.', 'The distance h must always be positive.', false, 'Mit h < 0 liegt Q links von P. Auch das muss man betrachten.', 'With h < 0, Q lies to the left of P. That side matters too.'],
]);

export const ADVANCED_CLAIMS = claims([
  ['Ist ein Graph ohne Sprung, hat er überall eine Tangente.', 'If a graph has no jump, it has a tangent everywhere.', false, 'Gegenbeispiel: |x| hat bei 0 einen Knick.', 'Counterexample: |x| has a kink at 0.'],
  ['Hat f in x₀ eine Ableitung, so hat der Graph dort keinen Sprung.', 'If f has a derivative at x₀, the graph has no jump there.', true, 'Differenzierbare Funktionen sind stetig.', 'Differentiable functions are continuous.'],
  ['Tangente und Normale stehen senkrecht aufeinander.', 'Tangent and normal are perpendicular.', true, 'Für m ≠ 0 gilt m · mₙ = −1.', 'For m ≠ 0 we have m · mₙ = −1.'],
  ['Ist f′(x₀) = 0, so ist die Tangente waagrecht.', 'If f′(x₀) = 0, the tangent is horizontal.', true, 'Steigung 0 bedeutet waagrecht.', 'Slope 0 means horizontal.'],
  ['Für f(x) = x² gilt m = 2x₀ + h, also f′(x₀) = 2x₀ + h.', 'For f(x) = x² we have m = 2x₀ + h, so f′(x₀) = 2x₀ + h.', false, 'Im Grenzwert verschwindet h: f′(x₀) = 2x₀.', 'In the limit h vanishes: f′(x₀) = 2x₀.'],
  ['Eine Steigung von 100 % bedeutet 90°.', 'A gradient of 100% means 90°.', false, '100 % heißt m = 1, also 45°.', '100% means m = 1, so 45°.'],
  ['Bei Parabeln ist die Sekantensteigung über [a; b] gleich der Tangentensteigung in der Mitte.', 'For parabolas, the secant slope over [a, b] equals the tangent slope at the midpoint.', true, 'Für x² ist beides a + b.', 'For x² both are a + b.'],
  ['f(x) = ∛x hat bei 0 die Ableitung 0.', 'f(x) = ∛x has derivative 0 at 0.', false, 'Dort wächst der Differenzenquotient über jede Grenze, die Tangente ist senkrecht.', 'There the difference quotient grows without bound; the tangent is vertical.'],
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
    hint: T('Stell dir P, Q und die Gerade am Graphen vor.', 'Picture P, Q and the line on the graph.'),
    sketch: {
      kind: 'plot',
      curve: { kind: 'quad', a: 0.5, b: 0, c: 0.5 },
      x: [-2.5, 3.5],
      y: [-1, 5],
      points: [
        { x: 1, y: 1, name: 'P' },
        { x: 2.5, y: 3.625, name: 'Q' },
      ],
      lines: [
        { x: 1, y: 1, m: 1.75, role: 'sec' },
        { x: 1, y: 1, m: 1, role: 'tan' },
      ],
    },
  };
}

/** Parabel durch zwei ganzzahlige Punkte für Ableseaufgaben. */
const READ: readonly { a: number; b: number; c: number; p: number; q: number }[] = [
  { a: 0.5, b: 0, c: 0, p: 0, q: 4 },
  { a: 0.5, b: 0, c: -1, p: -2, q: 4 },
  { a: 1, b: 0, c: -2, p: -1, q: 2 },
  { a: -0.5, b: 0, c: 5, p: 0, q: 2 },
  { a: 1, b: -2, c: 0, p: 0, q: 3 },
  { a: -1, b: 2, c: 3, p: 1, q: 3 },
  { a: 0.5, b: -1, c: 1, p: 0, q: 4 },
  { a: -0.5, b: 1, c: 2, p: -2, q: 2 },
];

const builders: Record<TaskType, (r: Rnd) => Built> = {
  secRead: (r) => {
    const t = pick(r, READ);
    const yp = quadAt(t.a, t.b, t.c, t.p);
    const yq = quadAt(t.a, t.b, t.c, t.q);
    const m = (yq - yp) / (t.q - t.p);
    return {
      question: T('Lies P und Q ab. Wie groß ist die Steigung m der Sekante?', 'Read off P and Q. What is the slope m of the secant?'),
      answer: m,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `P${pt(t.p, yp, l)}, Q${pt(t.q, yq, l)}: m = (${n(yq, l)} − ${q(yp, l)}) ${div(l)} (${n(t.q, l)} − ${q(t.p, l)}) = ${n(yq - yp, l)} ${div(l)} ${n(t.q - t.p, l)} = ${n(m, l)}`),
      hint: T('m = Höhenunterschied durch Abstand nach rechts.', 'm = difference in height over distance to the right.'),
      sketch: {
        kind: 'plot',
        curve: { kind: 'quad', a: t.a, b: t.b, c: t.c },
        ...frame([t.p, t.q], [yp, yq]),
        points: [
          { x: t.p, y: yp, name: 'P' },
          { x: t.q, y: yq, name: 'Q' },
        ],
        lines: [{ x: t.p, y: yp, m, role: 'sec' }],
        ask: 'm = ?',
      },
    };
  },
  quotient: (r) => {
    const a = pick(r, [1, 2, 0.5]);
    const x0 = pick(r, [1, 2, 3, -1]);
    const h = pick(r, [1, 0.5, 2, 0.1, -1]);
    const y0 = a * x0 * x0;
    const y1 = a * (x0 + h) ** 2;
    const m = a * (2 * x0 + h);
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${quadText(a, 0, 0, l)}. Berechne den Differenzenquotienten für x₀ = ${n(x0, l)} und h = ${n(h, l)}.` : `f(x) = ${quadText(a, 0, 0, l)}. Work out the difference quotient for x₀ = ${n(x0, l)} and h = ${n(h, l)}.`)),
      answer: m,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `m = (f(${n(x0 + h, l)}) − f(${n(x0, l)})) ${div(l)} ${q(h, l)} = (${n(y1, l)} − ${n(y0, l)}) ${div(l)} ${q(h, l)} = ${n(y1 - y0, l)} ${div(l)} ${q(h, l)} = ${n(m, l)}`),
      hint: T('m = (f(x₀ + h) − f(x₀)) : h', 'm = (f(x₀ + h) − f(x₀)) ÷ h'),
      sketch: {
        kind: 'plot',
        curve: { kind: 'quad', a, b: 0, c: 0 },
        ...frame([x0, x0 + h], [y0, y1]),
        points: [
          { x: x0, y: y0, name: 'P' },
          { x: x0 + h, y: y1, name: Math.abs(h) < 0.3 ? '' : 'Q' },
        ],
        lines: [{ x: x0, y: y0, m, role: 'sec' }],
        term: both((l) => `f(x) = ${quadText(a, 0, 0, l)}`),
      },
    };
  },
  avgSpeed: (r) => {
    const c = pick(r, [
      { de: 'Ein Radfahrer', en: 'A cyclist', t0: 10, t1: 30, s0: 40, s1: 180 },
      { de: 'Eine Läuferin', en: 'A runner', t0: 5, t1: 25, s0: 20, s1: 110 },
      { de: 'Ein Zug', en: 'A train', t0: 20, t1: 60, s0: 200, s1: 1400 },
      { de: 'Eine Schnecke', en: 'A snail', t0: 100, t1: 400, s0: 0.1, s1: 0.7 },
      { de: 'Ein Ruderboot', en: 'A rowing boat', t0: 15, t1: 55, s0: 30, s1: 210 },
    ]);
    const v = (c.s1 - c.s0) / (c.t1 - c.t0);
    return {
      question: both((l) =>
        l === 'de'
          ? `${c.de} ist nach ${n(c.t0, l)} s bei ${n(c.s0, l)} m und nach ${n(c.t1, l)} s bei ${n(c.s1, l)} m. Wie groß ist die Durchschnittsgeschwindigkeit dazwischen?`
          : `${c.en} is at ${n(c.s0, l)} m after ${n(c.t0, l)} s and at ${n(c.s1, l)} m after ${n(c.t1, l)} s. What is the average speed in between?`,
      ),
      answer: v,
      tolerance: Math.max(1e-6, v * 0.004),
      unit: T('m/s', 'm/s'),
      solution: both((l) => `Δs ${div(l)} Δt = (${n(c.s1, l)} m − ${n(c.s0, l)} m) ${div(l)} (${n(c.t1, l)} s − ${n(c.t0, l)} s) = ${n(c.s1 - c.s0, l)} m ${div(l)} ${n(c.t1 - c.t0, l)} s = ${n(v, l, 4)} m/s`),
      hint: T('Zurückgelegter Weg durch vergangene Zeit.', 'Distance covered over time elapsed.'),
      sketch: {
        kind: 'plot',
        ...frame([c.t1], [c.s1]),
        points: [
          { x: c.t0, y: c.s0, name: '' },
          { x: c.t1, y: c.s1, name: '' },
        ],
        lines: [{ x: c.t0, y: c.s0, m: v, role: 'sec' }],
        xName: 't in s',
        yName: 's in m',
      },
    };
  },
  sign: (r) => {
    const c = pick(r, [
      { a: 0.5, x: -2 },
      { a: 0.5, x: 2 },
      { a: 0.5, x: 0 },
      { a: -0.5, x: -2 },
      { a: -0.5, x: 2 },
      { a: -0.5, x: 0 },
    ]);
    const m = 2 * c.a * c.x;
    const off = c.a > 0 ? 0 : 4;
    const y = c.a * c.x * c.x + off;
    return {
      question: T('Wie ist die Steigung der Tangente im Punkt P?', 'What is the slope of the tangent at point P like?'),
      choices: [T('positiv', 'positive'), T('null', 'zero'), T('negativ', 'negative')],
      answer: m > 0 ? 1 : m === 0 ? 2 : 3,
      tolerance: 0,
      unit: NONE,
      solution: m > 0 ? T('Der Graph steigt in P, also ist m > 0.', 'The graph rises at P, so m > 0.') : m < 0 ? T('Der Graph fällt in P, also ist m < 0.', 'The graph falls at P, so m < 0.') : T('P ist der Scheitel, die Tangente ist waagrecht: m = 0.', 'P is the vertex, the tangent is horizontal: m = 0.'),
      hint: T('Geh von links nach rechts: aufwärts, eben oder abwärts?', 'Go from left to right: up, level or down?'),
      sketch: { kind: 'plot', curve: { kind: 'quad', a: c.a, b: 0, c: off }, x: [-4, 4], y: [-1, 5], points: [{ x: c.x, y, name: 'P' }] },
    };
  },
  table: (r) => {
    const a = pick(r, [1, 2, 3, -1]);
    const x0 = pick(r, [1, 2, 3, -2, 4]);
    const m = 2 * a * x0;
    const hs = [1, 0.1, 0.01, 0.001];
    return {
      question: both((l) => {
        const list = hs.map((h) => n(m + a * h, l)).join('; ');
        return l === 'de'
          ? `Für h = ${hs.map((h) => n(h, l)).join('; ')} ergibt der Differenzenquotient ${list}. Welcher Zahl nähert er sich?`
          : `For h = ${hs.map((h) => n(h, l)).join('; ')} the difference quotient is ${list}. Which number does it approach?`;
      }),
      answer: m,
      tolerance: 0.0004,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `Der Unterschied zu ${n(m, l)} wird mit h immer kleiner. Grenzwert: ${n(m, l)}` : `The difference from ${n(m, l)} shrinks with h. Limit: ${n(m, l)}`)),
      hint: T('Wie ginge die Zahlenreihe für h = 0,0001 weiter?', 'How would the list go on for h = 0.0001?'),
      sketch: {
        kind: 'plot',
        x: [-0.25, 1.3],
        y: [Math.min(0, m, m + a) - 1, Math.max(0, m, m + a) + 1],
        points: hs.map((h) => ({ x: h, y: m + a * h, name: '' })),
        xName: 'h',
        yName: 'm',
      },
    };
  },
  tanRead: (r) => {
    const c = pick(r, [
      { a: 0.25, x: 2 },
      { a: 0.25, x: 4 },
      { a: 0.25, x: -2 },
      { a: 0.5, x: 1 },
      { a: 0.5, x: 2 },
      { a: 0.5, x: -1 },
      { a: 0.125, x: 4 },
      { a: 0.25, x: -4 },
      { a: 0.25, x: 6 },
    ]);
    const m = 2 * c.a * c.x;
    const y = c.a * c.x * c.x;
    return {
      question: T('Die Tangente in P ist eingezeichnet. Lies ihre Steigung f′(x₀) ab.', 'The tangent at P is drawn. Read off its slope f′(x₀).'),
      answer: m,
      tolerance: 0.051,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `Steigungsdreieck: 2 nach rechts, ${n(Math.abs(2 * m), l)} nach ${m > 0 ? 'oben' : 'unten'}. m = ${n(2 * m, l)} : 2 = ${n(m, l)}` : `Slope triangle: 2 to the right, ${n(Math.abs(2 * m), l)} ${m > 0 ? 'up' : 'down'}. m = ${n(2 * m, l)} ÷ 2 = ${n(m, l)}`)),
      hint: T('Zeichne ein Steigungsdreieck an die Tangente.', 'Draw a slope triangle on the tangent.'),
      sketch: {
        kind: 'plot', equal: true,
        curve: { kind: 'quad', a: c.a, b: 0, c: 0 },
        ...frame([c.x, c.x > 0 ? c.x + 1 : c.x - 1], [y, -2]),
        points: [{ x: c.x, y, name: 'P' }],
        lines: [{ x: c.x, y, m, role: 'tan' }],
      },
    };
  },
  percent: (r) => {
    const run = pick(r, [50, 80, 200, 250, 400, 500]);
    const p = pick(r, [5, 6, 8, 10, 12, 15, 18]);
    const rise = (run * p) / 100;
    return {
      question: both((l) => (l === 'de' ? `Eine Straße steigt auf ${run} m (waagrecht gemessen) um ${n(rise, l)} m. Wie groß ist die mittlere Steigung in Prozent?` : `A road rises ${n(rise, l)} m over ${run} m (measured horizontally). What is the average gradient in percent?`)),
      answer: p,
      tolerance: 0.051,
      unit: T('%', '%'),
      solution: both((l) => `m = ${n(rise, l)} m ${div(l)} ${run} m = ${n(p / 100, l)} = ${n(p, l)}${l === 'de' ? ' %' : '%'}`),
      hint: T('Höhe durch waagrechte Strecke, dann mal 100 %.', 'Height over horizontal distance, then times 100%.'),
      sketch: { kind: 'ramp', rise: `${rise} m`, run: `${run} m`, percent: p },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),
  interceptB: (r) => {
    const m = pick(r, [2, 3, -1, -2, 0.5, 4]);
    const x0 = pick(r, [1, 2, 3, -1, -2]);
    const b = pick(r, [-5, -3, -2, -1, 1, 2, 4]);
    const y0 = m * x0 + b;
    return {
      question: both((l) => (l === 'de' ? `Eine Tangente berührt den Graphen in P${pt(x0, y0, l)} und hat die Steigung ${n(m, l)}. Wie groß ist b in y = mx + b?` : `A tangent touches the graph at P${pt(x0, y0, l)} and has slope ${n(m, l)}. What is b in y = mx + b?`)),
      answer: b,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `b = y₀ − m ${mul(l)} x₀ = ${n(y0, l)} − ${q(m, l)} ${mul(l)} ${q(x0, l)} = ${n(b, l)}`),
      hint: T('Setze P in y = mx + b ein.', 'Put P into y = mx + b.'),
      sketch: { kind: 'plot', bare: true, ...frame([x0], [y0, b]), points: [{ x: x0, y: y0, name: 'P' }], lines: [{ x: x0, y: y0, m, role: 'tan' }], ask: 'b = ?' },
    };
  },

  simplify: (r) => {
    const a = pick(r, [1, 2, 3, 4]);
    const b = pick(r, [0, 1, 3, 5]);
    const lin = (l: Lang, h: string, withB = true) => `${n(2 * a, l)}x₀${withB && b ? ` + ${n(b, l)}` : ''}${h}`;
    const ah = (l: Lang) => ` + ${a === 1 ? '' : n(a, l)}h`;
    const right = both((l) => lin(l, ah(l)));
    const wrong = [both((l) => lin(l, '')), both((l) => `${n(2 * a, l)}x₀h${b ? ` + ${b === 1 ? '' : n(b, l)}h` : ''} + ${a === 1 ? '' : n(a, l)}h²`), both((l) => `${a === 1 ? '' : n(a, l)}x₀${b ? ` + ${n(b, l)}` : ''}${ah(l)}`)];
    const at = Math.floor(r() * 4);
    const choices = [...wrong];
    choices.splice(at, 0, right);
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${quadText(a, b, 0, l)}. Was bleibt vom Differenzenquotienten nach dem Kürzen durch h übrig?` : `f(x) = ${quadText(a, b, 0, l)}. What is left of the difference quotient after cancelling h?`)),
      choices,
      answer: at + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `(${n(2 * a, l)}x₀h + ${a === 1 ? '' : n(a, l)}h²${b ? ` + ${b === 1 ? '' : n(b, l)}h` : ''}) ${div(l)} h = ${lin(l, ah(l))}`),
      hint: T('Multipliziere (x₀ + h)² aus. x₀² fällt weg, in jedem Rest steckt ein h.', 'Expand (x₀ + h)². x₀² cancels, every remaining part contains h.'),
      sketch: {
        kind: 'plot',
        curve: { kind: 'quad', a, b, c: 0 },
        x: [-2.2, 2.4],
        y: [-1.5, quadAt(a, b, 0, 1.3)],
        points: [
          { x: 0.4, y: quadAt(a, b, 0, 0.4), name: 'P' },
          { x: 1.1, y: quadAt(a, b, 0, 1.1), name: 'Q' },
        ],
        lines: [{ x: 0.4, y: quadAt(a, b, 0, 0.4), m: 2 * a * 0.4 + b + a * 0.7, role: 'sec' }],
        term: both((l) => `f(x) = ${quadText(a, b, 0, l)}`),
      },
    };
  },
  derivAt: (r) => {
    const a = pick(r, [1, 2, 3, -1, 0.5]);
    const b = pick(r, [0, 2, -3, 4, -1]);
    const c = pick(r, [0, 1, -2]);
    const x0 = pick(r, [1, 2, 3, -1, -2]);
    const m = 2 * a * x0 + b;
    const y0 = quadAt(a, b, c, x0);
    return {
      question: both((l) => (l === 'de' ? `Bestimme f′(${n(x0, l)}) für f(x) = ${quadText(a, b, c, l)}.` : `Find f′(${n(x0, l)}) for f(x) = ${quadText(a, b, c, l)}.`)),
      answer: m,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `f′(x) = ${quadText(0, 2 * a, b, l)}, f′(${n(x0, l)}) = ${n(2 * a, l)} ${mul(l)} ${q(x0, l)}${b ? ` ${b < 0 ? '−' : '+'} ${n(Math.abs(b), l)}` : ''} = ${n(m, l)}`),
      hint: T('Mit der h-Methode: a · x² hat die Ableitung 2a · x₀, b · x hat die Ableitung b.', 'By first principles: a · x² has derivative 2a · x₀, b · x has derivative b.'),
      sketch: { kind: 'plot', bare: true, curve: { kind: 'quad', a, b, c }, ...frame([x0], [y0, c]), points: [{ x: x0, y: y0, name: 'P' }], lines: [{ x: x0, y: y0, m, role: 'tan' }], term: both((l) => `f(x) = ${quadText(a, b, c, l)}`) },
    };
  },
  instSpeed: (r) => {
    const a = pick(r, [0.5, 1, 1.5, 2]);
    const b = pick(r, [0, 2, 5]);
    const t0 = pick(r, [2, 3, 4, 6]);
    const v = 2 * a * t0 + b;
    const s0 = quadAt(a, b, 0, t0);
    return {
      question: both((l) => (l === 'de' ? `Ein Schlitten legt den Weg s(t) = ${quadText(a, b, 0, l, 't')} zurück (s in m, t in s). Wie schnell ist er genau bei t = ${t0} s?` : `A sledge covers the distance s(t) = ${quadText(a, b, 0, l, 't')} (s in m, t in s). How fast is it exactly at t = ${t0} s?`)),
      answer: v,
      tolerance: 0.006,
      unit: T('m/s', 'm/s'),
      solution: both((l) => `v(t) = s′(t) = ${quadText(0, 2 * a, b, l, 't')}, v(${t0} s) = ${n(2 * a, l)} ${mul(l)} ${t0}${b ? ` + ${b}` : ''} = ${n(v, l)} m/s`),
      hint: T('Gesucht ist die Steigung der Tangente, nicht s : t.', 'You need the slope of the tangent, not s ÷ t.'),
      sketch: { kind: 'plot', bare: true, curve: { kind: 'quad', a, b, c: 0 }, x: [-0.6, t0 * 1.5], y: [-s0 * 0.15, s0 * 1.9], points: [{ x: t0, y: s0, name: 'P' }], lines: [{ x: t0, y: s0, m: v, role: 'tan' }], xName: 't in s', yName: 's in m' },
    };
  },
  flatSpot: (r) => {
    const a = pick(r, [1, 0.5, -1, 2]);
    const x0 = pick(r, [1, 2, 3, -1, -2, 1.5]);
    const c = pick(r, [0, 1, -1]);
    const b = -2 * a * x0;
    const y0 = quadAt(a, b, c, x0);
    return {
      question: both((l) => (l === 'de' ? `An welcher Stelle x hat der Graph von f(x) = ${quadText(a, b, c, l)} eine waagrechte Tangente?` : `At which x does the graph of f(x) = ${quadText(a, b, c, l)} have a horizontal tangent?`)),
      answer: x0,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `f′(x) = ${quadText(0, 2 * a, b, l)} = 0, ${l === 'de' ? 'also' : 'so'} x = ${n(-b, l)} ${div(l)} ${q(2 * a, l)} = ${n(x0, l)}`),
      hint: T('Waagrecht heißt: f′(x) = 0.', 'Horizontal means f′(x) = 0.'),
      sketch: { kind: 'plot', bare: true, curve: { kind: 'quad', a, b, c }, ...frame([x0 - 1, x0 + 1], [y0, y0 + 2 * Math.sign(a), c]), term: both((l) => `f(x) = ${quadText(a, b, c, l)}`), ask: 'x = ?' },
    };
  },
  kink: (r) => {
    const a = pick(r, [1, 2, 3, 0.5]);
    const s = pick(r, [0, 1, 2, -1]);
    const left = r() < 0.5;
    const m = left ? -a : a;
    const term = (l: Lang) => `${a === 1 ? '' : `${n(a, l)} ${mul(l)} `}|x${s ? ` ${s > 0 ? '−' : '+'} ${Math.abs(s)}` : ''}|`;
    return {
      question: both((l) =>
        l === 'de'
          ? `f(x) = ${term(l)}. Welchen Grenzwert hat der Differenzenquotient an der Stelle x₀ = ${n(s, l)} von ${left ? 'links' : 'rechts'}?`
          : `f(x) = ${term(l)}. What is the limit of the difference quotient at x₀ = ${n(s, l)} from the ${left ? 'left' : 'right'}?`,
      ),
      answer: m,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) =>
        l === 'de'
          ? `${left ? 'Links' : 'Rechts'} vom Knick ist der Graph eine Gerade mit Steigung ${n(m, l)}. Auf der anderen Seite ist sie ${n(-m, l)}: keine Ableitung bei ${n(s, l)}.`
          : `To the ${left ? 'left' : 'right'} of the kink the graph is a line with slope ${n(m, l)}. On the other side it is ${n(-m, l)}: no derivative at ${n(s, l)}.`,
      ),
      hint: T('Welche Steigung hat der Graph auf dieser Seite?', 'What slope does the graph have on that side?'),
      sketch: { kind: 'plot', curve: { kind: 'abs', a, s, c: 0 }, x: [s - 2.6, s + 2.6], y: [-0.8, Math.max(2.4, a * 2)], points: [{ x: s, y: 0, name: 'P' }], term: both((l) => `f(x) = ${term(l)}`) },
    };
  },
  tangentB: (r) => {
    const a = pick(r, [1, 2, 0.5, -1]);
    const c = pick(r, [0, 1, 3, -2]);
    const x0 = pick(r, [1, 2, 3, -1, -2]);
    const m = 2 * a * x0;
    const y0 = quadAt(a, 0, c, x0);
    const b = y0 - m * x0;
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${quadText(a, 0, c, l)}. Die Tangente an der Stelle x₀ = ${n(x0, l)} ist y = mx + b. Wie groß ist b?` : `f(x) = ${quadText(a, 0, c, l)}. The tangent at x₀ = ${n(x0, l)} is y = mx + b. What is b?`)),
      answer: b,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `f(${n(x0, l)}) = ${n(y0, l)}, m = f′(${n(x0, l)}) = ${n(m, l)}, b = ${n(y0, l)} − ${q(m, l)} ${mul(l)} ${q(x0, l)} = ${n(b, l)}`),
      hint: T('Erst Punkt und Steigung, dann b = y₀ − m · x₀.', 'First point and slope, then b = y₀ − m · x₀.'),
      sketch: { kind: 'plot', bare: true, curve: { kind: 'quad', a, b: 0, c }, ...frame([x0], [y0, b]), points: [{ x: x0, y: y0, name: 'P' }], lines: [{ x: x0, y: y0, m, role: 'tan' }], ask: 'b = ?' },
    };
  },
  normal: (r) => {
    const m = pick(r, [2, 4, -2, 0.5, -0.5, 5, -4, 0.25, 1]);
    const a = m / 2;
    const mn = -1 / m;
    return {
      question: both((l) => (l === 'de' ? `Die Tangente in P hat die Steigung m = ${n(m, l)}. Welche Steigung hat die Normale?` : `The tangent at P has slope m = ${n(m, l)}. What is the slope of the normal?`)),
      answer: mn,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `mₙ = −1 ${div(l)} m = −1 ${div(l)} ${q(m, l)} = ${n(mn, l)}`),
      hint: T('Für senkrechte Geraden gilt m · mₙ = −1.', 'For perpendicular lines m · mₙ = −1.'),
      sketch: {
        kind: 'plot', equal: true, bare: true,
        curve: { kind: 'quad', a, b: 0, c: 0 },
        x: [-2.5, 3.5],
        y: [Math.min(-1, a) - 1.2, Math.max(1, a) + 1.2],
        points: [{ x: 1, y: a, name: 'P' }],
        lines: [
          { x: 1, y: a, m, role: 'tan' },
          { x: 1, y: a, m: mn, role: 'nor' },
        ],
      },
    };
  },
  angle: (r) => {
    const a = pick(r, [0.5, 1, 0.25, 1.5]);
    const x0 = pick(r, [0.5, 1, 2]);
    const m = 2 * a * x0;
    const deg = (Math.atan(m) * 180) / Math.PI;
    const y0 = a * x0 * x0;
    return {
      question: both((l) => (l === 'de' ? `f(x) = ${quadText(a, 0, 0, l)}. Unter welchem Winkel steigt der Graph an der Stelle x₀ = ${n(x0, l)}? Runde auf ganze Grad.` : `f(x) = ${quadText(a, 0, 0, l)}. At what angle does the graph rise at x₀ = ${n(x0, l)}? Round to whole degrees.`)),
      answer: Math.round(deg),
      tolerance: 0.6,
      unit: T('°', '°'),
      solution: both((l) => `m = f′(${n(x0, l)}) = ${n(m, l)}, tan α = m, α = tan⁻¹(${n(m, l)}) ${Math.abs(deg - Math.round(deg)) < 1e-9 ? '=' : '≈'} ${n(deg, l, 1)}°`),
      hint: T('Erst f′(x₀), dann die Umkehrtaste tan⁻¹.', 'First f′(x₀), then the tan⁻¹ key.'),
      sketch: { kind: 'plot', equal: true, curve: { kind: 'quad', a, b: 0, c: 0 }, ...frame([x0, -1], [y0 + 1]), points: [{ x: x0, y: y0, name: 'P' }], lines: [{ x: x0, y: y0, m, role: 'tan' }], ask: 'α = ?' },
    };
  },
  parallel: (r) => {
    const a = pick(r, [1, 2, 0.5]);
    const x0 = pick(r, [1, 2, 3, -1, -2]);
    const b = pick(r, [0, 1, -2]);
    const k = 2 * a * x0 + b;
    const y0 = quadAt(a, b, 0, x0);
    return {
      question: both((l) => (l === 'de' ? `An welcher Stelle x ist die Tangente an f(x) = ${quadText(a, b, 0, l)} parallel zur Geraden y = ${quadText(0, k, 1, l)}?` : `At which x is the tangent to f(x) = ${quadText(a, b, 0, l)} parallel to the line y = ${quadText(0, k, 1, l)}?`)),
      answer: x0,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `f′(x) = ${quadText(0, 2 * a, b, l)} = ${n(k, l)}, ${l === 'de' ? 'also' : 'so'} ${n(2 * a, l) === '1' ? '' : n(2 * a, l)}x = ${n(k - b, l)}${2 * a === 1 ? '' : `, x = ${n(x0, l)}`}`),
      hint: T('Parallel heißt: gleiche Steigung.', 'Parallel means equal slope.'),
      sketch: { kind: 'plot', curve: { kind: 'quad', a, b, c: 0 }, ...frame([x0, 1, -1], [y0, 2]), lines: [{ x: 0, y: 1, m: k, role: 'sec' }], ask: 'x = ?' },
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

/** Zahl lesen, auch mit Bruch, Einheit und „m = …“: „−1/2“, „0,87“, „x = 3“, „12 %“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/(°|%|grad|m\/s)$/i, '');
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
