import { describe, expect, it } from 'vitest';
import {
  ACID_CORROSION,
  anodeMass,
  contactPair,
  CORROSION_METALS,
  corrosionEnvironment,
  corrosionMetal,
  currentDensityForRate,
  dissolvedMass,
  ENVIRONMENTS,
  hydrogenPotential,
  layerLifetime,
  metalPotential,
  OXYGEN_CORROSION,
  oxygenPotential,
  parseEquation,
  penetrationRate,
  protectionCurrent,
  RUST,
  rustFromIron,
  theoreticalCapacity,
  molarMass,
} from '../src/sim-core/chem';

/** Atome und Ladung einer Gleichungsseite zählen. */
function balance(eq: string) {
  const e = parseEquation(eq);
  const side = (terms: typeof e.reactants) => {
    const atoms: Record<string, number> = {};
    let charge = 0;
    for (const t of terms) {
      if (t.formula.electron) {
        charge -= t.coefficient;
        continue;
      }
      for (const [el, n] of Object.entries(t.formula.atoms)) atoms[el] = (atoms[el] ?? 0) + n * t.coefficient;
      charge += (t.formula.charge ?? 0) * t.coefficient;
    }
    return { atoms, charge };
  };
  return { left: side(e.reactants), right: side(e.products) };
}

describe('Kern Korrosion: Daten', () => {
  it('Metalle nach der Spannungsreihe sortiert, Potenziale aus HALF_CELLS', () => {
    const E = CORROSION_METALS.map((x) => x.E0);
    expect([...E].sort((a, b) => a - b)).toEqual(E);
    expect(corrosionMetal('fe').E0).toBe(-0.45);
    expect(corrosionMetal('zn').E0).toBe(-0.76);
    expect(corrosionMetal('mg').E0).toBe(-2.37);
    expect(corrosionMetal('al').z).toBe(3);
    expect(corrosionMetal('gibt-es-nicht').id).toBe('fe');
  });

  it('Molmassen passen zur Formel', () => {
    for (const x of CORROSION_METALS) expect(x.molarMass, x.id).toBeCloseTo(molarMass(x.symbol), 1);
    expect(RUST.molarMass).toBeCloseTo(molarMass('FeO(OH)'), 1);
  });

  it('nur Aluminium ist passiv; Opferanoden-Metalle haben eine praktische Ladung', () => {
    expect(CORROSION_METALS.filter((x) => x.passive).map((x) => x.id)).toEqual(['al']);
    for (const id of ['zn', 'mg', 'al']) expect(corrosionMetal(id).anodeCapacity, id).toBeGreaterThan(0);
    expect(corrosionMetal('cu').anodeCapacity).toBeUndefined();
  });

  it('Umgebungen: Meerwasser greift Stahl am stärksten an, Zink immer langsamer als Stahl', () => {
    const max = ENVIRONMENTS.reduce((a, b) => (b.steel > a.steel ? b : a));
    expect(max.id).toBe('seawater');
    for (const e of ENVIRONMENTS) expect(e.zinc, e.id).toBeLessThan(e.steel);
    expect(corrosionEnvironment('x').id).toBe('seawater');
    expect(ENVIRONMENTS.filter((e) => e.immersed).map((e) => e.id)).toEqual(['seawater', 'soil']);
  });

  it('Teilgleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const eq of [OXYGEN_CORROSION.anode, OXYGEN_CORROSION.cathode, OXYGEN_CORROSION.overall, ...OXYGEN_CORROSION.follow, ACID_CORROSION.cathode, ACID_CORROSION.overall]) {
      const b = balance(eq);
      expect(b.left, eq).toEqual(b.right);
    }
  });

  it('Gesamtgleichung = Teilgleichungen: 4 Fe geben 8 e⁻ ab, 2 O₂ nehmen 8 e⁻ auf, 1 O₂ oxidiert Fe(OH)₂', () => {
    // 4·(Fe → Fe²⁺ + 2e⁻) + 2·(O₂ + 2H₂O + 4e⁻ → 4OH⁻) + 4·(Fe²⁺ + 2OH⁻ → Fe(OH)₂) + (4Fe(OH)₂ + O₂ → 4FeO(OH) + 2H₂O)
    const O2 = 2 + 1;
    const H2O = 2 * 2 - 2;
    expect(O2).toBe(3);
    expect(H2O).toBe(2);
    expect(OXYGEN_CORROSION.overall).toBe('4 Fe + 3 O2 + 2 H2O -> 4 FeO(OH)');
  });
});

