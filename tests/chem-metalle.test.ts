import { describe, expect, it } from 'vitest';
import { coordinationNumber, electricalConductivity, elementBySymbol, elementProperties, METALS, metalData, resistivityAt } from '../src/sim-core/chem';

describe('Chemie-Kern: Metallkennwerte (data/metals.ts)', () => {
  it('jedes Symbol ist ein Metall der Elementdaten, keine Doppelten', () => {
    const seen = new Set<string>();
    for (const m of METALS) {
      const e = elementBySymbol(m.symbol);
      expect(e, m.symbol).toBeDefined();
      expect(['alkali', 'alkaline-earth', 'transition', 'post-transition']).toContain(e!.category);
      expect(seen.has(m.symbol)).toBe(false);
      seen.add(m.symbol);
    }
    expect(METALS.length).toBe(16);
  });

  it('nach spezifischem Widerstand sortiert (beste Leiter zuerst)', () => {
    for (let i = 1; i < METALS.length; i++) expect(METALS[i]!.resistivity).toBeGreaterThan(METALS[i - 1]!.resistivity);
    expect(METALS[0]!.symbol).toBe('Ag');
    expect(METALS[1]!.symbol).toBe('Cu');
  });

  it('Prüfwerte (spezifischer Widerstand nach IQB-Formelsammlung, übrige CRC, gerundet)', () => {
    expect(metalData('Ag')!.resistivity).toBe(16);
    expect(metalData('Cu')!.resistivity).toBe(17.2);
    expect(metalData('Al')!.resistivity).toBe(28);
    expect(metalData('Fe')!.resistivity).toBe(100);
    expect(metalData('Au')!.resistivity).toBe(22);
    expect(metalData('W')!.resistivity).toBe(55);
    expect(metalData('Pb')!.resistivity).toBe(210);
    expect(metalData('Ag')!.thermalConductivity).toBe(429);
    expect(metalData('Cu')!.thermalConductivity).toBe(401);
    expect(metalData('Na')!.metallicRadius).toBe(186);
  });

  it('Leitfähigkeit: Kupfer etwa 58,1 MS/m, Silber am besten', () => {
    expect(electricalConductivity('Cu')).toBeCloseTo(58.1, 1);
    expect(electricalConductivity('Ag')).toBeGreaterThan(electricalConductivity('Cu'));
    expect(electricalConductivity('Cu')).toBeGreaterThan(electricalConductivity('Al'));
    expect(electricalConductivity('Al')).toBeGreaterThan(electricalConductivity('Fe'));
  });

  it('Widerstand steigt mit der Temperatur (lineare Näherung)', () => {
    expect(resistivityAt('Cu', 20)).toBe(17.2);
    expect(resistivityAt('Cu', 100)).toBeCloseTo(17.2 * (1 + 0.00404 * 80), 6);
    expect(resistivityAt('Cu', 100)).toBeCloseTo(22.8, 1);
    for (const m of METALS) {
      if (m.alpha === null) {
        expect(resistivityAt(m.symbol, 300)).toBe(m.resistivity);
        continue;
      }
      expect(m.alpha).toBeGreaterThan(0.003);
      expect(m.alpha).toBeLessThan(0.007);
      expect(resistivityAt(m.symbol, 300)).toBeGreaterThan(resistivityAt(m.symbol, 20));
      expect(resistivityAt(m.symbol, -100)).toBeGreaterThan(0);
      expect(electricalConductivity(m.symbol, 300)).toBeLessThan(electricalConductivity(m.symbol, 20));
    }
    expect(resistivityAt('Xx', 20)).toBeNaN();
  });

  it('Wärmeleitfähigkeit folgt grob der elektrischen (Wiedemann-Franz)', () => {
    // L = λ / (σ·T) liegt für reine Metalle grob bei 2,0 … 3,3 · 10⁻⁸ W·Ω/K² (Wolfram mit dem IQB-Wert 55 nΩ·m: 3,2 · 10⁻⁸, auch real hoch)
    for (const m of METALS) {
      const sigma = 1e9 / m.resistivity; // S/m
      const lorenz = m.thermalConductivity / (sigma * 300);
      expect(lorenz, m.symbol).toBeGreaterThan(1.9e-8);
      expect(lorenz, m.symbol).toBeLessThan(3.3e-8);
    }
  });

  it('Metallradius größer als Ionenradius; Alkalimetalle nach unten größer', () => {
    for (const s of ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al']) {
      const ion = elementBySymbol(s)!.ions.find((i) => i.charge > 0 && i.radius);
      expect(ion, s).toBeDefined();
      expect(metalData(s)!.metallicRadius).toBeGreaterThan(ion!.radius!);
    }
    expect(metalData('K')!.metallicRadius).toBeGreaterThan(metalData('Na')!.metallicRadius);
    expect(metalData('Na')!.metallicRadius).toBeGreaterThan(metalData('Li')!.metallicRadius);
    expect(metalData('Na')!.metallicRadius).toBeGreaterThan(metalData('Mg')!.metallicRadius);
    expect(metalData('Mg')!.metallicRadius).toBeGreaterThan(metalData('Al')!.metallicRadius);
  });

  it('Gittertypen und Koordinationszahl', () => {
    expect(metalData('Cu')!.lattice).toBe('kfz');
    expect(metalData('Fe')!.lattice).toBe('krz');
    expect(metalData('Mg')!.lattice).toBe('hdp');
    expect(coordinationNumber('kfz')).toBe(12);
    expect(coordinationNumber('hdp')).toBe(12);
    expect(coordinationNumber('krz')).toBe(8);
    expect(coordinationNumber('other')).toBeNull();
  });

  it('zu jedem Metall gibt es Schmelztemperatur und Dichte im Kern', () => {
    for (const m of METALS) {
      const pr = elementProperties(elementBySymbol(m.symbol)!.z)!;
      expect(pr.meltingPoint, m.symbol).not.toBeNull();
      expect(pr.density, m.symbol).not.toBeNull();
    }
  });
});
