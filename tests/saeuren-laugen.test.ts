import { describe, expect, it } from 'vitest';
import { checkTask, indById, INDS, indMix, ionCounts, kindOf, mainHue, makeTask, ratioH3O, SAMPLES, sampleById, TASK_KINDS } from '../src/simulations/chemie/saeuren-laugen/model';

describe('Säuren und Laugen: Lösungen', () => {
  it('Einordnung nach pH', () => {
    expect(kindOf(1)).toBe('sauer');
    expect(kindOf(7)).toBe('neutral');
    expect(kindOf(13)).toBe('alkalisch');
    expect(kindOf(sampleById('essig').pH)).toBe('sauer');
    expect(kindOf(sampleById('seife').pH)).toBe('alkalisch');
  });
  it('ätzend nur bei starken Säuren und Laugen', () => {
    for (const s of SAMPLES) if (s.corrosive) expect(Math.abs(s.pH - 7)).toBeGreaterThan(5);
  });
});

describe('Säuren und Laugen: Indikatoren', () => {
  it('Universalindikator: rot – grün – violett', () => {
    const u = indById('universal');
    expect(mainHue(u, 1)).toBe('red');
    expect(mainHue(u, 7)).toBe('green');
    expect(mainHue(u, 13)).toBe('violet');
  });
  it('Phenolphthalein farblos bis pH 8, pink ab pH 10', () => {
    const p = indById('phph');
    expect(mainHue(p, 2)).toBe('colorless');
    expect(mainHue(p, 7)).toBe('colorless');
    expect(mainHue(p, 11)).toBe('pink');
  });
  it('Lackmus rot / blau, Bromthymolblau gelb / grün / blau', () => {
    expect(mainHue(indById('lackmus'), 3)).toBe('red');
    expect(mainHue(indById('lackmus'), 10)).toBe('blue');
    const b = indById('btb');
    expect(mainHue(b, 4)).toBe('yellow');
    expect(mainHue(b, 7)).toBe('green');
    expect(mainHue(b, 9)).toBe('blue');
  });
  it('Rotkohl: rot im Sauren, grün bis gelb im Alkalischen', () => {
    const k = indById('rotkohl');
    expect(mainHue(k, 1)).toBe('red');
    expect(['green', 'yellow']).toContain(mainHue(k, 12));
  });
  it('Mischanteil zwischen 0 und 1', () => {
    for (const ind of INDS)
      for (let pH = 0; pH <= 14; pH += 0.5) {
        const m = indMix(ind, pH);
        expect(m.t).toBeGreaterThanOrEqual(0);
        expect(m.t).toBeLessThanOrEqual(1);
      }
  });
});

describe('Säuren und Laugen: Teilchen', () => {
  it('sauer: nur H₃O⁺ gezeichnet, alkalisch: nur OH⁻, neutral: je eins', () => {
    expect(ionCounts(1).h3o).toBeGreaterThan(ionCounts(4).h3o);
    expect(ionCounts(1).oh).toBe(0);
    expect(ionCounts(13).oh).toBeGreaterThan(ionCounts(9).oh);
    expect(ionCounts(7)).toEqual({ h3o: 1, oh: 1 });
  });
  it('je pH-Stufe Faktor 10', () => {
    expect(ratioH3O(3, 5)).toBeCloseTo(100, 9);
  });
});

describe('Säuren und Laugen: Aufgaben', () => {
  it('alle Arten, Antworten prüfbar', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, 'x')).toBe(null);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      } else expect(checkTask(t, String(t.answer * 1.5 + 1))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
  });
});

describe('Säuren und Laugen: Farben in den Aufgaben', () => {
  it('Lackmus ist bei pH 7 violett (Mischfarbe im Umschlagbereich)', () => {
    expect(mainHue(indById('lackmus'), 7)).toBe('violet');
  });
});
