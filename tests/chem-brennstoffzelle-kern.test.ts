import { describe, expect, it } from 'vitest';
import {
  carnotCrossover,
  carnotEfficiency,
  cellLosses,
  checkBalance,
  FUEL_CELLS,
  fuelCell,
  fuelEnergetics,
  heatPower,
  maxPowerPoint,
  parseEquation,
  polarizationCurve,
  reversibleVoltage,
  stackFlows,
  thermodynamicEfficiency,
  thermoneutralVoltage,
  voltageEfficiency,
} from '../src/sim-core/chem';

describe('Kern Brennstoffzelle: Daten', () => {
  it('alle Elektroden- und Gesamtgleichungen sind ausgeglichen', () => {
    for (const f of FUEL_CELLS) {
      for (const eq of [f.anode, f.cathode, f.overall]) {
        const b = checkBalance(parseEquation(eq));
        expect(b.balanced, `${f.id}: ${eq}`).toBe(true);
      }
    }
  });

  it('Anode gibt so viele Elektronen ab, wie die Kathode aufnimmt', () => {
    const electrons = (eq: string, side: 'reactants' | 'products') =>
      parseEquation(eq)
        [side].filter((t) => t.formula.electron)
        .reduce((s, t) => s + t.coefficient, 0);
    for (const f of FUEL_CELLS) expect(electrons(f.anode, 'products')).toBe(electrons(f.cathode, 'reactants'));
  });

  it('wanderndes Ion und Richtung passen zu den Halbgleichungen', () => {
    expect(fuelCell('pem').ion).toBe('H+');
    expect(fuelCell('pem').ionDirection).toBe(1);
    expect(fuelCell('afc').ion).toBe('OH-');
    expect(fuelCell('afc').ionDirection).toBe(-1);
    expect(fuelCell('sofc').ionDirection).toBe(-1);
    for (const f of FUEL_CELLS) {
      // Das Ion entsteht dort, wo es losläuft
      const from = f.ionDirection === 1 ? f.anode : f.cathode;
      expect(from.split('->')[1]).toContain(f.ion);
    }
  });

  it('unbekannte Kennung fällt auf PEM zurück', () => {
    expect(fuelCell('xyz').id).toBe('pem');
  });
});

describe('Kern Brennstoffzelle: Energetik', () => {
  it('Wasserstoff, flüssiges Wasser: ΔH −285,8; ΔS −163,3; ΔG −237,1 kJ/mol', () => {
    const e = fuelEnergetics('pem', 25, false);
    expect(e.dH).toBeCloseTo(-285.8, 1);
    expect(e.dS).toBeCloseTo(-163.3, 1);
    expect(e.dG).toBeCloseTo(-237.1, 1);
  });

  it('E° = 1,229 V, thermoneutral 1,481 V, η_max 83 %', () => {
    expect(reversibleVoltage('pem', { temperature: 25, air: false, waterGas: false })).toBeCloseTo(1.229, 3);
    expect(thermoneutralVoltage('pem')).toBeCloseTo(1.481, 3);
    expect(thermodynamicEfficiency('pem', 25, false)).toBeCloseTo(0.83, 2);
  });

  it('gasförmiges Wasser: 1,184 V, Heizwert 1,253 V, 94,5 %', () => {
    expect(reversibleVoltage('pem', { temperature: 25, air: false, waterGas: true })).toBeCloseTo(1.184, 3);
    expect(thermoneutralVoltage('pem', true)).toBeCloseTo(1.253, 3);
    expect(thermodynamicEfficiency('pem', 25, true)).toBeCloseTo(0.945, 3);
  });

  it('800 °C: 1,006 V und 80,3 % gegen Carnot 72,2 %', () => {
    expect(reversibleVoltage('sofc', { temperature: 800, air: false })).toBeCloseTo(1.006, 3);
    expect(thermodynamicEfficiency('sofc', 800)).toBeCloseTo(0.8025, 3);
    expect(carnotEfficiency(800)).toBeCloseTo(0.722, 3);
  });

  it('Schnittpunkt mit Carnot bei etwa 1000 °C', () => {
    const t = carnotCrossover('pem');
    expect(t).toBeGreaterThan(990);
    expect(t).toBeLessThan(1010);
    expect(thermodynamicEfficiency('pem', t, true)).toBeCloseTo(carnotEfficiency(t), 6);
  });

  it('Carnot ist null, wenn heiß nicht wärmer als kalt ist', () => {
    expect(carnotEfficiency(25)).toBe(0);
    expect(carnotEfficiency(10)).toBe(0);
  });

  it('Methanol: ΔH −725,9; ΔG −701,8 kJ/mol; E° 1,212 V', () => {
    const e = fuelEnergetics('dmfc', 25, false);
    expect(e.dH).toBeCloseTo(-725.9, 1);
    expect(e.dS).toBeCloseTo(-80.8, 1);
    expect(e.dG).toBeCloseTo(-701.8, 1);
    expect(reversibleVoltage('dmfc', { temperature: 25, air: false, waterGas: false })).toBeCloseTo(1.212, 3);
  });

  it('Luft statt Sauerstoff senkt E, höherer Druck hebt E (Nernst)', () => {
    const o2 = reversibleVoltage('pem', { temperature: 25, air: false });
    const air = reversibleVoltage('pem', { temperature: 25, air: true });
    // RT/(2F) · ½ · ln 0,21 = −10,0 mV
    expect(air - o2).toBeCloseTo(-0.01, 3);
    const p3 = reversibleVoltage('pem', { temperature: 25, air: true, pressure: 3 });
    // RT/(2F) · 1,5 · ln 3 = +21,2 mV
    expect(p3 - air).toBeCloseTo(0.0212, 3);
  });
});

