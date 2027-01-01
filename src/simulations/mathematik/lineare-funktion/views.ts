/** Rechenlogik der neuen Ansichten: Steigung in Prozent, Messreihen, Rechnen in Schritten, Einholen. */
import { clean } from './model';
import { num, sumText, type Lang } from '../../../sim-core/math';

export type RampObject = 'chair' | 'bike' | 'car';

type Txt = Readonly<Record<Lang, string>>;
const T = (de: string, en: string): Txt => ({ de, en });
const both = (f: (l: Lang) => string): Txt => ({ de: f('de'), en: f('en') });

/** Term m·x + t. */
export const lineText = (m: number, t: number, l: Lang): string => sumText([[m, 'x'], [t, '']], l);

/* ───── Messreihen ───── */

export const DATA_IDS = ['taxi', 'bike', 'candle', 'tea', 'ball'] as const;
export type DataId = (typeof DATA_IDS)[number];
export interface Series {
  name: Txt;
  x: readonly number[];
  y: readonly number[];
  /** Größen und Einheiten der beiden Achsen. */
  axis: readonly [Txt, Txt];
  unit: readonly [string, string];
}
export const SERIES: Record<DataId, Series> = {
  taxi: { name: T('Taxifahrt', 'Taxi ride'), x: [0, 1, 2, 3, 4, 5], y: [3.5, 5.5, 7.5, 9.5, 11.5, 13.5], axis: [T('Strecke', 'distance'), T('Preis', 'price')], unit: ['km', '€'] },
  bike: { name: T('Fahrrad', 'Bicycle'), x: [0, 10, 20, 30, 40, 50], y: [0, 50, 100, 150, 200, 250], axis: [T('Zeit', 'time'), T('Weg', 'distance')], unit: ['s', 'm'] },
  candle: { name: T('Kerze', 'Candle'), x: [0, 2, 4, 6, 8, 10], y: [20, 17, 14, 11, 8, 5], axis: [T('Zeit', 'time'), T('Höhe', 'height')], unit: ['h', 'cm'] },
  tea: { name: T('Tee', 'Tea'), x: [0, 5, 10, 15, 20, 25], y: [90, 71, 57, 47, 40, 35], axis: [T('Zeit', 'time'), T('Temperatur', 'temperature')], unit: ['min', '°C'] },
  ball: { name: T('Fallende Kugel', 'Falling ball'), x: [0, 1, 2, 3, 4, 5], y: [0, 5, 20, 45, 80, 125], axis: [T('Zeit', 'time'), T('Fallweg', 'distance fallen')], unit: ['s', 'm'] },
};
export type Judgement = { kind: 'none'; diffs: number[] } | { kind: 'prop' | 'linear'; diffs: number[]; m: number; t: number; eq: Txt };
/** Gleiche Schritte in x: Sind auch die Schritte in y gleich? */
export function judge(s: Pick<Series, 'x' | 'y'>): Judgement {
  const diffs = s.y.slice(1).map((y, i) => clean(y - s.y[i]!));
  if (diffs.some((d) => Math.abs(d - diffs[0]!) > 1e-9)) return { kind: 'none', diffs };
  const m = clean(diffs[0]! / (s.x[1]! - s.x[0]!));
  const t = clean(s.y[0]! - m * s.x[0]!);
  return { kind: t === 0 ? 'prop' : 'linear', diffs, m, t, eq: both((l) => `y = ${lineText(m, t, l)}`) };
}

/* ───── Rechnen in Schritten ───── */

export interface Solve {
  f: readonly [number, number];
  /** Fehlt g, wird die Nullstelle von f gesucht. */
  g?: readonly [number, number];
}
export const SOLVES: readonly Solve[] = [{ f: [2, -4] }, { f: [-0.5, 1.5] }, { f: [3, 2] }, { f: [2, -1], g: [-1, 5] }, { f: [0.5, 1], g: [2, -2] }, { f: [3, -2], g: [1, 1] }, { f: [1, 2], g: [1, -1] }];
export const SOLVE_STEPS = 4;
export const solveName = (q: Solve, l: Lang): string =>
  q.g ? (l === 'de' ? `Schnittpunkt: ${lineText(...q.f, l)} und ${lineText(...q.g, l)}` : `Intersection: ${lineText(...q.f, l)} and ${lineText(...q.g, l)}`) : l === 'de' ? `Nullstelle: f(x) = ${lineText(...q.f, l)}` : `Zero: f(x) = ${lineText(...q.f, l)}`;
