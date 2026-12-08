import { describe, expect, it } from 'vitest';
import {
  apparent,
  checkTask,
  concentration,
  DYES,
  dyeById,
  epsilon,
  extinction,
  extinctionFromT,
  linearFit,
  measured,
  STANDARDS,
  TASK_KINDS,
  taskFor,
  transmission,
  wavelengthColor,
} from '../src/simulations/chemie/fotometrie/model';

describe('Fotometrie: Lambert-Beer', () => {
  it('E = ε·c·d und T = 10^−E', () => {
    expect(extinction(2400, 0.5e-3, 1)).toBeCloseTo(1.2, 10);
    expect(transmission(1)).toBeCloseTo(0.1, 10);
    expect(transmission(2)).toBeCloseTo(0.01, 10);
    expect(extinctionFromT(0.5)).toBeCloseTo(0.30103, 4);
    expect(concentration(1.2, 2400, 1)).toBeCloseTo(0.5e-3, 10);
  });

  it('doppelte Schichtdicke: E doppelt, T quadriert', () => {
    const E1 = extinction(74000, 10e-6, 1);
    const E2 = extinction(74000, 10e-6, 2);
    expect(E2).toBeCloseTo(2 * E1, 10);
    expect(transmission(E2)).toBeCloseTo(transmission(E1) ** 2, 10);
  });

  it('Spektrum hat Maximum bei λmax', () => {
    for (const d of DYES) {
      expect(epsilon(d, d.lmax)).toBeCloseTo(d.eps, 6);
      expect(epsilon(d, d.lmax + 60)).toBeLessThan(d.eps);
      expect(epsilon(d, d.lmax - 60)).toBeLessThan(d.eps);
    }
  });

  it('Stammlösungen liegen bei 1 cm im gut messbaren Bereich', () => {
    for (const d of DYES) {
      const E = extinction(d.eps, d.stock, 1);
      expect(E).toBeGreaterThan(1);
      expect(E).toBeLessThan(1.6);
    }
  });

  it('Streulicht: kleine E fast unverändert, große E deutlich zu klein', () => {
    expect(apparent(0.2)).toBeCloseTo(0.2, 2);
    expect(apparent(0)).toBeCloseTo(0, 10);
    expect(apparent(3)).toBeLessThan(2.5);
    expect(apparent(3)).toBeGreaterThan(apparent(2));
  });

  it('Kalibriergerade ist linear und trifft die Probe', () => {
    const d = dyeById('kmno4');
    const ys = STANDARDS.map((pc, k) => measured(d, d.eps, pc, 1, k));
    const fit = linearFit(STANDARDS, ys);
    expect(fit.r2).toBeGreaterThan(0.999);
    expect(fit.slope).toBeCloseTo(0.012, 3);
    const E = measured(d, d.eps, 37, 1, 7);
    expect((E - fit.intercept) / fit.slope).toBeCloseTo(37, 0);
  });

  it('Wellenlängenfarben', () => {
    expect(wavelengthColor(650)[0]).toBe(255);
    expect(wavelengthColor(530)[1]).toBe(255);
    expect(wavelengthColor(460)[2]).toBe(255);
  });
});

describe('Fotometrie: Aufgaben', () => {
  it('alle Aufgabenarten kommen vor und sind lösbar', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 48; n++) {
      const t = taskFor(n);
      kinds.add(t.kind);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer + 50 + 3 * t.tol))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
  });

  it('leere Eingabe ist ungültig', () => {
    expect(checkTask(taskFor(1), '')).toBeNull();
    expect(checkTask(taskFor(1), 'abc')).toBeNull();
  });

  it('Aufgabe ist reproduzierbar', () => {
    expect(taskFor(5)).toEqual(taskFor(5));
  });
});
