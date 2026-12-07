/**
 * Chemie-Kern: Ionenleitfähigkeiten (Tabellenwerte gegen das CRC Handbook)
 * und Kohlrausch-Rechnung κ = Σ c · λ.
 */
import { describe, expect, it } from 'vitest';
import {
  conductance,
  conductivity,
  conductivityAt,
  conductivityContributions,
  ION_CONDUCTIVITY,
  ionConductivity,
  molarIonConductivity,
  parseFormula,
} from '../src/sim-core/chem';

describe('Chemie-Kern: Ionenleitfähigkeiten', () => {
  it('Lehrbuchwerte bei 25 °C (S·cm²/mol, je Äquivalent)', () => {
    const expected: Record<string, number> = {
      'H+': 349.65,
      'OH-': 198.0,
      'Na+': 50.08,
      'K+': 73.48,
      'Cl-': 76.31,
      'NO3-': 71.42,
      'CH3COO-': 40.9,
      'Ag+': 61.9,
      'Ba^2+': 63.6,
      'SO4^2-': 80.0,
    };
    for (const [ion, v] of Object.entries(expected)) expect(ionConductivity(ion)?.perEquivalent, ion).toBeCloseTo(v, 2);
  });

  it('molare Ionenleitfähigkeit = |z| · Äquivalentwert', () => {
    expect(molarIonConductivity('Ba^2+')).toBeCloseTo(127.2, 6);
    expect(molarIonConductivity('SO4^2-')).toBeCloseTo(160, 6);
    expect(molarIonConductivity('Na+')).toBeCloseTo(50.08, 6);
  });

  it('H₃O⁺ und OH⁻ leiten am besten (Grotthuss)', () => {
    const sorted = [...ION_CONDUCTIVITY].sort((a, b) => b.perEquivalent - a.perEquivalent);
    expect(sorted[0]!.ion).toBe('H+');
    expect(sorted[1]!.ion).toBe('OH-');
  });

  it('Ladungszahl passt zur Formel', () => {
    for (const x of ION_CONDUCTIVITY) {
      const f = parseFormula(x.ion);
      expect(f.charge, x.ion).toBe(x.z);
    }
  });

  it('jedes Ion hat einen deutschen und englischen Namen, keine doppelten Einträge', () => {
    const keys = new Set<string>();
    for (const x of ION_CONDUCTIVITY) {
      expect(x.name.de.length).toBeGreaterThan(3);
      expect(x.name.en.length).toBeGreaterThan(3);
      expect(keys.has(x.ion)).toBe(false);
      keys.add(x.ion);
    }
  });

  it('unbekanntes Ion: Fehler statt stiller Null', () => {
    expect(() => molarIonConductivity('Xy+')).toThrow();
    expect(ionConductivity('Xy+')).toBeUndefined();
  });
});

describe('Chemie-Kern: Kohlrausch', () => {
  it('Salzsäure 0,01 mol/L: κ = 0,01 · (349,65 + 76,31) mS/cm', () => {
    expect(
      conductivity([
        { ion: 'H+', c: 0.01 },
        { ion: 'Cl-', c: 0.01 },
      ]),
    ).toBeCloseTo(4.2596, 4);
  });

  it('Beiträge summieren sich zur Leitfähigkeit', () => {
    const ions = [
      { ion: 'Na+', c: 0.02 },
      { ion: 'Cl-', c: 0.01 },
      { ion: 'OH-', c: 0.01 },
    ];
    const parts = conductivityContributions(ions);
    expect(parts.reduce((a, b) => a + b, 0)).toBeCloseTo(conductivity(ions), 12);
    expect(parts[2]).toBeCloseTo(1.98, 6);
  });

  it('negative Konzentrationen zählen nicht', () => {
    expect(conductivity([{ ion: 'Na+', c: -1 }])).toBe(0);
  });

  it('Leitwert und Temperaturkorrektur', () => {
    expect(conductance(4, 0.5)).toBe(8);
    expect(conductivityAt(10, 25)).toBe(10);
    expect(conductivityAt(10, 35)).toBeCloseTo(12, 10);
  });
});