/** Gesuchte Stelle und Funktionswert; `null` bei parallelen Geraden. */
export function solveResult(q: Solve): { x: number; y: number } | null {
  const [a, b] = q.f;
  const [c, d] = q.g ?? [0, 0];
  if (a === c) return null;
  const x = clean((d - b) / (a - c));
  return { x, y: clean(a * x + b) };
}
const par = (x: number, l: Lang) => (x < 0 ? `(${num(x, l)})` : num(x, l));
export const pointText = (x: number, y: number, l: Lang, d = 2): string => (l === 'de' ? `(${num(x, l, d)} | ${num(y, l, d)})` : `(${num(x, l, d)}, ${num(y, l, d)})`);
export interface Step {
  title: readonly [string, string];
  lines: string[];
  /** Zeigt schon die Lösung. */
  spoil?: boolean;
}
/** Rechenweg in vier Schritten; „geteilt“ steht als „ : “ und wird für Englisch später ersetzt. */
export function solveSteps(q: Solve, l: Lang): Step[] {
  const [a, b] = q.f;
  const [c, d] = q.g ?? [0, 0];
  const k = clean(a - c);
  const rhs = clean(d - b);
  const r = solveResult(q);
  const rel = (x: number) => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? '=' : '≈');
  const start: Step = q.g
    ? { title: ['Gleichsetzen', 'Set equal'], lines: [`${lineText(a, b, l)} = ${lineText(c, d, l)}`] }
    : { title: ['f(x) = 0 setzen', 'Set f(x) = 0'], lines: [`${lineText(a, b, l)} = 0`] };
  if (!r)
    return [
      start,
      { title: ['x auf eine Seite', 'x on one side'], lines: [`${num(b, l)} = ${num(d, l)}`] },
      { title: ['Prüfen', 'Check'], lines: [l === 'de' ? 'Das ist falsch, egal wie groß x ist.' : 'This is false, whatever x is.'], spoil: true },
      { title: ['Ergebnis', 'Result'], lines: [l === 'de' ? 'Es gibt keinen Schnittpunkt.' : 'There is no intersection.', l === 'de' ? 'Gleiche Steigung: Die Geraden sind parallel.' : 'Same slope: the lines are parallel.'], spoil: true },
    ];
  const X = `${rel(r.x)} ${num(r.x, l, 2)}`;
  return [
    start,
    { title: ['x auf eine Seite, Zahlen auf die andere', 'x on one side, numbers on the other'], lines: [`${lineText(k, 0, l)} = ${num(rhs, l)}`] },
    { title: ['Durch die Zahl vor x teilen', 'Divide by the number in front of x'], lines: [`x = ${num(rhs, l)} : ${par(k, l)} ${X}`], spoil: true },
    q.g
      ? { title: ['x einsetzen', 'Substitute x'], lines: [`y = ${a === 1 ? '' : a === -1 ? '−' : `${num(a, l)} · `}${par(r.x, l)}${b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${num(Math.abs(b), l)}`} ${rel(r.y)} ${num(r.y, l, 2)}`, `S${pointText(r.x, r.y, l)}`], spoil: true }
      : { title: ['Prüfen und Punkt angeben', 'Check and give the point'], lines: [`f(${num(r.x, l, 2)}) ${rel(r.x)} 0`, `N${pointText(r.x, 0, l)}`], spoil: true },
  ];
}

/* ───── Einholen ───── */

/** Treffpunkt von y = v₁·x + d und y = v₂·x; `null`, wenn das Auto nie aufholt. */
export function meeting(v1: number, v2: number, d: number): { t: number; s: number } | null {
  if (d === 0) return { t: 0, s: 0 };
  if (v2 <= v1) return null;
  const t = d / (v2 - v1);
  return { t, s: v2 * t };
}
/** Dauer der gezeigten Fahrt in s: etwas über den Treffpunkt hinaus. */
export function chaseTime(v1: number, v2: number, d: number): number {
  const q = meeting(v1, v2, d);
  return q && q.t > 0 ? Math.min(120, Math.max(10, q.t * 1.4)) : 30;
}
