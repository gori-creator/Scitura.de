import { describe, expect, it } from 'vitest';
import {
  acidById,
  activationEnergy,
  arrhenius,
  arrheniusFactor,
  bufferCapacity,
  calorimeterHeat,
  cellVoltage,
  component,
  concentrationAt,
  concentrationCellVoltage,
  crossoverTemperature,
  equilibriumConstant,
  equilibriumConstantFromVoltage,
  equivalenceVolumes,
  faradayGasVolume,
  faradayMass,
  fractionAbove,
  gibbs,
  gibbsFromK,
  gibbsFromVoltage,
  halfCellById,
  halfCellPotential,
  halfLife,
  integrate,
  lnReactionQuotient,
  nernst,
  nernstSlope,
  parseEquation,
  reactionDirection,
  reactionEnergetics,
  solveEquilibrium,
  solvePH,
  speciesFractions,
  thermoData,
  titrationCurve,
  titrationPH,
  vantHoff,
  type KineticStep,
  type TitrationSetup,
} from '../src/sim-core/chem';

const acid = (id: string, c: number) => component(acidById(id)!, c);

describe('Chemie-Kern: pH aus der Ladungsbilanz', () => {
  it('Wasser, starke und schwache Säuren und Basen', () => {
    expect(solvePH({ components: [] })).toBeCloseTo(7.0, 2);
    expect(solvePH({ components: [], celsius: 50 })).toBeCloseTo(6.63, 2);
    expect(solvePH({ components: [acid('hcl', 0.1)] })).toBeCloseTo(1.0, 3);
    expect(solvePH({ components: [], spectatorCharge: -0.01 })).toBeCloseTo(2.0, 3); // HCl als Cl⁻
    expect(solvePH({ components: [], spectatorCharge: 0.1 })).toBeCloseTo(13.0, 2); // NaOH
    expect(solvePH({ components: [acid('acetic', 0.1)] })).toBeCloseTo(2.88, 2);
    expect(solvePH({ components: [acid('nh4', 0.1)], spectatorCharge: -0.1 })).toBeCloseTo(5.125, 2); // NH₄Cl
  });

  it('Ammoniak, Acetat, Puffer, sehr verdünnte Säure', () => {
    // NH₃-Lösung: NH₄⁺-System, Ladung +1 der protonierten Form, keine Gegenionen
    expect(solvePH({ components: [acid('nh4', 0.1)] })).toBeCloseTo(11.12, 2);
    expect(solvePH({ components: [acid('acetic', 0.1)], spectatorCharge: 0.1 })).toBeCloseTo(8.873, 3); // Natriumacetat
    expect(solvePH({ components: [acid('acetic', 0.2)], spectatorCharge: 0.1 })).toBeCloseTo(4.75, 2); // 1:1-Puffer
    // 10⁻⁸ mol/L HCl ist nicht basisch (klassische Falle der Näherungsformel)
    const pH = solvePH({ components: [], spectatorCharge: -1e-8 });
    expect(pH).toBeGreaterThan(6.9);
    expect(pH).toBeLessThan(7.0);
  });

  it('mehrprotonige Säuren und Speziesanteile', () => {
    expect(solvePH({ components: [acid('h3po4', 0.1)] })).toBeCloseTo(1.63, 1);
    const a = speciesFractions([2.15, 7.2, 12.38], 7.2);
    expect(a[1]).toBeCloseTo(0.5, 2);
    expect(a[2]).toBeCloseTo(0.5, 2);
    expect(a.reduce((x, y) => x + y, 0)).toBeCloseTo(1, 12);
    // extreme pH-Werte ohne Überlauf
    expect(speciesFractions([2.15, 7.2, 12.38], -2).every(Number.isFinite)).toBe(true);
    expect(speciesFractions([2.15, 7.2, 12.38], 16)[3]).toBeGreaterThan(0.999);
  });

  it('Pufferkapazität ist am pKs-Wert maximal', () => {
    const at = (base: number) => bufferCapacity({ components: [acid('acetic', 0.1)], spectatorCharge: base });
    expect(at(0.05)).toBeGreaterThan(at(0.01));
    expect(at(0.05)).toBeGreaterThan(at(0.09));
    expect(at(0.05)).toBeCloseTo(2.303 * 0.1 * 0.25, 2);
  });
});

