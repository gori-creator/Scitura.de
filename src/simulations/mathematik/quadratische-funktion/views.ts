/** Rechenlogik der neuen Ansichten: Verschieben, Nullstellen berechnen, Brücke, Bremsweg. */
import { num, sumText, type Lang } from '../../../sim-core/math';

/** Gleichungen ax² + bx + c = 0 der Ansicht „Nullstellen berechnen“. */
export const EQUATIONS: readonly (readonly [number, number, number])[] = [
  [1, -2, -3],
  [2, -8, 6],
  [1, 4, 4],
  [1, 2, 5],
  [-1, 2, 3],
  [0.5, 1, -4],
  [1, 0, -5],
  [1, -3, 1],
];
export const METHODS = ['pq', 'abc', 'complete'] as const;
export type Method = (typeof METHODS)[number];
export const ZERO_STEPS = 4;

/** Nullstellen als Mitte ± Abstand; `gap2` < 0 heißt: keine reelle Nullstelle. */
export function middleGap(a: number, b: number, c: number): { mid: number; gap2: number } {
  const mid = b === 0 ? 0 : -b / (2 * a);
  return { mid, gap2: mid * mid - c / a };
}

export const exact = (x: number, d = 2): boolean => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-9;
const eq = (x: number) => (exact(x) ? '=' : '≈');
const par = (x: number, l: Lang) => (x < 0 ? `(${num(x, l)})` : num(x, l));
const poly = (a: number, b: number, c: number, l: Lang) => sumText([[a, 'x²'], [b, 'x'], [c, '']], l);

export interface Step {
  title: readonly [string, string];
  lines: string[];
  /** Zeigt schon die Lösung. */
  spoil?: boolean;
}

function solutions(mid: number, gap2: number, l: Lang): string[] {
  if (gap2 < 0) return [l === 'de' ? 'keine reelle Lösung' : 'no real solution'];
  if (gap2 === 0) return [`x = ${num(mid, l)}`];
  const r = Math.sqrt(gap2);
  const [x1, x2] = [mid - r, mid + r];
  return [`x₁ ${eq(x1)} ${num(x1, l, 2)}`, `x₂ ${eq(x2)} ${num(x2, l, 2)}`];
}

/** Rechnung in vier Schritten. */
export function zeroSteps(a: number, b: number, c: number, method: Method, l: Lang): Step[] {
  const { mid, gap2 } = middleGap(a, b, c);
  const p = b / a;
  const q = c / a;
  const n = (x: number) => num(x, l);
  const mul = l === 'de' ? '·' : '×';
  const first: Step = { title: ['Gleich null setzen', 'Set equal to zero'], lines: [`${poly(a, b, c, l)} = 0`] };
  const norm: Step = {
    title: a === 1 ? ['Vor x² steht schon 1', 'The number before x² is already 1'] : [`Durch ${n(a)} teilen`, `Divide by ${n(a)}`],
    lines: [`${poly(1, p, q, l)} = 0`],
  };
  const out = solutions(mid, gap2, l);
  const root = (x: number) => (x < 0 ? `√(${n(x)})` : `√${n(x)}`);
  const pm = `${mid === 0 ? '±' : `${n(mid)} ± `}`;
  if (method === 'pq') {
    const inside = sumText([[mid * mid, ''], [-q, '']], l);
    return [
      first,
      { ...norm, lines: [...norm.lines, `p = ${n(p)}, q = ${n(q)}`] },
      { title: ['In die pq-Formel einsetzen', 'Use the pq formula'], lines: ['x = −p/2 ± √((p/2)² − q)', mid === 0 ? `x = ±${root(gap2)}` : `x = ${pm}√(${inside}) = ${pm}${root(gap2)}`] },
      { title: ['Lösungen', 'Solutions'], lines: out, spoil: true },
    ];
  }
  if (method === 'abc') {
    const D = b * b - 4 * a * c;
    const ac = 4 * a * c;
    return [
      first,
      { title: ['a, b und c ablesen', 'Read off a, b and c'], lines: [`a = ${n(a)}, b = ${n(b)}, c = ${n(c)}`] },
      { title: ['Diskriminante', 'Discriminant'], lines: [`D = b² − 4ac`, `D = ${par(b, l)}² − 4 ${mul} ${par(a, l)} ${mul} ${par(c, l)}`, `D = ${n(b * b)} ${ac < 0 ? '+' : '−'} ${n(Math.abs(ac))} = ${n(D)}`] },
      { title: ['Lösungen', 'Solutions'], lines: [`x = (−b ± √D)/(2a) = (${b === 0 ? '' : `${n(-b)} `}±${b === 0 ? '' : ' '}${root(D)})/${par(2 * a, l)}`, ...out], spoil: true },
    ];
  }
  const sq = mid === 0 ? 'x²' : `(${sumText([[1, 'x'], [-mid, '']], l)})²`;
  return [
    first,
    { ...norm, lines: [...norm.lines, `${poly(1, p, 0, l)} = ${n(-q)}`] },
    {
      title: p === 0 ? ['Schon ein Quadrat', 'Already a square'] : ['Quadratisch ergänzen', 'Complete the square'],
      lines: p === 0 ? [`x² = ${n(gap2)}`] : [`${poly(1, p, mid * mid, l)} = ${sumText([[-q, ''], [mid * mid, '']], l)}`, `${sq} = ${n(gap2)}`],
    },
    { title: ['Wurzel ziehen', 'Take the square root'], lines: [...(gap2 > 0 && mid !== 0 ? [`${sumText([[1, 'x'], [-mid, '']], l)} = ±${root(gap2)}`] : []), ...out], spoil: true },
  ];
}

/** Brückenbogen: Spannweite w, Höhe h; x vom linken Fuß aus gemessen. */
export const archA = (w: number, h: number): number => (4 * h) / (w * w);
export const archY = (w: number, h: number, x: number): number => archA(w, h) * x * (w - x);
/** Die Fahrbahn liegt so viele Meter über dem Scheitel. */
export const DECK = 3;

export type Ground = 'dry' | 'wet' | 'snow';
/** Bremsverzögerung in m/s² (Näherungswerte). */
export const BRAKE: Record<Ground, number> = { dry: 8, wet: 5, snow: 2 };
/** Reaktionszeit in s. */
export const REACTION = 1;

/** Reaktionsweg und Bremsweg in m, Zeit bis zum Stillstand in s; v in km/h. */
export function stopping(v: number, ground: Ground): { react: number; brake: number; time: number } {
  const u = v / 3.6;
  const b = BRAKE[ground];
  return { react: u * REACTION, brake: (u * u) / (2 * b), time: REACTION + u / b };
}

/** Ort des Autos t Sekunden nach dem Erkennen der Gefahr. */
export function carPosition(v: number, ground: Ground, t: number): number {
  const u = v / 3.6;
  const b = BRAKE[ground];
  if (t <= REACTION) return u * Math.max(0, t);
  const s = Math.min(t - REACTION, u / b);
  return u * REACTION + u * s - (b * s * s) / 2;
}

/** Faustformel aus der Fahrschule: Bremsweg (v/10)². */
export const ruleOfThumb = (v: number): number => (v / 10) ** 2;
