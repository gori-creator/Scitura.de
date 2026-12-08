import { describe, expect, it } from 'vitest';
import { acidFrame, acidPH, ALCOHOL_BP, checkTask, countAtoms, formula, hCounts, makeTask, molarMass, protolysis, SERIES, STRENGTH, TASK_KINDS } from '../src/simulations/chemie/carbonsaeuren/model';

describe('Carbonsäuren', () => {
  it('Formeln CₙH₂ₙO₂', () => {
    for (let n = 1; n <= 10; n++) expect(countAtoms(acidFrame(n))).toMatchObject({ C: n, H: 2 * n, O: 2 });
    expect(formula(2)).toBe('CH₃COOH');
    expect(formula(4)).toBe('C₃H₇COOH');
    expect(molarMass(2)).toBeCloseTo(60.05, 1);
  });

  it('Anion und Chlorderivate', () => {
    expect(countAtoms(acidFrame(2, true))).toMatchObject({ C: 2, H: 3, O: 2 });
    expect(countAtoms(acidFrame(2, false, 3))).toMatchObject({ C: 2, H: 1, O: 2, Cl: 3 });
    const f = acidFrame(2, true);
    expect(hCounts(f)[3]).toBe(0);
  });

  it('Säuren sieden höher als Alkohole gleicher C-Zahl', () => {
    SERIES.forEach((a, i) => expect(a.bp).toBeGreaterThan(ALCOHOL_BP[i]!));
  });

  it('pH und Protolysegrad', () => {
    expect(acidPH(4.76, 0.1)).toBeCloseTo(2.88, 1);
    expect(acidPH(4.76, 1)).toBeCloseTo(2.38, 1);
    expect(acidPH(0.66, 0.1)).toBeLessThan(1.2);
    const pH = acidPH(4.76, 0.1);
    expect(protolysis(4.76, pH)).toBeCloseTo(0.0132, 3);
    // Chlor macht stärker
    const k = STRENGTH.map((s) => s.pKa);
    expect(k[3]!).toBeLessThan(k[1]!);
    expect(k[5]!).toBeLessThan(k[4]!);
  });

  it('Aufgaben haben eine gültige Lösung', () => {
    let seed = 11;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const kind of TASK_KINDS) {
      for (let k = 0; k < 20; k++) {
        const t = makeTask(kind, r);
        if (t.choices) {
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.choices.length);
          expect(new Set(t.choices.map((c) => c.de)).size, kind).toBe(t.choices.length);
        }
        expect(checkTask(t, String(t.answer))).toBe(true);
      }
    }
  });
});
