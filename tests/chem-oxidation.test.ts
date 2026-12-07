import { describe, expect, it } from 'vitest';
import {
  bondElectronsTo,
  cancelEquation,
  checkBalance,
  equationText,
  halfEquation,
  moleculeById,
  oxFraction,
  oxidationByRules,
  oxidationFromStructure,
  oxidationNumber,
  oxidationText,
  oxValue,
  parseEquation,
  redoxEquation,
  romanNumeral,
} from '../src/sim-core/chem';

const ox = (f: string, el: string) => {
  const v = oxidationNumber(f, el);
  return v ? oxValue(v) : null;
};

describe('Oxidationszahlen: Schreibweise', () => {
  it('römische Zahlen', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(romanNumeral)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']);
  });
  it('Text mit Vorzeichen, Brüche arabisch', () => {
    expect(oxidationText(7)).toBe('+VII');
    expect(oxidationText(-2)).toBe('−II');
    expect(oxidationText(0)).toBe('0');
    expect(oxidationText(-3, 'arabic')).toBe('−3');
    expect(oxidationText(oxFraction(8, 3))).toBe('+8/3');
    expect(oxidationText(oxFraction(-2, 4))).toBe('−1/2');
  });
});

describe('Oxidationszahlen nach Regeln', () => {
  it('Literaturwerte', () => {
    const cases: [string, string, number][] = [
      ['H2O', 'O', -2],
      ['H2O', 'H', 1],
      ['CO2', 'C', 4],
      ['CH4', 'C', -4],
      ['NH3', 'N', -3],
      ['NH4+', 'N', -3],
      ['NO3-', 'N', 5],
      ['HNO2', 'N', 3],
      ['NO2', 'N', 4],
      ['NO', 'N', 2],
      ['N2O', 'N', 1],
      ['H2SO4', 'S', 6],
      ['SO3^2-', 'S', 4],
      ['H2S', 'S', -2],
      ['KMnO4', 'Mn', 7],
      ['MnO4^2-', 'Mn', 6],
      ['MnO2', 'Mn', 4],
      ['K2Cr2O7', 'Cr', 6],
      ['CrO4^2-', 'Cr', 6],
      ['Fe2O3', 'Fe', 3],
      ['HClO4', 'Cl', 7],
      ['HClO', 'Cl', 1],
      ['NaClO3', 'Cl', 5],
      ['HCl', 'Cl', -1],
      ['NaCl', 'Cl', -1],
      ['CaCl2', 'Ca', 2],
      ['H2C2O4', 'C', 3],
      ['C2O4^2-', 'C', 3],
      ['CH3OH', 'C', -2],
      ['HCHO', 'C', 0],
      ['HCOOH', 'C', 2],
      ['Na2S2O3', 'S', 2],
      ['Al2O3', 'Al', 3],
      ['BrF3', 'Br', 3],
      ['ICl', 'I', 1],
      ['ICl', 'Cl', -1],
    ];
    for (const [f, el, v] of cases) expect(ox(f, el), `${el} in ${f}`).toBe(v);
  });

  it('Elemente und einatomige Ionen', () => {
    expect(oxidationByRules('O2').steps[0]!.rule).toBe('element');
    expect(ox('S8', 'S')).toBe(0);
    expect(oxidationByRules('Fe^3+').steps[0]!.rule).toBe('ion');
    expect(ox('Fe^3+', 'Fe')).toBe(3);
    expect(ox('Cl-', 'Cl')).toBe(-1);
  });

  it('Peroxid, Hyperoxid und OF2: Widerspruch, Sauerstoff aus der Summe', () => {
    const p = oxidationByRules('H2O2');
    expect(p.conflict?.element).toBe('O');
    expect(oxValue(p.conflict!.sumWithRule)).toBe(-2);
    expect(oxValue(p.values.O!)).toBe(-1);
    expect(oxValue(oxidationByRules('Na2O2').values.O!)).toBe(-1);
    const k = oxidationByRules('KO2');
    expect(k.values.O).toEqual(oxFraction(-1, 2));
    expect(k.average).toBe(true);
    expect(ox('OF2', 'O')).toBe(2);
    expect(oxidationByRules('OF2').conflict?.rule).toBe('oxygen');
  });

  it('Metallhydride: Wasserstoff −I', () => {
    expect(ox('NaH', 'H')).toBe(-1);
    expect(ox('CaH2', 'H')).toBe(-1);
    expect(ox('LiAlH4', 'H')).toBe(-1);
    expect(oxidationByRules('NaH').steps.find((s) => s.element === 'H')!.rule).toBe('hydride');
  });

  it('Mittelwerte und unbestimmte Teilchen', () => {
    const m = oxidationByRules('Fe3O4');
    expect(m.values.Fe).toEqual(oxFraction(8, 3));
    expect(m.average).toBe(true);
    expect(ox('C2H5OH', 'C')).toBe(-2);
    expect(ox('NH4NO3', 'N')).toBe(1);
    const u = oxidationByRules('FeS2');
    expect(u.ok).toBe(false);
    expect(u.unknown.sort()).toEqual(['Fe', 'S']);
    expect(oxidationNumber('FeS2', 'Fe')).toBeNull();
  });

  it('Summe der Oxidationszahlen = Ladung', () => {
    for (const f of ['KMnO4', 'SO4^2-', 'Cr2O7^2-', 'NH4+', 'H2O2', 'Fe3O4', 'OF2', 'H3PO4', 'HCO3-']) {
      const r = oxidationByRules(f);
      const sum = Object.entries(r.values).reduce((s, [el, v]) => s + oxValue(v) * r.formula.atoms[el]!, 0);
      expect(sum, f).toBeCloseTo(r.formula.charge, 9);
    }
  });

  it('Schritte: Regeln zuerst, Summe zuletzt', () => {
    const r = oxidationByRules('KMnO4');
    expect(r.steps.map((s) => s.rule)).toEqual(['alkali', 'oxygen', 'sum']);
    expect(r.steps.at(-1)!.element).toBe('Mn');
  });
});

