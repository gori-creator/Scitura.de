import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  ALL_FACTORS, assign, assignments, cellsAfter, countValue, course, descends, divisionsFor, factorBits, fate, generation, GOALS, ipsRange, ipsResult, offspring, pieces, POTENCY, REACH, reaches, slope, stageAt, startOf, T_MAX, toggle, unstable,
} from '../src/simulations/biologie/stammzellen/model';
import { KINDS, makeTask } from '../src/simulations/biologie/stammzellen/tasks';

describe('stammzellen: Prüfwerte', () => {
  it('n Teilungen ergeben höchstens 2ⁿ Zellen', () => {
    expect(cellsAfter(3)).toBe(8);
    expect(cellsAfter(10)).toBe(1024);
    expect(divisionsFor(100)).toBe(7);
    expect(divisionsFor(8)).toBe(3);
  });
  it('iPS-Ausbeute aus 1 Million Hautzellen: 100 bis 1000', () => {
    expect(ipsRange(1_000_000)).toEqual([100, 1000]);
  });
  it('Schalter: 0,5/0,4 endet bei 0,87/0,13, vertauscht umgekehrt', () => {
    const x = course({ a: 0.5, b: 0.4 }).at(-1)!;
    expect(x.a).toBeCloseTo(0.87, 2);
    expect(x.b).toBeCloseTo(0.13, 2);
    const y = course({ a: 0.4, b: 0.5 }).at(-1)!;
    expect(y.a).toBeCloseTo(0.13, 2);
    expect(y.b).toBeCloseTo(0.87, 2);
    expect(startOf(10)).toEqual({ a: 0.5, b: 0.4 });
  });
});

describe('stammzellen: Genschalter', () => {
  it('ohne Signal bleibt die Zelle im labilen Punkt, jedes Signal entscheidet', () => {
    const mid = course(startOf(0)).at(-1)!;
    expect(mid.a).toBeCloseTo(unstable(), 6);
    expect(fate(mid)).toBe('offen');
    for (let sig = 1; sig <= 10; sig++) {
      expect(fate(course(startOf(sig)).at(-1)!)).toBe('A');
      expect(fate(course(startOf(-sig)).at(-1)!)).toBe('B');
    }
    expect(slope({ a: unstable(), b: unstable() }).a).toBeCloseTo(0, 9);
  });
  it('ein abgeschaltetes Gen überlässt dem anderen das Feld', () => {
    expect(course(startOf(-10), true, false).at(-1)!.a).toBeCloseTo(1, 6);
    expect(course(startOf(10), false, true).at(-1)!.b).toBeCloseTo(1, 6);
    const none = course(startOf(0), false, false).at(-1)!;
    expect(none.a + none.b).toBe(0);
  });
});

describe('stammzellen: Entwicklung, Potenz, Faktoren', () => {
  it('Stadien und Zellzahlen', () => {
    expect([0, 1, 2, 3, 4, 5].map((t) => 2 ** generation(stageAt(t))!)).toEqual([1, 2, 4, 8, 16, 32]);
    expect(stageAt(10)).toBe('einnistung');
    expect(stageAt(T_MAX)).toBe('blaetter');
    expect(generation('blaetter')).toBeNull();
  });
  it('Nachkommen einer markierten Zelle unter 32', () => {
    for (const [mark, n] of [[1, 32], [2, 16], [3, 16], [4, 8], [8, 4], [16, 2], [32, 1]] as const) {
      const o = offspring(mark);
      expect(o.inner + o.outer).toBe(n);
    }
    expect(offspring(1)).toEqual({ inner: 8, outer: 24 });
    expect(offspring(0)).toEqual({ inner: 0, outer: 0 });
    expect(descends(9, 2)).toBe(true);
    expect(descends(12, 2)).toBe(false);
  });
  it('Potenzstufen und erreichbare Ziele', () => {
    expect([POTENCY.zygote, POTENCY.es, POTENCY.blut, POTENCY.hautsz, POTENCY.koerper]).toEqual(['toti', 'pluri', 'multi', 'uni', 'spez']);
    expect(REACH.zygote).toHaveLength(GOALS.length);
    expect(reaches('es', 'mutterkuchen')).toBe(false);
    expect(reaches('blut', 'nerv')).toBe(false);
    expect(reaches('blut', 'platt')).toBe(true);
  });
  it('nur alle vier Faktoren zeigen die Kolonie; ohne c-Myc gesondert', () => {
    expect(ipsResult(ALL_FACTORS)).toBe('alle');
    expect(ipsResult('1110')).toBe('ohneMyc');
    expect(ipsResult('0111')).toBe('keine');
    expect(factorBits('1x')).toBe('1000');
    expect(toggle('0000', 3)).toBe('0001');
    expect(pieces('drei')).toBe(3);
  });
  it('Zuordnungen beim Abwägen', () => {
    expect(assignments('')).toBe('------');
    expect(assign('------', 2, 1)).toBe('--2---');
    expect(countValue('22-2--', 1)).toBe(3);
  });
});

describe('stammzellen: Aufgaben', () => {
  for (const level of ['grund', 'erhoeht'] as Level[])
    it(`${level}: jede Art ist lösbar und eindeutig`, () => {
      expect(KINDS[level].length).toBeGreaterThanOrEqual(7);
      for (let n = 1; n <= 300; n++) {
        const t = makeTask(n, level);
        expect(t.question.de.length).toBeGreaterThan(10);
        expect(t.solution.en.length).toBeGreaterThan(3);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        } else expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        expect(checkAnswer(t, String(t.answer + 1))).toBe(false);
      }
    });
});
