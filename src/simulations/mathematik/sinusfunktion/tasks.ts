/**
 * Aufgaben der Ansicht „Üben“: je elf Arten in zwei Stufen. Nummer und Art hängen
 * fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { formatNumber, formatPiFraction, joinThousands, seededRandom } from '../../../sim-core';
import { evaluate, period, solveSine, TIDE_PERIOD, tideParams, wheelParams, type SineParams } from './model';
import { twoPiOver } from './notation';

export interface Txt {
  de: string;
  en: string;
}
type Lang = 'de' | 'en';

export type TaskType =
  | 'amp'
  | 'period'
  | 'midline'
  | 'bFromP'
  | 'pFromB'
  | 'range'
  | 'graphPick'
  | 'termPick'
  | 'wheelTerm'
  | 'dayMax'
  | 'cosShift'
  | 'shiftB'
  | 'height'
  | 'tideWindow'
  | 'countSol'
  | 'otherSol'
  | 'check'
  | 'extremes'
  | 'wheelWhen'
  | 'shiftPick'
  | 'bGraph'
  | 'dayWhen';

export const BASIC_TYPES: readonly TaskType[] = ['amp', 'period', 'midline', 'bFromP', 'pFromB', 'range', 'graphPick', 'termPick', 'wheelTerm', 'dayMax', 'cosShift'];
export const ADVANCED_TYPES: readonly TaskType[] = ['shiftB', 'height', 'tideWindow', 'countSol', 'otherSol', 'check', 'extremes', 'wheelWhen', 'shiftPick', 'bGraph', 'dayWhen'];

/** Skizze zu den Angaben; „?“ steht für das Gesuchte. x-Werte in Vielfachen von π. */
export type Sketch =
  | { kind: 'graph'; sp: SineParams; x: [number, number]; note: Txt; points?: [number, number][] }
  | { kind: 'graphs'; list: SineParams[]; x: [number, number] }
  | { kind: 'wheel'; r: number; hub: number; turn: number; t: number | null; note: Txt }
  | { kind: 'tide'; mean: number; amp: number; need: number }
  | { kind: 'day'; a: number; ask: 'max' | 'min' | 'when' }
  | { kind: 'solve'; k: number; b: number; note: Txt };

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
/** Als Vielfaches von π, wenn das exakt geht, sonst gerundet. */
export const piText = (x: number, l: Lang, d = 2): string => formatPiFraction(x) ?? n(x, l, d);
const frac = (b: number, l: Lang) => (Math.abs(b - 1 / 3) < 1e-9 ? '1/3' : piText(b, l));

/** „f(x) = 2 · sin(2(x − π/4)) + 1“ */
export function termText(sp: SineParams, l: Lang, name = 'f(x) = '): string {
  const x = Math.abs(sp.c) < 1e-9 ? 'x' : `x ${sp.c > 0 ? '−' : '+'} ${piText(Math.abs(sp.c), l)}`;
  const arg = Math.abs(sp.b - 1) < 1e-9 ? x : `${frac(sp.b, l)}${x === 'x' ? 'x' : `(${x})`}`;
  const a = Math.abs(sp.a - 1) < 1e-9 ? '' : Math.abs(sp.a + 1) < 1e-9 ? '−' : `${n(sp.a, l)} · `;
  const d = Math.abs(sp.d) < 1e-9 ? '' : ` ${sp.d > 0 ? '+' : '−'} ${n(Math.abs(sp.d), l)}`;
  const text = `${name}${a}${sp.base}(${arg})${d}`;
  return l === 'en' ? text.replace(/ · /g, ' × ') : text;
}

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const sine = (a: number, b: number, c = 0, d = 0): SineParams => ({ base: 'sin', a, b, c, d });
const PI = Math.PI;
const NONE = T('', '');

function choice(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: NONE };
}

/** Auswahl unter vier Kurven, gemischt. */
function graphChoice(r: Rnd, right: SineParams, wrong: readonly SineParams[]) {
  const list = [right, ...wrong];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return { list, choices: list.map((_, i) => T(`Graph ${i + 1}`, `Graph ${i + 1}`)), answer: list.indexOf(right) + 1, tolerance: 0, unit: NONE };
}

/** Skizzenbereich (in π), der gut zwei Wellen zeigt. */
const twoWaves = (b: number): [number, number] => [-0.25, Math.min(8.5, 4 / b + 0.25)];

/** Grundschritte zum Ablesen am Graphen. */
const extremes = (sp: SineParams) => ({ hi: sp.d + Math.abs(sp.a), lo: sp.d - Math.abs(sp.a) });

type Built = Omit<Task, 'type' | 'level'>;

