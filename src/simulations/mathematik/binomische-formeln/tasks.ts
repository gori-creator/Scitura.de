/**
 * Aufgaben der Ansicht „Üben: Aufgaben“: Grundniveau und erhöhtes Niveau. Nummer
 * und Art hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { num as n, sumText, type Lang } from '../../../sim-core/math';
import { cross, patio } from './views';

export interface Txt {
  de: string;
  en: string;
}

export const BASIC_TYPES = ['middle', 'cells', 'expand', 'factor', 'mental', 'product', 'patio', 'tiles', 'truth'] as const;
export const ADVANCED_TYPES = ['coef', 'complete', 'vertex', 'third', 'fraction', 'patioBack', 'cube', 'cubeMental', 'general', 'truthAdv'] as const;
export type TaskType = (typeof BASIC_TYPES)[number] | (typeof ADVANCED_TYPES)[number];

/** Skizze genau zu den Zahlen der Aufgabe; „?“ steht für das Gesuchte. */
export type Sketch =
  | { kind: 'grid'; top: [string, string]; left: [string, string]; cells: [string, string, string, string] }
  /** Quadrat mit Streifen: plus (a + b)², minus (a − b)², third a² − b². */
  | { kind: 'square'; form: 'plus' | 'minus' | 'third'; a: string; b: string; ratio: number; parts?: [string, string, string]; ask?: string }
  | { kind: 'patio'; n: number; k: number; laid: number; names: boolean; ask?: string }
  | { kind: 'tiles'; p: number }
  | { kind: 'cube'; a: number; b: number; open: number; ask: string };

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

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
type Built = Omit<Task, 'type' | 'level'>;

const poly = (a: number, b: number, c: number, l: Lang) => sumText([[a, 'x²'], [b, 'x'], [c, '']], l);
const lin = (a: number, b: number, l: Lang) => sumText([[a, 'x'], [b, '']], l);
const signed = (x: number) => (x < 0 ? `−${-x}` : `+${x}`);

const claims = (list: readonly [string, string, boolean, string, string][]) => list;

export const BASIC_CLAIMS = claims([
  ['(a + b)² ist dasselbe wie a² + b².', '(a + b)² is the same as a² + b².', false, 'Es fehlen die beiden Rechtecke a · b, also 2ab.', 'The two rectangles a × b are missing, that is 2ab.'],
  ['(a − b)² endet mit + b².', '(a − b)² ends with + b².', true, 'Minus mal minus gibt plus: (−b) · (−b) = b².', 'Minus times minus is plus: (−b) × (−b) = b².'],
  ['Bei (a + b)(a − b) fällt das gemischte Glied weg.', 'In (a + b)(a − b) the middle term disappears.', true, '−ab + ab = 0. Es bleibt a² − b².', '−ab + ab = 0. What is left is a² − b².'],
  ['(2x)² ist 2x².', '(2x)² is 2x².', false, 'Die 2 wird mit quadriert: 2x · 2x = 4x².', 'The 2 is squared too: 2x × 2x = 4x².'],
  ['(x + 5)² und (5 + x)² sind gleich.', '(x + 5)² and (5 + x)² are equal.', true, 'Beim Addieren ist die Reihenfolge egal.', 'The order does not matter in a sum.'],
  ['x² + 9 ist gleich (x + 3)².', 'x² + 9 equals (x + 3)².', false, '(x + 3)² = x² + 6x + 9. Das gemischte Glied fehlt.', '(x + 3)² = x² + 6x + 9. The middle term is missing.'],
  ['(x − 4)² und (4 − x)² sind gleich.', '(x − 4)² and (4 − x)² are equal.', true, 'Die Klammern unterscheiden sich nur im Vorzeichen. Beim Quadrieren fällt es weg.', 'The brackets differ only in sign. Squaring removes it.'],
  ['a² + b² lässt sich als (a + b)(a − b) schreiben.', 'a² + b² can be written as (a + b)(a − b).', false, '(a + b)(a − b) = a² − b², mit Minus.', '(a + b)(a − b) = a² − b², with a minus.'],
]);

