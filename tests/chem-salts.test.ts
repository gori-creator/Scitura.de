import { describe, expect, it } from 'vitest';
import { ANION_STEMS, elementBySymbol, molarMass, parseFormula, POLYATOMIC_IONS, SALT_MELTING_POINTS, saltCounts, saltFormula, saltMeltingPoint, saltName } from '../src/sim-core/chem';

describe('Kern: Salze', () => {
  it('Verhältnis aus den Ladungen (kleinste ganze Zahlen)', () => {
    expect(saltCounts(1, 1)).toEqual({ cations: 1, anions: 1 });
    expect(saltCounts(2, 1)).toEqual({ cations: 1, anions: 2 });
    expect(saltCounts(3, 2)).toEqual({ cations: 2, anions: 3 });
    expect(saltCounts(2, 2)).toEqual({ cations: 1, anions: 1 });
    expect(saltCounts(2, -3)).toEqual({ cations: 3, anions: 2 });
    expect(() => saltCounts(0, 1)).toThrow();
  });

  it('Formeln mit und ohne Klammern; parseFormula liest sie', () => {
    expect(saltFormula('Al', 2, 'O', 3)).toBe('Al2O3');
    expect(saltFormula('Ca', 3, 'PO4', 2)).toBe('Ca3(PO4)2');
    expect(saltFormula('NH4', 2, 'SO4', 1)).toBe('(NH4)2SO4');
    expect(saltFormula('Na', 1, 'OH', 1)).toBe('NaOH');
    expect(molarMass('Ca3(PO4)2')).toBeCloseTo(310.18, 1);
    expect(parseFormula('(NH4)2SO4').atoms).toEqual({ N: 2, H: 8, S: 1, O: 4 });
  });

  it('Namen', () => {
    expect(saltName('Na', 'Cl')).toEqual({ de: 'Natriumchlorid', en: 'sodium chloride' });
    expect(saltName('Al', 'O')).toEqual({ de: 'Aluminiumoxid', en: 'aluminium oxide' });
    expect(saltName('NH4', 'SO4')).toEqual({ de: 'Ammoniumsulfat', en: 'ammonium sulfate' });
    expect(saltName('Ca', 'PO4')!.de).toBe('Calciumphosphat');
    expect(saltName('Xx', 'Cl')).toBeNull();
  });

  it('Schmelztemperaturen: Formel passt zu den Ladungen, Elemente existieren', () => {
    expect(SALT_MELTING_POINTS.length).toBeGreaterThanOrEqual(12);
    for (const s of SALT_MELTING_POINTS) {
      expect(elementBySymbol(s.cation), s.formula).toBeDefined();
      expect(elementBySymbol(s.anion), s.formula).toBeDefined();
      const n = saltCounts(s.cationCharge, s.anionCharge);
      expect(saltFormula(s.cation, n.cations, s.anion, n.anions), s.formula).toBe(s.formula);
      expect(s.meltingPoint).toBeGreaterThan(500);
      expect(s.meltingPoint).toBeLessThan(3000);
    }
    expect(saltMeltingPoint('NaCl')!.meltingPoint).toBe(801);
    // höhere Ladung → höhere Schmelztemperatur
    expect(saltMeltingPoint('MgO')!.meltingPoint).toBeGreaterThan(3 * saltMeltingPoint('NaCl')!.meltingPoint);
    // kleinere Anionen → höher (Natriumhalogenide)
    const na = ['NaF', 'NaCl', 'NaBr', 'NaI'].map((f) => saltMeltingPoint(f)!.meltingPoint);
    for (let i = 1; i < na.length; i++) expect(na[i]!).toBeLessThan(na[i - 1]!);
  });

  it('zusammengesetzte Ionen und Anionennamen', () => {
    expect(POLYATOMIC_IONS.map((p) => p.charge)).toEqual([1, -1, -1, -2, -2, -3]);
    for (const p of POLYATOMIC_IONS) expect(() => parseFormula(p.formula), p.formula).not.toThrow();
    for (const s of Object.keys(ANION_STEMS)) expect(elementBySymbol(s), s).toBeDefined();
  });
});
