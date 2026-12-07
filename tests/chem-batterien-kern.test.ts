/**
 * Kern-Bausteine für Batterien und Akkus: Zelldaten, Faraday-Kapazität,
 * Schaltungen, Kennlinien und Bleiakku.
 */
import { describe, expect, it } from 'vitest';
import {
  BATTERIES,
  battery,
  cellPack,
  chargeAh,
  chargeCurve,
  checkBalance,
  curveEnergy,
  dischargeCurve,
  energyWh,
  FARADAY,
  halfCellById,
  interpolate,
  LEAD_ACID_DENSITY,
  leadAcidDensity,
  leadAcidRestVoltage,
  leadAcidSoc,
  massForCapacity,
  molarMass,
  parseEquation,
  parseFormula,
  peukertCapacity,
  runtimeHours,
  specificCapacity,
  terminalVoltage,
  usableCharge,
} from '../src/sim-core/chem';

const M = (f: string) => molarMass(parseFormula(f));

describe('Zelldaten', () => {
  it('sechs Zelltypen, Primärzellen ohne Zyklen und Ladeschluss', () => {
    expect(BATTERIES.map((b) => b.id)).toEqual(['zinc-carbon', 'alkaline', 'lead-acid', 'nimh', 'li-ion', 'lfp']);
    for (const b of BATTERIES) {
      if (b.rechargeable) {
        expect(b.cycles, b.id).toBeGreaterThan(0);
        expect(b.chargeMax, b.id).toBeGreaterThan(b.ocv[b.ocv.length - 1]![1] - 1e-9);
      } else {
        expect(b.cycles, b.id).toBeNull();
        expect(b.chargeMax, b.id).toBeUndefined();
      }
    }
    expect(battery('gibt-es-nicht').id).toBe('alkaline');
  });

  it('Ruhespannungen steigen mit dem Ladezustand, Nennspannung liegt dazwischen', () => {
    for (const b of BATTERIES) {
      for (let i = 1; i < b.ocv.length; i++) {
        expect(b.ocv[i]![0], b.id).toBeGreaterThan(b.ocv[i - 1]![0]);
        expect(b.ocv[i]![1], b.id).toBeGreaterThanOrEqual(b.ocv[i - 1]![1]);
      }
      expect(b.ocv[0]![0]).toBe(0);
      expect(b.ocv[b.ocv.length - 1]![0]).toBe(1);
      expect(b.nominal, b.id).toBeGreaterThan(b.ocv[0]![1]);
      expect(b.nominal, b.id).toBeLessThan(b.ocv[b.ocv.length - 1]![1]);
      expect(b.cutoff, b.id).toBeLessThan(b.nominal);
      expect(b.whPerKg[0]).toBeLessThan(b.whPerKg[1]);
    }
  });

  it('Energiedichte der typischen Zelle liegt im angegebenen Bereich (±25 %)', () => {
    for (const b of BATTERIES) {
      const whkg = (b.nominal * b.capacity) / (b.mass / 1000);
      expect(whkg, b.id).toBeGreaterThan(b.whPerKg[0] * 0.75);
      expect(whkg, b.id).toBeLessThan(b.whPerKg[1] * 1.25);
    }
  });

  it('alle prüfbaren Elektrodenreaktionen sind ausgeglichen (Atome und Ladung)', () => {
    for (const b of BATTERIES) {
      for (const s of [b.minus, b.plus, b.overall]) {
        if (!s) continue;
        expect(checkBalance(parseEquation(s)).balanced, `${b.id}: ${s}`).toBe(true);
      }
      expect(b.minus ?? b.minusText, b.id).toBeTruthy();
      expect(b.overall ?? b.overallText, b.id).toBeTruthy();
    }
  });

  it('Minuspol gibt Elektronen ab, Pluspol nimmt sie auf (beim Entladen)', () => {
    for (const b of BATTERIES) {
      expect(b.plus.split('->')[0], b.id).toContain('e-');
      if (b.minus) expect(b.minus.split('->')[1], b.id).toContain('e-');
    }
  });

  it('Bleiakku: Standardspannung aus der Spannungsreihe 2,05 V, Ruhespannung voll 2,12 V', () => {
    const plus = halfCellById('pbo2-pbso4')!.E0;
    const minus = halfCellById('pbso4')!.E0;
    expect(plus - minus).toBeCloseTo(2.05, 9);
    const lead = battery('lead-acid');
    expect(lead.ocv[lead.ocv.length - 1]![1]).toBeCloseTo(leadAcidRestVoltage(LEAD_ACID_DENSITY.full), 9);
    expect(lead.ocv[0]![1]).toBeCloseTo(leadAcidRestVoltage(LEAD_ACID_DENSITY.empty), 9);
  });
});