const builders: Record<TaskType, (r: Rnd) => Built> = {
  amp: (r) => {
    const sp = sine(pick(r, [1.5, 2, 2.5, 3]), pick(r, [1, 2, 0.5]), 0, pick(r, [-1, 0.5, 1]));
    const { hi, lo } = extremes(sp);
    return {
      question: T('Wie groß ist die Amplitude der Kurve?', 'What is the amplitude of the curve?'),
      answer: sp.a,
      tolerance: 0.01,
      unit: NONE,
      solution: both((l) => `a = (max − min) ${l === 'de' ? ':' : '÷'} 2 = (${n(hi, l)} − ${lo < 0 ? `(${n(lo, l)})` : n(lo, l)}) ${l === 'de' ? ':' : '÷'} 2 = ${n(sp.a, l)}`),
      hint: T('Die Amplitude ist der halbe Abstand zwischen Hoch- und Tiefpunkt.', 'The amplitude is half the distance between maximum and minimum.'),
      sketch: { kind: 'graph', sp, x: twoWaves(sp.b), note: T('a = ?', 'a = ?') },
    };
  },
  period: (r) => {
    const b = pick(r, [2, 0.5, 4, 1, 3]);
    const sp = sine(pick(r, [1, 2]), b);
    const p = period(b);
    return {
      question: T('Wie lang ist die Periode der Kurve? Du kannst mit π antworten, z. B. „2π/3“.', 'How long is the period of the curve? You may answer with π, e.g. “2π/3”.'),
      answer: p,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `Eine ganze Welle reicht von 0 bis ${piText(p, l)}. Also p = ${piText(p, l)}.` : `One full wave goes from 0 to ${piText(p, l)}. So p = ${piText(p, l)}.`)),
      hint: T('Wie weit ist es, bis sich die Kurve wiederholt?', 'How far until the curve repeats?'),
      sketch: { kind: 'graph', sp, x: twoWaves(b), note: T('p = ?', 'p = ?') },
    };
  },
  midline: (r) => {
    const sp = sine(pick(r, [1, 1.5, 2]), pick(r, [1, 2]), 0, pick(r, [-2, -1, 1, 2, 3]));
    const { hi, lo } = extremes(sp);
    return {
      question: T('Die Mittellinie ist y = d. Wie groß ist d?', 'The midline is y = d. What is d?'),
      answer: sp.d,
      tolerance: 0.01,
      unit: NONE,
      solution: both((l) => `d = (max + min) ${l === 'de' ? ':' : '÷'} 2 = (${n(hi, l)} + ${lo < 0 ? `(${n(lo, l)})` : n(lo, l)}) ${l === 'de' ? ':' : '÷'} 2 = ${n(sp.d, l)}`),
      hint: T('d liegt genau in der Mitte zwischen Hoch- und Tiefpunkt, nicht am Hochpunkt.', 'd lies halfway between maximum and minimum, not at the maximum.'),
      sketch: { kind: 'graph', sp, x: twoWaves(sp.b), note: T('d = ?', 'd = ?') },
    };
  },
  bFromP: (r) => {
    const p = pick(r, [PI, 4 * PI, PI / 2, (2 * PI) / 3, 12, 8]);
    const b = (2 * PI) / p;
    return {
      question: both((l) => (l === 'de' ? `Eine Sinusfunktion hat die Periode p = ${piText(p, l)}. Wie groß ist b?` : `A sine function has period p = ${piText(p, l)}. What is b?`)),
      answer: b,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => `b = 2π ${l === 'de' ? ':' : '÷'} p = 2π ${l === 'de' ? ':' : '÷'} ${piText(p, l)} ${formatPiFraction(b) || Number.isInteger(b * 2) ? '=' : '≈'} ${formatPiFraction(b) ?? n(b, l)}`),
      hint: T('Es gilt p = 2π : b. Nach b umstellen.', 'p = 2π ÷ b. Solve for b.'),
      sketch: { kind: 'graph', sp: sine(1.5, b), x: [-0.1 * (p / PI), (1.6 * p) / PI], note: T('b = ?', 'b = ?') },
    };
  },
  pFromB: (r) => {
    const b = pick(r, [3, 4, 0.5, 2, PI / 6, PI]);
    const p = (2 * PI) / b;
    return {
      question: both((l) => (l === 'de' ? `Bestimme die Periode von ${termText(sine(2, b), l)}.` : `Find the period of ${termText(sine(2, b), l)}.`)),
      answer: p,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => `p = 2π ${l === 'de' ? ':' : '÷'} b = 2π ${l === 'de' ? ':' : '÷'} ${frac(b, l)} = ${piText(p, l)}`),
      hint: T('p = 2π : b – ein größeres b macht die Periode kürzer.', 'p = 2π ÷ b – a larger b makes the period shorter.'),
      sketch: { kind: 'graph', sp: sine(2, b), x: [-0.1 * (p / PI), (1.6 * p) / PI], note: T('p = ?', 'p = ?') },
    };
  },
  range: (r) => {
    const a = pick(r, [2, 3]);
    const d = pick(r, [1, 4, 5, -1]);
    const sp = sine(a, pick(r, [1, 2]), 0, d);
    const w = (lo: number, hi: number) => both((l) => `[${n(lo, l)}${l === 'de' ? ';' : ','} ${n(hi, l)}]`);
    return {
      question: both((l) => (l === 'de' ? `Welche Wertemenge hat ${termText(sp, l)}?` : `What is the range of ${termText(sp, l)}?`)),
      ...choice(r, w(d - a, d + a), [w(-a, a), w(d, d + a), w(d - 2 * a, d + 2 * a)]),
      solution: both((l) => `W = [d − a${l === 'de' ? ';' : ','} d + a] = [${n(d - a, l)}${l === 'de' ? ';' : ','} ${n(d + a, l)}]`),
      hint: T('Von der Mittellinie d geht es um a nach oben und unten.', 'From the midline d go up and down by a.'),
      sketch: { kind: 'graph', sp, x: twoWaves(sp.b), note: T('W = ?', 'range = ?') },
    };
  },
  graphPick: (r) => {
    const sp = sine(pick(r, [1.5, 2]), pick(r, [2, 0.5]), 0, pick(r, [1, -1]));
    const g = graphChoice(r, sp, [{ ...sp, b: sp.b === 2 ? 0.5 : 2 }, { ...sp, d: -sp.d }, { ...sp, a: -sp.a }]);
    return {
      question: both((l) => (l === 'de' ? `Welcher Graph gehört zu ${termText(sp, l)}?` : `Which graph belongs to ${termText(sp, l)}?`)),
      choices: g.choices,
      answer: g.answer,
      tolerance: 0,
      unit: NONE,
      solution: both((l) =>
        l === 'de' ? `Mittellinie y = ${n(sp.d, l)}, Amplitude ${n(sp.a, l)}, Periode ${piText(period(sp.b), l)}, bei x = 0 steigend: Graph ${g.answer}.` : `Midline y = ${n(sp.d, l)}, amplitude ${n(sp.a, l)}, period ${piText(period(sp.b), l)}, rising at x = 0: graph ${g.answer}.`,
      ),
      hint: T('Prüfe nacheinander Mittellinie, Periode und Richtung bei x = 0.', 'Check midline, period and direction at x = 0 one after another.'),
      sketch: { kind: 'graphs', list: g.list, x: [0, sp.b === 2 ? 2 : 4] },
    };
  },
  termPick: (r) => {
    const sp = sine(pick(r, [2, 3]), pick(r, [2, 0.5]), 0, pick(r, [1, -1]));
    const f = (p: SineParams) => both((l) => termText(p, l));
    return {
      question: T('Welcher Term passt zum Graphen?', 'Which term matches the graph?'),
      ...choice(r, f(sp), [f({ ...sp, b: 1 / sp.b }), f({ ...sp, a: sp.d, d: sp.a }), f({ ...sp, c: PI / 2 })]),
      solution: both((l) => `a = ${n(sp.a, l)}, d = ${n(sp.d, l)}, p = ${piText(period(sp.b), l)} → b = ${frac(sp.b, l)}: ${termText(sp, l)}`),
      hint: T('Lies d, a und p am Graphen ab. b = 2π : p.', 'Read d, a and p off the graph. b = 2π ÷ p.'),
      sketch: { kind: 'graph', sp, x: [-0.25, sp.b < 1 ? 5 : 3], note: T('f(x) = ?', 'f(x) = ?') },
    };
  },
  wheelTerm: (r) => {
    const rad = pick(r, [10, 15, 20]);
    const hub = rad + pick(r, [2, 3, 5]);
    const turn = pick(r, [60, 90, 120]);
    const b = twoPiOver(turn);
    const f = (a: number, bb: string, sign: string, d: number) => both((l) => `h(t) = ${n(a, l)} ${l === 'de' ? '·' : '×'} sin(${bb} ${l === 'de' ? '·' : '×'} (t ${sign} ${n(turn / 4, l)})) + ${n(d, l)}`);
    return {
      question: T(`Ein Riesenrad hat den Radius ${rad} m, die Nabe ist ${hub} m hoch, eine Umdrehung dauert ${turn} s. Man steigt unten ein (t = 0). Welcher Term gibt die Höhe h(t) an?`, `A Ferris wheel has radius ${rad} m, its hub is ${hub} m high, one turn takes ${turn} s. You board at the bottom (t = 0). Which term gives the height h(t)?`),
      ...choice(r, f(rad, b, '−', hub), [f(hub, b, '−', rad), f(rad, `${turn}`, '−', hub), f(rad, b, '+', hub)]),
      solution: both((l) => (l === 'de' ? `a = Radius = ${rad}, d = Nabenhöhe = ${hub}, b = 2π : ${turn} = ${b}, unten einsteigen: c = p : 4 = ${n(turn / 4, l)}.` : `a = radius = ${rad}, d = hub height = ${hub}, b = 2π ÷ ${turn} = ${b}, boarding at the bottom: c = p ÷ 4 = ${n(turn / 4, l)}.`)),
      hint: T('a ist der Radius, d die Nabenhöhe, b = 2π : p.', 'a is the radius, d the hub height, b = 2π ÷ p.'),
      sketch: { kind: 'wheel', r: rad, hub, turn, t: null, note: T('h(t) = ?', 'h(t) = ?') },
    };
  },
  dayMax: (r) => {
    const a = pick(r, [2.4, 3.8, 4.5]);
    const max = r() < 0.5;
    const got = max ? 12 + a : 12 - a;
    return {
      question: both((l) =>
        l === 'de'
          ? `Die Tageslänge in Stunden ist etwa L(t) = ${n(a, l)} · sin(2π/365 · (t − 81)) + 12 (t: Tag im Jahr). Wie lang ist der ${max ? 'längste' : 'kürzeste'} Tag?`
          : `The day length in hours is about L(t) = ${n(a, l)} × sin(2π/365 × (t − 81)) + 12 (t: day of the year). How long is the ${max ? 'longest' : 'shortest'} day?`,
      ),
      answer: Math.round(got * 10) / 10,
      tolerance: 0.05,
      unit: T('h', 'h'),
      solution: both((l) => (l === 'de' ? `Der Sinus ist höchstens 1 und mindestens −1: L = 12 ${max ? '+' : '−'} ${n(a, l)} = ${n(got, l)} h.` : `Sine is at most 1 and at least −1: L = 12 ${max ? '+' : '−'} ${n(a, l)} = ${n(got, l)} h.`)),
      hint: T('Mittellinie plus oder minus Amplitude.', 'Midline plus or minus the amplitude.'),
      sketch: { kind: 'day', a, ask: max ? 'max' : 'min' },
    };
  },
  cosShift: (r) => {
    const which = r() < 0.5;
    // cos x = sin(x + π/2) bzw. sin x = cos(x − π/2)
    const f = (s: string) => T(s, s);
    const fn = which ? 'sin' : 'cos';
    const sign = which ? '+' : '−';
    return {
      question: which ? T('Der Kosinus ist ein verschobener Sinus. Welche Gleichung gilt für alle x?', 'Cosine is a shifted sine. Which equation holds for all x?') : T('Der Sinus ist ein verschobener Kosinus. Welche Gleichung gilt für alle x?', 'Sine is a shifted cosine. Which equation holds for all x?'),
      ...choice(r, f(`${which ? 'cos' : 'sin'} x = ${fn}(x ${sign} π/2)`), [f(`${which ? 'cos' : 'sin'} x = ${fn}(x ${which ? '−' : '+'} π/2)`), f(`${which ? 'cos' : 'sin'} x = ${fn}(x + π)`), f(`${which ? 'cos' : 'sin'} x = ${fn}(x − 2π)`)]),
      solution: which ? T('Der Kosinus hat bei x = 0 seinen Hochpunkt, der Sinus erst bei π/2. Also sin um π/2 nach links: cos x = sin(x + π/2).', 'Cosine has its maximum at x = 0, sine only at π/2. So shift sine left by π/2: cos x = sin(x + π/2).') : T('Sinus ist der um π/2 nach rechts verschobene Kosinus: sin x = cos(x − π/2).', 'Sine is cosine shifted right by π/2: sin x = cos(x − π/2).'),
      hint: T('Vergleiche, wo die beiden Kurven ihren Hochpunkt haben. „x + c“ verschiebt nach links.', 'Compare where the two curves have their maximum. “x + c” shifts to the left.'),
      sketch: { kind: 'graph', sp: { base: which ? 'cos' : 'sin', a: 1, b: 1, c: 0, d: 0 }, x: [-1, 2.5], note: which ? T('cos x = sin(…)?', 'cos x = sin(…)?') : T('sin x = cos(…)?', 'sin x = cos(…)?') },
    };
  },
  shiftB: (r) => {
    const b = pick(r, [2, 3, 4]);
    // nicht 2: sin(bx − 2π) wäre um eine ganze Periode verschoben, also unverändert
    const m = pick(r, [1, 0.5, 1.5]);
    const sign = pick(r, [1, -1]);
    const c = (sign * m * PI) / b;
    const inner = both((l) => `${b}x ${sign > 0 ? '−' : '+'} ${piText(m * PI, l)}`);
    return {
      question: both((l) =>
        l === 'de'
          ? `f(x) = sin(${inner.de}). Um welches c ist der Graph gegenüber sin(${b}x) verschoben? (nach rechts positiv, nach links negativ)`
          : `f(x) = sin(${inner.en}). By which c is the graph shifted compared with sin(${b}x)? (right is positive, left negative)`,
      ),
      answer: c,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => `sin(${inner[l]}) = sin(${b}(x ${sign > 0 ? '−' : '+'} ${piText((m * PI) / b, l)})), ${l === 'de' ? 'also' : 'so'} c = ${piText(c, l)}.`),
      hint: T('Klammere zuerst b aus.', 'Factor out b first.'),
      sketch: { kind: 'graph', sp: sine(1.5, b, c), x: [-2 / b - 0.1, 3 / b + 0.1], note: T('c = ?', 'c = ?') },
    };
  },
  height: (r) => {
    const rad = pick(r, [10, 20, 30]);
    const hub = rad + pick(r, [2, 4]);
    const turn = pick(r, [60, 120, 180]);
    const part = pick(r, [1 / 4, 1 / 3, 1 / 2, 2 / 3, 1 / 6]);
    const t = turn * part;
    const got = Math.round(evaluate(wheelParams(rad, hub, turn, 'b'), t) * 10) / 10;
    return {
      question: T(`Riesenrad: Radius ${rad} m, Nabe ${hub} m hoch, eine Umdrehung in ${turn} s, unten eingestiegen. In welcher Höhe ist die Gondel nach ${Math.round(t)} s?`, `Ferris wheel: radius ${rad} m, hub ${hub} m high, one turn in ${turn} s, boarded at the bottom. How high is the cabin after ${Math.round(t)} s?`),
      answer: got,
      tolerance: 0.06,
      unit: T('m', 'm'),
      solution: both((l) => `h(t) = ${rad} ${l === 'de' ? '·' : '×'} sin(${twoPiOver(turn)} ${l === 'de' ? '·' : '×'} (t − ${n(turn / 4, l)})) + ${hub}\nh(${Math.round(t)}) ${Math.abs(got - evaluate(wheelParams(rad, hub, turn, 'b'), t)) < 1e-9 ? '=' : '≈'} ${n(got, l, 1)} m`),
      hint: T('Stelle den Term auf und setze t ein. Taschenrechner auf Bogenmaß!', 'Set up the term and insert t. Calculator in radians!'),
      sketch: { kind: 'wheel', r: rad, hub, turn, t, note: T(`h(${Math.round(t)}) = ?`, `h(${Math.round(t)}) = ?`) },
    };
  },
  tideWindow: (r) => {
    const mean = pick(r, [4, 5, 6]);
    const amp = pick(r, [1, 2]);
    const f = pick(r, [0.5, -0.5, 0]);
    const need = mean + amp * f;
    const got = (2 * Math.acos(f) * TIDE_PERIOD) / (2 * PI);
    return {
      question: both((l) =>
        l === 'de'
          ? `Die Wassertiefe schwankt um ${mean} m mit der Amplitude ${amp} m und der Periode 12,4 h. Wie lange ist das Wasser je Periode mindestens ${n(need, l)} m tief?`
          : `The water depth varies around ${mean} m with amplitude ${amp} m and period 12.4 h. For how long per period is the water at least ${n(need, l)} m deep?`,
      ),
      answer: Math.round(got * 10) / 10,
      tolerance: 0.06,
      unit: T('h', 'h'),
      solution: both((l) => {
        const cosText = n(f, l);
        return l === 'de'
          ? `Ab Hochwasser: ${amp} · cos(2π/12,4 · t) + ${mean} = ${n(need, l)} → cos(…) = ${cosText}.\nDauer = 2 · arccos(${cosText}) : (2π) · 12,4 ≈ ${n(got, l, 1)} h`
          : `From high water: ${amp} × cos(2π/12.4 × t) + ${mean} = ${n(need, l)} → cos(…) = ${cosText}.\nduration = 2 × arccos(${cosText}) ÷ (2π) × 12.4 ≈ ${n(got, l, 1)} h`;
      }),
      hint: T('Setze den Term gleich der Tiefe. Das Zeitfenster liegt symmetrisch um das Hochwasser.', 'Set the term equal to the depth. The window is symmetric about high water.'),
      sketch: { kind: 'tide', mean, amp, need },
    };
  },
  countSol: (r) => {
    const b = pick(r, [1, 2, 3]);
    const k = pick(r, [0.5, -0.5, 1, -1, 0.3, 1.5]);
    const got = solveSine(k, 0, 2 * PI * b).length;
    return {
      question: both((l) => (l === 'de' ? `Wie viele Lösungen hat sin(${b === 1 ? '' : b}x) = ${n(k, l)} im Intervall [0; 2π]?` : `How many solutions does sin(${b === 1 ? '' : b}x) = ${n(k, l)} have on [0, 2π]?`)),
      answer: got,
      tolerance: 0,
      unit: NONE,
      solution: both((l) => {
        if (Math.abs(k) > 1) return l === 'de' ? 'Der Sinus ist nie größer als 1: keine Lösung, also 0.' : 'Sine is never larger than 1: no solution, so 0.';
        const per = Math.abs(k) === 1 ? 1 : 2;
        return l === 'de' ? `Je Periode ${per} ${per === 1 ? 'Lösung' : 'Lösungen'}, in [0; 2π] liegen ${b} Perioden: ${per} · ${b} = ${got}.` : `${per} ${per === 1 ? 'solution' : 'solutions'} per period, [0, 2π] holds ${b} periods: ${per} × ${b} = ${got}.`;
      }),
      hint: T('Wie viele Perioden passen in das Intervall? Wie oft schneidet die Gerade eine Welle?', 'How many periods fit into the interval? How often does the line cross one wave?'),
      sketch: { kind: 'solve', k, b, note: T('Anzahl = ?', 'count = ?') },
    };
  },
  otherSol: (r) => {
    const k = pick(r, [0.6, 0.8, 0.3, -0.4, -0.7]);
    const x1 = Math.asin(k);
    const lo = k > 0 ? x1 : PI - x1;
    const hi = k > 0 ? PI - x1 : 2 * PI + x1;
    return {
      question: both((l) =>
        l === 'de'
          ? `sin x = ${n(k, l)} hat im Intervall [0; 2π] zwei Lösungen. Eine ist x₁ ≈ ${n(lo, l)}. Wie lautet die andere? Zwei Nachkommastellen.`
          : `sin x = ${n(k, l)} has two solutions on [0, 2π]. One is x₁ ≈ ${n(lo, l)}. What is the other? Two decimal places.`,
      ),
      answer: Math.round(hi * 100) / 100,
      tolerance: 0.015,
      unit: NONE,
      solution: both((l) =>
        k > 0
          ? `${l === 'de' ? 'Symmetrie' : 'Symmetry'}: x₂ = π − x₁ ≈ ${n(PI, l)} − ${n(lo, l)} ≈ ${n(hi, l)}`
          : `${l === 'de' ? 'Symmetrie zu 3π/2' : 'Symmetry about 3π/2'}: x₂ = 3π − x₁ ≈ ${n(3 * PI, l)} − ${n(lo, l)} ≈ ${n(hi, l)}`,
      ),
      hint: T('Die Kurve ist symmetrisch zum Hochpunkt bzw. Tiefpunkt.', 'The curve is symmetric about its maximum or minimum.'),
      sketch: { kind: 'solve', k, b: 1, note: T('x₂ = ?', 'x₂ = ?') },
    };
  },
  check: (r) => {
    const items: { de: string; en: string; ok: boolean; why: Txt; sp: SineParams }[] = [
      { de: 'f(x) = sin(2x) hat die Periode 4π.', en: 'f(x) = sin(2x) has period 4π.', ok: false, why: T('p = 2π : 2 = π. Ein größeres b macht die Periode kürzer.', 'p = 2π ÷ 2 = π. A larger b makes the period shorter.'), sp: sine(1, 2) },
      { de: 'f(x) = sin(x/2) hat die Periode 4π.', en: 'f(x) = sin(x/2) has period 4π.', ok: true, why: T('p = 2π : 1/2 = 4π.', 'p = 2π ÷ 1/2 = 4π.'), sp: sine(1, 0.5) },
      { de: 'sin(2x − π) ist gegenüber sin(2x) um π nach rechts verschoben.', en: 'sin(2x − π) is shifted right by π compared with sin(2x).', ok: false, why: T('sin(2x − π) = sin(2(x − π/2)): Verschiebung π/2.', 'sin(2x − π) = sin(2(x − π/2)): the shift is π/2.'), sp: sine(1, 2, PI / 2) },
      { de: 'sin(3x − π) ist gegenüber sin(3x) um π/3 nach rechts verschoben.', en: 'sin(3x − π) is shifted right by π/3 compared with sin(3x).', ok: true, why: T('sin(3x − π) = sin(3(x − π/3)).', 'sin(3x − π) = sin(3(x − π/3)).'), sp: sine(1, 3, PI / 3) },
      { de: 'Hochpunkt bei y = 5 und Tiefpunkt bei y = 1: Die Amplitude ist 4.', en: 'Maximum at y = 5 and minimum at y = 1: the amplitude is 4.', ok: false, why: T('Die Amplitude ist der halbe Abstand: (5 − 1) : 2 = 2.', 'The amplitude is half the distance: (5 − 1) ÷ 2 = 2.'), sp: sine(2, 1, 0, 3) },
      { de: 'Hochpunkt bei y = 5 und Tiefpunkt bei y = 1: Die Mittellinie ist y = 3.', en: 'Maximum at y = 5 and minimum at y = 1: the midline is y = 3.', ok: true, why: T('d = (5 + 1) : 2 = 3.', 'd = (5 + 1) ÷ 2 = 3.'), sp: sine(2, 1, 0, 3) },
      { de: 'sin x = 0,5 hat im Intervall [0; 2π] genau eine Lösung.', en: 'sin x = 0.5 has exactly one solution on [0, 2π].', ok: false, why: T('Zwei Lösungen: π/6 und 5π/6.', 'Two solutions: π/6 and 5π/6.'), sp: sine(1, 1) },
      { de: 'sin(x + 1) ist gegenüber sin x um 1 nach links verschoben.', en: 'sin(x + 1) is shifted left by 1 compared with sin x.', ok: true, why: T('„x + c“ im Sinus verschiebt nach links.', '“x + c” inside the sine shifts to the left.'), sp: sine(1, 1, -1) },
      { de: 'Bei f(x) = 2 · sin x + 3 ist der höchste Funktionswert 3.', en: 'For f(x) = 2 × sin x + 3 the largest value is 3.', ok: false, why: T('d = 3 ist die Mittellinie. Der höchste Wert ist d + a = 5.', 'd = 3 is the midline. The largest value is d + a = 5.'), sp: sine(2, 1, 0, 3) },
      { de: 'f(x) = −sin x und g(x) = sin(x + π) haben denselben Graphen.', en: 'f(x) = −sin x and g(x) = sin(x + π) have the same graph.', ok: true, why: T('Eine halbe Periode Verschiebung kehrt das Vorzeichen um.', 'Shifting by half a period flips the sign.'), sp: sine(-1, 1) },
    ];
    const it = pick(r, items);
    return {
      question: T(`Stimmt das? „${it.de}“`, `Is this true? “${it.en}”`),
      choices: [T('Ja, das stimmt.', 'Yes, that is true.'), T('Nein, das ist falsch.', 'No, that is false.')],
      answer: it.ok ? 1 : 2,
      tolerance: 0,
      unit: NONE,
      solution: T(`${it.ok ? 'Richtig.' : 'Falsch.'} ${it.why.de}`, `${it.ok ? 'True.' : 'False.'} ${it.why.en}`),
      hint: T('Rechne nach oder stell dir den Graphen vor.', 'Calculate or picture the graph.'),
      sketch: { kind: 'graph', sp: it.sp, x: [-0.5, it.sp.b < 1 ? 5 : 2.5], note: T('Stimmt das?', 'True?') },
    };
  },
  extremes: (r) => {
    const a = pick(r, [2, 3, 1.5]);
    const d = pick(r, [1, 2, -1]);
    const half = pick(r, [1, 2, 0.5]) * PI;
    const x1 = half / 2;
    const x2 = x1 + half;
    const b = PI / half;
    const want = pick(r, ['a', 'd', 'b'] as const);
    const value = want === 'a' ? a : want === 'd' ? d : b;
    const pt = (x: number, y: number, l: Lang) => `(${piText(x, l)}${l === 'de' ? ' | ' : ', '}${n(y, l)})`;
    return {
      question: T(`Hochpunkt H${pt(x1, d + a, 'de')}, nächster Tiefpunkt T${pt(x2, d - a, 'de')}. Wie groß ist ${want}?`, `Maximum H${pt(x1, d + a, 'en')}, next minimum L${pt(x2, d - a, 'en')}. What is ${want}?`),
      answer: value,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => {
        const div = l === 'de' ? ':' : '÷';
        if (want === 'a') return `a = (${n(d + a, l)} − ${d - a < 0 ? `(${n(d - a, l)})` : n(d - a, l)}) ${div} 2 = ${n(a, l)}`;
        if (want === 'd') return `d = (${n(d + a, l)} + ${d - a < 0 ? `(${n(d - a, l)})` : n(d - a, l)}) ${div} 2 = ${n(d, l)}`;
        return `p = 2 · (${piText(x2, l)} − ${piText(x1, l)}) = ${piText(2 * half, l)}, b = 2π ${div} p = ${frac(b, l)}`;
      }),
      hint: T('d ist die Mitte, a der halbe Höhenunterschied, H bis T ist eine halbe Periode.', 'd is the middle, a half the height difference, maximum to minimum is half a period.'),
      sketch: { kind: 'graph', sp: sine(a, b, 0, d), x: [-0.25, (x2 / PI) * 1.4], note: T(`${want} = ?`, `${want} = ?`), points: [[x1, d + a], [x2, d - a]] },
    };
  },
  wheelWhen: (r) => {
    const turn = pick(r, [60, 80, 120, 180]);
    const what = pick(r, [0, 1, 2]);
    const got = what === 0 ? turn / 2 : what === 1 ? turn / 4 : (3 * turn) / 4;
    const de = ['zum ersten Mal ganz oben', 'zum ersten Mal auf Nabenhöhe', 'zum zweiten Mal auf Nabenhöhe'][what]!;
    const en = ['at the very top for the first time', 'level with the hub for the first time', 'level with the hub for the second time'][what]!;
    return {
      question: T(`Man steigt unten in ein Riesenrad ein, eine Umdrehung dauert ${turn} s. Nach wie vielen Sekunden ist die Gondel ${de}?`, `You board a Ferris wheel at the bottom, one turn takes ${turn} s. After how many seconds is the cabin ${en}?`),
      answer: got,
      tolerance: 0.1,
      unit: T('s', 's'),
      solution: both((l) => `${l === 'de' ? 'Das ist' : 'That is'} ${what === 0 ? '1/2' : what === 1 ? '1/4' : '3/4'} ${l === 'de' ? 'einer Umdrehung' : 'of a turn'}: ${got} s`),
      hint: T('Welcher Teil der Umdrehung ist vorbei?', 'What fraction of the turn has passed?'),
      sketch: { kind: 'wheel', r: 18, hub: 21, turn, t: null, note: T('t = ?', 't = ?') },
    };
  },
  shiftPick: (r) => {
    const c = pick(r, [PI / 2, -PI / 2, PI / 4, -PI / 4]);
    const b = pick(r, [1, 2]);
    const sp = sine(1.5, b, c / b);
    const g = graphChoice(r, sp, [{ ...sp, c: -sp.c }, { ...sp, c: sp.c + (Math.abs(c) > 1 ? PI / (2 * b) : PI / b) }, { ...sp, b: b === 1 ? 2 : 1 }]);
    return {
      question: both((l) => (l === 'de' ? `Welcher Graph gehört zu ${termText(sp, l)}?` : `Which graph belongs to ${termText(sp, l)}?`)),
      choices: g.choices,
      answer: g.answer,
      tolerance: 0,
      unit: NONE,
      solution: both((l) =>
        l === 'de'
          ? `Die Periode beginnt steigend bei x = c = ${piText(sp.c, l)} und ist ${piText(period(b), l)} lang: Graph ${g.answer}.`
          : `The period starts rising at x = c = ${piText(sp.c, l)} and is ${piText(period(b), l)} long: graph ${g.answer}.`,
      ),
      hint: T('Wo steigt die Kurve durch die Mittellinie?', 'Where does the curve rise through the midline?'),
      sketch: { kind: 'graphs', list: g.list, x: [-1, 2] },
    };
  },
  bGraph: (r) => {
    const b = pick(r, [2, 0.5, 3, 4]);
    const sp = sine(pick(r, [1, 2]), b, 0, pick(r, [0, 1]));
    return {
      question: T('Wie groß ist b? Lies zuerst die Periode ab.', 'What is b? Read off the period first.'),
      answer: b,
      tolerance: 0.011,
      unit: NONE,
      solution: both((l) => `p = ${piText(period(b), l)}, b = 2π ${l === 'de' ? ':' : '÷'} p = ${frac(b, l)}`),
      hint: T('b = 2π : p.', 'b = 2π ÷ p.'),
      sketch: { kind: 'graph', sp, x: twoWaves(b), note: T('b = ?', 'b = ?') },
    };
  },
  dayWhen: (r) => {
    const a = pick(r, [2.4, 3.8, 4.5]);
    const c = 81;
    const max = r() < 0.6;
    const got = Math.round(c + 365 / 4 + (max ? 0 : 365 / 2));
    return {
      question: both((l) =>
        l === 'de'
          ? `L(t) = ${n(a, l)} · sin(2π/365 · (t − 81)) + 12. An welchem Tag t im Jahr ist der Tag am ${max ? 'längsten' : 'kürzesten'}? Runde auf eine ganze Zahl.`
          : `L(t) = ${n(a, l)} × sin(2π/365 × (t − 81)) + 12. On which day t of the year is the day ${max ? 'longest' : 'shortest'}? Round to a whole number.`,
      ),
      answer: got,
      tolerance: 1,
      unit: NONE,
      solution: both((l) => (l === 'de' ? `${max ? 'Hochpunkt' : 'Tiefpunkt'} ${max ? 'eine Viertel' : 'drei Viertel'}periode nach c: t = 81 + ${max ? '' : '3 · '}365 : 4 ≈ ${got}` : `${max ? 'maximum a quarter' : 'minimum three quarters'} of a period after c: t = 81 + ${max ? '' : '3 × '}365 ÷ 4 ≈ ${got}`)),
      hint: T('Der Sinus ist eine Viertelperiode nach c am größten.', 'Sine is largest a quarter period after c.'),
      sketch: { kind: 'day', a, ask: 'when' },
    };
  },
};

