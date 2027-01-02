import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { adults, BEST, birthRate, capacity, COUNTS, cover, deathRate, encode, fishery, fullDay, gain, grow, halfDay, herd, lichen, SPECIES, survivors } from '../src/simulations/biologie/populationswachstum/model';
import { KINDS, makeTask } from '../src/simulations/biologie/populationswachstum/tasks';

describe('Populationen wachsen', () => {
  it('Teich: halb voll eine Verdopplung vor dem Ende', () => {
    for (const d of [1, 2, 3, 4]) {
      expect(cover(halfDay(d), d)).toBeCloseTo(0.5, 9);
      expect(cover(fullDay(d), d)).toBe(1);
      expect(cover(0, d)).toBeCloseTo(1 / 1024, 9);
    }
  });
  it('Geburten und Todesfälle wie im Steckbrief', () => {
    expect(capacity(0.6, 0.1)).toBeCloseTo(500, 6);
    expect(birthRate(0.6, 500)).toBeCloseTo(deathRate(0.1, 500), 9);
    expect(birthRate(0.6, 500)).toBeCloseTo(0.4, 9);
    expect(grow(10, 0.6, 0.1, 10)).toBeCloseTo(375.9, 0);
    expect(grow(10, 0.6, 0.1, 7.78)).toBeCloseTo(250, 0);
    expect(grow(900, 0.6, 0.1, 40)).toBeCloseTo(500, 0);
    expect(grow(100, 0.3, 0.4, 20)).toBeLessThan(100);
  });
  it('Überleben und Nachkommen', () => {
    for (const c of [0, 2, 5, 10]) {
      expect(survivors(0, c)).toBe(100);
      expect(survivors(1, c)).toBeCloseTo(4.98, 1);
    }
    expect(survivors(0.5, 10)).toBeGreaterThan(85);
    expect(survivors(0.5, 0)).toBeLessThan(15);
    expect(adults(SPECIES.maus.young, SPECIES.maus.care)).toBeGreaterThan(2);
    expect(adults(SPECIES.elefant.young, SPECIES.elefant.care)).toBeGreaterThan(2);
  });
  it('Fischen: Gleichgewicht, größter Zuwachs, leerer Bestand', () => {
    expect(BEST).toBe(100);
    expect(gain(500)).toBe(100);
    expect(gain(800)).toBeCloseTo(64, 9);
    const steady = fishery(encode(100).repeat(30));
    expect(steady.stock.at(-1)!).toBeGreaterThan(450);
    const greedy = fishery(encode(150).repeat(30));
    expect(greedy.stock.at(-1)!).toBe(0);
    expect(greedy.caught.reduce((a, b) => a + b, 0)).toBeLessThan(steady.caught.reduce((a, b) => a + b, 0));
    expect(Math.min(...greedy.stock)).toBe(0);
  });
  it('Rentiere: Zählungen getroffen, Flechten nehmen ab', () => {
    for (const [y, n] of COUNTS) expect(herd(y)).toBeCloseTo(n, 6);
    expect(Math.log(6000 / 29) / 19).toBeCloseTo(0.281, 3);
    expect(lichen(1944)).toBe(1);
    expect(lichen(1957)).toBeGreaterThan(0.6);
    expect(lichen(1963)).toBeLessThan(0.2);
  });
  it('Aufgaben: lösbar, Antworten verschieden, Zahlen nachgerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 72; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
        const d = t.data;
        if (t.kind === 'halb') expect(t.answer).toBe(Number(d.full) - Number(d.back) * Number(d.d));
        if (t.kind === 'verdopplung') expect(t.answer).toBe(Number(d.n) * 2 ** Number(d.k));
        if (t.kind === 'kapazitaet') expect(Number(d.b) - 0.0004 * t.answer).toBeCloseTo(Number(d.d) + 0.0006 * t.answer, 6);
        if (t.kind === 'zuwachs') expect(t.answer).toBeCloseTo(Number(d.n) * (Number(d.b) - Number(d.d)), 6);
        if (t.kind === 'logistisch') expect(t.answer).toBeCloseTo(gain(Number(d.n)), 6);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
