/** Rechenlogik der neuen Ansichten: Gleichung umformen, Breitenkreis, Satellit, zwei Kugeln. */
import { num, sumText, type Lang } from '../../../sim-core/math';

/** Kugeln der Ansicht „Gleichung umformen“: Mittelpunkt und rechte Seite r² (≤ 0: keine Kugel). */
export const FORMS: readonly { m: readonly [number, number, number]; r2: number }[] = [
  { m: [1, 2, 3], r2: 9 },
  { m: [-2, 1, 0], r2: 4 },
  { m: [3, -1, 2], r2: 16 },
  { m: [0, 2, -1], r2: 5 },
  { m: [1, -2, 2], r2: 0 },
  { m: [2, 1, -1], r2: -3 },
];
export const FORM_STEPS = 4;

const SUB = ['₁', '₂', '₃'] as const;
const fmt = (x: number, l: Lang) => num(x, l);
/** „(x₁ − 1)²“, „(x₂ + 2)²“, „x₃²“. */
export const square = (m: number, k: number, l: Lang): string => (m === 0 ? `x${SUB[k]}²` : `(x${SUB[k]} ${m < 0 ? '+' : '−'} ${fmt(Math.abs(m), l)})²`);
/** „x₁² − 2x₁“. */
const open = (m: number, k: number, l: Lang): string => sumText([[1, `x${SUB[k]}²`], [-2 * m, `x${SUB[k]}`]], l);
/** Konstante c der allgemeinen Form x₁² + x₂² + x₃² + … + c = 0. */
export const constant = (f: { m: readonly number[]; r2: number }): number => f.m.reduce((s, v) => s + v * v, 0) - f.r2;

export function generalText(f: { m: readonly number[]; r2: number }, l: Lang): string {
  return `${sumText([[1, 'x₁²'], [1, 'x₂²'], [1, 'x₃²'], ...f.m.map((v, k) => [-2 * v, `x${SUB[k]}`] as const), [constant(f), '']], l)} = 0`;
}
export const centreText = (f: { m: readonly number[]; r2: number }, l: Lang): string => `${f.m.map((v, k) => square(v, k, l)).join(' + ')} = ${fmt(f.r2, l)}`;

/** Zeilen der vier Schritte. */
export function formSteps(f: { m: readonly number[]; r2: number }, l: Lang): { title: readonly [string, string]; lines: string[] }[] {
  const c = constant(f);
  const adds = f.m.filter((v) => v !== 0).map((v) => v * v);
  const right = [[-c, ''], ...adds.map((v) => [v, ''] as const)] as [number, string][];
  const r = Math.sqrt(Math.max(0, f.r2));
  return [
    { title: ['Gegebene Gleichung', 'Given equation'], lines: [generalText(f, l)] },
    { title: ['Nach Koordinaten sortieren', 'Sort by coordinates'], lines: [`${f.m.map((v, k) => (v === 0 ? `x${SUB[k]}²` : `(${open(v, k, l)})`)).join(' + ')} = ${fmt(-c, l)}`] },
    {
      title: ['Quadratisch ergänzen', 'Complete the squares'],
      lines: [
        ...f.m.flatMap((v, k) => (v === 0 ? [] : [`${open(v, k, l)} + ${fmt(v * v, l)} = ${square(v, k, l)}`])),
        `${l === 'de' ? 'rechts' : 'right-hand side'}: ${sumText(right, l)} = ${fmt(f.r2, l)}`,
      ],
    },
    {
      title: ['Ablesen', 'Read off'],
      lines: [centreText(f, l), f.r2 < 0 ? (l === 'de' ? 'r² ist negativ: keine Kugel' : 'r² is negative: not a sphere') : f.r2 === 0 ? (l === 'de' ? 'r = 0: nur ein Punkt' : 'r = 0: just one point') : `r ${Number.isInteger(r) ? '=' : `= √${fmt(f.r2, l)} ≈`} ${num(r, l, 2)}`],
    },
  ];
}

/** Mittlerer Erdradius in km. */
export const EARTH = 6371;
/** Breitenkreis: Abstand der Ebene vom Mittelpunkt, Radius und Umfang in km; φ in Grad. */
export function latitude(phi: number): { d: number; rho: number; len: number } {
  const a = (phi * Math.PI) / 180;
  const rho = phi === 90 ? 0 : EARTH * Math.cos(a);
  return { d: EARTH * Math.sin(a), rho, len: 2 * Math.PI * rho };
}

/** Flughöhen in km. */
export const ORBITS = { iss: 400, weather: 800, gps: 20200, geo: 35800 } as const;
export type Orbit = keyof typeof ORBITS;

/** Berührkreis der Tangenten aus dem Punkt S in der Höhe h: d = R²/(R + h). */
export function horizon(h: number, R = EARTH): { d: number; rho: number; t: number; share: number } {
  const s = R + h;
  const d = (R * R) / s;
  return { d, rho: Math.sqrt(R * R - d * d), t: Math.sqrt(s * s - R * R), share: h / (2 * s) };
}

export type Pair = 'apart' | 'outer' | 'circle' | 'inner' | 'inside' | 'same';
/** Lage zweier Kugeln mit Mittelpunkten (0|0|0) und (a|0|0); x: Ebene des Schnittkreises. */
export function pair(a: number, r1: number, r2: number): { kind: Pair; x: number; rho: number } {
  const eps = 1e-9;
  if (a < eps) return { kind: Math.abs(r1 - r2) < eps ? 'same' : 'inside', x: NaN, rho: NaN };
  const x = (a * a + r1 * r1 - r2 * r2) / (2 * a);
  const rho = Math.sqrt(Math.max(0, r1 * r1 - x * x));
  const sum = r1 + r2;
  const diff = Math.abs(r1 - r2);
  const kind: Pair = Math.abs(a - sum) < eps ? 'outer' : a > sum ? 'apart' : Math.abs(a - diff) < eps ? 'inner' : a < diff ? 'inside' : 'circle';
  return { kind, x, rho: kind === 'circle' ? rho : kind === 'outer' || kind === 'inner' ? 0 : NaN };
}
