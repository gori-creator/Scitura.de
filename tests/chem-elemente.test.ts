import { describe, expect, it } from 'vitest';
import {
  configurationText,
  elementBySymbol,
  elementByZ,
  ELEMENTS,
  mainGroup,
  shellOccupancy,
  valenceElectrons,
} from '../src/sim-core/chem';

const el = (s: string) => {
  const e = elementBySymbol(s);
  if (!e) throw new Error(s);
  return e;
};

describe('Chemie-Kern: Elementdaten', () => {
  it('enthält die Elemente 1 bis 118 lückenlos mit eindeutigen Symbolen', () => {
    expect(ELEMENTS).toHaveLength(118);
    ELEMENTS.forEach((e, i) => expect(e.z).toBe(i + 1));
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
    expect(elementByZ(118)?.symbol).toBe('Og');
    expect(elementByZ(118)?.group).toBe(18);
    expect(elementByZ(104)?.group).toBe(4);
    expect(elementByZ(103)?.group).toBeNull();
    expect(elementByZ(117)?.period).toBe(7);
    expect(ELEMENTS.filter((e) => e.radioactiveOnly).map((e) => e.symbol).slice(0, 3)).toEqual(['Tc', 'Pm', 'Po']);
    expect(ELEMENTS.slice(92).every((e) => e.radioactiveOnly)).toBe(true);
    expect(elementByZ(26)?.symbol).toBe('Fe');
    expect(elementBySymbol('fe')).toBeUndefined();
  });

  it('molare Massen wie im Tafelwerk', () => {
    expect(el('H').molarMass).toBeCloseTo(1.008, 3);
    expect(el('C').molarMass).toBeCloseTo(12.011, 3);
    expect(el('O').molarMass).toBeCloseTo(15.999, 3);
    expect(el('Na').molarMass).toBeCloseTo(22.99, 2);
    expect(el('Cl').molarMass).toBeCloseTo(35.45, 2);
    expect(el('Fe').molarMass).toBeCloseTo(55.845, 3);
    expect(el('Cu').molarMass).toBeCloseTo(63.546, 3);
    expect(el('U').molarMass).toBeCloseTo(238.03, 2);
    // molare Masse steigt fast immer mit Z; bekannte Ausnahmen Ar/K, Co/Ni, Te/I, Th/Pa
    // (nur bis Uran: danach Massenzahlen einzelner Isotope, die nicht geordnet sein müssen)
    const inversions = ELEMENTS.slice(1, 92)
      .filter((e, i) => e.molarMass < ELEMENTS[i]!.molarMass)
      .map((e) => e.symbol);
    expect(inversions).toEqual(['K', 'Ni', 'I', 'Pa']);
  });

  it('Elektronegativität nach Pauling', () => {
    expect(el('F').electronegativity).toBe(3.98);
    expect(el('O').electronegativity).toBe(3.44);
    expect(el('Cl').electronegativity).toBe(3.16);
    expect(el('C').electronegativity).toBe(2.55);
    expect(el('H').electronegativity).toBe(2.2);
    expect(el('Na').electronegativity).toBe(0.93);
    expect(el('Ne').electronegativity).toBeNull();
    // F ist das elektronegativste Element
    const max = Math.max(...ELEMENTS.map((e) => e.electronegativity ?? 0));
    expect(max).toBe(3.98);
  });

  it('Gruppe und Periode', () => {
    const gp = (s: string) => [el(s).group, el(s).period];
    expect(gp('H')).toEqual([1, 1]);
    expect(gp('He')).toEqual([18, 1]);
    expect(gp('B')).toEqual([13, 2]);
    expect(gp('Ne')).toEqual([18, 2]);
    expect(gp('Cl')).toEqual([17, 3]);
    expect(gp('K')).toEqual([1, 4]);
    expect(gp('Fe')).toEqual([8, 4]);
    expect(gp('Br')).toEqual([17, 4]);
    expect(gp('Ag')).toEqual([11, 5]);
    expect(gp('La')).toEqual([3, 6]);
    expect(gp('Ce')).toEqual([null, 6]);
    expect(gp('Hf')).toEqual([4, 6]);
    expect(gp('Pb')).toEqual([14, 6]);
    expect(gp('Rn')).toEqual([18, 6]);
    expect(gp('Ra')).toEqual([2, 7]);
    expect(gp('U')).toEqual([null, 7]);
  });

  it('Hauptgruppe und Valenzelektronen (Schulzählung)', () => {
    expect(mainGroup(el('Na'))).toBe(1);
    expect(mainGroup(el('Al'))).toBe(3);
    expect(mainGroup(el('O'))).toBe(6);
    expect(mainGroup(el('Fe'))).toBeNull();
    expect(valenceElectrons(el('He'))).toBe(2);
    expect(valenceElectrons(el('Cl'))).toBe(7);
    expect(valenceElectrons(el('Ar'))).toBe(8);
  });

  it('Schalenbesetzung und Elektronenkonfiguration', () => {
    expect(shellOccupancy(1)).toEqual([1]);
    expect(shellOccupancy(11)).toEqual([2, 8, 1]);
    expect(shellOccupancy(17)).toEqual([2, 8, 7]);
    expect(shellOccupancy(20)).toEqual([2, 8, 8, 2]);
    expect(shellOccupancy(26)).toEqual([2, 8, 14, 2]);
    expect(shellOccupancy(29)).toEqual([2, 8, 18, 1]);
    expect(shellOccupancy(35)).toEqual([2, 8, 18, 7]);
    expect(shellOccupancy(79)).toEqual([2, 8, 18, 32, 18, 1]);
    expect(configurationText(8)).toBe('1s² 2s² 2p⁴');
    expect(configurationText(24)).toBe('1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹');
    expect(configurationText(46)).toContain('4d¹⁰');
    expect(configurationText(46)).not.toContain('5s');
    for (const e of ELEMENTS) expect(shellOccupancy(e.z).reduce((a, b) => a + b, 0)).toBe(e.z);
  });

  it('Größen qualitativ richtig: Kation kleiner, Anion größer als das Atom', () => {
    for (const e of ELEMENTS) {
      for (const ion of e.ions) {
        if (ion.radius === undefined || e.radius === null) continue;
        if (ion.charge > 0) expect(ion.radius, `${e.symbol}${ion.charge}+`).toBeLessThan(e.radius);
        else expect(ion.radius, `${e.symbol}${ion.charge}`).toBeGreaterThan(e.radius);
      }
    }
    // Atomradius nimmt in der Periode ab und in der Gruppe zu
    expect(el('Li').radius!).toBeGreaterThan(el('F').radius!);
    expect(el('Cs').radius!).toBeGreaterThan(el('K').radius!);
  });

  it('Namen zweisprachig', () => {
    expect(el('Fe').name).toEqual({ de: 'Eisen', en: 'Iron' });
    expect(el('N').name.de).toBe('Stickstoff');
    for (const e of ELEMENTS) {
      expect(e.name.de.length).toBeGreaterThan(1);
      expect(e.name.en.length).toBeGreaterThan(1);
    }
  });
});
