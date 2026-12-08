import { describe, expect, it } from 'vitest';
import {
  acidById,
  acidFormula,
  acidMass,
  bromineLeft,
  checkTask,
  FAT_INFO,
  FATS,
  fatState,
  hardenedIodine,
  hardenedMelt,
  omega,
  saponify,
  taskFor,
  TASK_KINDS,
  triglyceride,
} from '../src/simulations/chemie/fette/model';

describe('Fette: Fettsäuren und Triglyceride', () => {
  it('Formeln und Massen der Fettsäuren', () => {
    expect(acidFormula(acidById('ste'))).toBe('C₁₈H₃₆O₂');
    expect(acidFormula(acidById('aln'))).toBe('C₁₈H₃₀O₂');
    expect(acidMass(acidById('ste'))).toBeCloseTo(284.48, 1);
    expect(acidMass(acidById('pal'))).toBeCloseTo(256.43, 1);
    expect(omega(acidById('aln'))).toBe(3);
    expect(omega(acidById('lin'))).toBe(6);
    expect(omega(acidById('ole'))).toBe(9);
    expect(omega(acidById('ste'))).toBeNull();
  });
  it('Tristearin und Triolein (Lehrbuchwerte)', () => {
    const ts = triglyceride(['ste', 'ste', 'ste']);
    expect(ts.formula).toBe('C₅₇H₁₁₀O₆');
    expect(ts.M).toBeCloseTo(891.5, 0);
    expect(ts.iodine).toBe(0);
    expect(ts.saponification).toBeCloseTo(188.8, 0);
    const to = triglyceride(['ole', 'ole', 'ole']);
    expect(to.formula).toBe('C₅₇H₁₀₄O₆');
    expect(to.M).toBeCloseTo(885.4, 0);
    expect(to.iodine).toBeCloseTo(86, 0);
  });
  it('Schmelztemperaturen sinken mit Doppelbindungen', () => {
    expect(acidById('ste').mp).toBeGreaterThan(acidById('ole').mp);
    expect(acidById('ole').mp).toBeGreaterThan(acidById('lin').mp);
    expect(acidById('lin').mp).toBeGreaterThan(acidById('aln').mp);
  });
});

describe('Fette: Alltag, Verseifung, Härtung', () => {
  it('Zustände bei 20 °C', () => {
    expect(fatState('kokos', 20)).toBe('fest');
    expect(fatState('butter', 20)).toBe('fest');
    expect(fatState('oliven', 20)).toBe('fluessig');
    expect(fatState('sonnenblume', 20)).toBe('fluessig');
    for (const f of FATS) {
      const i = FAT_INFO[f];
      expect(i.sat + i.mono + i.poly).toBeLessThanOrEqual(100);
      expect(i.sat + i.mono + i.poly).toBeGreaterThan(90);
    }
  });
  it('Verseifung: 1 mol Fett braucht 3 mol NaOH', () => {
    const t = triglyceride(['ste', 'ste', 'ste']);
    const r = saponify(t, t.M, 1);
    expect(r.nFat).toBeCloseTo(0, 9);
    expect(r.nNaOH).toBeCloseTo(3, 9);
    expect(r.nGlycerol).toBeCloseTo(1, 9);
  });
  it('Härtung senkt die Iodzahl und hebt die Schmelztemperatur', () => {
    expect(hardenedIodine(130, 0.5)).toBe(65);
    expect(hardenedMelt('sonnenblume', 1)).toBe(60);
    expect(hardenedMelt('sonnenblume', 0.5)).toBeGreaterThan(hardenedMelt('sonnenblume', 0));
    expect(bromineLeft(130)).toBe(0);
    expect(bromineLeft(0)).toBe(1);
  });
});

describe('Fette: Aufgaben', () => {
  it('jede Aufgabenart ist lösbar und deterministisch', () => {
    for (let n = 1; n <= TASK_KINDS.length * 4; n++) {
      const t = taskFor(n);
      expect(t).toEqual(taskFor(n));
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, '')).toBeNull();
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(t.text.de).not.toMatch(/undefined|NaN/);
      expect(t.solution.en).not.toMatch(/undefined|NaN/);
    }
    expect(new Set(Array.from({ length: 12 }, (_, i) => taskFor(i + 1).kind)).size).toBe(12);
  });
});
