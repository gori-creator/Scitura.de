import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { ANIMALS, answer, bodyTemp, CLASS_OF, CLASSES, DRYING, energy, has, nextEmpty, nextOpen, SPAN, stage, tadpole, withAnswer } from '../src/simulations/biologie/wirbeltiere/model';
import { ANIMAL_NAMES, CLASS_NAMES, CLUES } from '../src/simulations/biologie/wirbeltiere/names';
import { KINDS, makeTask } from '../src/simulations/biologie/wirbeltiere/tasks';

describe('wirbeltiere: Modelle', () => {
  it('Zuordnung: alle Klassen kommen vor, Zustand wird sauber gelesen', () => {
    expect(new Set(ANIMALS.map((a) => CLASS_OF[a])).size).toBe(5);
    const s = withAnswer('xs', 2, 'r');
    expect(s).toBe('-sr---------');
    expect(answer(s, 0)).toBeNull();
    expect(answer('', 11)).toBeNull();
    const all = ANIMALS.map((a) => CLASS_OF[a]).join('');
    expect(nextOpen(all, 3)).toBe(3);
    expect(nextOpen(withAnswer(all, 5, 'v'), 3)).toBe(5);
    expect(nextEmpty(withAnswer('', 1, 'f'), 0)).toBe(2);
  });
  it('Steckbriefe verraten die Klasse nicht', () => {
    for (const a of ANIMALS) for (const k of ['de', 'en'] as const) expect(CLUES[a][k].toLowerCase()).not.toContain(CLASS_NAMES[CLASS_OF[a]][k].toLowerCase());
  });
  it('Temperatur: gleichwarm bleibt gleich und braucht bei Kälte mehr Energie', () => {
    expect(bodyTemp('s', 0)).toBe(bodyTemp('s', 30));
    expect(bodyTemp('r', 12)).toBe(12);
    expect(energy('v', 0)).toBeGreaterThan(energy('v', 20));
    expect(energy('r', 0)).toBeLessThan(energy('r', 20));
    for (let t = 0; t <= 35; t++) for (const c of CLASSES) expect(energy(c, t)).toBeLessThanOrEqual(1);
    for (let t = 0; t <= 35; t++) expect(energy('a', t)).toBeLessThan(energy('s', t));
  });
  it('Haut: nackte Haut verliert am meisten, Hornschuppen am wenigsten Wasser', () => {
    expect(Math.max(...Object.values(DRYING))).toBe(DRYING.a);
    expect(Math.min(...Object.values(DRYING))).toBe(DRYING.r);
  });
  it('Frosch: Hinterbeine vor Vorderbeinen, Schwanz verschwindet zuletzt, immer ein Atmungsorgan', () => {
    expect(SPAN.hinten[0]).toBeLessThan(SPAN.vorn[0]);
    expect(stage(0)).toBe('laich');
    expect(stage(12)).toBe('frosch');
    expect(tadpole(12).tail).toBe(0);
    expect(tadpole(8).fore).toBe(0);
    for (let w = 2; w <= 12; w += 0.5) expect(has('aussen', w) || has('innen', w) || has('lunge', w)).toBe(true);
    for (let w = 0; w <= 12; w += 0.5) for (const x of Object.values(tadpole(w))) if (typeof x === 'number') expect(x >= 0 && x <= 1).toBe(true);
  });
});

describe('wirbeltiere: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(nums(t.question.de)).toEqual(nums(t.question.en));
        expect(nums(t.solution.de)).toEqual(nums(t.solution.en));
        if (t.choices) {
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        }
        if (t.kind === 'klasse') expect(t.choices![t.answer - 1]).toEqual(CLASS_NAMES[CLASS_OF[(t.data as Record<string, string>).a as (typeof ANIMALS)[number]]]);
        if (t.kind === 'ueberleben') {
          expect(Number.isInteger(d.k)).toBe(true);
          expect(t.answer).toBeCloseTo((100 * d.k!) / d.n!, 9);
        }
        if (t.kind === 'unterschied') expect(t.answer).toBe(d.body! - d.t!);
        if (t.kind === 'fremder') {
          const cls = t.choices!.map((c) => CLASS_OF[ANIMALS.find((a) => ANIMAL_NAMES[a].de === c.de)!]);
          expect(cls.filter((c) => c === cls[t.answer - 1])).toHaveLength(1);
          expect(new Set(cls.filter((_, i) => i !== t.answer - 1)).size).toBe(1);
        }
      }
  });
});