describe('Chemie-Kern: Titration', () => {
  const weak: TitrationSetup = { sample: { components: [acid('acetic', 0.1)], volumeML: 25 }, titrant: { spectatorCharge: 0.1 } };
  const strong: TitrationSetup = { sample: { components: [acid('hcl', 0.1)], volumeML: 25 }, titrant: { spectatorCharge: 0.1 } };

  it('Essigsäure mit Natronlauge: Halbäquivalenzpunkt = pKs, Äquivalenzpunkt basisch', () => {
    expect(equivalenceVolumes(weak, 0.1)[0]).toBeCloseTo(25, 6);
    expect(titrationPH(weak, 12.5)).toBeCloseTo(4.75, 2);
    expect(titrationPH(weak, 25)).toBeCloseTo(8.72, 1);
    expect(titrationPH(weak, 0)).toBeCloseTo(2.88, 2);
  });

  it('Salzsäure mit Natronlauge: Äquivalenzpunkt neutral, steiler Sprung', () => {
    expect(titrationPH(strong, 25)).toBeCloseTo(7.0, 2);
    expect(titrationPH(strong, 24.9)).toBeLessThan(4.5);
    expect(titrationPH(strong, 25.1)).toBeGreaterThan(9.5);
    const curve = titrationCurve(strong, 50, 200);
    for (let i = 1; i < curve.length; i++) expect(curve[i]!.pH).toBeGreaterThanOrEqual(curve[i - 1]!.pH);
  });

  it('Phosphorsäure: drei Stufen, zwei sichtbare Sprünge', () => {
    const p: TitrationSetup = { sample: { components: [acid('h3po4', 0.1)], volumeML: 20 }, titrant: { spectatorCharge: 0.1 } };
    const v = equivalenceVolumes(p, 0.1);
    expect(v.map((x) => Math.round(x))).toEqual([20, 40, 60]);
    expect(titrationPH(p, 20)).toBeCloseTo(4.7, 0);
    expect(titrationPH(p, 40)).toBeCloseTo(9.7, 0);
  });

  it('Ammoniak mit Salzsäure: Äquivalenzpunkt sauer', () => {
    const nh3: TitrationSetup = {
      sample: { components: [{ pKa: [9.25], charge: 1, c: 0.1 }], volumeML: 25 },
      titrant: { spectatorCharge: -0.1 },
    };
    expect(titrationPH(nh3, 12.5)).toBeCloseTo(9.25, 2);
    expect(titrationPH(nh3, 25)).toBeCloseTo(5.28, 1);
  });

  it('Gemisch aus starker und schwacher Säure: erster Äquivalenzpunkt aus dem Zuschauer-Anion', () => {
    const mix: TitrationSetup = { sample: { components: [acid('acetic', 0.1)], spectatorCharge: -0.1, volumeML: 10 }, titrant: { spectatorCharge: 0.1 } };
    expect(equivalenceVolumes(mix, 0.1).map((x) => Math.round(x * 1000) / 1000)).toEqual([10, 20]);
  });
});