describe('Oxidationszahlen aus der Struktur', () => {
  const values = (id: string) => oxidationFromStructure(moleculeById(id)!).map((a) => a.value);
  const carbon = (id: string) => {
    const mol = moleculeById(id)!;
    return oxidationFromStructure(mol)
      .map((a, i) => (mol.atoms[i]!.el === 'C' ? a.value : null))
      .filter((v) => v !== null);
  };

  it('Bindungselektronen gehen an den elektronegativeren Partner', () => {
    expect(bondElectronsTo('O', 'H', 1)).toBe(2);
    expect(bondElectronsTo('H', 'O', 1)).toBe(0);
    expect(bondElectronsTo('C', 'C', 2)).toBe(2);
    expect(bondElectronsTo('C', 'O', 2)).toBe(0);
  });

  it('Oxidationsreihe des Kohlenstoffs', () => {
    expect(carbon('methane')).toEqual([-4]);
    expect(carbon('methanol')).toEqual([-2]);
    expect(carbon('methanal')).toEqual([0]);
    expect(carbon('methanoic-acid')).toEqual([2]);
    expect(carbon('carbon-dioxide')).toEqual([4]);
  });

  it('Gleiche Elemente, verschiedene Zahlen', () => {
    expect(carbon('ethanol').sort((a, b) => a! - b!)).toEqual([-3, -1]);
    expect(carbon('ethanal').sort((a, b) => a! - b!)).toEqual([-3, 1]);
    expect(carbon('ethanoic-acid').sort((a, b) => a! - b!)).toEqual([-3, 3]);
  });

  it('Summe der Atome = Ladung; Mittelwert = Regelwert', () => {
    for (const id of ['water', 'ammonia', 'ammonium', 'hydroxide', 'oxonium', 'ethanol', 'propanone', 'chloromethane']) {
      const mol = moleculeById(id)!;
      const v = oxidationFromStructure(mol);
      const charge = mol.atoms.reduce((s, a) => s + (a.charge ?? 0), 0);
      expect(
        v.reduce((s, a) => s + a.value, 0),
        id,
      ).toBe(charge);
    }
    expect(values('water')).toContain(-2);
    expect(values('ammonium').filter((x) => x === -3)).toHaveLength(1);
  });

  it('Valenz − zugeordnet', () => {
    const w = oxidationFromStructure(moleculeById('water')!);
    const o = w.find((a) => a.valence === 6)!;
    expect(o.nonbonding).toBe(4);
    expect(o.fromBonds).toBe(4);
    expect(o.assigned).toBe(8);
  });
});

