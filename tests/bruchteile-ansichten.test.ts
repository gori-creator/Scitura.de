import { describe, expect, it } from 'vitest';
import { area, coloredShare, FAIR_CASES, isQuarter } from '../src/simulations/mathematik/bruchteile/fair';
import { goodDenominators, gridFor, groupSize, parseMixed, partOf, QUANTITIES } from '../src/simulations/mathematik/bruchteile/model';
import { checkTask, makeTask, TASK_TYPES, taskType } from '../src/simulations/mathematik/bruchteile/tasks';

describe('Bruchteile: Schokolade, Mengen, Größen', () => {
  it('Tafel und Gruppen', () => {
    expect(gridFor(12)).toEqual({ cols: 4, rows: 3 });
    expect(gridFor(7)).toEqual({ cols: 7, rows: 1 });
    expect(groupSize(3)).toBe(4);
    expect(groupSize(5)).toBe(2);
    expect(groupSize(12)).toBe(1);
  });
  it('erst durch den Nenner, dann mal den Zähler', () => {
    expect(partOf(60, 3, 4)).toEqual({ one: 15, all: 45 });
    expect(partOf(200, 3, 5)).toEqual({ one: 40, all: 120 });
    expect(partOf(2000, 2, 5)).toEqual({ one: 400, all: 800 });
    expect(partOf(24, 3, 4)).toEqual({ one: 6, all: 18 });
    expect(partOf(QUANTITIES.geld.whole, 2, 5)).toEqual({ one: 16, all: 32 });
    expect(partOf(60, 3, 7)).toBeNull();
    expect(goodDenominators(60)).toEqual([2, 3, 4, 5, 6, 10, 12]);
  });
  it('gemischte Zahlen lesen', () => {
    expect(parseMixed('1 3/4')).toEqual({ w: 1, z: 3, n: 4 });
    expect(parseMixed('1+3 / 4')).toEqual({ w: 1, z: 3, n: 4 });
    expect(parseMixed('7/4')).toEqual({ w: 0, z: 7, n: 4 });
    expect(parseMixed('2')).toEqual({ w: 2, z: 0, n: 1 });
    expect(parseMixed('1/0')).toBeNull();
    expect(parseMixed('1,75')).toBeNull();
  });
});

describe('Bruchteile: Ist das ein Viertel?', () => {
  // von Hand im 4 × 4-Feld bestimmt, Fall 1 bis 16
  const expected = [true, true, false, true, true, true, true, false, true, false, true, false, false, true, false, true];
  it('Antworten stimmen mit den Flächen überein', () => {
    expect(FAIR_CASES.map(isQuarter)).toEqual(expected);
    expect(coloredShare(FAIR_CASES[2]!)).toBeCloseTo(6 / 16);
    expect(coloredShare(FAIR_CASES[7]!)).toBeCloseTo(1 / 2);
    expect(coloredShare(FAIR_CASES[9]!)).toBeCloseTo(2 / 16);
    expect(coloredShare(FAIR_CASES[14]!)).toBeCloseTo(7 / 16);
  });
  it('die Teile füllen die Figur genau', () => {
    const whole = { square: 16, circle: 4 * Math.PI, triangle: 4 * Math.sqrt(3) };
    for (const c of FAIR_CASES) expect(c.parts.reduce((s, p) => s + area(p), 0)).toBeCloseTo(whole[c.outline], 1);
  });
});

/** Die richtige Antwort, wie man sie eintippt. */
function right(t: ReturnType<typeof makeTask>): string {
  if (t.input === 'number' || t.input === 'choice') return String(t.answer);
  const { z, n } = t.frac!;
  return t.input === 'mixed' ? `${Math.floor(z / n)} ${z % n}/${n}` : `${z}/${n}`;
}

describe('Bruchteile: Aufgaben leicht und schwerer', () => {
  it('mindestens 12 Arten, feste Reihenfolge', () => {
    expect(TASK_TYPES.length).toBeGreaterThanOrEqual(12);
    expect(taskType(1)).toBe('read');
    expect(taskType(14)).toBe('read');
  });
  it('jede Aufgabe ist lösbar, falsche Antworten zählen nicht', () => {
    for (const level of [0, 1, 2] as const)
      for (let q = 1; q <= 390; q++) {
        const t = makeTask(q, level);
        if (t.input === 'color') {
          const n = t.picture.k === 'color' ? t.picture.n : 0;
          expect(n).toBeLessThanOrEqual(12);
          expect(checkTask(t, '', (1 << t.answer) - 1).ok).toBe(true);
          expect(checkTask(t, '', (1 << (t.answer + 1)) - 1).ok).toBe(false);
          continue;
        }
        expect(Number.isFinite(t.answer)).toBe(true);
        if (t.input === 'number') expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, right(t)).ok, `${level}/${q} ${t.question.de}`).toBe(true);
        const wrong = t.frac && t.input !== 'choice' ? `${t.frac.z + 1}/${t.frac.n}` : String(t.answer + 1);
        expect(checkTask(t, wrong).ok).toBe(false);
        expect(checkTask(t, '').empty).toBe(true);
        if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      }
  });
  it('gemischte Zahl verlangt die gemischte Schreibweise', () => {
    const t = makeTask(6, 1);
    expect(t.type).toBe('toMixed');
    expect(checkTask(t, `${t.frac!.z}/${t.frac!.n}`).ok).toBe(false);
  });
  it('Tausendertrennung gilt', () => {
    const t = { ...makeTask(3, 2), answer: 1800 };
    expect(checkTask(t, '1.800 m').ok).toBe(true);
  });
});
