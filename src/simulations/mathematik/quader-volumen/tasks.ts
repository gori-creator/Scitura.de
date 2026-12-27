/**
 * Aufgaben der Ansicht „Üben“: die bisherige Reihe (nv = 0, unverändert aus
 * `cuboidTask`) und je eine Reihe für Grundniveau und erweitertes Niveau.
 * Nummer und Art hängen fest zusammen; jede Lösung kommt aus den Zahlen der Aufgabe.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { checkCuboid, convertVolume, cuboidTask, surfaceArea, volume, type CuboidTask, type UnitId } from './model';
import { holdFormulas } from './ui';

export interface Txt {
  de: string;
  en: string;
}

export type Level = '0' | '1' | '2';
export type Dims3 = [number, number, number];
export interface DimTxt {
  x?: Txt;
  d?: Txt;
  z?: Txt;
}
export interface BoxSketch {
  dims: Dims3;
  labels: DimTxt;
  /** Zeile unter dem Bild */
  note?: Txt;
}

/** Skizze zu den Angaben (maßstäblich); Gesuchtes steht als „?“ darin. */
export type Sketch =
  | ({ kind: 'box'; /** Wasserhöhe in Einheiten von `dims` */ water?: number; /** Schichtlinien */ layers?: boolean; grid?: boolean; open?: boolean } & BoxSketch)
  | { kind: 'cubes'; size: Dims3; heights: number[][]; /** vollen Quader gestrichelt zeigen */ ghost?: boolean; labels?: DimTxt; note?: Txt }
  | { kind: 'stack'; lower: BoxSketch; upper: BoxSketch }
  | { kind: 'cut'; full: Dims3; cut: Dims3; labels: DimTxt; cutLabels: DimTxt }
  | { kind: 'pair'; left: BoxSketch; right: BoxSketch }
  | { kind: 'units'; big: Txt; small: Txt; note: Txt }
  | { kind: 'carton'; carton: Dims3; box: Dims3; labels: DimTxt; boxLabels: DimTxt };

export type TaskKind = 'count' | 'layer' | 'vol' | 'truth' | 'units' | 'edge' | 'surf' | 'comp' | 'missing' | 'double' | 'cube' | 'mixed' | 'fill' | 'boxes';

export const KINDS: readonly TaskKind[] = ['count', 'layer', 'vol', 'truth', 'units', 'edge', 'surf', 'comp', 'missing', 'double', 'cube', 'mixed', 'fill', 'boxes'];

export interface Task {
  kind: TaskKind | 'classic';
  level: 1 | 2;
  question: Txt;
  /** Sollwert; bei Auswahlaufgaben die Nummer ab 1. */
  answer: number;
  unit: string;
  options?: Txt[];
  solution: Txt[];
  hint: Txt;
  sketch: Sketch;
  classic?: CuboidTask;
}

type Core = Omit<Task, 'kind' | 'level'>;

const T = (de: string, en: string): Txt => ({ de: holdFormulas(de), en: holdFormulas(en) });
const fnum = (x: number, lang: 'de' | 'en') => formatNumber(x, lang, { decimals: 3 });
/** Text mit Zahlen: {0}, {1} … werden je Sprache eingesetzt (Zahlen mit Komma bzw. Punkt). */
const F = (de: string, en: string, ...v: (number | string)[]): Txt => {
  const fill = (s: string, lang: 'de' | 'en') =>
    s.replace(/\{(\d+)\}/g, (_, i: string) => {
      const x = v[Number(i)]!;
      return typeof x === 'number' ? fnum(x, lang) : x;
    });
  return T(fill(de, 'de'), fill(en, 'en'));
};
const same = (s: string): Txt => ({ de: s, en: s });
/** Maß mit Einheit, z. B. „2,5 m“. */
const q = (x: number, u: string): Txt => F('{0} ' + u, '{0} ' + u, x);
const dimTxt = (a: number, b: number, c: number, u: string): DimTxt => ({ x: q(a, u), d: q(b, u), z: q(c, u) });

