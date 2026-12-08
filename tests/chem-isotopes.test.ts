import { describe, expect, it } from 'vitest';
import { averageAtomicMass, ELECTRON_MASS_U, elementByZ, ISOTOPES, isotopesOf, NEUTRON_MASS_U, nuclideStatus, PROTON_MASS_U, ATOMIC_MASS_UNIT } from '../src/sim-core/chem';

describe('Isotope (Kern)', () => {
  it('Z = 1 bis 20 vollständig, Häufigkeiten summieren sich zu 100 %', () => {
    for (let z = 1; z <= 20; z++) expect(isotopesOf(z).length, String(z)).toBeGreaterThan(0);
    for (const [z, iso] of Object.entries(ISOTOPES)) {
      const sum = iso.reduce((s, i) => s + i.abundance, 0);
      expect(sum, z).toBeCloseTo(100, 2);
      // Massenzahlen aufsteigend, Masse nahe der Massenzahl
      for (let k = 1; k < iso.length; k++) expect(iso[k]!.a).toBeGreaterThan(iso[k - 1]!.a);
      for (const i of iso) expect(Math.abs(i.mass - i.a), `${z}-${i.a}`).toBeLessThan(0.1);
    }
  });

  it('mittlere Atommasse stimmt mit der molaren Masse des Kerns überein', () => {
    for (const z of Object.keys(ISOTOPES).map(Number)) {
      const el = elementByZ(z)!;
      expect(Math.abs(averageAtomicMass(z)! - el.molarMass), el.symbol).toBeLessThan(0.012);
    }
  });

  it('Prüfwerte: Chlor 35,45 u, Kupfer 63,55 u, Magnesium 24,31 u, Bor 10,81 u', () => {
    expect(averageAtomicMass(17)!).toBeCloseTo(35.453, 2);
    expect(averageAtomicMass(29)!).toBeCloseTo(63.546, 2);
    expect(averageAtomicMass(12)!).toBeCloseTo(24.305, 2);
    expect(averageAtomicMass(5)!).toBeCloseTo(10.811, 2);
    expect(averageAtomicMass(92)!).toBeCloseTo(238.029, 2);
  });

  it('eigene Häufigkeiten: 50 : 50 bei Chlor ergibt 35,97 u', () => {
    expect(averageAtomicMass(17, [50, 50])!).toBeCloseTo(35.967, 3);
    expect(averageAtomicMass(17, [0, 0])).toBeNull();
    expect(averageAtomicMass(50)).toBeNull();
  });

  it('Status: stabil, radioaktiv, kommt nicht vor', () => {
    expect(nuclideStatus(6, 6)).toBe('stable');
    expect(nuclideStatus(6, 8)).toBe('radioactive');
    expect(nuclideStatus(1, 2)).toBe('radioactive');
    expect(nuclideStatus(6, 10)).toBe('unknown');
    expect(nuclideStatus(19, 21)).toBe('radioactive');
    expect(nuclideStatus(92, 143)).toBe('radioactive');
  });

  it('Teilchenmassen: Proton 1836-mal so schwer wie das Elektron', () => {
    expect(PROTON_MASS_U / ELECTRON_MASS_U).toBeCloseTo(1836.15, 1);
    expect(NEUTRON_MASS_U).toBeGreaterThan(PROTON_MASS_U);
    expect(PROTON_MASS_U * ATOMIC_MASS_UNIT).toBeCloseTo(1.67262e-27, 31);
  });
});
