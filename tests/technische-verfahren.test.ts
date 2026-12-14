import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation } from '../src/sim-core/chem';
import {
  checkTask,
  COAL_HEATING_VALUE,
  effectivenessEqual,
  energyCalc,
  EXHAUST_HEAT,
  exchanger,
  makeTask,
  massOf,
  mainLoss,
  REACTION_INFO,
  REACTIONS,
  splitPortions,
  TASK_KINDS,
  taskFor,
  theoreticalMass,
  usefulEnergy,
  yieldCalc,
} from '../src/simulations/chemie/technische-verfahren/model';

describe('Technische Verfahren: Gleichungen', () => {
  it('jede angezeigte Gleichung ist ausgeglichen', () => {
    for (const id of REACTIONS) {
      const eq = parseEquation(REACTION_INFO[id].equation);
      expect(checkBalance(eq).balanced, id).toBe(true);
    }
  });

  it('Einsatzstoff und Produkt stehen mit ihren Koeffizienten in der Gleichung', () => {
    for (const id of REACTIONS) {
      const r = REACTION_INFO[id];
      const eq = parseEquation(r.equation);
      expect(eq.reactants.some((t) => t.coefficient === r.reactant.nu)).toBe(true);
      expect(massOf(r.product.formula)).toBeGreaterThan(0);
      expect(eq.products.some((t) => t.coefficient === r.product.nu)).toBe(true);
    }
  });
});

describe('Technische Verfahren: theoretische Masse (von Hand gerechnet)', () => {
  it('Kalkbrennen: aus 1000 kg CaCO₃ werden 560,3 kg CaO', () => {
    // M(CaCO₃) = 100,087 g/mol, M(CaO) = 56,077 g/mol
    expect(theoreticalMass('kalk', 1000)).toBeCloseTo((1000 * 56.0774) / 100.0869, 1);
    expect(theoreticalMass('kalk', 1000)).toBeCloseTo(560.3, 0);
  });

  it('Eisen: aus 1000 kg Fe₂O₃ werden 699,4 kg Fe (Massenanteil 69,9 %)', () => {
    expect(theoreticalMass('eisen', 1000)).toBeCloseTo(699.4, 0);
  });

  it('Kupfer: aus 1000 kg CuO werden 798,9 kg Cu', () => {
    expect(theoreticalMass('kupfer', 1000)).toBeCloseTo(798.9, 0);
  });

  it('Massenerhaltung: theoretische Masse Produkt ≤ Einsatzmasse (außer Gasabgabe)', () => {
    for (const id of REACTIONS) expect(theoreticalMass(id, 100)).toBeLessThan(100);
  });
});

describe('Technische Verfahren: Ausbeute', () => {
  const base = { reaction: 'kalk' as const, mIn: 1000, conversion: 1, side: 0, loss: 0 };

  it('ohne Verluste 100 %', () => {
    const r = yieldCalc(base);
    expect(r.yield).toBeCloseTo(1, 12);
    expect(r.mOut).toBeCloseTo(r.mTheo, 9);
    expect(mainLoss(r)).toBeNull();
  });

  it('Faktoren multiplizieren sich: 90 % · 95 % · 98 % = 83,79 %', () => {
    const r = yieldCalc({ ...base, conversion: 0.9, side: 0.05, loss: 0.02 });
    expect(r.yield).toBeCloseTo(0.9 * 0.95 * 0.98, 12);
    expect(r.yield * 100).toBeCloseTo(83.79, 2);
  });

  it('die Teile ergeben immer die theoretische Masse', () => {
    for (const re of REACTIONS) {
      const r = yieldCalc({ reaction: re, mIn: 640, conversion: 0.83, side: 0.12, loss: 0.07 });
      const s = r.parts.product + r.parts.unreacted + r.parts.side + r.parts.lost;
      expect(s).toBeCloseTo(r.mTheo, 9);
      expect(r.mOut).toBeCloseTo(r.yield * r.mTheo, 9);
    }
  });

  it('Stoffmenge: 1000 kg CaCO₃ sind 9,991 kmol', () => {
    expect(yieldCalc(base).nIn).toBeCloseTo(9.991, 3);
  });

  it('größter Verlust wird erkannt', () => {
    expect(mainLoss(yieldCalc({ ...base, conversion: 0.7 }))).toBe('unreacted');
    expect(mainLoss(yieldCalc({ ...base, side: 0.3 }))).toBe('side');
    expect(mainLoss(yieldCalc({ ...base, loss: 0.2 }))).toBe('lost');
  });

  it('Teilchenportionen ergeben immer 20', () => {
    for (const [u, s, v] of [[0.92, 0.04, 0.03], [1, 0, 0], [0.5, 0.3, 0.2], [0.77, 0.11, 0.05]] as const) {
      const d = yieldCalc({ ...base, conversion: u, side: s, loss: v }).dots;
      expect(d.product + d.unreacted + d.side + d.lost).toBe(20);
    }
    expect(yieldCalc(base).dots.product).toBe(20);
  });

  it('größter Rest verteilt', () => {
    expect(splitPortions([1, 1, 1], 20).reduce((a, b) => a + b, 0)).toBe(20);
    expect(splitPortions([0, 0, 0, 0], 20).reduce((a, b) => a + b, 0)).toBe(20);
  });
});

