import { describe, expect, it } from 'vitest';
import { checkTask, gasAmount, gasById, GASES, buoyancy, M_AIR, makeTask, molarMassOf, smart, TASK_KINDS, vm } from '../src/simulations/chemie/molares-volumen/model';

describe('Molares Volumen: Grundwerte', () => {
  it('V_m = 22,4 L/mol bei 0 °C und 24,1 L/mol bei 20 °C', () => {
    expect(vm(0, 1013.25)).toBeCloseTo(22.41, 2);
    expect(vm(20, 1013.25)).toBeCloseTo(24.05, 1);
    expect(vm(25, 1000)).toBeCloseTo(24.79, 1);
  });
  it('V_m hängt nicht vom Gas ab, die Masse schon', () => {
    const a = gasAmount(gasById('h2'), 1000, 20, 1013.25);
    const b = gasAmount(gasById('co2'), 1000, 20, 1013.25);
    expect(a.n).toBeCloseTo(b.n, 12);
    expect(a.N).toBeCloseTo(b.N, -15);
    expect(b.m / a.m).toBeCloseTo(44.01 / 2.016, 1);
  });
  it('Dichten bei 0 °C wie in Tabellen', () => {
    expect(gasAmount(gasById('co2'), 1000, 0, 1013.25).rho).toBeCloseTo(1.96, 1);
    expect(gasAmount(gasById('luft'), 1000, 0, 1013.25).rho).toBeCloseTo(1.29, 1);
    expect(gasAmount(gasById('h2'), 1000, 0, 1013.25).rho).toBeCloseTo(0.09, 2);
  });
  it('leichter als Luft: H₂, He, CH₄; etwa gleich: N₂, Luft', () => {
    expect(GASES.filter((g) => buoyancy(g) === 1).map((g) => g.id)).toEqual(['h2', 'he', 'ch4']);
    expect(GASES.filter((g) => buoyancy(g) === 0).map((g) => g.id)).toEqual(['n2', 'luft']);
    expect(GASES.filter((g) => buoyancy(g) === -1).map((g) => g.id)).toEqual(['o2', 'co2', 'cl2']);
    expect(molarMassOf(gasById('luft'))).toBe(M_AIR);
  });
  it('Zahlen', () => {
    expect(smart('de', 22.414)).toBe('22,4');
    expect(smart('de', 2.5e22)).toBe('2,5 · 10²²');
    expect(smart('en', 0.0416)).toBe('0.0416');
  });
});

describe('Molares Volumen: Aufgaben', () => {
  it('alle Arten, beide Niveaus, Antworten prüfbar', () => {
    const kinds = new Set<string>();
    let lvl2 = 0;
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      if (t.level === 2) lvl2++;
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, 'x')).toBe(null);
      if (!t.choices) expect(checkTask(t, String(t.answer * 1.2 + 1))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
    expect(lvl2).toBeGreaterThanOrEqual(20);
  });
  it('Komma und Einheit werden akzeptiert', () => {
    const t = makeTask(TASK_KINDS.indexOf('VFromN') + 1);
    expect(checkTask(t, `${String(t.answer).replace('.', ',')} L`)).toBe(true);
  });
  it('Knallgas: halb so viel Sauerstoff', () => {
    const t = makeTask(TASK_KINDS.indexOf('reactionV') + 1);
    expect(t.text.de).toContain('2 H₂ + O₂');
    expect(t.answer * 2).toBeGreaterThanOrEqual(2);
  });
});
