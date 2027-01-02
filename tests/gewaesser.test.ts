import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { CATCH, CLASSES, classOf, counts, density, even, groundO2, index, lake, light, mixed, river, SAPROBIC, saturation, sight } from '../src/simulations/biologie/gewaesser/model';
import { KINDS, makeTask } from '../src/simulations/biologie/gewaesser/tasks';

describe('Bach und See', () => {
  it('Güteindex und Klassen wie im Steckbrief', () => {
    expect(index([3, 0, 4, 0, 0, 0])).toBeCloseTo(1.657, 2);
    expect(CLASSES[classOf(1.66)]).toBe('I–II');
    expect(index([0, 0, 0, 2, 4, 5])).toBeCloseTo(3.236, 2);
    expect(CLASSES[classOf(3.24)]).toBe('III–IV');
    expect(index([0, 0, 0, 0, 0, 0])).toBeNull();
    const all = CATCH.map((_, i) => CLASSES[classOf(index(counts(i, '1111111111'))!)]);
    expect(all).toEqual(['I', 'II', 'III–IV']);
  });
  it('Dichte und Sauerstoffsättigung', () => {
    expect(density(4)).toBe(1000);
    expect(density(20)).toBeCloseTo(998.26, 1);
    expect(density(0)).toBeCloseTo(999.89, 1);
    expect(saturation(0)).toBeCloseTo(14.6, 1);
    expect(saturation(20)).toBeCloseTo(9.1, 0);
    expect(saturation(30)).toBeCloseTo(7.5, 0);
  });
  it('See: im Sommer und unter Eis geschichtet, im Frühling und Herbst durchmischt', () => {
    for (const m of [6, 7, 8]) expect(mixed(m, 10)).toBe(false);
    for (const m of [1, 2]) expect(mixed(m, 10)).toBe(false);
    for (const m of [3, 4, 11]) expect(mixed(m, 4)).toBe(true);
    expect(lake(7, 4, 0).t).toBe(21);
    expect(lake(7, 4, 18).t).toBeLessThan(5.1);
    expect(lake(1, 4, 20).t).toBeCloseTo(4, 2);
    expect(lake(8, 4, 15).o2).toBeLessThan(5);
  });
  it('Nährstoffe, Selbstreinigung und Licht', () => {
    expect(sight(5)).toBe(8);
    expect(sight(50)).toBe(2);
    expect(groundO2(10)).toBeGreaterThan(8);
    expect(groundO2(95)).toBe(0);
    expect(river(0, 3)).toBe(9.1);
    expect(river(10, 1.96)).toBeCloseTo(7.0, 1);
    expect(river(30, 1.96)).toBeCloseTo(2.85, 1);
    expect(river(30, 10)).toBeGreaterThan(8);
    expect(light('ozean', 200)).toBeCloseTo(0.01, 3);
  });
  it('Aufgaben: lösbar, Antworten verschieden, Zahlen nachgerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 60; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
        const d = t.data;
        if (t.kind === 'index') expect(t.answer).toBeCloseTo((Number(d.na) * SAPROBIC[Number(d.a)]! + Number(d.nb) * SAPROBIC[Number(d.b)]!) / (Number(d.na) + Number(d.nb)), 6);
        if (t.kind === 'salz') expect(t.answer).toBe(Number(d.s) * Number(d.m));
        if (t.kind === 'klasse') expect(t.choices![t.answer - 1]!.de).toBe(`Klasse ${CLASSES[classOf(Number(d.s))]}`);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});

it('fast gleich warm ist der See nur im März, November und Dezember', () => {
  expect([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(even)).toEqual([3, 11, 12]);
  for (const m of [3, 11, 12]) expect(Math.abs(lake(m, 0, 0).t - lake(m, 0, 20).t)).toBeLessThanOrEqual(1);
});
