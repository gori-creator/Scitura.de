import { describe, expect, it } from 'vitest';
import {
  breakEvenGrid,
  economy,
  eFactor,
  energyBalance,
  energyCase,
  ENERGY_CASES,
  energySaving,
  GRID_MARKS,
  lowerCo2,
  minAmmonia,
  minPrimaryAl,
  minRecycledAl,
  mixValues,
  MJ_PER_KWH,
  NH3_PER_N,
  pairById,
  PAIRS,
  PRODUCT_IDS,
  PRODUCTS,
  routeValues,
} from '../src/simulations/chemie/nachhaltigkeit/model';

const reaction = (id: string) => {
  for (const p of PAIRS) for (const r of p.reactions) if (r.id === id) return r;
  throw new Error(id);
};

describe('Wege vergleichen', () => {
  it('jedes Produkt hat genau zwei Wege mit positiven Werten', () => {
    for (const id of PRODUCT_IDS) {
      const p = PRODUCTS[id];
      expect(p.routes).toHaveLength(2);
      for (const r of p.routes) {
        expect(r.energy).toBeGreaterThan(0);
        expect(r.co2).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('Aufgabe 1: recyceltes Aluminium spart etwa 94 % Energie', () => {
    expect(energySaving(PRODUCTS.alu)).toBeCloseTo(94.1, 1);
    expect(energySaving(PRODUCTS.pet)).toBeCloseTo(68.75, 2);
  });

  it('grüner Ammoniak: Strom 10,5 kWh/kg = 37,8 MJ/kg', () => {
    const g = PRODUCTS.nh3.routes[1];
    expect(g.electricity! * MJ_PER_KWH).toBeCloseTo(g.energy, 10);
  });

  it('Prüfwert 9: 380 g/kWh → 3,99 kg CO₂/kg, Gleichstand bei 171 g/kWh', () => {
    expect(routeValues(PRODUCTS.nh3.routes[1], 380).co2).toBeCloseTo(3.99, 2);
    expect(breakEvenGrid()).toBeCloseTo(171.4, 1);
  });

  it('Fehlvorstellung „grün ist immer besser“: Wind → grün, Kohle → grau', () => {
    expect(lowerCo2(PRODUCTS.nh3, 10)).toBe(1);
    expect(lowerCo2(PRODUCTS.nh3, 800)).toBe(0);
    expect(lowerCo2(PRODUCTS.nh3, breakEvenGrid())).toBe(-1);
    expect(lowerCo2(PRODUCTS.pet, 380)).toBe(1);
    expect(lowerCo2(PRODUCTS.alu, 800)).toBe(1);
  });

  it('Strom-CO₂ ändert nur den Strom-Weg', () => {
    const grey = PRODUCTS.nh3.routes[0];
    expect(routeValues(grey, 0)).toEqual(routeValues(grey, 800));
    expect(routeValues(PRODUCTS.pet.routes[0], 800).co2).toBe(2.2);
  });

  it('Mischung: 0 % = neu, 100 % = recycelt, 50 % in der Mitte', () => {
    const p = PRODUCTS.pet;
    expect(mixValues(p, 0)).toEqual({ energy: 80, co2: 2.2 });
    expect(mixValues(p, 1)).toEqual({ energy: 25, co2: 0.6 });
    expect(mixValues(p, 0.5).energy).toBeCloseTo(52.5, 10);
    expect(mixValues(p, 0.5).co2).toBeCloseTo(1.4, 10);
  });

  it('Stück: Ammoniak für 1 kg Stickstoff = 1,216 kg', () => {
    expect(NH3_PER_N).toBeCloseTo(1.2159, 3);
    expect(PRODUCTS.pet.pieceKg * 80).toBeCloseTo(2, 10);
  });

  it('Markierungen des Strom-Reglers steigen an und liegen im Reglerbereich', () => {
    for (let i = 1; i < GRID_MARKS.length; i++) expect(GRID_MARKS[i]!.g).toBeGreaterThan(GRID_MARKS[i - 1]!.g);
    expect(GRID_MARKS[GRID_MARKS.length - 1]!.g).toBeLessThanOrEqual(800);
  });
});

describe('Atomökonomie und E-Faktor', () => {
  it('alle Gleichungen sind ausgeglichen', () => {
    for (const p of PAIRS) for (const r of p.reactions) expect(economy(r).balanced, r.id).toBe(true);
  });

  it('Prüfwert 1: Ammoniaksynthese 100 %', () => {
    expect(economy(reaction('nh3')).ae).toBeCloseTo(1, 10);
    expect(economy(reaction('direkt')).ae).toBeCloseTo(1, 10);
    expect(economy(reaction('hydratisierung')).ae).toBeCloseTo(1, 10);
  });

  it('Prüfwert 2: Chlorhydrinverfahren 25,5 %', () => {
    expect(economy(reaction('chlorhydrin')).ae * 100).toBeCloseTo(25.46, 1);
  });

  it('Prüfwert 3: Gärung 51,1 %', () => {
    expect(economy(reaction('gaerung')).ae * 100).toBeCloseTo(51.14, 1);
  });

  it('Prüfwert 4: Dampfreformierung 15,5 %, Elektrolyse 11,2 %', () => {
    expect(economy(reaction('reform')).ae * 100).toBeCloseTo(15.49, 1);
    expect(economy(reaction('elektrolyse')).ae * 100).toBeCloseTo(11.19, 1);
  });

  it('Prüfwert 5: Acetylsalicylsäure 75,0 %', () => {
    expect(economy(reaction('ass')).ae * 100).toBeCloseTo(75.0, 1);
  });

  it('Prüfwert 6: E-Faktor Direktoxidation bei 80 % Ausbeute = 0,25', () => {
    expect(eFactor(1, 0.8, 0)).toBeCloseTo(0.25, 10);
    expect(eFactor(1, 1, 0)).toBe(0);
    expect(eFactor(1, 0.8, 5)).toBeCloseTo(5.25, 10);
    expect(eFactor(0.5, 1, 0)).toBeCloseTo(1, 10);
    expect(eFactor(1, 0, 0)).toBe(Infinity);
  });

  it('Fehlvorstellung: 100 % Atomökonomie, aber großer E-Faktor bei wenig Ausbeute und viel Hilfsstoff', () => {
    expect(eFactor(1, 0.5, 5)).toBeGreaterThan(eFactor(economy(reaction('chlorhydrin')).ae, 1, 0));
  });

  it('Paare finden; unbekannte id → erstes Paar', () => {
    expect(pairById('h2').reactions).toHaveLength(2);
    expect(pairById('xyz').id).toBe('eo');
  });
});

describe('Energiebilanz', () => {
  it('Prüfwert 7: Aluminium primär 31,0 MJ/kg, Umschmelzen 0,97 MJ/kg', () => {
    expect(minPrimaryAl()).toBeCloseTo(31.05, 1);
    expect(minRecycledAl()).toBeCloseTo(0.968, 2);
  });

  it('Prüfwert 8: Ammoniak 18,6 MJ/kg (unterer Heizwert)', () => {
    expect(minAmmonia()).toBeCloseTo(18.6, 1);
  });

  it('Aufgabe 12: Wirkungsgrad grauer Ammoniak 58 %', () => {
    expect(energyBalance(energyCase('nh3-grau'), 0).efficiency * 100).toBeCloseTo(58.1, 0);
  });

  it('Mindestbedarf liegt immer unter dem Aufwand; Bilanz geht auf', () => {
    for (const c of ENERGY_CASES) {
      const b = energyBalance(c, 0);
      expect(b.min).toBeLessThan(b.input);
      expect(b.min + b.loss).toBeCloseTo(b.input, 10);
      expect(b.efficiency).toBeLessThan(1);
    }
  });

  it('Abwärme nutzen senkt den Aufwand, nie unter den Mindestbedarf', () => {
    const c = energyCase('alu-prim');
    const b0 = energyBalance(c, 0);
    const b6 = energyBalance(c, 0.6);
    expect(b6.net).toBeLessThan(b0.net);
    expect(b6.net).toBeGreaterThan(b6.min);
    expect(energyBalance(c, 1).net).toBeCloseTo(b0.min, 10);
  });
});
