import { describe, expect, it } from 'vitest';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer, vertexText } from '../src/simulations/mathematik/quadratische-funktion/tasks';
import { archY, carPosition, EQUATIONS, METHODS, middleGap, ruleOfThumb, stopping, zeroSteps } from '../src/simulations/mathematik/quadratische-funktion/views';

describe('Quadratische Funktion: neue Ansichten', () => {
  it('Mitte ± Abstand trifft die Nullstellen', () => {
    for (const [a, b, c] of EQUATIONS) {
      const { mid, gap2 } = middleGap(a, b, c);
      expect(Math.sign(Math.round(gap2 * 1e9))).toBe(Math.sign(b * b - 4 * a * c));
      if (gap2 < 0) continue;
      for (const k of [-1, 1]) {
        const x = mid + k * Math.sqrt(gap2);
        expect(a * x * x + b * x + c).toBeCloseTo(0, 9);
      }
    }
  });
  it('alle drei Verfahren enden bei denselben Lösungen und sind sauber geschrieben', () => {
    for (const [a, b, c] of EQUATIONS)
      for (const l of ['de', 'en'] as const) {
        const ends = METHODS.map((m) => {
          const s = zeroSteps(a, b, c, m, l);
          expect(s).toHaveLength(4);
          expect(s.slice(0, 3).some((t) => t.spoil)).toBe(false);
          for (const t of s) for (const x of t.lines) expect(x).not.toMatch(/NaN|undefined|\+ −|-\d|\+ 0\b|− 0\b/);
          return s[3]!.lines.slice(-2).filter((x) => !x.includes('±') && /^(x[₁₂]? [=≈]|keine|no)/.test(x)).join();
        });
        expect(new Set(ends).size).toBe(1);
        expect(ends[0]).not.toBe('');
      }
  });
  it('schreibt die Rechnung wie im Heft', () => {
    expect(zeroSteps(1, -2, -3, 'pq', 'de')[2]!.lines[1]).toBe('x = 1 ± √(1 + 3) = 1 ± √4');
    expect(zeroSteps(2, -8, 6, 'complete', 'de')[2]!.lines).toEqual(['x² − 4x + 4 = −3 + 4', '(x − 2)² = 1']);
    expect(zeroSteps(1, 4, 4, 'pq', 'de')[3]!.lines).toEqual(['x = −2']);
  });
  it('Brückenbogen: Füße am Boden, Scheitel in der Mitte', () => {
    for (const w of [20, 60, 120]) for (const h of [5, 20, 40]) {
      expect(archY(w, h, 0)).toBe(0);
      expect(archY(w, h, w)).toBe(0);
      expect(archY(w, h, w / 2)).toBeCloseTo(h, 9);
    }
    expect(archY(60, 20, 12)).toBeCloseTo(12.8, 9);
  });
  it('doppeltes Tempo: vierfacher Bremsweg, doppelter Reaktionsweg', () => {
    for (const g of ['dry', 'wet', 'snow'] as const) {
      const [a, b] = [stopping(50, g), stopping(100, g)];
      expect(b.brake / a.brake).toBeCloseTo(4, 9);
      expect(b.react / a.react).toBeCloseTo(2, 9);
      expect(carPosition(100, g, b.time)).toBeCloseTo(b.react + b.brake, 9);
      expect(carPosition(100, g, b.time + 5)).toBeCloseTo(b.react + b.brake, 9);
    }
    expect(stopping(100, 'dry').brake).toBeCloseTo(48.23, 2);
    expect(ruleOfThumb(50)).toBe(25);
  });
});

