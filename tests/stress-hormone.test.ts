import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { CAUSES, CELLS, course, daily, HORMONES, LASTS, organ, ORGANS, peakTime, RANGE, REF, REFERENCE, T_END, TARGETS, valueAt } from '../src/simulations/biologie/stress-hormone/model';
import { KINDS, makeTask } from '../src/simulations/biologie/stress-hormone/tasks';

describe('stress-hormone: Modelle', () => {
  it('Adrenalin steigt schnell und halbiert sich nach dem Ende alle 2 Minuten', () => {
    const c = course(LASTS.referat);
    expect(valueAt(c.a, 2)).toBeGreaterThan(0.95);
    expect(valueAt(c.a, 12) / valueAt(c.a, 10)).toBeCloseTo(0.5, 2);
    expect(valueAt(c.a, 25)).toBeLessThan(0.01);
  });
  it('Cortisol erreicht beim Referat seinen Höchstwert nach 20 bis 30 Minuten (100 %)', () => {
    const c = course(LASTS.referat);
    expect(peakTime(c.c)).toBeGreaterThan(20);
    expect(peakTime(c.c)).toBeLessThan(30);
    expect(Math.max(...c.c) / REF).toBeCloseTo(1, 2);
    expect(peakTime(c.r)).toBeLessThan(peakTime(c.h));
    expect(peakTime(c.h)).toBeLessThan(peakTime(c.c));
  });
  it('längere Belastung gibt mehr Cortisol, ohne Bremse steigt es höher', () => {
    const top = CAUSES.map((x) => Math.max(...course(LASTS[x]).c));
    expect(top[0]).toBeLessThan(top[1]!);
    expect(top[1]).toBeLessThan(top[2]!);
    for (let d = 5; d <= 60; d += 5) expect(Math.max(...course(d, false).c)).toBeGreaterThan(Math.max(...course(d, true).c));
    expect(Math.max(...course(60, false).c) / REF).toBeLessThan(8);
    expect(valueAt(course(60).c, T_END)).toBeGreaterThan(0);
  });
  it('Organe: Werte laufen von Ruhe bis Alarm, der Darm wird langsamer', () => {
    for (const o of ORGANS) {
      expect(organ(o, 0)).toBe(RANGE[o][0]);
      expect(organ(o, 100)).toBe(RANGE[o][1]);
    }
    expect(organ('verdauung', 100)).toBeLessThan(organ('verdauung', 0));
  });
  it('jedes Hormon hat Zielzellen, jede Zellart reagiert auf mindestens eines', () => {
    for (const h of HORMONES) expect(TARGETS[h].length).toBeGreaterThan(0);
    for (const c of CELLS) expect(HORMONES.some((h) => TARGETS[h].includes(c))).toBe(true);
  });
  it('Tagesverlauf liegt in den Referenzbereichen, höchster Wert morgens, kleinster um Mitternacht', () => {
    const all = Array.from({ length: 97 }, (_, i) => i / 4);
    const top = all.reduce((a, b) => (daily(b) > daily(a) ? b : a));
    expect(top).toBeGreaterThanOrEqual(6);
    expect(top).toBeLessThanOrEqual(8);
    expect(daily(0)).toBeCloseTo(daily(24), 6);
    expect(Math.min(...all.map(daily))).toBeCloseTo(daily(0), 6);
    for (const [a, b, lo, hi] of REFERENCE) for (const h of all) if (h >= a && h <= b) expect(daily(h) >= lo && daily(h) <= hi).toBe(true);
  });
});

describe('stress-hormone: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Math.round(t.answer * 10) / 10).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'puls') expect(t.answer).toBeCloseTo(d.a! * (1 + d.p! / 100), 9);
        if (t.kind === 'halbwert') expect(t.answer * 2 ** d.n!).toBe(d.a!);
        if (t.kind === 'tempo') expect(t.answer).toBeCloseTo((1000 * d.d!) / d.s!, 9);
      }
  });
});
