/** Rechenlogik „Galtonbrett“: Binomialverteilung B(n; p). */
import { joinThousands } from '../../../sim-core';

export function binomialCoefficient(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let result = 1;
  const kk = Math.min(k, n - k);
  for (let i = 1; i <= kk; i++) result = (result * (n - kk + i)) / i;
  return result;
}

export function binomialPmf(n: number, k: number, p: number): number {
  return binomialCoefficient(n, k) * p ** k * (1 - p) ** (n - k);
}

export function binomialMean(n: number, p: number): number {
  return n * p;
}

export function binomialSd(n: number, p: number): number {
  return Math.sqrt(n * p * (1 - p));
}

/** Weg einer Kugel: pro Reihe 1 = rechts, 0 = links. */
export function randomPath(rows: number, p: number, random: () => number): number[] {
  return Array.from({ length: rows }, () => (random() < p ? 1 : 0));
}

/** Mittelwert und Standardabweichung aus Häufigkeiten je Fach. */
export function statsFromCounts(counts: readonly number[]): { total: number; mean: number; sd: number } {
  const total = counts.reduce((s, c) => s + c, 0);
  if (!total) return { total: 0, mean: NaN, sd: NaN };
  const mean = counts.reduce((s, c, k) => s + c * k, 0) / total;
  const variance = counts.reduce((s, c, k) => s + c * (k - mean) ** 2, 0) / total;
  return { total, mean, sd: Math.sqrt(variance) };
}

/** Lässt `count` Kugeln fallen und zählt sie je Fach (für „1000 sofort“). */
export function dropBalls(
  rows: number,
  p: number,
  count: number,
  random: () => number,
): { counts: number[]; lastPath: number[] | null; lastBin: number } {
  const counts = Array.from({ length: rows + 1 }, () => 0);
  let lastPath: number[] | null = null;
  let lastBin = -1;
  for (let i = 0; i < count; i++) {
    lastPath = randomPath(rows, p, random);
    lastBin = lastPath.reduce((s, v) => s + v, 0);
    counts[lastBin]!++;
  }
  return { counts, lastPath, lastBin };
}

/**
 * Ist `value` bei `decimals` Nachkommastellen exakt darstellbar? Dann steht in
 * der Anzeige „=“, sonst „≈“ (z. B. σ = 2, aber σ ≈ 1,30).
 */
export function roundedRelation(value: number, decimals: number): { exact: boolean } {
  const factor = 10 ** decimals;
  return { exact: Math.abs(value * factor - Math.round(value * factor)) < 1e-9 * Math.max(1, Math.abs(value * factor)) };
}

// ───────────────────────── Üben ─────────────────────────

export interface GaltonTask {
  /** Anzahl der Wege zu Fach k oder Wahrscheinlichkeit für Fach k (in Prozent) */
  kind: 'paths' | 'prob';
  n: number;
  p: number;
  k: number;
  answer: number;
}

const P_VALUES = [0.5, 0.5, 0.3, 0.4, 0.6, 0.7] as const;

/**
 * Reproduzierbare Aufgabe Nr. q: ungerade Nummern fragen die Anzahl der Wege
 * zu einem Fach (Pascal’sches Dreieck), gerade die Wahrscheinlichkeit in
 * Prozent (Bernoulli-Formel). Aufgabe 2 nutzt p = 0,5.
 */
export function galtonTask(q: number, rand: () => number): GaltonTask {
  if (q % 2 === 1) {
    const n = 3 + Math.floor(rand() * 5);
    const k = Math.floor(rand() * (n + 1));
    return { kind: 'paths', n, p: 0.5, k, answer: binomialCoefficient(n, k) };
  }
  const n = 3 + Math.floor(rand() * 6);
  const p = q === 2 ? 0.5 : P_VALUES[Math.floor(rand() * P_VALUES.length)]!;
  const k = Math.floor(rand() * (n + 1));
  return { kind: 'prob', n, p, k, answer: binomialPmf(n, k, p) * 100 };
}

/** Erste Zahl in der Eingabe (Komma oder Punkt), sonst null. */
export function parseNumber(text: string): number | null {
  const m = text.replace(/\s/g, '').match(/\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace(',', '.')) : null;
}

/** Wege: genau; Wahrscheinlichkeit: höchstens 0,06 Prozentpunkte bzw. 1 % daneben (Runden auf eine Stelle). */
export function checkGalton(task: GaltonTask, text: string): { ok: boolean; got: number | null } {
  const got = parseNumber(joinThousands(text, task.answer));
  if (got === null) return { ok: false, got };
  if (task.kind === 'paths') return { ok: got === task.answer, got };
  return { ok: Math.abs(got - task.answer) <= Math.max(0.06, 0.01 * task.answer), got };
}

// ───────────────────────── Ein Weg ─────────────────────────

/** „RLR“ → [1, 0, 1]; andere Zeichen werden übergangen, Fehlendes abwechselnd ergänzt. */
export function parsePath(text: string, n: number): number[] {
  const out = [...String(text).toUpperCase()].filter((c) => c === 'R' || c === 'L').map((c) => (c === 'R' ? 1 : 0));
  while (out.length < n) out.push(out.length % 2 === 0 ? 1 : 0);
  return out.slice(0, n);
}

export const pathText = (path: readonly number[], right = 'R', left = 'L'): string => path.map((v) => (v ? right : left)).join('');

