/**
 * Aufgaben der Ansicht „Üben: Aufgaben“: Grundniveau und erhöhtes Niveau. Nummer
 * und Art hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { num as n, type Lang } from '../../../sim-core/math';
import { deg, pointText, type Fig } from './views';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['third', 'centre', 'back', 'kind', 'ratio', 'radius', 'onCircle', 'ladder', 'truth'] as const;
export const ADVANCED_TYPES = ['leg', 'inscribed', 'tangent', 'rect', 'area', 'tangentAngle', 'circum', 'double', 'coords', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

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
  sketch: Fig;
}

const T = (de: string, en: string): Txt => ({ de, en });
const both = (f: (l: Lang) => string): Txt => ({ de: f('de'), en: f('en') });
const mul = (l: Lang) => (l === 'de' ? '·' : '×');
const div = (l: Lang) => (l === 'de' ? ':' : '÷');
const NONE = T('', '');
const DEGREE = T('°', '°');
const CM = T('cm', 'cm');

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
/** Ganzzahlige rechtwinklige Dreiecke (a < b < c). */
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25]] as const;
const triple = (r: Rnd) => {
  const [a, b, c] = pick(r, TRIPLES);
  return r() < 0.5 ? { a, b, c } : { a: b, b: a, c };
};
/** Winkel in 5er-Schritten zwischen 20° und 70°, nie 45°. */
const angle = (r: Rnd) => pick(r, [20, 25, 30, 35, 40, 50, 55, 60, 65, 70]);

const claims = (list: readonly [string, string, boolean, string, string][]) => list;
export const BASIC_CLAIMS = claims([
  ['Liegt C auf dem Thaleskreis über AB, ist der Winkel bei C immer 90°.', 'If C lies on the Thales circle over AB, the angle at C is always 90°.', true, 'Nur C = A und C = B zählen nicht, denn dann gibt es kein Dreieck.', 'Only C = A and C = B do not count, because then there is no triangle.'],
  ['Der Mittelpunkt des Thaleskreises ist die Mitte von AB.', 'The centre of the Thales circle is the midpoint of AB.', true, 'AB ist der Durchmesser.', 'AB is the diameter.'],
  ['Der Radius des Thaleskreises ist so lang wie AB.', 'The radius of the Thales circle is as long as AB.', false, 'Der Radius ist halb so lang wie AB.', 'The radius is half as long as AB.'],
  ['Liegt C innerhalb des Thaleskreises, ist der Winkel bei C spitz.', 'If C lies inside the Thales circle, the angle at C is acute.', false, 'Innen ist er stumpf, also größer als 90°.', 'Inside it is obtuse, that is greater than 90°.'],
  ['Der rechte Winkel liegt beim Mittelpunkt M.', 'The right angle is at the centre M.', false, 'Er liegt bei C, dem Durchmesser gegenüber.', 'It is at C, opposite the diameter.'],
  ['Im Thaleskreis sind die Winkel bei A und B zusammen 90°.', 'In the Thales circle the angles at A and B add up to 90°.', true, '180° minus 90° bei C.', '180° minus the 90° at C.'],
  ['Wandert C auf dem Kreis, ändert sich der Winkel bei C.', 'When C moves along the circle, the angle at C changes.', false, 'Nur die Winkel bei A und B ändern sich.', 'Only the angles at A and B change.'],
  ['Die Strecke MC ist genauso lang wie MA.', 'The segment MC is exactly as long as MA.', true, 'Beide sind Radien.', 'Both are radii.'],
]);
export const ADVANCED_CLAIMS = claims([
  ['Hat ein Dreieck einen rechten Winkel, ist seine längste Seite der Durchmesser des Umkreises.', 'If a triangle has a right angle, its longest side is the diameter of its circumcircle.', true, 'Das ist die Umkehrung des Satzes.', 'This is the converse of the theorem.'],
  ['Der Umkreismittelpunkt eines rechtwinkligen Dreiecks liegt im Inneren.', 'The circumcentre of a right triangle lies inside it.', false, 'Er liegt auf der Hypotenuse, genau in der Mitte.', 'It lies on the hypotenuse, exactly in the middle.'],
  ['Eine Tangente steht senkrecht auf dem Radius zum Berührpunkt.', 'A tangent is perpendicular to the radius at the point of contact.', true, 'Darum hilft der Thaleskreis beim Konstruieren.', 'That is why the Thales circle helps with the construction.'],
  ['Von einem Punkt im Kreis gibt es zwei Tangenten.', 'From a point inside the circle there are two tangents.', false, 'Von innen gibt es keine.', 'From inside there are none.'],
  ['Jedes Rechteck hat einen Kreis durch alle vier Ecken.', 'Every rectangle has a circle through all four corners.', true, 'Beide Diagonalen sind Durchmesser.', 'Both diagonals are diameters.'],
  ['Der Winkel am Mittelpunkt ist halb so groß wie der Winkel bei C über derselben Sehne.', 'The angle at the centre is half the angle at C over the same chord.', false, 'Er ist doppelt so groß.', 'It is twice as big.'],
  ['Die zwei Tangentenabschnitte von P an einen Kreis sind gleich lang.', 'The two tangent segments from P to a circle are equal in length.', true, 'Die Figur ist spiegelbildlich zur Geraden OP.', 'The figure is symmetric about the line OP.'],
  ['Das größte Rechteck in einem Kreis ist sehr flach.', 'The largest rectangle in a circle is very flat.', false, 'Es ist das Quadrat.', 'It is the square.'],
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
    hint: T('Mach eine Skizze mit dem Kreis und prüfe die Aussage daran.', 'Make a sketch with the circle and test the statement with it.'),
    sketch: { kind: 'thales', phi: 65 },
  };
}

