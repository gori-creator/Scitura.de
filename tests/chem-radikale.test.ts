import { describe, expect, it } from 'vitest';
import {
  buildMolecule,
  checkBalance,
  electronSlots,
  elementCounts,
  equationText,
  formulaCounts,
  formulaText,
  isRadical,
  lonePairCount,
  lonePairs,
  moleculeById,
  parseEquation,
  parseFormula,
  radicalDirections,
  radicalElectrons,
} from '../src/sim-core/chem';

const mol = (id: string) => {
  const m = moleculeById(id);
  if (!m) throw new Error(id);
  return m;
};

describe('Chemie-Kern: Radikale im Formel-Werkzeug', () => {
  it('liest Radikalpunkte am Ende und am Anfang', () => {
    expect(parseFormula('Cl·').radical).toBe(1);
    expect(parseFormula('Cl·').atoms).toEqual({ Cl: 1 });
    expect(parseFormula('CH3·').atoms).toEqual({ C: 1, H: 3 });
    expect(parseFormula('·CH3').radical).toBe(1);
    expect(parseFormula('Cl•').radical).toBe(1);
    expect(parseFormula('CH₃·').radical).toBe(1);
    expect(parseFormula('Cl·(g)').state).toBe('g');
    // Radikal-Anion (Hyperoxid)
    const o2 = parseFormula('O2·-');
    expect(o2.radical).toBe(1);
    expect(o2.charge).toBe(-1);
  });

  it('Hydratpunkt bleibt Hydratpunkt, Nicht-Radikale ohne Feld', () => {
    const h = parseFormula('CuSO4·5H2O');
    expect(h.radical).toBeUndefined();
    expect(h.atoms.H).toBe(10);
    expect(parseFormula('CH4').radical).toBeUndefined();
  });

  it('Ausgabe mit Radikalpunkt', () => {
    expect(formulaText('CH3·')).toBe('CH₃·');
    expect(formulaText('Cl·')).toBe('Cl·');
    expect(formulaText('O2·-')).toBe('O₂·⁻');
  });

  it('Bilanz aller Schritte der radikalischen Substitution', () => {
    const steps = [
      'Cl2 -> 2 Cl·',
      'Cl· + CH4 -> HCl + CH3·',
      'CH3· + Cl2 -> CH3Cl + Cl·',
      '2 Cl· -> Cl2',
      '2 CH3· -> C2H6',
      'CH3· + Cl· -> CH3Cl',
      'Cl· + CH4 -> CH3Cl + H·',
      'Br· + CH4 -> HBr + CH3·',
      'Cl· + CH3Cl -> HCl + ·CH2Cl',
    ];
    for (const s of steps) expect(checkBalance(parseEquation(s)).balanced, s).toBe(true);
    expect(checkBalance(parseEquation('Cl· + CH4 -> HCl + CH4')).balanced).toBe(false);
    expect(equationText(parseEquation('Cl· + CH4 -> HCl + CH3·'))).toBe('Cl· + CH₄ → HCl + CH₃·');
  });
});

describe('Chemie-Kern: Radikale im Molekülmodell', () => {
  it('freie Elektronenpaare zählen das Einzelelektron mit', () => {
    expect(lonePairCount('Cl', 0, 0, 1)).toBe(3);
    expect(lonePairCount('C', 0, 3, 1)).toBe(0);
    expect(lonePairCount('O', 0, 1, 1)).toBe(2); // Hydroxyl-Radikal ·OH
    // ohne Radikal unverändert
    expect(lonePairCount('Cl', 0, 1)).toBe(3);
  });

  it('buildMolecule ergänzt bei Radikalen ein H weniger', () => {
    expect(elementCounts(mol('methyl-radical'))).toEqual({ C: 1, H: 3 });
    expect(elementCounts(mol('chlorine-atom'))).toEqual({ Cl: 1 });
    const oh = buildMolecule({ id: 'hydroxyl', name: { de: 'Hydroxyl-Radikal', en: 'Hydroxyl radical' }, formula: '·OH', atoms: [['O', 0, 0, { radical: 1 }]], bonds: [] });
    expect(elementCounts(oh)).toEqual({ O: 1, H: 1 });
    expect(lonePairs(oh)[0]).toBe(2);
  });

  it('Bibliothek: Formel passt zu den Atomen, Radikale erkannt', () => {
    for (const id of ['hydrogen-atom', 'chlorine-atom', 'bromine-atom', 'methyl-radical', 'propyl-radical', 'isopropyl-radical', 'tert-butyl-radical']) {
      const m = mol(id);
      expect(isRadical(m), id).toBe(true);
      expect(radicalElectrons(m).reduce((s, n) => s + n, 0), id).toBe(1);
      expect(elementCounts(m), id).toEqual(formulaCounts(m.formula));
    }
    for (const id of ['methane', 'chloromethane', 'dichloromethane', 'trichloromethane', 'tetrachloromethane', '2-methylpropane']) {
      expect(isRadical(mol(id)), id).toBe(false);
      expect(elementCounts(mol(id)), id).toEqual(formulaCounts(mol(id).formula));
    }
  });

  it('Radikalstelle: sekundär bzw. tertiär am mittleren C', () => {
    expect(radicalElectrons(mol('isopropyl-radical'))[1]).toBe(1);
    expect(radicalElectrons(mol('tert-butyl-radical'))[0]).toBe(1);
    expect(radicalElectrons(mol('propyl-radical'))[0]).toBe(1);
  });

  it('Richtung des Einzelelektrons: Cl· oben, Methyl-Radikal in der freien Lücke oben', () => {
    const cl = electronSlots(mol('chlorine-atom'), 0);
    expect(cl.radicals).toHaveLength(1);
    expect(cl.pairs).toHaveLength(3);
    expect(cl.radicals[0]).toBeCloseTo(-Math.PI / 2, 6);
    const me = radicalDirections(mol('methyl-radical'), 0);
    expect(me).toHaveLength(1);
    expect(Math.sin(me[0]!)).toBeCloseTo(-1, 6);
    // Nicht-Radikale: keine Einzelelektronen, Paare wie bisher
    expect(electronSlots(mol('water'), 0).radicals).toHaveLength(0);
    expect(electronSlots(mol('water'), 0).pairs).toHaveLength(2);
  });
});
