/**
 * Aufgaben der Ansicht „Üben“: die klassische Reihe (nv = 0, unverändert aus
 * `solidTask`) und je eine Reihe für Grundniveau und erweitertes Niveau.
 * Nummer und Art hängen fest zusammen; jede Lösung kommt aus den Zahlen der Aufgabe.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { bestRadius, parseNumber, solidTask, tube, checkSolid, type MaterialId, type SolidTask } from './model';
import { glue } from './ui';

export interface Txt {
  de: string;
  en: string;
}

export type NetShape = 'prisma' | 'zylinder';
/** Netzbilder: richtig oder typischer Fehler. */
export type NetVariant = 'ok' | 'sameSide' | 'oneBase' | 'wrongEdge';

/** Skizze zu den Angaben; Gesuchtes steht als „?“ darin. */
export type Sketch =
  | { kind: 'cyl'; r: Txt; h: Txt; note?: Txt; /** h : r, damit die Form zu den Zahlen passt */ ratio?: number }
  | { kind: 'prism'; corners: number; h: Txt; base: Txt }
  | { kind: 'tri'; g: Txt; hg: Txt; h: Txt }
  | { kind: 'rtri'; a: Txt; b: Txt; c: Txt; h: Txt }
  | { kind: 'trap'; a: Txt; c: Txt; t: Txt; l: Txt }
  | { kind: 'tent'; w: Txt; h: Txt; s: Txt; l: Txt }
  | { kind: 'tube'; ra: Txt; ri: Txt; h: Txt }
  | { kind: 'nets'; shape: NetShape; variants: NetVariant[] }
  | { kind: 'cube'; text: Txt }
  | { kind: 'two'; kr: number; kh: number; left: Txt; right: Txt }
  | { kind: 'trough'; w: Txt; h: Txt; l: Txt; water: number; level: Txt }
  | { kind: 'can'; v: Txt; r: Txt; h: Txt; ratio: number };

export type TaskKind =
  | 'gv'
  | 'cylV'
  | 'mantle'
  | 'surf'
  | 'units'
  | 'net'
  | 'truth'
  | 'dblH'
  | 'trapV'
  | 'height'
  | 'radius'
  | 'tent'
  | 'tube'
  | 'dblR'
  | 'bestCan'
  | 'troughH'
  | 'truth2';

export const BASIC_KINDS: readonly TaskKind[] = ['gv', 'net', 'cylV', 'truth', 'mantle', 'units', 'surf', 'dblH'];
export const ADVANCED_KINDS: readonly TaskKind[] = ['trapV', 'truth2', 'height', 'tent', 'radius', 'tube', 'dblR', 'bestCan', 'troughH'];

export type Level = '0' | '1' | '2';

export interface Task {
  kind: TaskKind | 'classic';
  level: 1 | 2;
  question: Txt;
  /** Sollwert; bei Auswahlaufgaben die Nummer ab 1. */
  answer: number;
  tolerance: number;
  unit: string;
  options?: Txt[];
  solution: Txt[];
  hint: Txt;
  sketch: Sketch;
  classic?: SolidTask;
}

const T = (de: string, en: string): Txt => ({ de: glue(de), en: glue(en) });
const num = (x: number, d = 2): Txt => ({ de: formatNumber(x, 'de', { decimals: d }), en: formatNumber(x, 'en', { decimals: d }) });
/** Text mit Zahlen: {0}, {1} … werden je Sprache eingesetzt. */
const F = (de: string, en: string, ...v: (number | Txt)[]): Txt => {
  const fill = (s: string, lang: 'de' | 'en') =>
    s.replace(/\{(\d+)\}/g, (_, i: string) => {
      const x = v[Number(i)]!;
      return typeof x === 'number' ? num(x, 4)[lang] : x[lang];
    });
  return { de: glue(fill(de, 'de')), en: glue(fill(en, 'en')) };
};

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const round = (x: number, d: number) => Math.round(x * 10 ** d + 1e-9) / 10 ** d;

type Built = Omit<Task, 'kind' | 'level'>;

const approx = (answer: number) => Math.max(0.051, 0.005 * answer);

interface Statement {
  text: Txt;
  ok: boolean;
  why: Txt;
  sketch: Sketch;
}

const Q = (de: string, en: string): Txt => ({ de, en });
const cylSketch = (r: string, h: string): Sketch => ({ kind: 'cyl', r: Q(r, r), h: Q(h, h) });

