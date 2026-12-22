/** Kern: künstliches Neuron, Aktivierung, Perceptron Learning Rule, Trenngerade. */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { activate, firingArea, learnNeuronFrom, neuronLine, neuronMistakes, neuronOutput, separableByLine, tidy, trainNeuron, weightedSum, type Neuron, type NeuronExample } from '../src/sim-core/info';

const table = (...out: (0 | 1)[]): NeuronExample[] => out.map((t, i) => ({ id: `${i >> 1}${i & 1}`, x: [i >> 1, i & 1], t }));
const AND = table(0, 0, 0, 1);
const OR = table(0, 1, 1, 1);
const NAND = table(1, 1, 1, 0);
const XOR = table(0, 1, 1, 0);
const ZERO: Neuron = { w: [0, 0], s: 0 };
const POOR: Neuron = { w: [-1, 0.5], s: 0.5 };
const BOX = { x0: 0, x1: 1, y0: 0, y1: 1 };

describe('Neuron: Summe und Ausgabe', () => {
  it('rechnet Eingaben mal Gewichte und vergleicht mit dem Schwellenwert', () => {
    const n = { w: [2, -1, 0.5], s: 1.5 };
    expect(weightedSum(n, [1, 1, 1])).toBe(1.5);
    expect(neuronOutput(n, [1, 1, 1])).toBe(1); // genau erreicht zählt als 1
    expect(neuronOutput(n, [1, 1, 0])).toBe(0);
    expect(weightedSum(n, [1])).toBe(2); // fehlende Eingaben zählen als 0
  });
  it('lässt sich von Rundungsresten nicht stören', () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(weightedSum({ w: [1, 1] }, [0.1, 0.2])).toBe(0.3);
    expect(neuronOutput({ w: [1, 1], s: 0.3 }, [0.1, 0.2])).toBe(1);
    expect(Object.is(tidy(-0), 0)).toBe(true);
    expect(Object.is(tidy(-1e-14), 0)).toBe(true);
  });
  it('kennt Stufe, Sigmoid und ReLU', () => {
    expect([-0.1, 0, 3].map((z) => activate('step', z))).toEqual([0, 1, 1]);
    expect(activate('sigmoid', 0)).toBe(0.5);
    expect(activate('sigmoid', 2)).toBeCloseTo(0.8808, 4);
    expect(activate('sigmoid', 2) + activate('sigmoid', -2)).toBeCloseTo(1, 12);
    expect([-2, 0, 2.5].map((z) => activate('relu', z))).toEqual([0, 0, 2.5]);
  });
});

