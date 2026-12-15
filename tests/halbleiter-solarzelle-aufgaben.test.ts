import { describe, expect, it } from 'vitest';
import { cutoffWavelength, lightCurrent, MATERIALS, maxPowerPoint, openCircuitVoltage, photonEnergy, photonSplit, thermalVoltage } from '../src/simulations/chemie/halbleiter-solarzelle/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/halbleiter-solarzelle/tasks';

describe('Halbleiter und Solarzelle: Aufgaben', () => {
  it('12 Arten, 6 grundlegend und 6 erhöht', () => {
    const levels = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(6);
    expect(levels.filter((l) => l === 'advanced')).toHaveLength(6);
  });

  it('Auswahlaufgaben: richtige Nummer wird erkannt, alle Antworten verschieden', () => {
    for (let n = 1; n <= 72; n++) {
      const t = makeTask(n);
      if (!t.options) continue;
      expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
      expect(checkTask(t, String(t.answer + 1))).toBe('ok');
      expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      expect(checkTask(t, '9')).toBe('invalid');
    }
  });

  it('Rechenaufgaben: Lösung mit Einheit und Komma wird erkannt, falsche Zahl nicht', () => {
    for (let n = 1; n <= 72; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      const dec = t.tolerance! < 0.1 ? 3 : 2;
      expect(checkTask(t, t.answer.toFixed(dec).replace('.', ','))).toBe('ok');
      expect(checkTask(t, `${t.answer.toFixed(dec)} ${t.unit}`)).toBe('ok');
      expect(checkTask(t, String(t.answer * 2 + 10))).toBe('wrong');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });

  it('Lösungen stammen aus dem Modell', () => {
    for (let n = 5; n <= 72; n += 12) {
      const t = makeTask(n);
      expect(t.unit === 'A' ? Math.abs(t.answer - lightCurrent({ irradiance: Math.round((t.answer / 4) * 1000), celsius: 25 })) : 0).toBeLessThan(1e-9);
      if (t.unit === 'V') expect(t.answer).toBeGreaterThan(0.55);
      if (t.unit === 'V') expect(t.answer).toBeLessThan(0.69);
    }
    for (let n = 7; n <= 72; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('nm');
      expect([0.66, 1.12, 1.42, 1.8, 2.0, 2.5, 3.26].some((g) => Math.abs(cutoffWavelength(g) - t.answer) < 1e-9)).toBe(true);
    }
    for (let n = 8; n <= 72; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('eV');
      expect(Math.round(1239.84 / t.answer)).toBe(Math.round(1239.84 / photonEnergy(1239.84 / t.answer)));
    }
    for (let n = 9; n <= 72; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('%');
      expect(t.answer).toBeGreaterThan(0);
      expect(t.answer).toBeLessThanOrEqual(100);
    }
  });

  it('Prüfwerte: Silicium bei 500 nm 45 %, Leerlaufspannung 0,68 V, größte Leistung 2,29 W', () => {
    const sp = photonSplit(500);
    expect((sp.usable / sp.energy) * 100).toBeCloseTo(45.2, 0);
    expect(openCircuitVoltage({ irradiance: 1000, celsius: 25 })).toBeCloseTo(0.68, 3);
    expect(maxPowerPoint({ irradiance: 1000, celsius: 25 }).p).toBeCloseTo(2.29, 2);
    expect(MATERIALS.si.gap).toBeCloseTo(1.12, 2);
  });

  it('Aufgabe 12: halbe Lichtstärke senkt die Leerlaufspannung um U_T · ln 2', () => {
    const half = openCircuitVoltage({ irradiance: 500, celsius: 25 });
    const full = openCircuitVoltage({ irradiance: 1000, celsius: 25 });
    expect(full - half).toBeCloseTo(thermalVoltage(25) * Math.log(2), 3);
    for (let n = 12; n <= 72; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe(12);
      expect(t.unit).toBe('V');
      expect(t.answer).toBeGreaterThan(0.6);
      expect(t.answer).toBeLessThan(0.71);
    }
  });

  it('Zahlen wechseln mit der Aufgabennummer, Texte in beiden Sprachen, deutsche Zahlen mit Komma', () => {
    const answers = new Set(Array.from({ length: 6 }, (_, i) => makeTask(7 + 12 * i).answer));
    expect(answers.size).toBeGreaterThan(2);
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de).not.toMatch(/\d\.\d/);
      expect(t.solution.de).not.toMatch(/(^|\s)-\d/);
    }
  });
});
