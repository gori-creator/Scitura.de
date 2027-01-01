/**
 * Aufgaben der Ansicht „Üben“: Grundniveau und erhöhtes Niveau. Nummer und Art
 * hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import type { Bag } from './steps';

export interface Txt {
  de: string;
  en: string;
}
type Lang = 'de' | 'en';

export const BASIC_TYPES = ['read', 'check', 'count', 'rearrange', 'equate', 'findY', 'fruit', 'numbers', 'truth'] as const;
export const ADVANCED_TYPES = ['add', 'insert', 'never', 'tariff', 'model', 'meet', 'fruit2', 'rectangle', 'ages', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. */
export type Sketch =
  | {
      kind: 'plot';
      /** Geraden y = m x + t. */
      lines: readonly { m: number; t: number; name?: string }[];
      x: [number, number];
      y: [number, number];
      point?: { x: number; y: number; name: string };
      xName?: Txt;
      yName?: Txt;
      ask?: string;
      /** Ohne Gitter und Zahlen: Die Lösung ließe sich sonst ablesen. */
      bare?: boolean;
      equal?: boolean;
      /** Gitter in ganzen Zahlen: zum genauen Ablesen. */
      fine?: boolean;
    }
  | { kind: 'fruit'; rows: readonly { bag: Bag; cents: number }[] }
  | { kind: 'rect'; a: Txt; b: Txt; ratio: number }
  | { kind: 'road'; gap: number; toward: boolean; bike: number; car: number };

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
const pt = (x: number, y: number, l: Lang) => (l === 'de' ? `(${n(x, l)} | ${n(y, l)})` : `(${n(x, l)}, ${n(y, l)})`);
const money = (cent: number, l: Lang) => (l === 'de' ? `${(cent / 100).toFixed(2).replace('.', ',')}\u00a0€` : `€${(cent / 100).toFixed(2)}`);
const NONE = T('', '');

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;

/** Summe aus Gliedern „k · Name“ in üblicher Schreibweise: „2x − y“, „−x + 3“. */
export function sumText(terms: readonly (readonly [number, string])[], l: Lang): string {
  let out = '';
  for (const [k, name] of terms) {
    if (k === 0) continue;
    const abs = Math.abs(k);
    const num = abs === 1 && name ? '' : n(abs, l);
    out += out ? ` ${k < 0 ? '−' : '+'} ${num}${name}` : `${k < 0 ? '−' : ''}${num}${name}`;
  }
  return out || '0';
}
/** „y = 2x − 1“. */
const nf = (m: number, t: number, l: Lang) => `y = ${sumText([[m, 'x'], [t, '']], l)}`;
/** Eingesetzt: „2 · (−1) + 3“. */
const put = (m: number, x: number, t: number, l: Lang) => `${m === 1 ? n(x, l) : m === -1 ? `−${q(x, l)}` : `${n(m, l)} ${mul(l)} ${q(x, l)}`}${t === 0 ? '' : ` ${t < 0 ? '−' : '+'} ${n(Math.abs(t), l)}`}`;
/** „2x + y = 5“. */
const gf = (a: number, b: number, c: number, l: Lang) => `${sumText([[a, 'x'], [b, 'y']], l)} = ${n(c, l)}`;

/** Ausschnitt um den Punkt, der Ursprung ist immer dabei. */
function frame(x: number, y: number): { x: [number, number]; y: [number, number] } {
  return { x: [Math.min(0, x) - 2, Math.max(0, x) + 2], y: [Math.min(0, y) - 2, Math.max(0, y) + 2] };
}

/** Zwei verschiedene ganzzahlige Steigungen und der Schnittpunkt. */
function cross(r: Rnd) {
  const m1 = pick(r, [1, 2, 3]);
  const m2 = pick(r, [-1, -2, 0.5, -3]);
  const x = m2 === 0.5 ? pick(r, [2, -2, 4]) : pick(r, [1, 2, 3, -1, -2]);
  const y = pick(r, [1, 2, 3, 4, -1, -2]);
  return { m1, t1: y - m1 * x, m2, t2: y - m2 * x, x, y };
}

const claims = (list: readonly [string, string, boolean, string, string][]) => list;

