/** Rechenlogik der neuen Ansichten: Torwinkel, rutschende Leiter, Balken, Rechnen in Schritten. */
import { angleAt, type Point } from './model';
import { num, type Lang } from '../../../sim-core/math';

export type Two = readonly [string, string];

/* ───── Torwinkel ───── */

/** Halbe Breite des Kleinfeldtors in m (5 m breit). */
export const GOAL = 2.5;
export const POSTS: readonly [Point, Point] = [[-GOAL, 0], [GOAL, 0]];

/** Kreis durch beide Pfosten und den Ball (Torlinie y = 0, Ball bei y > 0). */
export function goalCircle(x: number, y: number): { k: number; r: number; gamma: number } {
  const k = (x * x + y * y - GOAL * GOAL) / (2 * y);
  return { k, r: Math.hypot(GOAL, k), gamma: angleAt([x, y], POSTS[0], POSTS[1]) };
}

/** Punkt auf demselben Bogen: u = 0 linker Pfosten, u = 1 rechter Pfosten. */
export function onArc(k: number, u: number): Point {
  const r = Math.hypot(GOAL, k);
  // Winkel der Pfosten von M aus; der Bogen läuft über den höchsten Punkt (Feldseite)
  const end = Math.atan2(-k, GOAL);
  const a = Math.PI - end + (2 * end - Math.PI) * u;
  return [r * Math.cos(a), k + r * Math.sin(a)];
}

/** Lage u eines Punkts auf dem Bogen (Umkehrung von `onArc`). */
export function arcPos(k: number, p: Point): number {
  const end = Math.atan2(-k, GOAL);
  let a = Math.atan2(p[1] - k, p[0]);
  // Liegt der Mittelpunkt im Feld, reicht der Bogen links unter die Waagerechte durch M
  if (a < -Math.PI / 2) a += 2 * Math.PI;
  return (a - (Math.PI - end)) / (2 * end - Math.PI);
}

/* ───── Rutschende Leiter ───── */

export const LADDER = 4;
/** Fuß x m von der Wand: Höhe an der Wand und Mitte der Leiter. */
export function ladder(x: number): { h: number; mid: Point } {
  const h = Math.sqrt(Math.max(0, LADDER * LADDER - x * x));
  return { h, mid: [x / 2, h / 2] };
}

/* ───── Balken ───── */

export function beam(d: number, b: number): { h: number; area: number; log: number; share: number } {
  const h = Math.sqrt(Math.max(0, d * d - b * b));
  const log = (Math.PI * d * d) / 4;
  return { h, area: b * h, log, share: (b * h) / log };
}

/* ───── Figuren (Rechnen in Schritten und Übungen) ───── */

export type Fig =
  | {
      kind: 'thales';
      /** Winkel BMC in Grad (Lage von C auf dem Kreis). */
      phi: number;
      at?: { A?: string; B?: string; C?: string; ACM?: string; AMC?: string; CMB?: string };
      radius?: boolean;
      sides?: { a?: string; b?: string; c?: string };
      /** Abstand von C zu M in Radien (1 = auf dem Kreis). */
      off?: number;
      right?: boolean;
      /** Nur Strecke AB mit dem Kreis, ohne C. */
      noC?: boolean;
    }
  | { kind: 'chord'; half: number; phi: number; C?: string; M?: string; radius?: boolean }
  | { kind: 'tangent'; k: number; r?: string; d?: string; t?: string; P?: string; O?: string }
  | { kind: 'rect'; k: number; b?: string; h?: string; d?: string }
  | { kind: 'ladder'; k: number; len: string; mid?: string }
  | { kind: 'coords'; r: number; pts: readonly (readonly [number, number, string])[] };

export interface Step {
  title: Two;
  line: (l: Lang) => string;
  spoil?: boolean;
}

export interface Solve {
  name: Two;
  question: Two;
  given: (l: Lang) => string;
  /** Zahlenwert des Ergebnisses (für Tests und Anzeige). */
  value: number;
  steps: readonly Step[];
  fig: (step: number) => Fig;
}

export const SOLVE_STEPS = 4;
const all = (s: string) => () => s;
const on = <X>(k: number, from: number, x: X): X | undefined => (k >= from ? x : undefined);