describe('Faraday: Kapazität und Masse', () => {
  it('spezifische Kapazitäten: Zn 820, Pb 259, Li 3862, MnO₂ 308 mAh/g', () => {
    expect(specificCapacity(M('Zn'), 2)).toBeCloseTo(819.9, 0);
    expect(specificCapacity(M('Pb'), 2)).toBeCloseTo(258.7, 0);
    expect(specificCapacity(M('Li'), 1)).toBeCloseTo(3862, -1);
    expect(specificCapacity(M('MnO2'), 1)).toBeCloseTo(308.3, 0);
  });

  it('1 mol Elektronen = 26,8 Ah; Masse für 1 Ah Zink ≈ 1,22 g', () => {
    expect(chargeAh(1, 1)).toBeCloseTo(FARADAY / 3600, 9);
    expect(chargeAh(1, 1)).toBeCloseTo(26.8, 1);
    expect(massForCapacity(1, M('Zn'), 2)).toBeCloseTo(1.2196, 3);
    expect(massForCapacity(chargeAh(0.5, 2), M('Zn'), 2)).toBeCloseTo(0.5 * M('Zn'), 9);
  });

  it('Bleiakku theoretisch: 83,4 Ah/kg und rund 171 Wh/kg', () => {
    const mass = M('Pb') + M('PbO2') + 2 * M('H2SO4');
    const ahPerKg = chargeAh(1, 2) / (mass / 1000);
    expect(ahPerKg).toBeCloseTo(83.4, 1);
    expect(energyWh(2.05, ahPerKg)).toBeCloseTo(171, 0);
  });
});

describe('Energie, Laufzeit und Schaltungen', () => {
  it('Energie und Laufzeit', () => {
    expect(energyWh(1.5, 2.5)).toBeCloseTo(3.75, 9);
    expect(energyWh(3.85, 4)).toBeCloseTo(15.4, 9);
    expect(runtimeHours(2.5, 0.25)).toBeCloseTo(10, 9);
    expect(runtimeHours(1, 0)).toBe(Infinity);
  });

  it('Reihe addiert Spannungen, parallel Kapazitäten; 3s2p', () => {
    const cell = { voltage: 3.6, capacity: 3, resistance: 0.05 };
    const p = cellPack(cell, 3, 2);
    expect(p.voltage).toBeCloseTo(10.8, 9);
    expect(p.capacity).toBeCloseTo(6, 9);
    expect(p.energy).toBeCloseTo(64.8, 9);
    expect(p.resistance).toBeCloseTo(0.075, 9);
    expect(p.cells).toBe(6);
    const car = cellPack({ voltage: 2, capacity: 60, resistance: 0.002 }, 6, 1);
    expect(car.voltage).toBe(12);
    expect(car.energy).toBe(720);
    expect(cellPack(cell, 0, 0).cells).toBe(1);
  });

  it('Klemmenspannung: Entladen kleiner, Laden größer als die Ruhespannung', () => {
    expect(terminalVoltage(3.7, 2, 0.15)).toBeCloseTo(3.4, 9);
    expect(terminalVoltage(3.7, -1, 0.15)).toBeCloseTo(3.85, 9);
  });

  it('Peukert: bei hohem Strom weniger Kapazität, bei kleinem Strom unverändert', () => {
    expect(peukertCapacity(60, 3, 3, 1.2)).toBe(60);
    expect(peukertCapacity(60, 3, 1, 1.2)).toBe(60);
    expect(peukertCapacity(60, 3, 30, 1.2)).toBeCloseTo(60 * Math.pow(0.1, 0.2), 9);
    expect(peukertCapacity(60, 3, 30, 1)).toBe(60);
  });
});

