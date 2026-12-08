import { describe, expect, it } from 'vitest';
import { bondAtomsOfKey, bondKey, bondLength, bondOrderOfKey, elementBySymbol, MEAN_BOND_ENTHALPY, MEAN_BOND_LENGTH } from '../src/sim-core/chem';

describe('Chemie-Kern: Bindungslängen (data/bond-lengths.ts)', () => {
  it('gleiche Schlüssel wie die mittleren Bindungsenthalpien', () => {
    expect(Object.keys(MEAN_BOND_LENGTH).sort()).toEqual(Object.keys(MEAN_BOND_ENTHALPY).sort());
  });

  it('Schlüssel bestehen aus zwei bekannten Elementen', () => {
    for (const key of Object.keys(MEAN_BOND_LENGTH)) {
      const [a, b] = bondAtomsOfKey(key);
      expect(elementBySymbol(a), key).toBeDefined();
      expect(elementBySymbol(b), key).toBeDefined();
    }
    expect(() => bondAtomsOfKey('C')).toThrow();
  });

  it('Prüfwerte aus dem Steckbrief (gerundet)', () => {
    expect(bondLength('H-H')).toBe(74);
    expect(bondLength('Cl-Cl')).toBe(199);
    expect(bondLength('H-Cl')).toBe(127);
    expect(bondLength('O=O')).toBe(121);
    expect(bondLength('N#N')).toBe(110);
    expect(bondLength('C-C')).toBe(154);
    expect(bondLength('C=C')).toBe(134);
    expect(bondLength('C#C')).toBe(120);
    expect(() => bondLength('X-Y')).toThrow();
  });

  it('Bindungsordnung aus dem Schlüssel', () => {
    expect(bondOrderOfKey('C-C')).toBe(1);
    expect(bondOrderOfKey('C=O')).toBe(2);
    expect(bondOrderOfKey('N#N')).toBe(3);
  });

  it('jeder Schlüssel aus bondKey (calc/hess.ts) hat eine Länge', () => {
    expect(bondLength(bondKey('H', 'O', 1))).toBe(96);
    expect(bondLength(bondKey('O', 'C', 2))).toBe(120);
    expect(bondLength(bondKey('N', 'N', 3))).toBe(110);
    expect(bondLength(bondKey('Cl', 'H', 1))).toBe(127);
  });

  it('mehr gemeinsame Elektronenpaare: kürzer und stärker (C–C, C=C, C≡C)', () => {
    const keys = ['C-C', 'C=C', 'C#C'];
    for (let i = 1; i < keys.length; i++) {
      expect(bondLength(keys[i]!)).toBeLessThan(bondLength(keys[i - 1]!));
      expect(MEAN_BOND_ENTHALPY[keys[i]!]!).toBeGreaterThan(MEAN_BOND_ENTHALPY[keys[i - 1]!]!);
    }
    // aber nicht doppelt bzw. dreifach so stark
    expect(MEAN_BOND_ENTHALPY['C=C']!).toBeLessThan(2 * MEAN_BOND_ENTHALPY['C-C']!);
    expect(MEAN_BOND_ENTHALPY['C#C']!).toBeLessThan(3 * MEAN_BOND_ENTHALPY['C-C']!);
    expect(bondLength('C-O')).toBeGreaterThan(bondLength('C=O'));
  });

  it('Halogene und Halogenwasserstoffe: Länge wächst mit der Periode', () => {
    const hal = ['F-F', 'Cl-Cl', 'Br-Br', 'I-I'].map(bondLength);
    const hx = ['H-F', 'H-Cl', 'H-Br', 'H-I'].map(bondLength);
    const cx = ['C-F', 'C-Cl', 'C-Br', 'C-I'].map(bondLength);
    for (const row of [hal, hx, cx]) for (let i = 1; i < row.length; i++) expect(row[i]!).toBeGreaterThan(row[i - 1]!);
    // Enthalpie der H–X-Bindung fällt mit der Länge
    const hxE = ['H-F', 'H-Cl', 'H-Br', 'H-I'].map((k) => MEAN_BOND_ENTHALPY[k]!);
    for (let i = 1; i < hxE.length; i++) expect(hxE[i]!).toBeLessThan(hxE[i - 1]!);
    // F–F ist die bekannte Ausnahme: kürzer als Cl–Cl, aber schwächer
    expect(MEAN_BOND_ENTHALPY['F-F']!).toBeLessThan(MEAN_BOND_ENTHALPY['Cl-Cl']!);
  });

  it('Einfachbindungen liegen nahe der Summe der Kovalenzradien (± 30 pm)', () => {
    for (const [key, len] of Object.entries(MEAN_BOND_LENGTH)) {
      if (bondOrderOfKey(key) !== 1) continue;
      const [a, b] = bondAtomsOfKey(key);
      const sum = elementBySymbol(a)!.radius! + elementBySymbol(b)!.radius!;
      expect(Math.abs(len - sum), key).toBeLessThanOrEqual(30);
    }
  });

  it('alle Werte im plausiblen Bereich (70 … 270 pm, ganze pm)', () => {
    for (const [key, len] of Object.entries(MEAN_BOND_LENGTH)) {
      expect(len, key).toBeGreaterThanOrEqual(70);
      expect(len, key).toBeLessThanOrEqual(270);
      expect(Number.isInteger(len), key).toBe(true);
    }
  });
});