/** Wahre und falsche Aussagen abwechselnd. */
const BASIC_TRUTHS: readonly Statement[] = [
  {
    text: T('Verdoppelt man die Höhe eines Zylinders, verdoppelt sich sein Volumen.', 'Doubling the height of a cylinder doubles its volume.'),
    ok: true,
    why: T('V = G · h: G bleibt, h wird doppelt so groß.', 'V = G · h: G stays, h doubles.'),
    sketch: cylSketch('r', '2h'),
  },
  {
    text: T('Die Grundfläche eines Prismas muss immer unten liegen.', 'The base of a prism must always be at the bottom.'),
    ok: false,
    why: T('Die Grundflächen sind die beiden deckungsgleichen Flächen, egal wie das Prisma liegt.', 'The bases are the two congruent faces, however the prism is placed.'),
    sketch: { kind: 'tri', g: Q('g', 'g'), hg: Q('h_g', 'h_g'), h: Q('h', 'h') },
  },
  {
    text: T('Der Mantel eines Zylinders lässt sich zu einem Rechteck ausrollen.', 'The curved surface of a cylinder unrolls into a rectangle.'),
    ok: true,
    why: T('Die eine Seite ist der Umfang u = 2π · r, die andere die Höhe h.', 'One side is the circumference u = 2π · r, the other the height h.'),
    sketch: cylSketch('r', 'h'),
  },
  {
    text: T('1 cm³ ist dasselbe wie 1 l.', '1 cm³ is the same as 1 l.'),
    ok: false,
    why: T('1 l = 1 dm³ = 1000 cm³. 1 cm³ ist 1 ml.', '1 l = 1 dm³ = 1000 cm³. 1 cm³ is 1 ml.'),
    sketch: { kind: 'cube', text: Q('1 cm³ = ?', '1 cm³ = ?') },
  },
  {
    text: T('Zur Oberfläche eines Prismas gehören zwei Grundflächen und der Mantel.', 'The surface of a prism consists of two bases and the lateral surface.'),
    ok: true,
    why: T('O = 2 · G + M.', 'O = 2 · G + M.'),
    sketch: { kind: 'prism', corners: 5, h: Q('h', 'h'), base: Q('G', 'G') },
  },
  {
    text: T('Ein Zylinder ist ein Prisma mit einem Dreieck als Grundfläche.', 'A cylinder is a prism with a triangular base.'),
    ok: false,
    why: T('Die Grundfläche des Zylinders ist ein Kreis.', 'The base of a cylinder is a circle.'),
    sketch: cylSketch('r', 'h'),
  },
];

const ADVANCED_TRUTHS: readonly Statement[] = [
  {
    text: T('Verdoppelt man den Radius eines Zylinders, vervierfacht sich sein Volumen (bei gleicher Höhe).', 'Doubling the radius of a cylinder quadruples its volume (same height).'),
    ok: true,
    why: T('V = π · r² · h: Aus r² wird (2r)² = 4r².', 'V = π · r² · h: r² becomes (2r)² = 4r².'),
    sketch: { kind: 'two', kr: 2, kh: 1, left: Q('r', 'r'), right: Q('2r', '2r') },
  },
  {
    text: T('Verdoppelt man r und h, so wird die Oberfläche eines Zylinders doppelt so groß.', 'Doubling both r and h doubles the surface area of a cylinder.'),
    ok: false,
    why: T('Alle Längen doppelt: Flächen werden 4-mal, Volumen 8-mal so groß.', 'All lengths doubled: areas become 4 times, volumes 8 times as large.'),
    sketch: { kind: 'two', kr: 2, kh: 2, left: Q('r, h', 'r, h'), right: Q('2r, 2h', '2r, 2h') },
  },
  {
    text: T('Bei festem Volumen hat die Dose mit h = 2r die kleinste Oberfläche.', 'For a fixed volume, the can with h = 2r has the smallest surface area.'),
    ok: true,
    why: T('Die günstigste Dose ist so hoch wie ihr Durchmesser.', 'The cheapest can is as high as its diameter.'),
    sketch: { kind: 'can', v: Q('V', 'V'), r: Q('r', 'r'), h: Q('h', 'h'), ratio: 2 },
  },
  {
    text: T('Zwei Prismen mit gleich großer Grundfläche und gleicher Höhe haben immer die gleiche Oberfläche.', 'Two prisms with the same base area and height always have the same surface area.'),
    ok: false,
    why: T('Das Volumen ist gleich, aber der Umfang der Grundfläche und damit der Mantel können verschieden sein.', 'The volume is equal, but the perimeter of the base and so the lateral surface can differ.'),
    sketch: { kind: 'prism', corners: 4, h: Q('h', 'h'), base: Q('G', 'G') },
  },
  {
    text: T('Füllt man eine liegende Dreiecksrinne gleichmäßig, steigt das Wasser anfangs schneller als später.', 'If you fill a V-shaped trough at a steady rate, the water rises faster at first than later.'),
    ok: true,
    why: T('Unten ist die Rinne schmal; je höher, desto breiter ist die Wasserfläche.', 'The trough is narrow at the bottom; higher up the water surface is wider.'),
    sketch: { kind: 'trough', w: Q('b', 'b'), h: Q('t', 't'), l: Q('l', 'l'), water: 0.4, level: Q('h', 'h') },
  },
  {
    text: T('Ein Rohr mit halb so großem Innenradius wie Außenradius braucht nur halb so viel Material wie ein voller Stab.', 'A tube whose inner radius is half the outer radius needs only half as much material as a solid rod.'),
    ok: false,
    why: T('Das Loch hat (½)² = ¼ der Fläche. Es bleiben ¾ des Materials.', 'The hole has (½)² = ¼ of the area. ¾ of the material remains.'),
    sketch: { kind: 'tube', ra: Q('R', 'R'), ri: Q('R/2', 'R/2'), h: Q('h', 'h') },
  },
];