export const ADVANCED_CLAIMS = claims([
  ['x² + 5x + 6,25 ist ein vollständiges Quadrat.', 'x² + 5x + 6.25 is a perfect square.', true, 'Die Hälfte von 5 ist 2,5 und 2,5² = 6,25.', 'Half of 5 is 2.5 and 2.5² = 6.25.'],
  ['(a + b)³ ist a³ + b³.', '(a + b)³ is a³ + b³.', false, 'Es fehlen 3a²b und 3ab², also sechs der acht Quader.', '3a²b and 3ab² are missing, that is six of the eight blocks.'],
  ['(−a − b)² ist gleich (a + b)².', '(−a − b)² equals (a + b)².', true, '−a − b = −(a + b). Beim Quadrieren fällt das Minus weg.', '−a − b = −(a + b). Squaring removes the minus.'],
  ['Der Scheitel von y = (x + 3)² − 4 liegt bei x = 3.', 'The vertex of y = (x + 3)² − 4 is at x = 3.', false, 'Die Klammer wird null bei x = −3.', 'The bracket is zero at x = −3.'],
  ['x² − 7 lässt sich als (x + √7)(x − √7) schreiben.', 'x² − 7 can be written as (x + √7)(x − √7).', true, 'Dritte Formel mit b = √7, denn (√7)² = 7.', 'Third formula with b = √7, since (√7)² = 7.'],
  ['4x² + 10x + 25 ist ein vollständiges Quadrat.', '4x² + 10x + 25 is a perfect square.', false, '(2x + 5)² = 4x² + 20x + 25. In der Mitte muss 20x stehen.', '(2x + 5)² = 4x² + 20x + 25. The middle term must be 20x.'],
  ['Für gerade Zahlen n ist n² immer durch 4 teilbar.', 'For even numbers n, n² is always divisible by 4.', true, 'n = 2k, also n² = 4k².', 'n = 2k, so n² = 4k².'],
  ['(x + 2)² − (x − 2)² ist immer 8.', '(x + 2)² − (x − 2)² is always 8.', false, 'x² + 4x + 4 − (x² − 4x + 4) = 8x. Das hängt von x ab.', 'x² + 4x + 4 − (x² − 4x + 4) = 8x. That depends on x.'],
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
    hint: T('Setz kleine Zahlen ein oder denk an das Malkreuz.', 'Try small numbers or think of the multiplication grid.'),
    sketch: { kind: 'square', form: 'plus', a: 'a', b: 'b', ratio: 0.4 },
  };
}

/** Auswahl mit der richtigen Antwort an zufälliger Stelle. */
function shuffled(r: Rnd, right: Txt, wrong: readonly Txt[]): { choices: Txt[]; answer: number } {
  const list = wrong.filter((w, i) => w.de !== right.de && wrong.findIndex((x) => x.de === w.de) === i);
  const at = Math.floor(r() * (list.length + 1));
  return { choices: [...list.slice(0, at), right, ...list.slice(at)], answer: at + 1 };
}

/** Malkreuz als Skizze; `ask` blendet einzelne Felder als „?“ aus. */
function grid(c1: number, d1: number, c2: number, d2: number, hide: readonly number[] = [0, 1, 2, 3]): Sketch {
  const k = cross(c1, d1, c2, d2);
  const all = [sumText([[k.xx, 'x²']], 'de'), sumText([[k.m1, 'x']], 'de'), sumText([[k.m2, 'x']], 'de'), n(k.c, 'de')];
  return {
    kind: 'grid',
    top: [sumText([[c2, 'x']], 'de'), signed(d2)],
    left: [sumText([[c1, 'x']], 'de'), signed(d1)],
    cells: all.map((t, i) => (hide.includes(i) ? '?' : t)) as [string, string, string, string],
  };
}

