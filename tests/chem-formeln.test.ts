import { describe, expect, it } from 'vitest';
import { balance, checkBalance, equationText, formulaText, FormulaError, hillFormula, molarMass, parseEquation, parseFormula } from '../src/sim-core/chem';

describe('Chemie-Kern: Formeln lesen', () => {
  it('Elemente, Indizes, Klammern', () => {
    expect(parseFormula('H2O').atoms).toEqual({ H: 2, O: 1 });
    expect(parseFormula('C6H12O6').atoms).toEqual({ C: 6, H: 12, O: 6 });
    expect(parseFormula('Ca(OH)2').atoms).toEqual({ Ca: 1, O: 2, H: 2 });
    expect(parseFormula('Al2(SO4)3').atoms).toEqual({ Al: 2, S: 3, O: 12 });
    expect(parseFormula('(NH4)3PO4').atoms).toEqual({ N: 3, H: 12, P: 1, O: 4 });
    expect(parseFormula('CH3COOH').atoms).toEqual({ C: 2, H: 4, O: 2 });
    expect(parseFormula('CO').atoms).toEqual({ C: 1, O: 1 });
    expect(parseFormula('Co').atoms).toEqual({ Co: 1 });
  });

  it('Hydrate, Komplexe und Ladungen', () => {
    expect(parseFormula('CuSO4·5H2O').atoms).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(parseFormula('CuSO4*5H2O').atoms).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    const hexa = parseFormula('[Fe(CN)6]^4-');
    expect(hexa.atoms).toEqual({ Fe: 1, C: 6, N: 6 });
    expect(hexa.charge).toBe(-4);
    expect(parseFormula('SO4^2-').charge).toBe(-2);
    expect(parseFormula('Na+').charge).toBe(1);
    expect(parseFormula('Cl-').charge).toBe(-1);
    expect(parseFormula('Fe^3+').charge).toBe(3);
    expect(parseFormula('NH4+').atoms).toEqual({ N: 1, H: 4 });
    expect(parseFormula('MnO4^-').charge).toBe(-1);
  });

  it('Unicode-Schreibweise und Aggregatzustände', () => {
    const f = parseFormula('SO₄²⁻(aq)');
    expect(f.atoms).toEqual({ S: 1, O: 4 });
    expect(f.charge).toBe(-2);
    expect(f.state).toBe('aq');
    expect(parseFormula('H₂O(l)').state).toBe('l');
    expect(parseFormula('Fe³⁺').charge).toBe(3);
    expect(parseFormula('NaCl(s)').state).toBe('s');
    expect(parseFormula('CO2(g)').atoms).toEqual({ C: 1, O: 2 });
  });

  it('Elektron', () => {
    const e = parseFormula('e-');
    expect(e.electron).toBe(true);
    expect(e.charge).toBe(-1);
    expect(parseFormula('e⁻').electron).toBe(true);
  });

  it('verständliche Fehler', () => {
    const reason = (s: string) => {
      try {
        parseFormula(s);
      } catch (e) {
        expect(e).toBeInstanceOf(FormulaError);
        return (e as FormulaError).reason.de;
      }
      return 'kein Fehler';
    };
    expect(reason('Xx2')).toContain('Unbekanntes Element');
    expect(reason('Ca(OH2')).toContain('Klammer');
    expect(reason('CaOH)2')).toContain('Klammern');
    expect(reason('H0')).toContain('0');
    expect(reason('')).toContain('Leer');
    expect(reason('Na+Cl')).toContain('Ladung');
    expect(reason('h2o')).toContain('Unerwartetes Zeichen');
  });

  it('molare Masse wie im Tafelwerk', () => {
    expect(molarMass('H2O')).toBeCloseTo(18.015, 3);
    expect(molarMass('NaCl')).toBeCloseTo(58.44, 2);
    expect(molarMass('CO2')).toBeCloseTo(44.009, 3);
    expect(molarMass('C6H12O6')).toBeCloseTo(180.156, 2);
    expect(molarMass('H2SO4')).toBeCloseTo(98.07, 2);
    expect(molarMass('CaCO3')).toBeCloseTo(100.086, 2);
    expect(molarMass('CuSO4·5H2O')).toBeCloseTo(249.68, 1);
    expect(molarMass('NaOH')).toBeCloseTo(39.997, 2);
  });

  it('Hill-Formel und Unicode-Ausgabe', () => {
    expect(hillFormula('CH3COOH')).toBe('C2H4O2');
    expect(hillFormula('C2H5OH')).toBe('C2H6O');
    expect(hillFormula('H2SO4')).toBe('H2O4S');
    expect(formulaText('H2O')).toBe('H₂O');
    expect(formulaText('SO4^2-')).toBe('SO₄²⁻');
    expect(formulaText('Na+')).toBe('Na⁺');
    expect(formulaText('Ca(OH)2')).toBe('Ca(OH)₂');
    expect(formulaText('CuSO4·5H2O')).toBe('CuSO₄·5H₂O');
    expect(formulaText('Na2CO3·10H2O')).toBe('Na₂CO₃·10H₂O');
    expect(formulaText('[Fe(CN)6]^4-')).toBe('[Fe(CN)₆]⁴⁻');
    expect(formulaText('Fe^3+(aq)')).toBe('Fe³⁺(aq)');
    expect(formulaText('Fe^3+(aq)', { state: false })).toBe('Fe³⁺');
    expect(formulaText('e-')).toBe('e⁻');
  });
});