export const rights = (path: readonly number[]): number => path.reduce((s, v) => s + v, 0);

/**
 * Der i-te Weg (ab 0) mit genau k Rechts-Sprüngen bei n Reihen, in der
 * Reihenfolge des Alphabets (L vor R). i läuft modulo C(n, k).
 */
export function nthPath(n: number, k: number, i: number): number[] {
  const total = binomialCoefficient(n, k);
  let index = ((i % total) + total) % total;
  let need = k;
  const out: number[] = [];
  for (let row = 0; row < n; row++) {
    // Wege, die hier mit L weitergehen, kommen zuerst
    const withLeft = binomialCoefficient(n - row - 1, need);
    if (index < withLeft) out.push(0);
    else {
      index -= withLeft;
      out.push(1);
      need--;
    }
  }
  return out;
}

/** Platz eines Weges in dieser Reihenfolge (Umkehrung von `nthPath`). */
export function pathIndex(path: readonly number[]): number {
  let need = rights(path);
  let index = 0;
  for (let row = 0; row < path.length; row++) {
    if (path[row]) {
      index += binomialCoefficient(path.length - row - 1, need);
      need--;
    }
  }
  return index;
}

/** Wahrscheinlichkeit der ersten `steps` Schritte eines Weges. */
export function pathProbability(path: readonly number[], p: number, steps = path.length): number {
  return path.slice(0, steps).reduce((s, v) => s * (v ? p : 1 - p), 1);
}

/**
 * Wie viele Wege zum Fach k gehen über die Kante vom Nagel (Reihe `row`,
 * `j`-mal rechts) in Richtung `dir`?
 */
export function pathsThroughEdge(n: number, k: number, row: number, j: number, dir: 0 | 1): number {
  return binomialCoefficient(row, j) * binomialCoefficient(n - row - 1, k - j - dir);
}

// ───────────────────────── Bereiche ─────────────────────────

export type RangeType = 'le' | 'ge' | 'between' | 's1' | 's2';

/** Fächer mit |k − μ| ≤ m · σ (auf 0 … n beschränkt); leer, wenn lo > hi. */
export function sigmaBins(n: number, p: number, m: number): [number, number] {
  const mu = binomialMean(n, p);
  const s = m * binomialSd(n, p);
  return [Math.max(0, Math.ceil(mu - s - 1e-9)), Math.min(n, Math.floor(mu + s + 1e-9))];
}

export function rangeBins(type: RangeType, n: number, p: number, a: number, b: number): [number, number] {
  const clamp = (x: number) => Math.max(0, Math.min(n, x));
  if (type === 's1') return sigmaBins(n, p, 1);
  if (type === 's2') return sigmaBins(n, p, 2);
  if (type === 'le') return [0, clamp(a)];
  if (type === 'ge') return [clamp(a), n];
  return [clamp(Math.min(a, b)), clamp(Math.max(a, b))];
}

export function rangeProbability(n: number, p: number, lo: number, hi: number): number {
  let sum = 0;
  for (let k = Math.max(0, lo); k <= Math.min(n, hi); k++) sum += binomialPmf(n, k, p);
  return Math.min(1, sum);
}

// ───────────────────────── Versuch gegen Theorie ─────────────────────────

/** Fächer von `total` Kugeln nacheinander (reproduzierbar). */
export function experimentRun(n: number, p: number, total: number, random: () => number): Uint8Array {
  const out = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    let k = 0;
    for (let r = 0; r < n; r++) if (random() < p) k++;
    out[i] = k;
  }
  return out;
}

export function countsOfRun(run: Uint8Array, n: number, upto: number): number[] {
  const counts = Array.from({ length: n + 1 }, () => 0);
  const end = Math.min(run.length, Math.max(0, upto));
  for (let i = 0; i < end; i++) counts[run[i]!]!++;
  return counts;
}

/** Größter Abstand zwischen relativer Häufigkeit und Wahrscheinlichkeit über alle Fächer. */
export function maxDeviation(counts: readonly number[], p: number): number {
  const total = counts.reduce((s, c) => s + c, 0);
  if (!total) return NaN;
  const n = counts.length - 1;
  return Math.max(...counts.map((c, k) => Math.abs(c / total - binomialPmf(n, k, p))));
}

/** Verlauf der größten Abweichung an (ungefähr logarithmisch verteilten) Stellen. */
export function deviationCurve(run: Uint8Array, n: number, p: number, points = 90): [number, number][] {
  const counts = Array.from({ length: n + 1 }, () => 0);
  const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, p));
  const stops = new Set<number>();
  for (let i = 0; i <= points; i++) stops.add(Math.max(1, Math.round(run.length ** (i / points))));
  const out: [number, number][] = [];
  for (let i = 0; i < run.length; i++) {
    counts[run[i]!]!++;
    if (stops.has(i + 1)) out.push([i + 1, Math.max(...counts.map((c, k) => Math.abs(c / (i + 1) - pmf[k]!)))]);
  }
  return out;
}

// ───────────────────────── Im Alltag ─────────────────────────

export type ScenarioId = 'coin' | 'test' | 'throw';

export const SCENARIOS: Record<ScenarioId, { n: number; p: number }> = {
  coin: { n: 10, p: 0.5 },
  test: { n: 8, p: 0.25 },
  throw: { n: 6, p: 0.7 },
};