export function typeOf(nr: number, level: 1 | 2): TaskType {
  const list = level === 2 ? ADVANCED_TYPES : BASIC_TYPES;
  return list[(Math.max(1, Math.round(nr)) - 1) % list.length]!;
}

export function makeTask(nr: number, level: 1 | 2): Task {
  const type = typeOf(nr, level);
  const rnd = seededRandom(Math.round(nr) * 7907 + level * 131);
  rnd();
  return { type, level, ...builders[type](rnd) };
}

/** Zahl lesen, auch mit π und Bruch: „2,09“, „2π/3“, „2pi/3“, „−π/2“, „x = 0,5π“. */
export function parseAnswer(raw: string): number | null {
  const s = raw
    .trim()
    .replace(/^[a-zA-Zₐ-ₜ₁₂]{1,2}\s*[=≈]/, '')
    .replace(/[\s\u00a0\u202f·*×]/g, '')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/pi/gi, 'π')
    .replace(/(m|h|s)$/, '');
  const m = /^([+-])?(\d+(?:\.\d*)?|\.\d+)?(π)?(?:\/(\d+(?:\.\d+)?))?$/.exec(s);
  if (!m || (m[2] === undefined && m[3] === undefined)) return null;
  const den = m[4] === undefined ? 1 : Number(m[4]);
  if (!den) return null;
  const value = ((m[2] === undefined ? 1 : Number(m[2])) * (m[3] ? Math.PI : 1)) / den;
  return m[1] === '-' ? -value : value;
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

/** Tidenkurve zur Skizze: Hochwasser bei t = 6,2 h. */
export const sketchTide = (mean: number, amp: number) => tideParams(mean, amp, TIDE_PERIOD / 2);