describe('Chemie-Kern: Gleichungen', () => {
  const balanced = (s: string) => equationText(balance(parseEquation(s)));

  it('Gleichungen lesen und Bilanz prüfen', () => {
    const eq = parseEquation('2 H2 + O2 -> 2 H2O');
    expect(eq.reactants.map((t) => t.coefficient)).toEqual([2, 1]);
    expect(checkBalance(eq).balanced).toBe(true);
    const bad = checkBalance(parseEquation('H2 + O2 -> H2O'));
    expect(bad.balanced).toBe(false);
    expect(bad.atomDifference).toEqual({ O: 1 });
    expect(parseEquation('N2 + 3 H2 <=> 2 NH3').arrow).toBe('⇌');
    expect(parseEquation('2H2+O2→2H2O').reactants).toHaveLength(2);
    expect(parseEquation('Na++Cl- -> NaCl').reactants.map((t) => t.formula.charge)).toEqual([1, -1]);
    expect(parseEquation('Na+(aq) + Cl-(aq) -> NaCl(s)').reactants.map((t) => t.formula.state)).toEqual(['aq', 'aq']);
    const ions = parseEquation('Ag+ + Cl- -> AgCl');
    expect(ions.reactants.map((t) => t.formula.charge)).toEqual([1, -1]);
    expect(checkBalance(ions).balanced).toBe(true);
    expect(checkBalance(parseEquation('Fe^3+ + e- -> Fe^2+')).balanced).toBe(true);
    expect(checkBalance(parseEquation('Fe^3+ -> Fe^2+')).chargeDifference).toBe(1);
  });

  it.each([
    ['H2 + O2 -> H2O', '2 H₂ + O₂ → 2 H₂O'],
    ['N2 + H2 <=> NH3', 'N₂ + 3 H₂ ⇌ 2 NH₃'],
    ['CH4 + O2 -> CO2 + H2O', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O'],
    ['C3H8 + O2 -> CO2 + H2O', 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O'],
    ['C8H18 + O2 -> CO2 + H2O', '2 C₈H₁₈ + 25 O₂ → 16 CO₂ + 18 H₂O'],
    ['C6H12O6 + O2 -> CO2 + H2O', 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O'],
    ['C2H5OH + O2 -> CO2 + H2O', 'C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O'],
    ['Na + Cl2 -> NaCl', '2 Na + Cl₂ → 2 NaCl'],
    ['Mg + O2 -> MgO', '2 Mg + O₂ → 2 MgO'],
    ['Al + O2 -> Al2O3', '4 Al + 3 O₂ → 2 Al₂O₃'],
    ['Fe + O2 -> Fe2O3', '4 Fe + 3 O₂ → 2 Fe₂O₃'],
    ['Fe2O3 + Al -> Fe + Al2O3', 'Fe₂O₃ + 2 Al → 2 Fe + Al₂O₃'],
    ['Fe2O3 + CO -> Fe + CO2', 'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂'],
    ['CuO + C -> Cu + CO2', '2 CuO + C → 2 Cu + CO₂'],
    ['Na + H2O -> NaOH + H2', '2 Na + 2 H₂O → 2 NaOH + H₂'],
    ['HCl + NaOH -> NaCl + H2O', 'HCl + NaOH → NaCl + H₂O'],
    ['H2SO4 + NaOH -> Na2SO4 + H2O', 'H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O'],
    ['H3PO4 + Ca(OH)2 -> Ca3(PO4)2 + H2O', '2 H₃PO₄ + 3 Ca(OH)₂ → Ca₃(PO₄)₂ + 6 H₂O'],
    ['CaCO3 + HCl -> CaCl2 + H2O + CO2', 'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂'],
    ['Zn + HCl -> ZnCl2 + H2', 'Zn + 2 HCl → ZnCl₂ + H₂'],
    ['KClO3 -> KCl + O2', '2 KClO₃ → 2 KCl + 3 O₂'],
    ['H2O2 -> H2O + O2', '2 H₂O₂ → 2 H₂O + O₂'],
    ['NH3 + O2 -> NO + H2O', '4 NH₃ + 5 O₂ → 4 NO + 6 H₂O'],
    ['NO2 + H2O -> HNO3 + NO', '3 NO₂ + H₂O → 2 HNO₃ + NO'],
    ['CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O', 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O'],
    ['CO2 + H2O -> C6H12O6 + O2', '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂'],
    ['Ag+ + Cl- -> AgCl', 'Ag⁺ + Cl⁻ → AgCl'],
    ['Ba^2+ + SO4^2- -> BaSO4', 'Ba²⁺ + SO₄²⁻ → BaSO₄'],
    ['Cu^2+ + Zn -> Cu + Zn^2+', 'Cu²⁺ + Zn → Cu + Zn²⁺'],
    ['Ag+ + Cu -> Ag + Cu^2+', '2 Ag⁺ + Cu → 2 Ag + Cu²⁺'],
    ['MnO4^- + Fe^2+ + H+ -> Mn^2+ + Fe^3+ + H2O', 'MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O'],
    ['Cr2O7^2- + Fe^2+ + H+ -> Cr^3+ + Fe^3+ + H2O', 'Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O'],
    ['MnO4^- + C2O4^2- + H+ -> Mn^2+ + CO2 + H2O', '2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O'],
    ['I2 + S2O3^2- -> I- + S4O6^2-', 'I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻'],
    ['Cu -> Cu^2+ + e-', 'Cu → Cu²⁺ + 2 e⁻'],
    ['O2 + H2O + e- -> OH-', 'O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻'],
    ['MnO4^- + H+ + e- -> Mn^2+ + H2O', 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O'],
    ['Pb + PbO2 + H2SO4 -> PbSO4 + H2O', 'Pb + PbO₂ + 2 H₂SO₄ → 2 PbSO₄ + 2 H₂O'],
    ['CuSO4·5H2O -> CuSO4 + H2O', 'CuSO₄·5H₂O → CuSO₄ + 5 H₂O'],
  ])('gleicht %s aus', (input, expected) => {
    const result = balance(parseEquation(input));
    expect(checkBalance(result).balanced).toBe(true);
    expect(equationText(result)).toBe(expected);
  });

  it('meldet unmögliche und mehrdeutige Gleichungen', () => {
    expect(() => balanced('H2 -> O2')).toThrow(FormulaError);
    expect(() => balanced('H2 + O2 -> H2O + H2O2')).toThrow(/ambiguous/);
    expect(() => balanced('H2O -> H2 + O2 + H2O2')).toThrow(/ambiguous/);
    expect(() => balanced('H2O + H2 -> O2')).toThrow(FormulaError);
  });
});
