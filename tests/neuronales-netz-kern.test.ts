/** Kern „neuronales Netz“: Vorwärtsrechnen, Fehler, Backpropagation, Schritte. */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { cloneNetwork, createNetwork, forwardNetwork, hiddenValue, hitRate, meanError, networkGradient, networkPredict, networkSize, stepNetwork, type HiddenKind, type Network, type NeuronExample } from '../src/sim-core/info';

const KINDS: readonly HiddenKind[] = ['tanh', 'relu', 'sigmoid'];
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
/** Netz 2-2-1 mit festen Zahlen zum Nachrechnen. */
const FIXED: Network = {
  sizes: [2, 2, 1],
  hidden: 'relu',
  w: [
    [
      [1, 2],
      [-1, 1],
    ],
    [[2, -3]],
  ],
  b: [[0.5, 0], [1]],
};
const points = (seed: number, n: number): NeuronExample[] => {
  const rand = seededRandom(seed);
  return Array.from({ length: n }, (_, i) => ({ id: String(i), x: [rand() * 4 - 2, rand() * 4 - 2], t: rand() < 0.5 ? 0 : 1 }));
};

describe('Aufbau', () => {
  it('zählt Gewichte und Bias-Werte wie von Hand', () => {
    expect(networkSize([2, 1])).toBe(3);
    expect(networkSize([2, 3, 1])).toBe(13);
    expect(networkSize([2, 4, 4, 1])).toBe(37);
    for (const sizes of [
      [2, 1],
      [2, 5, 1],
      [2, 8, 8, 1],
    ]) {
      const n = createNetwork(sizes, 'tanh', seededRandom(1));
      expect(n.w.flat(2).length + n.b.flat().length).toBe(networkSize(sizes));
    }
  });
  it('gleiche Startnummer, gleiches Netz; andere Startnummer, anderes Netz', () => {
    const make = (seed: number) => createNetwork([2, 3, 1], 'tanh', seededRandom(seed));
    expect(make(4)).toEqual(make(4));
    expect(make(4)).not.toEqual(make(5));
  });
  it('eine Kopie teilt keine Zahlen mit dem Original', () => {
    const copy = cloneNetwork(FIXED);
    copy.w[0]![0]![0] = 99;
    copy.b[1]![0] = 99;
    expect(FIXED.w[0]![0]![0]).toBe(1);
    expect(FIXED.b[1]![0]).toBe(1);
  });
});

describe('Vorwärtsrechnen', () => {
  it('stimmt mit der Rechnung von Hand überein', () => {
    // Neuron 1: 1·1 + 2·(−1) + 0,5 = −0,5 → 0; Neuron 2: −1 − 1 = −2 → 0; Ausgabe: 1
    const a = forwardNetwork(FIXED, [1, -1]);
    expect(a.sums).toEqual([[-0.5, -2], [1]]);
    expect(a.outs[0]).toEqual([0, 0]);
    expect(a.y).toBeCloseTo(sigmoid(1), 12);
    // Neuron 1: 1 + 2 + 0,5 = 3,5; Neuron 2: 0; Ausgabe: 2·3,5 + 1 = 8
    const b = forwardNetwork(FIXED, [1, 1]);
    expect(b.sums).toEqual([[3.5, 0], [8]]);
    expect(b.y).toBeCloseTo(sigmoid(8), 12);
    expect(networkPredict(FIXED, [1, 1])).toBe(b.y);
  });
  it('kennt die drei Aktivierungen', () => {
    expect(hiddenValue('tanh', 0)).toBe(0);
    expect(hiddenValue('tanh', 1)).toBeCloseTo(0.76159, 5);
    expect(hiddenValue('relu', -2)).toBe(0);
    expect(hiddenValue('relu', 2)).toBe(2);
    expect(hiddenValue('sigmoid', 0)).toBe(0.5);
  });
  it('die Ausgabe liegt immer zwischen 0 und 1', () => {
    for (const kind of KINDS) {
      const n = createNetwork([2, 6, 4, 1], kind, seededRandom(3));
      for (const p of points(8, 60)) {
        const y = networkPredict(n, p.x);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(1);
      }
    }
  });
});

describe('Fehler und Steigung', () => {
  it('mittlerer quadratischer Fehler und Trefferquote', () => {
    const rows: NeuronExample[] = [
      { id: 'a', x: [1, 1], t: 1 },
      { id: 'b', x: [1, -1], t: 0 },
    ];
    expect(meanError(FIXED, rows)).toBeCloseTo(((sigmoid(8) - 1) ** 2 + sigmoid(1) ** 2) / 2, 12);
    expect(hitRate(FIXED, rows)).toBe(0.5);
    expect(meanError(FIXED, [])).toBe(0);
    expect(hitRate(FIXED, [])).toBe(0);
  });
  it('Backpropagation stimmt mit dem Differenzenquotienten überein', () => {
    const h = 1e-5;
    for (const kind of KINDS)
      for (const sizes of [
        [2, 1],
        [2, 3, 1],
        [2, 4, 3, 1],
      ]) {
        const n = createNetwork(sizes, kind, seededRandom(21));
        const rows = points(5, 12);
        const g = networkGradient(n, rows);
        const slope = (list: number[], i: number) => {
          const old = list[i]!;
          list[i] = old + h;
          const up = meanError(n, rows);
          list[i] = old - h;
          const down = meanError(n, rows);
          list[i] = old;
          return (up - down) / (2 * h);
        };
        n.w.forEach((l, k) => l.forEach((r, j) => r.forEach((_, i) => expect(g.w[k]![j]![i]!).toBeCloseTo(slope(r, i), 6))));
        n.b.forEach((l, k) => l.forEach((_, j) => expect(g.b[k]![j]!).toBeCloseTo(slope(l, j), 6)));
      }
  });
  it('ein Schritt ist altes Gewicht minus Lernrate mal Steigung', () => {
    const n = createNetwork([2, 3, 1], 'tanh', seededRandom(2));
    const rows = points(9, 10);
    const g = networkGradient(n, rows);
    const next = cloneNetwork(n);
    stepNetwork(next, rows, 0.5);
    next.w.forEach((l, k) => l.forEach((r, j) => r.forEach((w, i) => expect(w).toBeCloseTo(n.w[k]![j]![i]! - 0.5 * g.w[k]![j]![i]!, 12))));
    next.b.forEach((l, k) => l.forEach((b, j) => expect(b).toBeCloseTo(n.b[k]![j]! - 0.5 * g.b[k]![j]!, 12)));
  });
  it('kleine Schritte senken den Fehler', () => {
    for (const kind of KINDS) {
      const n = createNetwork([2, 4, 1], kind, seededRandom(6));
      const rows = points(11, 20);
      let before = meanError(n, rows);
      for (let i = 0; i < 20; i++) {
        stepNetwork(n, rows, 0.05);
        const now = meanError(n, rows);
        expect(now).toBeLessThanOrEqual(before + 1e-9);
        before = now;
      }
    }
  });
});
