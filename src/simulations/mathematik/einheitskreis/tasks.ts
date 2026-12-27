/**
 * Aufgaben der Ansicht „Üben“: Grundniveau und erhöhtes Niveau. Nummer und Art
 * hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { formatNumber, formatPiFraction, joinThousands, seededRandom } from '../../../sim-core';
import { coterminal, degToSlope, exactTrig, quadrant, slopeToDeg, SPECIAL_ANGLES } from './model';

export interface Txt {
  de: string;
  en: string;
}
type Lang = 'de' | 'en';

export const BASIC_TYPES = ['quadrant', 'sign', 'exact', 'toRad', 'toDeg', 'partner', 'point', 'arcRad', 'truth'] as const;
export const ADVANCED_TYPES = ['second', 'turns', 'pyth', 'slopeAngle', 'slopePercent', 'exactBig', 'exactTan', 'arcDeg', 'signs', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. Winkel in Grad. */
export type Sketch =
  /** Strahl zum Winkel; `seg` hebt Gegenkathete, Ankathete oder Tangentenabschnitt mit „?“ hervor. */
  | { kind: 'ray'; deg: number; label: string; seg?: 'sin' | 'cos' | 'tan'; ask?: string }
  /** Zwei Strahlen mit gleichem Sinus bzw. Kosinus; der zweite ist gesucht. */
  | { kind: 'mirror'; deg: number; other: number; fn: 'sin' | 'cos'; label: string }
  /** Punkt mit Gitter zum Ablesen bzw. mit bekanntem Sinus oder Kosinus. */
  | { kind: 'point'; x: number; y: number; known: 'sin' | 'cos' | null; text: string; ask: string }
  | { kind: 'arc'; deg: number; r: number; label: string }
  | { kind: 'ramp'; percent: number; rise: string; angle: string };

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
const n = (x: number, l: Lang, d = 2) => formatNumber(x, l, { decimals: d });
const pi = (deg: number) => formatPiFraction((deg * Math.PI) / 180) ?? '0';
const q = (x: number, l: Lang) => (x < 0 ? `(${n(x, l)})` : n(x, l));
const rad = (deg: number) => (deg * Math.PI) / 180;
const NONE = T('', '');
const ROMAN = ['I', 'II', 'III', 'IV'];

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;

/** Exakter Wert als Zahl (aus den Winkeln berechnet, nicht aus dem Text). */
const value = (fn: 'sin' | 'cos' | 'tan', deg: number) => (fn === 'sin' ? Math.sin(rad(deg)) : fn === 'cos' ? Math.cos(rad(deg)) : Math.tan(rad(deg)));
const clean = (x: number) => (Math.abs(x) < 1e-12 ? 0 : x);
const shown = (fn: 'sin' | 'cos' | 'tan', deg: number, l: Lang) => {
  const e = exactTrig(deg, fn)!;
  const v = clean(value(fn, deg));
  if (/^−?\d$/.test(e)) return e;
  return `${e} ${Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6 ? '=' : '≈'} ${n(v, l, 3)}`;
};

const EXACT_HINT = T('(auch „wurzel3/2“ oder Dezimalzahl)', '(“sqrt3/2” or a decimal work too)');
const exactQuestion = (fn: 'sin' | 'cos' | 'tan', deg: number): Txt => both((l) => (l === 'de' ? `Wie groß ist ${fn} ${n(deg, l)}°? ${EXACT_HINT.de}` : `What is ${fn} ${n(deg, l)}°? ${EXACT_HINT.en}`));

const quadrantSolution = (deg: number, l: Lang) => {
  const k = quadrant(deg);
  const range = ['0° … 90°', '90° … 180°', '180° … 270°', '270° … 360°'][k - 1]!;
  return l === 'de' ? `${n(deg, l)}° liegt zwischen ${range.replace(' … ', ' und ')}: ${ROMAN[k - 1]}. Quadrant.` : `${n(deg, l)}° lies between ${range.replace(' … ', ' and ')}: quadrant ${ROMAN[k - 1]}.`;
};

