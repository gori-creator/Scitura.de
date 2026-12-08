import { describe, expect, it } from 'vitest';
import { elementProperties, ionizationComplete, ionizationJump, ionizationSum, shellOccupancy, successiveIonization } from '../src/sim-core/chem';

describe('Aufeinanderfolgende Ionisierungsenergien', () => {
  it('Z = 1 bis 13 vollständig, 14 bis 20 bis zum ersten Sprung', () => {
    for (let z = 1; z <= 13; z++) expect(ionizationComplete(z), String(z)).toBe(true);
    for (let z = 14; z <= 20; z++) {
      expect(ionizationComplete(z), String(z)).toBe(false);
      expect(successiveIonization(z).length).toBeGreaterThanOrEqual(2);
    }
    expect(successiveIonization(99)).toEqual([]);
  });

  it('erste Werte passen zu den Elementeigenschaften (NIST)', () => {
    for (let z = 1; z <= 20; z++) {
      const nist = elementProperties(z)!.ionization!;
      expect(Math.abs(successiveIonization(z)[0]! - nist) / nist, String(z)).toBeLessThan(0.01);
    }
  });

  it('jede Energie ist größer als die vorige', () => {
    for (let z = 1; z <= 20; z++) {
      const ie = successiveIonization(z);
      for (let i = 1; i < ie.length; i++) expect(ie[i]!, `${z}/${i}`).toBeGreaterThan(ie[i - 1]!);
    }
  });

  it('letztes Elektron wie im Wasserstoff: 1312 kJ/mol · Z²', () => {
    for (let z = 1; z <= 13; z++) {
      const last = successiveIonization(z).at(-1)!;
      expect(Math.abs(last - 1312 * z * z) / (1312 * z * z), String(z)).toBeLessThan(0.01);
    }
  });

  it('der Sprung liegt hinter den Außenelektronen', () => {
    expect(ionizationJump(1)).toBeNull();
    expect(ionizationJump(2)).toBeNull();
    for (let z = 3; z <= 20; z++) {
      const outer = shellOccupancy(z).at(-1)!;
      expect(ionizationJump(z), String(z)).toBe(outer + 1);
    }
  });

  it('Prüfwerte und Summen', () => {
    expect(successiveIonization(11).slice(0, 2)).toEqual([495.8, 4562]);
    expect(successiveIonization(12).slice(0, 3)).toEqual([737.7, 1450.7, 7732.7]);
    expect(successiveIonization(13)[3]).toBe(11577);
    expect(ionizationSum(12, 2)).toBeCloseTo(2188.4, 6);
    expect(ionizationSum(12, 0)).toBe(0);
    expect(ionizationSum(19, 5)).toBeNull();
  });
});