export const BASIC_CLAIMS = claims([
  ['Der Schnittpunkt erfüllt beide Gleichungen.', 'The intersection satisfies both equations.', true, 'Er liegt auf beiden Geraden.', 'It lies on both lines.'],
  ['Geraden mit verschiedenen Steigungen schneiden sich genau einmal.', 'Lines with different slopes intersect exactly once.', true, 'Verschiedene Richtungen: genau ein gemeinsamer Punkt.', 'Different directions: exactly one common point.'],
  ['Parallele, verschiedene Geraden ergeben unendlich viele Lösungen.', 'Distinct parallel lines give infinitely many solutions.', false, 'Sie haben keinen gemeinsamen Punkt, also keine Lösung.', 'They have no common point, so there is no solution.'],
  ['Für die Probe reicht eine der beiden Gleichungen.', 'For the check, one of the two equations is enough.', false, 'Auf einer Geraden liegen viele Punkte. Erst beide zusammen zählen.', 'Many points lie on one line. Both equations must hold.'],
  ['Auf einer Geraden liegen unendlich viele Lösungen ihrer Gleichung.', 'A line contains infinitely many solutions of its equation.', true, 'Jeder Punkt der Geraden erfüllt die Gleichung.', 'Every point on the line satisfies the equation.'],
  ['Gleicher y-Achsenabschnitt heißt: parallel.', 'Equal y-intercepts mean parallel.', false, 'Parallel heißt gleiche Steigung. Gleicher y-Achsenabschnitt: Die Geraden treffen sich auf der y-Achse.', 'Parallel means equal slope. With equal y-intercepts the lines meet on the y-axis.'],
  ['Multipliziert man eine Gleichung mit 2, bleibt die Gerade gleich.', 'Multiplying an equation by 2 leaves the line unchanged.', true, 'Dieselben Punkte erfüllen auch die neue Gleichung.', 'The same points satisfy the new equation.'],
  ['Die Lösung eines Gleichungssystems ist immer ganzzahlig.', 'The solution of a system is always made of whole numbers.', false, 'Brüche sind auch möglich, zum Beispiel x = 4/3.', 'Fractions are possible too, for example x = 4/3.'],
]);

export const ADVANCED_CLAIMS = claims([
  ['Führt die Rechnung auf 0 = 5, gibt es keine Lösung.', 'If the calculation ends with 0 = 5, there is no solution.', true, 'Die Aussage ist immer falsch: parallele Geraden.', 'The statement is always false: parallel lines.'],
  ['Führt die Rechnung auf 0 = 0, ist x = 0 die Lösung.', 'If the calculation ends with 0 = 0, the solution is x = 0.', false, '0 = 0 gilt immer: unendlich viele Lösungen.', '0 = 0 always holds: infinitely many solutions.'],
  ['Addiert man zwei Gleichungen, geht die neue Gerade durch denselben Schnittpunkt.', 'If you add two equations, the new line passes through the same intersection.', true, 'Der Schnittpunkt erfüllt beide Gleichungen, also auch ihre Summe.', 'The intersection satisfies both equations, hence also their sum.'],
  ['Zwei Geraden können sich genau zweimal schneiden.', 'Two lines can intersect exactly twice.', false, 'Zwei gemeinsame Punkte heißt schon: dieselbe Gerade.', 'Two common points already mean the same line.'],
  ['x = 3 ist eine waagrechte Gerade.', 'x = 3 is a horizontal line.', false, 'Alle Punkte mit x = 3 liegen senkrecht übereinander.', 'All points with x = 3 lie vertically above each other.'],
  ['Beim Einsetzen muss man um einen Term aus mehreren Gliedern eine Klammer setzen.', 'When substituting, an expression with several terms needs brackets.', true, 'Sonst stimmen Vorzeichen und Faktor nicht.', 'Otherwise signs and factors go wrong.'],
  ['Gleichsetzen und Addieren liefern verschiedene Lösungen.', 'Equating and elimination give different solutions.', false, 'Alle Verfahren führen zum selben Schnittpunkt.', 'All methods lead to the same intersection.'],
  ['Sind die Steigungen gleich, gibt es nie genau eine Lösung.', 'If the slopes are equal, there is never exactly one solution.', true, 'Dann sind die Geraden parallel oder identisch.', 'Then the lines are parallel or identical.'],
]);