describe('Kennlinien', () => {
  it('Interpolation in Stützpunkten', () => {
    const pts = [
      [0, 1],
      [0.5, 2],
      [1, 4],
    ] as const;
    expect(interpolate(pts, -1)).toBe(1);
    expect(interpolate(pts, 0.25)).toBeCloseTo(1.5, 9);
    expect(interpolate(pts, 0.75)).toBeCloseTo(3, 9);
    expect(interpolate(pts, 2)).toBe(4);
    expect(interpolate([], 0.5)).toBeNaN();
  });

  it('Entladekurve fällt und endet auf der Entladeschlussspannung', () => {
    const b = battery('alkaline');
    const c = dischargeCurve({ ocv: b.ocv, capacity: b.capacity, current: 1.5, resistance: b.internalResistance, cutoff: b.cutoff });
    for (let i = 1; i < c.length; i++) {
      expect(c[i]!.u).toBeLessThanOrEqual(c[i - 1]!.u + 1e-12);
      expect(c[i]!.q).toBeGreaterThan(c[i - 1]!.q);
    }
    expect(c[c.length - 1]!.u).toBeCloseTo(b.cutoff, 9);
    expect(c[0]!.u).toBeCloseTo(b.ocv[b.ocv.length - 1]![1] - 1.5 * b.internalResistance, 9);
    // kleiner Strom: Zelle ist leer, bevor die Entladeschlussspannung erreicht wird
    const low = dischargeCurve({ ocv: b.ocv, capacity: b.capacity, current: 0.05, resistance: b.internalResistance, cutoff: b.cutoff });
    expect(low[low.length - 1]!.soc).toBeCloseTo(0, 9);
    expect(low[low.length - 1]!.u).toBeGreaterThan(b.cutoff);
  });

  it('mehr Strom: weniger nutzbare Ladung (Innenwiderstand) – auch ohne Peukert', () => {
    const b = battery('alkaline');
    const base = { ocv: b.ocv, capacity: b.capacity, resistance: b.internalResistance, cutoff: b.cutoff };
    expect(usableCharge({ ...base, current: 1.5 })).toBeLessThan(usableCharge({ ...base, current: 0.1 }));
    // ohne Strom bis zum Ende der Stützpunkte
    expect(usableCharge({ ...base, current: 0 })).toBeCloseTo(b.capacity * (1 - 0), 1);
  });

  it('Lithium-Ionen: Energie aus der Kurve ≈ Nennspannung · Kapazität', () => {
    const b = battery('li-ion');
    const c = dischargeCurve({ ocv: b.ocv, capacity: b.capacity, current: 0.6, resistance: b.internalResistance, cutoff: b.cutoff });
    const w = curveEnergy(c);
    expect(w / (b.nominal * b.capacity)).toBeGreaterThan(0.9);
    expect(w / (b.nominal * b.capacity)).toBeLessThan(1.1);
  });

  it('Start bei halbem Ladezustand liefert etwa die halbe Ladung', () => {
    const b = battery('nimh');
    const o = { ocv: b.ocv, capacity: b.capacity, current: 0.2, resistance: b.internalResistance, cutoff: b.cutoff };
    expect(usableCharge({ ...o, start: 0.5 })).toBeLessThan(usableCharge(o) * 0.55);
    // leere Zelle: nur ein Punkt, keine Ladung
    expect(dischargeCurve({ ...o, start: 0 })).toHaveLength(1);
    expect(usableCharge({ ...o, start: 0 })).toBe(0);
  });

  it('Laden CC-CV: erst konstanter Strom, dann konstante Spannung mit fallendem Strom', () => {
    const b = battery('li-ion');
    const c = chargeCurve({ ocv: b.ocv, capacity: b.capacity, current: 1.5, resistance: b.internalResistance, maxVoltage: b.chargeMax!, endCurrent: 0.15 });
    const cc = c.filter((s) => s.phase === 'cc');
    const cv = c.filter((s) => s.phase === 'cv');
    expect(cc.length).toBeGreaterThan(10);
    expect(cv.length).toBeGreaterThan(5);
    for (const s of cc) expect(s.current).toBe(1.5);
    for (const s of cv) expect(s.u).toBe(4.2);
    for (let i = 1; i < cv.length; i++) expect(cv[i]!.current).toBeLessThanOrEqual(cv[i - 1]!.current + 1e-12);
    expect(c[c.length - 1]!.soc).toBeGreaterThan(0.9);
    // Zeit etwa Kapazität / Strom plus CV-Phase
    expect(c[c.length - 1]!.t).toBeGreaterThan(b.capacity / 1.5 * 0.7);
  });
});

describe('Bleiakku: Säuredichte', () => {
  it('Dichte linear zwischen 1,12 und 1,28 g/cm³, Umkehrung passt', () => {
    expect(leadAcidDensity(1)).toBeCloseTo(1.28, 9);
    expect(leadAcidDensity(0)).toBeCloseTo(1.12, 9);
    expect(leadAcidDensity(0.5)).toBeCloseTo(1.2, 9);
    expect(leadAcidDensity(2)).toBeCloseTo(1.28, 9);
    expect(leadAcidSoc(1.24)).toBeCloseTo(0.75, 9);
    expect(leadAcidSoc(leadAcidDensity(0.3))).toBeCloseTo(0.3, 9);
    expect(leadAcidSoc(1.0)).toBe(0);
  });

  it('Faustregel Ruhespannung: 1,28 → 2,12 V; 1,12 → 1,96 V', () => {
    expect(leadAcidRestVoltage(1.28)).toBeCloseTo(2.12, 9);
    expect(leadAcidRestVoltage(1.12)).toBeCloseTo(1.96, 9);
  });
});
