import { describe, expect, it } from 'vitest';
import { checkTask, cip, dl, fischerRule, isChiral, makeTask, molById, MOLS, TASK_KINDS } from '../src/simulations/chemie/chiralitaet/model';

describe('Chiralität', () => {
  it('bekannte Konfigurationen', () => {
    expect(cip(molById('glycerin'), 'a')).toBe('R'); // D-Glycerinaldehyd
    expect(dl(molById('glycerin'), 'a')).toBe('D');
    expect(cip(molById('milch'), 'a')).toBe('S'); // L-Milchsäure
    expect(dl(molById('milch'), 'a')).toBe('L');
    expect(cip(molById('alanin'), 'a')).toBe('S'); // L-Alanin
    expect(cip(molById('butanol'), 'a')).toBe('R');
  });

  it('Spiegelbild kehrt R/S und D/L um', () => {
    for (const m of MOLS.filter(isChiral)) {
      expect(cip(m, 'a')).not.toBe(cip(m, 'b'));
      if (m.dlGroup) expect(dl(m, 'a')).not.toBe(dl(m, 'b'));
    }
  });

  it('Fischer-Regel ergibt dasselbe wie die räumliche Rechnung', () => {
    for (const m of MOLS.filter(isChiral)) for (const f of ['a', 'b'] as const) expect(fischerRule(m, f)!.result, `${m.id} ${f}`).toBe(cip(m, f));
  });

  it('Propan-2-ol ist achiral', () => {
    expect(isChiral(molById('propanol'))).toBe(false);
    expect(cip(molById('propanol'), 'a')).toBeNull();
  });

  it('Aufgaben haben eine gültige Lösung', () => {
    let seed = 3;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const kind of TASK_KINDS) {
      for (let k = 0; k < 20; k++) {
        const t = makeTask(kind, r);
        if (t.choices) {
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.choices.length);
          expect(new Set(t.choices.map((c) => c.de)).size, kind).toBe(t.choices.length);
        }
        expect(checkTask(t, String(t.answer))).toBe(true);
      }
    }
  });
});
