/** Rechenlogik „Monte-Carlo-Methode für π“. */

/** Liegt (x, y) im Viertelkreis mit Radius 1 um den Ursprung? */
export function insideQuarterCircle(x: number, y: number): boolean {
  return x * x + y * y <= 1;
}

/** Schätzwert für π aus k Treffern bei n Punkten (Flächenverhältnis π/4). */
export function estimatePi(hits: number, total: number): number {
  return total > 0 ? (4 * hits) / total : NaN;
}

/** Ungefähr 95 %-Bereich für den Schätzwert nach n Punkten. */
export function piFunnel(total: number): number {
  const p = Math.PI / 4;
  return total > 0 ? 4 * 1.96 * Math.sqrt((p * (1 - p)) / total) : 4;
}

/**
 * Ist der Schätzwert 4·k/n mit `decimals` Nachkommastellen exakt darstellbar?
 * Dann steht in der Anzeige „=“, sonst „≈“. Ganzzahlige Rechnung, keine Rundungsfehler.
 */
export function estimateIsExact(hits: number, total: number, decimals: number): boolean {
  if (total <= 0) return false;
  return (4 * hits * 10 ** decimals) % total === 0;
}

// ───────────────────────── Buffonsches Nadelproblem ─────────────────────────

/**
 * Kreuzt eine Nadel der Länge `len` (in Linienabständen, len ≤ 1) mit
 * Mittelpunkthöhe `yc` (in Linienabständen) und Winkel `theta` ∈ [0; π) eine
 * der waagrechten Linien y = 0, 1, 2, …?
 */
export function needleCrosses(yc: number, theta: number, len: number): boolean {
  const h = (len / 2) * Math.sin(theta);
  return Math.floor(yc - h) !== Math.floor(yc + h);
}

/** Wahrscheinlichkeit, dass eine Nadel kreuzt: 2l / (π · d) mit d = 1. */
export function needleProbability(len: number): number {
  return (2 * len) / Math.PI;
}

/** Schätzwert π ≈ 2 · l · n / k (für k = 0 nicht definiert). */
export function buffonEstimate(hits: number, total: number, len: number): number {
  return hits > 0 ? (2 * len * total) / hits : NaN;
}

/** Ungefähr 95 %-Bereich des Schätzwerts 2l·n/k (Näherung über die Standardabweichung von k/n). */
export function buffonFunnel(total: number, len: number): number {
  const p = needleProbability(len);
  return total > 0 ? 1.96 * Math.PI * Math.sqrt((1 - p) / (p * total)) : 4;
}

// ───────────────────────── Fläche unter einer Parabel ─────────────────────────

/** Liegt (x, y) im Einheitsquadrat unter der Normalparabel y = x²? */
export function underParabola(x: number, y: number): boolean {
  return y <= x * x;
}

/** Exakte Fläche unter y = x² auf [0; 1]. */
export const PARABOLA_AREA = 1 / 3;

/** Ungefähr 95 %-Bereich des Anteils k/n bei Trefferwahrscheinlichkeit p. */
export function shareFunnel(total: number, p: number): number {
  return total > 0 ? 1.96 * Math.sqrt((p * (1 - p)) / total) : 1;
}

// ───────────────────────── Teich ausmessen ─────────────────────────

/** Maße der Wiese in Metern. */
export const MEADOW_W = 100;
export const MEADOW_H = 80;
export const MEADOW_AREA = MEADOW_W * MEADOW_H;

export type Point = readonly [number, number];

/** Teichformen: Mitte, Halbachsen (m) und Wellen [Ordnung, Stärke, Phase] des Randes. */
const PONDS: readonly { cx: number; cy: number; rx: number; ry: number; waves: readonly Point[]; orders: readonly number[] }[] = [
  { cx: 48, cy: 41, rx: 31, ry: 23, orders: [1, 2, 5], waves: [[0.08, 2.6], [0.2, 0.3], [0.04, 1.1]] },
  { cx: 51, cy: 39, rx: 39, ry: 14, orders: [2, 3, 4], waves: [[0.1, 1.2], [0.16, 2.2], [0.06, 0.4]] },
  { cx: 49, cy: 40, rx: 27, ry: 26, orders: [3, 4, 7], waves: [[0.24, 0.9], [0.09, 2.9], [0.05, 0.2]] },
];
export const POND_COUNT = PONDS.length;

