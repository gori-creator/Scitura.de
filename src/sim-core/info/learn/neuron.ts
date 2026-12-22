/**
 * Künstliches Neuron: gewichtete Summe, Schwellenwert, Aktivierung, Lernregel
 * (Perceptron Learning Rule) mit allen Zwischenschritten und Trenngerade.
 * Ausgabe 1, wenn Summe ≥ Schwellenwert, sonst 0.
 */
export interface Neuron {
  /** Ein Gewicht je Eingabe. */
  readonly w: readonly number[];
  /** Schwellenwert. */
  readonly s: number;
}
export interface NeuronExample {
  id: string;
  x: readonly number[];
  /** Gewünschte Ausgabe. */
  t: 0 | 1;
}
export type Activation = 'step' | 'sigmoid' | 'relu';

/** Rundungsreste entfernen: 0,1 + 0,2 soll 0,3 sein. */
export const tidy = (x: number): number => {
  const r = Math.round(x * 1e8) / 1e8;
  return r === 0 ? 0 : r;
};

export const weightedSum = (n: Pick<Neuron, 'w'>, x: readonly number[]): number => tidy(n.w.reduce((sum, w, i) => sum + w * (x[i] ?? 0), 0));
export const output = (n: Neuron, x: readonly number[]): 0 | 1 => (weightedSum(n, x) >= tidy(n.s) ? 1 : 0);

/** Aktivierung zu z = Summe − Schwellenwert. */
export function activate(kind: Activation, z: number): number {
  if (kind === 'step') return z >= 0 ? 1 : 0;
  if (kind === 'relu') return Math.max(0, z);
  return 1 / (1 + Math.exp(-z));
}

export const neuronMistakes = (n: Neuron, rows: readonly NeuronExample[]): number => rows.filter((r) => output(n, r.x) !== r.t).length;

/** Eine Anwendung der Lernregel; `error` = Soll − Ausgabe. */
export function learnFrom(n: Neuron, row: NeuronExample, rate: number): { error: number; after: Neuron } {
  const error = row.t - output(n, row.x);
  if (error === 0) return { error, after: n };
  return { error, after: { w: n.w.map((w, i) => tidy(w + rate * error * row.x[i]!)), s: tidy(n.s - rate * error) } };
}

/** Ein Beispiel ansehen (und bei einem Fehler lernen). */
export interface NeuronStep {
  /** Runde (Epoche), ab 1. */
  epoch: number;
  /** Nummer des Beispiels. */
  index: number;
  sum: number;
  out: 0 | 1;
  error: number;
  before: Neuron;
  after: Neuron;
}
export interface NeuronRun {
  steps: NeuronStep[];
  end: Neuron;
  /** Fehler je Runde. */
  mistakes: number[];
  /** Fertig nach einer Runde ohne Fehler, sonst nach `maxEpochs` Runden abgebrochen. */
  done: boolean;
}

/** Runde für Runde lernen, bis eine Runde ohne Fehler bleibt. */
export function trainNeuron(start: Neuron, rows: readonly NeuronExample[], rate: number, maxEpochs: number): NeuronRun {
  const steps: NeuronStep[] = [];
  const counts: number[] = [];
  let n = start;
  for (let epoch = 1; epoch <= maxEpochs; epoch++) {
    let wrong = 0;
    rows.forEach((row, index) => {
      const { error, after } = learnFrom(n, row, rate);
      steps.push({ epoch, index, sum: weightedSum(n, row.x), out: output(n, row.x), error, before: n, after });
      if (error) wrong++;
      n = after;
    });
    counts.push(wrong);
    if (!wrong) return { steps, end: n, mistakes: counts, done: true };
  }
  return { steps, end: n, mistakes: counts, done: false };
}

export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
type Point = readonly [number, number];

/** Trenngerade w₁·x₁ + w₂·x₂ = S, auf das Rechteck zugeschnitten; `null`, wenn sie es nicht trifft. */
export function boundary(n: Neuron, box: Box): [Point, Point] | null {
  const [a = 0, b = 0] = n.w;
  const pts: Point[] = [];
  const add = (x: number, y: number) => {
    const eps = 1e-9;
    if (x < box.x0 - eps || x > box.x1 + eps || y < box.y0 - eps || y > box.y1 + eps) return;
    if (!pts.some(([p, q]) => Math.abs(p - x) < 1e-7 && Math.abs(q - y) < 1e-7)) pts.push([x, y]);
  };
  if (b !== 0) for (const x of [box.x0, box.x1]) add(x, (n.s - a * x) / b);
  if (a !== 0) for (const y of [box.y0, box.y1]) add((n.s - b * y) / a, y);
  return pts.length >= 2 ? [pts[0]!, pts[1]!] : null;
}

/** Teil des Rechtecks, in dem das Neuron 1 ausgibt (Vieleck, eventuell leer). */
export function firingArea(n: Neuron, box: Box): Point[] {
  const f = (p: Point) => n.w[0]! * p[0] + n.w[1]! * p[1] - n.s;
  const corners: Point[] = [
    [box.x0, box.y0],
    [box.x1, box.y0],
    [box.x1, box.y1],
    [box.x0, box.y1],
  ];
  const out: Point[] = [];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4]!;
    const a = f(p);
    const b = f(q);
    if (a >= 0) out.push(p);
    if (a >= 0 !== b >= 0) {
      const t = a / (a - b);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  });
  return out;
}

/** Trennt irgendeine Gerade die beiden Gruppen (zwei Eingaben)? */
export function separable(rows: readonly NeuronExample[]): boolean {
  const yes = rows.filter((r) => r.t === 1).map((r) => r.x);
  const no = rows.filter((r) => r.t === 0).map((r) => r.x);
  if (!yes.length || !no.length) return true;
  // Trennende Richtungen stehen senkrecht auf einer Verbindung zweier Punkte oder zeigen in ihre Richtung
  for (const a of rows)
    for (const b of rows) {
      const dx = b.x[0]! - a.x[0]!;
      const dy = b.x[1]! - a.x[1]!;
      if (dx === 0 && dy === 0) continue;
      for (const [u, v] of [
        [dx, dy],
        [-dy, dx],
      ] as const) {
        const at = (p: readonly number[]) => u * p[0]! + v * p[1]!;
        if (Math.max(...no.map(at)) < Math.min(...yes.map(at)) - 1e-9) return true;
      }
    }
  return false;
}
