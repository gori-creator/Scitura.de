import { describe, expect, it } from 'vitest';
import { AGENTS, aaById, AMINO, checkTask, intact, isoelectric, migration, netCharge, peptide, SAMPLES, sequences, species, TASK_KINDS, taskFor, testResult, unfolding } from '../src/simulations/chemie/proteine/model';

describe('Aminosäuren und Proteine', () => {
  it('isoelektrische Punkte (Lehrbuchwerte)', () => {
    expect(isoelectric(aaById('gly'))).toBeCloseTo(5.97, 1);
    expect(isoelectric(aaById('asp'))).toBeCloseTo(2.77, 1);
    expect(isoelectric(aaById('glu'))).toBeCloseTo(3.22, 1);
    expect(isoelectric(aaById('lys'))).toBeCloseTo(9.74, 1);
    expect(isoelectric(aaById('cys'))).toBeCloseTo(5.07, 1);
    for (const a of AMINO) expect(Math.abs(netCharge(a, isoelectric(a)))).toBeLessThan(1e-6);
  });

  it('Formen und Ladung', () => {
    const g = aaById('gly');
    expect(species(g, 7).form).toBe('zwitterion');
    expect(species(g, 7).nTerm).toBe('NH₃⁺');
    expect(species(g, 7).cTerm).toBe('COO⁻');
    expect(species(g, 1).form).toBe('kation');
    expect(species(g, 12).form).toBe('anion');
    expect(species(aaById('lys'), 7).charge).toBe(1);
    expect(species(aaById('asp'), 7).charge).toBe(-1);
    expect(species(aaById('asp'), 3).form).toBe('zwitterion');
    expect(netCharge(g, 0)).toBeCloseTo(1, 1);
    expect(netCharge(aaById('asp'), 14)).toBeCloseTo(-2, 1);
    expect(migration(g, 2)).toBe(1);
    expect(migration(g, 11)).toBe(-1);
    expect(migration(g, 5.97)).toBe(0);
  });

  it('Peptide', () => {
    const p = peptide(['gly', 'ala', 'none', 'none']);
    expect(p.name).toBe('Gly-Ala');
    expect(p.bonds).toBe(1);
    expect(p.M).toBeCloseTo(146.14, 2);
    expect(peptide(['gly', 'ala', 'ser', 'phe']).bonds).toBe(3);
    expect(peptide(['gly', 'ala', 'ser', 'phe']).oneLetter).toBe('GASF');
    expect(sequences(3)).toBe(8000);
  });

  it('Denaturierung: Hitze entfaltet, Disulfidbrücken halten', () => {
    expect(unfolding('hitze', 0)).toBe(0);
    expect(unfolding('hitze', 1)).toBeGreaterThan(0.9);
    expect(intact('hitze', 1, 'ss')).toBe(true);
    expect(intact('schwermetall', 1, 'ss')).toBe(false);
    for (const k of Object.keys(AGENTS) as (keyof typeof AGENTS)[]) expect(unfolding(k, 1)).toBeGreaterThan(0.6);
  });

  it('Nachweise', () => {
    expect(testResult('biuret', 'eiklar')).toBe('pos');
    expect(testResult('biuret', 'glycin')).toBe('neg');
    expect(testResult('xantho', 'eiklar')).toBe('pos');
    expect(testResult('ninhydrin', 'glycin')).toBe('pos');
    for (const s of SAMPLES) expect(['pos', 'weak', 'neg']).toContain(testResult('ninhydrin', s));
    expect(testResult('ninhydrin', 'staerke')).toBe('neg');
  });

  it('Aufgaben', () => {
    expect(new Set(TASK_KINDS).size).toBe(12);
    for (let n = 1; n <= 48; n++) {
      const t = taskFor(n);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer + 5))).toBe(false);
      expect(t.solution.de).not.toContain('undefined');
    }
  });
});