function truth(list: readonly Statement[], nr: number): Built {
  const s = list[nr % list.length]!;
  return {
    question: { de: `Stimmt das? „${s.text.de}“`, en: `True or false? “${s.text.en}”` },
    answer: s.ok ? 1 : 2,
    tolerance: 0,
    unit: '',
    options: [Q('Stimmt', 'True'), Q('Stimmt nicht', 'False')],
    solution: [s.ok ? Q('Stimmt.', 'True.') : Q('Stimmt nicht.', 'False.'), s.why],
    hint: T('Setze Zahlen ein und rechne nach.', 'Try it with numbers.'),
    sketch: s.sketch,
  };
}

const builders: Record<TaskKind, (r: Rnd, nr: number) => Built> = {
  gv: (r) => {
    const g = pick(r, [12, 15, 18, 24, 30, 45]);
    const h = pick(r, [4, 5, 6, 8, 10]);
    const corners = pick(r, [3, 5, 6]);
    return {
      question: F('Ein Prisma hat die Grundfläche G = {0} cm² und die Höhe h = {1} cm. Wie groß ist sein Volumen in cm³?', 'A prism has base area G = {0} cm² and height h = {1} cm. What is its volume in cm³?', g, h),
      answer: g * h,
      tolerance: 1e-6,
      unit: 'cm³',
      solution: [T('V = G · h', 'V = G · h'), F('V = {0} cm² · {1} cm = {2} cm³', 'V = {0} cm² · {1} cm = {2} cm³', g, h, g * h)],
      hint: T('Volumen = Grundfläche mal Höhe.', 'Volume = base area times height.'),
      sketch: { kind: 'prism', corners, h: F('h = {0} cm', 'h = {0} cm', h), base: F('G = {0} cm²', 'G = {0} cm²', g) },
    };
  },
  cylV: (r) => {
    const rad = pick(r, [3, 4, 5]);
    const h = pick(r, [8, 10, 12]);
    const v = Math.PI * rad * rad * h;
    return {
      question: F('Ein Glas ist innen ein Zylinder mit r = {0} cm und h = {1} cm. Wie viele cm³ fasst es? Runde auf eine Nachkommastelle.', 'A glass is a cylinder inside with r = {0} cm and h = {1} cm. How many cm³ does it hold? Round to one decimal place.', rad, h),
      answer: round(v, 1),
      tolerance: approx(v),
      unit: 'cm³',
      solution: [T('V = π · r² · h', 'V = π · r² · h'), F('V = π · {0}² · {1} ≈ {2} cm³', 'V = π · {0}² · {1} ≈ {2} cm³', rad, h, num(v, 1))],
      hint: T('Kreisfläche π · r² mal Höhe.', 'Circle area π · r² times height.'),
      sketch: { kind: 'cyl', r: F('r = {0} cm', 'r = {0} cm', rad), h: F('h = {0} cm', 'h = {0} cm', h), note: Q('V = ?', 'V = ?'), ratio: h / rad },
    };
  },
  mantle: (r) => {
    const corners = pick(r, [3, 5, 6]);
    const u = corners === 3 ? pick(r, [12, 15, 18]) : corners === 5 ? pick(r, [15, 20, 25]) : pick(r, [18, 24, 30]);
    const h = pick(r, [5, 6, 7, 9]);
    return {
      question: F('Der Umfang der Grundfläche eines Prismas ist u = {0} cm, die Höhe h = {1} cm. Wie groß ist der Mantel M in cm²?', 'The base of a prism has perimeter u = {0} cm, the height is h = {1} cm. What is the lateral surface M in cm²?', u, h),
      answer: u * h,
      tolerance: 1e-6,
      unit: 'cm²',
      solution: [T('M = u · h (ein Rechteck)', 'M = u · h (a rectangle)'), F('M = {0} cm · {1} cm = {2} cm²', 'M = {0} cm · {1} cm = {2} cm²', u, h, u * h)],
      hint: T('Abgerollt ist der Mantel ein Rechteck: u mal h.', 'Unrolled, the lateral surface is a rectangle: u times h.'),
      sketch: { kind: 'prism', corners, h: F('h = {0} cm', 'h = {0} cm', h), base: F('u = {0} cm', 'u = {0} cm', u) },
    };
  },
  surf: (r) => {
    const [a, b, c] = pick(r, [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ] as const);
    const h = pick(r, [5, 10]);
    const o = a * b + (a + b + c) * h;
    return {
      question: F('Ein Prisma hat als Grundfläche ein rechtwinkliges Dreieck mit den Seiten {0} cm, {1} cm und {2} cm. Es ist {3} cm hoch. Wie groß ist die Oberfläche in cm²?', 'A prism has a right-angled triangle with sides {0} cm, {1} cm and {2} cm as its base. It is {3} cm high. What is its surface area in cm²?', a, b, c, h),
      answer: o,
      tolerance: 1e-6,
      unit: 'cm²',
      solution: [F('2 · G = 2 · ½ · {0} · {1} = {2} cm²', '2 · G = 2 · ½ · {0} · {1} = {2} cm²', a, b, a * b), F('M = u · h = {0} · {1} = {2} cm²', 'M = u · h = {0} · {1} = {2} cm²', a + b + c, h, (a + b + c) * h), F('O = {0} + {1} = {2} cm²', 'O = {0} + {1} = {2} cm²', a * b, (a + b + c) * h, o)],
      hint: T('Zwei Dreiecke und drei Rechtecke: O = 2 · G + u · h.', 'Two triangles and three rectangles: O = 2 · G + u · h.'),
      sketch: { kind: 'rtri', a: F('{0} cm', '{0} cm', a), b: F('{0} cm', '{0} cm', b), c: F('{0} cm', '{0} cm', c), h: F('{0} cm', '{0} cm', h) },
    };
  },
  units: (r) => {
    const [fromUnit, value, unit, factor] = pick(r, [
      ['cm³', 2500, 'l', 0.001],
      ['l', 0.75, 'ml', 1000],
      ['m³', 0.4, 'l', 1000],
      ['ml', 330, 'cm³', 1],
      ['dm³', 12, 'ml', 1000],
      ['l', 1500, 'm³', 0.001],
      ['ml', 850, 'l', 0.001],
    ] as const);
    const out = round(value * factor, 6);
    return {
      question: F('Rechne um: {0} {1} = ? {2}', 'Convert: {0} {1} = ? {2}', value, Q(fromUnit, fromUnit), Q(unit, unit)),
      answer: out,
      tolerance: 1e-6,
      unit,
      solution: [T('1 l = 1 dm³ = 1000 cm³, 1 ml = 1 cm³, 1 m³ = 1000 l', '1 l = 1 dm³ = 1000 cm³, 1 ml = 1 cm³, 1 m³ = 1000 l'), F('{0} {1} = {2} {3}', '{0} {1} = {2} {3}', value, Q(fromUnit, fromUnit), out, Q(unit, unit))],
      hint: T('1 l = 1 dm³ = 1000 cm³.', '1 l = 1 dm³ = 1000 cm³.'),
      sketch: { kind: 'cube', text: F('{0} {1} = ? {2}', '{0} {1} = ? {2}', value, Q(fromUnit, fromUnit), Q(unit, unit)) },
    };
  },
  net: (r, nr) => {
    const shape: NetShape = nr % 2 ? 'zylinder' : 'prisma';
    const variants: NetVariant[] = ['ok', 'sameSide', 'oneBase', 'wrongEdge'];
    for (let i = variants.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [variants[i], variants[j]] = [variants[j]!, variants[i]!];
    }
    const answer = variants.indexOf('ok') + 1;
    return {
      question:
        shape === 'prisma'
          ? T('Welches Netz lässt sich zu einem Dreiecksprisma falten?', 'Which net folds into a triangular prism?')
          : T('Welches Netz lässt sich zu einem Zylinder formen?', 'Which net can be made into a cylinder?'),
      answer,
      tolerance: 0,
      unit: '',
      options: [1, 2, 3, 4].map((i) => Q(`Netz ${i}`, `Net ${i}`)),
      solution: [
        F('Richtig ist Netz {0}.', 'Net {0} is correct.', answer),
        shape === 'prisma'
          ? T('Drei Rechtecke nebeneinander, je ein Dreieck oben und unten.', 'Three rectangles side by side, one triangle above and one below.')
          : T('Ein Rechteck mit einem Kreis an jeder langen Seite (Länge 2π · r).', 'A rectangle with one circle on each long side (length 2π · r).'),
      ],
      hint: T('Wo landen die Grundflächen nach dem Falten?', 'Where do the bases end up after folding?'),
      sketch: { kind: 'nets', shape, variants },
    };
  },
  truth: (_r, nr) => truth(BASIC_TRUTHS, nr),
  truth2: (_r, nr) => truth(ADVANCED_TRUTHS, nr),
  dblH: (r) => {
    const k = pick(r, [2, 3, 4]);
    const rad = pick(r, [3, 4, 5]);
    const word = k === 2 ? Q('verdoppelt', 'doubled') : k === 3 ? Q('verdreifacht', 'tripled') : Q('vervierfacht', 'quadrupled');
    return {
      question: F('Die Höhe eines Zylinders mit r = {0} cm wird {1}, der Radius bleibt. Mit welchem Faktor wächst das Volumen?', 'The height of a cylinder with r = {0} cm is {1}, the radius stays. By what factor does the volume grow?', rad, word),
      answer: k,
      tolerance: 1e-6,
      unit: '',
      solution: [T('V = π · r² · h: V wächst im selben Maß wie h.', 'V = π · r² · h: V grows in proportion to h.'), F('Faktor {0}', 'Factor {0}', k)],
      hint: T('Wie oft passt der alte Zylinder in den neuen?', 'How often does the old cylinder fit into the new one?'),
      sketch: { kind: 'two', kr: 1, kh: k, left: Q('h', 'h'), right: Q(`${k}h`, `${k}h`) },
    };
  },
  trapV: (r) => {
    const a = pick(r, [4, 5, 6]);
    const c = pick(r, [2, 3]);
    const t = pick(r, [1.5, 2]);
    const l = pick(r, [10, 20, 25]);
    const g = ((a + c) / 2) * t;
    return {
      question: F('Ein Graben ist oben {0} m und unten {1} m breit, {2} m tief und {3} m lang. Wie viele m³ Erde wurden ausgehoben?', 'A ditch is {0} m wide at the top, {1} m at the bottom, {2} m deep and {3} m long. How many m³ of soil were dug out?', a, c, t, l),
      answer: g * l,
      tolerance: 0.001,
      unit: 'm³',
      solution: [F('G = ½ · ({0} + {1}) · {2} = {3} m²', 'G = ½ · ({0} + {1}) · {2} = {3} m²', a, c, t, g), F('V = G · {0} = {1} m³', 'V = G · {0} = {1} m³', l, g * l)],
      hint: T('Der Querschnitt ist ein Trapez: G = ½ · (a + c) · t.', 'The cross-section is a trapezium: G = ½ · (a + c) · t.'),
      sketch: { kind: 'trap', a: F('{0} m', '{0} m', a), c: F('{0} m', '{0} m', c), t: F('{0} m', '{0} m', t), l: F('{0} m', '{0} m', l) },
    };
  },
  height: (r) => {
    const g = pick(r, [20, 24, 30, 36]);
    const h = pick(r, [7, 9, 12, 15]);
    const corners = pick(r, [3, 4, 5]);
    return {
      question: F('Ein Prisma hat G = {0} cm² und das Volumen V = {1} cm³. Wie hoch ist es in cm?', 'A prism has G = {0} cm² and volume V = {1} cm³. How high is it in cm?', g, g * h),
      answer: h,
      tolerance: 0.001,
      unit: 'cm',
      solution: [T('h = V : G', 'h = V ÷ G'), F('h = {0} : {1} = {2} cm', 'h = {0} ÷ {1} = {2} cm', g * h, g, h)],
      hint: T('V = G · h nach h umstellen.', 'Solve V = G · h for h.'),
      sketch: { kind: 'prism', corners, h: Q('h = ?', 'h = ?'), base: F('G = {0} cm²', 'G = {0} cm²', g) },
    };
  },
  radius: (r) => {
    const rad = pick(r, [2, 3, 4, 5]);
    const h = pick(r, [6, 8, 10]);
    const v = round(Math.PI * rad * rad * h, 0);
    return {
      question: F('Ein Zylinder ist {0} cm hoch und hat etwa V = {1} cm³. Wie groß ist der Radius in cm? Runde auf eine Nachkommastelle.', 'A cylinder is {0} cm high and has about V = {1} cm³. What is its radius in cm? Round to one decimal place.', h, v),
      answer: rad,
      tolerance: 0.051,
      unit: 'cm',
      solution: [T('r = √(V : (π · h))', 'r = √(V ÷ (π · h))'), F('r = √({0} : (π · {1})) ≈ {2} cm', 'r = √({0} ÷ (π · {1})) ≈ {2} cm', v, h, rad)],
      hint: T('Erst G = V : h, dann r = √(G : π).', 'First G = V ÷ h, then r = √(G ÷ π).'),
      sketch: { kind: 'cyl', r: Q('r = ?', 'r = ?'), h: F('h = {0} cm', 'h = {0} cm', h), note: F('V = {0} cm³', 'V = {0} cm³', v), ratio: h / rad },
    };
  },
  tent: (r) => {
    const [w, h, s] = pick(r, [
      [1.8, 1.2, 1.5],
      [2.4, 0.9, 1.5],
      [1.6, 1.5, 1.7],
    ] as const);
    const l = pick(r, [2, 2.5, 3]);
    const tri = w * h;
    const roof = 2 * s * l;
    return {
      question: F('Ein Zelt ist ein liegendes Prisma: vorn und hinten ein gleichschenkliges Dreieck ({0} m breit, {1} m hoch, Schenkel {2} m), Länge {3} m. Wie viel Stoff braucht man ohne Boden in m²?', 'A tent is a lying prism: an isosceles triangle at the front and back ({0} m wide, {1} m high, legs {2} m), length {3} m. How much fabric in m² is needed, without a floor?', w, h, s, l),
      answer: round(tri + roof, 4),
      tolerance: 0.011,
      unit: 'm²',
      solution: [F('Dreiecke: 2 · ½ · {0} · {1} = {2} m²', 'Triangles: 2 · ½ · {0} · {1} = {2} m²', w, h, tri), F('Dach: 2 · {0} · {1} = {2} m²', 'Roof: 2 · {0} · {1} = {2} m²', s, l, roof), F('zusammen {0} m²', 'together {0} m²', tri + roof)],
      hint: T('Zwei Dreiecke und zwei Rechtecke (Schenkel mal Länge).', 'Two triangles and two rectangles (leg times length).'),
      sketch: { kind: 'tent', w: F('{0} m', '{0} m', w), h: F('{0} m', '{0} m', h), s: F('{0} m', '{0} m', s), l: F('{0} m', '{0} m', l) },
    };
  },
  tube: (r) => {
    const [material, name] = pick(r, [
      ['stahl', Q('Stahl', 'steel')],
      ['kupfer', Q('Kupfer', 'copper')],
      ['kunststoff', Q('Kunststoff', 'plastic')],
    ] as const) as readonly [MaterialId, Txt];
    const ra = pick(r, [3, 4, 5]);
    const ri = ra - pick(r, [0.5, 1]);
    const h = pick(r, [100, 150, 200]);
    const t = tube(ra, ri, h, material);
    const kg = t.mass / 1000;
    return {
      question: F('Ein Rohr aus {0} (Dichte {1} g/cm³) hat R = {2} cm, r = {3} cm und ist {4} cm lang. Wie viele kg wiegt es? Runde auf eine Nachkommastelle.', 'A {0} tube (density {1} g/cm³) has R = {2} cm, r = {3} cm and is {4} cm long. How many kg does it weigh? Round to one decimal place.', name, t.density, ra, ri, h),
      answer: round(kg, 1),
      tolerance: approx(kg),
      unit: 'kg',
      solution: [F('V = π · ({0}² − {1}²) · {2} ≈ {3} cm³', 'V = π · ({0}² − {1}²) · {2} ≈ {3} cm³', ra, ri, h, num(t.volume, 1)), F('m = V · {0} g/cm³ ≈ {1} g ≈ {2} kg', 'm = V · {0} g/cm³ ≈ {1} g ≈ {2} kg', t.density, num(t.mass, 0), num(kg, 1))],
      hint: T('Volumen mit Außenradius minus Volumen mit Innenradius, dann mal Dichte.', 'Volume with outer radius minus volume with inner radius, then times density.'),
      sketch: { kind: 'tube', ra: F('R = {0} cm', 'R = {0} cm', ra), ri: F('r = {0} cm', 'r = {0} cm', ri), h: F('{0} cm', '{0} cm', h) },
    };
  },
  dblR: (r) => {
    const k = pick(r, [2, 3]);
    const h = pick(r, [8, 10, 12]);
    const word = k === 2 ? Q('verdoppelt', 'doubled') : Q('verdreifacht', 'tripled');
    return {
      question: F('Der Radius eines Zylinders wird {0}, die Höhe {1} cm bleibt. Mit welchem Faktor wächst das Volumen?', 'The radius of a cylinder is {0}, the height {1} cm stays. By what factor does the volume grow?', word, h),
      answer: k * k,
      tolerance: 1e-6,
      unit: '',
      solution: [F('V = π · ({0}r)² · h = {1} · π · r² · h', 'V = π · ({0}r)² · h = {1} · π · r² · h', k, k * k), F('Faktor {0}', 'Factor {0}', k * k)],
      hint: T('Der Radius steht im Quadrat.', 'The radius is squared.'),
      sketch: { kind: 'two', kr: k, kh: 1, left: Q('r', 'r'), right: Q(`${k}r`, `${k}r`) },
    };
  },
  bestCan: (r) => {
    const v = pick(r, [330, 425, 500, 850]);
    const rb = bestRadius(v);
    return {
      question: F('Eine Dose soll {0} cm³ fassen und möglichst wenig Blech brauchen. Dann ist h = 2r. Wie groß ist r in cm? Runde auf eine Nachkommastelle.', 'A can is to hold {0} cm³ using as little metal as possible. Then h = 2r. What is r in cm? Round to one decimal place.', v),
      answer: round(rb, 1),
      tolerance: 0.051,
      unit: 'cm',
      solution: [T('V = π · r² · 2r = 2π · r³', 'V = π · r² · 2r = 2π · r³'), F('r = ∛({0} : (2π)) ≈ {1} cm', 'r = ∛({0} ÷ (2π)) ≈ {1} cm', v, num(rb, 1))],
      hint: T('Setze h = 2r in V = π · r² · h ein.', 'Put h = 2r into V = π · r² · h.'),
      sketch: { kind: 'can', v: F('{0} cm³', '{0} cm³', v), r: Q('r = ?', 'r = ?'), h: Q('h = 2r', 'h = 2r'), ratio: 2 },
    };
  },
  troughH: (r) => {
    const w = pick(r, [40, 60]);
    const h = pick(r, [20, 30, 40]);
    const l = pick(r, [100, 150, 200]);
    const [share, f] = pick(r, [
      [0.25, 0.5],
      [0.5, Math.SQRT1_2],
      [0.64, 0.8],
    ] as const);
    const full = (w * h * l) / 2 / 1000;
    const got = h * f;
    return {
      question: F('Eine V-förmige Rinne ist oben {0} cm breit, {1} cm tief und {2} cm lang. Sie fasst {3} l. Wie hoch steht das Wasser bei {4} l? Runde auf eine Nachkommastelle (cm).', 'A V-shaped trough is {0} cm wide at the top, {1} cm deep and {2} cm long. It holds {3} l. How high is the water with {4} l? Round to one decimal place (cm).', w, h, l, full, full * share),
      answer: round(got, 1),
      tolerance: 0.11,
      unit: 'cm',
      solution: [F('Wasserdreieck ähnlich zur Rinne: V : {0} = (x : {1})²', 'Water triangle similar to the trough: V ÷ {0} = (x ÷ {1})²', full, h), F('x = {0} · √({1} : {2}) {4} {3} cm', 'x = {0} · √({1} ÷ {2}) {4} {3} cm', h, full * share, full, num(got, 1), f === Math.SQRT1_2 ? Q('≈', '≈') : Q('=', '='))],
      hint: T('Halbe Höhe heißt nur ein Viertel des Volumens.', 'Half the height means only a quarter of the volume.'),
      sketch: { kind: 'trough', w: F('{0} cm', '{0} cm', w), h: F('{0} cm', '{0} cm', h), l: F('{0} cm', '{0} cm', l), water: share, level: Q('x = ?', 'x = ?') },
    };
  },
};