describe('Kern Korrosion: Rechnung', () => {
  it('Kontaktpaare nach der Spannungsreihe', () => {
    const fecu = contactPair('fe', 'cu');
    expect(fecu.anode.id).toBe('fe');
    expect(fecu.voltage).toBeCloseTo(0.79, 6);
    const fezn = contactPair('fe', 'zn');
    expect(fezn.anode.id).toBe('zn');
    expect(fezn.voltage).toBeCloseTo(0.31, 6);
    expect(contactPair('sn', 'fe').anode.id).toBe('fe');
    expect(contactPair('sn', 'fe').voltage).toBeCloseTo(0.31, 6);
    expect(contactPair('mg', 'fe').voltage).toBeCloseTo(1.92, 6);
    expect(contactPair('al', 'cu').voltage).toBeCloseTo(2.0, 6);
    expect(contactPair('fe', 'fe').same).toBe(true);
    expect(contactPair('fe', 'fe').voltage).toBe(0);
  });

  it('Abtrag bei 1 µA/cm²: Fe 11,6, Zn 15,0, Mg 22,9, Al 10,9 µm pro Jahr', () => {
    expect(penetrationRate('fe', 1e-6)).toBeCloseTo(11.6, 1);
    expect(penetrationRate('zn', 1e-6)).toBeCloseTo(15.0, 1);
    expect(penetrationRate('mg', 1e-6)).toBeCloseTo(22.9, 1);
    expect(penetrationRate('al', 1e-6)).toBeCloseTo(10.9, 1);
    expect(currentDensityForRate('fe', 116)).toBeCloseTo(1e-5, 7);
  });

  it('aufgelöste Masse nach Faraday', () => {
    // 1 A, 1 h, Eisen: 3600/(2·96485)·55,845 = 1,042 g
    expect(dissolvedMass('fe', 1, 3600)).toBeCloseTo(1.042, 3);
    expect(dissolvedMass('al', 1, 3600)).toBeCloseTo(0.3356, 3);
  });

  it('Ladung je kg: Zn 820, Mg 2205, Al 2980 Ah/kg', () => {
    expect(theoreticalCapacity('zn')).toBeCloseTo(820, -1);
    expect(theoreticalCapacity('mg')).toBeCloseTo(2205, -1);
    expect(theoreticalCapacity('al')).toBeCloseTo(2980, -1);
  });

  it('Opferanode: 0,1 A ein Jahr → 1,07 kg Zink; Schiff 10 A → 112 kg (praktisch)', () => {
    expect(anodeMass('zn', 0.1, 1)).toBeCloseTo(1.069, 2);
    const I = protectionCurrent(500, 20);
    expect(I).toBe(10);
    expect(anodeMass('zn', I, 1, true)).toBeCloseTo(112.4, 0);
    // Magnesium braucht weniger Masse als Zink, praktisch und theoretisch
    expect(anodeMass('mg', I, 1, true)).toBeLessThan(anodeMass('zn', I, 1, true));
    // ohne praktische Ladung (Eisen) wird die theoretische benutzt
    expect(anodeMass('fe', 1, 1, true)).toBeCloseTo(anodeMass('fe', 1, 1), 9);
  });

  it('Lebensdauer einer Schicht', () => {
    expect(layerLifetime(85, 3)).toBeCloseTo(28.33, 2);
    expect(layerLifetime(85, 0)).toBe(Infinity);
  });

  it('Rost aus 1 g Eisen: 1,59 g, etwa 2,9-faches Volumen, 329 mL Sauerstoff', () => {
    const r = rustFromIron(1);
    expect(r.rust).toBeCloseTo(1.591, 3);
    expect(r.volumeRatio).toBeCloseTo(2.94, 2);
    expect(r.oxygenL * 1000).toBeCloseTo(329, -1);
    expect(r.airL).toBeCloseTo(1.57, 2);
    // Massenbilanz: Eisen + Sauerstoff + Wasser = Rost
    expect(1 + r.oxygenMol * 31.998 + r.water).toBeCloseTo(r.rust, 3);
  });

  it('Sauerstoff bleibt in neutralem Wasser ein starkes Oxidationsmittel, Wasserstoff nicht', () => {
    expect(oxygenPotential(0)).toBeCloseTo(1.229, 3);
    expect(oxygenPotential(7)).toBeCloseTo(0.815, 3);
    expect(oxygenPotential(14)).toBeCloseTo(0.401, 2);
    expect(oxygenPotential(7, 0.21)).toBeLessThan(oxygenPotential(7));
    expect(hydrogenPotential(7)).toBeCloseTo(-0.414, 3);
    // Eisen bei 10⁻⁶ mol/L Fe²⁺
    expect(metalPotential('fe', 1e-6)).toBeCloseTo(-0.627, 2);
    expect(metalPotential('fe')).toBeCloseTo(-0.45, 6);
    expect(oxygenPotential(7) - metalPotential('fe', 1e-6)).toBeGreaterThan(1.4);
  });
});