/** Rand des Teichs `shape` (1 … 3) als Vieleck in Metern. */
export function pondOutline(shape: number): Point[] {
  const pond = PONDS[Math.min(PONDS.length, Math.max(1, Math.round(shape) || 1)) - 1]!;
  return Array.from({ length: 240 }, (_, i): Point => {
    const t = (i / 240) * Math.PI * 2;
    const r = 1 + pond.waves.reduce((sum, [a, phase], k) => sum + a * Math.cos(pond.orders[k]! * t + phase), 0);
    return [pond.cx + pond.rx * r * Math.cos(t), pond.cy + pond.ry * r * Math.sin(t)];
  });
}

/** Fläche eines einfachen Vielecks (Gaußsche Trapezformel). */
export function polygonArea(pts: readonly Point[]): number {
  let sum = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) sum += pts[j]![0] * pts[i]![1] - pts[i]![0] * pts[j]![1];
  return Math.abs(sum) / 2;
}

/** Zufallspunkte auf der Wiese (Meter); gleicher Startwert, gleiche Punkte. */
export function meadowPoints(count: number, rnd: () => number): Point[] {
  return Array.from({ length: count }, (): Point => [rnd() * MEADOW_W, rnd() * MEADOW_H]);
}

/** Geschätzte Teichfläche k/n · Fläche der Wiese. */
export function pondEstimate(hits: number, total: number): number {
  return total > 0 ? (hits / total) * MEADOW_AREA : NaN;
}

// ───────────────────────── Wie genau? ─────────────────────────

/**
 * Zieht Trefferzahlen k ~ B(n; p) über die Verteilungsfunktion (Umkehrmethode).
 * Außerhalb von Mittelwert ± 12 σ liegt praktisch keine Wahrscheinlichkeit.
 */
export function binomialSampler(n: number, p: number): (u: number) => number {
  const mode = Math.min(n, Math.floor((n + 1) * p));
  const sd = Math.sqrt(n * p * (1 - p));
  const lo = Math.max(0, Math.floor(mode - 12 * sd - 2));
  const hi = Math.min(n, Math.ceil(mode + 12 * sd + 2));
  const weights = new Float64Array(hi - lo + 1);
  weights[mode - lo] = 1;
  for (let k = mode + 1; k <= hi; k++) weights[k - lo] = (weights[k - 1 - lo]! * (n - k + 1) * p) / (k * (1 - p));
  for (let k = mode - 1; k >= lo; k--) weights[k - lo] = (weights[k + 1 - lo]! * (k + 1) * (1 - p)) / ((n - k) * p);
  for (let i = 1; i < weights.length; i++) weights[i]! += weights[i - 1]!;
  const total = weights[weights.length - 1]!;
  return (u) => {
    const x = u * total;
    let a = 0;
    let b = weights.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (weights[m]! > x) b = m;
      else a = m + 1;
    }
    return lo + a;
  };
}

/** `count` Schätzwerte für π aus je n Punkten. */
export function piEstimates(n: number, count: number, rnd: () => number): number[] {
  const draw = binomialSampler(n, Math.PI / 4);
  return Array.from({ length: count }, () => estimatePi(draw(rnd()), n));
}

/** Bereich der mittleren 95 % (nach Größe sortiert, je 2,5 % abgeschnitten). */
export function middle95(values: readonly number[]): [number, number] {
  const sorted = [...values].sort((a, b) => a - b);
  const cut = Math.floor(sorted.length * 0.025);
  return [sorted[cut]!, sorted[sorted.length - 1 - cut]!];
}

// ───────────────────────── Raster oder Zufall? ─────────────────────────

/** Gitter aus m × m Punkten in den Kästchenmitten des Einheitsquadrats. */
export function gridPoints(m: number): Point[] {
  return Array.from({ length: m * m }, (_, i): Point => [((i % m) + 0.5) / m, (Math.floor(i / m) + 0.5) / m]);
}

/** Schiefer Zufall: u^BIAS drängt die Punkte in die Ecke (0, 0), also in den Kreis. */
export const BIAS = 1.6;

export function randomPoints(count: number, rnd: () => number, bias = 1): Point[] {
  return Array.from({ length: count }, (): Point => [rnd() ** bias, rnd() ** bias]);
}

export function quarterHits(pts: readonly Point[]): number {
  return pts.reduce((sum, [x, y]) => sum + (insideQuarterCircle(x, y) ? 1 : 0), 0);
}

// ───────────────────────── Kugel im Würfel ─────────────────────────

/** Liegt (x, y, z) aus [−1; 1]³ in der Einheitskugel? */
export function insideBall(x: number, y: number, z: number): boolean {
  return x * x + y * y + z * z <= 1;
}

/** Kugel : Würfel = π : 6, also π ≈ 6 · k/n. */
export function ballEstimate(hits: number, total: number): number {
  return total > 0 ? (6 * hits) / total : NaN;
}
