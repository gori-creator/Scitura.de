import { describe, expect, it } from 'vitest';
import { availability, harvest, RESERVES } from '../src/simulations/chemie/boden/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/boden/tasks';

describe('Boden: Übungsaufgaben', () => {
  it('liefert 12 Arten, 6 grundlegend und 6 erhöht, und löst sie mit der Musterlösung', () => {
    for (let n = 1; n <= 36; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(((n - 1) % TASK_COUNT) + 1 <= 6 ? 'basic' : 'advanced');
      const answer = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, answer), `Aufgabe ${n}`).toBe('ok');
      expect(t.solution.de.length).toBeGreaterThan(10);
    }
  });
  it('Prüfwerte: Kalkbedarf, Nitrat, Kationen', () => {
    expect(makeTask(11).answer).toBeGreaterThan(0);
    expect(availability('n', 6.5)).toBeGreaterThan(0.9);
    expect(availability('cd', 5)).toBeGreaterThan(availability('cd', 7));
  });
});

describe('Boden: Empfehlung', () => {
  it('Stickstoff begrenzt bei beiden Bodenvorräten', () => {
    for (const reserve of ['gut', 'arm'] as const) {
      const need = (c: number, have: number) => Math.max(0, Math.ceil((Math.log(20) / c - have) / 10) * 10);
      const k = RESERVES[reserve].kg;
      const h = harvest({ N: 160, P: need(0.0384, k.P), K: need(0.0115, k.K) }, reserve);
      expect(h.limiting, reserve).toBe('N');
    }
  });
});
