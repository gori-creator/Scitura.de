import { describe, expect, it } from 'vitest';
import type { Level } from '../src/sim-core/bio';
import {
  addRecorded, C_DOTS, C_UNITS, cgmp, CHAIN, coneThreshold, effect, KINK, move, order, OUTS, recorded, rightPlaces, rodThreshold, runs, shape, START_ORDER, T_DOTS, T_UNITS, threshold, transducins, unitFor, visibleSpots, voltage,
} from '../src/simulations/biologie/lichtsinneszelle/model';
import { checkTask, KINDS, makeTask } from '../src/simulations/biologie/lichtsinneszelle/tasks';

describe('lichtsinneszelle: Prüfwerte', () => {
  it('Spannung U = −35 − 25 · I/(I+30)', () => {
    expect(voltage(0)).toBe(-35);
    expect(voltage(1)).toBeCloseTo(-35.8, 1);
    expect(voltage(30)).toBeCloseTo(-47.5, 9);
    expect(voltage(300)).toBeCloseTo(-57.7, 1);
    expect(voltage(1e9)).toBeCloseTo(-60, 5);
    for (let i = 1; i <= 1000; i++) expect(voltage(i)).toBeLessThan(voltage(i - 1));
  });
  it('Verstärkung 100 · 100 = 10 000', () => {
    expect(cgmp(1, 100, 100)).toBe(10_000);
    expect(transducins(5, 300)).toBe(1500);
  });
  it('jede Regler-Einstellung ergibt abzählbare Punktfelder', () => {
    for (let p = 1; p <= 5; p++)
      for (let v1 = 50; v1 <= 300; v1 += 50)
        for (let v2 = 100; v2 <= 500; v2 += 100) {
          const t = transducins(p, v1);
          const c = cgmp(p, v1, v2);
          const tu = unitFor(t, T_UNITS, T_DOTS);
          const cu = unitFor(c, C_UNITS, C_DOTS);
          expect(t % tu).toBe(0);
          expect(c % cu).toBe(0);
          expect(t / tu).toBeLessThanOrEqual(T_DOTS);
          expect(c / cu).toBeLessThanOrEqual(C_DOTS);
        }
  });
  it('die Form der Spur liegt zwischen 0 und 1 und beginnt beim Blitz', () => {
    expect(shape(100, 100)).toBe(0);
    expect(shape(300, 100)).toBe(1);
    for (let t = 0; t <= 1600; t += 10) expect(shape(t, 500)).toBeLessThanOrEqual(1);
  });
});

describe('lichtsinneszelle: Signalkette', () => {
  it('Ausgangsreihenfolge ist eine falsche Anordnung aller sechs Glieder', () => {
    expect(CHAIN).toHaveLength(6);
    expect([...order(START_ORDER)].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(rightPlaces(START_ORDER)).toBeLessThan(6);
    expect(rightPlaces('123456')).toBe(6);
    expect(order('112')).toEqual(order(START_ORDER));
  });
  it('Verschieben rückt die übrigen Karten nach', () => {
    expect(move('123456', 0, 2)).toBe('231456');
    expect(move('123456', 5, -3)).toBe('612345');
  });
  it('Ausfälle haben die passende Folge', () => {
    expect(OUTS.map(effect)).toEqual(['hyper', 'bleibt', 'bleibt', 'bleibt', 'immer']);
    expect(runs(6, 'nein')).toBe(true);
    expect(runs(1, 'rho')).toBe(false);
    expect(runs(3, 'trans')).toBe(false);
    expect(runs(4, 'pde')).toBe(false);
    expect(runs(5, 'kanal')).toBe(true);
  });
});

describe('lichtsinneszelle: Dunkelanpassung und Messpunkte', () => {
  it('Zapfen zuerst, am Ende sind die Stäbchen empfindlicher, ein Knick', () => {
    expect(coneThreshold(1)).toBeLessThan(rodThreshold(1));
    expect(rodThreshold(40)).toBeLessThan(coneThreshold(40));
    expect(coneThreshold(KINK)).toBeCloseTo(rodThreshold(KINK), 6);
    expect(KINK).toBeGreaterThan(5);
    expect(KINK).toBeLessThan(12);
    for (let t = 0.5; t <= 40; t += 0.5) expect(threshold(t)).toBeLessThan(threshold(t - 0.5));
    expect(visibleSpots(40)).toBe(6);
    expect(visibleSpots(0)).toBeLessThan(2);
  });
  it('Messpunkte: ohne Doppelte, nur gültige Werte', () => {
    expect(recorded('1,30,30,abc,5000,')).toEqual([1, 30]);
    expect(addRecorded('1,30', 1)).toBe('30,1');
  });
});

describe('lichtsinneszelle: Aufgaben', () => {
  const nums = (s: string) => (s.replace(/[  ]/g, '').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('je Niveau mindestens acht Arten, eindeutig, zweisprachig und prüfbar', () => {
    expect(KINDS.grund.length + KINDS.erhoeht.length).toBeGreaterThanOrEqual(12);
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 240; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 8]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkTask(t, String(t.answer))).toBe(true);
          expect(checkTask(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
          expect(checkTask(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkTask(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
        const d = t.data as Record<string, number>;
        if (t.kind === 'verstaerkung') expect(t.answer).toBe(d.v1! * d.v2!);
        if (t.kind === 'lawine') expect(t.answer).toBe(d.p! * d.v1! * d.v2!);
        if (t.kind === 'spannung') expect(t.answer).toBeCloseTo(voltage(d.i!), 1);
        if (t.kind === 'halb') expect((voltage(t.answer) + 35) / -25).toBeCloseTo(d.p! / 100, 9);
      }
  });
  it('Tausendertrennung wird angenommen', () => {
    const t = { choices: null, answer: 10_000, tol: 0 };
    for (const s of ['10000', '10 000', '10.000', '10 000']) expect(checkTask(t, s)).toBe(true);
  });
});
