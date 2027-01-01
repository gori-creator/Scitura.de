/**
 * Aufgaben der Ansicht „Üben: Aufgaben“: Grundniveau und erhöhtes Niveau. Nummer
 * und Art hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { dot, pointPosition, sphereLhs, sphereLine, type V3 } from './model';
import { num as n, sumText, type Lang } from '../../../sim-core/math';
import { centreText, generalText, pair } from './views';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['radius', 'centre', 'probe', 'distance', 'position', 'circle', 'discriminant', 'normal', 'truth'] as const;
export const ADVANCED_TYPES = ['general', 'middle', 'planeDist', 'planeCircle', 'tangentC', 'hit', 'touch', 'latitude', 'pair', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Skizze (nicht maßstäblich, wo sie sonst die Antwort zeigt); „?“ steht für das Gesuchte. */
export type Sketch =
  | {
      kind: 'ball';
      m?: string;
      r?: string;
      /** Punkt P in Radien rechts oben von M. */
      point?: { at: number; name: string; dist?: string };
      /** Ebene im Schnitt, Abstand in Radien. */
      plane?: { at: number; d?: string; rho?: string; name: string };
      /** Gerade im Schnitt, Abstand in Radien; Treffer beschriften. */
      line?: { at: number; hits?: string[] };
      /** Tangentialebene mit Berührpunkt. */
      tangent?: string;
    }
  | { kind: 'earth'; phi: number }
  | { kind: 'pair'; a: string; r1: string; r2: string };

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
const SUB = ['₁', '₂', '₃'];
/** „(1 | 2 | 3)“ bzw. „(1, 2, 3)“. */
const pt = (v: readonly number[], l: Lang) => `(${v.map((x) => n(x, l)).join(l === 'de' ? ' | ' : ', ')})`;
/** Linke Seite einer Koordinatenform. */
const lin = (v: readonly number[], l: Lang) => sumText(v.map((k, i) => [k, `x${SUB[i]}`] as const), l);
const par = (x: number, l: Lang) => (x < 0 ? `(${n(x, l)})` : n(x, l));

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;
const coord = (r: Rnd, max = 4) => pick(r, Array.from({ length: 2 * max + 1 }, (_, i) => i - max));
const centre = (r: Rnd): V3 => [pick(r, [1, 2, 3, -1, -2]), pick(r, [1, 2, -1, -2, -3, 4]), pick(r, [1, 2, 3, -1, 5])];

/** Vektoren mit ganzzahliger Länge. */
const NICE: readonly (readonly [V3, number])[] = [
  [[1, 2, 2], 3],
  [[2, 1, 2], 3],
  [[2, 3, 6], 7],
  [[3, 0, 4], 5],
  [[0, 4, 3], 5],
  [[4, 4, 2], 6],
  [[1, 4, 8], 9],
];
const signed = (r: Rnd, v: V3): V3 => v.map((x) => (r() < 0.4 ? -x : x) + 0) as unknown as V3;

/** Auswahl mit der richtigen Antwort an zufälliger Stelle. */
function shuffled(r: Rnd, right: Txt, wrong: readonly Txt[]): { choices: Txt[]; answer: number } {
  const list = wrong.filter((w, i) => w.de !== right.de && wrong.findIndex((x) => x.de === w.de) === i);
  const at = Math.floor(r() * (list.length + 1));
  return { choices: [...list.slice(0, at), right, ...list.slice(at)], answer: at + 1 };
}