export const SOLVES: readonly Solve[] = [
  {
    name: ['Dritter Winkel', 'Third angle'],
    question: ['Wie groß ist β?', 'How big is β?'],
    given: all('α = 35°'),
    value: 55,
    steps: [
      { title: ['Thales anwenden', 'Use Thales'], line: all('γ = 90°') },
      { title: ['Winkelsumme im Dreieck', 'Angle sum in the triangle'], line: all('α + β + γ = 180°') },
      { title: ['Einsetzen', 'Substitute'], line: all('35° + β + 90° = 180°') },
      { title: ['Nach β auflösen', 'Solve for β'], line: all('β = 180° − 90° − 35° = 55°'), spoil: true },
    ],
    fig: (k) => ({ kind: 'thales', phi: 70, at: { A: '35°', B: k >= 4 ? '55°' : 'β' }, right: k >= 1 }),
  },
  {
    name: ['Winkel am Mittelpunkt', 'Angle at the centre'],
    question: ['Wie groß ist der Winkel AMC?', 'How big is the angle AMC?'],
    given: all('α = 35°'),
    value: 110,
    steps: [
      { title: ['Radius MC einzeichnen', 'Draw the radius MC'], line: all('|MA| = |MC|') },
      { title: ['AMC ist gleichschenklig: Basiswinkel gleich', 'AMC is isosceles: equal base angles'], line: (l) => (l === 'de' ? 'Winkel ACM = 35°' : 'angle ACM = 35°') },
      { title: ['Winkelsumme im Dreieck AMC', 'Angle sum in triangle AMC'], line: (l) => (l === 'de' ? '35° + 35° + Winkel AMC = 180°' : '35° + 35° + angle AMC = 180°') },
      { title: ['Ausrechnen', 'Calculate'], line: (l) => (l === 'de' ? 'Winkel AMC = 180° − 70° = 110°' : 'angle AMC = 180° − 70° = 110°'), spoil: true },
    ],
    fig: (k) => ({ kind: 'thales', phi: 70, radius: true, at: { A: '35°', ACM: on(k, 2, '35°'), AMC: k >= 4 ? '110°' : '?' } }),
  },
  {
    name: ['Vom Mittelpunkt zurück', 'Back from the centre'],
    question: ['Wie groß ist α?', 'How big is α?'],
    given: (l) => (l === 'de' ? 'Winkel CMB = 50°' : 'angle CMB = 50°'),
    value: 25,
    steps: [
      { title: ['MBC ist gleichschenklig', 'MBC is isosceles'], line: all('50° + 2 · β = 180°') },
      { title: ['β ausrechnen', 'Calculate β'], line: all('β = 130° : 2 = 65°') },
      { title: ['Thales anwenden', 'Use Thales'], line: all('γ = 90°') },
      { title: ['Winkelsumme im Dreieck ABC', 'Angle sum in triangle ABC'], line: all('α = 180° − 90° − 65° = 25°'), spoil: true },
    ],
    fig: (k) => ({ kind: 'thales', phi: 50, radius: true, at: { CMB: '50°', B: k >= 2 ? '65°' : 'β', A: k >= 4 ? '25°' : 'α' }, right: k >= 3 }),
  },
  {
    name: ['Fehlende Seite', 'Missing side'],
    question: ['Wie lang ist b = |AC|?', 'How long is b = |AC|?'],
    given: all('|AB| = 10 cm, a = |BC| = 6 cm'),
    value: 8,
    steps: [
      { title: ['Thales anwenden', 'Use Thales'], line: all('γ = 90°') },
      { title: ['Pythagoras: AB ist die Hypotenuse', 'Pythagoras: AB is the hypotenuse'], line: all('a² + b² = c²') },
      { title: ['Nach b² auflösen', 'Solve for b²'], line: all('b² = 10² − 6² = 64') },
      { title: ['Wurzel ziehen', 'Take the square root'], line: all('b = √64 = 8 cm'), spoil: true },
    ],
    fig: (k) => ({ kind: 'thales', phi: 2 * deg(Math.asin(0.6)), sides: { a: '6 cm', b: k >= 4 ? '8 cm' : 'b', c: '10 cm' }, right: k >= 1 }),
  },
  {
    name: ['Länge der Tangente', 'Length of the tangent'],
    question: ['Wie lang ist die Strecke PT?', 'How long is the segment PT?'],
    given: all('|OP| = 13 cm, r = 5 cm'),
    value: 12,
    steps: [
      { title: ['T liegt auf dem Thaleskreis über OP', 'T lies on the Thales circle over OP'], line: (l) => (l === 'de' ? 'Winkel OTP = 90°' : 'angle OTP = 90°') },
      { title: ['Pythagoras: OP ist die Hypotenuse', 'Pythagoras: OP is the hypotenuse'], line: all('|PT|² + 5² = 13²') },
      { title: ['Auflösen', 'Solve'], line: all('|PT|² = 169 − 25 = 144') },
      { title: ['Wurzel ziehen', 'Take the square root'], line: all('|PT| = √144 = 12 cm'), spoil: true },
    ],
    fig: (k) => ({ kind: 'tangent', k: 13 / 5, r: '5 cm', d: '13 cm', t: k >= 4 ? '12 cm' : '?' }),
  },
  {
    name: ['Rechteck im Kreis', 'Rectangle in a circle'],
    question: ['Wie hoch ist das Rechteck?', 'How tall is the rectangle?'],
    given: (l) => (l === 'de' ? 'Durchmesser d = 20 cm, Breite b = 16 cm' : 'diameter d = 20 cm, width b = 16 cm'),
    value: 12,
    steps: [
      { title: ['Die Diagonale verbindet zwei Ecken auf dem Kreis', 'The diagonal joins two corners on the circle'], line: (l) => (l === 'de' ? 'Winkel in der Ecke = 90°' : 'angle at the corner = 90°') },
      { title: ['Umkehrung: Die Diagonale ist der Durchmesser', 'Converse: the diagonal is the diameter'], line: all('b² + h² = d²') },
      { title: ['Nach h² auflösen', 'Solve for h²'], line: all('h² = 20² − 16² = 144') },
      { title: ['Wurzel ziehen', 'Take the square root'], line: all('h = √144 = 12 cm'), spoil: true },
    ],
    fig: (k) => ({ kind: 'rect', k: 0.8, b: '16 cm', h: k >= 4 ? '12 cm' : 'h', d: on(k, 2, '20 cm') }),
  },
  {
    name: ['Winkel über einer Sehne', 'Angle over a chord'],
    question: ['Wie groß ist γ bei C?', 'How big is γ at C?'],
    given: (l) => (l === 'de' ? 'Winkel AMB = 100°, AB ist kein Durchmesser' : 'angle AMB = 100°, AB is not a diameter'),
    value: 50,
    steps: [
      { title: ['Radius MC einzeichnen: γ zerfällt in zwei Teile', 'Draw the radius MC: γ splits into two parts'], line: all('γ = γ₁ + γ₂') },
      { title: ['Zwei gleichschenklige Dreiecke', 'Two isosceles triangles'], line: (l) => (l === 'de' ? 'Außenwinkel bei M: 2γ₁ und 2γ₂' : 'exterior angles at M: 2γ₁ and 2γ₂') },
      { title: ['Zusammen ergeben sie Winkel AMB', 'Together they make angle AMB'], line: all('2γ₁ + 2γ₂ = 100°') },
      { title: ['Halbieren', 'Halve'], line: all('γ = 100° : 2 = 50°'), spoil: true },
    ],
    fig: (k) => ({ kind: 'chord', half: 50, phi: 110, M: '100°', C: k >= 4 ? '50°' : 'γ', radius: k >= 1 }),
  },
];

export function deg(x: number): number {
  return (x * 180) / Math.PI;
}

/** Erster Schritt, der das Ergebnis zeigt: bei verdeckten Ergebnissen zeigt die Figur nur die Schritte davor. */
export const firstSpoil = (q: Solve): number => q.steps.findIndex((s) => s.spoil) + 1 || SOLVE_STEPS + 1;

/** Punkt „(x | y)“, englisch „(x, y)“. */
export const pointText = (x: number, y: number, l: Lang): string => (l === 'de' ? `(${num(x, l)} | ${num(y, l)})` : `(${num(x, l)}, ${num(y, l)})`);
