import { describe, expect, it } from 'vitest';
import { elementByZ } from '../src/sim-core/chem';
import {
  cellCurrent,
  classify,
  copperConductivity,
  cutoffWavelength,
  dope,
  efficiency,
  excitedDots,
  fillFactor,
  junction,
  lightCurrent,
  MATERIALS,
  MATERIAL_IDS,
  maxPowerPoint,
  openCircuitVoltage,
  operatingPoint,
  photonEnergy,
  photonSplit,
  relativeCarriers,
  saturationCurrent,
  thermalVoltage,
  VALENCE,
} from '../src/simulations/chemie/halbleiter-solarzelle/model';

const sun = { irradiance: 1000, celsius: 25 };

describe('Halbleiter: Bänder und Licht', () => {
  it('Einteilung der Stoffe passt zur Bandlücke', () => {
    for (const id of MATERIAL_IDS) expect(classify(MATERIALS[id].gap)).toBe(MATERIALS[id].cls);
  });
  it('Grenzwellenlängen: Si 1107, GaAs 873, Ge 1879 nm', () => {
    expect(cutoffWavelength(1.12)).toBeCloseTo(1107, 0);
    expect(cutoffWavelength(1.42)).toBeCloseTo(873, 0);
    expect(cutoffWavelength(0.66)).toBeCloseTo(1879, 0);
    expect(cutoffWavelength(0)).toBe(Infinity);
  });
  it('Photon 500 nm: 2,48 eV, 45,2 % nutzbar in Silicium', () => {
    const s = photonSplit(500);
    expect(s.energy).toBeCloseTo(2.48, 2);
    expect((s.usable / s.energy) * 100).toBeCloseTo(45.2, 1);
    expect(s.heat).toBeCloseTo(2.48 - 1.12, 2);
  });
  it('Photon 1200 nm geht durch Silicium', () => {
    expect(photonEnergy(1200)).toBeCloseTo(1.03, 2);
    expect(photonSplit(1200).absorbed).toBe(false);
  });
  it('Halbleiter: mehr Ladungsträger beim Erwärmen, Kupfer: weniger Leitfähigkeit', () => {
    expect(relativeCarriers(1.12, 25)).toBeCloseTo(1, 9);
    expect(relativeCarriers(1.12, 150)).toBeGreaterThan(1000);
    expect(relativeCarriers(0.66, 25)).toBeGreaterThan(relativeCarriers(1.12, 25));
    expect(relativeCarriers(9, 300)).toBeLessThan(1e-20);
    expect(copperConductivity(150)).toBeLessThan(1);
    expect(copperConductivity(25)).toBe(1);
  });
  it('Bild: Elektronen springen bei Wärme und passendem Licht', () => {
    expect(excitedDots(1.12, 150, false, 600)).toBeGreaterThan(excitedDots(1.12, 25, false, 600));
    expect(excitedDots(1.12, 25, true, 600)).toBeGreaterThan(excitedDots(1.12, 25, true, 1300));
    expect(excitedDots(9, 300, true, 300)).toBe(0);
  });
  it('Temperaturspannung bei 25 °C: 25,69 mV', () => {
    expect(thermalVoltage(25) * 1000).toBeCloseTo(25.69, 2);
  });
});

describe('Halbleiter: Dotierung', () => {
  it('Valenzelektronen wie im Periodensystem', () => {
    expect(VALENCE.b).toBe(3);
    expect(VALENCE.si).toBe(4);
    expect(VALENCE.p).toBe(5);
    expect(elementByZ(5)!.symbol).toBe('B');
    expect(elementByZ(14)!.symbol).toBe('Si');
    expect(elementByZ(15)!.symbol).toBe('P');
  });
  it('Phosphor: n-Typ, Bor: p-Typ, Kristall neutral', () => {
    expect(dope('p', 2)).toEqual({ type: 'n', freeElectrons: 2, holes: 0, charge: 0 });
    expect(dope('b', 3)).toEqual({ type: 'p', freeElectrons: 0, holes: 3, charge: 0 });
    expect(dope('none', 2).type).toBe('intrinsic');
  });
  it('p-n-Übergang: Paare rekombinieren, feste Ionen bleiben gleich viele', () => {
    const j = junction(10, true);
    expect(j.recombined).toBe(4);
    expect(j.posIons).toBe(j.negIons);
    expect(j.electrons + j.recombined).toBe(10);
    expect(junction(10, false).recombined).toBe(0);
  });
});

describe('Halbleiter: Solarzelle', () => {
  it('Kurzschlussstrom 4,00 A, Leerlaufspannung 0,680 V, I_0 1,28e-11 A', () => {
    expect(lightCurrent(sun)).toBeCloseTo(4, 9);
    expect(openCircuitVoltage(sun)).toBeCloseTo(0.68, 6);
    expect(saturationCurrent(25)).toBeCloseTo(1.28e-11, 13);
    expect(cellCurrent(0, sun)).toBeCloseTo(4, 9);
  });
  it('größte Leistung 2,29 W bei 0,598 V; Füllfaktor 0,843; Wirkungsgrad 22,9 %', () => {
    const m = maxPowerPoint(sun);
    expect(m.p).toBeCloseTo(2.294, 3);
    expect(m.u).toBeCloseTo(0.598, 3);
    expect(m.i).toBeCloseTo(3.835, 2);
    expect(fillFactor(sun)).toBeCloseTo(0.843, 3);
    expect(efficiency(m.p, 1000) * 100).toBeCloseTo(22.9, 1);
  });
  it('halbe Lichtstärke: Strom halbiert, Leerlaufspannung 0,662 V', () => {
    const half = { irradiance: 500, celsius: 25 };
    expect(lightCurrent(half)).toBeCloseTo(2, 9);
    expect(openCircuitVoltage(half)).toBeCloseTo(0.662, 3);
    expect(openCircuitVoltage(sun) - openCircuitVoltage(half)).toBeCloseTo(thermalVoltage(25) * Math.LN2, 4);
  });
  it('heiße Zelle: weniger Spannung und Leistung', () => {
    const hot = { irradiance: 1000, celsius: 75 };
    expect(openCircuitVoltage(hot)).toBeCloseTo(0.58, 3);
    expect(maxPowerPoint(hot).p).toBeLessThan(maxPowerPoint(sun).p);
  });
  it('Arbeitspunkt liegt auf Kennlinie und Lastgerade; Kurzschluss und Leerlauf', () => {
    const op = operatingPoint(0.15, sun);
    expect(op.i).toBeCloseTo(cellCurrent(op.u, sun), 6);
    expect(op.u).toBeCloseTo(0.15 * op.i, 6);
    expect(operatingPoint(0, sun)).toEqual({ u: 0, i: 4, p: 0 });
    expect(operatingPoint(Infinity, sun).u).toBeCloseTo(0.68, 6);
    const m = maxPowerPoint(sun);
    expect(operatingPoint(m.r, sun).p).toBeCloseTo(m.p, 4);
    expect(operatingPoint(0.15, sun).p).toBeLessThanOrEqual(m.p + 1e-9);
  });
  it('kein Licht: kein Strom, keine Spannung', () => {
    const dark = { irradiance: 0, celsius: 25 };
    expect(lightCurrent(dark)).toBe(0);
    expect(openCircuitVoltage(dark)).toBe(0);
    expect(maxPowerPoint(dark).p).toBe(0);
  });
});
