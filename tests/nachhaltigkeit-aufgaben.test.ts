import { describe, expect, it } from 'vitest';
import { aePercent, checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/nachhaltigkeit/tasks';

describe('Nachhaltigkeit: Aufgaben', () => {
  it('liefert für jede Nummer eine vollständige Aufgabe in beiden Sprachen', () => {
    for (let n = 1; n <= 5 * TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      for (const l of [t.question, t.solution]) {
        expect(l.de.length).toBeGreaterThan(5);
        expect(l.en.length).toBeGreaterThan(5);
        expect(l.de).not.toContain('NaN');
        expect(l.en).not.toContain('NaN');
        expect(l.de).not.toContain('undefined');
      }
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, `${t.answer + 10 * (t.tolerance ?? 1) + 1}`)).toBe('wrong');
      }
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });

  it('rechnet die Lösungen aus dem Modell (Prüfwerte des Steckbriefs)', () => {
    expect(aePercent('nh3')).toBeCloseTo(100, 6);
    expect(aePercent('chlorhydrin')).toBeCloseTo(25.5, 1);
    expect(aePercent('gaerung')).toBeCloseTo(51.1, 1);
    expect(aePercent('reform')).toBeCloseTo(15.5, 1);
    expect(aePercent('elektrolyse')).toBeCloseTo(11.2, 1);
    expect(aePercent('ass')).toBeCloseTo(75.0, 1);
    // Aufgabe 5: Gleichstand ≈ 171 g/kWh, Aufgabe 9: Chlorhydrinverfahren
    expect(makeTask(5).answer).toBeCloseTo(171.4, 1);
    expect(makeTask(9).answer).toBeCloseTo(25.5, 1);
  });

  it('nimmt Antworten mit Einheit und Dezimalkomma an', () => {
    const t = makeTask(5);
    expect(checkTask(t, '171 g/kWh')).toBe('ok');
    expect(checkTask(t, '171,4')).toBe('ok');
    const w = makeTask(9);
    expect(checkTask(w, '25,5 %')).toBe('ok');
  });
});
