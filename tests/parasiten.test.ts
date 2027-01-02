import { describe, expect, it } from 'vitest';
import { brushes, closed, EGGS, GENERATIONS, HOSTS, likeness, ownSugar, reached, rejects, SEGMENTS, sitAt, STAGES } from '../src/simulations/biologie/parasiten/model';
import { PAIRS } from '../src/simulations/biologie/parasiten/scene';
import { KINDS, makeTask } from '../src/simulations/biologie/parasiten/tasks';

describe('parasiten: Modell', () => {
  it('sperrt den Kreislauf an jeder Stelle', () => {
    expect(closed(0)).toBe(true);
    for (const i of [0, 1, 2, 3]) expect(reached(0, i)).toBe(true);
    for (const stop of [1, 2, 3, 4]) {
      expect(closed(stop)).toBe(false);
      expect([0, 1, 2, 3].filter((i) => reached(stop, i))).toHaveLength(stop);
    }
    expect(SEGMENTS * EGGS).toBe(600000);
  });
  it('Zecke: Beine je Stufe und Höhe am Halm', () => {
    expect(STAGES.map((s) => s.legs)).toEqual([0, 6, 8, 8]);
    expect(sitAt(1, 100)).toBe(30);
    expect(HOSTS.filter((_, i) => brushes(i, 5))).toHaveLength(4);
    expect(HOSTS.filter((_, i) => brushes(i, 40)).map((h) => h.id)).toEqual(['hund', 'reh']);
    expect(HOSTS.filter((_, i) => brushes(i, 110))).toHaveLength(0);
  });
  it('nur grüne Pflanzen bilden Zucker, im Dunkeln keinen', () => {
    expect(ownSugar(false, 100)).toBe(0);
    expect(ownSugar(true, 0)).toBe(0);
    expect(ownSugar(true, 90)).toBeGreaterThan(ownSugar(true, 30));
  });
  it('Kuckuck: Ähnlichkeit steigt nur bei einem Wirt, der aussortiert', () => {
    expect(rejects(0, 0.25)).toBeCloseTo(0.6);
    expect(rejects(0, 0.75)).toBeCloseTo(0.2);
    const a = likeness(0, 0.2);
    const b = likeness(1, 0.2);
    expect(a).toHaveLength(GENERATIONS + 1);
    for (const s of [0, 0.2, 0.55, 1]) expect(likeness(0, s)[0]).toBeCloseTo(s);
    expect(a[GENERATIONS]! - a[0]!).toBeGreaterThan(0.4);
    expect(b[GENERATIONS]! - b[0]!).toBeLessThan(0.15);
    for (const s of [0, 0.5, 1]) for (const x of likeness(0, s)) expect(x >= 0 && x <= 1).toBe(true);
  });
  it('jede Beziehung kommt viermal vor', () => {
    for (const k of ['p', 's', 'r']) expect(PAIRS.filter((x) => x.group === k)).toHaveLength(4);
  });
});

describe('parasiten: Aufgaben', () => {
  for (const level of ['grund', 'erhoeht'] as const)
    it(`${level}: eindeutige Auswahl und alle Arten`, () => {
      const seen = new Set<string>();
      for (let n = 1; n <= 90; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        if (t.choices) for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size).toBe(4);
        else expect(Number.isFinite(t.answer)).toBe(true);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    });
});