/** Bezugswinkel-Rechnung, z. B. „sin 150° = sin(180° − 150°) = sin 30° = 1/2“. */
function reduce(fn: 'sin' | 'cos' | 'tan', deg: number, l: Lang): string {
  const k = quadrant(deg);
  if (k <= 1) return `${fn} ${n(deg, l)}° = ${shown(fn, deg, l)}`;
  const base = k === 2 ? 180 - deg : k === 3 ? deg - 180 : 360 - deg;
  const step = k === 2 ? `180° − ${n(deg, l)}°` : k === 3 ? `${n(deg, l)}° − 180°` : `360° − ${n(deg, l)}°`;
  const sign = value(fn, deg) < 0 ? '−' : '';
  const where = l === 'de' ? `${ROMAN[k - 1]}. Quadrant` : `quadrant ${ROMAN[k - 1]}`;
  return `${where}, β = ${step} = ${base}°: ${fn} ${n(deg, l)}° = ${sign}${fn} ${base}° = ${shown(fn, deg, l)}`;
}

/** Besondere Winkel ohne Achsen. */
const OFF_AXIS = SPECIAL_ANGLES.filter((d) => d % 90 !== 0);

interface Claim {
  de: string;
  en: string;
  truth: boolean;
  why: Txt;
  sketch: Sketch;
}

const claim = (text: string, truth: boolean, whyDe: string, whyEn: string, deg: number, label: string): Claim => ({ de: text, en: text, truth, why: T(whyDe, whyEn), sketch: { kind: 'ray', deg, label } });

export const BASIC_CLAIMS: readonly Claim[] = [
  claim('sin 30° = sin 150°', true, 'Beide Punkte liegen gleich hoch (Spiegelung an der y-Achse).', 'Both points are at the same height (reflection in the y-axis).', 30, '30°'),
  claim('cos 60° = cos 300°', true, 'Beide Punkte haben dieselbe x-Koordinate (Spiegelung an der x-Achse).', 'Both points have the same x-coordinate (reflection in the x-axis).', 60, '60°'),
  claim('sin 90° = 0', false, 'Bei 90° steht P ganz oben: sin 90° = 1.', 'At 90° P is at the top: sin 90° = 1.', 90, '90°'),
  claim('180° = π rad', true, 'Der halbe Kreis hat die Bogenlänge π.', 'Half the circle has arc length π.', 180, '180°'),
  claim('90° = π rad', false, '90° ist ein Viertelkreis: π/2.', '90° is a quarter circle: π/2.', 90, '90°'),
  claim('tan 45° = 1', true, 'Bei 45° sind Gegenkathete und Ankathete gleich lang.', 'At 45° the opposite and adjacent sides are equal.', 45, '45°'),
  claim('sin 210° > 0', false, '210° liegt unter der x-Achse: Der Sinus ist negativ.', '210° is below the x-axis: the sine is negative.', 210, '210°'),
  claim('cos 120° < 0', true, '120° liegt links von der y-Achse.', '120° is to the left of the y-axis.', 120, '120°'),
  claim('cos 0° = 0', false, 'Bei 0° ist P(1 | 0): cos 0° = 1.', 'At 0° P is (1, 0): cos 0° = 1.', 0, '0°'),
  claim('sin 45° = cos 45°', true, 'P liegt auf der Winkelhalbierenden.', 'P lies on the line y = x.', 45, '45°'),
  claim('sin 60° = 1/2', false, 'sin 60° = √3/2; 1/2 ist cos 60°.', 'sin 60° = √3/2; 1/2 is cos 60°.', 60, '60°'),
  claim('cos 270° = 0', true, 'Bei 270° steht P ganz unten auf der y-Achse.', 'At 270° P is at the bottom on the y-axis.', 270, '270°'),
];

