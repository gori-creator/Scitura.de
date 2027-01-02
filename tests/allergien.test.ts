import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  ALL_DROPS, antibodies, complete, DIARIES, effect, FIELDS, flying, grains, level, linked, loaded, match, order, orderRight,
  PERSONS, PLANTS, reaction, releasedGranules, SHUFFLED, symptoms, withDrop,
} from '../src/simulations/biologie/allergien/model';
import { EMERGENCY } from '../src/simulations/biologie/allergien/names';
import { KINDS, makeTask } from '../src/simulations/biologie/allergien/tasks';

describe('allergien: Reaktionsmodell', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(reaction(1, 1)).toBeCloseTo(0.5, 9);
    expect(reaction(3, 1)).toBeCloseTo(0.75, 9);
    expect(reaction(3, 0)).toBe(0);
    expect(reaction(0, 1)).toBe(0);
  });
  it('ohne IgE oder Allergen verbindet sich nichts und nichts wird frei', () => {
    for (const [b, e] of [
      [5, 0],
      [0, 1],
    ] as const) {
      expect(linked(b, e)).toBe(0);
      expect(releasedGranules(b, e)).toBe(0);
    }
    expect(antibodies(1)).toBe(8);
    expect(linked(5, 0.25)).toBe(1);
    for (let b = 0.5; b <= 5; b += 0.5) for (const e of [0.25, 0.5, 0.75, 1]) expect(linked(b, e)).toBeLessThanOrEqual(antibodies(e) / 2);
  });
  it('der Blocker senkt die Wirkung, nicht die Freisetzung', () => {
    expect(effect(3, 1, false)).toBeCloseTo(0.75, 9);
    expect(effect(3, 1, true)).toBeLessThan(0.2);
    expect(effect(3, 1, true)).toBeGreaterThan(0);
  });
  it('beim ersten Kontakt nie Beschwerden, IgE erst am Ende', () => {
    for (let s = 0; s < 4; s++) expect(symptoms(1, s)).toBe(false);
    expect(loaded(1, 2)).toBe(false);
    expect(loaded(1, 3)).toBe(true);
    expect(symptoms(2, 3)).toBe(true);
    expect(symptoms(3, 2)).toBe(false);
  });
});

describe('allergien: Pollenkalender (Richtwerte)', () => {
  const months = (p: (typeof PLANTS)[number], l: number) => Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => level(p, m) >= l);
  it('Hasel, Birke, Gräser, Beifuß', () => {
    expect(months('hasel', 2)).toEqual([2, 3]);
    expect(months('hasel', 1)).toEqual([1, 2, 3, 12]);
    expect(months('birke', 1)).toEqual([4, 5]);
    expect(months('graeser', 1)).toEqual([5, 6, 7]);
    expect(months('beifuss', 1)).toEqual([7, 8, 9]);
    expect(level('beifuss', 7)).toBe(1);
  });
  it('Oktober und November ohne diese Gruppen, Regen senkt die Zahl der Körner', () => {
    expect(flying(10)).toEqual([]);
    expect(flying(11)).toEqual([]);
    expect(grains('birke', 4, true)).toBeLessThan(grains('birke', 4, false));
    expect(grains('birke', 1, false)).toBe(0);
  });
  it('jedes Tagebuch hat genau einen passenden Auslöser', () => {
    expect(DIARIES).toHaveLength(4);
    for (const d of DIARIES) expect(PLANTS.filter((p) => match(p, d.months) === d.months.length)).toEqual([d.plant]);
  });
});

describe('allergien: Hauttest und Notfall', () => {
  it('Kontrollen: Kochsalz nie, Histamin nur bei nicht auswertbarem Test nicht', () => {
    for (const p of PERSONS) {
      expect(p.positive).not.toContain('salz');
      expect(p.positive.includes('histamin')).toBe(p.verdict !== 'x');
    }
  });
  it('Tropfen setzen', () => {
    let d = '';
    for (let i = 0; i < FIELDS.length; i++) {
      expect(complete(d)).toBe(false);
      d = withDrop(d, i);
    }
    expect(d).toBe(ALL_DROPS);
    expect(complete(d)).toBe(true);
  });
  it('Reihenfolge: Anruf und Pen dürfen getauscht sein', () => {
    expect([...SHUFFLED].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(orderRight('12345')).toBe(true);
    expect(orderRight('13245')).toBe(true);
    expect(orderRight('31245')).toBe(false);
    expect(order('1139x')).toEqual([1, 3]);
    expect(EMERGENCY).toHaveLength(5);
  });
});

describe('allergien: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('14 Arten, eindeutig, zweisprachig und richtig gerechnet', () => {
    const kinds = new Set<string>();
    for (const lv of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, lv);
        kinds.add(t.kind);
        expect(t.kind).toBe(KINDS[lv][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
        const d = t.data as Record<string, number>;
        if (t.kind === 'modell') expect(t.answer).toBeCloseTo(reaction(d.b!, d.e!), 9);
        if (t.kind === 'anteil') expect(t.answer).toBe(Math.round(d.n! * 0.088));
        if (t.kind === 'dauer') expect(t.answer).toBe(t.data.plant === 'birke' ? 2 : 3);
      }
    expect(kinds.size).toBe(14);
  });
  it('Reihenfolge: Anruf und Pen sind getauscht erlaubt, also nie als falsche Antwort', () => {
    // nach Schritt i (ab 0) darf bei getauschtem Anruf und Pen auch dieser Schritt folgen
    const partner = [2, 3, 1];
    const seen = new Set<number>();
    for (let n = 5; n <= 700; n += 7) {
      const t = makeTask(n, 'erhoeht');
      expect(t.kind).toBe('reihenfolge');
      const i = EMERGENCY.findIndex((e) => t.question.de.includes(`„${e.title.de}“`));
      seen.add(i);
      const texts = t.choices!.map((c) => c.de);
      expect(texts).toContain(EMERGENCY[i + 1]!.title.de);
      if (i < 3) {
        expect(texts).not.toContain(EMERGENCY[partner[i]!]!.title.de);
        expect(texts).toContain('Abwarten');
      }
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });
});
