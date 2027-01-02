import { describe, expect, it } from 'vitest';
import { amount, breakdown, checkTask, countingYears, makeTask, molarMassOf, NA, sci, smart, substanceById, SUBSTANCES, TASK_KINDS } from '../src/simulations/chemie/stoffmenge/model';

describe('Stoffmenge: Grundwerte', () => {
  it('Avogadro-Konstante und molare Massen', () => {
    expect(NA).toBe(6.02214076e23);
    expect(molarMassOf(substanceById('wasser'))).toBeCloseTo(18.015, 2);
    expect(molarMassOf(substanceById('eisen'))).toBeCloseTo(55.845, 2);
    expect(molarMassOf(substanceById('kochsalz'))).toBeCloseTo(58.44, 1);
    expect(molarMassOf(substanceById('zucker'))).toBeCloseTo(342.3, 0);
  });
  it('n = m : M, N = n · N_A, V = m : ρ', () => {
    const a = amount(substanceById('wasser'), 18.015);
    expect(a.n).toBeCloseTo(1, 3);
    expect(a.N).toBeCloseTo(NA, -20);
    expect(a.V).toBeCloseTo(18.015, 3);
    const fe = amount(substanceById('eisen'), 55.845);
    expect(fe.V).toBeCloseTo(7.1, 1);
    expect(fe.m1).toBeCloseTo(9.27e-23, 24);
  });
  it('1 mol jedes Stoffes: Volumen zwischen 1 und 400 cm³', () => {
    for (const s of SUBSTANCES) {
      const a = amount(s, molarMassOf(s));
      expect(a.V, s.id).toBeGreaterThan(1);
      expect(a.V, s.id).toBeLessThan(400);
    }
  });
  it('Zählen dauert etwa 1,9 · 10¹⁶ Jahre', () => {
    expect(countingYears(NA) / 1e16).toBeCloseTo(1.91, 1);
  });
});

describe('Stoffmenge: Formeln', () => {
  it('Aufgaben: nur Indizes tiefgestellt, nicht der Faktor vor dem Kristallwasser', () => {
    const texts = Array.from({ length: 400 }, (_, i) => makeTask(i + 1)).map((t) => t.text.de + t.solution.de).join('\n');
    expect(texts).toContain('CuSO₄·5H₂O');
    expect(texts).not.toMatch(/·[₀-₉]/);
  });
  it('Aufschlüsselung in Reihenfolge der Formel', () => {
    const b = breakdown('H2SO4');
    expect(b.ok).toBe(true);
    if (b.ok) {
      expect(b.rows.map((r) => [r.symbol, r.count])).toEqual([['H', 2], ['S', 1], ['O', 4]]);
      expect(b.M).toBeCloseTo(98.07, 1);
    }
    const c = breakdown('CuSO4·5H2O');
    expect(c.ok && c.M).toBeCloseTo(249.7, 0);
    const d = breakdown('Ca(OH)2');
    expect(d.ok && d.rows.map((r) => r.count)).toEqual([1, 2, 2]);
  });
  it('Fehler werden gemeldet', () => {
    expect(breakdown('').ok).toBe(false);
    expect(breakdown('Xy2').ok).toBe(false);
    expect(breakdown('Ca(OH2').ok).toBe(false);
  });
});

describe('Stoffmenge: Zahlen', () => {
  it('wissenschaftliche Schreibweise', () => {
    expect(sci('de', 6.022e23)).toBe('6,02 · 10²³');
    expect(sci('en', 9.27e-23)).toBe('9.27 · 10⁻²³');
    expect(smart('de', 0.5)).toBe('0,5');
    expect(smart('de', 1.234e24)).toBe('1,23 · 10²⁴');
  });
});

describe('Stoffmenge: Aufgaben', () => {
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
    expect(lvl2).toBe(24);
  });
  it('Komma und Einheit werden akzeptiert', () => {
    const t = makeTask(TASK_KINDS.indexOf('M') + 1);
    expect(checkTask(t, `${String(t.answer).replace('.', ',')} g/mol`)).toBe(true);
  });
});
