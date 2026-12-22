/**
 * Kleines vorwärtsgerichtetes neuronales Netz: Vorwärtsrechnen mit allen
 * Zwischenwerten, mittlerer quadratischer Fehler, Backpropagation und
 * Gradient Descent. Startgewichte sind durch eine Startnummer festgelegt.
 */
import type { NeuronExample } from './neuron';

/** Aktivierung der versteckten Schichten; die Ausgabe ist immer ein Sigmoid. */
export type HiddenKind = 'tanh' | 'relu' | 'sigmoid';

export interface Network {
  /** Neuronen je Schicht, mit Eingabe und Ausgabe, z. B. `[2, 3, 1]`. */
  sizes: readonly number[];
  hidden: HiddenKind;
  /** Gewichte `w[Schicht][Neuron][Eingang]`. */
  w: number[][][];
  /** Bias `b[Schicht][Neuron]`. */
  b: number[][];
}
/** Zwischenwerte einer Rechnung; `sums[k]` und `outs[k]` gehören zur Schicht `k` nach der Eingabe. */
export interface Forward {
  sums: number[][];
  outs: number[][];
  y: number;
}

const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));
export function hiddenValue(kind: HiddenKind, z: number): number {
  return kind === 'tanh' ? Math.tanh(z) : kind === 'relu' ? Math.max(0, z) : sigmoid(z);
}
/** Steigung der Aktivierung, aus dem Funktionswert `a` (bei ReLU aus der Summe `z`). */
function hiddenSlope(kind: HiddenKind, z: number, a: number): number {
  return kind === 'tanh' ? 1 - a * a : kind === 'relu' ? (z > 0 ? 1 : 0) : a * (1 - a);
}

/** Netz mit Startgewichten aus der Zufallsfolge `rand`. */
export function createNetwork(sizes: readonly number[], hidden: HiddenKind, rand: () => number): Network {
  const w: number[][][] = [];
  const b: number[][] = [];
  for (let k = 1; k < sizes.length; k++) {
    const from = sizes[k - 1]!;
    const range = Math.sqrt(6 / (from + sizes[k]!));
    w.push(Array.from({ length: sizes[k]! }, () => Array.from({ length: from }, () => (rand() * 2 - 1) * range)));
    b.push(Array.from({ length: sizes[k]! }, () => (rand() * 2 - 1) * 0.5));
  }
  return { sizes, hidden, w, b };
}
export const cloneNetwork = (n: Network): Network => ({ ...n, w: n.w.map((l) => l.map((r) => [...r])), b: n.b.map((l) => [...l]) });
/** Zahl der Gewichte und Bias-Werte. */
export const networkSize = (sizes: readonly number[]): number => sizes.slice(1).reduce((sum, n, k) => sum + n * (sizes[k]! + 1), 0);

export function forward(n: Network, x: readonly number[]): Forward {
  const sums: number[][] = [];
  const outs: number[][] = [];
  let a = x;
  n.w.forEach((layer, k) => {
    const last = k === n.w.length - 1;
    const z = layer.map((row, j) => row.reduce((s, w, i) => s + w * a[i]!, n.b[k]![j]!));
    a = z.map((q) => (last ? sigmoid(q) : hiddenValue(n.hidden, q)));
    sums.push(z);
    outs.push(a as number[]);
  });
  return { sums, outs, y: a[0]! };
}
export const predict = (n: Network, x: readonly number[]): number => forward(n, x).y;

/** Mittlerer quadratischer Fehler. */
export const meanError = (n: Network, rows: readonly NeuronExample[]): number => (rows.length ? rows.reduce((s, r) => s + (predict(n, r.x) - r.t) ** 2, 0) / rows.length : 0);
/** Anteil richtiger Vorhersagen (ab 0,5 zählt die Ausgabe als 1). */
export const hitRate = (n: Network, rows: readonly NeuronExample[]): number => (rows.length ? rows.filter((r) => (predict(n, r.x) >= 0.5 ? 1 : 0) === r.t).length / rows.length : 0);

export interface Gradient {
  w: number[][][];
  b: number[][];
}
/** Ableitung des mittleren quadratischen Fehlers nach allen Gewichten (Backpropagation). */
export function gradient(n: Network, rows: readonly NeuronExample[]): Gradient {
  const w = n.w.map((l) => l.map((r) => r.map(() => 0)));
  const b = n.b.map((l) => l.map(() => 0));
  for (const row of rows) {
    const { sums, outs, y } = forward(n, row.x);
    let delta = [(2 * (y - row.t) * y * (1 - y)) / rows.length];
    for (let k = n.w.length - 1; k >= 0; k--) {
      const input = k ? outs[k - 1]! : row.x;
      delta.forEach((d, j) => {
        b[k]![j]! += d;
        input.forEach((a, i) => (w[k]![j]![i]! += d * a));
      });
      if (k) delta = input.map((a, i) => delta.reduce((s, d, j) => s + d * n.w[k]![j]![i]!, 0) * hiddenSlope(n.hidden, sums[k - 1]![i]!, a));
    }
  }
  return { w, b };
}
/** Ein Schritt gegen die Steigung; ändert das Netz selbst. */
export function stepNetwork(n: Network, rows: readonly NeuronExample[], rate: number): void {
  const g = gradient(n, rows);
  n.w.forEach((l, k) => l.forEach((r, j) => r.forEach((_, i) => (r[i]! -= rate * g.w[k]![j]![i]!))));
  n.b.forEach((l, k) => l.forEach((_, j) => (l[j]! -= rate * g.b[k]![j]!)));
}