describe('Quadratische Funktion: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  it('alle Arten kommen vor, Lösungen gelten, falsche nicht', () => {
    expect(new Set(all.map((t) => t.type)).size).toBe(BASIC_TYPES.length + ADVANCED_TYPES.length);
    for (const t of all) {
      expect(Number.isFinite(t.answer), t.question.de).toBe(true);
      for (const s of [String(t.answer), String(t.answer).replace('.', ',').replace('-', '−')]) expect(checkTask(t, s).ok, `${t.question.de} ${s}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)).ok).toBe(false);
      if (!t.choices) expect(checkTask(t, String(-t.answer)).ok).toBe(t.answer === 0);
      else {
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size, t.question.de).toBe(t.choices.length);
      }
      for (const x of [t.question, t.solution, t.hint, ...(t.choices ?? [])]) for (const s of [x.de, x.en]) expect(s).not.toMatch(/NaN|undefined|-\d|Infinity|\+ −|--|\+ 0\b|\b1x/);
      for (const s of [t.question.en, t.solution.en]) expect(s).not.toMatch(/·|\d,\d(?!\d\d)/);
    }
  });
  /** Term „2(x − 3)² + 1“ oder „x² − 4x“ an der Stelle x auswerten. */
  const value = (text: string, x: number) => {
    const js = text.replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)(?=[x(])/g, '$1*').replace(/\)\(/g, ')*(').replace(/-(?=[x(])/g, '-1*').replace(/²/g, '**2').replace(/x/g, `(${x})`);
    return Function(`return ${js}`)() as number;
  };
  it('Aufgaben aus dem Text nachgerechnet', () => {
    for (const t of all) {
      const q = t.question.de;
      const body = (/(?:f\(x\)|y) = ([^?]*?)(?:\. |\?|$)/.exec(q) ?? [])[1];
      if (t.type === 'value') expect(value(body!, Number(/f\((−?\d+)\)/.exec(q)![1]!.replace('−', '-')))).toBeCloseTo(t.answer, 9);
      if (t.type === 'factored') expect(value(body!, t.answer)).toBeCloseTo(0, 9);
      if (t.type === 'toGeneral') expect(value(body!, 0)).toBeCloseTo(t.answer, 9);
      if (t.type === 'toVertex') {
        const min = Math.min(...Array.from({ length: 161 }, (_, i) => value(body!, (i - 80) / 10)));
        expect(min).toBeCloseTo(t.answer, 9);
      }
      if (t.type === 'pq') expect(value(q.split(' = 0')[0]!, t.answer)).toBeCloseTo(0, 9);
      if (t.type === 'count') {
        const ys = Array.from({ length: 321 }, (_, i) => value(body!, (i - 160) / 20));
        const ext = Math.abs(Math.min(...ys)) < 1e-9 || Math.abs(Math.max(...ys)) < 1e-9 ? 2 : Math.min(...ys) * Math.max(...ys) < 0 ? 3 : 1;
        expect(t.answer, q).toBe(ext);
      }
      if (t.type === 'touch') {
        const b = Number(/x² ([+−] \d+)x/.exec(q)![1]!.replace('−', '-').replace(' ', ''));
        expect(b * b - 4 * t.answer).toBeCloseTo(0, 9);
      }
      if (t.type === 'line') expect(value(/und y = (.*)\?/.exec(q)![1]!, t.answer)).toBeCloseTo(t.answer ** 2, 9);
    }
  });
  it('gezeichnete Parabel gehört zur Lösung', () => {
    for (const t of all) {
      if (t.type !== 'match' || t.sketch.kind !== 'plot') continue;
      const { a, d, e } = t.sketch.curves[0]!;
      const fits = t.choices!.map((c) => [0, 1, 4].every((x) => Math.abs(value(c.de.slice(4), x) - (a * (x - d) ** 2 + e)) < 1e-9));
      expect(fits.filter(Boolean)).toHaveLength(1);
      expect(fits.indexOf(true) + 1).toBe(t.answer);
    }
  });
  it('wahr und falsch kommen etwa gleich oft vor', () => {
    const t = all.filter((x) => x.type.startsWith('truth'));
    const yes = t.filter((x) => x.answer === 1).length / t.length;
    expect(yes).toBeGreaterThan(0.3);
    expect(yes).toBeLessThan(0.7);
  });
  it('liest Zahlen und schreibt Terme in üblicher Form', () => {
    expect(parseAnswer('−1/2')).toBe(-0.5);
    expect(parseAnswer('x = 2,5')).toBe(2.5);
    expect(parseAnswer('64 m')).toBe(64);
    expect(parseAnswer('70 km/h')).toBe(70);
    expect(vertexText(-1, 2, 3, 'de')).toBe('−(x − 2)² + 3');
    expect(vertexText(0.5, 0, -1, 'en')).toBe('0.5x² − 1');
  });
});