export const ADVANCED_CLAIMS: readonly Claim[] = [
  claim('sin(α + 180°) = −sin α', true, 'Spiegelung am Ursprung kehrt beide Vorzeichen um.', 'Reflection in the origin flips both signs.', 40, 'α'),
  claim('cos(−α) = −cos α', false, 'Spiegelung an der x-Achse ändert die x-Koordinate nicht: cos(−α) = cos α.', 'Reflection in the x-axis keeps the x-coordinate: cos(−α) = cos α.', -40, '−α'),
  claim('tan(α + 180°) = tan α', true, 'Beide Vorzeichen kehren sich um, der Quotient bleibt.', 'Both signs flip, the quotient stays.', 220, 'α + 180°'),
  claim('sin(180° − α) = −sin α', false, 'Die Höhe bleibt gleich: sin(180° − α) = sin α.', 'The height stays the same: sin(180° − α) = sin α.', 140, '180° − α'),
  claim('sin²α + cos²α = 1', true, 'Satz des Pythagoras mit Hypotenuse 1.', 'Pythagoras with hypotenuse 1.', 35, 'α'),
  claim('sin α + cos α = 1', false, 'Das gilt nur für einzelne Winkel; bei 45° ist die Summe √2.', 'That only holds for single angles; at 45° the sum is √2.', 45, '45°'),
  claim('sin 390° = sin 30°', true, '390° = 30° + 360°: derselbe Punkt.', '390° = 30° + 360°: the same point.', 390, '390°'),
  claim('cos(90° − α) = sin α', true, 'Im Dreieck vertauschen sich An- und Gegenkathete.', 'In the triangle the adjacent and opposite sides swap.', 55, '90° − α'),
  claim('tan 90° = 0', false, 'cos 90° = 0: Der Tangens ist dort nicht definiert.', 'cos 90° = 0: the tangent is undefined there.', 90, '90°'),
  claim('cos 750° = cos 30°', true, '750° = 30° + 2 · 360°.', '750° = 30° + 2 · 360°.', 750, '750°'),
  claim('sin(−30°) = sin 30°', false, 'Unter der x-Achse ist der Sinus negativ: sin(−30°) = −sin 30°.', 'Below the x-axis the sine is negative: sin(−30°) = −sin 30°.', -30, '−30°'),
  claim('cos 225° = sin 225°', true, 'P liegt auf der Winkelhalbierenden im III. Quadranten.', 'P lies on the line y = x in quadrant III.', 225, '225°'),
];

function truthTask(r: Rnd, list: readonly Claim[]): Built {
  // erst wählen, ob wahr oder falsch: so kommen beide gleich oft vor
  const want = r() < 0.5;
  const c = pick(r, list.filter((x) => x.truth === want));
  const en = (s: string) => s.replace(/ · /g, ' × ');
  return {
    question: both((l) => (l === 'de' ? `Stimmt das? ${c.de}` : `True or false? ${en(c.en)}`)),
    choices: [T('Stimmt', 'True'), T('Stimmt nicht', 'False')],
    answer: c.truth ? 1 : 2,
    tolerance: 0,
    unit: NONE,
    solution: T(`${c.truth ? 'Stimmt.' : 'Stimmt nicht.'} ${c.why.de}`, `${c.truth ? 'True.' : 'False.'} ${en(c.why.en)}`),
    hint: T('Stell dir den Punkt P am Einheitskreis vor.', 'Picture point P on the unit circle.'),
    sketch: c.sketch,
  };
}

/** Pythagoreische Tripel für Sinus und Kosinus mit endlichen Brüchen. */
const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
  [7, 24, 25],
];