describe('Chemie-Kern: Gleichgewicht', () => {
  it('H₂ + I₂ ⇌ 2 HI mit K = 50', () => {
    const spec = {
      species: [
        { nu: -1, n0: 1 },
        { nu: -1, n0: 1 },
        { nu: 2, n0: 0 },
      ],
      K: 50,
      mode: 'concentration' as const,
      volumeL: 1,
    };
    const r = solveEquilibrium(spec);
    expect(r.xi).toBeCloseTo(7.0711 / 9.0711, 4);
    expect(r.n[2]).toBeCloseTo(1.559, 3);
    expect(Math.exp(lnReactionQuotient(spec, r.xi))).toBeCloseTo(50, 6);
    expect(reactionDirection(spec)).toBe(1);
  });

  it('extreme Konstanten ohne Rundungsfehler', () => {
    const tiny = solveEquilibrium({ species: [{ nu: -1, n0: 1 }, { nu: 1, n0: 0 }], K: 1e-30, mode: 'concentration' });
    expect(tiny.n[1]! / 1e-30).toBeCloseTo(1, 6);
    const huge = solveEquilibrium({ species: [{ nu: -1, n0: 1 }, { nu: 1, n0: 0 }], K: 1e30, mode: 'concentration' });
    expect(huge.n[0]! / 1e-30).toBeCloseTo(1, 6);
  });

  it('Le Chatelier: Ammoniaksynthese bei höherem Druck mehr NH₃', () => {
    const at = (p: number) =>
      solveEquilibrium({
        species: [
          { nu: -1, n0: 1 },
          { nu: -3, n0: 3 },
          { nu: 2, n0: 0 },
        ],
        K: 1e-4,
        mode: 'pressure',
        pressureBar: p,
      }).n[2]!;
    expect(at(200)).toBeGreaterThan(at(50));
    expect(at(50)).toBeGreaterThan(at(1));
    // Zugabe von Produkt verschiebt nach links
    const spec = {
      species: [
        { nu: -1, n0: 1 },
        { nu: 1, n0: 5 },
      ],
      K: 2,
      mode: 'concentration' as const,
    };
    expect(reactionDirection(spec)).toBe(-1);
    expect(solveEquilibrium(spec).n[1]).toBeCloseTo(4, 9);
  });

  it('van ’t Hoff: exotherme Reaktion hat bei höherer Temperatur kleineres K', () => {
    expect(vantHoff(1, 298, 398, -92)).toBeLessThan(1);
    expect(vantHoff(1, 298, 398, 50)).toBeGreaterThan(1);
  });
});

describe('Chemie-Kern: Kinetik', () => {
  it('RK4 trifft die geschlossene Lösung 1. Ordnung', () => {
    const path = integrate([{ reactants: { 0: 1 }, products: { 1: 1 }, k: 0.1 }], [1, 0], 10, 100, 10);
    const end = path[path.length - 1]!;
    expect(end.c[0]).toBeCloseTo(concentrationAt(1, 1, 0.1, 10), 9);
    expect(end.c[0]! + end.c[1]!).toBeCloseTo(1, 12);
  });

  it('Hin- und Rückreaktion erreicht K = k_hin/k_rück', () => {
    const steps: KineticStep[] = [
      { reactants: { 0: 1 }, products: { 1: 1 }, k: 2 },
      { reactants: { 1: 1 }, products: { 0: 1 }, k: 1 },
    ];
    const end = integrate(steps, [1, 0], 20).at(-1)!;
    expect(end.c[1]! / end.c[0]!).toBeCloseTo(2, 6);
  });

  it('2. Ordnung und Halbwertszeiten', () => {
    const end = integrate([{ reactants: { 0: 2 }, products: { 1: 1 }, k: 0.5 }], [1, 0], 4, 200, 10).at(-1)!;
    // 2 A → B: dc/dt = −2·k·c², also effektiv k' = 2k
    expect(end.c[0]).toBeCloseTo(concentrationAt(2, 1, 1, 4), 6);
    expect(halfLife(1, 1, Math.LN2)).toBeCloseTo(1, 12);
    expect(halfLife(0, 1, 0.5)).toBe(1);
    expect(halfLife(2, 2, 0.25)).toBe(2);
  });

  it('Arrhenius und RGT-Regel', () => {
    expect(arrheniusFactor(50, 298.15, 308.15)).toBeCloseTo(1.92, 2);
    const k1 = arrhenius(1e13, 80, 300);
    const k2 = arrhenius(1e13, 80, 320);
    expect(activationEnergy(k1, 300, k2, 320)).toBeCloseTo(80, 6);
  });

  it('Anteil schneller Teilchen steigt mit der Temperatur', () => {
    expect(fractionAbove(0, 300)).toBe(1);
    expect(fractionAbove(50, 400)).toBeGreaterThan(fractionAbove(50, 300));
    expect(fractionAbove(50, 300)).toBeLessThan(1e-7);
  });
});

