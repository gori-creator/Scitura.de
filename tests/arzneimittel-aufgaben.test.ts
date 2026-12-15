import { describe, expect, it } from 'vitest';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/arzneimittel/tasks';

describe('Arzneimittel: Aufgaben', () => {
  for (let n = 1; n <= TASK_COUNT * 3; n++) {
    it(`Aufgabe ${n}: zweisprachig, Musterlösung wird erkannt`, () => {
      const t = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang].length).toBeGreaterThan(5);
        expect(t.solution[lang].length).toBeGreaterThan(5);
        for (const o of t.options ?? []) expect(o[lang].length).toBeGreaterThan(0);
      }
      expect(Number.isFinite(t.answer)).toBe(true);
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(2);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1000))).toBe('wrong');
      }
      expect(checkTask(t, 'abc')).toBe('invalid');
    });
  }

  it('Zahlen wechseln mit der Aufgabennummer', () => {
    const a = makeTask(7);
    const b = makeTask(7 + TASK_COUNT);
    expect(a.kind).toBe(b.kind);
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
  });

  it('sechs grundlegende und sechs erhöhte Aufgaben', () => {
    const lv = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1).level);
    expect(lv.filter((l) => l === 'basic').length).toBe(6);
    expect(lv.filter((l) => l === 'advanced').length).toBe(6);
  });
});
