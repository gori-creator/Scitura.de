import { describe, expect, it } from 'vitest';
import {
  ACIDS,
  checkBalance,
  FARADAY,
  GAS_CONSTANT,
  HALF_CELLS,
  halfCellById,
  INDICATORS,
  indicatorBaseFraction,
  molarVolume,
  parseEquation,
  parseFormula,
  pKw,
  SOLUBILITY,
  solubilityInWater,
  THERMO,
} from '../src/sim-core/chem';

describe('Chemie-Kern: Konstanten', () => {
  it('CODATA-Werte', () => {
    expect(GAS_CONSTANT).toBeCloseTo(8.314, 3);
    expect(FARADAY).toBeCloseTo(96485, 0);
    expect(molarVolume()).toBeCloseTo(22.414, 2);
    expect(molarVolume(298.15, 100000)).toBeCloseTo(24.79, 2);
  });
});

describe('Chemie-Kern: Säuretabelle', () => {
  it('mindestens 30 Säuren, Formeln lesbar, Ladung passt, pKs aufsteigend', () => {
    expect(ACIDS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(ACIDS.map((a) => a.id)).size).toBe(ACIDS.length);
    for (const a of ACIDS) {
      expect(parseFormula(a.formula).charge, a.id).toBe(a.charge);
      for (let i = 1; i < a.pKa.length; i++) expect(a.pKa[i]!, a.id).toBeGreaterThan(a.pKa[i - 1]!);
    }
  });

  it('Stichproben gegen Lehrbuchwerte', () => {
    const pk = (id: string) => ACIDS.find((a) => a.id === id)!.pKa;
    expect(pk('acetic')).toEqual([4.75]);
    expect(pk('nh4')).toEqual([9.25]);
    expect(pk('h3po4')).toEqual([2.16, 7.21, 12.32]);
    expect(pk('h2co3')).toEqual([6.35, 10.33]);
    expect(pk('hf')[0]).toBeCloseTo(3.2, 2);
  });

  it('pKw: 14,0 bei 25 °C, sinkt mit der Temperatur', () => {
    expect(pKw(25)).toBe(13.995);
    expect(pKw(0)).toBeCloseTo(14.94, 2);
    expect(pKw(37)).toBeGreaterThan(13.53);
    expect(pKw(37)).toBeLessThan(13.84);
    expect(pKw(100)).toBeCloseTo(12.27, 1);
  });
});

describe('Chemie-Kern: Spannungsreihe', () => {
  it('mindestens 40 Halbzellen, alle ausgeglichen, z passt, aufsteigend sortiert', () => {
    expect(HALF_CELLS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(HALF_CELLS.map((c) => c.id)).size).toBe(HALF_CELLS.length);
    for (const c of HALF_CELLS) {
      const eq = parseEquation(c.equation);
      expect(checkBalance(eq).balanced, c.equation).toBe(true);
      const electrons = eq.reactants.filter((t) => t.formula.electron).reduce((n, t) => n + t.coefficient, 0);
      expect(electrons, c.id).toBe(c.z);
    }
    for (let i = 1; i < HALF_CELLS.length; i++) expect(HALF_CELLS[i]!.E0).toBeGreaterThanOrEqual(HALF_CELLS[i - 1]!.E0);
  });

  it('Stichproben gegen das Tafelwerk', () => {
    expect(halfCellById('h')!.E0).toBe(0);
    expect(halfCellById('zn')!.E0).toBe(-0.76);
    expect(halfCellById('cu')!.E0).toBe(0.34);
    expect(halfCellById('ag')!.E0).toBe(0.8);
    expect(halfCellById('cl2')!.E0).toBe(1.36);
    expect(halfCellById('mno4')!.z).toBe(5);
    // Daniell-Element: 1,10 V
    expect(halfCellById('cu')!.E0 - halfCellById('zn')!.E0).toBeCloseTo(1.1, 2);
  });
});

describe('Chemie-Kern: Thermodynamik-Tabelle', () => {
  const get = (s: string) => {
    const d = THERMO.find((x) => x.species === s);
    if (!d) throw new Error(s);
    return d;
  };

  it('mindestens 60 Stoffe, lesbar, Zustand angegeben, eindeutig', () => {
    expect(THERMO.length).toBeGreaterThanOrEqual(60);
    expect(new Set(THERMO.map((x) => x.species)).size).toBe(THERMO.length);
    for (const x of THERMO) expect(parseFormula(x.species).state, x.species).toBeDefined();
  });

  // Elemente, die nicht im Standardzustand stehen (andere Modifikation oder anderer Aggregatzustand)
  const NOT_STANDARD_STATE = ['O3(g)', 'Br2(g)', 'I2(g)'];
  it('Elemente im Standardzustand haben ΔfH° = 0, Entropien von Reinstoffen positiv', () => {
    for (const x of THERMO) {
      const f = parseFormula(x.species);
      if (Object.keys(f.atoms).length === 1 && f.charge === 0 && !NOT_STANDARD_STATE.includes(x.species)) expect(x.dHf, x.species).toBe(0);
      if (f.state !== 'aq') expect(x.S, x.species).toBeGreaterThan(0);
    }
  });

  it('Lehrbuchwerte', () => {
    expect(get('H2O(l)').dHf).toBeCloseTo(-285.8, 1);
    expect(get('CO2(g)').dHf).toBeCloseTo(-393.5, 1);
    // Verdampfungsenthalpie Wasser ≈ 44 kJ/mol
    expect(get('H2O(g)').dHf - get('H2O(l)').dHf).toBeCloseTo(44.0, 0);
    // Verbrennung von Methan ≈ −890 kJ/mol
    const combustion = get('CO2(g)').dHf + 2 * get('H2O(l)').dHf - get('CH4(g)').dHf;
    expect(combustion).toBeCloseTo(-890.3, 0);
  });
});

describe('Chemie-Kern: Indikatoren und Löslichkeit', () => {
  it('pKs liegt im Umschlagbereich, Anteil 50 % bei pH = pKs', () => {
    for (const ind of INDICATORS) {
      expect(ind.pKa, ind.id).toBeGreaterThan(ind.range[0]);
      expect(ind.pKa, ind.id).toBeLessThan(ind.range[1]);
      expect(indicatorBaseFraction(ind, ind.pKa)).toBeCloseTo(0.5, 10);
    }
  });

  it('Löslichkeitsprodukte: Formeln passen, Sättigungskonzentrationen', () => {
    expect(SOLUBILITY.length).toBeGreaterThanOrEqual(20);
    for (const s of SOLUBILITY) {
      const salt = parseFormula(s.formula);
      const cat = parseFormula(s.cation.formula);
      const an = parseFormula(s.anion.formula);
      expect(cat.charge * s.cation.count + an.charge * s.anion.count, s.formula).toBe(0);
      const atoms: Record<string, number> = {};
      for (const [f, n] of [[cat, s.cation.count], [an, s.anion.count]] as const)
        for (const [el, k] of Object.entries(f.atoms)) atoms[el] = (atoms[el] ?? 0) + k * n;
      expect(atoms, s.formula).toEqual(salt.atoms);
    }
    const agcl = SOLUBILITY.find((s) => s.formula === 'AgCl')!;
    expect(solubilityInWater(agcl)).toBeCloseTo(1.33e-5, 7);
    const caf2 = SOLUBILITY.find((s) => s.formula === 'CaF2')!;
    expect(solubilityInWater(caf2)).toBeCloseTo(2.05e-4, 6);
  });
});