const builders: Record<TaskType, (r: Rnd) => Built> = {
  quadrant: (r) => {
    const deg = pick(r, [25, 70, 110, 160, 200, 250, 290, 340, 135, 225, 315, 100]);
    return {
      question: both((l) => (l === 'de' ? `In welchem Quadranten liegt der Punkt P zum Winkel α = ${n(deg, l)}°?` : `In which quadrant is point P for the angle α = ${n(deg, l)}°?`)),
      choices: ROMAN.map((x) => T(`${x}. Quadrant`, `Quadrant ${x}`)),
      answer: quadrant(deg),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => quadrantSolution(deg, l)),
      hint: T('Die Quadranten werden gegen den Uhrzeigersinn gezählt, jeder ist 90° weit.', 'Quadrants are counted anticlockwise, each spans 90°.'),
      sketch: { kind: 'ray', deg, label: `${deg}°` },
    };
  },
  sign: (r) => {
    const fn = pick(r, ['sin', 'cos', 'tan'] as const);
    const deg = pick(r, [20, 75, 110, 165, 195, 255, 285, 345, 140, 230, 320]);
    const positive = value(fn, deg) > 0;
    return {
      question: both((l) => (l === 'de' ? `Ist ${fn} ${n(deg, l)}° positiv oder negativ?` : `Is ${fn} ${n(deg, l)}° positive or negative?`)),
      choices: [T('positiv', 'positive'), T('negativ', 'negative')],
      answer: positive ? 1 : 2,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${quadrantSolution(deg, l)} ${fn} ${n(deg, l)}° ${positive ? '> 0' : '< 0'}.`),
      hint: T('Sinus: oben positiv. Kosinus: rechts positiv. Tangens: Sinus durch Kosinus.', 'Sine: positive above. Cosine: positive on the right. Tangent: sine over cosine.'),
      sketch: { kind: 'ray', deg, label: `${deg}°`, seg: fn },
    };
  },
  exact: (r) => {
    const fn = pick(r, ['sin', 'cos'] as const);
    const deg = pick(r, OFF_AXIS);
    return {
      question: exactQuestion(fn, deg),
      answer: value(fn, deg),
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `${reduce(fn, deg, l)}`),
      hint: T('Suche den spitzen Winkel zur x-Achse (30°, 45° oder 60°) und das Vorzeichen.', 'Find the acute angle to the x-axis (30°, 45° or 60°) and the sign.'),
      sketch: { kind: 'ray', deg, label: `${deg}°`, seg: fn },
    };
  },
  toRad: (r) => {
    const deg = pick(r, [30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330, 20, 40]);
    const x = rad(deg);
    const text = formatPiFraction(x, [1, 2, 3, 4, 6, 9, 12])!;
    return {
      question: both((l) => (l === 'de' ? `Rechne α = ${n(deg, l)}° ins Bogenmaß um. Du kannst mit π antworten, z. B. „3π/4“.` : `Convert α = ${n(deg, l)}° to radians. You may answer with π, e.g. “3π/4”.`)),
      answer: x,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => `x = α · π ${l === 'de' ? ':' : '÷'} 180° = ${n(deg, l)}° · π ${l === 'de' ? ':' : '÷'} 180° = ${text} ≈ ${n(x, l)}`),
      hint: T('180° entspricht π.', '180° corresponds to π.'),
      sketch: { kind: 'ray', deg, label: `${deg}° = ? rad` },
    };
  },
  toDeg: (r) => {
    const deg = pick(r, [30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]);
    return {
      question: both((l) => (l === 'de' ? `Rechne x = ${pi(deg)} ins Gradmaß um.` : `Convert x = ${pi(deg)} to degrees.`)),
      answer: deg,
      tolerance: 0.05,
      unit: T('°', '°'),
      solution: both((l) => `α = x · 180° ${l === 'de' ? ':' : '÷'} π = ${pi(deg)} · 180° ${l === 'de' ? ':' : '÷'} π = ${n(deg, l)}°`),
      hint: T('π entspricht 180°.', 'π corresponds to 180°.'),
      sketch: { kind: 'ray', deg, label: `${pi(deg)} = ?°` },
    };
  },
  partner: (r) => {
    const fn = pick(r, ['sin', 'cos'] as const);
    const deg = pick(r, [15, 25, 35, 40, 50, 65, 70, 80]);
    const other = fn === 'sin' ? 180 - deg : 360 - deg;
    return {
      question: both((l) =>
        l === 'de'
          ? `Welcher andere Winkel zwischen 0° und 360° hat denselben ${fn === 'sin' ? 'Sinus' : 'Kosinus'} wie ${n(deg, l)}°?`
          : `Which other angle between 0° and 360° has the same ${fn === 'sin' ? 'sine' : 'cosine'} as ${n(deg, l)}°?`,
      ),
      answer: other,
      tolerance: 0.05,
      unit: T('°', '°'),
      solution: both((l) =>
        fn === 'sin'
          ? `sin(180° − α) = sin α: 180° − ${n(deg, l)}° = ${n(other, l)}°`
          : `cos(360° − α) = cos α: 360° − ${n(deg, l)}° = ${n(other, l)}°`,
      ),
      hint: fn === 'sin' ? T('Gleiche Höhe: Spiegle an der y-Achse.', 'Same height: reflect in the y-axis.') : T('Gleiche x-Koordinate: Spiegle an der x-Achse.', 'Same x-coordinate: reflect in the x-axis.'),
      sketch: { kind: 'mirror', deg, other, fn, label: `${deg}°` },
    };
  },
  point: (r) => {
    const fn = pick(r, ['sin', 'cos'] as const);
    const [a, b] = pick(r, [
      [0.6, 0.8],
      [0.8, 0.6],
      [0.28, 0.96],
      [0.96, 0.28],
    ] as const);
    const x = a * pick(r, [1, -1]);
    const y = b * pick(r, [1, -1]);
    const answer = fn === 'sin' ? y : x;
    return {
      question: both((l) =>
        l === 'de'
          ? `P(${n(x, l)} | ${n(y, l)}) liegt auf dem Einheitskreis und gehört zum Winkel α. Wie groß ist ${fn} α?`
          : `P(${n(x, l)}, ${n(y, l)}) lies on the unit circle and belongs to the angle α. What is ${fn} α?`,
      ),
      answer,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `P(cos α | sin α): ${fn} α ist die ${fn === 'sin' ? 'y' : 'x'}-Koordinate, also ${n(answer, l)}.` : `P(cos α, sin α): ${fn} α is the ${fn === 'sin' ? 'y' : 'x'}-coordinate, so ${n(answer, l)}.`)),
      hint: T('P(cos α | sin α): Welche Koordinate ist welche?', 'P(cos α, sin α): which coordinate is which?'),
      sketch: { kind: 'point', x, y, known: null, text: '', ask: `${fn} α = ?` },
    };
  },
  arcRad: (r) => {
    const x = pick(r, [0.5, 1.5, 2, 2.5, 3, 4]);
    const radius = pick(r, [2, 3, 4, 5]);
    const b = radius * x;
    return {
      question: both((l) =>
        l === 'de' ? `Ein Kreis hat den Radius r = ${radius} cm. Wie lang ist der Bogen zum Winkel x = ${n(x, l)} (Bogenmaß)?` : `A circle has radius r = ${radius} cm. How long is the arc for the angle x = ${n(x, l)} (radians)?`,
      ),
      answer: b,
      tolerance: 0.01,
      unit: T('cm', 'cm'),
      solution: both((l) => `b = x · r = ${n(x, l)} · ${radius} cm = ${n(b, l)} cm`),
      hint: T('Im Bogenmaß ist b = x · r.', 'In radians, b = x · r.'),
      sketch: { kind: 'arc', deg: (x * 180) / Math.PI, r: radius, label: `x = ${x}` },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),
  second: (r) => {
    const fn = pick(r, ['sin', 'cos'] as const);
    const first = fn === 'sin' ? pick(r, [30, 45, 60, 210, 225, 240]) : pick(r, [30, 45, 60, 120, 135, 150]);
    const other = fn === 'sin' ? coterminal(180 - first).base : 360 - first;
    const e = exactTrig(first, fn)!;
    const formula = fn === 'sin' ? (first < 180 ? `180° − ${first}°` : `180° − ${first}° + 360°`) : `360° − ${first}°`;
    return {
      question: both((l) =>
        l === 'de'
          ? `Die Gleichung ${fn} α = ${e} hat zwischen 0° und 360° zwei Lösungen. Eine ist ${first}°. Gib die zweite an.`
          : `The equation ${fn} α = ${e} has two solutions between 0° and 360°. One is ${first}°. Give the second one.`,
      ),
      answer: other,
      tolerance: 0.05,
      unit: T('°', '°'),
      solution: both(() => `α₂ = ${formula} = ${other}°`),
      hint: fn === 'sin' ? T('α₂ = 180° − α₁ (ist das negativ: + 360°).', 'α₂ = 180° − α₁ (if negative, add 360°).') : T('α₂ = 360° − α₁.', 'α₂ = 360° − α₁.'),
      sketch: { kind: 'mirror', deg: first, other, fn, label: `${first}°` },
    };
  },
  turns: (r) => {
    const base = pick(r, [30, 45, 60, 120, 150, 210, 240, 300]);
    const k = pick(r, [1, 2, -1, -2]);
    const deg = base + k * 360;
    return {
      question: both((l) =>
        l === 'de' ? `Welcher Winkel zwischen 0° und 360° gehört zum selben Punkt P wie α = ${n(deg, l)}°?` : `Which angle between 0° and 360° gives the same point P as α = ${n(deg, l)}°?`,
      ),
      answer: base,
      tolerance: 0.05,
      unit: T('°', '°'),
      solution: both((l) => `${n(deg, l)}° ${k > 0 ? '−' : '+'} ${Math.abs(k)} · 360° = ${base}°`),
      hint: T('Addiere oder subtrahiere so oft 360°, bis das Ergebnis zwischen 0° und 360° liegt.', 'Add or subtract 360° until the result is between 0° and 360°.'),
      sketch: { kind: 'ray', deg, label: `${n(deg, 'de')}°` },
    };
  },
  pyth: (r) => {
    const [a, b, c] = pick(r, TRIPLES);
    const quad = pick(r, [1, 2, 3, 4]);
    const known = pick(r, ['sin', 'cos'] as const);
    const sx = quad === 1 || quad === 4 ? 1 : -1;
    const sy = quad <= 2 ? 1 : -1;
    const sin = (sy * a) / c;
    const cos = (sx * b) / c;
    const frac = (v: number, num: number) => `${v < 0 ? '−' : ''}${num}/${c}`;
    const given = known === 'sin' ? frac(sin, a) : frac(cos, b);
    const wanted = known === 'sin' ? 'cos' : 'sin';
    const answer = known === 'sin' ? cos : sin;
    const result = known === 'sin' ? frac(cos, b) : frac(sin, a);
    const sq = known === 'sin' ? a : b;
    const rest = known === 'sin' ? b : a;
    return {
      question: both((l) =>
        l === 'de'
          ? `Es ist ${known} α = ${given}, und α liegt im ${ROMAN[quad - 1]}. Quadranten. Wie groß ist ${wanted} α? Du kannst als Bruch antworten.`
          : `${known} α = ${given} and α is in quadrant ${ROMAN[quad - 1]}. What is ${wanted} α? You may answer with a fraction.`,
      ),
      answer,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => {
        const sign = answer > 0 ? (l === 'de' ? 'positiv' : 'positive') : l === 'de' ? 'negativ' : 'negative';
        return `${wanted}²α = 1 − (${sq}/${c})² = ${rest * rest}/${c * c}. ${l === 'de' ? `${wanted} ist dort ${sign}` : `${wanted} is ${sign} there`}: ${wanted} α = ${result}`;
      }),
      hint: T('sin²α + cos²α = 1. Das Vorzeichen zeigt der Quadrant.', 'sin²α + cos²α = 1. The quadrant gives the sign.'),
      sketch: { kind: 'point', x: cos, y: sin, known, text: `${known} α = ${given}`, ask: `${wanted} α = ?` },
    };
  },
  slopeAngle: (r) => {
    const p = pick(r, [6, 8, 10, 12, 15, 20, 25, 35, 100]);
    const a = slopeToDeg(p);
    return {
      question: both((l) =>
        l === 'de' ? `Eine Straße hat ${p} % Steigung. Wie groß ist der Steigungswinkel α? Runde auf eine Nachkommastelle.` : `A road has a gradient of ${p}%. What is the angle of inclination α? Round to one decimal place.`,
      ),
      answer: a,
      tolerance: 0.06,
      unit: T('°', '°'),
      solution: both((l) => `tan α = ${p} % = ${n(p / 100, l)}, α = tan⁻¹(${n(p / 100, l)}) ${p === 100 ? '=' : '≈'} ${n(a, l, 1)}°`),
      hint: T('tan α = Steigung. Taschenrechner auf Gradmaß: tan⁻¹.', 'tan α = gradient. Calculator in degree mode: tan⁻¹.'),
      sketch: { kind: 'ramp', percent: p, rise: `${p} m`, angle: 'α = ?' },
    };
  },
  slopePercent: (r) => {
    const a = pick(r, [3, 5, 8, 10, 15, 20, 30, 45]);
    const p = degToSlope(a);
    return {
      question: both((l) =>
        l === 'de' ? `Eine Rampe hat den Steigungswinkel α = ${a}°. Wie viel Prozent Steigung sind das? Runde auf eine ganze Zahl.` : `A ramp has an angle of inclination of α = ${a}°. What is the gradient in percent? Round to a whole number.`,
      ),
      answer: p,
      tolerance: 0.51,
      unit: T('%', '%'),
      solution: both((l) => `tan ${a}° ${a === 45 ? '=' : '≈'} ${n(Math.tan(rad(a)), l, 3)}, ${l === 'de' ? 'also' : 'so'} ${a === 45 ? '100 %' : `≈ ${n(p, l, 0)} %`}`),
      hint: T('Steigung = tan α, dann mal 100 %.', 'Gradient = tan α, then times 100%.'),
      sketch: { kind: 'ramp', percent: p, rise: '? m', angle: `α = ${a}°` },
    };
  },
  exactBig: (r) => {
    const fn = pick(r, ['sin', 'cos'] as const);
    const base = pick(r, OFF_AXIS);
    const k = pick(r, [1, 2, -1]);
    const deg = base + k * 360;
    return {
      question: exactQuestion(fn, deg),
      answer: value(fn, base),
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `${n(deg, l)}° ${k > 0 ? '−' : '+'} ${Math.abs(k)} · 360° = ${base}°. ${reduce(fn, base, l)}`),
      hint: T('Ziehe zuerst volle Umdrehungen ab.', 'Remove full turns first.'),
      sketch: { kind: 'ray', deg, label: `${n(deg, 'de')}°`, seg: fn },
    };
  },
  exactTan: (r) => {
    const deg = pick(r, OFF_AXIS);
    return {
      question: exactQuestion('tan', deg),
      answer: value('tan', deg),
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => reduce('tan', deg, l)),
      hint: T('tan α = sin α : cos α.', 'tan α = sin α ÷ cos α.'),
      sketch: { kind: 'ray', deg, label: `${deg}°`, seg: 'tan' },
    };
  },
  arcDeg: (r) => {
    const deg = pick(r, [60, 90, 120, 135, 150, 210, 270]);
    const radius = pick(r, [3, 4, 6, 12]);
    const b = radius * rad(deg);
    const text = formatPiFraction(b, [1, 2, 3, 4])!;
    return {
      question: both((l) =>
        l === 'de'
          ? `Ein Kreis hat den Radius r = ${radius} cm. Wie lang ist der Bogen zum Winkel α = ${deg}°? Du kannst mit π antworten.`
          : `A circle has radius r = ${radius} cm. How long is the arc for the angle α = ${deg}°? You may answer with π.`,
      ),
      answer: b,
      tolerance: 0.011,
      unit: T('cm', 'cm'),
      solution: both((l) => `x = ${deg}° · π ${l === 'de' ? ':' : '÷'} 180° = ${pi(deg)}, b = x · r = ${pi(deg)} · ${radius} cm = ${text} cm ≈ ${n(b, l)} cm`),
      hint: T('Erst ins Bogenmaß, dann b = x · r.', 'Convert to radians first, then b = x · r.'),
      sketch: { kind: 'arc', deg, r: radius, label: `${deg}°` },
    };
  },
  signs: (r) => {
    const quad = pick(r, [1, 2, 3, 4]);
    const sin = quad <= 2 ? '> 0' : '< 0';
    const cos = quad === 1 || quad === 4 ? '> 0' : '< 0';
    const ref = pick(r, [30, 45, 60]);
    const deg = quad === 1 ? ref : quad === 2 ? 180 - ref : quad === 3 ? 180 + ref : 360 - ref;
    const fn = ref === 60 ? 'cos' : 'sin';
    const other = fn === 'sin' ? 'cos' : 'sin';
    const e = exactTrig(deg, fn)!;
    const sign = other === 'sin' ? sin : cos;
    return {
      question: both((l) =>
        l === 'de'
          ? `Gesucht ist der Winkel α zwischen 0° und 360° mit ${fn} α = ${e} und ${other} α ${sign}.`
          : `Find the angle α between 0° and 360° with ${fn} α = ${e} and ${other} α ${sign}.`,
      ),
      answer: deg,
      tolerance: 0.05,
      unit: T('°', '°'),
      solution: both((l) =>
        l === 'de'
          ? `sin α ${sin} und cos α ${cos}: ${ROMAN[quad - 1]}. Quadrant. Spitzer Winkel zur x-Achse: ${ref}°. α = ${deg}°`
          : `sin α ${sin} and cos α ${cos}: quadrant ${ROMAN[quad - 1]}. Acute angle to the x-axis: ${ref}°. α = ${deg}°`,
      ),
      hint: T('Erst den Quadranten aus den Vorzeichen, dann den spitzen Winkel.', 'First the quadrant from the signs, then the acute angle.'),
      sketch: {
        kind: 'point',
        x: value('cos', deg),
        y: value('sin', deg),
        known: fn,
        text: `${fn} α = ${e}`,
        ask: 'α = ?',
      },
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

/** Ein Produkt wie „2π“, „3√2“, „√(3)“ auswerten; `null`, wenn es keines ist. */
function product(s: string): number | null {
  const re = /(\d+(?:\.\d*)?|\.\d+)|π|√\((\d+(?:\.\d+)?)\)|√(\d+(?:\.\d+)?)/y;
  let value = 1;
  let count = 0;
  while (re.lastIndex < s.length) {
    const m = re.exec(s);
    if (!m) return null;
    value *= m[1] !== undefined ? Number(m[1]) : m[0] === 'π' ? Math.PI : Math.sqrt(Number(m[2] ?? m[3]));
    count++;
  }
  return count ? value : null;
}

/** Zahl lesen, auch mit π, Wurzel und Bruch: „−√3/2“, „wurzel3 / 2“, „5π/6“, „0,87“, „α = 30°“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/wurzel|sqrt/gi, '√')
    .replace(/pi/gi, 'π')
    .replace(/[\s\u00a0\u202f·*×]/g, '')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/(°|%|rad|cm|grad)$/i, '');
  let sign = 1;
  if (s.startsWith('-') || s.startsWith('+')) {
    sign = s.startsWith('-') ? -1 : 1;
    s = s.slice(1);
  }
  const parts = s.split('/');
  if (parts.length > 2) return null;
  const num = product(parts[0]!);
  const den = parts.length === 2 ? product(parts[1]!) : 1;
  if (num === null || den === null || !den) return null;
  return (sign * num) / den;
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
