import { describe, expect, it } from 'vitest';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer } from '../src/simulations/mathematik/binomische-formeln/tasks';
import { sumText } from '../src/simulations/mathematik/binomische-formeln/text';
import { blocks, cross, kindOf, patio, polyOf, puzzle } from '../src/simulations/mathematik/binomische-formeln/views';

describe('Binomische Formeln: neue Ansichten', () => {
  it('Malkreuz stimmt mit dem eingesetzten Produkt überein', () => {
    for (let c1 = 1; c1 <= 5; c1++)
      for (let d1 = -9; d1 <= 9; d1++)
        for (let d2 = -9; d2 <= 9; d2 += 3) {
          const k = cross(c1, d1, 2, d2);
          for (const x of [-3, 0, 2, 7]) expect(k.xx * x * x + (k.m1 + k.m2) * x + k.c + 0).toBe((c1 * x + d1) * (2 * x + d2) + 0);
        }
  });
  it('erkennt die drei Formeln', () => {
    expect(kindOf(1, 3, 1, 3)).toBe('plus');
    expect(kindOf(2, -5, 2, -5)).toBe('minus');
    expect(kindOf(1, 4, 1, -4)).toBe('third');
    expect(kindOf(1, 4, 2, -4)).toBe('none');
    expect(kindOf(1, 0, 1, 0)).toBe('none');
    expect(polyOf(cross(2, -5, 2, -5), 'de')).toBe('4x² − 20x + 25');
    expect(polyOf(cross(1, 4, 1, -4), 'de')).toBe('x² − 16');
  });
  it('Terrasse: alte und neue Platten ergeben das große Quadrat', () => {
    for (let n = 2; n <= 12; n++) for (let k = 1; k <= 4; k++) {
      const p = patio(n, k);
      expect(p.old + p.added).toBe(p.total);
      expect(2 * p.strip + p.corner).toBe(p.added);
    }
  });
  it('acht Quader füllen den Würfel', () => {
    for (const [a, b] of [[3, 2], [10, 6], [1, 0.5]] as const) {
      const all = blocks(a, b);
      expect(all).toHaveLength(8);
      expect(all.reduce((s, q) => s + q.volume, 0)).toBeCloseTo((a + b) ** 3, 9);
      expect([0, 1, 2, 3].map((n) => all.filter((q) => q.n === n).length)).toEqual([1, 3, 3, 1]);
    }
  });
  it('Puzzle: nur die passende Zahl ergibt ein Quadrat', () => {
    expect(puzzle(6, 9)).toMatchObject({ h: 3, perfect: true, missing: 0 });
    expect(puzzle(8, 12)).toMatchObject({ h: 4, perfect: false, missing: 4 });
    expect(puzzle(5, 6)).toMatchObject({ h: 2, odd: true, perfect: false });
    expect(puzzle(0, 0).perfect).toBe(true);
    for (let p = 0; p <= 12; p++) expect(Array.from({ length: 37 }, (_, q) => puzzle(p, q)).filter((z) => z.perfect)).toHaveLength(p % 2 ? 0 : 1);
  });
});

describe('Binomische Formeln: Aufgaben', () => {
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
  /** Term „4x² − 20x + 25“ oder „(x + 3)²“ an der Stelle x auswerten. */
  const value = (term: string, x: number) => {
    const js = term.replace(/−/g, '-').replace(/(\d)(?=[x(])/g, '$1*').replace(/\)\(/g, ')*(').replace(/²/g, '**2').replace(/x/g, `(${x})`);
    return Function(`return ${js}`)() as number;
  };
  it('bei Auswahlaufgaben passt genau der richtige Term', () => {
    for (const t of all) {
      if (!t.choices || t.type.startsWith('truth')) continue;
      const src = t.question.de.replace(/^(Multipliziere aus|Schreib als Produkt): /, '');
      const fraction = /^Kürze \((.*)\) : \((.*)\) für/.exec(src);
      const goal = (x: number) => (fraction ? value(fraction[1]!, x) / value(fraction[2]!, x) : value(src, x));
      const fits = t.choices.map((c) => [10, 11.5, -13].every((x) => Math.abs(value(c.de, x) - goal(x)) < 1e-6));
      expect(fits.filter(Boolean), t.question.de).toHaveLength(1);
      expect(fits.indexOf(true) + 1).toBe(t.answer);
    }
  });
  it('Zahlenaufgaben nachgerechnet', () => {
    for (const t of all) {
      const q = t.question.de;
      if (t.type === 'mental') expect(t.answer).toBe(Number(/(\d+)²/.exec(q)![1]) ** 2);
      if (t.type === 'cubeMental') expect(t.answer).toBe(Number(/(\d+)³$/.exec(q)![1]) ** 3);
      if (t.type === 'product') {
        const m = /(\d+) · (\d+)/.exec(q)!;
        expect(t.answer).toBe(Number(m[1]) * Number(m[2]));
      }
      if (t.type === 'vertex') {
        const [l, r] = q.replace(/ \+ e\..*/, '').split(' = ');
        for (const x of [0, 2, -5]) expect(value(r!, x) + t.answer).toBe(value(l!, x));
      }
      if (t.type === 'cells' || t.type === 'coef' || t.type === 'general') {
        const f = (x: number) => value(/: (.*)\. Welche/.exec(q)![1]!, x);
        expect((f(1) - f(-1)) / 2).toBe(t.answer);
      }
    }
  });
  it('wahr und falsch kommen etwa gleich oft vor', () => {
    const t = all.filter((x) => x.type.startsWith('truth'));
    const yes = t.filter((x) => x.answer === 1).length / t.length;
    expect(yes).toBeGreaterThan(0.3);
    expect(yes).toBeLessThan(0.7);
  });
  it('liest Zahlen und schreibt Terme in üblicher Form', () => {
    expect(parseAnswer('25/4')).toBe(6.25);
    expect(parseAnswer('c = 6,25')).toBe(6.25);
    expect(parseAnswer('21 Platten')).toBe(21);
    expect(parseAnswer('−12x')).toBe(-12);
    expect(parseAnswer('54 cm³')).toBe(54);
    expect(parseAnswer('abc')).toBeNull();
    expect(sumText([[1, 'x²'], [-1, 'x'], [0, '']], 'de')).toBe('x² − x');
  });
});
