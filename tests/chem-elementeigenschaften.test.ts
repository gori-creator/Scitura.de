import { describe, expect, it } from 'vitest';
import { ELEMENTS, ELEMENT_PROPERTIES, ELEMENT_PROPERTY_SYMBOLS, elementProperties, stateAt } from '../src/sim-core/chem';

const p = (sym: string) => elementProperties(ELEMENTS.find((e) => e.symbol === sym)!.z)!;
const z = (sym: string) => ELEMENTS.find((e) => e.symbol === sym)!.z;

describe('Chemie-Kern: Elementeigenschaften', () => {
  it('118 Zeilen in derselben Reihenfolge wie die Elementdaten', () => {
    expect(ELEMENT_PROPERTIES).toHaveLength(118);
    expect(ELEMENT_PROPERTY_SYMBOLS).toEqual(ELEMENTS.map((e) => e.symbol));
  });

  it('Ionisierungsenergie: Trends und bekannte Ausnahmen', () => {
    // Edelgase am höchsten, Alkalimetalle am niedrigsten in ihrer Periode
    for (const [lo, hi] of [['Li', 'Ne'], ['Na', 'Ar'], ['K', 'Kr'], ['Rb', 'Xe'], ['Cs', 'Rn']] as const) {
      expect(p(hi).ionization!).toBeGreaterThan(2 * p(lo).ionization!);
    }
    // nach unten kleiner
    expect(p('Li').ionization!).toBeGreaterThan(p('Na').ionization!);
    expect(p('Na').ionization!).toBeGreaterThan(p('K').ionization!);
    // Ausnahmen: Be > B, N > O, Mg > Al, P > S
    expect(p('Be').ionization!).toBeGreaterThan(p('B').ionization!);
    expect(p('N').ionization!).toBeGreaterThan(p('O').ionization!);
    expect(p('Mg').ionization!).toBeGreaterThan(p('Al').ionization!);
    expect(p('P').ionization!).toBeGreaterThan(p('S').ionization!);
    expect(p('He').ionization).toBe(Math.max(...ELEMENT_PROPERTIES.map((e) => e.ionization ?? 0)));
    expect(p('Cs').ionization).toBe(Math.min(...ELEMENT_PROPERTIES.map((e) => e.ionization ?? 9999)));
  });

  it('Elektronenaffinität: Chlor größer als Fluor, Edelgase ohne stabiles Anion', () => {
    expect(p('Cl').electronAffinity!).toBeGreaterThan(p('F').electronAffinity!);
    for (const s of ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Be', 'Mg', 'N']) expect(p(s).electronAffinity).toBe(0);
  });

  it('Schmelz- unter Siedetemperatur, Dichten plausibel', () => {
    for (const e of ELEMENT_PROPERTIES) {
      if (e.meltingPoint !== null && e.boilingPoint !== null) expect(e.meltingPoint).toBeLessThan(e.boilingPoint);
      if (e.density !== null) expect(e.density).toBeGreaterThan(0);
      if (e.density !== null) expect(e.density).toBeLessThan(23);
    }
    expect(p('Os').density).toBe(Math.max(...ELEMENT_PROPERTIES.map((e) => e.density ?? 0)));
    expect(p('W').meltingPoint).toBe(Math.max(...ELEMENT_PROPERTIES.map((e) => e.meltingPoint ?? -300)));
  });

  it('Aggregatzustand bei 25 °C: 11 Gase, 2 Flüssigkeiten', () => {
    const at25 = ELEMENTS.slice(0, 100).map((e) => [e.symbol, stateAt(e.z)] as const);
    const gases = at25.filter(([, s]) => s === 'gas').map(([s]) => s);
    const liquids = at25.filter(([, s]) => s === 'liquid').map(([s]) => s);
    expect(gases.sort()).toEqual(['Ar', 'Cl', 'F', 'H', 'He', 'Kr', 'N', 'Ne', 'O', 'Rn', 'Xe'].sort());
    expect(liquids.sort()).toEqual(['Br', 'Hg']);
    expect(stateAt(z('Ga'), 35)).toBe('liquid');
    expect(stateAt(z('C'), 25)).toBe('solid');
    expect(stateAt(z('Og'))).toBe('unknown');
  });

  it('Entdeckung: Altertum, dann Jahreszahlen bis 2010', () => {
    expect(p('Au').discovered).toBe(0);
    expect(p('Ts').discovered).toBe(2010);
    for (const e of ELEMENT_PROPERTIES) expect(e.discovered === 0 || (e.discovered > 1000 && e.discovered <= 2010)).toBe(true);
  });
});