describe('Teilgleichungen', () => {
  const balanced = (eq: Parameters<typeof checkBalance>[0]) => checkBalance(eq).balanced;

  it('Permanganat sauer: 5 Elektronen, H⁺ und H₂O', () => {
    const h = halfEquation('MnO4-', 'Mn^2+', 'acidic');
    expect(h.kind).toBe('red');
    expect(h.element).toBe('Mn');
    expect(h.electrons).toBe(5);
    expect(h.steps.map((s) => s.kind)).toEqual(['start', 'atoms', 'electrons', 'charge', 'oxygen']);
    expect(balanced(h.eq)).toBe(true);
    expect(equationText(h.eq)).toBe('MnO₄⁻ + 5 e⁻ + 8 H⁺ → Mn²⁺ + 4 H₂O');
  });

  it('Permanganat alkalisch zu MnO2: 3 Elektronen', () => {
    const h = halfEquation('MnO4-', 'MnO2', 'basic');
    expect(h.electrons).toBe(3);
    expect(balanced(h.eq)).toBe(true);
  });

  it('Dichromat: zwei Cr-Atome, 6 Elektronen', () => {
    const h = halfEquation('Cr2O7^2-', 'Cr^3+', 'acidic');
    expect(h.eq.products[0]!.coefficient).toBe(2);
    expect(h.electrons).toBe(6);
    expect(balanced(h.eq)).toBe(true);
  });

  it('Oxidationen ohne Medium', () => {
    const z = halfEquation('Zn', 'Zn^2+', 'none');
    expect(z.kind).toBe('ox');
    expect(z.electrons).toBe(2);
    expect(balanced(z.eq)).toBe(true);
    const c = halfEquation('Cl2', 'Cl-', 'none');
    expect(c.kind).toBe('red');
    expect(c.electrons).toBe(2);
    expect(balanced(c.eq)).toBe(true);
  });

  it('Schmelze: O²⁻ gleicht Sauerstoff aus', () => {
    const a = halfEquation('Al', 'Al2O3', 'oxide');
    expect(a.electrons).toBe(6);
    expect(balanced(a.eq)).toBe(true);
  });

  it('Wasserstoffperoxid wird zu Wasser reduziert', () => {
    const h = halfEquation('H2O2', 'H2O', 'acidic');
    expect(h.element).toBe('O');
    expect(h.electrons).toBe(2);
    expect(balanced(h.eq)).toBe(true);
  });
});

describe('Redoxgleichungen', () => {
  const cases: { name: string; ox: [string, string]; red: [string, string]; medium: 'acidic' | 'basic' | 'oxide' | 'none'; expect: string }[] = [
    { name: 'Zn/Cu', ox: ['Zn', 'Zn^2+'], red: ['Cu^2+', 'Cu'], medium: 'none', expect: 'Zn + Cu^2+ -> Zn^2+ + Cu' },
    { name: 'Na/Cl2', ox: ['Na', 'Na+'], red: ['Cl2', 'Cl-'], medium: 'none', expect: '2 Na + Cl2 -> 2 Na+ + 2 Cl-' },
    { name: 'MnO4/Fe', ox: ['Fe^2+', 'Fe^3+'], red: ['MnO4-', 'Mn^2+'], medium: 'acidic', expect: '5 Fe^2+ + MnO4- + 8 H+ -> 5 Fe^3+ + Mn^2+ + 4 H2O' },
    { name: 'Cu/HNO3', ox: ['Cu', 'Cu^2+'], red: ['NO3-', 'NO'], medium: 'acidic', expect: '3 Cu + 2 NO3- + 8 H+ -> 3 Cu^2+ + 2 NO + 4 H2O' },
    { name: 'Cl2 alkalisch', ox: ['Cl2', 'ClO-'], red: ['Cl2', 'Cl-'], medium: 'basic', expect: 'Cl2 + 2 OH- -> ClO- + Cl- + H2O' },
    { name: 'Thermit', ox: ['Al', 'Al2O3'], red: ['Fe2O3', 'Fe'], medium: 'oxide', expect: '2 Al + Fe2O3 -> Al2O3 + 2 Fe' },
  ];

  for (const c of cases)
    it(c.name, () => {
      const r = redoxEquation(c.ox, c.red, c.medium);
      expect(checkBalance(r.eq).balanced).toBe(true);
      expect(r.ox.electrons * r.factorOx).toBe(r.red.electrons * r.factorRed);
      const want = parseEquation(c.expect);
      const norm = (terms: typeof want.reactants) =>
        terms
          .map((t) => `${t.coefficient} ${t.formula.source}`)
          .sort()
          .join(' + ');
      expect(norm(r.eq.reactants)).toBe(norm(want.reactants));
      expect(norm(r.eq.products)).toBe(norm(want.products));
      // keine Elektronen in der Gesamtgleichung
      expect([...r.eq.reactants, ...r.eq.products].some((t) => t.formula.electron)).toBe(false);
    });

  it('Elektronen stehen nach dem Addieren beidseitig, nach dem Kürzen nicht mehr', () => {
    const r = redoxEquation(['Fe^2+', 'Fe^3+'], ['MnO4-', 'Mn^2+'], 'acidic');
    expect(r.lcm).toBe(5);
    expect(r.summed.reactants.find((t) => t.formula.electron)?.coefficient).toBe(5);
    expect(r.summed.products.find((t) => t.formula.electron)?.coefficient).toBe(5);
  });

  it('Falsch herum angegebene Paare werden abgelehnt', () => {
    expect(() => redoxEquation(['MnO4-', 'Mn^2+'], ['Fe^2+', 'Fe^3+'], 'acidic')).toThrow();
  });

  it('cancelEquation streicht und kürzt', () => {
    const e = cancelEquation(parseEquation('4 H2O + 2 Cl2 + 2 H+ -> 2 H2O + 4 H+ + 2 Cl2O'));
    expect(equationText(e)).toBe('H₂O + Cl₂ → H⁺ + Cl₂O');
  });
});