const claims = (list: readonly [string, string, boolean, string, string][]) => list;
export const BASIC_CLAIMS = claims([
  ['Alle Punkte einer Kugel sind gleich weit vom Mittelpunkt entfernt.', 'All points of a sphere are the same distance from the centre.', true, 'Genau so ist die Kugel festgelegt: |MX| = r.', 'That is how a sphere is defined: |MX| = r.'],
  ['In der Kugelgleichung steht rechts der Radius r.', 'The right-hand side of the equation is the radius r.', false, 'Rechts steht r².', 'It is r².'],
  ['(x₁ + 2)² + x₂² + x₃² = 9 hat den Mittelpunkt (−2 | 0 | 0).', '(x₁ + 2)² + x₂² + x₃² = 9 has the centre (−2, 0, 0).', true, 'x₁ + 2 wird null bei x₁ = −2.', 'x₁ + 2 is zero at x₁ = −2.'],
  ['Eine Ebene kann eine Kugel in einer Ellipse schneiden.', 'A plane can cut a sphere in an ellipse.', false, 'Der Schnitt ist immer ein Kreis, sonst ein Punkt oder leer.', 'The intersection is always a circle, or else a point or empty.'],
  ['Eine Gerade hat mit einer Kugel höchstens zwei gemeinsame Punkte.', 'A line and a sphere have at most two common points.', true, 'Einsetzen ergibt eine quadratische Gleichung.', 'Substituting gives a quadratic equation.'],
  ['Der größte Schnittkreis entsteht, wenn die Ebene durch M geht.', 'The largest circle of intersection occurs when the plane passes through M.', true, 'Dann ist d = 0 und ρ = r.', 'Then d = 0 and ρ = r.'],
  ['Eine Tangentialebene geht durch den Mittelpunkt der Kugel.', 'A tangent plane passes through the centre of the sphere.', false, 'Sie hat von M den Abstand r.', 'Its distance from M is r.'],
  ['Ist |MP| kleiner als r, liegt P außerhalb der Kugel.', 'If |MP| is less than r, P lies outside the sphere.', false, 'P liegt dann innerhalb.', 'P then lies inside.'],
]);
export const ADVANCED_CLAIMS = claims([
  ['Jede Gleichung x₁² + x₂² + x₃² + c = 0 beschreibt eine Kugel.', 'Every equation x₁² + x₂² + x₃² + c = 0 describes a sphere.', false, 'Nur für c < 0, denn r² = −c muss positiv sein.', 'Only for c < 0, because r² = −c must be positive.'],
  ['Der Mittelpunkt des Schnittkreises ist der Lotfußpunkt von M auf der Ebene.', 'The centre of the circle of intersection is the foot of the perpendicular from M to the plane.', true, 'Das Lot von M trifft die Ebene genau in M′.', 'The perpendicular from M meets the plane exactly at M′.'],
  ['Halber Abstand d bedeutet doppelter Radius ρ.', 'Half the distance d means twice the radius ρ.', false, 'ρ = √(r² − d²) ist nicht proportional.', 'ρ = √(r² − d²) is not proportional.'],
  ['Alle Tangenten von einem Punkt S an die Kugel sind gleich lang.', 'All tangents from a point S to the sphere have the same length.', true, 'Ihre Länge ist immer √(|MS|² − r²).', 'Their length is always √(|MS|² − r²).'],
  ['Zwei Kugeln können sich in einem Kreis schneiden.', 'Two spheres can intersect in a circle.', true, 'Das passiert, wenn der Abstand zwischen |r₁ − r₂| und r₁ + r₂ liegt.', 'This happens when the distance is between |r₁ − r₂| and r₁ + r₂.'],
  ['Zu jeder Richtung gibt es genau eine Tangentialebene an die Kugel.', 'For every normal direction there is exactly one tangent plane to the sphere.', false, 'Es gibt zwei: auf jeder Seite eine.', 'There are two: one on each side.'],
  ['Eine Diskriminante D = 0 bedeutet: Die Gerade berührt die Kugel.', 'A discriminant D = 0 means the line touches the sphere.', true, 'Dann gibt es genau einen gemeinsamen Punkt.', 'Then there is exactly one common point.'],
  ['Zwei Kugeln mit gleichem Mittelpunkt schneiden sich immer.', 'Two spheres with the same centre always intersect.', false, 'Bei verschiedenen Radien haben sie keinen gemeinsamen Punkt.', 'With different radii they have no common point.'],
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
    hint: T('Denk an eine Kugel mit einem einfachen Mittelpunkt, zum Beispiel dem Ursprung.', 'Think of a sphere with a simple centre, for example the origin.'),
    sketch: { kind: 'ball', m: 'M', r: 'r' },
  };
}

