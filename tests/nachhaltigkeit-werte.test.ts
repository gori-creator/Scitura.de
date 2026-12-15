import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THERMO } from '../src/sim-core/chem';
import { breakEvenGrid, minAmmonia, minPrimaryAl, minRecycledAl } from '../src/simulations/chemie/nachhaltigkeit/model';

const dHf = (species: string) => THERMO.find((t) => t.species === species)?.dHf;

describe('Nachhaltigkeit: Tabellenwerte', () => {
  it('Bildungsenthalpien aus der Formelsammlung', () => {
    expect(dHf('Al2O3(s)')).toBeCloseTo(-1675.7, 1);
    expect(dHf('NH3(g)')).toBeCloseTo(-45.9, 1);
    expect(dHf('H2O(g)')).toBeCloseTo(-241.8, 1);
  });
});

describe('Nachhaltigkeit: Zahlen im Lernmaterial stimmen mit dem Modell', () => {
  const de = readFileSync('src/content/simulations/de/nachhaltigkeit.md', 'utf8');
  const en = readFileSync('src/content/simulations/en/nachhaltigkeit.md', 'utf8');

  it('Mindestbedarf Aluminium 31,1 MJ/kg', () => {
    expect(minPrimaryAl().toFixed(1)).toBe('31.1');
    expect(de).toContain('31,1 MJ');
    expect(en).toContain('31.1 MJ');
    expect(de).not.toContain('31,0 MJ');
    expect(en).not.toContain('31.0 MJ');
  });

  it('Mindestbedarf Ammoniak 18,6 MJ/kg und Umschmelzen 0,97 MJ/kg', () => {
    expect(minAmmonia().toFixed(1)).toBe('18.6');
    expect(de).toContain('18,6');
    expect(en).toContain('18.6');
    expect(minRecycledAl().toFixed(2)).toBe('0.97');
    expect(de).toContain('0,97');
  });

  it('Gleichstand 171 g/kWh', () => {
    expect(Math.round(breakEvenGrid())).toBe(171);
    expect(de).toContain('171 g');
    expect(en).toContain('171 g');
  });

  it('Summe der Molmassen im Chlorhydrinverfahren 173,05', () => {
    for (const t of [de, en]) {
      expect(t).not.toMatch(/173(\{,\}|[.,])04/);
      expect(t).toMatch(/173(\{,\}|[.,])05/);
    }
  });
});