type Rand = () => number;
const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <X>(r: Rand, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;

/** Säulenhöhen, die nach hinten nicht kleiner und nach rechts nicht größer werden: jede Säule ist oben zu sehen. */
export function stairHeights(r: Rand, W: number, T_: number, H: number): number[][] {
  const h: number[][] = [];
  for (let x = 0; x < W; x++) {
    h.push([]);
    for (let d = 0; d < T_; d++) {
      const lo = d > 0 ? h[x]![d - 1]! : 1;
      const hi = x > 0 ? h[x - 1]![d]! : H;
      h[x]!.push(int(r, Math.min(lo, hi), hi));
    }
  }
  return h;
}
export const cubeCount = (heights: number[][]): number => heights.reduce((s, col) => s + col.reduce((a, b) => a + b, 0), 0);
const fullHeights = (W: number, T_: number, H: number) => Array.from({ length: W }, () => Array<number>(T_).fill(H));

const HIDDEN = T('Innen gibt es keine Lücken.', 'There are no gaps inside.');

/** Wahre und falsche Aussagen im Wechsel (je Niveau). */
export const STATEMENTS: Record<1 | 2, { text: Txt; right: boolean; why: Txt; sketch: Sketch }[]> = {
  1: [],
  2: [],
};

const unitsSketch = (cm: boolean, note: Txt): Sketch => ({ kind: 'units', big: same(cm ? '1 dm' : '1 m'), small: same(cm ? '1 cm' : '1 dm'), note });
const pairSketch = (l: Dims3, r: Dims3): Sketch => ({
  kind: 'pair',
  left: { dims: l, labels: dimTxt(...l, 'cm') },
  right: { dims: r, labels: dimTxt(...r, 'cm') },
});

const say = (level: 1 | 2, de: string, en: string, right: boolean, whyDe: string, whyEn: string, sketch: Sketch) => STATEMENTS[level].push({ text: T(de, en), right, why: T(whyDe, whyEn), sketch });
say(1, '1 m³ sind 100 dm³.', '1 m³ is 100 dm³.', false, 'Es sind 10 · 10 · 10 = 1000 dm³.', 'It is 10 · 10 · 10 = 1000 dm³.', unitsSketch(false, T('1 m³ und 1 dm³', '1 m³ and 1 dm³')));
say(1, '1 dm³ ist genau 1 Liter.', '1 dm³ is exactly 1 litre.', true, 'So ist der Liter festgelegt.', 'That is how the litre is defined.', unitsSketch(true, T('1 dm³ und 1 cm³', '1 dm³ and 1 cm³')));
say(1, '1 dm³ sind 100 cm³.', '1 dm³ is 100 cm³.', false, 'Es sind 10 · 10 · 10 = 1000 cm³.', 'It is 10 · 10 · 10 = 1000 cm³.', unitsSketch(true, T('1 dm³ und 1 cm³', '1 dm³ and 1 cm³')));
say(1, '1 cm³ ist genau 1 ml.', '1 cm³ is exactly 1 ml.', true, '1 l = 1000 ml und 1 dm³ = 1000 cm³.', '1 l = 1000 ml and 1 dm³ = 1000 cm³.', unitsSketch(true, T('1 cm³ Wasser ist 1 ml.', '1 cm³ of water is 1 ml.')));
say(1, 'Ein Quader hat 8 Flächen.', 'A cuboid has 8 faces.', false, 'Er hat 6 Flächen. 8 ist die Zahl der Ecken.', 'It has 6 faces. 8 is the number of corners.', { kind: 'box', dims: [4, 2, 3], labels: {} });
say(1, 'Zwei Körper aus gleich vielen gleich großen Würfeln haben das gleiche Volumen.', 'Two solids made of the same number of equal cubes have the same volume.', true, 'Das Volumen zählt nur die Würfel, nicht die Form.', 'The volume counts the cubes, not the shape.', pairSketch([8, 1, 1], [2, 2, 2]));
say(2, 'Verdoppelt man alle Kanten, verdoppelt sich das Volumen.', 'If you double all edges, the volume doubles.', false, 'Es wird 2 · 2 · 2 = 8-mal so groß.', 'It becomes 2 · 2 · 2 = 8 times as big.', pairSketch([2, 1, 2], [4, 2, 4]));
say(2, 'Verdoppelt man nur die Höhe, verdoppelt sich das Volumen.', 'If you double only the height, the volume doubles.', true, 'Es passen doppelt so viele Schichten hinein.', 'Twice as many layers fit in.', pairSketch([3, 2, 2], [3, 2, 4]));
say(2, 'Gleiches Volumen heißt immer gleiche Oberfläche.', 'The same volume always means the same surface area.', false, '8 · 1 · 1 und 2 · 2 · 2 haben beide 8 cm³, aber 34 cm² und 24 cm².', '8 · 1 · 1 and 2 · 2 · 2 both have 8 cm³, but 34 cm² and 24 cm².', pairSketch([8, 1, 1], [2, 2, 2]));
say(2, 'Verdoppelt man alle Kanten, wird die Oberfläche 4-mal so groß.', 'If you double all edges, the surface area becomes 4 times as big.', true, 'Jede Fläche wird doppelt so lang und doppelt so breit.', 'Every face gets twice as long and twice as wide.', pairSketch([3, 2, 1], [6, 4, 2]));
say(2, 'Verdoppelt man nur die Höhe, verdoppelt sich die Oberfläche.', 'If you double only the height, the surface area doubles.', false, 'Boden und Deckel bleiben gleich groß.', 'Bottom and top stay the same size.', pairSketch([3, 2, 2], [3, 2, 4]));
say(2, '1 m³ sind 1 000 000 cm³.', '1 m³ is 1,000,000 cm³.', true, '1000 dm³, und jeder hat 1000 cm³.', '1000 dm³, and each has 1000 cm³.', unitsSketch(false, T('1 m³ und 1 dm³', '1 m³ and 1 dm³')));

const builders: Record<TaskKind, (r: Rand, n: number, adv: boolean) => Core> = {
  count: (r, _n, adv) => {
    const [W, D, H] = [int(r, 3, adv ? 5 : 4), int(r, 2, 3), int(r, 2, adv ? 4 : 3)];
    const heights = adv ? stairHeights(r, W, D, H) : fullHeights(W, D, H);
    const n = cubeCount(heights);
    const cols = heights.map((col) => col.reduce((a, b) => a + b, 0));
    return {
      question: adv
        ? T('Aus wie vielen Würfeln besteht dieser Bau? Zähle auch die verdeckten. Kein Würfel schwebt, und es gibt keine Lücken.', 'How many cubes is this made of? Count the hidden ones too. No cube floats and there are no gaps.')
        : T(`Wie viele kleine Würfel hat dieser Quader? Zähle auch die verdeckten. ${HIDDEN.de}`, `How many small cubes does this cuboid have? Count the hidden ones too. ${HIDDEN.en}`),
      answer: n,
      unit: '',
      solution: [adv ? F('Spalte für Spalte: {0} = {1} Würfel', 'Column by column: {0} = {1} cubes', cols.join(' + '), n) : F('{0} · {1} · {2} = {3} Würfel', '{0} · {1} · {2} = {3} cubes', W, D, H, n)],
      hint: adv ? T('Zähle Stapel für Stapel von links nach rechts.', 'Count stack by stack from left to right.') : T('Zähle eine Schicht. Wie viele Schichten gibt es?', 'Count one layer. How many layers are there?'),
      sketch: { kind: 'cubes', size: [W, D, H], heights },
    };
  },
  layer: (r, _n, adv) => {
    const [a, b, c] = [int(r, 3, adv ? 9 : 6), int(r, 2, adv ? 6 : 4), int(r, 2, 5)];
    if (!adv)
      return {
        question: F('Der Quader besteht aus {0} Schichten übereinander. Wie viele Würfel liegen in einer Schicht?', 'The cuboid has {0} layers on top of each other. How many cubes are in one layer?', c),
        answer: a * b,
        unit: '',
        solution: [F('{0} Reihen mit je {1} Würfeln: {0} · {1} = {2}', '{0} rows of {1} cubes: {0} · {1} = {2}', b, a, a * b)],
        hint: T('Schau dir die oberste Schicht an.', 'Look at the top layer.'),
        sketch: { kind: 'cubes', size: [a, b, c], heights: fullHeights(a, b, c) },
      };
    return {
      question: F('Ein Quader besteht aus {0} Würfeln. Er hat {1} gleiche Schichten. Wie viele Würfel liegen in einer Schicht?', 'A cuboid is made of {0} cubes. It has {1} equal layers. How many cubes are in one layer?', a * b * c, c),
      answer: a * b,
      unit: '',
      solution: [F('{0} : {1} = {2}', '{0} ÷ {1} = {2}', a * b * c, c, a * b)],
      hint: T('Alle Schichten sind gleich groß. Teile gerecht.', 'All layers are the same size. Share equally.'),
      sketch: { kind: 'box', dims: [a, b, c], labels: { z: F('{0} Schichten', '{0} layers', c) }, layers: true, note: F('zusammen {0} Würfel', '{0} cubes altogether', a * b * c) },
    };
  },
  vol: (r, _n, adv) => {
    const u = adv ? 'm' : pick(r, ['cm', 'dm']);
    const [a, b, c] = adv ? [int(r, 6, 25), int(r, 4, 12), pick(r, [2, 3, 4, 5])] : [int(r, 2, 9), int(r, 2, 6), int(r, 2, 7)];
    const V = volume(a, b, c);
    return {
      question: adv
        ? F('Eine Halle ist {0} m lang, {1} m breit und {2} m hoch. Wie groß ist ihr Rauminhalt in m³?', 'A hall is {0} m long, {1} m wide and {2} m high. What is its volume in m³?', a, b, c)
        : F(`Ein Quader ist {0} ${u} lang, {1} ${u} breit und {2} ${u} hoch. Wie groß ist sein Volumen in ${u}³?`, `A cuboid is {0} ${u} long, {1} ${u} wide and {2} ${u} high. What is its volume in ${u}³?`, a, b, c),
      answer: V,
      unit: `${u}³`,
      solution: [F(`V = {0} · {1} · {2} = {3} ${u}³`, `V = {0} · {1} · {2} = {3} ${u}³`, a, b, c, V)],
      hint: T('Länge mal Breite mal Höhe.', 'Length times width times height.'),
      sketch: { kind: 'box', dims: [a, b, c], labels: dimTxt(a, b, c, u), note: same('V = ?') },
    };
  },
  truth: (_r, n, adv) => {
    const list = STATEMENTS[adv ? 2 : 1];
    const s = list[n % list.length]!;
    return {
      question: T(`Stimmt das? „${s.text.de}“`, `Is that right? “${s.text.en}”`),
      answer: s.right ? 1 : 2,
      unit: '',
      options: [T('Stimmt.', 'That is right.'), T('Stimmt nicht.', 'That is not right.')],
      solution: [s.right ? T(`Das stimmt. ${s.why.de}`, `That is right. ${s.why.en}`) : T(`Das stimmt nicht. ${s.why.de}`, `That is not right. ${s.why.en}`)],
      hint: T('Rechne ein Beispiel nach.', 'Work through an example.'),
      sketch: s.sketch,
    };
  },
  units: (r, n, adv) => {
    type U = [from: string, to: string, factor: number, cube: boolean, values: number[]];
    const basic: U[] = [
      ['dm³', 'cm³', 1000, true, [2, 3, 5, 7, 12]],
      ['l', 'ml', 1000, true, [2, 3, 4, 6]],
      ['m³', 'dm³', 1000, false, [2, 4, 5, 9]],
      ['cm³', 'dm³', 0.001, true, [3000, 5000, 8000, 14000]],
    ];
    const advanced: U[] = [
      ['cm³', 'l', 0.001, true, [2500, 750, 4250, 300]],
      ['m³', 'l', 1000, false, [0.4, 1.5, 0.25, 2.3]],
      ['l', 'm³', 0.001, false, [3400, 500, 1250, 80]],
      ['ml', 'dm³', 0.001, true, [75, 1500, 330, 20]],
    ];
    const [from, to, factor, cube, values] = (adv ? advanced : basic)[n % 4]!;
    const x = pick(r, values);
    const y = Math.round(x * factor * 1e6) / 1e6;
    return {
      question: F(`Rechne um: {0} ${from} sind wie viel ${to}?`, `Convert: how many ${to} are {0} ${from}?`, x),
      answer: y,
      unit: to,
      solution: [F(factor >= 1 ? `{0} ${from} = {0} · {1} ${to} = {2} ${to}` : `{0} ${from} = {0} : {1} ${to} = {2} ${to}`, factor >= 1 ? `{0} ${from} = {0} · {1} ${to} = {2} ${to}` : `{0} ${from} = {0} ÷ {1} ${to} = {2} ${to}`, x, factor >= 1 ? factor : Math.round(1 / factor), y)],
      hint: T('Bei Raumeinheiten ist die Umrechnungszahl 1000. 1 l ist 1 dm³.', 'For units of volume the factor is 1000. 1 l is 1 dm³.'),
      sketch: unitsSketch(cube, F(`{0} ${from} = ? ${to}`, `{0} ${from} = ? ${to}`, x)),
    };
  },
  edge: (r, _n, adv) => {
    const [a, b, c] = adv ? [int(r, 5, 12), int(r, 4, 8), int(r, 3, 12)] : [int(r, 2, 6), int(r, 2, 5), int(r, 2, 6)];
    const V = volume(a, b, c);
    return {
      question: adv
        ? F('Ein Quader hat das Volumen {0} cm³. Seine Grundfläche ist {1} cm² groß. Wie hoch ist er in cm?', 'A cuboid has a volume of {0} cm³. Its base is {1} cm². How high is it in cm?', V, a * b)
        : F('Ein Quader hat das Volumen {0} cm³. Er ist {1} cm lang und {2} cm breit. Wie hoch ist er in cm?', 'A cuboid has a volume of {0} cm³. It is {1} cm long and {2} cm wide. How high is it in cm?', V, a, b),
      answer: c,
      unit: 'cm',
      solution: [adv ? F('h = V : G = {0} : {1} = {2} cm', 'h = V ÷ B = {0} ÷ {1} = {2} cm', V, a * b, c) : F('h = {0} : ({1} · {2}) = {0} : {3} = {4} cm', 'h = {0} ÷ ({1} · {2}) = {0} ÷ {3} = {4} cm', V, a, b, a * b, c)],
      hint: T('Wie viele cm³ liegen in einer Schicht von 1 cm Höhe?', 'How many cm³ are in one layer that is 1 cm high?'),
      sketch: { kind: 'box', dims: [a, b, c], labels: { x: q(a, 'cm'), d: q(b, 'cm'), z: same('? cm') }, note: F('V = {0} cm³', 'V = {0} cm³', V) },
    };
  },
  surf: (r, _n, adv) => {
    const [a, b, c] = [int(r, 2, adv ? 9 : 6), int(r, 2, adv ? 7 : 4), int(r, 2, adv ? 6 : 5)];
    const O = adv ? a * b + 2 * a * c + 2 * b * c : surfaceArea(a, b, c);
    const u = adv ? 'dm' : 'cm';
    return {
      question: adv
        ? F('Eine Kiste ohne Deckel ist {0} dm lang, {1} dm breit und {2} dm hoch. Wie viel dm² Holz braucht man für sie?', 'A box without a lid is {0} dm long, {1} dm wide and {2} dm high. How many dm² of wood are needed?', a, b, c)
        : F('Ein Quader ist {0} cm lang, {1} cm breit und {2} cm hoch. Wie groß ist seine Oberfläche in cm²?', 'A cuboid is {0} cm long, {1} cm wide and {2} cm high. What is its surface area in cm²?', a, b, c),
      answer: O,
      unit: `${u}²`,
      solution: adv
        ? [F('Boden: {0} · {1} = {2} dm²', 'Bottom: {0} · {1} = {2} dm²', a, b, a * b), F('Wände: 2 · {0} + 2 · {1} = {2} dm²', 'Walls: 2 · {0} + 2 · {1} = {2} dm²', a * c, b * c, 2 * a * c + 2 * b * c), F('zusammen {0} dm²', 'altogether {0} dm²', O)]
        : [F('O = 2 · ({0} + {1} + {2}) = {3} cm²', 'S = 2 · ({0} + {1} + {2}) = {3} cm²', a * b, a * c, b * c, O)],
      hint: adv ? T('Unten eine Fläche, dazu vier Wände. Oben ist offen.', 'One bottom and four walls. The top is open.') : T('Sechs Flächen, immer zwei gleich große.', 'Six faces, always two of the same size.'),
      sketch: { kind: 'box', dims: [a, b, c], labels: dimTxt(a, b, c, u), open: adv, note: adv ? T('oben offen', 'open at the top') : T('O = ?', 'S = ?') },
    };
  },
  comp: (r, _n, adv) => {
    if (!adv) {
      const [a, b, h1, w, h2] = [int(r, 5, 8), int(r, 2, 4), int(r, 2, 3), int(r, 2, 4), int(r, 2, 4)];
      const V1 = a * b * h1;
      const V2 = w * b * h2;
      return {
        question: T('Auf einem flachen Quader steht ein zweiter. Wie groß ist das Volumen von beiden zusammen in cm³?', 'A second cuboid stands on a flat one. What is the volume of both together in cm³?'),
        answer: V1 + V2,
        unit: 'cm³',
        solution: [F('unten: {0} · {1} · {2} = {3} cm³', 'bottom: {0} · {1} · {2} = {3} cm³', a, b, h1, V1), F('oben: {0} · {1} · {2} = {3} cm³', 'top: {0} · {1} · {2} = {3} cm³', w, b, h2, V2), F('zusammen: {0} + {1} = {2} cm³', 'together: {0} + {1} = {2} cm³', V1, V2, V1 + V2)],
        hint: T('Rechne jeden Quader einzeln. Dann zähle zusammen.', 'Work out each cuboid. Then add.'),
        sketch: { kind: 'stack', lower: { dims: [a, b, h1], labels: dimTxt(a, b, h1, 'cm') }, upper: { dims: [w, b, h2], labels: { x: q(w, 'cm'), z: q(h2, 'cm') } } },
      };
    }
    const [a, b, c] = [int(r, 6, 9), int(r, 4, 5), int(r, 4, 6)];
    const [x, y, z] = [int(r, 2, a - 3), int(r, 2, b - 2), int(r, 2, c - 2)];
    const V = volume(a, b, c);
    const cut = x * y * z;
    return {
      question: T('Aus einem Quader wurde an einer Ecke ein kleiner Quader herausgeschnitten. Wie groß ist das Volumen des Restes in cm³?', 'A small cuboid has been cut out of one corner of a cuboid. What is the volume of what is left in cm³?'),
      answer: V - cut,
      unit: 'cm³',
      solution: [F('ganz: {0} · {1} · {2} = {3} cm³', 'whole: {0} · {1} · {2} = {3} cm³', a, b, c, V), F('Ausschnitt: {0} · {1} · {2} = {3} cm³', 'cut-out: {0} · {1} · {2} = {3} cm³', x, y, z, cut), F('Rest: {0} − {1} = {2} cm³', 'left: {0} − {1} = {2} cm³', V, cut, V - cut)],
      hint: T('Ganzer Quader minus Ausschnitt.', 'Whole cuboid minus the cut-out.'),
      sketch: { kind: 'cut', full: [a, b, c], cut: [x, y, z], labels: dimTxt(a, b, c, 'cm'), cutLabels: dimTxt(x, y, z, 'cm') },
    };
  },
  missing: (r, _n, adv) => {
    const [W, D, H] = [int(r, 3, adv ? 5 : 4), int(r, 2, 3), int(r, adv ? 3 : 2, adv ? 4 : 3)];
    let heights = stairHeights(r, W, D, H);
    // mindestens ein Würfel soll fehlen
    if (cubeCount(heights) === W * D * H) heights = heights.map((col, x) => (x === W - 1 ? col.map((h, d) => (d === 0 ? h - 1 : h)) : col));
    const have = cubeCount(heights);
    return {
      question: T(`Wie viele Würfel fehlen noch, bis der gestrichelte Quader voll ist? ${adv ? 'Kein Würfel schwebt, und hinten gibt es keine Lücken.' : HIDDEN.de}`, `How many cubes are still missing until the dashed cuboid is full? ${adv ? 'No cube floats, and there are no gaps at the back.' : HIDDEN.en}`),
      answer: W * D * H - have,
      unit: '',
      solution: [F('voller Quader: {0} · {1} · {2} = {3}', 'full cuboid: {0} · {1} · {2} = {3}', W, D, H, W * D * H), F('schon da: {0}', 'already there: {0}', have), F('es fehlen {0} − {1} = {2} Würfel', '{0} − {1} = {2} cubes are missing', W * D * H, have, W * D * H - have)],
      hint: T('Wie viele Würfel hat der volle Quader? Zieh die vorhandenen ab.', 'How many cubes does the full cuboid have? Subtract the ones that are there.'),
      sketch: { kind: 'cubes', size: [W, D, H], heights, ghost: true, labels: { x: F('{0} Würfel', '{0} cubes', W), d: same(String(D)), z: same(String(H)) } },
    };
  },
  double: (r, _n, adv) => {
    const [a, b, c] = [int(r, 2, 4), int(r, 2, 3), int(r, 2, 4)];
    const V = volume(a, b, c);
    const factors: Dims3 = adv ? pick(r, [[2, 2, 2], [2, 1, 3], [3, 1, 2], [2, 2, 1]] as Dims3[]) : pick(r, [[2, 1, 1], [1, 2, 1], [1, 1, 2]] as Dims3[]);
    const [fa, fb, fc] = factors;
    const f = fa * fb * fc;
    const names = [['die Länge', 'the length'], ['die Breite', 'the width'], ['die Höhe', 'the height']] as const;
    const changed = factors.map((x, i) => (x > 1 ? i : -1)).filter((i) => i >= 0);
    const verb = (lang: 0 | 1, x: number) => [x === 2 ? 'wird verdoppelt' : 'wird verdreifacht', x === 2 ? 'is doubled' : 'is tripled'][lang]!;
    const word = (lang: 0 | 1) =>
      changed.length === 3 ? ['Alle drei Kanten werden verdoppelt.', 'All three edges are doubled.'][lang]! : changed.map((i) => `${names[i]![lang]} ${verb(lang, factors[i]!)}`).join(lang === 0 ? ' und ' : ' and ').replace(/^./, (ch) => ch.toUpperCase()) + '.';
    const nl: Dims3 = [a * fa, b * fb, c * fc];
    const factorText = (value: number, factor: number) => (factor > 1 ? F('{0} · {1} cm', '{0} · {1} cm', factor, value) : q(value, 'cm'));
    const de = F('Ein Quader ist {0} cm lang, {1} cm breit und {2} cm hoch.', 'A cuboid is {0} cm long, {1} cm wide and {2} cm high.', a, b, c);
    return {
      question: T(`${de.de} ${word(0)} Wie groß ist das neue Volumen in cm³?`, `${de.en} ${word(1)} What is the new volume in cm³?`),
      answer: V * f,
      unit: 'cm³',
      solution: [F('vorher: {0} · {1} · {2} = {3} cm³', 'before: {0} · {1} · {2} = {3} cm³', a, b, c, V), F('nachher: {0} · {1} = {2} cm³', 'after: {0} · {1} = {2} cm³', V, factors.filter((x) => x > 1).join(' · '), V * f)],
      hint: T('Wie oft passt der alte Quader in den neuen?', 'How often does the old cuboid fit into the new one?'),
      sketch: {
        kind: 'pair',
        left: { dims: [a, b, c], labels: dimTxt(a, b, c, 'cm'), note: T('vorher', 'before') },
        right: { dims: nl, labels: { x: factorText(a, fa), d: factorText(b, fb), z: factorText(c, fc) }, note: same('V = ?') },
      },
    };
  },
  cube: (r, n, adv) => {
    const e = adv ? pick(r, [6, 7, 8, 9, 12, 20]) : [3, 2, 4, 5, 10][n % 5]!;
    const V = e ** 3;
    return {
      question: adv ? F('Ein Würfel fasst {0} Liter. Wie lang ist eine Kante in dm?', 'A cube holds {0} litres. How long is one edge in dm?', V) : F('Ein Würfel hat das Volumen {0} cm³. Wie lang ist eine Kante in cm?', 'A cube has a volume of {0} cm³. How long is one edge in cm?', V),
      answer: e,
      unit: adv ? 'dm' : 'cm',
      solution: [F(`{0} · {0} · {0} = {1}, also ist eine Kante {0} ${adv ? 'dm' : 'cm'} lang.`, `{0} · {0} · {0} = {1}, so one edge is {0} ${adv ? 'dm' : 'cm'} long.`, e, V)],
      hint: T('Welche Zahl ergibt dreimal mit sich selbst malgenommen dieses Volumen?', 'Which number, multiplied by itself three times, gives this volume?'),
      sketch: { kind: 'box', dims: [1, 1, 1], labels: { x: same(adv ? '? dm' : '? cm') }, note: adv ? F('{0} l', '{0} l', V) : F('V = {0} cm³', 'V = {0} cm³', V) },
    };
  },
  mixed: (r, _n, adv) => {
    if (!adv) {
      const [a, b, c] = [int(r, 1, 4), int(r, 3, 9), int(r, 2, 6)];
      const V = a * 10 * b * c;
      return {
        question: F('Ein Quader ist {0} dm lang, {1} cm breit und {2} cm hoch. Wie groß ist sein Volumen in cm³?', 'A cuboid is {0} dm long, {1} cm wide and {2} cm high. What is its volume in cm³?', a, b, c),
        answer: V,
        unit: 'cm³',
        solution: [F('{0} dm = {1} cm', '{0} dm = {1} cm', a, a * 10), F('V = {0} · {1} · {2} = {3} cm³', 'V = {0} · {1} · {2} = {3} cm³', a * 10, b, c, V)],
        hint: T('Schreibe zuerst alle Längen in cm.', 'First write all lengths in cm.'),
        sketch: { kind: 'box', dims: [a * 10, b, c], labels: { x: q(a, 'dm'), d: q(b, 'cm'), z: q(c, 'cm') }, note: same('V = ? cm³') },
      };
    }
    const [a, b, c] = [pick(r, [1.2, 1.5, 2, 0.8]), pick(r, [30, 40, 50]), pick(r, [2, 3, 4])];
    const dm: Dims3 = [Math.round(a * 10), b / 10, c];
    const V = volume(...dm);
    return {
      question: F('Ein Trog ist {0} m lang, {1} cm breit und {2} dm tief. Wie viele Liter passen hinein?', 'A trough is {0} m long, {1} cm wide and {2} dm deep. How many litres does it hold?', a, b, c),
      answer: V,
      unit: 'l',
      solution: [F('{0} m = {1} dm und {2} cm = {3} dm', '{0} m = {1} dm and {2} cm = {3} dm', a, dm[0], b, dm[1]), F('V = {0} · {1} · {2} = {3} dm³ = {3} l', 'V = {0} · {1} · {2} = {3} dm³ = {3} l', dm[0], dm[1], c, V)],
      hint: T('Rechne alles in dm. 1 dm³ ist 1 Liter.', 'Write everything in dm. 1 dm³ is 1 litre.'),
      sketch: { kind: 'box', dims: dm, labels: { x: q(a, 'm'), d: q(b, 'cm'), z: q(c, 'dm') }, open: true, note: same('? l') },
    };
  },
  fill: (r, _n, adv) => {
    const [a, b, c] = adv ? [pick(r, [50, 60, 80]), pick(r, [30, 40]), pick(r, [40, 50])] : [int(r, 4, 8), int(r, 2, 4), int(r, 3, 5)];
    if (!adv) {
      const h = int(r, 1, c - 1);
      return {
        question: F('Ein Aquarium ist {0} dm lang und {1} dm breit. Das Wasser steht {2} dm hoch. Wie viele Liter sind darin?', 'A fish tank is {0} dm long and {1} dm wide. The water is {2} dm high. How many litres are in it?', a, b, h),
        answer: a * b * h,
        unit: 'l',
        solution: [F('V = {0} · {1} · {2} = {3} dm³ = {3} l', 'V = {0} · {1} · {2} = {3} dm³ = {3} l', a, b, h, a * b * h)],
        hint: T('Zähle nur das Wasser. 1 dm³ ist 1 Liter.', 'Only count the water. 1 dm³ is 1 litre.'),
        sketch: { kind: 'box', dims: [a, b, c], labels: dimTxt(a, b, c, 'dm'), water: h, open: true, note: F('Wasser: {0} dm hoch', 'Water: {0} dm high', h) },
      };
    }
    const h = pick(r, [20, 25, 30, 35]);
    const l = (a * b * h) / 1000;
    return {
      question: F('In ein Aquarium ({0} cm lang, {1} cm breit) gießt man {2} Liter Wasser. Wie hoch steht das Wasser in cm?', 'You pour {2} litres of water into a fish tank ({0} cm long, {1} cm wide). How high is the water in cm?', a, b, l),
      answer: h,
      unit: 'cm',
      solution: [F('{0} l = {1} cm³', '{0} l = {1} cm³', l, l * 1000), F('h = {0} : ({1} · {2}) = {3} cm', 'h = {0} ÷ ({1} · {2}) = {3} cm', l * 1000, a, b, h)],
      hint: T('1 l sind 1000 cm³. Teile durch die Grundfläche.', '1 l is 1000 cm³. Divide by the base area.'),
      sketch: { kind: 'box', dims: [a, b, c], labels: { x: q(a, 'cm'), d: q(b, 'cm'), z: q(c, 'cm') }, open: true, note: F('{0} l Wasser, Höhe ? cm', '{0} l of water, height ? cm', l) },
    };
  },
  boxes: (r, _n, adv) => {
    const s: Dims3 = adv ? pick(r, [[4, 3, 2], [6, 4, 3], [5, 4, 3]] as Dims3[]) : pick(r, [[5, 5, 5], [4, 4, 4], [10, 5, 5]] as Dims3[]);
    const n: Dims3 = [int(r, 2, adv ? 5 : 4), int(r, 2, 3), int(r, 2, 3)];
    const rest: Dims3 = adv ? [int(r, 1, s[0] - 1), int(r, 0, s[1] - 1), int(r, 0, s[2] - 1)] : [0, 0, 0];
    const k: Dims3 = [n[0] * s[0] + rest[0], n[1] * s[1] + rest[1], n[2] * s[2] + rest[2]];
    const total = volume(...n);
    return {
      question: F('Ein Karton ist innen {0} cm lang, {1} cm breit und {2} cm hoch. Wie viele Schachteln ({3} cm × {4} cm × {5} cm) passen hinein? Nicht drehen.', 'A carton is {0} cm long, {1} cm wide and {2} cm high inside. How many small boxes ({3} cm × {4} cm × {5} cm) fit in? Do not turn them.', ...k, ...s),
      answer: total,
      unit: '',
      solution: [
        ...([0, 1, 2] as const).map((i) =>
          rest[i] ? F('{0} : {1} = {2} Rest {3}', '{0} ÷ {1} = {2} remainder {3}', k[i], s[i], n[i], rest[i]) : F('{0} : {1} = {2}', '{0} ÷ {1} = {2}', k[i], s[i], n[i]),
        ),
        F('{0} · {1} · {2} = {3} Schachteln', '{0} · {1} · {2} = {3} boxes', ...n, total),
      ],
      hint: adv ? T('Wie oft passt die Schachtel in jede Richtung? Den Rest kannst du nicht nutzen.', 'How often does the box fit in each direction? The rest cannot be used.') : T('Wie oft passt die Schachtel in jede Richtung?', 'How often does the box fit in each direction?'),
      sketch: { kind: 'carton', carton: k, box: s, labels: dimTxt(...k, 'cm'), boxLabels: dimTxt(...s, 'cm') },
    };
  },
};

/** Die bisherige Reihe: gleiche Nummer, gleiche Zahlen wie früher. */
export function classicTask(n: number): Task {
  const t = cuboidTask(n, seededRandom(n * 7919 + 97));
  const u: UnitId = t.unit;
  const V = volume(t.a, t.b, t.c);
  const dims: Dims3 = [t.a, t.b, t.c];
  const question =
    t.kind === 'V'
      ? F(`Ein Quader ist {0} ${u} lang, {1} ${u} breit und {2} ${u} hoch. Berechne das Volumen in ${u}³.`, `A cuboid is {0} ${u} long, {1} ${u} wide and {2} ${u} high. Calculate its volume in ${u}³.`, ...dims)
      : t.kind === 'O'
        ? F(`Ein Quader ist {0} ${u} lang, {1} ${u} breit und {2} ${u} hoch. Berechne die Oberfläche in ${u}².`, `A cuboid is {0} ${u} long, {1} ${u} wide and {2} ${u} high. Calculate its surface area in ${u}².`, ...dims)
        : t.kind === 'edge'
          ? F(`Ein Quader hat das Volumen {0} ${u}³. Er ist {1} ${u} lang und {2} ${u} breit. Wie hoch ist er (in ${u})?`, `A cuboid has a volume of {0} ${u}³. It is {1} ${u} long and {2} ${u} wide. How high is it (in ${u})?`, V, t.a, t.b)
          : F(`Ein Becken ist {0} ${u} lang, {1} ${u} breit und {2} ${u} tief. Wie viele Liter passen hinein?`, `A tank is {0} ${u} long, {1} ${u} wide and {2} ${u} deep. How many litres does it hold?`, ...dims);
  const l = convertVolume(V, u).l;
  const solution =
    t.kind === 'V'
      ? [F(`V = {0} · {1} · {2} = {3} ${u}³`, `V = {0} · {1} · {2} = {3} ${u}³`, ...dims, V)]
      : t.kind === 'O'
        ? [F(`O = 2 · ({0} + {1} + {2}) = {3} ${u}²`, `S = 2 · ({0} + {1} + {2}) = {3} ${u}²`, t.a * t.b, t.a * t.c, t.b * t.c, t.answer)]
        : t.kind === 'edge'
          ? [F(`c = {0} : ({1} · {2}) = {3} ${u}`, `c = {0} ÷ ({1} · {2}) = {3} ${u}`, V, t.a, t.b, t.c)]
          : [F(`V = {0} · {1} · {2} = {3} ${u}³`, `V = {0} · {1} · {2} = {3} ${u}³`, ...dims, V), F('= {0} Liter', l === 1 ? '= {0} litre' : '= {0} litres', l)];
  const hint =
    t.kind === 'V'
      ? T('V = a · b · c', 'V = a · b · c')
      : t.kind === 'O'
        ? T('O = 2 · (a · b + a · c + b · c) – sechs Flächen, je zwei gleich groß.', 'S = 2 · (a · b + a · c + b · c) – six faces, two of each size.')
        : t.kind === 'edge'
          ? T('c = V : (a · b)', 'c = V ÷ (a · b)')
          : T('1 dm³ = 1 Liter, 1 m³ = 1000 Liter.', '1 dm³ = 1 litre, 1 m³ = 1000 litres.');
  const sketch: Sketch = {
    kind: 'box',
    dims,
    labels: { x: q(t.a, u), d: q(t.b, u), z: t.kind === 'edge' ? same(`? ${u}`) : q(t.c, u) },
    open: t.kind === 'litre',
    note: t.kind === 'V' ? same(`V = ? ${u}³`) : t.kind === 'O' ? T(`O = ? ${u}²`, `S = ? ${u}²`) : t.kind === 'edge' ? F(`V = {0} ${u}³`, `V = {0} ${u}³`, V) : same('? l'),
  };
  return { kind: 'classic', level: 1, question, answer: t.answer, unit: t.kind === 'V' ? `${u}³` : t.kind === 'O' ? `${u}²` : t.kind === 'edge' ? u : 'l', solution, hint, sketch, classic: t };
}

/** Aufgabe Nr. q der Reihe `level` ('0' = bisherige Aufgaben, '1', '2'). */
export function makeTask(n: number, level: Level | string = '1'): Task {
  if (level === '0') return classicTask(n);
  const adv = level === '2';
  const i = Math.max(1, Math.round(n)) - 1;
  const kind = KINDS[i % KINDS.length]!;
  const rand = seededRandom(i * 6151 + (adv ? 7907 : 53));
  rand();
  const core = builders[kind](rand, Math.floor(i / KINDS.length), adv);
  return { kind, level: adv ? 2 : 1, ...core };
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

export function judge(task: Task, text: string): Verdict {
  if (task.classic) return checkCuboid(task.classic, text);
  const raw = joinThousands(text, task.answer).trim().replace(/[−–]/g, '-').replace(/\s/g, '');
  const m = raw.match(/-?\d+(?:[.,]\d+)?/);
  const got = m ? Number(m[0].replace(',', '.')) : null;
  if (got === null) return { ok: false, got };
  return { ok: Math.abs(got - task.answer) < 1e-6, got };
}

export const checkTask = (task: Task, text: string): boolean => judge(task, text).ok;