/** Die bisherige Reihe: gleiche Nummer, gleiche Zahlen wie früher. */
function classicTask(q: number): Task {
  const t = solidTask(q, seededRandom(q * 7919 + 101));
  const v = { g: t.g, hg: t.hg, h: t.h, r: t.r };
  const question =
    t.kind === 'prismV'
      ? F('Ein Prisma hat als Grundfläche ein Dreieck mit g = {0} cm und h_g = {1} cm. Es ist {2} cm hoch. Berechne das Volumen in cm³.', 'A prism has a triangular base with g = {0} cm and h_g = {1} cm. It is {2} cm high. Calculate its volume in cm³.', v.g, v.hg, v.h)
      : t.kind === 'cylV'
        ? F('Ein Zylinder hat den Radius {0} cm und die Höhe {1} cm. Berechne das Volumen in cm³ (eine Nachkommastelle).', 'A cylinder has radius {0} cm and height {1} cm. Calculate its volume in cm³ (one decimal place).', v.r, v.h)
        : t.kind === 'cylO'
          ? F('Ein Zylinder hat den Radius {0} cm und die Höhe {1} cm. Berechne die Oberfläche in cm² (eine Nachkommastelle).', 'A cylinder has radius {0} cm and height {1} cm. Calculate its surface area in cm² (one decimal place).', v.r, v.h)
          : F('In eine Dose mit dem Radius {0} cm sollen {1} ml passen. Wie hoch muss sie innen sein (in cm, eine Nachkommastelle)?', 'A can with radius {0} cm is to hold {1} ml. How high must it be inside (in cm, one decimal place)?', v.r, t.volume);
  const solution =
    t.kind === 'prismV'
      ? F('V = ½ · {0} · {1} · {2} = {3} cm³', 'V = ½ · {0} · {1} · {2} = {3} cm³', v.g, v.hg, v.h, num(t.answer))
      : t.kind === 'cylV'
        ? F('V = π · {0}² · {1} ≈ {2} cm³', 'V = π · {0}² · {1} ≈ {2} cm³', v.r, v.h, num(t.answer, 1))
        : t.kind === 'cylO'
          ? F('O = 2π · {0}² + 2π · {0} · {1} ≈ {2} cm²', 'O = 2π · {0}² + 2π · {0} · {1} ≈ {2} cm²', v.r, v.h, num(t.answer, 1))
          : F('h = {0} : (π · {1}²) ≈ {2} cm', 'h = {0} ÷ (π · {1}²) ≈ {2} cm', t.volume, v.r, num(t.answer, 1));
  const hint =
    t.kind === 'prismV'
      ? T('V = G · h mit G = ½ · g · h_g.', 'V = G · h with G = ½ · g · h_g.')
      : t.kind === 'cylV'
        ? T('V = π · r² · h', 'V = π · r² · h')
        : t.kind === 'cylO'
          ? T('O = 2 · π · r² + 2 · π · r · h (zwei Kreise und der Mantel).', 'O = 2 · π · r² + 2 · π · r · h (two circles and the curved surface).')
          : T('1 ml = 1 cm³; h = V : (π · r²).', '1 ml = 1 cm³; h = V ÷ (π · r²).');
  const cm = (x: number, name: string): Txt => F('{0} = {1} cm', '{0} = {1} cm', Q(name, name), x);
  const sketch: Sketch =
    t.kind === 'prismV'
      ? { kind: 'tri', g: cm(v.g, 'g'), hg: cm(v.hg, 'h_g'), h: cm(v.h, 'h') }
      : t.kind === 'can'
        ? { kind: 'can', v: F('{0} ml', '{0} ml', t.volume), r: cm(v.r, 'r'), h: Q('h = ?', 'h = ?'), ratio: t.answer / v.r }
        : { kind: 'cyl', ratio: v.h / v.r, r: cm(v.r, 'r'), h: cm(v.h, 'h'), note: t.kind === 'cylV' ? Q('V = ?', 'V = ?') : Q('O = ?', 'O = ?') };
  return { kind: 'classic', level: 1, question, answer: t.answer, tolerance: approx(t.answer), unit: t.kind === 'cylO' ? 'cm²' : t.kind === 'can' ? 'cm' : 'cm³', solution: [solution], hint, sketch, classic: t };
}

/** Aufgabe Nr. q der Reihe `level` ('0' = bisherige Aufgaben, '1', '2'). */
export function makeTask(q: number, level: Level | string = '1'): Task {
  if (level === '0') return classicTask(q);
  const adv = level === '2';
  const kinds = adv ? ADVANCED_KINDS : BASIC_KINDS;
  const i = Math.max(1, Math.round(q)) - 1;
  const kind = kinds[i % kinds.length]!;
  const rand = seededRandom(i * 7321 + (adv ? 5003 : 41));
  rand();
  return { kind, level: adv ? 2 : 1, ...builders[kind](rand, Math.floor(i / kinds.length)) };
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

export function judge(task: Task, text: string): Verdict {
  if (task.classic) return checkSolid(task.classic, text);
  const raw = text.trim().replace(/[−–]/g, '-');
  const got = parseNumber(joinThousands(raw, task.answer));
  if (got === null) return { ok: false, got };
  return { ok: task.options ? got === task.answer : Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}

export const checkTask = (task: Task, text: string): boolean => judge(task, text).ok;
