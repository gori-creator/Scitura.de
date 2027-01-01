/** Rechenlogik der neuen Ansichten: Differenzstapel, Grenzwert, Weg aus dem Tacho, See. */
import { num, type Lang } from '../../../sim-core/math';

/* ───── Differenzstapel ───── */

export type GapId = 'x2' | 'sqrt' | 'fall';
/** Monotone Funktionen auf [0; b]. */
export const GAPS: Record<GapId, { f: (x: number) => number; b: number; term: string; top: number }> = {
  x2: { f: (x) => x * x, b: 2, term: 'x²', top: 4 },
  sqrt: { f: (x) => Math.sqrt(Math.max(0, x)), b: 4, term: '√x', top: 2 },
  fall: { f: (x) => 4 - x * x, b: 2, term: '4 − x²', top: 4 },
};
/** Obersumme minus Untersumme = Δx · |f(b) − f(0)|. */
export const gapOf = (id: GapId, n: number): number => (GAPS[id].b / n) * Math.abs(GAPS[id].f(GAPS[id].b) - GAPS[id].f(0));
/** Kleinstes n mit O − U < eps. */
export function neededN(id: GapId, eps: number): number {
  const k = gapOf(id, 1) / eps;
  return Math.floor(k + 1e-9) + 1;
}

/* ───── Grenzwert für x² auf [0; b] ───── */

export const PROOF_STEPS = 5;
export const squares = (n: number): number => (n * (n + 1) * (2 * n + 1)) / 6;
export const upperX2 = (b: number, n: number): number => (b ** 3 * squares(n)) / n ** 3;

/** Zeilen der Herleitung für O_n. */
export function proofSteps(b: number, n: number, l: Lang): { title: readonly [string, string]; lines: string[]; spoil?: boolean }[] {
  const x = (v: number, d = 3) => num(v, l, d);
  const B = b === 1 ? '1' : x(b);
  const m = '·';
  const rel = (v: number, d: number) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-9 ? '=' : '≈');
  const cube = b === 1 ? '1' : `${B}³`;
  return [
    { title: ['Streifenbreite', 'Width of a strip'], lines: [`Δx = ${B}/n`, l === 'de' ? `hier: ${B}/${n} ${rel(b / n, 3)} ${x(b / n)}` : `here: ${B}/${n} ${rel(b / n, 3)} ${x(b / n)}`] },
    { title: ['Höhen am rechten Rand', 'Heights at the right edge'], lines: [`f(k ${m} ${B}/n) = k² ${m} (${B}/n)²`, l === 'de' ? 'für k = 1, 2, …, n' : 'for k = 1, 2, …, n'] },
    { title: ['Alle Rechtecke addieren', 'Add all rectangles'], lines: [`Oₙ = (${B}/n)³ ${m} (1² + 2² + … + n²)`] },
    { title: ['Summenformel einsetzen', 'Use the formula for the sum'], lines: ['1² + … + n² = n(n + 1)(2n + 1)/6', `Oₙ = ${cube}/6 ${m} (1 + 1/n)(2 + 1/n)`, `O${[...String(n)].map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('')} ${rel(upperX2(b, n), 3)} ${x(upperX2(b, n))}`] },
    { title: ['n wird beliebig groß', 'n grows without limit'], lines: [l === 'de' ? '1/n geht gegen 0' : '1/n tends to 0', `${cube}/6 ${m} 1 ${m} 2 = ${cube}/3 ${rel(b ** 3 / 3, 3)} ${x(b ** 3 / 3)}`], spoil: true },
  ];
}

/* ───── Weg aus dem Tacho ───── */

export type DriveId = 'city' | 'road' | 'brake';
/** Tempo in m/s alle 10 s, dazwischen glatt und ohne Umkehr; eine Minute Fahrt. */
const NODES: Record<DriveId, readonly number[]> = {
  city: [0, 10, 14, 14, 4, 0, 8],
  road: [14, 18, 22, 26, 28, 28, 28],
  brake: [30, 30, 26, 20, 12, 6, 0],
};
export const DRIVE_TIME = 60;
export function speed(id: DriveId, t: number): number {
  const list = NODES[id];
  const k = Math.min(list.length - 2, Math.max(0, Math.floor(t / 10)));
  const u = Math.min(1, Math.max(0, t / 10 - k));
  return list[k]! + (list[k + 1]! - list[k]!) * u * u * (6 - 8 * u + 3 * u * u);
}
/** Gefahrener Weg bis zur Zeit t; exakt aus der Stammfunktion der Übergänge. */
export function way(id: DriveId, t: number): number {
  const list = NODES[id];
  let s = 0;
  for (let k = 0; k < list.length - 1; k++) {
    const u = Math.min(1, Math.max(0, t / 10 - k));
    if (u <= 0) break;
    const d = list[k + 1]! - list[k]!;
    s += 10 * (list[k]! * u + d * u ** 3 * (2 - 2 * u + 0.6 * u * u));
  }
  return s;
}
export type DriveKind = 'lower' | 'upper' | 'trapez';
/** Ablesungen alle dt Sekunden (auf ganze m/s gerundet) und die Summe daraus. */
export function readings(id: DriveId, dt: number): number[] {
  return Array.from({ length: Math.round(DRIVE_TIME / dt) + 1 }, (_, i) => Math.round(speed(id, i * dt)));
}
export function estimate(id: DriveId, dt: number, kind: DriveKind): number {
  const v = readings(id, dt);
  let s = 0;
  for (let i = 0; i + 1 < v.length; i++) s += dt * (kind === 'lower' ? Math.min(v[i]!, v[i + 1]!) : kind === 'upper' ? Math.max(v[i]!, v[i + 1]!) : (v[i]! + v[i + 1]!) / 2);
  return s;
}

/* ───── See ───── */

/** Länge des Sees in m. */
export const LAKE = 80;
const dome = (x: number) => Math.sqrt(Math.max(0, 1 - ((x - LAKE / 2) / (LAKE / 2)) ** 2));
export const north = (x: number): number => dome(x) * (21 + 5 * Math.sin(x / 9));
export const south = (x: number): number => -dome(x) * (17 + 5 * Math.sin(x / 13 + 2));
export const breadth = (x: number): number => north(x) - south(x);
/** Fläche des Sees in m², fein genug für die Anzeige auf ganze m². */
export const LAKE_AREA: number = (() => {
  // x = 40 − 40 cos φ glättet die senkrechten Ränder
  const n = 4000;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const phi = ((i + 0.5) * Math.PI) / n;
    s += breadth((LAKE / 2) * (1 - Math.cos(phi))) * (LAKE / 2) * Math.sin(phi) * (Math.PI / n);
  }
  return s;
})();
export type LakeKind = 'mid' | 'trapez';
/** Gemessene Breiten in ganzen m und die Näherung für die Fläche. */
export function measureLake(n: number, kind: LakeKind): { xs: number[]; ws: number[]; area: number } {
  const dx = LAKE / n;
  const xs = kind === 'mid' ? Array.from({ length: n }, (_, i) => (i + 0.5) * dx) : Array.from({ length: n + 1 }, (_, i) => i * dx);
  const ws = xs.map((x) => Math.round(breadth(x)));
  const area = kind === 'mid' ? dx * ws.reduce((s, w) => s + w, 0) : dx * ws.reduce((s, w, i) => s + (i === 0 || i === n ? w / 2 : w), 0);
  return { xs, ws, area };
}