const builders: Record<TaskType, (r: Rnd) => Built> = {
  middle: (r) => {
    const b = pick(r, [2, 3, 4, 5, 6, 7, 8, 9]);
    const s = pick(r, [1, -1]);
    return {
      question: both((l) => `(${lin(1, s * b, l)})² = x² ${s < 0 ? '−' : '+'} ?x + ${b * b}. ${l === 'de' ? 'Welche Zahl gehört vor das x?' : 'Which number belongs in front of x?'}`),
      answer: 2 * b,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `2 ${mul(l)} x ${mul(l)} ${b} = ${2 * b}x`),
      hint: T('Es gibt zwei gemischte Felder: 2 · a · b.', 'There are two mixed cells: 2 × a × b.'),
      sketch: grid(1, s * b, 1, s * b, [1, 2]),
    };
  },
  cells: (r) => {
    const a = pick(r, [2, 3, 4, 5]);
    const b = pick(r, [-2, -3, -6, 7, 1, -4]);
    const k = cross(1, a, 1, b);
    return {
      question: both((l) => `${l === 'de' ? 'Multipliziere aus:' : 'Expand:'} (${lin(1, a, l)})(${lin(1, b, l)}). ${l === 'de' ? 'Welche Zahl steht am Ende vor dem x?' : 'Which number is in front of x in the result?'}`),
      answer: a + b,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `x² ${b < 0 ? '−' : '+'} ${sumText([[Math.abs(b), 'x']], l)} + ${a}x ${k.c < 0 ? '−' : '+'} ${Math.abs(k.c)} = ${poly(1, a + b, k.c, l)}${Math.abs(a + b) === 1 ? (l === 'de' ? `; vor x steht ${n(a + b, l)}` : `; the number before x is ${n(a + b, l)}`) : ''}`),
      hint: T('Füll das Malkreuz aus. Fass dann die beiden Felder mit x zusammen.', 'Fill in the grid. Then combine the two cells with x.'),
      sketch: grid(1, a, 1, b),
    };
  },
  expand: (r) => {
    const kind = pick(r, ['plus', 'minus', 'third'] as const);
    const b = pick(r, [3, 4, 5, 6, 7]);
    const q = b * b;
    const t = (B: number, C: number) => both((l) => poly(1, B, C, l));
    const right = kind === 'plus' ? t(2 * b, q) : kind === 'minus' ? t(-2 * b, q) : t(0, -q);
    return {
      question: both((l) => `${l === 'de' ? 'Multipliziere aus:' : 'Expand:'} ${kind === 'third' ? `(${lin(1, b, l)})(${lin(1, -b, l)})` : `(${lin(1, kind === 'plus' ? b : -b, l)})²`}`),
      ...shuffled(r, right, kind === 'plus' ? [t(0, q), t(b, q), t(2 * b, 2 * b)] : kind === 'minus' ? [t(-2 * b, -q), t(0, -q), t(-b, q)] : [t(0, q), t(-2 * b, q), t(2 * b, -q)]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${{ plus: l === 'de' ? '1. Formel' : '1st formula', minus: l === 'de' ? '2. Formel' : '2nd formula', third: l === 'de' ? '3. Formel' : '3rd formula' }[kind]}: ${right[l]}`),
      hint: kind === 'third' ? T('Die gemischten Glieder heben sich auf.', 'The middle terms cancel out.') : T('Vergiss das gemischte Glied 2ab nicht und achte auf das Vorzeichen von b².', 'Do not forget the middle term 2ab and watch the sign of b².'),
      sketch: grid(1, kind === 'minus' ? -b : b, 1, kind === 'plus' ? b : -b),
    };
  },
  factor: (r) => {
    const kind = pick(r, ['plus', 'minus', 'third'] as const);
    const b = pick(r, [2, 3, 4, 5, 6, 7, 8]);
    const q = b * b;
    const opts = [both((l) => `(${lin(1, b, l)})²`), both((l) => `(${lin(1, -b, l)})²`), both((l) => `(${lin(1, b, l)})(${lin(1, -b, l)})`)];
    const at = { plus: 0, minus: 1, third: 2 }[kind];
    const src = (l: Lang) => (kind === 'third' ? poly(1, 0, -q, l) : poly(1, kind === 'plus' ? 2 * b : -2 * b, q, l));
    return {
      question: both((l) => `${l === 'de' ? 'Schreib als Produkt:' : 'Write as a product:'} ${src(l)}`),
      choices: opts,
      answer: at + 1,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${q} = ${b}²${kind === 'third' ? (l === 'de' ? ', kein gemischtes Glied' : ', no middle term') : `, 2 ${mul(l)} ${b} = ${2 * b}`}: ${opts[at]![l]}`),
      hint: T('Welche Zahl ergibt quadriert das letzte Glied? Gibt es ein Glied mit x?', 'Which number squared gives the last term? Is there a term with x?'),
      sketch: { kind: 'square', form: kind, a: 'x', b: '?', ratio: 0.36 },
    };
  },
  mental: (r) => {
    const t = pick(r, [20, 30, 40, 50, 60, 70, 80]);
    const d = pick(r, [1, 2, 3, -1, -2]);
    const x = t + d;
    const a = Math.abs(d);
    return {
      question: T(`Rechne im Kopf: ${x}²`, `Work out in your head: ${x}²`),
      answer: x * x,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `(${t} ${d < 0 ? '−' : '+'} ${a})² = ${n(t * t, l)} ${d < 0 ? '−' : '+'} ${2 * t * a} + ${a * a} = ${n(x * x, l)}`),
      hint: T(`${x} = ${t} ${d < 0 ? '−' : '+'} ${a}. Jetzt die binomische Formel.`, `${x} = ${t} ${d < 0 ? '−' : '+'} ${a}. Now use the formula.`),
      sketch: { kind: 'square', form: d < 0 ? 'minus' : 'plus', a: String(t), b: String(a), ratio: 0.3 },
    };
  },
  product: (r) => {
    const t = pick(r, [20, 30, 40, 50, 60, 70]);
    const d = pick(r, [1, 2, 3, 4]);
    return {
      question: both((l) => `${l === 'de' ? 'Rechne im Kopf:' : 'Work out in your head:'} ${t + d} ${mul(l)} ${t - d}`),
      answer: t * t - d * d,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `(${t} + ${d})(${t} − ${d}) = ${n(t * t, l)} − ${d * d} = ${n(t * t - d * d, l)}`),
      hint: T(`Beide Zahlen liegen gleich weit von ${t} entfernt.`, `Both numbers are the same distance from ${t}.`),
      sketch: { kind: 'square', form: 'third', a: String(t), b: String(d), ratio: 0.26 },
    };
  },
  patio: (r) => {
    const k = pick(r, [1, 2]);
    const s = pick(r, [5, 6, 7, 8, 9, 10]);
    const p = patio(s, k);
    return {
      question: T(`Eine Terrasse hat ${s} × ${s} Platten. An zwei Seiten ${k === 1 ? 'kommt je eine Reihe' : 'kommen je zwei Reihen'} dazu, sie bleibt quadratisch. Wie viele neue Platten braucht man?`, `A patio has ${s} × ${s} slabs. ${k === 1 ? 'One row is' : 'Two rows are'} added on each of two sides, and it stays square. How many new slabs are needed?`),
      answer: p.added,
      tolerance: 0,
      unit: T('Platten', 'slabs'),
      solution: both((l) => `2 ${mul(l)} ${s} ${mul(l)} ${k} + ${k}² = ${p.added}`),
      hint: T('Zwei Streifen und dazu die Ecke.', 'Two strips plus the corner.'),
      sketch: { kind: 'patio', n: s, k, laid: 0, names: true },
    };
  },
  tiles: (r) => {
    const h = pick(r, [1, 2, 3, 4, 5]);
    return {
      question: T(`Du hast ein Quadrat x² und ${2 * h} Streifen x. Wie viele kleine Plättchen brauchst du, damit ein großes Quadrat entsteht?`, `You have one square x² and ${2 * h} strips x. How many small tiles do you need to make one large square?`),
      answer: h * h,
      tolerance: 0,
      unit: T('Plättchen', 'tiles'),
      solution: both((l) => `${l === 'de' ? 'Je Seite' : 'Per side'} ${h} ${l === 'de' ? 'Streifen, Ecke' : h === 1 ? 'strip, corner' : 'strips, corner'}: ${h} ${mul(l)} ${h} = ${h * h}. ${sumText([[1, 'x²'], [2 * h, 'x'], [h * h, '']], l)} = (x + ${h})²`),
      hint: T('Leg die Hälfte der Streifen an jede Seite. Wie groß ist die Ecke?', 'Put half of the strips on each side. How big is the corner?'),
      sketch: { kind: 'tiles', p: 2 * h },
    };
  },
  truth: (r) => truthTask(r, BASIC_CLAIMS),

  coef: (r) => {
    const a = pick(r, [2, 3, 4, 5]);
    const b = pick(r, [1, 2, 3, 4, 5]) * pick(r, [1, -1]);
    return {
      question: both((l) => `${l === 'de' ? 'Multipliziere aus:' : 'Expand:'} (${lin(a, b, l)})². ${l === 'de' ? 'Welche Zahl steht vor dem x?' : 'Which number is in front of x?'}`),
      answer: 2 * a * b,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => poly(a * a, 2 * a * b, b * b, l)),
      hint: T('2 · a · b mit Vorzeichen. Die Zahl vor x gehört zu a.', '2 × a × b with its sign. The number before x belongs to a.'),
      sketch: grid(a, b, a, b, [1, 2]),
    };
  },
  complete: (r) => {
    const p = pick(r, [3, 5, 7, 9, 12, 14, -5, -10, -3, -16]);
    return {
      question: both((l) => `${sumText([[1, 'x²'], [p, 'x']], l)} + c ${l === 'de' ? 'soll ein vollständiges Quadrat sein. Wie groß ist c?' : 'should be a perfect square. What is c?'}`),
      answer: (p * p) / 4,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `c = ${p < 0 ? `(${n(p / 2, l)})²` : `${n(p / 2, l)}²`} = ${n((p * p) / 4, l)}, ${sumText([[1, 'x²'], [p, 'x'], [(p * p) / 4, '']], l)} = (${lin(1, p / 2, l)})²`),
      hint: T('Die Hälfte der Zahl vor x, quadriert.', 'Half of the number before x, squared.'),
      sketch: { kind: 'square', form: 'plus', a: 'x', b: `${Math.abs(p)} : 2`, ratio: 0.45, parts: ['x²', '', 'c'] },
    };
  },
  vertex: (r) => {
    const h = pick(r, [2, 3, 4, 5, -2, -3, -4, 1]);
    const e = pick(r, [-4, -7, 3, 5, -1, 2, -9]);
    const q = h * h + e;
    return {
      question: both((l) => `${poly(1, 2 * h, q, l)} = (${lin(1, h, l)})² + e. ${l === 'de' ? 'Wie groß ist e?' : 'What is e?'}`),
      answer: e,
      tolerance: 0.001,
      unit: NONE,
      solution: both((l) => `${q === 0 ? '' : n(q, l)}${q === 0 ? `−${h * h}` : ` − ${h * h}`} = ${n(e, l)}; ${l === 'de' ? `Scheitel (${n(-h, l)} | ${n(e, l)})` : `vertex (${n(-h, l)}, ${n(e, l)})`}`),
      hint: T('Die Klammer bringt ihr eigenes Quadrat mit. Zieh es von der letzten Zahl ab.', 'The bracket brings its own square. Subtract it from the last number.'),
      sketch: { kind: 'square', form: 'plus', a: 'x', b: String(Math.abs(h)), ratio: 0.4, parts: ['x²', `${h < 0 ? '−' : ''}${Math.abs(h) === 1 ? '' : Math.abs(h)}x`, String(h * h)] },
    };
  },
  third: (r) => {
    const a = pick(r, [2, 3, 4, 5]);
    const c = pick(r, [1, 3, 5, 7, 8, 10]);
    return {
      question: both((l) => `(${a}x + c)(${a}x − c) = ${poly(a * a, 0, -c * c, l)} ${l === 'de' ? 'mit c > 0. Wie groß ist c?' : 'with c > 0. What is c?'}`),
      answer: c,
      tolerance: 0.001,
      unit: NONE,
      solution: both(() => `c² = ${c * c}, c = ${c}`),
      hint: T('Dritte Formel: hinten steht −c².', 'Third formula: the last term is −c².'),
      sketch: { kind: 'square', form: 'third', a: `${a}x`, b: 'c', ratio: 0.34 },
    };
  },
  fraction: (r) => {
    const b = pick(r, [2, 3, 4, 5, 6, 7]);
    const s = pick(r, [1, -1]);
    const t = (c: number) => both((l) => lin(1, c, l));
    return {
      question: both((l) => `${l === 'de' ? 'Kürze' : 'Simplify'} (${poly(1, 0, -b * b, l)}) ${l === 'de' ? ':' : '÷'} (${lin(1, s * b, l)}) ${l === 'de' ? 'für' : 'for'} x ≠ ${n(-s * b, l)}.`),
      ...shuffled(r, t(-s * b), [t(s * b), t(-b * b), both((l) => poly(1, 0, -b, l))]),
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${poly(1, 0, -b * b, l)} = (x + ${b})(x − ${b}). ${l === 'de' ? 'Gekürzt bleibt' : 'This leaves'} ${lin(1, -s * b, l)}.`),
      hint: T('Zerlege die erste Klammer mit der dritten Formel.', 'Factorise the first bracket with the third formula.'),
      sketch: { kind: 'square', form: 'third', a: 'x', b: String(b), ratio: 0.34 },
    };
  },
  patioBack: (r) => {
    const k = pick(r, [1, 2]);
    const s = pick(r, [8, 9, 11, 12, 14, 15]);
    const p = patio(s, k);
    return {
      question: T(`Eine quadratische Terrasse wächst an zwei Seiten um je ${k === 1 ? 'eine Reihe' : 'zwei Reihen'} und bleibt quadratisch. Dafür braucht man ${p.added} neue Platten. Wie viele Platten lagen vorher in einer Reihe?`, `A square patio grows by ${k === 1 ? 'one row' : 'two rows'} on each of two sides and stays square. This takes ${p.added} new slabs. How many slabs were in one row before?`),
      answer: s,
      tolerance: 0,
      unit: T('Platten', 'slabs'),
      solution: both((l) => `${2 * k}n + ${k * k} = ${p.added}, ${2 * k}n = ${p.added - k * k}, n = ${s} (${l === 'de' ? 'Probe' : 'check'}: ${s + k}² − ${s}² = ${p.added})`),
      hint: T(`(n + ${k})² − n² ausmultiplizieren.`, `Expand (n + ${k})² − n².`),
      sketch: { kind: 'square', form: 'plus', a: 'n', b: String(k), ratio: 0.22 },
    };
  },
  cube: (r) => {
    const a = pick(r, [3, 4, 5, 6]);
    const b = pick(r, [1, 2]);
    const wide = r() < 0.5;
    const v = wide ? a * a * b : a * b * b;
    const t = wide ? 'a²b' : 'ab²';
    return {
      question: T(`Ein Würfel mit der Kante a + b wird zersägt, a = ${a} cm und b = ${b} cm. Wie groß sind alle Quader ${t} zusammen?`, `A cube with edge a + b is sawn up, a = ${a} cm and b = ${b} cm. What is the total volume of all blocks ${t}?`),
      answer: 3 * v,
      tolerance: 0.001,
      unit: T('cm³', 'cm³'),
      solution: both((l) => `3${t} = 3 ${mul(l)} ${wide ? `${a}² ${mul(l)} ${b}` : `${a} ${mul(l)} ${b}²`} = ${3 * v} cm³`),
      hint: T('Die Kante b kann in drei Richtungen liegen. Jede Sorte gibt es deshalb dreimal.', 'The edge b can point in three directions. So each kind appears three times.'),
      sketch: { kind: 'cube', a, b, open: 1, ask: `3${t} = ?` },
    };
  },
  cubeMental: (r) => {
    const t = pick(r, [10, 20, 30]);
    const d = pick(r, [1, 2]);
    const x = t + d;
    return {
      question: T(`Rechne mit (a + b)³: ${x}³`, `Use (a + b)³: ${x}³`),
      answer: x ** 3,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${n(t ** 3, l)} + 3 ${mul(l)} ${t * t} ${mul(l)} ${d} + 3 ${mul(l)} ${t} ${mul(l)} ${d * d} + ${d ** 3} = ${n(x ** 3, l)}`),
      hint: T(`${x} = ${t} + ${d}, dann a³ + 3a²b + 3ab² + b³.`, `${x} = ${t} + ${d}, then a³ + 3a²b + 3ab² + b³.`),
      sketch: { kind: 'cube', a: 5, b: 1, open: 1, ask: `a = ${t}, b = ${d}` },
    };
  },
  general: (r) => {
    const a = pick(r, [2, 3]);
    const b = pick(r, [1, 3, 5, -1]);
    const c = pick(r, [1, 4, 5]);
    const d = pick(r, [-2, -3, 4]);
    const k = cross(a, b, c, d);
    return {
      question: both((l) => `${l === 'de' ? 'Multipliziere aus:' : 'Expand:'} (${lin(a, b, l)})(${lin(c, d, l)}). ${l === 'de' ? 'Welche Zahl steht am Ende vor dem x?' : 'Which number is in front of x in the result?'}`),
      answer: k.m1 + k.m2,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => `${sumText([[k.xx, 'x²'], [k.m1, 'x'], [k.m2, 'x'], [k.c, '']], l)} = ${poly(k.xx, k.m1 + k.m2, k.c, l)}${Math.abs(k.m1 + k.m2) === 1 ? (l === 'de' ? `; vor x steht ${n(k.m1 + k.m2, l)}` : `; the number before x is ${n(k.m1 + k.m2, l)}`) : ''}`),
      hint: T('Keine binomische Formel: Füll das Malkreuz aus.', 'Not a binomial formula: fill in the grid.'),
      sketch: grid(a, b, c, d),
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

/** Zahl lesen, auch mit Bruch, Einheit und „c = …“: „25/4“, „6,25“, „10x“, „21 Platten“. */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim();
  const eq = Math.max(s.lastIndexOf('='), s.lastIndexOf('≈'));
  if (eq >= 0) s = s.slice(eq + 1);
  s = s
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .replace(/(platten|plättchen|slabs|tiles|cm³|cm\^?3|x)$/i, '');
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