describe('Chemie-Kern: Elektrochemie', () => {
  it('Nernst-Gleichung', () => {
    expect(nernstSlope()).toBeCloseTo(0.05916, 5);
    const cu = halfCellById('cu')!;
    expect(halfCellPotential(cu, { 'Cu^2+': 0.01 })).toBeCloseTo(0.34 - 0.05916, 4);
    expect(nernst(0.34, 2, 1 / 0.01)).toBeCloseTo(0.2808, 4);
    // Wasserstoffelektrode bei pH 7
    expect(halfCellPotential(halfCellById('h')!, { 'H+': 1e-7 })).toBeCloseTo(-0.414, 3);
    // Permanganat stark pH-abhängig
    const mno4 = halfCellById('mno4')!;
    expect(halfCellPotential(mno4, { 'MnO4^-': 1, 'Mn^2+': 1, 'H+': 1e-5 })).toBeCloseTo(1.51 - (8 / 5) * 5 * 0.05916, 3);
  });

  it('Daniell-Element, Konzentrationszelle, ΔG und K', () => {
    const u = cellVoltage(halfCellById('cu')!.E0, halfCellById('zn')!.E0);
    expect(u).toBeCloseTo(1.1, 6);
    expect(gibbsFromVoltage(2, u)).toBeCloseTo(-212.3, 1);
    expect(Math.log10(equilibriumConstantFromVoltage(u, 2))).toBeCloseTo(37.2, 1);
    expect(concentrationCellVoltage(2, 1, 0.001)).toBeCloseTo(0.0887, 4);
  });

  it('Faraday-Gesetze', () => {
    expect(faradayMass(63.546, 2, 1, 3600)).toBeCloseTo(1.1855, 4);
    expect(faradayGasVolume(2, 1, 3600)).toBeCloseTo(0.418, 3);
  });
});

describe('Chemie-Kern: Energetik', () => {
  const en = (s: string) => reactionEnergetics(parseEquation(s));

  it('Satz von Hess aus Bildungsenthalpien', () => {
    expect(en('CH4(g) + 2 O2(g) -> CO2(g) + 2 H2O(l)').dH).toBeCloseTo(-890.5, 6); // Literatur −890,3 (Rundung der Tabellenwerte)
    expect(en('N2(g) + 3 H2(g) -> 2 NH3(g)').dH).toBeCloseTo(-91.8, 1);
    expect(en('H+(aq) + OH-(aq) -> H2O(l)').dH).toBeCloseTo(-55.8, 1);
    const missing = en('Xe2(g) -> 2 Xe(g)');
    expect(missing.missing.length).toBeGreaterThan(0);
    expect(Number.isNaN(missing.dH)).toBe(true);
    expect(thermoData('H₂O(l)')?.dHf).toBe(-285.8);
  });

  it('Gibbs-Helmholtz, Umkehrtemperatur, K', () => {
    const w = en('2 H2(g) + O2(g) -> 2 H2O(l)');
    expect(gibbs(w.dH, w.dS) / 2).toBeCloseTo(-237.1, 0);
    const lime = en('CaCO3(s) -> CaO(s) + CO2(g)');
    expect(lime.dH).toBeCloseTo(179.2, 1);
    expect(crossoverTemperature(lime.dH, lime.dS)).toBeCloseTo(1118.6, 0);
    const haber = en('N2(g) + 3 H2(g) -> 2 NH3(g)');
    expect(crossoverTemperature(haber.dH, haber.dS)).toBeCloseTo(463, 0);
    const K = equilibriumConstant(gibbs(haber.dH, haber.dS));
    expect(Math.log10(K)).toBeCloseTo(5.7, 1);
    expect(gibbsFromK(K)).toBeCloseTo(gibbs(haber.dH, haber.dS), 9);
    expect(crossoverTemperature(-100, 50)).toBeNull();
  });

  it('Kalorimetrie', () => {
    expect(calorimeterHeat(100, 4.18, 10)).toBeCloseTo(4.18, 6);
    expect(calorimeterHeat(100, 4.18, 10, 50)).toBeCloseTo(4.68, 6);
  });
});