describe('Perceptron Learning Rule', () => {
  it('ändert bei richtiger Ausgabe nichts', () => {
    const n = { w: [1, 1], s: 1.5 };
    for (const row of AND) expect(learnNeuronFrom(n, row, 0.5)).toEqual({ error: 0, after: n });
  });
  it('ändert bei einem Fehler nur Gewichte mit Eingabe ungleich 0 und den Schwellenwert', () => {
    // Ausgabe 0, Soll 1
    const up = learnNeuronFrom({ w: [0, 0], s: 0.5 }, { id: 'a', x: [1, 0], t: 1 }, 0.5);
    expect(up).toEqual({ error: 1, after: { w: [0.5, 0], s: 0 } });
    // Ausgabe 1, Soll 0
    const down = learnNeuronFrom({ w: [1, 1], s: 0.5 }, { id: 'b', x: [0, 0.4], t: 0 }, 0.1);
    expect(down.error).toBe(0);
    expect(learnNeuronFrom({ w: [1, 1], s: 0.3 }, { id: 'b', x: [0, 0.4], t: 0 }, 0.1)).toEqual({ error: -1, after: { w: [1, 0.96], s: 0.4 } });
  });
  it('bringt die Summe des falschen Beispiels immer in die richtige Richtung', () => {
    const rand = seededRandom(5);
    const num = () => Math.round((rand() * 4 - 2) * 10) / 10;
    let errors = 0;
    for (let k = 0; k < 400; k++) {
      const n = { w: [num(), num()], s: num() };
      const row: NeuronExample = { id: 'r', x: [Math.abs(num()), Math.abs(num())], t: rand() < 0.5 ? 0 : 1 };
      const { error, after } = learnNeuronFrom(n, row, 0.5);
      const gap = (q: Neuron) => weightedSum(q, row.x) - q.s;
      if (!error) continue;
      errors++;
      expect(Math.sign(gap(after) - gap(n))).toBe(error);
    }
    expect(errors).toBeGreaterThan(100);
  });
  it('lernt UND, ODER und NICHT-UND mit den Werten aus dem Steckbrief', () => {
    const and = trainNeuron(ZERO, AND, 0.5, 20);
    expect(and.mistakes).toEqual([2, 3, 3, 2, 1, 0]);
    expect(and.end).toEqual({ w: [1, 0.5], s: 1.5 });
    const or = trainNeuron(ZERO, OR, 0.5, 20);
    expect(or.mistakes).toEqual([2, 2, 1, 0]);
    expect(or.end).toEqual({ w: [0.5, 0.5], s: 0.5 });
    const nand = trainNeuron(ZERO, NAND, 0.5, 20);
    expect(nand.done).toBe(true);
    expect(nand.end).toEqual({ w: [-1, -0.5], s: -1 });
  });
  it('schafft XOR nie', () => {
    for (const start of [ZERO, POOR])
      for (const rate of [0.1, 0.5, 1]) {
        const run = trainNeuron(start, XOR, rate, 60);
        expect(run.done).toBe(false);
        expect(run.mistakes).toHaveLength(60);
        expect(Math.min(...run.mistakes)).toBeGreaterThan(0);
      }
  });
  it('macht bei Start 0 mit jeder Lernrate dieselben Fehler, nur der Maßstab ist anders', () => {
    for (const rows of [AND, OR, NAND]) {
      const runs = [0.1, 0.5, 1].map((r) => trainNeuron(ZERO, rows, r, 20));
      for (const run of runs) expect(run.mistakes).toEqual(runs[2]!.mistakes);
      expect(runs[1]!.end.w.map((w) => w * 2)).toEqual(runs[2]!.end.w);
    }
  });
  it('braucht mit größerer Lernrate nicht immer weniger Runden', () => {
    const rounds = (rows: NeuronExample[]) => [0.1, 0.5, 1].map((r) => trainNeuron(POOR, rows, r, 20).mistakes.length);
    expect(rounds(AND)).toEqual([14, 8, 7]);
    expect(rounds(NAND)).toEqual([13, 6, 7]);
  });
  it('schreibt die Schritte lückenlos mit', () => {
    const run = trainNeuron(POOR, AND, 0.5, 20);
    expect(run.steps).toHaveLength(run.mistakes.length * AND.length);
    run.steps.forEach((s, i) => {
      expect(s.index).toBe(i % 4);
      expect(s.epoch).toBe(Math.floor(i / 4) + 1);
      expect(s.before).toEqual(i ? run.steps[i - 1]!.after : POOR);
      expect(s.out).toBe(neuronOutput(s.before, AND[s.index]!.x));
      expect(s.error).toBe(AND[s.index]!.t - s.out);
    });
    expect(run.end).toEqual(run.steps.at(-1)!.after);
    expect(neuronMistakes(run.end, AND)).toBe(0);
  });
  it('findet bei trennbaren Zufallspunkten mit Abstand immer eine Lösung', () => {
    const rand = seededRandom(11);
    for (let k = 0; k < 40; k++) {
      const dir = rand() * Math.PI * 2;
      const rows: NeuronExample[] = [];
      while (rows.length < 12) {
        const x = [Math.round(rand() * 100) / 100, Math.round(rand() * 100) / 100];
        const d = Math.cos(dir) * (x[0]! - 0.5) + Math.sin(dir) * (x[1]! - 0.5);
        if (Math.abs(d) > 0.12) rows.push({ id: `${rows.length}`, x, t: d > 0 ? 1 : 0 });
      }
      expect(separableByLine(rows)).toBe(true);
      const run = trainNeuron(ZERO, rows, 1, 2000);
      expect(run.done).toBe(true);
      expect(neuronMistakes(run.end, rows)).toBe(0);
    }
  });
});

describe('Trenngerade', () => {
  it('schneidet die Gerade auf das Rechteck zu', () => {
    const l = neuronLine({ w: [1, 1], s: 0.5 }, BOX)!;
    expect(l.map((p) => p.join('|')).sort()).toEqual(['0.5|0', '0|0.5']);
    expect(neuronLine({ w: [1, 0], s: 0.4 }, BOX)!.every(([x]) => x === 0.4)).toBe(true);
    expect(neuronLine({ w: [0, 0], s: 0.4 }, BOX)).toBeNull();
    expect(neuronLine({ w: [1, 1], s: 5 }, BOX)).toBeNull();
  });
  it('die Fläche mit Ausgabe 1 passt an jeder Stelle zum Neuron', () => {
    const inside = (p: readonly [number, number][], x: number, y: number) => {
      let odd = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i]!;
        const [xj, yj] = p[j]!;
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
      }
      return odd;
    };
    const rand = seededRandom(3);
    for (let k = 0; k < 60; k++) {
      const n = { w: [rand() * 4 - 2, rand() * 4 - 2], s: rand() * 2 - 1 };
      const area = firingArea(n, BOX) as [number, number][];
      for (let i = 0; i < 20; i++) {
        const [x, y] = [rand(), rand()];
        if (Math.abs(weightedSum(n, [x, y]) - n.s) < 1e-6) continue;
        expect(inside(area, x, y)).toBe(neuronOutput(n, [x, y]) === 1);
      }
    }
  });
  it('erkennt, ob eine Gerade die Gruppen trennt', () => {
    expect([AND, OR, NAND, XOR].map(separableByLine)).toEqual([true, true, true, false]);
    expect(separableByLine(table(1, 1, 1, 1))).toBe(true);
    // Punkt zwischen zwei Punkten der anderen Gruppe
    expect(separableByLine([0, 0.5, 1].map((x, i) => ({ id: `${i}`, x: [x, x], t: i === 1 ? 1 : 0 })))).toBe(false);
    // Derselbe Punkt mit zwei Beschriftungen
    expect(
      separableByLine([
        { id: 'a', x: [0.3, 0.3], t: 1 },
        { id: 'b', x: [0.3, 0.3], t: 0 },
      ]),
    ).toBe(false);
  });
});