const EXAMPLE: Sketch = { kind: 'plot', lines: [{ m: 1, t: 1, name: 'I' }, { m: -0.5, t: 4, name: 'II' }], x: [-2, 6], y: [-1, 6], point: { x: 2, y: 3, name: 'S' } };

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
    hint: T('Stell dir die beiden Geraden vor.', 'Picture the two lines.'),
    sketch: EXAMPLE,
  };
}

/** Auswahl mit der richtigen Antwort an zufälliger Stelle. */
function shuffled(r: Rnd, right: Txt, wrong: readonly Txt[]): { choices: Txt[]; answer: number } {
  const list = wrong.filter((w, i) => w.de !== right.de && wrong.findIndex((x) => x.de === w.de) === i);
  const at = Math.floor(r() * (list.length + 1));
  return { choices: [...list.slice(0, at), right, ...list.slice(at)], answer: at + 1 };
}

const fruitText = (b: Bag, l: Lang) => (l === 'de' ? `${b.apples} ${b.apples === 1 ? 'Apfel' : 'Äpfel'} und ${b.bananas} ${b.bananas === 1 ? 'Banane' : 'Bananen'}` : `${b.apples} ${b.apples === 1 ? 'apple' : 'apples'} and ${b.bananas} ${b.bananas === 1 ? 'banana' : 'bananas'}`);