describe('Kern Brennstoffzelle: Kennlinie', () => {
  const c = { temperature: 80, air: true };

  it('Ruhespannung deutlich unter E (Brennstoffübertritt), aber über 0,9 V', () => {
    const l = cellLosses('pem', 0, c);
    expect(l.U).toBeLessThan(l.E - 0.05);
    expect(l.U).toBeGreaterThan(0.9);
  });

  it('PEM: rund 0,8 V bei 0,5 A/cm² und rund 0,65 V bei 1 A/cm²', () => {
    expect(cellLosses('pem', 0.5, c).U).toBeGreaterThan(0.75);
    expect(cellLosses('pem', 0.5, c).U).toBeLessThan(0.85);
    expect(cellLosses('pem', 1, c).U).toBeGreaterThan(0.6);
    expect(cellLosses('pem', 1, c).U).toBeLessThan(0.7);
  });

  it('Spannung fällt mit der Stromdichte, Verluste summieren sich', () => {
    let last = Infinity;
    for (let j = 0; j <= 1.3; j += 0.1) {
      const l = cellLosses('pem', j, c);
      expect(l.U).toBeLessThan(last);
      expect(l.E - l.activation - l.ohmic - l.concentration).toBeCloseTo(l.U, 9);
      last = l.U;
    }
  });

  it('an der Grenzstromdichte ist die Spannung null', () => {
    const l = cellLosses('pem', 2, c);
    expect(l.concentration).toBe(Infinity);
    expect(l.U).toBe(0);
  });

  it('Leistungsmaximum liegt im Inneren der Kurve', () => {
    const mpp = maxPowerPoint('pem', c);
    const curve = polarizationCurve('pem', c);
    expect(mpp.j).toBeGreaterThan(0.8);
    expect(mpp.j).toBeLessThan(curve[curve.length - 1]!.j);
    for (const p of curve) expect(p.P).toBeLessThanOrEqual(mpp.P + 1e-9);
  });

  it('jede Zelle hat eine sinnvolle Kennlinie', () => {
    for (const f of FUEL_CELLS) {
      const cc = { temperature: f.temperature, air: true };
      const u0 = cellLosses(f.id, 0, cc).U;
      expect(u0, f.id).toBeGreaterThan(0.5);
      expect(u0, f.id).toBeLessThan(1.25);
      expect(maxPowerPoint(f.id, cc).P, f.id).toBeGreaterThan(0.05);
    }
  });

  it('DMFC liefert deutlich weniger Spannung als PEM', () => {
    expect(cellLosses('dmfc', 0.2, { temperature: 70, air: true }).U).toBeLessThan(cellLosses('pem', 0.2, c).U - 0.25);
  });

  it('kälter: mehr Aktivierungsverlust', () => {
    expect(cellLosses('pem', 0.5, { temperature: 30, air: true }).activation).toBeGreaterThan(cellLosses('pem', 0.5, c).activation);
  });

  it('Wirkungsgrad und Wärme am Arbeitspunkt', () => {
    expect(voltageEfficiency('pem', 0.7)).toBeCloseTo(0.473, 3);
    expect(voltageEfficiency('pem', 0.7, true)).toBeCloseTo(0.559, 3);
    expect(heatPower('pem', 0.6, 1)).toBeCloseTo(0.881, 3);
  });
});

describe('Kern Brennstoffzelle: Stoffströme', () => {
  it('Schulzelle: 0,3 A, 10 min → 0,933 mmol H₂', () => {
    const f = stackFlows('pem', 0.3, 1);
    expect(f.fuel * 600).toBeCloseTo(9.33e-4, 6);
    expect(f.oxygen).toBeCloseTo(f.fuel / 2, 12);
    expect(f.water).toBeCloseTo(f.fuel, 12);
    expect(f.co2).toBe(0);
  });

  it('Auto: 330 Zellen, 300 A → 0,513 mol/s ≈ 3,72 kg/h', () => {
    const f = stackFlows('pem', 300, 330);
    expect(f.fuel).toBeCloseTo(0.513, 3);
    expect((f.fuel * 2.016 * 3600) / 1000).toBeCloseTo(3.72, 2);
  });

  it('Luft bei λ = 2: 2·O₂/0,21', () => {
    const f = stackFlows('pem', 100, 10, 2);
    expect(f.air).toBeCloseTo((2 * f.oxygen) / 0.21, 12);
  });

  it('Methanol: z = 6, 1,5 O₂, 2 H₂O und 1 CO₂ je Mol', () => {
    const f = stackFlows('dmfc', 6 * 96485.33212, 1);
    expect(f.fuel).toBeCloseTo(1, 9);
    expect(f.oxygen).toBeCloseTo(1.5, 9);
    expect(f.water).toBeCloseTo(2, 9);
    expect(f.co2).toBeCloseTo(1, 9);
  });
});
