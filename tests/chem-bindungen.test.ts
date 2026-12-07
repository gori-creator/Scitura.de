import { describe, expect, it } from 'vitest';
import {
  BOND_DISSOCIATION,
  bondDissociationEnthalpy,
  MEAN_BOND_ENTHALPY,
  photonEnergyKJPerMol,
  photonWavelengthNm,
  PLANCK,
  SPEED_OF_LIGHT,
  THERMO,
} from '../src/sim-core/chem';

const dHf = (s: string) => {
  const x = THERMO.find((e) => e.species === s);
  if (!x) throw new Error(s);
  return x.dHf;
};
const bde = bondDissociationEnthalpy;

describe('Chemie-Kern: Konstanten h und c', () => {
  it('exakte SI-Werte', () => {
    expect(PLANCK).toBe(6.62607015e-34);
    expect(SPEED_OF_LIGHT).toBe(299792458);
  });
  it('Grenzwellenlänge aus der Bindungsenthalpie', () => {
    expect(photonWavelengthNm(242.6)).toBeCloseTo(493.1, 1); // Cl–Cl
    expect(photonWavelengthNm(192.8)).toBeCloseTo(620.5, 1); // Br–Br
    expect(photonWavelengthNm(439.3)).toBeCloseTo(272.3, 1); // C–H in Methan
    expect(photonEnergyKJPerMol(photonWavelengthNm(300))).toBeCloseTo(300, 9);
    // Lehrbuchwert: 1 mol Photonen bei 500 nm ≈ 239 kJ
    expect(photonEnergyKJPerMol(500)).toBeCloseTo(239.3, 1);
  });
});

describe('Chemie-Kern: Bindungsdissoziationsenthalpien', () => {
  it('eindeutige Schlüssel, positive Werte', () => {
    expect(new Set(BOND_DISSOCIATION.map((b) => b.id)).size).toBe(BOND_DISSOCIATION.length);
    for (const b of BOND_DISSOCIATION) expect(b.dH, b.id).toBeGreaterThan(100);
    expect(() => bde('X-Y')).toThrow();
  });
  it('Lehrbuchwerte (Blanksby/Ellison, CRC)', () => {
    expect(bde('CH3-H')).toBeCloseTo(439.3, 1);
    expect(bde('Cl-Cl')).toBeCloseTo(242.6, 1);
    expect(bde('H-Cl')).toBeCloseTo(431.4, 1);
    expect(bde('CH3-Cl')).toBeCloseTo(350.2, 1);
    expect(bde('H-H')).toBeCloseTo(436.0, 1);
  });
  it('Reihen: Halogene, C–H primär > sekundär > tertiär', () => {
    expect(bde('Cl-Cl')).toBeGreaterThan(bde('Br-Br'));
    expect(bde('Br-Br')).toBeGreaterThan(bde('F-F'));
    expect(bde('H-F')).toBeGreaterThan(bde('H-Cl'));
    expect(bde('H-Cl')).toBeGreaterThan(bde('H-Br'));
    expect(bde('H-Br')).toBeGreaterThan(bde('H-I'));
    expect(bde('nC3H7-H')).toBeGreaterThan(bde('iC3H7-H'));
    expect(bde('iC3H7-H')).toBeGreaterThan(bde('tC4H9-H'));
  });
  it('passt zu den Bildungsenthalpien (Satz von Hess, < 1 kJ/mol)', () => {
    // CH4 + Cl2 → CH3Cl + HCl
    const viaBonds = bde('CH3-H') + bde('Cl-Cl') - bde('CH3-Cl') - bde('H-Cl');
    const viaHf = dHf('CH3Cl(g)') + dHf('HCl(g)') - dHf('CH4(g)') - dHf('Cl2(g)');
    expect(viaBonds).toBeCloseTo(-99.7, 1);
    expect(Math.abs(viaBonds - viaHf)).toBeLessThan(1);
    // CH4 + Br2(g) → CH3Br + HBr
    const brBonds = bde('CH3-H') + bde('Br-Br') - bde('CH3-Br') - bde('H-Br');
    const brHf = dHf('CH3Br(g)') + dHf('HBr(g)') - dHf('CH4(g)') - dHf('Br2(g)');
    expect(brBonds).toBeCloseTo(-28.3, 1);
    expect(Math.abs(brBonds - brHf)).toBeLessThan(1);
    // H2 + Cl2 → 2 HCl: 436,0 + 242,6 − 2·431,4 = −184,2; aus ΔfH 2·(−92,3) = −184,6
    expect(bde('H-H') + bde('Cl-Cl') - 2 * bde('H-Cl')).toBeCloseTo(2 * dHf('HCl(g)'), 0);
  });
  it('mittlere Bindungsenthalpien (Atkins)', () => {
    expect(MEAN_BOND_ENTHALPY['C-H']).toBe(412);
    expect(MEAN_BOND_ENTHALPY['C=C']!).toBeLessThan(2 * MEAN_BOND_ENTHALPY['C-C']!);
    expect(MEAN_BOND_ENTHALPY['C#C']).toBe(837);
  });
});

describe('Chemie-Kern: neue Stoffdaten (CRC)', () => {
  it('Halogenmethane und Halogenwasserstoffe', () => {
    expect(dHf('CH3Cl(g)')).toBeCloseTo(-81.9, 1);
    expect(dHf('HBr(g)')).toBeCloseTo(-36.3, 1);
    expect(dHf('HI(g)')).toBeCloseTo(26.5, 1);
    // Verdampfungsenthalpie Brom ≈ 30,9 kJ/mol, Sublimation Iod ≈ 62,4 kJ/mol
    expect(dHf('Br2(g)') - dHf('Br2(l)')).toBeCloseTo(30.9, 1);
    expect(dHf('I2(g)') - dHf('I2(s)')).toBeCloseTo(62.4, 1);
    // 2-Methylpropan stabiler als Butan (Verzweigung)
    expect(dHf('CH(CH3)3(g)')).toBeLessThan(dHf('C4H10(g)'));
  });
});

describe('Chemie-Kern: Stoffdaten für Additionen an Ethen (CRC)', () => {
  it('Hydrierung, Hydratisierung und HCl-Addition über Bildungsenthalpien', () => {
    // C2H4 + H2 → C2H6: −84,0 − 52,4 = −136,4 kJ/mol
    expect(dHf('C2H6(g)') - dHf('C2H4(g)') - dHf('H2(g)')).toBeCloseTo(-136.4, 1);
    // C2H4 + H2O(g) → C2H5OH(g): −234,8 − 52,4 + 241,8 = −45,4 kJ/mol
    expect(dHf('C2H5OH(g)') - dHf('C2H4(g)') - dHf('H2O(g)')).toBeCloseTo(-45.4, 1);
    // C2H4 + HCl → C2H5Cl: −112,1 − 52,4 + 92,3 = −72,2 kJ/mol
    expect(dHf('C2H5Cl(g)') - dHf('C2H4(g)') - dHf('HCl(g)')).toBeCloseTo(-72.2, 1);
    // Verdampfungsenthalpie Ethanol ≈ 42,8 kJ/mol
    expect(dHf('C2H5OH(g)') - dHf('C2H5OH(l)')).toBeCloseTo(42.8, 1);
    // Propen stabiler als Ethen je Formeleinheit (Alkylgruppe)
    expect(dHf('C3H6(g)')).toBeLessThan(dHf('C2H4(g)'));
  });
});