const builders: Record<TaskType, (r: Rnd) => Built> = {
  third: (r) => {
    const a = pick(r, [18, 23, 27, 32, 35, 41, 48, 54, 62, 67]);
    const atA = r() < 0.5;
    const [g, s] = atA ? ['α', 'β'] : ['β', 'α'];
    return {
      question: T(`C liegt auf dem Thaleskreis über AB. ${g} = ${a}°. Wie groß ist ${s}?`, `C lies on the Thales circle over AB. ${g} = ${a}°. How big is ${s}?`),
      answer: 90 - a,
      tolerance: 0.001,
      unit: DEGREE,
      solution: T(`γ = 90°, also ${s} = 180° − 90° − ${a}° = ${90 - a}°`, `γ = 90°, so ${s} = 180° − 90° − ${a}° = ${90 - a}°`),
      hint: T('Wie groß ist der Winkel bei C? Dann hilft die Winkelsumme.', 'How big is the angle at C? Then use the angle sum.'),
      sketch: { kind: 'thales', phi: 2 * (atA ? a : 90 - a), at: atA ? { A: `${a}°`, B: '?' } : { A: '?', B: `${a}°` } },
    };
  },
  centre: (r) => {
    const a = angle(r);
    return {
      question: T(`C liegt auf dem Thaleskreis um M. α = ${a}°. Wie groß ist der Winkel AMC?`, `C lies on the Thales circle around M. α = ${a}°. How big is the angle AMC?`),
      answer: 180 - 2 * a,
      tolerance: 0.001,
      unit: DEGREE,
      solution: both((l) => `|MA| = |MC|: 180° − 2 ${mul(l)} ${a}° = ${180 - 2 * a}°`),
      hint: T('Das Dreieck AMC hat zwei gleich lange Seiten.', 'Triangle AMC has two equal sides.'),
      sketch: { kind: 'thales', phi: 2 * a, radius: true, at: { A: `${a}°`, AMC: '?' } },
    };
  },
  back: (r) => {
    const m = pick(r, [40, 50, 64, 70, 80, 96, 110, 124, 130]);
    return {
      question: T(`C liegt auf dem Thaleskreis um M. Der Winkel CMB ist ${m}°. Wie groß ist α bei A?`, `C lies on the Thales circle around M. The angle CMB is ${m}°. How big is α at A?`),
      answer: m / 2,
      tolerance: 0.001,
      unit: DEGREE,
      solution: both((l) => `β = (180° − ${m}°) ${div(l)} 2 = ${90 - m / 2}°, α = 90° − ${90 - m / 2}° = ${m / 2}°`),
      hint: T('Berechne zuerst β im gleichschenkligen Dreieck MBC.', 'First work out β in the isosceles triangle MBC.'),
      sketch: { kind: 'thales', phi: m, radius: true, at: { A: '?', CMB: `${m}°` } },
    };
  },
  kind: (r) => {
    const c = pick(r, [8, 10, 12, 14]);
    const k = Math.floor(r() * 3);
    const d = c / 2 + (k === 0 ? pick(r, [1, 2, 3]) : k === 1 ? 0 : -pick(r, [1, 2]));
    return {
      question: T(`AB ist ${c} cm lang, M ist die Mitte. C ist ${d} cm von M entfernt und liegt nicht auf der Geraden AB. Wie ist der Winkel bei C?`, `AB is ${c} cm long, M is its midpoint. C is ${d} cm from M and not on the line AB. What is the angle at C?`),
      choices: [T('spitz', 'acute'), T('ein rechter', 'right'), T('stumpf', 'obtuse')],
      answer: k + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `r = ${c} ${div(l)} 2 = ${c / 2} cm. ${l === 'de' ? ['C liegt außerhalb: spitz.', 'C liegt auf dem Kreis: 90°.', 'C liegt innen: stumpf.'][k] : ['C lies outside: acute.', 'C lies on the circle: 90°.', 'C lies inside: obtuse.'][k]}`),
      hint: T('Vergleiche die Entfernung mit dem Radius des Thaleskreises.', 'Compare the distance with the radius of the Thales circle.'),
      sketch: { kind: 'thales', phi: 60, noC: true, sides: { c: `${c} cm` } },
    };
  },
  ratio: (r) => {
    const byFactor = r() < 0.5;
    const k = pick(r, [2, 4, 5, 8, 9]);
    const d = pick(r, [10, 16, 20, 24, 30, 40]);
    const b = byFactor ? 90 / (k + 1) : (90 - d) / 2;
    return {
      question: byFactor ? T(`C liegt auf dem Thaleskreis über AB. α ist ${k}-mal so groß wie β. Wie groß ist β?`, `C lies on the Thales circle over AB. α is ${k} times as big as β. How big is β?`) : T(`C liegt auf dem Thaleskreis über AB. α ist um ${d}° größer als β. Wie groß ist β?`, `C lies on the Thales circle over AB. α is ${d}° bigger than β. How big is β?`),
      answer: b,
      tolerance: 0.001,
      unit: DEGREE,
      solution: both((l) => (byFactor ? `α + β = 90°: ${k + 1}β = 90°, β = ${b}°` : `α + β = 90°: 2β + ${d}° = 90°, β = ${90 - d}° ${div(l)} 2 = ${b}°`)),
      hint: T('Wie groß sind α und β zusammen?', 'How big are α and β together?'),
      sketch: { kind: 'thales', phi: 2 * (90 - b), at: { A: 'α', B: '?' } },
    };
  },
  radius: (r) => {
    const c = pick(r, [5, 7, 8, 9, 11, 12, 15]);
    return {
      question: T(`Du willst den Thaleskreis über AB mit |AB| = ${c} cm zeichnen. Welchen Radius stellst du am Zirkel ein?`, `You want to draw the Thales circle over AB with |AB| = ${c} cm. Which radius do you set on the compass?`),
      answer: c / 2,
      tolerance: 0.001,
      unit: CM,
      solution: both((l) => `r = ${c} ${div(l)} 2 = ${n(c / 2, l)} cm`),
      hint: T('AB ist der Durchmesser.', 'AB is the diameter.'),
      sketch: { kind: 'thales', phi: 60, sides: { c: `${c} cm` } },
    };
  },
  onCircle: (r) => {
    const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10]] as const);
    const good = pick(r, [[a, b], [-a, b], [b, a], [-b, a]] as const);
    const u = c / 5;
    const wrong = shuffle(r, [[4, 4], [2, 4], [-3, 3], [1, 5], [-2, 5]] as const)
      .slice(0, 2)
      .map(([x, y]) => [x * u, y * u] as const);
    const list = shuffle(r, [good, ...wrong]);
    const k = list.indexOf(good);
    return {
      question: both((l) => (l === 'de' ? `A${pointText(-c, 0, l)} und B${pointText(c, 0, l)}. Bei welchem Punkt C hat das Dreieck ABC dort einen rechten Winkel?` : `A${pointText(-c, 0, l)} and B${pointText(c, 0, l)}. For which point C does triangle ABC have a right angle there?`)),
      choices: list.map(([x, y]) => both((l) => `C${pointText(x, y, l)}`)),
      answer: k + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${l === 'de' ? 'Abstand zum Ursprung' : 'Distance from the origin'}: √(${Math.abs(good[0])}² + ${good[1]}²) = ${c} = r`),
      hint: T(`C muss vom Ursprung ${c} Einheiten entfernt sein.`, `C must be ${c} units away from the origin.`),
      sketch: { kind: 'coords', r: c, pts: [[-c, 0, 'A'], [c, 0, 'B']] },
    };
  },
  ladder: (r) => {
    const len = pick(r, [3, 5, 6, 7, 8]);
    return {
      question: T(`Eine ${len} m lange Leiter lehnt an der Wand. Wie weit ist ihre Mitte von der Ecke zwischen Wand und Boden entfernt?`, `A ladder ${len} m long leans against a wall. How far is its midpoint from the corner between wall and floor?`),
      answer: len / 2,
      tolerance: 0.001,
      unit: T('m', 'm'),
      solution: both((l) => `${l === 'de' ? 'Die Ecke liegt auf dem Thaleskreis über der Leiter' : 'The corner lies on the Thales circle over the ladder'}: ${len} m ${div(l)} 2 = ${n(len / 2, l)} m`),
      hint: T('In der Ecke ist ein rechter Winkel. Auf welchem Kreis liegt sie also?', 'There is a right angle in the corner. So on which circle does it lie?'),
      sketch: { kind: 'ladder', k: 0.55, len: `${len} m`, mid: '?' },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  leg: (r) => {
    const { a, b, c } = triple(r);
    return {
      question: T(`C liegt auf dem Thaleskreis über AB. |AB| = ${c} cm und |BC| = ${a} cm. Wie lang ist AC?`, `C lies on the Thales circle over AB. |AB| = ${c} cm and |BC| = ${a} cm. How long is AC?`),
      answer: b,
      tolerance: 0.001,
      unit: CM,
      solution: T(`γ = 90°: √(${c}² − ${a}²) = √${b * b} = ${b} cm`, `γ = 90°: √(${c}² − ${a}²) = √${b * b} = ${b} cm`),
      hint: T('Rechter Winkel bei C: Pythagoras mit AB als Hypotenuse.', 'Right angle at C: use Pythagoras with AB as the hypotenuse.'),
      sketch: { kind: 'thales', phi: 2 * deg(Math.asin(a / c)), sides: { a: `${a} cm`, b: '?', c: `${c} cm` } },
    };
  },
  inscribed: (r) => {
    const m = pick(r, [60, 70, 84, 90, 100, 110, 120, 130]);
    return {
      question: T(`A, B und C liegen auf einem Kreis um M, C auf dem größeren Bogen. Der Winkel AMB ist ${m}°. Wie groß ist der Winkel bei C?`, `A, B and C lie on a circle around M, C on the larger arc. The angle AMB is ${m}°. How big is the angle at C?`),
      answer: m / 2,
      tolerance: 0.001,
      unit: DEGREE,
      solution: both((l) => `${m}° ${div(l)} 2 = ${m / 2}°`),
      hint: T('Bei Thales gehören 180° bei M zu 90° bei C.', 'With Thales, 180° at M belongs to 90° at C.'),
      sketch: { kind: 'chord', half: m / 2, phi: 115, M: `${m}°`, C: '?' },
    };
  },
  tangent: (r) => {
    const { a, b, c } = triple(r);
    return {
      question: T(`Ein Kreis um O hat den Radius ${a} cm. P ist ${c} cm von O entfernt. Wie lang ist die Strecke von P zum Berührpunkt T der Tangente?`, `A circle around O has the radius ${a} cm. P is ${c} cm from O. How long is the segment from P to the point of contact T of the tangent?`),
      answer: b,
      tolerance: 0.001,
      unit: CM,
      solution: T(`Rechter Winkel bei T: √(${c}² − ${a}²) = √${b * b} = ${b} cm`, `Right angle at T: √(${c}² − ${a}²) = √${b * b} = ${b} cm`),
      hint: T('Die Tangente steht senkrecht auf dem Radius.', 'The tangent is perpendicular to the radius.'),
      sketch: { kind: 'tangent', k: c / a, r: `${a} cm`, d: `${c} cm`, t: '?' },
    };
  },
  rect: (r) => {
    const { a, b, c } = triple(r);
    return {
      question: T(`Aus einem runden Stamm mit ${c} cm Durchmesser wird ein ${a} cm breiter Balken gesägt. Alle vier Kanten liegen am Rand. Wie hoch ist er?`, `A beam ${a} cm wide is cut from a round log with a diameter of ${c} cm. All four edges touch the rim. How tall is it?`),
      answer: b,
      tolerance: 0.001,
      unit: CM,
      solution: T(`Diagonale = Durchmesser: √(${c}² − ${a}²) = √${b * b} = ${b} cm`, `diagonal = diameter: √(${c}² − ${a}²) = √${b * b} = ${b} cm`),
      hint: T('Welche Strecke im Rechteck ist so lang wie der Durchmesser?', 'Which segment in the rectangle is as long as the diameter?'),
      sketch: { kind: 'rect', k: a / c, b: `${a} cm`, h: '?' },
    };
  },
  area: (r) => {
    const { a, b, c } = triple(r);
    return {
      question: T(`C liegt auf dem Thaleskreis über AB. |AC| = ${b} cm und |BC| = ${a} cm. Wie groß ist die Fläche des Dreiecks ABC?`, `C lies on the Thales circle over AB. |AC| = ${b} cm and |BC| = ${a} cm. What is the area of triangle ABC?`),
      answer: (a * b) / 2,
      tolerance: 0.001,
      unit: T('cm²', 'cm²'),
      solution: both((l) => `${a} ${mul(l)} ${b} ${div(l)} 2 = ${(a * b) / 2} cm²`),
      hint: T('Die beiden Seiten stehen senkrecht aufeinander.', 'The two sides are perpendicular to each other.'),
      sketch: { kind: 'thales', phi: 2 * deg(Math.asin(a / c)), sides: { a: `${a} cm`, b: `${b} cm` } },
    };
  },
  tangentAngle: (r) => {
    const a = pick(r, [40, 46, 50, 60, 64, 70, 80]);
    return {
      question: T(`Die zwei Tangenten von P an einen Kreis um O schließen ${a}° ein. Wie groß ist der Winkel zwischen den Radien zu den Berührpunkten T₁ und T₂?`, `The two tangents from P to a circle around O make an angle of ${a}°. How big is the angle between the radii to the points of contact T₁ and T₂?`),
      answer: 180 - a,
      tolerance: 0.001,
      unit: DEGREE,
      solution: T(`Viereck: 360° − 90° − 90° − ${a}° = ${180 - a}°`, `Quadrilateral: 360° − 90° − 90° − ${a}° = ${180 - a}°`),
      hint: T('Im Viereck sind alle Winkel zusammen 360°. Zwei davon kennst du.', 'In a quadrilateral all angles add up to 360°. You know two of them.'),
      sketch: { kind: 'tangent', k: 1 / Math.sin((a * Math.PI) / 360), P: `${a}°`, O: '?' },
    };
  },
  circum: (r) => {
    const { a, b, c } = triple(r);
    return {
      question: T(`Ein rechtwinkliges Dreieck hat die Katheten ${a} cm und ${b} cm. Wie groß ist der Radius seines Umkreises?`, `A right triangle has legs of ${a} cm and ${b} cm. What is the radius of its circumcircle?`),
      answer: c / 2,
      tolerance: 0.001,
      unit: CM,
      solution: both((l) => `c = √(${a}² + ${b}²) = ${c} cm, r = ${c} ${div(l)} 2 = ${n(c / 2, l)} cm`),
      hint: T('Die Hypotenuse ist der Durchmesser des Umkreises.', 'The hypotenuse is the diameter of the circumcircle.'),
      sketch: { kind: 'thales', phi: 2 * deg(Math.asin(a / c)), right: true, sides: { a: `${a} cm`, b: `${b} cm` } },
    };
  },
  double: (r) => {
    const c = pick(r, [25, 32, 38, 40, 44, 55, 62, 70]);
    return {
      question: T(`A, B und C liegen auf einem Kreis um M. Der Winkel bei C ist ${c}°. Wie groß ist der Winkel AMB?`, `A, B and C lie on a circle around M. The angle at C is ${c}°. How big is the angle AMB?`),
      answer: 2 * c,
      tolerance: 0.001,
      unit: DEGREE,
      solution: both((l) => `2 ${mul(l)} ${c}° = ${2 * c}°`),
      hint: T('Bei Thales gehören 90° bei C zu 180° bei M.', 'With Thales, 90° at C belongs to 180° at M.'),
      sketch: { kind: 'chord', half: c, phi: 110, C: `${c}°`, M: '?' },
    };
  },
  coords: (r) => {
    const { a, b, c } = triple(r);
    return {
      question: both((l) => (l === 'de' ? `A${pointText(-c, 0, l)} und B${pointText(c, 0, l)}. C(${a} | y) liegt oberhalb der x-Achse, der Winkel bei C ist 90°. Wie groß ist y?` : `A${pointText(-c, 0, l)} and B${pointText(c, 0, l)}. C(${a}, y) lies above the x-axis and the angle at C is 90°. What is y?`)),
      answer: b,
      tolerance: 0.001,
      unit: NONE,
      solution: T(`r = ${c}: ${a}² + y² = ${c}², y = √${b * b} = ${b}`, `r = ${c}: ${a}² + y² = ${c}², y = √${b * b} = ${b}`),
      hint: T(`C liegt auf dem Kreis um den Ursprung mit Radius ${c}.`, `C lies on the circle around the origin with radius ${c}.`),
      sketch: { kind: 'coords', r: c, pts: [[-c, 0, 'A'], [c, 0, 'B']] },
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

/** Zahl lesen, auch mit Bruch, Einheit und „x = …“: „−1/2“, „0,25“, „64 cm²“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/(cm²|cm|m|°|grad|degrees|degree)$/i, '');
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