describe('Technische Verfahren: Energiebilanz', () => {
  it('Reaktionswärme des Kalkbrennens: 179,2 kJ/mol, je kg CaO 3,20 MJ', () => {
    // Δ_rH° = −634,9 − 393,5 + 1207,6 = +179,2 kJ/mol (CRC, wie im Kern)
    expect(usefulEnergy()).toBeCloseTo(179.2 / 56.0774, 2);
    expect(usefulEnergy()).toBeCloseTo(3.2, 1);
  });

  it('Beispiel ohne Rückgewinnung: Wandverlust 15 % → 6,58 MJ/kg, Wirkungsgrad 48,5 %', () => {
    const e = energyCalc(0.15, 0);
    expect(e.input).toBeCloseTo((usefulEnergy() + EXHAUST_HEAT) / 0.85, 9);
    expect(e.input).toBeCloseTo(6.58, 2);
    expect(e.efficiency).toBeCloseTo(0.4855, 3);
    expect(e.coalPerTon).toBeCloseTo((e.input * 1000) / COAL_HEATING_VALUE, 6);
    expect(e.saving).toBeCloseTo(0, 12);
  });

  it('Rückgewinnung 70 %: 4,61 MJ/kg, Wirkungsgrad 69,4 %', () => {
    const e = energyCalc(0.15, 0.7);
    expect(e.input).toBeCloseTo(4.61, 2);
    expect(e.efficiency).toBeCloseTo(0.694, 3);
    expect(e.saving).toBeCloseTo(1 - 4.61 / 6.58, 2);
  });

  it('Energieerhaltung: zugeführt = Nutzen + Wand + Abgas, für viele Einstellungen', () => {
    for (const w of [0.05, 0.15, 0.3, 0.5]) {
      for (const r of [0, 0.3, 0.7, 1]) {
        const e = energyCalc(w, r);
        expect(e.useful + e.wall + e.exhaust).toBeCloseTo(e.input, 9);
        expect(e.recovered + e.exhaust).toBeCloseTo(EXHAUST_HEAT, 9);
      }
    }
  });

  it('mehr Dämmung und mehr Rückgewinnung geben höheren Wirkungsgrad', () => {
    expect(energyCalc(0.05, 0).efficiency).toBeGreaterThan(energyCalc(0.3, 0).efficiency);
    expect(energyCalc(0.15, 0.9).efficiency).toBeGreaterThan(energyCalc(0.15, 0).efficiency);
  });
});

