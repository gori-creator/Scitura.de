import { describe, expect, it } from 'vitest';
import { checkTask, result, SAMPLES, TASK_KINDS, taskFor, TESTS, UNKNOWN } from '../src/simulations/chemie/nachweise/model';

describe('Nachweise: Ergebnisse', () => {
  it('jeder Test hat einen eindeutigen positiven Fall', () => {
    expect(result('glimm', 'o2').positive).toBe(true);
    expect(result('knall', 'h2').positive).toBe(true);
    expect(result('kalk', 'co2').positive).toBe(true);
    expect(result('wasser', 'h2o').positive).toBe(true);
    expect(result('silber', 'nacl').positive).toBe(true);
    expect(result('barium', 'na2so4').positive).toBe(true);
    expect(result('flamme', 'licl').positive).toBe(true);
  });

  it('typische Negativ-Fälle', () => {
    expect(result('glimm', 'luft').positive).toBe(false);
    expect(result('kalk', 'o2').positive).toBe(false);
    expect(result('barium', 'nacl').positive).toBe(false);
    expect(result('silber', 'na2so4').positive).toBe(false);
    expect(result('wasser', 'o2').positive).toBe(false);
  });

  it('jede Probe ist durch mindestens einen Test erkennbar', () => {
    for (const s of SAMPLES) {
      if (s === 'luft') continue;
      expect(TESTS.some((t) => result(t, s).positive)).toBe(true);
    }
  });

  it('unbekannte Proben sind voneinander unterscheidbar', () => {
    const sig = (s: (typeof SAMPLES)[number]) => TESTS.map((t) => `${result(t, s).positive}${result(t, s).color ?? ''}`).join('|');
    const set = new Set(UNKNOWN.map(sig));
    expect(set.size).toBe(UNKNOWN.length);
  });

  it('positive Ergebnisse haben eine Gleichung', () => {
    for (const t of TESTS) for (const s of SAMPLES) if (result(t, s).positive) expect(result(t, s).eq).toBeTruthy();
  });
});

describe('Nachweise: Aufgaben', () => {
  it('alle Aufgabenarten, lösbar', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 36; n++) {
      const t = taskFor(n);
      kinds.add(t.kind);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String((t.answer % 3) + 1))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
    expect(checkTask(taskFor(1), '')).toBeNull();
  });
});
