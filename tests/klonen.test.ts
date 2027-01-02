import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { bed, CELLS, cellsAt, CHROMOSOMES, count, DOLLY, falls, fertilised, lamb, lean, nextWeight, PRONUCLEI, SAME, shared, SHOWN, side, tipOk, weightAt, withTip } from '../src/simulations/biologie/klonen/model';
import { KINDS, makeTask } from '../src/simulations/biologie/klonen/tasks';

describe('Klonen', () => {
  it('Vermehrung: N = a hoch Runden; das Beet zeigt höchstens 81', () => {
    expect([count(0, 0), count(0, 4), count(1, 2), count(2, 3)]).toEqual([1, 81, 64, 64]);
    expect(bed(0, 4, false)).toHaveLength(81);
    expect(bed(1, 4, false)).toHaveLength(SHOWN);
  });
  it('Krankheit: Klone fallen alle aus, ein gemischtes Beet nur teilweise', () => {
    for (const kind of [0, 1, 2]) {
      expect(bed(kind, 3, false).every(falls)).toBe(true);
      const sick = bed(kind, 4, true).filter(falls).length / bed(kind, 4, true).length;
      expect(sick).toBeGreaterThan(0.2);
      expect(sick).toBeLessThan(0.6);
      // schon nach zwei Runden gibt es Gesunde und Kranke
      const two = bed(kind, 2, true).filter(falls).length;
      expect(two).toBeGreaterThan(0);
      expect(two).toBeLessThan(bed(kind, 2, true).length);
    }
  });
  it('Klonschaf: nur der Kern bestimmt den Kopf', () => {
    for (const k of [0, 1]) for (const e of [0, 1]) for (const m of [0, 1]) expect(lamb(k, e, m)).toBe(k);
    expect((100 * DOLLY.lambs) / DOLLY.transfers).toBeCloseTo(0.36, 2);
    expect((100 * DOLLY.embryos) / DOLLY.transfers).toBeCloseTo(10.5, 1);
  });
  it('Vergleich: Bild und Lösung passen zusammen', () => {
    expect([0, 1, 2].map(shared)).toEqual([6, 6, 3]);
    CHROMOSOMES.forEach((_, i) => expect(shared(i) === 6).toBe(SAME[i]![0]));
    // je Paar ein Chromosom vom Vater (0, 1) und eines von der Mutter (2, 3)
    for (const pair of CHROMOSOMES) for (const set of pair) set.forEach((c, i) => expect(c < 2).toBe(i % 2 === 0));
    const t = withTip(withTip('---', 0, 'g'), 2, 'g');
    expect(t).toBe('g-g');
    expect([tipOk(t, 0, 0), tipOk(t, 0, 1), tipOk(t, 0, 2)]).toEqual([true, null, false]);
  });
  it('Befruchtung: genau zwei Vorkerne; die Zellzahl wächst', () => {
    expect(PRONUCLEI.map((_, i) => fertilised(i))).toEqual([false, true, false]);
    expect([1, 2, 3, 4, 5].map(cellsAt)).toEqual([...CELLS]);
    for (let i = 1; i < CELLS.length; i++) expect(CELLS[i]!).toBeGreaterThan(CELLS[i - 1]!);
  });
  it('Waage: Gewichte laufen von 0 bis 3, Neigung bleibt begrenzt', () => {
    let k = '000000';
    for (const want of [1, 2, 3, 0]) {
      k = nextWeight(k, 4);
      expect(weightAt(k, 4)).toBe(want);
    }
    expect([side('321000', false), side('321012', true)]).toEqual([6, 3]);
    expect([lean('000000'), lean('333000'), lean('000333'), lean('111111')]).toEqual([0, -1, 1, 0]);
    expect(weightAt('9x', 0)).toBe(3);
    expect(weightAt('9x', 1)).toBe(0);
  });
  it('Aufgaben: lösbar, Antworten verschieden, alle Arten', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 90; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        } else expect(t.answer).toBeGreaterThan(0);
        if (t.kind === 'erfolg') expect(checkAnswer(t, (100 * Number(t.data.a) / Number(t.data.n)).toFixed(1))).toBe(true);
        if (t.kind === 'quote') expect(Number.isInteger(t.answer)).toBe(true);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