const builders: Record<TaskType, (r: Rnd) => Built> = {
  radius: (r) => {
    const m = centre(r);
    const R = pick(r, [2, 3, 4, 5, 6, 7, 9]);
    return {
      question: both((l) => `${centreText({ m, r2: R * R }, l)}. ${l === 'de' ? 'Wie groß ist der Radius?' : 'What is the radius?'}`),
      answer: R,
      tolerance: 0,
      unit: NONE,
      solution: both(() => `r² = ${R * R}, r = ${R}`),
      hint: T('Rechts steht r², nicht r.', 'The right-hand side is r², not r.'),
      sketch: { kind: 'ball', m: 'M', r: 'r = ?' },
    };
  },
  centre: (r) => {
    const m = centre(r);
    const R = pick(r, [2, 3, 4, 5]);
    const s = (v: readonly number[]) => both((l) => pt(v, l));
    return {
      question: both((l) => `${centreText({ m, r2: R * R }, l)}. ${l === 'de' ? 'Wo liegt der Mittelpunkt?' : 'Where is the centre?'}`),
      ...shuffled(r, s(m), [s(m.map((x) => -x)), s([m[0], -m[1], m[2]]), s([-m[0], m[1], m[2]])]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `M${pt(m, l)}`),
      hint: T('Für welchen Wert wird jede Klammer null?', 'For which value is each bracket zero?'),
      sketch: { kind: 'ball', m: 'M(? | ? | ?)', r: 'r' },
    };
  },
  probe: (r) => {
    const m = centre(r);
    const [v, len] = pick(r, NICE);
    const w = signed(r, v);
    const P: V3 = [m[0] + w[0], m[1] + w[1], m[2] + w[2]];
    const R = len + pick(r, [-1, 0, 1]);
    const pos = pointPosition(m, R, P);
    const lhs = sphereLhs(m, P);
    return {
      question: both((l) => `K: M${pt(m, l)}, r = ${R}. ${l === 'de' ? `Wo liegt P${pt(P, l)}?` : `Where is P${pt(P, l)}?`}`),
      choices: [T('innerhalb von K', 'inside K'), T('auf K', 'on K'), T('außerhalb von K', 'outside K')],
      answer: pos === 'inside' ? 1 : pos === 'on' ? 2 : 3,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `|MP|² = ${w.map((x) => `${par(x, l)}²`).join(' + ')} = ${lhs} ${pos === 'on' ? '=' : pos === 'inside' ? '<' : '>'} r² = ${R * R}`),
      hint: T('Rechne |MP|² aus und vergleiche mit r².', 'Work out |MP|² and compare it with r².'),
      sketch: { kind: 'ball', m: 'M', r: `r = ${R}`, point: { at: 1.35, name: 'P ?' } },
    };
  },
  distance: (r) => {
    const m = centre(r);
    const [v, len] = pick(r, NICE);
    const w = signed(r, v);
    const P: V3 = [m[0] + w[0], m[1] + w[1], m[2] + w[2]];
    return {
      question: both((l) => (l === 'de' ? `Eine Kugel mit M${pt(m, l)} geht durch P${pt(P, l)}. Wie groß ist r?` : `A sphere with centre M${pt(m, l)} passes through P${pt(P, l)}. What is r?`)),
      answer: len,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `r = |MP| = √(${w.map((x) => `${par(x, l)}²`).join(' + ')}) = √${len * len} = ${len}`),
      hint: T('Der Radius ist der Abstand von M und P.', 'The radius is the distance between M and P.'),
      sketch: { kind: 'ball', m: 'M', point: { at: 1, name: 'P', dist: 'r = ?' } },
    };
  },
  position: (r) => {
    const R = pick(r, [3, 4, 5, 6]);
    const k = pick(r, [0, 1, 2]);
    const d = R + [-1, 0, 2][k]!;
    return {
      question: both((l) => (l === 'de' ? `Eine Kugel hat r = ${R}. Die Ebene E hat von M den Abstand d = ${d}. Was haben E und die Kugel gemeinsam?` : `A sphere has r = ${R}. The plane E is at distance d = ${d} from M. What do E and the sphere have in common?`)),
      choices: [T('einen Kreis', 'a circle'), T('genau einen Punkt', 'exactly one point'), T('nichts', 'nothing')],
      answer: k + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `d = ${d} ${['<', '=', '>'][k]} r = ${R}: ${[T('Schnittkreis', 'circle of intersection'), T('E berührt die Kugel', 'E touches the sphere'), T('kein gemeinsamer Punkt', 'no common point')][k]![l]}`),
      hint: T('Vergleiche d mit r.', 'Compare d with r.'),
      sketch: { kind: 'ball', m: 'M', r: 'r' },
    };
  },
  circle: (r) => {
    const [d, rho, R] = pick(r, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17]] as const);
    return {
      question: both((l) => (l === 'de' ? `Eine Kugel mit r = ${R} wird im Abstand d = ${d} von M geschnitten. Wie groß ist der Radius ρ des Schnittkreises?` : `A sphere with r = ${R} is cut at distance d = ${d} from M. What is the radius ρ of the circle?`)),
      answer: rho,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `ρ² = ${R * R} − ${d * d} = ${rho * rho}, ρ = ${n(rho, l)}`),
      hint: T('Satz des Pythagoras: d² + ρ² = r².', 'Pythagoras: d² + ρ² = r².'),
      sketch: { kind: 'ball', m: 'M', r: `r = ${R}`, plane: { at: 0.6, d: `d = ${d}`, rho: 'ρ = ?', name: 'E' } },
    };
  },
  discriminant: (r) => {
    const k = pick(r, [0, 1, 2]);
    const D = k === 1 ? 0 : (k === 0 ? 1 : -1) * pick(r, [4, 9, 16, 20, 36, 7]);
    return {
      question: both((l) => (l === 'de' ? `Eine Gerade wird in die Kugelgleichung eingesetzt. Die Diskriminante ist D = ${n(D, l)}. Wie heißt die Gerade?` : `A line is substituted into the equation of a sphere. The discriminant is D = ${n(D, l)}. What does the line do?`)),
      choices: [T('Sekante (zwei Punkte)', 'secant (two points)'), T('Tangente (ein Punkt)', 'tangent (one point)'), T('Passante (kein Punkt)', 'misses the sphere (no point)')],
      answer: k + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => [T('D > 0: zwei Lösungen, zwei Schnittpunkte', 'D > 0: two solutions, two intersection points'), T('D = 0: eine Lösung, ein Berührpunkt', 'D = 0: one solution, one point of contact'), T('D < 0: keine Lösung, kein gemeinsamer Punkt', 'D < 0: no solution, no common point')][k]![l]),
      hint: T('Wie viele Lösungen hat die quadratische Gleichung?', 'How many solutions does the quadratic equation have?'),
      sketch: { kind: 'ball', m: 'M', r: 'r' },
    };
  },
  normal: (r) => {
    const m = centre(r);
    const [v] = pick(r, NICE);
    const w = signed(r, v);
    const B: V3 = [m[0] + w[0], m[1] + w[1], m[2] + w[2]];
    const s = (x: readonly number[]) => both((l) => pt(x, l));
    return {
      question: both((l) => (l === 'de' ? `Eine Kugel mit M${pt(m, l)} berührt eine Ebene in B${pt(B, l)}. Welcher Vektor ist ein Normalenvektor dieser Ebene?` : `A sphere with centre M${pt(m, l)} touches a plane at B${pt(B, l)}. Which vector is a normal vector of this plane?`)),
      ...shuffled(r, s(w), [s(B), s([m[0] + B[0], m[1] + B[1], m[2] + B[2]]), s(m)]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `B − M = ${pt(w, l)}`),
      hint: T('Der Radius nach B steht senkrecht auf der Ebene.', 'The radius to B is perpendicular to the plane.'),
      sketch: { kind: 'ball', m: 'M', tangent: 'B' },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  general: (r) => {
    const m = centre(r);
    const R = pick(r, [2, 3, 4, 5, 6]);
    const c = dot(m, m) - R * R;
    return {
      question: both((l) => `${generalText({ m, r2: R * R }, l)}. ${l === 'de' ? 'Wie groß ist der Radius der Kugel?' : 'What is the radius of the sphere?'}`),
      answer: R,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `M${pt(m, l)}, r² = ${m.map((x) => x * x).join(' + ')} ${c < 0 ? '+' : '−'} ${Math.abs(c)} = ${R * R}, r = ${R}`),
      hint: T('Ergänze jede Koordinate quadratisch.', 'Complete the square for each coordinate.'),
      sketch: { kind: 'ball', m: 'M(? | ? | ?)', r: 'r = ?' },
    };
  },
  middle: (r) => {
    const m = centre(r);
    const R = pick(r, [2, 3, 4, 5]);
    const k = pick(r, [0, 1, 2]);
    return {
      question: both((l) => `${generalText({ m, r2: R * R }, l)}. ${l === 'de' ? `Wie heißt die Koordinate m${SUB[k]} des Mittelpunkts?` : `What is the coordinate m${SUB[k]} of the centre?`}`),
      answer: m[k]!,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `x${SUB[k]}² ${m[k]! > 0 ? '−' : '+'} ${n(Math.abs(2 * m[k]!), l)}x${SUB[k]}: ${l === 'de' ? 'halbe Zahl mit anderem Vorzeichen' : 'half the number with the opposite sign'}, m${SUB[k]} = ${n(m[k]!, l)}`),
      hint: T(`Sieh nur auf die Glieder mit x${SUB[k]}.`, `Look only at the terms with x${SUB[k]}.`),
      sketch: { kind: 'ball', m: `M: m${SUB[k]} = ?`, r: 'r' },
    };
  },
  planeDist: (r) => {
    const [v, len] = pick(r, NICE.slice(0, 3));
    const nv = signed(r, v);
    const m: V3 = [coord(r, 2), coord(r, 2), coord(r, 2)];
    const d = pick(r, [1, 2, 3, 4]);
    const c = dot(nv, m) + d * len * (r() < 0.5 ? 1 : -1);
    const s = dot(nv, m) + 0;
    return {
      question: both((l) => (l === 'de' ? `Wie weit ist M${pt(m, l)} von der Ebene ${lin(nv, l)} = ${n(c, l)} entfernt?` : `How far is M${pt(m, l)} from the plane ${lin(nv, l)} = ${n(c, l)}?`)),
      answer: d,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `|n| = ${len}, d = |${n(s, l)} − ${par(c, l)}| ${l === 'de' ? ':' : '÷'} ${len} = ${d}`),
      hint: T('M einsetzen, c abziehen, Betrag durch |n| teilen.', 'Substitute M, subtract c, divide the absolute value by |n|.'),
      sketch: { kind: 'ball', m: 'M', plane: { at: 0.6, d: 'd = ?', name: 'E' } },
    };
  },
  planeCircle: (r) => {
    const [v, len] = pick(r, NICE.slice(0, 2));
    const nv = signed(r, v);
    const m: V3 = [coord(r, 2), coord(r, 2), coord(r, 2)];
    const [d, rho, R] = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10]] as const);
    const c = dot(nv, m) + d * len;
    return {
      question: both((l) => (l === 'de' ? `Die Ebene ${lin(nv, l)} = ${n(c, l)} schneidet die Kugel mit M${pt(m, l)} und r = ${R}. Wie groß ist der Radius ρ des Schnittkreises?` : `The plane ${lin(nv, l)} = ${n(c, l)} cuts the sphere with centre M${pt(m, l)} and r = ${R}. What is the radius ρ of the circle?`)),
      answer: rho,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `d = |${n(dot(nv, m) + 0, l)} − ${par(c, l)}| ${l === 'de' ? ':' : '÷'} ${len} = ${d}, ρ = √(${R * R} − ${d * d}) = ${rho}`),
      hint: T('Erst den Abstand d von M zur Ebene, dann ρ² = r² − d².', 'First the distance d from M to the plane, then ρ² = r² − d².'),
      sketch: { kind: 'ball', m: 'M', r: `r = ${R}`, plane: { at: 0.6, d: 'd', rho: 'ρ = ?', name: 'E' } },
    };
  },
  tangentC: (r) => {
    const m: V3 = [coord(r, 3), coord(r, 3), coord(r, 3)];
    const [v] = pick(r, NICE.slice(0, 3));
    const w = signed(r, v);
    const B: V3 = [m[0] + w[0], m[1] + w[1], m[2] + w[2]];
    const c = dot(w, B) + 0;
    return {
      question: both((l) => (l === 'de' ? `Eine Kugel mit M${pt(m, l)} hat in B${pt(B, l)} die Tangentialebene ${lin(w, l)} = c. Wie groß ist c?` : `A sphere with centre M${pt(m, l)} has the tangent plane ${lin(w, l)} = c at B${pt(B, l)}. What is c?`)),
      answer: c,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `c = ${w.map((x, i) => `${par(x, l)} ${mul(l)} ${par(B[i]!, l)}`).join(' + ')} = ${n(c, l)}`),
      hint: T('B liegt auf der Ebene: einsetzen.', 'B lies on the plane: substitute it.'),
      sketch: { kind: 'ball', m: 'M', tangent: 'B' },
    };
  },
  hit: (r) => {
    const R = pick(r, [2, 3, 4, 5]);
    const m: V3 = [coord(r, 3), coord(r, 3), pick(r, [2, 3, 4, 5])];
    const z = pick(r, [-3, -2, -1]);
    const a: V3 = [m[0], m[1], z];
    const cut = sphereLine(m, R, a, [0, 0, 1])!;
    const t = cut.ts[1]!;
    return {
      question: both((l) => (l === 'de' ? `Kugel: M${pt(m, l)}, r = ${R}. Gerade: X = ${pt(a, l)} + t · (0 | 0 | 1). Wie groß ist der größere der beiden Werte t?` : `Sphere: M${pt(m, l)}, r = ${R}. Line: X = ${pt(a, l)} + t × (0, 0, 1). What is the larger of the two values of t?`)),
      answer: t,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `(t − ${n(m[2] - z, l)})² = ${R * R}: t = ${n(m[2] - z, l)} ± ${R}, ${l === 'de' ? 'also' : 'so'} t₁ = ${n(cut.ts[0]!, l)}, t₂ = ${n(t, l)}`),
      hint: T('Setz X in die Kugelgleichung ein. Zwei Klammern werden null.', 'Substitute X into the equation of the sphere. Two brackets become zero.'),
      sketch: { kind: 'ball', m: 'M', r: `r = ${R}`, line: { at: 0, hits: ['', 't = ?'] } },
    };
  },
  touch: (r) => {
    const [v, len] = pick(r, NICE.slice(0, 3));
    const m: V3 = [coord(r, 2), coord(r, 2), coord(r, 2)];
    const R = pick(r, [1, 2, 3, 4]);
    const s = dot(v, m) + 0;
    return {
      question: both((l) => (l === 'de' ? `Für zwei Werte von c berührt die Ebene ${lin(v, l)} = c die Kugel mit M${pt(m, l)} und r = ${R}. Wie heißt der größere?` : `For two values of c the plane ${lin(v, l)} = c touches the sphere with centre M${pt(m, l)} and r = ${R}. What is the larger one?`)),
      answer: s + R * len,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `|${n(s, l)} − c| = ${R} ${mul(l)} ${len} = ${R * len}: c = ${n(s, l)} + ${R * len} = ${n(s + R * len, l)}`),
      hint: T('Der Abstand von M zur Ebene muss r sein.', 'The distance from M to the plane must be r.'),
      sketch: { kind: 'ball', m: 'M', r: `r = ${R}`, tangent: '' },
    };
  },
  latitude: (r) => {
    const [phi, share] = pick(r, [[60, 0.5], [30, Math.sqrt(3) / 2], [45, Math.SQRT1_2]] as const);
    const rho = 6371 * share;
    return {
      question: both((l) => (l === 'de' ? `Die Erde hat den Radius R = 6371 km. Wie groß ist der Radius ρ des Breitenkreises bei ${phi}°? Runde auf ganze km.` : `The Earth has the radius R = 6371 km. What is the radius ρ of the circle of latitude at ${phi}°? Round to whole km.`)),
      answer: rho,
      tolerance: 6,
      unit: T('km', 'km'),
      solution: both((l) => `ρ = 6371 ${mul(l)} cos(${phi}°) ≈ ${n(rho, l, 0)} km`),
      hint: T('Im rechtwinkligen Dreieck ist R die Hypotenuse und ρ die Ankathete.', 'In the right-angled triangle, R is the hypotenuse and ρ the adjacent side.'),
      sketch: { kind: 'earth', phi },
    };
  },
  pair: (r) => {
    const r1 = pick(r, [3, 4, 5, 6]);
    const r2 = pick(r, [2, 3, 4]);
    const k = pick(r, r1 === r2 ? [0, 1, 2] : [0, 1, 2, 3]);
    const a = k === 0 ? r1 + r2 + pick(r, [1, 2]) : k === 1 ? r1 + r2 : k === 2 ? Math.max(r1, r2) : Math.abs(r1 - r2) / 2;
    const q = pair(a, r1, r2);
    return {
      question: both((l) => (l === 'de' ? `Zwei Kugeln haben die Radien ${r1} und ${r2}. Ihre Mittelpunkte sind ${n(a, l)} voneinander entfernt. Was gilt?` : `Two spheres have the radii ${r1} and ${r2}. Their centres are ${n(a, l)} apart. What is true?`)),
      choices: [T('Sie treffen sich nicht, liegen nebeneinander.', 'They do not meet, they lie side by side.'), T('Sie berühren sich in einem Punkt.', 'They touch at one point.'), T('Sie schneiden sich in einem Kreis.', 'They intersect in a circle.'), T('Eine liegt ganz in der anderen.', 'One lies completely inside the other.')],
      answer: ['apart', 'outer', 'circle', 'inside'].indexOf(q.kind) + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `r₁ + r₂ = ${r1 + r2}, |r₁ − r₂| = ${Math.abs(r1 - r2)}, a = ${n(a, l)}`),
      hint: T('Vergleiche den Abstand mit Summe und Unterschied der Radien.', 'Compare the distance with the sum and the difference of the radii.'),
      sketch: { kind: 'pair', a: 'a', r1: 'r₁', r2: 'r₂' },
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

/** Zahl lesen, auch mit Bruch, Einheit und „x = …“: „−1/2“, „0,25“, „3000 km“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/(km|%)$/i, '');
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