const builders: Record<TaskType, (r: Rnd) => Built> = {
  read: (r) => {
    const c = cross(r);
    const wantX = r() < 0.5;
    return {
      question: wantX ? T('Lies den Schnittpunkt ab. Wie groß ist x?', 'Read off the intersection. What is x?') : T('Lies den Schnittpunkt ab. Wie groß ist y?', 'Read off the intersection. What is y?'),
      answer: wantX ? c.x : c.y,
      tolerance: 0.11,
      unit: NONE,
      solution: both((l) => `S${pt(c.x, c.y, l)}, ${l === 'de' ? 'also' : 'so'} ${wantX ? 'x' : 'y'} = ${n(wantX ? c.x : c.y, l)}`),
      hint: T('x steht auf der waagrechten Achse, y auf der senkrechten.', 'x is on the horizontal axis, y on the vertical one.'),
      sketch: { kind: 'plot', lines: [{ m: c.m1, t: c.t1, name: 'I' }, { m: c.m2, t: c.t2, name: 'II' }], ...frame(c.x, c.y), equal: true, fine: true },
    };
  },
  check: (r) => {
    const c = cross(r);
    const yes = r() < 0.5;
    // falscher Punkt: liegt auf I, aber nicht auf II
    const x = yes ? c.x : c.x + pick(r, [1, -1, 2]);
    const y = c.m1 * x + c.t1;
    const y2 = c.m2 * x + c.t2;
    return {
      question: both((l) => (l === 'de' ? `I: ${nf(c.m1, c.t1, l)}, II: ${nf(c.m2, c.t2, l)}. Ist ${pt(x, y, l)} die Lösung?` : `I: ${nf(c.m1, c.t1, l)}, II: ${nf(c.m2, c.t2, l)}. Is ${pt(x, y, l)} the solution?`)),
      choices: [T('Ja', 'Yes'), T('Nein', 'No')],
      answer: yes ? 1 : 2,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `I: ${put(c.m1, x, c.t1, l)} = ${n(y, l)} ✓, II: ${put(c.m2, x, c.t2, l)} = ${n(y2, l)} ${yes ? '✓' : '✗'}`),
      hint: T('Setz den Punkt in beide Gleichungen ein.', 'Substitute the point into both equations.'),
      sketch: { kind: 'plot', lines: [{ m: c.m1, t: c.t1, name: 'I' }, { m: c.m2, t: c.t2, name: 'II' }], ...frame(c.x, c.y), bare: true },
    };
  },
  count: (r) => {
    const kind = pick(r, [0, 1, 2] as const);
    const m = pick(r, [2, 3, -1, -2, 1]);
    const t = pick(r, [1, 2, 4, -3]);
    const k = pick(r, [2, 3]);
    // Zweite Gleichung in allgemeiner Form: k·y − k·m2·x = k·t2
    const m2 = kind === 0 ? -m : m;
    const t2 = kind === 2 ? t : t + pick(r, [2, -4, 3]);
    return {
      question: both((l) => `I: ${nf(m, t, l)}, II: ${gf(-k * m2, k, k * t2, l)}. ${l === 'de' ? 'Wie viele Lösungen hat das System?' : 'How many solutions does the system have?'}`),
      choices: [T('genau eine', 'exactly one'), T('keine', 'none'), T('unendlich viele', 'infinitely many')],
      answer: kind + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `II: ${nf(m2, t2, l)}. ${[T('Verschiedene Steigungen: genau eine Lösung.', 'Different slopes: exactly one solution.'), T('Gleiche Steigung, verschiedene y-Achsenabschnitte: keine Lösung.', 'Same slope, different y-intercepts: no solution.'), T('Dieselbe Gerade: unendlich viele Lösungen.', 'The same line: infinitely many solutions.')][kind]![l]}`),
      hint: T('Lös II nach y auf und vergleiche Steigung und y-Achsenabschnitt.', 'Solve II for y and compare slope and y-intercept.'),
      sketch: { kind: 'plot', lines: [{ m, t, name: 'I' }], x: [-4, 4], y: [Math.min(-2, t - 4), Math.max(3, t + 3)] },
    };
  },
  rearrange: (r) => {
    const m = pick(r, [2, -2, 3, -1, 0.5, -3]);
    const t = pick(r, [1, 2, 3, -1, -4, 5]);
    const b = m === 0.5 ? 2 : pick(r, [1, 2, -1]);
    const line = (a: number, c: number) => both((l) => nf(a, c, l));
    return {
      question: both((l) => `${l === 'de' ? 'Lös nach y auf:' : 'Solve for y:'} ${gf(-b * m, b, b * t, l)}`),
      ...shuffled(r, line(m, t), [line(-m, t), line(m, b * t), line(-m, -t), line(m, -t)].slice(0, 4)),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${b === 1 ? '' : `${sumText([[b, 'y']], l)} = ${sumText([[b * m, 'x'], [b * t, '']], l)}, `}${nf(m, t, l)}`),
      hint: T('Bring den Teil mit x auf die andere Seite. Teile dann durch die Zahl vor y.', 'Move the x part to the other side. Then divide by the number before y.'),
      sketch: { kind: 'plot', lines: [{ m, t }], x: [-4, 4], y: [Math.min(-2, t - 3), Math.max(3, t + 3)], bare: true },
    };
  },
  equate: (r) => {
    const c = cross(r);
    const d = c.m1 - c.m2;
    return {
      question: both((l) => `I: ${nf(c.m1, c.t1, l)}, II: ${nf(c.m2, c.t2, l)}. ${l === 'de' ? 'Setz gleich. Wie groß ist x?' : 'Equate. What is x?'}`),
      answer: c.x,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `${sumText([[c.m1, 'x'], [c.t1, '']], l)} = ${sumText([[c.m2, 'x'], [c.t2, '']], l)}, ${sumText([[d, 'x']], l)} = ${n(c.t2 - c.t1, l)}, x = ${n(c.x, l)}`),
      hint: T('Alle x auf eine Seite, alle Zahlen auf die andere.', 'All x on one side, all numbers on the other.'),
      sketch: { kind: 'plot', lines: [{ m: c.m1, t: c.t1, name: 'I' }, { m: c.m2, t: c.t2, name: 'II' }], ...frame(c.x, c.y), bare: true, ask: 'x = ?' },
    };
  },
  findY: (r) => {
    const c = cross(r);
    return {
      question: both((l) => (l === 'de' ? `Zwei Geraden schneiden sich bei x = ${n(c.x, l)}. Eine ist ${nf(c.m1, c.t1, l)}. Wie groß ist y?` : `Two lines intersect at x = ${n(c.x, l)}. One of them is ${nf(c.m1, c.t1, l)}. What is y?`)),
      answer: c.y,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `y = ${put(c.m1, c.x, c.t1, l)}${c.m1 === 1 && c.t1 === 0 ? '' : ` = ${n(c.y, l)}`}`),
      hint: T('Setz x in die Gleichung ein.', 'Substitute x into the equation.'),
      sketch: { kind: 'plot', lines: [{ m: c.m1, t: c.t1 }, { m: c.m2, t: c.t2 }], ...frame(c.x, c.y), bare: true, ask: 'y = ?' },
    };
  },
  fruit: (r) => {
    const apple = pick(r, [40, 50, 60, 70]);
    const banana = pick(r, [30, 35, 45, 55]);
    const b = pick(r, [1, 2, 3]);
    const more = pick(r, [1, 2]);
    const a = pick(r, [1, 2]);
    const one = { apples: a + more, bananas: b };
    const two = { apples: a, bananas: b };
    const c1 = one.apples * apple + b * banana;
    const c2 = two.apples * apple + b * banana;
    return {
      question: both((l) => (l === 'de' ? `${fruitText(one, l)} kosten ${money(c1, l)}. ${fruitText(two, l)} kosten ${money(c2, l)}. Was kostet ein Apfel in €?` : `${fruitText(one, l)} cost ${money(c1, l)}. ${fruitText(two, l)} cost ${money(c2, l)}. What does one apple cost in €?`)),
      answer: apple / 100,
      tolerance: 0.001,
      unit: T('€', '€'),
      solution: both((l) => `${l === 'de' ? 'Unterschied' : 'Difference'}: ${more === 1 ? (l === 'de' ? '1 Apfel' : '1 apple') : l === 'de' ? `${more} Äpfel` : `${more} apples`} = ${money(c1 - c2, l)}${more === 1 ? '' : `, ${l === 'de' ? '1 Apfel' : '1 apple'} = ${money(apple, l)}`}`),
      hint: T('Vergleiche: Was ist in der ersten Tüte mehr drin?', 'Compare: what is extra in the first bag?'),
      sketch: { kind: 'fruit', rows: [{ bag: one, cents: c1 }, { bag: two, cents: c2 }] },
    };
  },
  numbers: (r) => {
    const x = pick(r, [6, 7, 8, 9, 11, 12, 15]);
    const y = pick(r, [1, 2, 3, 4, 5]);
    return {
      question: T(`Die Summe zweier Zahlen ist ${x + y}, ihre Differenz ${x - y}. Wie heißt die größere Zahl?`, `The sum of two numbers is ${x + y}, their difference ${x - y}. What is the larger number?`),
      answer: x,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `x + y = ${x + y}, x − y = ${x - y}. ${l === 'de' ? 'Addieren' : 'Add'}: 2x = ${2 * x}, x = ${x}`),
      hint: T('x + y und x − y addieren: y fällt weg.', 'Add x + y and x − y: y disappears.'),
      sketch: { kind: 'plot', lines: [{ m: -1, t: x + y, name: 'x + y' }, { m: 1, t: y - x, name: 'x − y' }], x: [-1, (x + y) * 1.05], y: [-2, Math.max(y * 2.2, 6)], bare: true, ask: 'x = ?' },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  add: (r) => {
    const x = pick(r, [1, 2, 3, -1, -2, 4]);
    const y = pick(r, [1, 2, 3, -1, -2]);
    const a1 = pick(r, [1, 2, 3]);
    const b1 = pick(r, [2, 3, 1]);
    const k = pick(r, [1, 2]);
    const a2 = pick(r, [2, 3, 5]);
    const b2 = -b1 * k;
    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    const s = a1 * k + a2;
    return {
      question: both((l) => `I: ${gf(a1, b1, c1, l)}, II: ${gf(a2, b2, c2, l)}. ${l === 'de' ? 'Wie groß ist x?' : 'What is x?'}`),
      answer: x,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `${k === 1 ? 'I + II' : `${k} ${mul(l)} I + II`}: ${sumText([[s, 'x']], l)} = ${n(c1 * k + c2, l)}, x = ${n(x, l)}`),
      hint: k === 1 ? T('Addiere beide Gleichungen: y fällt weg.', 'Add both equations: y disappears.') : T('Nimm Gleichung I mal 2, dann addiere.', 'Multiply equation I by 2, then add.'),
      sketch: { kind: 'plot', lines: [{ m: -a1 / b1, t: c1 / b1, name: 'I' }, { m: -a2 / b2, t: c2 / b2, name: 'II' }], ...frame(x, y), bare: true, ask: 'x = ?' },
    };
  },
  insert: (r) => {
    const x = pick(r, [1, 2, 3, 4, -1]);
    const m = pick(r, [2, 3, -2, -1]);
    const t = pick(r, [1, -1, 2, -3, 4]);
    const y = m * x + t;
    const b = pick(r, [1, 2, 3].filter((k) => 3 + k * m !== 0));
    const c = 3 * x + b * y;
    return {
      question: both((l) => `I: ${nf(m, t, l)}, II: ${gf(3, b, c, l)}. ${l === 'de' ? 'Setz I in II ein. Wie groß ist x?' : 'Substitute I into II. What is x?'}`),
      answer: x,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `3x + ${b === 1 ? '' : `${b} ${mul(l)} `}(${sumText([[m, 'x'], [t, '']], l)}) = ${n(c, l)}, ${sumText([[3 + b * m, 'x'], [b * t, '']], l)} = ${n(c, l)}${3 + b * m === 1 ? '' : `, ${sumText([[3 + b * m, 'x']], l)} = ${n(c - b * t, l)}`}, x = ${n(x, l)}`),
      hint: T('Ersetze y in II durch den Term aus I und setz eine Klammer.', 'Replace y in II by the expression from I and use brackets.'),
      sketch: { kind: 'plot', lines: [{ m, t, name: 'I' }, { m: -3 / b, t: c / b, name: 'II' }], ...frame(x, y), bare: true, ask: 'x = ?' },
    };
  },
  never: (r) => {
    const m = pick(r, [2, 3, -2, 1.5, -1, 4]);
    const b = pick(r, [2, 4]);
    const t = pick(r, [1, 3, -2]);
    return {
      question: both((l) => (l === 'de' ? `I: ${nf(m, t, l)}, II: ax + ${b}y = ${n(b * (t + 2), l)}. Für welches a gibt es keine Lösung?` : `I: ${nf(m, t, l)}, II: ax + ${b}y = ${n(b * (t + 2), l)}. For which a is there no solution?`)),
      answer: -b * m,
      tolerance: 0.006,
      unit: NONE,
      solution: both((l) => `II: ${l === 'de' ? 'Steigung' : 'slope'} −a/${b} = ${n(m, l)}, a = ${n(-b * m, l)}. ${l === 'de' ? 'Parallel, aber nicht identisch.' : 'Parallel but not identical.'}`),
      hint: T('Keine Lösung: gleiche Steigung. Lös II nach y auf.', 'No solution: same slope. Solve II for y.'),
      sketch: { kind: 'plot', lines: [{ m, t, name: 'I' }, { m, t: t + 2, name: 'II' }], x: [-4, 4], y: [Math.min(-2, t - 3), Math.max(4, t + 5)], bare: true, ask: 'a = ?' },
    };
  },
  tariff: (r) => {
    const p1 = pick(r, [5, 6, 8]);
    const d = pick(r, [2, 4, 5, 10]);
    const x = pick(r, [50, 100, 150, 200]);
    const g2 = pick(r, [0, 3, 5]);
    const g1 = g2 + (d * x) / 100;
    const p2 = p1 + d;
    return {
      question: both((l) => (l === 'de' ? `Tarif A: ${n(g1, l)} € Grundgebühr und ${p1} ct je Minute. Tarif B: ${g2 ? `${n(g2, l)} € und` : 'keine Grundgebühr,'} ${p2} ct je Minute. Nach wie vielen Minuten kosten beide gleich viel?` : `Tariff A: €${n(g1, l)} basic fee and ${p1} ct per minute. Tariff B: ${g2 ? `€${n(g2, l)} and` : 'no basic fee,'} ${p2} ct per minute. After how many minutes do both cost the same?`)),
      answer: x,
      tolerance: 0.006,
      unit: T('min', 'min'),
      solution: both((l) => `${n(p1 / 100, l)}x + ${n(g1, l)} = ${n(p2 / 100, l)}x${g2 ? ` + ${n(g2, l)}` : ''}, ${n(g1 - g2, l)} = ${n(d / 100, l)}x, x = ${x}`),
      hint: T('Rechne mit € je Minute: 5 ct = 0,05 €. Dann gleichsetzen.', 'Use € per minute: 5 ct = €0.05. Then equate.'),
      sketch: { kind: 'plot', lines: [{ m: p1 / 100, t: g1, name: 'A' }, { m: p2 / 100, t: g2, name: 'B' }], x: [-x * 0.12, x * 1.7], y: [-g1 * 0.15, g1 + (p2 / 100) * x * 1.5], bare: true, xName: T('min', 'min'), yName: T('€', '€'), ask: 'x = ?' },
    };
  },
  model: (r) => {
    const a = pick(r, [5, 6, 8]);
    const k = pick(r, [2, 3, 4]);
    const kids = pick(r, [20, 30, 24]);
    const big = pick(r, [5, 10, 12]);
    const price = a + k;
    const sum = big * price + kids * a;
    const s = (p: string, c: string) => both(() => `x + y = ${p}; ${c}`);
    const right = s(String(big + kids), `${price}x + ${a}y = ${sum}`);
    return {
      question: T(`Im Kino sind ${big + kids} Leute. Erwachsene zahlen ${price} €, Kinder ${a} €. Die Kasse hat ${sum} € eingenommen. Welches System passt? (x: Erwachsene, y: Kinder)`, `There are ${big + kids} people in a cinema. Adults pay €${price}, children €${a}. The box office took €${sum}. Which system fits? (x: adults, y: children)`),
      ...shuffled(r, right, [s(String(big + kids), `${a}x + ${price}y = ${sum}`), s(String(sum), `${price}x + ${a}y = ${big + kids}`), s(String(price + a), `x + y = ${sum}`)]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${l === 'de' ? 'Personen' : 'People'}: x + y = ${big + kids}. ${l === 'de' ? 'Geld' : 'Money'}: ${price}x + ${a}y = ${sum}. ${l === 'de' ? `Lösung: ${big} Erwachsene, ${kids} Kinder.` : `Solution: ${big} adults, ${kids} children.`}`),
      hint: T('Eine Gleichung zählt Personen, die andere Geld.', 'One equation counts people, the other money.'),
      sketch: { kind: 'plot', lines: [{ m: -1, t: big + kids, name: 'I' }, { m: -price / a, t: sum / a, name: 'II' }], x: [-3, big * 2.4], y: [-4, (big + kids) * 1.15], bare: true },
    };
  },
  meet: (r) => {
    const toward = r() < 0.5;
    const bike = pick(r, [15, 20]);
    const car = pick(r, [60, 75, 45, 80]);
    const v = toward ? bike + car : car - bike;
    const min = pick(r, [20, 30, 40, 60, 12].filter((m) => Number.isInteger((v * m) / 60)));
    const gap = (v * min) / 60;
    return {
      question: toward ? T(`Ein Fahrrad (${bike} km/h) und ein Auto (${car} km/h) starten ${gap} km voneinander entfernt und fahren aufeinander zu. Nach wie vielen Minuten treffen sie sich?`, `A bike (${bike} km/h) and a car (${car} km/h) start ${gap} km apart and travel towards each other. After how many minutes do they meet?`) : T(`Ein Fahrrad (${bike} km/h) hat ${gap} km Vorsprung. Ein Auto (${car} km/h) fährt hinterher. Nach wie vielen Minuten holt es das Fahrrad ein?`, `A bike (${bike} km/h) is ${gap} km ahead. A car (${car} km/h) follows. After how many minutes does it catch up?`),
      answer: min,
      tolerance: 0.5,
      unit: T('min', 'min'),
      solution: both((l) => `${toward ? `${bike}x = ${gap} − ${car}x` : `${car}x = ${bike}x + ${gap}`}, ${v}x = ${gap}, x = ${n(min / 60, l, 3)} h ${Math.abs((min / 60) * 1000 - Math.round((min / 60) * 1000)) < 1e-9 ? '=' : '≈'} ${min} min`.replace(/h ≈/, 'h,').replace(/x = (0[.,]333|0[.,]667)/, 'x ≈ $1')),
      hint: toward ? T('In jeder Stunde wird der Abstand um beide Geschwindigkeiten kleiner.', 'Every hour the gap shrinks by both speeds.') : T('In jeder Stunde holt das Auto die Differenz der Geschwindigkeiten auf.', 'Every hour the car gains the difference of the speeds.'),
      sketch: { kind: 'road', gap, toward, bike, car },
    };
  },
  fruit2: (r) => {
    const apple = pick(r, [40, 45, 55, 60]);
    const banana = pick(r, [30, 35, 50]);
    const one = { apples: pick(r, [1, 2]), bananas: 1 };
    const two = { apples: one.apples === 1 ? 3 : 1, bananas: 2 };
    const c1 = one.apples * apple + banana;
    const c2 = two.apples * apple + 2 * banana;
    const d = 2 * one.apples - two.apples;
    return {
      question: both((l) => (l === 'de' ? `${fruitText(one, l)} kosten ${money(c1, l)}. ${fruitText(two, l)} kosten ${money(c2, l)}. Was kostet eine Banane in €?` : `${fruitText(one, l)} cost ${money(c1, l)}. ${fruitText(two, l)} cost ${money(c2, l)}. What does one banana cost in €?`)),
      answer: banana / 100,
      tolerance: 0.001,
      unit: T('€', '€'),
      solution: both((l) => {
        const diff = d > 0 ? `2 ${mul(l)} I − II` : `II − 2 ${mul(l)} I`;
        const k = Math.abs(d);
        const af = l === 'de' ? (k === 1 ? '1 Apfel' : `${k} Äpfel`) : k === 1 ? '1 apple' : `${k} apples`;
        return `${diff}: ${af} = ${money(k * apple, l)}${k === 1 ? '' : `, ${l === 'de' ? '1 Apfel' : '1 apple'} = ${money(apple, l)}`}. ${l === 'de' ? 'Banane' : 'Banana'}: ${money(c1, l)} − ${one.apples === 1 ? '' : `${one.apples} ${mul(l)} `}${money(apple, l)} = ${money(banana, l)}`;
      }),
      hint: T('Verdopple den ersten Einkauf: gleich viele Bananen.', 'Double the first purchase: equally many bananas.'),
      sketch: { kind: 'fruit', rows: [{ bag: one, cents: c1 }, { bag: two, cents: c2 }] },
    };
  },
  rectangle: (r) => {
    const b = pick(r, [3, 4, 5, 6, 8]);
    const d = pick(r, [2, 3, 4, 7]);
    const a = b + d;
    return {
      question: T(`Ein Rechteck hat den Umfang ${2 * (a + b)} cm. Es ist ${d} cm länger als breit. Wie breit ist es?`, `A rectangle has a perimeter of ${2 * (a + b)} cm. It is ${d} cm longer than it is wide. How wide is it?`),
      answer: b,
      tolerance: 0.006,
      unit: T('cm', 'cm'),
      solution: both((l) => `2x + 2y = ${2 * (a + b)}, x = y + ${d}. ${l === 'de' ? 'Einsetzen' : 'Substitute'}: 4y + ${2 * d} = ${2 * (a + b)}, y = ${b}`),
      hint: T('x: Länge, y: Breite. Setz x = y + … in den Umfang ein.', 'x: length, y: width. Put x = y + … into the perimeter.'),
      sketch: { kind: 'rect', a: T(`x = y + ${d}`, `x = y + ${d}`), b: T('y = ?', 'y = ?'), ratio: b / a },
    };
  },
  ages: (r) => {
    const k = pick(r, [3, 4]);
    const kid = pick(r, [8, 9, 10, 11, 12]);
    const mum = k * kid;
    return {
      question: T(`Eine Mutter ist ${k}-mal so alt wie ihr Kind. Zusammen sind sie ${mum + kid} Jahre alt. Wie alt ist die Mutter?`, `A mother is ${k} times as old as her child. Together they are ${mum + kid} years old. How old is the mother?`),
      answer: mum,
      tolerance: 0,
      unit: T('Jahre', 'years'),
      solution: both((l) => `x = ${k}y, x + y = ${mum + kid}. ${l === 'de' ? 'Einsetzen' : 'Substitute'}: ${k + 1}y = ${mum + kid}, y = ${kid}, x = ${mum}`),
      hint: T('x: Mutter, y: Kind. Setz x = … · y in die Summe ein.', 'x: mother, y: child. Put x = … × y into the sum.'),
      sketch: { kind: 'plot', lines: [{ m: -1, t: mum + kid, name: 'x + y' }, { m: 1 / k, t: 0, name: `x = ${k}y` }], x: [-3, (mum + kid) * 1.08], y: [-3, kid * 2.6], bare: true, ask: 'x = ?' },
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

/** Zahl lesen, auch mit Bruch, Einheit und „m = …“: „−1/2“, „0,87“, „x = 3“, „30 min“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/^€/, '')
    .replace(/,/g, '.')
    .replace(/(€|ct|km|min|h|cm|jahre|years)$/i, '');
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