describe('Technische Verfahren: Wärmetauscher', () => {
  const inp = { k: 2, r: 1, thIn: 90, tcIn: 20 };

  it('Randbedingungen: Eintrittstemperaturen stimmen', () => {
    for (const mode of ['gleich', 'gegen'] as const) {
      const e = exchanger({ ...inp, mode });
      expect(e.th(0)).toBeCloseTo(90, 9);
      if (mode === 'gleich') expect(e.tc(0)).toBeCloseTo(20, 9);
      else expect(e.tc(1)).toBeCloseTo(20, 9);
    }
  });

  it('Energiebilanz: Wärmeabgabe des heißen = Aufnahme des kalten Stroms (r = Ch/Cc)', () => {
    for (const mode of ['gleich', 'gegen'] as const) {
      for (const r of [0.5, 1, 1.5, 2]) {
        const e = exchanger({ ...inp, mode, r });
        const heat = r * (90 - e.thOut);
        const gain = mode === 'gleich' ? e.tcOut - 20 : e.tcOut - 20;
        expect(gain).toBeCloseTo(heat, 6);
      }
    }
  });

  it('Gleichstrom, r = 1, k = 1: Austritt kalt 50,3 °C (20 + 70 · (1 − e⁻²)/2)', () => {
    const e = exchanger({ ...inp, mode: 'gleich', k: 1 });
    expect(e.tcOut).toBeCloseTo(20 + (70 * (1 - Math.exp(-2))) / 2, 9);
    expect(e.tcOut).toBeCloseTo(50.3, 1);
  });

  it('Gleichstrom erreicht nie die Mischtemperatur (55 °C bei gleichen Strömen)', () => {
    const e = exchanger({ ...inp, mode: 'gleich', k: 8 });
    expect(e.tcOut).toBeLessThan(55);
    expect(e.tcOut).toBeCloseTo(55, 1);
    expect(e.thOut).toBeCloseTo(55, 1);
  });

  it('Gegenstrom, r = 1: Wirksamkeit k/(1 + k), Austritt kalt = 90 − 70/(1 + k)', () => {
    for (const k of [1, 2, 4, 9]) {
      const e = exchanger({ ...inp, mode: 'gegen', k });
      expect(e.effectiveness).toBeCloseTo(k / (1 + k), 9);
      expect(e.tcOut).toBeCloseTo(90 - 70 / (1 + k), 9);
      expect(effectivenessEqual('gegen', k)).toBeCloseTo(k / (1 + k), 12);
    }
  });

  it('Gegenstrom ist bei gleicher Länge nie schlechter als Gleichstrom', () => {
    for (const k of [0.2, 0.5, 1, 2, 5, 8]) {
      for (const r of [0.5, 1, 1.7, 2]) {
        const a = exchanger({ ...inp, k, r, mode: 'gegen' });
        const b = exchanger({ ...inp, k, r, mode: 'gleich' });
        expect(a.effectiveness).toBeGreaterThanOrEqual(b.effectiveness - 1e-12);
      }
    }
  });

  it('im Gegenstrom erreicht das kalte Gut bei großer Länge fast die Eintrittstemperatur des heißen', () => {
    const e = exchanger({ ...inp, mode: 'gegen', k: 8 });
    expect(e.tcOut).toBeGreaterThan(90 - 10);
    expect(e.tcOut).toBeLessThan(90);
  });

  it('Wirksamkeit liegt immer zwischen 0 und 1, auch bei r ≠ 1 und in der Nähe von r = 1', () => {
    for (const mode of ['gleich', 'gegen'] as const) {
      for (const r of [0.5, 0.99, 1, 1.001, 2]) {
        for (const k of [0.2, 3, 8]) {
          const e = exchanger({ mode, k, r, thIn: 1000, tcIn: 20 });
          expect(e.effectiveness).toBeGreaterThanOrEqual(0);
          expect(e.effectiveness).toBeLessThanOrEqual(1 + 1e-9);
          expect(Number.isFinite(e.tcOut)).toBe(true);
        }
      }
    }
  });

  it('Temperaturen bleiben zwischen beiden Eintrittstemperaturen', () => {
    for (const mode of ['gleich', 'gegen'] as const) {
      const e = exchanger({ mode, k: 3, r: 1.4, thIn: 90, tcIn: 20 });
      for (let i = 0; i <= 20; i++) {
        const x = i / 20;
        expect(e.th(x)).toBeLessThanOrEqual(90 + 1e-9);
        expect(e.th(x)).toBeGreaterThanOrEqual(20 - 1e-9);
        expect(e.tc(x)).toBeLessThanOrEqual(90 + 1e-9);
        expect(e.tc(x)).toBeGreaterThanOrEqual(20 - 1e-9);
      }
    }
  });
});

describe('Technische Verfahren: Aufgaben', () => {
  it('jede Aufgabenart ist lösbar und die Lösung passt zur Antwort', () => {
    for (let n = 1; n <= 60; n++) {
      const t = taskFor(n);
      expect(TASK_KINDS).toContain(t.kind);
      if (t.choices.length) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String(t.answer === 1 ? 2 : 1))).toBe(false);
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer + 50))).toBe(false);
      }
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
    }
  });

  it('englische Texte enthalten keine deutschen Zahlen mit Komma', () => {
    for (let n = 1; n <= 60; n++) {
      const t = taskFor(n);
      expect(/\d,\d/.test(t.text.en.replace(/\d,\d\d\s?g\/mol/g, ''))).toBe(false);
    }
  });

  it('beide Niveaus kommen vor, mindestens sechs Aufgabenarten', () => {
    const levels = new Set(TASK_KINDS.map((k) => makeTask(k, () => 0.3).level));
    expect(levels.has(1) && levels.has(2)).toBe(true);
    expect(TASK_KINDS.length).toBeGreaterThanOrEqual(6);
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    const t = makeTask('theoKalk', () => 0);
    expect(t.answer).toBeCloseTo(Math.round(theoreticalMass('kalk', 100) * 10) / 10, 6);
    const c = makeTask('chain', () => 0);
    expect(c.answer).toBeCloseTo(Math.round(0.9 * 0.95 * 0.98 * 1000) / 10, 6);
    const x = makeTask('exchEps', () => 0.9);
    expect(x.answer).toBe(90);
  });

  it('ungültige Eingabe liefert null', () => {
    expect(checkTask(taskFor(1), 'abc')).toBeNull();
    expect(checkTask(taskFor(1), '')).toBeNull();
  });
});
