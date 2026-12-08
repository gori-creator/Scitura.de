import { describe, expect, it } from 'vitest';
import { alkanolFrame, alkanolName, checkTask, classify, combustion, frameCounts, frameGeometry, makeTask, molarMass, partnerAlkane, SERIES, SETS, TASK_KINDS } from '../src/simulations/chemie/alkohole/model';

describe('alkohole: Reihe', () => {
  it('Namen, Massen, Formeln', () => {
    expect(alkanolName(2).de).toBe('Ethanol');
    expect(alkanolName(4).en).toBe('butan-1-ol');
    expect(molarMass(2)).toBeCloseTo(46.07, 2);
    for (let n = 1; n <= 10; n++) expect(frameCounts(alkanolFrame(n))).toEqual({ c: n, h: 2 * n + 2, o: 1 });
  });
  it('Siedetemperatur steigt, Löslichkeit sinkt, Alkohol siedet höher als Alkan gleicher Masse', () => {
    for (let i = 1; i < SERIES.length; i++) {
      expect(SERIES[i]!.bp).toBeGreaterThan(SERIES[i - 1]!.bp);
      expect(SERIES[i]!.sol).toBeLessThanOrEqual(SERIES[i - 1]!.sol);
    }
    for (let n = 1; n <= 10; n++) {
      const p = partnerAlkane(n);
      expect(Math.abs(p.M - molarMass(n))).toBeLessThan(2.1);
      expect(SERIES[n - 1]!.bp).toBeGreaterThan(p.bp);
    }
  });
  it('Verbrennung ausgeglichen', () => {
    for (let n = 1; n <= 10; n++) {
      const q = combustion(n);
      expect(q.alc * n).toBe(q.co2);
      expect(q.alc * (2 * n + 2)).toBe(2 * q.h2o);
      expect(q.alc + 2 * q.o2).toBe(2 * q.co2 + q.h2o);
    }
    expect(combustion(2)).toEqual({ alc: 1, o2: 3, co2: 2, h2o: 3 });
  });
});

describe('alkohole: Isomere und mehrwertige', () => {
  it('Formeln und Klassen', () => {
    for (const fr of SETS[0]!.list) {
      expect(frameCounts(fr), fr.id).toEqual({ c: 4, h: 10, o: 1 });
      expect(classify(fr)).toBe(fr.cls);
    }
    const [eth, prop, gly, glc] = SETS[1]!.list;
    expect(frameCounts(eth!)).toEqual({ c: 2, h: 6, o: 1 });
    expect(frameCounts(prop!)).toEqual({ c: 3, h: 8, o: 1 });
    expect(frameCounts(gly!)).toEqual({ c: 2, h: 6, o: 2 });
    expect(frameCounts(glc!)).toEqual({ c: 3, h: 8, o: 3 });
    expect(glc!.bp).toBeGreaterThan(gly!.bp);
  });
  it('Geometrie: Bindungslänge 1, keine Überlappung', () => {
    for (const s of SETS)
      for (const fr of s.list) {
        const { atoms, bonds } = frameGeometry(fr);
        for (const [a, b] of bonds) expect(Math.hypot(atoms[a]!.x - atoms[b]!.x, atoms[a]!.y - atoms[b]!.y)).toBeCloseTo(1, 6);
        for (let a = 0; a < atoms.length; a++) for (let b = a + 1; b < atoms.length; b++) expect(Math.hypot(atoms[a]!.x - atoms[b]!.x, atoms[a]!.y - atoms[b]!.y), fr.id).toBeGreaterThan(0.9);
      }
  });
});

describe('alkohole: Aufgaben', () => {
  it('alle Arten lösbar', () => {
    for (let n = 1; n <= TASK_KINDS.length * 3; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % TASK_KINDS.length]);
      expect(checkTask(t, String(t.answer))).toBe(true);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.choices.length).toBeGreaterThanOrEqual(3);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      }
    }
  });
});
